// node test/limits.js   Checks the limits in config.php: how many setups, how many openings a day, and the owner's page with the counts.
const { spawn } = require('child_process'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  assert = require('assert');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'elf-')),
  port = 8127,
  base = `http://127.0.0.1:${port}/`,
  owner = 'a-long-code-for-the-owner';
fs.cpSync(path.join(__dirname, '..', 'dist'), dir, { recursive: true });
const set = c =>
    fs.writeFileSync(dir + '/config.php', `<?php return json_decode('${JSON.stringify({ invite: 'c', ...c })}', true);`),
  day = () => new Date().toISOString().slice(0, 10);
const php = spawn('php', ['-d', 'opcache.enable=0', '-S', `127.0.0.1:${port}`, '-t', dir], {
  stdio: 'ignore',
  env: { ...process.env, PHP_CLI_SERVER_WORKERS: '16' }
});
process.on('exit', () => php.kill());
const call = async (what, body = {}) => {
  const r = await fetch(base + 'api.php?do=' + what, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return { code: r.status, ...(await r.json()) };
};
const calm = () => {
    fs.rmSync(dir + '/data/slow', { recursive: true, force: true });
    fs.mkdirSync(dir + '/data/slow', { recursive: true });
  },
  stored = f => JSON.parse(fs.readFileSync(`${dir}/data/${f}.php`, 'utf8').split('\n').slice(1).join('\n'));
const kid = { name: 'Ada', badge: [['Curiosity', 'off the chart']], late: false, santa: ['Hello.'], ending: 'Well done.' },
  make = () => {
    calm();
    return call('create', { invite: 'c', kids: [kid], start: [38, -118] });
  };
const many = (n, f) => Promise.all(Array.from({ length: n }, f)),
  hello = key =>
    call('hello', { key, device: 'devicedevice1', label: 'iPad', where: '', player: 'k1', set: 'scorpion', step: 3 });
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
  await test('a config.php from before the limits gets the usual ones', async () => {
    set({ keep_days: 180, max_families: 200 });
    A = await make();
    assert(A.ok);
    fs.writeFileSync(
      dir + '/data/setups.php',
      fs.readFileSync(dir + '/data/setups.php', 'utf8').replace('"made":1', '"made":99')
    );
    assert.equal((await call('room')).room, true);
    B = await make();
    assert(B.ok);
    assert.deepEqual(
      [(await call('room')).why, (await call('open', { invite: 'c' })).code, (await make()).code],
      ['full', 507, 507]
    );
    set({ max_families: 200, owner });
    const c = await call('count', { key: owner });
    assert.deepEqual([c.made, c.max, c.per_family, c.per_day], [100, 100, 500, 6000]);
  });
  await test('one connection sets up five families a day without a code, and ten with one', async () => {
    const send = (c = {}) => call('create', { ...c, kids: [kid], start: [38, -118] }),
      ok = r => r.filter(a => a.ok).length,
      was = fs.readdirSync(dir + '/data/families'),
      setups = fs.readFileSync(dir + '/data/setups.php');
    fs.rmSync(dir + '/data/setups.php');
    calm();
    set({ max_families: 200, invite_needed: false });
    const r = await many(12, () => send());
    assert.equal(ok(r), 5, 'all at the same moment');
    assert(r.every(a => a.ok || (a.code === 429 && a.why === 'today')));
    assert.equal((await call('open')).why, 'today', 'said before anybody types a page of text');
    assert.equal((await call('room')).room, true);
    calm();
    const secret = 'abcdefghijkmnpqrstuvwxyz23';
    set({ max_families: 200 });
    assert.equal(ok(await many(14, () => send({ invite: 'c' }))), 10);
    calm();
    set({ max_families: 200, invite_needed: false, setups_per_connection: 2 });
    assert.equal(ok([await send({ secret }), await send(), await send()]), 2);
    assert((await send({ secret })).ok, 'a second try after a lost answer is not a new family');
    calm();
    set({ max_families: 200, max_setups: 3, invite_needed: false });
    assert.equal((await send()).code, 507, 'the limit on all families holds without a code');
    assert.equal((await call('room')).why, 'full');
    set({ max_families: 200, max_setups: 3, invite_needed: false, owner });
    assert.equal((await call('count', { key: owner })).invite, false);
    for (const f of fs.readdirSync(dir + '/data/families')) if (!was.includes(f)) fs.rmSync(dir + '/data/families/' + f);
    fs.writeFileSync(dir + '/data/setups.php', setups);
  });
  await test('a site from before the limits counts the families it has', async () => {
    fs.unlinkSync(dir + '/data/setups.php');
    set({ max_setups: 2 });
    assert.equal((await call('room')).why, 'full');
    set({ max_setups: 3 });
    assert.equal((await call('room')).room, true);
  });
  await test('eight setups at once for the last place: one gets it', async () => {
    calm();
    const r = await many(8, () => call('create', { invite: 'c', kids: [kid], start: [38, -118] }));
    assert.equal(r.filter(a => a.ok).length, 1);
    assert.equal(r.filter(a => a.code === 507).length, 7);
    assert.equal(stored('setups').made, 3);
    assert.equal(fs.readdirSync(dir + '/data/families').length, 3);
    A = r.find(a => a.ok);
  });
  await test('deleting a family doesn’t give its place back', async () => {
    assert((await call('office', { key: B.office, act: 'delete' })).gone);
    assert.equal((await call('room')).why, 'full');
    assert.equal((await make()).code, 507);
  });
  await test('with setup full or closed, families that are set up carry on', async () => {
    for (const c of [{ max_setups: 3 }, { setups_open: false }]) {
      set(c);
      assert.equal((await call('room')).room, false);
      assert((await call('family', { key: A.links.k1 })).ok);
      assert((await hello(A.links.k1)).ok);
      assert((await call('office', { key: A.office })).ok);
    }
    assert.deepEqual(
      [(await call('room')).why, (await call('open', { invite: 'c' })).why, (await make()).why],
      ['closed', 'closed', 'closed']
    );
  });
  await test('one family’s openings stop at its own limit, also when they come at once', async () => {
    const was = stored('days').days[day()][0];
    set({ max_setups: 9, opens_per_family: was + 10 });
    const r = await many(40, () => call('family', { key: A.links.k1 }));
    assert.equal(r.filter(a => a.ok).length, 10);
    assert.equal(r.filter(a => a.code === 429 && a.why === 'rest').length, 30);
    B = await make();
    assert((await call('family', { key: B.links.k1 })).ok, 'another family was kept out');
  });
  await test('all families together stop at the site’s limit', async () => {
    const was = stored('days').days[day()][0];
    set({ max_setups: 9, opens_per_day: was + 5 });
    const r = await many(20, (_, i) => call('family', { key: (i % 2 ? A : B).links.k1 }));
    assert.equal(r.filter(a => a.ok).length, 5);
    assert.equal(stored('days').days[day()][0], was + 5);
  });
  await test('past the limit, an open workshop, the grown-up’s page and deleting still work', async () => {
    assert.equal((await call('family', { key: B.links.k1 })).why, 'rest');
    assert((await hello(B.links.k1)).ok);
    assert((await call('ask', { key: B.links.k1, text: 'A boat' })).ok);
    assert((await call('office', { key: B.office })).ok);
    assert((await call('office', { key: B.office, act: 'delete' })).gone);
  });
  await test('a wrong key is a wrong key, and isn’t counted', async () => {
    const was = JSON.stringify(stored('days'));
    assert.equal((await call('family', { key: B.links.k1 })).code, 404);
    assert.equal(JSON.stringify(stored('days')), was);
    calm();
  });
  await test('the next day starts from nothing and keeps the day before', async () => {
    const v = stored('days');
    v.day = '2020-01-01';
    v.days = { '2020-01-01': [77, 3] };
    const f = dir + '/data/days.php';
    fs.writeFileSync(f, fs.readFileSync(f, 'utf8').split('\n')[0] + '\n' + JSON.stringify(v));
    assert((await call('family', { key: A.links.k1 })).ok);
    assert.deepEqual(stored('days').days, { '2020-01-01': [77, 3], [day()]: [1, 0] });
  });
  await test('a count that can’t be saved doesn’t keep a child out', async () => {
    const f = dir + '/data/days.php';
    fs.unlinkSync(f);
    fs.mkdirSync(f);
    assert((await call('family', { key: A.links.k1 })).ok);
    fs.rmdirSync(f);
  });
  await test('the page for anyone has its own limit, and never takes an opening from a family', async () => {
    set({ max_setups: 9, opens_by_anyone: 12, opens_per_day: 2, owner });
    assert((await call('family', { key: A.links.k1 })).ok);
    const was = JSON.stringify(stored('days')),
      r = await many(40, () => call('visit'));
    assert.deepEqual([r.filter(a => a.ok).length, r.filter(a => a.code === 429 && a.why === 'rest').length], [12, 28]);
    assert.deepEqual(stored('visits'), { [day()]: [12, 28] });
    assert.equal(JSON.stringify(stored('days')), was);
    set({ max_setups: 9, owner });
    calm();
    assert((await call('family', { key: A.links.k1 })).ok, 'a family was kept out');
    const c = await call('count', { key: owner });
    assert.deepEqual([c.anyone, c.visits, c.made], [1000, { [day()]: [12, 28] }, 4]);
  });
  await test('one connection can’t use up the visits of a day, and 0 closes the page', async () => {
    calm();
    const r = await many(120, () => call('visit'));
    assert.equal(r.filter(a => a.ok).length, 100);
    calm();
    set({ opens_by_anyone: 0 });
    assert.deepEqual([(await call('visit')).code, (await call('visit')).why], [403, 'closed']);
    assert((await call('family', { key: A.links.k1 })).ok);
  });
  await test('the counts need the owner’s code', async () => {
    set({ max_setups: 9 });
    assert.equal((await call('count', { key: '' })).code, 403);
    set({ max_setups: 9, owner: 'short' });
    assert.equal((await call('count', { key: 'short' })).code, 403);
    set({ max_setups: 9, owner });
    for (const key of ['', null, [owner], owner + 'x', 'c']) assert.equal((await call('count', { key })).code, 404);
    const a = await call('count', { key: owner });
    assert.deepEqual([a.ok, a.open, a.made, a.max, a.families], [true, true, 4, 9, 2]);
    assert(!/Ada|k1/.test(JSON.stringify(a)) && !JSON.stringify(a).includes(A.office.split('.')[0]), 'says who');
  });
  await test('a higher max_setups is all it takes to let more families in', async () => {
    const some = fs.readdirSync(dir + '/data/families')[0];
    for (let i = 0; i < 210; i++)
      fs.copyFileSync(`${dir}/data/families/${some}`, `${dir}/data/families/copy${String(i).padStart(8, '0')}.php`);
    set({ max_setups: 300 });
    assert.equal((await call('room')).room, true);
    set({ max_setups: 150 });
    assert.equal((await call('room')).why, 'full');
  });
  console.log(`${n} limit checks passed`);
  process.exit(0);
})().catch(e => {
  console.error('FAILED', e.message, e.stack.split('\n')[1]);
  process.exit(1);
});
