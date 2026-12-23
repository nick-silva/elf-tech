<?php
// Sends the one mail this site sends: the links, right after a family is set up. It speaks SMTP itself, so there is
// nothing to install. The sender, the site's address and the mailbox password come from config.php, never from a visitor.
declare(strict_types=1);
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'mail.php') {
    http_response_code(404);
    exit();
}

final class Mail {
    public readonly bool $ready;
    private string $site, $from, $name;
    private array $c;

    public function __construct(array $config) {
        $this->c = is_array($config['mail'] ?? null) ? $config['mail'] : [];
        $this->site = rtrim((string) ($config['site'] ?? ''), '/');
        $this->from = (string) ($this->c['from'] ?? '');
        $this->name = trim(preg_replace('/[^\p{L}\p{N} .&\'-]/u', '', (string) ($this->c['name'] ?? 'Elf Tech')));
        $local = preg_match('~^http://(127\.0\.0\.1|localhost)(:\d+)?(/|$)~', $this->site);
        $this->ready =
            self::address($this->from) !== null &&
            ($local || preg_match('{^https://[a-z0-9.-]+(:\d+)?(/[\w./~-]*)?$}i', $this->site));
    }

    /** One plain address, or null. No names, no lists, no line breaks. */
    public static function address(mixed $v): ?string {
        if (!is_string($v)) {
            return null;
        }
        $v = trim($v);
        return strlen($v) <= 200 && !preg_match('/[\s\x00-\x1f\x7f,;:<>"()\\\\]/', $v) && filter_var($v, FILTER_VALIDATE_EMAIL)
            ? $v
            : null;
    }

    /** $kids: [[name, play key], ...]. Throws when the mail could not be handed over. */
    public function links(string $to, array $kids, string $officeKey, int $keepDays): void {
        $names = array_column($kids, 0);
        $last = array_pop($names);
        $who = $names ? implode(', ', $names) . " and $last" : $last;
        $office = "$this->site/office/#$officeKey";
        $one = count($kids) === 1;
        $h = fn(string $s) => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $intro = "Elf Tech is ready for $who. Please keep this email, because it holds the only copy of your private link.";
        $how = $one
            ? 'Open this link on the tablet, phone or computer they will play on.'
            : 'Each child has their own link. Open it on the tablet, phone or computer they will play on.';
        $about =
            'This one is only for you. It shows how the building is going. You can also change what Santa says there, help with a tricky step, or delete everything.';
        $end = "Anyone who has a link can use it, so share them only with your family. Everything is deleted by itself after $keepDays days without a visit.";
        $not = 'If you did not set this up, someone typed your address by mistake. You can ignore this email.';

        $text = "$intro\r\n\r\n\r\nFOR " . ($one ? mb_strtoupper($who) : 'THE CHILDREN') . "\r\n\r\n$how\r\n";
        foreach ($kids as [$n, $k]) {
            $text .= "\r\n$n:\r\n$this->site/play/#$k\r\n";
        }
        $text .= "\r\n\r\nFOR YOU, THE GROWN-UP\r\n\r\n$about\r\n\r\n$office\r\n\r\n\r\n$end\r\n\r\n$not\r\n";

        $p = 'margin:0 0 16px;font:17px/1.5 Arial,sans-serif;color:#17346f';
        $button = fn(string $url, string $label, string $color) => '<p style="margin:0 0 8px"><a href="' .
            $h($url) .
            '" style="display:inline-block;background:' .
            $color .
            ';color:#ffffff;font:bold 18px Arial,sans-serif;text-decoration:none;padding:14px 24px">' .
            $h($label) .
            '</a></p><p style="margin:0 0 20px;font:13px/1.4 Arial,sans-serif;color:#4a618f;word-break:break-all">' .
            $h($url) .
            '</p>';
        $head = fn(string $s) => '<h2 style="margin:28px 0 8px;font:bold 22px Arial,sans-serif;color:#0a2a70">' .
            $h($s) .
            '</h2>';
        $html =
            '<!DOCTYPE html><html lang="en"><body style="margin:0;background:#ffffff"><div style="background:#0a2a70;padding:22px 24px;font:bold 28px Arial,sans-serif;color:#ffffff">Elf Tech</div><div style="max-width:560px;padding:24px">' .
            "<p style=\"$p\">" .
            $h($intro) .
            '</p>' .
            $head($one ? "For $who" : 'For the children') .
            "<p style=\"$p\">" .
            $h($how) .
            '</p>';
        foreach ($kids as [$n, $k]) {
            $html .= $button("$this->site/play/#$k", "Play as $n", '#d92b20');
        }
        $html .=
            $head('For you, the grown-up') .
            "<p style=\"$p\">" .
            $h($about) .
            '</p>' .
            $button($office, 'Open the grown-up’s page', '#1450b8') .
            "<p style=\"$p\">" .
            $h($end) .
            '</p><p style="margin:0;font:14px/1.5 Arial,sans-serif;color:#4a618f">' .
            $h($not) .
            '</p></div></body></html>';
        $this->send($to, "Your Elf Tech links for $who", $text, $html);
    }

    private function send(string $to, string $subject, string $text, string $html): void {
        $host = substr(strrchr($this->from, '@'), 1);
        $mark = 'elf-' . bin2hex(random_bytes(12));
        $word = fn(string $s) => mb_encode_mimeheader(preg_replace('/[\r\n]+/', ' ', $s), 'UTF-8', 'B', "\r\n");
        $part = fn(
            string $type,
            string $s,
        ) => "--$mark\r\nContent-Type: $type; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" .
            chunk_split(base64_encode($s));
        $body = $part('text/plain', $text) . $part('text/html', $html) . "--$mark--\r\n";
        $heads = [
            'From' => $word($this->name) . " <$this->from>",
            'Date' => date(DATE_RFC2822),
            'Message-ID' => '<' . bin2hex(random_bytes(12)) . "@$host>",
            'MIME-Version' => '1.0',
            'Auto-Submitted' => 'auto-generated',
            'Content-Type' => "multipart/alternative; boundary=\"$mark\"",
        ];
        if (($this->c['host'] ?? '') === '') {
            // no mailbox given: the web host's own mail()
            if (!@mail($to, $word($subject), $body, $heads, '-f' . $this->from)) {
                throw new RuntimeException('mail() said no');
            }
            return;
        }
        $lines = "To: <$to>\r\nSubject: " . $word($subject) . "\r\n";
        foreach ($heads as $k => $v) {
            $lines .= "$k: $v\r\n";
        }
        $this->smtp($to, "$lines\r\n$body");
    }

    private function smtp(string $to, string $message): void {
        $host = (string) $this->c['host'];
        $port = (int) ($this->c['port'] ?? 465);
        $here = in_array($host, ['127.0.0.1', 'localhost'], true);
        $how = (string) ($this->c['secure'] ?? ($port === 465 ? 'ssl' : 'tls'));
        if (!in_array($how, ['ssl', 'tls'], true) && !($how === 'none' && $here)) {
            throw new RuntimeException("mail 'secure' has to be ssl or tls");
        }
        $s = @stream_socket_client(
            ($how === 'ssl' ? 'ssl://' : 'tcp://') . "$host:$port",
            $no,
            $why,
            10,
            STREAM_CLIENT_CONNECT,
            stream_context_create(['ssl' => ['peer_name' => $host]]),
        );
        if (!$s) {
            throw new RuntimeException("no connection to $host:$port $why");
        }
        $end = microtime(true) + 25;
        $say = function (?string $line, string $want, ?string $as = null) use ($s, $end): string {
            if ($line !== null && @fwrite($s, "$line\r\n") === false) {
                throw new RuntimeException('connection lost');
            }
            $all = '';
            do {
                $left = $end - microtime(true);
                if ($left <= 0) {
                    throw new RuntimeException('mail server too slow');
                }
                stream_set_timeout($s, max(1, (int) $left));
                $l = fgets($s, 2048);
                if ($l === false) {
                    throw new RuntimeException('no answer to ' . ($as ?? ($line ?? 'hello')));
                }
                $all .= $l;
            } while (($l[3] ?? '') === '-');
            if (!str_starts_with($l, $want)) {
                throw new RuntimeException(
                    ($as ?? ($line ?? 'hello')) .
                        ' was answered: ' .
                        trim(preg_replace('/\S+@\S+/', '(address)', substr($l, 0, 200))),
                );
            }
            return $all;
        };
        try {
            $me = substr(strrchr($this->from, '@'), 1);
            $say(null, '220');
            $say("EHLO $me", '250');
            if ($how === 'tls') {
                $say('STARTTLS', '220');
                if (
                    !@stream_socket_enable_crypto(
                        $s,
                        true,
                        STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT,
                    )
                ) {
                    throw new RuntimeException('could not switch to a private connection');
                }
                $say("EHLO $me", '250');
            }
            if (($this->c['password'] ?? '') !== '') {
                $user = (string) ($this->c['user'] ?? $this->from);
                $say('AUTH LOGIN', '334');
                $say(base64_encode($user), '334', 'the user name');
                $say(base64_encode((string) $this->c['password']), '235', 'the password');
            }
            $say("MAIL FROM:<$this->from>", '250', 'the sender');
            $say("RCPT TO:<$to>", '25', 'the receiver');
            $say('DATA', '354');
            foreach (str_split(preg_replace('/^\./m', '..', $message), 8192) as $bit) {
                if (@fwrite($s, $bit) === false) {
                    throw new RuntimeException('connection lost');
                }
            }
            $say("\r\n.", '250', 'the message');
            @fwrite($s, "QUIT\r\n");
        } finally {
            fclose($s);
        }
    }
}
