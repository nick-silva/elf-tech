<?php
// Where families are kept: one file each, in a folder that the web server is told not to hand out. As a second lock,
// every file is a .php file that stops at its first line, so asking for one directly shows nothing on any PHP host.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'store.php') { http_response_code(404); exit; }

final class Store {
    private const GUARD = "<?php http_response_code(404); exit; ?>\n";
    private string $secret;

    public function __construct(private string $dir, public readonly int $keepDays) {
        foreach (['', '/families', '/slow'] as $d) if (!is_dir($dir . $d) && !@mkdir($dir . $d, 0700, true) && !is_dir($dir . $d)) throw new RuntimeException("cannot make $dir$d");
        if (!is_file("$dir/.htaccess")) file_put_contents("$dir/.htaccess", "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
        $file = "$dir/secret.php";
        if (!is_file($file)) {                       // made once, on the first call. "x" lets only one caller win
            if ($h = @fopen($file, 'x')) { fwrite($h, self::GUARD . bin2hex(random_bytes(32))); fclose($h); @chmod($file, 0600); }
        }
        for ($i = 0; $i < 20; $i++) { $s = substr((string) @file_get_contents($file), strlen(self::GUARD)); if (strlen($s) === 64) break; usleep(50000); }
        if (strlen($s ?? '') !== 64) throw new RuntimeException('no secret');
        $this->secret = $s;
        if (random_int(1, 200) === 1) $this->sweep();
    }

    /** Random letters and digits that are hard to misread (31 to choose from, so 26 of them are about 128 bits). */
    public static function word(int $n): string { $a = 'abcdefghjkmnpqrstuvwxyz23456789'; $w = ''; while ($n--) $w .= $a[random_int(0, 30)]; return $w; }

    /** 32 letters and digits that only this server can work out. */
    public function sign(string $what): string { $w = ''; foreach (str_split(hash_hmac('sha256', $what, $this->secret, true)) as $c) $w .= 'abcdefghijkmnpqrstuvwxyz23456789'[ord($c) & 31]; return $w; }

    private function file(string $id): string { return "$this->dir/families/$id.php"; }

    private function load(string $file): ?array {
        $t = @file_get_contents($file); if ($t === false) return null;
        $v = json_decode(substr($t, strlen(self::GUARD)), true); return is_array($v) ? $v : null;
    }
    private function write(string $file, array $v): void {
        $tmp = $file . '.' . bin2hex(random_bytes(4)) . '.php';
        if (file_put_contents($tmp, self::GUARD . json_encode($v, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR)) === false || !rename($tmp, $file)) { @unlink($tmp); throw new RuntimeException('cannot save'); }
        @chmod($file, 0600);
    }
    /** Runs $do while holding one lock, so two calls can't undo each other's changes. */
    private function locked(string $name, callable $do): mixed {
        $h = fopen("$this->dir/lock-" . (hexdec(substr(hash('sha256', $name), 0, 2)) % 32), 'c'); if (!$h || !flock($h, LOCK_EX)) throw new RuntimeException('no lock');
        try { return $do(); } finally { flock($h, LOCK_UN); fclose($h); }
    }

    public function read(string $id): ?array {
        $file = $this->file($id); $t = @filemtime($file);
        if ($t !== false && $t < time() - $this->keepDays * 86400) { $this->delete($id); return null; }
        return $this->load($file);
    }
    public function create(array $f, int $max): ?string {
        return $this->locked('create', function () use ($f, $max) {
            if (count(glob("$this->dir/families/*.php") ?: []) >= $max) { $this->sweep(); if (count(glob("$this->dir/families/*.php") ?: []) >= $max) return null; }
            do $id = self::word(12); while (is_file($this->file($id)));
            $this->write($this->file($id), $f); return $id;
        });
    }
    /** Changes a family in place. $do gets it by reference, and what it returns is returned. Null when it is gone. */
    public function change(string $id, callable $do): mixed {
        return $this->locked($id, function () use ($id, $do) { $f = $this->load($this->file($id)); if ($f === null) return null; $r = $do($f); $this->write($this->file($id), $f); return $r; });
    }
    public function delete(string $id): void { $this->locked($id, fn() => @unlink($this->file($id))); }

    /** Families nobody has opened for a long time go by themselves. So do old counters. */
    private function sweep(): void {
        foreach (glob("$this->dir/families/*.php") ?: [] as $f) if (@filemtime($f) < time() - $this->keepDays * 86400) @unlink($f);
        foreach (glob("$this->dir/slow/*.php") ?: [] as $f) if (@filemtime($f) < time() - 86400) @unlink($f);
    }

    /** Why the last mail didn't go, for whoever looks after the site: data/mail-problem.php, read over SFTP. No addresses in it. */
    public function problem(string $why): void { $f = "$this->dir/mail-problem.php"; if ($why === '') @unlink($f); else @file_put_contents($f, self::GUARD . gmdate('Y-m-d H:i') . " UTC  $why\n"); }

    // ---- counters that slow down guessing and flooding. The caller's or receiver's address is only kept scrambled, for two days at most ----
    private function counter(string $what, ?string $who): string { return "$this->dir/slow/" . substr($this->sign($what . '|' . ($who ?? $_SERVER['REMOTE_ADDR'] ?? '') . '|' . gmdate('Y-m-d')), 0, 20) . '.php'; }
    public function slowDown(string $what, int $most, int $seconds, ?string $who = null): void {
        $hits = array_filter($this->load($this->counter($what, $who)) ?? [], fn($t) => $t > time() - $seconds);
        if (count($hits) >= $most) no(429, 'slow down');
    }
    public function count(string $what, int $seconds, ?string $who = null): void {
        $file = $this->counter($what, $who);
        $this->locked($file, function () use ($file, $seconds) { $hits = array_values(array_filter($this->load($file) ?? [], fn($t) => $t > time() - $seconds)); $hits[] = time(); $this->write($file, array_slice($hits, -60)); });
    }
}
