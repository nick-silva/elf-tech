/* ===== the Second Helping goes to sea. In play mode the bench turns into a paddling pool: the ship can be steered, the guns
   fire snowballs, ducks bob about and Maureen swims along. Everything here only acts while the pirate ship is the set on the bench ===== */
const shipOn = () => SET.id === 'pirateship',
  shipHook = (o, k, f) => {
    const was = o[k];
    o[k] = function (...a) {
      return shipOn() ? f.call(this, (...b) => was.apply(this, b), ...a) : was.apply(this, a);
    };
  };
const shipTurn = a => ((((a + Math.PI) % 6.2832) + 6.2832) % 6.2832) - Math.PI,
  shipV = V3(),
  shipD = V3();
for (const t of [
  'shipsail',
  'shipjib',
  'shipratline',
  'shipbunting',
  'shipflag',
  'shippennant',
  'shiponions',
  'shiplantern',
  'shipparrot',
  'shiplid',
  'shipgull',
  'shipcat',
  'shipwheel',
  'shiprug',
  'shipx',
  'shipspade',
  'shipshell',
  'shipcrab',
  'shipfish',
  'shipwave',
  'shiptail',
  'shiphump',
  'shipneck',
  'shiphead',
  'shipfrill',
  'shipnarwhal',
  'shipanchor',
  'shipcoil',
  'shipoar'
])
  DECOR.add(t);
Object.assign(SND, {
  shipboom() {
    this.thud();
    this.swoosh();
    this.reed([43, 50], 0.12, 0.09);
  },
  shipsail() {
    this.swoosh();
    this.sand();
  },
  shipplop() {
    this.unclick(3);
    this.sand();
  },
  shipquack() {
    this.reed([75, 71], 0.12, 0.08);
  },
  shipsong() {
    this.reed([50, 53, 57, 53], 0.12, 0.2);
  }
});
Object.assign(SHIP, {
  WL: 1,
  N: 148,
  R: 71.4,
  HELM: [-6, 8.4, -9.75],
  NEST: [-6, 21.7, -2.6],
  PORCH: [-6.7, 4.4, -3.6],
  on: null,
  // the hull as seven round fenders down the middle of the ship: [how far forward, how wide]. Round things slide along whatever they touch
  CIRC: [
    [-11, 5.2],
    [-5, 5.2],
    [1.4, 5.2],
    [7.2, 5.2],
    [11.4, 3.9],
    [14.8, 2.4],
    [18.4, 1.2]
  ],
  /* ---- the sea floor plan: for every square, how far it is to the nearest thing that stands out of the water ---- */
  chart() {
    const N = this.N,
      H = (this.tall = new Float32Array(N * N).fill(-9)),
      put = (t, m) => {
        for (let i = 0; i < t.length; i += 9) {
          let a = 1e9,
            b = 1e9,
            c = -1e9,
            d = -1e9,
            y = -1e9;
          for (let j = 0; j < 9; j += 3) {
            shipV.set(t[i + j], t[i + j + 1], t[i + j + 2]);
            if (m) shipV.applyMatrix4(m);
            a = Math.min(a, shipV.x);
            c = Math.max(c, shipV.x);
            b = Math.min(b, shipV.z);
            d = Math.max(d, shipV.z);
            y = Math.max(y, shipV.y);
          }
          if (y < 1.05) continue;
          for (let x = Math.max(0, Math.floor(a + 74.02)); x <= Math.min(N - 1, Math.floor(c + 73.98)); x++)
            for (let z = Math.max(0, Math.floor(b + 74.02)); z <= Math.min(N - 1, Math.floor(d + 73.98)); z++)
              H[z * N + x] = Math.max(H[z * N + x], y);
        }
      };
    const gone = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => gone.add(p.i)));
    for (const p of KIT)
      if (!p.g && !gone.has(p.i) && !DECOR.has(p.t) && p.t !== 'shipplank' && !/^fig|^hat|^gear/.test(p.t))
        put(
          bare(p),
          M4()
            .makeRotationY((p.r * Math.PI) / 2)
            .setPosition(p.x, p.y, p.z)
        );
    for (const l of B.loose)
      if (!l.fig && !l.item && !DECOR.has(l.pieces[0].t) && !this.within(l)) put(bare(l.pieces[0]), B.matOf(l));
    put(bench.g.p);
    const far = land => {
      const D = new Float32Array(N * N),
        line = (n, get, set) => {
          const v = [],
            z = [];
          let k = -1;
          for (let q = 0; q < n; q++) {
            const f = get(q);
            if (f > 1e8) continue;
            let s = -1e9;
            while (k >= 0) {
              const r = v[k];
              s = (f + q * q - (get(r) + r * r)) / (2 * q - 2 * r);
              if (s > z[k]) break;
              k--;
            }
            k++;
            v[k] = q;
            z[k] = k ? s : -1e9;
            v.length = z.length = k + 1;
          }
          if (k < 0) {
            for (let q = 0; q < n; q++) set(q, 1e9);
            return;
          }
          const out = [];
          for (let q = 0, j = 0; q < n; q++) {
            while (j < k && z[j + 1] < q) j++;
            out.push((q - v[j]) ** 2 + get(v[j]));
          }
          out.forEach((o, q) => set(q, o));
        };
      for (let i = 0; i < N * N; i++) D[i] = land(i) ? 0 : 1e9;
      for (let x = 0; x < N; x++)
        line(
          N,
          z => D[z * N + x],
          (z, o) => {
            D[z * N + x] = o;
          }
        );
      for (let z = 0; z < N; z++)
        line(
          N,
          x => D[z * N + x],
          (x, o) => {
            D[z * N + x] = o;
          }
        );
      return D;
    };
    const rim = i => Math.abs((i % N) - 73.5) > this.R || Math.abs(Math.floor(i / N) - 73.5) > this.R,
      solid = i => H[i] > 1.05 || rim(i),
      out = far(solid),
      inn = far(i => !solid(i));
    this.map = out.map((v, i) => Math.sqrt(v) - Math.sqrt(inn[i]));
  },
  land(x, z) {
    const N = this.N,
      X = clamp(x + 73.5, 0, N - 1.01),
      Z = clamp(z + 73.5, 0, N - 1.01),
      i = Math.floor(X),
      j = Math.floor(Z),
      u = X - i,
      v = Z - j,
      D = this.map,
      k = j * N + i;
    return (D[k] * (1 - u) + D[k + 1] * u) * (1 - v) + (D[k + N] * (1 - u) + D[k + N + 1] * u) * v - 0.5;
  },
  away(x, z) {
    const a = this.land(x + 0.8, z) - this.land(x - 0.8, z),
      b = this.land(x, z + 0.8) - this.land(x, z - 0.8),
      l = Math.hypot(a, b);
    return l < 1e-4 ? [-x / (Math.hypot(x, z) + 0.1), -z / (Math.hypot(x, z) + 0.1)] : [a / l, b / l];
  },
  room(x, z, h) {
    let m = 99;
    for (const [f, r] of this.CIRC) m = Math.min(m, this.land(x + Math.sin(h) * f, z + Math.cos(h) * f) - r);
    return m;
  },
  /* ---- her deck: walls and floors in her own frame, wherever she is ---- */
  within(v) {
    const q = shipV.set(v.x, v.y, v.z).applyMatrix4(this.I),
      x = Math.abs(q.x - this.X);
    return q.y > 3.6 && q.y < 40 && ((x < 5.6 && q.z > -17 && q.z < 18) || (x < 1.2 && q.z < 26 && q.z > 0));
  },
  place(x, z, h, y) {
    const b = B.beast;
    Object.assign(b, { x, z, y, yv: y, r: h / (Math.PI / 4), rv: h / (Math.PI / 4) });
    this.M.copy(B.beastMat(true));
    this.I.copy(this.M).invert();
    this.h = h;
  },
  // move her, and everybody and everything aboard
  shift(x, z, h, y = SET.beast.at[1]) {
    const R = RUN,
      b = B.beast,
      turn = h - this.h,
      crew = B.loose.filter(l => !l.on && this.within(l)),
      me = this.aboard,
      T = me
        ? [R.safe, ...R.trail.map(t => V3(...t)), ...(R.lift ? [V3(...R.lift.to), V3(...R.lift.from)] : [])].filter(t =>
            this.within(t)
          )
        : [],
      tr = me ? R.trail.map(t => this.within(V3(...t))) : [],
      D = M4().copy(this.I);
    this.place(x, z, h, y);
    D.premultiply(this.M);
    for (const l of crew) {
      shipD.set(l.x, l.y, l.z).applyMatrix4(D);
      l.yv += shipD.y - l.y;
      [l.x, l.y, l.z] = shipD.toArray();
      const t = turn / (Math.PI / 4);
      l.r += t;
      l.rv += t;
      if (l.r0 != null) l.r0 += t;
    }
    if (me) {
      R.p.applyMatrix4(D);
      R.h += turn;
      if (!R.ride) R.yaw += turn;
      R.stuck = null;
      if (T.includes(R.safe)) R.safe.applyMatrix4(D);
      R.trail = R.trail.map((t, i) =>
        tr[i]
          ? V3(...t)
              .applyMatrix4(D)
              .toArray()
          : t
      );
      if (R.lift)
        for (const k of ['to', 'from'])
          R.lift[k] = V3(...R.lift[k])
            .applyMatrix4(D)
            .toArray();
    }
    for (let i = 0; i < SET.aboard; i++)
      R.spots[i] = shipD
        .set(...SET.cogs[i])
        .applyMatrix4(this.M)
        .toArray();
  },
  begin() {
    this.end();
    const b = B.beast,
      R = RUN,
      at = SET.beast.at;
    this.M = M4();
    this.I = M4();
    this.home = { x: b.x, y: b.y, z: b.z, h: (b.r * Math.PI) / 4 };
    this.on = true;
    this.aboard = false;
    this.sp = this.om = 0;
    this.fly = null;
    this.wake = [];
    this.trail = [];
    this.shots = [];
    this.froth = [];
    this.cool = {};
    this.told = 0;
    this.place(b.x, b.z, this.home.h, b.y);
    this.chart();
    // if somebody parked her on the island, she starts from the nearest free water
    const t = this.room(b.x, b.z, this.h) > -0.3 ? [b.x, b.z, this.h] : this.berth(b.x, b.z, 0);
    if (t[0] !== b.x || t[1] !== b.z || b.y !== at[1]) this.shift(t[0], t[1], t[2]);
    this.trail.push(t.slice());
    const gone = new Set(),
      w = new World();
    B.loose.forEach(l => l.pieces.forEach(p => gone.add(p.i)));
    for (const p of KIT) {
      if (!p.g || gone.has(p.i) || DECOR.has(p.t)) continue;
      const q = local(p).box,
        big =
          (q.max.x - q.min.x) * (q.max.y - q.min.y) * (q.max.z - q.min.z) > 1.4 &&
          !['shipmast', 'shipyard', 'shipsprit', 'rail', 'shippillar', 'shiptop'].includes(p.t);
      w.add(
        bare(p),
        M4()
          .makeRotationY((p.r * Math.PI) / 2)
          .setPosition(p.x, p.y, p.z),
        big ? 1 : 0
      );
    }
    w.seal();
    // what the camera must not hide behind or sit in: the sails with their yards, and the masts as [x, z, how thick, from, to, how far behind one is too close]
    const cloth = new World();
    this.poles = [];
    for (const p of KIT) {
      if (gone.has(p.i)) continue;
      if (['shipsail', 'shipjib', 'shipyard'].includes(p.t))
        cloth.add(
          bare(p),
          M4()
            .makeRotationY((p.r * Math.PI) / 2)
            .setPosition(p.x, p.y, p.z),
          0
        );
      else if (p.t === 'shipmast') this.poles.push([p.x, p.z, p.a[1], p.y, p.y + p.a[0], wide ? 1 : 2]);
      else if (p.t === 'shippillar') this.poles.push([p.x, p.z, 0.3, p.y, p.y + 2.4, 0.2]);
    }
    this.cloth = cloth.seal();
    const S = this,
      V = V3(),
      O = V3(),
      D = V3();
    this.deck = {
      ship: true,
      w,
      fl: w.fl,
      tri: [],
      ny: 1,
      hot: 0,
      push(p, y, r, open) {
        V.set(p.x, y, p.z).applyMatrix4(S.I);
        if (!w.push(V, V.y, r, open)) return false;
        V.applyMatrix4(S.M);
        p.x = V.x;
        p.z = V.z;
        return true;
      },
      floor(x, z, top, open) {
        const oy = S.M.elements[13];
        V.set(x, 0, z).applyMatrix4(S.I);
        const f = w.floor(V.x, V.z, top - oy, open);
        this.ny = w.ny;
        return f < -90 ? f : f + oy;
      },
      ray(o, d, max, need, open) {
        if (need === 1 && d.y < 0 && o.y > S.WL + 0.5) max = Math.min(max, (S.WL + 0.4 - o.y) / d.y);
        if (need === 1 && RUN.ride) return max;
        const m = w.ray(O.copy(o).applyMatrix4(S.I), D.copy(d).transformDirection(S.I), max, need, open);
        return need === 1 ? S.lens(O, D, m) : m;
      }
    };
    R.w.parts.push({ w: this.deck, ship: true });
    // the water, with little waves that slide about, and the edge of the pool
    if (!this.sea) {
      const g = new Geo(),
        r = 73;
      let s = 5;
      const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.noEdge = true;
      g.color('#2a86dd').solid(
        [
          [-r, this.WL, -r],
          [r, this.WL, -r],
          [r, this.WL, r],
          [-r, this.WL, r]
        ],
        [[3, 2, 1, 0]]
      );
      g.noEdge = false;
      g.edge = [0.85, 0.95, 1];
      for (let i = 0; i < 330; i++) {
        const x = (rn() - 0.5) * 140,
          z = (rn() - 0.5) * 142,
          k = 0.5 + rn() * 0.9,
          y = this.WL + 0.03;
        g.anim = [1, rn() * 6.3, 0.5 + rn() * 0.6, 0.5];
        g.line([x - k, y, z], [x - k * 0.4, y, z - 0.22 * k]);
        g.line([x - k * 0.4, y, z - 0.22 * k], [x + k * 0.3, y, z]);
        g.line([x + k * 0.3, y, z], [x + k, y, z - 0.2 * k]);
      }
      const fog = { uFog: V3(...hex('#1450b8')), uFogN: 70, uFogF: 170 };
      this.sea = thing(g, { uAlpha: 0.62, uLA: 0.75, uLMix: 1, uLine: V3(0.85, 0.95, 1), ...fog }, { clear: true });
      this.sea.solid.renderOrder = 3;
      this.sea.lines.renderOrder = 4;
      const q = new Geo();
      q.at();
      for (let i = 0; i < 26; i++)
        for (const e of [-1, 1]) {
          const a = -70.2 + i * 5.62;
          q.color(i % 2 ? RED : '#ffffff');
          q.box(a, -0.1, e * 73.3, 5.6, 1.5, 1.3);
          q.box(e * 73.3, -0.1, a, 1.3, 1.5, 5.6);
        }
      this.rim = thing(q, { uLA: 0.5, ...fog });
    }
    main3.add(this.rim, this.sea);
    const batch = (t, n, o = {}) => {
      const q = new Batch({ key: t, t, a: [], c: 'gold' }, n, { uLA: 0.6, ...o });
      main3.add(q.o);
      return q;
    };
    this.bits = {
      duck: batch('shipduck', 7),
      hat: batch('shipduckhat', 7),
      shot: batch('shipshot', 24, { uLA: 0 }),
      froth: batch('shipfroth', 60, { uLA: 0, uFog: V3(...hex('#4d9fe4')) })
    };
    let s = 11;
    const rn = () => (s = (s * 16807) % 2147483647) / 2147483647;
    this.ducks = [];
    for (let i = 0; i < 600 && this.ducks.length < 7; i++) {
      const x = (rn() - 0.5) * 116,
        z = (rn() - 0.5) * 116;
      if (
        this.land(x, z) > 4 &&
        this.off(x, z) > 7 &&
        Math.hypot(x, z - 3) > 24 &&
        this.ducks.every(d => Math.hypot(d.x - x, d.z - z) > 22)
      )
        this.ducks.push({ x, z, vx: 0, vz: 0, h: rn() * 6, spin: 0, hat: false });
    }
    // Maureen, if nobody has taken her apart
    this.worm = null;
    const W = KIT.filter(p => ['shiptail', 'shiphump', 'shipneck', 'shiphead', 'shipfrill'].includes(p.t));
    if (W.every(p => !gone.has(p.i))) {
      const g = new Geo();
      let n = 3;
      for (const p of W) {
        const up = p.t === 'shiphead' ? [0.45, 4.75, 0.3] : p.t === 'shipfrill' ? [0, 4.3, -0.05] : [0, 0, 0];
        if (p.t === 'shiphead') up[0] = 0;
        g.grp = p.t === 'shiptail' ? 0 : p.t === 'shiphump' ? n-- : 4;
        g.at(...up);
        drawPiece(g, p);
        hidePiece(p.i, true);
      }
      const o = thing(g, { uLA: 0.6 });
      main3.add(o);
      const a = Math.atan2(5 - 13.6, 20.4 - 11.4);
      this.worm = {
        o,
        W,
        x: 5,
        z: 20.4,
        h: a,
        sp: 0,
        goal: [5, 34],
        next: NOW + 5,
        path: Array.from({ length: 60 }, (_, i) => [5 - Math.sin(a) * i * 0.25, 20.4 - Math.cos(a) * i * 0.25, a]),
        said: -1
      };
    }
  },
  // where the camera may stand, looking from o along d, in her own frame: in front of a sail, and never in a mast or so close behind one that it fills the picture
  lens(o, d, m) {
    if (RUN.swung < 0.5) m = this.cloth.ray(o, d, m, 0, false);
    let e = m - 0.4;
    for (let i = 0; i < 2; i++)
      for (const [x, z, r, lo, hi, back] of this.poles) {
        const X = o.x - x,
          Z = o.z - z,
          y = o.y + d.y * e,
          a = d.x * d.x + d.z * d.z,
          b = X * d.x + Z * d.z,
          q = b * b - a * (X * X + Z * Z - (r + 0.2) ** 2);
        if (y < lo - 0.5 || y > hi + 0.5 || a < 1e-4 || q < 0) continue;
        const s = Math.sqrt(q),
          t = (-b - s) / a,
          u = (-b + s) / a;
        if (u > 0 && e > t - 0.4 && e < u + back) e = Math.max(0.2, t - 0.4);
      }
    return e + 0.4;
  },
  end() {
    if (!this.on) return;
    this.on = null;
    this.veilOff();
    main3.remove(this.sea, this.rim);
    if (this.bits)
      for (const k in this.bits) {
        main3.remove(this.bits[k].o);
        this.bits[k].free();
      }
    this.bits = null;
    if (this.worm) {
      this.worm.W.forEach(p => hidePiece(p.i, false));
      main3.remove(this.worm.o);
      this.worm.o.free();
      this.worm = null;
    }
    this.kick[0] = this.kick[1] = 0;
    this.turn = null;
    this.aboard = false;
    this.deck = null;
  },
  // from a point to the hull
  off(x, z) {
    const b = B.beast,
      s = Math.sin(this.h),
      c = Math.cos(this.h);
    let m = 99;
    for (const [f, r] of this.CIRC) m = Math.min(m, Math.hypot(b.x + s * f - x, b.z + c * f - z) - r);
    return m;
  },
  // the closest place with room for all of her, at least `min` away
  berth(x, z, min) {
    let best = null,
      m = 1e9;
    for (let X = -56; X <= 56; X += 4)
      for (let Z = -56; Z <= 56; Z += 4) {
        const d = Math.hypot(X - x, Z - z);
        if (d < min || d >= m) continue;
        for (let k = 0; k < 8; k++) {
          const h = this.h + (k * Math.PI) / 4;
          if (this.room(X, Z, h) > 1.6) {
            best = [X, Z, h];
            m = d;
            break;
          }
        }
      }
    return best || [0, 52, Math.PI / 2];
  },
  /* ---- sailing ---- */
  // one small step through the water. Anything in the way pushes her off sideways and swings her round, so she slides past instead of sticking
  glide(dt) {
    const b = B.beast,
      x0 = b.x,
      z0 = b.z,
      h0 = this.h;
    let x = x0 + Math.sin(h0) * this.sp * dt,
      z = z0 + Math.cos(h0) * this.sp * dt,
      h = h0 + this.om * dt,
      worst = 0;
    for (let i = 0; i < 6; i++) {
      worst = 0;
      for (const [f, r] of this.CIRC) {
        const s = Math.sin(h),
          c = Math.cos(h),
          X = x + s * f,
          Z = z + c * f,
          d = r - this.land(X, Z);
        if (d <= 0.01) continue;
        worst = Math.max(worst, d);
        const n = this.away(X, Z),
          k = Math.min(d, 0.5) * 0.7;
        x += n[0] * k;
        z += n[1] * k;
        h += clamp(((n[0] * c - n[1] * s) * f * k) / (f * f + 40), -0.04, 0.04);
      }
      if (worst <= 0.01) break;
    }
    if (worst > 0.3 && this.room(x, z, h) < this.room(x0, z0, h0) - 0.02) {
      x = x0;
      z = z0;
      h = h0;
      if (Math.abs(this.sp) > 5) {
        SND.thud();
        buzz(15);
      }
      this.sp *= -0.25;
      this.om *= 0.3;
      return;
    }
    const go = ((x - x0) * Math.sin(h0) + (z - z0) * Math.cos(h0)) / dt;
    if (Math.abs(go) < Math.abs(this.sp) - 1) {
      if (Math.abs(this.sp) - Math.abs(go) > 4 && Math.abs(this.sp) > 6 && NOW - (this.bump || -9) > 1) {
        this.bump = NOW;
        SND.thud();
        buzz(15);
      }
      this.sp = lerp(this.sp, go, 1 - Math.exp(-dt * 8));
    }
    this.shift(x, z, h);
    const T = this.trail,
      t = T[T.length - 1];
    if ((!t || Math.hypot(x - t[0], z - t[1]) > 7) && this.room(x, z, h) > 1.4) {
      T.push([x, z, h]);
      if (T.length > 12) T.shift();
    }
  },
  steer(dt, dx, dz, q) {
    const R = RUN,
      b = B.beast,
      sails = 1 - ease(R.swung),
      top = lerp(4.6, 11.5, sails),
      d = q ? shipTurn(Math.atan2(dx, dz) - this.h) : 0,
      back = Math.abs(d) > 2.3;
    const want = q ? (back ? -3.4 : top * Math.max(0.22, Math.cos(d * 0.8))) * q : 0;
    this.sp = lerp(this.sp, want, 1 - Math.exp(-dt * (q ? 1.3 : 0.7)));
    this.om = lerp(this.om, q ? clamp(d * 1.5, -0.85, 0.85) * q : 0, 1 - Math.exp(-dt * 3));
    // the big hook: pushing for a while and getting nowhere lifts the whole ship to open water
    const A = this.pin;
    if (!q || !A || Math.hypot(b.x - A.x, b.z - A.z) > 1.2 || Math.abs(this.h - A.h) > 0.3)
      this.pin = { x: b.x, z: b.z, h: this.h, t: 0 };
    else {
      if ((A.t += dt) > 4) return this.haul();
      // nose against something: swing to whichever side has more water, and slide along it
      if (A.t > 0.6 && !back) {
        if (!A.s) {
          const L = e => this.land(b.x + Math.sin(this.h + e) * 15, b.z + Math.cos(this.h + e) * 15);
          A.s = Math.abs(d) > 0.5 ? Math.sign(d) : L(0.7) > L(-0.7) ? 1 : -1;
        }
        this.om = lerp(this.om, A.s * 0.8, 1 - Math.exp(-dt * 6));
      }
    }
  },
  haul() {
    const b = B.beast,
      T = this.trail;
    this.pin = null;
    let to = null;
    while (T.length && !to) {
      const t = T.pop();
      if (Math.hypot(t[0] - b.x, t[1] - b.z) > 9 && this.room(...t) > 1) to = t;
    }
    to = to || this.berth(b.x, b.z, 9);
    this.fly = { from: [b.x, b.z, this.h], to, t: 0, d: 1.5 + Math.hypot(to[0] - b.x, to[1] - b.z) * 0.03 };
    this.sp = this.om = 0;
    this.hauled = (this.hauled || 0) + 1;
    SND.lift();
    SND.relay(3);
    buzz([20, 40, 20]);
    RUN.tell(
      [
        'That bay was too tight for her. I keep a bigger hook for ships.',
        'Up she goes. Please keep your arms inside the pirate.',
        'Got her. Back to where there is water on all sides.'
      ][(this.hauled - 1) % 3]
    );
  },
  helm() {
    const R = RUN;
    R.ride = true;
    R.air = R.jumps = 0;
    R.v.set(0, 0, 0);
    this.aboard = true;
    this.pin = null;
    this.keep = [R.dist, R.pit];
    R.dist = wide ? 17 : 19;
    R.pit = 0.62;
    R.yaw = this.h + Math.PI;
    R.p.set(...this.HELM).applyMatrix4(this.M);
    this.veilOn();
    SND.link();
    R.tell(
      R.touch || !wide
        ? 'You have the wheel. Left thumb steers, Fire is Fire, and Jump lets go.'
        : 'You have the wheel. W A S D steers, E fires, R works the sails, Space lets go.'
    );
  },
  letGo() {
    const R = RUN;
    R.ride = false;
    R.yaw = this.h + Math.PI + 0.35;
    R.v.set(0, 0, 0);
    R.air = R.jumps = 0;
    R.stuck = null;
    if (this.keep) [R.dist, R.pit] = this.keep;
    this.keep = null;
    this.veilOff();
    SND.unclick(1);
  },
  // at the wheel the sails turn see-through, so the captain can see where the ship is going
  veilOn() {
    if (this.veil) return;
    const g = new Geo(),
      P = KIT.filter(
        p =>
          (p.g === 2 ||
            p.g === 3 ||
            (p.g === 1 && p.z < -12 && ['shipmast', 'shiptop', 'shipyard', 'shippennant'].includes(p.t))) &&
          !B.loose.some(l => l.pieces.includes(p))
      );
    for (const p of P) {
      g.at(p.x, p.y, p.z);
      g.grp = p.g;
      drawPiece(g, p);
      hidePiece(p.i, true);
    }
    const o = thing(g, { uAlpha: 0.26, uLA: 0.35 }, { clear: true });
    o.solid.renderOrder = 7;
    o.lines.renderOrder = 8;
    o.u.uG = kit.u.uG;
    for (const m of [o.solid, o.lines]) m.material.uniforms.uG = kit.u.uG;
    main3.add(o);
    this.veil = { o, P };
  },
  veilOff() {
    const v = this.veil;
    if (!v) return;
    v.P.forEach(p => hidePiece(p.i, false));
    main3.remove(v.o);
    v.o.free();
    this.veil = null;
  },
  /* ---- snowballs ---- */
  fire(list) {
    let n = 0;
    for (const [s, z] of list) {
      const k = s + '_' + z;
      if (NOW - (this.cool[k] ?? -9) < 0.8) continue;
      this.cool[k] = NOW;
      n++;
      const p = V3(this.X + s * 6.2, 5.2, z).applyMatrix4(this.M),
        v = V3(s * (20 + Math.random() * 5), 6 + Math.random() * 2, (Math.random() - 0.5) * 3)
          .transformDirection(this.M)
          .multiplyScalar(22);
      v.x += Math.sin(this.h) * this.sp;
      v.z += Math.cos(this.h) * this.sp;
      this.shots.push({ p, v, t: 0 });
      if (this.shots.length > 24) this.shots.shift();
      this.kick[s < 0 ? 0 : 1] = 1;
      const q = project(p.x, p.y, p.z);
      if (q[2] < 1) sparks(q[0], q[1], 14, ['#fff', ICE, GOLD], 170);
    }
    if (n) {
      SND.shipboom();
      buzz([20, 20, 60]);
    }
    return n;
  },
  broadside() {
    return this.fire([-1, 1].flatMap(s => this.guns.map(z => [s, z])));
  },
  splat(p, wet) {
    const q = project(p.x, p.y, p.z);
    if (q[2] < 1) sparks(q[0], q[1], wet ? 12 : 24, wet ? ['#fff', ICE] : ['#fff', RED, GOLD, '#19a3a3'], wet ? 120 : 200);
    if (Math.hypot(p.x - RUN.p.x, p.z - RUN.p.z) < 45) wet ? SND.shipplop() : SND.brick(0.4, 2);
    if (wet) this.foam(p.x, p.z, 1.1);
  },
  foam(x, z, k, s) {
    this.froth.push({ x, z, k, t: 0, d: s || 1.4 });
    if (this.froth.length > 60) this.froth.shift();
  },
  word(l, s) {
    const R = RUN;
    if (Math.hypot(l.x - R.p.x, l.z - R.p.z) < 8.5) R.bub = { l, s, t: NOW };
    else R.tell(`${FIGS[l.fig]}: ${s}`);
    SND.who(l.fig);
  },
  volley(dt) {
    const R = RUN;
    this.shots = this.shots.filter(b => {
      b.t += dt;
      b.v.y -= 21 * dt;
      b.p.addScaledVector(b.v, dt);
      const p = b.p;
      for (const d of this.ducks)
        if (Math.hypot(d.x - p.x, 1.5 - p.y, d.z - p.z) < 1.7) {
          d.vx += b.v.x * 0.3;
          d.vz += b.v.z * 0.3;
          d.spin = 9;
          const first = !d.hat;
          d.hat = true;
          this.splat(p);
          SND.shipquack();
          if (first) {
            const n = this.ducks.filter(v => v.hat).length;
            if (n === this.ducks.length) {
              SND.fanfare();
              R.tell('Every duck has a party hat. I did not plan for that, and I am delighted.');
            } else R.tell(`${n} of ${this.ducks.length} ducks have a party hat. They look pleased.`);
          }
          return false;
        }
      for (const l of B.loose)
        if (l.fig && l !== R.me && b.t > 0.25 && Math.hypot(l.x - p.x, l.y + 1.6 - p.y, l.z - p.z) < 1.5) {
          this.splat(p);
          this.word(
            l,
            ['Snow down the collar. Typical.', 'Good shot! Now do somebody else.', 'I was wearing this today.'][
              Math.floor(Math.random() * 3)
            ]
          );
          return false;
        }
      const m = this.worm;
      if (m && Math.hypot(m.x - p.x, 4.5 - p.y, m.z - p.z) < 2.2) {
        this.splat(p);
        SND.shipsong();
        R.tell('Maureen caught it. She would like another, with sprinkles.');
        return false;
      }
      if (p.y < this.WL) {
        this.splat(p, Math.abs(p.x) < 73 && Math.abs(p.z) < 73);
        return false;
      }
      const N = this.N,
        i = Math.floor(p.x + 74),
        j = Math.floor(p.z + 74);
      if (i >= 0 && j >= 0 && i < N && j < N && this.tall[j * N + i] > p.y) {
        this.splat(p);
        return false;
      }
      return b.t < 6;
    });
  },
  /* ---- everything that floats about ---- */
  life(dt) {
    const R = RUN,
      b = B.beast,
      s = Math.sin(this.h),
      c = Math.cos(this.h);
    this.kick[0] = Math.max(0, this.kick[0] - dt * 2.2);
    this.kick[1] = Math.max(0, this.kick[1] - dt * 2.2);
    this.turn = lerp(this.turn || 0, -this.om * 2.2, 1 - Math.exp(-dt * 6));
    this.volley(dt);
    if (Math.abs(this.sp) > 1.5 && !this.fly && NOW - (this.fT || 0) > 0.13) {
      this.fT = NOW;
      const f = this.sp > 0 ? 1 : -1,
        k = clamp(Math.abs(this.sp) / 10, 0.3, 1);
      for (const e of [-1, 1]) this.foam(b.x + s * 13 * f + c * e * 3.6, b.z + c * 13 * f - s * e * 3.6, 0.8 * k);
      this.foam(b.x - s * 17 * f + c * (Math.random() - 0.5) * 5, b.z - c * 17 * f - s * (Math.random() - 0.5) * 5, 1.5 * k, 2.4);
    }
    this.froth = this.froth.filter(f => (f.t += dt) < f.d);
    for (const d of this.ducks) {
      const e = Math.exp(-dt * 0.8);
      d.vx *= e;
      d.vz *= e;
      d.spin *= Math.exp(-dt * 1.2);
      d.h += (d.spin + 0.15) * dt;
      d.x += d.vx * dt;
      d.z += d.vz * dt;
      const l = this.land(d.x, d.z);
      if (l < 0.8) {
        const n = this.away(d.x, d.z);
        d.x += n[0] * (0.8 - l);
        d.z += n[1] * (0.8 - l);
        d.vx = n[0] * 2;
        d.vz = n[1] * 2;
      }
      for (const [f, r] of this.CIRC) {
        const x = d.x - b.x - s * f,
          z = d.z - b.z - c * f,
          g = Math.hypot(x, z) || 0.1;
        if (g < r + 0.8 && !this.fly) {
          d.x += (x / g) * (r + 0.8 - g);
          d.z += (z / g) * (r + 0.8 - g);
          d.vx = (x / g) * 5;
          d.vz = (z / g) * 5;
          d.spin = Math.max(d.spin, 3);
        }
      }
      const x = d.x - R.p.x,
        z = d.z - R.p.z,
        g = Math.hypot(x, z) || 0.1;
      if (g < 1.4 && R.p.y < 2.6) {
        d.vx += (x / g) * 14 * dt * 4;
        d.vz += (z / g) * 14 * dt * 4;
      }
    }
    // anybody left standing in the water gets nudged aside
    if (Math.abs(this.sp) > 0.3)
      for (const l of B.loose)
        if (l.fig && l !== R.me && l.y < 2 && !this.within(l) && this.land(l.x, l.z) > 0.5)
          for (const [f, r] of this.CIRC) {
            const x = l.x - b.x - s * f,
              z = l.z - b.z - c * f,
              g = Math.hypot(x, z) || 0.1;
            if (g < r + 1) {
              l.x += (x / g) * (r + 1 - g);
              l.z += (z / g) * (r + 1 - g);
              if (NOW - (this.sorry || -9) > 6) {
                this.sorry = NOW;
                this.word(l, 'Excuse me! Pedestrian!');
              }
            }
          }
    const m = this.worm;
    if (m) {
      const near = this.off(m.x, m.z),
        go = Math.abs(this.sp) > 2;
      if (go) m.goal = [b.x - s * 6 + c * 15, b.z - c * 6 - s * 15];
      else if (NOW > m.next || Math.hypot(m.goal[0] - m.x, m.goal[1] - m.z) < 4) {
        m.next = NOW + 14;
        for (let i = 0; i < 12; i++) {
          m.goal = [(Math.random() - 0.5) * 110, (Math.random() - 0.5) * 110];
          if (this.land(...m.goal) > 5) break;
        }
      }
      let x = m.goal[0] - m.x,
        z = m.goal[1] - m.z,
        l = Math.hypot(x, z) || 1;
      x /= l;
      z /= l;
      const w = this.land(m.x, m.z);
      if (w < 5) {
        const n = this.away(m.x, m.z),
          k = (5 - w) * 0.7;
        x += n[0] * k;
        z += n[1] * k;
      }
      if (near < 5) {
        for (const [f, r] of this.CIRC) {
          const X = m.x - b.x - s * f,
            Z = m.z - b.z - c * f,
            g = Math.hypot(X, Z) || 0.1;
          if (g < r + 5) {
            x += (X / g) * 0.8;
            z += (Z / g) * 0.8;
          }
        }
      }
      const still = NOW - R.t0 < 4 || (Math.hypot(R.p.x - m.x, R.p.z - m.z) < 5 && !R.ride);
      const d = shipTurn(Math.atan2(x, z) - m.h);
      m.h += clamp(d * 2, -1.5, 1.5) * dt * (still ? 0.3 : 1);
      m.sp = lerp(m.sp, still ? 0.4 : go ? 8 : 4, 1 - Math.exp(-dt * 1.5));
      const X = m.x + Math.sin(m.h) * m.sp * dt,
        Z = m.z + Math.cos(m.h) * m.sp * dt;
      if (this.land(X, Z) > 0.9 || this.land(X, Z) > w) {
        m.x = X;
        m.z = Z;
      } else m.h += 1.6 * dt;
      const t = m.path[0];
      if (Math.hypot(m.x - t[0], m.z - t[1]) > 0.25) {
        m.path.unshift([m.x, m.z, m.h]);
        m.path.length = 60;
      }
    }
  },
  // put all of that on the screen
  show() {
    const Q = this.bits,
      w = this.WL;
    if (!Q) return;
    const y = i => w - 0.4 + Math.sin(NOW * 1.9 + i * 2) * 0.09;
    Q.duck.begin();
    Q.hat.begin();
    this.ducks.forEach((d, i) => {
      QT.setFromEuler(EU.set(Math.sin(NOW * 1.6 + i) * 0.06, d.h, 0));
      Q.duck.add(d.x, y(i), d.z, 1.25, QT, 0, 0.1);
      if (d.hat) Q.hat.add(d.x, y(i), d.z, 1.25, QT, 0, 0.1);
    });
    Q.duck.end();
    Q.hat.end();
    QT.identity();
    Q.shot.begin();
    for (const b of this.shots) Q.shot.add(b.p.x, b.p.y, b.p.z, 1, QT, 0, 0.3);
    Q.shot.end();
    Q.froth.begin();
    for (const f of this.froth) {
      const k = f.t / f.d;
      Q.froth.add(f.x, w + 0.02 + f.t * 0.002, f.z, f.k * (0.55 + k * 1.1), QT, 0.25 + k * 0.75, 0);
    }
    Q.froth.end();
    this.sea.u.uT.value = NOW;
    const m = this.worm;
    if (m) {
      const G = m.o.u.uG.value;
      G[4]
        .makeRotationY(m.h)
        .setPosition(m.x, 0.1 + Math.sin(NOW * 1.7) * 0.22, m.z)
        .multiply(M4().makeRotationX(Math.sin(NOW * 1.7 + 1) * 0.05));
      for (let k = 0; k < 4; k++) {
        const [x, z, h] = m.path[Math.min(59, [47, 13, 25, 37][k])];
        G[k].makeRotationY(k ? h - 2.19 : h).setPosition(x, (k ? -0.55 : -0.2) + Math.sin(NOW * 2.1 - k * 1.3) * 0.4, z);
      }
    }
  }
});

/* ---- play mode asks here first, while this set is on the bench ---- */
shipHook(RUN, 'solid', function (was) {
  was();
  SHIP.begin();
});
{
  const was = RUN.strip;
  RUN.strip = function () {
    SHIP.end();
    return was.call(this);
  };
}
shipHook(RUN, 'be', function (was, k) {
  if (this.ride && SHIP.on) SHIP.letGo();
  was(k);
  if (!SHIP.on) return;
  const p = this.p; // she came home, or was put down, on top of whoever stood there: then he starts on deck
  if (p.y < SHIP.M.elements[13] + 3.6 && SHIP.off(p.x, p.z) < 0.2) {
    p.set(...SHIP.PORCH).applyMatrix4(SHIP.M);
    this.safe.copy(p);
  }
  SHIP.aboard = SHIP.within(p);
});
// whoever stops aboard is written down at the same spot on the ship, and the ship goes home without us
shipHook(RUN, 'settle', function (was) {
  const l = B.figOf(this.who);
  if (!SHIP.on || !l || !SHIP.aboard || this.lift) return was();
  l.o.visible = true;
  for (const t of ['hat', 'gear']) {
    const w = B.worn(this.who, t);
    if (w) w.o.visible = true;
  }
  l.x = this.p.x;
  l.y = l.yv = this.p.y;
  l.z = this.p.z;
  l.r = l.rv = this.h / (Math.PI / 4);
  l.r0 = null;
  l.pose = 0;
  const at = SET.beast.at,
    H = SHIP.home,
    q = this.p
      .clone()
      .applyMatrix4(SHIP.I)
      .applyMatrix4(
        M4()
          .makeRotationY(H.h)
          .setPosition(H.x, H.y, H.z)
          .multiply(M4().makeTranslation(-at[0], -at[1], -at[2]))
      );
  SAVE.free['fig-' + this.who] = [
    ...q.toArray().map(v => Math.round(v * 100) / 100),
    Math.round((this.h - SHIP.h + H.h) / (Math.PI / 4)),
    0
  ];
  store();
});
shipHook(RUN, 'step', function (was, dt) {
  const S = SHIP;
  if (!S.on) return was(dt);
  const b = B.beast;
  if (S.fly) {
    const f = S.fly;
    f.t += dt;
    const k = ease(f.t / f.d);
    S.shift(
      lerp(f.from[0], f.to[0], k),
      lerp(f.from[1], f.to[1], k),
      f.from[2] + shipTurn(f.to[2] - f.from[2]) * k,
      SET.beast.at[1] + Math.sin(Math.PI * clamp(f.t / f.d)) * 9
    );
    if (f.t >= f.d) {
      S.shift(...f.to);
      S.fly = null;
      SND.shipplop();
      for (let i = 0; i < 8; i++) S.foam(b.x + Math.sin(i * 0.785) * 7, b.z + Math.cos(i * 0.785) * 7, 1.6);
    }
  } else {
    if (!this.ride) {
      S.sp *= Math.exp(-dt * 1.1);
      S.om *= Math.exp(-dt * 2.5);
      if (Math.abs(S.sp) < 0.05) S.sp = 0;
      if (Math.abs(S.om) < 0.005) S.om = 0;
    }
    if (S.sp || S.om) S.glide(dt);
  }
  S.life(dt);
  const p = this.p,
    x = p.x,
    z = p.z;
  was(dt);
  if (!S.on) return;
  if (this.ride) S.aboard = true;
  else if (!this.air && !this.lift) {
    this.w.floor(p.x, p.z, p.y + 0.1, false);
    S.aboard = !!this.w.top.ship;
  } else if (S.aboard && !this.lift && !S.within(p)) S.aboard = false;
  // knee deep: everybody is slower in the water
  if (!this.ride && !this.lift && !S.aboard && !this.air && p.y < 0.75 && Math.abs(p.x) < 72 && Math.abs(p.z) < 72) {
    const X = lerp(x, p.x, 0.68),
      Z = lerp(z, p.z, 0.68);
    if (this.fits(X, p.y, Z)) {
      p.x = X;
      p.z = Z;
    }
    if (this.sp > 2 && NOW - (S.wT || 0) > 0.3) {
      S.wT = NOW;
      S.foam(p.x, p.z, 0.7, 0.9);
      if (Math.random() < 0.4) SND.unclick(2.4);
    }
  }
  S.wet = p.y < 0.75;
});
shipHook(RUN, 'drive', function (was, dt, dx, dz, q) {
  const S = SHIP;
  if (!S.fly) S.steer(dt, dx, dz, q);
  this.p.set(...S.HELM).applyMatrix4(S.M);
  this.v.set(0, 0, 0);
  this.sp = this.air = this.jumps = 0;
  this.onBeast = false;
  this.h = S.h;
  this.idle = q ? 0 : this.idle + dt;
  if (q && !this.looks.size && (!this.lookT || NOW - this.lookT > 0.6))
    this.yaw += shipTurn(S.h + Math.PI - this.yaw) * (1 - Math.exp(-dt * 0.9));
});
shipHook(RUN, 'draw', function (was) {
  if (SHIP.on) {
    SHIP.show();
    if (!SHIP.told && NOW - this.t0 > 15.5 && !this.ride) {
      SHIP.told = 1;
      this.tell('That big wheel at the back of the ship is not a decoration. Go and stand by it.');
    }
  }
  was();
});
shipHook(RUN, 'sting', () => {});
shipHook(RUN, 'hop', () => SHIP.letGo());
shipHook(RUN, 'beastAct', function () {
  return { label: 'Fire', fn: () => SHIP.broadside() };
});
shipHook(RUN, 'swing', function (was, dt) {
  if (this.swung !== this.open) {
    this.swung = this.open ? Math.min(1, this.swung + dt / 1.5) : Math.max(0, this.swung - dt / 1.5);
    if (this.swung === this.open) SND.thud();
  }
});
shipHook(RUN, 'pull', function () {
  this.open = 1 - this.open;
  SND.shipsail();
  SND.relay(1);
  buzz([15, 30, 15]);
  this.tell(
    this.open
      ? 'Sails down. She still moves, but now it is more of a stroll.'
      : 'Sails up! Hold on to your hat. Some of those hats are enormous.'
  );
});
shipHook(RUN, 'key', function (was, k) {
  const l = k.toLowerCase();
  if (l === 'r' && (this.ride || SHIP.aboard)) return this.pull();
  if (l === 'f' && this.ride) return SHIP.broadside();
  was(k);
});
// the button for hands: whatever is closest wins
shipHook(RUN, 'around', function (was) {
  const S = SHIP,
    p = this.p;
  if (!S.on || this.lift || this.ride) return was();
  const a = was(),
    L = [],
    q = shipD.copy(p).applyMatrix4(S.I).clone(),
    add = (x, z, r, y, label, fn, dy = 1.6) => {
      const d = Math.hypot(q.x - x, q.z - z);
      if (d < r && Math.abs(q.y - y) < dy) L.push({ d: d / r, label, fn });
    },
    hoist = (to, d) => {
      this.lift = {
        to: V3(...to)
          .applyMatrix4(S.M)
          .toArray(),
        from: p.toArray(),
        t: 0,
        d,
        up: 0.6
      };
      SND.motor(0.03, 260);
      SND.relay(2);
    };
  if (S.aboard) {
    add(S.X, -9.6, 1.9, 8.4, 'Steer', () => S.helm());
    for (const s of [-1, 1]) for (const z of S.guns) add(S.X + s * 1.5, z, 1.5, 4.4, 'Fire', () => S.fire([[s, z]]));
    add(S.X, 1.4, 2, 4.4, this.open ? 'Sails up' : 'Sails down', () => this.pull());
    add(S.X, -1.5, 2.2, 4.4, 'Climb up', () => hoist(S.NEST, 1.3));
    add(S.X, -1.5, 3, 21.7, 'Climb down', () => hoist(S.PORCH, 1.1));
  }
  const m = S.worm;
  if (m) {
    const d = Math.hypot(m.x - p.x, m.z - p.z);
    if (d < 4)
      L.push({
        d: d / 4,
        label: 'Say hello',
        fn: () => {
          m.said++;
          SND.shipsong();
          this.tell(
            [
              'She blinked twice. In serpent, that is a long conversation.',
              'Maureen says hello. Maureen says it very slowly.',
              'She likes you. She has decided not to say so.'
            ][m.said % 3]
          );
        }
      });
  }
  if (a && a.label !== 'Wave' && a.label !== SET.words.poke)
    L.push({ ...a, d: a.npc ? Math.hypot(a.npc.x - p.x, a.npc.z - p.z) / 2.6 : 0.2 });
  L.sort((u, v) => u.d - v.d);
  if (L[0]) return L[0];
  if (!S.aboard && p.y < 3.6 && S.off(p.x, p.z) < 3.4)
    return {
      label: 'Climb aboard',
      fn: () => {
        hoist(S.PORCH, 0.9);
        this.lift.up = 3;
        S.aboard = true;
      }
    };
  return {
    label: 'Wave',
    fn: () => {
      this.wave = NOW;
      SND.who(this.who);
    }
  };
});
shipHook(RUN, 'hud', function (was) {
  const l = this.lever;
  if (NOW - this.tip > 14.9) this.lever = null;
  was();
  this.lever = l;
  if (!this.ride || !SHIP.on) return;
  const jb = wide ? 84 : 92,
    w = 128;
  button(
    'shipsails',
    this.open ? 'Sails up' : 'Sails down',
    W - 14 - w,
    H - 14 - jb - (wide ? 0 : 18) - 60,
    w,
    48,
    () => this.pull(),
    { size: 19, quiet: true }
  );
});

/* ---- free building: when the whole ship is moved, everybody aboard goes along ---- */
const shipCrew = (o, was, a, keep) => {
  const b = o.beast;
  if (!shipOn() || !b) return was(...a);
  const S = SHIP;
  S.I = o.beastMat().invert();
  const L = o.loose.filter(l => !l.on && S.within(l)),
    M0 = S.I,
    r0 = b.r;
  was(...a);
  if (!o.beast) return;
  const D = o.beastMat().multiply(M0),
    e = D.elements;
  if (Math.abs(e[12]) + Math.abs(e[13]) + Math.abs(e[14]) + Math.abs(e[0] - 1) < 1e-6) {
    if (keep) L.forEach(l => o.keepLoose(l));
    return;
  }
  for (const l of L) {
    const v = V3(l.x, l.y, l.z).applyMatrix4(D);
    l.x = v.x;
    l.y = v.y;
    l.z = v.z;
    l.r += b.r - r0;
    if (keep) o.keepLoose(l);
  }
};
shipHook(B, 'freeMove', function (was, ...a) {
  this.moving && this.moving.beast ? shipCrew(this, was, a) : was(...a);
});
shipHook(B, 'freeUp', function (was, ...a) {
  this.moving && this.moving.beast ? shipCrew(this, was, a, true) : was(...a);
});
for (const k of ['freeTurn', 'freeHome', 'freeKey'])
  shipHook(B, k, function (was, ...a) {
    this.pick && this.pick.beast ? shipCrew(this, was, a, true) : was(...a);
  });
// she floats at the height of the sea, or sits on top of whatever she was put down on
shipHook(B, 'restBeast', function () {
  const l = this.beast,
    a = (l.r * Math.PI) / 4,
    gone = new Set();
  this.loose.forEach(q => q.pieces.forEach(p => gone.add(p.i)));
  let y = 0;
  const F = [-14, -8, -2, 4, 10, 15].flatMap(f =>
    [-3, 0, 3].map(s => [l.x + f * Math.sin(a) + s * Math.cos(a), l.z + f * Math.cos(a) - s * Math.sin(a)])
  );
  for (const p of KIT)
    if (!p.g && !gone.has(p.i) && !DECOR.has(p.t) && p.t !== 'shipplank') {
      const b = local(p).box,
        w = p.r % 2 ? [b.min.z, b.max.z, b.min.x, b.max.x] : [b.min.x, b.max.x, b.min.z, b.max.z],
        top = p.t === 'base' ? 0.4 : p.y + b.max.y;
      if (top > y && F.some(([x, z]) => x > p.x + w[0] && x < p.x + w[1] && z > p.z + w[2] && z < p.z + w[3])) y = top;
    }
  l.y = Math.min(y, 7);
});
