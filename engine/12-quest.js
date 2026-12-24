/* ===== every set has a secret: a handful of things to do, in the set's own way, and something big at the end =====
   QUESTS[set id] = { name, nudge, lock, won, trophy, gears, parts, steps, chat, banter, again, frame }. GUIDE.md says what goes in each.
   Only which steps are done, how the parts were left, and how often it was finished are saved: SAVE.quest = { did: [step ids], v: { part: state }, won: 0 } */
const QUESTS = {};
const QUEST = {
  on: null,
  S: null,
  P: {},
  E: {},
  T: 0,
  heard: {},
  line: [],
  beams: [],
  show: null,
  get spec() {
    return QUESTS[SET.id] || null;
  },
  get step() {
    return this.on ? this.on.steps.find(s => !this.S.did.includes(s.id)) || null : null;
  },
  get away() {
    return !!(RUN.seaIn || RUN.away);
  }, // he is somewhere of its own: in the submarine, at a pinball table, down a pipe. A set with a place like that puts RUN.away to true meanwhile
  did(id) {
    return !!this.S && this.S.did.includes(id);
  },
  get done() {
    return !!this.on && !this.step;
  },
  clean(s, spec) {
    s = obj(s);
    return {
      did: (Array.isArray(s.did) ? s.did : []).filter(d => spec.steps.some(q => q.id === d)),
      v: { ...obj(s.v) },
      won: Math.max(0, s.won | 0)
    };
  },
  keep() {
    SAVE.quest = this.S;
    store();
  },
  /* ---- coming in and going out ---- */
  begin() {
    this.end();
    const Q = this.spec;
    if (!Q) return;
    this.on = Q;
    this.S = this.clean(SAVE.quest, Q);
    this.P = {};
    this.E = {};
    this.T = 0;
    this.heard = {};
    this.queue = [];
    this.nextTalk = NOW + 16;
    this.show = null;
    this.standT = 0;
    this.nudged = false;
    this.count = {};
    this.aboard = null;
    this.beamN = 0;
    this.told = this.party = this.busy = 0;
    this.later = null;
    const g = new Geo();
    g.at();
    if (Q.still) Q.still(g, this);
    g.at();
    let i = 0;
    const all = { ...Q.parts };
    if (Q.again) all._again = { at: Q.again, draw: hourglass, hide: q => !(q.done && q.S.won) };
    for (const k in all) {
      const d = all[k],
        p = (this.P[k] = { k, d, i: ++i, at: V3(...(d.at || [0, 0, 0])), r: d.r || 0, M: M4(), n: 0 });
      if (i > 15) throw new Error(SET.id + ': at most 15 moving parts in a quest');
      g.grp = i;
      g.at();
      g.edge = null;
      g.noEdge = false;
      const from = g.p.length;
      d.draw && d.draw(g, this);
      g.at();
      g.edge = null;
      g.noEdge = false;
      p.tri = g.p.slice(from);
      if (d.states) p.n = clamp((this.S.v[k] ?? d.start ?? 0) | 0, 0, d.states - 1);
    }
    g.grp = 0;
    this.o = thing(g, { uLA: 0.6 });
    const cut = this.o.cut;
    cut(1);
    this.o.cut = () => {};
    main3.add(this.o); // it is little, so it is always drawn see-through where it is in the way
    const b = new Geo();
    b.noEdge = true;
    for (let k = 1; k <= 10; k++) {
      b.grp = k;
      b.at();
      b.color('#fff0b8').box(0, -0.5, 0.5, 1, 1, 1);
    }
    this.ray = thing(b, { uAlpha: 0.42, uGlow: 1.4, uLA: 0 }, { clear: true });
    this.ray.cut = () => {};
    this.ray.renderOrder = 3;
    this.ray.solid.renderOrder = 3;
    main3.add(this.ray);
    // the solid ones get walls and floors of their own, exact wherever they go
    for (const k in this.P) {
      const p = this.P[k],
        d = p.d;
      if (!d.solid) continue;
      const w = new World(),
        s = new Geo();
      s.noEdge = true;
      s.at();
      if (typeof d.solid === 'function') d.solid(s, this);
      w.add(typeof d.solid === 'function' ? s.p : p.tri, M4(), 0);
      p.h = { w: w.seal(), M: M4(), I: M4(), on: true, part: k };
      RUN.w.parts.push(p.h);
    }
    if (Q.begin) Q.begin(this);
    this.frame(0);
    for (const k in this.P) if (this.P[k].d.block) this.block(k);
  },
  end() {
    if (this.o) {
      main3.remove(this.o);
      this.o.free();
      this.o = null;
    }
    if (this.ray) {
      main3.remove(this.ray);
      this.ray.free();
      this.ray = null;
    }
    if (this.show && this.show.o) {
      this.show.o.free();
    }
    this.show = null;
    this.on = this.S = null;
    this.P = {};
    this.queue = [];
    RUN.carry = null;
  },
  // the creature keeps out of a part that has come up out of the ground
  block(k) {
    const p = this.P[k],
      H = RUN.high,
      R = bench.R,
      N = R * 4;
    if (!H || !p) return;
    const T = p.tri,
      v = V3();
    for (let i = 0; i < T.length; i += 9) {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        d = -1e9,
        y = -1e9;
      for (let j = 0; j < 9; j += 3) {
        v.set(T[i + j], T[i + j + 1], T[i + j + 2]).applyMatrix4(p.M);
        a = Math.min(a, v.x);
        b = Math.min(b, v.z);
        c = Math.max(c, v.x);
        d = Math.max(d, v.z);
        y = Math.max(y, v.y);
      }
      if (y < 1.35) continue;
      for (let x = Math.max(0, Math.floor((a + R) * 2)); x <= Math.min(N - 1, Math.floor((c + R) * 2)); x++)
        for (let z = Math.max(0, Math.floor((b + R) * 2)); z <= Math.min(N - 1, Math.floor((d + R) * 2)); z++)
          H[z * N + x] = Math.max(H[z * N + x], y);
    }
  },
  /* ---- things a set can use ---- */
  // a number that glides: q.glide('door', q.did('key') ? 1 : 0, 2) takes two seconds to get there. On coming in it is there already
  glide(k, to, secs = 1) {
    const DT = this.dt;
    let v = this.E[k];
    if (v === undefined) v = this.E[k] = to;
    else if (v !== to) v = this.E[k] = v < to ? Math.min(to, v + DT / secs) : Math.max(to, v - DT / secs);
    return ease(v);
  },
  since(k, on) {
    const t = this.count;
    if (!on) {
      t[k] = 0;
      return 0;
    }
    if (!t[k]) t[k] = NOW;
    return NOW - t[k] + 1e-6;
  }, // seconds since something became true
  state(k) {
    return this.P[k] ? this.P[k].n : 0;
  },
  set(k, n) {
    this.P[k].n = this.S.v[k] = n;
    this.keep();
  },
  beam(a, b, w = 0.3) {
    const i = ++this.beamN;
    if (i > 10 || !this.ray) return;
    const A = V3(...a),
      D = V3(...b).sub(A),
      l = D.length();
    this.ray.u.uG.value[i].compose(A, new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), D.normalize()), V3(w, w, l));
  },
  puff(x, y, z, n = 12, cols = ['#fff', GOLD], v = 160) {
    const q = project(x, y, z);
    if (q[2] < 1 && q[0] > -50 && q[0] < W + 50) sparks(q[0], q[1], n, cols, v);
  },
  near(a, r = 2, up = 2) {
    const p = RUN.p;
    return Math.hypot(p.x - a[0], p.z - a[2]) < r && Math.abs(p.y - a[1]) < up;
  },
  gears(n) {
    return SAVE.cogs.length >= n;
  },
  tell(s) {
    if (!s) return;
    Array.isArray(s) ? this.shout(s[0], s[1]) : RUN.tell(sayName(s));
  },
  // somebody says it. Close by it is a bubble, from further away it comes up like Juniper's lines. Whoever he is himself can't talk to him
  shout(k, s) {
    const l = B.figOf(k);
    if (!l || l === RUN.me) return RUN.tell(sayName(s));
    const q = project(l.x, l.y + 3, l.z);
    if (Math.hypot(l.x - RUN.p.x, l.z - RUN.p.z) < 8.5 && Math.abs(l.y - RUN.p.y) < 5 && q[2] < 1 && q[0] > 0 && q[0] < W)
      this.bubble(l, s);
    else RUN.tell(`${FIGS[k]}: ${sayName(s)}`);
  },
  bubble(l, s) {
    RUN.bub = { l, s: sayName(s), t: NOW };
    SND.who(l.fig);
    say(`${FIGS[l.fig]}: ${RUN.bub.s}`);
  },
  /* ---- one step after the other. A step that is done stays done ---- */
  pass() {
    const s = this.step;
    if (!s) return;
    this.S.did.push(s.id);
    this.T = 0;
    this.standT = 0;
    this.nudged = false;
    this.keep();
    buzz([15, 40, 25]);
    if (this.step) SND.solved();
    if (s.done) s.done(this);
    const last = !this.step;
    if (s.say) this.busy > NOW ? (this.later = [this.busy, s.say]) : this.tell(s.say);
    /* the last place of a visit has something to say first */ if (last) this.win();
  },
  win() {
    const S = this.S,
      Q = this.on;
    S.won++;
    this.keep();
    S.won > 1 ? SND.fanfare() : SND.finished();
    buzz([40, 60, 40, 60, 120]);
    for (let k = 0; k < 6; k++)
      setTimeout(() => sparks(W * Math.random(), H * 0.3 * Math.random() + 60, 40, ['#fff', RED, GOLD], 380), k * 350);
    const g = new Geo();
    g.at();
    Q.trophy(g);
    this.show = { t: NOW, o: thing(g, { uLA: 0.7 }) };
    tro3.add(this.show.o);
    say(`You found the secret: ${Q.name}. The trophy is on your kit shelf.`);
  },
  restart() {
    const S = this.S;
    S.did = [];
    S.v = {};
    for (const k in this.P) {
      const p = this.P[k];
      p.at.set(...(p.d.at || [0, 0, 0]));
      p.r = p.d.r || 0;
      if (p.d.states) p.n = p.d.start || 0;
    }
    this.T = 0;
    this.keep();
    SND.swoosh();
    if (this.on.restart) this.on.restart(this);
    RUN.tell('Back to the start of the secret. Your trophy stays where it is.');
  },
  // what the current step wants touched. These glint
  points() {
    const s = this.step;
    if (!s) return [];
    if (s.glint) return s.glint(this);
    const at = k => {
      const p = this.P[k];
      return [p.at.x, p.at.y + (p.d.mid ?? 1), p.at.z];
    };
    switch (s.kind) {
      case 'carry':
        return RUN.carry ? [s.to] : [at(s.part)];
      case 'turn':
        return Object.keys(s.goal)
          .filter(k => this.P[k].n !== s.goal[k])
          .map(at);
      case 'visit':
      case 'order':
        return s.spots.filter((q, i) => s.kind === 'order' || !((this.S.v[s.id] >> i) & 1));
      case 'stand':
      case 'beast':
        return [s.at];
    }
    return [];
  },
  check(dt) {
    const s = this.step,
      p = RUN.p;
    if (!s) return;
    let ok = false;
    const held = on => {
      this.standT = on ? this.standT + dt : 0;
      return this.standT > (s.hold ?? 0.35);
    };
    switch (s.kind) {
      case 'turn':
        ok = held(Object.keys(s.goal).every(k => this.P[k].n === s.goal[k]));
        break;
      case 'stand':
        ok = held(
          !RUN.air && !RUN.lift && this.near(s.at, s.r || 1.6, s.up || 1.4) && (!s.be || [].concat(s.be).includes(RUN.who))
        );
        break;
      case 'beast': {
        const b = B.beast;
        ok = held(b && RUN.legs ? RUN.ride && Math.hypot(b.x - s.at[0], b.z - s.at[2]) < (s.r || 4) : this.near(s.at, s.r || 4));
        break;
      } // somebody took its legs off: then he will do
      case 'visit':
        s.spots.forEach((q, i) => {
          const v = this.S.v[s.id] | 0;
          if (!((v >> i) & 1) && this.near(q, s.r || 2, s.up || 2)) {
            this.S.v[s.id] = v | (1 << i);
            this.T = 0;
            this.keep();
            SND.relay(i);
            this.puff(q[0], q[1] + 1, q[2]);
            if (s.each) {
              this.tell(s.each[i]);
              this.busy = NOW + Math.max(4, (s.each[i] || '').length * 0.055);
            }
          }
        });
        ok = this.S.v[s.id] === (1 << s.spots.length) - 1;
        break;
      case 'when':
        ok = held(s.test(this, dt));
        break;
    }
    if (ok) this.pass();
  },
  /* ---- the one button ---- */
  act(a) {
    const p = RUN.p,
      s = this.step,
      free = !a || a.label === 'Wave';
    if (RUN.carry) {
      const c = this.P[RUN.carry];
      if (s && s.kind === 'carry' && s.part === RUN.carry && this.near(s.to, s.r || 2.6, s.up || 3))
        return {
          label: s.label || 'Put it in',
          fn: () => {
            RUN.carry = null;
            c.at.set(...s.to);
            c.r = s.turn || 0;
            this.pass();
          }
        };
      return free ? { label: 'Put down', fn: () => this.drop() } : a;
    }
    let best = null,
      m = 1e9;
    const see = (d, r, o) => {
        if (d < r && d < m) {
          m = d;
          best = o;
        }
      },
      far = q => {
        const y = q[1] - p.y;
        return y > 4 || y < -2.5 ? 99 : Math.hypot(q[0] - p.x, q[2] - p.z);
      };
    if (this.on.acts) for (const o of this.on.acts(this, p) || []) see(far(o.at), o.r || 2.4, o);
    if (s && s.kind === 'carry') {
      const c = this.P[s.part],
        q = c.at.toArray();
      see(far(q), 2.2, {
        label: s.lift || 'Pick it up',
        fn: () => {
          RUN.carry = s.part;
          SND.lift();
          buzz(10);
          if (s.took && !this.count[s.id]) {
            this.count[s.id] = 1;
            this.tell(s.took);
          }
        }
      });
    }
    if (s && s.kind === 'turn')
      for (const k in s.goal) {
        const c = this.P[k];
        see(far(c.at.toArray()), c.d.reach || 2.8, {
          label: s.label || 'Turn it',
          fn: () => {
            this.set(k, (c.n + 1) % c.d.states);
            SND.turn();
            buzz(8);
            if (s.turned) s.turned(this, k);
          }
        });
      }
    if (s && s.kind === 'order')
      s.spots.forEach((q, i) => see(far(q), s.r || 2.2, { label: s.label || 'Press', fn: () => this.press(i) }));
    if (this.P._again && !this.P._again.off) see(far(this.on.again), 2.2, { label: 'Do it again', fn: () => this.restart() });
    return best && (free || m < 2.2 || (a.npc && m < Math.hypot(a.npc.x - p.x, a.npc.z - p.z))) ? best : a;
  },
  // buttons, bells or stones in the right order. A wrong one starts the row again, with a kind word and no harm done
  press(i) {
    const s = this.step,
      n = this.S.v[s.id] | 0;
    if (s.press) s.press(this, i, s.order[n] === i);
    if (s.order[n] === i) {
      SND.relay(n);
      this.S.v[s.id] = n + 1;
      this.T = 0;
      this.keep();
      if (n + 1 >= s.order.length) {
        delete this.S.v[s.id];
        this.pass();
      }
    } else {
      SND.nope();
      this.S.v[s.id] = s.order[0] === i ? 1 : 0;
      this.keep();
      this.tell(s.wrong || 'Not that one, not yet. It starts over, and nothing is broken.');
    }
  },
  drop() {
    const k = RUN.carry,
      c = this.P[k],
      p = RUN.p;
    RUN.carry = null;
    if (!c) return;
    const x = p.x + Math.sin(RUN.h) * 1.2,
      z = p.z + Math.cos(RUN.h) * 1.2,
      f = RUN.w.floor(x, z, p.y + 1.2, true),
      ok = f > p.y - 3 && RUN.fits(x, Math.max(f, p.y) + 0.02, z);
    if (ok) c.at.set(x, f, z);
    else c.at.set(p.x, RUN.w.floor(p.x, p.z, p.y + 0.6, true), p.z);
    if (c.at.y < -0.6 || Math.abs(c.at.x) > bench.R - 2 || Math.abs(c.at.z) > bench.R - 2) {
      c.at.set(...c.d.at);
      RUN.tell('It rolled off, so I put it back where it came from.');
    }
    SND.thud();
  },
  /* ---- every frame ---- */
  frame(dt) {
    this.dt = dt;
    if (this.later && NOW > this.later[0]) {
      const s = this.later[1];
      this.later = null;
      this.tell(s);
    }
    if (this.sides === 1 && !RUN.bub && !this.later && !(RUN.msg && NOW - RUN.msgT < 9)) {
      this.sides = 2;
      this.tell('One rule for the whole archive: left and right are as you see it on the box, from the front.');
    }
    const Q = this.on,
      u = this.o.u.uG.value,
      p = RUN.p;
    this.beamN = 0;
    if (RUN.carry) {
      const c = this.P[RUN.carry];
      if (RUN.ride || RUN.lift || QUEST.away || RUN.fairRide) this.drop();
      else {
        c.at.set(p.x + Math.sin(RUN.h) * 1.15, p.y + 0.75, p.z + Math.cos(RUN.h) * 1.15);
        c.r = RUN.h;
      }
    }
    for (const k in this.P) {
      const c = this.P[k],
        d = c.d;
      c.off = !!(d.hide && d.hide(this));
      c.M.makeRotationY(c.r).setPosition(c.at.x, c.at.y, c.at.z);
      if (!c.off && d.pose) d.pose(c.M, this, c);
      if (c.off) u[c.i].makeScale(0, 0, 0);
      else u[c.i].copy(c.M);
      if (c.h) this.solid(c, dt);
    }
    if (Q.frame) Q.frame(this, dt);
    const r = this.ray.u.uG.value;
    for (let i = this.beamN + 1; i <= 10; i++) r[i].makeScale(0, 0, 0);
    this.ray.visible = this.beamN > 0;
  },
  // a solid part moves, and takes along whoever stands on it, or has just jumped up from it
  solid(c, dt) {
    const h = c.h,
      p = RUN.p,
      w = RUN.w;
    h.off = c.off;
    if (h.off) {
      if (this.aboard === c.k) this.aboard = null;
      return;
    }
    const same = h.M.equals(c.M);
    if (dt && !same && !RUN.ride && !RUN.lift && !RUN.fairRide && !QUEST.away) {
      PL.copy(p).applyMatrix4(h.I);
      if (this.aboard === c.k) {
        const a = Math.atan2(h.M.elements[8], h.M.elements[0]),
          b = Math.atan2(c.M.elements[8], c.M.elements[0]),
          t = wrapA(b - a);
        PL.applyMatrix4(c.M);
        p.copy(PL);
        RUN.h += t;
        RUN.yaw += t;
        RUN.stuck = null;
        RUN.pen = null;
      }
    }
    if (!same) {
      h.M.copy(c.M);
      h.I.copy(c.M).invert();
    }
    if (dt) {
      const on =
        !RUN.air &&
        !RUN.onBeast &&
        !RUN.lift &&
        w.floor(p.x, p.z, p.y + (this.aboard === c.k ? 0.3 : 0.1), false) > p.y - (this.aboard === c.k ? 0.4 : 0.15) &&
        w.top === h;
      /* whoever is on it already stays on, also on a slope */ if (on) this.aboard = c.k;
      else if (this.aboard === c.k) {
        if (!RUN.air) this.aboard = null;
        else {
          PL.copy(p).applyMatrix4(h.I);
          const b = (c.box = c.box || new THREE.Box3().setFromArray(c.h.w.tri));
          if (
            PL.x < b.min.x - 0.3 ||
            PL.x > b.max.x + 0.3 ||
            PL.z < b.min.z - 0.3 ||
            PL.z > b.max.z + 0.3 ||
            PL.y < b.min.y - 0.5
          )
            this.aboard = null;
        }
      }
    }
  },
  /* ---- what the others have to say: mostly about their own world, now and then a hint. The longer he has been at it without getting anywhere, the plainer the hint ---- */
  level() {
    const s = this.step;
    if (!s || !s.hints) return -1;
    const t = this.T < 75 ? 0 : this.T < 190 ? 1 : 2,
      h = this.heard;
    return clamp(Math.max(t, (h[s.id + 0] > 1) + 0, (h[s.id + 1] > 1) * 2), 0, s.hints.length - 1);
  },
  knows(k) {
    const s = this.step;
    return !!(s && s.hints) && (!s.who || s.who.includes(k) || s.who.every(w => w === RUN.who));
  },
  hint(k) {
    const s = this.step,
      n = this.level();
    if (n < 0) return null;
    if (!this.knows(k)) {
      const L = s.who.filter(w => w !== RUN.who && w !== k);
      return this.T > 75 && L.length
        ? [
            `Try ${FIGS[L[0]]}. ${['That one knows more than the rest of us.', 'I only work here.', 'They have been muttering about it all day.'][this.told++ % 3]}`
          ][0]
        : null;
    }
    const h = s.hints[n],
      v = typeof h === 'string' ? h : h[k] || h.all;
    this.heard[s.id + n] = (this.heard[s.id + n] || 0) + 1;
    if (!this.sides && v && /\b(front|back|far) (left|right)\b|\b(left|right)(-hand)? side\b/.test(v)) this.sides = 1;
    return v;
  },
  lines(k) {
    return [...((this.on.chat || {})[k] || []), ...(SET.chat[k] || [])];
  },
  talk(l) {
    const k = l.fig,
      n = (RUN.seen[k] = (RUN.seen[k] ?? -1) + 1),
      s = this.step;
    if (s && s.kind === 'talk' && s.with === k) {
      if (s.line) this.bubble(l, s.line);
      this.pass();
      return;
    }
    this.nextTalk = NOW + 18 + rnd() * 14;
    // the first thing somebody says may be about the secret, if it is theirs to tell. After that every third line, or every second one for somebody who is stuck
    const turn = n % 3 === 1 || (this.level() > 0 && n % 2 === 1),
      h = turn ? this.hint(k) : null;
    if (h) return this.bubble(l, h);
    const L = this.lines(k),
      c = (this.said = this.said || {}),
      i = (c[k + SET.id] = ((c[k + SET.id] ?? -1) + 1) % L.length);
    this.bubble(l, L[i]);
  },
  // a remark in passing, or two of them talking to each other
  chatter() {
    if (this.queue.length && (!RUN.bub || NOW - RUN.bub.t > Math.max(4.2, 1.5 + RUN.bub.s.length * 0.05))) {
      const [k, s] = this.queue.shift(),
        l = B.figOf(k);
      if (l && l !== RUN.me && Math.hypot(l.x - RUN.p.x, l.z - RUN.p.z) < 16) this.bubble(l, s);
      else this.queue = [];
      return;
    }
    if (NOW < this.nextTalk || RUN.bub || RUN.pickWho || RUN.lift || (RUN.msg && NOW - RUN.msgT < 7) || NOW - RUN.tip < 27)
      return;
    this.nextTalk = NOW + 24 + rnd() * 18;
    const p = RUN.p,
      L = B.loose.filter(
        l =>
          l.fig &&
          l !== RUN.me &&
          Math.hypot(l.x - p.x, l.z - p.z) < 13 &&
          Math.abs(l.y - p.y) < 4 &&
          (q => q[2] < 1 && q[0] > 40 && q[0] < W - 40)(project(l.x, l.y + 2, l.z))
      );
    if (!L.length) {
      this.nextTalk = NOW + 5;
      return;
    }
    const near = L.map(l => l.fig),
      T = (this.on.banter || []).filter((b, i) => i !== this.lastB && b.every(q => near.includes(q[0])));
    if (T.length && rnd() < 0.6) {
      const b = T[Math.floor(rnd() * T.length)];
      this.lastB = this.on.banter.indexOf(b);
      this.queue = b.slice();
      return;
    }
    const l = L[Math.floor(rnd() * L.length)],
      C = this.lines(l.fig),
      c = (this.said = this.said || {}),
      i = (c[l.fig + SET.id] = ((c[l.fig + SET.id] ?? -1) + 1) % C.length);
    this.bubble(l, C[i]);
  },
  /* ---- the cogs have a job in every set ---- */
  why() {
    const g = this.on && this.on.gears;
    return g ? g.why : null;
  },
  far() {
    return this.on && this.on.far ? this.on.far(this) || 0 : 0;
  },
  rack(i) {
    const g = this.on && this.on.gears;
    if (!g || !g.rack) return null;
    const n = SAVE.cogs.indexOf(i),
      r = g.rack(n, RUN.spots.length);
    if (!r) return null;
    const v = this.party ? 6 * Math.max(0, 1 - (NOW - this.party) / 12) : 0;
    this.spun = (this.spun || 0) + (n ? 0 : DT * (0.8 + v));
    return [r[0], r[1], r[2], r[4] || 0.8, QT.setFromEuler(EU.set(0, r[3] || 0, (n % 2 ? -1 : 1) * this.spun, 'YXZ')), 0, 0.12];
  },
  found(n, all) {
    const g = (this.on && this.on.gears) || {};
    if (n >= all) {
      this.party = NOW;
      SND.fanfare();
      RUN.tell(
        sayName(
          (typeof g.all === 'function' ? g.all(this) : g.all) ||
            'That is every cog in the place. The gearbox runs again, and so does the cocoa machine. Outstanding work.'
        )
      );
      buzz([30, 40, 30, 40, 90]);
      for (let k = 0; k < 7; k++)
        setTimeout(() => sparks(W * Math.random(), H * 0.35 * Math.random() + 60, 50, ['#fff', RED, GOLD], 380), k * 300);
      return;
    }
    const m = (g.marks || []).find(q => q[0] === n);
    if (m) {
      SND.link();
      RUN.tell(sayName(m[1]));
    }
  },
  /* ---- drawn over the picture ---- */
  hud() {
    const Q = this.on,
      s = this.step,
      n = Q.steps.length;
    if (!RUN.pickWho && !QUEST.away) {
      const x0 = 14 + 56 + 17;
      for (let i = 0; i < n; i++) {
        const on = this.S.did.includes(Q.steps[i].id),
          x = x0 + i * 14;
        dot(x, 74, 5.2, NAVY, 0.75);
        if (on) dot(x, 74, 4, GOLD);
        else ring(x, 74, 3.4, ICE, 1.4, 0, 6.3, 0.9);
      }
    }
    const T = NOW % 2.6;
    if (s && T < 1.1 && !RUN.pickWho)
      for (const q of this.points()) {
        const d = Math.hypot(q[0] - RUN.p.x, q[2] - RUN.p.z);
        if (d > 34 || d < 1.5) continue;
        const a = project(...q);
        if (a[2] > 1 || a[0] < 0 || a[0] > W || a[1] < 80 || a[1] > H - 20) continue;
        if (!this.sees(q)) continue;
        twinkle(a[0], a[1], (d < 16 ? 15 : 11) * Math.sin((T / 1.1) * Math.PI), T);
      }
    if (s && this.T > 40 && !RUN.pickWho && !RUN.ride)
      for (const l of B.loose)
        if (
          l.fig &&
          l !== RUN.me &&
          s.who &&
          this.knows(l.fig) &&
          !(this.heard[s.id + this.level()] > 0) &&
          !(RUN.bub && RUN.bub.l === l)
        ) {
          const d = Math.hypot(l.x - RUN.p.x, l.z - RUN.p.z);
          if (d > 40 || d < 3) continue;
          const a = project(l.x, l.y + 4.6, l.z);
          if (a[2] > 1 || a[0] < 20 || a[0] > W - 20 || a[1] < 90 || a[1] > H - 210) continue;
          const y = a[1] + Math.sin(NOW * 3) * 2;
          dot(a[0], y, 13, '#fff', 0.95);
          G2.fillStyle = '#fff';
          G2.beginPath();
          G2.moveTo(a[0] - 5, y + 10);
          G2.lineTo(a[0] + 5, y + 10);
          G2.lineTo(a[0], y + 19);
          G2.fill();
          for (let i = -1; i < 2; i++) dot(a[0] + i * 6, y, 2, RED);
        }
    if (this.show) {
      const t = NOW - this.show.t,
        k = ease(t / 0.5) * ease((6.5 - t) / 0.5),
        w = Math.min(420, W - 28),
        x = (W - w) / 2,
        y = wide ? H * 0.5 : H * 0.48;
      if (t > 6.6) {
        tro3.remove(this.show.o);
        this.show.o.free();
        this.show = null;
      } else {
        G2.globalAlpha = 1;
        plate(x, y, w, 78, '#0b2f7e', 0.94 * k, 14);
        text(Q.name, W / 2, y + 34, 27, { al: 'center', w: 700, a: k, max: w - 30, c: GOLD });
        text('Secret found. The trophy is on your kit shelf.', W / 2, y + 60, 18, { al: 'center', a: k, max: w - 24 });
      }
    }
  },
  sees(q) {
    const o = cam.position,
      d = V3(...q).sub(o),
      l = d.length(),
      c = (this.eyes = this.eyes || {}),
      k = q.join();
    if (c[k] && NOW - c[k][0] < 0.4) return c[k][1];
    const v = RUN.w.ray(o.clone(), d.multiplyScalar(1 / l), l, 0, RUN.gate > 0.5) > l - 1.6;
    c[k] = [NOW, v];
    return v;
  },
  // the trophy itself turns in the middle of the screen for a moment, and he can walk on meanwhile
  prize() {
    const s = this.show;
    if (!s) return;
    const t = NOW - s.t,
      k = back(clamp(t / 0.6)) * ease((6.5 - t) / 0.4);
    if (k <= 0) return;
    s.o.rotation.y = t * 1.6;
    s.o.scale.setScalar(Math.max(0.001, k));
    const keep = [cam.position.clone(), cam.quaternion.clone(), cam.fov, cam.near, cam.far];
    R3.clearDepth();
    frame(
      V3(0, 1.4, 0),
      0,
      0.22,
      1.9,
      wide ? [W / 2 - 110, H * 0.5 - 210, 220, 200] : [W / 2 - 110, H * 0.48 - 215, 220, 205],
      28
    );
    R3.render(tro3, cam);
    cam.clearViewOffset();
    cam.position.copy(keep[0]);
    cam.quaternion.copy(keep[1]);
    [cam.fov, cam.near, cam.far] = keep.slice(2);
    cam.aspect = W / H;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }
};
const tro3 = new THREE.Scene();
const twinkle = (x, y, r, t) => {
  if (r < 1) return;
  G2.save();
  G2.translate(x, y);
  G2.rotate(t * 0.6);
  G2.fillStyle = '#fff';
  G2.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      q = i % 2 ? r * 0.22 : r;
    i ? G2.lineTo(Math.cos(a) * q, Math.sin(a) * q) : G2.moveTo(q, 0);
  }
  G2.closePath();
  G2.fill();
  G2.strokeStyle = GOLD;
  G2.lineWidth = 1.2;
  G2.stroke();
  G2.restore();
};
const hourglass = g => {
  g.color('brown').cyl(0, 0, 0, 0.8, 0.8, 0.25, 12).cyl(0, 2.1, 0, 0.8, 0.8, 0.25, 12);
  for (let i = 0; i < 3; i++) g.cyl(Math.cos(i * 2.1) * 0.65, 0.25, Math.sin(i * 2.1) * 0.65, 0.08, 0.08, 1.85, 6);
  g.color('#ffe7a8').cyl(0, 0.25, 0, 0.5, 0.08, 0.95, 10).cyl(0, 1.2, 0, 0.08, 0.5, 0.9, 10);
};
/* ---- hooked in after every set's own play code, so it comes first ---- */
{
  const solid = RUN.solid,
    leave = RUN.leave,
    strip = RUN.strip,
    step = RUN.step,
    around = RUN.around,
    talk = RUN.talk,
    draw = RUN.draw,
    hud = RUN.hud,
    settle = RUN.settle,
    be = RUN.be;
  RUN.solid = function () {
    solid.call(this);
    QUEST.begin();
  };
  RUN.strip = function () {
    QUEST.end();
    return strip.call(this);
  };
  RUN.leave = function () {
    leave.call(this);
    QUEST.end();
    AREAS.pose(null);
  };
  RUN.step = function (dt) {
    if (!QUEST.on) return step.call(this, dt);
    QUEST.frame(dt);
    step.call(this, dt);
    if (this.idle < 25) QUEST.T += dt;
    QUEST.check(dt);
  };
  RUN.around = function () {
    const a = around.call(this);
    return QUEST.on && !this.lift && !this.ride && !this.fairRide && !QUEST.away ? QUEST.act(a) : a;
  };
  RUN.talk = function (l) {
    QUEST.on ? QUEST.talk(l) : talk.call(this, l);
  };
  RUN.settle = function () {
    if (QUEST.aboard && this.safe) {
      this.p.copy(this.safe);
      QUEST.aboard = null;
    }
    if (this.carry) QUEST.drop();
    return settle.call(this);
  };
  RUN.draw = function () {
    if (!QUEST.on) return draw.call(this);
    QUEST.chatter();
    if (!QUEST.nudged && !QUEST.S.won && NOW - this.t0 > 31 && !(this.msg && NOW - this.msgT < 6)) {
      QUEST.nudged = true;
      if (!QUEST.S.did.length) QUEST.tell(QUEST.on.nudge);
    } else if (QUEST.T > 300 && QUEST.step && QUEST.step.hints && !this.bub) {
      QUEST.T = 190;
      const h = QUEST.step.hints[1];
      QUEST.tell(typeof h === 'string' ? h : h.all);
    }
    draw.call(this);
    QUEST.prize();
  };
  RUN.hud = function () {
    hud.call(this);
    if (QUEST.on) QUEST.hud();
  };
}
