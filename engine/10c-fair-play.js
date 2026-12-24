/* ===== the carnival comes alive: the rides turn, people sit in them, and in play mode somebody can ride =====
   Everything here wraps the shared engine and steps aside at once when another set is on the bench */
for (const t of [
  'fairrim',
  'fairhoop',
  'fairspoke',
  'fairhub',
  'fairbar',
  'fairbulb',
  'fairstar',
  'fairtop',
  'fairposts',
  'fairtub',
  'fairrod',
  'fairsteed',
  'fairbasket',
  'fairropes',
  'fairburner',
  'fairband',
  'faircrown',
  'fairstring',
  'fairparty',
  'fairfinial',
  'fairfloss',
  'fairduck',
  'fairmoon'
])
  DECOR.add(t); // these move or are too small to bump into. FAIR.push looks after the ones that matter
const FAIR = {
  G: Array.from({ length: 16 }, M4),
  obs: [],
  home: false,
  tune: 0,
  bar: 0,
  tipped: false,
  on: () => SET.id === 'carnival',
  live: () => scene === 'play' || (scene === 'build' && (B.mode === 'free' || B.mode === 'finale')),
  seats: (() => {
    const W = FAIRW,
      L = [];
    for (let j = 0; j < 8; j++) {
      const [x, y] = W.hang(j);
      L.push({ kind: 'wheel', j, g: 2 + j, at: [x, W.y + y - 4.9, W.z], h: 0 });
    }
    for (let j = 0; j < 4; j++) {
      const [x, z, r] = W.steed(j),
        h = (r * Math.PI) / 2;
      L.push({ kind: 'steed', j, g: 11 + (j % 2), at: [x - Math.sin(h) * 0.55, 3.62, z - Math.cos(h) * 0.55], pole: [x, z], h });
    }
    L.push({ kind: 'balloon', j: 0, g: 15, at: [W.bx, 1.05, W.bz], h: 0 });
    return L;
  })(),
  pose() {
    SET.moves(this.G, { open: 0, cap: B.mv.cap, wake: 0, hit: 0 });
  },
  spot(s, v) {
    return v.set(...s.at).applyMatrix4(this.G[s.g]);
  },
  // one tick of the rides. call: the gondola somebody wants to leave, and the wheel fetches it down the short way round
  tick(dt, on, call = null) {
    const W = FAIRW;
    W.w = lerp(W.w, on ? 1 : 0, 1 - Math.exp(-dt * 1.3));
    if (!on && W.w < 0.004) W.w = 0;
    let v = 0.2 * W.w,
      d = 0;
    if (call) {
      d = wrapA((-call.j * Math.PI) / 4 - W.a);
      v = clamp(d * 2.2, -0.95, 0.95);
    }
    W.v = lerp(W.v, v, 1 - Math.exp(-dt * (call ? 5 : 2.5)));
    if (!on && !call && Math.abs(W.v) < 0.002) W.v = 0;
    W.a = wrapA(W.a + W.v * dt);
    this.dc = 0.45 * W.w * dt;
    W.c = wrapA(W.c + this.dc);
    return !!call && Math.abs(d) < 0.05;
  },
  rest(now) {
    const W = FAIRW;
    W.w = W.v = 0;
    if (now) {
      W.a = W.c = 0;
      return;
    }
    const k = Math.exp(-DT * 7);
    W.a *= k;
    W.c *= k;
    if (Math.abs(W.a) < 0.002) W.a = 0;
    if (Math.abs(W.c) < 0.002) W.c = 0;
  },
  // the seat somebody is in. home: the place is written down as if nothing had ever turned
  find(l, home) {
    let best = null,
      m = 9;
    const v = V3();
    for (const s of this.seats) {
      home ? v.set(...s.at) : this.spot(s, v);
      const d = Math.hypot(l.x - v.x, l.z - v.z);
      if (d < (s.kind === 'steed' ? 0.8 : 1.25) && Math.abs(l.y - v.y) < (home ? 0.5 : 1.3) && d < m) {
        const n = B.loose.filter(q => q !== l && q.seat === s).length;
        if (n >= (s.kind === 'steed' ? 1 : 2)) continue;
        m = d;
        best = s;
      }
    }
    return best;
  },
  riders(s) {
    return B.loose.filter(l => l.seat === s && !(scene === 'play' && l === RUN.me));
  },
  side(s, i, n) {
    return n > 1 && s.kind !== 'steed' ? (i - (n - 1) / 2) * 1.2 : 0;
  },
  // everybody who sits in something goes where it goes
  sit() {
    const v = V3();
    for (const s of this.seats) {
      const L = this.riders(s),
        me = scene === 'play' && RUN.fairRide && RUN.fairRide.s === s ? 1 : 0;
      if (!L.length) continue;
      this.spot(s, v);
      L.forEach((l, i) => {
        if (B.moving === l && B.dragged) {
          l.seat = null;
          return;
        }
        l.x = v.x + this.side(s, i + me, L.length + me);
        l.y = l.yv = v.y;
        l.z = v.z;
        if (s.kind === 'steed') {
          const t = this.dc / (Math.PI / 4);
          l.r += t;
          l.rv += t;
          if (l.r0 != null) l.r0 += t;
        }
      });
    }
  },
  // what a runner can walk into: gondolas near the ground, the steeds, and the basket
  walls() {
    const O = this.obs,
      v = V3();
    O.length = 0;
    for (const s of this.seats) {
      if (s.kind === 'steed') {
        v.set(s.pole[0], 1.8, s.pole[1]).applyMatrix4(this.G[s.g]);
        O.push([v.x, v.z, 0.55, 0, 1.2, 3.7]);
        continue;
      }
      this.spot(s, v);
      if (v.y < 7)
        O.push([
          v.x,
          v.z,
          1.3,
          1.3,
          s.kind === 'wheel' && v.y < 4.4 ? -1 : v.y - 0.3,
          v.y + 1.3,
          s
        ]); /* a low gondola pushes from the side, never from above */
    }
    {
      const b = B.beast;
      if (b && !b.fly) {
        const a = (b.rv * Math.PI) / 4;
        for (const k of [-1.25, 0, 1.2]) O.push([b.x + Math.sin(a) * k, b.z + Math.cos(a) * k, 0.9, 0, b.yv, b.yv + 3.5]);
      }
    }
    if (this.shelves) O.push([13.85, -1.6, 0.65, 2.7, 2.6, 5.3, null, 1]);
  }, // nobody walks in between the llama's legs, and up inside him
  push(p, y) {
    let hit = false;
    for (const [x, z, hw, hd, y0, y1, , out] of this.obs) {
      if (y > y1 - 0.35 || y + 2.4 < y0) continue;
      const ex = p.x - x,
        ez = p.z - z;
      if (out && Math.abs(ex) < hw - 0.2 && Math.abs(ez) < hd - 0.2) continue;
      /* put there in free building: let him climb down */ if (!hd) {
        const d = Math.hypot(ex, ez),
          R = hw + 0.45;
        if (d >= R - 0.003) continue;
        const k = d > 1e-3 ? (R - d) / d : 0;
        p.x += k ? ex * k : R;
        p.z += ez * k;
        hit = true;
        continue;
      }
      const ox = Math.max(Math.abs(ex) - hw, 0) * Math.sign(ex),
        oz = Math.max(Math.abs(ez) - hd, 0) * Math.sign(ez),
        d = Math.hypot(ox, oz),
        R = 0.55;
      if (d > R - 0.003) continue;
      hit = true;
      if (d > 1e-4) {
        p.x += (ox / d) * (R - d);
        p.z += (oz / d) * (R - d);
      } else {
        const a = hw + R - Math.abs(ex),
          b = hd + R - Math.abs(ez);
        if (a < b) p.x += (ex < 0 ? -1 : 1) * a;
        else p.z += (ez < 0 ? -1 : 1) * b;
      }
    }
    return hit;
  },
  // an organ waltz of our own, one bar at a time, while the rides turn. Quieter from far away
  WALTZ: [
    [67, 71, 74],
    [79, 74, 71],
    [72, 76, 79],
    [84, 79, 76],
    [78, 81, 78],
    [74, 72, 69],
    [71, 74, 79],
    [74, -80, -80],
    [76, 79, 83],
    [81, 79, 76],
    [72, 76, 84],
    [83, 79, 76],
    [74, 78, 81],
    [84, 81, 78],
    [79, 83, 86],
    [79, -80, -80]
  ],
  CHORD: [
    [43, 59],
    [43, 62],
    [48, 64],
    [48, 60],
    [50, 66],
    [50, 60],
    [43, 59],
    [43, 62],
    [40, 59],
    [40, 64],
    [48, 64],
    [48, 60],
    [50, 66],
    [50, 60],
    [43, 62],
    [43, 59]
  ],
  organ() {
    const go = this.on() && this.live() && FAIRW.w > 0.3;
    if (go !== !!this.playing) {
      this.playing = go;
      fairMusic.call(SND, !go && this.asked);
      this.bar = 0;
    }
    if (!go || (typeof document !== 'undefined' && document.hidden)) return;
    let v = 0.045;
    if (scene === 'play') {
      const p = RUN.p;
      v *= clamp(1.25 - Math.min(Math.hypot(p.x - FAIRW.cx, p.z - FAIRW.cz), Math.hypot(p.x, p.z - FAIRW.z)) / 34, 0.12, 1);
    }
    const i = this.bar++ % 16,
      [b, c] = this.CHORD[i];
    SND.reed(this.WALTZ[i], v, 0.3);
    SND.reed([b, -80, -80], v * 1.3, 0.3);
    SND.reed([-80, c, c], v * 0.55, 0.3);
  }
};
const fairMusic = SND.music;
SND.music = function (on) {
  FAIR.asked = on;
  if (FAIR.tune) {
    clearInterval(FAIR.tune);
    FAIR.tune = 0;
  }
  FAIR.playing = false;
  fairMusic.call(SND, on);
  if (on) FAIR.tune = setInterval(() => FAIR.organ(), 900);
};
Object.assign(SND, {
  fairstart() {
    SND.relay(1);
    SND.reed([55, 59, 62, 67, 71, 74], 0.09, 0.09);
  },
  fairstop() {
    SND.relay(0);
    SND.reed([74, 71, 67, 62, 59, 55], 0.08, 0.12);
  },
  fairhum() {
    SND.reed([57, 60, 59], 0.16, 0.22);
    SND.reed([-80, 45, 47], 0.12, 0.22);
  }
});
beforeSet.push(() => {
  FAIR.rest(true);
  if (typeof RUN !== 'undefined') RUN.fairRide = null;
});

/* ---- on the bench: the rides run in free building, and a figure dropped into a gondola goes along ---- */
{
  const draw = B.draw,
    keep = B.keepLoose,
    make = B.makeLoose,
    home = B.freeHome;
  B.draw = function () {
    if (FAIR.on()) {
      const m = this.mode;
      if (m === 'free' || m === 'finale') FAIR.tick(DT, this.mv.open > 0.35);
      else if (m !== 'run') FAIR.rest(m !== 'jump');
      FAIR.pose();
      if (m === 'free') FAIR.sit();
    }
    return draw.call(this);
  };
  const asHome = f =>
    function (...a) {
      if (!FAIR.on()) return f.apply(this, a);
      FAIR.home = true;
      try {
        return f.apply(this, a);
      } finally {
        FAIR.home = false;
      }
    };
  B.makeLoose = asHome(make);
  B.freeHome = asHome(home);
  B.keepLoose = function (l) {
    if (!FAIR.on() || !l.fig) return keep.call(this, l);
    if (!FAIR.home) FAIR.pose();
    const s = (l.seat = FAIR.find(l, FAIR.home));
    if (!s) return keep.call(this, l);
    const { x, y, z, r } = l;
    [l.x, l.y, l.z] = s.at;
    if (s.kind === 'steed' && !FAIR.home) l.r = Math.round(r - FAIRW.c / (Math.PI / 4));
    keep.call(this, l);
    if (!FAIR.home) Object.assign(l, { x, y, z, r });
    else if (s.kind === 'steed') {
      l.r += FAIRW.c / (Math.PI / 4);
      l.rv = l.r;
    }
  };
}

/* ---- in play mode ---- */
{
  const { around, step, boxPush, solid, be, settle, jump, pull, swing, sting, draw, leave, unstick } = RUN;
  const only = (mine, theirs) =>
    function (...a) {
      return FAIR.on() ? mine.apply(this, a) : theirs.apply(this, a);
    };
  const HOP = {
    wheel: ['Ride', 'You are in. It goes round until you say stop. Press Step off whenever you like.'],
    steed: ['Ride', 'Hold the pole. It will not go faster if you say giddy up. I have tried.'],
    balloon: ['Go up', 'Up we go. Look around. The rope is very long and I tied it myself.']
  };
  Object.assign(RUN, {
    boxPush(p, y) {
      const a = boxPush.call(this, p, y);
      return FAIR.on() ? FAIR.push(p, y) || a : a;
    },
    solid() {
      solid.call(this);
      if (FAIR.on()) {
        this.open = this.swung = 1;
        FAIR.tipped = false;
        FAIR.shelves = !B.loose.some(l => /^fairshelf/.test(l.pieces[0].t));
        /* the prizes on the duck stall are out of reach, as Juniper says. Between the shelves nobody fits */ this.fairRide =
          null;
        this.brolly = false;
        FAIR.pose();
        FAIR.walls();
      }
    },
    swing: only(function (dt) {
      this.swung = clamp(this.swung + (this.open ? dt : -dt) / 1.2);
    }, swing),
    pull: only(function () {
      this.open = 1 - this.open;
      SND[this.open ? 'fairstart' : 'fairstop']();
      buzz([15, 30, 15]);
      this.tell(
        this.open
          ? 'Rides running. Please wave at anyone going past.'
          : 'Rides stopped. If you are up there, press Step off and I will bring you down.'
      );
    }, pull),
    // Crumpet does not sting. He hums
    sting: only(function () {
      this.stung = NOW;
      B.mv.hit = 1;
      SND.fairhum();
      buzz(20);
      const b = B.beast,
        q = project(b.x, b.y + 5.5, b.z + 1.6);
      sparks(q[0], q[1], 18, ['#ff86b8', '#fff', GOLD], 160);
      this.hums = ((this.hums ?? -1) + 1) % 4;
      this.tell(
        [
          'He hummed at you. That is llama for hello.',
          'He likes you. He also likes your hat. Watch your hat.',
          'Pat him on the neck. The other end has opinions.',
          'He is wearing a blanket and holding balloons. He has never been happier.'
        ][this.hums]
      );
    }, sting),
    be(k) {
      be.call(this, k);
      if (!FAIR.on()) return;
      this.brolly = false;
      FAIR.pose();
      const s = this.me.seat;
      this.me.seat = null;
      if (s) {
        this.fairRide = { s, k: 1, from: this.p.toArray(), up: s.kind === 'balloon' };
        if (s.kind === 'steed') this.h = s.h + FAIRW.c;
      }
    },
    // whoever is on a ride stays on it when somebody else takes over
    settle() {
      const r = this.fairRide,
        l = B.figOf(this.who);
      if (!FAIR.on() || !l) return settle.call(this);
      this.fairRide = null;
      if (this.brolly) {
        this.brolly = false;
        this.p.y = Math.max(-0.1, this.w.floor(this.p.x, this.p.z, this.p.y + 0.1, false));
      }
      if (!r) return settle.call(this);
      const was = this.lift;
      this.lift = {};
      settle.call(this);
      this.lift = was;
      FAIR.pose();
      const v = FAIR.spot(r.s, V3());
      l.x = v.x;
      l.y = l.yv = v.y;
      l.z = v.z;
      l.r = l.rv = Math.round(this.h / (Math.PI / 4));
      l.pose = 0;
      B.keepLoose(l);
      if (!l.seat) {
        const c = this.fairExit(r.s);
        l.x = c[0];
        l.y = l.yv = c[1];
        l.z = c[2];
        B.keepLoose(l);
      }
    },
    leave() {
      leave.call(this);
      this.fairRide = null;
      if (this.shade) {
        main3.remove(this.shade);
        this.shade.free();
        this.shade = null;
      }
    },
    // is there something here to get into?
    fairNear() {
      const p = this.p,
        v = V3();
      let best = null,
        m = 1e9;
      if (this.air > 0.3) return null;
      if (Math.abs(p.x) < 6 && p.z > -14.6 && p.z < -3.9 && p.y > 0.3 && p.y < 2.4) {
        for (const s of FAIR.seats)
          if (s.kind === 'wheel') {
            FAIR.spot(s, v);
            const n = FAIR.riders(s).length,
              d = v.y - 1.3 + Math.abs(v.x - p.x) * 0.15 + n * 0.8;
            if (n < 2 && v.y < 4.4 && d < m) {
              m = d;
              best = s;
            }
          }
        return best;
      }
      for (const s of FAIR.seats)
        if (s.kind === 'steed' && Math.abs(p.y - 1) < 0.9 && !FAIR.riders(s).length) {
          FAIR.spot(s, v);
          const d = Math.hypot(v.x - p.x, v.z - p.z);
          if (d < 2 && d < m) {
            m = d;
            best = s;
          }
        }
      if (best) return best;
      const b = FAIR.seats[12];
      return Math.hypot(p.x - b.at[0], p.z - b.at[2]) < 3.7 && p.y < 2.5 && B.mv.cap < 0.05 && FAIR.riders(b).length < 2
        ? b
        : null;
    },
    fairBoard(s) {
      this.fairRide = { s, k: 0, from: this.p.toArray(), up: true };
      this.v.set(0, 0, 0);
      this.stuck = null;
      this.brolly = false;
      SND.lift();
      SND.relay(s.j);
      buzz(12);
      if (s.kind === 'balloon') SND.swoosh();
      this.said = this.said || {};
      if (!this.said[s.kind]) {
        this.said[s.kind] = 1;
        this.tell(HOP[s.kind][1]);
      }
    },
    // a clear spot beside the ride
    fairExit(s) {
      const p = this.p,
        C =
          s.kind === 'wheel'
            ? [0, 1.6, -1.6, 3, -3].map(x => [clamp(p.x + x, -4.4, 4.4), 1.2, -7.4])
            : s.kind === 'steed'
              ? [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.2, -2.2, 3].map(a => {
                  const t = Math.atan2(p.x - FAIRW.cx, p.z - FAIRW.cz) + a;
                  return [FAIRW.cx + Math.sin(t) * 6.3, 0.4, FAIRW.cz + Math.cos(t) * 6.3];
                })
              : [
                  [2.6, -2.2],
                  [0, -2.9],
                  [2.9, 0],
                  [-2.6, -2.2],
                  [2.4, 2.4]
                ].map(([x, z]) => [FAIRW.bx + x, 0.4, FAIRW.bz + z]);
      for (const c of C) {
        const y = this.w.floor(c[0], c[2], c[1] + 1, false),
          q = V3(c[0], y, c[2]);
        if (
          y > -0.2 &&
          this.fits(...q.toArray()) &&
          !B.loose.some(l => l.fig && l !== this.me && Math.hypot(l.x - q.x, l.z - q.z) < 1.2 && Math.abs(l.y - y) < 2)
        )
          return q.toArray();
      }
      return [0, 0.8, -3.2];
    },
    fairOff() {
      const r = this.fairRide;
      if (!r || r.k < 1) return;
      if (r.s.kind === 'wheel') {
        if (!r.call) {
          r.call = true;
          if (FAIR.spot(r.s, V3()).y > 2.6) {
            this.tell('Bringing you down. Hold on to your hat.');
            SND.link();
          }
        }
      } else if (r.s.kind === 'balloon') {
        if (r.up) {
          r.up = false;
          this.tell('Going down. Gently, he says.');
          SND.swoosh();
        }
      } else this.fairOut();
    },
    fairOut() {
      const r = this.fairRide,
        to = this.fairExit(r.s);
      this.fairRide = null;
      this.lift = { to, from: this.p.toArray(), t: 0, d: 0.55, up: 1.4 };
      this.v.set(0, 0, 0);
      this.safe.set(...to);
      SND.lift();
    },
    // jumping out half way. Juniper planned for this
    fairLeap() {
      const r = this.fairRide;
      if (r.k < 1) return;
      const s = r.s;
      if (this.p.y < 4) {
        if (s.kind === 'wheel' && FAIR.spot(s, V3()).y > 2.4) r.call = true;
        else if (s.kind === 'balloon' && B.mv.cap > 0.02) r.up = false;
        else this.fairOut();
        return;
      }
      this.fairRide = null;
      this.brolly = true;
      const f = s.kind === 'balloon' ? this.yaw + Math.PI : 0;
      this.v.set(Math.sin(f) * 8, 8, Math.cos(f) * 8);
      this.push = NOW;
      this.jumps = 2;
      this.air = 0.2;
      this.stuck = null;
      SND.swoosh();
      buzz(20);
      if (!(this.said || {}).leap) {
        this.said = { ...this.said, leap: 1 };
        this.tell('I thought somebody might do that. Umbrella. You are welcome.');
      }
    },
    jump() {
      if (FAIR.on() && this.fairRide) return this.fairLeap();
      return jump.call(this);
    },
    unstick() {
      if (FAIR.on()) this.brolly = false;
      return unstick.call(this);
    },
    around() {
      if (!FAIR.on()) return around.call(this);
      const r = this.fairRide;
      if (this.lift) return null;
      if (r)
        return r.k < 1 || r.call || (r.s.kind === 'balloon' && !r.up)
          ? null
          : { label: r.s.kind === 'balloon' ? 'Go down' : 'Step off', fn: () => this.fairOff() };
      const l = SET.lever;
      if (Math.hypot(this.p.x - l.at[0], this.p.z - l.at[2]) >= 2.6) {
        const s = this.fairNear();
        if (s) return { label: HOP[s.kind][0], fn: () => this.fairBoard(s) };
      }
      return around.call(this);
    },
    step(dt) {
      if (!FAIR.on()) return step.call(this, dt);
      const r = this.fairRide,
        p = this.p,
        m = B.mv;
      const down = FAIR.tick(dt, this.swung > 0.5, r && r.call ? r.s : null);
      const go = r && r.s.kind === 'balloon' && r.k >= 1 && r.up ? 1 : 0;
      m.cap = clamp(m.cap + clamp((go - m.cap) * 1.2, -0.24, 0.24) * dt + (go ? 0.012 : -0.012) * dt, 0, 1);
      FAIR.pose();
      FAIR.walls();
      FAIR.sit();
      if (r) {
        this.swing(dt);
        const v = FAIR.spot(r.s, V3()),
          n = FAIR.riders(r.s).length;
        v.x += FAIR.side(r.s, 0, n + 1);
        r.k = Math.min(1, r.k + dt / 0.5);
        const k = ease(r.k);
        p.set(lerp(r.from[0], v.x, k), lerp(r.from[1], v.y, k) + Math.sin(Math.PI * k) * 1.5, lerp(r.from[2], v.z, k));
        this.v.set(0, 0, 0);
        this.air = this.jumps = this.sp = 0;
        this.stuck = null;
        this.onBeast = false;
        let mx = 0;
        const K = this.keys;
        if (this.stick) mx = this.stick.dx;
        if (K.has('a') || K.has('arrowleft')) mx -= 1;
        if (K.has('d') || K.has('arrowright')) mx += 1;
        if (Math.abs(mx) > 0.12) this.yaw -= clamp(mx, -1, 1) * dt * 1.7;
        if (r.s.kind === 'steed') {
          const h = r.s.h + FAIRW.c;
          this.h += wrapA(h - this.h) * (1 - Math.exp(-dt * 9));
          this.yaw += FAIR.dc;
        } else this.h += wrapA(this.yaw + Math.PI - this.h) * (1 - Math.exp(-dt * 4));
        this.idle += dt;
        if (r.k >= 1 && down) this.fairOut();
        else if (r.k >= 1 && r.s.kind === 'balloon' && !r.up && m.cap <= 0.001) this.fairOut();
        return;
      }
      // the carousel floor takes whoever stands on it along
      if (!this.air && !this.lift && Math.abs(p.y - 1.2) < 0.12) {
        const x = p.x - FAIRW.cx,
          z = p.z - FAIRW.cz;
        if (Math.hypot(x, z) < 4.75 && Math.hypot(x, z) > 1) {
          const c = Math.cos(FAIR.dc),
            s = Math.sin(FAIR.dc);
          p.x = FAIRW.cx + x * c + z * s;
          p.z = FAIRW.cz + z * c - x * s;
          this.h += FAIR.dc;
          this.yaw += FAIR.dc;
        }
      }
      if (this.brolly) this.v.y = Math.max(this.v.y, -3.6 + 30 * dt);
      step.call(this, dt);
      if (this.brolly && (!this.air || this.lift)) {
        this.brolly = false;
        SND.link();
      }
      if (this.brolly) {
        if (!this.shade) {
          const g = new Geo();
          g.at();
          g.color('red');
          SHAPE.fairbrolly(g);
          this.shade = thing(g, { uLA: 0.6 });
          main3.add(this.shade);
        }
        this.shade.position.set(p.x + Math.cos(this.h) * 0.8, p.y + 4.1, p.z - Math.sin(this.h) * 0.8);
        this.shade.rotation.set(Math.sin(NOW * 3) * 0.08, NOW * 0.6, 0);
      }
      if (this.shade) this.shade.visible = !!this.brolly;
    },
    draw() {
      if (!FAIR.on()) return draw.call(this);
      if (!FAIR.tipped && NOW - this.tip > 15 && !(this.msg && NOW - this.msgT < 5)) {
        FAIR.tipped = true;
        this.tell(SET.lever.tip);
      }
      const d = this.dist;
      this.fairFar = lerp(
        this.fairFar || 0,
        this.fairRide && this.fairRide.s.kind !== 'steed' ? 4.5 : this.brolly ? 3 : 0,
        1 - Math.exp(-DT * 2.5)
      );
      this.dist += this.fairFar;
      try {
        return draw.call(this);
      } finally {
        this.dist = d;
      }
    }
  });
}
