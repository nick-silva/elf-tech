// Reads the key from the link, fetches that kid's setup, then starts the 3D workshop with it. On the page for anyone (try/) there is no key
// and no setup: the words come from anyone.js, and the server only counts the visit.
(async () => {
  const note = document.getElementById('door'),
    here = document.currentScript.src, // the engine's files are beside this one, whichever page asked for it
    guest = typeof ANYONE === 'undefined' ? null : ANYONE,
    key = guest ? 'anyone' : location.hash.slice(1),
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
  // Only the server's own word counts. A web server also answers 404 while files are being replaced, and that says nothing about the link.
  const SAVE = 'elf-tech-' + key.split('.')[0],
    refused = a => a.code === 404 && (a.why === 'key' || a.why === 'gone');
  let a = await ELF.call(guest ? 'visit' : 'family', guest ? {} : { key });
  if (guest && a.ok)
    a = {
      ok: true,
      id: 'anyone', // a family's number has 12 letters, so this never meets one on the same device
      first: 'visitor',
      start: guest.start,
      kids: { visitor: guest }
    };
  if (a.ok) keep(a);
  else if (refused(a)) {
    keep(null);
    if (a.why === 'gone')
      try {
        localStorage.removeItem(SAVE); // the grown-up deleted the family. After a replaced or misspelt link the builds stay, because the right link needs them
        localStorage.removeItem(SAVE + '-link');
        sessionStorage.removeItem(SAVE);
        sessionStorage.removeItem(SAVE + '-link');
      } catch (e) {}
    return tell('This link has been retired', 'Ask whoever set up your workshop for the new one.');
  } else if (guest && a.code === 403 && a.why === 'closed')
    return tell('This door is closed', 'The elves have locked up for now. Thank you for stopping by.');
  else if (guest && a.code === 429)
    return tell(
      'The workshop is resting',
      'So many visitors came by today that the printers need to cool down. Come back tomorrow, and anything you have built will still be here.'
    );
  else if (a.code === 429 && a.why === 'rest')
    return tell(
      'The workshop is resting',
      'So many builders came by today that the printers need to cool down. Your build is safe. Come back tomorrow and carry on where you left off.'
    );
  else if (a.code === 429) return tell('The line is busy', 'Wait ten minutes, then try again.', true);
  else if (!(a = kept())) return tell('The North Pole is not answering', 'Check the internet connection, then try again.', true);

  // A child's own link starts as that child. After that, whoever was picked on this device or by the grown-up stays, also after a reload.
  try {
    const last = sessionStorage.getItem(SAVE + '-link') || localStorage.getItem(SAVE + '-link');
    if (last !== a.first) {
      const d = JSON.parse(localStorage.getItem(SAVE));
      if (d && typeof d === 'object') localStorage.setItem(SAVE, JSON.stringify({ ...d, who: a.first }));
      sessionStorage.removeItem(SAVE);
    }
    sessionStorage.setItem(SAVE + '-link', a.first);
    localStorage.setItem(SAVE + '-link', a.first);
  } catch (e) {}

  // The children on this page are the ones there were when it opened. When the server speaks of another one, open the page again, at most once a minute.
  const again = () => {
    try {
      const last = +sessionStorage.getItem(SAVE + '-reload') || 0;
      if (Date.now() - last < 60000) return;
      sessionStorage.setItem(SAVE + '-reload', Date.now());
      location.reload();
    } catch (e) {}
  };
  // what the server would refuse in a request: links, @ and brackets
  const clean = s => s.replace(/https?:|www\./gi, ' ').replace(/[@<>{}]/g, ' ');

  // the setup as the engine wants it
  const players = {};
  for (const [k, v] of Object.entries(a.kids))
    players[k] = {
      name: v.name,
      scan: v.badge,
      santa: v.santa,
      ending: v.ending,
      set: v.set, // the one they start with
      welcome: v.welcome || 'Everything checks out. Santa said you might drop in.',
      last: v.last,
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
    reword: guest && guest.reword,
    async call(what, opts, who) {
      if (guest) return { ok: true, status: 200, json: async () => ({ ok: true }) }; // nobody looks after a visitor's screen, so nothing leaves it
      const body = what === 'ask' ? { text: clean(opts.body), player: who } : JSON.parse(opts.body);
      if (what === 'hello' && !DATA.started) delete body.set; // only looking at the front door, so there is no place to report yet
      const r = await ELF.call(what, { ...body, key });
      if (what === 'hello' && refused(r)) {
        CONFIG.server.on = false;
        keep(null);
      } // set up again or deleted: stop asking
      if (what === 'hello' && r.ok && (r.unknown || (r.order && r.order.player && !players[r.order.player]))) again();
      return { ok: r.ok, status: r.code, json: async () => r };
    }
  };
  const load = src =>
    new Promise((ok, bad) => {
      const s = document.createElement('script');
      s.src = new URL(src, here);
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
