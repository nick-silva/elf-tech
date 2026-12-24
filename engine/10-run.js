/* ===== play mode: run around the finished set as one of the little people. The set stands on Juniper's workbench, and the bench is worth a visit too ===== */
SHAPE.cog = g => {
  const c = g.col;
  inside(g, [RX(Math.PI / 2)], () => {
    g.cyl(0, -0.12, 0, 0.42, 0.42, 0.24, 14);
    for (let i = 0; i < 8; i++) inside(g, [RY((i * Math.PI) / 4)], () => g.box(0.48, -0.1, 0, 0.22, 0.2, 0.22));
    g.color('red').cyl(0, -0.15, 0, 0.15, 0.15, 0.3, 10);
  });
  g.col = c;
};
// the bench: a cutting mat with giant clutter on it. Drawn once, and solid
const bench = (() => {
  const g = new Geo(),
    R = 74;
  g.at();
  g.color('#1a57bd').box(0, -1.1, 0, R * 2, 1, R * 2);
  g.color('#0f3f98').box(0, -4, 0, R * 2 + 1, 2.9, R * 2 + 1);
  g.edge = hex('#5f9cf0');
  for (let i = -R + 2; i < R; i += 6) {
    g.line([i, -0.08, -R], [i, -0.08, R]);
    g.line([-R, -0.08, i], [R, -0.08, i]);
  }
  g.edge = null;
  const y = -0.1; // cocoa mug, with steps up to it
  g.color('#ffffff').cyl(-44, y, -14, 8.6, 9, 13, 28, false);
  g.color(RED).cyl(-44, y + 4, -14, 8.95, 9.1, 3, 28, false);
  g.color('#6b3d22').cyl(-44, y + 10.5, -14, 8.7, 8.7, 0.3, 28);
  g.color('#ffffff')
    .cyl(-44, y, -14, 8.6, 8.6, 0.4, 28)
    .box(-46.5, y + 10.6, -16, 3, 1.3, 3)
    .box(-41, y + 10.6, -12, 2.8, 1.1, 2.8)
    .box(-45.6, y + 10.6, -9.6, 2.6, 1.2, 2.6);
  for (let i = 0; i < 7; i++) {
    const a = -1.3 + i * 0.43;
    g.at(-53.5 - Math.cos(a) * 3.4, y + 6.2 + Math.sin(a) * 3.8, -14, 0, 0, -a);
    g.box(0, -0.9, 0, 1.3, 1.9, 1.6);
  }
  g.at();
  [
    ['#19a3a3', -30, 6, 5, 2.4],
    [RED, -31, 1, 5, 4.8],
    [GOLD, -30.4, -4, 5, 7.2],
    ['#8dbcf5', -31.4, -9, 5, 9.6],
    ['#ffffff', -32.2, -14, 5, 12]
  ].forEach(([c, x, z, w, h]) => g.color(c).box(x, y, z, w, h, w));
  g.color('#ffffff').box(-35.6, y, -14, 2.4, 12, 5);
  g.color('#8dbcf5').box(-35.2, y, -9, 2.8, 9.6, 4.98);
  // a pencil, long enough to walk along
  g.at(38, y + 1.5, 4, 0, Math.PI / 2);
  g.color(GOLD).cyl(0, -24, 0, 1.6, 1.6, 40, 6);
  g.color('#ffffff').cyl(0, 16, 0, 1.6, 0.5, 4, 6);
  g.color('#23262e').cyl(0, 20, 0, 0.5, 0.05, 1.4, 6);
  g.color('#8c97a6').cyl(0, -26, 0, 1.7, 1.7, 2, 12);
  g.color(RED).cyl(0, -29, 0, 1.6, 1.6, 3, 12);
  g.at();
  // the manuals, and a ruler leaning on them
  [
    [RED, 0],
    ['#19a3a3', 1],
    ['#0a2a70', 2]
  ].forEach(([c, i]) => {
    g.at(-8 + i * 1.6, y + i * 3, -52, 0.06 - i * 0.09);
    g.color(c).box(0, 0, 0, 30, 3, 20);
    g.color('#f4f7fb').box(0.4, 0.4, 0.4, 29.8, 2.2, 19.8);
  });
  g.at();
  const ru = Math.atan2(9.1, 24);
  g.at(22.6, y + 4.4, -50, 0, 0, 0);
  g.m.multiply(RZ(-ru));
  g.color('#ffe7a8').box(0, 0, 0, 26.4, 0.5, 6);
  g.edge = [0.2, 0.15, 0.1];
  for (let i = 0; i < 52; i++) g.line([-13 + i * 0.5, 0.52, 3], [-13 + i * 0.5, 0.52, 3 - (i % 4 ? 0.8 : 1.8)]);
  g.edge = null;
  g.at();
  // a candy cane, a spool of filament and three loose bricks a size too big
  g.color('#ffffff');
  for (let i = 0; i < 9; i++) {
    g.at(18 + i * 2.2, y + 1.1, 46, 0, 0, -Math.PI / 2);
    g.color(i % 2 ? RED : '#ffffff').cyl(0, 0, 0, 1.1, 1.1, 2.2, 14);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI;
    g.at(37.8 + Math.sin(a + 0.26) * 4, y + 1.1, 42 + Math.cos(a + 0.26) * 4, 0, 0, 0);
    g.color(i % 2 ? '#ffffff' : RED).ball(0, 0, 0, 1.35, 12);
  }
  g.at();
  g.color('#8dbcf5')
    .cyl(-36, y, 34, 8, 8, 0.8, 26)
    .cyl(-36, y + 6.2, 34, 8, 8, 0.8, 26);
  g.color('#e3bf7a').cyl(-36, y + 0.8, 34, 6.6, 6.6, 5.4, 26);
  g.color('#23262e').cyl(-36, y + 7, 34, 2, 2, 0.12, 18);
  [
    [RED, -24, 38, 0.3, 4],
    [GOLD, -20, 46, -0.4, 4],
    ['#3aa84a', -26, 46, 0.1, 2.4]
  ].forEach(([c, x, z, r, h]) => {
    g.at(x, y, z, r);
    g.color(c).box(0, 0, 0, 7, h, 5);
    for (const [a, b] of [
      [-1.9, -1.1],
      [1.9, -1.1],
      [-1.9, 1.1],
      [1.9, 1.1]
    ])
      g.cyl(a, h, b, 0.9, 0.9, 0.5, 14);
  });
  g.at();
  return { g, R };
})();
const BENCHCOGS = [
  [-41, 13.5, -12],
  [38, 4.5, 26],
  [-4, 10.6, -52],
  [37, 3.4, 42],
  [-36, 9, 34],
  [-20, 6, 46],
  [-55, 1.2, 30],
  [52, 1.2, -46]
];
// how to get at the hard ones. Juniper tells it to somebody who has been hopping about below one, or who has found nothing new for a while. A set can have its own: clues, by cog number
const BENCHCLUES = {
  0: 'The cog in the cocoa mug: climb the row of blocks beside it, smallest first. The tall ones take a double jump.',
  2: 'The cog on my pile of manuals: double jump onto the low end of the ruler, then walk up it. Finally, a use for a ruler.',
  4: 'The cog on the big spool: get up on the loose bricks next to it, then double jump across.'
};

// everything solid as triangles, sorted into 2 by 2 stud squares so only the nearby ones get looked at
const DECOR = new Set([
  'flame',
  'reed',
  'eye',
  'gem',
  'flag',
  'sock',
  'candle',
  'bigflame',
  'banner',
  'lantern',
  'plant',
  'horn',
  'wskin'
]);
class World {
  constructor() {
    this.tri = [];
    this.nor = [];
    this.fl = [];
    this.cells = new Map();
    this.stamp = 0;
  }
  add(p, m, flag) {
    const a = V3(),
      b = V3(),
      c = V3(),
      u = V3(),
      v = V3();
    for (let i = 0; i < p.length; i += 9) {
      a.fromArray(p, i).applyMatrix4(m);
      b.fromArray(p, i + 3).applyMatrix4(m);
      c.fromArray(p, i + 6).applyMatrix4(m);
      u.subVectors(b, a).cross(v.subVectors(c, a));
      const l = u.length();
      if (l < 1e-6) continue;
      const id = this.fl.length;
      this.tri.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      this.nor.push(u.x / l, u.y / l, u.z / l);
      this.fl.push(flag);
      const x0 = Math.floor(Math.min(a.x, b.x, c.x) / 2),
        x1 = Math.floor(Math.max(a.x, b.x, c.x) / 2),
        z0 = Math.floor(Math.min(a.z, b.z, c.z) / 2),
        z1 = Math.floor(Math.max(a.z, b.z, c.z) / 2);
      for (let x = x0; x <= x1; x++)
        for (let z = z0; z <= z1; z++) {
          const k = x * 1000 + z;
          let L = this.cells.get(k);
          if (!L) this.cells.set(k, (L = []));
          L.push(id);
        }
    }
  }
  seal() {
    this.tri = new Float32Array(this.tri);
    this.nor = new Float32Array(this.nor);
    this.mark = new Uint32Array(this.fl.length);
    return this;
  }
  at(x, z) {
    return this.cells.get(Math.floor(x / 2) * 1000 + Math.floor(z / 2)) || [];
  }
  // the highest floor at (x,z) that is not above top
  floor(x, z, top, open) {
    const T = this.tri,
      N = this.nor;
    let best = -99,
      ny = 1,
      fl = 0;
    for (const i of this.at(x, z)) {
      if (Math.abs(N[i * 3 + 1]) < 0.3 || (open && this.fl[i] & 2)) continue;
      const k = i * 9,
        ax = T[k],
        az = T[k + 2],
        bx = T[k + 3],
        bz = T[k + 5],
        cx = T[k + 6],
        cz = T[k + 8],
        d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-9) continue;
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d,
        v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
      if (u < -0.001 || v < -0.001 || u + v > 1.001) continue;
      const y = u * T[k + 1] + v * T[k + 4] + (1 - u - v) * T[k + 7];
      if (y <= top && y > best) {
        best = y;
        ny = Math.abs(N[i * 3 + 1]);
        fl = this.fl[i];
      }
    }
    this.ny = ny;
    this.hot = fl & 4;
    return best;
  }
  near(x0, z0, x1, z1, f) {
    const s = ++this.stamp;
    for (let x = Math.floor(x0 / 2); x <= Math.floor(x1 / 2); x++)
      for (let z = Math.floor(z0 / 2); z <= Math.floor(z1 / 2); z++)
        for (const i of this.cells.get(x * 1000 + z) || [])
          if (this.mark[i] !== s) {
            this.mark[i] = s;
            f(i);
          }
  }
  // walls push a ball of radius r back out, sideways only
  push(p, y, r, open) {
    const T = this.tri,
      N = this.nor;
    let hit = false;
    this.near(p.x - r, p.z - r, p.x + r, p.z + r, i => {
      if (Math.abs(N[i * 3 + 1]) > 0.5 || (open && this.fl[i] & 2)) return;
      const k = i * 9;
      if (Math.max(T[k + 1], T[k + 4], T[k + 7]) < y - r || Math.min(T[k + 1], T[k + 4], T[k + 7]) > y + r) return;
      TRI.a.fromArray(T, k);
      TRI.b.fromArray(T, k + 3);
      TRI.c.fromArray(T, k + 6);
      QP.set(p.x, y, p.z);
      TRI.closestPointToPoint(QP, QC);
      const dx = p.x - QC.x,
        dz = p.z - QC.z,
        dy = y - QC.y,
        d = Math.hypot(dx, dy, dz);
      if (d >= r) return;
      const h = Math.hypot(dx, dz),
        want = Math.sqrt(Math.max(0, r * r - dy * dy));
      hit = true;
      if (h > 1e-4) {
        p.x += (dx / h) * (want - h);
        p.z += (dz / h) * (want - h);
      } else {
        p.x += N[i * 3] * want;
        p.z += N[i * 3 + 2] * want;
      }
    });
    return hit;
  }
  // how far a ray gets. Flag 1 is what a camera can't see through
  ray(o, d, max, need, open) {
    const r = RAY;
    r.origin.copy(o);
    r.direction.copy(d);
    let best = max;
    this.back = false;
    const s = ++this.stamp,
      T = this.tri,
      n = Math.ceil(max / 0.9);
    for (let q = 0; q <= n; q++) {
      const t = Math.min(max, q * 0.9);
      if (t - 3 > best) break;
      const X = o.x + d.x * t,
        Z = o.z + d.z * t;
      for (const [ex, ez] of [
        [0, 0],
        [0.5, 0],
        [-0.5, 0],
        [0, 0.5],
        [0, -0.5]
      ])
        for (const i of this.at(X + ex, Z + ez)) {
          if (this.mark[i] === s) continue;
          this.mark[i] = s;
          if ((need && !(this.fl[i] & need)) || (open && this.fl[i] & 2)) continue;
          const k = i * 9;
          if (r.intersectTriangle(TRI.a.fromArray(T, k), TRI.b.fromArray(T, k + 3), TRI.c.fromArray(T, k + 6), false, QC)) {
            const l = QC.distanceTo(o);
            if (l < best) {
              best = l;
              this.back = !(this.fl[i] & 16) && this.nor[i * 3] * d.x + this.nor[i * 3 + 1] * d.y + this.nor[i * 3 + 2] * d.z > 0;
            }
          }
        }
    }
    return best;
  }
}
// the whole place: what stands still, and the two front halves that can swing. Those are asked in their own frame, so a turned wall is still an exact wall
class Place {
  constructor(still, halves) {
    this.still = still;
    this.parts = [{ w: still }, ...halves.filter(h => h.w.fl.length)];
    this.parts.forEach(h => {
      if (h.g) {
        h.M = M4();
        h.I = M4();
      }
    });
    this.top = this.parts[0];
  }
  get fl() {
    return this.parts.reduce((a, h) => a + h.w.fl.length, 0);
  }
  turn(G) {
    for (const h of this.parts)
      if (h.g) {
        h.M.copy(G[h.g]);
        h.I.copy(h.M).invert();
        h.on = Math.abs(h.M.elements[0] - 1) > 1e-7;
      }
  }
  push(p, y, r, open) {
    let hit = false;
    for (const h of this.parts) {
      if (h.off) continue;
      if (!h.on) {
        hit = h.w.push(p, y, r, open) || hit;
        continue;
      }
      PL.set(p.x, y, p.z).applyMatrix4(h.I);
      if (h.w.push(PL, PL.y, r, open)) {
        /* its own height: a door that has sunk into the ground is out of the way */ PL.applyMatrix4(h.M);
        p.x = PL.x;
        p.z = PL.z;
        hit = true;
      }
    }
    return hit;
  }
  floor(x, z, top, open) {
    let best = -99;
    for (const h of this.parts) {
      if (h.off) continue;
      let X = x,
        Z = z;
      if (h.part) {
        PL.set(x, 0, z).applyMatrix4(h.I);
        const f = h.w.floor(PL.x, PL.z, top - h.M.elements[13], open) + h.M.elements[13];
        if (f > best) {
          best = f;
          this.ny = h.w.ny;
          this.hot = h.w.hot;
          this.top = h;
        }
        continue;
      }
      if (h.on) {
        PL.set(x, 0, z).applyMatrix4(h.I);
        X = PL.x;
        Z = PL.z;
      }
      const f = h.w.floor(X, Z, top, open);
      if (f > best || h === this.parts[0]) {
        best = Math.max(best, f);
        this.ny = h.w.ny;
        this.hot = h.w.hot;
        this.top = h;
      }
    }
    return best;
  }
  ray(o, d, max, need, open) {
    this.back = false;
    for (const h of this.parts) {
      if (h.off) continue;
      const l = h.on
        ? h.w.ray(PO.copy(o).applyMatrix4(h.I), PD.copy(d).transformDirection(h.I), max, need, open)
        : h.w.ray(o, d, max, need, open);
      if (l < max) {
        max = l;
        this.back = h.w.back;
      }
    }
    return max;
  }
  // every triangle's square on the ground and its height. The halves count everywhere they can swing
  each(f) {
    const G = Array.from({ length: 16 }, M4),
      v = V3();
    for (const h of this.parts)
      if (!h.part)
        for (const k of h.g ? [0, 0.2, 0.4, 0.6, 0.8, 1] : [0]) {
          if (h.g) SET.moves(G, { open: k, cap: 0, wake: 0, hit: 0 });
          const T = h.w.tri;
          for (let i = 0; i < T.length; i += 9) {
            let a = 1e9,
              b = 1e9,
              c = -1e9,
              d = -1e9,
              y = -1e9;
            for (let j = 0; j < 9; j += 3) {
              v.set(T[i + j], T[i + j + 1], T[i + j + 2]);
              if (h.g) v.applyMatrix4(G[h.g]);
              a = Math.min(a, v.x);
              b = Math.min(b, v.z);
              c = Math.max(c, v.x);
              d = Math.max(d, v.z);
              y = Math.max(y, v.y);
            }
            f(a, b, c, d, y);
          }
        }
  }
}
const PL = V3(),
  PO = V3(),
  PD = V3(),
  PO2 = V3();
const TRI = new THREE.Triangle(),
  QP = V3(),
  QC = V3(),
  QF = { x: 0, z: 0 },
  RAY = new THREE.Ray();
// solid for whoever runs around, never drawn: [x, y, z, w, h, d] in the piece's own frame
const FILL = {
  step: a => [[0, -1.5, 0, a[0], 1.5, a[1]]],
  arrow: [[0, 0.4, 0, 1.1, 1.6, 1.98]],
  forge: [[0, 1.3, -0.1, 1.8, 2, 1.8]],
  belly: [[0, -1.2, 0, 2.2, 3, 2.8]]
};
// one thin shell with a room inside: seeing its back doesn't mean he is shut in
const SHELL = new Set(['seaglass', 'raildome', 'railigloo', 'tent']);
const bare = p => {
  const L = local(p);
  if (!L.q) {
    const g = new Geo();
    g.studs = () => g;
    g.noEdge = true;
    g.at();
    drawPiece(g, p);
    g.at();
    (typeof FILL[p.t] === 'function' ? FILL[p.t](p.a) : FILL[p.t] || []).forEach(q => g.box(...q));
    g.noEdge = true;
    L.q = g.p;
  }
  return L.q;
};

const RUN = (SC.play = { yaw: 0, pit: 0.3, dist: 9, keys: new Set(), p: V3(), v: V3() });
Object.assign(RUN, {
  enter(a = {}) {
    if (this.touch === undefined && matchMedia('(pointer: coarse)').matches) this.touch = true;
    place();
    this.keys.clear();
    this.stick = null;
    this.looks = new Map();
    B.enter({});
    if (B.mode !== 'free') {
      B.clear();
      B.free();
    }
    B.mode = 'run';
    B.pick = null;
    B.msg = null;
    Object.assign(B.mv, { open: 0, cap: 0, wake: 1, hit: 0 });
    kit.built(PIECES + 5);
    this.t0 = NOW;
    this.tip = NOW;
    this.bub = null;
    this.pickWho = false;
    this.lift = null;
    this.msg = null;
    this.far = 0;
    this.gate = 0;
    this.stung = -9;
    this.idle = 0;
    this.floor = AREAS.floor();
    main3.add(this.floor);
    this.spots = [...SET.cogs, ...AREAS.cogs()];
    SAVE.cogs = (Array.isArray(SAVE.cogs) ? SAVE.cogs : []).filter(i => i < this.spots.length);
    this.cogs = new Batch({ key: 'cog', t: 'cog', a: [], c: 'gold' }, this.spots.length, { uLA: 0.7 });
    this.cogs.o.u.uCutK = NOCUT;
    main3.add(this.cogs.o);
    this.solid();
    this.be(FIGS[a.fig] ? a.fig : FIGS[SAVE.hero] ? SAVE.hero : Object.keys(FIGS)[0]);
    SND.hum(0.03);
    SND.music(true);
    say(`You are ${FIGS[this.who]}. Run, jump, look around.`);
  },
  leave() {
    CUT.k.value.x = CUT.own.value.x = 0;
    CUT.w.value = 0;
    this.cutAll(0);
    this.settle();
    SND.music(false);
    if (this.o) {
      main3.remove(this.o);
      this.o.free();
      this.o = null;
    }
    if (this.floor) main3.remove(this.floor);
    if (this.cogs) {
      main3.remove(this.cogs.o);
      this.cogs.free();
      this.cogs = null;
    }
    this.strip();
    B.loose.forEach(l => {
      l.o.visible = true;
    });
    B.leave();
    this.keys.clear();
  },
  // the parts play mode borrowed go back into the kit, also when the workshop swaps the set under his feet
  strip() {
    (this.doors || []).forEach(d => {
      main3.remove(d.o);
      d.o.free();
      hidePiece(d.p.i, false);
    });
    this.doors = [];
    if (this.lever) {
      main3.remove(this.lever);
      this.lever.free();
      this.lever = null;
    }
    this.legsOff();
    this.ride = this.onBeast = false;
    this.open = this.swung = 0;
  },
  // whoever he was stays where he stopped
  settle() {
    const l = B.figOf(this.who),
      [ax, z0, z1] = SET.view.reach;
    if (!l) return;
    l.o.visible = true;
    for (const t of ['hat', 'gear']) {
      const w = B.worn(this.who, t);
      if (w) w.o.visible = true;
    }
    if (
      !this.ride &&
      !this.onBeast &&
      !(this.w && this.w.top.g && this.swung) &&
      Math.abs(this.p.x) < ax &&
      this.p.z > z0 &&
      this.p.z < z1 &&
      this.p.y > -0.3 &&
      !this.lift
    ) {
      l.x = this.p.x;
      l.z = this.p.z;
      l.y = l.yv = Math.max(0, this.p.y);
      l.r = l.rv = Math.round(this.h / (Math.PI / 4));
      l.pose = 0;
      B.keepLoose(l);
    }
    if (l.r0 != null) {
      l.r0 = null;
    }
  },
  be(k) {
    if (this.lift) SND.motor(0);
    if (this.o) this.settle();
    this.ride = this.onBeast = false;
    this.lift = null;
    if (this.o) {
      main3.remove(this.o);
      this.o.free();
    }
    this.who = k;
    SAVE.hero = k;
    store();
    const l = B.figOf(k),
      g = new Geo(),
      part = t => KIT.find(p => p.t === t && p.a[0] === k),
      hat = B.worn(k, 'hat'),
      gear = B.worn(k, 'gear');
    g.at();
    drawPiece(g, part('figbody'), 1, 2, 3, 4);
    g.grp = 5;
    g.at(0, 1.6, 0);
    drawPiece(g, part('fighead'));
    if (hat) drawPiece(g, hat.pieces[0]);
    g.at();
    g.grp = 6;
    if (gear) drawPiece(g, gear.pieces[0]);
    this.o = thing(g, { uLA: 0.6 });
    this.o.u.uCutK = NOCUT;
    this.o.matrixAutoUpdate = false;
    main3.add(this.o);
    l.o.visible = false;
    if (hat) hat.o.visible = false;
    if (gear) gear.o.visible = false;
    this.me = l;
    this.p.set(l.x, Math.max(l.y, 0) + 0.05, l.z);
    {
      const w = SET.view.w / 2 + 1;
      if ((Math.abs(l.x) > w || Math.abs(l.z) > w) && this.w && this.w.floor(l.x, l.z, 60, true) > this.p.y + 1)
        this.p.set(0, -0.05, 34);
      else if (this.w) this.unwall(this.p);
    }
    this.v.set(0, 0, 0);
    this.safe = this.p.clone();
    this.trail = [];
    this.stuck = this.hook = this.pen = null;
    const m = SET.view.mid;
    this.h = Math.atan2(m[0] - l.x, (SET.view.heart || 0) - l.z);
    if (Math.hypot(l.x, l.z - (SET.view.heart || 0)) < 9) this.h = 0;
    this.yaw = this.h + Math.PI + (SET.view.turn || 0);
    this.pit = 0.34;
    this.camS = null;
    this.dist = 9.5;
    this.air = 0;
    this.jumps = 0;
    this.walk = 0;
    this.sp = 0;
    this.seen = {};
    SND.who(k);
  },
  solid() {
    const w = new World(),
      W2 = [w, new World(), new World()],
      G = Array.from({ length: 16 }, M4);
    SET.moves(G, { open: 0, cap: 0, wake: 0, hit: 0 });
    if (B.beast) {
      const m = B.beastMat();
      for (const g of SET.beast.groups) G[g].premultiply(m);
    }
    const loose = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => loose.add(p.i)));
    if (B.beast && SET.beast.solid)
      KIT.forEach(p => {
        if (SET.beast.groups.includes(p.g)) loose.add(p.i);
      });
    const gate = SET.gate;
    this.doors = [];
    for (const p of KIT) {
      if (loose.has(p.i) || DECOR.has(p.t) || /^fig|^hat|^gear/.test(p.t)) continue;
      const b = local(p).box,
        big =
          (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z) > 1.4 &&
          !['pole', 'trunk', 'leaves', 'post', 'shin', 'thigh', 'claw'].includes(p.t),
        door = gate && gate.types.includes(p.t);
      (W2[p.g] || w).add(
        bare(p),
        G[p.g].clone().multiply(
          M4()
            .makeRotationY((p.r * Math.PI) / 2)
            .setPosition(p.x, p.y, p.z)
        ),
        (big ? 1 : 0) | (door ? 2 : 0) | (p.t === 'lava' ? 4 : 0) | (p.t === 'leaves' ? 8 : 0) | (SHELL.has(p.t) ? 16 : 0)
      );
      if (door) {
        const o = pieceThing(p, { uLA: 0.55 });
        o.matrixAutoUpdate = false;
        main3.add(o);
        hidePiece(p.i, true);
        this.doors.push({ p, o });
      }
    }
    for (const l of B.loose) if (!l.fig && !l.item && !DECOR.has(l.pieces[0].t)) w.add(bare(l.pieces[0]), B.matOf(l), 0);
    w.add(bench.g.p, M4(), 1);
    const lv = SET.lever;
    this.lever = null;
    if (lv) {
      const g = new Geo();
      g.at(...lv.at);
      g.color(RED).cyl(0, 0, 0, 0.95, 0.8, 0.5, 18);
      g.color(GOLD).cyl(0, 0.5, 0, 0.62, 0.5, 0.9, 14);
      w.add(g.p.slice(), M4(), 0);
      g.color('#23262e').box(0, 1.3, 0, 0.3, 0.24, 0.9);
      g.grp = 1;
      g.at(lv.at[0], lv.at[1] + 1.35, lv.at[2]);
      g.color('#8c97a6').cyl(0, 0, 0, 0.1, 0.1, 1.3, 8);
      g.color(RED).ball(0, 1.45, 0, 0.3, 12);
      g.at();
      g.grp = 0;
      const o = thing(g, { uLA: 0.6 });
      main3.add(o);
      this.lever = o;
    }
    this.w = new Place(
      w.seal(),
      W2.slice(1).map((q, i) => ({ w: q.seal(), g: i + 1 }))
    );
    this.open = 0;
    this.swung = 0;
    this.w.turn(this.halves(0));
    this.legsOn();
  },
  halves(k) {
    const G = (this.HG = this.HG || Array.from({ length: 16 }, M4));
    SET.moves(G, { open: ease(k), cap: 0, wake: 0, hit: 0 });
    return G;
  },
  // the front swings. Whoever stands on it rides along, and it waits for anybody it would squeeze
  swing(dt) {
    if (this.swung === this.open) return;
    const p = this.p,
      w = this.w,
      was = this.swung,
      at = [p.x, p.z, this.h],
      n = this.open ? Math.min(1, was + dt / 2.6) : Math.max(0, was - dt / 2.6),
      on = !this.air && !this.onBeast && !this.lift && w.floor(p.x, p.z, p.y + 0.1, false) > p.y - 0.15 && w.top.g ? w.top : null,
      tight = !this.fits(...p.toArray());
    if (on) PL.copy(p).applyMatrix4(on.I);
    w.turn(this.halves(n));
    if (on) {
      PL.applyMatrix4(on.M);
      p.x = PL.x;
      p.z = PL.z;
      this.stuck = null;
    }
    if (!tight && !this.lift && (this.shove(p, p.y) || Math.hypot(p.x - at[0], p.z - at[1]) > (on ? 1.2 : 0.7))) {
      p.x = at[0];
      p.z = at[1];
      w.turn(this.halves(was));
      if (NOW - (this.waitT || -9) > 5) {
        this.waitT = NOW;
        this.tell('The front is waiting for you to step out of the way. It has manners.');
      }
      return;
    }
    this.swung = n;
    if (n === this.open) {
      SND.thud();
      buzz(20);
    }
  },
  pull() {
    this.open = 1 - this.open;
    SND.stone();
    SND.relay(1);
    buzz([15, 30, 15]);
    if (B.beast) B.beast.wait = Math.min(B.beast.wait || 0, NOW);
    this.tell(this.open ? 'Front halves unlocked. Mind your toes.' : 'Closing up. Anyone inside is now a tour group.');
  },
  // the creature: walls and floors from its boxes, wherever it stands and whichever way it faces
  box(p, f) {
    const b = B.beast,
      S = b && SET.beast.solid;
    if (!S) return;
    const a = (b.rv * Math.PI) / 4,
      c = Math.cos(a),
      s = Math.sin(a),
      dx = p.x - b.x,
      dz = p.z - b.z,
      x = dx * c - dz * s,
      z = dx * s + dz * c;
    for (const q of S) {
      const ex = x - q[0],
        ez = z - q[1],
        ox = Math.max(Math.abs(ex) - q[2], 0) * Math.sign(ex),
        oz = Math.max(Math.abs(ez) - q[3], 0) * Math.sign(ez),
        d = Math.hypot(ox, oz);
      if (d > 0.85) continue;
      const r = f(q, d, ex, ez, ox, oz);
      if (r) {
        p.x += r[0] * c + r[1] * s;
        p.z += -r[0] * s + r[1] * c;
        return true;
      }
    }
  },
  boxPush(p, y) {
    let hit = false;
    for (
      let i = 0;
      i < 4 &&
      this.box(p, (q, d, ex, ez, ox, oz) => {
        const R = 0.82;
        if (d > R - 0.004 || y > B.beast.yv + q[4] - 0.45 || y + 2.4 < B.beast.yv) return null;
        if (d > 1e-4) return [(ox / d) * (R - d), (oz / d) * (R - d)];
        const a = q[2] + R - Math.abs(ex),
          b = q[3] + R - Math.abs(ez);
        return a < b ? [(ex < 0 ? -1 : 1) * a, 0] : [0, (ez < 0 ? -1 : 1) * b];
      });
      i++
    )
      hit = true;
    return hit;
  },
  boxFloor(x, z, top) {
    let f = -99;
    QF.x = x;
    QF.z = z;
    this.box(QF, (q, d) => {
      const h = B.beast.yv + q[4];
      if (d < 0.5 && h <= top) f = Math.max(f, h);
    });
    return f;
  },
  // walls push him out. True means two of them are pushing against each other: he does not fit there
  shove(p, y) {
    const w = this.w,
      open = this.gate > 0.5;
    for (let i = 0; i < 5; i++) {
      const x = p.x,
        z = p.z,
        a = w.push(p, y + 0.98, 0.42, open),
        b = w.push(p, y + 1.5, 0.38, open),
        u = p.x,
        t = p.z,
        c = this.boxPush(p, y);
      {
        const m = Math.hypot(p.x - u, p.z - t);
        if (m > 0.2) {
          p.x = u + ((p.x - u) * 0.2) / m;
          p.z = t + ((p.z - t) * 0.2) / m;
        }
      }
      if ((!a && !b && !c) || Math.hypot(p.x - x, p.z - z) < 0.012) return false;
    }
    return true;
  },
  ground(x, z, top) {
    const w = this.w,
      f = w.floor(x, z, top, this.gate > 0.5),
      b = this.boxFloor(x, z, top);
    this.onBeast = b > f;
    if (this.onBeast) {
      w.ny = 1;
      w.hot = 0;
    }
    return Math.max(b, f);
  },
  // something between his knees and his head. Slopes and undersides don't push, so without this he would walk into a treetop or an awning. The same for a low top that he couldn't stand on
  lid(p) {
    const o = this.gate > 0.5,
      y = p.y,
      f = this.w.floor(p.x, p.z, y + 1.95, o);
    return f > y + 0.62 || (f > y + 0.04 && (this.w.floor(p.x, p.z, f + 1.95, o) > f + 0.62 || !this.fits(p.x, f, p.z)));
  },
  // is there a wall between these two spots? Somebody who is squeezed may wriggle, but not out through the other side
  through(x, y, z, X, Z) {
    const d = Math.hypot(X - x, Z - z);
    return d > 1e-4 && this.w.ray(V3(x, y + 0.92, z), V3((X - x) / d, 0, (Z - z) / d), d, 0, this.gate > 0.5) < d - 1e-4;
  },
  room(x, y, z) {
    return this.fits(x, y, z) && !this.lid({ x, y, z });
  }, // fits, and nothing on his head either
  fits(x, y, z) {
    QF.x = x;
    QF.z = z;
    return !this.shove(QF, y) && Math.hypot(QF.x - x, QF.z - z) < 0.3;
  },
  unwall(p) {
    const ok = (x, y, z) => this.room(x, y, z) && !this.hollow({ x, y, z });
    if (ok(p.x, p.y, p.z)) return;
    for (let r = 0.8; r < 12; r += 0.8)
      for (let k = 0; k < 16; k++) {
        const x = p.x + Math.sin(k * 0.3927) * r,
          z = p.z + Math.cos(k * 0.3927) * r,
          f = this.w.floor(x, z, p.y + 1.5, false);
        if (f > p.y - 2 && ok(x, f + 0.02, z) && this.roomy({ x, y: f + 0.02, z })) {
          p.set(x, f + 0.05, z);
          return;
        }
      }
    p.set(0, -0.05, 34);
  },
  // is there room to walk away from here, in at least three directions out of eight?
  roomy(p) {
    let n = 0;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4,
        q = { x: p.x, z: p.z };
      for (let i = 0; i < 8; i++) {
        const x = q.x,
          z = q.z;
        q.x += Math.sin(a) * 0.2;
        q.z += Math.cos(a) * 0.2;
        if (this.shove(q, p.y + 0.05)) {
          q.x = x;
          q.z = z;
          break;
        }
      }
      if (Math.hypot(q.x - p.x, q.z - p.z) > 1.1) n++;
    }
    return n > 2;
  },
  hollow(p) {
    const o = V3(p.x, p.y + 1.2, p.z),
      open = this.gate > 0.5;
    if (this.w.ray(o, V3(0, 1, 0), 20, 0, open) >= 20 || !this.w.back) return false;
    let n = 0;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + 0.2;
      if (this.w.ray(o, V3(Math.sin(a), 0, Math.cos(a)), 20, 0, open) < 20 && this.w.back) n++;
    }
    return n > 3;
  },
  // shut in: a lid above, and something in the way all round, with the doors that duck counted as open
  shut(p) {
    const o = V3(p.x, p.y + 1.2, p.z),
      open = this.gate > 0.5;
    if (this.w.ray(o, V3(0, 1, 0), 12, 0, open) >= 12) return false;
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8;
      if (this.w.ray(o, V3(Math.sin(a), 0, Math.cos(a)), 9, 0, open) >= 9) return false;
    }
    return true;
  },
  /* ---- the anti-stick hook. It is for people who are shut in, not for people who jump at a cog that hangs too high. Before it lifts anybody it looks for a way he could walk or hop out by himself ---- */
  // looks at the squares around him with the game's own walls and floors, a few each frame, so a slow machine never waits. 2: he can walk four studs away, 1: only by hopping, 0: he is shut in
  *wayOut(p) {
    const folk = (x, y, z) =>
        B.loose.some(l => l.fig && l !== this.me && Math.abs(l.y - y) < 2 && Math.hypot(l.x - x, l.z - z) < 0.95),
      g = { x: 0, z: 0 },
      up1 = V3(0, 1, 0),
      o = V3(),
      key = (x, y, z) => Math.round(x * 2) + ',' + Math.round(y / 0.6) + ',' + Math.round(z * 2);
    for (const hops of [[0], [0, 1.1, 1.9, 3.3]]) {
      const Q = [[p.x, p.y, p.z]],
        seen = new Set([key(...Q[0])]);
      if (!this.room(p.x, p.y, p.z))
        for (const r of [0.4, 0.8])
          for (let k = 0; k < 8; k++) {
            const dx = Math.sin(k * 0.7854),
              dz = Math.cos(k * 0.7854),
              x = p.x + dx * r,
              z = p.z + dz * r,
              f = this.w.floor(x, z, p.y + 0.7, true);
            /* bent over against a slope: start from where he can stand up again */ if (
              f > p.y - 1.3 &&
              this.room(x, f + 0.02, z) &&
              this.w.ray(V3(p.x, p.y + 1, p.z), V3(dx, 0, dz), r, 0, false) >= r
            ) {
              Q.push([x, f + 0.02, z]);
              seen.add(key(...Q[Q.length - 1]));
            }
          }
      for (let i = 0; i < Q.length && i < 500; i++) {
        if (i % 3 === 2) yield;
        const [x, y, z] = Q[i];
        if (Math.hypot(x - p.x, z - p.z) > 4) return hops.length > 1 ? 1 : 2;
        for (const up of hops) {
          if (up && (!this.fits(x, y + up, z) || this.w.ray(o.set(x, y + 1.2, z), up1, up + 1.3, 0, this.gate > 0.5) < up + 1.25))
            break;
          for (let k = 0; k < 8; k++) {
            const dx = Math.sin(k * 0.7854) * 0.18,
              dz = Math.cos(k * 0.7854) * 0.18;
            let n = 0;
            g.x = x;
            g.z = z;
            for (; n < 3; n++) {
              const a = g.x,
                b = g.z;
              g.x += dx;
              g.z += dz;
              if (this.shove(g, y + up) || this.lid({ x: g.x, y: y + up, z: g.z }) || folk(g.x, y + up, g.z)) {
                g.x = a;
                g.z = b;
                break;
              }
            }
            if (!n) continue;
            const X = g.x,
              Z = g.z;
            let f = this.ground(X, Z, y + up + 0.6);
            if (f > y + up + 0.04 && !this.room(X, f, Z)) f = this.ground(X, Z, y + up + 0.02);
            if (f < -90) continue;
            const q = key(X, f, Z);
            if (!seen.has(q)) {
              seen.add(q);
              Q.push([X, f, Z]);
            }
          }
        }
      }
    }
    return 0;
  },
  watch(dt, q) {
    const p = this.p,
      A = this.stuck,
      T = this.trail,
      t = T[T.length - 1];
    if (
      !A ||
      (!this.air && Math.abs(p.y - A.y) > 1.2) ||
      Math.hypot(p.x - A.x, p.z - A.z) > (A.jumps > 3 || A.free === 1 ? 2.6 : 1.5)
    )
      this.stuck = { x: p.x, y: p.y, z: p.z, t: NOW, push: 0, jumps: 0, dirs: 0, room: null };
    const S = this.stuck;
    if (q) {
      S.push += dt;
      S.dirs |= 1 << (Math.round(this.h / (Math.PI / 4)) & 7);
    }
    if (
      !this.air &&
      !this.onBeast &&
      !(this.w.top.g && this.swung) &&
      !this.w.top.part &&
      !this.onHot &&
      p.y > -0.3 &&
      (!t || Math.hypot(p.x - t[0], p.y - t[1], p.z - t[2]) > 2.5) &&
      this.roomy(p) &&
      !this.hollow(p)
    ) {
      T.push(p.toArray());
      if (T.length > 16) T.shift();
    }
    // inside something solid, however much room there is in it
    this.sunkT = (this.sunkT || 0) + dt;
    if (this.sunkT > 0.25) {
      this.sunk = p.y > -1 && this.hollow(p) ? (this.sunk || 0) + this.sunkT : 0;
      this.sunkT = 0;
      if (this.sunk > 0.7) {
        this.sunk = 0;
        return this.unstick();
      }
    }
    // a slot or a small pen where he can pace up and down: the clock above starts over each time, this one doesn't
    let N = this.pen;
    if (!N || (!this.air && Math.abs(p.y - N.y) > 1.2) || Math.hypot(p.x - N.x, p.z - N.z) > 3)
      N = this.pen = { x: p.x, y: p.y, z: p.z, push: 0, next: 4 };
    if (q) N.push += dt;
    if (N.push > N.next && (N.scan || !this.air)) {
      N.scan = N.scan || this.wayOut(p.clone());
      const on = this.onBeast,
        r = N.scan.next();
      this.onBeast = on;
      if (r.done) {
        N.scan = null;
        N.next = N.push + 4;
        if (!r.value) {
          this.pen = null;
          return this.unstick();
        }
      }
    }
    if (S.push < 0.8 && S.jumps < 4) return;
    if (S.room == null || NOW - S.at > 1) {
      S.at = NOW;
      S.room = this.roomy(p) && !(S.hol = this.hollow(p));
    }
    let ways = 0;
    for (let i = 0; i < 8; i++) ways += (S.dirs >> i) & 1;
    if (!(S.room ? S.push > 2.5 && ways > 1 : S.push > 1.2 || S.jumps > 4)) return;
    if (S.hol) return this.unstick();
    if (S.free == null || (S.free && NOW - S.seen > 4 && !this.air)) {
      if (!S.scan) {
        if (this.air) return;
        S.scan = this.wayOut(p.clone());
      }
      const on = this.onBeast,
        r = S.scan.next();
      this.onBeast = on;
      if (!r.done) return;
      S.scan = null;
      S.free = r.value;
      S.seen = NOW;
    }
    if (
      !S.free ||
      (S.free > 1
        ? NOW - S.t > 9 && S.push > 6 && ways > 4
        : NOW - S.t > 5.5 && S.push + S.jumps * 0.4 > 5 && (ways > 2 || S.jumps > 6))
    )
      this.unstick();
  },
  unstick() {
    const p = this.p,
      T = this.trail,
      H = this.hook,
      far = c => Math.hypot(c[0] - p.x, c[1] - p.y, c[2] - p.z);
    if (H && NOW - H.t < 14 && Math.hypot(H.at[0] - p.x, H.at[2] - p.z) < 6) {
      const i = T.findIndex(c => c[0] === H.to[0] && c[2] === H.to[2]);
      if (i >= 0) T.length = i;
    } // that spot was no good: go further back
    const inn = this.shut(p);
    let to = null;
    for (let i = T.length - 1; i >= 0 && !to; i--)
      if (far(T[i]) > 2 && this.roomy(V3(...T[i])) && !this.hollow(V3(...T[i])) && !(inn && this.shut(V3(...T[i])))) to = T[i];
    for (const c of [
      [0, 34],
      [18, 34],
      [-18, 34],
      [34, 6],
      [0, -34]
    ])
      if (!to && far([c[0], -0.1, c[1]]) > 2 && this.roomy(V3(c[0], -0.1, c[1]))) to = [c[0], -0.1, c[1]];
    this.stuck = null;
    if (!to) return;
    this.hook = { t: NOW, to, at: p.toArray() };
    this.lift = { to, from: p.toArray(), t: 0, d: 0.55 + Math.min(1, far(to) / 40), up: 2.5 + far(to) * 0.12 };
    this.safe.set(...to);
    this.v.set(0, 0, 0);
    SND.lift();
    SND.relay(2);
    buzz(20);
    this.unstuck = (this.unstuck || 0) + 1;
    this.tell(
      [
        'That was a tight spot. I keep a small hook for those.',
        'Up you come. The gaps in this place were not measured for people.',
        'Got you. Back to where there is room for your elbows.'
      ][(this.unstuck - 1) % 3]
    );
  },
  /* ---- hands ---- */
  raw(type, id, x, y, touch) {
    if (type === 'down') {
      if (this.pickWho) {
        this.pickWho = false;
        return;
      }
      if (touch) this.touch = true;
      if (touch && x < W * 0.5 && y > H * 0.38 && !this.stick) {
        this.stick = { id, x, y, dx: 0, dy: 0 };
        return;
      }
      this.looks.set(id, [x, y]);
      if (this.looks.size === 2) {
        const [a, b] = [...this.looks.values()];
        this.pz = Math.hypot(a[0] - b[0], a[1] - b[1]);
      }
      return;
    }
    const s = this.stick;
    if (type === 'up') {
      if (s && s.id === id) this.stick = null;
      this.looks.delete(id);
      return;
    }
    if (s && s.id === id) {
      const R = 52,
        d = Math.hypot(x - s.x, y - s.y),
        k = d > R ? R / d : 1;
      if (d > R * 1.5) {
        s.x += (x - s.x) * (1 - (R * 1.5) / d);
        s.y += (y - s.y) * (1 - (R * 1.5) / d);
      }
      s.dx = ((x - s.x) * k) / R;
      s.dy = ((y - s.y) * k) / R;
      return;
    }
    const o = this.looks.get(id);
    if (!o) return;
    this.looks.set(id, [x, y]);
    if (this.looks.size === 2) {
      const [a, b] = [...this.looks.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (this.pz) this.pinch(this.pz / d);
      this.pz = d;
      return;
    }
    this.yaw -= (x - o[0]) * 0.007;
    this.pit = clamp(this.pit + (y - o[1]) * 0.005, -0.35, 1.35);
    this.lookT = NOW;
  },
  pinch(k) {
    this.dist = clamp(this.dist * k, 3, 26);
  },
  key(k) {
    const l = k.toLowerCase();
    this.touch = false;
    if (l === 'e' || l === 'enter') this.act();
    else if (l === 'q') this.goDown();
    else if (l === 'escape') this.pickWho ? (this.pickWho = false) : this.exit();
    else if (l === 'c') this.pickWho = !this.pickWho;
    else if (l === ' ') {
      if (!this.keys.has(' ')) this.jump();
      this.keys.add(' ');
    } else this.keys.add(l);
  },
  keyUp(k) {
    this.keys.delete(k.toLowerCase());
  },
  jump() {
    if (this.ride) return this.hop();
    if (this.lift || this.jumps >= 2) return;
    if (this.stuck) this.stuck.jumps++;
    this.v.y = this.jumps ? 10.5 : 11.5;
    this.jumps++;
    this.air = Math.max(this.air, 0.2);
    this.y0 = null;
    SND.lift();
    buzz(8);
    if (this.jumps === 2) {
      const s = project(this.p.x, this.p.y, this.p.z);
      sparks(s[0], s[1], 10, ['#fff', GOLD], 120);
      SND.relay(2);
    }
  },
  exit() {
    go('build', {});
  },
  // the ways out, top right: beside each other on a wide screen, one over the other on a phone, clear of the tip that comes below
  ways() {
    topRight();
    const x = W - PAD() - 44 - 122,
      h = wide ? 44 : 30;
    button('exit', 'Free building', x, wide ? 12 : 10, 114, h, () => this.exit(), { size: 17 });
    button('shelfgo', 'Kit shelf', wide ? x - 104 : x, wide ? 12 : 45, wide ? 96 : 114, h, () => go('shelf'), { size: 17 });
  },
  // the one button that does whatever makes sense here
  around() {
    const p = this.p;
    if (this.lift) return null;
    if (this.ride) return this.beastAct();
    {
      const l = SET.lever;
      if (l && Math.hypot(p.x - l.at[0], p.z - l.at[2]) < 2.6 && Math.abs(p.y - l.at[1]) < 2)
        return { label: l.say[this.open], fn: () => this.pull() };
    }
    {
      const F = SET.lifts || [],
        i = F.findIndex(f => Math.hypot(p.x - f[0], p.z - f[2]) < 1.5 && Math.abs(f[1] - p.y) < 1);
      if (i >= 0) {
        const n = (i + 1) % F.length,
          to = k => () => {
            const f = F[k];
            this.lift = { to: f, from: p.toArray(), t: 0, d: 0.6 + Math.abs(f[1] - p.y) / 14 };
            SND.motor(0.03, 240);
            SND.relay(k);
          };
        return { label: n ? 'Lift up' : 'Lift down', fn: to(n), down: n && i ? to(i - 1) : null };
      }
    }
    let near = null,
      m = 3.4;
    for (const l of B.loose)
      if (l.fig && l !== this.me) {
        const d = Math.hypot(l.x - p.x, l.z - p.z, (l.y - p.y) * 0.7);
        if (d < m) {
          m = d;
          near = l;
        }
      }
    if (near && !this.onBeast) return { label: 'Talk', npc: near, fn: () => this.talk(near) };
    if (this.legs) {
      const a = this.beastAct();
      if (a) return a;
    } else if (B.beast && Math.hypot(B.beast.x - p.x, B.beast.z - p.z) < SET.beast.r + 2 && Math.abs(B.beast.y - p.y) < 6)
      return { label: SET.words.poke || 'Poke it', fn: () => this.sting() };
    return {
      label: 'Wave',
      fn: () => {
        this.wave = NOW;
        SND.who(this.who);
      }
    };
  },
  act() {
    const a = this.around();
    a && a.fn();
  },
  goDown() {
    const a = this.around();
    a && a.down && a.down();
  },
  talk(l) {
    const L = SET.chat[l.fig],
      n = (this.seen[l.fig] = ((this.seen[l.fig] ?? -1) + 1) % L.length);
    this.bub = { l, s: sayName(L[n]), t: NOW };
    SND.who(l.fig);
    say(`${FIGS[l.fig]}: ${this.bub.s}`);
  },
  sting() {
    const b = B.beast,
      p = this.p;
    this.stung = NOW;
    B.mv.hit = 1;
    SND[SET.words.beastSnd]();
    buzz([30, 30, 120]);
    const a = Math.atan2(p.x - b.x, p.z - b.z);
    this.v.set(Math.sin(a) * 15, 11, Math.cos(a) * 15);
    this.jumps = 1;
    this.air = 0.2;
    this.push = NOW;
    this.tell(SET.beast.bite);
  },
  tell(s) {
    if (!this.touch && wide) s = s.replace(/our (left )?thumb steers/, 'our arrow keys steer');
    this.msg = s;
    this.msgT = NOW;
    say(s);
  },
  /* ---- one frame of running ---- */
  step(dt) {
    const p = this.p,
      v = this.v,
      K = this.keys,
      w = this.w;
    let mx = 0,
      my = 0;
    if (this.stick) {
      mx = this.stick.dx;
      my = -this.stick.dy;
    }
    if (K.has('a') || K.has('arrowleft')) mx -= 1;
    if (K.has('d') || K.has('arrowright')) mx += 1;
    if (K.has('w') || K.has('arrowup')) my += 1;
    if (K.has('s') || K.has('arrowdown')) my -= 1;
    let q = Math.hypot(mx, my);
    if (q > 1) {
      mx /= q;
      my /= q;
      q = 1;
    }
    if (q < 0.12) q = mx = my = 0;
    if (this.legs) this.roam(dt);
    this.swing(dt);
    if (this.lift) {
      const L = this.lift;
      L.t += dt;
      const k = ease(L.t / L.d);
      p.set(
        lerp(L.from[0], L.to[0], k),
        lerp(L.from[1], L.to[1], k) + (L.up || 0) * Math.sin(Math.PI * k),
        lerp(L.from[2], L.to[2], k)
      );
      v.set(0, 0, 0);
      this.sp = 0;
      if (L.seat) L.to = this.seat();
      if (L.t >= L.d) {
        this.lift = null;
        if (L.then) {
          L.then();
          return;
        }
        this.stuck = null;
        this.air = this.jumps = 0;
        SND.motor(0);
        SND.link();
      }
      return;
    }
    const s = Math.sin(this.yaw),
      c = Math.cos(this.yaw),
      dx = -s * my + c * mx,
      dz = -c * my - s * mx,
      top = 8.4,
      pushed = this.push && NOW - this.push < 0.5,
      k = 1 - Math.exp(-dt * (this.air ? 5 : 14));
    if (this.ride) return this.drive(dt, dx, dz, q);
    if (!pushed) {
      v.x = lerp(v.x, dx * top, k);
      v.z = lerp(v.z, dz * top, k);
    }
    if (q) {
      let d = Math.atan2(dx, dz) - this.h;
      d = ((((d + Math.PI) % 6.2832) + 6.2832) % 6.2832) - Math.PI;
      this.h += d * (1 - Math.exp(-dt * 13));
      if (!this.looks.size && (!this.lookT || NOW - this.lookT > 0.6)) this.yaw -= mx * dt * (this.touch ? 1.5 : 1.1);
      this.idle = 0;
    } else this.idle += dt;
    this.sp = Math.hypot(v.x, v.z);
    const open = this.gate > 0.5,
      L = Math.hypot(v.x, v.z) * dt,
      n = Math.max(1, Math.ceil(L / 0.14));
    const go1 = (x, z) => {
        const a = p.x,
          b = p.z;
        p.x += x;
        p.z += z;
        if (!this.shove(p, p.y) && (lid || !this.lid(p))) return true;
        if (!tight || this.through(a, p.y, b, p.x, p.z)) {
          p.x = a;
          p.z = b;
        }
        return false;
      },
      tight = !this.fits(p.x, p.y, p.z),
      lid = this.lid(p);
    for (let i = 0; i < n; i++) {
      const x = (v.x * dt) / n,
        z = (v.z * dt) / n;
      go1(x, z) || tight || go1(x, 0) || go1(0, z);
      for (const l of B.loose)
        if (l.fig && l !== this.me && Math.abs(l.y - p.y) < 2) {
          const ex = p.x - l.x,
            ez = p.z - l.z,
            d = Math.hypot(ex, ez);
          if (d < 1.15 && d > 0.01) {
            const a = p.x,
              b = p.z;
            const m = Math.min(1.15 - d, 0.14);
            p.x += (ex / d) * m;
            p.z += (ez / d) * m;
            if (!tight && !this.fits(p.x, p.y, p.z)) {
              p.x = a;
              p.z = b;
            }
          }
        }
    }
    v.y -= 30 * dt;
    const y1 = p.y + v.y * dt;
    if (v.y > 0) {
      const up = w.ray(QP.set(p.x, p.y + 1.2, p.z).clone(), V3(0, 1, 0), 1.6 + v.y * dt, 0, open);
      if (up < 1.25 + v.y * dt || (!tight && !this.fits(p.x, y1, p.z))) v.y = 0;
      else p.y = y1;
      const f = this.ground(p.x, p.z, p.y + 0.62);
      if (f > p.y && (tight || (lid ? this.fits(p.x, f, p.z) : this.room(p.x, f, p.z)))) {
        p.y = f;
        if (w.ny < 0.9) {
          v.y = 0;
          this.air = this.jumps = 0;
        }
      }
    } else {
      const reach = 0.62;
      let f = this.ground(p.x, p.z, p.y + reach);
      if (!tight && f > p.y + 0.04 && !(lid ? this.fits(p.x, f, p.z) : this.room(p.x, f, p.z)))
        f = this.ground(p.x, p.z, p.y + 0.02);
      this.onHot = w.hot && f >= y1 - 0.05;
      if (f < y1 - 0.05)
        for (const [ex, ez] of [
          [0.32, 0],
          [-0.32, 0],
          [0, 0.32],
          [0, -0.32]
        ]) {
          const h = this.ground(p.x + ex, p.z + ez, p.y + reach);
          if (h > f && (tight || h < p.y + 0.04 || (lid ? this.fits(p.x, h, p.z) : this.room(p.x, h, p.z)))) f = h;
        }
      if (f >= y1 || (!this.air && f > p.y - 0.5)) {
        if (this.air > 0.35) {
          SND.brick(0.5, 1.6);
          const e = project(p.x, f, p.z);
          sparks(e[0], e[1], 6, ['#fff', ICE], 80);
          buzz(8);
        }
        p.y = f;
        v.y = 0;
        this.air = 0;
        this.jumps = 0;
        if (NOW - (this.safeT || 0) > 0.7 && p.y > -0.2 && !this.onBeast && !(w.top.g && this.swung) && !w.top.part) {
          this.safeT = NOW;
          this.safe.copy(p);
        }
      } else {
        p.y = y1;
        this.air += dt;
        if (this.jumps === 0 && this.air > 0.12) this.jumps = 1;
      }
    }
    this.watch(dt, q);
    if (this.onHot && !this.air) {
      v.y = 12;
      this.jumps = 1;
      this.air = 0.2;
      this.push = NOW;
      SND.unclick(1);
      buzz(30);
      const e = project(p.x, p.y, p.z);
      sparks(e[0], e[1], 14, [GOLD, RED, '#ff8a3c'], 160);
      if (NOW - (this.hotT || -9) > 6) this.tell('Hot. Hot. Hot. The floor really is lava.');
      this.hotT = NOW;
    }
    if (p.y < -14) {
      p.copy(this.safe).y += 4;
      v.set(0, 0, 0);
      SND.nope();
      this.tell('That was the edge of the workbench. I have put you back. You are welcome.');
    }
    if (!this.air && this.sp > 1) {
      const o = this.walk;
      this.walk += this.sp * dt * 1.5;
      if (Math.floor(o / Math.PI) !== Math.floor(this.walk / Math.PI)) SND.brick(0.1 + Math.random() * 0.06, 0.7);
    }
  },
  draw() {
    const p = this.p,
      m = B.mv;
    const tj = tapped.has('jump'),
      ta = tapped.has('act'),
      td = tapped.has('liftdown');
    tapped.clear();
    if (!held.liftdown) this.heldD = false;
    if (td || (held.liftdown && !this.heldD)) {
      this.heldD = !!held.liftdown;
      this.goDown();
    }
    if (this.held && !held.jump) this.held = false;
    if (tj || (held.jump && !this.held)) {
      this.held = !!held.jump;
      this.touch = true;
      this.jump();
    }
    if (!held.act) this.heldA = false;
    if (ta || (held.act && !this.heldA)) {
      this.heldA = !!held.act;
      this.act();
    }
    for (let t = DT; t > 1e-5; t -= 0.02) this.step(Math.min(t, 0.02));
    {
      const q = SET.shut,
        b = q && q.box;
      if (
        b &&
        !this.swung &&
        !this.lift &&
        p.x > b[0] &&
        p.y > b[1] &&
        p.z > b[2] &&
        p.x < b[3] &&
        p.y < b[4] &&
        p.z < b[5] &&
        NOW - (this.shutT || -99) > 12
      ) {
        this.shutT = NOW;
        this.tell(q.say);
      }
    }
    const g = SET.gate;
    if (g) {
      const near =
        (g.swing && this.swung > 0) ||
        (!this.swung && Math.hypot(p.x - g.at[0], p.z - g.at[1]) < g.r && Math.abs(p.y - g.at[2]) < 5);
      const o = this.gate;
      this.gate = clamp(this.gate + (near ? DT : -DT) * 1.8);
      if (near && o === 0) SND.gate();
      const HG = this.halves(this.swung);
      this.doors.forEach(d => {
        d.o.matrix.makeRotationY((d.p.r * Math.PI) / 2).setPosition(d.p.x, d.p.y - ease(this.gate) * g.drop, d.p.z);
        if (d.p.g) d.o.matrix.premultiply(HG[d.p.g]);
        d.o.matrixWorldNeedsUpdate = true;
        d.o.visible = this.gate < 0.99;
      });
    }
    if (this.lever)
      this.lever.u.uG.value[1].copy(
        pivot(SET.lever.at[0], SET.lever.at[1] + 1.35, SET.lever.at[2], lerp(-0.6, 0.6, ease(this.swung)), 0, 0)
      );
    for (const l of B.loose)
      if (l.fig && l !== this.me) {
        const d = Math.hypot(l.x - p.x, l.z - p.z),
          close = d < 5 && Math.abs(l.y - p.y) < 3;
        if (close) {
          if (l.r0 == null) l.r0 = l.r;
          let a = Math.atan2(p.x - l.x, p.z - l.z) / (Math.PI / 4);
          a += 8 * Math.round((l.rv - a) / 8);
          l.r = lerp(l.rv, a, 0.35);
          if (d < 3 && !this.seen['hi' + l.fig] && !(this.bub && this.bub.l !== l) /* nobody talks over somebody else */) {
            this.seen['hi' + l.fig] = 1;
            if (!this.bub) this.talk(l);
          }
        } else {
          if (l.r0 != null) {
            l.r = l.r0;
            l.r0 = null;
          }
          if (d > 8) this.seen['hi' + l.fig] = 0;
        }
      }
    if (B.beast) {
      const b = B.beast,
        d = Math.hypot(b.x - p.x, b.z - p.z);
      if (
        (this.legs
          ? !this.lift && this.gap(p, b.x, b.z, b.hd) < 0.95 && (p.x - b.x) * Math.sin(b.hd) + (p.z - b.z) * Math.cos(b.hd) > 7
          : d < SET.beast.r * 0.72) &&
        !this.onBeast &&
        Math.abs(b.y - p.y) < 1.6 &&
        NOW - this.stung > 5
      )
        this.sting();
    }
    m.wake = 1;
    m.hit = Math.max(0, m.hit - DT * 1.8);
    moves(
      kit.u,
      {
        ...m,
        open: ease(this.swung),
        calm: 0.25,
        lean: ((this.far || 0) / 7) * 1.25,
        hit: m.hit > 0 ? Math.sin(m.hit * Math.PI) : 0
      },
      B.beast && B.beastMat(true)
    );
    if (this.legs) this.legsDraw();
    B.freeDraw();
    // cogs
    this.cogs.begin();
    this.spots.forEach((s, i) => {
      if (SAVE.cogs.includes(i)) {
        const r = QUEST.rack(i);
        if (r) this.cogs.add(...r);
        return;
      }
      if (this.touches(s)) {
        SAVE.cogs.push(i);
        store();
        const q = project(...s);
        sparks(q[0], q[1], 26, ['#fff', GOLD, GOLD], 240);
        SND.step(SAVE.cogs.length);
        buzz(20);
        QUEST.found(SAVE.cogs.length, this.spots.length);
        return;
      }
      this.cogs.add(s[0], s[1] + Math.sin(NOW * 2 + i) * 0.15, s[2], 1.15, QT.setFromEuler(EU.set(0, NOW * 2 + i, 0)), 0, 0.25);
    });
    this.cogs.end();
    this.hint();
    // the runner
    const ck = (this.ck = lerp(this.ck || 0, this.carry ? 1 : 0, 1 - Math.exp(-DT * 12))),
      ak = (this.ak = lerp(this.ak || 0, this.air > 0.08 && !this.carry ? 1 : 0, 1 - Math.exp(-DT * 16))),
      u = this.o.u.uG.value,
      a = Math.sin(this.walk) * clamp(this.sp / 6),
      air = this.air > 0.08,
      wt = this.wave ? NOW - this.wave : 9,
      wk = air ? 0 : ease(wt / 0.3) * ease((2.3 - wt) / 0.4),
      wv = waving(wt).map(v => v * wk),
      bob = air
        ? 0
        : Math.abs(Math.sin(this.walk)) * 0.12 * clamp(this.sp / 6) + (this.sp < 0.5 ? Math.sin(NOW * 2.4) * 0.015 : 0);
    u[0].makeTranslation(0, 0.1 + bob, 0).multiply(M4().makeRotationX(clamp(this.sp / 8) * 0.14));
    const L = (i, ...q) => u[i].copy(u[0]).multiply(pivot(...q));
    L(
      1,
      -0.45,
      1.38,
      0,
      lerp(lerp(a * 1.1 * (1 - wk), -2.4, ak), -1.45, ck),
      wv[2] * (1 - ck),
      lerp(lerp(wv[0], -0.4, ak), 0.5, ck)
    );
    L(2, 0.45, 1.38, 0, lerp(lerp(-a * 1.1, -2.4, ak), -1.45, ck), 0, lerp(0.4 * ak, -0.5, ck));
    u[6].copy(u[2]).multiply(pivot(...HAND, lerp(2.1 * ak, 1.45, ck), 0, 0));
    /* gear stays the right way up */ L(3, -0.32, 0.75, 0, air ? 0.5 : -a * 0.95, 0, 0);
    L(4, 0.32, 0.75, 0, air ? -0.35 : a * 0.95, 0, 0);
    L(5, 0, 1.6, 0, 0, this.idle > 4 ? Math.sin(NOW * 0.8) * 0.6 : 0, 0);
    this.o.matrix.makeRotationY(this.h).setPosition(p.x, p.y, p.z);
    this.o.matrixWorldNeedsUpdate = true;
    this.lens();
    AREAS.front();
    const [c1, c2, au, gr = 0.12] = AREAS.sky();
    sky(c1, c2, au, gr, AREAS.horizon());
    R3.render(main3, cam);
  },
  /* ---- the camera. It stays behind him and eases, never jumps. What stands between the two of them turns see-through (cut() in the engine), so it hardly has to come closer, and he never disappears ---- */
  lens() {
    const p = this.p,
      on = this.ride || this.fairRide || this.seaIn,
      C =
        this.camS && Math.hypot(p.x - this.camS.x, p.y - this.camS.y, p.z - this.camS.z) < 5 && NOW - this.camS.t < 0.5
          ? this.camS
          : null,
      S = (this.camS = C || { up: 0, w: 0, vd: 0, vu: 0, vw: 0, vr: 0, probe: 0, D: 9, U: 0, WT: 0, roof: 99 }),
      k = r => 1 - Math.exp(-DT * r);
    S.x = p.x;
    S.y = p.y;
    S.z = p.z;
    S.t = NOW;
    // a spring without the bounce: [value, speed] towards a goal in about T seconds
    const ease2 = (v, s, to, T) => {
      const o = 2 / T,
        x = o * DT,
        e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x),
        c = v - to,
        q = (s + o * c) * DT;
      return [to + (c + q) * e, (s - o * q) * e];
    };
    this.cy = C && Math.abs(this.cy - p.y - 2.1) < 6 ? lerp(this.cy, p.y + 2.1, k(9)) : p.y + 2.1;
    this.far = lerp(this.far || 0, this.ride ? 7 : QUEST.far(), k(3));
    const far = (this.dist + this.far) * (wide ? 1 : 1.12),
      least = Math.min(far, on ? 7 : 5.4),
      at = V3(p.x, this.cy, p.z),
      dir = (yaw, pit) => V3(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)),
      ray = (o, d, m) => this.w.ray(o, d, m, 1, false);
    // looks around fifteen times a second. The easing hides that, and a slow machine is glad of it
    if (!C || (S.probe -= DT) <= 0) {
      S.probe = 0.066;
      const o = V3(p.x, p.y + 1.2, p.z),
        top = V3(0, 1, 0);
      let roof = ray(o, top, 12);
      if (roof < 12) {
        const b = dir(this.yaw, 0),
          f = Math.min(1.8, ray(o, b, 2.4) - 0.6);
        if (f > 0.3) roof = Math.max(roof, ray(o.addScaledVector(b, f), top, 12));
      }
      S.R = roof < 12 ? p.y + 1.2 + roof : 0; // under one beam is not under a roof
      const eye = V3(p.x, S.R ? Math.min(at.y, S.R - 0.3) : at.y, p.z),
        tilt = S.R ? Math.min(this.pit, Math.asin(clamp((S.R - 0.6 - eye.y) / Math.max(4, this.cd || 9), -0.2, 1))) : this.pit,
        free = u => ray(eye, dir(this.yaw, tilt + u), far + 0.4);
      let U = 0,
        d = free(0);
      if (!on && !S.R && d < far) {
        let best = d + (S.U ? 0 : 0.8);
        for (const u of [0.25, 0.5, 0.75]) {
          if (tilt + u > 1.25) break;
          const q = free(u),
            s = q - u * 4.5 + (S.U === u ? 0.8 : 0);
          if (s > best) {
            best = s;
            U = u;
            d = q;
          }
        }
      }
      S.U = U; // look over it from higher up, if that helps
      const T = tilt + S.up,
        L = [
          ray(eye, dir(this.yaw, T), far + 0.4),
          ray(eye, dir(this.yaw + 0.24, T), far + 0.4),
          ray(eye, dir(this.yaw - 0.24, T), far + 0.4),
          ray(eye, dir(this.yaw, T + 0.16), far + 0.4)
        ],
        thin = L[1] >= far && L[2] >= far;
      S.D = thin && d < far ? far : Math.max(least, Math.min(far, d - 0.4));
      /* a post or a pillar is no reason to come closer */ const near = (C ? this.cd : S.D) + 0.15;
      S.WT = L.filter(l => l < near).length / 4;
      S.look = true;
    }
    if (!C) {
      this.cd = S.D;
      S.up = S.U;
      S.w = S.WT;
      this.low = null;
    }
    if (this.cd == null) this.cd = S.D;
    [this.cd, S.vd] = ease2(this.cd, S.vd, Math.min(S.D, far), S.D < this.cd ? 0.3 : 0.7);
    [S.up, S.vu] = ease2(S.up, S.vu, S.U, 0.55);
    [S.w, S.vw] = ease2(S.w, S.vw, S.WT, S.WT > S.w ? 0.16 : 0.4);
    // under a ceiling it stays under the ceiling
    const high = S.R ? S.R : p.y + 16;
    if (!C) S.roof = high;
    [S.roof, S.vr] = ease2(Math.min(S.roof, p.y + 16), S.vr, high, high < S.roof ? 0.45 : 0.8);
    at.y = Math.min(at.y, S.roof - 0.3);
    const pit = Math.min(this.pit + S.up, Math.asin(clamp((S.roof - 0.6 - at.y) / this.cd, -0.2, 1)));
    cam.clearViewOffset();
    cam.fov = wide ? 54 : 68;
    cam.aspect = W / H;
    cam.near = 0.12;
    cam.far = 420;
    cam.position.copy(at).addScaledVector(dir(this.yaw, pit), this.cd);
    if (cam.position.y < 0.15 && Math.abs(cam.position.x) < bench.R && Math.abs(cam.position.z) < bench.R) cam.position.y = 0.15;
    cam.up.set(0, 1, 0);
    cam.lookAt(at);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    CUT.at.value.set(p.x, p.y + 1.6, p.z);
    {
      const e = cam.position,
        a = CUT.a.value.copy(CUT.at.value).sub(e),
        D = (CUT.d.value = a.length()),
        F = Math.max(1e-4, Math.hypot(a.x, a.z)),
        hx = a.x / F,
        hz = a.z / F;
      a.multiplyScalar(1 / D);
      CUT.h.value.set(hx, hz, p.x * hx + p.z * hz, F);
    }
    CUT.k.value.set(1, lerp(2.3, 16, S.w * S.w), p.y + 0.35, on ? 4.6 : 0.3);
    CUT.own.value.copy(CUT.k.value);
    if (this.railOnBoard) CUT.k.value.w = 1.3;
    /* the tunnel is close, the train he sits in stays whole, and so does everybody on it */ if (this.rail)
      for (const l of B.loose)
        if (l.fig && l !== this.me) {
          const c = this.rail.crew.some(q => q.l === l) ? CUT.own : CUT.k;
          for (const o of [l, B.worn(l.fig, 'hat'), B.worn(l.fig, 'gear')]) if (o) o.o.u.uCutK = c;
        }
    CUT.w.value = S.w;
    this.o.visible = true;
    if (S.look) {
      S.look = false;
      const q = S.w > 0.01 || S.WT > 0;
      S.on = q
        ? 5 | this.between(cam.position, CUT.at.value, p.y + 0.35, 16, 2)
        : this.between(cam.position, CUT.at.value, p.y + 0.35, 2.5, 7);
    }
    if (!C) this.cutAll(7);
    else if (NOW - this.t0 > 0.3)
      this.cutAll(S.on); /* the first pictures use it whatever stands there, so that it is ready when it's needed */
    for (const l of B.loose)
      if (l.fig && l !== this.me) {
        const s = Math.hypot(l.x - cam.position.x, l.y + 1.6 - cam.position.y, l.z - cam.position.z) > 1.3;
        for (const o of [l, B.worn(l.fig, 'hat'), B.worn(l.fig, 'gear')]) if (o) o.o.visible = s;
      }
  }, // nobody stands in front of the lens
  // on: 1 the set, 2 the bench with its toys, 4 everything that moves about
  cutAll(on) {
    for (const o of main3.children)
      if (o.cut && o !== this.o && !(this.cogs && o === this.cogs.o) && o !== this.seaCone && o.visible)
        o.cut(on & (o === kit ? 1 : o === this.floor ? 2 : 4));
  },
  // could anything stand between the lens and him, or right in front of the lens? Looks at the box round every piece, a bit too generously, never too strictly
  between(eye, him, foot, R, ask) {
    const dx = him.x - eye.x,
      dy = him.y - eye.y,
      dz = him.z - eye.z,
      D = Math.hypot(dx, dy, dz),
      F = Math.max(0.01, Math.hypot(dx, dz)),
      hx = dx / F,
      hz = dz / F,
      pts = [];
    for (let i = 1; i <= 10; i++) {
      const k = i / 10;
      pts.push([eye.x + dx * k, eye.y + dy * k, eye.z + dz * k, 0.9 + R * k]);
    }
    const near = (b, x, y, z, r) => {
      const u = Math.max(b[0] - x, 0, x - b[3]),
        v = Math.max(b[1] - y, 0, y - b[4]),
        w = Math.max(b[2] - z, 0, z - b[5]);
      return u * u + v * v + w * w < r * r;
    };
    const hit = b => {
        if (b[4] < foot) return false;
        if (near(b, eye.x, eye.y, eye.z, 2)) return true;
        const c = ((b[0] + b[3]) / 2 - eye.x) * hx + ((b[2] + b[5]) / 2 - eye.z) * hz,
          e = ((b[3] - b[0]) / 2) * Math.abs(hx) + ((b[5] - b[2]) / 2) * Math.abs(hz);
        if (c - e > F + 0.5 && ((c - e) * F) / D + ((dy < 0 ? b[4] : b[1]) * dy) / D - (eye.y * dy) / D > D - 0.5) return false;
        /* beside or behind him */ if (b[4] < eye.y && eye.y - ((eye.y - b[4]) * F) / clamp(c + e, 0.5, F) < foot - 1)
          return false;
        /* he shows above it */ for (const q of pts) if (near(b, ...q)) return true;
        return false;
      },
      ball = (x, y, z, r) => hit([x - r, y - r, z - r, x + r, y + r, z + r]);
    let on = 0;
    const b = B.beast;
    if (ask & 5) {
      if (
        this.ride ||
        this.fairRide ||
        this.seaIn ||
        this.swung ||
        (typeof SHIP !== 'undefined' && SHIP.on) ||
        (b && ball(b.x, b.yv + 3, b.z, SET.beast.r + 4))
      )
        on = 5;
      for (const l of B.loose) if (!(on & 4) && l !== this.me && l.o.visible && ball(l.x, l.y + 1.6, l.z, 2)) on |= 4;
      for (const c of this.raceCars || []) if (ball(c.x, c.y + 1, c.z, 3.5)) on |= 4;
      if (this.rail) for (const c of this.rail.cars) if (ball(c.x, c.y + 2, c.z, 5)) on |= 4;
      if (this.seaShoal) on |= 4;
      /* fish and bubbles go where they like, so in the lab whatever moves always uses it */ for (const c of [
        this.seaSub,
        this.seaPet
      ])
        if (c && ball(c.x, c.y + 2, c.z, 7)) on |= 4;
    }
    const X = (this.boxes = this.boxes && this.boxes.of === this.w ? this.boxes : this.boxUp());
    if (ask & 1 && !(on & 1) && X.some(hit)) on |= 5;
    if (ask & 2 && X.bench.some(hit)) on |= 2;
    return on;
  },
  // still pieces as they stand; whatever swings, turns or flies counts everywhere near; and the toys on the bench, two studs at a time
  boxUp() {
    const X = [];
    X.of = this.w;
    /* X: the set, X.bench: the toys */ const legs = SET.beast ? SET.beast.groups : [];
    for (const p of KIT) {
      if (B.beast && legs.includes(p.g)) continue;
      const b = local(p).box,
        a = (p.r * Math.PI) / 2,
        c = Math.abs(Math.cos(a)),
        s = Math.abs(Math.sin(a)),
        cx = (b.min.x + b.max.x) / 2,
        cz = (b.min.z + b.max.z) / 2,
        hx = (b.max.x - b.min.x) / 2,
        hz = (b.max.z - b.min.z) / 2,
        x = p.x + cx * Math.cos(a) + cz * Math.sin(a),
        z = p.z + cz * Math.cos(a) - cx * Math.sin(a),
        w = hx * c + hz * s,
        d = hz * c + hx * s,
        m = p.g > 2 || (p.g && SET.fair) ? 6 : p.g ? 3 : 0;
      X.push([x - w - m, p.y + b.min.y - m, z - d - m, x + w + m, p.y + b.max.y + (p.g ? m + 4 : 0), z + d + m]);
    }
    const T = bench.g.p,
      G = new Map();
    for (let i = 0; i < T.length; i += 9) {
      const y1 = Math.max(T[i + 1], T[i + 4], T[i + 7]);
      if (y1 < 0.4) continue;
      const y0 = Math.min(T[i + 1], T[i + 4], T[i + 7]),
        x0 = Math.min(T[i], T[i + 3], T[i + 6]),
        x1 = Math.max(T[i], T[i + 3], T[i + 6]),
        z0 = Math.min(T[i + 2], T[i + 5], T[i + 8]),
        z1 = Math.max(T[i + 2], T[i + 5], T[i + 8]);
      for (let x = Math.floor(x0 / 4); x <= Math.floor(x1 / 4); x++)
        for (let z = Math.floor(z0 / 4); z <= Math.floor(z1 / 4); z++) {
          const k = x * 1000 + z,
            g = G.get(k);
          if (!g) G.set(k, [x * 4, y0, z * 4, x * 4 + 4, y1, z * 4 + 4]);
          else {
            g[1] = Math.min(g[1], y0);
            g[4] = Math.max(g[4], y1);
          }
        }
    }
    X.bench = [...G.values()];
    return X;
  },
  // one or two cogs left: a gold ring round each, or an arrow at the edge of the picture when it is somewhere else
  last() {
    const L = this.spots.map((s, i) => [s, i]).filter(([, i]) => !SAVE.cogs.includes(i));
    if (!L.length || L.length > 2) return;
    const p = this.p;
    if (this.lastOf !== SET.id + L.length) {
      this.lastOf = SET.id + L.length;
      if (NOW - this.t0 > 2) {
        this.tell(
          L.length > 1
            ? 'Two cogs left. The gold arrows know where they are. I should have thought of arrows sooner.'
            : 'One cog left. Follow the gold arrow.'
        );
      }
    }
    const put = [];
    for (const [s] of L) {
      const v = V3(...s).applyMatrix4(cam.matrixWorldInverse),
        d = Math.hypot(s[0] - p.x, s[1] - p.y - 1.6, s[2] - p.z),
        T = Math.tan((cam.fov * Math.PI) / 360),
        ex = W / 2 - 34,
        box = this.tipEnd && this.tipEnd[0] > NOW - DT * 1.5 ? this.tipEnd[1] + 32 : 0,
        top = Math.max(box, this.pickWho ? 260 : 178),
        low = H - (wide ? 126 : 230),
        my = (top + low) / 2,
        ey = (low - top) / 2;
      let x = v.x / (T * cam.aspect),
        y = -v.y / T;
      const z = Math.max(0.01, Math.abs(v.z)),
        back = v.z > -0.1;
      x = ((x / z) * W) / 2;
      y = ((y / z) * H) / 2 + H / 2 - my;
      if (back) {
        y = Math.abs(y) + ey;
      }
      const k = Math.max(Math.abs(x) / ex, Math.abs(y) / ey),
        out = back || k > 1;
      if (out) {
        x /= k;
        y /= k;
      }
      const beat = 1 + Math.sin(NOW * 4) * 0.08;
      let X = W / 2 + x,
        Y = my + y;
      const r = clamp(260 / d, 13, 44),
        over = (x0, y0, x1, y1) => {
          for (const b of BTN.values()) {
            const q = b.at;
            if (q && b.seen > NOW - DT * 1.5 && x0 < q[0] + q[2] && x1 > q[0] && y0 < q[1] + q[3] && y1 > q[1]) return q;
          }
        };
      if (!out) {
        if (!over(X - r, Y - r, X + r, Y + r + 24)) {
          ring(X, Y, r * beat, GOLD, 3, 0, 6.3, 0.95);
          if (d > 4) text(`${Math.round(d)}`, X, Y + r + 20, 17, { al: 'center', w: 700, c: '#fff' });
        }
        continue;
      }
      // an arrow stays off the buttons: it moves in towards the middle until it is clear of them
      // and two that point the same way go one below the other
      for (let i = 0; i < 9; i++) {
        const q = over(X - 30, Y - 30, X + 30, Y + 50),
          o = put.find(([a, b]) => Math.abs(X - a) < 52 && Math.abs(Y - b) < 79);
        if (q) X = X > W / 2 ? q[0] - 31 : q[0] + q[2] + 31;
        else if (o) Y = o[1] + (o[1] + 80 > low ? -80 : 80);
        else break;
      }
      put.push([X, Y]);
      G2.save();
      G2.translate(X, Y);
      G2.rotate(Math.atan2(y, x));
      G2.scale(beat, beat);
      G2.beginPath();
      [
        [24, 0],
        [3, -17],
        [3, -6],
        [-22, -6],
        [-22, 6],
        [3, 6],
        [3, 17]
      ].forEach(([a, b], i) => (i ? G2.lineTo(a, b) : G2.moveTo(a, b)));
      G2.closePath();
      G2.lineJoin = 'round';
      G2.strokeStyle = NAVY;
      G2.lineWidth = 6;
      G2.stroke();
      G2.fillStyle = GOLD;
      G2.fill();
      G2.restore();
      if (d > 4) {
        rect(X - 17, Y + 27, 34, 21, NAVY, 0.75);
        text(`${Math.round(d)}`, X, Y + 43, 17, { al: 'center', w: 700, c: '#fff' });
      }
    }
  },
  hint() {
    const p = this.p,
      H = (this.clue =
        this.clue && this.clue.set === SET.id && this.clue.t0 === this.t0
          ? this.clue
          : { set: SET.id, t0: this.t0, n: -1, at: NOW + 45, below: 0, told: {} }),
      n = SAVE.cogs.length;
    if (n !== H.n) {
      H.n = n;
      H.at = Math.max(H.at, NOW + 60);
    }
    if (
      this.ride ||
      this.fairRide ||
      this.seaIn ||
      this.lift ||
      this.bub ||
      this.pickWho ||
      (this.msg && NOW - this.msgT < 6) ||
      NOW - this.tip < 27
    )
      return;
    const m = SET.cogs.length;
    let best = null,
      d = 1e9,
      under = false;
    this.spots.forEach((s, i) => {
      const say = i < m ? (SET.clues || {})[i] : AREAS.clues()[i - m];
      if (!say || SAVE.cogs.includes(i)) return;
      const h = Math.hypot(s[0] - p.x, s[2] - p.z),
        u = h < 9 && s[1] > p.y + 2 && !(this.camS && this.camS.R),
        q = h + (H.told[i] || 0) * 60 - (u ? 30 : 0);
      if (q < d) {
        d = q;
        best = i;
        under = u;
      }
    });
    H.below = under && !H.told[best] ? H.below + DT : 0;
    if (best == null || !(H.below > 7 || NOW > H.at)) return;
    H.told[best] = (H.told[best] || 0) + 1;
    H.at = NOW + 75;
    H.below = 0;
    this.tell(best < m ? SET.clues[best] : AREAS.clues()[best - m]);
    this.msgT = NOW + 5;
  },
  // does he touch it? From his shoes to the top of his hat, and not through a wall or a floor
  touches(s) {
    const p = this.p,
      dx = s[0] - p.x,
      dz = s[2] - p.z,
      h = Math.hypot(dx, dz);
    if (h > 1.5) return false;
    const y = clamp(s[1], p.y + 0.5, p.y + 2.6),
      d = Math.hypot(h, s[1] - y);
    if (d > 1.5) return false;
    const o = V3(),
      q = V3();
    for (const a of [y, p.y + 1.6, p.y + 2.5, p.y + 0.6]) {
      o.set(p.x, a, p.z);
      q.set(dx, s[1] - a, dz);
      const l = q.length();
      if (l < 0.5 || this.w.ray(o, q.multiplyScalar(1 / l), l, 0, this.gate > 0.5) > l - 0.45) return true;
    }
    return false;
  },
  /* ---- words and buttons ---- */
  hud() {
    const pd = 14,
      n = SAVE.cogs.length;
    rect(pd + 40, 14, clamp(W - 246, 90, 190), 52, NAVY, 0.6);
    this.ways();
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
    text(FIGS[this.who], pd + bs + 10, 34, 22, { w: 700, max: clamp(W - 246, 90, 190) - 32 });
    dot(pd + bs + 17, 52, 7, GOLD);
    dot(pd + bs + 17, 52, 2.6, RED);
    text(`${n} of ${this.spots.length}`, pd + bs + 29, 59, 18, { c: ICE });
    this.last();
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
    const jb = wide ? 84 : 92,
      jx = W - pd - jb,
      jy = H - pd - jb - (wide ? 0 : 18),
      a = this.around();
    const round = (id, label, x, y, d, icon) => {
      dot(x + d / 2, y + d / 2, d / 2, held[id] ? RED : NAVY, 0.8);
      ring(x + d / 2, y + d / 2, d / 2, '#fff', 2, 0, 6.3, 0.9);
      text(label, x + d / 2, y + d / 2 + 7, 21, { al: 'center', w: 700, max: d - 14 });
      button(id, label, x, y, d, d, () => {}, { draw: false, quiet: true });
    };
    round('jump', 'Jump', jx, jy, jb);
    if (a) round('act', a.label, jx - 4 - 76, jy + jb - 70, 74);
    if (a && a.down) round('liftdown', 'Lift down', jx - 4 - 76, jy + jb - 70 - 82, 74);
    if ((this.touch !== false && !wide) || this.touch) {
      const s = this.stick,
        x = s ? s.x : 78,
        y = s ? s.y : H - 96;
      ring(x, y, 52, '#fff', 2, 0, 6.3, s ? 0.8 : 0.45);
      dot(x + (s ? s.dx * 52 : 0), y + (s ? s.dy * 52 : 0), 24, '#fff', s ? 0.85 : 0.4);
    }
    const t = NOW - this.tip,
      tip =
        this.msg && NOW - this.msgT < Math.max(5, this.msg.length * 0.055) /* time to read it */
          ? this.msg
          : t < 9
            ? this.touch || !wide
              ? 'Left thumb runs. Drag anywhere else to look around. Jump twice to go higher.'
              : 'W A S D or the arrow keys to run, Space to jump, E to talk. Drag to look around.'
            : t < 15
              ? QUEST.why() || `${this.spots.length} gold cogs are loose somewhere around here. I would like them back.`
              : t < 21 && this.lever
                ? SET.lever.tip || 'The lever with the red knob opens the whole front. I am very proud of the lever.'
                : t < 27 && this.legs
                  ? SET.beast.tip || 'The scorpion is tame. Climb on from the side and you can drive it. The front end stings.'
                  : '';
    if (tip) {
      const w = Math.min(440, W - 28),
        L = wrap(tip, w - 28, 18),
        h = L.length * 23 + 18,
        y = this.pickWho ? 210 : 80;
      this.tipEnd = [NOW, y + h];
      plate(wide ? (W - w) / 2 : 14, y, w, h, '#0b2f7e', 0.9, 10);
      L.forEach((l, i) => text(l, wide ? W / 2 : 14 + w / 2, y + 26 + i * 23, 18, { al: 'center' }));
    }
    if (
      this.bub &&
      (NOW - this.bub.t > Math.max(6.5, 2.5 + this.bub.s.length * 0.06) ||
        Math.hypot(this.bub.l.x - this.p.x, this.bub.l.z - this.p.z) > 9 ||
        Math.abs(this.bub.l.y - this.p.y) > 5)
    )
      this.bub = null;
    if (this.bub && !this.pickWho) {
      const { l, s } = this.bub,
        q = project(l.x, l.y + 4.1, l.z),
        w = Math.min(270, W - 40),
        L = wrap(s, w - 26, 18),
        h = L.length * 22 + 42;
      if (q[2] < 1) {
        const x = clamp(q[0] - w / 2, 10, W - w - 10),
          y = clamp(
            q[1] - h - 12,
            tip && (!wide || (x < W / 2 + 230 && x + w > W / 2 - 230)) ? this.tipEnd[1] + 8 : 76,
            Math.max(H - h - 200, 76)
          ),
          tx = clamp(q[0], x + 20, x + w - 20);
        this.bub.box = [x, y, w, h + 12];
        G2.fillStyle = '#fff';
        G2.beginPath();
        G2.roundRect ? G2.roundRect(x, y, w, h, 10) : G2.rect(x, y, w, h);
        G2.fill();
        G2.beginPath();
        G2.moveTo(tx - 9, y + h - 1);
        G2.lineTo(tx + 9, y + h - 1);
        G2.lineTo(tx, y + h + 12);
        G2.fill();
        text(FIGS[l.fig], x + 13, y + 24, 18, { w: 700, c: '#c2261c' });
        L.forEach((k, i) => text(k, x + 13, y + 46 + i * 22, 18, { c: NAVY }));
      }
    }
  }
});

beforeSet.push(() => RUN.strip());
