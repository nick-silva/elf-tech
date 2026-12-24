/* ===== Pudding's Valley in play mode: how she walks, the egg, the jam, and somebody small who follows you.
   Nothing in the shared files changes for this. Each part steps in only when the set on the bench has it ===== */
[
  'dinofern',
  'dinoreed',
  'dinopeg',
  'dinofrond',
  'dinospine',
  'dinoribs',
  'dinobone',
  'dinoplume',
  'dinosbody',
  'dinosleg',
  'dinoshead',
  'dinostail',
  'dinosarm',
  'dinopup',
  'dinotuft',
  'dinobell',
  'dinoscope',
  'dinokbody',
  'dinokhead',
  'dinokwing',
  'dinocrystal'
].forEach(t => DECOR.add(t));
// her voice: a long low note that slides up and falls away, with some nose in it. The small ones get what is left over
SND.pudding = (k = 1) => {
  const t = SND.tone;
  if (!t) return SND.reed(k > 1 ? [79, 84, 81] : [38, 41, 43, 41, 36], 0.2, k > 1 ? 0.06 : 0.24);
  if (k > 1) {
    for (const [f, w] of [
      [1500, 0],
      [1900, 0.1],
      [1700, 0.19]
    ])
      t(f, 0.08, 'triangle', 0.13, w, f * 1.5);
    return;
  }
  for (const [f, v, y] of [
    [58, 0.3, 'sawtooth'],
    [87, 0.2, 'triangle'],
    [116.5, 0.12, 'sawtooth'],
    [175, 0.05, 'square']
  ]) {
    t(f, 0.55, y, v, 0, f * 1.6);
    t(f * 1.6, 1.1, y, v, 0.42, f * 0.82);
  }
  t(41, 1.6, 'sine', 0.4, 0, 33);
  SND.noise && SND.noise(0.5, 420, 2, 0.3, 1.15, 180);
};
SND.dinoStep = v => {
  if (SND.tone) SND.tone(62, 0.2, 'sine', 0.5 * v, 0, 34);
  else SND.thud();
  SND.brick(0.22 * v, 4);
};
{
  const R = RUN,
    D = () => SET.dino,
    was = {},
    wrap2 = (k, f) => {
      was[k] = R[k];
      R[k] = function (...a) {
        return f.call(this, was[k], ...a);
      };
    };
  // her footprint, tail and all, and four legs that swing from the hip
  wrap2('legsOn', function (f) {
    f.call(this);
    if (!D()) return;
    this.egg = this.eggT = this.awake = 0;
    if (B.beast) B.beast.jam = B.beast.fly = null;
    if (this.legs) {
      const F = (this.foot = []);
      for (let x = -2.1; x < 2.2; x += 1.05)
        for (let z = -5.8; z < 5.6; z += 1.15)
          if (
            SET.beast.solid.some(
              q => Math.hypot(Math.max(0, Math.abs(x - q[0]) - q[2]), Math.max(0, Math.abs(z - q[1]) - q[3])) < 0.5
            )
          )
            F.push(x, z);
    }
    this.palOn();
    this.kiteOn();
  });
  wrap2('legsOff', function (f) {
    this.palOff();
    this.kiteOff();
    f.call(this);
  });
  wrap2('legsDraw', function (f) {
    if (!D()) return f.call(this);
    const L = this.legs,
      G = kit.u.uG.value,
      u = L.o.u.uG.value;
    if (L.ph !== L.was) {
      if (L.was != null && Math.floor(((L.ph * 0.55) / Math.PI) * 2) !== Math.floor(((L.was * 0.55) / Math.PI) * 2)) {
        const d = Math.hypot(B.beast.x - this.p.x, B.beast.z - this.p.z);
        if (d < 34) SND.dinoStep(0.9 * (1 - d / 38));
        if (this.ride) buzz(6);
      }
      L.was = L.ph;
      L.t = NOW;
    }
    this.stride = lerp(this.stride || 0, NOW - (L.t || -9) < 0.15 ? 1 : 0, 1 - Math.exp(-DT * 6));
    const k = this.stride,
      a = L.ph * 0.55,
      bob = Math.abs(Math.sin(a)) * 0.1 * k,
      roll = Math.sin(a) * 0.022 * k,
      W = b => G[b].multiply(M4().makeTranslation(0, bob, 0)).multiply(pivot(0, 4, 13, 0, 0, roll));
    L.zs.forEach((z, i) =>
      [-1, 1].forEach((s, j) => {
        const q = a + ((i + j) % 2) * Math.PI + i * 0.5,
          lift = Math.max(0, Math.cos(q)) * 0.38 * k;
        u[i * 2 + j]
          .copy(G[3])
          .multiply(M4().makeTranslation(0, lift, 0))
          .multiply(pivot(s * 1.35, 4.3, z, -Math.sin(q) * 0.34 * k, 0, 0));
      })
    );
    W(3);
    W(4);
    W(5);
    G[4].multiply(pivot(0, 6.6, 17, Math.sin(a * 2) * 0.025 * k, 0, 0));
  });
  // she can always get moving again. Pushing and going nowhere: she shuffles whichever way stays clear longest, and if that fails the hook lifts her to open ground.
  // An engine with a hook of its own for creatures (R.haul) does this itself, and then this part stands back
  const open8 = (x, z) => {
    let n = 0;
    for (let k = 0; k < 16; k++) if (!R.clash(x, z, k * 0.3927)) n++;
    return n;
  };
  R.dinoShuffle = function (want) {
    const b = B.beast;
    let best = -1,
      way = null;
    for (const sp of [-5, 5, 0])
      for (const turn of [0, 1.1, -1.1, 0.5, -0.5]) {
        if (!sp && !turn) continue;
        let x = b.x,
          z = b.z,
          a = b.hd,
          t = 0;
        const c0 = this.clash(x, z, a);
        for (; t < 2.2; t += 0.1) {
          a += turn * 0.1;
          x += Math.sin(a) * sp * 0.1;
          z += Math.cos(a) * sp * 0.1;
          if (this.clash(x, z, a) > c0) break;
        }
        if (t < 0.25) continue;
        const s = Math.min(t, 1.4) + open8(x, z) * 0.22 - Math.abs(wrapA(want - a)) * 0.35 + rnd() * 0.5;
        if (s > best) {
          best = s;
          way = { sp, turn, t: Math.max(0.25, Math.min(1.5, t - 0.15)) };
        }
      }
    return way;
  };
  R.dinoHaul = function () {
    const b = B.beast;
    let to = null,
      m = 1e9;
    for (let x = -66; x <= 66; x += 3)
      for (let z = -66; z <= 66; z += 3) {
        const d = Math.hypot(x - b.x, z - b.z);
        if (d > 6 && d < m && open8(x, z) === 16) {
          m = d;
          to = [x, z];
        }
      }
    if (!to) return;
    b.fly = { from: [b.x, b.z], to, t: 0, d: 1.1 + Math.min(1.4, m / 40) };
    b.sp = 0;
    SND.lift();
    SND.motor(0.03, 180);
    this.tell('That was a tight corner for forty tonnes. I keep a larger hook for those.');
  };
  R.dinoFly = function (dt) {
    const b = B.beast,
      f = b.fly;
    f.t += dt;
    const k = ease(f.t / f.d);
    b.x = lerp(f.from[0], f.to[0], k);
    b.z = lerp(f.from[1], f.to[1], k);
    b.y = b.yv = Math.max(-0.1, b.y) * (1 - k * 0.02) + Math.sin(Math.PI * clamp(f.t / f.d)) * 0.9;
    if (f.t >= f.d) {
      b.fly = null;
      b.x = f.to[0];
      b.z = f.to[1];
      b.y = b.yv = 0;
      b.goal = [b.x, b.z];
      b.wait = NOW + 2;
      SND.motor(0);
      SND.thud();
      buzz(30);
    }
  };
  wrap2('roam', function (f, dt) {
    const b = B.beast;
    if (D() && b && b.fly && !this.haul) {
      this.dinoFly(dt);
      return;
    }
    f.call(this, dt);
  });
  wrap2('drive', function (f, dt, dx, dz, q) {
    const b = B.beast;
    if (!D() || this.haul) return f.call(this, dt, dx, dz, q);
    const S = b.jam || (b.jam = { x: b.x, z: b.z, h: b.hd, t: 0, n: 0 });
    if (b.fly) {
      S.t = 0;
      return f.call(this, dt, 0, 0, 0);
    }
    if (Math.hypot(b.x - S.x, b.z - S.z) > 1.2 || Math.abs(wrapA(b.hd - S.h)) > 0.5) {
      if (Math.hypot(b.x - S.x, b.z - S.z) > 3) S.n = 0;
      S.x = b.x;
      S.z = b.z;
      S.h = b.hd;
      S.t = 0;
    } else if (q) S.t += dt;
    else S.t = 0;
    if (S.way) {
      S.way.t -= dt;
      const ok = this.crawl(dt, S.way.sp, S.way.turn);
      b.sp = 0;
      if (!ok || S.way.t <= 0 || !q) S.way = null;
      return f.call(this, dt, 0, 0, 0);
    }
    if (S.t > 0.5) {
      S.t = 0;
      if (++S.n > (open8(b.x, b.z) > 5 ? 10 : 4) || !(S.way = this.dinoShuffle(Math.atan2(dx, dz)))) {
        S.n = 0;
        S.way = null;
        this.dinoHaul();
      }
    }
    return f.call(this, dt, dx, dz, q);
  });
  // the lever wakes the mountain, and says so in its own words
  wrap2('pull', function (f) {
    f.call(this);
    if (!D()) return;
    this.awake = NOW;
    this.tell(
      this.open ? 'The volcano is awake. Do not panic. It is strawberry.' : 'Back to sleep. It gets crumbs in the bed otherwise.'
    );
    if (this.open) {
      SND.pudding();
      buzz([40, 30, 40, 30, 120]);
    }
  });
  // one more thing the button can do, when there is nothing better
  wrap2('around', function (f) {
    const a = f.call(this),
      d = D(),
      p = this.p;
    if (!d || !a || a.label !== 'Wave') return a;
    const near = (q, r) => Math.hypot(p.x - q[0], p.z - q[2]) < r && Math.abs(p.y - q[1]) < 3;
    if (near(d.egg, 4.4))
      return {
        label: this.egg ? 'Tuck in' : 'Knock',
        fn: () => {
          this.egg = 1 - this.egg;
          SND.click(3, 0.6);
          if (this.egg) setTimeout(() => SND.pudding(2), 260);
          this.tell(d.hatch[1 - this.egg]);
          buzz(12);
        }
      };
    for (const q of d.pats)
      if (near(q.at, q.r))
        return {
          label: q.say,
          fn: () => {
            q.n = ((q.n ?? -1) + 1) % q.lines.length;
            this.tell(q.lines[q.n]);
            SND.dinoStep(0.5);
            SND.rattle(5);
          }
        };
    const l = this.pal;
    if (l && Math.hypot(l.x - p.x, l.z - p.z) < 2.6 && Math.abs(l.y - p.y) < 2)
      return {
        label: 'Pat',
        fn: () => {
          const L = d.pal.lines;
          l.n = ((l.n ?? -1) + 1) % L.length;
          l.hop = NOW;
          SND.pudding(2);
          this.tell(L[l.n]);
        }
      };
    return a;
  });
  // Skitter: legs of his own, no plan, never in the way
  R.palOn = function () {
    this.pal = null;
    const d = D() && D().pal;
    if (!d) return;
    const off = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => off.add(p.i)));
    const P = KIT.filter(p => d.types.includes(p.t) && !off.has(p.i));
    if (!P.length) return;
    const g = new Geo();
    for (const p of P) {
      g.at(p.x - d.at[0], p.y - d.at[1], p.z - d.at[2]);
      g.grp = p.t === 'dinosleg' ? (p.x < d.at[0] ? 1 : 2) : p.t === 'dinoshead' ? 3 : p.t === 'dinostail' ? 4 : 0;
      drawPiece(g, p);
      hidePiece(p.i, true);
    }
    g.at();
    g.grp = 0;
    const o = thing(g, { uLA: 0.6 });
    o.matrixAutoUpdate = false;
    main3.add(o);
    const m = new Batch({ key: 'dinomarsh', t: 'dinomarsh', a: [], c: 'white' }, 18, { uLA: 0.5 });
    main3.add(m.o);
    this.pal = { o, P, x: d.at[0], y: d.at[1], z: d.at[2], h: 0, sp: 0, ph: 0, vy: 0, side: 1, lost: 0, m };
  };
  R.palOff = function () {
    const l = this.pal;
    if (!l) return;
    l.P.forEach(p => hidePiece(p.i, false));
    main3.remove(l.o);
    l.o.free();
    main3.remove(l.m.o);
    l.m.free();
    this.pal = null;
  };
  // Kite circles over the valley, and comes down for a look when somebody waves
  R.kiteOn = function () {
    this.kite = null;
    const d = D() && D().flyer;
    if (!d) return;
    const off = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => off.add(p.i)));
    const P = KIT.filter(p => d.types.includes(p.t) && !off.has(p.i));
    if (!P.length) return;
    const g = new Geo();
    for (const p of P) {
      g.at(p.x - d.at[0], p.y - d.at[1], p.z - d.at[2]);
      g.grp = p.t === 'dinokwing' ? (p.x < d.at[0] ? 1 : 2) : 0;
      drawPiece(g, p);
      hidePiece(p.i, true);
    }
    g.at();
    g.grp = 0;
    const o = thing(g, { uLA: 0.6 });
    o.matrixAutoUpdate = false;
    main3.add(o);
    this.kite = { o, P, a: 1.2, c: V3(d.at[0], 0, d.at[2]), r: 0.5, y: d.at[1], at: V3(...d.at) };
  };
  R.kiteOff = function () {
    const l = this.kite;
    if (!l) return;
    l.P.forEach(p => hidePiece(p.i, false));
    main3.remove(l.o);
    l.o.free();
    this.kite = null;
  };
  R.kiteDraw = function () {
    const l = this.kite;
    if (!l) return;
    const p = this.p,
      t = NOW,
      call = this.wave && t - this.wave < 6 && !this.ride,
      K = 1 - Math.exp(-DT * 0.9);
    l.c.lerp(PV.set(call ? p.x : 0, 0, call ? p.z : 4), K);
    l.r = lerp(l.r, call ? 6 : 21, K);
    l.y = lerp(l.y, call ? p.y + 6.5 : 20 + Math.sin(t * 0.3) * 2, K);
    if (call && l.said !== this.wave) {
      l.said = this.wave;
      setTimeout(() => SND.pudding(2), 700);
    }
    l.a += (DT * 8.5) / Math.max(5, l.r);
    const x = l.c.x + Math.sin(l.a) * l.r,
      z = l.c.z + Math.cos(l.a) * l.r,
      u = l.o.u.uG.value,
      flap = Math.sin(t * 7) * 0.45 * (0.25 + 0.75 * clamp(Math.sin(t * 0.8) * 2 + (call ? 1 : 0))) + 0.12;
    u[0].identity();
    u[1].copy(pivot(-0.28, 0.25, 0, 0, 0, -flap));
    u[2].copy(pivot(0.28, 0.25, 0, 0, 0, flap));
    l.o.matrix
      .makeRotationFromEuler(new THREE.Euler(0, l.a + Math.PI / 2, clamp(4 / l.r, 0.12, 0.5), 'YXZ'))
      .scale(PV.set(1.25, 1.25, 1.25))
      .setPosition(x, l.y, z);
    l.o.matrixWorldNeedsUpdate = true;
  };
  R.palStep = function (dt) {
    const l = this.pal,
      p = this.p;
    if (!l) return;
    const d = Math.hypot(p.x - l.x, p.z - l.z),
      go = d > (l.run ? 3 : 4.6) && d < 60 && (l.met || (l.met = d < 9));
    l.run = go;
    const want = go ? clamp(d * 1.5, 3, 12.5) : 0;
    l.sp = lerp(l.sp, want, 1 - Math.exp(-dt * 7));
    if (l.sp < 0.1) l.sp = 0;
    if (go || (d < 4.6 && l.met)) l.h += wrapA(Math.atan2(p.x - l.x, p.z - l.z) + (l.bend || 0) - l.h) * (1 - Math.exp(-dt * 9));
    if (l.sp) {
      const s = l.sp * dt,
        x = l.x + Math.sin(l.h) * s,
        z = l.z + Math.cos(l.h) * s,
        f = this.palFloor(x, z, l.y + (l.vy ? 0.4 : 1.3));
      const free = f > -3 && this.palFits(x, Math.max(f, l.y), z);
      if (free) {
        l.x = x;
        l.z = z;
        l.lost = Math.max(0, l.lost - dt);
        l.bend = (l.bend || 0) * Math.exp(-dt * 2.5);
      } else {
        l.lost += dt;
        if (!l.bend || Math.abs(l.bend) > 2.4) l.bend = (l.side = -l.side) * 0.5;
        else l.bend *= 1 + dt * 5;
        if (!l.vy && l.lost > 0.25 && rnd() < dt * 3) l.vy = 10;
      }
    } else l.lost = 0;
    if ((Math.abs(p.y - l.y) > 5 && d < 9) || d > 30) l.lost += dt * 0.5;
    if (l.lost > 3.5 && !this.lift && !this.air && this.trail.length > 1) {
      const t = this.trail[Math.max(0, this.trail.length - 2)];
      if (Math.hypot(t[0] - l.x, t[2] - l.z, t[1] - l.y) > 2) {
        l.x = t[0];
        l.y = t[1] + 3;
        l.z = t[2];
        l.vy = 2;
        SND.lift();
      }
      l.lost = 0;
    }
    const f = this.palFloor(l.x, l.z, l.y + 0.7);
    l.vy -= 30 * dt;
    l.y += l.vy * dt;
    if (l.y <= f || (l.vy <= 0 && l.y - f < 0.5 && l.vy > -2)) {
      l.y = Math.max(f, -0.1);
      l.vy = 0;
    }
    if (l.y < -12) {
      const s = this.safe;
      l.x = s.x;
      l.y = s.y + 3;
      l.z = s.z;
      l.vy = 0;
    }
    l.ph += l.sp * dt * 2.1;
  };
  R.palFloor = function (x, z, top) {
    return this.w.floor(x, z, top, true);
  };
  R.palFits = function (x, y, z) {
    QF.x = x;
    QF.z = z;
    return !this.w.push(QF, y + 0.95, 0.34, true) && !(this.legs && this.gap({ x, z }, B.beast.x, B.beast.z, B.beast.hd) < 0.3);
  };
  wrap2('step', function (f, dt) {
    f.call(this, dt);
    if (D()) this.palStep(dt);
  });
  wrap2('draw', function (f) {
    const d = D();
    if (d) B.mv.egg = this.eggT = lerp(this.eggT || 0, this.egg || 0, 1 - Math.exp(-DT * 5));
    f.call(this);
  });
  // drawn just before the frame goes out, so it hangs on to the last thing the frame does before that
  const fd = B.freeDraw;
  B.freeDraw = function () {
    fd.call(this);
    const l = R.pal,
      d = D();
    if (!d || scene !== 'play') return;
    R.kiteDraw();
    if (!l) return;
    const u = l.o.u.uG.value,
      r = clamp(l.sp / 5),
      t = NOW,
      a = Math.sin(l.ph) * 0.85 * r,
      hop = l.hop && t - l.hop < 0.9 ? Math.abs(Math.sin((t - l.hop) * 7)) * 0.7 : 0;
    u[0].makeTranslation(0, hop + Math.abs(Math.sin(l.ph)) * 0.14 * r, 0).multiply(pivot(0, 1.3, 0, r * 0.12 - hop * 0.3, 0, 0));
    u[1].copy(u[0]).multiply(pivot(-0.34, 1.05, 0, a, 0, 0));
    u[2].copy(u[0]).multiply(pivot(0.34, 1.05, 0, -a, 0, 0));
    u[3]
      .copy(u[0])
      .multiply(
        pivot(0, 1.5, 0.75, Math.sin(l.ph * 2) * 0.12 * r, r ? 0 : Math.sin(t * 1.1) * 0.5 * (Math.sin(t * 0.37) > 0 ? 1 : 0), 0)
      );
    u[4].copy(u[0]).multiply(pivot(0, 1.4, -0.7, 0, Math.sin(t * (r ? 9 : 2.2)) * 0.3, 0));
    l.o.matrix.makeRotationY(l.h).setPosition(l.x, l.y, l.z);
    l.o.matrixWorldNeedsUpdate = true;
    // marshmallows, up and over
    const m = l.m,
      c = d.crater;
    m.begin();
    if (R.swung > 0.3)
      for (let i = 0; i < 18; i++) {
        const T = 2.6,
          q = (t * 0.8 + ((i * T) / 18) * 1.0) % T,
          n = Math.floor((t * 0.8 + (i * T) / 18) / T) * 7 + i,
          A = n * 2.399,
          v = 2.6 + ((n * 7) % 5) * 0.75,
          y = c[1] + 1 + 13 * q - 11 * q * q,
          k = Math.min(1, q * 5, (T - q) * 5) * clamp((R.swung - 0.3) * 3);
        if (y > 0.3)
          m.add(c[0] + Math.cos(A) * v * q, y, c[2] + Math.sin(A) * v * q, k, QT.setFromEuler(EU.set(q * 4 + i, A, 0)), 0, 0.1);
      }
    m.end();
  };
}
