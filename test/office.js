// node test/office.js   Opens the grown-up's page in a real Chrome, with slow, lost and late answers from the server, and
// checks that the page never shows what is no longer true. Needs node 22+, php 8 and Chrome or Chromium (or CHROME=/path/to/it).
const { spawn, spawnSync } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  http = require('http'),
  assert = require('assert');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-')),
  dir = tmp + '/site',
  PHP = 8125,
  PORT = 8126,
  base = `http://127.0.0.1:${PORT}/`,
  nap = ms => new Promise(r => setTimeout(r, ms));
const chrome = [
  process.env.CHROME,
  'google-chrome',
  'google-chrome-stable',
  'chromium',
  'chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(c => c && spawnSync(c, ['--version']).status === 0);
if (!chrome || typeof WebSocket === 'undefined') {
  console.log(`office checks SKIPPED: ${chrome ? 'they need node 22 or newer' : 'no Chrome found, so set CHROME to its path'}`);
  process.exit(0);
}
fs.cpSync(process.env.DIST || path.join(__dirname, '..', 'dist'), dir, { recursive: true });
fs.writeFileSync(dir + '/config.php', "<?php return ['invite' => 'c'];");
const php = spawn('php', ['-d', 'opcache.enable=0', '-S', `127.0.0.1:${PHP}`, '-t', dir], {
  stdio: 'ignore',
  env: { ...process.env, PHP_CLI_SERVER_WORKERS: '8' }
});
const web = spawn(
  chrome,
  [
    '--headless',
    '--no-sandbox',
    '--disable-gpu',
    '--no-first-run',
    '--remote-debugging-port=0',
    '--user-data-dir=' + tmp + '/profile',
    'about:blank'
  ],
  { stdio: ['ignore', 'ignore', 'pipe'] }
);
process.on('exit', () => {
  php.kill();
  web.kill('SIGKILL');
});

// Stands between the page and PHP. "rule" sees each call to the grown-up's page after PHP has answered it, and may hold that answer back or drop it
let rule = null;
http
  .createServer((q, s) => {
    const parts = [];
    q.on('data', d => parts.push(d));
    q.on('end', async () => {
      const body = Buffer.concat(parts);
      try {
        const early = rule && rule.before && q.url.includes('do=office') && (await rule.before(JSON.parse(body)));
        if (early === 'drop') return q.socket.destroy();
        const r = await fetch(`http://127.0.0.1:${PHP}${q.url}`, {
            method: q.method,
            headers: q.method === 'POST' ? { 'Content-Type': 'application/json' } : {},
            body: q.method === 'POST' ? body : undefined
          }),
          b = Buffer.from(await r.arrayBuffer());
        if (rule && rule.after && q.url.includes('do=office') && (await rule.after(JSON.parse(body))) === 'drop')
          return q.socket.destroy();
        s.writeHead(r.status, { 'Content-Type': r.headers.get('content-type') || 'text/plain' });
        s.end(b);
      } catch (e) {
        s.destroy();
      }
    });
  })
  .listen(PORT, '127.0.0.1');

const kid = name => ({ name, badge: [['Curiosity', 'off the chart']], late: false, santa: ['Hello.'], ending: 'Well done.' });
const post = async (what, body) =>
  (
    await fetch(base + 'api.php?do=' + what, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
  ).json();
const shows = name => `document.body.textContent.includes('${name}')`,
  seen = id => `!!document.getElementById('${id}').offsetParent`,
  GONE = `${seen('shut')} && !${seen('desk')} && /all deleted/.test(document.getElementById('shut-why').textContent) && !${shows('Ada')} && !${shows('Bela')}`;
let n = 0,
  bad = 0,
  page = null;
const test = async (name, f) => {
  rule = null;
  try {
    await f();
    n++;
    console.log('ok  ' + name);
  } catch (e) {
    bad++;
    console.log(`BAD ${name}\n    ${e.message.replace(/\n+/g, '\n    ').slice(0, 700)}`);
  }
  if (page) await page.close();
  page = null;
};

(async () => {
  const at = await new Promise(r => {
      let t = '';
      web.stderr.on('data', d => {
        t += d;
        const m = t.match(/ws:\/\/\S+/);
        m && r(m[0]);
      });
    }),
    ws = new WebSocket(at);
  await new Promise(r => {
    ws.onopen = r;
  });
  let id = 0;
  const waiting = new Map(),
    errors = [];
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description);
    if (waiting.has(m.id)) {
      waiting.get(m.id)(m.result || m);
      waiting.delete(m.id);
    }
  };
  const send = (method, params = {}, sessionId) =>
    new Promise(r => {
      waiting.set(++id, r);
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  for (let i = 0; i < 50; i++)
    try {
      await fetch(`http://127.0.0.1:${PHP}/`);
      break;
    } catch (e) {
      await nap(100);
    }
  const open = async () => {
    const a = await post('create', { invite: 'c', kids: [kid('Ada'), kid('Bela')], start: [38, -118] }),
      { targetId } = await send('Target.createTarget', { url: 'about:blank' }),
      { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId);
    await send('Page.navigate', { url: base + 'office/#' + a.office }, sessionId);
    const run = async code =>
      (await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }, sessionId)).result?.value;
    const until = async (code, ms = 4000) => {
      for (const end = Date.now() + ms; Date.now() < end; await nap(40)) if (await run(code)) return;
      assert.fail(`never came true: ${code}\npage: ${await run('document.body.innerText')}`);
    };
    await until(`document.querySelectorAll('#kids .key').length === 2`);
    return (page = {
      a,
      run,
      until,
      press: q => run(`document.querySelector('${q}').click()`),
      file: `${dir}/data/families/${a.office.split('.')[0]}.php`,
      close: () => send('Target.closeTarget', { targetId })
    });
  };
  const wipe = async p => {
    await p.press('#wipe');
    await p.press('#sure-yes');
  };
  // Holds the first look back until let go. The page looks every five seconds
  const heldLook = () => {
    let go, got;
    const free = new Promise(r => {
        go = r;
      }),
      asked = new Promise(r => {
        got = r;
      });
    let used = false;
    const hold = async b => {
      if (b.act || used) return;
      used = true;
      got();
      await free;
    };
    return { hold, go, asked };
  };

  await test('after "Delete it all" nothing about the family is left on the page', async () => {
    const p = await open();
    await wipe(p);
    await p.until(GONE);
    assert(!fs.existsSync(p.file));
  });
  await test('while a slow server deletes, the page says so and doesn’t show the family', async () => {
    const p = await open();
    rule = { after: b => b.act === 'delete' && nap(1500) };
    await wipe(p);
    await p.until(`${seen('shut')} && !${seen('desk')} && /Deleting/.test(document.getElementById('shut-why').textContent)`, 700);
    await p.until(GONE);
  });
  await test('deleted, but the answer got lost', async () => {
    const p = await open();
    rule = { after: b => (b.act === 'delete' ? 'drop' : null) };
    await wipe(p);
    await p.until(GONE);
  });
  await test('not deleted, because the call never arrived: the page comes back and says so', async () => {
    const p = await open();
    rule = { before: b => (b.act === 'delete' ? 'drop' : null) };
    await wipe(p);
    await p.until(`${seen('desk')} && ${shows('Ada')} && /nothing was deleted/.test(document.getElementById('bad').textContent)`);
    assert(
      await p.run(`(r => r.top >= 0 && r.bottom <= innerHeight)(document.getElementById('bad').getBoundingClientRect())`),
      'the message is out of sight'
    );
    rule = null;
    await wipe(p);
    await p.until(GONE);
  });
  await test('no server at all: the page offers to try again, and then finds out', async () => {
    const p = await open();
    let off = true;
    rule = { after: b => (off ? 'drop' : null) };
    await wipe(p);
    await p.until(`${seen('retry')} && !${seen('desk')} && !${shows('Ada')}`);
    off = false;
    await p.press('#retry');
    await p.until(`/has been deleted/.test(document.getElementById('shut-why').textContent)`);
  });
  await test('a late look doesn’t bring back a child who was removed', async () => {
    const p = await open(),
      h = heldLook();
    rule = { after: h.hold };
    await h.asked;
    await p.run(`[...document.querySelectorAll('#kids button')].find(b => b.textContent === 'Remove').click()`);
    await p.press('#sure-yes');
    await p.until(`!${shows('Ada')} && ${shows('Bela')}`);
    h.go();
    for (let i = 0; i < 12; i++) {
      await nap(50);
      assert(!(await p.run(shows('Ada'))), 'the child came back');
    }
  });
  await test('a late look doesn’t bring back a child’s old link', async () => {
    const p = await open(),
      h = heldLook(),
      old = p.a.links.k1;
    rule = { after: h.hold };
    await h.asked;
    await p.run(`[...document.querySelectorAll('#kids button')].find(b => b.textContent === 'New link').click()`);
    await p.press('#sure-yes');
    await p.until(`!${shows(old)}`);
    h.go();
    for (let i = 0; i < 12; i++) {
      await nap(50);
      assert(!(await p.run(shows(old))), 'the old link came back');
    }
  });
  await test('a late look with the old key doesn’t close the page that just got a new link', async () => {
    const p = await open(),
      h = heldLook();
    rule = { before: h.hold };
    await h.asked;
    await p.press('#rekey');
    await p.press('#sure-yes');
    await p.until(`!!document.querySelector('#sure-link .addr')`);
    h.go();
    await nap(600);
    assert(await p.run(`${seen('desk')} && !!document.querySelector('#sure-link .addr')`));
    await p.press('#sure-no');
    await p.until(`${seen('desk')} && ${shows('Ada')}`);
    await wipe(p);
    await p.until(GONE);
    assert(!fs.existsSync(p.file));
  });
  if (errors.length) {
    bad++;
    console.log('BAD errors on the page', errors);
  }
  console.log(bad ? `${bad} office checks FAILED` : `${n} office checks passed`);
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error('FAILED', e.message);
  process.exit(1);
});
