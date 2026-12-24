/* ===== Santa's workshop comes alive: a chimney that smokes, a chimney to climb, and a sleigh that flies =====
   Everything here wraps the shared engine and steps aside at once when another set is on the bench.
   The sleigh is nine balls in a row (SET.beast.balls). Whatever they touch pushes them out again, in every direction, so it slides along things and never has to refuse a move */
for (const t of [
  'sleighbear',
  'sleighparcel',
  'sleighicicle',
  'sleighlights',
  'sleighwreath',
  'sleighhandle',
  'sleighhook',
  'sleighscroll',
  'sleighreins',
  'sleighrug',
  'sleighpots',
  'sleighbaubles',
  'sleighantler'
])
  DECOR.add(t); // too small to bump into, or moving
Object.assign(SHAPE, {
  sleighpuff(g) {
    g.noEdge = true;
    g.ball(0, 0, 0, 0.6, 8);
    g.noEdge = false;
  },
  sleighspark(g) {
    g.noEdge = true;
    g.ball(0, 0, 0, 0.16, 4);
    g.noEdge = false;
  },
  sleighcanopy(g) {
    const c = g.col;
    for (let i = 0; i < 6; i++) {
      g.color(i % 2 ? 'white' : 'sleighred');
      const a = (i / 6) * 6.2832,
        b = ((i + 1) / 6) * 6.2832;
      g.solid(
        [
          [Math.cos(a) * 1.3, 2.3, Math.sin(a) * 1.3],
          [Math.cos(b) * 1.3, 2.3, Math.sin(b) * 1.3],
          [0, 3.1, 0]
        ],
        [[1, 0, 2]]
      );
    }
    g.edge = hex('#ffffff');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.2832;
      g.line([Math.cos(a) * 1.3, 2.3, Math.sin(a) * 1.3], [0, 1.1, 0]);
    }
    g.edge = null;
    g.col = c;
  }
});
const SLEIGH = {
  S: null,
  gifts: [],
  given: new Set(),
  trail: [],
  bags: {},
  tune: 0,
  on: () => SET.id === 'santaworkshop',
  // a batch of small things, made when first needed
  batch(k, t, a, c, n) {
    return (this.bags[k] =
      this.bags[k] ||
      (() => {
        const b = new Batch({ key: 'sleigh-' + k, t, a, c }, n, { uLA: 0.6 });
        main3.add(b.o);
        return b;
      })());
  },
  hide() {
    for (const k in this.bags) this.bags[k].o.visible = false;
  },
  clear() {
    for (const k in this.bags) {
      main3.remove(this.bags[k].o);
      this.bags[k].free();
    }
    this.bags = {};
  },
  // from the sleigh's own directions to the bench's
  out(x, z, h) {
    const c = Math.cos(h),
      s = Math.sin(h);
    return [x * c + z * s, z * c - x * s];
  },
  // the deepest thing one ball is in. n is the way out
  touch(x, y, z, r, n) {
    let deep = 0;
    for (const h of RUN.w.parts) {
      if (h.off) continue;
      SQ.set(x, y, z);
      if (h.on) SQ.applyMatrix4(h.I);
      const w = h.w,
        T = w.tri,
        N = w.nor;
      let got = false;
      w.near(SQ.x - r, SQ.z - r, SQ.x + r, SQ.z + r, i => {
        const k = i * 9,
          j = i * 3,
          d0 = (SQ.x - T[k]) * N[j] + (SQ.y - T[k + 1]) * N[j + 1] + (SQ.z - T[k + 2]) * N[j + 2];
        if (d0 >= r || d0 <= -r || r - Math.abs(d0) <= deep) return;
        TRI.a.fromArray(T, k);
        TRI.b.fromArray(T, k + 3);
        TRI.c.fromArray(T, k + 6);
        TRI.closestPointToPoint(SQ, SC2);
        const d = SC2.distanceTo(SQ);
        if (d >= r || r - d <= deep) return;
        deep = r - d;
        got = true;
        d > 1e-4 ? n.subVectors(SQ, SC2).multiplyScalar(1 / d) : n.set(N[j], N[j + 1], N[j + 2]);
      });
      if (got && h.on) n.transformDirection(h.M);
    }
    // people count as well: nobody gets landed on
    const who = (px, py, pz) => {
      const dx = x - px,
        dz = z - pz,
        dy = y - clamp(y, py + 0.7, py + 2),
        d = Math.hypot(dx, dy, dz),
        R = r + 0.7;
      if (d < R && R - d > deep) {
        deep = R - d;
        d > 1e-3 ? n.set(dx / d, dy / d, dz / d) : n.set(0, 1, 0);
      }
    };
    for (const l of B.loose) if (l.fig && l !== RUN.me) who(l.x, l.y, l.z);
    if (!RUN.ride && !RUN.lift && !RUN.onBeast) who(RUN.p.x, RUN.p.y, RUN.p.z);
    return deep;
  },
  // how deep the whole sleigh is in anything, and the worst of it in nn
  deep(S, nn) {
    let m = 0;
    const c = Math.cos(S.hd),
      s = Math.sin(S.hd);
    for (const [x, y, z, r] of SET.beast.balls) {
      const d = this.touch(S.x + x * c + z * s, S.y + y, S.z - x * s + z * c, r, SN);
      if (d > m) {
        m = d;
        nn && nn.copy(SN);
      }
    }
    return m;
  },
  // push it out. True when it stands free. up: something underneath carried it. low: something overhead stopped it
  solve(S) {
    for (let i = 0; i < 12; i++) {
      const d = this.deep(S, SM);
      if (d < 0.006) return true;
      if (SM.y > 0.35) S.up = 1;
      if (SM.y < -0.35) S.low = 1;
      S.x += SM.x * (d + 0.001);
      S.y += SM.y * (d + 0.001);
      S.z += SM.z * (d + 0.001);
    }
    return this.deep(S, null) < 0.03;
  },
  // where it stands, for everybody who asks the creature
  tell() {
    const S = this.S,
      b = B.beast;
    b.x = S.x;
    b.z = S.z;
    b.y = b.yv = S.y;
    b.r = b.rv = S.hd / (Math.PI / 4);
  },
  // one small move. go and turn: -1 to 1. lift: 1 up, -1 down
  move(dt, go, turn, lift) {
    const S = this.S;
    if (!S) return;
    if (lift > 0) {
      S.auto = false;
      if (!S.air) {
        S.air = true;
        S.vy = 4;
        SND.sleighbells();
      }
    }
    if (S.auto && lift <= 0) lift = -1;
    if (S.rest && !go && !turn && lift <= 0) {
      S.v = S.w = S.vy = 0;
      S.pit = lerp(S.pit, S.pit0 || 0, 1 - Math.exp(-dt * 8));
      S.rol = lerp(S.rol, S.rol0 || 0, 1 - Math.exp(-dt * 8));
      return;
    }
    // near the edge of the bench she turns for home by herself, unless somebody is steering
    {
      const E = bench.R - 7.6;
      if ((S.air && go > 0 && !turn && (Math.abs(S.x) > E || Math.abs(S.z) > E)) || S.home) {
        const d = wrapA(Math.atan2(-S.x, -S.z) - S.hd);
        S.home = S.air && go > 0 && !turn && Math.abs(d) > 0.5;
        if (S.home) turn = -Math.sign(d);
        if (S.home && RUN.ride && !this.edge) {
          this.edge = true;
          RUN.tell('That is the end of the workbench. She is turning round. Past here it is only carpet.');
        }
      }
    }
    S.rest = false;
    const top = S.air ? 21 : 11,
      want = go > 0 ? go * top : go * 7,
      A = (go ? (go * S.v < -0.5 ? 26 : 13) : S.air ? 9 : 16) * dt;
    S.v += clamp(want - S.v, -A, A);
    S.w = lerp(S.w, -turn * (S.air ? 1.5 : 1.9), 1 - Math.exp(-dt * 7));
    S.vy = S.air ? lerp(S.vy, lift > 0 ? 9.5 : lift < 0 ? -8.5 : 0, 1 - Math.exp(-dt * 4)) : Math.max(-9, S.vy - 22 * dt);
    const P = [S.x, S.y, S.z, S.hd],
      n = Math.max(1, Math.ceil((Math.max(Math.abs(S.v), Math.abs(S.vy)) * dt) / 0.45)),
      put = (x, y, z, h) => {
        S.x = x;
        S.y = y;
        S.z = z;
        S.hd = h;
      },
      E = bench.R - 7;
    S.up = S.low = 0;
    for (let i = 0; i < n; i++) {
      const p = [S.x, S.y, S.z, S.hd],
        h = S.hd + (S.w * dt) / n,
        vx = (Math.sin(h) * S.v * dt) / n,
        vz = (Math.cos(h) * S.v * dt) / n,
        vy = (S.vy * dt) / n,
        lim = () => {
          S.x = clamp(S.x, -E, E);
          S.z = clamp(S.z, -E, E);
          S.y = clamp(S.y, -0.1, 42);
        };
      let ok = false;
      for (const [a, b, c] of [
        [1, 1, 1],
        [1, 1, 0],
        [0, 1, 1],
        [0, 1, 0],
        [1, 0, 0]
      ]) {
        put(p[0] + vx * a, p[1] + vy * b, p[2] + vz * a, c ? h : p[3]);
        lim();
        if (this.solve(S)) {
          const q = S.x + S.y + S.z;
          lim();
          if (q === S.x + S.y + S.z || this.deep(S, null) < 0.03) {
            ok = true;
            break;
          }
        }
      }
      if (!ok) {
        put(...p);
        break;
      }
    }
    if (!isFinite(S.x + S.y + S.z + S.hd)) {
      put(...P);
      S.v = S.vy = S.w = 0;
    }
    // what it wanted and did not get, it loses
    const got = ((S.x - P[0]) * Math.sin(S.hd) + (S.z - P[2]) * Math.cos(S.hd)) / dt;
    if (Math.abs(S.v) > 1 && got * Math.sign(S.v) < Math.abs(S.v) * 0.6) {
      if (Math.abs(S.v) > 9 && NOW - (S.bump || -9) > 0.5) {
        S.bump = NOW;
        if (RUN.ride) {
          SND.thud();
          buzz(15);
        }
      }
      S.v = lerp(S.v, Math.max(0, got * Math.sign(S.v)) * Math.sign(S.v), 1 - Math.exp(-dt * 10));
    }
    const vy = (S.y - P[1]) / dt;
    if (S.low && S.vy > 0 && vy < S.vy * 0.5) S.vy = 0;
    if ((S.up || S.y <= -0.1 + 1e-6) && S.vy <= 0 && vy > S.vy * 0.6) {
      if (S.air) {
        S.air = false;
        S.auto = false;
        if (S.vy < -3) {
          SND.brick(0.5, 3);
          SND.sleighbells(0.5);
          if (RUN.ride) buzz(12);
        }
      }
      S.vy = Math.max(S.vy, -2);
      S.ground = NOW;
    }
    // held up from the sides, between a tree and a wall: that is a landing too, or nobody could hop off
    S.hang = S.air && lift < 0 && S.vy < -3 && Math.abs(vy) < 0.3 ? (S.hang || 0) + dt : 0;
    if (S.hang > 0.4) {
      S.air = S.auto = false;
      S.rest = true;
      S.vy = S.v = S.w = S.hang = 0;
    }
    // not flying and nothing underneath: it settles by itself. Standing still on something: it rests
    if (!S.air && !go && !turn && Math.abs(S.v) < 0.35 && NOW - (S.ground || -9) < 0.1) S.rest = true;
    let p0 = 0,
      r0 = 0;
    if (!S.air) {
      const f = (x, z) => {
          const [a, b] = this.out(x, z, S.hd);
          return Math.max(-0.1, RUN.w.floor(S.x + a, S.z + b, S.y + 1.6, false));
        },
        a = f(0, 5),
        b = f(0, -1.6),
        l = f(1.2, 1),
        r = f(-1.2, 1);
      if (Math.abs(a - b) < 4.4) p0 = clamp(-Math.atan2(a - b, 6.6), -0.5, 0.5);
      if (Math.abs(l - r) < 2) r0 = clamp(Math.atan2(l - r, 2.4), -0.5, 0.5);
      S.pit0 = p0;
      S.rol0 = r0;
    } else {
      p0 = clamp(-S.vy * 0.028, -0.3, 0.24) + clamp(S.v * 0.003, -0.05, 0.06);
      r0 = clamp(-S.w * S.v * 0.011, -0.36, 0.36);
    }
    const k = 1 - Math.exp(-dt * 5);
    S.pit = lerp(S.pit, p0, k);
    S.rol = lerp(S.rol, r0, k);
    S.ph += dt * (S.air ? 6.5 + Math.abs(S.v) * 0.35 : Math.abs(S.v) * 1.3 + Math.abs(S.w) * 3);
  },
  // the matrix it is drawn with: its place, then nose and lean
  mat() {
    const S = this.S,
      b = SET.beast.at,
      hov = S.air ? 0.12 * Math.sin(NOW * 2.2) : 0;
    return M4()
      .makeRotationY(S.hd)
      .setPosition(S.x, S.y + hov, S.z)
      .multiply(M4().makeRotationX(S.pit))
      .multiply(M4().makeRotationZ(S.rol))
      .multiply(M4().makeTranslation(-b[0], -b[1], -b[2]));
  },
  /* ---- parcels ---- */
  THANKS: {
    sleighsanta: 'For me? Nobody ever thinks of me. Thank you.',
    sleighclaus: 'Signed for. And on time, which is more than I can say for some.',
    sleighvesper: 'Textbook drop. I am writing it down in the textbook.',
    sleighspindle: 'I know what it is. I made it. I am still delighted.',
    sleighrosette: 'Look at those corners. I wrapped this. I am a genius.',
    sleighoats: 'Pocket will want the paper. Pocket always wants the paper.',
    sleighmelvin: 'It is a scarf. I will never take it off. I physically cannot.'
  },
  drop() {
    const S = this.S;
    if (!S || NOW - (this.dropT || -9) < 0.35) return;
    this.dropT = NOW;
    const [x, z] = this.out(0, -3.6, S.hd);
    this.gifts.push({
      x: S.x + x,
      y: S.y + 1.6,
      z: S.z + z,
      vx: Math.sin(S.hd) * S.v * 0.45,
      vz: Math.cos(S.hd) * S.v * 0.45,
      vy: 1.5,
      r: rnd() * 6,
      down: 0
    });
    if (this.gifts.length > 30) this.gifts.shift();
    SND.unclick(1.2);
    SND.relay(this.gifts.length);
    buzz(8);
  },
  fall(dt) {
    for (const q of this.gifts) {
      if (q.down) continue;
      q.vy = Math.max(-6.5, q.vy - 16 * dt);
      const k = Math.exp(-dt * 1.2);
      q.vx *= k;
      q.vz *= k;
      q.x += q.vx * dt;
      q.z += q.vz * dt;
      q.r += dt * 0.7;
      const R = bench.R,
        f = Math.abs(q.x) < R && Math.abs(q.z) < R ? RUN.w.floor(q.x, q.z, q.y + 0.5, false) : -99,
        y = q.y + q.vy * dt;
      if (y > f) {
        q.y = y;
        if (y < -40) q.down = 2;
        continue;
      }
      q.y = f;
      q.down = 1;
      SND.brick(0.6, 1.5);
      this.arrive(q);
    }
    this.gifts = this.gifts.filter(q => q.down !== 2);
  },
  arrive(q) {
    const F = B.loose.filter(l => l.fig && l !== RUN.me),
      [cx, cz] = SLEIGHW.stack;
    let l = null;
    if (Math.hypot(q.x - cx, q.z - cz) < 1.7 && q.y > 13) {
      q.down = 2;
      const s = project(cx, 15, cz);
      sparks(s[0], s[1], 30, ['#fff', GOLD, RED], 200);
      l = F.find(v => !this.given.has(v.fig) && v.y < 6 && v.x < 6 && v.x > -14 && v.z < -4) || null;
      if (!l) return RUN.tell('Straight down the chimney. Somebody down there just said ow, thank you.');
    } else {
      let m = 3.6;
      for (const v of F) {
        const d = Math.hypot(v.x - q.x, v.z - q.z);
        if (d < m && Math.abs(v.y - q.y) < 3.2) {
          m = d;
          l = v;
        }
      }
      if (!l || this.given.has(l.fig)) return;
    }
    this.given.add(l.fig);
    const n = this.given.size,
      all = F.every(v => this.given.has(v.fig));
    const s = project(l.x, l.y + 2, l.z);
    if (s[2] < 1) sparks(s[0], s[1], 24, ['#fff', GOLD, RED], 220);
    SND.who(l.fig);
    RUN.tell(`${FIGS[l.fig]}: ${this.THANKS[l.fig]} (${n} of ${F.length})`);
    if (all) {
      setTimeout(() => {
        SND.fanfare();
        RUN.tell('That is everybody. Every single parcel, and nobody woke up. You could do this for a living.');
        for (let k = 0; k < 4; k++) sparks(W * Math.random(), H * 0.3 * Math.random() + 60, 50, ['#fff', RED, GOLD], 380);
      }, 2600);
    }
  },
  /* ---- a whistle, and she comes down out of the sky beside you ---- */
  call() {
    const p = RUN.p,
      S = this.S,
      was = { ...S },
      T = V3();
    const free = (x, y, z, h) => {
      Object.assign(S, { x, y, z, hd: h });
      return this.deep(S, null) < 0.02;
    };
    let to = null;
    const under = (x, z, h, top) => {
      let f = -0.1;
      for (const [a, b] of [
        [0, 0],
        [0, -2],
        [1, -1],
        [-1, -1],
        [1, 5],
        [-1, 5],
        [0, 6.6],
        [0, 3]
      ]) {
        const [u, v] = this.out(a, b, h);
        f = Math.max(f, RUN.w.floor(x + u, z + v, top, false));
      }
      return f;
    };
    for (const R of [8, 10, 13, 17, 22, 28]) {
      for (let i = 0; i < 12 && !to; i++) {
        const a = RUN.h + i * 2.618,
          x = p.x + Math.sin(a) * R,
          z = p.z + Math.cos(a) * R,
          h = a + Math.PI / 2;
        if (Math.abs(x) > bench.R - 9 || Math.abs(z) > bench.R - 9) continue;
        const y = under(x, z, h, p.y + 2.5);
        if (Math.abs(y - p.y) > (R > 13 ? 60 : 3)) continue;
        if ([0.03, 3, 6, 10, 15, 21].every(k => free(x, y + k, z, h))) to = [x, y, z, h];
      }
      if (to) break;
    }
    if (!to) to = [0, -0.1, 34, 0];
    Object.assign(S, was, {
      x: to[0],
      y: to[1] + 24,
      z: to[2],
      hd: to[3],
      v: 0,
      vy: -6,
      w: 0,
      air: true,
      auto: true,
      rest: false
    });
    this.trail.length = 0;
    this.tell();
    SND.sleighwhistle();
    setTimeout(() => SND.sleighbells(), 500);
    RUN.tell('There she is. Look up.');
    return T;
  },
  /* ---- what gets drawn besides the pieces ---- */
  paint() {
    const play = scene === 'play',
      t = NOW,
      [cx, cz] = SLEIGHW.stack;
    {
      const b = this.batch('puff', 'sleighpuff', [], 'sleighsnow', 9);
      b.begin();
      for (let i = 0; i < 9; i++) {
        const k = (t * 0.22 + i / 9) % 1,
          s = Math.min(1, k * 6) * (1 - Math.max(0, k - 0.7) / 0.3) * (0.45 + k);
        b.add(
          cx + Math.sin(i * 2.4 + k * 3) * 0.5 * k + k * 2.4,
          14.75 + k * 6.5,
          cz + Math.cos(i * 1.7 + k * 2) * 0.6 * k - k * 0.6,
          s,
          QT.setFromEuler(EU.set(0, i, 0)),
          0,
          0.1
        );
      }
      b.end();
    }
    if (!play || !this.S) return;
    const S = this.S,
      L = RUN.sleighLegs;
    if (L) {
      const G = kit.u.uG.value,
        u = L.o.u.uG.value,
        k = (this.stride = lerp(
          this.stride || 0,
          S.air ? 1 : clamp(Math.abs(S.v) / 4 + Math.abs(S.w) / 2),
          1 - Math.exp(-DT * 6)
        ));
      L.P.forEach((p, i) => {
        const deer = p.x > -4 ? 1 : 0,
          front = p.z > SET.beast.at[2] + 5 ? 1 : 0,
          side = p.x > -4 + (deer ? 1.05 : -1.05) ? 1 : 0,
          a = S.ph + front * (S.air ? 2.4 : 3.14) + side * (S.air ? 0.5 : 3.14) + deer * 1.2;
        u[i]
          .copy(G[p.g])
          .multiply(
            pivot(p.x, p.y + 1.45, p.z, (Math.sin(a) * (S.air ? 0.75 : 0.5) + (S.air ? (front ? -0.35 : 0.35) : 0)) * k, 0, 0)
          );
      });
    }
    // gold dust behind a flying sleigh
    if (S.air && Math.abs(S.v) > 3 && t - (this.dustT || 0) > 0.035) {
      this.dustT = t;
      const s = (this.side = -(this.side || 1)),
        [x, z] = this.out(s * 1.2, -2.6, S.hd);
      this.trail.push([S.x + x, S.y + 0.2, S.z + z, t, rnd() * 6]);
      if (this.trail.length > 44) this.trail.shift();
    }
    {
      const b = this.batch('dust', 'sleighspark', [], 'gold', 44);
      b.begin();
      for (const q of this.trail) {
        const a = (t - q[3]) / 1.4;
        if (a < 1)
          b.add(
            q[0] + Math.sin(q[4] + a * 4) * 0.5 * a,
            q[1] - a * a * 1.6,
            q[2] + Math.cos(q[4] + a * 3) * 0.5 * a,
            (1 - a) * 1.5,
            QT.identity(),
            0,
            1
          );
      }
      b.end();
    }
    ['sleighred', 'teal'].forEach((c, j) => {
      const b = this.batch('gift' + j, 'sleighgift', [j], c, 30);
      b.begin();
      this.gifts.forEach((q, i) => {
        if (i % 2 === j) b.add(q.x, q.y, q.z, 1, QT.setFromEuler(EU.set(0, q.r, 0)), 0, 0.1);
      });
      b.end();
    });
    {
      const b = this.batch('canopy', 'sleighcanopy', [], 'white', 30);
      b.begin();
      for (const q of this.gifts)
        if (!q.down && q.vy < 0) b.add(q.x, q.y, q.z, 1, QT.setFromEuler(EU.set(Math.sin(t * 3 + q.r) * 0.1, q.r, 0)), 0, 0.1);
      b.end();
    }
  }
};
const SQ = V3(),
  SC2 = V3(),
  SN = V3(),
  SM = V3();
// sounds. tone and noise come from the sound workshop; without them the bells ring instead
{
  const T = (...a) => SND.tone && SND.tone(...a),
    N = (...a) => SND.noise && SND.noise(...a);
  Object.assign(SND, {
    sleighbells(k = 1) {
      if (!SND.tone) return SND.link();
      for (let i = 0; i < 6; i++) {
        const w = i * 0.085 + Math.random() * 0.02;
        for (const f of [2350, 3140, 4020]) T(f * (0.97 + Math.random() * 0.06), 0.13, 'sine', 0.045 * k, w);
        N(0.05, 7600, 3, 0.12 * k, w);
      }
    },
    sleighgallop(v) {
      for (const f of [2500, 3300]) T(f * (0.95 + Math.random() * 0.1), 0.1, 'sine', 0.022 * v, 0);
      N(0.04, 7800, 3, 0.05 * v, 0);
    },
    sleighwind(v) {
      N(0.9, 420, 0.7, 0.09 * v, 0, 760);
    },
    sleighcreak() {
      for (let i = 0; i < 5; i++) T(150 + i * 13 + Math.random() * 20, 0.16, 'sawtooth', 0.035, i * 0.15, 110 + i * 16);
      N(1.1, 240, 0.8, 0.22, 0, 420);
      T(66, 0.3, 'sine', 0.3, 1.05, 40);
    },
    sleighwhistle() {
      T(1250, 0.22, 'sine', 0.16, 0, 2100);
      T(1500, 0.4, 'sine', 0.16, 0.26, 2300);
    },
    sleighpuff() {
      N(0.8, 300, 0.8, 0.35, 0, 1400);
    }
  });
  // a music box line of our own, over four slow chords
  const music = SND.music,
    CH = [
      [48, 64, 67, 72, 76],
      [45, 60, 64, 69, 76],
      [53, 60, 65, 69, 77],
      [55, 62, 67, 71, 74]
    ];
  SND.music = function (on) {
    if (SLEIGH.tune) {
      clearInterval(SLEIGH.tune);
      SLEIGH.tune = 0;
    }
    if (!on || !SLEIGH.on()) return music.call(SND, on);
    music.call(SND, false);
    let i = 0;
    SLEIGH.tune = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const c = CH[Math.floor(i / 16) % 4],
        b = i % 16,
        f = n => 440 * Math.pow(2, (n - 69) / 12);
      if (b === 0) {
        T(f(c[0]), 2.6, 'triangle', 0.06);
        T(f(c[0] + 7), 2.4, 'sine', 0.035);
      }
      if ([0, 3, 4, 6, 8, 10, 12, 14].includes(b) && Math.random() < 0.78) {
        const n = c[1 + ((b * 3 + Math.floor(Math.random() * 2)) % 4)] + (Math.random() < 0.5 ? 12 : 0);
        T(f(n), 0.9, 'sine', 0.05);
        T(f(n) * 2.76, 0.3, 'sine', 0.012);
      }
      if (b % 4 === 2) N(0.03, 8000, 3, 0.02);
      i++;
    }, 200);
  };
}

/* ---- on the bench ---- */
{
  const { draw, freeDraw, beastMat } = B;
  B.draw = function () {
    SLEIGH.hide();
    return draw.call(this);
  };
  B.freeDraw = function () {
    freeDraw.call(this);
    if (SLEIGH.on()) SLEIGH.paint();
  };
  B.beastMat = function (live) {
    return live && scene === 'play' && SLEIGH.on() && SLEIGH.S ? SLEIGH.mat() : beastMat.call(this, live);
  };
}
beforeSet.push(() => {
  SLEIGH.clear();
  SLEIGH.S = null;
  SLEIGH.gifts = [];
  SLEIGH.trail = [];
  SLEIGH.given.clear();
});

/* ---- in play mode ---- */
{
  const {
      enter,
      leave,
      legsOn,
      legsOff,
      roams,
      swing,
      pull,
      around,
      step,
      draw,
      hud,
      jump,
      hop,
      seat,
      climb,
      drive,
      sting,
      key,
      be
    } = RUN,
    only = (mine, theirs) =>
      function (...a) {
        return SLEIGH.on() ? mine.apply(this, a) : theirs.apply(this, a);
      },
    down = r => held.act || r.keys.has('e') || r.keys.has('q') || r.keys.has('shift'),
    up = r => held.jump || r.keys.has(' ') || NOW - (r.sleighUpT || -9) < 0.25;
  Object.assign(RUN, {
    enter(a) {
      SLEIGH.gifts = [];
      SLEIGH.given.clear();
      SLEIGH.trail = [];
      this.sleighFlew = false;
      enter.call(this, a);
    },
    leave() {
      leave.call(this);
      SLEIGH.clear();
    },
    roams: only(() => false, roams),
    // the sleigh takes over from the engine's own creature. Its reindeer get legs that move
    legsOn: only(function () {
      this.legs = null;
      const b = B.beast,
        S = (SLEIGH.S = {
          x: b.x,
          y: b.y,
          z: b.z,
          hd: (b.r * Math.PI) / 4,
          v: 0,
          vy: 0,
          w: 0,
          pit: 0,
          rol: 0,
          ph: 0,
          air: false,
          auto: false,
          rest: true
        });
      if (SLEIGH.deep(S, null) > 0.05) {
        for (let i = 0; i < 60 && SLEIGH.deep(S, null) > 0.02; i++) S.y += 0.5;
        S.air = S.auto = true;
        S.rest = false;
      }
      SLEIGH.tell();
      const off = new Set();
      B.loose.forEach(l => l.pieces.forEach(p => off.add(p.i)));
      const P = KIT.filter(p => p.t === 'sleighleg' && !off.has(p.i)),
        g = new Geo();
      if (!P.length) return;
      P.forEach((p, i) => {
        g.at(p.x, p.y, p.z);
        g.grp = i;
        drawPiece(g, p);
        hidePiece(p.i, true);
      });
      g.at();
      g.grp = 0;
      const o = thing(g, { uLA: 0.6 });
      o.matrixAutoUpdate = false;
      main3.add(o);
      this.sleighLegs = { o, P };
    }, legsOn),
    legsOff() {
      const L = this.sleighLegs;
      if (L) {
        L.P.forEach(p => hidePiece(p.i, false));
        main3.remove(L.o);
        L.o.free();
        this.sleighLegs = null;
      }
      legsOff.call(this);
    },
    // the big doors wait for the sleigh as well
    swing: only(function (dt) {
      const was = this.swung,
        d = SLEIGH.S && was !== this.open ? SLEIGH.deep(SLEIGH.S, null) : 0;
      swing.call(this, dt);
      if (this.swung !== was && SLEIGH.S && SLEIGH.deep(SLEIGH.S, null) > Math.max(0.05, d + 0.01)) {
        this.swung = was;
        this.w.turn(this.halves(was));
        if (NOW - (this.waitT || -9) > 5) {
          this.waitT = NOW;
          this.tell('The doors are waiting for the sleigh to move. They are very patient doors.');
        }
      }
    }, swing),
    pull: only(function () {
      this.open = 1 - this.open;
      SND.sleighcreak();
      SND.relay(1);
      buzz([15, 30, 15]);
      this.tell(
        this.open
          ? 'Big doors opening. There is room in there for a sleigh, if you breathe in.'
          : 'Closing up. Keep the warm in and the walrus out.'
      );
    }, pull),
    seat: only(() => {
      const [x, y, z] = SET.beast.seat,
        b = SET.beast.at,
        v = V3(b[0] + x, b[1] + y, b[2] + z).applyMatrix4(SLEIGH.mat());
      return v.toArray();
    }, seat),
    climb: only(function () {
      this.lift = {
        to: this.seat(),
        from: this.p.toArray(),
        t: 0,
        d: 0.5,
        up: 1.8,
        seat: true,
        then: () => {
          this.pit = clamp(this.pit, 0.24, 0.5);
          this.ride = this.onBeast = true;
          this.stuck = null;
          this.yaw += 6.2832 * Math.round((SLEIGH.S.hd + Math.PI - this.yaw) / 6.2832);
          SND.sleighbells();
          if (!this.sleighFlew) {
            this.sleighFlew = true;
            this.tell(
              this.touch || !wide
                ? 'Hold Up to climb. Your left thumb steers. Land brings you down, anywhere you like.'
                : 'Hold Space to climb and E to come down. W A S D steers. G drops a parcel.'
            );
          } else this.tell('Bells on. Off we go.');
        }
      };
      SND.lift();
    }, climb),
    // somewhere to step off: beside the sleigh, or further along, or down. There is always the top of the sleigh itself
    hop: only(function () {
      const S = SLEIGH.S,
        p = this.p;
      this.ride = this.onBeast = false;
      this.stuck = null;
      this.v.set(0, 0, 0);
      this.jumps = this.air = 0;
      S.v = S.w = 0;
      SND.lift();
      const L = [
        [2.8, 0.3],
        [-2.8, 0.3],
        [2.8, -1.6],
        [-2.8, -1.6],
        [3, 2.6],
        [-3, 2.6],
        [0, -4.4],
        [3.4, 5],
        [-3.4, 5],
        [0, 8.6]
      ];
      for (const r of [5, 7, 9.5, 12]) for (let i = 0; i < 12; i++) L.push([Math.sin(i * 2.618) * r, Math.cos(i * 2.618) * r]);
      let to = null;
      for (const drop of [1.4, 60]) {
        for (const [x, z] of L) {
          const [a, b] = SLEIGH.out(x, z, S.hd),
            wx = S.x + a,
            wz = S.z + b;
          if (Math.abs(wx) > bench.R - 1 || Math.abs(wz) > bench.R - 1) continue;
          const f = this.w.floor(wx, wz, S.y + 1.5, this.gate > 0.5);
          if (
            f < Math.max(-0.2, S.y - drop) ||
            !this.fits(wx, f + 0.02, wz) ||
            B.loose.some(l => l.fig && l !== this.me && Math.hypot(l.x - wx, l.z - wz) < 1.3 && Math.abs(l.y - f) < 3)
          )
            continue;
          if (
            this.w.floor(wx, wz, f + 2.6, this.gate > 0.5) > f + 0.1 ||
            !this.roomy(V3(wx, f + 0.02, wz)) ||
            (this.shut && this.shut(V3(wx, f + 0.02, wz)))
          )
            continue;
          /* not inside a tree or a wall */ to = [wx, f + 0.02, wz];
          break;
        }
        if (to) break;
      }
      this.lift = {
        to: to || [S.x, S.y + 2.55, S.z],
        from: p.toArray(),
        t: 0,
        d: 0.45 + (to ? Math.min(0.8, Math.abs(to[1] - p.y) * 0.03) : 0),
        up: 1.5
      };
      if (to) {
        this.safe.set(...to);
        this.trail.push(to);
      }
    }, hop),
    drive: only(function (dt, dx, dz) {
      const S = SLEIGH.S,
        s = Math.sin(this.yaw),
        c = Math.cos(this.yaw);
      let my = -(s * dx + c * dz),
        mx = c * dx - s * dz;
      if (Math.abs(my) < 0.16) my = 0;
      if (Math.abs(mx) < 0.12) mx = 0;
      const u = up(this),
        d = down(this);
      if (S.tap && !d) {
        if (NOW - S.tap < 0.35 && S.air) S.auto = true;
        S.tap = 0;
      }
      const n = Math.floor(S.ph / Math.PI),
        at = [S.x, S.y, S.z, S.hd];
      SLEIGH.move(dt, clamp(my, -1, 1), clamp(mx, -1, 1), u ? 1 : d && S.air ? -1 : 0);
      this.sleighJam(dt, my || mx || u || (d && S.air), at);
      SLEIGH.tell();
      if (Math.floor(S.ph / Math.PI) !== n) SND.sleighgallop(S.air ? 0.8 : 1);
      if (S.air && Math.abs(S.v) > 9 && NOW - (S.windT || -9) > 0.6) {
        S.windT = NOW;
        SND.sleighwind(Math.abs(S.v) / 21);
      }
      this.p.set(...this.seat());
      this.v.set(0, 0, 0);
      this.sp = this.air = this.jumps = 0;
      this.onBeast = true;
      this.h = S.hd;
      this.idle = mx || my || u ? 0 : this.idle + dt;
      if (!this.looks.size && (!this.lookT || NOW - this.lookT > 0.9)) {
        this.yaw += wrapA(S.hd + Math.PI - this.yaw) * (1 - Math.exp(-dt * 2.4));
        this.pit = lerp(this.pit, S.air ? 0.3 : 0.26, 1 - Math.exp(-dt * 0.8));
      }
    }, drive),
    // hemmed in on every side at once. It should not happen, and if it does she is lifted back to the last clear air
    sleighJam(dt, busy, at) {
      const S = SLEIGH.S,
        C = (this.sleighClear = this.sleighClear || []);
      if (
        !S.rest &&
        (!C.length || Math.hypot(C[C.length - 1][0] - S.x, C[C.length - 1][1] - S.y, C[C.length - 1][2] - S.z) > 3) &&
        S.air
      ) {
        C.push([S.x, S.y, S.z, S.hd]);
        if (C.length > 12) C.shift();
      }
      const still = Math.hypot(S.x - at[0], S.y - at[1], S.z - at[2]) < 0.4 * dt && Math.abs(wrapA(S.hd - at[3])) < 0.1 * dt;
      this.sleighJamT = busy && still ? (this.sleighJamT || 0) + dt : 0;
      if (this.sleighJamT < 1.1) return;
      this.sleighJamT = 0;
      const keep = { ...S };
      for (const [go, turn, lift] of [
        [-1, 0, 0],
        [1, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
        [0, -1, 0]
      ]) {
        Object.assign(S, keep, { air: true, rest: false, v: go * 6, w: -turn * 1.5, vy: lift * 9 });
        const p = [S.x, S.y, S.z, S.hd];
        const was = SND.sleighbells;
        SND.sleighbells = () => {};
        for (let i = 0; i < 12; i++) SLEIGH.move(0.03, go, turn, lift);
        SND.sleighbells = was;
        const far = Math.hypot(S.x - p[0], S.y - p[1], S.z - p[2]) > 0.6 || Math.abs(wrapA(S.hd - p[3])) > 0.25;
        Object.assign(S, keep);
        if (far) return;
      }
      const to = C.pop() || [S.x, S.y + 12, S.z, S.hd];
      Object.assign(S, { x: to[0], y: to[1], z: to[2], hd: to[3], v: 0, vy: 0, w: 0, air: true, auto: false, rest: false });
      this.sleighFreed = (this.sleighFreed || 0) + 1;
      SND.sleighbells();
      this.tell('That was a squeeze. She has backed out of tighter chimneys than that.');
    },
    jump: only(function () {
      if (this.ride) {
        this.sleighUpT = NOW;
        return;
      }
      return jump.call(this);
    }, jump),
    be(k) {
      be.call(this, k);
      if (SLEIGH.on() && SLEIGH.S && SLEIGH.S.air) SLEIGH.S.auto = true;
    },
    sting: only(function () {
      this.stung = NOW;
      B.mv.hit = 1;
      SND.sleighbells();
      buzz(20);
      const q = project(...this.seat());
      sparks(q[0], q[1], 14, ['#fff', GOLD], 150);
      this.sleighPats = ((this.sleighPats ?? -1) + 1) % 5;
      this.tell(
        [
          'Nutmeg leaned on you. That is a compliment, and also quite heavy.',
          'Gasket checked your pockets for carrots. He is very thorough.',
          'You scratched the good spot, behind the ear. They will remember you for years.',
          'Nutmeg has done forty countries before breakfast. Breakfast was oats.',
          'Gasket sneezed, and four bells fell off. They are back on now.'
        ][this.sleighPats]
      );
    }, sting),
    key(k) {
      const l = k.toLowerCase();
      if (SLEIGH.on() && this.ride && (l === 'e' || l === 'enter')) {
        this.touch = false;
        if (this.keys.has('e')) return;
        this.keys.add('e');
        this.act();
        return;
      }
      if (SLEIGH.on() && this.ride && l === 'g') {
        this.touch = false;
        SLEIGH.drop();
        return;
      }
      return key.call(this, k);
    },
    keyUp(k) {
      this.keys.delete(k.toLowerCase());
      if (k === 'Enter') this.keys.delete('e');
    },
    around: only(function () {
      const p = this.p,
        b = B.beast,
        S = SLEIGH.S;
      if (this.lift) return null;
      if (!S || !b) return around.call(this);
      if (this.ride)
        return S.air
          ? {
              label: 'Land',
              fn: () => {
                S.tap = NOW;
              }
            }
          : { label: 'Hop off', fn: () => this.hop() };
      if (this.onBeast) return { label: 'Fly', fn: () => this.climb() };
      B.beast = null;
      let a = around.call(this);
      B.beast = b;
      if (!a) return a;
      if (a.label === 'Lift up') {
        const f = a.fn;
        return {
          label: 'Chimney',
          fn: () => {
            f();
            this.lift.up = 0.01;
            SND.motor(0);
            SND.sleighpuff();
            if (!this.sleighSoot) {
              this.sleighSoot = true;
              this.tell('Up you go. Elbows in. It is only soot, and soot is only shy snow.');
            }
          }
        };
      }
      if (a.label === 'Lift down') {
        const f = a.fn;
        return {
          label: 'Go down',
          fn: () => {
            f();
            SND.motor(0);
            SND.sleighpuff();
          }
        };
      }
      const g = this.gap(p, b.x, b.z, S.hd),
        L = SET.lever,
        byDoor = L && a.label === L.say[this.open] && g < 1.4 && Math.hypot(p.x - L.at[0], p.z - L.at[2]) > g + 0.7;
      if (a.label !== 'Wave' && !a.npc && !byDoor) return a;
      const Y = Math.abs(p.y - b.yv),
        [, z] = SLEIGH.out(p.x - b.x, p.z - b.z, -S.hd);
      if (
        g < 2.4 &&
        Y < 3 &&
        (!a.npc || (this.bub && this.bub.l === a.npc) || Math.hypot(a.npc.x - p.x, a.npc.z - p.z) > g + 1.2)
      )
        return z > 6.3 ? { label: 'Pat', fn: () => this.sting() } : { label: 'Fly', fn: () => this.climb() };
      if (a.npc) return a;
      if (Math.hypot(p.x - 10.8, p.z + 11.4) < 2.6 && p.y < 2)
        return {
          label: 'Pat',
          fn: () => {
            this.sleighPock = ((this.sleighPock ?? -1) + 1) % 3;
            SND.who('sleighrosette');
            this.tell(
              [
                'Pocket did a small hop. That was the flying lesson.',
                'Pocket is trying to eat your sleeve. It is a sign of respect.',
                'Pocket fell asleep standing up. Tiptoe.'
              ][this.sleighPock]
            );
          }
        };
      if ((Math.hypot(p.x - b.x, p.z - b.z) > 16 || Y > 7) && !S.air)
        return {
          label: 'Whistle',
          fn: () => {
            this.wave = NOW;
            SLEIGH.call();
          }
        };
      return a;
    }, around),
    step: only(function (dt) {
      this.stung = NOW;
      SLEIGH.fall(dt);
      if (!this.ride && SLEIGH.S && !SLEIGH.S.rest) {
        const S = SLEIGH.S;
        if (S.air) S.auto = true;
        const on = this.onBeast && !this.air && !this.lift,
          x = S.x,
          y = S.y,
          z = S.z;
        SLEIGH.move(dt, 0, 0, 0);
        SLEIGH.tell();
        if (on) {
          this.p.x += S.x - x;
          this.p.y += S.y - y;
          this.p.z += S.z - z;
        }
      }
      step.call(this, dt);
    }, step),
    draw() {
      if (SLEIGH.on() && !this.sleighFlew && !this.sleighHint && NOW - this.tip > 21.5 && !(this.msg && NOW - this.msgT < 7)) {
        this.sleighHint = true;
        this.tell('The sleigh is fuelled, brushed and bored. Walk up to it and press Fly.');
      }
      return draw.call(this);
    },
    hud() {
      hud.call(this);
      if (!SLEIGH.on() || !this.ride) return;
      const pd = 14,
        jb = wide ? 84 : 92,
        jx = W - pd - jb,
        jy = H - pd - jb - (wide ? 0 : 18),
        round = (id, label, x, y, d, fn) => {
          dot(x + d / 2, y + d / 2, d / 2, held[id] ? RED : NAVY, id === 'jump' ? 1 : 0.8);
          ring(x + d / 2, y + d / 2, d / 2, '#fff', 2, 0, 6.3, 0.9);
          text(label, x + d / 2, y + d / 2 + 7, 21, { al: 'center', w: 700, max: d - 14 });
          if (fn) button(id, label, x, y, d, d, fn, { draw: false, quiet: true });
        };
      round('jump', 'Up', jx, jy, jb);
      if (SLEIGH.S.air) round('sleighdrop', 'Drop', jx + jb - 76, jy - 88, 76, () => SLEIGH.drop());
    }
  });
}
