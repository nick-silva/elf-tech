/* ===== the train: free building can move all three vehicles, and play mode can drive them. Sets without a railway never notice this file ===== */
[
  'railwheel',
  'railframe',
  'railplate',
  'railrod',
  'railboil',
  'railsmoke',
  'raillamp',
  'railchim',
  'raildome',
  'railwhis',
  'railcab',
  'railcabs',
  'railcoal',
  'railregs',
  'railplough',
  'railhook',
  'railfloorc',
  'railside',
  'railend',
  'railbench',
  'railstring',
  'railbox',
  'railroof',
  'railvrail',
  'railtail',
  'railblade',
  'railarm',
  'railgarm',
  'railgoose',
  'railglow',
  'railedge',
  'railname',
  'railtread',
  'railbell',
  'railglim',
  'railbird'
].forEach(t => DECOR.add(t));
SND.railtoot = function (v = 1) {
  for (const n of [69, 73, 76]) {
    this.reed([n], 0.1 * v, 0.16);
    setTimeout(() => this.reed([n], 0.11 * v, 0.62), 230);
  }
};
SND.railchuff = function (v, k) {
  if (this.noise) this.noise(0.11, 620 + k * 40, 0.9, v);
  else this.brick(v * 0.8, 9);
};
const railOld = { free: B.free, unfree: B.unfree, freeDown: B.freeDown, aim: B.aim, freeDraw: B.freeDraw };
for (const k of [
  'be',
  'step',
  'around',
  'solid',
  'legsOn',
  'legsOff',
  'boxPush',
  'boxFloor',
  'seat',
  'climb',
  'drive',
  'hop',
  'hud',
  'pull',
  'swing',
  'enter',
  'leave',
  'key'
])
  railOld[k] = RUN[k];
const railOn = f =>
  function (...a) {
    return SET.rail ? f.apply(this, a) : railOld[f.name].apply(this, a);
  }; // f.name picks the old one
const railTurn = (x, z, h) => {
  const c = Math.cos(h),
    s = Math.sin(h);
  return [x * c + z * s, z * c - x * s];
}; // from a vehicle's own directions to the track's
const railAng = a => ((((a + Math.PI) % 6.2832) + 6.2832) % 6.2832) - Math.PI,
  railMod = (a, n) => ((a % n) + n) % n;
/* ---- free building: one vehicle at a time is "the creature", whichever was touched last ---- */
const railPark = (G, i) => {
  const l = B.railcars && B.railcars[i];
  if (!l || l === B.beast) return;
  const b = RAILCARS[i].at;
  G.premultiply(
    M4()
      .makeRotationY((l.rv * Math.PI) / 4)
      .setPosition(l.x, l.yv, l.z)
      .multiply(M4().makeTranslation(-b[0], -b[1], -b[2]))
  );
};
Object.assign(B, {
  free: railOn(function free() {
    this.beast = this.railcars = null;
    railOld.free.call(this);
    this.railcars = RAILCARS.map((c, i) => {
      if (!i) {
        this.beast.railcar = 0;
        return this.beast;
      }
      const id = 'railcar-' + i,
        v = Array.isArray(SAVE.free[id]) ? SAVE.free[id] : [...c.at, 0];
      return {
        id,
        beast: true,
        railcar: i,
        pieces: [],
        x: +v[0],
        y: +v[1],
        z: +v[2],
        r: v[3] | 0,
        pose: 0,
        rv: v[3] | 0,
        yv: +v[1]
      };
    });
  }),
  unfree() {
    railOld.unfree.call(this);
    this.railcars = null;
  },
  freeDown(x, y) {
    if (this.railcars) {
      const h = this.hit(rayAt(x, y)),
        p = h && h.ref,
        l = p && !p.id && this.railcars.find((c, i) => RAILCARS[i].g === p.g);
      if (l) this.beast = l;
    }
    return railOld.freeDown.call(this, x, y);
  },
  // on a wide board the next spot gets the middle of the screen
  aim: railOn(function aim(p) {
    railOld.aim.call(this, p);
    const s = STEPS[Math.min(this.step, STEPS.length - 1)],
      L = p ? [p] : KIT.slice(s.from, s.to),
      c = V3();
    L.forEach(q => c.add(V3(q.x, q.y + 0.8, q.z)));
    this.focT.copy(c.multiplyScalar(1 / L.length));
  }),
  freeDraw: railOn(function freeDraw() {
    if (this.railcars) {
      const K = 1 - Math.exp(-DT * 14);
      for (const l of this.railcars)
        if (l !== this.beast) {
          l.rv = lerp(l.rv, l.r, K);
          l.yv = lerp(l.yv, l.y, K);
        }
      if (scene === 'play') RUN.railDraw();
    }
    railOld.freeDraw.call(this);
  })
});
/* ---- play mode. The train has one number for where it is: how far along the track the engine's middle stands. So it can never be off the rails, and never be stuck ---- */
const RAILR = 0.82,
  RAILTOP = 13,
  RAILBACK = 5;
const RAILSEATS = {
  cab: [0, -0.66, 1.82, -1.9],
  mate: [0, 0.68, 1.82, -1.95],
  van: [2, -0.5, 1.3, -1.5],
  me: [1, -0.62, 1.3, 0],
  0: [1, 0.62, 1.3, 1.75],
  1: [1, 0.62, 1.3, 0],
  2: [1, 0.62, 1.3, -1.75]
};
// inside the hollow hill, or inside its twelve steps: nobody is ever put down there
const railHill = (x, z) => (z < -9 && z > -24.3 && Math.abs(x) < 8.8) || (z < -6.4 && z > -10 && x > -13.1 && x < 1.3);
Object.assign(RUN, {
  // bricks somebody left on the line are not walls. The plough clears them, so they stay out of the solid world
  solid: railOn(function solid() {
    const L = (this.railBits = []),
      v = V3();
    for (const l of B.loose) {
      if (l.fig || l.on) continue;
      const m = B.matOf(l),
        T = l.tri,
        n = Math.max(1, Math.ceil(T.length / 1200)) * 3;
      let on = false;
      for (let i = 0; i < T.length && !on; i += n) {
        v.set(T[i], T[i + 1], T[i + 2]).applyMatrix4(m);
        on = v.y > 0.7 && v.y < 6.4 && railOff(v.x, v.z) < 2;
      }
      if (on) L.push({ l, was: [l.x, l.y, l.z, l.r], kind: l.item });
    }
    L.forEach(b => {
      b.l.item = b.kind || 'rail';
    });
    railOld.solid.call(this);
    L.forEach(b => {
      b.l.item = b.kind;
    });
  }),
  legsOn: railOn(function legsOn() {
    this.legs = null;
    const off = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => off.add(p.i)));
    const T = (this.rail = {
      s: RAILHOME,
      v: 0,
      way: 0,
      hold: 9,
      went: 0,
      phase: 0,
      puffs: [],
      crew: [],
      cars: [],
      fares: +SAVE.fares || 0,
      wait: 0,
      still: 0,
      brake: false,
      gate: 1,
      spin: 0
    });
    railUp.gate = 1;
    T.cars = RAILCARS.map((def, i) => {
      const g = new Geo(),
        P = KIT.filter(p => p.g === def.g && !off.has(p.i)),
        zs = [...new Set(KIT.filter(p => p.g === def.g && p.t === 'railwheel').map(p => p.x))].sort((a, b) => a - b),
        W = [];
      for (const p of P) {
        const z = p.x - def.at[0],
          x = def.at[2] - p.z;
        g.grp = 0;
        if (p.t === 'railwheel') g.grp = zs.indexOf(p.x) + 1;
        if (p.t === 'railrod') g.grp = 4;
        g.at(x, p.y - def.at[1], z, ((p.r - def.q) * Math.PI) / 2);
        drawPiece(g, p);
        hidePiece(p.i, true);
      }
      g.at();
      g.grp = 0;
      const o = thing(g, { uLA: 0.6 });
      o.u.uCutK = CUT.own;
      o.matrixAutoUpdate = false;
      main3.add(o);
      zs.forEach(x => W.push(x - def.at[0]));
      return { def, P, o, W, r: i ? 0.5 : 0.8, x: 0, y: def.at[1], z: 0, h: 0 };
    });
    T.smoke = new Batch({ key: 'railpuff', t: 'railpuff', a: [], c: 'white' }, 26, { uLA: 0 });
    main3.add(T.smoke.o);
    T.clock = KIT.find(p => p.t === 'railclock' && !off.has(p.i));
    if (T.clock) hidePiece(T.clock.i, true);
    this.railPose();
    this.railOnBoard = null;
    this.railTip = 0;
    // anybody left standing on the train or under it by free building
    const moved = B.railcars.some((l, i) => Math.hypot(l.x - RAILCARS[i].at[0], l.z - RAILCARS[i].at[2]) > 0.6 || l.r % 8);
    if (moved) this.railSay = NOW + 1.5;
    for (const l of B.loose)
      if (l.fig && this.railGap(l) < 0.3 && l.y > 0.3 && l.y < 7) {
        const i = [0, 1, 2].find(k => !T.crew.some(c => c.at === k));
        if (i != null && l.y > 1.9 && l.fig !== this.who) this.railBoard(l, i);
        else if (l.y < 1.9) this.railShoo(l, true);
      }
  }),
  legsOff() {
    const T = this.rail;
    if (T) {
      T.crew.forEach(c => this.railOff1(c, true));
      (this.railBits || []).forEach(({ l, was }) => {
        [l.x, l.y, l.z, l.r] = was;
        l.yv = l.y;
        l.rv = l.r;
        l.railhop = null;
      });
      B.loose.forEach(l => {
        l.railhop = null;
      });
      T.cars.forEach(c => {
        c.P.forEach(p => hidePiece(p.i, false));
        main3.remove(c.o);
        c.o.free();
      });
      main3.remove(T.smoke.o);
      T.smoke.free();
      if (T.clock) hidePiece(T.clock.i, false);
      if (T.face) {
        main3.remove(T.face);
        T.face.free();
      }
      SND.motor(0);
    }
    this.rail = this.railBits = this.railOnBoard = null;
    railUp.gate = null;
    railOld.legsOff.call(this);
  },
  enter: railOn(function enter(a) {
    railOld.enter.call(this, a);
    SND.motor(0);
  }),
  leave() {
    if (this.rail) SND.motor(0);
    railOld.leave.call(this);
  },
  be: railOn(function be(k) {
    const T = this.rail;
    if (this.railOnBoard) {
      this.railOnBoard = null;
      if (T) T.brake = true;
    }
    if (T) {
      const c = T.crew.find(q => q.l.fig === k);
      if (c) this.railOff1(c, true);
    }
    railOld.be.call(this, k);
    if (T && this.p.y < 7) {
      const c = T.cars[0];
      if (Math.hypot(c.x - this.p.x, c.z - this.p.z) < 16) {
        this.h = Math.atan2(c.x - this.p.x, c.z - this.p.z);
        this.yaw = this.h + Math.PI + (SET.view.turn || 0);
      }
    }
  }),
  /* ---- where things are ---- */
  railPose(s = this.rail.s, L = this.rail.cars) {
    const w = this.rail.way;
    L.forEach(c => {
      const m = s - c.def.back,
        a = railAt(w, m + c.def.ax),
        b = railAt(w, m - c.def.ax);
      c.x = (a.x + b.x) / 2;
      c.z = (a.z + b.z) / 2;
      c.h = Math.atan2(a.x - b.x, a.z - b.z);
    });
    return L;
  },
  railSpot(at) {
    const [i, x, y, z] = RAILSEATS[at],
      c = this.rail.cars[i],
      [X, Z] = railTurn(x, z, c.h);
    return [c.x + X, c.y + y, c.z + Z];
  },
  // from a person to the nearest box of one vehicle, or of the whole train
  railGapTo(c, p) {
    const [X, Z] = railTurn(p.x - c.x, p.z - c.z, -c.h);
    let m = 99;
    for (const b of c.def.boxes)
      m = Math.min(m, Math.hypot(Math.max(0, Math.abs(X - b[0]) - b[2]), Math.max(0, Math.abs(Z - b[1]) - b[3])));
    return m;
  },
  railGap(p, L = this.rail.cars) {
    return Math.min(...L.map(c => this.railGapTo(c, p)));
  },
  railBox(p, f) {
    for (const c of this.rail.cars) {
      if (Math.abs(p.x - c.x) + Math.abs(p.z - c.z) > 9) continue;
      const [X, Z] = railTurn(p.x - c.x, p.z - c.z, -c.h);
      for (const b of c.def.boxes) {
        const ex = X - b[0],
          ez = Z - b[1],
          ox = Math.max(Math.abs(ex) - b[2], 0) * Math.sign(ex),
          oz = Math.max(Math.abs(ez) - b[3], 0) * Math.sign(ez),
          d = Math.hypot(ox, oz);
        if (d > 0.85) continue;
        const r = f(c, b, d, ex, ez, ox, oz);
        if (r) {
          const [x, z] = railTurn(r[0], r[1], c.h);
          p.x += x;
          p.z += z;
          return true;
        }
      }
    }
    return false;
  },
  boxPush: railOn(function boxPush(p, y) {
    if (!this.rail) return false;
    let hit = false;
    const R = RAILR;
    for (
      let i = 0;
      i < 4 &&
      this.railBox(p, (c, b, d, ex, ez, ox, oz) => {
        if (d > R - 0.004 || y > c.y + b[4] - 0.45 || y + 2.4 < c.y) return null;
        if (d > 1e-4) return [(ox / d) * (R - d), (oz / d) * (R - d)];
        const a = b[2] + R - Math.abs(ex),
          q = b[3] + R - Math.abs(ez);
        return a < q ? [(ex < 0 ? -1 : 1) * a, 0] : [0, (ez < 0 ? -1 : 1) * q];
      });
      i++
    )
      hit = true;
    return hit;
  }),
  boxFloor: railOn(function boxFloor(x, z, top) {
    let f = -99;
    if (this.rail)
      this.railBox({ x, z }, (c, b, d) => {
        const h = c.y + b[4];
        if (d < 0.5 && h <= top && h > f) {
          f = h;
          this.railRoof = c;
        }
      });
    return f;
  }),
  /* ---- getting on and off ---- */
  around: railOn(function around() {
    if (this.lift) return null;
    if (this.ride && this.railOnBoard) return { label: 'Step off', fn: () => this.hop() };
    const b = B.beast;
    B.beast = null;
    let a = railOld.around.call(this);
    B.beast = b;
    if (!this.rail) return a;
    let near = null,
      m = 2.6;
    for (const c of this.rail.cars)
      if (Math.abs(this.p.y - c.y) < 4.4) {
        const g = this.railGapTo(c, this.p);
        if (g < 2.6 && g - (c.def.g === 3 ? 0.9 : 0) < m) {
          m = g - (c.def.g === 3 ? 0.9 : 0);
          near = c;
        }
      }
    if (near && a && (a.label === 'Wave' || (a.npc && Math.hypot(a.npc.x - this.p.x, a.npc.z - this.p.z) > m + 1))) {
      const at = near.def.g === 3 ? 'cab' : near.def.g === 4 ? 'me' : 'van';
      a = { label: at === 'cab' ? 'Drive' : 'Ride', fn: () => this.railGetOn(at) };
    }
    return a;
  }),
  railGetOn(at) {
    this.railOnBoard = at;
    this.climb();
  },
  seat: railOn(function seat() {
    return this.railSpot(this.railOnBoard || 'cab');
  }),
  climb: railOn(function climb() {
    const at = this.railOnBoard,
      T = this.rail;
    if (!at) return;
    this.lift = {
      to: this.seat(),
      from: this.p.toArray(),
      t: 0,
      d: 0.45,
      up: 1.7,
      seat: true,
      then: () => {
        if (!this.railOnBoard) return;
        this.pit = clamp(this.pit, 0.42, 0.62);
        if (NOW - this.tip < 28) this.tip = NOW - 28;
        this.ride = this.onBeast = true;
        this.stuck = null;
        T.brake = false;
        this.railBackT = false;
        const c = T.cars[RAILSEATS[at][0]];
        this.yaw += 6.2832 * Math.round((c.h + Math.PI - this.yaw) / 6.2832);
        if (at === 'cab') {
          this.railMate();
          if (!T.told) {
            T.told = 1;
            this.tell(
              'Dumpling is yours. Push up to go, pull down to slow, let go and she keeps rolling.' +
                (this.touch || !wide ? '' : ' H is the whistle.')
            );
          }
        } else {
          T.hold = Math.min(T.hold, 1.6);
          if (!T.told2) {
            T.told2 = 1;
            this.tell('Tickets are free today. Sit back. She knows the way.');
          }
        }
      }
    };
    SND.lift();
  }),
  // out beside the train, never onto the line. If nothing beside it has room, back to the platform
  hop: railOn(function hop() {
    const T = this.rail,
      at = this.railOnBoard,
      p = this.p;
    this.ride = this.onBeast = false;
    this.railOnBoard = null;
    if (!T || !at) return;
    if (at === 'cab') T.brake = true;
    SND.motor(0);
    SND.lift();
    this.jumps = this.air = 0;
    this.stuck = null;
    this.v.set(0, 0, 0);
    const c = T.cars[RAILSEATS[at][0]],
      from = p.toArray(),
      z0 = RAILSEATS[at][3];
    let to = null;
    const ok = (x, z, top) => {
      if (Math.abs(x) > bench.R - 2 || Math.abs(z) > bench.R - 2 || railOff(x, z) < 2.75 || railHill(x, z)) return null;
      const f = this.w.floor(x, z, top, true);
      if (
        f < -0.5 ||
        f > 7.6 ||
        !this.fits(x, f + 0.02, z) ||
        B.loose.some(l => l.fig && l !== this.me && !T.crew.some(q => q.l === l) && Math.hypot(l.x - x, l.z - z) < 1.2) ||
        !this.roomy(V3(x, f + 0.02, z))
      )
        return null;
      return [x, f + 0.02, z];
    };
    for (const d of [3.2, 3.8, 4.6, 5.6, 7])
      for (const z of [z0, z0 + 1.8, z0 - 1.8, z0 + 4, z0 - 4])
        for (const s of [this.railSide || 1, -(this.railSide || 1)])
          if (!to) {
            const [X, Z] = railTurn(s * d, z, c.h);
            to = ok(c.x + X, c.z + Z, c.y + 1.6);
            if (to) this.railSide = s;
          }
    if (!to) for (const q of SET.rail.stand) if (!to) to = ok(q[0], q[2], q[1] + 0.4);
    if (!to) to = [0, -0.08, 34];
    this.safe.set(...to);
    this.lift = {
      to,
      from,
      t: 0,
      d: 0.4 + Math.min(0.9, Math.hypot(to[0] - from[0], to[2] - from[2]) / 30),
      up: 1.4 + Math.hypot(to[0] - from[0], to[2] - from[2]) * 0.12
    };
  }),
  /* ---- the other people ---- */
  railBoard(l, at) {
    const T = this.rail;
    if (T.crew.some(c => c.at === at || c.l === l)) return;
    l.railhop = null;
    T.crew.push({ l, at, was: [l.x, l.y, l.z, l.r0 != null ? l.r0 : l.r], from: [l.x, l.y, l.z], t: 0, went: 0 });
    l.r0 = null;
    SND.lift();
  },
  // a crew member gets off: onto a free place on the platform, or (now) straight back to where they were before
  railOff1(c, now) {
    const T = this.rail,
      l = c.l;
    T.crew = T.crew.filter(q => q !== c);
    if (now) {
      [l.x, l.y, l.z, l.r] = c.was;
      l.yv = l.y;
      l.rv = l.r;
      return;
    }
    const to =
      SET.rail.stand.find(
        q =>
          (this.ride || Math.hypot(this.p.x - q[0], this.p.z - q[2]) > 1.4) &&
          B.loose.every(
            o =>
              !o.fig ||
              o === l ||
              Math.hypot((o.railhop ? o.railhop.to[0] : o.x) - q[0], (o.railhop ? o.railhop.to[2] : o.z) - q[2]) > 1.3
          )
      ) || c.was;
    l.railhop = { t: 0, from: [l.x, l.y, l.z], to: to.slice(0, 3) };
    l.r = 0;
    l.railT = NOW + 8;
  },
  // somebody keeps the driver company
  railMate() {
    const T = this.rail,
      c = T.cars[0];
    if (T.crew.some(q => q.at === 'mate')) return;
    const l = ['railtilda', 'railbiscuit']
      .map(k => B.figOf(k))
      .find(
        l =>
          l && l !== this.me && !T.crew.some(q => q.l === l) && Math.hypot(l.x - c.x, l.z - c.z) < 15 && Math.abs(l.y - c.y) < 3
      );
    if (l) this.railBoard(l, 'mate');
  },
  // out of the way, and quickly
  railShoo(l, quiet) {
    if (l.railhop) return;
    const q = (railOff(l.x, l.z), railOff.at),
      c = Math.cos(q.h),
      s = Math.sin(q.h),
      side = (l.x - q.x) * c - (l.z - q.z) * s < 0 ? -1 : 1;
    let to = null;
    const free = (x, z) => {
      if (Math.abs(x) > 60 || Math.abs(z) > 60 || railOff(x, z) < 2.7 || railHill(x, z)) return null;
      const f = this.w.floor(x, z, l.y + 1.9, true);
      return f > l.y - 1.6 &&
        this.fits(x, f + 0.02, z) &&
        B.loose.every(
          m =>
            !m.fig ||
            m === l ||
            Math.hypot((m.railhop ? m.railhop.to[0] : m.x) - x, (m.railhop ? m.railhop.to[2] : m.z) - z) > 1.35
        ) &&
        (this.ride || Math.hypot(this.p.x - x, this.p.z - z) > 1.4)
        ? [x, f, z]
        : null;
    };
    for (const d of [3, 3.7, 4.6, 6, 8])
      for (const a of [0, 1.5, -1.5, 3.5])
        for (const k of [side, -side]) if (!to) to = free(q.x + k * d * c + a * s, q.z - k * d * s + a * c);
    for (const p of SET.rail.stand) if (!to) to = free(p[0], p[2]) || null;
    if (!to)
      for (let i = 0; i < 12 && !to; i++) {
        const x = -22 + i * 4;
        if (
          B.loose.every(
            m =>
              !m.fig ||
              m === l ||
              Math.hypot((m.railhop ? m.railhop.to[0] : m.x) - x, (m.railhop ? m.railhop.to[2] : m.z) - 30) > 1.4
          )
        )
          to = [x, -0.1, 30];
      }
    if (!to) to = [30, -0.1, 0];
    l.railhop = { t: 0, from: [l.x, l.y, l.z], to };
    if (quiet) return;
    if (Math.hypot(l.x - this.p.x, l.z - this.p.z) < 26) {
      SND.who(l.fig);
      const S = [
        'Whoa! Lovely whistle!',
        'I was just admiring the rails!',
        'Right. Yes. Train.',
        'Do carry on!',
        'That is what the plough is for!'
      ];
      this.railN = (this.railN || 0) + 1;
      this.bub = { l, s: S[this.railN % S.length], t: NOW - 3.2 };
    }
  },
  // the plough: a loose brick on the line hops off to one side
  railClear(b) {
    const l = b.l;
    if (b.done) return;
    b.done = true;
    const x0 = l.box.max.x - l.box.min.x,
      z0 = l.box.max.z - l.box.min.z,
      r = Math.hypot(x0, z0) / 2;
    railOff(l.x, l.z);
    const q = railOff.at,
      c = Math.cos(q.h),
      s = Math.sin(q.h),
      side = (l.x - q.x) * c - (l.z - q.z) * s < 0 ? -1 : 1;
    let to = null;
    for (const d of [2.3 + r, 4 + r, 7 + r, 12 + r, 18 + r])
      for (const k of [side, -side])
        if (!to) {
          const x = q.x + k * d * c,
            z = q.z - k * d * s;
          if (railOff(x, z) > r + 1.9 && Math.abs(x) < 60 && Math.abs(z) < 60) to = [x, this.w.floor(x, z, 9, true), z];
        }
    if (!to) to = [32 + r, -0.1, l.z];
    l.railhop = { t: 0, from: [l.x, l.y, l.z], to, toss: true };
    SND.clack(0.9, 2);
    buzz(12);
    if (NOW - (this.railTossT || -9) > 6) {
      this.railTossT = NOW;
      this.tell('That was a brick on the line. The plough has filed it beside the line.');
    }
  },
  railPeople(dt) {
    const T = this.rail;
    for (const l of B.loose)
      if (l.railhop) {
        const H = l.railhop;
        H.t += dt;
        const k = clamp(H.t / (H.toss ? 0.7 : 0.45));
        l.x = lerp(H.from[0], H.to[0], k);
        l.z = lerp(H.from[2], H.to[2], k);
        l.y = l.yv = lerp(H.from[1], H.to[1], k) + Math.sin(k * Math.PI) * (H.toss ? 3 : 1.8);
        if (H.toss) l.rv = l.r + (1 - k) * 8;
        if (k >= 1) l.railhop = null;
      }
    for (const c of T.crew) {
      c.t += dt;
      const to = this.railSpot(c.at),
        k = clamp(c.t / 0.5),
        l = c.l;
      l.x = lerp(c.from[0], to[0], k);
      l.z = lerp(c.from[2], to[2], k);
      l.y = l.yv = lerp(c.from[1], to[1], k) + Math.sin(k * Math.PI) * 1.6;
    }
  },
  /* ---- the running of the train. go: 1 push, -1 pull, 0 leave it. by: who decides ---- */
  railRun(dt, by, go) {
    const T = this.rail,
      len = () => RAILWAYS[T.way].len;
    T.push = 0;
    if (by === 'me') {
      if (go > 0) {
        T.push = 1;
        const A = T.v < 0 ? 8 : 4.4 * (1 - T.v / (RAILTOP + 3));
        T.v = Math.min(RAILTOP, T.v + A * go * dt);
      } else if (go < 0) {
        if (T.v > 0.05 && !this.railBackT) T.v = Math.max(0, T.v + 8 * go * dt);
        else if (this.railBackT) {
          T.push = 1;
          T.v = Math.max(-RAILBACK, T.v + 4 * go * dt);
        } else {
          T.v = 0;
          T.wait += dt;
          if (T.wait > 0.7) {
            this.railBackT = true;
            T.wait = 0;
          }
        }
      } else {
        T.v -= Math.sign(T.v) * Math.min(Math.abs(T.v), 0.22 * dt);
        if (Math.abs(T.v) < 0.12) T.v = 0;
      }
      if (go >= 0 && T.v <= 0.05) this.railBackT = true;
      if (T.v > 0.05) {
        this.railBackT = false;
        T.wait = 0;
      }
      T.hold = 6;
    } else {
      // she looks after herself: home to the platform, a rest, and round again
      const d = railMod(RAILHOME - T.s, len());
      let want = by === 'ride' ? 9 : 6.4;
      if (T.brake) {
        want = 0;
        if (Math.abs(T.v) < 0.05) {
          T.v = 0;
          T.brake = false;
          T.hold = 7;
          T.went = 30;
        }
      } else if (T.hold > 0) {
        T.hold -= dt;
        want = 0;
        if (T.hold <= 0) {
          this.railMate();
          if (Math.hypot(T.cars[0].x - this.p.x, T.cars[0].z - this.p.z) < 40) SND.railtoot(0.5);
        }
      } else if (T.went > 12) want = Math.min(want, Math.sqrt(2 * 3.2 * Math.max(0, d - 0.02)) + 0.12);
      const foot = !this.ride && !this.lift,
        me = this.p;
      if (foot && want > 0 && me.y < 4.4) {
        const see = 2.4 + (T.v * T.v) / 9;
        for (let k = 0; k <= see; k += 0.8) {
          const q = railAt(T.way, T.s + 4.2 + k);
          if (Math.hypot(q.x - me.x, q.z - me.z) < 2.3) {
            want = 0;
            T.seen = NOW;
            break;
          }
        }
      }
      if (this.lift && this.lift.seat && by !== 'ride') want = 0;
      T.push = want > T.v + 0.2 ? 1 : 0;
      T.v += clamp(want - T.v, -9 * dt, 2.6 * dt);
      if (T.went > 12 && T.hold <= 0 && d < 0.12 + T.v * dt && !T.brake) {
        T.s += d;
        T.v = 0;
        T.hold = by === 'ride' ? 6.5 : 9;
        T.went = 0;
      }
    }
    // a small step along the line, unless somebody on foot is standing against her
    let ds = T.v * dt;
    if (ds) {
      const foot = !this.ride && !this.lift && this.p.y < 4.2 && this.p.y > -1;
      if (foot && !this.onBeast) {
        const g0 = this.railGap(this.p),
          old = T.cars.map(c => [c.x, c.z, c.h]);
        this.railPose(T.s + ds);
        const g1 = this.railGap(this.p);
        if (g1 < 0.95 && g1 < g0 - 1e-5) {
          T.cars.forEach((c, i) => {
            [c.x, c.z, c.h] = old[i];
          });
          T.v = 0;
          ds = 0;
          T.seen = NOW;
        }
      }
      if (T.seen === NOW && NOW - (this.railWaitT || -99) > 9) {
        this.railWaitT = NOW;
        this.tell('She is waiting for you to step off the line. She has very good manners and very big wheels.');
        SND.railtoot(0.4);
      }
    }
    if (ds) {
      const roof = this.onBeast && !this.ride && !this.lift && !this.air ? this.railRoof : null,
        a = roof && [roof.x, roof.z, roof.h];
      T.s += ds;
      if (T.s >= len() || T.s < 0) T.s = railMod(T.s, len());
      if (T.s > 17 && T.s < RAILBOTH - 4.5) T.way = this.open ? 1 : 0;
      this.railPose();
      T.went += Math.abs(ds);
      T.spin += ds;
      T.crew.forEach(c => {
        c.went += Math.abs(ds);
      });
      if (roof) {
        const [x, z] = railTurn(this.p.x - a[0], this.p.z - a[1], roof.h - a[2]),
          nx = roof.x + x,
          nz = roof.z + z;
        if (!this.w.push({ x: nx, z: nz }, this.p.y + 1.5, 0.38, true)) {
          this.p.x = nx;
          this.p.z = nz;
          this.h += roof.h - a[2];
          this.yaw += roof.h - a[2];
          this.stuck = null;
        }
      }
      const L = T.cars,
        nose = T.v > 0 ? L[0] : L[2],
        look = Math.abs(T.v) * 0.5;
      for (const l of B.loose)
        if (l.fig && l !== this.me && !l.railhop && l.y < 3.2 && !T.crew.some(c => c.l === l)) {
          if (Math.abs(l.x - nose.x) + Math.abs(l.z - nose.z) > 22) {
            if (this.railGap(l) > 0.35) continue;
          }
          const n = { x: nose.x, z: nose.z, h: nose.h, def: nose.def };
          let hit = this.railGap(l) < 0.4;
          for (let k = 0.5; k <= look + 1 && !hit; k += 0.8) {
            this.railPose(T.s + Math.sign(T.v) * k, [n]);
            hit = this.railGapTo(n, l) < 0.8;
          }
          if (hit) this.railShoo(l);
        }
      for (const b of this.railBits || [])
        if (!b.done) {
          const r = Math.hypot(b.l.box.max.x - b.l.box.min.x, b.l.box.max.z - b.l.box.min.z) / 2;
          if (Math.hypot(b.l.x - nose.x, b.l.z - nose.z) < r + 5.6 && this.railGapTo(nose, b.l) < r + 0.9) this.railClear(b);
        }
    }
    // at the platform people get off, and other people get on
    const home = Math.abs(T.s - RAILHOME) < 3.2;
    if (home && Math.abs(T.v) < 0.02) {
      T.still += dt;
      if (T.still > 0.5 && !T.swap) {
        T.swap = 1;
        this.railSwap(by);
      }
    } else {
      T.still = 0;
      if (!home) T.swap = 0;
    }
    // the gates come down in good time and go up behind the van
    const d = railMod(4 - T.s, len()),
      e = railMod(T.s - 4, len()),
      shut = d < 15 || e < 18.5;
    T.gate = clamp(T.gate + (shut ? -dt : dt) * 1.1);
    railUp.gate = ease(T.gate);
    // noise and steam
    const v = Math.abs(T.v),
      far = clamp(1.25 - Math.hypot(T.cars[0].x - this.p.x, T.cars[0].z - this.p.z) / 42);
    T.phase += (v * dt) / 1.7;
    if (T.phase > 1) {
      T.phase %= 1;
      T.beat = ((T.beat || 0) + 1) % 4;
      if (far > 0) SND.railchuff((T.push ? 0.5 : 0.22) * far, T.beat ? 0 : 3);
      this.railPuff(T.push ? 1 : 0.6);
    } else if (!v && Math.random() < dt * 1.3) this.railPuff(0.45);
    SND.motor(far > 0 && v > 0.3 ? 0.02 * far * clamp(v / 9 + 0.2) : 0, 38 + v * 2.2);
  },
  railPuff(k) {
    const T = this.rail,
      c = T.cars[0],
      [X, Z] = railTurn(0, 2.5, c.h),
      s = T.v;
    if (T.puffs.length > 24) T.puffs.shift();
    T.puffs.push({
      x: c.x + X,
      y: c.y + 5.1,
      z: c.z + Z,
      vx: Math.sin(c.h) * s * 0.35 + (Math.random() - 0.5) * 0.5,
      vz: Math.cos(c.h) * s * 0.35 + (Math.random() - 0.5) * 0.5,
      t: 0,
      k: 0.3 + k * 0.32
    });
  },
  railSwap(by) {
    const T = this.rail,
      err = T.s - RAILHOME,
      off = T.crew.filter(c => c.at !== 'mate' && c.went > 40);
    off.forEach(c => this.railOff1(c));
    if (off.length) {
      T.fares += off.length;
      SAVE.fares = T.fares;
      store();
    }
    const ok = l =>
      l.fig &&
      l !== this.me &&
      l.fig !== 'railpinch' &&
      (T.crew.some(c => c.at === 'mate') || !/tilda|biscuit/.test(l.fig)) &&
      !l.railhop &&
      !(l.railT > NOW) &&
      !T.crew.some(c => c.l === l) &&
      l.y > 1.2 &&
      l.y < 2.6 &&
      Math.abs(l.x) < 12 &&
      l.z > 7.9 &&
      l.z < 18;
    const wait = B.loose.filter(ok).sort((a, b) => (a.z < b.z ? 1 : -1));
    let n = 0;
    for (const at of [0, 1, 2])
      if (!T.crew.some(c => c.at === at) && wait.length) {
        this.railBoard(wait.shift(), at);
        n++;
      }
    if (by !== 'me' || T.went < 40) return;
    T.went = 0;
    const e = Math.abs(err),
      near =
        e < 0.35
          ? 'Stopped on the mark. Mr. Pinch has put his watch away and is clapping.'
          : e < 1.2
            ? 'A very decent stop.'
            : err > 0
              ? 'A little long. The passengers will walk. It is good for them.'
              : 'A little short. Close enough for snow.';
    this.tell(
      near +
        (off.length
          ? ` ${off.length === 1 ? 'One passenger' : off.length === 2 ? 'Two passengers' : 'Three passengers'} home safe.`
          : '') +
        (n ? ' All aboard for another go.' : '')
    );
    if (e < 0.35) {
      SND.link();
      sparks(W / 2, H * 0.3, 30, ['#fff', GOLD], 260);
    } else SND.relay(2);
  },
  drive: railOn(function drive(dt, dx, dz, q) {
    const T = this.rail,
      p = this.p,
      at = this.railOnBoard;
    if (!at || !T) {
      this.ride = false;
      return;
    }
    const s = Math.sin(this.yaw),
      o = Math.cos(this.yaw),
      my = -(s * dx + o * dz),
      go = at === 'cab' && Math.abs(my) > 0.25 ? clamp(my * 1.2, -1, 1) : 0;
    this.railRun(dt, at === 'cab' ? 'me' : 'ride', go);
    const c = T.cars[RAILSEATS[at][0]];
    p.set(...this.seat());
    this.v.set(0, 0, 0);
    this.sp = this.air = this.jumps = 0;
    this.onBeast = true;
    this.h = c.h;
    this.idle = 0;
    if (!this.looks.size && (!this.lookT || NOW - this.lookT > 0.9))
      this.yaw += railAng(c.h + Math.PI - this.yaw) * (1 - Math.exp(-dt * 2.6));
  }),
  step: railOn(function step(dt) {
    if (!this.rail) return railOld.step.call(this, dt);
    this.stung = NOW;
    if (!this.ride) this.railRun(dt, 'self', 0);
    this.railPeople(dt);
    railOld.step.call(this, dt);
    if (this.railSay && NOW > this.railSay) {
      this.railSay = 0;
      this.tell('I put the train back on the rails. She was very brave about it.');
    }
    const t = NOW - this.tip;
    if (!this.railTip && t > 14.9 && !this.ride && !this.lift) {
      this.railTip = 1;
      this.tell('The lever with the red knob sets the points. Long way round, or the short cut.');
      this.msgT = NOW + 1.2;
    } else if (this.railTip === 1 && t > 22 && !this.ride) {
      this.railTip = 2;
      if (!this.rail.told) this.tell('Dumpling is in steam. Stand beside her and press Drive.');
    }
  }),
  /* ---- the points ---- */
  railBusy() {
    const T = this.rail,
      s = T.s;
    return s > RAILBOTH - 4.5 && s < RAILBOTH + 18;
  },
  pull: railOn(function pull() {
    if (this.rail && this.railBusy()) {
      SND.nope();
      this.tell('Not while the train is on the points. That is the one rule everybody agrees on.');
      return;
    }
    this.open = 1 - this.open;
    SND.relay(this.open ? 2 : 0);
    SND.clack(1, 3);
    buzz([15, 30, 15]);
    this.tell(
      this.open ? 'Signal up. The train takes the short cut now.' : 'Signal down. The long way round, through the tunnel.'
    );
  }),
  // only the signal arm and the blades move here, so nobody can be in the way
  swing: railOn(function swing(dt) {
    if (this.swung === this.open) return;
    this.swung = this.open ? Math.min(1, this.swung + dt / 0.7) : Math.max(0, this.swung - dt / 0.7);
    if (this.swung === this.open) SND.brick(0.6, 3);
  }),
  key: railOn(function key(k) {
    const l = k.toLowerCase();
    if (this.rail && this.railOnBoard === 'cab' && this.ride) {
      if (l === 'h') {
        this.touch = false;
        return this.railWhistle();
      }
      if (l === 'q') {
        this.touch = false;
        return this.pull();
      }
    }
    railOld.key.call(this, k);
  }),
  railWhistle() {
    if (NOW - (this.railTootT || -9) < 0.5) return;
    this.railTootT = NOW;
    SND.railtoot(1);
    buzz([20, 40, 90]);
    const T = this.rail;
    for (let i = 0; i < 3; i++) this.railPuff(0.8);
    const c = T.cars[0];
    for (const l of B.loose)
      if (l.fig && l !== this.me && !l.railhop && l.y < 1.4 && railOff(l.x, l.z) < 2.3 && Math.hypot(l.x - c.x, l.z - c.z) < 22)
        this.railShoo(l);
  },
  /* ---- pictures ---- */
  railDraw() {
    const T = this.rail;
    if (!T) return;
    for (const c of T.cars) {
      const u = c.o.u.uG.value,
        a = T.spin / c.r,
        shake = Math.abs(T.v) > 0.2 ? Math.sin(T.spin * 3.9 + c.def.back) * 0.018 : c.def.g === 3 ? Math.sin(NOW * 9) * 0.008 : 0;
      u[0].makeTranslation(0, shake, 0);
      c.W.forEach((z, i) => u[i + 1].copy(pivot(0, c.r, z, a, 0, 0)));
      if (c.def.g === 3) u[4].makeTranslation(0, -0.35 * Math.sin(a), 0.35 * (Math.cos(a) - 1));
      c.o.matrix.makeRotationY(c.h).setPosition(c.x, c.y, c.z);
      c.o.matrixWorldNeedsUpdate = true;
    }
    for (const c of T.crew) {
      const k = c.at === 'mate' || c.at === 'cab' ? 0 : 1,
        h = T.cars[k].h / (Math.PI / 4);
      c.l.r = h;
      c.l.rv = c.l.rv + (railAng(((h - c.l.rv) * Math.PI) / 4) / (Math.PI / 4)) * Math.min(1, c.t * 2);
    }
    T.smoke.begin();
    T.puffs = T.puffs.filter(p => (p.t += DT) < 1.5);
    for (const p of T.puffs) {
      const k = p.t / 1.5;
      p.x += p.vx * DT;
      p.z += p.vz * DT;
      p.y += (3.4 - k * 1.4) * DT;
      if (p.y < 6.6 && Math.abs(p.x) < 8.4 && p.z < -16) continue;
      T.smoke.add(
        p.x,
        p.y,
        p.z,
        p.k * (0.35 + 1.1 * Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.8)),
        QT.setFromEuler(EU.set(0, p.t + p.k * 9, 0)),
        clamp((k - 0.55) * 1.6),
        0.3
      );
    }
    T.smoke.end();
    if (T.clock) {
      const d = new Date(),
        key = d.getHours() * 60 + d.getMinutes();
      if (key !== T.key) {
        T.key = key;
        if (T.face) {
          main3.remove(T.face);
          T.face.free();
        }
        const p = T.clock,
          g = new Geo();
        g.railTime = [d.getHours(), d.getMinutes()];
        g.at(p.x, p.y, p.z);
        drawPiece(g, p);
        T.face = thing(g, { uLA: 0.55 });
        main3.add(T.face);
      }
    }
  },
  hud: railOn(function hud() {
    railOld.hud.call(this);
    const T = this.rail;
    if (!T || !this.ride || this.railOnBoard !== 'cab') return;
    const tip = (this.msg && NOW - this.msgT < 5) || NOW - this.tip < 21,
      y = tip && !wide ? (this.pickWho ? 300 : 168) : 78,
      v = Math.abs(T.v),
      len = RAILWAYS[T.way].len,
      d = railMod(RAILHOME - T.s, len),
      home = Math.min(d, len - d);
    plate(14, y, 176, 64, home < 3.2 && v < 0.05 ? RED : '#0b2f7e', 0.88, 9);
    text(T.v < -0.05 ? 'Backwards' : v < 0.05 ? 'Stopped' : 'Speed', 26, y + 24, 16, { c: ICE });
    for (let i = 0; i < 8; i++)
      rect(
        98 + i * 10.5,
        y + 24 - 4 - i * 1.2,
        7,
        4 + i * 1.2,
        i < Math.ceil((v / RAILTOP) * 8 - 0.02) ? GOLD : '#ffffff',
        i < Math.ceil((v / RAILTOP) * 8 - 0.02) ? 1 : 0.22
      );
    text(home < 3.2 ? 'At the platform' : `Platform in ${Math.round(d)}`, 26, y + 49, 19, { w: 700, max: 152 });
    const s = 62,
      X = W - 14 - s,
      Y = H - 14 - 92 - (wide ? 0 : 18) - s - 14,
      but = (id, label, x, y, fn) => {
        dot(x + s / 2, y + s / 2, s / 2, held[id] ? RED : NAVY, 0.8);
        ring(x + s / 2, y + s / 2, s / 2, '#fff', 2, 0, 6.3, 0.9);
        text(label, x + s / 2, y + s / 2 + 6, 17, { al: 'center', w: 700, max: s - 8 });
        button(id, label === 'Toot' ? 'Whistle' : `Points: ${label.toLowerCase()}`, x, y, s, s, fn, { draw: false, quiet: true });
      };
    but('railtoot', 'Toot', X, Y, () => this.railWhistle());
    but('railpoints', this.open ? 'Short' : 'Long', X - s - 12, Y, () => this.pull());
  })
});
