/* ===== the creature goes for walks, and somebody can drive it ===== */
const GIVE = 3,
  SQUEEZE = 8; // how many of its hundred odd points may brush against something: while shuffling round, and for the first two moves out of a wedge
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
    // a map of everything too tall to step over, four squares per stud
    const R = bench.R,
      N = R * 4,
      H = (this.high = new Float32Array(N * N).fill(-1));
    this.w.each((a, b, c, d, y) => {
      if (y < 1.35) return;
      for (let x = Math.max(0, Math.floor((a + R) * 2)); x <= Math.min(N - 1, Math.floor((c + R) * 2)); x++)
        for (let z = Math.max(0, Math.floor((b + R) * 2)); z <= Math.min(N - 1, Math.floor((d + R) * 2)); z++)
          H[z * N + x] = Math.max(H[z * N + x], y);
    });
    const F = (this.foot = []);
    for (let x = -4.9; x < 5; x += 0.98)
      for (let z = -2.8; z < 13.6; z += 1)
        if (
          SET.beast.solid.some(
            q => Math.hypot(Math.max(0, Math.abs(x - q[0]) - q[2]), Math.max(0, Math.abs(z - q[1]) - q[3])) < 0.5
          )
        )
          F.push(x, z);
    this.foot = new Float32Array(F);
    Object.assign(B.beast, {
      hd: (B.beast.r * Math.PI) / 4,
      sp: 0,
      tries: 0,
      todo: null,
      look: null,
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
  clash(x, z, a, most = 1e9) {
    const c = Math.cos(a),
      s = Math.sin(a),
      R = bench.R,
      N = R * 4,
      E = R - 3,
      H = this.high,
      F = this.foot,
      arms = bench.hills ? 2.4 : Math.max(1.35, B.beast.y + 1.75);
    let n = 0;
    for (let i = 0; i < F.length; i += 2) {
      const X = x + F[i] * c + F[i + 1] * s,
        Z = z - F[i] * s + F[i + 1] * c;
      if (X > E || X < -E || Z > E || Z < -E) n += 4;
      else if (H[(((Z + R) * 2) | 0) * N + (((X + R) * 2) | 0)] > (F[i + 1] > 4.4 ? arms : 1.35)) n++;
      /* arms and claws reach over low things */ if (n > most) return n;
    }
    for (const l of B.loose)
      if (l.fig && l !== this.me && l.y < 3.4) {
        const dx = l.x - x,
          dz = l.z - z;
        if (dx * dx + dz * dz < 230 && this.gap(l, x, z, a) < 0.95) n += 3;
      }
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
  crawl(dt, sp, turn, side, slack = 0, exact) {
    const b = B.beast,
      p = this.p,
      now = Math.max(slack, this.clash(b.x, b.z, b.hd)),
      me = !this.ride && !this.onBeast && !this.lift && p.y < b.yv + 3 && p.y > b.yv - 2,
      g0 = me ? this.gap(p, b.x, b.z, b.hd) : 9;
    const go = (sp, turn, sx = 0, sz = 0) => {
      const a = b.hd + turn * dt,
        x = b.x + (Math.sin(a) * sp + sx) * dt,
        z = b.z + (Math.cos(a) * sp + sz) * dt;
      if (this.clash(x, z, a, now) > now) return false;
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
    const ok = go(sp, turn) || (!exact && ((Math.abs(sp) > 0.5 && go(sp, 0)) || (Math.abs(turn) > 0.12 && go(0, turn)))),
      slid =
        !ok &&
        side &&
        (go(0, 0, side[0], side[1]) ||
          (Math.abs(side[0]) > 0.8 && go(0, 0, side[0], 0)) ||
          (Math.abs(side[1]) > 0.8 && go(0, 0, 0, side[1])));
    if (ok || slid) this.legs.ph += (Math.max(Math.abs(sp), slid ? 4 : 0) + Math.abs(turn) * 3) * dt * 1.15;
    return ok || slid;
  },
  roam(dt) {
    const b = B.beast;
    if (!this.legs) return;
    if (b.fly) this.flying(dt);
    const n = Math.floor(this.legs.ph / Math.PI);
    if (!this.ride && !b.fly && !(this.lift && this.lift.seat)) {
      if (NOW < b.wait || NOW - this.stung < 2.5) b.sp = 0;
      else if (b.look) {
        b.sp = 0;
        const L = b.look();
        if (L !== undefined) {
          b.look = null;
          b.todo = L;
          b.left = 0.5;
          if (!L) this.stroll();
        }
      } else if (b.todo) this.shuffle(dt, 1.1);
      else {
        let d = wrapA(Math.atan2(b.goal[0] - b.x, b.goal[1] - b.z) - b.hd);
        const far = Math.hypot(b.goal[0] - b.x, b.goal[1] - b.z),
          want = far < 2 ? 0 : 3.4 * clamp(1.15 - Math.abs(d) * 1.1, 0, 1);
        b.sp = lerp(b.sp, want, 1 - Math.exp(-dt * 3));
        const ok = this.crawl(dt, b.sp, clamp(d * 1.6, -0.75, 0.75));
        b.stop = ok ? Math.max(0, b.stop - dt) : b.stop + dt;
        if (!ok) b.sp = 0;
        if (far < 2) {
          b.stop = 0;
          b.wait = NOW + 2 + rnd() * 4;
          this.stroll();
        } else if (b.stop > 0.9) {
          b.stop = 0;
          b.tries = (b.tries || 0) + 1;
          if (NOW - (this.polite || -9) < 0.5) b.wait = NOW + 1;
          else if (b.tries % 4 === 0) this.stroll();
          else b.look = this.plan(Math.atan2(b.goal[0] - b.x, b.goal[1] - b.z), Math.abs(d) <= 0.5);
        }
      }
    }
    let y = -0.1;
    if (bench.hills || (Math.abs(b.x) < 24 && Math.abs(b.z) < 34))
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
    if (b.fly) y += b.air2 || 0;
    b.y = b.yv = lerp(b.y, y, 1 - Math.exp(-dt * (b.fly ? 14 : 6)));
    if (this.onBeast && !this.air && !this.ride) this.p.y += b.y - y0;
    if (Math.floor(this.legs.ph / Math.PI) !== n) {
      const d = Math.hypot(b.x - this.p.x, b.z - this.p.z);
      if (d < 26) SND.brick(0.16 * (1 - d / 30), 0.45);
    }
  },
  // somewhere new to walk to
  stroll() {
    const b = B.beast,
      [x0, z0, x1, z1] = SET.beast.range;
    for (let i = 0; i < 20; i++) {
      b.goal = [lerp(x0, x1, rnd()), lerp(z0, z1, rnd())];
      if (
        Math.hypot(b.goal[0] - b.x, b.goal[1] - b.z) > 9 &&
        !this.clash(...b.goal, Math.atan2(b.goal[0] - b.x, b.goal[1] - b.z))
      )
        break;
    }
  },
  // the next bit of a planned shuffle
  shuffle(dt, fast) {
    const b = B.beast,
      m = b.todo[0];
    if (!this.crawl(dt, m[0] * fast, m[1] * fast, null, m[2] + 3, true)) {
      b.todo = null;
      b.sp = 0;
      b.held = 1;
      return;
    }
    b.sp = m[0];
    b.left -= dt * fast;
    if (b.left <= 0) {
      b.todo.shift();
      b.left += 0.5;
      if (!b.todo.length) b.todo = null;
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
    b.fly = null;
    b.held = b.pin = 0;
    b.todo = b.look = b.at = null;
    b.cam = NOW + 1.7;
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
  // a tight corner: look for the shortest way to shuffle round until it faces the way the thumb points, with room to walk on. ahead: it faces that way already, so it has to get past something
  plan(aim, ahead) {
    const b = B.beast,
      M = [
        [3, 0],
        [3, 0.7],
        [3, -0.7],
        [0, 0.7],
        [0, -0.7],
        [-3, 0],
        [-3, 0.7],
        [-3, -0.7]
      ],
      S = 0.5,
      first = { x: b.x, z: b.z, a: b.hd, c: Math.max(SQUEEZE, this.clash(b.x, b.z, b.hd)), n: 0 },
      Q = [first],
      seen = new Set(),
      key = n => Math.round(n.x) * 1e6 + Math.round(n.z) * 1e3 + Math.round(wrapA(n.a) / 0.35),
      ax = Math.sin(aim),
      az = Math.cos(aim);
    seen.add(key(first));
    const way = n => {
      const L = [];
      for (; n.from; n = n.from) L.unshift([...n.m, n.from.c]);
      return L;
    };
    let near = null,
      off = Math.abs(wrapA(aim - b.hd)) - 0.5;
    let i = 0;
    const look = () => {
      for (let stop = i + 20; i < Q.length && i < 800; i++) {
        if (i >= stop) return undefined;
        const n = Q[i];
        for (const m of M) {
          let { x, z, a, c } = n,
            ok = true;
          for (let k = 0; k < 4 && ok; k++) {
            a += (m[1] * S) / 4;
            x += (Math.sin(a) * m[0] * S) / 4;
            z += (Math.cos(a) * m[0] * S) / 4;
            const h = this.clash(x, z, a, c);
            if (h > c) ok = false;
          }
          if (!ok) continue;
          c = n.n < 1 ? c : Math.max(GIVE, this.clash(x, z, a));
          const v = { x, z, a, c, n: n.n + 1, from: n, m },
            K = key(v);
          if (seen.has(K)) continue;
          seen.add(K);
          Q.push(v);
          const e = Math.abs(wrapA(aim - a));
          if (e < off && c <= GIVE) {
            off = e;
            near = v;
          }
          if (
            e < 0.4 &&
            (!ahead || (x - b.x) * ax + (z - b.z) * az > 1.5) &&
            this.clash(x, z, a) <= GIVE &&
            this.clash(x + ax * 1.5, z + az * 1.5, a) <= GIVE &&
            this.clash(x + ax * 3, z + az * 3, a) <= GIVE
          )
            return way(v);
        }
      }
      return !ahead && near ? way(near) : null;
    };
    return look;
  }, // looks at a few squares each time it is called, so a slow machine never waits. undefined means not yet
  // at the wheel
  drive(dt, dx, dz, q) {
    const b = B.beast,
      p = this.p,
      aim = q ? Math.atan2(dx, dz) : b.hd,
      d = wrapA(aim - b.hd),
      x0 = b.x,
      z0 = b.z,
      h0 = b.hd;
    if (!b.fly) {
      if (!q || Math.abs(wrapA(aim - (b.aim || 0))) > 0.9) {
        b.todo = b.look = null;
        b.held = 0;
      }
      if (!b.todo && !b.look) b.aim = aim;
      if (b.look) {
        const L = b.look();
        if (L !== undefined) {
          b.look = null;
          b.todo = L;
          b.left = 0.5;
          b.held = L ? 0 : -1;
        }
      }
      if (b.look);
      else if (b.todo) this.shuffle(dt, 2.4);
      else {
        b.sp = lerp(b.sp, q * 10.5 * clamp(1.25 - Math.abs(d) * 0.75, 0.12, 1), 1 - Math.exp(-dt * (q ? 3.2 : 6)));
        if (b.sp > 0.05 || Math.abs(d) > 0.02) {
          const quick = b.sp;
          if (!this.crawl(dt, b.sp, clamp(d * 3.2, -2, 2), q && [(dx / q) * 4.5, (dz / q) * 4.5])) {
            if (quick > 5) {
              SND.thud();
              buzz(15);
            }
            b.sp = 0;
          }
        }
        const moved = (b.x - x0) * Math.sin(aim) + (b.z - z0) * Math.cos(aim) + (Math.abs(d) - Math.abs(wrapA(aim - b.hd))) * 3;
        /* only what brings it nearer counts */ b.held = q > 0.4 && moved < dt * 0.8 ? b.held + dt : Math.max(0, b.held - dt * 2);
        if (b.held > (Math.abs(d) > 0.5 ? 0.3 : 0.8)) {
          b.look = this.plan(aim, Math.abs(d) <= 0.5);
          b.sp = 0;
        }
      }
      // still in the same place after a good while of trying: the hook takes scorpions too
      if (!b.at || Math.hypot(b.x - b.at[0], b.z - b.at[1]) > 2.2 || Math.abs(wrapA(b.hd - b.at[2])) > 0.7) {
        b.at = [b.x, b.z, b.hd];
        b.pin = 0;
      } else if (q > 0.4 && Math.abs(d) > 0.5 && !b.todo && !b.look) b.pin += dt;
      if (b.pin > 5) {
        b.pin = 0;
        this.haul();
      }
    }
    p.set(...this.seat());
    this.v.set(0, 0, 0);
    this.sp = this.air = this.jumps = 0;
    this.onBeast = true;
    this.h = b.hd;
    this.idle = q ? 0 : this.idle + dt;
    const come = NOW < b.cam;
    if (!this.looks.size && (come || (q && (!this.lookT || NOW - this.lookT > 0.6))))
      this.yaw += wrapA(b.hd + Math.PI - this.yaw) * (1 - Math.exp(-dt * (come ? 5 : 1.1)));
  },
  // the nearest open patch of bench where it can turn right round
  haul() {
    const b = B.beast;
    let to = null,
      m = 1e9;
    for (let x = -60; x <= 60; x += 6)
      for (let z = -60; z <= 60; z += 6) {
        const d = Math.hypot(x - b.x, z - b.z);
        if (d < 5 || d >= m) continue;
        let ok = true;
        for (let k = 0; k < 12 && ok; k++) ok = !this.clash(x, z, (k * Math.PI) / 6);
        if (ok) {
          m = d;
          to = [x, z];
        }
      }
    if (!to) return;
    b.sp = 0;
    b.fly = { a: [b.x, b.z], to, t: 0, d: 0.8 + m / 30, up: 5 + m * 0.15 };
    SND.lift();
    SND.relay(2);
    buzz(20);
    this.tell(SET.beast.hook || 'Hold on up there. The hook takes scorpions too.');
  },
  flying(dt) {
    const b = B.beast,
      f = b.fly;
    f.t += dt;
    const k = ease(f.t / f.d);
    b.x = lerp(f.a[0], f.to[0], k);
    b.z = lerp(f.a[1], f.to[1], k);
    b.air2 = f.up * Math.sin(Math.PI * clamp(k));
    if (f.t >= f.d) {
      b.fly = null;
      b.air2 = 0;
      b.at = null;
      SND.thud();
      buzz(20);
    }
  },
  hop() {
    const b = B.beast,
      p = this.p;
    if (b.fly) return;
    this.ride = false;
    b.todo = b.look = null;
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
