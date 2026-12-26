<?php
// Elf Tech server for ordinary web hosting: PHP 8, no database, no accounts, no cookies.
// Every call is POST api.php?do=NAME with a JSON body, and every answer is JSON with "ok".
//
// A family is one small file in the data folder. Two kinds of secret open it:
//   play key    FAMILY.KID.SECRET   opens the workshop for one kid. Worked out from the server's own secret, never stored.
//   office key  FAMILY.SECRET       opens the grown-up's page. Only its hash is stored, so a lost one can't be looked up.
// Both travel in the part of a link after the #, which browsers do not send, so they stay out of the web server's logs.
declare(strict_types=1);
require __DIR__ . '/store.php';
require __DIR__ . '/mail.php';

const MAX_BODY = 16384;
const MAX_KIDS = 6;
const MAX_DEVICES = 12;
const MAX_ASKS = 40;
const MAX_MAILS = 5; // to one family, ever
const DAY = 86400;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');

set_exception_handler(function (Throwable $e) {
    error_log('elf-tech: ' . $e->getMessage());
    http_response_code(500);
    echo '{"ok":false,"why":"storage"}';
});
ini_set('display_errors', '0');

function answer(array $a, int $code = 200): never {
    http_response_code($code);
    echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit();
}
function no(int $code, string $why): never {
    answer(['ok' => false, 'why' => $why], $code);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    no(405, 'post only');
}
// only this site's own pages may call
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $o = parse_url($origin);
    $host = strtolower($o['host'] ?? '') . (isset($o['port']) ? ':' . $o['port'] : '');
    if ($host !== strtolower($_SERVER['HTTP_HOST'] ?? '')) {
        no(403, 'elsewhere');
    }
}
if (!str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
    no(415, 'json only');
}
$raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if (strlen($raw) > MAX_BODY) {
    no(413, 'too long');
}
$in = json_decode($raw, true, 12);
if (!is_array($in)) {
    no(400, 'not json');
}

$config = is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [];
if (!is_array($config)) {
    $config = [];
}
$mail = new Mail($config); // not ready when config.php has no mail settings. Then the wizard doesn't offer to send anything
$most = fn(string $name, int $usual): int => max(0, (int) ($config[$name] ?? $usual)); // a limit from config.php. An older one without it gets the usual number
// Setup needs the invite code, unless config.php says in so many words that it doesn't. A missing, empty or misspelled setting never opens it
$free = ($config['invite_needed'] ?? true) === false;
$invite = trim((string) ($config['invite'] ?? ''));
$closed = !($config['setups_open'] ?? true) || (!$free && $invite === '');
$store = new Store($config['data'] ?? __DIR__ . '/data', max(1, (int) ($config['keep_days'] ?? 180)));

// ---- tidy input ---------------------------------------------------------------------------------------------------
/** One line of ordinary text, or null when it is empty, too long or holds something that doesn't belong. */
function line(mixed $v, int $max): ?string {
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) {
        return null;
    }
    $v = trim(preg_replace('/[\p{Z}\s]+/u', ' ', preg_replace('/(?!\x{200D})\p{C}/u', ' ', $v)));
    if ($v === '' || mb_strlen($v) > $max || preg_match('~https?:|www\.|[@<>{}]~i', $v)) {
        return null;
    }
    return $v;
}
function kidName(mixed $v): ?string {
    $v = line($v, 20);
    // a full stop inside a word would make a web address of it, and the name is in the subject of the mail. "J.J." is fine
    return $v !== null && preg_match("/^[\\p{L}\\p{M}][\\p{L}\\p{M} '’.\\-]*$/u", $v) && !preg_match('/[\p{L}\p{M}\-]{2}\.\p{L}|\.\p{L}{2}/u', $v)
        ? $v
        : null;
}

function setId(mixed $v): bool {
    return is_string($v) && preg_match('/^[a-z][a-z0-9-]{0,23}$/D', $v);
}

/** A kid's setup, checked field by field. Anything not named here is dropped. */
function kid(mixed $k): array {
    if (!is_array($k)) {
        no(422, 'kid');
    }
    $name = kidName($k['name'] ?? null) ?? no(422, 'name');
    $badge = [];
    foreach (is_array($k['badge'] ?? null) ? array_slice($k['badge'], 0, 3) : [] as $b) {
        if (!is_array($b)) {
            no(422, 'badge');
        }
        $badge[] = [line($b[0] ?? null, 26) ?? no(422, 'badge'), line($b[1] ?? null, 16) ?? no(422, 'badge')];
    }
    if (!$badge) {
        no(422, 'badge');
    }
    $santa = [];
    foreach (is_array($k['santa'] ?? null) ? $k['santa'] : [] as $s) {
        $santa[] = line($s, 240) ?? no(422, 'santa');
    }
    if (!$santa || count($santa) > 5) {
        no(422, 'santa');
    }
    $set = $k['set'] ?? null; // the set they start with. A page from before there was a choice sends none
    if ($set !== null && !setId($set)) {
        no(422, 'set');
    }
    return ($set === null ? [] : ['set' => $set]) + [
        'name' => $name,
        'badge' => $badge,
        'late' => ($k['late'] ?? false) === true,
        'santa' => $santa,
        'ending' => line($k['ending'] ?? null, 160) ?? no(422, 'ending'),
    ];
}
/** Where the signal starts, as a whole-number spot from the site's own list of regions. */
function start(mixed $s): array {
    if (!is_array($s) || !is_int($s[0] ?? null) || !is_int($s[1] ?? null) || abs($s[0]) > 70 || abs($s[1]) > 180) {
        no(422, 'start');
    }
    return [$s[0], $s[1]];
}
function whole(mixed $v, int $max): ?int {
    return is_int($v) && $v >= 0 && $v <= $max ? $v : null;
}
function place(array $m): ?array {
    if (!setId($m['set'] ?? null)) {
        return null;
    }
    $step = whole($m['step'] ?? null, 999);
    return $step === null ? null : ['set' => $m['set'], 'step' => $step, 'done' => ($m['done'] ?? false) === true];
}

// ---- keys ---------------------------------------------------------------------------------------------------------
function playKey(Store $s, string $id, string $kid, int $rev): string {
    return "$id.$kid." . substr($s->sign("play|$id|$kid|$rev"), 0, 22);
}

/** Opens the family that a play key belongs to: [family id, kid]. Stops the call when the key is wrong. */
function byPlayKey(Store $s, array $in): array {
    $k = $in['key'] ?? null;
    $s->slowDown('wrong', 30, 600);
    if (
        is_string($k) &&
        preg_match('/^([a-z0-9]{12})\.(k\d{1,3})\.([a-z0-9]{22})$/', $k, $m) &&
        ($f = $s->read($m[1])) &&
        isset($f['kids'][$m[2]]) &&
        hash_equals(playKey($s, $m[1], $m[2], $f['kids'][$m[2]]['rev']), $k)
    ) {
        return [$m[1], $m[2]];
    }
    $s->count('wrong', 600);
    no(404, is_string($k) && $s->wasDeleted(substr($k, 0, 12)) ? 'gone' : 'key'); // "gone" lets a device forget the builds too
}
function byOfficeKey(Store $s, array $in): string {
    $k = $in['key'] ?? null;
    $s->slowDown('wrong', 30, 600);
    if (
        is_string($k) &&
        preg_match('/^([a-z0-9]{12})\.([a-z0-9]{26})$/', $k, $m) &&
        ($f = $s->read($m[1])) &&
        hash_equals($f['office'], hash('sha256', $m[2]))
    ) {
        return $m[1];
    }
    $s->count('wrong', 600);
    no(404, 'key');
}
function plain(array $kids): array {
    return array_map(fn($k) => array_diff_key($k, ['rev' => 1]), $kids);
}

/** Everything the parent's page shows. */
function office(Store $s, string $id, array $f): array {
    $now = time();
    $links = [];
    foreach ($f['kids'] as $k => $v) {
        $links[$k] = playKey($s, $id, $k, $v['rev']);
    }
    $devices = [];
    foreach ($f['devices'] as $d => $v) {
        $devices[] = ['device' => (string) $d, 'ago' => $now - $v['seen']] + array_diff_key($v, ['seen' => 1]);
    }
    usort($devices, fn($a, $b) => $a['ago'] <=> $b['ago']);
    return [
        'ok' => true,
        'kids' => (object) plain($f['kids']),
        'links' => (object) $links,
        'start' => $f['start'],
        'devices' => $devices,
        'progress' => (object) $f['progress'],
        'asks' => array_reverse($f['asks']),
        'keep' => $s->keepDays,
    ];
}

// ---- calls --------------------------------------------------------------------------------------------------------
switch ($_GET['do'] ?? '') {
    case 'room': // the wizard asks whether anyone can still set up, before showing a single question
        $why = $closed
            ? 'closed'
            : ($store->made() >= $most('max_setups', 100) || $store->families() >= $most('max_families', $most('max_setups', 100))
                ? 'full'
                : '');
        answer(['ok' => true, 'room' => $why === '', 'why' => $why, 'invite' => !$free, 'keep' => $store->keepDays]);

    case 'open': // the wizard asks whether this visitor may set up a family, before anyone types a page of text
    case 'create':
        if ($closed) {
            no(403, 'closed');
        }
        if (!$free) {
            $store->slowDown('invite', 10, 900);
            if (!is_string($in['invite'] ?? null) || !hash_equals(mb_strtolower($invite), mb_strtolower(trim($in['invite'])))) {
                $store->count('invite', 900);
                no(403, 'invite');
            }
        }
        // The browser may make the secret half of the grown-up's key. When an answer gets lost and the same setup is sent again, it is the same family
        $secret = $in['secret'] ?? null;
        $secret = is_string($secret) && preg_match('/^[a-z0-9]{26}$/', $secret) ? $secret : null;
        $id = $secret && $_GET['do'] === 'create' ? substr($store->sign("family|$secret"), 0, 12) : null;
        $again = $id !== null && $store->read($id) !== null;
        if (!$again && $store->made() >= $most('max_setups', 100)) {
            no(507, 'full');
        }
        // how many families one internet connection can set up in a day. Without a code this is what keeps one visitor from using up every place
        $each = $most('setups_per_connection', $free ? 5 : 10);
        if (!$again) {
            $store->slowDown('create', $each, DAY, null, 'today');
        }
        if ($_GET['do'] === 'open') {
            answer(['ok' => true, 'mail' => $mail->ready]);
        }
        $list = $in['kids'] ?? null;
        if (!is_array($list) || !$list || count($list) > MAX_KIDS) {
            no(422, 'kids');
        }
        $kids = [];
        $n = 0;
        foreach (array_values($list) as $k) {
            $kids['k' . ++$n] = kid($k) + ['rev' => 1];
        }
        $start = start($in['start'] ?? null);
        if ($again) {
            $f =
                $store->change($id, function (array &$f) use ($secret, $kids, $start, $n) {
                    if (!hash_equals($f['office'], hash('sha256', $secret))) {
                        no(409, 'used');
                    }
                    if (!$f['devices']) {
                        $f = ['kids' => $kids, 'start' => $start, 'made' => $n] + $f; // the words may have been changed before the second try
                    }
                    return $f;
                }) ?? no(404, 'key');
            answer(office($store, $id, $f) + ['office' => "$id.$secret"]);
        }
        $secret ??= Store::word(26);
        $f = [
            'office' => hash('sha256', $secret),
            'start' => $start,
            'kids' => $kids,
            'made' => $n,
            'order' => 0,
            'devices' => [],
            'progress' => [],
            'asks' => [],
        ];
        $store->take('create', $each, DAY, 'today');
        $id = $store->create($f, $most('max_families', $most('max_setups', 100)), $most('max_setups', 100), $id) ?? no(507, 'full');
        answer(office($store, $id, $f) + ['office' => "$id.$secret"]);

    case 'mail': // send the links to the grown-up who just made them. The address is used here and kept nowhere
        $id = byOfficeKey($store, $in);
        if (!$mail->ready) {
            no(409, 'no mail');
        }
        $to = Mail::address($in['to'] ?? null) ?? no(422, 'address');
        // at most 5 for a family, 5 a day to one address, 10 a day from one connection and 50 a day in all
        $store->slowDown('mail', 10, DAY);
        $store->slowDown('mail to', 5, DAY, strtolower($to));
        $store->slowDown('mail all', 50, DAY, 'all');
        $f =
            $store->change($id, function (array &$f) {
                if (($f['mails'] ?? 0) >= MAX_MAILS) {
                    no(429, 'enough');
                }
                $f['mails'] = ($f['mails'] ?? 0) + 1;
                return $f;
            }) ?? no(404, 'key');
        $store->count('mail', DAY);
        $store->count('mail to', DAY, strtolower($to));
        $store->count('mail all', DAY, 'all');
        $kids = [];
        foreach ($f['kids'] as $k => $v) {
            $kids[] = [$v['name'], playKey($store, $id, $k, $v['rev'])];
        }
        try {
            $mail->links($to, $kids, $in['key'], $store->keepDays);
            $store->problem('');
            answer(['ok' => true]);
        } catch (Throwable $e) {
            error_log('elf-tech mail: ' . $e->getMessage());
            $store->problem($e->getMessage());
            $store->uncount('mail to', strtolower($to)); // one that never left doesn't use up what this address can get in a day
            $store->change($id, function (array &$f) {
                $f['mails'] = max(0, ($f['mails'] ?? 1) - 1); // one that never left doesn't use up the family's five
            });
            no(502, 'not sent');
        }

    case 'family': // what the workshop needs to greet a kid. It is asked once each time the workshop is opened, so this is where openings are counted
        [$id, $me] = byPlayKey($store, $in);
        $f = $store->read($id) ?? no(404, 'key');
        if (!$store->opening($id, $most('opens_per_family', 500), $most('opens_per_day', 6000))) {
            no(429, 'rest');
        }
        answer(['ok' => true, 'id' => $id, 'first' => $me, 'start' => $f['start'], 'kids' => (object) plain($f['kids'])]);

    case 'visit': // the page for anyone (try/). It needs no key and gets nothing back. It is only counted, apart from the families, so a busy day there never keeps a family out
        $all = $most('opens_by_anyone', 1000);
        if ($all === 0) {
            no(403, 'closed');
        }
        $store->take('visit', 100, DAY, 'rest'); // one connection can't use up the day for everyone else
        if (!$store->visit($all)) {
            no(429, 'rest');
        }
        answer(['ok' => true]);

    case 'hello': // a screen says where it is, and picks up anything the parent asked for
        [$id, $me] = byPlayKey($store, $in);
        $d = $in['device'] ?? '';
        if (!is_string($d) || !preg_match('/^[a-z0-9]{8,32}$/', $d)) {
            no(400, 'device');
        }
        answer(
            $store->change($id, function (array &$f) use ($in, $d, $me) {
                $v = $f['devices'][$d] ?? ['order' => null];
                $v['label'] = line($in['label'] ?? null, 24) ?? 'A screen';
                $v['where'] = line($in['where'] ?? null, 32) ?? '';
                $v['seen'] = time();
                $p = $in['player'] ?? null;
                $unknown = is_string($p) && !isset($f['kids'][$p]); // removed since that page was opened, so its place is nobody's
                $v['player'] = $p !== null && is_string($p) && !$unknown ? $p : $me;
                if ($v['order'] && whole($in['done_order'] ?? null, PHP_INT_MAX) === $v['order']['id']) {
                    $v['order'] = null;
                }
                if (!$v['order'] && !$unknown && ($at = place($in))) {
                    // a set that was only just opened here doesn't put back a build that is further along on another device
                    $begun = ($v['set'] ?? '') === $at['set'] && ($v['step'] ?? 0) > 0;
                    $v = array_merge($v, $at);
                    if ($at['step'] > 0 || $begun || !isset($f['progress'][$v['player']][$at['set']])) {
                        $f['progress'][$v['player']][$at['set']] = $at;
                        $f['progress'][$v['player']] = array_slice($f['progress'][$v['player']], -24, null, true);
                    }
                }
                $f['devices'][$d] = $v;
                if (count($f['devices']) > MAX_DEVICES) {
                    uasort($f['devices'], fn($a, $b) => $b['seen'] <=> $a['seen']);
                    $f['devices'] = array_slice($f['devices'], 0, MAX_DEVICES, true);
                }
                return ['ok' => true, 'default' => $me, 'order' => $v['order']] + ($unknown ? ['unknown' => true] : []);
            }) ?? no(404, 'key'),
        );

    case 'ask': // "please consider this set next"
        [$id, $me] = byPlayKey($store, $in);
        $store->slowDown('ask', 30, 3600);
        $text = line($in['text'] ?? null, 400) ?? no(422, 'text');
        $store->count('ask', 3600);
        answer(
            $store->change($id, function (array &$f) use ($text, $in, $me) {
                $p = $in['player'] ?? null;
                $f['asks'][] = [
                    'day' => gmdate('Y-m-d'),
                    'kid' => is_string($p) && isset($f['kids'][$p]) ? $p : $me,
                    'text' => $text,
                ];
                $f['asks'] = array_slice($f['asks'], -MAX_ASKS);
                return ['ok' => true];
            }) ?? no(404, 'key'),
        );

    case 'office': // the grown-up's page: look, or change one thing
        $id = byOfficeKey($store, $in);
        $act = $in['act'] ?? 'look';
        if ($act === 'look') {
            $f = $store->read($id) ?? no(404, 'key');
            answer(office($store, $id, $f));
        }
        if ($act === 'delete') {
            $store->delete($id, true);
            answer(['ok' => true, 'gone' => true]);
        }
        $new = null;
        $out =
            $store->change($id, function (array &$f) use ($store, $id, $in, $act, &$new) {
                $k = is_string($in['kid'] ?? null) && isset($f['kids'][$in['kid']]) ? $in['kid'] : null;
                $d = is_string($in['device'] ?? null) && isset($f['devices'][$in['device']]) ? $in['device'] : null;
                switch ($act) {
                    case 'save-kid':
                        $k ?? no(404, 'kid');
                        $setup = kid($in['setup'] ?? null);
                        if (array_filter($f['progress'][$k] ?? [], fn($p) => $p['step'] > 0 || $p['done'])) {
                            unset($setup['set']); // the child has begun, maybe while the form was open, so the first set stays what it was
                        }
                        $f['kids'][$k] = $setup + array_intersect_key($f['kids'][$k], ['rev' => 1, 'set' => 1]);
                        break;
                    case 'add-kid':
                        $once = $in['once'] ?? null; // the same child sent twice, after a lost answer, is added once
                        $once = is_string($once) && preg_match('/^[a-z0-9]{12,32}$/', $once) ? $once : null;
                        if ($once && in_array($once, $f['once'] ?? [], true)) {
                            break;
                        }
                        if (count($f['kids']) >= MAX_KIDS || $f['made'] >= 999) {
                            no(422, 'kids');
                        }
                        $f['kids']['k' . ++$f['made']] = kid($in['setup'] ?? null) + ['rev' => 1];
                        if ($once) {
                            $f['once'] = array_slice([...$f['once'] ?? [], $once], -10);
                        }
                        break;
                    case 'drop-kid':
                        $k ?? no(404, 'kid');
                        if (count($f['kids']) < 2) {
                            no(422, 'last');
                        }
                        unset($f['kids'][$k], $f['progress'][$k]);
                        $f['asks'] = array_values(array_filter($f['asks'], fn($a) => $a['kid'] !== $k));
                        $f['devices'] = array_filter($f['devices'], fn($v) => $v['player'] !== $k);
                        break;
                    case 'new-link':
                        $k ?? no(404, 'kid');
                        $f['kids'][$k]['rev']++;
                        break;
                    case 'new-office':
                        $new = Store::word(26);
                        $f['office'] = hash('sha256', $new);
                        break;
                    case 'start':
                        $f['start'] = start($in['start'] ?? null);
                        break;
                    case 'clear-asks':
                        $f['asks'] = [];
                        break;
                    case 'forget':
                        $d ?? no(404, 'device');
                        unset($f['devices'][$d]);
                        break;
                    case 'cancel':
                        $d ?? no(404, 'device');
                        $f['devices'][$d]['order'] = null;
                        break;
                    case 'order':
                        $d ?? no(404, 'device');
                        $o = [];
                        if ($k) {
                            $o['player'] = $k;
                        }
                        if ($at = place($in)) {
                            $o += ['set' => $at['set'], 'step' => $at['step']];
                        }
                        if (!$o) {
                            no(422, 'order');
                        }
                        $old = $f['devices'][$d]['order'] ?? []; // a second order before the first arrives adds to it
                        if ($old && (!$k || $k === ($old['player'] ?? $k))) {
                            $o += array_diff_key($old, ['id' => 1]);
                        }
                        $f['devices'][$d]['order'] = $o + ['id' => ++$f['order']];
                        break;
                    default:
                        no(400, 'act');
                }
                return office($store, $id, $f);
            }) ?? no(404, 'key');
        answer($new ? $out + ['office' => "$id.$new"] : $out);

    case 'count': // how much the site is used, for whoever runs it. Needs the owner's code from config.php
        $code = trim((string) ($config['owner'] ?? ''));
        if (strlen($code) < 16) {
            no(403, 'off');
        }
        $store->slowDown('wrong', 30, 600);
        if (!is_string($in['key'] ?? null) || !hash_equals($code, trim($in['key']))) {
            $store->count('wrong', 600);
            no(404, 'key');
        }
        answer(
            [
                'ok' => true,
                'open' => !$closed,
                'invite' => !$free,
                'made' => $store->made(),
                'max' => $most('max_setups', 100),
                'families' => $store->families(),
                'per_family' => $most('opens_per_family', 500),
                'per_day' => $most('opens_per_day', 6000),
                'today' => gmdate('Y-m-d'),
                'anyone' => $most('opens_by_anyone', 1000),
            ] + $store->days(),
        );

    default:
        no(404, 'call');
}
