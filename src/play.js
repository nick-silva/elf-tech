// Reads the key from the link, fetches that kid's setup, then starts the 3D workshop with it.
(async () => {
  const note = document.getElementById('door'),
    key = location.hash.slice(1),
    CACHE = 'elf-tech-setup-' + key.split('.').slice(0, 2).join('.');
  const keep = v => {
    try {
      v ? localStorage.setItem(CACHE, JSON.stringify(v)) : localStorage.removeItem(CACHE);
    } catch (e) {}
  };
  const kept = () => {
    try {
      return JSON.parse(localStorage.getItem(CACHE));
    } catch (e) {
      return null;
    }
  };
  const tell = (head, text, again) => {
    note.hidden = false;
    note.querySelector('h1').textContent = head;
    note.querySelector('p').textContent = text;
    note.querySelector('button').hidden = !again;
  };
  note.querySelector('button').onclick = () => location.reload();
  addEventListener('hashchange', () => location.reload());
  if (!key)
    return tell(
      'This door needs a key',
      'Open the play link or scan the code that came with your setup. The address on its own is not enough.'
    );
  let a = await ELF.call('family', { key });
  if (a.ok) keep(a);
  else if (a.code === 404) {
    try {
      const id = key.split('.')[0];
      localStorage.removeItem('elf-tech-' + id);
    } catch (e) {}
    keep(null);
    return tell('This link has been retired', 'Ask whoever set up your workshop for the new one.');
  } else if (a.code === 429 && a.why === 'rest')
    return tell(
      'The workshop is resting',
      'So many builders came by today that the printers need to cool down. Your build is safe. Come back tomorrow and carry on where you left off.'
    );
  else if (a.code === 429) return tell('The line is busy', 'Wait ten minutes, then try again.', true);
  else if (!(a = kept())) return tell('The North Pole is not answering', 'Check the internet connection, then try again.', true);

  // the setup as the engine wants it
  const players = {};
  for (const [k, v] of Object.entries(a.kids))
    players[k] = {
      name: v.name,
      scan: v.badge,
      santa: v.santa,
      ending: v.ending,
      welcome: 'Everything checks out. Santa said you might drop in.',
      ...(v.late
        ? {
            list: {
              ask: 'Wish list',
              bad: 'not received',
              badNote: 'Nothing on file. Checking with the big office.',
              good: 'Santa knew already',
              goodNote: 'All sorted. He does not need the paperwork.'
            }
          }
        : {})
    };
  window.ELF_FAMILY = {
    id: a.id,
    first: a.first,
    players,
    start: a.start,
    async call(what, opts, who) {
      const body = what === 'ask' ? { text: opts.body, player: who } : JSON.parse(opts.body),
        r = await ELF.call(what, { ...body, key });
      if (what === 'hello' && r.code === 404) {
        CONFIG.server.on = false;
        keep(null);
      } // set up again or deleted: stop asking
      return { ok: r.ok, json: async () => r };
    }
  };
  const load = src =>
    new Promise((ok, bad) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = ok;
      s.onerror = bad;
      document.head.append(s);
    });
  try {
    await load('three.min.js');
    await load('engine.js');
    note.remove();
  } catch (e) {
    tell('Part of the workshop did not arrive', 'Check the internet connection, then try again.', true);
  }
})();
