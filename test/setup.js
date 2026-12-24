// node test/setup.js   Goes through the setup wizard in a real Chrome. See browser.js for what it needs.
const fs = require('fs'),
  assert = require('assert'),
  { net, dir, base, nap, post, errors, start } = require('./browser.js');
let n = 0,
  bad = 0,
  p = null;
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
  if (p) await p.close();
  p = null;
};
(async () => {
  const newPage = await start(),
    on = id => `!!document.getElementById('${id}').offsetParent`,
    type = (q, i, text) =>
      p.run(
        `(e => { e.value = ${JSON.stringify(text)}; e.dispatchEvent(new Event('input')) })(document.querySelectorAll('${q}')[${i}])`
      ),
    box = i => p.run(`document.querySelectorAll('#form textarea')[${i}].value`),
    asks = `(e => !dispatchEvent(e))(new Event('beforeunload', { cancelable: true }))`,
    families = () => fs.readdirSync(dir + '/data/families').length;
  const open = async size => {
    p = await newPage(base + 'setup/#c', size);
    await p.until(`document.readyState === 'complete' && ${on('open')}`);
    await p.press('#start');
    await p.until(on('ask-step'));
  };
  const next = async title => {
    await p.press('#next');
    await p.until(`document.getElementById('step-title').textContent.startsWith('${title}')`);
  };

  await test('a space after the name stays out of Santa’s greeting', async () => {
    await open();
    await type('#form input', 0, 'Maple ');
    await next('Which set');
    await next('What has');
    await next('What does');
    assert.match(await box(0), /^Hello, Maple\. Santa/);
  });
  await test('correcting the name or the badge also corrects Santa’s other words, and keeps the ones that were changed', async () => {
    await open();
    await type('#form input', 0, 'Mapel');
    await next('Which set');
    await next('What has');
    await next('What does');
    await type('#form textarea', 2, 'I need a builder who hums.');
    await p.press('#back');
    await p.run(`document.querySelector('#form input[type=checkbox]').click()`); // the list was late, which adds a line
    await p.press('#back');
    await p.press('#back');
    await type('#form input', 0, 'Maple');
    await next('Which set');
    await next('What has');
    await next('What does');
    assert.match(await box(0), /^Hello, Maple\./);
    assert.match(await box(2), /that list/);
    assert.equal(await box(3), 'I need a builder who hums.');
  });
  await test('a badge line of their own may be named like one of the buttons', async () => {
    await open();
    await type('#form input', 0, 'Maple');
    await next('Which set');
    await next('What has');
    await p.press('.chips button[aria-pressed=true]');
    for (const t of ['R', 'Reading']) await type('#form .pair input', 0, t);
    for (const t of ['t', 'to', 'top']) await type('#form .pair input', 1, t);
    assert.deepEqual(await p.run(`[...document.querySelectorAll('.scan dt')].map(e => e.textContent)`), [
      'Curiosity',
      'Helping at home',
      'Reading'
    ]);
  });
  await test('the first set is picked from pictures of all of them, and Santa’s words follow the pick', async () => {
    await open([390, 700]);
    await type('#form input', 0, 'Maple');
    await next('Which set');
    const list = await p.run(`SETS_LIST.map(s => [s.id, s.name])`),
      pick = id => p.run(`document.querySelector('#form input[value=${id}]').click()`),
      last = list[list.length - 1];
    assert.equal(await p.run(`document.querySelectorAll('#form input[type=radio]').length`), list.length);
    assert.equal(await p.run(`document.querySelector('#form input:checked').value`), list[0][0]);
    await p.run(`document.querySelectorAll('#form img').forEach(i => (i.loading = 'eager'))`);
    await p.until(`[...document.querySelectorAll('#form img')].every(i => i.complete && i.naturalWidth === 480)`);
    assert(await p.run(`document.documentElement.scrollWidth <= innerWidth`), 'too wide for a phone');
    await pick('skyguard');
    await next('What has');
    await next('What does');
    assert.match(await box(2), /Skyguard Tower/);
    await type('#form textarea', 2, 'Skyguard Tower is waiting. Bring cocoa.');
    await p.press('#back');
    await p.press('#back');
    await pick(last[0]);
    await next('What has');
    await next('What does');
    assert.equal(await box(2), last[1] + ' is waiting. Bring cocoa.');
    await p.press('#next');
    await p.until(on('review'));
    assert(await p.run(`document.getElementById('list').textContent.includes(${JSON.stringify('First set: ' + last[1])})`));
    await p.press('#make');
    await p.until(on('done'));
    const key = await p.run(`document.querySelector('#plays .addr').textContent.split('#')[1]`);
    assert.equal(Object.values((await post('family', { key })).kids)[0].set, last[0]);
  });
  await test('when the answer to Finish gets lost, trying again makes one family, and leaving asks first', async () => {
    await open();
    await type('#form input', 0, 'Maple');
    await next('Which set');
    await next('What has');
    await next('What does');
    await p.press('#next');
    await p.until(on('review'));
    const was = families();
    let lose = true;
    net.rule = { after: (b, what) => (what === 'create' && lose ? 'drop' : null) };
    await p.press('#make');
    await p.until(`/not answering/.test(document.getElementById('make-bad').textContent)`);
    lose = false;
    await p.press('#make');
    await p.until(on('done'));
    assert.equal(families(), was + 1);
    assert(await p.run(asks), 'leaves without asking, with the only copy of the links');
    await p.press('#office-link button');
    await nap(50);
    assert(!(await p.run(asks)), 'still asks after the link was copied');
  });
  await test('a code box where a code is needed, and none where it isn’t', async () => {
    const seen = `[!!document.getElementById('code-box').offsetParent, !!document.getElementById('pass').offsetParent]`,
      go = async () => {
        await p.press('#start');
        await p.until(on('ask-step'));
        await p.close();
      };
    p = await newPage(base + 'setup/', [390, 700]);
    await p.until(on('code-box'));
    await p.press('#start');
    await p.until(`/Type the invite code/.test(document.getElementById('code-bad').textContent)`);
    await p.run(`document.getElementById('code').value = 'c'`);
    await p.press('#pass');
    await p.until(`/setup\\/#c$/.test(document.querySelector('#pass-link .addr')?.textContent)`);
    await go();
    fs.writeFileSync(dir + '/config.php', "<?php return ['invite' => 'c', 'invite_needed' => false];");
    await nap(2100); // PHP may remember the old file for two seconds
    for (const hash of ['', '#c', '#an-older-code']) {
      p = await newPage(base + 'setup/' + hash, [390, 700]);
      await p.until(`document.readyState === 'complete' && ${on('start')}`);
      await nap(300);
      assert.deepEqual(await p.run(seen), [false, false], hash);
      await go();
    }
    let lost = true;
    net.rule = { before: (b, what) => (what === 'room' && lost ? 'drop' : null) };
    p = await newPage(base + 'setup/', [390, 700]);
    await p.until(on('code-box'));
    lost = false;
    await go(); // the question about the code got no answer the first time, so Start asks again
    p = null;
  });
  await test('the sorry page fits a phone', async () => {
    fs.writeFileSync(dir + '/config.php', "<?php return ['invite' => 'c', 'setups_open' => false];");
    await nap(2100); // PHP may remember the old file for two seconds
    p = await newPage(base + 'setup/#c', [390, 700]);
    await p.until(`${on('sorry')} && document.querySelector('#sorry img').complete`);
    assert(
      await p.run(
        `(i => i.width <= innerWidth && Math.abs(i.height / i.width - 753 / 900) < 0.02)(document.querySelector('#sorry img'))`
      )
    );
  });
  if (errors.length) {
    bad++;
    console.log('BAD errors on the page', errors);
  }
  console.log(bad ? `${bad} setup checks FAILED` : `${n} setup checks passed`);
  process.exit(bad ? 1 : 0);
})().catch(e => {
  console.error('FAILED', e.message);
  process.exit(1);
});
