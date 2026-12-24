#!/usr/bin/env bash
# Builds the site, checks it, and uploads it over SFTP. Used by the "Put Elf Tech online" action, which only runs by hand.
# Needs SFTP_HOST, SFTP_USERNAME and SFTP_PASSWORD. The first time it also needs INVITE_CODE, to write config.php.
# A config.php that is already on the server is never touched, so change settings there.
# SITE_URL is the site's address: it is checked after the upload, and links in mail start with it. For mail, a first upload also
# takes MAIL_FROM and MAIL_PASSWORD, and MAIL_HOST, the mail server's name.
# The SFTP login should open the site's own empty folder. This never deletes anything on the server.
set -euo pipefail
cd "$(dirname "$0")/.."
for v in SFTP_HOST SFTP_USERNAME SFTP_PASSWORD; do [ -n "${!v:-}" ] || { echo "Missing: $v. Add it under Settings, Secrets and variables, Actions." >&2; exit 1; }; done

node build.js
node test/api.js | tail -1
node test/limits.js | tail -1
node test/mail.js | tail -1
for t in office play setup stuck; do node test/$t.js | tail -1; done

export LFTP_PASSWORD="$SFTP_PASSWORD"
ftp() { lftp -c "set cmd:fail-exit yes; set net:max-retries 2; set net:timeout 20; set sftp:auto-confirm yes; open --env-password -u \"$SFTP_USERNAME\" \"sftp://$SFTP_HOST\"; $1"; }
# Look before uploading. The upload tool can fail without saying so, so an answer that doesn't prove it read the folder counts as a no.
all=$(ftp 'cls -1a' | sed 's|/$||')
grep -qx '\.\.\?' <<<"$all" || { echo "Stopped, nothing uploaded. The folder could not be read. Check the SFTP secrets." >&2; exit 1; }
there=$(grep -vx '\.\.\?' <<<"$all" || true)
if [ -n "$there" ] && ! { grep -qx 'store.php' <<<"$there" && grep -qx 'kid-form.js' <<<"$there"; }; then
  echo "Stopped, nothing uploaded. This login opens a folder that already holds something else, and Elf Tech needs one of its own." >&2; exit 1
fi
if ! grep -qx 'config.php' <<<"$there"; then
  [ -n "${INVITE_CODE:-}" ] || { echo "Stopped, nothing uploaded. The first upload needs INVITE_CODE. Add it under Settings, Secrets and variables, Actions." >&2; exit 1; }
  node -e '
    const e = process.env, q = s => "\x27" + String(s).replace(/\\/g, "\\\\").replace(/\x27/g, "\\\x27") + "\x27", code = e.INVITE_CODE.trim();
    if (code.length < 10 || code.length > 60) { console.error("INVITE_CODE should be 10 to 60 characters, and hard to guess."); process.exit(1); }
    const mail = e.MAIL_FROM && e.SITE_URL ? `    \x27mail\x27 => [\x27from\x27 => ${q(e.MAIL_FROM.trim())}, \x27name\x27 => \x27Elf Tech\x27, \x27host\x27 => ${q((e.MAIL_HOST || "").trim())}, \x27port\x27 => 465, \x27password\x27 => ${q(e.MAIL_PASSWORD || "")}],\n` : "";
    require("fs").writeFileSync("dist/config.php", `<?php\nreturn [\n    \x27invite\x27 => ${q(code)},\n    \x27keep_days\x27 => 180,\n    \x27max_setups\x27 => 100,\n    \x27setups_open\x27 => true,\n    \x27opens_per_family\x27 => 500,\n    \x27opens_per_day\x27 => 6000,\n    \x27owner\x27 => \x27\x27,\n    \x27site\x27 => ${q((e.SITE_URL || "").replace(/\/+$/, ""))},\n${mail}];\n`);'
fi
# the pages go last, so nobody gets a new page while the files it asks for are still on their way. The server's own files change
# in one move each, under another name first, so that a child who opens a link meanwhile always gets an answer
php=$(for f in store mail api; do echo -n "put -O . dist/$f.php -o $f.new.php; mv $f.new.php $f.php; "; done)
ftp "mirror -R --no-perms --verbose=1 -x '\.html\$' -x '^(api|store|mail)\.php\$' dist/ ./; $php mirror -R --no-perms --verbose=1 -x '\.php\$' dist/ ./"
got=$(ftp 'cat play/engine.js' | sha256sum); [ "$got" = "$(sha256sum < dist/play/engine.js)" ] || { echo "The upload did not finish." >&2; exit 1; }
echo "Uploaded."

if [ -n "${SITE_URL:-}" ]; then
  url="${SITE_URL%/}"; bad=0; say() { echo "$1  $2"; [ "$1" = ok ] || bad=1; }
  code() { curl -sS -o /dev/null -m 25 -w '%{http_code}' "$@" || true; }
  post() { curl -sS -m 25 -H 'Content-Type: application/json' -d "$2" "$url/api.php?do=$1" || true; }
  [ "$(code "$url/setup/")" = 200 ] && say ok 'the setup page opens' || say NO 'the setup page does not open'
  [[ "$(post open '{"invite":"not-the-code-at-all"}')" =~ \"why\":\"(invite|full|closed|today)\"|\"mail\": ]] && say ok 'the server answers' || say NO 'the server does not answer as it should. Is this folder running PHP 8.1 or newer?'
  [ -z "$(curl -sS -m 25 "$url/config.php" | grep -i invite || true)" ] && say ok 'the settings file shows nothing' || say NO 'the settings file can be read: take the site down'
  c=$(code "$url/data/secret.php"); [[ "$c" =~ ^4 ]] && say ok 'the data folder is closed' || say NO "the data folder answered $c"
  echo "The link to send people is your setup page with the invite code right after a # sign. With invite_needed set to false, it is the setup page on its own." ; exit $bad
fi
