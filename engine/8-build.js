/* ===== saved progress. Each player has a place in each set. One number says how far a set is, and the workshop code is that number in elf words ===== */
const KEY = CONFIG.saveKey;
let DATA, ME, SAVE;
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const read = k => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch (e) {
    return null;
  }
};
{
  DATA = obj(read(KEY));
  DATA.players = obj(DATA.players);
  if (!CONFIG.players[DATA.who]) DATA.who = CONFIG.first;
  if (typeof DATA.device !== 'string' || !/^[a-z0-9]{8,32}$/.test(DATA.device))
    DATA.device = Array.from({ length: 16 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
  try {
    const w = self.sessionStorage.getItem(KEY);
    if (CONFIG.players[w]) DATA.who = w;
  } catch (e) {} // each window remembers its own player
  const h = String(location.hash || '')
    .slice(1)
    .toLowerCase();
  if (CONFIG.players[h]) {
    DATA.who = h;
    DATA.started = true;
  }
}
/* Two windows can be open at once, so nobody writes before reading. Each build carries a number, rev, that goes up by one with every change. The higher number wins, a build nobody has here is taken as it is,
   and the one on the bench is never swapped in the middle of something: it goes in FRESH, nothing of it is saved from here any more, and the next frame starts the scene again with it (see caughtUp) */
let FRESH = null,
  SEEN = '',
  AT = null,
  LOST = false; // SEEN is the build on the bench as this window last read or wrote it, AT is where it lives
const merge = d => {
  let old = false;
  d = obj(d);
  if (d.started) DATA.started = true;
  if (typeof d.device === 'string' && /^[a-z0-9]{8,32}$/.test(d.device)) DATA.device = d.device;
  if (d.order != null) DATA.order = d.order;
  for (const [w, q0] of Object.entries(obj(d.players))) {
    const q = obj(q0),
      m = (DATA.players[w] = obj(DATA.players[w]));
    m.sets = obj(m.sets);
    if (m !== ME && q.set) m.set = q.set;
    if (q.news && !m.news) m.news = q.news;
    if (Array.isArray(q.asks)) {
      if (!Array.isArray(m.asks)) m.asks = [];
      for (const a of q.asks) {
        if (!a) continue;
        const b = m.asks.find(v => v && v.at === a.at && v.set === a.set && v.note === a.note);
        if (!b) m.asks.push(a);
        else {
          if (a.sent) b.sent = true;
          if (a.refused) b.refused = true;
        }
      }
    }
    for (const [id, r0] of Object.entries(obj(q.sets))) {
      const r = obj(r0),
        mine = m.sets[id],
        n = r.rev | 0,
        k = mine ? mine.rev | 0 : -1;
      if (n < k) old = true;
      else if (!SAVE || mine !== SAVE) m.sets[id] = r;
      else if (JSON.stringify(r) !== SEEN) FRESH = r;
    }
  }
  return old;
};
const store = order => {
  merge(read(KEY));
  if (order != null) DATA.order = order;
  if (SAVE && !FRESH && JSON.stringify(SAVE) !== SEEN) {
    SAVE.rev = (SAVE.rev | 0) + 1;
    SEEN = JSON.stringify(SAVE);
  }
  if (FRESH) AT.m.sets[AT.id] = FRESH;
  try {
    localStorage.setItem(KEY, JSON.stringify(DATA));
    LOST = false;
  } catch (e) {
    LOST = true;
  }
  if (FRESH) AT.m.sets[AT.id] = SAVE;
  try {
    self.sessionStorage.setItem(KEY, DATA.who);
  } catch (e) {}
};
const sync = () => {
  if (merge(read(KEY))) store();
}; // another window wrote, or this one is looked at again. An older copy on the disk is put right
function tidy(s, id) {
  const n = setParts(id).steps;
  s = obj(s);
  s.step = clamp(s.step | 0, 0, n);
  if (!Array.isArray(s.placed)) s.placed = [];
  s.done = !!s.done;
  s.free = obj(s.free);
  for (const k in s.free) if (!Array.isArray(s.free[k])) delete s.free[k];
  return s;
}
// the set that was picked for this child to start with. Without a pick it is the first one on the shelf
const FIRST = () => (SETS.hasOwnProperty(WHO.set) ? WHO.set : ORDER()[0]);
const begun = () => Object.values(ME.sets).some(s => s && (s.step > 0 || s.done || (s.placed || []).length > 0));
// who is playing, which set, and optionally which step to put it back to
function place(a) {
  a = a || {};
  SAVE ? store() : merge(read(KEY));
  if (FRESH) AT.m.sets[AT.id] = FRESH;
  FRESH = null;
  if (a.who && CONFIG.players[a.who]) DATA.who = a.who;
  WHO = CONFIG.players[DATA.who];
  ME = DATA.players[DATA.who] = obj(DATA.players[DATA.who]);
  ME.sets = obj(ME.sets);
  ME.asks = (Array.isArray(ME.asks) ? ME.asks : []).filter(v => v && typeof v === 'object');
  if (SETS.hasOwnProperty(a.set)) ME.set = a.set;
  if (!SETS.hasOwnProperty(ME.set)) ME.set = FIRST();
  useSet(ME.set);
  AT = { m: ME, id: SET.id };
  SEEN = JSON.stringify(ME.sets[SET.id]) || '';
  SAVE = ME.sets[SET.id] = tidy(ME.sets[SET.id], SET.id);
  if (SAVE.step >= STEPS.length) SAVE.done = true;
  else {
    const s = STEPS[SAVE.step],
      p = [...new Set(SAVE.placed)].filter(i => i >= s.from && i < s.to);
    if (p.length >= s.to - s.from) SAVE.placed = p.slice(0, -1);
  } // a step with every piece in place was left before it was finished: its last piece goes back on the mat, so he can click it in and carry on
  if (a.step != null) {
    SAVE.step = clamp(a.step | 0, 0, STEPS.length);
    SAVE.placed = [];
    SAVE.done = SAVE.step >= STEPS.length;
  }
  store();
}
const begin = () => {
  DATA.started = true;
  if (!ME.news && !NEWS.played()) ME.news = 1;
  store();
};
place();
const WA = ['cocoa', 'tinsel', 'lantern', 'reindeer', 'candle', 'marzipan', 'icicle'],
  WB = ['mitten', 'sprocket', 'sleigh', 'chimney', 'gearbox'];
const codeFor = (step, id = SET.id) => {
  const n = ORDER().indexOf(id) * 150 + step;
  return `${WA[(n * 3 + 1) % 7]} ${WB[(n * 2 + 3 + Math.floor(n / 630)) % 5]} ${10 + ((n * 37 + 19) % 90)}`;
}; // sets are 150 apart, in shelf order, so a new set always goes last
const readCode = s => {
  const q = String(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
  for (const id of ORDER())
    for (let n = 0; n <= setParts(id).steps; n++) if (codeFor(n, id).replace(/ /g, '') === q) return { set: id, step: n };
  return null;
};

/* ===== the line to the workshop office. The screen says where it is, and the answer can move it. No server, no problem: nothing waits for this ===== */
const LINE = { busy: false, fails: 0, note: '', at: -99 };
const whereNow = () =>
  scene === 'build'
    ? B.mode === 'free'
      ? 'free building'
      : B.mode === 'finale'
        ? 'the finish'
        : 'building'
    : scene === 'play'
      ? 'running around the set'
      : { gate: 'the front door', shelf: 'the kit shelf', plans: 'the blueprint', print: 'the printer' }[scene] || 'the way in';
const kindOf = () => {
  const u = navigator.userAgent || '';
  return /CrOS/.test(u)
    ? 'Chromebook'
    : /iPhone/.test(u)
      ? 'iPhone'
      : /iPad/.test(u)
        ? 'iPad'
        : /Android/.test(u)
          ? 'Android phone'
          : /Windows/.test(u)
            ? 'Windows PC'
            : /Mac/.test(u)
              ? 'Mac'
              : 'Computer';
};
async function hello() {
  if (LINE.busy || typeof fetch !== 'function' || !CONFIG.server.on) return;
  sync();
  if (FRESH) return;
  LINE.busy = true;
  const ac = typeof AbortController === 'function' ? new AbortController() : null,
    t = ac && setTimeout(() => ac.abort(), 5000);
  try {
    const r = await CONFIG.server.call(CONFIG.server.hello, {
        method: 'POST',
        signal: ac ? ac.signal : undefined,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          device: DATA.device,
          label: kindOf(),
          where: whereNow(),
          player: DATA.who,
          set: SET.id,
          step: SAVE.step,
          done: SAVE.done,
          done_order: DATA.order || 0
        })
      }),
      a = r.ok ? await r.json() : null;
    if (!a || a.ok !== true) throw 0;
    LINE.fails = 0;
    sync();
    if (a.order && a.order.id !== DATA.order) {
      if (!FRESH && obey(a.order)) {
        store(a.order.id);
        LINE.busy = false;
        if (t) clearTimeout(t);
        return hello();
      }
    } else if (!DATA.started && scene === 'gate' && !wipeTo && a.default !== DATA.who && CONFIG.players[a.default])
      place({ who: a.default });
  } catch (e) {
    LINE.fails++;
  }
  if (t) clearTimeout(t);
  LINE.busy = false;
}
const helloLoop = () => {
  const again = () =>
    setTimeout(helloLoop, LINE.fails ? Math.min(60, 5 * 2 ** Math.min(LINE.fails, 4)) * 1000 : CONFIG.server.every);
  document.hidden ? again() : hello().then(again, again);
};
function obey(o) {
  if (wipeTo || wipeT >= 0 || (o.player != null && !CONFIG.players[o.player])) return false;
  const who = CONFIG.players[o.player] ? o.player : DATA.who,
    set = SETS[o.set] ? o.set : null,
    same = who === DATA.who;
  DATA.started = true;
  askEl.hidden = true;
  if (B.book) B.book = null;
  const step = Number.isInteger(o.step) && set ? o.step : null;
  if (step == null) {
    if (!same) {
      go('gate', { who });
      tell(sayName2(who, 'The workshop has set this screen up for {name}.'));
    }
    return true;
  }
  if (same && scene === 'build' && set === SET.id && !['jump', ''].includes(B.mode)) {
    B.ask = false;
    B.jumpTo(clamp(step, 0, STEPS.length));
  } else {
    const m = (DATA.players[who] = obj(DATA.players[who]));
    if (!m.news && !NEWS.played(m)) m.news = 1;
    /* the first build of a new player, started from the office */ go('build', { who, set, step });
  }
  const s = setParts(set),
    n = Math.min(step, s.steps);
  let k = n,
    b = 0;
  while (b < s.made.length && k >= s.made[b].steps.length) k -= s.made[b++].steps.length;
  tell(
    b >= s.made.length
      ? 'The workshop has finished the build for you.'
      : `The workshop has put the build at bag ${b + 1}, step ${k + 1}.`
  );
  return true;
}
const sayName2 = (who, s) => s.replace('{name}', CONFIG.players[who].name);
const tell = s => {
  LINE.note = s;
  LINE.at = NOW;
  say(s);
  SND.link();
};
function noticeHud() {
  const t = NOW - LINE.at;
  if (t > 6) return;
  const a = Math.min(ease(t / 0.3), ease((6 - t) / 0.5)),
    w = Math.min(460, W - 24),
    L = wrap(LINE.note, w - 32, 19),
    h = L.length * 24 + 20,
    x = (W - w) / 2,
    y = 64 - (1 - a) * 40;
  G2.globalAlpha = a;
  rect(x, y, w, h, RED);
  G2.globalAlpha = 1;
  L.forEach((l, i) => text(l, W / 2, y + 27 + i * 24, 19, { al: 'center', w: 700, a }));
}

/* ===== requests for more blueprints ===== */
let sending = false;
async function sendAsks() {
  const S = CONFIG.server;
  if (sending || typeof fetch !== 'function' || !CONFIG.server.on) return;
  sending = true;
  for (const a of Object.values(DATA.players)
    .flatMap(p => (Array.isArray(p.asks) ? p.asks : []))
    .filter(a => !a.sent && !a.refused)) {
    sync();
    if (a.sent || a.refused) continue;
    try {
      const r = await S.call(S.path, { method: 'POST', headers: { 'Content-Type': S.type }, body: S.body(a).slice(0, S.limit) });
      const b = r.ok ? await r.json() : null;
      if (b && S.ok(b)) {
        a.sent = true;
        store();
      } else if ([400, 413, 422].includes(r.status)) {
        a.refused = true;
        store();
      } else break;
    } catch (e) {
      break;
    }
  }
  sending = false;
}

/* ===== the kit shelf: pick the box, break the seal, out come the bags ===== */
const FACE = {}; // photos of pieces for the booklet, made when needed
function boxArt(id, pic) {
  const s = SETS[id],
    c = document.createElement('canvas');
  c.width = 640;
  c.height = 480;
  const g = c.getContext('2d'),
    keep = G2;
  G2 = g;
  const L = g.createLinearGradient(0, 0, 0, 480),
    [c1, c2, c3] = s ? s.box || ['#0a2a70', '#2b7be0', '#ffd98a'] : ['#0d3688', '#1450b8'];
  L.addColorStop(0, c1);
  L.addColorStop(1, c2);
  g.fillStyle = L;
  g.fillRect(0, 0, 640, 480);
  g.globalAlpha = 0.25;
  g.strokeStyle = ICE;
  for (let i = 0; i < 640; i += 32) {
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i, 480);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i);
    g.lineTo(640, i);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (s) {
    g.fillStyle = c3;
    g.beginPath();
    g.arc(330, 250, 150, 0, 7);
    g.fill();
    if (pic) g.drawImage(pic, 90, 60, 480, 400);
    else {
      g.save();
      g.translate(330, 250);
      ICON.flake(90, '#fff');
      g.restore();
    }
  } else {
    ring(320, 230, 110, ICE, 4, 0, 6.3, 0.8);
    text('?', 320, 290, 180, { al: 'center', w: 700, c: ICE });
  }
  word('ELF', 26, 26, 11, 1, 0);
  word('TECH', 26 + wordW('ELF') * 11 + 14, 26, 11, 1, 0);
  rect(0, 408, 640, 72, RED);
  text(s ? s.name : 'On the drawing board', 320, 457, 40, { al: 'center', w: 700, max: 600 });
  if (s) {
    text(s.count + ' pieces', 616, 66, 34, { al: 'right', w: 700 });
  }
  G2 = keep;
  return canvasTex(c);
}
const shelf = (() => {
  const s = new THREE.Scene(),
    boxes = [],
    planks = [];
  const g = new Geo();
  g.color('#1f66cf').box(0, -0.7, 0, 80, 0.7, 9);
  g.color('#ffffff').box(0, -0.7, 4.5, 80, 0.7, 0.2);
  // one box for every set, and one plank for every row there could be
  ORDER().forEach((id, i) => {
    const grp = new THREE.Group(),
      b = new Geo();
    b.color(i % 3 === 0 ? '#0a2a70' : '#174a9f').solid(
      [
        [-4, 0, -1.5],
        [4, 0, -1.5],
        [4, 0, 1.5],
        [-4, 0, 1.5],
        [-4, 6, -1.5],
        [4, 6, -1.5],
        [4, 6, 1.5],
        [-4, 6, 1.5]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 6, 7],
        [1, 0, 4, 5],
        [2, 1, 5, 6],
        [0, 3, 7, 4]
      ]
    );
    const body = thing(b, { uLMix: 0.9, uLA: 0.8, uLine: V3(1, 1, 1) });
    grp.add(body);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    art.position.set(0, 3, 1.52);
    grp.add(art);
    grp.art = art;
    grp.body = body;
    grp.flap = [-1, 1].map(k => {
      const q = new Geo();
      q.color(RED).box(0, 0, k * -0.75, 8, 0.06, 1.5);
      const t = thing(q, { uLA: 0.6 });
      t.position.set(0, 6, k * 1.5);
      grp.add(t);
      return t;
    });
    s.add(grp);
    boxes.push(grp);
    if (i % 2 === 0) {
      const f = thing(g, { uLMix: 0.8, uLA: 0.5, uLine: V3(...hex(ICE)) });
      s.add(f);
      planks.push(f);
    }
  });
  return { s, boxes, planks };
})();
function pouch(n, line = '#ffffff') {
  const g = new Geo();
  g.color('#dcebff');
  const w = 1.7,
    h = 3.5,
    N = 7;
  g.edge = [1, 1, 1];
  const P = (i, j, s) => {
    const u = (i / N) * 2 - 1,
      v = j / N,
      b = Math.cos(u * 1.5) * Math.sin(Math.min(1, v * 1.25) * Math.PI) * 0.85;
    return [u * w * (1 - 0.06 * Math.sin(v * 9)), v * h, s * Math.max(0.02, b)];
  };
  for (const s of [1, -1])
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        const a = P(i, j, s),
          b = P(i + 1, j, s),
          c = P(i + 1, j + 1, s),
          d = P(i, j + 1, s),
          q = V3(...b)
            .sub(V3(...a))
            .cross(V3(...d).sub(V3(...a)))
            .multiplyScalar(s)
            .normalize()
            .toArray();
        for (const v of s > 0 ? [a, b, c, a, c, d] : [b, a, c, c, a, d]) g._v(v, q);
        if (j === N - 1 || j === 0) g.line(a, b);
      }
  g.line(P(0, 0, 1), P(0, N, 1));
  g.line(P(N, 0, 1), P(N, N, 1));
  const inn = new Geo();
  for (let i = 0; i < 16; i++) {
    const c = BAGS[n].steps.flatMap(s => s.parts)[(i * 3) % BAGS[n].steps.flatMap(s => s.parts).length][2];
    inn.at((rnd() - 0.5) * 2.2, 0.3 + rnd() * 1.7, (rnd() - 0.5) * 0.8, rnd() * 6, rnd() * 6);
    inn.color(c).box(0, 0, 0, 0.5 + rnd() * 0.5, 0.3, 0.4);
  }
  const grp = new THREE.Group(),
    a = thing(inn, { uLA: 0.4 }),
    b = thing(g, { uAlpha: 0.3, uLA: 0.8, uLMix: 1, uLine: V3(...hex(line)) }, { clear: true });
  b.renderOrder = 2;
  b.solid.renderOrder = 2;
  b.lines.renderOrder = 3;
  grp.add(a, b);
  grp.free = () => {
    a.free();
    b.free();
  };
  return grp;
}
SC.shelf = {
  enter(a = {}) {
    place();
    this.st = 0;
    this.t = 0;
    this.spin = 0;
    this.bags = this.bags || [];
    this.dump();
    this.ids = ORDER();
    this.pics = this.pics || {};
    this.job = null;
    this.vy = 0;
    this.goal = null;
    this.z = 0;
    this.ids.forEach((id, i) => {
      if (!this.pics[id]) {
        this.pics[id] = 'soon';
        setParts(id);
        this.paper(i, null);
      }
    });
    this.lay();
    this.y = clamp(Math.floor(this.ids.indexOf(a.box || SET.id) / this.cols) * this.pitch - this.pitch * 0.6, 0, this.end);
    shelf.boxes.forEach(b => {
      b.visible = true;
      b.flap.forEach(f => {
        f.rotation.x = 0;
      });
      b.position.z = 0;
    });
    this.tour = this.glint = a.news ? NOW : 0;
    if (a.news) this.y = RM ? this.end : 0;
    this.sel = a.news ? -1 : this.ids.indexOf(a.box);
    if (this.sel >= 0) this.take(this.sel, true);
    else say('The kit shelf. Pick a box.');
  },
  paper(i, pic) {
    const m = shelf.boxes[i].art.material;
    if (m.map) m.map.dispose();
    m.map = boxArt(this.ids[i], pic);
    m.needsUpdate = true;
  },
  // rows and columns: two across on a phone, up to six on a laptop. y is how far down the shelf we have rolled
  lay() {
    const n = this.ids.length,
      bx = (this.box = wide ? [0, 108, W, H - 192] : [0, 138, W, H - 210]),
      one = wide && n < 4;
    this.pitch = 7.9;
    this.cols = wide ? Math.min(n, clamp(Math.floor((W - 20) / (bx[3] / 16.6) / 10.7), 3, 6)) : 2;
    this.gap = one ? 11.4 : wide ? 10.7 : 10.4;
    this.R = wide ? (one ? 7.4 : 8.3) : 11.1;
    this.u = Math.min(bx[2], bx[3]) / 2 / this.R;
    const rows = (this.rows = Math.ceil(n / this.cols)),
      V = (this.V = bx[3] / this.u),
      tall = (rows - 1) * this.pitch + 7.7;
    if (tall <= V) {
      this.top = 6.35 - tall / 2;
      this.end = 0;
    } else {
      this.top = 6.7 - V / 2;
      this.end = tall + 0.3 - V;
    }
  },
  home(i) {
    const r = Math.floor(i / this.cols),
      last = Math.min(this.cols, this.ids.length - r * this.cols),
      c = i % this.cols,
      w = wide && this.rows === 1 ? last : this.cols;
    return [(c - (w - 1) / 2) * this.gap - 1.15, -r * this.pitch];
  },
  // one row up or down, by button or arrow key
  roll(d) {
    this.tour = 0;
    this.goal = clamp((this.goal ?? this.y) + d * this.pitch, 0, this.end);
    this.vy = 0;
  },
  tap(x, y) {
    if (this.st) {
      const o = this.st === 2,
        b = BTN.get(o ? 'bag1' : 'open'),
        on = (p, h, w) => {
          const a = project(p.x - w, p.y + h, p.z),
            c = project(p.x + w, p.y, p.z);
          return x > a[0] && x < c[0] && y > a[1] && y < c[1];
        };
      if (b && b.vis && !wipeTo && (o ? this.bags.some(q => on(q.position, 3.4, 1.4)) : on(V3(0, 0, 1.5), 6, 4))) {
        SND.tap();
        b.fn();
      }
      return;
    }
    const h = this.at.find(q => x > q.x && x < q.x + q.w && y > q.y && y < q.y + q.h);
    if (h) {
      SND.start();
      SND.tap();
      this.take(h.i);
    }
  },
  // the picture on a box is taken here, a little at a time, boxes in view first. Nothing on the bench changes
  warm() {
    if (this.st === 2 || dragging || Math.abs(this.vy) > 3) return;
    let J = this.job;
    if (!J) {
      const want = this.ids
        .map((id, i) => [
          this.pics[id] === 'soon' ? (this.st && i === this.sel ? -1 : Math.abs(this.home(i)[1] + 3 - this.top + this.y)) : 1e9,
          i
        ])
        .sort((a, b) => a[0] - b[0])[0];
      if (!want || want[0] === 1e9) return;
      const id = this.ids[want[1]];
      J = this.job = {
        id,
        i: want[1],
        n: 0,
        kit: setParts(id)
          .made.flatMap(b => b.steps.flatMap(s => s.parts))
          .map(([t, a, c, x, y, z, r, g], i) => ({ t, a, c, x, y, z, r: r || 0, g: g || 0, key: t + a.join('x') + c, i }))
      };
    }
    const t0 = Date.now();
    while (J.n < J.kit.length && Date.now() - t0 < 7) local(J.kit[J.n++]);
    if (J.n < J.kit.length) return;
    const keep = [SET, KIT];
    SET = SETS[J.id];
    KIT = J.kit;
    const w = wholeKit(),
      v = SET.view;
    [SET, KIT] = keep;
    const o = thing(w.geo, { uLA: 0.5 }),
      s = new THREE.Scene();
    o.scale.setScalar(v.ks);
    s.add(o);
    const pic = photo(s, 480, 400, () => frame(V3(...v.box), 0.55, v.boxEl || 0.3, v.boxR, [0, 0, 480, 400], 28));
    o.free();
    this.paper(J.i, pic);
    this.pics[J.id] = 'done';
    this.job = null;
    const use = new Set(KIT.map(p => p.key));
    J.kit.forEach(p => {
      if (!use.has(p.key)) delete LOCAL[p.key];
    });
  },
  leave() {
    this.dump();
  },
  dump() {
    this.bags.forEach(b => {
      shelf.s.remove(b);
      b.free();
    });
    this.bags = [];
  },
  drag(dx, dy = 0) {
    this.tour = 0;
    if (this.st) this.spin += dx * 0.01;
    else {
      this.y -= dy / this.u;
      this.vy = lerp(this.vy, -dy / this.u / Math.max(DT, 0.008), 0.5);
      this.goal = null;
    }
  },
  has() {
    const s = ME.sets[this.ids[this.sel]];
    return s && (s.done || s.step > 0 || s.placed.length > 0) ? s : null;
  },
  take(i, quiet) {
    if (!this.ids[i]) {
      this.msg = NOW;
      SND.nope();
      return;
    }
    this.sel = i;
    this.st = 1;
    this.t = NOW;
    this.spin = 0;
    if (!quiet) {
      SND.lift();
      SND.pick(this.ids[i]);
    }
    const s = SETS[this.ids[i]];
    say(s.name + '. ' + s.blurb);
  },
  back() {
    this.st = 0;
    this.t = NOW;
    SND.tap();
  },
  open() {
    place({ set: this.ids[this.sel] });
    this.st = 2;
    this.t = NOW;
    SND.rip();
    buzz(30);
    BAGS.forEach((b, i) => {
      const q = pouch(i);
      q.scale.setScalar(0.74);
      shelf.s.add(q);
      this.bags.push(q);
    });
  },
  key(k) {
    if (k === 'Escape' && this.st === 1) this.back();
    else if (!this.st && /^Arrow(Up|Down)$/.test(k)) this.roll(k === 'ArrowUp' ? -1 : 1);
  },
  draw() {
    SC.shelf.warm();
    sky('#0a2a70', '#1450b8', 0, 0.4);
    this.lay();
    const t = NOW - this.t,
      sel = Math.max(0, this.sel),
      B = shelf.boxes[sel];
    this.z = lerp(this.z, this.st ? 1 : 0, this.st === 2 ? 1 : 1 - Math.exp(-DT * 6));
    const z = this.z;
    if (this.tour && (this.st || dragging || pts.size)) this.tour = 0;
    /* straight from Juniper: past the empty stands, down to the new boxes, unless he takes over */ if (
      this.tour &&
      !RM &&
      NOW - this.tour > 1.6
    ) {
      this.vy = 0;
      this.goal = null;
      this.y = Math.min(this.end, this.y + DT * Math.min(8, (NOW - this.tour - 1.6) * 6));
      if (this.y >= this.end) this.tour = 0;
    }
    if (Math.abs(this.spin) > 0 && !dragging) this.spin *= Math.exp(-DT * 2.5);
    if (this.goal != null) {
      this.y = lerp(this.y, this.goal, 1 - Math.exp(-DT * 10));
      if (Math.abs(this.y - this.goal) < 0.02) this.goal = null;
    } else if (!dragging) {
      this.y += this.vy * DT;
      this.vy *= Math.exp(-DT * 3.5);
      const to = clamp(this.y, 0, this.end);
      if (to !== this.y) {
        this.vy = 0;
        this.y = lerp(this.y, to, 1 - Math.exp(-DT * 12));
      }
    }
    this.y = clamp(this.y, -2.5, this.end + 2.5);
    const mid = this.top - this.y;
    shelf.boxes.forEach((b, i) => {
      const me = i === sel,
        home = this.home(i),
        k = me ? 1 - z : 1,
        off = me ? 0 : z * 40 * (home[0] < this.home(sel)[0] || (home[0] === this.home(sel)[0] && i < sel) ? -1 : 1);
      b.visible = (me && z > 0.02) || (z < 0.97 && Math.abs(home[1] + 3 - mid) < this.V / 2 + 5);
      b.position.set(home[0] * k + off, home[1] * k + (me ? z * (Math.sin(NOW * 1.3) * 0.12 + 0.15) : 0), 0);
      b.rotation.y = me ? (z > 0.02 ? this.spin : 0) + Math.sin(NOW * 0.7) * lerp(0.04, 0.12, z) : Math.sin(NOW * 0.7 + i) * 0.04;
      TROPHY.place(i, b, z, sel, this.st);
    });
    shelf.planks.forEach((q, i) => {
      q.position.y = -i * this.pitch * (1 - z);
      q.visible = i ? i < this.rows && z < 0.3 : true;
    });
    const o = this.st === 2 ? ease(t / 0.5) : 0;
    B.flap[0].rotation.x = -o * 2.3;
    B.flap[1].rotation.x = o * 2.3;
    if (o > 0) B.position.z = -ease((t - 0.4) / 0.8) * 3.5;
    this.bags.forEach((b, i) => {
      const k = clamp((t - 0.45 - i * 0.15) / 0.8),
        e = easeOut(k),
        cols = wide ? 6 : 4,
        r = Math.floor(i / cols),
        c = i % cols,
        X = (c - (cols - 1) / 2) * (wide ? 3.4 : 2.75),
        Z = 3.2 + r * 3;
      b.visible = k > 0;
      b.position.set(
        X * e,
        lerp(4, 0, e) + Math.sin(k * Math.PI) * 4 + (k >= 1 && i === 0 ? Math.abs(Math.sin(NOW * 3)) * 0.25 : 0),
        lerp(-1, Z, e)
      );
      b.rotation.set((1 - e) * 4, (1 - e) * 3, 0);
      if (k >= 1 && !b.hit) {
        b.hit = 1;
        SND.clack(0.7, 1.6);
        SND.sand();
        buzz(8);
      }
    });
    frame(
      V3(
        wide || this.st === 2 ? 0 : z * 1.1,
        this.st === 2 ? lerp(3, 2.6, o) : lerp(this.top - this.y, 3, z),
        this.st === 2 ? 3.4 * o : 0
      ),
      z * 0.12,
      this.st === 2 ? lerp(0.12, 0.5, o) : 0.1,
      this.st === 2 ? lerp(5.6, wide ? 8.4 : 7.4, ease(t / 1.2)) : lerp(this.R, wide ? 5.6 : 6.6, z),
      wide
        ? [0, lerp(this.box[1], 90, z), W, lerp(this.box[3], H - 200, z)]
        : [0, lerp(this.box[1], 130, z), W, lerp(this.box[3], H - 340, z)],
      30
    );
    R3.render(shelf.s, cam);
  },
  // names over the boxes, and a real button behind each one for the keyboard. Fingers go to the shelf itself, so a push scrolls it
  labels() {
    const [, by, , bh] = this.box,
      foot = by + bh;
    this.at = [];
    shelf.boxes.forEach((b, i) => {
      if (!b.visible) return;
      const S = SETS[this.ids[i]],
        v = ME.sets[S.id],
        a = project(b.position.x - 4, b.position.y + 6, 1.5),
        c = project(b.position.x + 4, b.position.y, 1.5),
        x = a[0],
        w = c[0] - x,
        y = a[1],
        h = c[1] - y,
        top = Math.max(y, by - 6),
        end = Math.min(c[1], foot + 6);
      if (end - top < 24) return;
      const bar = Math.max(24, h * 0.19);
      rect(x, c[1] - bar, w, bar, RED);
      text(S.name, x + w / 2, c[1] - bar / 2 + 6, 18, { al: 'center', w: 700, max: w - 8 });
      if (v && (v.step > 0 || v.done)) {
        const k = v.done ? 1 : v.step / setParts(S.id).steps;
        rect(x, c[1] - bar - 8, w, 8, NAVY);
        rect(x + 1, c[1] - bar - 7, (w - 2) * k, 6, v.done ? GOLD : '#fff');
      }
      if (NEWS.isNew(S.id)) NEWS.sign(x, Math.max(y, by - 6), w, i);
      if (this.glint && NOW - this.glint < 14 && !TROPHY.won(S.id)) {
        const q = project(b.position.x + 5.15, b.position.y + 2.7, 0.6),
          e = (NOW * 0.8 + i * 0.37) % 1.5;
        if (e < 0.9 && q[1] > by && q[1] < foot)
          this.shine = [...(this.shine || []), [q[0], q[1], 13 * Math.sin((e / 0.9) * Math.PI), e]];
      }
      this.at.push({ i, x, y: top, w, h: end - top });
      button('box' + i, S.name, x, top, w, end - top, () => this.take(i), { draw: false, quiet: true });
      BTN.get('box' + i).el.style.pointerEvents = 'none';
    });
    G2.fillStyle = '#0a2a70';
    G2.fillRect(0, 0, W, by - 12);
    G2.fillStyle = grad(0, by - 12, 0, by + 2, '#0a2a70', 1, 0);
    G2.fillRect(0, by - 12, W, 14);
    (this.shine || []).forEach(q => twinkle(...q));
    this.shine = null;
    if (!this.end) return;
    G2.fillStyle = grad(0, foot - 14, 0, foot + 6, '#1450b8', 0, 1);
    G2.fillRect(0, foot - 14, W, 20);
    G2.fillStyle = '#1450b8';
    G2.fillRect(0, foot + 6, W, H - foot);
    const s = clamp(this.y / this.end),
      w = Math.min(360, W - PAD() * 2),
      x = (W - w) / 2,
      up = s > 0.97,
      bh2 = (bh * bh) / (bh + this.end * this.u);
    rect(W - 7, by, 3, bh, ICE, 0.2);
    rect(W - 7, by + (bh - bh2) * s, 3, bh2, '#fff', 0.8);
    button(
      'more',
      up ? 'Back to the top' : 'More boxes',
      x,
      H - 60,
      w,
      48,
      () => {
        if (up) {
          this.goal = 0;
          this.vy = 0;
        } else this.roll(Math.max(1, Math.floor(this.V / this.pitch) - 1));
      },
      { size: 20 }
    );
  },
  pinch(k) {
    this.tour = 0;
    if (!this.st && pts.size < 2) {
      this.goal = null;
      this.y = clamp(this.y + Math.log(k) * 14, 0, this.end);
    }
  },
  hud() {
    const p = PAD(),
      t = NOW - this.t,
      w = Math.min(560, W - p * 2),
      x = (W - w) / 2,
      id = this.ids[this.sel],
      S = id && setParts(id),
      s = this.st && this.has();
    if (!this.st) this.labels();
    text(this.st === 2 ? NUM(BAGS.length) + ' bags' : this.st ? S.name : 'Kit shelf', p, 62, wide ? 48 : 40, {
      w: 700,
      max: W - p * 2 - 60
    });
    const line =
      this.st === 2
        ? 'Open them in order. I numbered them for a reason, and the reason is last year.'
        : this.st
          ? s
            ? s.done && s.step >= S.steps
              ? TROPHY.line(id) || 'Finished. Every piece where the drawing says.'
              : `You are ${Math.round((s.step / S.steps) * 100)}% of the way through this one.`
            : `${S.count} pieces. ${S.blurb}`
          : NOW - (this.msg || -9) < 3.5
            ? 'That one is still on the drawing board.'
            : ORDER().length > 1
              ? 'Pick any box. You can swap whenever you like, and nothing gets lost.'
              : 'Pick the box with your pyramid on it.';
    wrap(line, W - p * 2 - 60, 20).forEach((l, i) => text(l, p, 92 + i * 24, 20, { c: ICE }));
    say(line);
    if (this.st === 2)
      this.bags.forEach((b, i) => {
        if (t > 1.3 + i * 0.15) {
          const q = project(b.position.x, b.position.y + 1.5, b.position.z + 0.8),
            r = project(b.position.x + 1, b.position.y + 1.5, b.position.z + 0.8);
          const u = r[0] - q[0];
          dot(q[0], q[1], u * 0.8, RED);
          text(String(i + 1), q[0], q[1] + u * 0.4, u * 1.15, { al: 'center', w: 700 });
        }
      });
    const y = H - 92;
    if (this.st === 1 && t > 0.5) {
      button(
        'open',
        s ? (s.done && s.step >= S.steps ? 'Back to my ' + S.short : 'Keep building') : 'Break the seal',
        x,
        y,
        w,
        62,
        () => {
          if (s) go('build', { set: id });
          else this.open();
        },
        { kind: 'red', size: 25, shine: 1 }
      );
      button('others', 'Other boxes', x, y - 62, w / 2 - 5, 52, () => this.back(), { icon: 'left', size: 20 });
      button('see', 'Blueprint', x + w / 2 + 5, y - 62, w / 2 - 5, 52, () => go('plans', { set: id, back: 1 }), { size: 20 });
    } else if (this.st === 2 && t > 1.2 + this.bags.length * 0.15)
      button('bag1', 'Start with bag 1', x, y, w, 62, () => go('build', { set: id, step: 0 }), {
        kind: 'red',
        size: 25,
        shine: 1
      });
    topRight();
  }
};

/* ===== the build ===== */
const book = (() => {
  const s = new THREE.Scene(),
    k = kitThing({ uMode: 3, uLA: 0.5 });
  sized(k);
  s.add(k);
  return { s, k };
})();
const QT = new THREE.Quaternion(),
  EU = new THREE.Euler();
const main3 = new THREE.Scene(),
  over3 = new THREE.Scene(),
  mat3 = new THREE.Scene(),
  one3 = new THREE.Scene();
const matCam = new THREE.OrthographicCamera(-10, 10, 10, -10, -200, 400);
const setOrd = (t, i, v) =>
  [
    [t.solid, 0],
    [t.lines, 1]
  ].forEach(([m, k]) => {
    const a = m.geometry.attributes.aX,
      f = WHOLE.ends[i][k],
      e = WHOLE.ends[i + 1][k];
    for (let q = f; q < e; q++) a.array[q * 2 + 1] = v;
    if (a.addUpdateRange) a.addUpdateRange(f * 2, (e - f) * 2);
    a.needsUpdate = true;
  });
const kit = kitThing({ uLA: 0.55 }, { own: true }),
  ghost = kitThing({ uMode: 4, uLMix: 1, uBuild: 1e9 }, { clear: true, own: true });
ghost.solid.renderOrder = 5;
ghost.lines.renderOrder = 6;
ghost.lines.material.depthTest = false;
main3.add(ghost);
main3.add(kit);
const shadow = (() => {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { r: { value: new THREE.Vector2(0.27, 0.29) }, c: { value: V3(0.02, 0.08, 0.26) } },
      vertexShader: 'varying vec2 q; void main(){ q=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader:
        'precision mediump float; varying vec2 q; uniform vec2 r; uniform vec3 c; void main(){ vec2 d=max(abs(q)-r,0.); gl_FragColor=vec4(c,.6*smoothstep(.17,0.,length(d))); }'
    })
  );
  m.rotation.x = -Math.PI / 2;
  const f = () => {
    const [w, d, z, a, b] = SET.view.shadow;
    m.scale.set(w, d, 1);
    m.position.set(0, -0.05, z);
    m.material.uniforms.r.value.set(a, b);
  };
  f();
  onSet.push(f);
  return m;
})();
main3.add(shadow);
const hidePiece = (i, off) => setOrd(kit, i, off ? 1e7 : i);
function moves(u, o, beast) {
  const G = u.uG.value;
  SET.moves(G, o);
  if (beast) for (const g of SET.beast.groups) G[g].premultiply(beast);
}

const MIDB = () => V3(...SET.view.mid);
const B = (SC.build = {
  mv: { open: 0, cap: 0, wake: 0, hit: 0 },
  want: { open: 0, cap: 0, wake: 0 },
  items: [],
  ghosts: [],
  fly: [],
  put: [],
  held: null,
  az: 0.6,
  el: 0.6,
  zoom: 1,
  loose: []
});
beforeSet.push(() => {
  if (B.unfree) {
    B.unfree();
    B.clear();
  }
  B.pages = {};
  for (const k in FACE) delete FACE[k];
});
Object.assign(B, {
  enter(a = {}) {
    const was = SET.id,
      w0 = DATA.who;
    this.book = null;
    place(a);
    if (was !== SET.id) this.pages = {};
    if (was !== SET.id || w0 !== DATA.who) this.keepWant = null;
    this.clear();
    this.mode = '';
    this.pages = this.pages || {};
    this.card = null;
    this.want = { open: 0, cap: 0, wake: 0 };
    Object.assign(this.mv, { open: 0, cap: 0, wake: 0, hit: 0 });
    this.az = this.azT = 0.6;
    this.elT = this.el = 0.6;
    this.zoom = 1;
    this.shown = 0;
    this.jump = null;
    this.turns = {};
    SND.hum(0.05);
    SND.music(true);
    if (SAVE.done && SAVE.step >= STEPS.length) {
      this.shown = PIECES;
      this.free();
      return;
    }
    if (SAVE.step >= STEPS.length) SAVE.step = 0;
    const s = STEPS[SAVE.step];
    this.shown = s.from;
    const mid = s.n > 0 || SAVE.placed.length;
    const keep = SAVE.placed.slice();
    this.load(SAVE.step, mid ? 'neat' : 'bag', keep);
  },
  leave() {
    this.book = this.moving = this.grab = null;
    this.pressHeld = 0;
    SND.music(false);
    this.clear();
    this.unfree();
  },
  size() {
    this.layout();
  },
  clear() {
    for (const l of [this.fly, this.held ? [this.held] : []])
      l.forEach(q => {
        q.o.parent && q.o.parent.remove(q.o);
        q.o.free();
      });
    (this.batches || new Map()).forEach(b => {
      mat3.remove(b.o);
      b.free();
    });
    this.batches = new Map();
    this.put.forEach(p => setOrd(kit, p.i, p.i));
    this.ghosts.forEach(g => setOrd(ghost, g.p.i, 0));
    ghost.visible = false;
    this.gs = '';
    this.items = [];
    this.ghosts = [];
    this.put = [];
    this.fly = [];
    this.held = null;
    if (this.bagO) {
      mat3.remove(this.bagO);
      this.bagO.free();
      this.bagO = null;
    }
  },
  // where things sit on screen
  rects() {
    const p = 8;
    if (wide) {
      const mw = clamp(W * 0.36, 280, 520);
      return {
        mat: [W - mw - p, 66, mw, H - 66 - 150],
        view: [0, 60, W - mw - p, H - 60 - 76],
        ctl: [W - mw - p, H - 142, mw, 60],
        book: [14, 74, Math.min(210, H * 0.34), Math.min(214, H * 0.35)],
        say: [14, H - 74, W - mw - 40]
      };
    }
    const mh = clamp(H * 0.3, 140, 300);
    return {
      mat: [p, H - mh - p, W - p * 2, mh],
      view: [0, 100, W, H - mh - 100 - 128],
      ctl: [p, H - mh - p - 62, W - p * 2, 54],
      book: [p, 66, 118, 126],
      say: [p + 4, H - mh - p - 112, W - p * 2 - 8]
    };
  },
  // lay a bag out: like beside like, in rows, as big as the mat allows
  load(n, how, placed = []) {
    this.clear();
    this.grab = null;
    this.pressHeld = 0;
    const s = STEPS[n];
    this.step = n;
    this.placed = new Set(placed.filter(i => i >= s.from && i < s.to));
    SAVE.step = n;
    SAVE.placed = [...this.placed];
    store();
    this.mode = how === 'bag' ? 'bag' : 'build';
    this.t0 = NOW;
    this.sel = null;
    this.err = 0;
    const all = KIT.filter(p => p.bag === s.bag),
      order = [];
    all.forEach(p => {
      if (!order.includes(p.key)) order.push(p.key);
    });
    all.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key) || a.i - b.i);
    this.items = all.map(p => {
      const b = local(p).box,
        w = b.max.x - b.min.x,
        d = b.max.z - b.min.z,
        h = b.max.y - b.min.y,
        m = Math.max(w, d, h * 0.8),
        k = m > 4.4 ? 4.4 / m : m < 1.7 ? 1.7 / m : 1;
      {
        let b = this.batches.get(p.key);
        if (!b) {
          b = { n: 0, p };
          this.batches.set(p.key, b);
        }
        b.n++;
      }
      return {
        p,
        k,
        w: w * k,
        d: d * k,
        h: h * k,
        cx: ((b.min.x + b.max.x) / 2) * k,
        cz: ((b.min.z + b.max.z) / 2) * k,
        y0: b.min.y * k,
        gone: p.i < s.from || this.placed.has(p.i),
        sx: Math.random() - 0.5,
        sz: Math.random() - 0.5,
        sp: (Math.random() - 0.5) * 14,
        r: 0
      };
    });
    this.batches.forEach((b, k) => {
      const q = new Batch(b.p, b.n, { uLA: 0.6, uFog: V3(...hex(AREAS.mat())) });
      mat3.add(q.o);
      this.batches.set(k, q);
    });
    this.layout();
    if (how === 'bag') {
      this.bagO = pouch(s.bag, NAVY);
      mat3.add(this.bagO);
    }
    for (const i of this.placed) this.addPut(KIT[i]);
    this.makeGhosts();
    this.aim();
    this.page(n);
    const say1 = `Bag ${s.bag + 1}, step ${s.n + 1} of ${s.of}. ${s.say}`;
    say(say1);
  },
  layout() {
    if (!this.items || !this.items.length) return;
    const [, , mw, mh] = this.rects().mat,
      G = 0.7,
      L = this.items.filter(q => q.p.i >= STEPS[this.step].from),
      top = 30;
    let best = null;
    for (let w = 5; w < 60; w += 1) {
      let x = 0,
        z = 0,
        row = 0;
      const pos = [];
      let mx = 0;
      for (const q of L) {
        const D = q.d + q.h * 0.45;
        if (x > 0 && x + q.w > w) {
          x = 0;
          z += row + G;
          row = 0;
        }
        pos.push([x + q.w / 2, z + q.h * 0.45 + q.d / 2]);
        x += q.w + G;
        mx = Math.max(mx, x - G);
        row = Math.max(row, D);
      }
      const hh = z + row,
        S = Math.min(mw / (mx + 1.4), mh / ((hh + 1.4) * 0.9), top);
      if (!best || S > best.S) best = { S, pos, w: mx, h: hh };
    }
    L.forEach((q, i) => {
      q.x = best.pos[i][0] - best.w / 2;
      q.z = best.pos[i][1] - best.h / 2;
    });
    this.mw = mw / best.S / 2;
    this.mh = mh / best.S / 2;
    const c = matCam;
    c.left = -this.mw;
    c.right = this.mw;
    c.top = this.mh;
    c.bottom = -this.mh;
    c.position.set(0, 30, 16);
    c.lookAt(0, 0, 0);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
  },
  toMat(x, z, y = 0) {
    const [a, b, w, h] = this.rects().mat;
    PV.set(x, y, z).project(matCam);
    return [a + ((PV.x + 1) / 2) * w, b + ((1 - PV.y) / 2) * h];
  },
  makeGhosts() {
    const s = STEPS[this.step];
    this.ghosts = KIT.slice(s.from, s.to)
      .filter(p => !this.placed.has(p.i))
      .map(p => ({ p }));
    for (let i = s.from; i < s.to; i++) setOrd(ghost, i, 0);
    this.gs = '';
    const [a, b] = [WHOLE.ends[s.from], WHOLE.ends[s.to]];
    ghost.solid.geometry.setDrawRange(a[0], b[0] - a[0]);
    ghost.lines.geometry.setDrawRange(a[1], b[1] - a[1]);
    ghost.visible = true;
  },
  addPut(p) {
    setOrd(kit, p.i, -1);
    this.put.push(p);
  },
  // turn the model so the next spot faces him
  aim(p) {
    const s = STEPS[Math.min(this.step, STEPS.length - 1)],
      L = p ? [p] : KIT.slice(s.from, s.to);
    let x = 0,
      z = 0,
      y = 0;
    for (const q of L) {
      if (q.turn === 4 && q.t !== 'chest') {
        const a = (q.r * Math.PI) / 2 + (q.t === 'corner' ? 0.78 : 0);
        x += Math.sin(a) * 2;
        z += Math.cos(a) * 2;
      } else {
        x += q.x * 0.1;
        z += (q.z - (SET.view.zc ? SET.view.zc(q.bag) : 1)) * 0.1;
      }
      y += q.y;
    }
    y /= L.length;
    const inside = SET.view.inside.includes(s.bag),
      low = SET.view.low;
    if (Math.hypot(x, z) > 0.8 && !inside) {
      const a = Math.atan2(x, z);
      let d = ((((a - this.azT) % 6.283) + 9.425) % 6.283) - 3.1416;
      const lim = 0.55;
      if (Math.abs(d) > lim) this.azT += d - Math.sign(d) * lim;
    }
    this.elT = inside ? 0.95 : L.length > 1 && Math.hypot(x, z) < 1 ? 0.85 : clamp(0.62 - y * 0.02, 0.3, 0.7);
    if (inside) this.azT = Math.round(this.azT / 6.283) * 6.283 + 0.35;
    const c = V3();
    L.forEach(q => c.add(V3(q.x, q.y + 1, q.z)));
    c.multiplyScalar(1 / L.length);
    this.focT = V3(0, Math.min(low, c.y), 2).lerp(c, p ? 0.85 : 0.6);
    const half = q => {
      const b = local(q).box;
      return Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
    };
    this.zT = p
      ? clamp(10 + half(p) * 0.8, 11, 22)
      : clamp(8.6 + Math.max(...L.map(q => V3(q.x, q.y, q.z).distanceTo(c) + half(q))) * 0.72, 11, 27);
  },
  // the booklet page: finished work faded, new pieces in full colour
  page(n) {
    if (this.pages[n]) return this.pages[n];
    const s = STEPS[n],
      b = book.k.u,
      w = 460,
      h = 380;
    const pic = photo(book.s, w, h, () => {
      book.k.built(s.to);
      b.uMode.value = 3;
      b.uHi.value.set(s.from, s.to);
      const hold = [this.azT, this.elT, this.focT, this.zT, this.step];
      this.step = n;
      this.aim();
      const a = this.azT,
        e = this.elT;
      [this.azT, this.elT, this.focT, this.zT, this.step] = hold;
      const L = KIT.slice(s.from, s.to),
        c = V3();
      L.forEach(p => c.add(V3(p.x, p.y + 1, p.z)));
      c.multiplyScalar(1 / L.length);
      const sp = Math.max(...L.map(p => Math.hypot(p.x - c.x, p.z - c.z)));
      const KS = SET.view.ks;
      frame(
        V3(0, Math.min(SET.view.low, c.y), SET.view.pageZ).lerp(c, 0.62).multiplyScalar(KS),
        a,
        Math.max(0.45, e),
        clamp(12 + sp * 0.75, 14, 27) * KS * (e > 0.8 ? 1.16 : 1.04),
        [0, 0, w, h],
        26
      );
    });
    const parts = [];
    KIT.slice(s.from, s.to).forEach(p => {
      const q = parts.find(v => v.p.key === p.key);
      q ? q.n++ : parts.push({ p, n: 1 });
    });
    const pg = { pic, parts };
    if (!(R3 && R3.getContext && R3.getContext().isContextLost())) {
      this.pages[n] = pg;
      const K = Object.keys(this.pages);
      if (K.length > 24) delete this.pages[K.reduce((x, y) => (Math.abs(y - n) > Math.abs(x - n) ? y : x))];
    }
    return pg;
  },
  thumb(p) {
    if (FACE[p.key]) return FACE[p.key];
    const o = pieceThing(p, { uLA: 0.6 });
    one3.add(o);
    const b = local(p).box,
      c = b.getCenter(V3()),
      r = b.getSize(V3()).length() / 2;
    const pic = photo(one3, 120, 96, () => frame(c, 0.6, 0.55, r * 0.92, [4, 4, 112, 88], 24));
    one3.remove(o);
    o.free();
    return (FACE[p.key] = pic);
  },

  /* ---- picking up and putting down ---- */
  choose(q, drag) {
    const s = STEPS[this.step];
    if (q.gone || this.fly.some(f => f.q === q)) return;
    if (q.p.step !== this.step) {
      const k = STEPS[q.p.step];
      this.note(`That one is for step ${k.n + 1}. The bright ones are for now.`);
      SND.nope();
      return;
    }
    this.drop(true);
    const o = pieceThing(q.p, { uLA: 0.8, uGlow: 0.3 });
    const r = this.turns[q.p.key] || 0,
      t = this.target(q.p.key, r);
    q.gone = true;
    const at = this.toMat(q.x, q.z);
    this.held = { q, p: q.p, o, r, rv: r, key: q.p.key, to: t, drag: !!drag, t: NOW, pos: this.lift(at[0], at[1], t.p) };
    main3.add(o);
    this.aim(t.p);
    SND.lift();
    this.voice(q.p);
    say(okTurn(t.p, r) ? 'It fits. Click it in.' : 'It needs a turn first.');
  },
  target(key, r, near) {
    const L = this.ghosts.filter(g => g.p.key === key);
    if (near) {
      let b = null,
        m = 1e9;
      for (const g of L) {
        const q = this.spot(g.p),
          d = Math.hypot(q[0] - near[0], q[1] - near[1]);
        if (d < m) {
          m = d;
          b = g;
        }
      }
      return m < 95 ? b : null;
    }
    return L.find(g => okTurn(g.p, r)) || L[0];
  },
  spot(p) {
    const b = local(p).box;
    return project(p.x, p.y + (b.max.y + b.min.y) / 2, p.z);
  },
  lift(x, y, p) {
    const ray = rayAt(x, y),
      d = cam.position.distanceTo(V3(p.x, p.y, p.z)) * 0.82;
    return ray.origin.clone().addScaledVector(ray.direction, d);
  },
  turn() {
    const h = this.held;
    if (!h) return;
    h.r = (h.r + 1) % 4;
    h.rv += 1;
    h.rv = Math.floor(h.rv + 0.001);
    this.turns[h.key] = h.r;
    SND.turn();
    buzz(8);
    if (!h.drag) {
      const t = this.target(h.key, h.r);
      if (t !== h.to) {
        h.to = t;
        this.aim(t.p);
      }
    }
    this.hint = 0;
    say(okTurn(h.to.p, h.r) ? 'That fits. Click it in.' : 'Not yet. Turn again.');
  },
  snap(chain) {
    const h = this.held;
    if (!h) return;
    if (!okTurn(h.to.p, h.r)) {
      this.err++;
      h.shake = NOW;
      SND.nope();
      this.note(
        this.err > 1
          ? 'Watch the white outline. Tap Turn until the shapes agree.'
          : 'Right place, wrong way round. Give it a turn.'
      );
      return;
    }
    this.held = null;
    this.send(h.q, h.to.p, h.pos.clone(), h.r, 0.17, 0, h.o, chain);
  },
  drop(quiet) {
    const h = this.held;
    if (!h) return;
    main3.remove(h.o);
    h.o.free();
    h.q.gone = false;
    this.held = null;
    if (!quiet) SND.clack(0.4);
  },
  send(q, p, from, r, dur, wait, o, chain) {
    if (!o) {
      o = pieceThing(q.p, { uLA: 0.7 });
      main3.add(o);
    }
    const g = this.ghosts.findIndex(v => v.p === p);
    if (g >= 0) {
      setOrd(ghost, p.i, 0);
      this.ghosts.splice(g, 1);
      this.gs = '';
    }
    o.visible = wait <= 0;
    this.placed.add(p.i);
    this.fly.push({ q, p, o, from, r, t: -wait, dur, chain });
  },
  land(f) {
    const p = f.p;
    main3.remove(f.o);
    f.o.free();
    this.addPut(p);
    const b = local(p).box.getSize(V3());
    SND.click(p.i, clamp((b.x * b.y * b.z) / 8, 0.5, 4));
    this.voice(p, true);
    buzz(12);
    const q = this.spot(p);
    sparks(q[0], q[1], 14, ['#fff', COL[p.c] || '#fff', '#fff'], 170);
    this.kick = NOW;
    SAVE.placed = this.put.map(v => v.i);
    store();
    const s = STEPS[this.step];
    if (this.put.length >= s.to - s.from) this.finish();
    else if (f.chain && !this.held) {
      const n = this.items.find(v => !v.gone && v.p.key === p.key && v.p.step === this.step);
      if (n) this.choose(n);
    }
  },
  voice(p, down) {
    if (p.t === 'fighead' && down) SND.who(p.a[0]);
    else if (p.t === 'claw') SND.snip();
    else if (p.t === 'sting' && down) SND.scorp();
    else if ((p.t === 'link' || p.t === 'thigh' || p.t === 'shin') && !down && Math.random() < 0.5) SND.rattle(5);
  },
  finish() {
    const s = STEPS[this.step],
      nx = this.step + 1;
    this.shown = s.to;
    this.put.forEach(q => setOrd(kit, q.i, q.i));
    this.put = [];
    SND.step(s.n);
    if (nx >= STEPS.length) {
      SAVE.step = nx;
      SAVE.placed = [];
      SAVE.done = true;
      store();
      this.finale();
    } else if (STEPS[nx].bag !== s.bag) {
      SAVE.step = nx;
      SAVE.placed = [];
      store();
      this.step = nx;
      this.mode = 'bagdone';
      this.t0 = NOW;
      this.clear();
      SND.fanfare();
      store();
      sparks(W * 0.5, H * 0.35, 60, ['#fff', RED, GOLD], 420);
      this.focT = MIDB();
      this.zT = SET.view.r;
      this.elT = 0.5;
    } else this.load(nx, 'neat');
  },
  auto() {
    if (this.mode !== 'build') return;
    this.drop(true);
    const s = STEPS[this.step];
    let k = 0;
    for (const g of this.ghosts.slice()) {
      const q = this.items.find(v => !v.gone && v.p.key === g.p.key && v.p.step === this.step);
      if (!q) continue;
      q.gone = true;
      const at = this.toMat(q.x, q.z);
      this.send(q, g.p, this.lift(at[0], at[1], g.p), g.p.r, 0.42, k++ * 0.13);
    }
  },
  // go to any step. The model takes itself apart, or builds itself up, to get there
  jumpTo(n) {
    this.unfree();
    this.clear();
    this.mode = 'jump';
    const to = n >= STEPS.length ? PIECES : STEPS[n].from;
    const cur = this.shown;
    this.jump = { from: cur, to, n, t: 0, dur: clamp(Math.abs(to - cur) * 0.03, 0.5, 6), last: Math.round(cur) };
    this.want = { open: 0, cap: 0, wake: 0 };
    this.focT = MIDB();
    this.zT = SET.view.r + 1;
    this.elT = 0.5;
    SAVE.step = n;
    SAVE.placed = [];
    if (SAVE.done) SAVE.sung = true;
    if (n < STEPS.length) SAVE.done = SAVE.done && false;
    store();
  },
  note(s) {
    this.msg = s;
    this.msgT = NOW;
    say(s);
  },
  finale() {
    this.clear();
    this.mode = 'finale';
    this.t0 = NOW;
    this.shown = PIECES;
    this.focT = V3(...SET.view.end);
    this.zT = SET.view.endR;
    this.elT = 0.3;
    this.azT = Math.round(this.azT / 6.283) * 6.283 + 0.45;
    this.ev = 0;
    this.first = !SAVE.sung;
    SND.pick();
  },

  /* ---- each frame ---- */
  drag(dx, dy) {
    if (this.mode === 'free' && this.freeDrag()) return;
    this.azT -= dx * 0.0085;
    this.az = this.azT;
    this.elT = this.el = clamp(this.el + dy * 0.006, 0.08, 1.45);
  },
  pinch(k) {
    this.zoom = clamp(this.zoom * k, 0.45, 1.7);
  },
  draw() {
    const m = this.mv,
      w = this.want,
      K = 1 - Math.exp(-DT * 4);
    this.az = lerp(this.az, this.azT, K);
    this.el = lerp(this.el, this.elT, K);
    this.foc = this.foc ? this.foc.lerp(this.focT || MIDB(), K) : (this.focT || MIDB()).clone();
    this.z = this.z ? lerp(this.z, this.zT || 24, K) : this.zT || 24;
    if (this.mode === 'jump') {
      const j = this.jump;
      j.t += DT;
      const k = clamp(j.t / j.dur);
      this.shown = lerp(j.from, j.to, ease(k));
      const n = Math.round(this.shown);
      if (n !== j.last) {
        const up = n > j.last;
        j.last = n;
        if (!this.js || NOW - this.js > 0.045) {
          this.js = NOW;
          const s = 0.6 + rnd();
          up ? SND.click(n, s) : SND.unclick(s);
        }
      }
      if (!RM) this.azT += DT * 0.35;
      if (k >= 1) {
        this.shown = j.to;
        if (j.n >= STEPS.length) {
          SAVE.done = true;
          store();
          this.finale();
        } else this.load(j.n, STEPS[j.n].n === 0 ? 'bag' : 'neat');
      }
    }
    if (this.mode === 'bagdone' && !RM) this.azT += DT * 0.22;
    if (this.mode === 'finale' && !RM && !dragging) this.azT += Math.cos((NOW - this.t0) * 0.35) * DT * 0.16;
    m.open = lerp(m.open, w.open, 1 - Math.exp(-DT * 1.6));
    m.cap = lerp(m.cap, w.cap, 1 - Math.exp(-DT * 1.4));
    m.wake = lerp(m.wake, w.wake, K);
    m.hit = Math.max(0, m.hit - DT * 1.8);
    kit.built(this.shown + (this.shown >= PIECES ? 5 : 0));
    moves(
      kit.u,
      { ...m, hit: m.hit > 0 ? Math.sin(m.hit * Math.PI) : 0 },
      this.mode === 'free' && this.beast ? this.beastMat(true) : null
    );
    const R = this.rects(),
      build = this.mode === 'build' || this.mode === 'bag',
      V = build
        ? R.view
        : wide
          ? [
              this.mode === 'free' ? W * 0.22 : 0,
              60,
              W * (this.mode === 'free' ? 0.78 : 1),
              H - (this.mode === 'free' ? 80 : 200)
            ]
          : [0, 110, W, H - 330];
    frame(this.foc, this.az, this.el, this.z * this.zoom, V, 30);
    if (this.kick && NOW - this.kick < 0.12 && !RM) {
      cam.position.y -= 0.1;
      cam.updateMatrixWorld();
    }
    AREAS.behind(this.az, cam.position.distanceTo(this.foc), this.mode === 'finale' ? 0.8 * ease((NOW - this.t0) / 3) : 0);
    const pul = 0.5 + 0.5 * Math.sin(NOW * 5),
      h = this.held;
    const sig = h ? h.key + '|' + (h.to ? h.to.p.i : '') : '-';
    if (sig !== this.gs) {
      this.gs = sig;
      for (const g of this.ghosts) setOrd(ghost, g.p.i, !h ? 1 : h.to === g ? 3 : g.p.key === h.key ? 2 : 1);
    }
    ghost.u.uGA.value.set(h ? 0.04 : 0.16 + 0.12 * pul, 0.15, 0.35 + 0.3 * pul);
    if (h) ghost.u.uTint.value.set(...(okTurn(h.to.p, h.r) ? [0.75, 1, 0.85] : [1, 0.82, 0.5]));
    moves(ghost.u, { open: 0, cap: 0, wake: 0, hit: 0 });
    if (h) {
      h.rv = lerp(h.rv, h.r + 4 * Math.round((h.rv - h.r) / 4), 1 - Math.exp(-DT * 14));
      if (h.drag && ptr) {
        const lift = ptr.touch ? 62 : 0,
          near = this.target(h.key, h.r, [ptr.x, ptr.y - lift]);
        h.near = near;
        if (near) {
          h.to = near;
          h.goal = V3(near.p.x, near.p.y + 1.1, near.p.z);
        } else h.goal = this.lift(ptr.x, ptr.y - lift, h.to.p);
      } else h.goal = V3(h.to.p.x, h.to.p.y + 2 + 0.25 * Math.sin(NOW * 3), h.to.p.z);
      h.pos.lerp(h.goal, 1 - Math.exp(-DT * (h.drag ? 22 : 9)));
      h.o.position.copy(h.pos);
      if (h.shake && NOW - h.shake < 0.35) h.o.position.x += Math.sin(NOW * 60) * 0.2;
      h.o.rotation.y = (h.rv * Math.PI) / 2;
    }
    this.fly = this.fly.filter(f => {
      f.t += DT;
      if (f.t < 0) return true;
      f.o.visible = true;
      const k = clamp(f.t / f.dur),
        e = ease(k),
        p = f.p;
      const up = Math.sin(k * Math.PI) * (f.dur > 0.3 ? 2.5 : 0.2) + (1 - e) * 1;
      f.o.position.set(lerp(f.from.x, p.x, e), lerp(f.from.y, p.y, e) + up * (k < 1 ? 1 : 0), lerp(f.from.z, p.z, e));
      f.o.rotation.y = (f.r * Math.PI) / 2;
      if (k >= 1) {
        this.landQ = this.landQ || [];
        this.landQ.push(f);
        return false;
      }
      return true;
    });
    const q = this.landQ;
    this.landQ = null;
    if (q) q.forEach(f => this.land(f));
    this.freeDraw && this.mode === 'free' && this.freeDraw();
    R3.render(main3, cam);
    if (this.mode === 'build' || this.mode === 'bag') this.drawMat(R.mat);
    if (this.held && this.held.drag && ptr && this.inMat(ptr.x, ptr.y - (ptr.touch ? 62 : 0))) {
      const o = this.held.o;
      main3.remove(o);
      over3.add(o);
      R3.clearDepth();
      R3.render(over3, cam);
      over3.remove(o);
      main3.add(o);
    }
  },
  inMat(x, y) {
    const [a, b, w, h] = this.rects().mat;
    return x > a && x < a + w && y > b && y < b + h;
  },
  drawMat([x, y, w, h]) {
    const t = NOW - this.t0,
      open = this.mode === 'bag';
    if (this.held) this.lastHeld = NOW;
    this.batches.forEach(b => b.begin());
    this.items.forEach((q, i) => {
      const now = q.p.step === this.step;
      if (q.gone || (open && !this.burst)) return;
      let X = q.x,
        Y = 0,
        Z = q.z,
        rx = 0,
        ry = 0;
      if (this.burst) {
        const b = NOW - this.burst,
          d = i * 0.012,
          a = clamp((b - d) / 0.75),
          k = ease((b - 1.35 - i * 0.014) / 0.55),
          sx = q.sx * this.mw * 1.6,
          sz = q.sz * this.mh * 1.5,
          e = easeOut(a);
        X = lerp(sx * e, q.x, k);
        Z = lerp(sz * e, q.z, k);
        Y = (1 - a) * 1.5 + Math.abs(Math.sin(a * Math.PI * 1.5)) * 4 * (1 - a * 0.8) + Math.sin(k * Math.PI) * 1.5;
        rx = q.sp * (1 - e) + (1 - k) * q.sp * 0.06;
        ry = q.sp * e * (1 - k) * 0.5;
        if (a >= 0.66 && !q.h1) {
          q.h1 = 1;
          if (i % 2 === 0 || this.items.length < 30) SND.clack(0.3 + Math.random() * 0.4, clamp((q.w * q.d) / 5, 0.5, 3));
        }
        if (a >= 1 && !q.h2) {
          q.h2 = 1;
          if (Math.random() < 0.4) SND.clack(0.25, 1);
        }
        if (k >= 1 && !q.h3) {
          q.h3 = 1;
          if (i % 4 === 0) SND.brick(0.18);
        }
      } else if (now) Y = 0.25 + 0.22 * Math.sin(NOW * 4 + i * 0.4);
      const calm = !this.burst;
      QT.setFromEuler(EU.set(rx, ry, 0));
      this.batches.get(q.p.key).add(X - q.cx, Y - q.y0, Z - q.cz, q.k, QT, calm && !now ? 0.52 : 0, calm && now ? 0.1 : 0);
    });
    this.batches.forEach(b => b.end());
    if (this.burst && NOW - this.burst > 2 + this.items.length * 0.014) {
      this.burst = 0;
      this.mode = 'build';
      this.items.forEach(q => {
        q.h1 = q.h2 = q.h3 = 0;
      });
      if (this.bagO) {
        mat3.remove(this.bagO);
        this.bagO.free();
        this.bagO = null;
      }
    }
    if (this.bagO) {
      const b = this.burst ? NOW - this.burst : 0;
      this.bagO.visible = b < 0.25;
      const s = Math.min(this.mh / 2.2, this.mw / 2.2) * (1 + b * 2.4);
      this.bagO.scale.setScalar(s);
      this.bagO.position.set(0, 0.4, 1.4 * s);
      this.bagO.rotation.set(-1.02, 0, Math.sin(NOW * (this.burst ? 60 : 2)) * 0.05);
    }
    R3.setScissorTest(true);
    R3.setScissor(x, H - y - h, w, h);
    R3.setViewport(x, H - y - h, w, h);
    R3.setClearColor(parseInt(AREAS.mat().slice(1), 16), 1);
    R3.clear();
    R3.render(mat3, matCam);
    R3.setScissorTest(false);
    R3.setViewport(0, 0, W, H);
    R3.setClearColor(0, 0);
  },
  tear() {
    if (this.burst) return;
    this.burst = NOW;
    SND.rip();
    buzz([20, 30, 60]);
    const [x, y, w, h] = this.rects().mat;
    sparks(x + w / 2, y + h / 2, 30, ['#fff', ICE], 260);
  },
  itemAt(x, y) {
    let b = null,
      m = 1e9;
    for (const q of this.items) {
      if (q.gone) continue;
      const p = this.toMat(q.x, q.z, q.h * 0.35),
        u = this.rects().mat[2] / (this.mw * 2),
        dx = Math.max(0, Math.abs(x - p[0]) - (q.w / 2) * u),
        dy = Math.max(0, Math.abs(y - p[1]) - ((q.d * 0.9 + q.h * 0.5) / 2) * u),
        d = Math.hypot(dx, dy) + Math.hypot(x - p[0], y - p[1]) * 0.05 - (q.p.step === this.step ? 5 : 0);
      if (d < m) {
        m = d;
        b = q;
      }
    }
    return m < 26 ? b : null;
  },
  down(x, y) {
    if (this.book) return;
    if (this.mode === 'free') return this.freeDown(x, y);
    if (this.mode === 'bag' && this.inMat(x, y)) return this.tear();
    if (this.mode !== 'build') return;
    if (this.inMat(x, y)) {
      const q = this.itemAt(x, y);
      if (q) {
        this.grab = q;
        this.gx = x;
        this.gy = y;
        return true;
      }
      return true;
    }
    const h = this.held;
    if (h) {
      const s = project(h.pos.x, h.pos.y, h.pos.z),
        t = this.spot(h.to.p);
      if (Math.min(Math.hypot(x - s[0], y - s[1]), Math.hypot(x - t[0], y - t[1])) < 60) {
        this.pressHeld = NOW;
        this.gx = x;
        this.gy = y;
        return true;
      }
    }
  },
  move(x, y) {
    if (this.mode === 'free') return this.freeMove(x, y);
    const far = Math.hypot(x - this.gx, y - this.gy) > 9;
    if (this.grab && far) {
      const q = this.grab;
      this.grab = null;
      this.choose(q, true);
    }
    if (this.pressHeld && far && this.held) {
      this.held.drag = true;
      this.pressHeld = 0;
    }
  },
  up(x, y) {
    if (this.mode === 'free') return this.freeUp(x, y);
    if (this.grab) {
      const q = this.grab;
      this.grab = null;
      this.choose(q);
      return;
    }
    if (this.pressHeld) {
      this.pressHeld = 0;
      this.snap(true);
      return;
    }
    const h = this.held;
    if (h && h.drag) {
      h.drag = false;
      if (h.near) {
        if (okTurn(h.to.p, h.r)) this.snap();
        else {
          this.aim(h.to.p);
          this.snap();
        }
      } else if (this.inMat(x, y) && Math.hypot(x - this.gx, y - this.gy) > 45) this.drop();
      else {
        const t = this.target(h.key, h.r);
        h.to = t;
        this.aim(t.p);
      }
    }
  },
  tap(x, y) {
    if (this.mode === 'free') return this.freeTap(x, y);
    if (this.mode !== 'build' || this.held || this.inMat(x, y)) return;
    for (const g of this.ghosts) {
      const s = this.spot(g.p);
      if (Math.hypot(x - s[0], y - s[1]) < 34) {
        const q = this.items.find(v => !v.gone && v.p.key === g.p.key && v.p.step === this.step);
        if (q) return this.choose(q);
      }
    }
  },
  key(k) {
    if (this.book) {
      if (k === 'Escape') this.book = null;
      if (k === 'ArrowLeft') this.flip(-1);
      if (k === 'ArrowRight') this.flip(1);
      return;
    }
    if (this.mode === 'bag' && (k === 'Enter' || k === ' ')) return this.tear();
    if (this.mode === 'free') return this.freeKey(k);
    if (this.mode !== 'build') return;
    if (/^[1-9]$/.test(k)) {
      const L = this.page(this.step).parts[+k - 1];
      const q = L && this.items.find(v => !v.gone && v.p.key === L.p.key && v.p.step === this.step);
      if (q) this.choose(q);
    }
    if (k === 'r' || k === 't') this.turn();
    if (k === 'Enter' || k === ' ') {
      if (this.held) this.snap(true);
      else {
        const q = this.items.find(v => !v.gone && v.p.step === this.step);
        q && this.choose(q);
      }
    }
    if (k === 'Escape') this.drop();
    if (k === 'ArrowLeft') this.azT -= 0.4;
    if (k === 'ArrowRight') this.azT += 0.4;
  },
  flip(d) {
    this.book.n = clamp(this.book.n + d, 0, STEPS.length - 1);
    SND.tap();
  },

  /* ---- words and buttons ---- */
  hud() {
    const p = PAD(),
      R = this.rects(),
      s = STEPS[Math.min(this.step ?? 0, STEPS.length - 1)],
      b = BAGS[s.bag];
    if (this.mode === 'finale' || this.mode === 'free') snow(0.7);
    if (this.book) return this.manual();
    if (this.mode === 'free') return this.freeHud();
    if (this.ask) return askHud();
    if (this.mode === 'finale') return this.finaleHud();
    G2.fillStyle = grad(0, 0, 0, 74, NAVY, 0.7, 0);
    G2.fillRect(0, 0, W, 74);
    topRight();
    if (this.mode === 'jump') {
      const j = this.jump,
        back = j.to < j.from;
      text(back ? 'Taking it apart' : 'Building ahead', 14, 44, 34, { w: 700 });
      mono(`${Math.round(this.shown)} of ${PIECES} pieces`, 14, 70, 14, { c: ICE });
      return;
    }
    if (this.mode === 'bagdone') {
      const n = s.bag,
        w = Math.min(520, W - 24),
        x = (W - w) / 2,
        L = wrap(sayName(SET.bagDone[n - 1] || ''), w - 40, 20),
        h = 196 + L.length * 24,
        y = H - h - 14;
      text(`Bag ${n} done`, 14, 48, 40, { w: 700, max: W - 176 });
      shelfBtn();
      mono(`${this.shown} of ${PIECES} pieces`, 14, 72, 14, { c: ICE });
      plate(x, y, w, h, '#0b2f7e', 0.95, 16);
      text(CONFIG.guide, x + 20, y + 34, 22, { w: 700 });
      L.forEach((l, i) => text(l, x + 20, y + 62 + i * 24, 20));
      const q = y + 72 + L.length * 24;
      text(
        LOST ? 'This screen can’t remember builds. Write down your code:' : 'Switching screens? Your workshop code is',
        x + 20,
        q + 8,
        17,
        { c: ICE, max: w - 40 }
      );
      mono(codeFor(this.step), x + 20, q + 34, 19, { max: w - 40 });
      button('nextbag', `Open bag ${n + 1}: ${b.name}`, x + 14, y + h - 74, w - 28, 60, () => this.load(this.step, 'bag'), {
        kind: 'red',
        size: 23,
        shine: 1
      });
      return;
    }
    // step and progress
    const hx = 14;
    text(`Bag ${s.bag + 1}, step ${s.n + 1} of ${s.of}`, hx, 38, 28, { w: 700, max: W - 176 });
    shelfBtn();
    const pw = Math.min(260, W - 176);
    for (let i = 0; i < s.of; i++)
      rect(hx + i * (pw / s.of), 48, pw / s.of - 3, 6, i < s.n ? RED : i === s.n ? '#fff' : ICE, i > s.n ? 0.35 : 1);
    // the booklet
    const [bx, by, bw, bh] = R.book,
      pg = this.page(this.step);
    plate(bx, by, bw, bh, '#f4f9ff', 1, 8, null);
    G2.drawImage(pg.pic, bx + 4, by + 4, bw - 8, ((bw - 8) * 380) / 460);
    const ty = by + bh - 10;
    text(`Page ${this.step + 1}`, bx + 9, ty, 16, { c: NAVY, w: 700 });
    G2.save();
    G2.translate(bx + bw - 18, ty - 5);
    ICON.book(8, NAVY);
    G2.restore();
    button(
      'book',
      'Open the instruction booklet',
      bx,
      by,
      bw,
      bh,
      () => {
        this.drop(true);
        this.book = { n: this.step };
      },
      { draw: false }
    );
    let px = bx + bw + 10;
    const cap = wide ? 5 : 3; // parts called for, with counts
    pg.parts.slice(0, cap).forEach((q, i) => {
      const X = wide ? bx + i * 62 : bx + bw + 6,
        Y = wide ? by + bh + 6 : by + i * 42;
      const left = this.ghosts.filter(g => g.p.key === q.p.key).length;
      if (!wide) rect(X - 3, Y - 2, 82, 41, NAVY, 0.62);
      G2.globalAlpha = left ? 1 : 0.35;
      G2.drawImage(this.thumb(q.p), X, Y, 48, 38);
      G2.globalAlpha = 1;
      text(left ? left + '×' : 'ok', X + (wide ? 34 : 50), Y + (wide ? 42 : 26), 17, { w: 700 });
    });
    // what the engineer says
    const h = this.held,
      note =
        this.msg && NOW - this.msgT < 3.6
          ? this.msg
          : this.mode === 'bag'
            ? `Bag ${s.bag + 1}: ${b.name}. Tap it and stand back.`
            : h
              ? okTurn(h.to.p, h.r)
                ? 'It lines up with the outline. Click it in.'
                : 'Right spot, wrong way round. Turn it to match the outline.'
              : this.mode === 'build' &&
                  this.ghosts.length &&
                  !this.fly.length &&
                  NOW - Math.max(this.t0 + (s.n ? 0 : 2), this.lastHeld || 0) > (this.step ? 14 : 5)
                ? 'Tap a piece with red corners. Then tap Click it in.'
                : s.say;
    const [sx, sy, sw] = R.say;
    const sl = wrap(note, sw - 20, 18);
    const sh = sl.length * 21 + 13;
    const Y = wide ? H - 14 - sh : sy + 44 - sh + 3;
    rect(sx - 4, Y, sw + 8, sh, NAVY, 0.72);
    sl.forEach((l, i) => text(l, sx + 6, Y + 21 + i * 21, 18));
    // bright brackets round the pieces this page calls for
    if (this.mode === 'build' && !this.burst) {
      const u = R.mat[2] / (this.mw * 2),
        a = 0.6 + 0.4 * Math.sin(NOW * 5);
      this.items.forEach((q, i) => {
        if (q.gone || q.p.step !== this.step) return;
        const c = this.toMat(q.x, q.z, q.h * 0.35),
          hw = (q.w / 2) * u + 5,
          hh2 = ((q.d * 0.9 + q.h * 0.5) / 2) * u + 5;
        G2.globalAlpha = a;
        G2.strokeStyle = RED;
        G2.lineWidth = 2.5;
        const g = Math.min(9, hw * 0.5, hh2 * 0.5);
        G2.beginPath();
        for (const sx of [-1, 1])
          for (const sy2 of [-1, 1]) {
            G2.moveTo(c[0] + sx * hw, c[1] + sy2 * (hh2 - g));
            G2.lineTo(c[0] + sx * hw, c[1] + sy2 * hh2);
            G2.lineTo(c[0] + sx * (hw - g), c[1] + sy2 * hh2);
          }
        G2.stroke();
      });
      G2.globalAlpha = 1;
    }
    // the bag number
    if (this.mode === 'bag' && !this.burst) {
      const [x, y, w, hh] = R.mat,
        q = Math.min(w, hh);
      dot(x + w / 2, y + hh / 2, q * 0.22, RED);
      text(String(s.bag + 1), x + w / 2, y + hh / 2 + q * 0.105, q * 0.3, { al: 'center', w: 700 });
      button('tear', 'Open bag ' + (s.bag + 1), x, y, w, hh, () => this.tear(), { draw: false, quiet: true });
    }
    if (AREAS.a) rect(R.ctl[0] - 6, R.ctl[1] + (wide ? 4 : -6), R.ctl[2] + 12, R.ctl[3] + 12, NAVY, 0.72);
    const [cx, cy, cw, ch] = R.ctl,
      k = (cw - 16) / 3,
      on = this.mode === 'build',
      fit = h && okTurn(h.to.p, h.r);
    const cy2 = wide ? cy + 10 : cy;
    button('turn', 'Turn', cx, cy2, k * 0.86, ch, () => this.turn(), {
      icon: 'turn',
      off: !h,
      pulse: h && !fit,
      size: 20,
      quiet: true
    });
    button('snap', 'Click it in', cx + k * 0.86 + 8, cy2, k * 1.04, ch, () => this.snap(true), {
      kind: 'red',
      off: !fit,
      size: 20,
      quiet: true,
      pulse: fit
    });
    button('auto', 'Do this step', cx + k * 1.9 + 16, cy2, k * 1.1, ch, () => this.auto(), {
      off: !on || !this.ghosts.length,
      icon: k > 140 ? 'wand' : null,
      size: 19,
      quiet: true
    });
  },
  manual() {
    const n = (this.book.n = clamp(this.book.n | 0, 0, STEPS.length - 1)),
      s = STEPS[n],
      pg = this.page(n),
      here = this.mode === 'free' ? STEPS.length : this.step;
    rect(0, 0, W, H, '#eef5ff');
    const p = PAD();
    text(`Page ${n + 1} of ${STEPS.length}`, p, 40, 27, { w: 700, c: NAVY });
    text(`Bag ${s.bag + 1}: ${BAGS[s.bag].name}`, p, 64, 18, { c: '#23509e' });
    button(
      'bookx',
      'Close the booklet',
      W - p - 48,
      14,
      48,
      48,
      () => {
        this.book = null;
      },
      { icon: 'close', iconOnly: true }
    );
    button(
      'shelfgo',
      'Kit shelf',
      W - p - 150,
      16,
      92,
      44,
      () => {
        this.book = null;
        go('shelf');
      },
      { size: 18 }
    );
    const side = wide ? Math.min(330, W * 0.32) : 0,
      top = 78,
      foot = wide ? 84 : 222,
      aw = W - p * 2 - side,
      ah = H - top - foot - (wide ? 40 : 0),
      k = Math.min(aw / 460, ah / 380),
      iw = 460 * k,
      ih = 380 * k;
    G2.drawImage(pg.pic, p + (aw - iw) / 2, top + (ah - ih) / 2, iw, ih);
    text(String(s.n + 1), p + 4, top + 54, 64, { w: 700, c: RED });
    // parts box
    const cols = wide ? 2 : 4,
      bx = wide ? W - side - p + 14 : p,
      by = wide ? 84 : H - 218,
      cw = (wide ? side - 14 : W - p * 2) / cols;
    if (!wide) {
      const rows = Math.ceil(pg.parts.length / 4);
    }
    pg.parts.slice(0, wide ? 8 : 4).forEach((q, i) => {
      const X = bx + (i % cols) * cw,
        Y = by + Math.floor(i / cols) * 88,
        tw = Math.min(cw - 26, 76);
      G2.drawImage(this.thumb(q.p), X, Y, tw, tw * 0.8);
      text(q.n + '×', X + tw - 4, Y + tw * 0.8, 20, { c: NAVY, w: 700 });
    });
    if (!wide && pg.parts.length > 4) text(`+${pg.parts.length - 4}`, W - p, by - 6, 17, { c: NAVY, al: 'right' });
    // every page as a tick, tap to go there
    const ry = wide ? H - 118 : H - 128,
      rw = W - p * 2,
      u = rw / STEPS.length,
      gp = u > 8 ? 1 : 0.4;
    STEPS.forEach((q, i) => {
      const first = q.n === 0;
      rect(
        p + i * u + gp + (first && i ? 1.2 : 0),
        ry,
        u - 2 * gp - (first && i ? 1.2 : 0),
        i === n ? 26 : 16,
        i === n ? RED : i < here ? '#1450b8' : '#b5cdf0'
      );
      if (first) text(String(q.bag + 1), p + i * u + 1, ry - 5, 14, { c: NAVY, w: 700 });
    });
    button('ticks', 'Pick a page', p, ry - 12, rw, 46, () => {}, { draw: false, quiet: true, off: true });
    this.ticks = [p, ry - 14, rw, 46, u];
    const y = H - 74,
      bw = W - p * 2 - 16,
      a = 58;
    button('pp', 'Previous page', p, y, a, 60, () => this.flip(-1), { icon: 'left', iconOnly: true, off: n === 0 });
    button('pn', 'Next page', W - p - a, y, a, 60, () => this.flip(1), {
      icon: 'right',
      iconOnly: true,
      off: n === STEPS.length - 1
    });
    const same = n === here || (this.mode === 'free' && n === STEPS.length - 1);
    button(
      'goto',
      same
        ? this.mode === 'free'
          ? 'Back to free building'
          : 'Back to building'
        : n < here
          ? 'Take it apart to here'
          : 'Build up to here',
      p + a + 8,
      y,
      W - p * 2 - a * 2 - 16,
      60,
      () => {
        this.book = null;
        if (!same) this.jumpTo(n);
      },
      { kind: 'red', size: 21 }
    );
  },
  finaleHud() {
    const t = NOW - this.t0,
      ev = [
        [
          0.8,
          () => {
            this.want.cap = 1;
          }
        ],
        [
          2.6,
          () => {
            this.want.open = 1;
            SND[SET.words.openSnd]();
            buzz([80, 40, 80, 40, 120]);
          }
        ],
        [
          4.8,
          () => {
            this.want.wake = 1;
            this.mv.hit = 1;
            SND[SET.words.beastSnd]();
            buzz([30, 30, 120]);
          }
        ],
        [
          6.6,
          () => {
            if (this.first) {
              SAVE.sung = true;
              store();
              SND.finished();
            }
            /* the big tune is for the first time only. Whoever builds it again hears the short theme */ sparks(
              W / 2,
              H * 0.3,
              70,
              ['#fff', RED, GOLD],
              460
            );
          }
        ]
      ];
    while (this.ev < ev.length && t > ev[this.ev][0]) ev[this.ev++][1]();
    if (SET.beam && this.mv.cap > 0.05) {
      const bm = SET.beam,
        a = project(bm[0], bm[1] + bm[2] * this.mv.cap, bm[3]),
        w = 26 * this.mv.cap;
      const g = G2.createLinearGradient(0, a[1], 0, 0);
      g.addColorStop(0, 'rgba(255,230,150,.75)');
      g.addColorStop(1, 'rgba(255,230,150,0)');
      G2.fillStyle = g;
      G2.beginPath();
      G2.moveTo(a[0] - 5, a[1]);
      G2.lineTo(a[0] + 5, a[1]);
      G2.lineTo(a[0] + w * 2, 0);
      G2.lineTo(a[0] - w * 2, 0);
      G2.fill();
    }
    topRight();
    if (t < 6.8) return;
    const s = sayName(SET.ending + ' ' + WHO.ending),
      w = Math.min(600, W - 24),
      x = (W - w) / 2,
      L = wrap(s, w - 40, 21),
      h = 190 + L.length * 26,
      y = H - h - 14;
    say('Santa: ' + s);
    plate(x, y, w, h, '#0b2f7e', 0.95, 16);
    text('Santa', x + 20, y + 36, 25, { w: 700 });
    let c = Math.floor((t - 6.8) * 46);
    L.forEach((l, i) => {
      text(l.slice(0, Math.max(0, c)), x + 20, y + 66 + i * 26, 21);
      c -= l.length + 1;
    });
    const bw = (w - 36) / 2,
      X2 = x + 22 + bw,
      y1 = y + h - 136,
      y2 = y + h - 70;
    if (SC.play)
      button(
        'run',
        'Play mode',
        x + 14,
        y1,
        bw,
        58,
        () => {
          go('play', {});
        },
        { kind: 'red', size: 23, shine: 1 }
      );
    button('play', 'Free building', SC.play ? X2 : x + 14, y1, SC.play ? bw : w - 28, 58, () => this.free(), {
      kind: SC.play ? 'white' : 'red',
      size: 22
    });
    button(
      'ask',
      'Ask for more',
      x + 14,
      y2,
      bw,
      56,
      () => {
        this.free();
        openAsk();
      },
      { size: 20 }
    );
    button('shelfgo', 'Kit shelf', X2, y2, bw, 56, () => go('shelf'), { size: 20 });
  }
});
