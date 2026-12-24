// node test/play.js   Opens children's links in a real Chrome and checks that a build is never lost, moved or kept from the
// child it belongs to. See browser.js for what it needs.
const assert = require('assert'),
  { net, base, nap, kid, post, patience, errors, start } = require('./browser.js');
const DOOR = `!document.getElementById('door').hidden && document.querySelector('#door h1').textContent`,
  READY = `typeof scene !== 'undefined' && scene === 'gate'`,
  STEPS_OF = (k, set = 'scorpion') => `(((DATA.players.${k} || {}).sets || {})['${set}'] || {}).step | 0`;
let n = 0,
  asked = 0,
  bad = 0;
const tabs = [];
const test = async (name, f) => {
  net.rule = null;
  try {
    await f();
    n++;
    console.log('ok  ' + name);
  } catch (e) {
    bad++;
    console.log(`BAD ${name}\n    ${e.message.replace(/\n+/g, '\n    ').slice(0, 700)}`);
  }
  while (tabs.length) await tabs.pop().close();
};

(async () => {
  const newPage = await start(),
    family = (...names) => patience() || post('create', { invite: 'c', kids: names.map(kid), start: [38, -118] }),
    office = (a, act, more) => post('office', { key: a.office, act, ...more }),
    url = key => base + 'play/#' + key;
  // opens a link and waits for the front door of the workshop. "builds" puts builds on this device first, like { k1: 30 }
  const open = async (key, builds) => {
    const p = await newPage(url(key), [390, 700]);
    tabs.push(p);
    await p.until(READY, 30000);
    for (const [k, step] of Object.entries(builds || {}))
      await p.run(`place({ who: '${k}', set: 'scorpion', step: ${step} }); begin()`);
    return p;
  };
  const at = (p, k) => p.run(STEPS_OF(k));

  await test('after "New link", the old link is refused and every build is still there', async () => {
    const a = await family('Ada', 'Bela');
    await (await open(a.links.k1, { k2: 12, k1: 30 })).close();
    tabs.pop();
    const b = await office(a, 'new-link', { kid: 'k1' }),
      p = await newPage(url(a.links.k1));
    tabs.push(p);
    await p.until(DOOR + ` === 'This link has been retired'`);
    const q = await open(b.links.k1);
    assert.deepEqual([await at(q, 'k1'), await at(q, 'k2')], [30, 12]);
  });
  await test('a link with a letter missing doesn’t lose the build', async () => {
    const a = await family('Ada'),
      p = await open(a.links.k1, { k1: 30 });
    await p.close();
    tabs.pop();
    const q = await newPage(url(a.links.k1.slice(0, -1)));
    tabs.push(q);
    await q.until(DOOR + ` === 'This link has been retired'`);
    assert.equal(await at(await open(a.links.k1), 'k1'), 30);
  });
  await test('a 404 while files are being replaced: the workshop opens from what it knows, and nothing is lost', async () => {
    const a = await family('Ada');
    await (await open(a.links.k1, { k1: 30 })).close();
    tabs.pop();
    net.rule = { before: () => ({ code: 404 }) };
    const p = await open(a.links.k1);
    assert.equal(await at(p, 'k1'), 30);
    await p.run('hello()');
    net.rule = null;
    await p.run('hello()');
    assert.equal((await office(a, 'look')).progress.k1.scorpion.step, 30, 'it still reports in afterwards');
    const b = await family('Bela'); // never opened on this device
    net.rule = { before: () => ({ code: 404 }) };
    const q = await newPage(url(b.links.k1));
    tabs.push(q);
    await q.until(DOOR + ` === 'The North Pole is not answering'`);
  });
  await test('after "Delete it all", the next visit clears the builds from the device', async () => {
    const a = await family('Ada');
    await (await open(a.links.k1, { k1: 30 })).close();
    tabs.pop();
    await office(a, 'delete');
    const p = await newPage(url(a.links.k1));
    tabs.push(p);
    await p.until(DOOR + ` === 'This link has been retired'`);
    assert.equal(await p.run(`Object.keys(localStorage).filter(k => k.includes('${a.links.k1.split('.')[0]}')).length`), 0);
  });
  await test('moving the build of a child who was added later moves that child’s build only', async () => {
    const a = await family('Ada'),
      p = await open(a.links.k1, { k1: 30 });
    await p.run('hello()');
    const b = await office(a, 'add-kid', { setup: kid('Cleo') }),
      device = b.devices[0].device;
    await office(a, 'order', { device, kid: 'k2' });
    await office(a, 'order', { device, set: 'scorpion', step: 20 });
    await p.run('window.old = true; hello()');
    await p.until(`!window.old && ${READY}`, 30000); // it opened again by itself, to meet the new child
    await p.run('hello()');
    await p.until(`WHO.name === 'Cleo' && scene === 'build'`, 20000);
    assert.deepEqual([await at(p, 'k1'), await at(p, 'k2')], [30, 20]);
    await p.run('hello()');
    const o = await office(a, 'look');
    assert.deepEqual([o.progress.k1.scorpion.step, o.progress.k2.scorpion.step, o.devices[0].order], [30, 20, null]);
  });
  await test('a removed child’s open screen leaves the other child’s place alone, and opens again', async () => {
    const a = await family('Ada', 'Bela'),
      p = await open(a.links.k1, { k1: 60 });
    await p.run('hello()');
    await p.run(`place({ who: 'k2', set: 'scorpion', step: 33 })`);
    await office(a, 'drop-kid', { kid: 'k2' });
    await p.run('window.old = true; hello()');
    await p.until(`!window.old && ${READY} && WHO.name === 'Ada'`, 30000);
    assert.equal((await office(a, 'look')).progress.k1.scorpion.step, 60);
    assert.equal(await at(p, 'k1'), 60);
  });
  await test('requests with signs the server refuses still arrive, and one that is refused doesn’t hold up the next', async () => {
    const a = await family('Ada'),
      p = await open(a.links.k1);
    const ask = (set, note) =>
      p.run(`ME.asks.push({ at: Date.now() + ${++asked}, set: '${set}', note: '${note}' }); store(); sendAsks()`);
    await ask('Space station', 'I <3 rockets, see www.rockets.example or me@home');
    await ask('A castle', 'with a moat');
    assert.deepEqual((await office(a, 'look')).asks.map(q => q.text).reverse(), [
      'Space station. I 3 rockets, see rockets.example or me home',
      'A castle. with a moat'
    ]);
    let first = true;
    net.rule = {
      before: (b, what) => what === 'ask' && first && ((first = false), { code: 422, text: '{"ok":false,"why":"text"}' })
    };
    await ask('A volcano', '');
    await ask('A lighthouse', '');
    assert.equal((await office(a, 'look')).asks[0].text, 'A lighthouse');
    assert.equal((await office(a, 'look')).asks.length, 3);
  });
  await test('on a shared tablet, each child’s link opens as that child, and a switch by the grown-up lasts', async () => {
    const a = await family('Ada', 'Bela'),
      p = await open(a.links.k2, { k2: 12 });
    await p.close();
    tabs.pop();
    const q = await open(a.links.k1);
    assert.equal(await q.run('WHO.name'), 'Ada');
    await q.run(`place({ set: 'scorpion', step: 5 }); begin()`);
    await q.run('hello()');
    await office(a, 'order', { device: (await office(a, 'look')).devices[0].device, kid: 'k2' });
    await q.run('hello()');
    await q.until(`WHO.name === 'Bela'`, 20000);
    await q.run('window.old = true; location.reload()');
    await q.until(`!window.old && ${READY}`, 30000);
    assert.equal(await q.run('WHO.name'), 'Bela');
    assert.deepEqual([await at(q, 'k1'), await at(q, 'k2')], [5, 12]);
    const r = await open(a.links.k1); // a new window, same link as last time
    assert.equal(await r.run('WHO.name'), 'Bela');
  });
  // From the front door to the first brick, for every set a grown-up can pick, by pressing the workshop's own buttons.
  // Everything it writes or says on the way is kept, and none of it may be about another set.
  const FIRST_VISIT = `(async () => { try {
    const said = new Set(), draw = G2.fillText, nap = () => new Promise(r => setTimeout(r)), id = WHO.set || ORDER()[0], went = [];
    G2.fillText = function (s, ...a) { said.add(String(s)); return draw.call(this, s, ...a); };
    const press = async b => {
      for (let i = 0; i < 900; i++) {
        const q = BTN.get(b);
        if (q && q.fn && q.seen > 0 && !wipeTo && wipeT < 0) { q.fn(); tick(0.05); return went.push(b); }
        tick(0.05);
        if (i % 20 === 0) await nap();
      }
      throw new Error('no way on at ' + scene + ', wanted ' + b + ', after ' + went);
    };
    const to = async s => { for (let i = 0; i < 1500; i++) { if (scene === s && !wipeTo && wipeT < 0) return; tick(0.05); if (i % 20 === 0) await nap(); } throw new Error('never got to ' + s); };
    R3.render = () => {}; // the words are what counts here, and without the 3D it goes fast
    await to('gate');
    await press('connect'); await to('link'); await to('badge');
    for (let i = 0; i < 5; i++) await press('scan');
    await press('down'); await to('shaft'); await to('floor');
    for (let i = 0; i < 40 && wipeTo == null; i++) await press('next');
    await to('plans');
    const at = [SET.id];
    for (let i = 0; i <= BAGS.length; i++) await press('nx');
    await press('pr'); await to('print'); SC.print.p = 0.2; tick(0.05); SC.print.p = 0.8; tick(0.05); SC.print.p = 0.999;
    await press('shelf'); await to('shelf');
    at.push(SC.shelf.ids[SC.shelf.sel]);
    await press('open'); await press('bag1'); await to('build');
    B.tear();
    for (let i = 0; i < 600 && SAVE.step < 1; i++) { if (i % 20 === 19) { B.auto(); await nap(); } tick(0.05); }
    at.push(SET.id);
    const others = ORDER().filter(o => o !== id).map(o => SETS[o].name);
    return { at, id, step: SAVE.step, name: SETS[id].name, wrong: [...said].filter(s => others.some(o => s.toLowerCase().includes(o.toLowerCase()))), named: [...said].some(s => s.includes(SETS[id].name)), stray: [...said].filter(s => id !== 'scorpion' && /pyramid|scorpion/i.test(s)) };
  } catch (e) { return { why: e.message }; } })()`;
  await test('a pick that is no set at all opens the workshop with the first one', async () => {
    const a = await post('create', { invite: 'c', kids: [{ ...kid('Ada'), set: 'constructor' }], start: [38, -118] }),
      p = await open(a.links.k1);
    assert.equal(await p.run('SET.id'), 'scorpion');
    await p.run(`place({ set: 'constructor' })`);
    assert.equal(await p.run('SET.id'), 'scorpion');
  });
  const all = (await (await fetch(base + 'sets.js')).text()).match(/"id":"[^"]+/g).map(s => s.slice(6)),
    picks = [undefined, ...all];
  while (picks.length) {
    patience();
    const six = picks.splice(0, 6),
      a = await post('create', {
        invite: 'c',
        kids: six.map(set => ({ ...kid('Ada'), ...(set ? { set } : {}) })),
        start: [38, -118]
      });
    for (const [i, set] of six.entries())
      await test(
        set
          ? `the whole first visit is about the ${set} set when that is the pick`
          : 'without a pick, a child starts with the first set',
        async () => {
          const p = await open(a.links['k' + (i + 1)]),
            r = await p.run(FIRST_VISIT),
            id = set || all[0];
          assert.equal(r.why, undefined);
          assert.deepEqual(r.at, [id, id, id]);
          assert.equal(r.step, 1);
          assert.deepEqual([r.wrong, r.stray, r.named], [[], [], true]);
        }
      );
  }
  await nap(100);
  if (errors.length) {
    bad++;
    console.log('BAD errors on the page', errors.slice(0, 5));
  }
  console.log(bad ? `${bad} play checks FAILED` : `${n} play checks passed`);
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error('FAILED', e.message);
  process.exit(1);
});
