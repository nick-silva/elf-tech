/* ===== shapes for the plumbing shop and for the level under it, all of them starting with plumb ===== */
Object.assign(TURN, {
  plumbtube: 4,
  plumblip: 4,
  plumbring: 4,
  plumbloo: 4,
  plumbbath: 4,
  plumbsink: 4,
  plumbrack: 4,
  plumbfits: 2,
  plumbbunk: 2,
  plumbbumper: 4,
  plumbdesk: 4
});
// a round pipe through a list of points
const plumbHose = (g, P, R, seg = 8) => {
  const e = g.noEdge;
  g.noEdge = true;
  for (let i = 0; i < P.length - 1; i++) {
    const a = V3(...P[i]),
      b = V3(...P[i + 1]).sub(a),
      l = b.length(),
      m = new THREE.Matrix4()
        .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), b.normalize()))
        .setPosition(a),
      r = Array.isArray(R) ? R[i] : R,
      q = Array.isArray(R) ? R[i + 1] : R;
    inside(g, [m], () => g.cyl(0, 0, 0, r, q, l, seg, i === 0 || i === P.length - 2));
    if (i) g.ball(...P[i], r, seg);
  }
  g.noEdge = e;
};
// a flat outline [x, y], anticlockwise, pushed out from z0 to z1
const plumbCut = (g, L, z0, z1) => {
  const n = L.length,
    F = [[...L.keys()].map(i => i + n), [...L.keys()].reverse()];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    F.push([i, j, j + n, i + n]);
  }
  g.solid([...L.map(([x, y]) => [x, y, z0]), ...L.map(([x, y]) => [x, y, z1])], F);
};
// a quarter of a thick ring, in the corner where x and z are both more than 0: inner and outer radius
const plumbArcq = (g, r0, r1, h, n = 5) => {
  const p = (r, i, y) => {
      const a = ((i / n) * Math.PI) / 2;
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    },
    V = [],
    F = [],
    keep = g.noEdge;
  for (let i = 0; i <= n; i++) V.push(p(r0, i, 0), p(r1, i, 0), p(r1, i, h), p(r0, i, h));
  for (let i = 0; i < n; i++) {
    const a = i * 4,
      b = a + 4;
    F.push([a, a + 1, b + 1, b], [a + 1, a + 2, b + 2, b + 1], [a + 2, a + 3, b + 3, b + 2], [a + 3, a, b, b + 3]);
  }
  F.push([3, 2, 1, 0], [n * 4, n * 4 + 1, n * 4 + 2, n * 4 + 3]);
  g.noEdge = true;
  g.solid(V, F);
  g.noEdge = keep;
  for (let i = 0; i < n; i++) {
    g.line(p(r1, i, 0), p(r1, i + 1, 0));
    g.line(p(r1, i, h), p(r1, i + 1, h));
    g.line(p(r0, i, h), p(r0, i + 1, h));
  }
  for (const i of [0, n]) g.line(p(r1, i, 0), p(r1, i, h));
};
// a drop of water, point up
const plumbDrop = (g, x, y, z, s) => {
  g.ball(x, y, z, 0.5 * s, 10);
  g.cyl(x, y + 0.22 * s, z, 0.45 * s, 0, 0.75 * s, 10, false);
};
const plumbHex = (g, r0, r1, h, y = 0) => {
  const A = i => {
    const a = (i / 6) * Math.PI * 2;
    return [Math.cos(a), Math.sin(a)];
  };
  for (let i = 0; i < 6; i++) {
    const [a, b] = A(i),
      [c, d] = A(i + 1);
    g.solid(
      [
        [a * r0, y, b * r0],
        [a * r1, y, b * r1],
        [c * r1, y, d * r1],
        [c * r0, y, d * r0],
        [a * r0, y + h, b * r0],
        [a * r1, y + h, b * r1],
        [c * r1, y + h, d * r1],
        [c * r0, y + h, d * r0]
      ],
      [
        [0, 1, 2, 3],
        [7, 6, 5, 4],
        [1, 5, 6, 2],
        [4, 0, 3, 7]
      ]
    );
  }
};
// letters, five high and three wide: rows from the top
const PLUMBABC = {
  A: '010101111101101',
  B: '110101110101110',
  C: '011100100100011',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '011100101101011',
  H: '101101111101101',
  I: '111010010010111',
  J: '001001001101010',
  K: '101101110101101',
  L: '100100100100111',
  M: '1000111011101011000110001',
  N: '10011101101110011001',
  O: '010101101101010',
  P: '110101110100100',
  Q: '010101101110011',
  R: '110101110101101',
  S: '011100010001110',
  T: '111010010010010',
  U: '101101101101111',
  V: '101101101101010',
  W: '1000110001101011101110001',
  X: '101101010101101',
  Y: '101101010010010',
  Z: '111001010100111',
  '.': '000000000000010',
  '-': '000000111000000',
  '&': '010101010101011',
  "'": '010010000000000'
};
const plumbType = (g, s, x, y, z, k, d = 0.1) => {
  let X = x;
  for (const c of s) {
    const m = PLUMBABC[c];
    if (!m) {
      X += 2 * k;
      continue;
    }
    const w = m.length / 5;
    for (let r = 0; r < 5; r++)
      for (let a = 0; a < w; a++)
        if (m[r * w + a] === '1' && (a === 0 || m[r * w + a - 1] !== '1')) {
          let b = a;
          while (b < w - 1 && m[r * w + b + 1] === '1') b++;
          g.box(X + ((a + b) / 2) * k, y + (4 - r) * k, z, (b - a + 1) * k, k * 1.02, d);
        }
    X += (w + 1) * k;
  }
};
Object.assign(SHAPE, {
  // the street
  plumbslab(g) {
    g.box(0, 0, 0, 8, 0.4, 8);
    g.edge = dark(g.col);
    for (const q of [-3.7, 3.7]) {
      g.line([-3.7, 0.41, q], [3.7, 0.41, q]);
      g.line([q, 0.41, -3.7], [q, 0.41, 3.7]);
    }
    g.edge = null;
  },
  plumbgrid(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.15, 1.1, 0.14, 16);
    g.color('#1d2732');
    for (let i = -2; i < 3; i++) g.box(0, 0.1, i * 0.36, 1.9 - Math.abs(i) * 0.42, 0.06, 0.14);
    g.col = c;
  },
  plumbpool(g) {
    const c = g.col;
    g.noEdge = true;
    g.cyl(0, 0, 0, 1.5, 1.45, 0.06, 16).cyl(1.1, 0, 0.7, 0.9, 0.85, 0.055, 14).cyl(-1, 0, -0.6, 0.8, 0.75, 0.055, 14);
    g.noEdge = false;
    g.edge = [1, 1, 1];
    for (const [x, z, r] of [
      [-0.3, 0, 0.6],
      [1.1, 0.7, 0.4]
    ])
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.2832,
          b = ((i + 1) / 14) * 6.2832;
        g.line([x + Math.cos(a) * r, 0.08, z + Math.sin(a) * r * 0.8], [x + Math.cos(b) * r, 0.08, z + Math.sin(b) * r * 0.8]);
      }
    g.edge = null;
    g.col = c;
  },
  // the Down Pipe
  plumbfoot(g) {
    g.box(0, 0, 0, 5.6, 0.4, 5.6);
    const c = g.col;
    g.color('gold');
    for (const x of [-2.4, 2.4]) for (const z of [-2.4, 2.4]) g.cyl(x, 0.4, z, 0.26, 0.22, 0.16, 6);
    g.col = c;
  },
  plumbtube(g) {
    plumbArcq(g, 1.95, 2.35, 1.2);
  },
  plumblip(g) {
    const c = g.col;
    plumbArcq(g, 1.95, 2.7, 0.4);
    g.color('gold');
    for (const a of [0.35, 1.22]) g.cyl(Math.cos(a) * 2.32, 0.4, Math.sin(a) * 2.32, 0.15, 0.12, 0.1, 6);
    g.col = c;
  },
  plumbhole(g) {
    const c = g.col;
    g.noEdge = true;
    g.cyl(0, 0, 0, 1.95, 1.95, 0.24, 20);
    g.noEdge = false;
    g.edge = hex('#33455a');
    for (const r of [1.4, 0.9, 0.4])
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832,
          b = ((i + 1) / 16) * 6.2832;
        g.line([Math.cos(a) * r, 0.26, Math.sin(a) * r], [Math.cos(b) * r, 0.26, Math.sin(b) * r]);
      }
    g.edge = null;
    g.col = c;
  },
  plumblid(g) {
    const c = g.col;
    g.color('plumbIron').box(-0.8, 0, 0, 0.3, 0.5, 0.6).box(0.8, 0, 0, 0.3, 0.5, 0.6);
    g.col = c;
    inside(g, [T3(0, 0.3, 0), RX(-0.32)], () => {
      inside(g, [T3(0, 2.4, 0), RX(Math.PI / 2)], () => {
        g.cyl(0, -0.2, 0, 2.5, 2.5, 0.36, 22);
        g.color('white').cyl(0, 0.16, 0, 2, 2, 0.04, 22);
      });
      g.col = c;
      inside(g, [T3(0, 1.75, 0.23)], () => {
        plumbCut(
          g,
          [
            [0, 0],
            [0.95, 1.05],
            [0.4, 1.05],
            [0.4, 1.9],
            [-0.4, 1.9],
            [-0.4, 1.05],
            [-0.95, 1.05]
          ],
          0,
          0.08
        );
      });
    });
    g.col = c;
  },
  plumbarrow(g) {
    const c = g.col;
    g.color('plumbIron').box(0, 0, 0, 0.3, 3.4, 0.3).box(0, 0, 0, 0.9, 0.16, 0.9);
    g.col = c;
    g.box(0, 2.2, 0.2, 2.2, 1.2, 0.16);
    g.color('black');
    plumbType(g, 'JOB', -0.62, 2.46, 0.3, 0.13, 0.06);
    g.col = c;
    inside(g, [T3(0, 1.1, 0.2)], () =>
      plumbCut(
        g,
        [
          [1.3, 0.5],
          [0.6, 1],
          [0.6, 0.72],
          [-1.1, 0.72],
          [-1.1, 0.28],
          [0.6, 0.28],
          [0.6, 0]
        ],
        -0.08,
        0.08
      )
    );
    g.col = c;
  },
  // the shop
  plumbdesk(g) {
    const c = g.col;
    g.box(0, 0, 0, 4.4, 1.5, 1.2);
    g.color('plumbCream').box(0, 1.5, 0, 4.7, 0.2, 1.5);
    g.edge = dark(c);
    for (const x of [-1.1, 0, 1.1]) g.line([x, 0.1, 0.61], [x, 1.4, 0.61]);
    g.edge = null;
    g.color('plumbIron').box(1.2, 1.7, -0.1, 1.1, 0.6, 0.8);
    g.color('lime').box(1.2, 2, 0.31, 0.7, 0.2, 0.04);
    g.color('gold').cyl(-0.4, 1.7, 0.2, 0.28, 0.1, 0.22, 10).ball(-0.4, 1.96, 0.2, 0.07, 5);
    g.color('white').box(-1.5, 1.7, 0.1, 0.8, 0.05, 0.6);
    g.col = c;
  },
  plumbfits(g) {
    const c = g.col;
    g.box(-1.6, 0, 0, 0.16, 3.4, 0.9).box(1.6, 0, 0, 0.16, 3.4, 0.9).box(0, 0, -0.4, 3.1, 3.4, 0.1);
    for (let j = 0; j < 3; j++) {
      g.col = c;
      const y = 0.2 + j * 1.08;
      g.box(0, y, 0, 3.06, 0.14, 0.9);
      for (let i = 0; i < 3; i++) {
        const x = -1 + i,
          q = (i + j) % 3;
        g.color(['plumbCop', 'plumbSteel', 'gold', 'plumbTurq'][(i + j * 2) % 4]);
        if (q === 0)
          plumbHose(
            g,
            [
              [x - 0.3, y + 0.3, 0],
              [x + 0.15, y + 0.3, 0],
              [x + 0.15, y + 0.8, 0]
            ],
            0.16,
            7
          );
        else if (q === 1)
          (plumbHose(
            g,
            [
              [x - 0.36, y + 0.3, 0],
              [x + 0.36, y + 0.3, 0]
            ],
            0.16,
            7
          ),
            g.cyl(x, y + 0.3, 0, 0.16, 0.16, 0.5, 7));
        else g.cyl(x, y + 0.14, 0, 0.3, 0.3, 0.3, 6).cyl(x, y + 0.44, 0, 0.16, 0.16, 0.24, 8);
      }
    }
    g.col = c;
    g.box(0, 3.4, 0, 3.36, 0.14, 0.9);
  },
  plumbloo(g) {
    const c = g.col;
    g.cyl(0, 0, 0.25, 0.5, 0.42, 0.5, 12).cyl(0, 0.5, 0.3, 0.42, 0.78, 0.55, 14);
    g.color('plumbCop2').cyl(0, 1.05, 0.3, 0.84, 0.84, 0.12, 16);
    g.color('plumbWater').cyl(0, 1.17, 0.3, 0.5, 0.5, 0.02, 14);
    g.col = c;
    g.box(0, 0.4, -0.7, 1.5, 1.9, 0.6).box(0, 2.3, -0.7, 1.66, 0.14, 0.74);
    g.color('gold').box(0.45, 1.85, -0.36, 0.34, 0.12, 0.12);
    g.col = c;
  },
  plumbbunk(g, k) {
    const c = g.col,
      h = k ? 0.9 : 1.6;
    for (const x of [-1.95, 1.95]) for (const z of [-0.95, 0.95]) g.box(x, 0, z, 0.2, h, 0.2);
    g.box(0, 0.3, 0, 3.7, 0.2, 1.9);
    if (k) g.box(0, 0.74, 0.95, 3.7, 0.12, 0.1);
    else
      g.box(-1.2, 0, 1.12, 0.1, 1.6, 0.1)
        .box(-0.6, 0, 1.12, 0.1, 1.6, 0.1)
        .box(-0.9, 0.4, 1.12, 0.5, 0.08, 0.1)
        .box(-0.9, 0.9, 1.12, 0.5, 0.08, 0.1);
    g.color('white').box(0, 0.5, 0, 3.6, 0.22, 1.76).box(1.35, 0.72, 0, 0.7, 0.18, 1.3);
    g.color(k ? 'plumbTurq' : 'plumbPlum').box(-0.5, 0.72, 0, 2.5, 0.1, 1.78);
    g.col = c;
  },
  plumbbath(g) {
    const c = g.col;
    for (const [x, z] of [
      [-1.3, -0.6],
      [1.3, -0.6],
      [-1.3, 0.6],
      [1.3, 0.6]
    ]) {
      g.color('gold').ball(x, 0.16, z, 0.18, 6);
    }
    g.col = c;
    g.box(0, 0.25, 0, 3.8, 0.2, 1.8)
      .box(-1.85, 0.25, 0, 0.2, 1.05, 1.9)
      .box(1.85, 0.25, 0, 0.2, 1.05, 1.9)
      .box(0, 0.25, -0.9, 3.8, 1.05, 0.2)
      .box(0, 0.25, 0.9, 3.8, 1.05, 0.2);
    g.color('plumbWater').box(0, 0.45, 0, 3.6, 0.62, 1.7);
    g.noEdge = true;
    g.color('white').ball(1.1, 1.08, 0.2, 0.32, 7).ball(1.4, 1.06, -0.3, 0.26, 7).ball(0.7, 1.05, -0.35, 0.22, 7);
    g.noEdge = false;
    g.color('plumbSteel').box(-1.85, 1.3, 0, 0.16, 0.5, 0.3).box(-1.6, 1.7, 0, 0.6, 0.14, 0.16);
    g.col = c;
  },
  plumbducky(g) {
    const c = g.col;
    g.ball(0, 0.2, 0, 0.42, 10, 0.75).ball(0, 0.72, 0.2, 0.27, 8);
    g.solid(
      [
        [-0.12, 0.2, -0.3],
        [0.12, 0.2, -0.3],
        [0.12, 0.5, -0.62],
        [-0.12, 0.5, -0.62]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 1, 0]
      ]
    );
    g.color('orange').box(0, 0.64, 0.5, 0.26, 0.1, 0.2);
    g.color('black').ball(-0.13, 0.8, 0.4, 0.05, 5).ball(0.13, 0.8, 0.4, 0.05, 5);
    g.col = c;
  },
  plumbsink(g) {
    const c = g.col;
    g.box(0, 0, 0, 3, 1.7, 1.4);
    g.color('white').box(0, 1.7, 0, 3.2, 0.2, 1.6);
    g.color('plumbSteel').box(-0.4, 1.86, 0.05, 1.4, 0.06, 1);
    g.color('plumbWater').box(-0.4, 1.9, 0.05, 1.2, 0.03, 0.8);
    g.color('gold');
    plumbHose(
      g,
      [
        [-0.4, 1.9, -0.55],
        [-0.4, 2.9, -0.55],
        [-0.4, 3, -0.1],
        [-0.4, 2.7, 0.05]
      ],
      0.1,
      6
    );
    g.color('plumbWater');
    plumbDrop(g, -0.4, 2.35, 0.05, 0.24);
    g.color('plumbRose').cyl(1.05, 1.9, 0.1, 0.24, 0.28, 0.5, 8);
    g.color('plumbDeep').box(-0.72, 0.2, 0.71, 1.3, 1.3, 0.05).box(0.74, 0.2, 0.71, 1.3, 1.3, 0.05);
    g.col = c;
  },
  // the front and the roof
  plumbawn(g) {
    const c = g.col;
    for (let i = 0; i < 5; i++) {
      g.color(i % 2 ? 'plumbCream' : 'plumbTurq');
      const x = -1.6 + i * 0.8;
      g.solid(
        [
          [x - 0.4, 0.5, 0],
          [x + 0.4, 0.5, 0],
          [x + 0.4, 0, 1.3],
          [x - 0.4, 0, 1.3],
          [x - 0.4, 0.62, 0],
          [x + 0.4, 0.62, 0],
          [x + 0.4, 0.12, 1.3],
          [x - 0.4, 0.12, 1.3]
        ],
        [
          [3, 2, 1, 0],
          [4, 5, 6, 7],
          [0, 1, 5, 4],
          [2, 3, 7, 6],
          [1, 2, 6, 5],
          [3, 0, 4, 7]
        ]
      );
      g.box(x, -0.24, 1.27, 0.78, 0.28, 0.06);
    }
    g.col = c;
  },
  plumbtankleg(g) {
    const c = g.col;
    g.color('plumbDeep').box(0, 0, 0, 2.7, 1, 2.7);
    g.color('gold').box(0, 0.3, 1.36, 1, 0.4, 0.05);
    g.col = c;
    for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) g.box(x, 0, z, 0.24, 1, 0.24);
    g.box(0, 1, 0, 3, 0.2, 3);
    g.edge = [1, 1, 1];
    g.edge = null;
    g.col = c;
  },
  plumbtank(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.6, 1.6, 3, 16);
    g.color('plumbIron');
    for (const y of [0.4, 2.4]) g.cyl(0, y, 0, 1.66, 1.66, 0.16, 16, false);
    g.edge = dark(c);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832;
      g.line([Math.cos(a) * 1.61, 0.05, Math.sin(a) * 1.61], [Math.cos(a) * 1.61, 2.95, Math.sin(a) * 1.61]);
    }
    g.edge = null;
    g.color('white');
    g.box(0, 0.8, 1.6, 0.24, 1.5, 0.08);
    g.color('plumbWater').box(0, 0.85, 1.63, 0.14, 0.9, 0.06);
    g.col = c;
  },
  plumbtanktop(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.8, 0.2, 1.1, 16);
    g.color('gold').ball(0, 1.2, 0, 0.2, 7);
    g.col = c;
  },
  plumbboard(g) {
    const c = g.col;
    g.box(0, 0.2, 0, 7.2, 2.6, 0.3);
    g.color('plumbCream').box(0, 0, 0, 7.2, 0.2, 0.5).box(0, 2.8, 0, 7.2, 0.16, 0.44);
    g.color('plumbIron').box(-2, 0, -0.7, 0.2, 0.2, 1.2).box(2, 0, -0.7, 0.2, 0.2, 1.2);
    for (const x of [-2, 2]) inside(g, [T3(x, 0.1, -1.2), RX(0.5)], () => g.box(0, 0, 0, 0.16, 1.9, 0.16));
    g.col = c;
  },
  plumbletter(g, q) {
    const w = (PLUMBABC[q[0]] || '').length / 5 || 3;
    plumbType(g, q, (-(w - 1) / 2) * 0.34, 0, 0, 0.34, 0.24);
  },
  plumbtrade(g) {
    const c = g.col;
    g.box(0, 0, 0, 6.6, 1.1, 0.18);
    g.color('plumbTurq').box(0, 0, 0.04, 6.6, 0.1, 0.14).box(0, 1, 0.04, 6.6, 0.1, 0.14);
    g.color('plumbDeep');
    plumbType(g, 'PLUMBING', -2.4, 0.21, 0.12, 0.145, 0.08);
    g.color('plumbWater');
    for (const s of [-1, 1]) plumbDrop(g, s * 2.92, 0.42, 0.14, 0.48);
    g.col = c;
  },
  // the big tap
  plumbtapfoot(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.8, 0.4, 2.8);
    g.color('gold');
    for (const x of [-1.1, 1.1]) for (const z of [-1.1, 1.1]) g.cyl(x, 0.4, z, 0.22, 0.18, 0.14, 6);
    g.col = c;
  },
  plumbtapbody(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.05, 0.8, 0.5, 14)
      .cyl(0, 0.5, 0, 0.8, 0.8, 1.7, 14)
      .cyl(0, 2.2, 0, 1.12, 1.12, 1.4, 14)
      .cyl(0, 3.6, 0, 1.12, 0.6, 0.4, 14)
      .cyl(0, 4, 0, 0.5, 0.5, 0.4, 10);
    g.col = c;
  },
  plumbtaparm(g) {
    plumbHose(
      g,
      [
        [0.9, 0.4, 0],
        [5, 0.4, 0],
        [6, 0.3, 0],
        [6.4, -0.3, 0]
      ],
      0.62,
      12
    );
  },
  plumbtapend(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.86, 0.78, 0.5, 14);
    g.color('plumbIron').cyl(0, -0.06, 0, 0.6, 0.6, 0.06, 12);
    g.col = c;
  },
  plumbtapwheel(g) {
    const c = g.col;
    g.color('plumbSteel').cyl(0, 0, 0, 0.3, 0.3, 0.5, 8);
    g.col = c;
    for (let i = 0; i < 4; i++)
      inside(g, [RY((i * Math.PI) / 2)], () => {
        g.box(0.95, 0.16, 0, 1.4, 0.22, 0.34);
        g.ball(1.7, 0.28, 0, 0.4, 8);
      });
    g.color('white').cyl(0, 0.5, 0, 0.46, 0.4, 0.14, 12);
    g.color('red').cyl(0, 0.64, 0, 0.2, 0.2, 0.04, 8);
    g.col = c;
  },
  plumbtapwater(g) {
    const c = g.col;
    g.noEdge = true;
    g.cyl(0, 0, 0, 0.66, 0.56, 11.4, 12);
    g.color('white');
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257;
      g.box(Math.cos(a) * 0.6, 0.6 + ((i * 2.3) % 4), Math.sin(a) * 0.6, 0.1, 4.2, 0.1);
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      g.ball(Math.cos(a) * 0.85, 0.1, Math.sin(a) * 0.85, 0.34, 6);
    }
    g.noEdge = false;
    g.col = c;
  },
  plumbbasin(g) {
    const c = g.col;
    for (let i = 0; i < 4; i++) inside(g, [RY((i * Math.PI) / 2)], () => plumbArcq(g, 1.9, 2.3, 1.3));
    g.color('plumbWater').cyl(0, 0, 0, 1.92, 1.92, 0.9, 18);
    g.edge = [1, 1, 1];
    for (const r of [0.7, 1.3])
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832,
          b = ((i + 1) / 16) * 6.2832;
        g.line([Math.cos(a) * r, 0.92, Math.sin(a) * r], [Math.cos(b) * r, 0.92, Math.sin(b) * r]);
      }
    g.edge = null;
    g.col = c;
  },
  // the yard
  plumbboiler(g) {
    const c = g.col;
    g.color('plumbIron').box(0, 0, 0, 4, 0.3, 3.8);
    g.col = c;
    g.cyl(0, 0.3, 0, 1.8, 1.8, 3.9, 18).cyl(0, 4.2, 0, 1.8, 0.9, 0.6, 18);
    g.color('gold').cyl(0, 1.1, 0, 1.86, 1.86, 0.18, 18, false).cyl(0, 3.5, 0, 1.86, 1.86, 0.18, 18, false);
    g.color('plumbIron').box(0, 0.55, 1.72, 1.6, 1.3, 0.3);
    g.color('glow').box(0, 0.75, 1.9, 1.1, 0.8, 0.04);
    g.color('plumbIron');
    for (const x of [-0.36, 0, 0.36]) g.box(x, 0.75, 1.93, 0.1, 0.8, 0.06);
    g.col = c;
  },
  plumbflue(g) {
    const c = g.col;
    plumbHose(
      g,
      [
        [0, 0, 0],
        [0, 3.6, 0],
        [0, 4.2, -0.5],
        [0, 6.4, -0.5]
      ],
      0.5,
      10
    );
    g.color('plumbIron').cyl(0, 1.2, 0, 0.6, 0.6, 0.2, 12);
    g.cyl(0, 6.4, -0.5, 0.95, 0.1, 0.6, 12);
    g.col = c;
  },
  plumbdial(g) {
    const c = g.col;
    inside(g, [T3(0, 0.7, -0.12), RX(Math.PI / 2)], () => {
      g.color('gold').cyl(0, 0, 0, 0.74, 0.74, 0.26, 16);
      g.col = c;
      g.cyl(0, 0.26, 0, 0.62, 0.62, 0.03, 16);
    });
    g.color('green').box(-0.34, 0.8, 0.2, 0.3, 0.1, 0.03);
    g.color('red').box(0.34, 0.8, 0.2, 0.3, 0.1, 0.03);
    inside(g, [T3(0, 0.7, 0.2), RZ(0.5)], () => g.color('black').box(0, -0.06, 0, 0.08, 0.56, 0.05));
    g.col = c;
  },
  plumbbend(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.3, 0.3, 10.2, 8);
    g.color('gold');
    for (const y of [0.5, 5.4, 9.6]) g.cyl(0, y, 0, 0.42, 0.42, 0.24, 8);
    g.color('plumbSteel').ball(0, 10.3, 0, 0.36, 8);
    g.col = c;
  },
  plumbrack(g) {
    const c = g.col;
    for (const x of [-2, 2]) {
      g.box(x, 0, 0, 0.24, 3.2, 0.24).box(x, 0, 0, 0.3, 0.2, 1.8);
      for (const y of [0.8, 1.8, 2.8]) g.box(x, y, 0.3, 0.2, 0.16, 1.1);
    }
    ['plumbCop', 'plumbSteel', 'plumbTurq', 'gold', 'plumbCop2', 'plumbSteel'].forEach((k, i) => {
      g.color(k);
      const r = 0.34 - (i % 3) * 0.06;
      inside(g, [T3(0, 1.3 + Math.floor(i / 2), 0.1 + (i % 2) * 0.6), RZ(Math.PI / 2)], () => {
        g.cyl(0, -2.6, 0, r, r, 5.2, 10);
        g.color('#26313d')
          .cyl(0, -2.62, 0, r * 0.7, r * 0.7, 0.02, 8)
          .cyl(0, 2.6, 0, r * 0.7, r * 0.7, 0.02, 8);
      });
    });
    g.col = c;
  },
  // the van
  plumbchas(g) {
    g.box(0, 0, 0, 3.9, 0.5, 8.4);
  },
  plumbwheel(g) {
    const c = g.col;
    inside(g, [T3(0, 0.85, 0), RZ(Math.PI / 2)], () => {
      g.cyl(0, -0.3, 0, 0.85, 0.85, 0.6, 16);
      g.color('plumbSteel').cyl(0, -0.34, 0, 0.46, 0.46, 0.68, 12);
      g.color('gold').cyl(0, -0.37, 0, 0.16, 0.16, 0.74, 6);
    });
    g.col = c;
  },
  plumbbumper(g) {
    g.box(0, 0, 0, 4.3, 0.4, 0.3);
    g.box(-2, 0, -0.2, 0.3, 0.4, 0.7).box(2, 0, -0.2, 0.3, 0.4, 0.7);
  },
  plumbcab(g) {
    const c = g.col,
      V = [
        [-1.95, 0, -1.4],
        [1.95, 0, -1.4],
        [1.95, 0, 1.4],
        [-1.95, 0, 1.4],
        [-1.95, 3.5, -1.4],
        [1.95, 3.5, -1.4],
        [1.95, 3.5, -0.6],
        [-1.95, 3.5, -0.6],
        [1.95, 1.5, 1.4],
        [-1.95, 1.5, 1.4],
        [1.95, 1.7, 0.55],
        [-1.95, 1.7, 0.55]
      ];
    g.solid(V, [
      [0, 1, 2, 3],
      [7, 6, 5, 4],
      [3, 2, 8, 9],
      [9, 8, 10, 11],
      [11, 10, 6, 7],
      [1, 0, 4, 5],
      [2, 1, 5, 6, 10, 8],
      [0, 3, 9, 11, 7, 4]
    ]);
    g.color('plumbDeep');
    for (const s of [-1, 1]) {
      const f = [
        [s * 1.97, 1.8, -1],
        [s * 1.97, 1.8, 0.3],
        [s * 1.97, 3.1, -0.5],
        [s * 1.97, 3.1, -1]
      ];
      g.solid(f, [s > 0 ? [3, 2, 1, 0] : [0, 1, 2, 3]]);
      g.color('gold').box(s * 1.98, 1.3, -0.8, 0.1, 0.12, 0.5);
      g.color('plumbDeep');
    }
    g.color('plumbIron').box(0, 0.5, 1.42, 2, 0.5, 0.08);
    g.col = c;
  },
  plumbscreen(g) {
    inside(g, [T3(0, 0.22, 0.72), RX(-0.57)], () => {
      g.box(0, 0, 0, 3.4, 1.9, 0.1);
      g.edge = [1, 1, 1];
      g.line([-1.2, 0.4, 0.06], [-0.6, 1.5, 0.06]);
      g.line([-0.9, 0.4, 0.06], [-0.4, 1.3, 0.06]);
      g.edge = null;
    });
  },
  plumblight(g) {
    inside(g, [RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.34, 0.3, 0.14, 12));
  },
  plumbbox(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 0.3, 3.5, 5.2);
    g.color('plumbTurq').box(s * 0.02, 0, 0, 0.32, 0.8, 5.22);
    g.color('plumbWater');
    inside(g, [T3(s * 0.17, 1.5, 0), new THREE.Matrix4().makeScale(0.12, 1, 1)], () => plumbDrop(g, 0, 0.35, 0, 1.3));
    g.color('white');
    inside(g, [T3(s * 0.24, 1.6, -0.2), new THREE.Matrix4().makeScale(0.12, 1, 1)], () => g.ball(0, 0.2, 0.1, 0.16, 6));
    g.col = c;
  },
  plumbroof(g) {
    g.box(0, 0, 0, 4.1, 0.4, 5.3);
  },
  plumbdoors(g) {
    const c = g.col;
    g.box(-0.92, 0, 0, 1.76, 3.5, 0.3).box(0.92, 0, 0, 1.76, 3.5, 0.3);
    g.color('plumbDeep').box(-0.92, 1.9, -0.16, 1.2, 1, 0.06).box(0.92, 1.9, -0.16, 1.2, 1, 0.06);
    g.color('gold').box(-0.2, 1.2, -0.18, 0.12, 0.6, 0.1).box(0.2, 1.2, -0.18, 0.12, 0.6, 0.1);
    g.col = c;
  },
  plumbladder(g) {
    for (const s of [-1, 1]) g.box(s * 0.45, 0.16, 0, 0.16, 0.2, 6);
    for (let i = 0; i < 7; i++) g.box(0, 0.2, -2.6 + i * 0.87, 0.8, 0.12, 0.16);
    for (const z of [-1.8, 1.8]) g.box(0, 0, z, 1.2, 0.16, 0.2);
  },
  plumbload(g) {
    const c = g.col;
    for (const [x, y, k] of [
      [-0.36, 0.3, 'plumbCop'],
      [0.36, 0.3, 'plumbSteel'],
      [0, 0.86, 'plumbTurq']
    ]) {
      g.color(k);
      inside(g, [T3(x, y, 0), RX(Math.PI / 2)], () => {
        g.cyl(0, -3, 0, 0.3, 0.3, 6, 10);
        g.color('#26313d').cyl(0, 3, 0, 0.2, 0.2, 0.02, 8).cyl(0, -3.02, 0, 0.2, 0.2, 0.02, 8);
      });
    }
    g.color('red');
    for (const z of [-1.5, 1.5])
      g.box(0, 0, z, 1.5, 0.1, 0.14).box(-0.72, 0, z, 0.08, 0.7, 0.14).box(0.72, 0, z, 0.08, 0.7, 0.14);
    g.col = c;
  },
  // Coil. k 0: the big ring at the bottom, 1: the smaller one
  plumbring(g, k) {
    const R = k ? 1.45 : 2.05,
      r = k ? 0.52 : 0.58,
      n = 6;
    plumbHose(
      g,
      Array.from({ length: n + 1 }, (_, i) => {
        const a = ((i / n) * Math.PI) / 2;
        return [Math.cos(a) * R, r, Math.sin(a) * R];
      }),
      r,
      9
    );
    const e = g.edge;
    g.edge = dark(g.col);
    for (let i = 0; i <= n * 2; i++) {
      const a = ((i / n / 2) * Math.PI) / 2;
      for (let j = 0; j < 6; j++) {
        const p = q => {
          const t = (q / 6) * Math.PI;
          return [
            Math.cos(a) * (R + Math.cos(t) * (r + 0.02)),
            r + Math.sin(t) * (r + 0.02),
            Math.sin(a) * (R + Math.cos(t) * (r + 0.02))
          ];
        };
        g.line(p(j), p(j + 1));
      }
    }
    g.edge = e;
  },
  plumbbrush(g) {
    const c = g.col;
    plumbHose(
      g,
      [
        [-1.5, 0.3, 1],
        [-0.6, 0.3, 0.4],
        [0, 0.3, 0]
      ],
      0.2,
      7
    );
    for (let i = 0; i < 10; i++)
      inside(g, [T3(0.1 + (i % 3) * 0.2, 0.3, -0.05 - (i % 3) * 0.12), RY(0.6), RX(i * 0.63)], () =>
        g.box(0, 0, 0, 0.06, 0.55, 0.06)
      );
    g.color('red').ball(0.7, 0.3, -0.5, 0.16, 6);
    g.col = c;
  },
  plumbneck(g) {
    plumbHose(
      g,
      [
        [0, 0, -0.9],
        [0, 0.7, -0.7],
        [0, 1.6, -0.1],
        [0, 2.6, 0.1]
      ],
      [0.52, 0.56, 0.54, 0.5],
      10
    );
    const e = g.edge;
    g.edge = dark(g.col);
    g.edge = e;
  },
  plumbscarf(g) {
    const c = g.col;
    g.cyl(0, 0, -0.1, 0.74, 0.7, 0.36, 14);
    g.box(0.3, -0.8, 0.55, 0.4, 0.95, 0.14);
    g.color('white').box(0.3, -0.55, 0.57, 0.42, 0.14, 0.14);
    g.col = c;
  },
  plumbface(g) {
    const c = g.col;
    g.ball(0, 0.62, 0.2, 0.95, 14, 0.8);
    inside(g, [T3(0, 0.42, 0.95), new THREE.Matrix4().makeScale(1, 0.72, 1)], () => g.ball(0, 0, 0, 0.68, 12));
    g.color('plumbDeep');
    g.ball(-0.2, 0.62, 1.5, 0.08, 5).ball(0.2, 0.62, 1.5, 0.08, 5);
    g.color('red').box(0, 0.1, 1.62, 0.1, 0.06, 0.5).box(-0.1, 0.1, 1.92, 0.08, 0.06, 0.22).box(0.1, 0.1, 1.92, 0.08, 0.06, 0.22);
    g.color('plumbSun');
    plumbHex(g, 0.3, 0.62, 0.22, 1.3);
    g.col = c;
  },
  plumbball(g, s) {
    const c = g.col;
    g.ball(0, 0, 0, 0.34, 10);
    g.color('black').ball(-s * 0.04, 0.04, 0.24, 0.16, 7);
    g.color('white').ball(0.06, 0.12, 0.37, 0.05, 4);
    g.col = c;
  },
  /* ---- the level: everything that moves or comes in numbers ---- */
  plumbnut(g) {
    inside(g, [RX(Math.PI / 2)], () => plumbHex(g, 0.27, 0.58, 0.3, -0.15));
  }, // the coin of the realm
  plumbbignut(g) {
    const c = g.col;
    inside(g, [RX(Math.PI / 2)], () => plumbHex(g, 0.5, 1.05, 0.5, -0.25));
    g.color('white').ball(0.5, 0.6, 0.28, 0.12, 5);
    g.col = c;
  },
  // a rusty: a hexagonal bolt head on four short legs, and not pleased. s 1: polished, and very pleased
  plumbrusty(g, s, k) {
    const c = g.col;
    g.color(s ? 'plumbSteel' : 'plumbRust');
    inside(g, [T3(0, 0.42, 0), RX(Math.PI / 2), RY(Math.PI / 6)], () => g.cyl(0, -0.62, 0, 0.82, 0.82, 1.24, 6));
    g.color(s ? 'white' : 'plumbCop2')
      .cyl(0, 1.02, 0, 0.46, 0.42, 0.3, 10)
      .cyl(0, 1.3, 0, 0.42, 0.3, 0.12, 10);
    if (!s) {
      g.color('#8f3d14');
      for (const [x, y, z, r] of [
        [-0.5, 0.9, 0.62, 0.1],
        [0.55, 0.2, 0.62, 0.12],
        [0.2, 1.02, 0.62, 0.07]
      ])
        g.box(x, y - 0.1, z, r * 2, r * 2, 0.04);
    }
    g.color('white').ball(-0.28, 0.62, 0.6, 0.22, 8).ball(0.28, 0.62, 0.6, 0.22, 8);
    g.color('black').ball(-0.24, 0.6, 0.77, 0.1, 6).ball(0.32, 0.6, 0.77, 0.1, 6);
    if (s) {
      g.color('black')
        .box(0, 0.2, 0.64, 0.4, 0.07, 0.05)
        .box(-0.22, 0.25, 0.64, 0.08, 0.1, 0.05)
        .box(0.22, 0.25, 0.64, 0.08, 0.1, 0.05);
    } else {
      inside(g, [T3(-0.28, 0.86, 0.74), RZ(-0.35)], () => g.color('#5f260b').box(0, 0, 0, 0.44, 0.1, 0.08));
      inside(g, [T3(0.28, 0.86, 0.74), RZ(0.35)], () => g.box(0, 0, 0, 0.44, 0.1, 0.08));
      g.color('black').box(0, 0.2, 0.64, 0.36, 0.07, 0.05);
    }
    g.color(s ? 'plumbIron' : '#5f260b');
    [
      [-0.5, 0.35],
      [0.5, 0.35],
      [-0.5, -0.35],
      [0.5, -0.35]
    ].forEach(([x, z], i) => {
      const u = (i === 0 || i === 3) === !!k;
      g.box(x + (u ? 0.12 : -0.1), u ? -0.26 : -0.36, z, 0.22, 0.3, 0.22);
    });
    g.col = c;
  },
  plumbduck(g) {
    const c = g.col;
    inside(g, [new THREE.Matrix4().makeScale(1.75, 0.8, 1.5)], () => g.ball(0, 0.3, 0, 1, 14));
    inside(g, [T3(1.35, 1.5, 0)], () => {
      g.ball(0, 0, 0, 0.78, 12);
      g.color('orange').box(0.85, -0.22, 0, 0.6, 0.24, 0.7);
      g.color('black').ball(0.42, 0.2, 0.56, 0.13, 6).ball(0.42, 0.2, -0.56, 0.13, 6);
      g.color('white').ball(0.46, 0.26, 0.65, 0.05, 4);
    });
    g.col = c;
    g.solid(
      [
        [-1.4, 0.4, -0.5],
        [-1.4, 0.4, 0.5],
        [-2.3, 1.15, 0],
        [-1.2, 0.8, 0]
      ],
      [
        [0, 1, 2],
        [1, 3, 2],
        [3, 0, 2],
        [0, 3, 1]
      ]
    );
    g.color('plumbCream').cyl(-0.2, 1, 0, 1.12, 1.12, 0.06, 18);
    g.col = c;
  }, // the flat back is a bath mat. Nobody slips
  plumbpallet(g, w) {
    const c = g.col;
    g.box(0, -0.5, 0, w, 0.5, 3);
    g.color('plumbSun');
    for (let i = 0; i < w - 0.4; i += 0.8)
      g.solid(
        [
          [-w / 2 + i, -0.42, 1.51],
          [-w / 2 + i + 0.4, -0.42, 1.51],
          [-w / 2 + i + 0.7, -0.08, 1.51],
          [-w / 2 + i + 0.3, -0.08, 1.51]
        ],
        [[0, 1, 2, 3]]
      );
    g.color('plumbIron').box(0, -0.8, 0, w * 0.5, 0.3, 1.4);
    g.col = c;
  },
  plumbcup(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1, 0.82, 0.35, 16).cyl(0, 0.35, 0, 0.82, 0.3, 0.5, 16);
    g.col = c;
  },
  plumbstick(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.2, 0.2, 1.3, 8);
    g.color('plumbRose').cyl(0, 1.3, 0, 1, 1, 0.22, 16);
    g.color('white').cyl(0, 1.52, 0, 0.5, 0.5, 0.02, 12);
    g.col = c;
  }, // a plunger the wrong way up, with a landing pad on the handle
  plumbjet(g) {
    const c = g.col;
    g.noEdge = true;
    g.cyl(0, 0, 0, 0.72, 0.72, 1, 12, false);
    g.color('white')
      .box(0.35, 0.1, 0.66, 0.12, 0.7, 0.06)
      .box(-0.3, 0.3, 0.68, 0.1, 0.6, 0.06)
      .box(0.05, 0, 0.72, 0.08, 0.4, 0.05);
    g.noEdge = false;
    g.col = c;
  },
  plumbfoam(g) {
    g.noEdge = true;
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      g.ball(Math.cos(a) * 0.95, -0.25, Math.sin(a) * 0.7, 0.48, 7);
    }
    g.ball(0, -0.1, 0, 0.9, 9, 0.5);
    g.noEdge = false;
  },
  plumbpuff(g) {
    g.noEdge = true;
    g.ball(0, 0, 0, 0.5, 8).ball(0.4, 0.15, 0.1, 0.32, 6).ball(-0.38, 0.1, -0.1, 0.34, 6);
    g.noEdge = false;
  },
  plumbdrip(g) {
    g.noEdge = true;
    plumbDrop(g, 0, 0, 0, 0.8);
    g.noEdge = false;
  },
  plumbbub(g) {
    g.noEdge = true;
    g.ball(0, 0, 0, 0.5, 7);
    g.noEdge = false;
  },
  plumbvalve(g) {
    const c = g.col;
    inside(g, [RX(Math.PI / 2)], () => {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.2832,
          b = ((i + 1) / 16) * 6.2832;
        plumbHose(
          g,
          [
            [Math.cos(a), 0, Math.sin(a)],
            [Math.cos(b), 0, Math.sin(b)]
          ],
          0.15,
          5
        );
      }
      for (let i = 0; i < 3; i++) inside(g, [RY(i * 1.047)], () => g.box(0, -0.08, 0, 1.9, 0.16, 0.2));
      g.color('white').cyl(0, -0.2, 0, 0.3, 0.3, 0.5, 10);
    });
    g.col = c;
  },
  plumblamp(g, on) {
    const c = g.col;
    g.color('plumbIron').cyl(0, 0, 0, 0.7, 0.6, 0.3, 12).cyl(0, 0.3, 0, 0.2, 0.2, 2.6, 8);
    g.color(on ? 'lime' : 'red').ball(0, 3.3, 0, 0.55, 12);
    g.color('plumbIron').cyl(0, 3.75, 0, 0.4, 0.1, 0.3, 10);
    g.color(on ? 'lime' : 'plumbSteel').box(0.62, 1.7, 0, 1.1, 0.7, 0.1);
    g.color(on ? 'white' : 'plumbIron');
    if (on)
      inside(g, [T3(0.62, 2.02, 0.06)], () =>
        plumbCut(
          g,
          [
            [-0.3, 0.02],
            [-0.08, -0.22],
            [0.34, 0.2],
            [0.24, 0.3],
            [-0.08, 0.0],
            [-0.2, 0.12]
          ],
          0,
          0.05
        )
      );
    else g.box(0.62, 1.98, 0.06, 0.55, 0.14, 0.05);
    g.col = c;
  },
  plumbclamp(g) {
    const c = g.col;
    inside(g, [T3(-0.55, 0, 0), RZ(-Math.PI / 2)], () => g.cyl(0, 0, 0, 0.74, 0.74, 1.1, 14));
    g.color('plumbSteel').box(0, 0.7, 0, 0.5, 0.4, 0.5);
    g.color('white').ball(0.2, 0.4, 0.66, 0.1, 5);
    g.col = c;
  },
  plumbcrack(g) {
    const c = g.col;
    g.color('#17212b')
      .box(-0.05, -0.3, 0.62, 0.16, 0.62, 0.08)
      .box(0.12, -0.05, 0.62, 0.3, 0.12, 0.08)
      .box(-0.22, 0.12, 0.6, 0.26, 0.1, 0.08);
    g.col = c;
  },
  plumbbanner(g) {
    const c = g.col;
    g.box(1.75, 0, 0, 3.5, 2.4, 0.12);
    g.color('plumbCream').box(1.75, 0.1, 0, 3.3, 0.2, 0.16).box(1.75, 2.1, 0, 3.3, 0.2, 0.16);
    g.color('white');
    for (const z of [-0.09, 0.09]) {
      inside(g, [T3(1.75, 0.95, z), new THREE.Matrix4().makeScale(1, 1, 0.1)], () => plumbDrop(g, 0, 0, 0, 1.3));
    }
    g.col = c;
  }
});
/* how the seven are dressed. ears: the elf kind. v: their little tune */
Object.assign(FOLK, {
  plumbelbow: {
    boots: 'orange',
    hand: 'skin',
    ears: 1,
    v: [67, 74, 71, 79],
    body(g, belt) {
      g.color('white').cyl(0, 1.02, 0, 0.585, 0.555, 0.12, 14).cyl(0, 0.42, 0, 0.74, 0.71, 0.12, 14);
      g.color('plumbDeep').box(0, 0.5, 0.52, 0.5, 0.9, 0.16);
      g.color('plumbSun').box(0.12, 1.12, 0.6, 0.16, 0.1, 0.05);
      belt('orange', 'plumbSteel');
    },
    head(g) {
      g.color('#e07a2c').ball(-0.4, 0.3, 0.3, 0.09, 5).ball(0.4, 0.3, 0.3, 0.09, 5).box(0, 0.86, 0.4, 0.5, 0.12, 0.2);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.68, -0.02, 0.7, 14, 0.84).cyl(0, 0.66, 0, 0.8, 0.76, 0.1, 16);
      g.color('orange').box(0, 1.22, -0.04, 0.2, 0.1, 0.9);
      g.color('plumbIron').box(0, 0.86, 0.6, 0.5, 0.4, 0.2);
      inside(g, [T3(0, 1.06, 0.68), RX(Math.PI / 2)], () => g.color('#ffe27a').cyl(0, 0, 0, 0.24, 0.28, 0.16, 12));
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('red').box(X, Y - 0.75, 0.15, 0.2, 1.5, 0.24);
      g.color('plumbSteel')
        .box(X, Y + 0.75, 0.15, 0.24, 0.4, 0.3)
        .box(X, Y + 1.15, 0.02, 0.24, 0.5, 0.2)
        .box(X, Y + 1.05, 0.42, 0.24, 0.5, 0.18)
        .box(X, Y + 1.5, 0.1, 0.24, 0.16, 0.36);
    }
  },
  plumbtee: {
    boots: 'gold',
    hand: 'skin',
    ears: 1,
    v: [79, 71, 74, 67],
    body(g) {
      g.color('plumbSun').cyl(0, 1.3, 0, 0.58, 0.52, 0.26, 14).box(0.28, 0.75, 0.5, 0.24, 0.6, 0.12);
      g.color('gold').ball(0, 1.1, 0.52, 0.08, 6).ball(0, 0.8, 0.6, 0.08, 6).ball(0, 0.5, 0.68, 0.08, 6);
      g.color('plumbSun').cyl(0, 0.3, 0, 0.79, 0.77, 0.12, 14);
    },
    head(g) {
      g.color('#e07a2c')
        .box(-0.2, 0.86, 0.42, 0.3, 0.14, 0.18)
        .box(0.2, 0.84, 0.42, 0.3, 0.14, 0.18)
        .ball(-0.34, 0.32, 0.42, 0.035, 4)
        .ball(-0.42, 0.4, 0.36, 0.035, 4)
        .ball(0.34, 0.32, 0.42, 0.035, 4)
        .ball(0.42, 0.4, 0.36, 0.035, 4);
    },
    hat(g) {
      const c = g.col;
      for (let i = 0; i < 5; i++) {
        g.color(i % 2 ? 'plumbPlum' : 'plumbSun');
        const r = [0.66, 0.66, 0.6, 0.47, 0.28];
        g.cyl(0, 0.7 + i * 0.16, 0, r[i], r[i + 1] ?? 0.1, 0.16, 14);
      }
      g.color('white').ball(0, 1.62, 0, 0.3, 9).cyl(0, 0.66, 0, 0.7, 0.7, 0.16, 14);
      g.color('plumbSun');
      for (const s of [-1, 1]) g.box(s * 0.62, 0.2, 0, 0.12, 0.5, 0.34);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('tan').cyl(X, Y - 0.5, 0.12, 0.09, 0.09, 1.7, 7);
      g.color('orange')
        .cyl(X, Y + 1.2, 0.12, 0.2, 0.42, 0.36, 12)
        .cyl(X, Y + 1.56, 0.12, 0.42, 0.44, 0.1, 12);
    }
  },
  plumbauntie: {
    boots: 'plumbDeep',
    hand: 'skin2',
    ears: 1,
    v: [76, 72, 76, 81],
    body(g, belt) {
      g.color('white').box(0, 0.4, 0.54, 0.74, 0.72, 0.16).cyl(0, 1.3, 0, 0.56, 0.5, 0.2, 14);
      belt('white', 'gold');
    },
    head(g) {
      g.color('white');
      for (const s of [-1, 1])
        for (let i = 0; i < 8; i++)
          g.box(s * 0.22 + Math.cos(i * 0.785) * 0.17, 0.54 + Math.sin(i * 0.785) * 0.17, 0.57, 0.07, 0.07, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.66, -0.12, 0.67, 14).ball(0, 1.35, -0.2, 0.36, 9);
      g.color('plumbDeep')
        .box(0, 1.24, 0.12, 1.0, 0.1, 0.16)
        .box(-0.62, 0.5, 0.08, 0.16, 0.5, 0.36)
        .box(0.62, 0.5, 0.08, 0.16, 0.5, 0.36);
      plumbHose(
        g,
        [
          [0.6, 0.5, 0.2],
          [0.5, 0.2, 0.55],
          [0.2, 0.16, 0.68]
        ],
        0.05,
        5
      );
      g.color('red').ball(0.16, 0.16, 0.7, 0.08, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('red')
        .box(X, Y - 0.5, 0.15, 0.24, 1.2, 0.24)
        .box(X, Y - 0.6, 0.32, 0.26, 0.34, 0.3)
        .box(X, Y + 0.55, 0.32, 0.26, 0.34, 0.3);
      g.edge = [0.1, 0.1, 0.1];
      for (let i = 0; i < 8; i++)
        g.line([X + (i % 2 ? 0.1 : -0.1), Y - 0.6 - i * 0.08, 0.2], [X + (i % 2 ? -0.1 : 0.1), Y - 0.68 - i * 0.08, 0.2]);
      g.edge = null;
    }
  },
  plumbgauge: {
    boots: 'black',
    hand: 'skin',
    v: [55, 57, 55],
    body(g, belt) {
      g.color('white').box(0, 0.9, 0.46, 0.3, 0.56, 0.12);
      g.color('plumbDeep').box(0, 0.78, 0.54, 0.12, 0.6, 0.08);
      belt('black', 'plumbSteel');
    },
    head(g) {
      g.color('plumbIron').box(-0.21, 0.74, 0.5, 0.26, 0.06, 0.08).box(0.21, 0.78, 0.5, 0.26, 0.06, 0.08);
      g.color('gold').box(-0.2, 0.5, 0.57, 0.28, 0.05, 0.05).box(0.2, 0.5, 0.57, 0.28, 0.05, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.76, 0, 0.92, 0.9, 0.1, 16).cyl(0, 0.86, 0, 0.58, 0.54, 0.8, 14);
      inside(g, [T3(0, 1.26, 0.5), RX(Math.PI / 2)], () => {
        g.color('gold').cyl(0, 0, 0, 0.4, 0.4, 0.14, 14);
        g.color('white').cyl(0, 0.14, 0, 0.33, 0.33, 0.02, 14);
      });
      inside(g, [T3(0, 1.24, 0.67), RZ(0.6)], () => g.color('red').box(0, 0, 0, 0.06, 0.3, 0.03));
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('brown').box(X, Y - 0.4, 0.3, 0.12, 1.1, 0.8);
      g.color('white').box(X + 0.07, Y - 0.32, 0.32, 0.04, 0.9, 0.66);
      g.color('plumbSteel').box(X + 0.06, Y + 0.6, 0.3, 0.12, 0.16, 0.3);
      g.color('green')
        .box(X + 0.1, Y + 0.3, 0.32, 0.02, 0.08, 0.4)
        .box(X + 0.1, Y + 0.1, 0.32, 0.02, 0.08, 0.4);
      g.color('red').box(X + 0.1, Y - 0.1, 0.32, 0.02, 0.08, 0.4);
    }
  },
  plumbgasket: {
    boots: 'plumbIron',
    hand: 'orange',
    v: [60, 72, 60, 84],
    body(g) {
      g.color('orange').cyl(0, 1.28, 0, 0.6, 0.56, 0.16, 14).cyl(0, 0.4, 0, 0.78, 0.75, 0.14, 14);
      inside(g, [T3(0, 0.86, 0.5), RX(Math.PI / 2 - 0.2)], () => {
        g.color('gold').cyl(0, 0, 0, 0.3, 0.3, 0.1, 12);
        g.color('white').cyl(0, 0.1, 0, 0.24, 0.24, 0.02, 12);
      });
    },
    head(g) {
      g.color('plumbIron').box(0, 0.46, 0.4, 0.86, 0.3, 0.26);
      g.color('lime').ball(-0.2, 0.6, 0.55, 0.1, 7).ball(0.2, 0.6, 0.55, 0.1, 7);
      g.color('orange').cyl(-0.62, 0.4, 0, 0.16, 0.16, 0.24, 8).cyl(0.62, 0.4, 0, 0.16, 0.16, 0.24, 8);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.82, 0, 0.56, 0.44, 0.2, 14);
      g.color('plumbIron');
      for (let i = 0; i < 4; i++) g.cyl(0, 1.06 + i * 0.17, 0, 0.22, 0.22, 0.07, 10);
      g.col = c;
      g.ball(0, 1.82, 0, 0.2, 8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('plumbCop')
        .cyl(X, Y - 0.3, 0.1, 0.36, 0.36, 0.5, 12)
        .cyl(X, Y + 0.2, 0.1, 0.36, 0.1, 0.3, 12);
      g.color('gold');
      plumbHose(
        g,
        [
          [X, Y + 0.4, 0.1],
          [X, Y + 0.8, 0.3],
          [X, Y + 0.9, 0.7]
        ],
        [0.08, 0.06, 0.03],
        6
      );
    }
  },
  plumbglug: {
    boots: 'plumbMoss',
    hand: 'plumbMoss',
    v: [43, 47, 42, 50],
    body(g, belt) {
      g.color('plumbMoss').box(-0.24, 0.5, 0.56, 0.3, 0.3, 0.1);
      g.color('plumbDeep').box(0.22, 0.9, 0.5, 0.28, 0.26, 0.1);
      belt('plumbIron', 'gold');
    },
    head(g) {
      const c = g.col;
      for (const s of [-1, 1]) inside(g, [T3(s * 0.48, 0.56, 0), RZ(-s * 1.1)], () => g.cyl(0, 0, 0, 0.22, 0.05, 0.55, 6));
      g.ball(0, 0.42, 0.58, 0.2, 8);
      g.color('white').cyl(-0.16, 0.2, 0.52, 0.06, 0.02, 0.16, 5).cyl(0.12, 0.2, 0.52, 0.06, 0.02, 0.16, 5);
      g.color('green').ball(0.3, 0.9, 0.2, 0.1, 5).ball(-0.36, 0.84, 0.16, 0.08, 5);
      g.col = c;
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.76, 0, 0.6, 0.5, 0.6, 12);
      inside(g, [T3(0, 1.3, 0), RZ(-0.9)], () => {
        g.cyl(0, 0, 0, 0.46, 0.4, 0.8, 12);
        g.ball(0, 0.8, 0, 0.4, 9);
      });
      g.color('white').cyl(0, 0.7, 0, 0.64, 0.64, 0.2, 12);
      g.color('plumbDeep').cyl(0, 1.02, 0, 0.58, 0.56, 0.12, 12);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('plumbTurq').cyl(X, Y - 0.8, 0.15, 0.16, 0.2, 0.9, 9);
      inside(g, [T3(X, Y - 0.75, 0.15), RX(1.4)], () => g.cyl(0, 0, 0, 0.17, 0.14, 0.5, 9));
      g.color('white').cyl(X, Y + 0.02, 0.15, 0.22, 0.22, 0.14, 9);
    }
  },
  plumbpuddle: {
    boots: 'red',
    hand: 'skin2',
    v: [74, 73, 72, 71],
    body(g, belt) {
      g.color('plumbSun').cyl(0, 0.3, 0, 0.78, 0.74, 0.2, 14);
      g.color('white').ball(0, 1.2, 0.5, 0.09, 6).ball(0, 0.95, 0.56, 0.09, 6);
      belt('plumbSun', 'red');
    },
    head(g) {
      g.color('dark').ball(0, 0.6, -0.16, 0.62, 12);
    },
    hat(g) {
      const c = g.col;
      g.color('plumbIron').cyl(0, 0.9, 0, 0.05, 0.05, 1, 6).cyl(0, 0.82, 0, 0.5, 0.4, 0.14, 12);
      for (let i = 0; i < 8; i++) {
        const a = i * 0.7854,
          b = a + 0.7854,
          R = 1.35,
          p = t => [Math.cos(t) * R, 1.5, Math.sin(t) * R];
        g.color(i % 2 ? 'white' : 'plumbSun').solid(
          [[0, 2.1, 0], p(a), p(b), [Math.cos((a + b) / 2) * 1.1, 1.62, Math.sin((a + b) / 2) * 1.1]],
          [
            [0, 2, 1],
            [1, 2, 0]
          ]
        );
      }
      g.color('red').ball(0, 2.14, 0, 0.11, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('plumbSteel').cyl(X, Y - 1, 0.15, 0.32, 0.42, 0.75, 12);
      g.color('plumbWater').cyl(X, Y - 0.3, 0.15, 0.38, 0.38, 0.04, 12);
      g.edge = [0.3, 0.3, 0.35];
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI,
          b = ((i + 1) / 8) * Math.PI;
        g.line(
          [X + Math.cos(a) * 0.4, Y - 0.25 + Math.sin(a) * 0.4, 0.15],
          [X + Math.cos(b) * 0.4, Y - 0.25 + Math.sin(b) * 0.4, 0.15]
        );
      }
      g.edge = null;
    }
  }
});
