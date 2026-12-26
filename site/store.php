<?php
// Where families are kept: one file each, in a folder that the web server is told not to hand out. As a second lock,
// every file is a .php file that stops at its first line, so asking for one directly shows nothing on any PHP host.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'store.php') {
    http_response_code(404);
    exit();
}

final class Store {
    private const GUARD = "<?php http_response_code(404); exit; ?>\n";
    private string $secret;

    public function __construct(private string $dir, public readonly int $keepDays) {
        foreach (['', '/families', '/slow'] as $d) {
            if (!is_dir($dir . $d) && !@mkdir($dir . $d, 0700, true) && !is_dir($dir . $d)) {
                throw new RuntimeException("cannot make $dir$d");
            }
        }
        if (!is_file("$dir/.htaccess")) {
            file_put_contents(
                "$dir/.htaccess",
                "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n",
            );
        }
        $file = "$dir/secret.php";
        if (!is_file($file)) {
            // made once, on the first call. "x" lets only one caller win
            if ($h = @fopen($file, 'x')) {
                fwrite($h, self::GUARD . bin2hex(random_bytes(32)));
                fclose($h);
                @chmod($file, 0600);
            }
        }
        for ($i = 0; $i < 20; $i++) {
            $s = substr((string) @file_get_contents($file), strlen(self::GUARD));
            if (strlen($s) === 64) {
                break;
            }
            usleep(50000);
        }
        if (strlen($s ?? '') !== 64) {
            throw new RuntimeException('no secret');
        }
        $this->secret = $s;
        if (random_int(1, 200) === 1) {
            $this->sweep();
        }
    }

    /** Random letters and digits that are hard to misread (31 to choose from, so 26 of them are about 128 bits). */
    public static function word(int $n): string {
        $a = 'abcdefghjkmnpqrstuvwxyz23456789';
        $w = '';
        while ($n--) {
            $w .= $a[random_int(0, 30)];
        }
        return $w;
    }

    /** 32 letters and digits that only this server can work out. */
    public function sign(string $what): string {
        $w = '';
        foreach (str_split(hash_hmac('sha256', $what, $this->secret, true)) as $c) {
            $w .= 'abcdefghijkmnpqrstuvwxyz23456789'[ord($c) & 31];
        }
        return $w;
    }

    private function file(string $id): string {
        return "$this->dir/families/$id.php";
    }

    private function load(string $file): ?array {
        $t = @file_get_contents($file);
        if ($t === false) {
            return null;
        }
        $v = json_decode(substr($t, strlen(self::GUARD)), true);
        return is_array($v) ? $v : null;
    }
    private function write(string $file, array $v): void {
        $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.php';
        if (
            file_put_contents($tmp, self::GUARD . json_encode($v, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)) === false ||
            !rename($tmp, $file)
        ) {
            @unlink($tmp);
            throw new RuntimeException('cannot save');
        }
        @chmod($file, 0600);
    }
    /** Runs $do while holding one lock, so two calls can't undo each other's changes. */
    private function locked(string $name, callable $do): mixed {
        $h = fopen("$this->dir/lock-" . hexdec(substr(hash('sha256', $name), 0, 2)) % 32, 'c');
        if (!$h || !flock($h, LOCK_EX)) {
            throw new RuntimeException('no lock');
        }
        try {
            return $do();
        } finally {
            flock($h, LOCK_UN);
            fclose($h);
        }
    }

    public function read(string $id): ?array {
        $file = $this->file($id);
        $t = @filemtime($file);
        if ($t !== false && $t < time() - $this->keepDays * 86400) {
            $this->delete($id);
            return null;
        }
        return $this->load($file);
    }
    /** Null when every setup has been given out, or when there are $max families here at once. */
    public function create(array $f, int $max, int $setups, ?string $want = null): ?string {
        return $this->locked('create', function () use ($f, $max, $setups, $want) {
            if ($want !== null && is_file($this->file($want))) {
                return $want; // two at once with the same key: the first one made it
            }
            $made = $this->made();
            if ($made >= $setups) {
                return null;
            }
            if ($this->families() >= $max) {
                $this->sweep();
                if ($this->families() >= $max) {
                    return null;
                }
            }
            $id = $want;
            while ($id === null || is_file($this->file($id))) {
                $id = self::word(12);
            }
            $this->write("$this->dir/setups.php", ['made' => $made + 1]); // counted first, so a failure can only make the limit stricter
            $this->write($this->file($id), $f);
            return $id;
        });
    }
    /** Changes a family in place. $do gets it by reference, and what it returns is returned. Null when it is gone. */
    public function change(string $id, callable $do): mixed {
        return $this->locked($id, function () use ($id, $do) {
            $f = $this->load($this->file($id));
            if ($f === null) {
                return null;
            }
            $r = $do($f);
            $this->write($this->file($id), $f);
            return $r;
        });
    }
    /** $byHand: the grown-up asked for it, so the devices may forget the builds as well. A short note of that is kept, with nothing in it but the family's number. */
    public function delete(string $id, bool $byHand = false): void {
        $this->locked($id, fn() => @unlink($this->file($id)));
        if ($byHand) {
            $this->locked('gone', function () use ($id) {
                $file = "$this->dir/gone.php";
                $this->write($file, array_slice([$id => time()] + ($this->load($file) ?? []), 0, 500, true));
            });
        }
    }
    public function wasDeleted(string $id): bool {
        return isset(($this->load("$this->dir/gone.php") ?? [])[$id]) && !is_file($this->file($id));
    }

    public function families(): int {
        return count(glob("$this->dir/families/*.php") ?: []);
    }
    /** How many setups were ever made. A deleted one still counts. A site from before this count starts with the families it has. */
    public function made(): int {
        return max((int) (($this->load("$this->dir/setups.php") ?? [])['made'] ?? 0), $this->families());
    }

    /** Counts one opening of the workshop. False when this family, or the whole site, has had its share for the day (UTC). */
    public function opening(string $id, int $perFamily, int $all): bool {
        try {
            return $this->locked('days', function () use ($id, $perFamily, $all) {
                $file = "$this->dir/days.php";
                $v = $this->load($file) ?? [];
                $day = gmdate('Y-m-d');
                if (($v['day'] ?? '') !== $day) {
                    $v = ['day' => $day, 'families' => [], 'days' => $v['days'] ?? []];
                }
                $n = $v['families'][$id] ?? 0;
                [$sum, $away] = $v['days'][$day] ?? [0, 0];
                $in = $n < $perFamily && $sum < $all;
                if ($in) {
                    $v['families'][$id] = $n + 1;
                }
                $v['days'][$day] = [$sum + ($in ? 1 : 0), $away + ($in ? 0 : 1)];
                ksort($v['days']);
                $v['days'] = array_slice($v['days'], -30, null, true);
                $this->write($file, $v);
                return $in;
            });
        } catch (Throwable $e) {
            error_log('elf-tech count: ' . $e->getMessage());
            return true;
        } // a counter that can't be saved never keeps a child out
    }
    /** Counts one visit to the page for anyone. False when it has had its share for the day (UTC). The number per day is all that is kept. */
    public function visit(int $all): bool {
        return $this->locked('visits', function () use ($all) {
            $file = "$this->dir/visits.php";
            $v = $this->load($file) ?? [];
            [$sum, $away] = $v[gmdate('Y-m-d')] ?? [0, 0];
            $in = $sum < $all;
            $v[gmdate('Y-m-d')] = [$sum + ($in ? 1 : 0), $away + ($in ? 0 : 1)];
            ksort($v);
            $this->write($file, array_slice($v, -30, null, true));
            return $in;
        });
    }
    /** For the owner's page: openings and turned-away visits by day, and the most that one family opened it today. No names, no families. */
    public function days(): array {
        $v = $this->load("$this->dir/days.php") ?? [];
        $now = ($v['day'] ?? '') === gmdate('Y-m-d');
        return [
            'busiest' => $now && ($v['families'] ?? []) ? max($v['families']) : 0,
            'days' => $v['days'] ?? [],
            'visits' => $this->load("$this->dir/visits.php") ?? [],
        ];
    }

    /** Families nobody has opened for a long time go by themselves. So do old counters. */
    private function sweep(): void {
        foreach (glob("$this->dir/families/*.php") ?: [] as $f) {
            if (@filemtime($f) < time() - $this->keepDays * 86400) {
                @unlink($f);
            }
        }
        foreach (glob("$this->dir/slow/*.php") ?: [] as $f) {
            if (@filemtime($f) < time() - 86400) {
                @unlink($f);
            }
        }
    }

    /** Why the last mail didn't go, for whoever looks after the site: data/mail-problem.php, read over SFTP. No addresses in it. */
    public function problem(string $why): void {
        $f = "$this->dir/mail-problem.php";
        if ($why === '') {
            @unlink($f);
        } else {
            @file_put_contents($f, self::GUARD . gmdate('Y-m-d H:i') . " UTC  $why\n");
        }
    }

    /** One home has billions of IPv6 addresses to pick from, so those count by their first half, which stays the same for a home. */
    public static function connection(string $ip): string {
        $b = @inet_pton($ip);
        return $b !== false && strlen($b) === 16 && !str_starts_with($b, str_repeat("\0", 10) . "\xff\xff") ? bin2hex(substr($b, 0, 8)) : $ip;
    }

    // ---- counters that slow down guessing and flooding. The caller's or receiver's address is only kept scrambled, for two days at most ----
    private function counter(string $what, ?string $who): string {
        $who ??= self::connection($_SERVER['REMOTE_ADDR'] ?? '');
        return "$this->dir/slow/" . substr($this->sign("$what|$who|" . gmdate('Y-m-d')), 0, 20) . '.php';
    }
    public function slowDown(string $what, int $most, int $seconds, ?string $who = null, string $why = 'slow down'): void {
        $hits = array_filter($this->load($this->counter($what, $who)) ?? [], fn($t) => $t > time() - $seconds);
        if (count($hits) >= $most) {
            no(429, $why);
        }
    }
    /** Looks and counts in one go, so that many calls at the same moment can't all slip in under the limit. */
    public function take(string $what, int $most, int $seconds, string $why): void {
        $file = $this->counter($what, null);
        $room = $this->locked($file, function () use ($file, $most, $seconds) {
            $hits = array_values(array_filter($this->load($file) ?? [], fn($t) => $t > time() - $seconds));
            if (count($hits) >= $most) {
                return false;
            }
            $hits[] = time();
            $this->write($file, $hits);
            return true;
        });
        if (!$room) {
            no(429, $why);
        }
    }
    public function count(string $what, int $seconds, ?string $who = null): void {
        $file = $this->counter($what, $who);
        $this->locked($file, function () use ($file, $seconds) {
            $hits = array_values(array_filter($this->load($file) ?? [], fn($t) => $t > time() - $seconds));
            $hits[] = time();
            $this->write($file, array_slice($hits, -60));
        });
    }
    /** Takes back the last one counted. */
    public function uncount(string $what, ?string $who = null): void {
        $file = $this->counter($what, $who);
        $this->locked($file, fn() => $this->write($file, array_slice($this->load($file) ?? [], 0, -1)));
    }
}
