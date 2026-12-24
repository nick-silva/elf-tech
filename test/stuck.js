// node test/stuck.js   Plays the way children do, in a real Chrome: a thumb left on the glass, a finger that slips, the Back button,
// and a figure that runs and jumps at everything in every set. See browser.js for what it needs.
const assert = require('assert'),
  { base, nap, kid, post, errors, start } = require('./browser.js');
let n = 0,
  bad = 0,
  p = null;
const test = async (name, f) => {
  try {
    await f();
    n++;
    console.log('ok  ' + name);
  } catch (e) {
    bad++;
    console.log(`BAD ${name}\n    ${e.message.replace(/\n+/g, '\n    ').slice(0, 700)}`);
  }
};
// Runs the game's own steps by hand, without drawing. Everything random comes from one seed, so a failure can be seen again
const WILD = (set, seconds) => `(async () => { try {
  const D = 1 / 30, found = [], R = RUN; let seed = 7, calls = [];
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, free = () => new Promise(r => setTimeout(r));
  window.requestAnimationFrame = () => 0; R3.render = () => {}; Math.random = rnd;
  const rescue = R.unstick; R.unstick = function () { rescue.call(this); calls.push(this.lift && this.lift.to); };
  const inside = q => !!q && R.hollow({ x: q[0] ?? q.x, y: q[1] ?? q.y, z: q[2] ?? q.z }), spot = () => R.p.toArray().map(v => v.toFixed(1)).join(', ');
  place({ set: '${set}' }); place({ step: STEPS.length }); setScene('play'); for (let i = 0; i < 15; i++) tick(D);
  const put = (x, y, z) => { R.lift = null; R.ride = false; R.p.set(x, y, z); R.v.set(0, 0, 0); R.air = R.jumps = 0; R.stuck = null; R.trail = []; R.keys.clear(); calls = []; };
  // put inside something solid, at three places in every set: he has to be out soon, by himself or by the hook, and stay out
  const solid = []; for (let i = 0; i < 4000 && solid.length < 3; i++) { const q = [(rnd() - 0.5) * 70, -0.1, (rnd() - 0.5) * 70]; if (inside(q)) solid.push(q); }
  if (solid.length < 3) found.push('only ' + solid.length + ' solid places to try');
  for (const q of solid) {
    put(...q); let out = null;
    for (let t = 0; t < 8 && out === null; t += D) { R.yaw += 0.03; R.keys.add('w'); if (rnd() < 0.05) R.jump(); tick(D); if (!R.lift && !inside(R.p)) out = t; }
    R.keys.clear(); tick(D);
    if (out === null || out > 4 || inside(R.p) || calls.length > 1) found.push('shut in at ' + q.map(v => v.toFixed(1)) + ': ' + (out === null ? 'still there after 8 s' : 'out after ' + out.toFixed(1) + ' s') + ', ' + calls.length + ' rescues');
  }
  // running and jumping at things, mostly near the middle
  put(0, -0.05, 33); let way = 0, hold = 0, at = [0, 33, 0];
  for (let t = 0, i = 0; t < ${seconds}; t += D, i++) {
    if ((hold -= D) < 0) { hold = 0.4 + rnd() * 2.2; way = rnd() < 0.6 ? Math.atan2(R.p.x - (rnd() - 0.5) * 24, R.p.z - (rnd() - 0.5) * 24) : rnd() * 6.3; }
    R.yaw = way; R.lookT = NOW; R.keys.add('w'); if (rnd() < D * 0.9 || (R.ride && rnd() < D)) R.jump();
    const was = calls.length; tick(D); if (i % 300 === 0) await free();
    if (calls.length > was && inside(calls[calls.length - 1])) found.push('the hook put him inside something');
    if (Math.hypot(R.p.x - at[0], R.p.z - at[1]) > 1.6 || R.lift || R.ride) at = [R.p.x, R.p.z, t];
    else if (t - at[2] > 15) { found.push('held for 15 seconds at ' + spot()); at[2] = t; }
  }
  return { found, ends: [R.p.x, R.p.y, R.p.z].every(isFinite) };
} catch (e) { return { found: [e.stack.slice(0, 300)] }; } })()`;

(async () => {
  const newPage = await start(),
    a = await post('create', { invite: 'c', kids: [kid('Ada')], start: [38, -118] }),
    open = async size => {
      p = await newPage(base + 'play/#' + a.links.k1, size);
      await p.until(`typeof scene !== 'undefined' && scene === 'gate'`, 30000);
      return p;
    },
    middle = id =>
      p.run(`(r => [r.x + r.width / 2, r.y + r.height / 2])(document.getElementById('b-${id}').getBoundingClientRect())`);

  await open([390, 700]);
  await test('a thumb that rests on the glass doesn’t switch the other hand off', async () => {
    await p.until(`document.getElementById('b-connect')`, 8000);
    await nap(700);
    const [x, y] = await middle('connect'),
      thumb = [6, 400, 1];
    await p.touch('touchStart', thumb);
    await nap(400);
    await p.touch('touchStart', thumb, [x, y, 2]);
    await nap(80);
    await p.touch('touchEnd', [x, y, 2]);
    await p.until(`scene === 'link'`, 8000);
    await p.touch('touchEnd');
  });
  await test('a finger that slips on a button still presses it', async () => {
    await p.run(`setScene('shelf', { box: 'skyguard' })`);
    await p.until(`document.getElementById('b-others') && BTN.get('others').vis`, 8000);
    await nap(700);
    const [x, y] = await middle('others');
    await p.touch('touchStart', [x, y, 1]);
    for (let i = 1; i < 7; i++) {
      await p.touch('touchMove', [x + i * 3, y, 1]);
      await nap(20);
    }
    await p.touch('touchEnd');
    await p.until(`SC.shelf.st === 0`, 5000);
  });
  await test('Back goes to the front door first, and the build is kept', async () => {
    await p.run(`begin(); setScene('build', { set: 'scorpion', step: 4 })`);
    await nap(500);
    await p.touch('touchStart', [200, 300, 1]);
    await p.touch('touchEnd');
    await nap(300);
    await p.run('history.back()');
    await p.until(`scene === 'gate' && ME.sets.scorpion.step === 4`, 8000);
  });
  await test('from play mode to the kit shelf in one press, and the cogs and the set are kept', async () => {
    await p.run(
      `setScene('shelf'); place({ set: 'scorpion' }); place({ step: STEPS.length }); setScene('play'); SAVE.cogs = [2, 5]; store()`
    );
    await p.until(`document.getElementById('b-shelfgo') && BTN.get('shelfgo').vis`, 8000);
    await nap(700);
    const [x, y] = await middle('shelfgo'),
      [, y2] = await middle('exit');
    assert(Math.abs(y - y2) >= 30, 'too close to its neighbour for a finger');
    await p.touch('touchStart', [x, y, 1]);
    await nap(80);
    await p.touch('touchEnd', [x, y, 1]);
    await p.until(`scene === 'shelf'`, 8000);
    assert.deepEqual(await p.run(`[ME.sets.scorpion.cogs, ME.sets.scorpion.done]`), [[2, 5], true]);
  });
  await test('jumping leaves the camera where it is, and the last two cogs are pointed out', async () => {
    const r = await p.run(`(async () => {
      place({ set: 'scorpion' }); place({ step: STEPS.length }); setScene('play');
      const wait = n => new Promise(ok => { const f = () => (n-- ? requestAnimationFrame(f) : ok()); f(); }), said = [];
      await wait(20);
      const far = RUN.dist; for (let i = 0; i < 3; i++) { RUN.jump(); await wait(25); }
      const same = RUN.dist === far, tell = RUN.tell; RUN.tell = function (s) { said.push(s); return tell.call(this, s); };
      SAVE.cogs = RUN.spots.map((s, i) => i).slice(2); await wait(150);
      return [same, said.some(s => /Two cogs left/.test(s))];
    })()`);
    assert.deepEqual(r, [true, true]);
  });
  await p.close();

  const all = (await (await fetch(base + 'sets.js')).text()).match(/"id":"[^"]+/g).map(s => s.slice(6));
  await open([390, 700]);
  for (const set of all)
    await test(`running wild in the ${set} set`, async () =>
      assert.deepEqual(await p.run(WILD(set, 60)), { found: [], ends: true }));
  if (errors.length) {
    bad++;
    console.log('BAD errors on the page', errors.slice(0, 5));
  }
  console.log(bad ? `${bad} stuck checks FAILED` : `${n} stuck checks passed`);
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error('FAILED', e.message);
  process.exit(1);
});
