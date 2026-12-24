// The form for one kid, used by the setup wizard (a part at a time) and the grown-up's page (all at once).
// Everything a person types is put on the page as text, never as markup.
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids.filter(k => k != null));
  return e;
};
const $ = id => document.getElementById(id);

// Badge lines: what the badge reads out, its answer, and how Santa would say it.
const NOTICED = [
  ['Kindness', 'well documented', 'how kind you are to people'],
  ['Curiosity', 'off the chart', 'how many good questions you ask'],
  ['Helping at home', 'on record', 'how much you help at home'],
  ['Trying hard things', 'confirmed', 'how you keep going when something is hard'],
  ['Reading', 'always at it', 'how much you read'],
  ['Making things', 'expert level', 'the things you make'],
  ['Care for animals', 'trusted', 'how well you look after animals'],
  ['Making people laugh', 'verified', 'how you make people laugh'],
  ['Brave moments', 'several logged', 'how brave you have been'],
  ['Teamwork', 'reliable', 'what a good teammate you are'],
  ['Learning', 'steady progress', 'how much you have learned'],
  ['Imagination', 'unlimited', 'the ideas you come up with']
];
// Rough starting points for the signal. Only the two numbers are kept, and they are far too coarse to find anyone.
const REGIONS = [
  ['Western United States', 38, -118],
  ['Mountain states', 41, -109],
  ['Texas and the South', 32, -96],
  ['Midwest', 42, -90],
  ['Southeastern United States', 32, -83],
  ['Northeastern United States', 42, -74],
  ['Alaska', 62, -150],
  ['Hawaii', 21, -157],
  ['Western Canada', 52, -118],
  ['Eastern Canada', 47, -74],
  ['Mexico and Central America', 20, -99],
  ['Caribbean', 18, -73],
  ['South America', -15, -58],
  ['Britain and Ireland', 53, -4],
  ['Western Europe', 48, 6],
  ['Northern Europe', 60, 16],
  ['Southern Europe', 41, 14],
  ['Africa', 5, 20],
  ['Middle East', 28, 45],
  ['India and South Asia', 21, 78],
  ['East Asia', 36, 125],
  ['Southeast Asia', 8, 108],
  ['Australia', -27, 134],
  ['New Zealand', -41, 174]
];
// The sets come from the engine (sets.js). One that isn't there any more counts as the first
const setOf = id => SETS_LIST.find(s => s.id === id) || SETS_LIST[0];
const LIMIT = { name: 20, label: 26, value: 16, santa: 240, ending: 160 };
const andList = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
function suggest(k) {
  const seen = k.badge.map(b => (NOTICED.find(n => n[0] === b[0]) || [])[2]).filter(Boolean);
  return [
    `Hello, ${k.name.trim() || 'builder'}. Santa here, on the workshop line. I was hoping it would be you.`,
    seen.length
      ? `Keeping an eye on things is most of my job. I have noticed ${andList(seen)}.`
      : 'Keeping an eye on things is most of my job, and I like what I have seen from you.',
    ...(k.late ? ['About that list. It never reached my desk, and it does not matter one bit. I knew already.'] : []),
    `My engineers need a builder who can follow a drawing and is not afraid of a big box of bricks. I told them I knew one. The first box on the bench is called ${setOf(k.set).name}.`,
    'Everything you build lives in here, inside Elf Tech, and it is yours. Go and meet my chief engineer. I will be back when you have finished.'
  ].map(s => s.slice(0, LIMIT.santa));
}
const ENDING = 'You built every bit of that yourself, and I watched the whole thing. Merry Christmas.';
const newKid = () => {
  const k = {
    name: '',
    set: SETS_LIST[0].id,
    badge: NOTICED.slice(0, 3).map(n => n.slice(0, 2)),
    late: false,
    santa: [],
    ending: ENDING
  };
  k.santa = suggest(k);
  return k;
};
const FLAKE =
  '<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="none" stroke="#f23c30" stroke-width="7" stroke-dasharray="3 7.05"/><circle cx="100" cy="100" r="84" fill="#0a2a70"/><g stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none">' +
  [0, 60, 120, 180, 240, 300]
    .map(a => `<path transform="rotate(${a} 100 100)" d="M100 100V38M100 60l-14-12M100 60l14-12M100 78l-10-8M100 78l10-8"/>`)
    .join('') +
  '</g></svg>';

/** kidForm(kid, started) -> { parts: {who, set, badge, santa}, sight, look(part), check(), value(), kid }. `kid` is changed as the person
    types. Once the child has started building, the first set is past changing. */
function kidForm(kid, started) {
  const id = 'f' + Math.random().toString(36).slice(2, 7),
    k = kid;
  let page = 0;
  // Santa's boxes that were changed by hand stay as they are. The others follow the name and the badge.
  const roles = () => ['hello', 'noticed', ...(k.late ? ['late'] : []), 'job', 'home'];
  let own = {},
    fixed = k.santa.length !== suggest(k).length; // with a box left out there is no telling which is which, so all of it stays
  suggest(k).forEach((s, i) => {
    if (!fixed && k.santa[i] !== s) own[roles()[i]] = k.santa[i];
  });
  // what the kid will see
  const nameB = el('b'),
    scan = el('dl', { className: 'scan' }),
    pic = el('div', { className: 'badge' });
  pic.innerHTML = FLAKE;
  pic.append(nameB, scan);
  const said = el('p'),
    box = el('div', { className: 'santa' }, el('b', { textContent: 'Santa' }), said),
    big = el('img', { alt: '', width: 480, height: 400 }),
    bigText = el('p'),
    boxed = el('div', { className: 'first' }, big, bigText),
    sight = el(
      'aside',
      { className: 'sight' },
      el('p', { className: 'cap', textContent: 'What they will see' }),
      pic,
      box,
      boxed
    );
  const look = () => {
    nameB.textContent = 'Welcome, ' + (k.name.trim() || 'builder');
    scan.replaceChildren(
      ...k.badge.map(b => el('div', {}, el('dt', { textContent: b[0] || ' ' }), el('dd', { textContent: b[1] }))),
      ...(k.late ? [el('div', {}, el('dt', { textContent: 'Wish list' }), el('dd', { textContent: 'Santa knew already' }))] : [])
    );
    said.textContent = page < 0 ? k.ending : k.santa[page] || '';
  };
  const redo = () => {
    if (!fixed) {
      k.santa = suggest(k).map((s, i) => own[roles()[i]] ?? s);
      words();
    }
    look();
  };

  // who
  const name = el('input', {
    id: id + '-name',
    maxLength: LIMIT.name,
    autocomplete: 'off',
    value: k.name,
    oninput() {
      k.name = this.value;
      redo();
    }
  });
  const who = el(
    'div',
    {},
    el(
      'label',
      { htmlFor: name.id },
      'What should Santa call them?',
      el('small', { textContent: 'A first name or a nickname. Nothing else about them is needed.' }),
      name
    )
  );

  // the first set
  const picks = SETS_LIST.map(s => {
    const r = el('input', {
      type: 'radio',
      name: id + '-set',
      value: s.id,
      checked: s === setOf(k.set),
      onchange() {
        // a sentence that was written by hand may name the set that was picked before
        const was = setOf(k.set).name,
          say = t => t.split(was).join(s.name).slice(0, LIMIT.santa);
        for (const r in own) own[r] = say(own[r]);
        if (fixed) k.santa = k.santa.map(say);
        k.set = s.id;
        if (fixed) words();
        redo();
        showSet();
      }
    });
    return el(
      'label',
      {},
      r,
      el('img', { src: `../sets/${s.id}.webp`, alt: '', width: 480, height: 400, loading: 'lazy' }),
      el('b', { textContent: s.name }),
      el('small', { textContent: s.blurb })
    );
  });
  const set = started
    ? el('p', {
        className: 'hint',
        textContent: `Building has started, so the first set stays ${setOf(k.set).name}. Every other set is on the shelf in the workshop.`
      })
    : el(
        'fieldset',
        {},
        el(
          'legend',
          {},
          'Pick their first set',
          el('small', {
            textContent:
              'The blueprint and the first box will be this set. The others wait on the shelf, and they can swap at any time.'
          })
        ),
        el('div', { className: 'sets' }, ...picks)
      );
  const showSet = () => {
    const s = setOf(k.set);
    big.src = `../sets/${s.id}.webp`;
    bigText.replaceChildren(el('b', { textContent: s.name }), `${s.pieces} pieces. ${s.blurb}`);
  };
  showSet();

  // badge
  const chips = el('div', { className: 'chips' }),
    left = el('small', { role: 'status' }),
    mine = NOTICED.map(n => n[0]);
  const ownL = el('input', { id: id + '-ownl', maxLength: LIMIT.label, autocomplete: 'off', placeholder: 'Cartwheels' }),
    ownV = el('input', { id: id + '-ownv', maxLength: LIMIT.value, autocomplete: 'off', placeholder: 'world class' });
  let line = k.badge.find(b => !mine.includes(b[0])); // the line of their own. It is told apart by being that line, because it may be named like a button
  if (line) {
    ownL.value = line[0];
    ownV.value = line[1];
  }
  const setOwn = () => {
    const i = k.badge.indexOf(line),
      v = [ownL.value.trim(), ownV.value.trim()],
      on = v[0] && v[1];
    if (i >= 0) on ? (k.badge[i] = line = v) : k.badge.splice(i, 1);
    else if (on) {
      if (k.badge.length > 2) k.badge.pop();
      k.badge.push((line = v));
    }
    drawChips();
    redo();
  };
  ownL.oninput = ownV.oninput = setOwn;
  const drawChips = () => {
    left.textContent =
      k.badge.length < 3 ? `Pick up to ${3 - k.badge.length} more.` : 'That is three. Take one off to change it.';
    if (!chips.children.length)
      chips.append(
        ...NOTICED.map(n =>
          el('button', {
            type: 'button',
            textContent: n[0],
            onclick() {
              const i = k.badge.findIndex(b => b !== line && b[0] === n[0]);
              if (i >= 0) k.badge.splice(i, 1);
              else if (k.badge.length < 3) k.badge.push(n.slice(0, 2));
              drawChips();
              redo();
            }
          })
        )
      );
    [...chips.children].forEach((c, i) => {
      const on = k.badge.some(b => b !== line && b[0] === NOTICED[i][0]);
      c.ariaPressed = String(on);
      c.disabled = !on && k.badge.length > 2;
    });
  };
  const late = el('input', {
    type: 'checkbox',
    id: id + '-late',
    checked: k.late,
    onchange() {
      k.late = this.checked;
      redo();
    }
  });
  const badge = el(
    'div',
    {},
    el('fieldset', {}, el('legend', {}, 'Pick three things Santa has noticed', left), chips),
    el(
      'fieldset',
      {},
      el('legend', { textContent: 'Or write one yourself' }),
      el(
        'div',
        { className: 'pair' },
        el('label', { htmlFor: ownL.id }, el('small', { textContent: 'Something they are known for' }), ownL),
        el('label', { htmlFor: ownV.id }, el('small', { textContent: 'How good are they?' }), ownV)
      )
    ),
    el(
      'label',
      { className: 'tick', htmlFor: late.id },
      late,
      el(
        'span',
        {},
        'Their wish list to Santa was late or never sent',
        el('small', { textContent: 'Tick this, and Santa tells them it doesn’t matter, because he knew already.' })
      )
    )
  );

  // santa
  const boxes = el('div'),
    again = el('button', {
      type: 'button',
      className: 'plain',
      textContent: 'Go back to the suggested words',
      onclick() {
        own = {};
        fixed = false;
        k.santa = suggest(k);
        page = 0;
        words();
        look();
      }
    });
  const words = () => {
    again.hidden = !fixed && !Object.keys(own).length;
    if (boxes.children.length === k.santa.length) {
      [...boxes.querySelectorAll('textarea')].forEach((t, i) => {
        if (t !== document.activeElement) t.value = k.santa[i];
      });
      return;
    }
    boxes.replaceChildren(
      ...k.santa.map((s, i) => {
        const t = el('textarea', {
          id: `${id}-s${i}`,
          maxLength: LIMIT.santa,
          value: s,
          onfocus() {
            page = i;
            look();
          },
          oninput() {
            if (!fixed) own[roles()[i]] = this.value;
            k.santa[i] = this.value;
            page = i;
            again.hidden = false;
            look();
          }
        });
        return el('label', { htmlFor: t.id }, i ? 'And then' : 'First', t);
      })
    );
  };
  const end = el('textarea', {
    id: id + '-end',
    maxLength: LIMIT.ending,
    value: k.ending,
    onfocus() {
      page = -1;
      look();
    },
    oninput() {
      k.ending = this.value;
      page = -1;
      look();
    }
  });
  const santa = el(
    'div',
    {},
    el('p', {
      textContent: 'The words are ready to use as they are. You can change any of them, or empty a box to leave it out.'
    }),
    boxes,
    again,
    el('label', { htmlFor: end.id }, 'When the set is finished', end)
  );

  drawChips();
  words();
  look();
  /** The first thing that needs fixing, as { part, text, at }, or null. */
  const check = () => {
    const link = s => /https?:|www\.|@/i.test(s);
    k.name = k.name.trim();
    if (!k.name) return { part: 'who', text: 'Santa needs something to call them.', at: name };
    if (!/^[\p{L}\p{M}][\p{L}\p{M} '’.\-]*$/u.test(k.name))
      return { part: 'who', text: 'Use letters only for the name.', at: name };
    if (/[\p{L}\p{M}\-]{2}\.\p{L}|\.\p{L}{2}/u.test(k.name))
      return { part: 'who', text: 'Put a space after the full stop, or leave it out.', at: name };
    if ((ownL.value.trim() && !ownV.value.trim()) || (!ownL.value.trim() && ownV.value.trim()))
      return {
        part: 'badge',
        text: 'Fill in both boxes for your own line, or empty them both.',
        at: ownL.value.trim() ? ownV : ownL
      };
    if (!k.badge.length) return { part: 'badge', text: 'Pick at least one thing Santa has noticed.', at: chips.children[0] };
    if (k.badge.some(b => link(b.join(' ')) || /[<>{}]/.test(b.join(''))))
      return { part: 'badge', text: 'Leave links and brackets out of the badge.', at: ownL };
    const s = k.santa.map(v => v.trim()).filter(Boolean);
    if (!s.length) return { part: 'santa', text: 'Santa has to say something.', at: boxes.querySelector('textarea') };
    if (!k.ending.trim()) return { part: 'santa', text: 'Santa needs a last word for when the set is finished.', at: end };
    if ([...s, k.ending].some(v => link(v) || /[<>{}]/.test(v)))
      return {
        part: 'santa',
        text: 'Leave links, @ signs and brackets out of Santa’s words.',
        at: boxes.querySelector('textarea')
      };
    return null;
  };
  const value = () => ({
    name: k.name.trim(),
    set: setOf(k.set).id,
    badge: k.badge,
    late: k.late,
    santa: k.santa.map(v => v.trim()).filter(Boolean),
    ending: k.ending.trim()
  });
  // which half of the picture goes with a question
  const show = part => {
    sight.classList.toggle('words', part === 'santa');
    sight.classList.toggle('picked', part === 'set');
  };
  return { parts: { who, set, badge, santa }, sight, look: show, check, value, kid: k };
}

// a long random word, for keys and for telling a second try from a new request
const secretWord = n =>
  Array.from(crypto.getRandomValues(new Uint8Array(n)), v => 'abcdefghijkmnpqrstuvwxyz23456789'[v & 31]).join('');
const regionPicker = (id, now) => {
  const at = now ? REGIONS.findIndex(r => r[1] === now[0] && r[2] === now[1]) : 0;
  return el('select', { id }, ...REGIONS.map((r, i) => el('option', { value: i, textContent: r[0], selected: i === at })));
};
const regionOf = s => REGIONS[+s.value].slice(1);
function qrBox(text) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
  const b = el('div', { className: 'qr', role: 'img', ariaLabel: 'Code to scan' });
  b.innerHTML = `<svg viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n + 4}v${n + 4}H0z"/><path fill="#0a2a70" d="${d}"/></svg>`;
  return b;
}
const copyButton = (text, label = 'Copy the link') =>
  el('button', {
    type: 'button',
    textContent: label,
    async onclick() {
      try {
        await navigator.clipboard.writeText(text);
        this.textContent = 'Copied';
      } catch (e) {
        this.textContent = 'Press and hold the link to copy it';
      }
      setTimeout(() => {
        this.textContent = label;
      }, 2500);
    }
  });
const openLink = (page, key, label, cls = '') =>
  el('a', {
    href: ELF.link(page, key),
    target: '_blank',
    rel: 'noopener',
    className: 'button ' + cls,
    textContent: label,
    onclick(e) {
      if (ELF.open) {
        e.preventDefault();
        ELF.open(page, key);
      }
    }
  });
const WHY = {
  0: 'The server is not answering. Check the connection and try again.',
  429: 'Too many tries. Wait a while, then try again.',
  507: 'Sorry, every workshop has been given out. Nobody can set up a new one for now.',
  500: 'The server could not save that. Try again in a minute.'
};
const WHY_NOT = {
  invite: 'The invite code was changed in the meantime. Ask the person who sent it for a new one.',
  kid: 'That child was removed in another window.',
  kids: 'There is room for six children, and no more.',
  today: 'This internet connection has set up as many families as it can in one day. Try again tomorrow.',
  used: 'Something is mixed up here. Open the setup link again and start over.'
};
const whyNot = a => WHY_NOT[a.why] || WHY[a.code] || 'That did not go through. Try again.';
