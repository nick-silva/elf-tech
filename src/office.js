// The grown-up's page for one family. It looks every few seconds, and only changes the parts of the page that changed.
{
  let key = location.hash.slice(1),
    data = null,
    timer = 0,
    editing = null,
    busy = false,
    turn = 0,
    lost = false,
    queue = Promise.resolve();
  const cards = new Map(),
    region = regionPicker('region');
  $('region-at').replaceWith(region);
  addEventListener('hashchange', () => location.reload());
  const LIVE = 25,
    ago = s =>
      s < LIVE
        ? 'here now'
        : s < 90
          ? `${s} seconds ago`
          : s < 5400
            ? `${Math.round(s / 60)} minutes ago`
            : s < 129600
              ? `${Math.round(s / 3600)} hours ago`
              : `${Math.round(s / 86400)} days ago`;
  const nameOf = k => (data.kids[k] || { name: 'Someone' }).name;
  const place = (id, step, done) => {
    const s = SETS_LIST.find(v => v.id === id);
    if (!s) return 'not started';
    let n = step;
    for (let i = 0; i < s.bags.length && !(done && step >= s.steps); i++) {
      if (n < s.bags[i]) return `${s.name}, bag ${i + 1}, step ${n + 1} of ${s.bags[i]}`;
      n -= s.bags[i];
    }
    return `${s.name}, finished`;
  };
  const tell = t => {
    $('bad').textContent = t;
    if (t) $('bad').scrollIntoView({ block: 'center' });
  };
  // Changes go one at a time, each with the key that counts by then. A look that was under way when one began is thrown away (see look).
  const act = (what, body) => (queue = queue.then(() => change(what, body)));
  async function change(what, body = {}) {
    if (!key) return { ok: false, code: 404 };
    busy = true;
    turn++;
    lost = false;
    tell('');
    $('desk').ariaBusy = 'true';
    let a = await ELF.call('office', { key, act: what, ...body }),
      kept = false;
    if (what === 'delete' && !a.gone) {
      a = await ELF.call('office', { key });
      kept = a.ok;
      if (a.code === 404) a = { gone: true };
    } // the answer got lost, so see what is still there
    busy = false;
    $('desk').ariaBusy = 'false';
    if (a.ok && a.office) {
      key = a.office;
      try {
        history.replaceState(null, '', '#' + key);
      } catch (e) {}
    }
    if (a.gone) {
      key = '';
      shut(a);
    } else if (a.ok) {
      draw(a);
      clearTimeout(timer);
      timer = setTimeout(look, 5000);
      if (kept) tell('That did not go through, and nothing was deleted. Try again.');
    } else if (what === 'delete' || (a.code === 404 && a.why === 'key')) shut(a);
    else tell(a.code === 422 ? 'The server did not accept that.' : whyNot(a));
    return a;
  }
  const fillSteps = (box, id, at) => {
    box.replaceChildren();
    const s = SETS_LIST.find(v => v.id === id);
    if (!s) return;
    let n = 0;
    s.bags.forEach((c, i) => {
      const g = el('optgroup', { label: 'Bag ' + (i + 1) });
      for (let k = 0; k < c; k++) g.append(el('option', { value: n++, textContent: `Bag ${i + 1}, step ${k + 1}` }));
      box.append(g);
    });
    box.append(el('option', { value: n, textContent: 'Finished' }));
    box.value = String(Math.min(at || 0, n));
  };

  function sure(title, text, yes, then, quiet) {
    $('sure-title').textContent = title;
    $('sure-text').textContent = text;
    $('sure-link').replaceChildren();
    $('sure-yes').textContent = yes;
    $('sure-yes').hidden = !!quiet;
    $('sure-no').textContent = quiet ? 'Close' : 'Cancel';
    $('sure-yes').onclick = () => {
      $('sure').close();
      then && then();
    };
    $('sure').open || $('sure').showModal();
  }
  $('sure-no').onclick = () => $('sure').close();
  $('sure').onclose = () => {
    if (!$('sure').open) {
      $('sure-title').textContent = $('sure-text').textContent = '';
      $('sure-link').replaceChildren();
    }
  };
  $('edit-no').onclick = () => $('edit').close();
  // the sets a child has begun. Before that, the first one can still be changed
  const startedWith = k => Object.values(data.progress[k] || {}).some(g => g.step > 0 || g.done);
  function edit(k) {
    const v = k ? structuredClone(data.kids[k]) : newKid();
    editing = { k, f: kidForm(v, k && startedWith(k)), once: k ? undefined : secretWord(16) };
    $('edit-yes').disabled = false;
    const p = editing.f.parts;
    $('edit-title').textContent = k ? `Setup for ${v.name}` : 'Add another child';
    $('edit-bad').textContent = '';
    const hint = k && p.set.querySelector('legend small');
    if (hint) hint.append(` If ${v.name}’s page is already open, the new pick shows after opening the link again.`);
    $('edit-parts').replaceChildren(p.who, p.set, p.badge, p.santa);
    $('edit-see').replaceChildren(editing.f.sight);
    $('edit').showModal();
    $('edit').scrollTop = 0;
  }
  $('edit-form').onsubmit = async e => {
    e.preventDefault();
    const bad = editing.f.check();
    if (bad) {
      $('edit-bad').textContent = bad.text;
      bad.at && bad.at.focus();
      return;
    }
    if ($('edit-yes').disabled) return;
    $('edit-yes').disabled = true;
    const now = editing,
      a = await act(now.k ? 'save-kid' : 'add-kid', { kid: now.k || undefined, once: now.once, setup: now.f.value() });
    $('edit-yes').disabled = false;
    if (now !== editing) return;
    if (a.ok) $('edit').close();
    else
      $('edit-bad').textContent =
        a.code === 422 && a.why !== 'kids'
          ? 'The server did not accept some of the words. Leave out links and symbols.'
          : whyNot(a);
  };
  $('add').onclick = () => edit(null);

  function kidCard(k, v) {
    const u = ELF.link('play', data.links[k]);
    return el(
      'div',
      { className: 'key' },
      qrBox(u),
      el(
        'div',
        {},
        el('h3', { textContent: v.name }),
        el('p', { className: 'addr', textContent: u }),
        el(
          'div',
          { className: 'row' },
          openLink('play', data.links[k], `Play as ${v.name}`),
          copyButton(u),
          el('button', { type: 'button', textContent: 'Change setup', onclick: () => edit(k) }),
          el('button', {
            type: 'button',
            className: 'plain',
            textContent: 'New link',
            onclick: () =>
              sure(
                `Replace ${v.name}’s link?`,
                'The old link and printed code stop working. The build is kept.',
                'Replace it',
                () => act('new-link', { kid: k })
              )
          }),
          Object.keys(data.kids).length > 1
            ? el('button', {
                type: 'button',
                className: 'plain',
                textContent: 'Remove',
                onclick: () =>
                  sure(
                    `Remove ${v.name}?`,
                    'Their setup, link and saved place are deleted. This can’t be undone.',
                    'Remove',
                    () => act('drop-kid', { kid: k })
                  )
              })
            : null
        )
      )
    );
  }
  function screen(d) {
    const c = {
      name: el('b'),
      seen: el('span'),
      at: el('p'),
      wait: el('span', { className: 'wait' }),
      who: el('div', { className: 'row' }),
      set: el('select', { ariaLabel: 'Set' }),
      step: el('select', { ariaLabel: 'Step' })
    };
    c.set.append(...SETS_LIST.map(s => el('option', { value: s.id, textContent: s.name })));
    // the two boxes follow the child, until somebody picks something in them
    c.follow = v => {
      if (
        c.picked ||
        c.set === document.activeElement ||
        c.step === document.activeElement ||
        !changed(c.step, [v.player, v.set, v.step])
      )
        return;
      c.set.value = setOf(v.set || (data.kids[v.player] || {}).set).id;
      fillSteps(c.step, c.set.value, v.step);
    };
    c.set.onchange = () => {
      c.picked = true;
      fillSteps(c.step, c.set.value, 0);
    };
    c.step.onchange = () => {
      c.picked = true;
    };
    c.forget = el('button', {
      type: 'button',
      className: 'plain',
      textContent: 'Take off the list',
      onclick: () => act('forget', { device: d.device })
    });
    c.waitRow = el(
      'div',
      { className: 'row' },
      c.wait,
      el('button', {
        type: 'button',
        className: 'plain',
        textContent: 'Cancel',
        onclick: () => act('cancel', { device: d.device })
      })
    );
    c.root = el(
      'div',
      { className: 'screen' },
      el('div', { className: 'top' }, c.name, c.seen),
      c.at,
      c.who,
      el(
        'div',
        { className: 'row' },
        c.set,
        c.step,
        el('button', {
          type: 'button',
          textContent: 'Move the build here',
          onclick: () => {
            const to = { device: d.device, set: c.set.value, step: +c.step.value };
            c.picked = false;
            act('order', to);
          }
        })
      ),
      c.waitRow,
      c.forget
    );
    return c;
  }
  const changed = (box, what) => {
    const s = JSON.stringify(what);
    if (box.dataset.now === s) return false;
    box.dataset.now = s;
    return true;
  };

  function draw(a) {
    data = a;
    const names = Object.entries(a.kids),
      live = a.devices.filter(v => v.ago < LIVE);
    $('shut').hidden = true;
    $('desk').hidden = false;
    $('line').textContent = live.length
      ? `${live.length === 1 ? 'One screen is' : live.length + ' screens are'} on the site right now.`
      : 'Nobody is playing right now.';
    $('none').hidden = !!a.devices.length;
    for (const v of a.devices) {
      let c = cards.get(v.device);
      if (!c) {
        c = screen(v);
        cards.set(v.device, c);
        $('screens').append(c.root);
      }
      const here = v.ago < LIVE,
        o = v.order,
        p = (o || {}).player || v.player;
      c.follow(o && o.set ? { ...v, set: o.set, step: o.step } : v);
      c.name.textContent = v.label;
      c.seen.textContent = ago(v.ago);
      c.seen.className = here ? '' : 'away';
      c.at.textContent = `${nameOf(v.player)}. ${place(v.set, v.step, v.done)}${v.where ? '. Looking at: ' + v.where : ''}`;
      if (changed(c.who, [p, names.map(n => [n[0], n[1].name])]))
        c.who.replaceChildren(
          ...(names.length > 1
            ? [
                'Playing:',
                ...names.map(([k, n]) =>
                  el('button', {
                    type: 'button',
                    textContent: n.name,
                    ariaPressed: String(k === p),
                    onclick: () => {
                      c.picked = false;
                      act('order', { device: v.device, kid: k });
                    }
                  })
                )
              ]
            : [])
        );
      c.waitRow.hidden = !o;
      if (o)
        c.wait.textContent = `On its way: ${[o.player && nameOf(o.player), o.set && place(o.set, o.step, true)].filter(Boolean).join(', ')}. It arrives when that screen is open.`;
      c.forget.hidden = here;
    }
    for (const [k, c] of cards)
      if (!a.devices.some(v => v.device === k)) {
        c.root.remove();
        cards.delete(k);
      }
    if (changed($('kids'), [a.kids, a.links])) $('kids').replaceChildren(...names.map(n => kidCard(...n)));
    $('add').hidden = names.length >= 6;
    const rows = names.flatMap(([k, n]) => Object.values(a.progress[k] || {}).map(g => ({ k, n: n.name, g })));
    if (changed($('progress'), [rows, live.map(v => [v.device, v.label])]))
      $('progress').replaceChildren(
        ...(rows.length
          ? rows.map(r =>
              el(
                'div',
                { className: 'screen' },
                el(
                  'div',
                  { className: 'top' },
                  el('b', { textContent: r.n }),
                  el('span', { textContent: place(r.g.set, r.g.step, r.g.done) })
                ),
                live.length
                  ? el(
                      'div',
                      { className: 'row' },
                      ...live.map(v =>
                        el('button', {
                          type: 'button',
                          textContent: `Open on this ${v.label}`,
                          onclick: () => act('order', { device: v.device, kid: r.k, set: r.g.set, step: r.g.step })
                        })
                      )
                    )
                  : null
              )
            )
          : [el('p', { textContent: 'Nothing built yet.' })])
      );
    if (changed($('asks'), a.asks))
      $('asks').replaceChildren(
        ...a.asks.map(q =>
          el(
            'li',
            {},
            el('b', { textContent: nameOf(q.kid) }),
            ` on ${new Date(q.day + 'T12:00').toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}: ${q.text}`
          )
        )
      );
    $('noasks').hidden = !!a.asks.length;
    $('clear').hidden = !a.asks.length;
    const i = REGIONS.findIndex(r => r[1] === a.start[0] && r[2] === a.start[1]);
    if (document.activeElement !== region && i >= 0) region.value = i;
    $('keep-note').textContent =
      `Everything here is deleted by itself after ${a.keep} days without a visit from a child’s screen.`;
  }
  region.onchange = () => act('start', { start: regionOf(region) });
  $('clear').onclick = () =>
    sure('Clear the requests?', 'They disappear from this page for good.', 'Clear them', () => act('clear-asks'));
  $('rekey').onclick = () =>
    sure(
      'Get a new link for this page?',
      'The link you used to get here stops working straight away. You get a new one to save.',
      'Replace it',
      async () => {
        const a = await act('new-office');
        if (!a.ok) return;
        const u = ELF.link('office', key);
        sure('Your new private link', 'Save it now. It can’t be looked up later.', '', null, true);
        $('sure-link').replaceChildren(el('p', { className: 'addr', textContent: u }), copyButton(u));
      }
    );
  $('wipe').onclick = () =>
    sure(
      'Delete everything?',
      'Every kid’s setup, link, saved place and request goes, for all of them, right now. This can’t be undone.',
      'Delete it all',
      () => {
        act('delete');
        wait('Deleting everything.');
      }
    );
  // Shows one line in place of the page, and takes everything about the family out of it
  function wait(text, again = false) {
    clearTimeout(timer);
    $('desk').hidden = true;
    $('shut').hidden = false;
    $('retry').hidden = !again;
    $('shut-why').textContent = text;
  }
  function shut(a) {
    data = null;
    cards.clear();
    for (const b of ['screens', 'kids', 'progress', 'asks', 'edit-parts', 'edit-see']) {
      $(b).replaceChildren();
      delete $(b).dataset.now;
    }
    $('edit-title').textContent = '';
    for (const d of ['sure', 'edit']) if ($(d).open) $(d).close();
    wait(
      a.gone
        ? 'It is all deleted. The links no longer work.'
        : a.code === 404
          ? 'This link isn’t right, or the setup has been deleted. Look for the newest one you saved, or the one in your email.'
          : whyNot(a),
      !a.gone && a.code !== 404
    );
  }
  async function look() {
    clearTimeout(timer);
    if (!key) return;
    if (!busy && (!document.hidden || !data)) {
      const now = turn,
        a = await ELF.call('office', { key });
      if (!key) return;
      if (now !== turn) {
        if (!busy && $('desk').hidden) return;
      } // something changed meanwhile, so this answer is old news
      else if (a.ok) {
        if (lost) tell('');
        lost = false;
        draw(a);
      } else if (!data || a.code === 404) return shut(a);
      else {
        lost = true;
        $('bad').textContent = whyNot(a);
      }
    }
    clearTimeout(timer);
    timer = setTimeout(look, 5000);
  }
  $('retry').onclick = look;
  addEventListener('visibilitychange', () => {
    if (!document.hidden && data) look();
  });
  if (key) look();
  else {
    $('shut-why').textContent = 'Open this page with your private link. It is in the email you got when you set up Elf Tech.';
  }
}
