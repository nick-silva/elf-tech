// The owner's page: how many setups and openings there were. Its code comes from "owner" in config.php and sits after the # of the link.
{
  const $ = id => document.getElementById(id),
    n = v => v.toLocaleString(),
    some = (v, one, more) => `${n(v)} ${v === 1 ? one : more}`;
  addEventListener('hashchange', () => location.reload());
  async function look() {
    let key = location.hash.slice(1);
    try {
      key = decodeURIComponent(key);
    } catch (e) {} // a code with a % in it
    const a = await ELF.call('count', { key });
    $('counts').hidden = !a.ok;
    $('word').textContent = a.ok
      ? !a.open
        ? 'Setup is closed. Families that are set up can play.'
        : a.made >= a.max
          ? 'Every setup has been given out, so new visitors see the sorry page. Families that are set up can play.'
          : a.invite === false
            ? 'Setup is open to anyone, with no invite code.'
            : 'Setup is open.'
      : a.code === 403
        ? 'This page is switched off. Put a long code in “owner” in config.php to use it.'
        : a.code === 404
          ? 'That code isn’t right. It is the “owner” code in config.php.'
          : a.code === 429
            ? 'Too many tries. Wait ten minutes.'
            : 'The server is not answering. Try again in a minute.';
    if (!a.ok) return;
    const days = Object.entries(a.days).reverse(),
      [sum, away] = a.days[a.today] || [0, 0];
    $('made').textContent = `${n(a.made)} of ${n(a.max)} setups used`;
    $('made-more').textContent =
      `${some(a.families, 'family is', 'families are')} set up now. Deleted ones still count as used. To let more in, raise max_setups in config.php.`;
    $('today').textContent = `${n(sum)} of ${n(a.per_day)} openings today`;
    $('today-more').textContent =
      `The busiest family has opened it ${some(a.busiest, 'time', 'times')} today. The limit for one family is ${n(a.per_family)}. ${away ? `${some(away, 'visit was', 'visits were')} asked to come back tomorrow.` : 'Nobody was turned away.'} The count starts again at ${new Date(a.today + 'T00:00Z').toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} your time.`;
    $('try').hidden = a.anyone === undefined;
    if (a.anyone !== undefined) {
      const [came, late] = a.visits[a.today] || [0, 0],
        all = Object.values(a.visits).reduce((q, v) => q + v[0], 0);
      $('visits').textContent = a.anyone
        ? `${n(came)} of ${n(a.anyone)} visits today without a setup`
        : 'The page for anyone is closed';
      $('visits-more').textContent =
        `This is the page try/, which anyone can open. ${some(all, 'visit', 'visits')} in the last 30 days. ${late ? `${some(late, 'was', 'were')} asked to come back tomorrow.` : 'Nobody was turned away today.'} It has its own limit, so it never takes openings from families.`;
    }
    $('days').replaceChildren(
      ...(days.length ? days : [['Nothing yet', null]]).map(([day, v]) => {
        const r = document.createElement('div'),
          b = document.createElement('b'),
          s = document.createElement('span');
        r.className = 'top';
        b.textContent = v
          ? new Date(day + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
          : day;
        s.textContent = v ? n(v[0]) + (v[1] ? `, and ${n(v[1])} turned away` : '') : '';
        r.append(b, s);
        return r;
      })
    );
  }
  $('again').onclick = look;
  look();
}
