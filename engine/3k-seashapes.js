/* ===== shapes for the undersea lab, all of them starting with sea ===== */
Object.assign(TURN, {
  seaport: 2,
  seabay: 2,
  seafan: 2,
  seadring: 4,
  seaglass: 4,
  seacap: 4,
  seaarm: 4,
  seabench: 4,
  seasonar: 4,
  seashelf: 4,
  seastove: 4,
  seacocoa: 4
});
// a round pipe through a list of points, thick or thin at each one
const seaTube = (g, P, R, seg = 7) => {
  const e = g.noEdge;
  g.noEdge = true;
  for (let i = 0; i < P.length - 1; i++) {
    const a = V3(...P[i]),
      b = V3(...P[i + 1]).sub(a),
      l = b.length(),
      m = new THREE.Matrix4()
        .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), b.normalize()))
        .setPosition(a);
    inside(g, [m], () => g.cyl(0, 0, 0, R[i] ?? R, R[i + 1] ?? R[i] ?? R, l + 0.03, seg, i === 0 || i === P.length - 2));
  }
  g.noEdge = e;
};
// a turned shape: a list of [radius, distance along the axis]. z: the axis points forward instead of up. Only the end rings are outlined
const seaRev = (g, L, { a0 = 0, a1 = Math.PI * 2, n = 12, z = false, y = 0, rings = [0, L.length - 1] } = {}) => {
  const p = (r, a, h) => (z ? [r * Math.cos(a), y + r * Math.sin(a), h] : [r * Math.cos(a), y + h, r * Math.sin(a)]),
    V = [],
    F = [],
    m = L.length;
  for (let i = 0; i <= n; i++) for (const [r, h] of L) V.push(p(r, a0 + ((a1 - a0) * i) / n, h));
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m - 1; j++) {
      const a = i * m + j,
        q = [a, a + 1, a + m + 1, a + m];
      if (L[j][0] < 0.002) q.splice(3, 1);
      else if (L[j + 1][0] < 0.002) q.splice(2, 1);
      F.push(z ? q.reverse() : q);
    }
  const e = g.noEdge;
  g.noEdge = true;
  g.solid(V, F);
  g.noEdge = e;
  for (const j of rings) for (let i = 0; i < n; i++) g.line(V[i * m + j], V[(i + 1) * m + j]);
};
// a flat outline [x, y], anticlockwise, pushed out from z0 to z1
const seaCut = (g, L, z0, z1) => {
  const n = L.length,
    F = [[...L.keys()].map(i => i + n), [...L.keys()].reverse()];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    F.push([i, j, j + n, i + n]);
  }
  g.solid([...L.map(([x, y]) => [x, y, z0]), ...L.map(([x, y]) => [x, y, z1])], F);
};
const seaArc = (r, a, b, n, y = 0) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = a + ((b - a) * i) / n;
    return [r * Math.cos(t), y + r * Math.sin(t)];
  });
// play mode asks for a solid copy of each piece, and that copy has no studs. Glass is only solid then: you can't see it, but you can't walk through it
const seaSolid = g => Object.prototype.hasOwnProperty.call(g, 'studs');
const SEAD = {
  R: 5.9,
  D: 5.45,
  low: [
    [5.9, 0],
    [5.75, 1.6],
    [5.1, 3.2]
  ],
  top: [
    [5.1, 0],
    [3.5, 1.7],
    [1.3, 2.6]
  ],
  e: Math.PI / 8
};
// flat sides of the dome from angle a to b. o: where the piece has its middle
const seaPanel = (g, prof, a, b, o) => {
  const p = (r, t, h) => [r * Math.cos(t) - o[0], h, r * Math.sin(t) - o[1]],
    q = (t, k = 1) => prof.map(([r, h]) => p(r * k, t, h));
  if (seaSolid(g)) {
    const A = q(a),
      C = q(b);
    for (let i = 0; i < prof.length - 1; i++) g.solid([A[i], A[i + 1], C[i + 1], C[i]], [[0, 1, 2, 3]]);
    return;
  }
  const t = 0.022,
    A = q(a + t),
    C = q(b - t);
  seaTube(g, A, 0.1, 5);
  seaTube(g, C, 0.1, 5);
  for (let i = 0; i < prof.length; i++) seaTube(g, [A[i], C[i]], i === 1 ? 0.06 : 0.1, 5);
  g.edge = [1, 1, 1];
  const at = (u, v) => {
    const k = v * (prof.length - 1),
      i = Math.min(prof.length - 2, Math.floor(k)),
      f = k - i,
      l = A[i].map((x, c) => x + (A[i + 1][c] - x) * f),
      m = C[i].map((x, c) => x + (C[i + 1][c] - x) * f);
    return l.map((x, c) => x + (m[c] - x) * u);
  };
  for (const [u, v, w, x] of [
    [0.18, 0.55, 0.34, 0.86],
    [0.3, 0.5, 0.5, 0.9],
    [0.62, 0.1, 0.74, 0.34]
  ])
    g.line(at(u, v), at(w, x));
  g.edge = null;
};
const seaRing = (g, x, y, z, r, k = 'gold', back = true) => {
  const c = g.col;
  for (const s of back ? [-1, 1] : [1])
    inside(g, [T3(x, y, z * s), RX((s * Math.PI) / 2)], () => {
      g.color(k).cyl(0, 0, 0, r + 0.22, r + 0.16, 0.14, 14);
      g.color(PANE).cyl(0, 0.14, 0, r, r, 0.05, 14);
    });
  g.edge = [1, 1, 1];
  for (const s of back ? [-1, 1] : [1]) {
    const w = s * (z + 0.2);
    g.line([x - r * 0.5, y + r * 0.1, w], [x - r * 0.05, y + r * 0.62, w]);
    g.line([x - r * 0.3, y - r * 0.1, w], [x + r * 0.25, y + r * 0.55, w]);
  }
  g.edge = null;
  g.col = c;
};
Object.assign(SHAPE, {
  // the sea floor
  seakelp(g, n) {
    const c = g.col,
      H = [0, 3.2, 6.2][n];
    for (const [x, z, k, t] of [
      [0, 0, 1, 0],
      [0.45, 0.25, 0.74, 2],
      [-0.4, 0.3, 0.86, 4],
      [0.1, -0.4, 0.6, 1]
    ]) {
      const P = [];
      for (let i = 0; i <= 5; i++) {
        const y = (H * k * i) / 5,
          s = Math.sin(i * 1.15 + t) * 0.24 * Math.min(1, i / 2),
          w = i === 5 ? 0.04 : 0.24 - i * 0.02;
        P.push([x + s - w, y, z + s * 0.4], [x + s + w, y, z + s * 0.4 + 0.05]);
      }
      for (let i = 0; i < 5; i++) {
        g.col = c.map(v => v * (0.72 + i * 0.09));
        g.solid([P[i * 2], P[i * 2 + 1], P[i * 2 + 3], P[i * 2 + 2]], [[0, 1, 2, 3]]);
      }
    }
    g.col = c;
    g.color('seaRock').cyl(0, 0, 0, 0.62, 0.42, 0.16, 8);
    g.col = c;
  },
  seastar(g) {
    const N = 10,
      V = [[0, 0.34, 0]];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832 + 0.3,
        r = i % 2 ? 0.42 : 1.05;
      V.push([Math.cos(a) * r, i % 2 ? 0.16 : 0.1, Math.sin(a) * r]);
    }
    for (let i = 0; i < N; i++) V.push([V[i + 1][0], 0, V[i + 1][2]]);
    const F = [];
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      F.push([0, j + 1, i + 1], [i + 1, j + 1, j + 1 + N, i + 1 + N]);
    }
    g.solid(V, F);
  },
  seawhelk(g) {
    inside(g, [T3(0, 0.26, 0.1), RY(0.7), RX(Math.PI / 2 - 0.12)], () => {
      for (let i = 0; i < 4; i++) g.cyl(0, -0.3 + i * 0.22, 0, 0.3 - i * 0.06, 0.22 - i * 0.06, 0.24, 8);
    });
    const c = g.col;
    g.color('white').ball(0.12, 0.24, -0.2, 0.14, 6);
    g.col = c;
  },
  seamush(g) {
    const c = g.col;
    g.color('white').cyl(0, 0, 0, 0.3, 0.16, 0.16, 8).cyl(0, 0.16, 0, 0.12, 0.1, 0.6, 6);
    g.col = c;
    g.cyl(0, 0.72, 0, 0.5, 0.34, 0.2, 10).cyl(0, 0.92, 0, 0.34, 0.08, 0.16, 10);
  },
  // the dock
  seabollard(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.42, 0.34, 0.2, 10).cyl(0, 0.2, 0, 0.26, 0.26, 0.6, 10);
    g.color('red').cyl(0, 0.8, 0, 0.42, 0.42, 0.22, 10);
    g.col = c;
  },
  sealamp(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.5, 0.36, 0.4, 8);
    seaTube(
      g,
      [
        [0, 0.4, 0],
        [0, 4.4, 0],
        [-0.3, 5.3, 0],
        [-1.05, 5.7, 0],
        [-1.7, 5.3, 0]
      ],
      [0.16, 0.13, 0.12, 0.1, 0.08],
      7
    );
    g.color('glow').ball(-1.75, 4.85, 0, 0.46, 10);
    g.color('white').ball(-1.9, 4.98, 0.36, 0.09, 5);
    g.color('gold').cyl(-1.72, 5.2, 0, 0.24, 0.1, 0.2, 8);
    g.col = c;
  },
  seabell(g) {
    const c = g.col;
    g.color('white');
    for (const s of [-1, 1]) g.box(s * 0.85, 0, 0, 0.26, 2.9, 0.3).box(s * 0.85, 0, 0, 0.5, 0.2, 1);
    g.color('navy').box(0, 2.9, 0, 2.1, 0.26, 0.4);
    g.col = c;
    g.cyl(0, 1.4, 0, 0.68, 0.52, 0.24, 14).cyl(0, 1.64, 0, 0.52, 0.3, 0.7, 14).cyl(0, 2.34, 0, 0.12, 0.12, 0.56, 6);
    g.color('red').ball(0, 1.3, 0, 0.18, 8);
    g.color('seaCream').cyl(0, 0.5, 0, 0.05, 0.05, 0.72, 5).ball(0, 0.5, 0, 0.12, 6);
    g.col = c;
  },
  // the lab
  seaslab(g) {
    g.box(0, 0, 0, 8, 0.4, 8);
    g.edge = dark(g.col);
    for (const q of [-3.7, 3.7]) {
      g.line([-3.7, 0.41, q], [3.7, 0.41, q]);
      g.line([q, 0.41, -3.7], [q, 0.41, 3.7]);
    }
    g.edge = null;
  }, // smooth, because the tiles hide it
  seaport(g) {
    g.box(0, 0, 0, 4, 3.6, 0.9);
    g.edge = dark(g.col);
    for (const z of [-0.46, 0.46]) for (const y of [0.4, 3.2]) g.line([-1.9, y, z], [1.9, y, z]);
    g.edge = null;
    seaRing(g, 0, 1.8, 0.45, 1.05);
  },
  seabay(g) {
    g.box(0, 0, 0, 6, 3.6, 0.9);
    g.edge = dark(g.col);
    for (const z of [-0.46, 0.46]) for (const y of [0.4, 3.2]) g.line([-2.9, y, z], [2.9, y, z]);
    g.edge = null;
    for (const x of [-1.45, 1.45]) seaRing(g, x, 1.8, 0.45, 1.1);
  },
  seadoor(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 1.96, 4.4, 0.5);
    g.color('gold')
      .box(-s * 0.9, 0, 0, 0.14, 4.4, 0.56)
      .box(0, 0.5, 0, 1.6, 0.14, 0.56)
      .box(0, 3.76, 0, 1.6, 0.14, 0.56);
    g.col = c;
    seaRing(g, s * 0.1, 2.95, 0.25, 0.42);
    const x = -s * 0.42;
    g.color('white');
    for (const q of [-1, 1])
      inside(g, [T3(x, 1.5, q * 0.25), RX((q * Math.PI) / 2)], () => {
        g.cyl(0, 0, 0, 0.09, 0.09, 0.24, 6);
        for (let i = 0; i < 3; i++) inside(g, [RY(i * 1.047)], () => g.box(0, 0.18, 0, 0.84, 0.08, 0.1));
      });
    g.col = c;
  },
  seapipe(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.3, 0.3, 10.2, 8);
    g.color('seaDeep');
    for (const y of [0.5, 5.4, 9.6]) g.cyl(0, y, 0, 0.42, 0.42, 0.24, 8);
    g.color('red').cyl(0, 10.2, 0, 0.5, 0.36, 0.3, 8);
    g.col = c;
  },
  seabottle(g) {
    const c = g.col;
    g.color('slate').box(0, 0, 0, 1.2, 0.2, 2.7).box(-0.5, 0.2, 0, 0.14, 1.5, 2.7);
    [c, hex(COL.gold), c].forEach((k, i) => {
      g.col = k;
      const z = -0.85 + i * 0.85;
      g.cyl(0.08, 0.2, z, 0.36, 0.36, 1.7, 10).cyl(0.08, 1.9, z, 0.36, 0.14, 0.28, 10);
      g.color('steel').cyl(0.08, 2.18, z, 0.12, 0.12, 0.2, 6);
    });
    g.col = c;
  },
  seatank(g) {
    const c = g.col;
    g.box(0, 0, 0, 5, 0.6, 2.2);
    g.color('#6fd0e6').box(0, 0.6, 0, 4.8, 2.3, 2);
    g.color('white').box(0, 2.9, 0, 5, 0.24, 2.2);
    g.edge = [1, 1, 1];
    for (const [x, y] of [
      [-1.9, 1],
      [-1.8, 1.7],
      [-1.95, 2.3],
      [2, 1.3],
      [1.9, 2.1]
    ])
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047,
          b = a + 1.047;
        g.line([x + Math.cos(a) * 0.13, y + Math.sin(a) * 0.13, 1.03], [x + Math.cos(b) * 0.13, y + Math.sin(b) * 0.13, 1.03]);
      }
    g.edge = null;
    for (const [x, y, k, s] of [
      [-0.9, 1.3, 'red', 1],
      [0.6, 2.2, 'seaCor2', -1],
      [1.1, 1.1, 'seaCor3', 1],
      [-0.3, 1.9, 'gold', 1]
    ]) {
      g.color(k);
      seaCut(
        g,
        [
          [x - s * 0.38, y - 0.16],
          [x + s * 0.1, y - 0.22],
          [x + s * 0.34, y],
          [x + s * 0.1, y + 0.22],
          [x - s * 0.38, y + 0.16]
        ],
        1,
        1.05
      );
      g.solid(
        [
          [x - s * 0.3, y, 1.05],
          [x - s * 0.62, y + 0.22, 1.05],
          [x - s * 0.62, y - 0.22, 1.05]
        ],
        [s > 0 ? [0, 1, 2] : [2, 1, 0]]
      );
      g.color('black').box(x + s * 0.14, y + 0.02, 1.06, 0.08, 0.08, 0.03);
    }
    g.color('green');
    for (const x of [-2.2, -0.1, 2.2]) g.box(x, 0.62, 1.02, 0.1, 0.8, 0.04).box(x + 0.16, 0.62, 1.02, 0.08, 0.5, 0.04);
    g.col = c;
  },
  seabench(g) {
    const c = g.col;
    g.box(0, 1.3, 0, 3.6, 0.2, 1.6);
    g.color('steel');
    for (const x of [-1.6, 1.6]) for (const z of [-0.6, 0.6]) g.box(x, 0, z, 0.2, 1.3, 0.2);
    g.color('navy').box(-0.7, 1.5, 0, 0.7, 0.16, 0.8).box(-0.7, 1.66, -0.28, 0.2, 0.9, 0.2);
    inside(g, [T3(-0.7, 2, 0.02), RX(0.45)], () => g.color('gold').cyl(0, 0, 0, 0.12, 0.16, 0.8, 8));
    g.color('lime').cyl(0.5, 1.5, 0.1, 0.22, 0.22, 0.5, 8);
    g.color('white').cyl(0.5, 2, 0.1, 0.16, 0.16, 0.1, 8);
    g.color('seaCor1').cyl(1.2, 1.5, -0.2, 0.22, 0.22, 0.4, 8);
    g.color('white').cyl(1.2, 1.9, -0.2, 0.16, 0.16, 0.1, 8);
    g.col = c;
  },
  seasonar(g) {
    const c = g.col;
    if (seaSolid(g)) {
      g.box(0, 0, -0.1, 3.4, 1.2, 1.3).box(0, 1.2, -0.5, 3.4, 1.25, 0.6);
      return;
    }
    g.box(0, 0, -0.1, 3.4, 1.2, 1.3);
    inside(g, [T3(0, 1.2, -0.2), RX(-0.6)], () => {
      g.box(0, -0.1, 0, 3.4, 1.5, 0.5);
      inside(g, [T3(-0.5, 0.72, 0.25), RX(Math.PI / 2)], () => {
        g.color('gold').cyl(0, 0, 0, 0.66, 0.62, 0.06, 16);
        g.color('#0d3b2e').cyl(0, 0.06, 0, 0.56, 0.56, 0.03, 16);
      });
      g.color('lime').box(-0.5, 0.7, 0.36, 0.04, 0.5, 0.02).ball(-0.75, 0.9, 0.35, 0.06, 5).ball(-0.3, 0.5, 0.35, 0.08, 5);
      g.edge = hex(COL.lime);
      for (const r of [0.2, 0.4])
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236,
            b = a + 0.5236;
          g.line([-0.5 + Math.cos(a) * r, 0.72 + Math.sin(a) * r, 0.36], [-0.5 + Math.cos(b) * r, 0.72 + Math.sin(b) * r, 0.36]);
        }
      g.edge = null;
      ['red', 'gold', 'white', 'teal'].forEach((k, i) =>
        g.color(k).box(0.6 + (i % 2) * 0.5, 0.4 + Math.floor(i / 2) * 0.5, 0.26, 0.26, 0.26, 0.1)
      );
    });
    g.col = c;
  },
  seashelf(g) {
    const c = g.col;
    g.box(-1.35, 0, 0, 0.16, 3.4, 0.9).box(1.35, 0, 0, 0.16, 3.4, 0.9).box(0, 0, -0.4, 2.6, 3.4, 0.1);
    for (let j = 0; j < 3; j++) {
      g.col = c;
      const y = 0.2 + j * 1.08;
      g.box(0, y, 0, 2.56, 0.14, 0.9);
      ['lime', 'seaCor1', 'teal', 'gold', 'seaCor3'].forEach((k, i) => {
        if ((i + j) % 4 === 3) return;
        g.color(k).cyl(-1 + i * 0.5, y + 0.14, 0.05, 0.18, 0.18, 0.5, 7);
        g.color('white').cyl(-1 + i * 0.5, y + 0.64, 0.05, 0.13, 0.13, 0.1, 7);
      });
    }
    g.col = c;
    g.box(0, 3.4, 0, 2.86, 0.14, 0.9);
  },
  seabunk(g, k) {
    const c = g.col,
      h = k ? 0.9 : 1.6;
    for (const x of [-1.95, 1.95]) for (const z of [-0.95, 0.95]) g.box(x, 0, z, 0.2, h, 0.2);
    g.box(0, 0.3, 0, 3.7, 0.2, 1.9);
    if (k) g.box(0, 0.74, 0.95, 3.7, 0.12, 0.1);
    else
      g.box(1.2, 0, 1.12, 0.1, 1.6, 0.1)
        .box(0.6, 0, 1.12, 0.1, 1.6, 0.1)
        .box(0.9, 0.4, 1.12, 0.5, 0.08, 0.1)
        .box(0.9, 0.9, 1.12, 0.5, 0.08, 0.1);
    g.color('white').box(0, 0.5, 0, 3.6, 0.22, 1.76).box(-1.35, 0.72, 0, 0.7, 0.18, 1.3);
    g.color(k ? 'seaCor1' : 'teal').box(0.5, 0.72, 0, 2.5, 0.1, 1.78);
    g.col = c;
  },
  seastove(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.4, 1.6, 1.5);
    g.color('steel').box(0, 1.6, 0, 2.5, 0.12, 1.6);
    g.color('glow').box(-0.3, 0.4, 0.76, 1.1, 0.7, 0.06);
    g.color('steel').cyl(-0.5, 1.72, 0.1, 0.5, 0.56, 0.6, 12);
    g.color('seaCor2').cyl(-0.5, 2.3, 0.1, 0.5, 0.5, 0.05, 12);
    g.color('red').cyl(0.7, 1.72, 0.2, 0.28, 0.3, 0.4, 10);
    g.color('black').cyl(0.8, 1.72, -0.5, 0.18, 0.18, 2.7, 8);
    g.col = c;
  },
  seacocoa(g) {
    const c = g.col;
    g.box(0, 0, 0, 2, 1.1, 1.4).box(0, 1.1, -0.4, 2, 2.2, 0.6);
    g.color('gold').ball(0, 3.4, -0.3, 0.5, 10).cyl(0, 2.1, 0.1, 0.1, 0.1, 0.5, 6).cyl(-0.5, 2.1, 0.1, 0.1, 0.1, 0.5, 6);
    g.color('#6b3d22').box(0, 2.6, -0.08, 1.4, 0.5, 0.06);
    g.color('white')
      .cyl(0, 1.1, 0.2, 0.2, 0.24, 0.42, 8)
      .cyl(-0.55, 1.1, 0.3, 0.2, 0.24, 0.42, 8)
      .cyl(0.6, 1.1, 0.2, 0.2, 0.24, 0.42, 8);
    g.color('#6b3d22')
      .cyl(0, 1.5, 0.2, 0.2, 0.2, 0.04, 8)
      .cyl(-0.55, 1.5, 0.3, 0.2, 0.2, 0.04, 8)
      .cyl(0.6, 1.5, 0.2, 0.2, 0.2, 0.04, 8);
    g.col = c;
  },
  seaperi(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.7, 0.6, 0.2, 12).cyl(0, 0.2, 0, 0.24, 0.24, 4.2, 10);
    g.color('seaDeep').box(0, 1.5, 0.1, 0.7, 0.7, 0.8);
    g.color('black').cyl(-0.18, 1.8, 0.52, 0.12, 0.12, 0.12, 6).cyl(0.18, 1.8, 0.52, 0.12, 0.12, 0.12, 6);
    g.color('gold').box(-0.6, 1.7, 0.1, 0.6, 0.14, 0.14).box(0.6, 1.7, 0.1, 0.6, 0.14, 0.14).cyl(0, 3.2, 0, 0.36, 0.36, 0.2, 10);
    g.col = c;
  },
  // the lookout
  seadring(g) {
    const L = [
        [5.73, 0],
        [6.2, Math.PI / 8],
        [6.2, (Math.PI * 3) / 8],
        [5.73, Math.PI / 2]
      ],
      I = [
        [4.9, 0],
        [5.3, Math.PI / 8],
        [5.3, (Math.PI * 3) / 8],
        [4.9, Math.PI / 2]
      ],
      p = ([r, a], y) => [r * Math.cos(a) - 3.75, y, r * Math.sin(a) - 3.75];
    for (let i = 0; i < 3; i++)
      g.solid(
        [p(I[i], 0), p(L[i], 0), p(L[i + 1], 0), p(I[i + 1], 0), p(I[i], 0.4), p(L[i], 0.4), p(L[i + 1], 0.4), p(I[i + 1], 0.4)],
        SIX
      );
  },
  seaglass(g, v) {
    const t = v ? Math.PI / 4 : Math.PI / 2;
    seaPanel(g, SEAD.low, t - SEAD.e, t + SEAD.e, [SEAD.D * Math.cos(t), SEAD.D * Math.sin(t)]);
  },
  seaarch(g) {
    const c = g.col,
      zt = SEAD.top[0][0] * Math.cos(SEAD.e) - SEAD.D;
    g.color('white');
    for (const s of [-1, 1]) {
      const V = [
        [s * 1.3, 0, -0.12],
        [s * 2.2, 0, -0.12],
        [s * 2.2, 0, 0.12],
        [s * 1.3, 0, 0.12],
        [s * 1.3, 3.2, zt - 0.12],
        [s * 1.92, 3.2, zt - 0.12],
        [s * 1.92, 3.2, zt + 0.12],
        [s * 1.3, 3.2, zt + 0.12]
      ];
      g.solid(V, s > 0 ? SIX : flip(SIX));
    }
    g.box(0, 2.95, zt + 0.02, 2.58, 0.25, 0.3);
    g.col = c;
    g.box(0, 2.8, zt + 0.06, 2.58, 0.14, 0.4);
    g.color('red').ball(0, 3.05, zt + 0.24, 0.16, 8);
    g.col = c;
  },
  seacap(g) {
    for (const a of [0, 1]) seaPanel(g, SEAD.top, SEAD.e + a * SEAD.e * 2, SEAD.e + (a + 1) * SEAD.e * 2, [1.1, 2.7]);
  },
  seacrown(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.45, 1.1, 0.3, 8);
    g.color('gold').cyl(0, 0.3, 0, 0.95, 0.95, 0.2, 12);
    g.col = c;
  },
  sealight(g) {
    const c = g.col;
    g.color('seaBrass').cyl(0, 0, 0, 0.8, 0.7, 0.16, 12);
    g.color('#fff0a8').cyl(0, 0.16, 0, 0.52, 0.52, 0.9, 12);
    g.color('seaBrass');
    for (let i = 0; i < 4; i++)
      g.box(Math.cos(i * 1.571 + 0.785) * 0.62, 0.16, Math.sin(i * 1.571 + 0.785) * 0.62, 0.12, 0.9, 0.12);
    g.cyl(0, 1.06, 0, 0.82, 0.2, 0.44, 12);
    g.col = c;
  },
  seavane(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.09, 0.07, 0.8, 6);
    seaCut(
      g,
      [
        [-0.5, 0.95],
        [0, 0.66],
        [0.6, 0.78],
        [0.95, 1.05],
        [0.6, 1.32],
        [0, 1.44],
        [-0.5, 1.15]
      ],
      -0.09,
      0.09
    );
    seaCut(
      g,
      [
        [-1, 0.68],
        [-0.44, 1.05],
        [-1, 1.42]
      ],
      -0.07,
      0.07
    );
    g.color('red').ball(0.55, 1.12, 0.1, 0.08, 5).ball(0.55, 1.12, -0.1, 0.08, 5);
    g.col = c;
  },
  seahelm(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.6, 0.4, 0.3, 10).box(0, 0.3, 0, 0.4, 1.5, 0.4);
    inside(g, [T3(0, 2, 0.3), RX(Math.PI / 2)], () => {
      for (let i = 0; i < 4; i++) inside(g, [RY((i * Math.PI) / 4)], () => g.box(0, 0, 0, 2.3, 0.12, 0.14));
      const n = 12,
        e = g.noEdge;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832,
          b = ((i + 1) / n) * 6.2832;
        seaTube(
          g,
          [
            [Math.cos(a) * 0.8, 0.06, Math.sin(a) * 0.8],
            [Math.cos(b) * 0.8, 0.06, Math.sin(b) * 0.8]
          ],
          0.1,
          5
        );
      }
      g.noEdge = e;
      g.color('gold').cyl(0, -0.1, 0, 0.22, 0.22, 0.34, 8);
    });
    g.col = c;
  },
  seascope(g) {
    const c = g.col;
    g.color('seaWood');
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094;
      seaTube(
        g,
        [
          [Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85],
          [0, 1.7, 0]
        ],
        0.09,
        5
      );
    }
    g.col = c;
    inside(g, [T3(0, 1.8, 0), RX(-1.05)], () => {
      g.cyl(0, -1, 0, 0.2, 0.26, 1.3, 10).cyl(0, 0.3, 0, 0.3, 0.34, 1, 10);
      g.color('white').cyl(0, 0.24, 0, 0.34, 0.34, 0.12, 10);
      g.color(PANE).cyl(0, 1.3, 0, 0.28, 0.28, 0.04, 10);
    });
    g.col = c;
  },
  seaplaque(g) {
    const c = g.col;
    inside(g, [T3(0, 0.95, 0), RX(Math.PI / 2)], () => {
      g.color('gold').cyl(0, -0.1, 0, 0.95, 0.95, 0.2, 18);
      g.col = c;
      g.cyl(0, 0.1, 0, 0.8, 0.8, 0.06, 18);
    });
    g.color('white');
    for (let i = 0; i < 3; i++) inside(g, [T3(0, 1.1, 0.19), RZ(i * 1.047)], () => g.box(0, -0.45, 0, 0.1, 0.9, 0.06));
    g.color('seaPath');
    for (let i = 0; i < 5; i++) g.ball(-0.44 + i * 0.22, 0.44 + (i % 2) * 0.06, 0.17, 0.12, 6);
    g.col = c;
  },
  // the garden
  // for whoever runs around, the big round things get straight sides. On the round ones he slid in between the slopes and stood inside
  seabrain(g) {
    const c = g.col;
    if (seaSolid(g)) {
      g.cyl(0, 0, 0, 1.3, 1.3, 1.6, 14).cyl(0, 1.6, 0, 1.3, 0.5, 0.42, 14);
      return;
    }
    g.cyl(0, 0, 0, 1.1, 1.25, 0.3, 14);
    g.ball(0, 1.02, 0, 1.3, 14, 0.78);
    g.edge = dark(c);
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 16; i++) {
        const q = t => {
          const v = 0.3 + j * 0.27 + Math.sin(t * 5 + j) * 0.07,
            u = t;
          return [Math.sin(v) * Math.cos(u) * 1.31, 1.02 + Math.cos(v) * 1.02, Math.sin(v) * Math.sin(u) * 1.31];
        };
        g.line(q(i * 0.3927), q((i + 1) * 0.3927));
      }
    g.edge = null;
  },
  seafan(g) {
    const c = g.col;
    g.color('seaRock').cyl(0, 0, 0, 0.5, 0.34, 0.22, 8);
    g.col = c;
    g.box(0, 0.2, 0, 0.3, 0.5, 0.18);
    seaCut(
      g,
      [
        [-0.2, 0.6],
        [0.2, 0.6],
        [1.2, 1.5],
        [1.5, 2.4],
        [1.05, 3.2],
        [0.3, 3.6],
        [-0.5, 3.5],
        [-1.2, 3],
        [-1.5, 2.1],
        [-1.1, 1.3]
      ],
      -0.07,
      0.07
    );
    g.edge = [1, 1, 1];
    for (const z of [-0.085, 0.085]) {
      for (const [x, y] of [
        [1.1, 1.8],
        [1.1, 2.8],
        [0.3, 3.4],
        [-0.6, 3.2],
        [-1.2, 2.3],
        [-0.9, 1.5]
      ])
        g.line([0, 0.6, z], [x, y, z]);
      for (const r of [1.1, 1.9, 2.5])
        for (let i = 0; i < 6; i++) {
          const a = 0.75 + i * 0.27,
            b = a + 0.27;
          g.line([Math.cos(a) * r, 0.6 + Math.sin(a) * r, z], [Math.cos(b) * r, 0.6 + Math.sin(b) * r, z]);
        }
    }
    g.edge = null;
  },
  seatube(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.8, 0.6, 0.25, 10);
    for (const [x, z, r, h] of [
      [0, 0, 0.38, 2.7],
      [0.55, 0.2, 0.3, 1.8],
      [-0.5, 0.25, 0.32, 2.1],
      [0.05, -0.55, 0.28, 1.4]
    ]) {
      g.cyl(x, 0.1, z, r * 0.8, r, h, 9);
      g.col = c.map(v => v * 0.4);
      g.cyl(x, h + 0.1, z, r * 0.72, r * 0.72, 0.03, 9);
      g.col = c;
    }
  },
  seaantler(g) {
    g.cyl(0, 0, 0, 0.5, 0.3, 0.3, 8);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566,
        C = Math.cos(a),
        S = Math.sin(a);
      seaTube(
        g,
        [
          [0, 0.2, 0],
          [C * 0.5, 1.1, S * 0.5],
          [C * 0.7, 2.1 + (i % 2) * 0.4, S * 0.7]
        ],
        [0.2, 0.16, 0.07],
        6
      );
      seaTube(
        g,
        [
          [C * 0.5, 1.1, S * 0.5],
          [C * 1.15, 1.7, S * 1.15]
        ],
        [0.14, 0.06],
        5
      );
    }
    seaTube(
      g,
      [
        [0, 0.2, 0],
        [0, 2.7, 0]
      ],
      [0.2, 0.08],
      6
    );
  },
  seanem(g) {
    const c = g.col;
    if (seaSolid(g)) {
      g.cyl(0, 0, 0, 0.7, 0.6, 0.7, 12);
      return;
    }
    /* the feelers are soft: solid, they were a cage */ g.cyl(0, 0, 0, 0.7, 0.6, 0.7, 12);
    for (let i = 0; i < 11; i++) {
      const a = i * 0.5712,
        r = i % 2 ? 0.5 : 0.28;
      g.col = c;
      seaTube(
        g,
        [
          [Math.cos(a) * r, 0.65, Math.sin(a) * r],
          [Math.cos(a) * r * 1.8, 1.25, Math.sin(a) * r * 1.8],
          [Math.cos(a + 0.4) * r * 1.9, 1.7, Math.sin(a + 0.4) * r * 1.9]
        ],
        [0.12, 0.1, 0.06],
        5
      );
      g.color('white').ball(Math.cos(a + 0.4) * r * 1.9, 1.72, Math.sin(a + 0.4) * r * 1.9, 0.1, 5);
    }
    g.col = c;
  },
  seaclam(g) {
    const c = g.col,
      shell = (y0, k, t) =>
        inside(g, [T3(0, y0, -0.9), RX(t)], () => {
          const N = 8,
            V = [[0, k > 0 ? 0.5 : -0.1, 0]],
            rim = i => {
              const a = (i / N) * Math.PI,
                r = i % 2 ? 1.55 : 1.9;
              return [Math.cos(a) * r, k > 0 ? 0 : 0, Math.sin(a) * r * 0.95];
            };
          for (let i = 0; i <= N; i++) V.push(rim(i));
          V.push([0, k > 0 ? 0.62 : -0.42, 0.75]);
          const F = [];
          for (let i = 1; i <= N; i++) F.push(k > 0 ? [N + 2, i + 1, i] : [N + 2, i, i + 1]);
          F.push(k > 0 ? [N + 2, 1, N + 1] : [N + 2, N + 1, 1]);
          F.push(k > 0 ? [...Array(N + 1).keys()].map(i => i + 1) : [...Array(N + 1).keys()].map(i => N + 1 - i));
          g.solid(V, F);
        });
    g.color('seaRock').cyl(0, 0, 0, 0.9, 0.7, 0.2, 8);
    g.col = c;
    shell(0.6, -1, 0);
    g.color('seaCor4').box(0, 0.6, 0, 2, 0.14, 1.3);
    g.color('white').ball(0, 1.05, 0.1, 0.36, 10);
    g.col = c;
    shell(0.74, 1, -0.95);
  },
  seafry(g) {
    const c = g.col;
    g.ball(0, 0, 0, 0.42, 7, 0.8);
    g.solid(
      [
        [-0.02, 0, -0.3],
        [0.02, 0, -0.3],
        [0.02, 0.34, -0.85],
        [-0.02, 0.34, -0.85],
        [0.02, -0.34, -0.85],
        [-0.02, -0.34, -0.85]
      ],
      [
        [0, 1, 2, 3],
        [1, 0, 5, 4],
        [0, 3, 5],
        [1, 4, 2]
      ]
    );
    g.color('white').ball(-0.26, 0.1, 0.24, 0.1, 5).ball(0.26, 0.1, 0.24, 0.1, 5);
    g.color('black').ball(-0.31, 0.1, 0.3, 0.06, 5).ball(0.31, 0.1, 0.3, 0.06, 5);
    g.col = c.map(v => v * 0.7);
    g.solid(
      [
        [-0.03, 0.3, -0.1],
        [0.03, 0.3, -0.1],
        [0.03, 0.62, -0.25],
        [-0.03, 0.62, -0.25],
        [0.03, 0.3, 0.2],
        [-0.03, 0.3, 0.2]
      ],
      [
        [0, 3, 2, 1],
        [1, 2, 4],
        [0, 5, 3],
        [3, 5, 4, 2]
      ]
    );
    g.col = c;
  },
  seafish(g) {
    const c = g.col;
    g.color('seaRock').cyl(0, 0, 0, 0.45, 0.3, 0.2, 8);
    g.color('#dff6fb').cyl(0, 0.2, 0, 0.05, 0.05, 1.9, 5);
    g.col = c;
    inside(g, [T3(0, 2.4, 0), RY(1.1), new THREE.Matrix4().makeScale(1.25, 1.25, 1.25)], () => SHAPE.seafry(g));
    g.col = c;
  },
  seajel(g) {
    const c = g.col;
    seaRev(
      g,
      [
        [0.72, 0],
        [0.78, 0.25],
        [0.6, 0.6],
        [0.3, 0.82],
        [0.001, 0.9]
      ],
      { n: 10, rings: [0] }
    );
    g.cyl(0, -0.04, 0, 0.6, 0.72, 0.06, 10);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      seaTube(
        g,
        [
          [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45],
          [Math.cos(a + 0.5) * 0.5, -0.6, Math.sin(a + 0.5) * 0.5],
          [Math.cos(a) * 0.4, -1.2, Math.sin(a) * 0.4]
        ],
        [0.07, 0.05, 0.02],
        4
      );
    }
    g.col = c;
  },
  seajelly(g) {
    const c = g.col;
    g.color('seaRock').cyl(0, 0, 0, 0.45, 0.3, 0.2, 8);
    g.color('#dff6fb').cyl(0, 0.2, 0, 0.05, 0.05, 2.4, 5);
    g.col = c;
    inside(g, [T3(0, 2.5, 0)], () => SHAPE.seajel(g));
  },
  seablob(g) {
    g.ball(0, 0, 0, 0.3, 7);
    g.edge = [1, 1, 1];
    g.line([-0.12, 0.1, 0.29], [0.04, 0.2, 0.24]);
    g.edge = null;
  },
  // the old sleigh
  searunner(g) {
    const c = g.col;
    seaTube(
      g,
      [
        [0, 0.18, -3.1],
        [0, 0.16, 1.6],
        [0, 0.4, 2.7],
        [0, 1, 3.4],
        [0, 1.7, 3.3],
        [0, 1.9, 2.75],
        [0, 1.55, 2.6]
      ],
      0.16,
      7
    );
    g.color('seaWood2');
    for (const z of [-2, 0, 1.6]) g.box(0, 0.26, z, 0.2, 0.94, 0.24);
    g.col = c;
  },
  seasledbed(g) {
    g.box(0, 0, 0, 2.8, 0.35, 5);
    g.edge = dark(g.col);
    for (const x of [-0.7, 0, 0.7]) g.line([x, 0.36, -2.4], [x, 0.36, 2.4]);
    g.edge = null;
  },
  seasledside(g, s) {
    const c = g.col,
      L = [
        [-2.5, 0],
        [2.4, 0],
        [2.7, 0.9],
        [1.7, 0.75],
        [0.4, 0.8],
        [-1, 1.3],
        [-2, 2],
        [-2.7, 2.1]
      ];
    inside(g, [RY(-Math.PI / 2)], () => {
      seaCut(
        g,
        [
          [-2.5, 0],
          [2.4, 0],
          [2.7, 0.9],
          [1.7, 0.75],
          [0.4, 0.8]
        ],
        -0.1,
        0.1
      );
      seaCut(
        g,
        [
          [-2.5, 0],
          [0.4, 0.8],
          [-1, 1.3],
          [-2, 2],
          [-2.7, 2.1]
        ],
        -0.1,
        0.1
      );
    });
    g.color('gold').ball(s * 0.1, 1.2, -1.7, 0.2, 8);
    g.col = c;
  },
  seasledback(g) {
    seaCut(
      g,
      [
        [-1.15, 0],
        [1.15, 0],
        [1.15, 1.9],
        [0.6, 2.5],
        [-0.6, 2.5],
        [-1.15, 1.9]
      ],
      -0.14,
      0.14
    );
    const c = g.col;
    g.color('gold').ball(0, 1.6, 0.16, 0.22, 8);
    g.col = c;
  },
  seasledseat(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.3, 0.8, 1.4);
    g.color('seaKelp').box(0, 0.8, 0, 2.2, 0.16, 1.3);
    g.col = c;
  },
  seadune(g) {
    g.solid(
      [
        [-1, 0, -1.7],
        [1, 0, -1.7],
        [1.2, 0, 1.6],
        [-1.1, 0, 1.7],
        [-0.4, 0.55, -0.9],
        [0.35, 0.7, -0.8],
        [0.4, 0.6, 0.7],
        [-0.35, 0.5, 0.8]
      ],
      SIX
    );
  },
  seachest(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 1.3, 1.7);
    g.color('gold');
    for (const x of [-0.95, 0.95]) g.box(x, 0, 0, 0.24, 1.29, 1.78);
    g.box(0, 0.75, 0.86, 0.5, 0.5, 0.1);
    g.box(0, 1.12, 0, 2.3, 0.17, 1.4);
    for (const [x, z, r] of [
      [-0.7, 0.1, 0.28],
      [-0.1, -0.2, 0.32],
      [0.55, 0.15, 0.28],
      [0.1, 0.4, 0.2]
    ])
      g.ball(x, 1.16, z, r * 0.5, 6);
    g.col = c;
  },
  sealid(g) {
    const c = g.col;
    inside(g, [RY(Math.PI / 2)], () => {
      seaCut(g, seaArc(0.85, 0, Math.PI, 8), -1.3, 1.3);
      g.color('gold');
      for (const x of [-0.95, 0.95]) seaCut(g, seaArc(0.9, 0, Math.PI, 8), x - 0.12, x + 0.12);
    });
    g.box(0, -0.12, 0.9, 0.36, 0.4, 0.08);
    g.col = c;
  },
  seaanchor(g) {
    const c = g.col;
    inside(g, [T3(0, 0.2, 0), RZ(0.22)], () => {
      g.box(0, 0.2, 0, 0.3, 3, 0.3).box(0, 2.5, 0, 1.6, 0.26, 0.26);
      seaTube(
        g,
        [
          [-1.3, 1.1, 0],
          [-1, 0.45, 0],
          [0, 0.05, 0],
          [1, 0.45, 0],
          [1.3, 1.1, 0]
        ],
        [0.08, 0.2, 0.24, 0.2, 0.08],
        7
      );
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832,
          b = ((i + 1) / n) * 6.2832;
        seaTube(
          g,
          [
            [Math.cos(a) * 0.3, 3.5 + Math.sin(a) * 0.3, 0],
            [Math.cos(b) * 0.3, 3.5 + Math.sin(b) * 0.3, 0]
          ],
          0.08,
          5
        );
      }
    });
    g.color('seaSand').cyl(0, 0, 0, 1, 0.5, 0.35, 9);
    g.col = c;
  },
  // the Marmalade. She points forward, and every part is measured from the middle of her hull
  seaskid(g) {
    g.box(0, 0, 0, 0.44, 0.26, 4.6);
    for (const z of [-1.4, 1.4]) g.box(0, 0.26, z, 0.26, 0.74, 0.3);
  },
  seabelly(g) {
    const c = g.col;
    seaCut(g, seaArc(2, Math.PI, Math.PI * 2, 12, 2), -1, 1);
    g.color('seaMar');
    for (const s of [-1, 1]) g.box(s * 1.98, 1.7, 0, 0.06, 0.2, 1.98);
    g.col = c;
  },
  seaflank(g, s) {
    const t = Math.acos(0.475),
      L = seaArc(2, 0, t, 6);
    L.push([0.95, 0]);
    const c = g.col;
    seaCut(g, s > 0 ? L : L.map(([x, y]) => [-x, y]).reverse(), -1.3, 1.3);
    g.edge = [1, 1, 1];
    for (const z of [-1.1, 1.1])
      for (let i = 0; i < 6; i++)
        g.line([s * L[i][0] * 1.006, L[i][1] * 1.006, z], [s * L[i + 1][0] * 1.006, L[i + 1][1] * 1.006, z]);
    g.edge = null;
    g.col = c;
  },
  seastern(g) {
    const c = g.col;
    seaCut(g, seaArc(2, 0, Math.PI, 12), -0.7, 0.7);
    g.color('seaCream');
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) inside(g, [RZ(-s * 0.75)], () => g.box(0, 1.97, -0.3 + i * 0.3, 0.8, 0.07, 0.14));
    g.col = c;
  },
  seanose(g) {
    const c = g.col;
    seaRev(
      g,
      [
        [2, 0],
        [1.92, 0.55],
        [1.66, 1.05],
        [1.3, 1.4]
      ],
      { z: true, y: 2, n: 16 }
    );
    g.color('gold');
    seaRev(
      g,
      [
        [1.42, 1.2],
        [1.46, 1.5],
        [1.12, 1.62]
      ],
      { z: true, y: 2, n: 16 }
    );
    g.color(PANE);
    seaRev(
      g,
      [
        [1.12, 1.58],
        [0.8, 1.82],
        [0.4, 1.94],
        [0.001, 1.97]
      ],
      { z: true, y: 2, n: 16, rings: [] }
    );
    g.edge = [1, 1, 1];
    g.line([-0.6, 2.2, 1.9], [-0.2, 2.7, 1.87]);
    g.line([-0.4, 2.05, 1.97], [0.1, 2.65, 1.92]);
    g.edge = null;
    g.col = c;
  },
  seatail(g) {
    const c = g.col;
    seaRev(
      g,
      [
        [2, 0],
        [1.78, -0.8],
        [1.2, -1.6],
        [0.5, -2.1],
        [0.001, -2.12]
      ],
      { z: true, y: 2, n: 14, rings: [0] }
    );
    g.color('seaCream');
    seaRev(
      g,
      [
        [1.83, -0.72],
        [1.62, -1.1]
      ],
      { z: true, y: 2, n: 14 }
    );
    g.col = c;
  },
  seaduct(g) {
    const c = g.col;
    seaRev(
      g,
      [
        [1.4, -0.45],
        [1.4, 0.35],
        [1.26, 0.35],
        [1.26, -0.45],
        [1.4, -0.45]
      ],
      { z: true, y: 1.4, n: 16, rings: [0, 1] }
    );
    g.color('slate');
    for (let i = 0; i < 4; i++)
      inside(g, [T3(0, 1.4, 0.34), RZ((i * Math.PI) / 2 + 0.785)], () => g.box(0.86, -0.05, 0, 0.86, 0.1, 0.12));
    g.col = c;
  },
  seaprop(g) {
    const c = g.col;
    inside(g, [T3(0, 1.15, 0)], () => {
      for (let i = 0; i < 4; i++)
        inside(g, [RZ((i * Math.PI) / 2), T3(0.62, 0, -0.08), RX(0.6)], () => g.box(0, -0.24, 0, 0.94, 0.48, 0.07));
      inside(g, [RX(-Math.PI / 2)], () => {
        g.color('red').cyl(0, -0.3, 0, 0.24, 0.24, 0.5, 10).cyl(0, 0.2, 0, 0.24, 0.04, 0.26, 10);
      });
    });
    g.col = c;
  },
  seafin(g, k) {
    if (!k)
      return inside(g, [RY(Math.PI / 2)], () =>
        seaCut(
          g,
          [
            [-0.8, 0.2],
            [0.9, 0.05],
            [1.3, 1.5],
            [0.7, 1.5]
          ],
          -0.1,
          0.1
        )
      );
    seaCut(
      g,
      [
        [0, 0],
        [k * 1.5, -0.05],
        [k * 1.5, 0.15],
        [0, 0.2]
      ],
      -0.55,
      0.55
    );
    g.solid(
      [
        [0, 0, 0.55],
        [k * 1.5, 0, 0.55],
        [0, 0, 1],
        [0, 0.2, 0.55],
        [k * 1.5, 0.1, 0.55],
        [0, 0.2, 1]
      ],
      [
        [0, 1, 2],
        [3, 5, 4],
        [1, 4, 5, 2]
      ]
    );
  },
  searim(g) {
    for (const s of [-1, 1]) g.box(s * 1.06, 0, 0.04, 0.26, 0.24, 2.6);
    g.box(0, 0, 1.36, 1.86, 0.24, 0.22);
  },
  seadash(g) {
    const c = g.col;
    g.box(0, 0, 0.2, 1.86, 1.45, 0.9);
    inside(g, [T3(0, 1.3, -0.3), RX(-0.5)], () => {
      g.box(0, 0, 0, 1.8, 0.4, 0.24);
      for (const [x, k] of [
        [-0.6, 'white'],
        [0.6, 'lime']
      ])
        inside(g, [T3(x, 0.2, -0.12), RX(-Math.PI / 2)], () => g.color(k).cyl(0, 0, 0, 0.17, 0.17, 0.04, 8));
    });
    g.color('black');
    inside(g, [T3(0, 1.15, -0.5), RX(-1.1)], () => {
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.2832,
          b = ((i + 1) / n) * 6.2832;
        seaTube(
          g,
          [
            [Math.cos(a) * 0.36, 0, Math.sin(a) * 0.36],
            [Math.cos(b) * 0.36, 0, Math.sin(b) * 0.36]
          ],
          0.06,
          4
        );
      }
      g.box(0, -0.04, 0, 0.7, 0.08, 0.08);
    });
    g.col = c;
  },
  seaeye(g, s) {
    const c = g.col;
    inside(g, [T3(0, 0.55, 0), RZ((-s * Math.PI) / 2)], () => {
      g.cyl(0, -0.12, 0, 0.56, 0.5, 0.2, 12);
      g.color(PANE).cyl(0, 0.08, 0, 0.38, 0.38, 0.04, 12);
    });
    g.col = c;
  },
  seahead(g) {
    const c = g.col;
    g.color('slate').cyl(0, 0, 0, 0.12, 0.12, 0.3, 6);
    inside(g, [T3(0, 0.55, -0.1), RX(Math.PI / 2)], () => {
      g.col = c;
      g.cyl(0, -0.25, 0, 0.16, 0.36, 0.5, 10);
      g.color('#fff0a8').cyl(0, 0.25, 0, 0.32, 0.28, 0.06, 10);
    });
    g.col = c;
  },
  seatoot(g) {
    const c = g.col;
    seaTube(
      g,
      [
        [0, 0, -0.2],
        [0, 0.4, -0.2],
        [0, 0.62, 0],
        [0, 0.64, 0.3]
      ],
      0.1,
      6
    );
    inside(g, [T3(0, 0.64, 0.24), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.1, 0.38, 0.5, 10));
    g.color('red').ball(0, 0.5, -0.42, 0.22, 8);
    g.col = c;
  },
  seabub(g) {
    const H = (z, h, r) =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 8) * Math.PI;
        return [Math.cos(a) * r, 0.06 + Math.sin(a) * h, z];
      });
    for (const [z, h, r] of [
      [-1.2, 1.7, 1.06],
      [0.1, 2.7, 1.1],
      [1.4, 1.7, 1.06]
    ])
      seaTube(g, H(z, h, r), 0.07, 5);
    seaTube(
      g,
      [
        [0, 1.76, -1.2],
        [0, 2.5, -0.6],
        [0, 2.76, 0.1],
        [0, 2.5, 0.8],
        [0, 1.76, 1.4]
      ],
      0.07,
      5
    );
    g.edge = [1, 1, 1];
    for (const s of [-1, 1]) {
      g.line([s * 0.7, 1.5, 0.5], [s * 0.45, 2.2, 0.25]);
      g.line([s * 0.8, 1.2, 0.8], [s * 0.62, 1.7, 0.6]);
    }
    g.edge = null;
  },
  // Blot
  seaperch(g) {
    if (seaSolid(g)) {
      g.cyl(0, 0, 0, 2.45, 2.35, 1.2, 9).cyl(0, 1.2, 0, 2.35, 1.8, 0.4, 9);
      return;
    }
    const N = 9,
      V = [],
      F = [];
    for (const [y, r] of [
      [0, 2.5],
      [0.9, 2.3],
      [1.6, 1.8]
    ])
      for (let i = 0; i < N; i++) {
        const a = (i / N) * 6.2832,
          k = r * (y > 1.5 ? 1 : 1 + (((i * 7 + y * 10) % 3) - 1) * 0.07);
        V.push([Math.cos(a) * k, y, Math.sin(a) * k]);
      }
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < N; i++) {
        const n = (i + 1) % N,
          a = j * N + i,
          b = j * N + n;
        F.push([a, a + N, b + N, b]);
      }
    F.push(
      [...Array(N).keys()].map(i => 3 * N - 1 - i),
      [...Array(N).keys()]
    );
    g.solid(V, F);
  },
  seaface(g) {
    const c = g.col;
    seaRev(
      g,
      [
        [1.15, 0],
        [1.62, 0.5],
        [1.62, 1.1],
        [1.25, 1.7]
      ],
      { n: 14 }
    );
    g.color('black');
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 2 - 0.32 + i * 0.107,
        b = a + 0.107,
        y = t => 0.52 - Math.cos((t - Math.PI / 2) * 4.2) * 0.13 + 0.1;
      seaTube(
        g,
        [
          [Math.cos(a) * 1.63, y(a), Math.sin(a) * 1.63],
          [Math.cos(b) * 1.63, y(b), Math.sin(b) * 1.63]
        ],
        0.045,
        4
      );
    }
    g.color('seaCor4');
    for (const s of [-1, 1]) g.ball(s * 0.74, 0.42, 1.4, 0.14, 6);
    g.col = c;
  },
  seaball(g, s) {
    const c = g.col,
      a = s * 0.717;
    inside(g, [T3(0, 0.56, 0), RY(a)], () => {
      g.ball(0, 0, 0, 0.5, 12);
      g.color('black').ball(0, 0.02, 0.22, 0.34, 10);
      g.color('white').ball(-0.12, 0.16, 0.48, 0.1, 6).ball(0.1, -0.1, 0.5, 0.05, 5);
    });
    g.col = c;
  },
  seacollar(g) {
    seaRev(
      g,
      [
        [1.25, 0],
        [1.85, 0.3],
        [1.7, 0.6]
      ],
      { n: 14, rings: [0, 1, 2] }
    );
  },
  seamantle(g, k) {
    const c = g.col;
    if (k)
      seaRev(
        g,
        [
          [1.62, 0],
          [1.2, 1.2],
          [0.55, 2.3],
          [0.001, 2.85]
        ],
        { n: 14, rings: [0] }
      );
    else
      seaRev(
        g,
        [
          [1.7, 0],
          [1.88, 1],
          [1.62, 2.1]
        ],
        { n: 14, rings: [0, 2] }
      );
    g.color('seaInk2');
    for (const [a, h, r, q] of k
      ? [
          [1.2, 0.5, 1.45, 0.2],
          [2.3, 0.9, 1.3, 0.16],
          [4.4, 0.6, 1.42, 0.22],
          [5.5, 1.1, 1.22, 0.14]
        ]
      : [
          [0.9, 0.8, 1.84, 0.24],
          [2, 1.5, 1.76, 0.2],
          [3.4, 0.7, 1.82, 0.26],
          [4.7, 1.4, 1.78, 0.2],
          [5.8, 0.9, 1.86, 0.18]
        ])
      g.ball(Math.cos(a) * r, h, Math.sin(a) * r, q, 7);
    g.col = c;
  },
  seaflap(g, s) {
    seaCut(
      g,
      (s > 0 ? L => L : L => L.map(([x, y]) => [-x, y]).reverse())([
        [0, -0.1],
        [1.5, 0.3],
        [1.9, 0.8],
        [1.3, 1.5],
        [-0.25, 2]
      ]),
      -0.1,
      0.1
    );
  },
  seaarm(g, v) {
    const t = v ? Math.PI / 4 : Math.PI / 2,
      C = Math.cos(t),
      S = Math.sin(t),
      P = [
        [1.42, 2],
        [2.3, 1.98],
        [2.9, 1.2],
        [3.15, 0.5],
        [3.65, 0.28],
        [4.1, 0.5],
        [3.95, 0.95]
      ];
    seaTube(
      g,
      P.map(([r, y]) => [C * r, y, S * r]),
      [0.42, 0.4, 0.34, 0.28, 0.22, 0.17, 0.08],
      7
    );
    const c = g.col;
    g.color('seaCor4');
    for (const [r, y, q] of [
      [2.72, 1.75, 0.13],
      [3.2, 1.0, 0.11],
      [3.62, 0.52, 0.09]
    ])
      g.ball(C * r, y, S * r, q, 5);
    g.col = c;
  },
  seafeeler(g, s) {
    const c = g.col,
      P = [
        [s * 0.62, 2.05, 1.25],
        [s * 1.3, 1.95, 2.3],
        [s * 2.1, 2.5, 2.95],
        [s * 2.7, 3.8, 2.9],
        [s * 3, 5.2, 2.4]
      ];
    seaTube(g, P, [0.22, 0.2, 0.17, 0.15, 0.13], 6);
    inside(g, [T3(s * 3.06, 5.75, 2.2), RZ(-s * 0.15), new THREE.Matrix4().makeScale(0.36, 0.85, 0.2)], () =>
      g.ball(0, 0, 0, 1, 10)
    );
    g.color('seaCor4');
    for (let i = 0; i < 3; i++) g.ball(s * 3.04, 5.4 + i * 0.34, 2.4, 0.1, 5);
    g.col = c;
  },
  seabow(g) {
    const c = g.col;
    for (const s of [-1, 1])
      g.solid(
        [
          [s * 0.08, 0.12, -0.1],
          [s * 0.72, -0.12, -0.12],
          [s * 0.72, -0.12, 0.12],
          [s * 0.08, 0.12, 0.1],
          [s * 0.08, 0.4, -0.1],
          [s * 0.72, 0.64, -0.12],
          [s * 0.72, 0.64, 0.12],
          [s * 0.08, 0.4, 0.1]
        ],
        s > 0 ? SIX : flip(SIX)
      );
    g.color('gold').ball(0, 0.26, 0, 0.18, 8);
    g.col = c;
  }
});
// how the people of the Deep End are dressed
Object.assign(FOLK, {
  seapenny: {
    boots: 'gold',
    hand: 'skin',
    ears: 1,
    v: [84, 91, 88, 93],
    body(g, belt) {
      belt('gold', 'white');
      g.color('white').box(0, 1.0, 0.46, 0.3, 0.3, 0.1);
      g.color('red').box(0, 1.08, 0.52, 0.2, 0.12, 0.04);
    },
    head(g) {
      g.color('brown').ball(0, 0.6, -0.16, 0.6, 12);
    },
    hat(g) {
      const c = g.col;
      g.box(0, 0.48, 0.5, 1, 0.5, 0.2);
      g.color(PANE).box(0, 0.54, 0.6, 0.8, 0.34, 0.06);
      g.color('black').box(0, 0.62, -0.02, 1.24, 0.12, 1.1);
      g.col = c;
      seaTube(
        g,
        [
          [0.5, 0.1, 0.5],
          [0.74, 0.2, 0.3],
          [0.74, 1.6, 0.05]
        ],
        0.1,
        6
      );
      g.color('gold').cyl(0.74, 1.55, 0.05, 0.13, 0.13, 0.2, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('black');
      seaTube(
        g,
        [
          [X, Y + 0.7, -0.1],
          [X, Y - 0.4, 0.6],
          [X, 0.12, 1.1]
        ],
        0.07,
        5
      );
      g.color('gold').cyl(X, 0.06, 1.2, 0.42, 0.42, 0.1, 12);
      g.color('red').box(X, Y + 0.1, 0.25, 0.24, 0.3, 0.3);
    }
  },
  seadunk: {
    boots: 'black',
    hand: 'white',
    v: [50, 57, 62, 57],
    body(g, belt) {
      g.color('gold');
      for (const y of [0.55, 0.9, 1.2]) for (const s of [-1, 1]) g.ball(s * 0.2, y, 0.64 - y * 0.13, 0.07, 6);
      g.color('gold').cyl(0, 1.3, 0, 0.5, 0.48, 0.1, 12);
    },
    head(g) {
      g.color('white').cyl(0, -0.12, 0.16, 0.34, 0.5, 0.42, 10).ball(0, 0.32, 0.56, 0.14, 6);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.84, 0, 0.58, 0.74, 0.4, 14).cyl(0, 1.24, 0, 0.74, 0.6, 0.14, 14);
      g.color('navy').cyl(0, 0.78, 0, 0.62, 0.62, 0.2, 14).box(0, 0.76, 0.55, 0.8, 0.08, 0.4);
      g.color('gold').ball(0, 1.06, 0.66, 0.14, 7);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('seaWood');
      inside(g, [T3(X, Y + 0.1, 0.3), RX(Math.PI / 2)], () => {
        for (let i = 0; i < 10; i++) {
          const a = i * 0.6283,
            b = a + 0.6283;
          seaTube(
            g,
            [
              [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55],
              [Math.cos(b) * 0.55, 0, Math.sin(b) * 0.55]
            ],
            0.08,
            5
          );
        }
        for (let i = 0; i < 3; i++) inside(g, [RY(i * 1.047)], () => g.box(0, -0.05, 0, 1.4, 0.1, 0.1));
      });
    }
  },
  seabrine: {
    boots: 'teal',
    hand: 'teal',
    ears: 1,
    v: [76, 83, 81, 88],
    body(g, belt) {
      g.color('lime').box(0, 0.95, 0.5, 0.3, 0.8, 0.1);
      g.color('seaBlue').box(-0.32, 0.6, 0.58, 0.24, 0.28, 0.1);
      g.color('red').box(-0.36, 0.9, 0.58, 0.05, 0.24, 0.05);
    },
    head(g) {
      g.color('white').ball(-0.4, 0.82, -0.2, 0.34, 8).ball(0.4, 0.82, -0.2, 0.34, 8).ball(0, 0.95, -0.24, 0.4, 8);
    },
    hat(g) {
      const c = g.col;
      g.color('dark').box(0, 0.56, 0.04, 1.24, 0.14, 1.1);
      g.col = c;
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.26, 0.6, 0.5), RX(Math.PI / 2)], () => {
          g.col = c;
          g.cyl(0, 0, 0, 0.27, 0.25, 0.2, 10);
          g.color(PANE).cyl(0, 0.2, 0, 0.19, 0.19, 0.04, 10);
        });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('#8fe3d0').cyl(X, Y - 0.3, 0.15, 0.3, 0.3, 0.8, 10);
      g.color('white').cyl(X, Y + 0.5, 0.15, 0.32, 0.3, 0.16, 10);
      g.color('lime')
        .ball(X - 0.1, Y, 0.44, 0.07, 5)
        .ball(X + 0.12, Y + 0.2, 0.42, 0.06, 5)
        .ball(X, Y - 0.15, 0.45, 0.05, 5);
    }
  },
  seanori: {
    boots: 'brown',
    hand: 'skin2',
    v: [69, 72, 76, 72],
    body(g, belt) {
      g.color('white').box(0, 0.36, 0.55, 0.84, 0.8, 0.18);
      g.color('teal').box(0, 0.6, 0.66, 0.4, 0.3, 0.06);
      belt('white', 'teal');
    },
    head(g) {
      g.color('grey').ball(0, 0.62, -0.2, 0.6, 12);
      g.color('gold');
      for (const s of [-1, 1])
        for (let i = 0; i < 8; i++)
          g.box(s * 0.22 + Math.cos(i * 0.785) * 0.17, 0.54 + Math.sin(i * 0.785) * 0.17, 0.57, 0.07, 0.07, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.8, 0, 0.68, 0.7, 0.7, 14);
      for (const s of [-1, 1]) g.box(s * 0.82, 1.2, 0, 0.3, 0.14, 0.4);
      g.color('seaCor2').cyl(0, 1.46, 0, 0.64, 0.64, 0.05, 14).ball(0.2, 1.52, 0.1, 0.14, 6);
      g.color('green').ball(-0.24, 1.52, -0.1, 0.12, 6).ball(0.1, 1.52, -0.3, 0.1, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel').cyl(X, Y - 0.3, 0.1, 0.06, 0.06, 1.7, 6);
      inside(g, [T3(X, Y - 0.5, 0.25)], () => g.cyl(0, 0, 0, 0.2, 0.32, 0.26, 10));
    }
  },
  seawick: {
    boots: 'gold',
    hand: 'skin',
    v: [57, 55, 52, 50],
    body(g, belt) {
      g.color('navy').box(0, 0.85, 0.54, 0.1, 0.9, 0.12);
      for (const y of [0.5, 0.85, 1.2]) g.box(0, y, 0.68 - y * 0.14, 0.34, 0.08, 0.06);
      g.color('navy').cyl(0, 1.26, 0, 0.54, 0.48, 0.16, 12);
    },
    head(g) {
      g.color('white').cyl(0, -0.3, 0.26, 0.1, 0.46, 0.62, 9).ball(-0.2, 0.82, 0.5, 0.1, 6).ball(0.2, 0.82, 0.5, 0.1, 6);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, -0.1, 0.98, 0.7, 0.14, 14);
      g.ball(0, 0.84, 0, 0.64, 14, 0.8);
      g.box(0, 0.72, -0.9, 0.8, 0.08, 0.6);
      g.color('navy').cyl(0, 0.86, 0, 0.68, 0.66, 0.12, 14);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('seaWood').cyl(X, 0.5, 0.1, 0.07, 0.07, 2.6, 6);
      g.color('seaPath');
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785;
        seaTube(
          g,
          [
            [X, 0.6, 0.1],
            [X + Math.cos(a) * 0.28, 0.3, 0.1 + Math.sin(a) * 0.28],
            [X + Math.cos(a) * 0.4, 0.04, 0.1 + Math.sin(a) * 0.4]
          ],
          [0.1, 0.1, 0.06],
          5
        );
      }
      g.color('red').cyl(X, 0.5, 0.1, 0.16, 0.12, 0.24, 8);
    }
  },
  searipple: {
    boots: 'teal',
    hand: 'skin2',
    v: [81, 86, 90, 86, 81],
    body(g, belt) {
      g.edge = [1, 1, 1];
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236 + j * 0.26,
            r = 0.75 - j * 0.09,
            y = 0.42 + j * 0.28,
            q = t => [Math.cos(t) * r, y + Math.sin((t - a) * 6) * 0.1, Math.sin(t) * r];
          g.line(q(a), q(a + 0.26));
          g.line(q(a + 0.26), q(a + 0.5236));
        }
      g.edge = null;
      g.color('teal').solid(
        [
          [-0.1, 0.4, -0.6],
          [0.1, 0.4, -0.6],
          [0.7, 0.16, -1.5],
          [0, 0.3, -1.25],
          [-0.7, 0.16, -1.5],
          [0, 0.5, -1]
        ],
        [
          [0, 5, 1],
          [1, 5, 3, 2],
          [5, 0, 4, 3],
          [0, 1, 2, 3],
          [0, 3, 4]
        ]
      );
      belt('seaCor4', 'gold');
    },
    head(g) {
      g.color('teal').ball(0, 0.6, -0.18, 0.62, 12).cyl(-0.5, -0.5, -0.2, 0.1, 0.24, 1, 7).cyl(0.5, -0.5, -0.2, 0.1, 0.24, 1, 7);
    },
    hat(g) {
      const c = g.col;
      g.color('gold').cyl(0, 0.82, 0, 0.6, 0.64, 0.16, 14);
      g.col = c;
      for (let i = 0; i < 5; i++) {
        const a = Math.PI / 2 + (i - 2) * 0.55;
        inside(g, [T3(Math.cos(a) * 0.56, 0.98, Math.sin(a) * 0.56), RY(Math.PI / 2 - a)], () =>
          seaCut(
            g,
            [
              [-0.06, 0],
              [0.06, 0],
              [0.2, 0.36 - Math.abs(i - 2) * 0.06],
              [0, 0.5 - Math.abs(i - 2) * 0.08],
              [-0.2, 0.36 - Math.abs(i - 2) * 0.06]
            ],
            -0.05,
            0.05
          )
        );
      }
      g.color('white').ball(0, 1.04, 0.64, 0.1, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('seaCor2');
      inside(g, [T3(X, Y, 0.1), RZ(-0.5), RX(0.2)], () => {
        for (let i = 0; i < 5; i++) g.cyl(0, -0.2 + i * 0.2, 0, 0.34 - i * 0.06, 0.28 - i * 0.06, 0.22, 9);
        g.color('seaCor4').cyl(0, -0.3, 0.06, 0.14, 0.26, 0.12, 8);
      });
    }
  },
  seaclonk: {
    boots: 'slate',
    hand: 'white',
    v: [41, 48, 41],
    body(g, belt) {
      g.color('seaBrass').cyl(0, 1.16, 0, 0.72, 0.54, 0.3, 12);
      g.color('slate').box(0, 0.5, 0.6, 0.5, 0.4, 0.16);
      belt('dark', 'steel');
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.55, 0, 0.86, 16, 0.96);
      g.cyl(0, -0.22, 0, 0.8, 0.74, 0.2, 14);
      g.color('white').cyl(0, 1.32, 0, 0.16, 0.12, 0.2, 8);
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.74, 0.6, 0.1), RZ((-s * Math.PI) / 2)], () => {
          g.col = c;
          g.cyl(0, 0, 0, 0.34, 0.32, 0.16, 10);
          g.color(PANE).cyl(0, 0.16, 0, 0.22, 0.22, 0.03, 10);
        });
      g.col = c;
      inside(g, [T3(0, 0.52, 0.74), RX(Math.PI / 2)], () => {
        g.cyl(0, 0, 0, 0.5, 0.46, 0.18, 14);
        g.color('#0d3650').cyl(0, 0.18, 0, 0.36, 0.36, 0.03, 14);
      });
      g.color('white').ball(-0.13, 0.56, 0.95, 0.07, 6).ball(0.13, 0.56, 0.95, 0.07, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('slate')
        .cyl(X, Y - 0.8, 0.15, 0.3, 0.3, 0.12, 8)
        .cyl(X, Y - 0.14, 0.15, 0.3, 0.1, 0.22, 8);
      g.color('#fff0a8').cyl(X, Y - 0.68, 0.15, 0.22, 0.22, 0.54, 8);
      g.color('gold').cyl(X, Y + 0.08, 0.15, 0.05, 0.05, 0.2, 5);
    }
  }
});
