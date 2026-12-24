// The setup wizard. When the site needs an invite code, it can already be in the link (setup/#the-code), so that one link is all
// a person needs. When it doesn't, setup/ is enough, and older links with a code in them open it just the same.
// One question at a time, then the links, which are also emailed when the server can send mail.
{
  const forms = [];
  let step = 0,
    at = 0,
    invite = '',
    byLink = false,
    free = false, // no code needed here. The server says so
    made = null,
    busy = false,
    canMail = false,
    safe = false; // the links were emailed, copied or opened
  const secret = secretWord(26); // the private half of the grown-up's key, made here so that a second try finds the same family
  const region = regionPicker('region');
  const show = (id, focus) => {
    for (const s of document.querySelectorAll('main > div')) s.hidden = s.id !== id;
    if (focus) {
      const h = $(id).querySelector('h1');
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
      scrollTo(0, 0);
    }
  };
  const who = i => forms[i].kid.name.trim() || 'the child';
  const STEPS = [
    ['who', () => (at ? 'Who else is playing?' : 'Who is it for?')],
    ['set', () => `Which set does ${who(at)} build first?`],
    ['badge', () => `What has Santa noticed about ${who(at)}?`],
    ['santa', () => `What does Santa say to ${who(at)}?`]
  ];

  function drawStep(focus = true) {
    const f = forms[at],
      [part, title] = STEPS[step];
    $('step-title').textContent = title();
    $('step-bad').textContent = '';
    $('steps').replaceChildren(...STEPS.map((s, i) => el('li', { className: i <= step ? 'on' : '' })));
    $('steps').ariaLabel = `Step ${step + 1} of ${STEPS.length}`;
    $('form').replaceChildren(
      f.parts[part],
      ...(part === 'who' && !at
        ? [
            el(
              'label',
              { htmlFor: 'region' },
              'Roughly where do they live?',
              el('small', {
                textContent: 'The opening shows a signal travelling from here to the North Pole. A big area is all it needs.'
              }),
              region
            )
          ]
        : [])
    );
    f.look(part);
    $('see').replaceChildren(f.sight);
    $('back').hidden = !step && !at;
    $('next').textContent = 'Next';
    show('ask-step', focus);
  }
  function add() {
    if (forms.length >= 6) return;
    forms.push(kidForm(newKid()));
    at = forms.length - 1;
    step = 0;
    drawStep();
  }
  function review() {
    $('list').replaceChildren(
      ...forms.map((f, i) => {
        const v = f.value();
        return el(
          'div',
          { className: 'screen' },
          el(
            'div',
            { className: 'top' },
            el('b', { textContent: v.name }),
            el('span', { textContent: v.badge.map(b => b[0]).join(', ') })
          ),
          el('p', { textContent: `First set: ${setOf(v.set).name}` }),
          el('p', { textContent: `Santa starts with: “${v.santa[0]}”` }),
          el(
            'div',
            { className: 'row' },
            el('button', {
              type: 'button',
              textContent: 'Change',
              onclick() {
                at = i;
                step = 0;
                drawStep();
              }
            }),
            forms.length > 1
              ? el('button', {
                  type: 'button',
                  className: 'plain',
                  textContent: 'Remove',
                  onclick() {
                    forms.splice(i, 1);
                    at = 0;
                    review();
                  }
                })
              : null
          )
        );
      })
    );
    $('more').hidden = forms.length >= 6;
    $('make-bad').textContent = '';
    $('mail-box').hidden = $('mail-keeps').hidden = !canMail;
    show('review', true);
  }

  // ---- the last page ----
  function links(a) {
    made = a;
    const office = ELF.link('office', a.office),
      names = Object.entries(a.kids);
    $('office-link').replaceChildren(
      el('p', { className: 'addr', textContent: office }),
      el('div', { className: 'row' }, copyButton(office), openLink('office', a.office, 'Open the grown-up’s page'))
    );
    $('how').textContent =
      (names.length > 1 ? 'Each child has their own link. ' : '') +
      'Open it on the tablet, phone or computer they will play on, or point that device’s camera at the square code. Anyone who has the link can play.';
    $('plays').replaceChildren(
      ...names.map(([k, v]) => {
        const u = ELF.link('play', a.links[k]);
        return el(
          'div',
          { className: 'key' },
          qrBox(u),
          el(
            'div',
            {},
            el('h2', { textContent: v.name }),
            el('p', { className: 'addr', textContent: u }),
            el('div', { className: 'row' }, openLink('play', a.links[k], `Play as ${v.name}`, 'go'), copyButton(u))
          )
        );
      })
    );
    $('mailed').hidden = !canMail;
    show('done', true);
  }
  // The setup is already saved before any mail is tried, so a mail that fails costs nothing.
  async function send(to) {
    $('mail-word').className = '';
    $('mail-word').textContent = `Sending the links to ${to}.`;
    $('again').hidden = true;
    $('again-go').disabled = true;
    const a = await ELF.call('mail', { key: made.office, to });
    $('again-go').disabled = false;
    $('again').hidden = false;
    $('email2').value = to;
    $('again-go').textContent = 'Send again';
    $('mail-word').className = a.ok ? '' : 'bad';
    $('mail-word').textContent = a.pretend
      ? `This is only a preview, so nothing was sent. On the real site, the links would now be on their way to ${to}.`
      : a.ok
        ? `The links are on their way to ${to}. If you don’t see them in ten minutes, look in the spam or junk folder, or check the address and send them again.`
        : a.code === 422
          ? 'That email address doesn’t look right. Check it and send again. Your links are safe below.'
          : a.code === 429
            ? 'No more emails can be sent for now. Copy the links below and keep them somewhere safe.'
            : 'The email could not be sent. Your setup is fine, so copy the links below and keep them somewhere safe.';
    if (a.ok) safe = true;
    if (a.code === 429) $('again').hidden = true;
    $('only-here').textContent =
      a.ok && !a.pretend ? 'It is in the email too.' : 'Copy it somewhere safe now, because it can’t be looked up later.';
  }
  $('office-link').addEventListener('click', e => {
    if (e.target.closest('button, a')) safe = true;
  });
  $('again').onsubmit = e => {
    e.preventDefault();
    send($('email2').value.trim());
  };

  // ---- the first page ----
  const sorry = why => {
    const half = forms.length > 0;
    forms.length = 0;
    $('sorry-head').textContent =
      why === 'full' ? 'Sorry, every workshop has been given out' : 'Sorry, setup is closed right now';
    $('sorry-text').textContent =
      why === 'full'
        ? 'Elf Tech is a small site for family and friends, and it turned out more popular than the elves expected. There is no room to set up another child for now.'
        : 'Elf Tech is a small site for family and friends, and nobody can set up another child at the moment. Whoever sent you here can tell you more.';
    show('sorry', half);
  };
  const noRoom = a => a.code === 507 || (a.code === 403 && a.why === 'closed');
  const codeBox = () => {
    $('code-box').hidden = $('pass').hidden = byLink || free;
  };
  // is there room, and is a code needed? Asked when the page opens, and again at Start if that got no answer
  const ask = async () => {
    const a = await ELF.call('room', {});
    if (a.ok && a.keep) $('keep-days').textContent = a.keep;
    free = a.ok && a.invite === false;
    codeBox();
    if (a.ok && a.room === false && !made) sorry(a.why);
    return a.ok;
  };
  let asked = null;
  async function letIn() {
    if (busy) return null;
    busy = true;
    $('code-bad').textContent = '';
    if (!(await asked)) await (asked = ask());
    const code = byLink || free ? invite : $('code').value.trim();
    if (!code && !free) {
      busy = false;
      $('code-bad').textContent = 'Type the invite code first.';
      $('code').focus();
      return null;
    }
    const a = await ELF.call('open', { invite: code });
    busy = false;
    if (a.ok) {
      invite = code;
      canMail = a.mail === true;
      return true;
    }
    if (noRoom(a)) {
      sorry(a.code === 507 ? 'full' : 'closed');
      return null;
    }
    if (a.why === 'invite' && (byLink || free)) {
      byLink = free = false;
      codeBox();
    }
    $('code-bad').textContent =
      a.code === 403 ? 'That invite doesn’t work. Ask the person who sent it for a new one.' : whyNot(a);
    return null;
  }
  $('open-form').onsubmit = async e => {
    e.preventDefault();
    if (await letIn()) forms.length ? drawStep() : add();
  };
  $('pass').onclick = async () => {
    if (!(await letIn())) return;
    const u = ELF.link('setup', encodeURIComponent(invite));
    $('pass-link').replaceChildren(el('p', { className: 'addr', textContent: u }), copyButton(u));
    $('pass-box').hidden = false;
  };
  try {
    invite = decodeURIComponent(location.hash.slice(1)).trim();
  } catch (e) {}
  byLink = !!invite;
  addEventListener('hashchange', () => {
    if (!forms.length) location.reload();
  });

  $('ask-form').onsubmit = e => {
    e.preventDefault();
    const bad = forms[at].check(),
      n = STEPS.findIndex(s => bad && s[0] === bad.part);
    if (bad && n <= step) {
      if (n < step) {
        step = n;
        drawStep(false);
      }
      $('step-bad').textContent = bad.text;
      bad.at && bad.at.focus();
      return;
    }
    if (step < STEPS.length - 1) {
      step++;
      drawStep();
    } else review();
  };
  $('back').onclick = () => {
    if (step) {
      step--;
      drawStep();
    } else {
      if (!forms[at].kid.name.trim() && forms.length > 1) {
        forms.splice(at, 1);
        at = 0;
      }
      review();
    }
  };
  $('more').onclick = add;
  $('make-form').noValidate = $('again').noValidate = true;
  $('make-form').onsubmit = async e => {
    e.preventDefault();
    const i = forms.findIndex(f => f.check());
    if (i >= 0) {
      at = i;
      step = STEPS.findIndex(s => s[0] === forms[i].check().part);
      return drawStep();
    }
    if (busy) return;
    const to = canMail ? $('email').value.trim() : '';
    if (to && !/^[^\s@,;:<>"()]+@[^\s@,;:<>"()]+\.[^\s@,;:<>"().]+$/.test(to)) {
      $('make-bad').textContent = 'That email address doesn’t look right. Check it, or empty the box.';
      $('email').focus();
      return;
    }
    busy = true;
    $('make').disabled = true;
    $('make-bad').textContent = '';
    const a = await ELF.call('create', { invite, secret, start: regionOf(region), kids: forms.map(f => f.value()) });
    busy = false;
    $('make').disabled = false;
    if (noRoom(a)) return sorry(a.code === 507 ? 'full' : 'closed');
    if (!a.ok) {
      $('make-bad').textContent =
        a.code === 422 && a.why !== 'kids'
          ? 'Some of the words can’t be used. Take out links and symbols, then try again.'
          : whyNot(a);
      return;
    }
    links(a);
    if (to) send(to);
    else if (canMail) {
      $('mail-word').textContent = 'Nothing was emailed. Copy the links below, or have them sent to you.';
      $('again').hidden = false;
      $('again-go').textContent = 'Send the links';
    }
  };
  addEventListener('beforeunload', e => {
    if (forms.length && !safe) e.preventDefault();
  });
  $('many').textContent = SETS_LIST.length;
  show('open');
  asked = ask();
}
