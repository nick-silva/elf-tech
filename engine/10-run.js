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
          if (r.intersectTriangle(TRI.a.fromArray(T, k), TRI.b.fromArray(T, k + 3), TRI.c.fromArray(T, k + 6), false, QC))
            best = Math.min(best, QC.distanceTo(o));
        }
    }
    return best;
  }
}
const TRI = new THREE.Triangle(),
  QP = V3(),
  QC = V3(),
  RAY = new THREE.Ray();
const bare = p => {
  const L = local(p);
  if (!L.q) {
    const g = new Geo();
    g.studs = () => g;
    g.noEdge = true;
    g.at();
    drawPiece(g, p);
    g.noEdge = true;
    L.q = g.p;
  }
  return L.q;
};

const RUN = (SC.play = { yaw: 0, pit: 0.3, dist: 9, keys: new Set(), p: V3(), v: V3() });
Object.assign(RUN, {
  enter(a = {}) {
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
    this.gate = 0;
    this.stung = -9;
    this.idle = 0;
    if (!this.floor) {
      this.floor = thing(bench.g, { uLA: 0.55, uFog: V3(...hex('#1450b8')), uFogN: 70, uFogF: 170 });
    }
    main3.add(this.floor);
    this.spots = [...SET.cogs, ...BENCHCOGS];
    SAVE.cogs = (Array.isArray(SAVE.cogs) ? SAVE.cogs : []).filter(i => i < this.spots.length);
    this.cogs = new Batch({ key: 'cog', t: 'cog', a: [], c: 'gold' }, this.spots.length, { uLA: 0.7 });
    main3.add(this.cogs.o);
    this.solid();
    this.be(FIGS[a.fig] ? a.fig : FIGS[SAVE.hero] ? SAVE.hero : Object.keys(FIGS)[0]);
    SND.hum(0.03);
    SND.music(true);
    say(`You are ${FIGS[this.who]}. Run, jump, look around.`);
  },
  leave() {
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
    this.doors.forEach(d => {
      main3.remove(d.o);
      d.o.free();
      hidePiece(d.p.i, false);
    });
    this.doors = [];
    B.loose.forEach(l => {
      l.o.visible = true;
    });
    B.leave();
    this.keys.clear();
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
    if (Math.abs(this.p.x) < ax && this.p.z > z0 && this.p.z < z1 && this.p.y > -0.3 && !this.lift) {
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
    if (this.o) {
      this.settle();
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
    g.grp = 2;
    if (gear) drawPiece(g, gear.pieces[0]);
    this.o = thing(g, { uLA: 0.6 });
    this.o.matrixAutoUpdate = false;
    main3.add(this.o);
    l.o.visible = false;
    if (hat) hat.o.visible = false;
    if (gear) gear.o.visible = false;
    this.me = l;
    this.p.set(l.x, Math.max(l.y, 0) + 0.05, l.z);
    this.v.set(0, 0, 0);
    this.safe = this.p.clone();
    const m = SET.view.mid;
    this.h = Math.atan2(m[0] - l.x, (SET.view.heart || 0) - l.z);
    if (Math.hypot(l.x, l.z - (SET.view.heart || 0)) < 9) this.h = 0;
    this.yaw = this.h + Math.PI;
    this.pit = 0.34;
    this.cd = 3;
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
      G = Array.from({ length: 8 }, M4);
    SET.moves(G, { open: 0, cap: 0, wake: 0, hit: 0 });
    if (B.beast) {
      const m = B.beastMat();
      for (const g of SET.beast.groups) G[g].premultiply(m);
    }
    const loose = new Set();
    B.loose.forEach(l => l.pieces.forEach(p => loose.add(p.i)));
    const gate = SET.gate;
    this.doors = [];
    for (const p of KIT) {
      if (loose.has(p.i) || DECOR.has(p.t) || /^fig|^hat|^gear/.test(p.t)) continue;
      const b = local(p).box,
        big =
          (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z) > 1.4 &&
          !['pole', 'trunk', 'leaves', 'post', 'shin', 'thigh', 'claw'].includes(p.t),
        door = gate && gate.types.includes(p.t);
      w.add(
        bare(p),
        G[p.g].clone().multiply(
          M4()
            .makeRotationY((p.r * Math.PI) / 2)
            .setPosition(p.x, p.y, p.z)
        ),
        (big ? 1 : 0) | (door ? 2 : 0) | (p.t === 'lava' ? 4 : 0)
      );
      if (door) {
        const o = pieceThing(p, { uLA: 0.55 });
        o.position.set(p.x, p.y, p.z);
        o.rotation.y = (p.r * Math.PI) / 2;
        main3.add(o);
        hidePiece(p.i, true);
        this.doors.push({ p, o });
      }
    }
    for (const l of B.loose) if (!l.fig && !l.item && !DECOR.has(l.pieces[0].t)) w.add(bare(l.pieces[0]), B.matOf(l), 0);
    w.add(bench.g.p, M4(), 1);
    this.w = w.seal();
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
    if (this.lift || this.jumps >= 2) return;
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
  // the one button that does whatever makes sense here
  around() {
    const p = this.p;
    if (this.lift) return null;
    {
      const F = SET.lifts || [],
        i = F.findIndex(f => Math.hypot(p.x - f[0], p.z - f[2]) < 1.5 && Math.abs(f[1] - p.y) < 1);
      if (i >= 0) {
        const n = (i + 1) % F.length,
          f = F[n];
        return {
          label: n ? 'Lift up' : 'Lift down',
          fn: () => {
            this.lift = { to: f, from: p.toArray(), t: 0, d: 0.6 + Math.abs(f[1] - p.y) / 14 };
            SND.motor(0.03, 240);
            SND.relay(n);
          }
        };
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
    if (near) return { label: 'Talk', npc: near, fn: () => this.talk(near) };
    if (B.beast && Math.hypot(B.beast.x - p.x, B.beast.z - p.z) < SET.beast.r + 2 && Math.abs(B.beast.y - p.y) < 6)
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
    if (this.lift) {
      const L = this.lift;
      L.t += dt;
      const k = ease(L.t / L.d);
      p.set(lerp(L.from[0], L.to[0], k), lerp(L.from[1], L.to[1], k), lerp(L.from[2], L.to[2], k));
      v.set(0, 0, 0);
      this.sp = 0;
      if (L.t >= L.d) {
        this.lift = null;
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
    for (let i = 0; i < n; i++) {
      p.x += (v.x * dt) / n;
      p.z += (v.z * dt) / n;
      for (let r = 0; r < 2; r++) {
        const a = w.push(p, p.y + 0.92, 0.42, open),
          b = w.push(p, p.y + 1.5, 0.38, open);
        if (!a && !b) break;
      }
      for (const l of B.loose)
        if (l.fig && l !== this.me && Math.abs(l.y - p.y) < 2) {
          const ex = p.x - l.x,
            ez = p.z - l.z,
            d = Math.hypot(ex, ez);
          if (d < 1.15 && d > 0.01) {
            p.x += (ex / d) * (1.15 - d);
            p.z += (ez / d) * (1.15 - d);
          }
        }
    }
    v.y -= 30 * dt;
    const y1 = p.y + v.y * dt;
    if (v.y > 0) {
      const up = w.ray(QP.set(p.x, p.y + 1.2, p.z).clone(), V3(0, 1, 0), 1.6 + v.y * dt, 0, open);
      if (up < 1.25 + v.y * dt) v.y = 0;
      else p.y = y1;
      const f = w.floor(p.x, p.z, p.y + 0.5, open);
      if (f > p.y) {
        p.y = f;
        if (w.ny < 0.9) {
          v.y = 0;
          this.air = this.jumps = 0;
        }
      }
    } else {
      const reach = this.air ? 0.3 : 0.62;
      let f = w.floor(p.x, p.z, p.y + reach, open);
      this.onHot = w.hot && f >= y1 - 0.05;
      if (f < y1 - 0.05)
        for (const [ex, ez] of [
          [0.32, 0],
          [-0.32, 0],
          [0, 0.32],
          [0, -0.32]
        ])
          f = Math.max(f, w.floor(p.x + ex, p.z + ez, p.y + reach, open));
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
        if (NOW - (this.safeT || 0) > 0.7 && p.y > -0.2) {
          this.safeT = NOW;
          this.safe.copy(p);
        }
      } else {
        p.y = y1;
        this.air += dt;
        if (this.jumps === 0 && this.air > 0.12) this.jumps = 1;
      }
    }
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
    if (this.held && !held.jump) this.held = false;
    if (held.jump && !this.held) {
      this.held = true;
      this.touch = true;
      this.jump();
    }
    if (held.act && !this.heldA) {
      this.heldA = true;
      this.act();
    }
    if (!held.act) this.heldA = false;
    for (let t = DT; t > 1e-5; t -= 0.02) this.step(Math.min(t, 0.02));
    const g = SET.gate;
    if (g) {
      const near = Math.hypot(p.x - g.at[0], p.z - g.at[1]) < g.r && Math.abs(p.y - g.at[2]) < 5;
      const o = this.gate;
      this.gate = clamp(this.gate + (near ? DT : -DT) * 1.8);
      if (near && o === 0) SND.stone();
      this.doors.forEach(d => {
        d.o.position.y = d.p.y - ease(this.gate) * g.drop;
        d.o.visible = this.gate < 0.99;
      });
    }
    for (const l of B.loose)
      if (l.fig && l !== this.me) {
        const d = Math.hypot(l.x - p.x, l.z - p.z),
          close = d < 5 && Math.abs(l.y - p.y) < 3;
        if (close) {
          if (l.r0 == null) l.r0 = l.r;
          let a = Math.atan2(p.x - l.x, p.z - l.z) / (Math.PI / 4);
          a += 8 * Math.round((l.rv - a) / 8);
          l.r = lerp(l.rv, a, 0.35);
          if (d < 3 && !this.seen['hi' + l.fig]) {
            this.seen['hi' + l.fig] = 1;
            this.talk(l);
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
      if (d < SET.beast.r * 0.72 && Math.abs(b.y - p.y) < 1.6 && NOW - this.stung > 5) this.sting();
    }
    m.wake = 1;
    m.hit = Math.max(0, m.hit - DT * 1.8);
    moves(kit.u, { ...m, hit: m.hit > 0 ? Math.sin(m.hit * Math.PI) : 0 }, B.beast && B.beastMat(true));
    B.freeDraw();
    // cogs
    this.cogs.begin();
    this.spots.forEach((s, i) => {
      if (SAVE.cogs.includes(i)) return;
      if (Math.hypot(s[0] - p.x, s[1] - 0.9 - p.y, s[2] - p.z) < 1.5) {
        SAVE.cogs.push(i);
        store();
        const q = project(...s);
        sparks(q[0], q[1], 26, ['#fff', GOLD, GOLD], 240);
        SND.step(SAVE.cogs.length);
        buzz(20);
        if (SAVE.cogs.length === this.spots.length) {
          SND.fanfare();
          this.tell('That is every cog in the place. The gearbox runs again, and so does the cocoa machine. Outstanding work.');
          for (let k = 0; k < 5; k++)
            setTimeout(() => sparks(W * Math.random(), H * 0.3 * Math.random() + 60, 50, ['#fff', RED, GOLD], 380), k * 300);
        }
        return;
      }
      this.cogs.add(s[0], s[1] + Math.sin(NOW * 2 + i) * 0.15, s[2], 1.15, QT.setFromEuler(EU.set(0, NOW * 2 + i, 0)), 0, 0.25);
    });
    this.cogs.end();
    // the runner
    const u = this.o.u.uG.value,
      a = Math.sin(this.walk) * clamp(this.sp / 6),
      air = this.air > 0.08,
      wv = this.wave && NOW - this.wave < 1.6,
      bob = air
        ? 0
        : Math.abs(Math.sin(this.walk)) * 0.12 * clamp(this.sp / 6) + (this.sp < 0.5 ? Math.sin(NOW * 2.4) * 0.015 : 0);
    u[0].makeTranslation(0, 0.1 + bob, 0).multiply(M4().makeRotationX(clamp(this.sp / 8) * 0.14));
    const L = (i, ...q) => u[i].copy(u[0]).multiply(pivot(...q));
    L(1, -0.45, 1.38, 0, air ? -2.4 : a * 1.1, 0, air ? -0.4 : 0);
    L(2, 0.45, 1.38, 0, air ? -2.4 : -a * 1.1, 0, wv ? -2.3 + Math.sin(NOW * 12) * 0.35 : air ? 0.4 : 0);
    L(3, -0.32, 0.75, 0, air ? 0.5 : -a * 0.95, 0, 0);
    L(4, 0.32, 0.75, 0, air ? -0.35 : a * 0.95, 0, 0);
    L(5, 0, 1.6, 0, 0, this.idle > 4 ? Math.sin(NOW * 0.8) * 0.6 : 0, 0);
    this.o.matrix.makeRotationY(this.h).setPosition(p.x, p.y, p.z);
    this.o.matrixWorldNeedsUpdate = true;
    // the camera stays behind, and comes closer when something is in the way
    const at = V3(p.x, p.y + 2.1, p.z);
    this.cy = this.cy == null || Math.abs(this.cy - at.y) > 6 ? at.y : lerp(this.cy, at.y, 1 - Math.exp(-DT * 9));
    at.y = this.cy;
    const ce = Math.cos(this.pit),
      dir = V3(Math.sin(this.yaw) * ce, Math.sin(this.pit), Math.cos(this.yaw) * ce),
      far = this.dist * (wide ? 1 : 1.12);
    let d = this.w.ray(at, dir, far + 0.4, 1, false) - 0.4;
    d = Math.max(0.9, Math.min(far, d));
    this.cd = d < this.cd ? lerp(this.cd, d, 1 - Math.exp(-DT * 25)) : lerp(this.cd, d, 1 - Math.exp(-DT * 4));
    this.cd = Math.min(this.cd, d + 0.3);
    this.o.visible = this.cd > 2.3;
    cam.clearViewOffset();
    cam.fov = wide ? 54 : 68;
    cam.aspect = W / H;
    cam.near = 0.12;
    cam.far = 420;
    cam.position.copy(at).addScaledVector(dir, this.cd);
    if (cam.position.y < 0.15 && Math.abs(cam.position.x) < bench.R && Math.abs(cam.position.z) < bench.R) cam.position.y = 0.15;
    cam.up.set(0, 1, 0);
    cam.lookAt(at);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    for (const l of B.loose)
      if (l.fig && l !== this.me) {
        const s = Math.hypot(l.x - cam.position.x, l.y + 1.6 - cam.position.y, l.z - cam.position.z) > 3.4;
        for (const o of [l, B.worn(l.fig, 'hat'), B.worn(l.fig, 'gear')]) if (o) o.o.visible = s;
      } // nobody stands in front of the lens
    const [c1, c2, au] = SET.sky || ['#0a2a70', '#1450b8', 0.7];
    sky(c1, c2, au, 0.12);
    R3.render(main3, cam);
  },
  /* ---- words and buttons ---- */
  hud() {
    const pd = 14,
      n = SAVE.cogs.length;
    rect(pd + 40, 14, Math.min(150, W - 270), 52, NAVY, 0.6);
    topRight();
    button('exit', 'Free building', W - PAD() - 44 - 122, 12, 114, 44, () => this.exit(), { size: 17 });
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
    text(`${n} of ${this.spots.length}`, pd + bs + 29, 59, 18, { c: ICE });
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
    if ((this.touch !== false && !wide) || this.touch) {
      const s = this.stick,
        x = s ? s.x : 78,
        y = s ? s.y : H - 96;
      ring(x, y, 52, '#fff', 2, 0, 6.3, s ? 0.8 : 0.45);
      dot(x + (s ? s.dx * 52 : 0), y + (s ? s.dy * 52 : 0), 24, '#fff', s ? 0.85 : 0.4);
    }
    const t = NOW - this.tip,
      tip =
        this.msg && NOW - this.msgT < 5
          ? this.msg
          : t < 9
            ? this.touch || !wide
              ? 'Left thumb runs. Drag anywhere else to look around. Jump twice to go higher.'
              : 'W A S D or the arrow keys to run, Space to jump, E to talk. Drag to look around.'
            : t < 15
              ? `${this.spots.length} gold cogs are loose somewhere around here. I would like them back.`
              : '';
    if (tip) {
      const w = Math.min(440, W - 28),
        L = wrap(tip, w - 28, 18),
        h = L.length * 23 + 18,
        y = this.pickWho ? 210 : 80;
      plate(wide ? (W - w) / 2 : 14, y, w, h, '#0b2f7e', 0.9, 10);
      L.forEach((l, i) => text(l, wide ? W / 2 : 14 + w / 2, y + 26 + i * 23, 18, { al: 'center' }));
    }
    if (this.bub && (NOW - this.bub.t > 6.5 || Math.hypot(this.bub.l.x - this.p.x, this.bub.l.z - this.p.z) > 9)) this.bub = null;
    if (this.bub) {
      const { l, s } = this.bub,
        q = project(l.x, l.y + 4.1, l.z),
        w = Math.min(270, W - 40),
        L = wrap(s, w - 26, 18),
        h = L.length * 22 + 42;
      if (q[2] < 1) {
        const x = clamp(q[0] - w / 2, 10, W - w - 10),
          y = clamp(q[1] - h - 12, tip && !wide ? 158 : 76, H - h - 200),
          tx = clamp(q[0], x + 20, x + w - 20);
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
