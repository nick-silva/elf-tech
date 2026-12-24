// node test/api.js   Starts PHP's own web server on a copy of dist/ and checks the rules that matter. Needs node 20+ and php 8.
const { spawn } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  assert = require('assert');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-')),
  port = 8123,
  base = `http://127.0.0.1:${port}/`;
fs.cpSync(path.join(__dirname, '..', 'dist'), dir, { recursive: true });
fs.writeFileSync(dir + '/config.php', "<?php return ['invite' => 'Cocoa Test 9', 'keep_days' => 180, 'max_families' => 4];");
const php = spawn('php', ['-d', 'opcache.enable=0', '-S', `127.0.0.1:${port}`, '-t', dir], {
  stdio: 'ignore',
  env: { ...process.env, PHP_CLI_SERVER_WORKERS: '8' }
});
process.on('exit', () => php.kill());
const call = async (what, body, h = {}) => {
  const r = await fetch(base + 'api.php?do=' + what, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...h },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
  const t = await r.text();
  return { code: r.status, ...JSON.parse(t || '{}') };
};
const kid = (name, more) => ({
    name,
    badge: [['Curiosity', 'off the chart']],
    late: false,
    santa: ['Hello there.'],
    ending: 'Well done.',
    ...more
  }),
  invite = 'cocoa test 9',
  start = [38, -118];
const calm = () => fs.rmSync(dir + '/data/slow', { recursive: true, force: true }) || fs.mkdirSync(dir + '/data/slow');
let n = 0;
const test = async (name, f) => {
  await f();
  n++;
  console.log('ok  ' + name);
};
(async () => {
  for (let i = 0; i < 50; i++)
    try {
      await fetch(base);
      break;
    } catch (e) {
      await new Promise(r => setTimeout(r, 100));
    }
  let A, B;
  await test('setup needs the invite code', async () => {
    assert.equal((await call('create', { invite: 'nope', kids: [kid('Ada')], start })).code, 403);
    assert.equal((await call('open', { invite })).code, 200);
  });
  await test('a family gets one play link per kid and one office link', async () => {
    A = await call('create', { invite, kids: [kid('Ada'), kid('Béla')], start });
    B = await call('create', { invite, kids: [kid('Cy')], start });
    assert(A.ok && B.ok);
    assert.deepEqual(Object.keys(A.links), ['k1', 'k2']);
    assert(A.office.length > 35);
  });
  await test('a play link opens its own kid and shows no office key', async () => {
    const r = await call('family', { key: A.links.k2 });
    assert.equal(r.first, 'k2');
    assert.equal(r.kids.k2.name, 'Béla');
    assert(!JSON.stringify(r).includes(A.office.split('.')[1]));
    assert(!('rev' in r.kids.k1) && !('links' in r));
  });
  await test('one family cannot open or change another', async () => {
    const [ida] = A.office.split('.'),
      [idb, sb] = B.office.split('.');
    assert.equal((await call('office', { key: `${ida}.${sb}` })).code, 404);
    assert.equal((await call('family', { key: A.links.k1.replace(ida, idb) })).code, 404);
    assert.equal((await call('office', { key: A.links.k1 })).code, 404);
    assert.equal((await call('office', { key: B.office, act: 'save-kid', kid: 'k2', setup: kid('X') })).code, 404);
  });
  await test('odd keys are refused', async () => {
    for (const key of ['', null, 5, [], '../secret', 'a.b', '../../config.k1.x', A.office + 'x', A.office.toUpperCase()]) {
      assert.equal((await call('office', { key })).code, 404);
      assert.equal((await call('family', { key })).code, 404);
    }
    calm();
  });
  await test('text with links, markup or too much length is refused', async () => {
    for (const bad of [
      kid('http://x.y'),
      kid('<b>'),
      kid('A'.repeat(21)),
      kid('Ada', { santa: [] }),
      kid('Ada', { santa: ['x'.repeat(241)] }),
      kid('Ada', { santa: ['see www.example.com'] }),
      kid('Ada', { santa: Array(6).fill('hi') }),
      kid('Ada', { badge: [] }),
      kid('Ada', { badge: [['a']] }),
      kid(''),
      'x',
      null
    ])
      assert.equal((await call('office', { key: A.office, act: 'add-kid', setup: bad })).code, 422, JSON.stringify(bad));
  });
  await test('fields that are not asked for are dropped', async () => {
    await call('office', {
      key: A.office,
      act: 'save-kid',
      kid: 'k1',
      setup: kid('Ada', { birthday: '2017-01-01', school: 'x' })
    });
    const f = fs.readFileSync(`${dir}/data/families/${A.office.split('.')[0]}.php`, 'utf8');
    assert(!/birthday|school|2017/.test(f));
    assert(!f.includes(A.office.split('.')[1]), 'office key is not stored');
    assert(!f.includes(A.links.k1.split('.')[2]), 'play key is not stored');
  });
  const dev = 'devicedevice1',
    hello = (more = {}, key = A.links.k1) =>
      call('hello', {
        key,
        device: dev,
        label: 'iPad',
        where: 'building',
        player: 'k1',
        set: 'scorpion',
        step: 7,
        done: false,
        done_order: 0,
        ...more
      });
  await test('screens report in, orders arrive once', async () => {
    assert((await hello()).ok);
    let o = await call('office', { key: A.office });
    assert.equal(o.devices[0].step, 7);
    assert.equal(o.progress.k1.scorpion.step, 7);
    o = await call('office', { key: A.office, act: 'order', device: dev, kid: 'k2' });
    o = await call('office', { key: A.office, act: 'order', device: dev, set: 'scorpion', step: 20 });
    const h = await hello();
    assert.deepEqual([h.order.player, h.order.set, h.order.step], ['k2', 'scorpion', 20]);
    assert.equal((await hello({ player: 'k2', step: 20, done_order: h.order.id })).order, null);
    o = await call('office', { key: A.office });
    assert.equal(o.devices[0].player, 'k2');
    assert.equal(o.progress.k2.scorpion.step, 20);
    assert.equal(o.progress.k1.scorpion.step, 7);
  });
  await test('only looking at the workshop on another device doesn’t put a build back', async () => {
    const at = async () => (await call('office', { key: A.office })).progress.k1.emberkeep.step,
      say = (device, step) => call('hello', { key: A.links.k1, device, player: 'k1', set: 'emberkeep', step });
    await say('tablettablet', 60);
    await say('phonephone12', 0);
    assert.equal(await at(), 60, 'a phone that only opened it');
    await say('tablettablet', 0);
    assert.equal(await at(), 0, 'the tablet itself, after starting again');
    const o = await call('hello', { key: A.links.k1, device: 'doordoordoor', player: 'k1' });
    assert(o.ok && !(await call('office', { key: A.office })).devices.find(d => d.device === 'doordoordoor').set);
  });
  await test('a child who was removed, on a page that is still open, changes nobody’s place', async () => {
    const o = await call('hello', { key: A.links.k1, device: 'tablettablet', player: 'k9', set: 'emberkeep', step: 44 });
    assert(o.ok && o.unknown);
    assert.equal((await call('office', { key: A.office })).progress.k1.emberkeep.step, 0);
  });
  await test('requests are kept, trimmed to size and cleared', async () => {
    assert((await call('ask', { key: A.links.k1, text: 'A castle\n with a moat', player: 'k1' })).ok);
    assert.equal((await call('ask', { key: A.links.k1, text: 'x'.repeat(401) })).code, 422);
    let o = await call('office', { key: A.office });
    assert.equal(o.asks[0].text, 'A castle with a moat');
    assert.equal((await call('office', { key: A.office, act: 'clear-asks' })).asks.length, 0);
  });
  await test('twenty calls at once lose nothing', async () => {
    await Promise.all(Array.from({ length: 20 }, (_, i) => call('ask', { key: A.links.k2, text: 'wish ' + i })));
    assert.equal((await call('office', { key: A.office })).asks.length, 20);
    calm();
  });
  await test('a new link retires the old one', async () => {
    const old = A.links.k1,
      o = await call('office', { key: A.office, act: 'new-link', kid: 'k1' });
    assert.equal((await call('family', { key: old })).code, 404);
    assert((await call('family', { key: o.links.k1 })).ok);
    A.links = o.links;
    const r = await call('office', { key: A.office, act: 'new-office' });
    assert.equal((await call('office', { key: A.office })).code, 404);
    assert((await call('office', { key: r.office })).ok);
    A.office = r.office;
  });
  await test('removing a kid removes their place and link', async () => {
    const o = await call('office', { key: A.office, act: 'drop-kid', kid: 'k2' });
    assert(!o.kids.k2 && !o.progress.k2 && !o.asks.length);
    assert.equal((await call('family', { key: A.links.k2 })).code, 404);
    assert.equal((await call('office', { key: A.office, act: 'drop-kid', kid: 'k1' })).code, 422);
    assert.equal(Object.keys((await call('office', { key: A.office, act: 'add-kid', setup: kid('Dee') })).kids)[1], 'k3');
  });
  await test('other sites, other methods and big bodies are refused', async () => {
    assert.equal((await call('family', { key: A.links.k1 }, { Origin: 'https://elsewhere.example' })).code, 403);
    assert.equal((await call('family', { key: A.links.k1 }, { 'Content-Type': 'text/plain' })).code, 415);
    assert.equal((await call('family', 'x'.repeat(20000))).code, 413);
    assert.equal((await fetch(base + 'api.php?do=family')).status, 405);
    assert.equal((await call('family', '{')).code, 400);
  });
  await test('stored files show nothing when asked for directly', async () => {
    for (const f of [`data/families/${A.office.split('.')[0]}.php`, 'data/secret.php', 'store.php', 'config.php']) {
      const t = await (await fetch(base + f)).text();
      assert.equal(t.trim(), '', f);
    }
  });
  await test('guessing is slowed down', async () => {
    let last;
    for (let i = 0; i < 32; i++) last = await call('family', { key: 'x' });
    assert.equal(last.code, 429);
    calm();
    for (let i = 0; i < 12; i++) last = await call('open', { invite: 'guess' + i });
    assert.equal(last.code, 429);
    calm();
  });
  await test('there is a limit on families, and old ones go by themselves', async () => {
    await call('create', { invite, kids: [kid('E')], start });
    await call('create', { invite, kids: [kid('F')], start });
    assert.equal((await call('create', { invite, kids: [kid('G')], start })).code, 507);
    const old = `${dir}/data/families/${B.office.split('.')[0]}.php`,
      t = Date.now() / 1000 - 181 * 86400;
    fs.utimesSync(old, t, t);
    assert.equal((await call('office', { key: B.office })).code, 404);
    assert(!fs.existsSync(old));
  });
  await test('the same setup or child sent twice, after a lost answer, is made once', async () => {
    calm();
    for (const f of fs.readdirSync(dir + '/data/families')) fs.rmSync(dir + '/data/families/' + f);
    const secret = 'abcdefghijkmnpqrstuvwxyz23',
      made = () => fs.readdirSync(dir + '/data/families').length,
      send = name => call('create', { invite, secret, kids: [kid(name)], start }),
      [a, b] = await Promise.all([send('Ada'), send('Ada')]);
    assert(a.ok && b.ok && a.office === b.office && a.links.k1 === b.links.k1);
    assert.equal(made(), 1);
    assert.equal((await send('Adda')).kids.k1.name, 'Adda', 'a word changed before the second try');
    await call('hello', { key: a.links.k1, device: 'tablettablet', player: 'k1', set: 'scorpion', step: 3 });
    assert.equal((await send('Zed')).kids.k1.name, 'Adda', 'once somebody plays, it stays as it is');
    const add = () => call('office', { key: a.office, act: 'add-kid', once: 'onceonceonce', setup: kid('Bo') });
    assert.deepEqual([Object.keys((await add()).kids).length, Object.keys((await add()).kids).length], [2, 2]);
    assert.equal(made(), 1);
    A = a;
  });
  await test('names and words: no web addresses in a name, and joined emoji stay whole', async () => {
    for (const [name, code] of [
      ['evil.com', 422],
      ['x.com', 422],
      ['my-site.example', 422],
      ['J.J.', 200],
      ['St. John', 200],
      ['Zoë', 200]
    ])
      assert.equal((await call('office', { key: A.office, act: 'save-kid', kid: 'k1', setup: kid(name) })).code, code, name);
    const o = await call('office', { key: A.office, act: 'save-kid', kid: 'k1', setup: kid('Ada', { santa: ['Hi 👩‍🚀!'] }) });
    assert.equal(o.kids.k1.santa[0], 'Hi 👩‍🚀!');
  });
  await test('delete means gone', async () => {
    const f = `${dir}/data/families/${A.office.split('.')[0]}.php`;
    assert((await call('office', { key: A.office, act: 'delete' })).gone);
    assert(!fs.existsSync(f));
    assert.equal((await call('office', { key: A.office })).code, 404);
    assert.equal((await hello()).code, 404);
  });
  await test('no invite code set means nobody can set up', async () => {
    fs.writeFileSync(dir + '/config.php', "<?php return ['invite' => ''];");
    const r = await call('open', { invite: '' });
    assert.equal(r.code, 403);
    assert.equal(r.why, 'closed');
  });
  await test('only a plain false lets people in without a code, and old links still work then', async () => {
    const say = c => fs.writeFileSync(dir + '/config.php', `<?php return ${c};`);
    for (const v of ["'false'", '0', "''", 'null', 'true', '[]']) {
      calm();
      say(`['invite' => 'cocoa', 'invite_needed' => ${v}]`);
      assert.equal((await call('room', {})).invite, true, v);
      assert.deepEqual(
        [(await call('open', {})).why, (await call('create', { kids: [kid('H')], start })).why],
        ['invite', 'invite'],
        v
      );
      say(`['invite' => '', 'invite_needed' => ${v}]`);
      assert.equal((await call('open', { invite: '' })).why, 'closed', v);
    }
    for (const c of ["['invite' => 'cocoa', 'invite_needed' => false]", "['invite_needed' => false]"]) {
      say(c);
      const r = await call('room', {});
      assert.deepEqual([r.room, r.invite], [true, false]);
      for (const old of [{}, { invite: '' }, { invite: 'cocoa' }, { invite: 'an older code' }])
        assert((await call('open', old)).ok);
    }
    assert((await call('create', { kids: [kid('H')], start })).ok);
    say("['invite_needed' => false, 'setups_open' => false]");
    assert.deepEqual(
      [(await call('room', {})).why, (await call('create', { kids: [kid('H')], start })).why],
      ['closed', 'closed']
    );
  });
  console.log(n + ' checks passed');
  process.exit(0);
})().catch(e => {
  console.error(e);
  process.exit(1);
});
