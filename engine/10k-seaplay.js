/* ===== the Deep End comes alive: a submarine to pilot, a squid that swims about, fish and bubbles =====
   Everything here wraps the shared engine and steps aside at once when another set is on the bench. All new names start with sea */
for (const t of [
  'seakelp',
  'seawhelk',
  'seastar',
  'seamush',
  'seafish',
  'seajelly',
  'sealid',
  'seaskid',
  'seabelly',
  'seaflank',
  'seastern',
  'seanose',
  'seatail',
  'seaduct',
  'seaprop',
  'seafin',
  'searim',
  'seadash',
  'seabub',
  'seahead',
  'seatoot',
  'seaeye',
  'seaface',
  'seaball',
  'seacollar',
  'seamantle',
  'seaflap',
  'seaarm',
  'seafeeler',
  'seabow',
  'seaplaque'
])
  DECOR.add(t);
const SEA = {
  on: () => SET.id === 'undersealab',
  old: {},
  far: 54,
  top: 25,
  dock: [SEAW.sx, SEAW.sy, SEAW.sz, 0],
  // both swimmers are a few round balls: [side, up, forward, radius] from their middle. Nothing with a corner, so nothing can catch
  sub: [
    [0, 0, 0, 2.4],
    [0, -0.1, 2.2, 1.7],
    [0, 0, -2.7, 1.6],
    [0, 1.9, 0.5, 1.3]
  ],
  squid: [
    [0, 1.9, 0, 1.95],
    [0, -0.3, 0, 1.75],
    [0, 4.4, 0, 1.4]
  ],
  haze: V3(...hex('#3fb4c8')),
  sky: ['#0f6fa6', '#5fd3d3'],
  plain: null,
  moods: [null, ['#ffb52e', '#f07f22'], ['#3fcbb2', '#1c7fa8'], ['#a4d84a', '#3f9d52']]
};
const seaV = V3(),
  seaW = V3(),
  seaQ = V3(),
  seaTurn = (x, z, h) => {
    const c = Math.cos(h),
      s = Math.sin(h);
    return [x * c + z * s, z * c - x * s];
  }; // from its own directions to the world's
const seaOn = (o, name, f) => {
  const was = (SEA.old[name] = o[name]);
  o[name] = function (...a) {
    return SEA.on() ? f.apply(this, a) : was.apply(this, a);
  };
};
Object.assign(SND, {
  seablub(n = 3, v = 0.1) {
    if (!this.tone) return this.lift();
    for (let i = 0; i < n; i++) {
      const f = 260 + Math.random() * 420;
      this.tone(f, 0.09, 'sine', v, i * 0.07 + Math.random() * 0.04, f * 2.1);
    }
  },
  seasquid() {
    if (!this.tone) return this.reed([70, 77, 74, 82], 0.08, 0.1);
    [70, 77, 74, 82, 79].forEach((n, i) => {
      const f = 440 * Math.pow(2, (n - 69) / 12);
      this.tone(f, 0.16, 'sine', 0.14, i * 0.1, f * 1.25);
      this.tone(f * 2, 0.1, 'triangle', 0.03, i * 0.1 + 0.03, f * 2.6);
    });
    this.seablub(3, 0.06);
  },
  seahorn() {
    if (!this.tone) return this.reed([50, 50], 0.16, 0.16);
    for (const [w, d] of [
      [0, 0.16],
      [0.22, 0.34]
    ])
      for (const f of [147, 185, 220]) this.tone(f, d, 'sawtooth', 0.07, w, f * 0.97);
    this.seablub(9, 0.08);
  },
  seahiss() {
    this.noise ? this.noise(0.7, 2600, 0.8, 0.2, 0, 900) : this.swoosh();
  }
});

/* ---- on the bench: the squid and the submarine can both be picked up. Whichever was touched last is "the creature" ---- */
const seaPark = G => {
  const T = typeof B === 'object' && B.seaTwo;
  if (T)
    for (const l of T)
      if (l !== B.beast) {
        const d = SEABEASTS[l.sea],
          m = M4()
            .makeRotationY((l.rv * Math.PI) / 4)
            .setPosition(l.x, l.yv, l.z)
            .multiply(M4().makeTranslation(-d.at[0], -d.at[1], -d.at[2]));
        for (const g of d.groups) G[g].premultiply(m);
      }
};
{
  const { free, unfree, freeDown, freeDraw } = B;
  B.free = function () {
    this.seaTwo = null;
    if (!SEA.on()) return free.call(this);
    this.beast = null;
    free.call(this);
    const v = Array.isArray(SAVE.free.seasub) ? SAVE.free.seasub : [...SEABEASTS.sub.at, 0];
    this.beast.sea = 'squid';
    this.seaTwo = [
      this.beast,
      {
        id: 'seasub',
        sea: 'sub',
        beast: true,
        pieces: [],
        x: +v[0],
        y: +v[1],
        z: +v[2],
        r: v[3] | 0,
        pose: 0,
        rv: v[3] | 0,
        yv: +v[1]
      }
    ];
  };
  B.unfree = function () {
    unfree.call(this);
    this.seaTwo = null;
  };
  B.freeDown = function (x, y) {
    if (this.seaTwo) {
      const h = this.hit(rayAt(x, y)),
        p = h && h.ref,
        l = p && !p.id && this.seaTwo.find(q => SEABEASTS[q.sea].groups.includes(p.g));
      if (l && l !== this.beast) {
        this.beast = l;
        this.parts = false;
      }
    }
    return freeDown.call(this, x, y);
  };
  B.freeDraw = function () {
    if (this.seaTwo) {
      const K = 1 - Math.exp(-DT * 14);
      if (!this.pick && !this.moving) this.beast = this.seaTwo[0];
      for (const l of this.seaTwo)
        if (l !== this.beast) {
          l.rv = lerp(l.rv, l.r, K);
          l.yv = lerp(l.yv, l.y, K);
        }
      if (scene === 'play') RUN.seaDraw();
    }
    freeDraw.call(this);
  };
}

/* ---- play mode: setting up and clearing away ---- */
Object.assign(RUN, {
  seaClear() {
    for (const o of this.seaThings || []) {
      main3.remove(o);
      o.free();
    }
    for (const b of this.seaShoal || []) {
      main3.remove(b.o);
      b.free();
    }
    for (const i of this.seaHid || []) hidePiece(i, false);
    this.seaThings = this.seaShoal = this.seaHid = null;
    this.seaSub = this.seaPet = this.seaLid = this.seaCone = null;
    this.seaIn = false;
  },
  seaSet() {
    this.seaClear();
    this.seaHid = [];
    this.seaThings = [];
    const off = new Set(),
      W = SEAW,
      T = B.seaTwo || [];
    B.loose.forEach(l => l.pieces.forEach(p => off.add(p.i)));
    const cut = (want, O, grp) => {
      const g = new Geo();
      let n = 0;
      for (const p of KIT)
        if (want(p) && !off.has(p.i)) {
          g.grp = grp(p);
          g.at(p.x - O[0], p.y - O[1], p.z - O[2], (p.r * Math.PI) / 2);
          drawPiece(g, p);
          hidePiece(p.i, true);
          this.seaHid.push(p.i);
          n++;
        }
      if (!n) return null;
      const o = thing(g, { uLA: 0.6 });
      o.matrixAutoUpdate = false;
      main3.add(o);
      this.seaThings.push(o);
      return o;
    };
    const sub = cut(
        p => p.g === 3 || p.g === 4,
        [W.sx, W.sy, W.sz],
        p => (p.g === 4 ? 1 : 0)
      ),
      pet = cut(
        p => p.g > 4 && p.g < 8,
        [W.qx, 2.3, W.qz],
        p => (p.t === 'seaarm' ? 1 + p.a[0] : p.t === 'seafeeler' ? (p.a[0] < 0 ? 3 : 4) : 0)
      ),
      l = T[1],
      k = T[0],
      base = { vx: 0, vy: 0, vz: 0, deep: 0, still: 0 };
    if (sub && l) {
      this.seaSub = {
        ...base,
        o: sub,
        x: l.x,
        y: l.y - 1.2 + W.sy,
        z: l.z,
        hd: (l.r * Math.PI) / 4,
        pit: 0,
        rol: 0,
        spin: 0,
        lamp: true,
        fly: null,
        rest: false,
        wt: 0
      };
      const g = new Geo();
      g.at(0, 1.35, 2.4, 0, Math.PI / 2 + 0.1);
      g.color('white').cyl(0, 0, 0, 0.5, 4, 15, 18, false);
      const o = (this.seaCone = thing(g, { uMode: 2, uAlpha: 0.13, uLA: 0, uTint: V3(1, 0.95, 0.7) }, { clear: true }));
      o.matrixAutoUpdate = false;
      o.visible = false;
      o.renderOrder = 9;
      main3.add(o);
      this.seaThings.push(o);
    }
    if (pet && k) {
      const a = pet.solid.geometry.attributes.aC,
        home = a.array.slice(),
        near = (i, c) => Math.abs(home[i] - c[0]) + Math.abs(home[i + 1] - c[1]) + Math.abs(home[i + 2] - c[2]) < 0.02,
        I = hex(COL.seaInk),
        J = hex(COL.seaInk2);
      const coats = SEA.moods.map(m => {
        if (!m) return home;
        const c = home.slice(),
          M = m.map(hex);
        for (let i = 0; i < c.length; i += 3) {
          const q = near(i, I) ? M[0] : near(i, J) ? M[1] : null;
          if (q) c.set(q, i);
        }
        return c;
      });
      this.seaPet = {
        ...base,
        o: pet,
        x: k.x,
        y: k.y + 1.9,
        z: k.z,
        hd: (k.r * Math.PI) / 4,
        coats,
        coat: a,
        mood: 0,
        was: home,
        moodT: 9,
        ph: 0,
        sp: 0,
        wait: NOW + 9,
        step: null,
        goal: null,
        pal: -9,
        loop: 9,
        spin: 0,
        over: 0,
        hi: 0,
        sit: k.y + 4.6
      };
    }
    const lid = cut(
      p => p.t === 'sealid',
      [W.lidx, 1.7, W.lidz - 0.85],
      () => 0
    );
    if (lid) this.seaLid = { o: lid, k: 0, open: 0 };
    cut(
      p => p.t === 'seafish' || p.t === 'seajelly',
      [0, 0, 0],
      () => 7
    );
    if (this.seaThings.length) {
      const f = this.seaThings[this.seaThings.length - 1];
      if (f !== lid && f !== pet && f !== sub && f !== this.seaCone) f.visible = false;
    } // the fish leave their stands
    this.seaShoal = [
      ['seafry', 'seaCor2', 9],
      ['seafry', 'seaBlue', 7],
      ['seafry', 'red', 6],
      ['seafry', 'gold', 7],
      ['seajel', 'seaCor4', 4],
      ['seablob', '#c9f0f7', 46]
    ].map(([t, c, n]) => {
      const b = new Batch({ key: t + c, t, a: [], c }, n, { uLA: t === 'seablob' ? 0.25 : 0.5 });
      b.max = n;
      b.kind = t;
      main3.add(b.o);
      return b;
    });
    this.seaAir = [];
  },
  /* ---- pushing a ball out of walls, floors and people, in every direction ---- */
  seaBall(v, r) {
    const open = this.gate > 0.5;
    let hit = false;
    for (const h of this.w.parts) {
      const w = h.w,
        T = w.tri,
        N = w.nor,
        P = seaW.copy(v);
      if (h.on) P.applyMatrix4(h.I);
      let mine = false;
      w.near(P.x - r, P.z - r, P.x + r, P.z + r, i => {
        if (open && w.fl[i] & 2) return;
        const k = i * 9,
          y0 = T[k + 1],
          y1 = T[k + 4],
          y2 = T[k + 7];
        if ((y0 < P.y - r && y1 < P.y - r && y2 < P.y - r) || (y0 > P.y + r && y1 > P.y + r && y2 > P.y + r)) return;
        const side = (P.x - T[k]) * N[i * 3] + (P.y - y0) * N[i * 3 + 1] + (P.z - T[k + 2]) * N[i * 3 + 2];
        if (side > r || side < -r) return;
        TRI.a.fromArray(T, k);
        TRI.b.fromArray(T, k + 3);
        TRI.c.fromArray(T, k + 6);
        TRI.closestPointToPoint(P, QC);
        const x = P.x - QC.x,
          y = P.y - QC.y,
          z = P.z - QC.z,
          d = Math.hypot(x, y, z);
        if (d >= r) return;
        mine = true;
        if (d > 1e-4) {
          const m = (r - d) / d;
          P.x += x * m;
          P.y += y * m;
          P.z += z * m;
        } else {
          P.x += N[i * 3] * r;
          P.y += N[i * 3 + 1] * r;
          P.z += N[i * 3 + 2] * r;
        }
      });
      if (mine) {
        if (h.on) P.applyMatrix4(h.M);
        v.copy(P);
        hit = true;
      }
    }
    return hit;
  },
  seaFolk(v, r) {
    let hit = false;
    for (const l of B.loose)
      if (l.fig && l !== this.me) {
        const x = v.x - l.x,
          z = v.z - l.z,
          R = r + 0.55;
        if (x * x + z * z > R * R) continue;
        const y = v.y - clamp(v.y, l.y + 0.5, l.y + 2.5),
          d = Math.hypot(x, y, z);
        if (d >= R || d < 1e-3) continue;
        const m = (R - d) / d;
        v.x += x * m;
        v.y += y * m;
        v.z += z * m;
        hit = true;
      }
    return hit;
  },
  // put it somewhere it fits, as near as possible. Answers how deep it is still in something
  seaFit(s, L, folk) {
    for (let n = 0; n < 6; n++) {
      let any = false;
      for (const b of L) {
        const c = Math.cos(s.hd),
          q = Math.sin(s.hd),
          X = s.x + b[2] * q,
          Y = s.y + b[1],
          Z = s.z + b[2] * c,
          v = seaV.set(X, Y, Z);
        let hit = this.seaBall(v, b[3]);
        if (folk && this.seaFolk(v, b[3])) hit = true;
        if (!hit) continue;
        const x = v.x - X,
          y = v.y - Y,
          z = v.z - Z;
        if (x * x + y * y + z * z < 1e-5) continue;
        any = true;
        s.x += x;
        s.y += y;
        s.z += z;
        if (b[2]) s.hd += clamp(((x * c - z * q) * 0.4) / b[2], -0.06, 0.06);
      }
      if (!any) return 0;
    }
    let m = 0;
    for (const b of L) {
      const X = s.x + b[2] * Math.sin(s.hd),
        Y = s.y + b[1],
        Z = s.z + b[2] * Math.cos(s.hd),
        v = seaV.set(X, Y, Z);
      this.seaBall(v, b[3]);
      m = Math.max(m, Math.hypot(v.x - X, v.y - Y, v.z - Z));
    }
    return m;
  },
  // one small move. If all of it doesn't fit, part of it may
  seaGo(s, L, dt, vx, vy, vz, turn, folk) {
    const x = s.x,
      y = s.y,
      z = s.z,
      h = s.hd,
      most = Math.max(0.12, s.deep);
    const go = (a, b, c, t) => {
      s.x = x + a * dt;
      s.y = y + b * dt;
      s.z = z + c * dt;
      s.hd = h + t * dt;
      const R = Math.hypot(s.x, s.z);
      if (R > SEA.far) {
        s.x *= SEA.far / R;
        s.z *= SEA.far / R;
        s.edge = NOW;
      }
      if (s.y > SEA.top) {
        s.y = SEA.top;
        if (b > 0) s.lid = NOW;
      }
      const d = this.seaFit(s, L, folk);
      if (d <= most && Math.hypot(s.x - x, s.y - y, s.z - z) < 1.2) {
        s.deep = d;
        return true;
      }
      s.x = x;
      s.y = y;
      s.z = z;
      s.hd = h;
      return false;
    };
    return go(vx, vy, vz, turn) || go(vx, 0, vz, 0) || go(0, vy, 0, 0) || go(0, 0, 0, turn) || go(vx, 0, 0, 0) || go(0, 0, vz, 0);
  },
  // is there any way out of here at all?
  seaLoose(s, L) {
    const t = { ...s };
    for (const [a, b, c] of [
      [0, 1, 0],
      [1, 0, 0],
      [-1, 0, 0],
      [0, 0, 1],
      [0, 0, -1],
      [0, -1, 0],
      [0.7, 0.7, 0],
      [-0.7, 0.7, 0],
      [0, 0.7, 0.7],
      [0, 0.7, -0.7]
    ]) {
      Object.assign(t, { x: s.x, y: s.y, z: s.z, hd: s.hd, deep: s.deep });
      for (let i = 0; i < 6; i++) this.seaGo(t, L, 0.1, a * 2.4, b * 2.4, c * 2.4, 0, true);
      if (Math.hypot(t.x - s.x, t.y - s.y, t.z - s.z) > 0.8) return true;
    }
    return false;
  },
  // a big soap bubble carries it: up out of a tight spot, or home to the dock
  seaCarry(to, why) {
    const s = this.seaSub,
      d = Math.hypot(to[0] - s.x, to[1] - s.y, to[2] - s.z);
    s.fly = {
      t: 0,
      d: 1.1 + Math.min(1.6, d / 22),
      from: [s.x, s.y, s.z, s.hd],
      to,
      up: why === 'home' ? Math.max(3, 24 - Math.max(s.y, to[1])) : 0
    };
    s.vx = s.vy = s.vz = s.still = s.deep = 0;
    s.rest = false;
    SND.lift();
    SND.seablub(8);
    if (why === 'stuck') this.tell('A tight spot. I keep a very large bubble for those. Up you come.');
  },
  seaFly(s, dt) {
    const F = s.fly;
    F.t += dt;
    const q = clamp(F.t / F.d),
      k = ease(q),
      a = F.from,
      b = F.to;
    s.x = lerp(a[0], b[0], k);
    s.y = lerp(a[1], b[1], k) + Math.sin(Math.PI * q) * F.up;
    s.z = lerp(a[2], b[2], k);
    s.hd = a[3] + wrapA(b[3] - a[3]) * k;
    s.pit = lerp(s.pit, 0, 0.1);
    s.rol = Math.sin(F.t * 7) * 0.07 * (1 - q);
    if (q >= 1) {
      s.fly = null;
      s.hd = wrapA(s.hd);
      s.deep = this.seaFit(s, SEA.sub, true);
      if (s.deep > 0.3) this.seaCarry([clamp(s.x, -40, 40), 23.4, clamp(s.z, -40, 40), s.hd]);
      else SND.link();
    }
  },
  /* ---- the submarine with nobody in it sinks slowly until it sits on something, and never on you ---- */
  seaIdle(s, dt) {
    if (s.fly) return this.seaFly(s, dt);
    if (this.swung !== this.open) s.rest = false;
    const p = this.p,
      under = Math.hypot(p.x - s.x, p.z - s.z) < 4 && p.y < s.y - 1.6 && s.y < p.y + 5.2 && !this.seaIn;
    /* she comes down to where he can press Board, and waits there */ const door =
      Math.abs(s.x) < 5.4 && s.z > -3 && s.z < 6 && s.y < 8;
    /* nobody parks across the hatch: she drifts off over the path */ if (s.rest && !door) return;
    const x = s.x,
      y = s.y,
      z = s.z,
      k = Math.exp(-dt * 2);
    s.vx *= k;
    s.vz = lerp(s.vz, door ? 2.6 : 0, 1 - k);
    s.vy = lerp(s.vy, under || door ? 0 : -2.2, 1 - k);
    this.seaGo(s, SEA.sub, dt, s.vx, s.vy, s.vz, 0, true);
    s.pit = lerp(s.pit, 0, 1 - k);
    s.rol = lerp(s.rol, 0, 1 - k);
    s.spin += dt * 2;
    if (s.deep > 0.5) {
      this.seaCarry([s.x, 23.4, s.z, s.hd]);
      return;
    }
    const v = Math.hypot(s.x - x, s.y - y, s.z - z) / dt;
    s.wt = !under && v < 0.25 ? s.wt + dt : 0;
    if (s.wt > 0.8) {
      s.rest = true;
      s.wt = 0;
      s.vx = s.vy = s.vz = 0;
    }
  },
  /* ---- the squid ---- */
  seaRing(i) {
    const a = (i * Math.PI) / 6;
    return [Math.sin(a) * 22, 8.5 + 3.5 * Math.sin(i * 1.9), Math.cos(a) * 23 - 1];
  },
  seaMood(q, m) {
    q.was = q.coat.array.slice();
    q.mood = m;
    q.moodT = 0;
  },
  seaSwim(q, dt) {
    const p = this.p,
      s = this.seaSub,
      inside = Math.abs(p.x) < 8 && p.z < -2 && p.z > -18 && p.y < 11,
      near = Math.hypot(p.x - q.x, p.z - q.z),
      ride = this.seaIn && s && !s.fly;
    q.loop += dt;
    q.moodT += dt;
    q.hi = Math.max(0, q.hi - dt);
    let g = null,
      face = null,
      top = 5;
    if (ride && Math.hypot(s.x - q.x, s.z - q.z) < 30) {
      const [x, z] = seaTurn(q.side || 7.5, 5, s.hd);
      g = [s.x + x, Math.max(3.4, s.y + 1), s.z + z];
      top = 10.5;
      if (Math.hypot(s.vx, s.vz) < 1) face = [s.x, s.z];
      q.wait = 0;
      q.pal = NOW + 1;
    } else if (NOW < q.pal && !inside) {
      const a = Math.atan2(q.x - p.x, q.z - p.z);
      g = [p.x + Math.sin(a) * 6.4, p.y + 3.3, p.z + Math.cos(a) * 6.4];
      face = [p.x, p.z];
      top = 7;
    } else {
      if (NOW < q.wait) face = near < 14 ? [p.x, p.z] : null;
      else {
        if (q.step == null) {
          q.step = Math.round(Math.atan2(q.x, q.z + 1) / (Math.PI / 6));
          q.dir = rnd() < 0.5 ? 1 : -1;
        }
        g = this.seaRing(q.step);
        if (Math.hypot(g[0] - q.x, g[2] - q.z) < 2.5) {
          q.step += q.dir;
          if (rnd() < 0.22) q.wait = NOW + 2 + rnd() * 3;
          if (rnd() < 0.1) q.dir *= -1;
        }
        top = 4.6;
      }
      if (near < 9 && !inside && !this.seaIn) {
        face = [p.x, p.z];
        if (!q.met) {
          q.met = 1;
          q.hi = 2.4;
          SND.seasquid();
        }
        if (g && near < 6) top = 1.5;
      } else if (near > 20) q.met = 0;
    }
    if (q.sit) {
      if (g) {
        q.sp = 3;
        q.ph += dt * 3;
        q.y += dt * 2.6;
        if (q.y > q.sit) {
          q.sit = 0;
          q.vy = 2.6;
        }
      } else q.ph += dt * 1.6;
      return;
    } // off his rock, straight up
    if (g && NOW < q.over) g = [g[0], 23, g[2]];
    let vx = 0,
      vy = 0,
      vz = 0;
    if (g) {
      const x = g[0] - q.x,
        y = g[1] - q.y,
        z = g[2] - q.z,
        d = Math.hypot(x, y, z),
        v = Math.min(top, d * 1.3) / Math.max(d, 0.01);
      vx = x * v;
      vy = y * v;
      vz = z * v;
    }
    if (q.loop < 1.2) vy += Math.cos((q.loop / 1.2) * Math.PI * 2 - 0.4) * 9;
    if (s && !s.fly) {
      const x = q.x - s.x,
        y = q.y + 1 - s.y,
        z = q.z - s.z,
        d = Math.hypot(x, y, z);
      if (d < 5.2 && d > 0.01) {
        const m = ((5.2 - d) * 5) / d;
        vx += x * m;
        vz += z * m;
        vy += Math.abs(y) * m * 0.6;
        const hard = Math.hypot(s.vx, s.vy, s.vz);
        if (d < 4 && hard > 7 && NOW - (q.ink || -9) > 7) {
          q.ink = NOW;
          this.seaPuff(q.x, q.y, q.z, 7, 1.4);
          const e = project(q.x, q.y, q.z);
          sparks(e[0], e[1], 26, ['#3b2456', '#5b3a86', '#22163a'], 190);
          SND.seasquid();
          this.tell('That was ink. In squid, it means excuse me.');
        }
      }
    }
    {
      const c = cam.position,
        x = q.x - c.x,
        y = q.y + 1.5 - c.y,
        z = q.z - c.z,
        d = Math.hypot(x, y, z);
      if (d < 9 && d > 0.01) {
        const m = ((9 - d) * 2.2) / d;
        vx += x * m;
        vz += z * m;
        vy += (d < 6 ? 1.2 : 0.3) * (9 - d);
      }
      if (ride) {
        const ax = s.x - c.x,
          ay = s.y + 1 - c.y,
          az = s.z - c.z,
          L = ax * ax + ay * ay + az * az,
          u = clamp((x * ax + y * ay + z * az) / Math.max(L, 1));
        if (u > 0 && u < 1) {
          const X = x - ax * u,
            Z = z - az * u,
            e = Math.hypot(X, y - ay * u, Z),
            w = Math.hypot(X, Z);
          if (e < 6) {
            const m = ((6 - e) * 3) / Math.max(w, 0.3);
            vx += (w < 0.3 ? 1 : X) * m;
            vz += Z * m;
          }
        }
      }
    } // never in front of the lens, or between it and the submarine
    const k = 1 - Math.exp(-dt * 2.2),
      x0 = q.x,
      y0 = q.y,
      z0 = q.z;
    q.vx = lerp(q.vx, vx, k);
    q.vy = lerp(q.vy, vy, k);
    q.vz = lerp(q.vz, vz, k);
    const flat = Math.hypot(q.vx, q.vz),
      want = face ? Math.atan2(face[0] - q.x, face[1] - q.z) : flat > 0.6 ? Math.atan2(q.vx, q.vz) : q.hd,
      turn = clamp(wrapA(want - q.hd) * 2.4, -2.6, 2.6);
    if (g || flat > 0.05 || Math.abs(q.vy) > 0.05 || Math.abs(turn) > 0.1)
      this.seaGo(q, SEA.squid, dt, q.vx, q.vy, q.vz, turn, false);
    const got = Math.hypot(q.x - x0, q.y - y0, q.z - z0) / dt;
    q.sp = lerp(q.sp, got, k);
    q.ph += (1.6 + got * 0.55) * dt;
    if (g && got < 0.35 && Math.hypot(g[0] - q.x, g[1] - q.y, g[2] - q.z) > 2) {
      q.still += dt;
      if (q.still > 1.2) {
        q.still = 0;
        q.over = NOW + 4;
        q.side = -(q.side || 7.5);
      }
    } else q.still = 0;
    if (q.deep > 0.6) {
      q.y += dt * 6;
      q.deep = this.seaFit(q, SEA.squid, false);
    }
  },
  seaHello() {
    const q = this.seaPet,
      L = [
        'He says hello. All of him says hello.',
        'He is gold now. That is his best jacket.',
        'Eight hugs at once. Do not count them, it takes too long.',
        'He likes your hat. He would like to try it on eight times.',
        'That is a happy colour. The grumpy one is beige.'
      ];
    q.pal = NOW + 22;
    q.hi = 3;
    q.loop = 0;
    q.spin = 1;
    this.seaMood(q, 1 + ((q.mood + 0) % 3));
    SND.seasquid();
    buzz([15, 30, 15]);
    const e = project(q.x, q.y + 3, q.z);
    sparks(e[0], e[1], 22, ['#ff9ec4', '#fff', GOLD], 190);
    this.wave = NOW;
    this.seaSaid = ((this.seaSaid ?? -1) + 1) % L.length;
    this.tell(L[this.seaSaid]);
  },
  /* ---- bubbles ---- */
  seaPuff(x, y, z, n, wide = 0.4) {
    const A = this.seaAir;
    if (!A) return;
    for (let i = 0; i < n; i++) {
      if (A.length >= 46) A.shift();
      A.push({
        x: x + (Math.random() - 0.5) * wide * 2,
        y: y + (Math.random() - 0.5) * wide,
        z: z + (Math.random() - 0.5) * wide * 2,
        r: 0.35 + Math.random() * 0.75,
        t: 0,
        d: 2.2 + Math.random() * 2.2,
        a: Math.random() * 6
      });
    }
  },
  /* ---- at the wheel ---- */
  seaGap(p) {
    const s = this.seaSub,
      [X, Z] = seaTurn(p.x - s.x, p.z - s.z, -s.hd);
    return [Math.max(0, Math.abs(X) - 0.95), Math.max(0, Math.abs(Z + 0.4) - 3.3), X, Z + 0.4];
  },
  seaBoard() {
    const s = this.seaSub;
    s.rest = false;
    this.v.set(0, 0, 0);
    this.lift = {
      to: this.seat(),
      from: this.p.toArray(),
      t: 0,
      d: 0.55,
      up: 2,
      seat: true,
      then: () => {
        this.pit = clamp(this.pit, 0.3, 0.55);
        this.ride = this.onBeast = this.seaIn = true;
        this.stuck = null;
        s.still = 0;
        s.vy = 2.5;
        this.seaYaw = NOW + 1.3;
        this.jumps = this.air = 0;
        SND.relay(1);
        SND.seablub(5);
        this.seaPuff(s.x, s.y - 1, s.z, 10, 2);
        this.tell(
          this.seaDrove
            ? 'Welcome back, Captain.'
            : this.touch || !wide
              ? 'The Marmalade is yours. Left thumb steers, and the buttons on the right take you up and down.'
              : 'The Marmalade is yours. W A S D steers, Space goes up, Q goes down, H is the horn, L is the lamp and E gets you out.'
        );
        this.seaDrove = true;
      }
    };
    SND.lift();
  },
  // out on whichever side has room, and gently down from there. If no side has, he steps onto the roof of the submarine
  seaOut() {
    const s = this.seaSub,
      from = this.p.toArray();
    let to = null;
    if (s.fly) return;
    for (const [x, y, z] of [
      [3.6, -1.4, 0],
      [-3.6, -1.4, 0],
      [3.6, 0.4, 0],
      [-3.6, 0.4, 0],
      [3.6, -0.6, -2.4],
      [-3.6, -0.6, -2.4],
      [3.6, -0.6, 2.4],
      [-3.6, -0.6, 2.4],
      [0, 0, 5.4],
      [0, 0, -6],
      [4.6, 1.4, 0],
      [-4.6, 1.4, 0]
    ]) {
      const [X, Z] = seaTurn(x, z, s.hd),
        a = s.x + X,
        b = s.y + y,
        c = s.z + Z,
        d = Math.hypot(X, y, Z);
      const f = this.w.floor(a, c, b + 0.9, this.gate > 0.5),
        h = Math.max(b, f + 0.02);
      if (
        f < -5 ||
        h > b + 0.9 ||
        !this.fits(a, h, c) ||
        B.loose.some(l => l.fig && l !== this.me && Math.abs(l.y - h) < 2.6 && Math.hypot(l.x - a, l.z - c) < 1.2) ||
        this.w.ray(seaQ.set(s.x, s.y, s.z), V3(X / d, y / d, Z / d), d, 0, false) < d - 0.1
      )
        continue;
      to = [a, h, c];
      break;
    }
    this.ride = this.seaIn = this.onBeast = false;
    SND.motor(0);
    this.v.set(0, 0, 0);
    this.air = this.jumps = 0;
    this.stuck = null;
    s.rest = false;
    s.wt = 0;
    if (!to && !this.fits(s.x, s.y + 1.95, s.z)) {
      this.unstick();
      if (this.lift) return;
    }
    to = to || [s.x, s.y + 1.95, s.z];
    this.lift = { to, from, t: 0, d: 0.5, up: 1.7 };
    SND.lift();
    SND.seablub(4);
    this.seaPuff(to[0], to[1] + 1, to[2], 8, 0.8);
    if (s.y > 9 && !this.seaFell) {
      this.seaFell = true;
      this.tell('You sink like a feather down here. If you lose the submarine, ring the dock bell and it comes home.');
    }
  },
  seaToot() {
    if (NOW - (this.seaTootT || -9) < 0.5) return;
    this.seaTootT = NOW;
    const s = this.seaSub,
      q = this.seaPet;
    SND.seahorn();
    buzz(25);
    const [x, z] = seaTurn(0, -1, s.hd);
    this.seaPuff(s.x + x, s.y + 2.8, s.z + z, 14, 0.5);
    if (q && Math.hypot(q.x - s.x, q.y - s.y, q.z - s.z) < 34) {
      q.pal = NOW + 12;
      q.hi = 2.6;
      q.loop = 0;
      if (q.mood !== 1) this.seaMood(q, 1);
      else this.seaMood(q, 2);
    }
  },
  seaLamp() {
    const s = this.seaSub;
    s.lamp = !s.lamp;
    SND.relay(s.lamp ? 3 : 0);
  },
  seaSteer(dt, dx, dz, q) {
    const s = this.seaSub,
      p = this.p,
      K = this.keys,
      up =
        (held.seaup || tapped.has('seaup') || K.has(' ') ? 1 : 0) -
        (held.seadown || tapped.has('seadown') || K.has('q') || K.has('shift') || K.has('x') ? 1 : 0);
    if (s.fly) this.seaFly(s, dt);
    else {
      const d = q ? wrapA(Math.atan2(dx, dz) - s.hd) : 0,
        k = 1 - Math.exp(-dt * (q ? 2.6 : 1.7)),
        v = q * 11.5 * clamp(1.3 - Math.abs(d) * 0.62, 0.1, 1),
        x = s.x,
        y = s.y,
        z = s.z;
      s.turn = lerp(s.turn || 0, clamp(d * 3, -2.3, 2.3), 1 - Math.exp(-dt * 8));
      s.vx = lerp(s.vx, Math.sin(s.hd) * v, k);
      s.vz = lerp(s.vz, Math.cos(s.hd) * v, k);
      s.vy = lerp(s.vy, up * 7.6, 1 - Math.exp(-dt * 3.4));
      this.seaGo(s, SEA.sub, dt, s.vx, s.vy, s.vz, s.turn, true);
      const gx = (s.x - x) / dt,
        gy = (s.y - y) / dt,
        gz = (s.z - z) / dt,
        want = Math.hypot(s.vx, s.vy, s.vz),
        got = Math.hypot(gx, gy, gz);
      if (want - got > 4 && want > 6 && NOW - (s.bump || -9) > 0.5) {
        s.bump = NOW;
        SND.thud();
        buzz(18);
        this.seaPuff(s.x, s.y, s.z, 5, 2.4);
      }
      if (got < want - 0.3) {
        const c = 1 - Math.exp(-dt * 12);
        s.vx = lerp(s.vx, gx, c);
        s.vy = lerp(s.vy, gy, c);
        s.vz = lerp(s.vz, gz, c);
      }
      // asked to move and not moving: look for any way out. If there is none, the bubble comes
      if ((q > 0.3 || up) && got < 0.7 && Math.abs(s.turn) < 0.8) s.still += dt;
      else s.still = Math.max(0, s.still - dt * 3);
      if (s.still > 1.4 || s.deep > 0.5) {
        s.still = 0;
        if (s.deep > 0.5 || !this.seaLoose(s, SEA.sub)) this.seaCarry([s.x, 23.4, s.z, s.hd], 'stuck');
      }
      if (s.edge > NOW - 0.1 && NOW - (s.told || -99) > 12) {
        s.told = NOW;
        this.tell('That is the end of the water. Beyond here it is mostly carpet.');
      }
      if (s.lid > NOW - 0.1 && NOW - (s.told || -99) > 12) {
        s.told = NOW;
        this.tell('That is the surface. Submarines do their best work below it.');
      }
      s.pit = lerp(s.pit, clamp(-s.vy * 0.022, -0.16, 0.16), k);
      s.rol = lerp(s.rol, clamp(-s.turn * 0.05, -0.11, 0.11), k);
      s.spin += (3 + v * 1.6) * dt;
      SND.motor(0.018 + 0.02 * clamp(got / 11), 52 + got * 4 + Math.sin(NOW * 30) * 2);
      s.puff = (s.puff || 0) + got * dt;
      if (s.puff > 2.2) {
        s.puff = 0;
        const [a, b] = seaTurn(0, -5, s.hd);
        this.seaPuff(s.x + a, s.y, s.z + b, 2, 0.5);
      }
    }
    p.set(...this.seat());
    this.v.set(0, 0, 0);
    this.sp = this.air = this.jumps = 0;
    this.stuck = null;
    this.onBeast = true;
    this.h = s.hd;
    this.idle = q || up ? 0 : this.idle + dt;
    if (NOW < this.seaYaw && !this.looks.size) this.yaw += wrapA(s.hd + Math.PI - this.yaw) * (1 - Math.exp(-dt * 4));
    else if (q && !this.looks.size && (!this.lookT || NOW - this.lookT > 0.6))
      this.yaw += wrapA(s.hd + Math.PI - this.yaw) * (1 - Math.exp(-dt * 1.2));
  },
  seaChest() {
    const l = this.seaLid;
    l.open = 1 - l.open;
    if (!l.open) {
      SND.thud();
      return;
    }
    SND.stone();
    setTimeout(() => SND.fanfare(), 350);
    buzz([20, 40, 60]);
    this.seaPuff(SEAW.lidx, 2, SEAW.lidz, 16, 1);
    const e = project(SEAW.lidx, 2.2, SEAW.lidz);
    sparks(e[0], e[1], 44, [GOLD, '#fff', GOLD], 300);
    this.tell('Two hundred gold bells and one left mitten. We have been looking for that mitten since 1911.');
  },
  seaRingBell() {
    const s = this.seaSub,
      D = SEA.dock;
    SND.gong();
    buzz(20);
    if (!s) {
      this.tell('Ding. There is no submarine to come. Somebody took it to pieces.');
      return;
    }
    if (s.fly) return;
    if (Math.hypot(s.x - D[0], s.z - D[2]) < 2 && s.y < 6) {
      this.tell('Ding. It is right there. It thinks you are being very formal.');
      return;
    }
    this.seaCarry(D, 'home');
    this.tell('Ding. Here she comes. Please stand clear of the dock.');
  },
  /* ---- pictures, once a frame ---- */
  seaDraw() {
    if (!this.seaThings) return;
    const s = this.seaSub,
      q = this.seaPet,
      l = this.seaLid,
      E = EU;
    if (s) {
      const u = s.o.u.uG.value,
        bob = Math.sin(NOW * 1.7) * (s.rest ? 0 : 0.07);
      u[0].makeTranslation(0, bob, 0);
      u[1].copy(u[0]).multiply(M4().makeRotationZ(s.spin));
      s.o.matrix.makeRotationFromEuler(E.set(s.pit, s.hd, s.rol, 'YXZ')).setPosition(s.x, s.y, s.z);
      E.order = 'XYZ';
      s.o.matrixWorldNeedsUpdate = true;
      const c = this.seaCone;
      c.visible = s.lamp && this.seaIn;
      c.matrix.copy(s.o.matrix);
      c.matrixWorldNeedsUpdate = true;
      if (s.fly) {
        const e = project(s.x, s.y, s.z),
          r = Math.abs(project(s.x + Math.cos(this.yaw) * 5.4, s.y, s.z - Math.sin(this.yaw) * 5.4)[0] - e[0]);
        if (e[2] < 1) {
          this.seaBubble = [e[0], e[1], r];
        }
      } else this.seaBubble = null;
    }
    if (q) {
      const u = q.o.u.uG.value,
        w = clamp(q.sp / 4),
        a = Math.sin(q.ph * 2.4),
        b = Math.sin(q.ph * 2.4 + 0.9),
        k = 0.05 + 0.15 * w;
      if (q.spin > 0) q.spin = Math.max(0, q.spin - DT / 1.1);
      const body = 1 + a * 0.025 * (1 + w);
      u[0].makeScale(body, 2 - body, body);
      const arm = v => {
        const x = 1 - k * 0.5 + v * k - w * 0.16;
        return M4().makeScale(x, 1.0 - v * k * 0.7 + w * 0.22, x);
      };
      u[1].copy(arm(a));
      u[2].copy(arm(b));
      const hi = q.hi > 0 ? ease(Math.min(q.hi, 1)) : 0;
      for (const [i, d] of [
        [3, -1],
        [4, 1]
      ])
        u[i]
          .copy(u[0])
          .multiply(
            pivot(
              d * 0.62,
              -0.25,
              1.25,
              Math.sin(NOW * 1.7 + d) * 0.1 + w * 0.5 * (1 - hi),
              0,
              d * -0.1 * (1 - hi) + hi * d * (0.1 + 0.32 * Math.sin(NOW * 9 + d))
            )
          );
      const t = clamp(q.moodT / 0.7),
        arr = q.coat.array,
        to = q.coats[q.mood];
      if (q.moodT - DT < 0.7) {
        for (let i = 0; i < arr.length; i++) arr[i] = lerp(q.was[i], to[i], t);
        q.coat.needsUpdate = true;
      }
      const [vx, vz] = seaTurn(q.vx, q.vz, -q.hd);
      q.o.matrix
        .makeRotationFromEuler(
          E.set(clamp(vz * 0.05, -0.4, 0.4), q.hd + ease(q.spin) * 6.2832, clamp(-vx * 0.05, -0.4, 0.4), 'YXZ')
        )
        .setPosition(q.x, q.y + Math.sin(NOW * 1.3) * 0.1, q.z);
      E.order = 'XYZ';
      q.o.matrixWorldNeedsUpdate = true;
    }
    if (l) {
      l.k = clamp(l.k + (l.open ? DT : -DT) * 1.8);
      l.o.matrix.makeRotationX(-ease(l.k) * 1.3).setPosition(SEAW.lidx, 1.7, SEAW.lidz - 0.85);
      l.o.matrixWorldNeedsUpdate = true;
    }
    // the fish go round in two loose crowds, and swerve for anybody in the way
    const T = NOW * 0.16,
      P = this.p;
    this.seaShoal.forEach((b, j) => {
      b.begin();
      if (b.kind === 'seablob') {
        const A = this.seaAir;
        for (let i = A.length - 1; i >= 0; i--) {
          const v = A[i];
          v.t += DT;
          if (v.t > v.d || v.y > 30) {
            A.splice(i, 1);
            continue;
          }
          v.y += (1.6 + v.r * 1.6) * DT;
          v.x += Math.sin(NOW * 3 + v.a) * 0.5 * DT;
        }
        for (const v of A) b.add(v.x, v.y, v.z, v.r * Math.min(1, v.t * 5) * clamp((v.d - v.t) * 3), QT.identity(), 0, 0.3);
        b.end();
        return;
      }
      for (let i = 0; i < b.max; i++) {
        let x,
          y,
          z,
          h,
          k = 1.25;
        if (b.kind === 'seajel') {
          const a = i * 1.57 + NOW * 0.03;
          x = Math.sin(a) * 27;
          z = Math.cos(a) * 26 - 4;
          y = 9 + i * 2.2 + Math.sin(NOW * 0.5 + i * 2) * 1.6;
          h = 0;
          k = 1.7 + 0.12 * Math.sin(NOW * 2 + i);
        } else {
          const up = j > 1,
            a = (up ? -1.35 : 1) * T + j * 1.4 + i * 0.13 + Math.sin(i * 5.1) * 0.06,
            R = up ? 13.5 + (i % 3) * 0.9 : 21 + (i % 3) * 1.3;
          x = Math.sin(a) * R;
          z = Math.cos(a) * R * (up ? 1 : 1.08) - (up ? 10 : 2);
          y = (up ? 14.5 : 5.6) + (i % 4) * 0.8 + Math.sin(NOW * 0.7 + i + j * 2) * 0.7;
          h = a + (up ? -Math.PI / 2 : Math.PI / 2) + Math.sin(NOW * 5 + i * 1.7) * 0.16;
        }
        for (const o of [P, s, q, cam.position])
          if (o) {
            const X = x - o.x,
              Y = y - o.y - 1,
              Z = z - o.z,
              d = Math.hypot(X, Y, Z);
            if (d < 6 && d > 0.01) {
              const m = (6 - d) / d;
              x += X * m;
              y += Y * m;
              z += Z * m;
            }
          }
        b.add(x, Math.max(1, y), z, k, QT.setFromEuler(EU.set(0, h, 0)), 0, 0.1);
      }
      b.end();
    });
    if (Math.random() < DT * 1.6) {
      const v = [
        [9.6, 1.6, 1],
        [14.8, 1.8, -14],
        [14.4, 3, -8.6],
        [-14.7, 1, -10.6]
      ][Math.floor(Math.random() * 4)];
      this.seaPuff(...v, 1, 0.3);
    }
    if (!this.seaIn && Math.random() < DT * 0.5) this.seaPuff(P.x, P.y + 2.4, P.z, 2, 0.2);
    if (l && l.open && Math.random() < DT * 2) this.seaPuff(SEAW.lidx, 2, SEAW.lidz, 1, 0.9);
    // blue haze on everything that hasn't got it yet
    const tint = o => {
      if (!o || o.seaHaze) return;
      o.seaHaze = true;
      const u = o.u;
      u.uFog.value.copy(SEA.haze);
      u.uFogN.value = 26;
      u.uFogF.value = 135;
    };
    [
      kit,
      this.o,
      this.lever,
      this.cogs && this.cogs.o,
      ...(this.doors || []).map(d => d.o),
      ...B.loose.map(v => v.o),
      ...this.seaThings,
      ...this.seaShoal.map(b => b.o)
    ].forEach(tint);
    if (this.floor && !this.floor.seaHaze) {
      const u = this.floor.u;
      SEA.plain = [u.uFog.value.clone(), u.uFogN.value, u.uFogF.value];
      tint(this.floor);
    }
  },
  seaDry() {
    const back = (o, f, n, r) => {
      if (o && o.seaHaze) {
        o.seaHaze = false;
        o.u.uFog.value.copy(f);
        o.u.uFogN.value = n;
        o.u.uFogF.value = r;
      }
    };
    back(kit, V3(...hex(NAVY)), 400, 900);
    if (SEA.plain) back(this.floor, ...SEA.plain);
    for (const l of B.loose) back(l.o, V3(...hex(NAVY)), 400, 900);
  },
  // light from above, very faint
  seaLight() {
    for (let i = 0; i < 5; i++) {
      const x = W * (0.08 + i * 0.22 + 0.04 * Math.sin(NOW * 0.21 + i * 2)),
        w = W * (0.05 + 0.03 * Math.sin(NOW * 0.33 + i)),
        t = H * (0.5 + 0.12 * Math.sin(i * 3)),
        g = G2.createLinearGradient(0, 0, 0, t);
      g.addColorStop(0, `rgba(235,255,250,${(0.13 + 0.04 * Math.sin(NOW * 0.6 + i * 1.7)).toFixed(3)})`);
      g.addColorStop(1, 'rgba(235,255,250,0)');
      G2.fillStyle = g;
      G2.beginPath();
      G2.moveTo(x, 0);
      G2.lineTo(x + w, 0);
      G2.lineTo(x + w * 2.6 - W * 0.1, t);
      G2.lineTo(x - w * 0.6 - W * 0.1, t);
      G2.fill();
    }
  },
  // the buttons while somebody is at the wheel
  seaHud() {
    const pd = 14,
      s = this.seaSub;
    rect(pd + 40, 14, Math.min(150, W - 270), 52, NAVY, 0.6);
    this.ways();
    this.last();
    const bs = 56;
    button(
      'who',
      `Change figure. You are ${FIGS[this.who]}`,
      pd,
      12,
      bs,
      bs,
      () => {
        this.pickWho = !this.pickWho;
      },
      { iconOnly: true, on: this.pickWho }
    );
    G2.drawImage(B.face(this.who), pd + 3, 15, bs - 6, bs - 6);
    text(FIGS[this.who], pd + bs + 10, 34, 22, { w: 700, max: W - 270 });
    dot(pd + bs + 17, 52, 7, GOLD);
    dot(pd + bs + 17, 52, 2.6, RED);
    text(`${SAVE.cogs.length} of ${this.spots.length}`, pd + bs + 29, 59, 18, { c: ICE });
    if (this.pickWho) {
      const F = Object.keys(FIGS),
        bw = 56,
        c = Math.min(F.length, Math.floor((W - 28 + 6) / (bw + 6)));
      F.forEach((k, i) => {
        const X = pd + (i % c) * (bw + 6),
          Y = 78 + Math.floor(i / c) * (bw + 6);
        button(
          'be' + k,
          `Play as ${FIGS[k]}`,
          X,
          Y,
          bw,
          bw,
          () => {
            this.pickWho = false;
            this.be(k);
          },
          { iconOnly: true, on: k === this.who }
        );
        G2.drawImage(B.face(k), X + 3, Y + 3, bw - 6, bw - 6);
      });
    }
    const jb = 84,
      jx = W - pd - jb,
      jy = H - pd - jb - (wide ? 0 : 18),
      round = (id, label, x, y, d, fn, on) => {
        dot(x + d / 2, y + d / 2, d / 2, held[id] ? RED : on ? '#c98a12' : NAVY, 0.8);
        ring(x + d / 2, y + d / 2, d / 2, '#fff', 2, 0, 6.3, 0.9);
        text(label, x + d / 2, y + d / 2 + 7, 20, { al: 'center', w: 700, max: d - 12 });
        button(id, label, x, y, d, d, fn || (() => {}), { draw: false, quiet: true });
      };
    round('seadown', 'Down', jx, jy, jb);
    round('seaup', 'Up', jx, jy - jb - 10, jb);
    if (!s.fly) round('act', 'Hop out', jx - 80, jy + jb - 72, 72);
    round('seahorn', 'Horn', jx - 72, jy - 58, 62, () => this.seaToot());
    round('sealamp', 'Lamp', jx - 72, jy - 128, 62, () => this.seaLamp(), s.lamp);
    if ((this.touch !== false && !wide) || this.touch) {
      const k = this.stick,
        x = k ? k.x : 78,
        y = k ? k.y : H - 96;
      ring(x, y, 52, '#fff', 2, 0, 6.3, k ? 0.8 : 0.45);
      dot(x + (k ? k.dx * 52 : 0), y + (k ? k.dy * 52 : 0), 24, '#fff', k ? 0.85 : 0.4);
    }
    const tip = this.msg && NOW - this.msgT < 6 ? this.msg : '';
    if (tip) {
      const w = Math.min(440, W - 28),
        L = wrap(tip, w - 28, 18),
        h = L.length * 23 + 18,
        y = this.pickWho ? 210 : 80;
      this.tipEnd = [NOW, y + h];
      plate(wide ? (W - w) / 2 : 14, y, w, h, '#0b2f7e', 0.9, 10);
      L.forEach((l, i) => text(l, wide ? W / 2 : 14 + w / 2, y + 26 + i * 23, 18, { al: 'center' }));
    } else {
      plate(14, 80, 118, 34, '#0b2f7e', 0.7, 7);
      text(`${Math.max(0, Math.round((SEA.top - s.y) * 2))} fathoms`, 25, 103, 18, { w: 700 });
    }
  }
});

/* ---- play mode: the engine's own methods, wrapped ---- */
seaOn(RUN, 'legsOn', function () {
  this.legs = null;
  this.seaSet();
});
{
  const off = RUN.legsOff;
  RUN.legsOff = function () {
    if (this.seaThings) this.seaClear();
    off.call(this);
  };
}
seaOn(RUN, 'enter', function (a) {
  this.seaDrove = this.seaFell = this.seaTip = this.seaLock = false;
  this.seaBubble = null;
  SEA.old.enter.call(this, a);
});
{
  const was = RUN.leave;
  RUN.leave = function () {
    if (this.seaThings) {
      SND.motor(0);
      this.seaDry();
    }
    was.call(this);
  };
}
seaOn(RUN, 'be', function (k) {
  if (this.seaIn) SND.motor(0);
  SEA.old.be.call(this, k);
  this.seaIn = false;
});
// somebody who changes places in the water isn't left hanging there
seaOn(RUN, 'settle', function () {
  if (this.seaIn || this.lift) {
    const l = this.lift;
    this.lift = {};
    SEA.old.settle.call(this);
    this.lift = l;
    this.seaIn = false;
    return;
  }
  if (this.air > 0.2) this.p.y = Math.max(-0.1, this.w.floor(this.p.x, this.p.z, this.p.y + 0.1, false));
  SEA.old.settle.call(this);
});
seaOn(RUN, 'seat', function () {
  const s = this.seaSub,
    [x, z] = seaTurn(0, 0.1, s.hd);
  return [s.x + x, s.y + 0.04 + (s.rest ? 0 : Math.sin(NOW * 1.7) * 0.07), s.z + z];
});
seaOn(RUN, 'drive', function (dt, dx, dz, q) {
  if (this.seaIn && this.seaSub) this.seaSteer(dt, dx, dz, q);
  else this.ride = false;
});
seaOn(RUN, 'jump', function () {
  if (this.ride) return;
  SEA.old.jump.call(this);
});
seaOn(RUN, 'hop', function () {
  if (this.seaIn) this.seaOut();
  else this.ride = false;
});
seaOn(RUN, 'sting', function () {
  this.stung = NOW;
});
seaOn(RUN, 'boxPush', function (p, y) {
  const s = this.seaSub;
  let hit = SEA.old.boxPush.call(this, p, y);
  if (!s || s.fly || this.seaIn || y > s.y + 1.45 || y + 2.4 < s.y - 1.7) return hit;
  const [ox, oz, X, Z] = this.seaGap(p),
    d = Math.hypot(ox, oz),
    R = 1.5;
  if (d > R - 0.004) return hit;
  let mx, mz;
  if (d > 1e-4) {
    mx = ((Math.sign(X) * ox) / d) * (R - d);
    mz = ((Math.sign(Z) * oz) / d) * (R - d);
  } else {
    const a = 0.95 + R - Math.abs(X),
      b = 3.3 + R - Math.abs(Z);
    mx = a < b ? (X < 0 ? -a : a) : 0;
    mz = a < b ? 0 : Z < 0 ? -b : b;
  }
  const [wx, wz] = seaTurn(mx, mz, s.hd);
  p.x += wx;
  p.z += wz;
  return true;
});
seaOn(RUN, 'boxFloor', function (x, z, top) {
  const f = SEA.old.boxFloor.call(this, x, z, top),
    s = this.seaSub;
  if (!s || s.fly || this.seaIn) return f;
  const h = s.y + 1.9,
    [ox, oz] = this.seaGap({ x, z });
  return h <= top && ox < 0.5 && oz < 0.7 ? Math.max(f, h) : f;
});
// a step up to .5 is walked over, so a landing has to look that high too. With the engine's .3 he slid through the rim of rocks, corals and crates and stood inside them
seaOn(RUN, 'ground', function (x, z, top) {
  return SEA.old.ground.call(this, x, z, this.air && this.v.y <= 0 && Math.abs(top - this.p.y - 0.3) < 1e-6 ? top + 0.22 : top);
});
// can he simply walk away from here? Looks along the floor from where he stands, furthest first, until it is `most` away
RUN.seaWalk = function (most = 3) {
  const p = this.p,
    w = this.w,
    was = [this.onBeast, w.ny, w.hot, w.top],
    Q = 0.4,
    key = (x, y, z) => `${Math.round(x / Q)},${Math.round(y)},${Math.round(z / Q)}`,
    seen = new Set([key(p.x, p.y, p.z)]),
    L = [[p.x, p.y, p.z, 0]];
  let ok = false;
  for (let n = 0; n < 150 && L.length && !ok; n++) {
    let b = 0;
    for (let i = 1; i < L.length; i++) if (L[i][3] > L[b][3]) b = i;
    const [x, y, z] = L.splice(b, 1)[0];
    for (let i = 0; i < 8 && !ok; i++) {
      const a = (i * Math.PI) / 4,
        X = x + Math.sin(a) * Q,
        Z = z + Math.cos(a) * Q;
      if (!this.fits(x + (Math.sin(a) * Q) / 2, y, z + (Math.cos(a) * Q) / 2)) continue;
      const f = this.ground(X, Z, y + 0.6),
        k = key(X, f, Z);
      if (f < -5 || seen.has(k)) continue;
      seen.add(k);
      if (
        !this.fits(X, f, Z) ||
        B.loose.some(l => l.fig && l !== this.me && Math.abs(l.y - f) < 2 && Math.hypot(l.x - X, l.z - Z) < 1)
      )
        continue;
      const d = Math.hypot(X - p.x, Z - p.z);
      L.push([X, f, Z, d]);
      if (d >= most) ok = true;
    }
  }
  [this.onBeast, w.ny, w.hot, w.top] = was;
  return ok;
};
// what to say to somebody who hops at a wall because there is a cog behind it or above it
RUN.seaHint = function () {
  const p = this.p,
    x = Math.abs(p.x),
    d = Math.hypot(p.x, p.z + 10),
    T = this.seaHintT || -99;
  if (NOW - T < 20 || p.y < 0.2 || x > 11 || p.z > 0.5 || p.z < -21) return;
  const s =
    p.y > 11
      ? d < 5.8
        ? 'That is glass. I did polish it. The way out of the dome is the white arch at the front, by the ship’s wheel.'
        : ''
      : x < 7.2 && p.z < -2.6 && p.z > -17.2
        ? 'If it is on another floor, stand on the round lift and press Lift up.'
        : 'Too high from out here. Go in at the hatch and take the round lift. It goes to the roof.';
  if (!s) return;
  this.seaHintT = NOW;
  this.tell(s);
};
// the hook is for people who are stuck. Hopping under a cog or leaning on a window isn't that, so first see if the way is clear. Asked seven times in one place, it comes all the same
seaOn(RUN, 'unstick', function () {
  const p = this.p,
    H = this.seaHeld;
  if (!this.stuck || (this.hollow && this.hollow(p)) || !this.seaWalk()) {
    this.seaHeld = null;
    return SEA.old.unstick.call(this);
  }
  if (!H || Math.hypot(p.x - H.x, p.y - H.y, p.z - H.z) > 4 || NOW - H.t > 15)
    this.seaHeld = { x: p.x, y: p.y, z: p.z, n: 1, t: NOW };
  else {
    H.t = NOW;
    if (++H.n > 6) {
      this.seaHeld = null;
      return SEA.old.unstick.call(this);
    }
  }
  this.stuck = null;
});
seaOn(RUN, 'around', function () {
  if (this.lift) return null;
  if (this.ride) return this.seaIn && !this.seaSub.fly ? { label: 'Hop out', fn: () => this.seaOut() } : null;
  const b = B.beast;
  B.beast = null;
  let a;
  try {
    a = SEA.old.around.call(this);
  } finally {
    B.beast = b;
  }
  if (a && a.label !== 'Wave' && a.label !== 'Talk') return a;
  const p = this.p,
    s = this.seaSub,
    q = this.seaPet,
    l = this.seaLid,
    C = [];
  const add = (d, most, label, fn) => {
    if (d < most) C.push({ d, label, fn });
  };
  if (s && !s.fly && Math.abs(p.y - s.y + 1.6) < 4.4) {
    const [ox, oz] = this.seaGap(p);
    add(Math.hypot(ox, oz) - 1.5, 3, 'Board', () => this.seaBoard());
  }
  if (l && p.y < 3)
    add(Math.hypot(p.x - SEAW.lidx, p.z - SEAW.lidz) - 1.2, 1.9, l.open ? 'Close it' : 'Open it', () => this.seaChest());
  if (p.y < 3) add(Math.hypot(p.x - 5.4, p.z - 17.2) - 0.6, 1.8, 'Ring it', () => this.seaRingBell());
  if (q && q.loop > 1.4)
    add(Math.max(0, Math.hypot(p.x - q.x, p.z - q.z) - 2.6) + Math.max(0, Math.abs(p.y + 1.5 - q.y) - 3), 3.6, 'Say hi', () =>
      this.seaHello()
    );
  C.sort((x, y) => x.d - y.d);
  const n = C[0];
  if (!n || (a && a.npc && Math.hypot(a.npc.x - p.x, a.npc.z - p.z) - 1.1 < n.d)) return a;
  return n;
});
seaOn(RUN, 'step', function (dt) {
  this.stung = NOW;
  const s = this.seaSub,
    q = this.seaPet;
  if (s && !this.seaIn) {
    const x = s.x,
      y = s.y,
      z = s.z,
      on = this.onBeast && !this.air && !this.lift;
    this.seaIdle(s, dt);
    if (on) {
      this.p.x += s.x - x;
      this.p.y += s.y - y;
      this.p.z += s.z - z;
    }
  }
  if (q) this.seaSwim(q, dt);
  SEA.old.step.call(this, dt);
  {
    const S = this.stuck,
      P = this.p,
      q = { x: P.x, z: P.z };
    if (this.air && !this.lift && !this.ride && !this.shove(q, P.y) && Math.hypot(q.x - P.x, q.z - P.z) < 0.45) {
      P.x = q.x;
      P.z = q.z;
    }
    /* falling past an edge: out, never in over the corner */ if (
      S &&
      ((S.jumps > 7 && S.push > 1) || (S.push > 1.5 && P.y > 11 && P.y < 12.4 && Math.hypot(P.x, P.z + 10) < 5.8))
    )
      this.seaHint();
  }
  if (!this.seaIn && this.air && this.p.y > -0.5 && this.v.y < -6.5) this.v.y = -6.5; /* water: nobody falls fast */
  if (!this.seaTip && NOW - this.tip > 21.5) {
    this.seaTip = true;
    if (!this.seaDrove) this.tell('The submarine is fuelled. Stand beside it and press Board.');
  }
  if (!this.seaLock && this.gate > 0.1) {
    this.seaLock = true;
    SND.seahiss();
    this.seaPuff(0, 3, -2, 12, 1.4);
    this.tell('That is the airlock. It goes psssh. It has no other job, but it does it beautifully.');
  }
});
seaOn(RUN, 'draw', function () {
  const s = this.seaSub;
  if (this.seaIn && s)
    this.spots.forEach((c, i) => {
      if (!SAVE.cogs.includes(i) && Math.hypot(c[0] - s.x, c[1] - s.y, c[2] - s.z) < 4.2) {
        const at = this.seat();
        this.spots[i] = [at[0], at[1] + 0.9, at[2]];
      }
    });
  /* a cog that touches the hull is his */ SEA.old.draw.call(this);
});
seaOn(RUN, 'hud', function () {
  this.seaLight();
  const b = this.seaBubble;
  if (b) {
    ring(b[0], b[1], b[2], '#fff', 3, 0, 6.3, 0.8);
    ring(b[0], b[1], b[2] * 0.82, '#fff', 4, 3.6, 4.6, 0.8);
  }
  if (this.ride && this.seaIn) this.seaHud();
  else SEA.old.hud.call(this);
});
{
  const key = RUN.key;
  RUN.key = function (k) {
    if (this.seaIn && this.seaThings) {
      const l = k.toLowerCase();
      if (l === 'h') return this.seaToot();
      if (l === 'l') return this.seaLamp();
      if (l === ' ') {
        this.touch = false;
        this.keys.add(' ');
        return;
      }
    }
    key.call(this, k);
  };
}
