/* ===== the creature goes for walks, and somebody can drive it ===== */
const wrapA = a => ((((a + Math.PI) % 6.2832) + 6.2832) % 6.2832) - Math.PI;
Object.assign(RUN, {
  roams() {
    return !!(B.beast && SET.beast.solid);
  },
  // eight legs of its own, so they can step. The ones in the kit stay out of sight meanwhile
  legsOn() {
    this.legs = null;
    if (!this.roams()) return;
    const off = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => off.add(p.i)));
    const L = KIT.filter(p => SET.beast.legs.includes(p.t)),
      P = L.filter(p => !off.has(p.i)),
      g = new Geo(),
      zs = [...new Set(L.map(p => p.z))].sort((a, b) => a - b);
    for (const p of P) {
      g.at(p.x, p.y, p.z);
      g.grp = zs.indexOf(p.z) * 2 + (p.x > 0 ? 1 : 0);
      drawPiece(g, p);
      hidePiece(p.i, true);
    }
    g.at();
    g.grp = 0;
    if (!P.length) return;
    const o = thing(g, { uLA: 0.6 });
    o.matrixAutoUpdate = false;
    main3.add(o);
    this.legs = { o, P, zs, ph: 0 };
    // a map of everything too tall to step over, one square per stud
    const R = bench.R,
      N = R * 2,
      H = (this.high = new Float32Array(N * N).fill(-1));
    this.w.each((a, b, c, d, y) => {
      if (y < 1.35) return;
      for (let x = Math.max(0, Math.floor(a + R)); x <= Math.min(N - 1, Math.floor(c + R)); x++)
        for (let z = Math.max(0, Math.floor(b + R)); z <= Math.min(N - 1, Math.floor(d + R)); z++)
          H[z * N + x] = Math.max(H[z * N + x], y);
    });
    const F = (this.foot = []);
    for (let x = -4.9; x < 5; x += 1.4)
      for (let z = -2.8; z < 13.6; z += 1.4)
        if (
          SET.beast.solid.some(
            q => Math.hypot(Math.max(0, Math.abs(x - q[0]) - q[2]), Math.max(0, Math.abs(z - q[1]) - q[3])) < 0.5
          )
        )
          F.push([x, z]);
    Object.assign(B.beast, {
      hd: (B.beast.r * Math.PI) / 4,
      sp: 0,
      back: 0,
      wait: NOW + 6,
      goal: [B.beast.x, B.beast.z + 20],
      stop: 0
    });
  },
  legsOff() {
    const L = this.legs;
    if (!L) return;
    L.P.forEach(p => hidePiece(p.i, false));
    main3.remove(L.o);
    L.o.free();
    this.legs = null;
  },
  // how much of it would be standing in something. Zero is a good place
  clash(x, z, a) {
    const c = Math.cos(a),
      s = Math.sin(a),
      R = bench.R,
      N = R * 2,
      H = this.high;
    let n = 0;
    for (const [fx, fz] of this.foot) {
      const X = x + fx * c + fz * s,
        Z = z - fx * s + fz * c;
      if (Math.abs(X) > R - 3 || Math.abs(Z) > R - 3) {
        n += 4;
        continue;
      }
      if (H[Math.floor(Z + R) * N + Math.floor(X + R)] > 0) n++;
    }
    for (const l of B.loose) if (l.fig && l !== this.me && l.y < 3.4 && this.gap(l, x, z, a) < 0.95) n += 3;
    return n;
  },
  // from a person to the nearest box
  gap(p, x, z, a) {
    const c = Math.cos(a),
      s = Math.sin(a),
      dx = p.x - x,
      dz = p.z - z,
      X = dx * c - dz * s,
      Z = dx * s + dz * c;
    let m = 99;
    for (const q of SET.beast.solid)
      m = Math.min(m, Math.hypot(Math.max(0, Math.abs(X - q[0]) - q[2]), Math.max(0, Math.abs(Z - q[1]) - q[3])));
    return m;
  },
  // one small step for a scorpion. It never walks into a wall, over the edge or into anybody
  crawl(dt, sp, turn) {
    const b = B.beast,
      p = this.p,
      now = this.clash(b.x, b.z, b.hd),
      me = !this.ride && !this.onBeast && !this.lift && p.y < b.yv + 3 && p.y > b.yv - 2,
      g0 = me ? this.gap(p, b.x, b.z, b.hd) : 9;
    const go = (sp, turn) => {
      const a = b.hd + turn * dt,
        x = b.x + Math.sin(a) * sp * dt,
        z = b.z + Math.cos(a) * sp * dt;
      if (this.clash(x, z, a) > now) return false;
      if (me) {
        const g = this.gap(p, x, z, a);
        if (g < 1.7 && g < g0) {
          this.polite = NOW;
          return false;
        }
      }
      const on = !this.ride && this.onBeast && !this.air;
      if (on) {
        const c = Math.cos(a - b.hd),
          s = Math.sin(a - b.hd),
          dx = p.x - b.x,
          dz = p.z - b.z;
        p.x = x + dx * c + dz * s;
        p.z = z - dx * s + dz * c;
        this.h += a - b.hd;
        this.yaw += a - b.hd;
      }
      b.x = x;
      b.z = z;
      b.hd = a;
      b.r = b.rv = a / (Math.PI / 4);
      return true;
    };
    const ok = go(sp, turn) || (Math.abs(sp) > 0.5 && go(sp, 0)) || (Math.abs(turn) > 0.12 && go(0, turn));
    if (ok) this.legs.ph += (Math.abs(sp) + Math.abs(turn) * 3) * dt * 1.15;
    return ok;
  },
  roam(dt) {
    const b = B.beast;
    if (!this.legs) return;
    const n = Math.floor(this.legs.ph / Math.PI);
    if (!this.ride && !(this.lift && this.lift.seat)) {
      if (NOW < b.wait || NOW - this.stung < 2.5) b.sp = 0;
      else if (NOW < b.back) {
        b.sp = lerp(b.sp, b.way[0], 1 - Math.exp(-dt * 3));
        if (!this.crawl(dt, b.sp, b.way[1])) b.back = 0;
      } else {
        let d = wrapA(Math.atan2(b.goal[0] - b.x, b.goal[1] - b.z) - b.hd);
        const far = Math.hypot(b.goal[0] - b.x, b.goal[1] - b.z),
          want = far < 2 ? 0 : 3.4 * clamp(1.15 - Math.abs(d) * 1.1, 0, 1);
        b.sp = lerp(b.sp, want, 1 - Math.exp(-dt * 3));
        const ok = this.crawl(dt, b.sp, clamp(d * 1.6, -0.75, 0.75));
        b.stop = ok ? Math.max(0, b.stop - dt) : b.stop + dt;
        if (!ok) b.sp = 0;
        if (far < 2 || b.stop > 0.9) {
          const [x0, z0, x1, z1] = SET.beast.range;
          if (b.stop) this.wriggle();
          b.stop = 0;
          b.wait = far < 2 ? NOW + 2 + rnd() * 4 : 0;
          for (let i = 0; i < 20; i++) {
            b.goal = [lerp(x0, x1, rnd()), lerp(z0, z1, rnd())];
            if (
              Math.hypot(b.goal[0] - b.x, b.goal[1] - b.z) > 9 &&
              !this.clash(...b.goal, Math.atan2(b.goal[0] - b.x, b.goal[1] - b.z))
            )
              break;
          }
        }
      }
    }
    let y = -0.1;
    if (Math.abs(b.x) < 24 && Math.abs(b.z) < 34)
      for (const [x, z] of [
        [0, 0],
        [-4, -2],
        [4, -2],
        [-4, 3],
        [4, 3]
      ])
        y = Math.max(
          y,
          this.w.floor(b.x + x * Math.cos(b.hd) + z * Math.sin(b.hd), b.z - x * Math.sin(b.hd) + z * Math.cos(b.hd), 1.3, true)
        );
    const y0 = b.y;
    b.y = b.yv = lerp(b.y, y, 1 - Math.exp(-dt * 6));
    if (this.onBeast && !this.air && !this.ride) this.p.y += b.y - y0;
    if (Math.floor(this.legs.ph / Math.PI) !== n) {
      const d = Math.hypot(b.x - this.p.x, b.z - this.p.z);
      if (d < 26) SND.brick(0.16 * (1 - d / 30), 0.45);
    }
  },
  // hemmed in: of all the ways to shuffle, take one that stays clear the longest
  wriggle() {
    const b = B.beast;
    let best = -1;
    for (const sp of [-3, 3, 0])
      for (const turn of [0, 0.7, -0.7, 0.35, -0.35]) {
        if (!sp && !turn) continue;
        let x = b.x,
          z = b.z,
          a = b.hd,
          t = 0;
        const c0 = this.clash(x, z, a);
        for (; t < 3; t += 0.25) {
          a += turn * 0.25;
          x += Math.sin(a) * sp * 0.25;
          z += Math.cos(a) * sp * 0.25;
          if (this.clash(x, z, a) > c0) break;
        }
        const s = t + rnd() * 1.2 + (sp ? 2 : 0);
        if (t > 0.3 && s > best) {
          best = s;
          b.way = [sp, turn];
          b.back = NOW + Math.max(0.3, t - 0.25);
        }
      }
  },
  seat() {
    const b = B.beast,
      [x, y, z] = SET.beast.seat,
      c = Math.cos(b.hd),
      s = Math.sin(b.hd);
    return [b.x + x * c + z * s, b.yv + y + 0.12 * Math.abs(Math.sin(this.legs.ph)), b.z - x * s + z * c];
  },
  climb() {
    const b = B.beast;
    this.lift = {
      to: this.seat(),
      from: this.p.toArray(),
      t: 0,
      d: 0.5,
      up: 1.6,
      seat: true,
      then: () => {
        this.pit = Math.max(this.pit, 0.62);
        this.ride = true;
        this.onBeast = true;
        b.sp = 0;
        this.stuck = null;
        SND[SET.words.beastSnd]();
        this.tell(SET.beast.drive);
      }
    };
    b.wait = NOW + 2;
    SND.lift();
  },
  // at the wheel
  drive(dt, dx, dz, q) {
    const b = B.beast,
      p = this.p,
      d = q ? wrapA(Math.atan2(dx, dz) - b.hd) : 0;
    b.sp = lerp(b.sp, q * 10.5 * clamp(1.25 - Math.abs(d) * 0.75, 0.12, 1), 1 - Math.exp(-dt * (q ? 3.2 : 6)));
    if (b.sp > 0.05 || Math.abs(d) > 0.02) {
      if (!this.crawl(dt, b.sp, clamp(d * 3.2, -2, 2))) {
        if (Math.abs(d) > 0.6 && b.sp < 1 && this.crawl(dt, -4, 0)) b.sp = 0;
        if (b.sp > 5) {
          SND.thud();
          buzz(15);
        }
        b.sp = 0;
      }
    }
    p.set(...this.seat());
    this.v.set(0, 0, 0);
    this.sp = this.air = this.jumps = 0;
    this.onBeast = true;
    this.h = b.hd;
    this.idle = q ? 0 : this.idle + dt;
    if (q && !this.looks.size && (!this.lookT || NOW - this.lookT > 0.6))
      this.yaw += wrapA(b.hd + Math.PI - this.yaw) * (1 - Math.exp(-dt * 1.1));
  },
  hop() {
    const b = B.beast,
      p = this.p;
    this.ride = false;
    b.wait = NOW + 7;
    b.goal = [b.x, b.z];
    b.sp = 0;
    this.stung = NOW - 3;
    const c = Math.cos(b.hd),
      s = Math.sin(b.hd);
    let k = 1;
    for (const q of [1, -1])
      if (this.roomy(QA.set(b.x + c * 7.4 * q, b.yv, b.z - s * 7.4 * q))) {
        k = q;
        break;
      }
    this.v.set(c * 9 * k, 11, -s * 9 * k);
    this.push = NOW;
    this.jumps = 1;
    this.air = 0.2;
    this.onBeast = false;
    SND.lift();
  },
  // what the button says beside it
  beastAct() {
    const b = B.beast,
      p = this.p;
    if (this.ride) return { label: 'Hop off', fn: () => this.hop() };
    if (this.onBeast) return { label: 'Drive', fn: () => this.climb() };
    const g = this.gap(p, b.x, b.z, b.hd);
    if (g > 2.6 || Math.abs(p.y - b.yv) > 4) return null;
    const Z = (p.x - b.x) * Math.sin(b.hd) + (p.z - b.z) * Math.cos(b.hd);
    return Z > 6.6
      ? { label: SET.words.poke || 'Poke it', fn: () => this.sting() }
      : { label: 'Climb on', fn: () => this.climb() };
  },
  legsDraw() {
    const L = this.legs,
      G3 = kit.u.uG.value[3],
      u = L.o.u.uG.value,
      moving = clamp(Math.abs(B.beast.sp) / 1.5 + (B.beast.turning || 0));
    this.stride = lerp(this.stride || 0, NOW - (L.t || -9) < 0.15 ? 1 : 0, 1 - Math.exp(-DT * 8));
    if (L.ph !== L.was) {
      L.was = L.ph;
      L.t = NOW;
    }
    L.zs.forEach((z, i) =>
      [-1, 1].forEach((s, j) => {
        const a = L.ph + ((i + j) % 2) * Math.PI,
          k = this.stride;
        u[i * 2 + j]
          .copy(G3)
          .multiply(pivot(s * 1.6, 2.5, z, 0, s * Math.sin(a) * 0.2 * k, s * Math.max(0, Math.cos(a)) * 0.17 * k));
      })
    );
  }
});
const QA = V3();
