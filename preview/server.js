// A pretend server for the preview. It follows the same calls as site/api.php, but keeps everything in this one browser,
// and it skips the slowing-down and the scrambling of keys, because nobody else can reach it.
const PRETEND = (() => {
  const KEY = 'elf-tech-preview',
    MAX = 6;
  let db = {};
  try {
    db = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {}
  };
  const word = n =>
    Array.from(crypto.getRandomValues(new Uint8Array(n)), v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join('');
  const no = (code, why) => {
    throw { ok: false, code, why };
  };
  const line = (v, max) => {
    if (typeof v !== 'string') return null;
    v = v
      .replace(/(?!\u200d)\p{C}/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return !v || [...v].length > max || /https?:|www\.|[@<>{}]/i.test(v) ? null : v;
  };
  const kid = k => {
    k = k || {};
    const name = line(k.name, 20);
    if (!name || !/^[\p{L}\p{M}][\p{L}\p{M} '’.\-]*$/u.test(name)) no(422, 'name');
    const badge = (k.badge || []).slice(0, 3).map(b => [line(b[0], 26) || no(422, 'badge'), line(b[1], 16) || no(422, 'badge')]);
    if (!badge.length) no(422, 'badge');
    const santa = (k.santa || []).map(s => line(s, 240) || no(422, 'santa'));
    if (!santa.length || santa.length > 5) no(422, 'santa');
    if (k.set != null && !/^[a-z][a-z0-9-]{0,23}$/.test(k.set)) no(422, 'set');
    return {
      ...(k.set == null ? {} : { set: k.set }),
      name,
      badge,
      late: k.late === true,
      santa,
      ending: line(k.ending, 160) || no(422, 'ending'),
      link: word(22)
    };
  };
  const plain = kids => Object.fromEntries(Object.entries(kids).map(([k, { link, ...v }]) => [k, v]));
  const place = m =>
    typeof m.set === 'string' && Number.isInteger(m.step) && m.step >= 0 && m.step < 1000
      ? { set: m.set, step: m.step, done: m.done === true }
      : null;
  const byPlay = key => {
    const [id, k, s] = String(key).split('.'),
      f = db[id];
    if (!f || !f.kids[k] || f.kids[k].link !== s) no(404, !f && db.gone && db.gone.includes(id) ? 'gone' : 'key');
    return [id, k, f];
  };
  const byOffice = key => {
    const [id, s] = String(key).split('.'),
      f = db[id];
    if (!f || f.office !== s) no(404, 'key');
    return [id, f];
  };
  const office = (id, f) => ({
    ok: true,
    kids: plain(f.kids),
    links: Object.fromEntries(Object.entries(f.kids).map(([k, v]) => [k, `${id}.${k}.${v.link}`])),
    start: f.start,
    progress: f.progress,
    asks: f.asks.slice().reverse(),
    keep: 180,
    devices: Object.entries(f.devices)
      .map(([device, { seen, ...v }]) => ({ device, ago: Math.round((Date.now() - seen) / 1000), ...v }))
      .sort((a, b) => a.ago - b.ago)
  });
  const calls = {
    room() {
      return { ok: true, room: true, why: '', invite: false }; // the preview needs no code
    },
    visit() {
      return { ok: true };
    },
    open() {
      return { ok: true, mail: true };
    },
    mail(b) {
      byOffice(b.key);
      if (!/^[^\s@,;:<>"]+@[^\s@,;:<>"]+\.[^\s@,;:<>"]+$/.test(String(b.to).trim())) no(422, 'address');
      return { ok: true, pretend: true };
    },
    create(b) {
      if (!Array.isArray(b.kids) || !b.kids.length || b.kids.length > MAX) no(422, 'kids');
      const s = /^[a-z0-9]{26}$/.test(b.secret) ? b.secret : word(26),
        id = (Object.entries(db).find(([, f]) => f.office === s) || [word(12)])[0],
        kids = {};
      b.kids.forEach((k, i) => {
        kids['k' + (i + 1)] = kid(k);
      });
      const f = (db[id] = {
        office: s,
        start: b.start,
        kids,
        made: b.kids.length,
        order: 0,
        devices: {},
        progress: {},
        asks: []
      });
      return { ...office(id, f), office: `${id}.${s}` };
    },
    family(b) {
      const [id, first, f] = byPlay(b.key);
      return { ok: true, id, first, start: f.start, kids: plain(f.kids) };
    },
    hello(b) {
      const [, me, f] = byPlay(b.key),
        v = f.devices[b.device] || { order: null };
      Object.assign(v, {
        label: line(b.label, 24) || 'A screen',
        where: line(b.where, 32) || '',
        seen: Date.now(),
        player: f.kids[b.player] ? b.player : me
      });
      const unknown = !!b.player && !f.kids[b.player];
      if (v.order && b.done_order === v.order.id) v.order = null;
      const at = place(b);
      if (!v.order && at && !unknown) {
        const p = (f.progress[v.player] = f.progress[v.player] || {}),
          begun = v.set === at.set && v.step > 0;
        Object.assign(v, at);
        if (at.step > 0 || begun || !p[at.set]) p[at.set] = at;
      }
      f.devices[b.device] = v;
      return { ok: true, default: me, order: v.order, unknown };
    },
    ask(b) {
      const [, me, f] = byPlay(b.key),
        text = line(b.text, 400) || no(422, 'text');
      f.asks.push({ day: new Date().toISOString().slice(0, 10), kid: f.kids[b.player] ? b.player : me, text });
      f.asks = f.asks.slice(-40);
      return { ok: true };
    },
    office(b) {
      const [id, f] = byOffice(b.key),
        k = f.kids[b.kid] ? b.kid : null,
        d = f.devices[b.device];
      let extra = {};
      switch (b.act || 'look') {
        case 'look':
          break;
        case 'delete':
          delete db[id];
          db.gone = [id, ...(db.gone || [])].slice(0, 50);
          return { ok: true, gone: true };
        case 'save-kid': {
          const l = f.kids[k].link;
          const begun = Object.values(f.progress[k] || {}).some(p => p.step > 0 || p.done),
            was = f.kids[k].set,
            now = { ...kid(b.setup), link: l };
          if (was && (begun || !now.set)) now.set = was;
          if (!was && begun) delete now.set;
          f.kids[k] = now;
          break;
        }
        case 'add-kid':
          if ((f.once || []).includes(b.once)) break;
          if (Object.keys(f.kids).length >= MAX) no(422, 'kids');
          if (b.once) f.once = [...(f.once || []), b.once].slice(-10);
          f.kids['k' + ++f.made] = kid(b.setup);
          break;
        case 'drop-kid':
          if (!k || Object.keys(f.kids).length < 2) no(422, 'last');
          delete f.kids[k];
          delete f.progress[k];
          f.asks = f.asks.filter(a => a.kid !== k);
          for (const x in f.devices) if (f.devices[x].player === k) delete f.devices[x];
          break;
        case 'new-link':
          f.kids[k].link = word(22);
          break;
        case 'new-office':
          f.office = word(26);
          extra = { office: `${id}.${f.office}` };
          break;
        case 'start':
          f.start = b.start;
          break;
        case 'clear-asks':
          f.asks = [];
          break;
        case 'forget':
          delete f.devices[b.device];
          break;
        case 'cancel':
          d.order = null;
          break;
        case 'order': {
          const o = {},
            at = place(b),
            old = d.order || {};
          if (k) o.player = k;
          if (at) Object.assign(o, { set: at.set, step: at.step });
          const { id: _, ...rest } = old;
          d.order = { ...(!k || k === (old.player || k) ? rest : {}), ...o, id: ++f.order };
          break;
        }
        default:
          no(400, 'act');
      }
      return { ...office(id, f), ...extra };
    }
  };
  return (what, body) => {
    try {
      const a = calls[what] ? calls[what](body || {}) : no(404, 'call');
      save();
      return { ...a, code: 200 };
    } catch (e) {
      return e && e.code ? e : { ok: false, code: 500 };
    }
  };
})();
