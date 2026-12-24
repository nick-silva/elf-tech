/* ===== cars: free building can move all three, and play mode can drive them. Sets without cars never notice this file ===== */
[
  'racepennant',
  'raceflag',
  'raceslot',
  'racegrid',
  'racebush',
  'racechas',
  'racewheel',
  'racetail',
  'raceside',
  'racenose',
  'racefront',
  'racewing',
  'racerest',
  'racesteer',
  'raceplate',
  'racepipe',
  'racelamp',
  'racescreen',
  'racetub',
  'racebulb',
  'raceroot',
  'racetops',
  'racehorn'
].forEach(t => DECOR.add(t));
const raceOld = { free: B.free, unfree: B.unfree, freeDown: B.freeDown, aim: B.aim, freeDraw: B.freeDraw };
for (const k of [
  'be',
  'step',
  'around',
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
  'leave'
])
  raceOld[k] = RUN[k];
const raceOn = f =>
  function (...a) {
    return SET.raceCars ? f.apply(this, a) : raceOld[f.name].apply(this, a);
  }; // f.name picks the old one
const raceTurn = (x, z, h) => {
  const c = Math.cos(h),
    s = Math.sin(h);
  return [x * c + z * s, z * c - x * s];
}; // from the car's own directions to the track's
/* ---- free building: one car at a time is "the creature", whichever was touched last ---- */
const racePark = (G, i) => {
  const l = B.raceCars && B.raceCars[i];
  if (!l || l === B.beast) return;
  const b = RACECARS[i].at;
  G.premultiply(
    M4()
      .makeRotationY((l.rv * Math.PI) / 4)
      .setPosition(l.x, l.yv, l.z)
      .multiply(M4().makeTranslation(-b[0], -b[1], -b[2]))
  );
};
Object.assign(B, {
  free() {
    raceOld.free.call(this);
    this.raceCars = null;
    if (!SET.raceCars) return;
    this.raceCars = SET.raceCars.map((c, i) => {
      if (!i) {
        this.beast.raceCar = 0;
        return this.beast;
      }
      const v = Array.isArray(SAVE.free['car-' + i]) ? SAVE.free['car-' + i] : [...c.at, 0];
      return {
        id: 'car-' + i,
        beast: true,
        raceCar: i,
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
  },
  unfree() {
    raceOld.unfree.call(this);
    this.raceCars = null;
  },
  freeDown(x, y) {
    if (this.raceCars) {
      const h = this.hit(rayAt(x, y)),
        p = h && h.ref,
        l = p && !p.id && this.raceCars.find((c, i) => SET.raceCars[i].g === p.g);
      if (l) this.beast = l;
    }
    return raceOld.freeDown.call(this, x, y);
  },
  // on a wide board the next spot gets the middle of the screen
  aim(p) {
    raceOld.aim.call(this, p);
    if (!SET.raceCars) return;
    const s = STEPS[Math.min(this.step, STEPS.length - 1)],
      L = p ? [p] : KIT.slice(s.from, s.to),
      c = V3();
    L.forEach(q => c.add(V3(q.x, q.y + 0.6, q.z)));
    this.focT.copy(c.multiplyScalar(1 / L.length));
    const a = (SET.view.look || {})[s.bag];
    if (a != null) {
      this.azT = Math.round((this.azT - a) / 6.2832) * 6.2832 + a;
      this.zT = Math.min(this.zT, 9.5);
    }
  },
  freeDraw() {
    if (this.raceCars) {
      const K = 1 - Math.exp(-DT * 14);
      for (const l of this.raceCars)
        if (l !== this.beast) {
          l.rv = lerp(l.rv, l.r, K);
          l.yv = lerp(l.yv, l.y, K);
        }
      if (scene === 'play') RUN.raceCarsDraw();
    }
    raceOld.freeDraw.call(this);
  }
});
/* ---- play mode ---- */
const CARR = 1.5,
  CARK = [1.75, 0, -1.75]; // a car is three circles in a row
const raceNear = (c, i = c.i) => {
  const P = racePath(),
    n = P.length,
    d = k => {
      const p = P[((k % n) + n) % n];
      return Math.hypot(p.x - c.x, p.z - c.z);
    };
  let b = i == null ? 0 : i,
    m = i == null ? 1e9 : d(i);
  if (i != null)
    for (let k = -10; k <= 10; k++)
      if (d(i + k) < m) {
        m = d(i + k);
        b = i + k;
      }
  if (m > 6)
    for (let k = 0; k < n; k++)
      if (d(k) < m) {
        m = d(k);
        b = k;
      }
  c.off = m;
  return ((b % n) + n) % n;
};
Object.assign(RUN, {
  legsOn: raceOn(function legsOn() {
    this.raceCars = [];
    this.raceCar = null;
    this.legs = null;
    this.stung = NOW;
    const off = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => off.add(p.i)));
    SET.raceCars.forEach((def, i) => {
      const l = B.raceCars[i],
        g = new Geo(),
        q = (def.q * Math.PI) / 2,
        W4 = [];
      const P = KIT.filter(p => p.g === def.g && !off.has(p.i));
      if (!P.length) return;
      for (const p of P) {
        const [x, z] = raceTurn(p.x - def.at[0], p.z - def.at[2], -q);
        g.grp = 0;
        if (p.t === 'racewheel') {
          W4.push([x, p.a[0], z]);
          g.grp = W4.length;
        } else if (p.t === 'racesteer') g.grp = 5;
        g.at(x, p.y - def.at[1], z, ((p.r - def.q) * Math.PI) / 2);
        drawPiece(g, p);
        hidePiece(p.i, true);
      }
      g.at();
      g.grp = 0;
      const o = thing(g, { uLA: 0.6 });
      o.matrixAutoUpdate = false;
      main3.add(o);
      const c = {
        n: this.raceCars.length,
        def,
        P,
        o,
        W4,
        x: l.x,
        y: l.y,
        z: l.z,
        hd: (l.r * Math.PI) / 4 + q,
        v: 0,
        st: 0,
        slip: 0,
        vy: 0,
        up: 0,
        air: 0,
        spin: 0,
        pit: 0,
        rol: 0,
        wake: 1,
        auto: false,
        side: 0,
        i: null
      };
      c.i = raceNear(c);
      this.raceCars.push(c);
    });
    this.raceLap = { on: false, t: 0, far: 0, n: 0, last: 0, best: +SAVE.lap || 0, flash: -9 };
    this.raceGoing = false;
  }),
  legsOff() {
    (this.raceCars || []).forEach(c => {
      c.P.forEach(p => hidePiece(p.i, false));
      main3.remove(c.o);
      c.o.free();
    });
    this.raceCars = this.raceCar = null;
    raceOld.legsOff.call(this);
  },
  enter(a) {
    raceOld.enter.call(this, a);
    if (SET.raceCars) {
      this.raceTip = 0;
      SND.motor(0);
    }
  },
  leave() {
    SND.motor(0);
    raceOld.leave.call(this);
  },
  be(k) {
    if (this.raceCar) {
      this.raceCar = null;
      SND.motor(0);
    }
    raceOld.be.call(this, k);
    if (!this.raceCars) return;
    const b = this.raceCars.find(c => Math.hypot(c.x - this.p.x, c.z - this.p.z) < 11);
    if (b) {
      this.h = Math.atan2(b.x - this.p.x, b.z - this.p.z);
      this.yaw = this.h + Math.PI;
    }
  },
  /* ---- a person on foot, and the cars they bump into or stand on ---- */
  raceCarAt(c, x, z) {
    const [X, Z] = raceTurn(x - c.x, z - c.z, -c.hd);
    return [X, Z, Math.max(0, Math.abs(X) - 1.05), Math.max(0, Math.abs(Z) - 2.6)];
  },
  boxPush: raceOn(function boxPush(p, y) {
    let hit = false;
    const R = 0.8 + 0.72;
    for (const c of this.raceCars) {
      if (c.fly || y > c.y + 1.75 - 0.45 || y + 2.4 < c.y) continue;
      const [X, Z, ox, oz] = this.raceCarAt(c, p.x, p.z),
        d = Math.hypot(ox, oz);
      if (d > R - 0.004) continue;
      let mx, mz;
      if (d > 1e-4) {
        mx = ((Math.sign(X) * ox) / d) * (R - d);
        mz = ((Math.sign(Z) * oz) / d) * (R - d);
      } else {
        const a = 1.05 + R - Math.abs(X),
          b = 2.6 + R - Math.abs(Z);
        mx = a < b ? (X < 0 ? -a : a) : 0;
        mz = a < b ? 0 : Z < 0 ? -b : b;
      }
      const [wx, wz] = raceTurn(mx, mz, c.hd);
      p.x += wx;
      p.z += wz;
      hit = true;
    }
    return hit;
  }),
  boxFloor: raceOn(function boxFloor(x, z, top) {
    let f = -99;
    for (const c of this.raceCars) {
      if (c.fly) continue;
      const [, , ox, oz] = this.raceCarAt(c, x, z),
        h = c.y + 1.75;
      if (Math.hypot(ox, oz) < 0.9 && h <= top && h > f) {
        f = h;
        this.raceRoof = c;
      }
    }
    return f;
  }),
  raceCarGap(c, p) {
    const [, , ox, oz] = this.raceCarAt(c, p.x, p.z);
    return Math.hypot(ox, oz) - 0.72;
  },
  around: raceOn(function around() {
    if (this.lift) return null;
    if (this.ride && this.raceCar) return { label: 'Hop out', fn: () => this.hop() };
    const b = B.beast;
    B.beast = null;
    let a = raceOld.around.call(this);
    B.beast = b;
    let near = null,
      m = 2.6;
    for (const c of this.raceCars)
      if (!c.fly && Math.abs(this.p.y - c.y) < 2.6) {
        const g = this.raceCarGap(c, this.p);
        if (g < m) {
          m = g;
          near = c;
        }
      }
    if (near && a && (a.label === 'Wave' || (a.npc && Math.hypot(a.npc.x - this.p.x, a.npc.z - this.p.z) > m + 1)))
      a = { label: 'Drive', fn: () => this.raceGetIn(near) };
    return a;
  }),
  raceGetIn(c) {
    this.raceCar = c;
    c.auto = false;
    c.back = 0;
    c.wake = 1;
    this.climb();
  },
  seat: raceOn(function seat() {
    const c = this.raceCar,
      [x, z] = raceTurn(0, -0.35, c.hd);
    return [c.x + x, c.y + 0.28 + Math.sin(c.pit) * 0.35, c.z + z];
  }),
  climb: raceOn(function climb() {
    if (!this.raceCar) return;
    this.lift = {
      to: this.seat(),
      from: this.p.toArray(),
      t: 0,
      d: 0.45,
      up: 1.8,
      seat: true,
      then: () => {
        const c = this.raceCar;
        if (!c) return;
        this.pit = clamp(this.pit, 0.26, 0.5);
        this.ride = this.onBeast = true;
        this.stuck = null;
        c.try = null;
        this.yaw += 6.2832 * Math.round((c.hd + Math.PI - this.yaw) / 6.2832);
        if (!this.raceGoing) {
          this.raceGoing = true;
          this.raceStart = NOW + 1.2;
        }
        if (this.raceDrove !== c) {
          this.raceDrove = c;
          this.tell(
            c.def.g === 5
              ? 'The Turnip. Top speed: yes. Push up to go, down to back up, sideways to steer.'
              : `${c.def.name} is yours. Push up to go, down to back up, sideways to steer. ${this.touch || !wide ? '' : 'H is the horn. '}Cross the white squares to start the clock.`
          );
        }
      }
    };
    SND.lift();
  }),
  // out on whichever side has room. If nothing has, onto the roof
  hop: raceOn(function hop() {
    const c = this.raceCar,
      p = this.p;
    if (!c) {
      this.ride = false;
      return;
    }
    this.ride = this.onBeast = false;
    this.raceCar = null;
    SND.motor(0);
    SND.lift();
    this.jumps = this.air = 0;
    this.stuck = null;
    this.v.set(0, 0, 0);
    c.wake = 1;
    c.v *= 0.5;
    const from = p.toArray();
    let to = null;
    for (const [x, z] of [
      [2.9, 0],
      [-2.9, 0],
      [2.9, -1.8],
      [-2.9, -1.8],
      [2.9, 1.8],
      [-2.9, 1.8],
      [0, -5],
      [0, 5],
      [4.2, 0],
      [-4.2, 0],
      [4, 4],
      [-4, 4],
      [4, -4],
      [-4, -4]
    ]) {
      const [X, Z] = raceTurn(x, z, c.hd),
        wx = c.x + X,
        wz = c.z + Z;
      if (Math.abs(wx) > bench.R - 1 || Math.abs(wz) > bench.R - 1) continue;
      const f = this.w.floor(wx, wz, c.y + 1.3, this.gate > 0.5);
      if (
        f < c.y - 4 ||
        !(this.room || this.fits).call(this, wx, f + 0.02, wz) ||
        B.loose.some(l => l.fig && l !== this.me && Math.hypot(l.x - wx, l.z - wz) < 1.2)
      )
        continue;
      if (!this.roomy(V3(wx, f + 0.02, wz))) continue;
      {
        const L = Math.hypot(X, Z),
          Y = f + 1.2 - (c.y + 1.6),
          D = Math.hypot(L, Y);
        if (this.w.ray(V3(c.x, c.y + 1.6, c.z), V3(X / D, Y / D, Z / D), D, 0, this.gate > 0.5) < D - 0.1) continue;
      }
      to = [wx, f + 0.02, wz];
      break;
    } // never through a wall
    this.lift = { to: to || [c.x, c.y + 1.8, c.z], from, t: 0, d: 0.42, up: 1.5 };
  }),
  /* ---- driving ---- */
  raceHits(c, x, z, h, y = c.y) {
    const open = this.gate > 0.5;
    for (const k of CARK) {
      QF.x = x + Math.sin(h) * k;
      QF.z = z + Math.cos(h) * k;
      const a = QF.x,
        b = QF.z;
      if (this.w.push(QF, y + 2.02 - (y === c.y ? Math.sin(c.pit) * k : 0), CARR, open) && Math.hypot(QF.x - a, QF.z - b) > 0.08)
        return true;
    }
    return false;
  },
  // push the three circles out of whatever they are in. Off-centre pushes turn the car, so it slides along walls by itself
  raceShoveCar(c, dx, dz, k, w = 1) {
    const s = Math.sin(c.hd),
      q = Math.cos(c.hd),
      side = dx * q - dz * s,
      t = k ? 0.5 : 0;
    c.x += (dx - side * t * q) * w;
    c.z += (dz + side * t * s) * w;
    if (k) c.hd += clamp((side * t) / k, -0.09, 0.09) * w;
  },
  raceSolve(c) {
    const open = this.gate > 0.5,
      w = this.w;
    let hit = false;
    for (let n = 0; n < 3; n++) {
      let any = false;
      for (const k of CARK) {
        const x = c.x + Math.sin(c.hd) * k,
          z = c.z + Math.cos(c.hd) * k;
        QF.x = x;
        QF.z = z;
        if (w.push(QF, c.y + 2.02 - Math.sin(c.pit) * k, CARR, open)) {
          const dx = QF.x - x,
            dz = QF.z - z;
          if (Math.hypot(dx, dz) > 0.002) {
            this.raceShoveCar(c, dx, dz, k);
            any = hit = true;
          }
        }
      }
      for (const o of this.raceCars)
        if (o !== c && !o.fly && Math.abs(o.y - c.y) < 1.6 && Math.hypot(o.x - c.x, o.z - c.z) < 7)
          for (const k of CARK)
            for (const j of CARK) {
              const ax = c.x + Math.sin(c.hd) * k,
                az = c.z + Math.cos(c.hd) * k,
                bx = o.x + Math.sin(o.hd) * j,
                bz = o.z + Math.cos(o.hd) * j,
                d = Math.hypot(ax - bx, az - bz),
                D = CARR * 2 - 0.1;
              if (d < D && d > 0.01) {
                const m = Math.min(D - d, 0.3) / d,
                  dx = (ax - bx) * m,
                  dz = (az - bz) * m;
                this.raceShoveCar(c, dx, dz, k, 0.55);
                this.raceShoveCar(o, -dx, -dz, j, 0.45);
                o.wake = 1;
                any = hit = true;
              }
            }
      if (!any) break;
    }
    const E = bench.R - 2.6;
    if (Math.abs(c.x) > E || Math.abs(c.z) > E) {
      c.x = clamp(c.x, -E, E);
      c.z = clamp(c.z, -E, E);
      hit = true;
    }
    return hit;
  },
  // go: -1 to 1. turn: -1 (left) to 1 (right). cap: top speed
  raceMove(c, dt, go, turn, cap) {
    const base = Math.abs(c.x) < 24 && Math.abs(c.z) < 28,
      grass = base && c.off > 4.6 && !(c.x < -3 && c.x > -23 && c.z > 16 && c.z < 26) ? 0.66 : 1,
      want = go > 0 ? go * cap * grass : go * 7.5,
      brake = go * c.v < -0.5 || !go;
    if (!c.air) {
      const A = (go ? (brake ? 34 : Math.abs(want) < Math.abs(c.v) ? 16 : 15) : 11) * dt;
      c.v += clamp(want - c.v, -A, A);
    }
    c.st = lerp(c.st, turn, 1 - Math.exp(-dt * 10));
    const w = c.air
      ? 0
      : -c.st * Math.max(go ? 0.95 : 0, 2.75 * clamp(Math.abs(c.v) / 5)) * (c.v < -0.4 || (go < 0 && c.v < 0.4) ? -1 : 1);
    c.hd = wrapA(c.hd + w * dt);
    c.slip = lerp(c.slip, clamp(w * c.v * 0.0065, -0.3, 0.3), 1 - Math.exp(-dt * 6));
    const a = c.hd - c.slip,
      x0 = c.x,
      z0 = c.z;
    c.x += Math.sin(a) * c.v * dt;
    c.z += Math.cos(a) * c.v * dt;
    if (this.raceSolve(c)) {
      const got = ((c.x - x0) * Math.sin(a) + (c.z - z0) * Math.cos(a)) / dt,
        lose = Math.abs(c.v) - Math.max(0, got * Math.sign(c.v || 1));
      if (lose > 0) {
        if (lose > 5 && Math.abs(c.v) > 6 && NOW - (c.bump || -9) > 0.4) {
          c.bump = NOW;
          if (c === this.raceCar) {
            SND.thud();
            buzz(20);
          } else if (Math.hypot(c.x - this.p.x, c.z - this.p.z) < 24) SND.brick(0.5, 3);
        }
        c.v -= Math.sign(c.v) * lose * Math.min(1, dt * 14);
      }
    }
    // the ground under four wheels. Over an edge it flies, for a bit
    const f = (X, Z) => {
        const [q, r] = raceTurn(X, Z, c.hd);
        return Math.max(-0.1, this.w.floor(c.x + q, c.z + r, c.y + 0.72, this.gate > 0.5));
      },
      fl = f(1.3, 1.9),
      fr = f(-1.3, 1.9),
      bl = f(1.3, -1.9),
      br = f(-1.3, -1.9),
      y0 = c.y;
    let g = Math.max((fl + fr + bl + br) / 4, f(0, 0));
    if (c.air || g < c.y - 0.45)
      for (const k of [1.75, -1.75]) {
        const e = f(0, k);
        if (e > g) g = e;
      }
    /* half over an edge it hangs on. If it fell there, it would end up inside whatever it stood on */ if (
      c.air ||
      g < c.y - 0.45
    ) {
      if (!c.air) c.vy = clamp(c.up, 0, 9);
      c.air += dt;
      c.vy -= 26 * dt;
      c.y += c.vy * dt;
      if (c.y <= g) {
        c.y = g;
        if (c.vy < -6) {
          if (c === this.raceCar) {
            SND.thud();
            buzz(25);
          } else SND.brick(0.4, 3);
        }
        c.up = c.vy = c.air = 0;
      }
    } else {
      c.y = lerp(c.y, g, 1 - Math.exp(-dt * 16));
      c.up = lerp(c.up, (c.y - y0) / dt, 1 - Math.exp(-dt * 12));
    }
    const k = 1 - Math.exp(-dt * 12);
    c.pit = lerp(c.pit, c.air ? clamp(-c.vy * 0.02, -0.25, 0.3) : clamp(Math.atan2((bl + br - fl - fr) / 2, 3.8), -0.5, 0.5), k);
    c.rol = lerp(
      c.rol,
      (c.air ? 0 : clamp(Math.atan2((fl + bl - fr - br) / 2, 2.6), -0.5, 0.5)) + clamp(w * c.v * 0.0018, -0.07, 0.07),
      k
    );
    c.spin += (c.v * dt) / 0.75;
    c.i = raceNear(c);
    if (Math.abs(c.v) < 0.02 && !go && !c.air && Math.abs(c.y - g) < 0.02) c.wake = 0;
    else c.wake = 1;
    if (!isFinite(c.x + c.z + c.y + c.hd)) this.raceRescue(c, true);
  },
  drive: raceOn(function drive(dt, dx, dz, q) {
    const c = this.raceCar,
      p = this.p;
    if (!c) {
      this.ride = false;
      return;
    }
    const s = Math.sin(this.yaw),
      o = Math.cos(this.yaw),
      my = -(s * dx + o * dz),
      mx = o * dx - s * dz;
    if (!c.fly) {
      let go = 0,
        turn = 0;
      if (q) {
        if (my < -0.35 && -my > Math.abs(mx) * 0.7) {
          go = -Math.min(1, -my * 1.15);
          turn = Math.abs(mx) < 0.15 ? 0 : clamp(mx * 1.3, -1, 1);
        } else {
          go = my < 0.3 ? 0.5 * q : Math.min(1, q * 1.1);
          turn = Math.abs(mx) < 0.1 ? 0 : clamp(mx * 1.25, -1, 1);
        }
      }
      this.raceMove(c, dt, go, turn, c.def.g === 5 ? 14.5 : 16);
      this.raceExcuse(c);
      this.raceFreeUp(c, dt, go);
      this.raceClock(c, dt);
    }
    this.raceSound(c, q);
    p.set(...this.seat());
    this.v.set(0, 0, 0);
    this.sp = this.air = this.jumps = 0;
    this.onBeast = true;
    this.h = c.hd;
    this.idle = q ? 0 : this.idle + dt;
    if (!this.looks.size && (!this.lookT || NOW - this.lookT > 0.6))
      this.yaw += wrapA(c.hd + Math.PI - this.yaw) * (1 - Math.exp(-dt * 3.4));
  }),
  raceSound(c, q) {
    const v = Math.abs(c.v),
      n = Math.min(3, Math.floor(v / 4.6)),
      k = v / 4.6 - n;
    SND.motor(
      c.fly ? 0.02 : 0.028 + 0.03 * clamp(v / 14) + (q ? 0.012 : 0),
      (c.def.g === 5 ? 34 : 46) + n * 9 + k * 46 + Math.sin(NOW * 40) * 2
    );
  },
  // pushing and not getting anywhere? Then a small crane sorts it out
  raceFreeUp(c, dt, go) {
    const T = c.try;
    if (!T || Math.hypot(c.x - T.x, c.z - T.z) > 3) {
      c.try = { x: c.x, z: c.z, h: c.hd, t: 0, still: 0 };
      return;
    }
    if (Math.abs(go) < 0.2) return;
    T.t += dt;
    if (Math.abs(c.v) < 1.2) T.still += dt;
    if (T.still > 2.4 || T.t > 6) this.raceRescue(c);
  },
  // the nearest free stretch of track, pointing the right way
  raceClear(c, x, z, h) {
    return (
      !this.raceHits(c, x, z, h, 0.6) &&
      this.raceCars.every(o => o === c || Math.hypot(o.x - x, o.z - z) > 5.4) &&
      B.loose.every(l => !l.fig || l === this.me || Math.hypot(l.x - x, l.z - z) > 2.8) &&
      (this.ride || Math.hypot(this.p.x - x, this.p.z - z) > 4)
    );
  },
  raceRescue(c, bad) {
    const was = c.fly,
      P = racePath(),
      n = P.length,
      i0 = bad ? 0 : raceNear(c, null);
    let to = null;
    for (let k = 0; k < n / 2 && !to; k += 4)
      for (const i of [i0 + k, i0 - k]) {
        const q = P[((i % n) + n) % n];
        if (this.raceClear(c, q.x, q.z, q.h) && (bad || Math.hypot(q.x - c.x, q.z - c.z) > 1.5 || k)) {
          to = [q.x, 0.6, q.z, q.h];
          break;
        }
      }
    if (!to) {
      const q = P[i0];
      to = [q.x, 0.6, q.z, q.h];
    }
    if (bad)
      Object.assign(c, { x: to[0], y: 0.6, z: to[2], hd: to[3], v: 0, vy: 0, st: 0, slip: 0, pit: 0, rol: 0, up: 0, air: 0 });
    c.fly = { t: 0, d: 0.8 + Math.min(1, Math.hypot(to[0] - c.x, to[2] - c.z) / 40), from: [c.x, c.y, c.z, c.hd], to };
    c.v = c.vy = c.air = c.st = c.slip = 0;
    c.try = null;
    c.hooks = (c.hooks || 0) + 1;
    if (c === this.raceCar && !was) {
      this.raceLap.on = false;
      this.raceLap.far = 0;
      SND.lift();
      SND.relay(2);
      buzz(20);
      this.tell(
        [
          'Wedged. I keep a small crane for this. Back on the track you go.',
          'Up you come. The scenery wins every time, I have noticed.',
          'That gap was one plate too narrow. Try the wide bit.'
        ][(c.hooks - 1) % 3]
      );
    }
  },
  raceFlying(c, dt) {
    const F = c.fly;
    F.t += dt;
    const k = ease(F.t / F.d),
      a = F.from,
      b = F.to;
    c.x = lerp(a[0], b[0], k);
    c.z = lerp(a[2], b[2], k);
    c.y = lerp(a[1], b[1], k) + Math.sin(Math.PI * clamp(F.t / F.d)) * 5;
    c.hd = a[3] + wrapA(b[3] - a[3]) * k;
    c.pit = lerp(c.pit, 0, 0.2);
    c.rol = Math.sin(F.t * 9) * 0.06 * (1 - k);
    if (!F.late && F.t > F.d * 0.7 && this.raceCars.some(o => o !== c && Math.hypot(o.x - b[0], o.z - b[2]) < 5)) {
      F.late = true;
      this.raceRescue(c);
      return;
    }
    if (F.t >= F.d) {
      c.fly = null;
      c.y = b[1];
      c.hd = wrapA(b[3]);
      c.wake = 1;
      c.i = raceNear(c, null);
      if (c === this.raceCar) SND.thud();
    }
  },
  // people hop out of the way, and say so
  raceExcuse(c) {
    if (Math.abs(c.v) < 1.5) return;
    for (const l of B.loose)
      if (l.fig && l !== this.me && !l.hop && Math.abs(l.y - c.y) < 1.6) {
        const s = Math.sign(c.v),
          t = 0.16,
          q = { x: l.x - Math.sin(c.hd) * c.v * t, z: l.z - Math.cos(c.hd) * c.v * t };
        if (Math.min(this.raceCarGap(c, l), this.raceCarGap(c, q)) > 0.95) continue;
        const [X] = this.raceCarAt(c, l.x, l.z),
          k0 = X < 0 ? -1 : 1;
        let to = null;
        for (const d of [3.4, 4.6, 6])
          for (const k of [k0, -k0])
            if (!to) {
              const [a, b] = raceTurn(k * d, clamp(this.raceCarAt(c, l.x, l.z)[1], -2, 2) + s * 0.8, c.hd),
                x = c.x + a,
                z = c.z + b,
                f = this.w.floor(x, z, l.y + 1.5, true);
              if (
                Math.abs(x) < 60 &&
                f > l.y - 1.5 &&
                this.fits(x, f + 0.02, z) &&
                this.raceCars.every(o => this.raceCarGap(o, { x, z }) > 0.8) &&
                B.loose.every(m => !m.fig || m === l || Math.hypot(m.x - x, m.z - z) > 1.4)
              )
                to = [x, f, z];
            }
        if (!to) continue;
        l.hop = { t: 0, from: [l.x, l.y, l.z], to };
        if (c === this.raceCar || Math.hypot(l.x - this.p.x, l.z - this.p.z) < 12) {
          SND.who(l.fig);
          const L = [
            'Whoa! Mind the paint!',
            'Excuse me, I live here!',
            'Eleven out of ten for enthusiasm!',
            'Beep beep to you too!',
            'I meant to do that.'
          ];
          this.bub = { l, s: L[Math.floor(Math.random() * L.length)], t: NOW - 3.4 };
        }
      }
  },
  raceHops(dt) {
    for (const l of B.loose)
      if (l.hop) {
        const H = l.hop;
        H.t += dt;
        const k = clamp(H.t / 0.42);
        l.x = lerp(H.from[0], H.to[0], k);
        l.z = lerp(H.from[2], H.to[2], k);
        l.y = l.yv = lerp(H.from[1], H.to[1], k) + Math.sin(k * Math.PI) * 1.8;
        if (k >= 1) {
          l.y = l.yv = H.to[1];
          l.hop = null;
        }
      }
  },
  /* ---- the lap clock ---- */
  raceClock(c, dt) {
    const L = this.raceLap,
      P = racePath(),
      n = P.length,
      S = (L.s0 =
        L.s0 ||
        P.reduce(
          (b, p, i) =>
            Math.abs(p.x - 18) < 0.1 && Math.abs(p.z - 7) < Math.abs(P[b].z - 7) + (Math.abs(P[b].x - 18) < 0.1 ? 0 : 99) ? i : b,
          0
        ));
    if (L.on) L.t += dt;
    const d = ((((c.i - (L.i ?? c.i)) % n) + n * 1.5) % n) - n / 2,
      was = L.i;
    L.i = c.i;
    if (c.off > 9 || Math.abs(d) > 24) {
      L.cut = true;
      return;
    }
    L.far += d;
    if (was == null || d <= 0) return;
    const a = (((S - was) % n) + n) % n;
    if (!(a > 0 && a <= d)) return; // over the white squares
    if (L.on && !L.cut && L.far > n * 0.85) {
      L.n++;
      L.last = L.t;
      L.flash = NOW;
      const best = !L.best || L.t < L.best;
      if (best) {
        L.best = L.t;
        SAVE.lap = Math.round(L.t * 100) / 100;
        store();
        SND.fanfare();
        buzz([20, 30, 40]);
        sparks(W / 2, H * 0.3, 40, ['#fff', RED, GOLD], 320);
      } else SND.link();
      L.better = best;
    } else SND.relay(2);
    L.on = true;
    L.cut = false;
    L.t = 0;
    L.far = 0;
  },
  /* ---- cars that drive themselves, politely ---- */
  racePilot(c, dt) {
    const P = racePath(),
      n = P.length,
      at = k => P[(((c.i + Math.round(k * 2)) % n) + n) % n],
      look = at(3.4 + Math.abs(c.v) * 0.3),
      far = at(9),
      near = at(2);
    const bendy = Math.abs(wrapA(far.h - near.h));
    let cap = lerp(12.6, 9.6, clamp(bendy / 0.9)),
      stop = false;
    const me = this.raceCar,
      S = this.p;
    if (this.ride && me && me.off < 6) {
      const gap = ((((c.i - me.i) % n) + n * 1.5) % n) - n / 2;
      cap *= gap > 40 ? 0.72 : gap < -30 ? 1.18 : 1;
    }
    const see = (x, z, r, who) => {
      const [X, Z] = raceTurn(x - c.x, z - c.z, -c.hd);
      if (Z < 0 || Z > 5 + c.v * 0.75 + r || Math.abs(X) > 1.9 + r) return;
      if (who === 'me') {
        stop = true;
        return;
      }
      const [lx] = raceTurn(x - look.x, z - look.z, -look.h);
      c.want = lx > 0 ? -2.3 : 2.3;
      c.wantT = NOW;
      if (Z < 4.4 + r && Math.abs(X) < 1.4 + r) cap = Math.min(cap, 4);
    };
    if (!this.ride && Math.abs(S.y - c.y) < 3 && !this.onBeast) {
      see(S.x, S.z, 1, 'me');
      if (this.raceCarGap(c, S) < 2.8) stop = true;
    }
    for (const o of this.raceCars)
      if (o !== c && !o.fly) for (const k of CARK) see(o.x + Math.sin(o.hd) * k, o.z + Math.cos(o.hd) * k, 1.5);
    for (const l of B.loose) if (l.fig && l !== this.me && Math.abs(l.y - c.y) < 2) see(l.x, l.z, 0.7);
    if (NOW - (c.wantT || -9) > 1.6) c.want = 0;
    c.side = lerp(c.side, c.want || 0, 1 - Math.exp(-dt * 2.4));
    if (stop) {
      this.raceMove(c, dt, c.v > 0.3 ? -0.4 : 0, 0, 10);
      if (c.v < 0) c.v = 0;
      c.still = 0;
      return;
    }
    const [ox, oz] = raceTurn(c.side, 0, look.h),
      a = wrapA(Math.atan2(look.x + ox - c.x, look.z + oz - c.z) - c.hd),
      turn = clamp(-a * 2.4, -1, 1);
    if (c.back > 0) {
      c.back -= dt;
      this.raceMove(c, dt, -0.8, -turn, 10);
      return;
    }
    if (Math.abs(a) > 1.4) cap = Math.min(cap, 5);
    this.raceMove(c, dt, 1, turn, cap);
    this.raceExcuse(c);
    c.still = Math.abs(c.v) < 1.2 ? (c.still || 0) + dt : Math.max(0, (c.still || 0) - dt * 0.5);
    if (c.still > 1.6) {
      c.still = 0;
      c.back = 1.1;
      c.tries = (c.tries || 0) + 1;
      if (Math.hypot(c.x - S.x, c.z - S.z) < 16) this.raceHonk(c, 0.5);
      if (c.tries > 3) {
        c.tries = 0;
        this.raceRescue(c);
      }
    } else if (c.v > 6) c.tries = 0;
  },
  raceHonk(c, v = 1) {
    if (NOW - (this.raceHonkT || -9) < 0.25) return;
    this.raceHonkT = NOW;
    SND.reed(c && c.def.g === 5 ? [50, 45] : [67, 67], 0.16 * v, 0.13);
    for (const l of B.loose)
      if (l.fig && l !== this.me && c && Math.hypot(l.x - c.x, l.z - c.z) < 9) l.r0 == null && (l.r0 = l.r);
  },
  step: raceOn(function step(dt) {
    this.stung = NOW;
    this.raceHops(dt);
    if (this.ride && this.raceGoing && NOW > this.raceStart) {
      this.raceStart = 1e9;
      for (const c of this.raceCars) if (c !== this.raceCar && c.def.g !== 5 && c.off < 5) c.auto = true;
    }
    for (const c of this.raceCars) {
      const x = c.x,
        y = c.y,
        z = c.z,
        h = c.hd;
      if (c.fly) this.raceFlying(c, dt);
      else if (this.ride && this.raceCar === c) continue;
      else if (c.auto) this.racePilot(c, dt);
      else if (c.wake || this.swung !== this.open) this.raceMove(c, dt, 0, 0, 10);
      else continue;
      if (this.onBeast && this.raceRoof === c && !this.ride && !this.lift && !this.air) {
        const [a, b] = raceTurn(this.p.x - x, this.p.z - z, c.hd - h);
        this.p.set(c.x + a, this.p.y + c.y - y, c.z + b);
        this.h += c.hd - h;
        this.yaw += c.hd - h;
      }
    }
    raceOld.step.call(this, dt);
    if (!this.raceTip && NOW - this.tip > 27 && !this.raceDrove) {
      this.raceTip = 1;
      this.tell('The cars are fuelled and pointing the right way. Stand beside one and press Drive.');
    }
  }),
  /* ---- the garage doors wait for cars as well ---- */
  raceInDoor() {
    return this.raceCars.some(c =>
      c.fly
        ? false
        : [2.9, 1.5, 0, -1.5, -2.9].some(k => {
            const x = c.x + Math.sin(c.hd) * k,
              z = c.z + Math.cos(c.hd) * k;
            return x > -11.4 && x < -7.4 && z > 16 && z < 26;
          })
    );
  },
  pull: raceOn(function pull() {
    if (this.open && this.raceInDoor()) {
      this.tell('There is a car in the doorway. The doors have seen it. They are not happy.');
      SND.nope();
      return;
    }
    raceOld.pull.call(this);
    this.tell(this.open ? 'Garage open. Lug says wipe your tyres.' : 'Garage shut. The Turnip can get some sleep.');
  }),
  swing: raceOn(function swing(dt) {
    const was = this.swung;
    if (was === this.open) return;
    raceOld.swing.call(this, dt);
    if (this.swung === was) return;
    if (this.raceCars.some(c => !c.fly && Math.hypot(c.x + 8, c.z - 21) < 11 && this.raceHits(c, c.x, c.z, c.hd))) {
      const deep = this.swung;
      this.w.turn(this.halves(was));
      const already = this.raceCars.some(c => !c.fly && Math.hypot(c.x + 8, c.z - 21) < 11 && this.raceHits(c, c.x, c.z, c.hd));
      if (already) this.w.turn(this.halves(deep));
      else {
        this.swung = was;
        if (!this.open && this.raceInDoor()) this.open = 1;
        if (NOW - (this.waitT || -9) > 5) {
          this.waitT = NOW;
          this.tell('The doors are waiting for the car to move. They swing outwards, so give them room.');
        }
      }
    }
  }),
  /* ---- pictures ---- */
  raceCarsDraw() {
    if (!this.raceCars) return;
    for (const c of this.raceCars) {
      const u = c.o.u.uG.value,
        buzzy = (c === this.raceCar && this.ride) || c.auto ? Math.sin(NOW * 47 + c.n) * 0.012 : 0;
      u[0].makeTranslation(0, buzzy, 0).multiply(M4().makeRotationZ(clamp(-c.st * c.v * 0.004, -0.08, 0.08)));
      u[5].copy(u[0]).multiply(pivot(0, 1.35, 0.62, 0, 0, clamp(c.st, -1, 1) * 0.7));
      c.W4.forEach(([x, y, z], i) =>
        u[i + 1]
          .copy(M4().makeTranslation(x, y, z))
          .multiply(M4().makeRotationY(z > 0 ? -c.st * 0.42 : 0))
          .multiply(M4().makeRotationX(c.spin))
          .multiply(M4().makeTranslation(-x, -y, -z))
      );
      c.o.matrix.makeRotationFromEuler(EU.set(c.pit, c.hd, c.rol, 'YXZ')).setPosition(c.x, c.y, c.z);
      EU.order = 'XYZ';
      c.o.matrixWorldNeedsUpdate = true;
      if (c.fly) this.raceCrane(c);
    }
  },
  raceCrane(c) {
    const a = project(c.x, c.y + 2, c.z);
    ln(a[0], a[1], a[0], -10, '#fff', 0.8, 3);
    ring(a[0], a[1], 7, GOLD, 4);
  },
  hud: raceOn(function hud() {
    raceOld.hud.call(this);
    if (!this.raceCars) return;
    const L = this.raceLap,
      tip = (this.msg && NOW - this.msgT < 5) || NOW - this.tip < 27,
      f = v => v.toFixed(1);
    if (this.ride && this.raceCar) {
      const y = this.pickWho ? (wide ? 144 : tip ? 300 : 206) : tip && !wide ? 168 : 78,
        hot = NOW - L.flash < 3,
        w = 158;
      plate(14, y, w, 62, hot ? RED : '#0b2f7e', 0.88, 9);
      text(hot ? f(L.last) : L.on ? f(L.t) : '0.0', 26, y + 40, 38, { w: 700 });
      text(hot ? (L.better ? 'best lap yet' : 'lap ' + L.n) : L.on ? 'lap ' + (L.n + 1) : 'start line', 100, y + 26, 16, {
        max: 66
      });
      text(L.best ? 'best ' + f(L.best) : 'no best yet', 100, y + 47, 16, { c: ICE, max: 66 });
      const d = 62,
        X = W - 14 - d,
        Y = H - 14 - 92 - (wide ? 0 : 18) - d - 14;
      dot(X + d / 2, Y + d / 2, d / 2, held.horn ? RED : NAVY, 0.8);
      ring(X + d / 2, Y + d / 2, d / 2, '#fff', 2, 0, 6.3, 0.9);
      text('Horn', X + d / 2, Y + d / 2 + 6, 18, { al: 'center', w: 700 });
      button('horn', 'Horn', X, Y, d, d, () => this.raceHonk(this.raceCar), { draw: false, quiet: true });
    }
  })
});
{
  const key = RUN.key;
  RUN.key = function (k) {
    if (this.raceCars && this.ride && this.raceCar && k.toLowerCase() === 'h') return this.raceHonk(this.raceCar);
    key.call(this, k);
  };
}
