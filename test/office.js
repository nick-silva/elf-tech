// node test/office.js   Opens the grown-up's page in a real Chrome, with slow, lost and late answers from the server, and
// checks that the page never shows what is no longer true. See browser.js for what it needs.
const fs = require('fs'),
  assert = require('assert'),
  { net, dir, base, nap, kid, post, patience, errors, start } = require('./browser.js');
const shows = name => `document.body.textContent.includes('${name}')`,
  seen = id => `!!document.getElementById('${id}').offsetParent`,
  GONE = `${seen('shut')} && !${seen('desk')} && /all deleted/.test(document.getElementById('shut-why').textContent) && !${shows('Ada')} && !${shows('Bela')}`;
let n = 0,
  bad = 0,
  page = null;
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
  if (page) await page.close();
  page = null;
};

(async () => {
  const newPage = await start();
  const open = async () => {
    patience();
    const a = await post('create', { invite: 'c', kids: [kid('Ada'), kid('Bela')], start: [38, -118] }),
      p = await newPage(base + 'office/#' + a.office);
    page = p;
    await p.until(`document.querySelectorAll('#kids .key').length === 2`);
    return Object.assign(p, { a, file: `${dir}/data/families/${a.office.split('.')[0]}.php` });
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
    net.rule = { after: b => b.act === 'delete' && nap(1500) };
    await wipe(p);
    await p.until(`${seen('shut')} && !${seen('desk')} && /Deleting/.test(document.getElementById('shut-why').textContent)`, 700);
    await p.until(GONE);
  });
  await test('deleted, but the answer got lost', async () => {
    const p = await open();
    net.rule = { after: b => (b.act === 'delete' ? 'drop' : null) };
    await wipe(p);
    await p.until(GONE);
  });
  await test('not deleted, because the call never arrived: the page comes back and says so', async () => {
    const p = await open();
    net.rule = { before: b => (b.act === 'delete' ? 'drop' : null) };
    await wipe(p);
    await p.until(`${seen('desk')} && ${shows('Ada')} && /nothing was deleted/.test(document.getElementById('bad').textContent)`);
    assert(
      await p.run(`(r => r.top >= 0 && r.bottom <= innerHeight)(document.getElementById('bad').getBoundingClientRect())`),
      'the message is out of sight'
    );
    net.rule = null;
    await wipe(p);
    await p.until(GONE);
  });
  await test('no server at all: the page offers to try again, and then finds out', async () => {
    const p = await open();
    let off = true;
    net.rule = { after: b => (off ? 'drop' : null) };
    await wipe(p);
    await p.until(`${seen('retry')} && !${seen('desk')} && !${shows('Ada')}`);
    off = false;
    await p.press('#retry');
    await p.until(`/has been deleted/.test(document.getElementById('shut-why').textContent)`);
  });
  await test('a late look doesn’t bring back a child who was removed', async () => {
    const p = await open(),
      h = heldLook();
    net.rule = { after: h.hold };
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
    net.rule = { after: h.hold };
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
    net.rule = { before: h.hold };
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
  const fill = `(() => { const i = document.querySelector('#edit-parts input'); i.value = 'Cleo'; i.dispatchEvent(new Event('input')) })()`;
  await test('Save pressed twice, or again after a lost answer, adds the child once', async () => {
    const p = await open(),
      cards = `document.querySelectorAll('#kids .key').length`;
    net.rule = { after: b => b.act === 'add-kid' && nap(300) };
    await p.press('#add');
    await p.run(fill);
    await p.run(`(b => { b.click(); b.click(); })(document.getElementById('edit-yes'))`);
    await p.until(`!document.getElementById('edit').open`);
    await nap(500);
    assert.equal(await p.run(cards), 3);
    let lose = true;
    net.rule = { after: b => (b.act === 'add-kid' && lose ? 'drop' : null) };
    await p.press('#add');
    await p.run(fill);
    await p.press('#edit-yes');
    await p.until(`/not answering/.test(document.getElementById('edit-bad').textContent)`);
    lose = false;
    await p.press('#edit-yes');
    await p.until(`!document.getElementById('edit').open`);
    assert.equal(await p.run(cards), 4);
  });
  await test('the first set can be changed until the child has started building', async () => {
    const p = await open(),
      { a } = p,
      set = async () => (await post('office', { key: a.office })).kids.k1.set,
      edit = async () => {
        await p.run(`[...document.querySelectorAll('#kids button')].find(b => b.textContent === 'Change setup').click()`);
        await p.until(`document.getElementById('edit').open`);
      };
    await edit();
    assert(
      await p.run(`document.getElementById('edit-parts').textContent.includes('the new pick shows after opening the link again')`)
    );
    await p.run(`document.querySelector('#edit-parts input[value=emberkeep]').click()`);
    await p.press('#edit-yes');
    await p.until(`!document.getElementById('edit').open`);
    assert.equal(await set(), 'emberkeep');
    const old = kid('Ada'); // a page from before there was a choice doesn't lose it
    await post('office', { key: a.office, act: 'save-kid', kid: 'k1', setup: old });
    assert.equal(await set(), 'emberkeep');
    await post('hello', {
      key: a.links.k1,
      device: 'aaaaaaaa',
      label: 'iPad',
      where: '',
      player: 'k1',
      set: 'emberkeep',
      step: 3,
      done: false
    });
    await post('office', { key: a.office, act: 'save-kid', kid: 'k1', setup: { ...old, set: 'skyguard' } }); // the form was still open when the child began
    assert.equal(await set(), 'emberkeep');
    await p.until(`document.getElementById('progress').textContent.includes('Emberkeep')`, 12000);
    await edit();
    assert.equal(await p.run(`document.querySelectorAll('#edit-parts input[type=radio]').length`), 0);
    assert(await p.run(`document.getElementById('edit-parts').textContent.includes('stays Emberkeep')`));
    await p.press('#edit-yes');
    await p.until(`!document.getElementById('edit').open`);
    assert.equal(await set(), 'emberkeep');
  });
  await test('the boxes for moving a build follow the child until somebody picks something', async () => {
    const p = await open(),
      at = (step, player = 'k1') =>
        post('hello', { key: p.a.links.k1, device: 'tabletone', label: 'iPad', where: '', player, set: 'scorpion', step }),
      box = `document.querySelectorAll('#screens select')[1]`;
    await at(20);
    await p.until(`${box} && ${box}.value === '20'`, 8000);
    await at(61);
    await p.until(`${box}.value === '61'`, 8000);
    await p.run(`${box}.value = '5'; ${box}.dispatchEvent(new Event('change'))`);
    await at(62);
    await p.until(`/bag 8|bag 7/.test(document.getElementById('screens').textContent)`, 8000);
    await nap(5500);
    assert.equal(await p.run(`${box}.value`), '5');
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
