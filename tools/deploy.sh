#!/usr/bin/env bash
# Builds the site, checks it, and uploads it over SFTP. Used by the "Put Elf Tech online" action, which only runs by hand.
# Needs SFTP_HOST, SFTP_USERNAME, SFTP_PASSWORD and INVITE_CODE. SITE_URL is optional: with it, the live site is checked afterwards.
# The SFTP login should open the site's own empty folder. This never deletes anything on the server.
set -euo pipefail
cd "$(dirname "$0")/.."
for v in SFTP_HOST SFTP_USERNAME SFTP_PASSWORD INVITE_CODE; do [ -n "${!v:-}" ] || { echo "Missing: $v. Add it under Settings, Secrets and variables, Actions." >&2; exit 1; }; done

node build.js
node test/api.js | tail -1
node -e '
  const q = s => "\x27" + s.replace(/\\/g, "\\\\").replace(/\x27/g, "\\\x27") + "\x27", code = process.env.INVITE_CODE.trim();
  if (code.length < 6 || code.length > 60) { console.error("INVITE_CODE should be 6 to 60 characters."); process.exit(1); }
  require("fs").writeFileSync("dist/config.php", "<?php\nreturn [\x27invite\x27 => " + q(code) + ", \x27keep_days\x27 => 180, \x27max_families\x27 => 200];\n");'

export LFTP_PASSWORD="$SFTP_PASSWORD"
ftp() { lftp -c "set cmd:fail-exit yes; set net:max-retries 2; set net:timeout 20; set sftp:auto-confirm yes; open --env-password -u \"$SFTP_USERNAME\" \"sftp://$SFTP_HOST\"; $1"; }
# Look before uploading. The upload tool can fail without saying so, so an answer that doesn't prove it read the folder counts as a no.
all=$(ftp 'cls -1a' | sed 's|/$||')
grep -qx '\.\.\?' <<<"$all" || { echo "Stopped, nothing uploaded. The folder could not be read. Check the SFTP secrets." >&2; exit 1; }
there=$(grep -vx '\.\.\?' <<<"$all" || true)
if [ -n "$there" ] && ! { grep -qx 'store.php' <<<"$there" && grep -qx 'kid-form.js' <<<"$there"; }; then
  echo "Stopped, nothing uploaded. This login opens a folder that already holds something else, and Elf Tech needs one of its own." >&2; exit 1
fi
ftp 'mirror -R --no-perms --verbose=1 dist/ ./'
got=$(ftp 'cat play/engine.js' | sha256sum); [ "$got" = "$(sha256sum < dist/play/engine.js)" ] || { echo "The upload did not finish." >&2; exit 1; }
echo "Uploaded."

if [ -n "${SITE_URL:-}" ]; then
  url="${SITE_URL%/}"; bad=0; say() { echo "$1  $2"; [ "$1" = ok ] || bad=1; }
  code() { curl -sS -o /dev/null -m 25 -w '%{http_code}' "$@" || true; }
  post() { curl -sS -m 25 -H 'Content-Type: application/json' -d "$2" "$url/api.php?do=$1" || true; }
  [ "$(code "$url/setup/")" = 200 ] && say ok 'the setup page opens' || say NO 'the setup page does not open'
  [[ "$(post open '{"invite":"not-the-code-at-all"}')" == *'"why":"invite"'* ]] && say ok 'the server answers and turns away a wrong code' || say NO 'the server does not answer as it should. Is this folder running PHP 8.1 or newer?'
  [ -z "$(curl -sS -m 25 "$url/config.php" | grep -i invite || true)" ] && say ok 'the settings file shows nothing' || say NO 'the settings file can be read: take the site down'
  c=$(code "$url/data/secret.php"); [[ "$c" =~ ^4 ]] && say ok 'the data folder is closed' || say NO "the data folder answered $c"
  exit $bad
fi
