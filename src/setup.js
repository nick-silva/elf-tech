// The setup wizard. One question at a time, then the links to keep.
{
const forms = []; let step = 0, at = 0, invite = '', made = null, busy = false; const region = regionPicker('region');
const show = (id, focus) => { for (const s of document.querySelectorAll('main > div')) s.hidden = s.id !== id; if (focus) { const h = $(id).querySelector('h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); } };
const who = i => forms[i].kid.name.trim() || 'your kid';
const STEPS = [['who', () => at ? 'Who else is playing?' : 'Who is it for?'], ['badge', () => `What is ${who(at)}’s badge going to say?`], ['santa', () => `What does Santa say to ${who(at)}?`]];

function drawStep(focus = true) {
  const f = forms[at], [part, title] = STEPS[step]; $('step-title').textContent = title(); $('step-bad').textContent = '';
  $('steps').replaceChildren(...STEPS.map((s, i) => el('li', { className: i <= step ? 'on' : '' }))); $('steps').ariaLabel = `Step ${step + 1} of ${STEPS.length}`;
  $('form').replaceChildren(f.parts[part], ...(part === 'who' && !at ? [el('label', { htmlFor: 'region' }, 'Where does the signal start?', el('small', { textContent: 'The opening shows a signal climbing from here to the North Pole. A rough area is all it uses.' }), region)] : []));
  f.sight.classList.toggle('words', part === 'santa'); $('see').replaceChildren(f.sight); $('back').hidden = !step && !at; $('next').textContent = step === 2 ? 'Check it over' : 'Next'; show('ask-step', focus);
}
function add() { if (forms.length >= 6) return; forms.push(kidForm(newKid())); at = forms.length - 1; step = 0; drawStep(); }
function review() {
  $('list').replaceChildren(...forms.map((f, i) => { const v = f.value(); return el('div', { className: 'screen' }, el('div', { className: 'top' }, el('b', { textContent: v.name }), el('span', { textContent: v.badge.map(b => b[0]).join(', ') })), el('p', { textContent: v.santa[0] }),
    el('div', { className: 'row' }, el('button', { type: 'button', textContent: 'Change', onclick() { at = i; step = 0; drawStep(); } }), forms.length > 1 ? el('button', { type: 'button', className: 'plain', textContent: 'Take off', onclick() { forms.splice(i, 1); at = 0; review(); } }) : null)); }));
  $('more').hidden = forms.length >= 6; $('make-bad').textContent = ''; show('review', true);
}
function links(a) {
  made = a; const office = ELF.link('office', a.office);
  $('office-link').replaceChildren(el('p', { className: 'addr', textContent: office }), el('div', { className: 'row' }, copyButton(office), openLink('office', a.office, 'Open the office')));
  $('plays').replaceChildren(...Object.entries(a.kids).map(([k, v]) => { const u = ELF.link('play', a.links[k]); return el('div', { className: 'key' }, qrBox(u), el('div', {}, el('h2', { textContent: v.name }), el('p', { className: 'addr', textContent: u }), el('div', { className: 'row' }, openLink('play', a.links[k], `Play as ${v.name}`, 'go'), copyButton(u)))); }));
  show('done', true);
}
$('open-form').onsubmit = async e => { e.preventDefault(); if (busy) return; busy = true; $('code-bad').textContent = ''; invite = $('code').value; const a = await ELF.call('open', { invite }); busy = false;
  if (a.ok) return forms.length ? drawStep() : add(); $('code-bad').textContent = a.code === 403 ? (a.why === 'closed' ? 'Setup is closed at the moment.' : 'That is not the code. Check it with whoever sent you here.') : whyNot(a); };
$('ask-form').onsubmit = e => { e.preventDefault(); const bad = forms[at].check(), n = STEPS.findIndex(s => bad && s[0] === bad.part); if (bad && n <= step) { if (n < step) { step = n; drawStep(false); } $('step-bad').textContent = bad.text; bad.at && bad.at.focus(); return; } if (step < 2) { step++; drawStep(); } else review(); };
$('back').onclick = () => { if (step) { step--; drawStep(); } else { if (!forms[at].kid.name.trim() && forms.length > 1) { forms.splice(at, 1); at = 0; } review(); } };
$('more').onclick = add;
$('make').onclick = async () => { const i = forms.findIndex(f => f.check()); if (i >= 0) { at = i; step = STEPS.findIndex(s => s[0] === forms[i].check().part); return drawStep(); } if (busy) return; busy = true; $('make').disabled = true; $('make-bad').textContent = '';
  const a = await ELF.call('create', { invite, start: regionOf(region), kids: forms.map(f => f.value()) }); busy = false; $('make').disabled = false; if (a.ok) links(a); else $('make-bad').textContent = a.code === 422 ? 'The server did not accept some of the words. Leave out links and symbols, then try again.' : whyNot(a); };
addEventListener('beforeunload', e => { if (forms.length && !made) e.preventDefault(); });
show('open');
}
