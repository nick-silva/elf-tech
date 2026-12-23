// node test/mail.js   Sends the setup mail to a pretend mail server on this computer and reads what arrives. Nothing leaves it.
const { spawn, execFileSync } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  net = require('net'),
  tls = require('tls'),
  assert = require('assert');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-mail-')),
  keys = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-keys-')),
  web = 8124,
  base = `http://127.0.0.1:${web}/`,
  SITE = 'https://your-site.example/elf-tech';
fs.cpSync(path.join(__dirname, '..', 'dist'), dir, { recursive: true });
execFileSync(
  'openssl',
  [
    'req',
    '-x509',
    '-newkey',
    'rsa:2048',
    '-nodes',
    '-days',
    '2',
    '-subj',
    '/CN=localhost',
    '-addext',
    'subjectAltName=DNS:localhost',
    '-keyout',
    keys + '/k',
    '-out',
    keys + '/c'
  ],
  { stdio: 'ignore' }
);
fs.writeFileSync(keys + '/send', `#!/bin/sh\ncat > ${keys}/sendmail\n`, { mode: 0o755 });
const cert = { key: fs.readFileSync(keys + '/k'), cert: fs.readFileSync(keys + '/c') };
let got = [],
  rule = {};
function talk(sock, secure, startTls) {
  let buf = '',
    data = null,
    login = 0;
  const m = { secure };
  const say = s => sock.write(s + '\r\n');
  say('220 pretend');
  sock.on('error', () => {});
  sock.on('data', function on(d) {
    buf += d.toString('latin1');
    let i;
    while ((i = buf.indexOf('\r\n')) >= 0) {
      const l = buf.slice(0, i);
      buf = buf.slice(i + 2);
      if (data) {
        if (l === '.') {
          m.raw = data.join('\r\n');
          got.push(m);
          data = null;
          say('250 taken');
        } else data.push(l.replace(/^\./, ''));
        continue;
      }
      if (login) {
        const v = Buffer.from(l, 'base64').toString();
        if (login === 1) {
          m.user = v;
          login = 2;
          say('334 UGFzc3dvcmQ6');
        } else {
          m.password = v;
          login = 0;
          say(rule.login === false ? '535 wrong' : '235 fine');
        }
        continue;
      }
      if (/^EHLO/.test(l)) {
        say('250-pretend');
        if (startTls && !m.secure) say('250-STARTTLS');
        say('250 AUTH LOGIN');
      } else if (l === 'STARTTLS') {
        say('220 go');
        sock.removeListener('data', on);
        talkOn(new tls.TLSSocket(sock, { isServer: true, ...cert }));
        return;
      } else if (l === 'AUTH LOGIN') {
        login = 1;
        say('334 VXNlcm5hbWU6');
      } else if (/^MAIL FROM/.test(l)) {
        m.from = l;
        say(rule.from === false ? '550 Sender address is not allowed. someone@secret.example' : '250 ok');
      } else if (/^RCPT TO/.test(l)) {
        (m.to = m.to || []).push(l);
        say('250 ok');
      } else if (l === 'DATA') {
        data = [];
        say('354 go');
      } else if (l === 'QUIT') {
        say('221 bye');
        sock.end();
      } else say('500 what');
    }
  });
  const talkOn = s => {
    s.write = s.write.bind(s);
    let first = true;
    talk(
      {
        on: s.on.bind(s),
        removeListener: s.removeListener.bind(s),
        end: s.end.bind(s),
        write: v => {
          if (first) {
            first = false;
            return;
          }
          s.write(v);
        }
      },
      true,
      false
    );
  };
}
const plain = net.createServer(s => (rule.silent ? s.on('error', () => {}) : talk(s, false, true))),
  ssl = tls.createServer(cert, s => talk(s, true, false)).on('tlsClientError', () => {});
const conf = (mail, site = SITE) =>
  fs.writeFileSync(
    dir + '/config.php',
    `<?php return json_decode(${JSON.stringify(JSON.stringify({ invite: 'cocoa9', site, mail })).replace(/\$/g, '\\$')}, true);`
  );
const call = async (what, body) => {
  const r = await fetch(base + 'api.php?do=' + what, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return { code: r.status, ...(await r.json()) };
};
const family = async (...names) =>
  call('create', {
    invite: 'cocoa9',
    start: [38, -118],
    kids: names.map(name => ({
      name,
      badge: [['Reading', 'always at it']],
      late: false,
      santa: ['Hi there.'],
      ending: 'Well done.'
    }))
  });
const calm = () => {
  fs.rmSync(dir + '/data/slow', { recursive: true, force: true });
  fs.mkdirSync(dir + '/data/slow', { recursive: true });
};
const read = m => {
  const mark = /boundary="([^"]+)"/.exec(m.raw)[1],
    [head] = m.raw.split('\r\n\r\n'),
    parts = m.raw
      .split('--' + mark)
      .slice(1, 3)
      .map(p => Buffer.from(p.split('\r\n\r\n')[1], 'base64').toString());
  return { head, text: parts[0], html: parts[1] };
};
const files = d =>
  fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(d + '/' + e.name) : [d + '/' + e.name]));
let n = 0;
const test = async (name, f) => {
  got = [];
  rule = {};
  await f();
  n++;
  console.log('ok  ' + name);
};
(async () => {
  await new Promise(r => plain.listen(2525, '127.0.0.1', r));
  await new Promise(r => ssl.listen(2465, '127.0.0.1', r));
  const php = spawn(
    'php',
    ['-d', 'opcache.enable=0', '-d', 'sendmail_path=' + keys + '/send -t -i', '-S', `127.0.0.1:${web}`, '-t', dir],
    { stdio: 'ignore', env: { ...process.env, SSL_CERT_FILE: keys + '/c', PHP_CLI_SERVER_WORKERS: '4' } }
  );
  process.on('exit', () => php.kill());
  const box = {
    from: 'elves@your-site.example',
    name: 'Elf Tech',
    host: 'localhost',
    port: 2525,
    secure: 'none',
    password: 'pa$$ "w\\ord'
  };
  conf(box);
  for (let i = 0; i < 50; i++)
    try {
      await fetch(base);
      break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 100));
    }
  await test('the mail arrives with every link, clearly told apart', async () => {
    const f = await family('Maple', 'Zoë');
    assert.equal((await call('open', { invite: 'cocoa9' })).mail, true);
    const r = await call('mail', { key: f.office, to: ' Gran@Example.com ' });
    assert.equal(r.code, 200);
    assert.equal(got.length, 1);
    const m = got[0],
      t = read(m);
    assert.deepEqual(m.to, ['RCPT TO:<Gran@Example.com>']);
    assert.equal(m.from, 'MAIL FROM:<elves@your-site.example>');
    assert.equal(m.password, box.password);
    assert.equal(m.user, box.from);
    for (const s of [t.text, t.html])
      for (const l of [`${SITE}/play/#${f.links.k1}`, `${SITE}/play/#${f.links.k2}`, `${SITE}/office/#${f.office}`])
        assert(s.includes(l), l);
    assert(t.text.includes('Zoë'));
    assert(!/Hi there/.test(t.text));
    assert(m.raw.split('\r\n').every(l => l.length < 990));
    fs.writeFileSync(path.join(os.tmpdir(), 'elf-mail.html'), t.html);
    fs.writeFileSync(path.join(os.tmpdir(), 'elf-mail.txt'), t.head + '\n\n' + t.text);
    const secret = files(dir + '/data')
      .map(p => p + fs.readFileSync(p, 'utf8'))
      .join('');
    assert(!/gran@|example\.com/i.test(secret), 'the address is kept nowhere');
    assert(!secret.includes(f.office.split('.')[1]));
  });
  await test('extra headers and extra receivers are refused', async () => {
    const f = await family('Ada');
    for (const to of [
      'a@b.co\r\nBcc: x@y.co',
      'a@b.co,c@d.co',
      'a@b.co c@d.co',
      'A <a@b.co>',
      'a@b.co>\r\nDATA',
      '"a b"@c.co',
      '',
      5,
      null,
      ['a@b.co'],
      'nobody',
      'x'.repeat(250) + '@b.co'
    ])
      assert.equal((await call('mail', { key: f.office, to })).code, 422, String(to));
    assert.equal(got.length, 0);
    calm();
  });
  await test('only the holder of the grown-up link can send', async () => {
    const f = await family('Ada');
    assert.equal((await call('mail', { key: f.links.k1, to: 'a@b.co' })).code, 404);
    assert.equal((await call('mail', { key: 'x', to: 'a@b.co' })).code, 404);
    assert.equal(got.length, 0);
    calm();
  });
  await test('five mails to a family, then no more', async () => {
    const f = await family('Ada');
    for (let i = 0; i < 5; i++) assert.equal((await call('mail', { key: f.office, to: `p${i}@b.co` })).code, 200);
    assert.equal((await call('mail', { key: f.office, to: 'p9@b.co' })).code, 429);
    assert.equal(got.length, 5);
    calm();
  });
  await test('ten a day from one place, five a day to one address', async () => {
    const a = await family('Ada'),
      b = await family('Bo'),
      c = await family('Cy');
    for (let i = 0; i < 5; i++) await call('mail', { key: a.office, to: 'same@b.co' });
    assert.equal((await call('mail', { key: b.office, to: 'Same@b.co' })).code, 429);
    for (let i = 0; i < 5; i++) assert.equal((await call('mail', { key: b.office, to: `q${i}@b.co` })).code, 200);
    assert.equal((await call('mail', { key: c.office, to: 'r@b.co' })).code, 429);
    calm();
  });
  await test('private connections work both ways', async () => {
    conf({ ...box, port: 2465, secure: 'ssl' });
    let f = await family('Ada');
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 200);
    assert(got[0].secure);
    conf({ ...box, port: 2525, secure: 'tls' });
    f = await family('Ada');
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 200);
    assert(got[1].secure && got[1].password === box.password);
    calm();
  });
  await test('a certificate for another name is refused', async () => {
    conf({ ...box, host: '127.0.0.1', port: 2465, secure: 'ssl' });
    const f = await family('Ada');
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 502);
    assert.equal(got.length, 0);
    calm();
  });
  await test('when the mail fails, the setup stands and the reason is noted without addresses', async () => {
    conf(box);
    rule = { from: false };
    const f = await family('Ada');
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 502);
    assert((await call('office', { key: f.office })).ok);
    const why = fs.readFileSync(dir + '/data/mail-problem.php', 'utf8');
    assert(/not allowed/.test(why) && !/@/.test(why));
    assert.equal((await (await fetch(base + 'data/mail-problem.php')).text()).trim(), '');
    rule = { login: false };
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 502);
    assert(/the password was answered/.test(fs.readFileSync(dir + '/data/mail-problem.php', 'utf8')));
    rule = {};
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 200);
    assert(!fs.existsSync(dir + '/data/mail-problem.php'));
    conf({ ...box, port: 2599 });
    for (let i = 0; i < 8; i++) {
      assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 502);
      calm();
    }
    conf(box);
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 200, 'mails that never left don’t use up the five');
    calm();
    const g = await family('Bela');
    conf({ ...box, port: 2599 });
    for (let i = 0; i < 6; i++) assert.equal((await call('mail', { key: g.office, to: 'c@d.co' })).code, 502);
    conf(box);
    assert.equal((await call('mail', { key: g.office, to: 'c@d.co' })).code, 200, 'nor what the address can get in a day');
    calm();
  });
  await test('without a mail server it uses PHP mail()', async () => {
    conf({ from: box.from });
    const f = await family('Ada');
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 200);
    const t = fs.readFileSync(keys + '/sendmail', 'utf8');
    assert(/^To: a@b\.co/m.test(t) && /^From: Elf Tech <elves@/m.test(t));
    calm();
  });
  await test('an older config.php still works, and nothing offers to send', async () => {
    fs.writeFileSync(dir + '/config.php', "<?php return ['invite' => 'cocoa9', 'keep_days' => 180, 'max_families' => 200];");
    assert.equal((await call('open', { invite: 'cocoa9' })).mail, false);
    const f = await family('Ada');
    assert(f.ok);
    assert.equal((await call('mail', { key: f.office, to: 'a@b.co' })).code, 409);
  });
  await test('mail stays off without a proper site address or sender', async () => {
    for (const [m, s] of [
      [box, ''],
      [box, 'http://your-site.example/x'],
      [box, 'https://x.co/"><b>'],
      [{ ...box, from: 'a@b.co\r\nBcc: c@d.co' }, SITE],
      [{ ...box, from: '' }, SITE]
    ]) {
      conf(m, s);
      assert.equal((await call('open', { invite: 'cocoa9' })).mail, false, s + m.from);
    }
  });
  console.log(n + ' mail checks passed');
  process.exit(0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
