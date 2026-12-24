// Used by office.js and play.js: PHP on a copy of dist/, a real Chrome, and something in between that can hold back or lose the server's answers.
// Needs node 22+, php 8 and Chrome or Chromium (or CHROME=/path/to/it).
const { spawn, spawnSync } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  http = require('http'),
  assert = require('assert');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-')),
  dir = tmp + '/site',
  PHP = +process.env.PHP_PORT || 8125,
  PORT = PHP + 1,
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
  console.log(
    `${path.basename(process.argv[1], '.js')} checks SKIPPED: ${chrome ? 'they need node 22 or newer' : 'no Chrome found, so set CHROME to its path'}`
  );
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
    '--use-angle=swiftshader', // draws the 3D without a graphics card
    '--enable-unsafe-swiftshader',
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

// Stands between the page and PHP. net.rule.before(body, call) sees each call first, net.rule.after once PHP has answered it. Either may wait, or drop it
const net = { rule: null }; // what happens to the calls right now
http
  .createServer((q, s) => {
    const parts = [];
    q.on('data', d => parts.push(d));
    q.on('end', async () => {
      const body = Buffer.concat(parts);
      try {
        const rule = net.rule || {},
          what = q.method === 'POST' ? q.url.split('do=')[1] : '',
          early = what && rule.before && (await rule.before(JSON.parse(body), what));
        if (early === 'drop') return q.socket.destroy();
        if (early && early.code) return s.writeHead(early.code, { 'Content-Type': 'text/html' }).end(early.text || 'Not Found');
        const r = await fetch(`http://127.0.0.1:${PHP}${q.url}`, {
            method: q.method,
            headers: q.method === 'POST' ? { 'Content-Type': 'application/json' } : {},
            body: q.method === 'POST' ? body : undefined
          }),
          b = Buffer.from(await r.arrayBuffer());
        if (what && rule.after && (await rule.after(JSON.parse(body), what)) === 'drop') return q.socket.destroy();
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

// setting up many families in one go would run into the limits on that
const patience = () => fs.rmSync(dir + '/data/slow', { recursive: true, force: true });

const errors = [];
/** Starts everything and gives back page(url, size): a new tab with run(code), until(code), go(url), touch(type, ...points) and close(). */
async function start() {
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
  const waiting = new Map();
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
  const page = async (url, size) => {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' }),
      { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    await send('Runtime.enable', {}, sessionId);
    if (size)
      await send(
        'Emulation.setDeviceMetricsOverride',
        { width: size[0], height: size[1], deviceScaleFactor: 1, mobile: size[0] < 700 },
        sessionId
      );
    if (size && size[0] < 700) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, sessionId);
    const go = to => send('Page.navigate', { url: to }, sessionId);
    await go(url);
    const run = async code =>
      (await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }, sessionId)).result?.value;
    const until = async (code, ms = 4000) => {
      for (const end = Date.now() + ms; Date.now() < end; await nap(40)) if (await run(code)) return;
      assert.fail(`never came true: ${code}\npage: ${await run('document.body.innerText')}`);
    };
    return {
      run,
      until,
      go,
      // fingers on the glass: every point is [x, y, id]
      touch: (type, ...points) =>
        send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id]) => ({ x, y, id })) }, sessionId),
      press: q => run(`document.querySelector('${q}').click()`),
      close: () => send('Target.closeTarget', { targetId })
    };
  };
  return page;
}
module.exports = { net, dir, base, nap, kid, post, patience, errors, start };
