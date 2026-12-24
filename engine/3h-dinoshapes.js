/* ===== Pudding's Valley: its own shapes, and what its people wear. Everything here starts with dino, so it can't clash with another set ===== */
Object.assign(TURN, {
  dinoflank: 4,
  dinomouth: 4,
  dinobluff: 4,
  dinorim: 4,
  dinonest: 4,
  dinothatch: 4,
  dinorail: 4,
  dinobrace: 2,
  dinobeam: 2,
  dinomural: 4,
  dinojars: 4,
  dinoladder: 4
});
// a smooth tube along z through a list of rings [y, z, half width, half height]. Under is the colour of the belly side
const dinoLoft = (g, R, under, N = 14) => {
  const c = g.col.slice(),
    P = (r, i) => {
      const t = (i / N) * 6.28319;
      return [Math.cos(t) * r[2], r[0] + Math.sin(t) * r[3], r[1]];
    },
    Q = (j, i) => {
      const r = R[j],
        a = R[Math.max(0, j - 1)],
        b = R[Math.min(R.length - 1, j + 1)],
        t = (i / N) * 6.28319,
        C = Math.cos(t),
        S = Math.sin(t),
        d = b[1] - a[1] || 1;
      return [
        C / r[2],
        S / r[3],
        -((((b[2] - a[2]) / d) * C * C) / r[2] + (((b[3] - a[3]) / d) * S * S) / r[3] + (((b[0] - a[0]) / d) * S) / r[3])
      ];
    };
  for (let i = 0; i < N; i++) {
    if (under) Math.sin(((i + 0.5) / N) * 6.28319) < -0.42 ? g.color(under) : (g.col = c);
    for (let j = 0; j < R.length - 1; j++) {
      const v = [
        [j, i],
        [j, i + 1],
        [j + 1, i + 1],
        [j, i],
        [j + 1, i + 1],
        [j + 1, i]
      ];
      for (const [J, I] of v) g._v(P(R[J], I), Q(J, I));
    }
    for (const [j, s] of [
      [0, -1],
      [R.length - 1, 1]
    ]) {
      const r = R[j],
        m = [0, r[0], r[1]],
        a = P(r, i),
        b = P(r, i + 1),
        n = [0, 0, s];
      for (const q of s > 0 ? [m, a, b] : [m, b, a]) g._v(q, n);
      g.line(a, b);
    }
  }
  g.col = c;
};
// the volcano is an eight-sided cone in five rings. Outer half width at the foot and height of each ring. A ring is eight half faces and four corners
const DINORING = [
    [9, 3.2],
    [7.6, 3],
    [6.2, 2.8],
    [4.9, 2.6],
    [3.7, 2.4]
  ],
  DINOT = Math.tan(Math.PI / 8),
  DINOWALL = 1.9,
  dinoMid = k => {
    const m = DINORING[k][0] - 0.35 - DINOWALL / 2;
    return { f: [Math.round(DINOT * m * 50) / 100, Math.round(m * 100) / 100], c: Math.round(m * 70.71) / 100 };
  };
const dinoJam = '#ff4d2e';
Object.assign(SHAPE, {
  // ground cover
  dinotrack(g, w, d, k) {
    const c = g.col;
    g.box(0, 0, 0, w, 0.4, d);
    g.edge = dark(c);
    const a = w / 2 - 0.12,
      b = d / 2 - 0.12,
      y = 0.412;
    g.line([-a, y, -b], [a, y, -b]);
    g.line([a, y, b], [-a, y, b]);
    g.line([a, y, -b], [a, y, b]);
    g.line([-a, y, b], [-a, y, -b]);
    g.edge = null;
    if (k) {
      g.color('#8a6a3c');
      g.cyl(0, 0.4, -0.3, 0.5, 0.5, 0.03, 10);
      for (const t of [-0.55, 0, 0.55])
        inside(g, [T3(0, 0.4, -0.3), RY(t)], () =>
          g.solid(
            [
              [-0.16, 0, 0.4],
              [0.16, 0, 0.4],
              [0, 0, 1.12],
              [-0.16, 0.03, 0.4],
              [0.16, 0.03, 0.4],
              [0, 0.03, 1.12]
            ],
            [
              [0, 1, 2],
              [5, 4, 3],
              [1, 0, 3, 4],
              [2, 1, 4, 5],
              [0, 2, 5, 3]
            ].map(f => f.slice().reverse())
          )
        );
    }
    g.col = c;
  },
  dinofern(g, k = 1) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.34, 0.24, 0.3, 7);
    for (let i = 0; i < 8; i++)
      inside(g, [T3(0, 0.2, 0), RY(i * 0.785 + (i % 2) * 0.2)], () => {
        const h = (i % 2 ? 1.5 : 1) * k,
          L = (i % 2 ? 1.1 : 1.7) * k;
        g.solid(
          [
            [-0.08, 0, 0.1],
            [0.08, 0, 0.1],
            [0.34 * k, h, L * 0.55],
            [-0.34 * k, h, L * 0.55],
            [0, h * 0.55, L],
            [0, h + 0.12, L * 0.5]
          ],
          [
            [0, 1, 2, 5],
            [1, 0, 3, 5],
            [3, 4, 5],
            [4, 2, 5],
            [0, 3, 2, 1],
            [2, 3, 4]
          ].map(f => f)
        );
      });
    g.col = c;
  },
  dinocycad(g) {
    const c = g.col;
    g.color('#8a5a30');
    for (let i = 0; i < 3; i++) g.cyl(0, i * 0.45, 0, 0.75 - i * 0.06, 0.6 - i * 0.05, 0.45, 8);
    g.col = c;
    for (let i = 0; i < 9; i++)
      inside(g, [T3(0, 1.3, 0), RY(i * 0.698), RX(0.72 + (i % 3) * 0.2)], () => {
        g.solid(
          [
            [-0.16, 0, -0.05],
            [0.16, 0, -0.05],
            [0.34, 1.2, 0],
            [0, 2.3, 0],
            [-0.34, 1.2, 0],
            [0, 1.2, 0.14]
          ],
          [
            [0, 1, 5],
            [1, 2, 5],
            [2, 3, 5],
            [3, 4, 5],
            [4, 0, 5],
            [1, 0, 4, 3, 2]
          ]
        );
      });
    g.color('#ffb03a').ball(0, 1.6, 0, 0.36, 8, 1.3);
    g.col = c;
  },
  dinoreed(g) {
    const c = g.col;
    for (const [x, z, n, t] of [
      [0, 0, 5, 0.03],
      [0.55, 0.25, 3, -0.12],
      [-0.5, 0.3, 4, 0.12],
      [0.1, -0.55, 3, 0.05]
    ])
      inside(g, [T3(x, 0, z), RZ(t)], () => {
        for (let i = 0; i < n; i++) {
          g.col = c;
          g.cyl(0, i * 0.62, 0, 0.15 - i * 0.012, 0.13 - i * 0.012, 0.56, 6);
          g.color('#3b2f22').cyl(0, i * 0.62 + 0.56, 0, 0.18 - i * 0.012, 0.18 - i * 0.012, 0.06, 6);
        }
        g.color('#d9b35a').cyl(0, n * 0.62, 0, 0.16, 0.05, 0.45, 6);
      });
    g.col = c;
  },
  dinofrond(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.55, 0.4, 0.4, 8);
    for (let i = 0; i < 10; i++)
      inside(g, [RY(i * 0.6283)], () => {
        const u = i % 2 ? 0.7 : 0;
        g.solid(
          [
            [0.2, 0.3, -0.14],
            [0.2, 0.3, 0.14],
            [1.7, 1.1 + u, -0.42],
            [1.7, 1.1 + u, 0.42],
            [3.1 - u, 0.1 + u, 0],
            [1.6, 0.9 + u, 0]
          ],
          [
            [0, 1, 3, 2],
            [2, 3, 4],
            [1, 0, 5],
            [3, 1, 5],
            [0, 2, 5],
            [5, 2, 4],
            [3, 5, 4]
          ]
        );
      });
    g.color('#5b3b1e');
    for (const a of [0, 2.1, 4.2]) inside(g, [RY(a), T3(0.25, 0.4, 0), RZ(-0.3)], () => g.cyl(0, 0, 0, 0.12, 0.05, 0.9, 5));
    g.col = c;
  },
  dinorock(g) {
    const c = g.col;
    g.solid(
      [
        [-1.5, 0, -1.1],
        [1.3, 0, -1.3],
        [1.6, 0, 0.9],
        [-1.2, 0, 1.3],
        [-1, 0.95, -0.7],
        [0.8, 1.25, -0.8],
        [1, 0.8, 0.5],
        [-0.8, 1.05, 0.7]
      ],
      SIX
    );
    g.color('#6fae45').solid(
      [
        [-0.95, 1.02, -0.65],
        [0.75, 1.32, -0.75],
        [0.5, 1.17, 0.3],
        [-0.75, 1.12, 0.6],
        [-0.8, 1.18, -0.5],
        [0.55, 1.45, -0.6],
        [0.35, 1.3, 0.15],
        [-0.6, 1.28, 0.4]
      ],
      SIX
    );
    g.col = c;
  },
  dinolily(g) {
    const c = g.col;
    for (const [x, z, r] of [
      [0, 0, 0.7],
      [1.1, 0.6, 0.5],
      [-0.9, 0.7, 0.45]
    ])
      g.cyl(x, 0, z, r, r, 0.1, 12);
    g.edge = dark(c);
    g.line([0, 0.11, 0], [0.6, 0.11, 0.3]);
    g.edge = null;
    g.col = c;
  },
  dinofly(g) {
    const c = g.col;
    inside(g, [T3(0, 0.5, 0), RX(Math.PI / 2)], () => {
      g.cyl(0, -1, 0, 0.05, 0.09, 1.3, 6).ball(0, 0.45, 0, 0.17, 8);
    });
    g.color('#a5d8ff');
    for (const s of [-1, 1])
      for (const z of [-0.05, 0.25])
        g.solid(
          [
            [0, 0.56, z - 0.1],
            [s * 1.1, 0.72, z - 0.22],
            [s * 1.15, 0.72, z + 0.1],
            [0, 0.56, z + 0.1],
            [0, 0.6, z - 0.1],
            [s * 1.1, 0.76, z - 0.22],
            [s * 1.15, 0.76, z + 0.1],
            [0, 0.6, z + 0.1]
          ],
          s > 0 ? SIX : flip(SIX)
        );
    g.color('#3b2f22').cyl(0, 0, 0.1, 0.05, 0.05, 0.42, 5);
    g.col = c;
  },
  dinofence(g, w) {
    const c = g.col,
      n = Math.round(w / 2);
    for (let i = 0; i <= n; i++) g.cyl(-w / 2 + 0.2 + (i * (w - 0.4)) / n, 0, 0, 0.18, 0.14, 1.15, 7);
    g.color('#e9d3a0').box(0, 0.5, 0.15, w, 0.2, 0.14);
    g.col = c;
  },
  dinobed(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.5, 0.3, 3);
    g.color('#fff0c9').box(0, 0.3, -1.1, 1.2, 0.22, 0.6);
    g.color('red').box(0, 0.3, 0.5, 1.54, 0.1, 0.3);
    g.col = c;
  },
  dinokettle(g) {
    const c = g.col;
    g.cyl(0, 0.1, 0, 0.5, 0.42, 0.6, 12).ball(0, 0.7, 0, 0.42, 10, 0.5);
    g.color('black').cyl(0, 0, 0, 0.5, 0.5, 0.1, 12).ball(0, 0.98, 0, 0.1, 6);
    inside(g, [T3(0.4, 0.3, 0), RZ(-0.8)], () => g.cyl(0, 0, 0, 0.13, 0.08, 0.55, 7));
    g.box(0, 1.15, 0, 0.7, 0.08, 0.1).box(-0.32, 0.75, 0, 0.08, 0.45, 0.1).box(0.32, 0.75, 0, 0.08, 0.45, 0.1);
    g.col = c;
  },
  // Kite, who flies, and is not a dinosaur
  dinoperch(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.3, 0.2, 4.4, 8);
    inside(g, [T3(0, 4.3, 0), RZ(Math.PI / 2)], () => g.cyl(0, -1.1, 0, 0.16, 0.16, 2.2, 7));
    g.color('green').cyl(0, 0, 0, 0.5, 0.32, 0.3, 7);
    g.col = c;
  },
  dinokbody(g) {
    const c = g.col;
    dinoLoft(
      g,
      [
        [0.42, -0.7, 0.1, 0.1],
        [0.5, -0.2, 0.34, 0.32],
        [0.55, 0.4, 0.32, 0.32],
        [0.6, 0.75, 0.18, 0.18]
      ],
      '#fff0c9',
      10
    );
    g.color('#ffb03a');
    for (const s of [-1, 1]) g.cyl(s * 0.2, 0, 0, 0.06, 0.08, 0.3, 5);
    g.col = c;
  },
  dinokhead(g) {
    const c = g.col;
    inside(g, [RX(0.5)], () => g.cyl(0, -0.1, 0, 0.16, 0.13, 0.6, 7));
    dinoLoft(
      g,
      [
        [0.55, 0.05, 0.2, 0.2],
        [0.56, 0.35, 0.22, 0.22],
        [0.46, 0.7, 0.12, 0.12],
        [0.36, 1.5, 0.03, 0.03]
      ],
      null,
      9
    );
    g.color('red').solid(
      [
        [-0.05, 0.66, 0.3],
        [0.05, 0.66, 0.3],
        [0.05, 0.7, -0.05],
        [-0.05, 0.7, -0.05],
        [0, 1.15, -0.95]
      ],
      [
        [0, 1, 2, 3],
        [1, 0, 4],
        [2, 1, 4],
        [3, 2, 4],
        [0, 3, 4]
      ]
    );
    g.color('black').ball(-0.19, 0.62, 0.4, 0.06, 6).ball(0.19, 0.62, 0.4, 0.06, 6);
    g.col = c;
  },
  dinokwing(g, s) {
    const V = [
        [0, 0, 0.3],
        [s * 1.5, 0.5, 0.55],
        [s * 3.4, 0.15, -0.3],
        [s * 1.7, 0.3, -0.7],
        [0, 0, -0.6]
      ],
      n = 5,
      U = V.map(v => [v[0], v[1] + 0.07, v[2]]),
      F = [
        [5, 6, 8, 9],
        [6, 7, 8],
        [4, 3, 1, 0],
        [3, 2, 1]
      ];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      F.push([i, j, j + n, i + n]);
    }
    g.solid([...V, ...U], s > 0 ? F : flip(F));
    const c = g.col;
    g.color('brown');
    inside(g, [T3(s * 0.1, 0.06, 0.3), RZ(-s * 1.25)], () => g.cyl(0, 0, 0, 0.09, 0.07, 1.5, 6));
    g.col = c;
  },
  // the dig
  dinopit(g) {
    const c = g.col;
    g.box(0, 0, 0, 8, 0.26, 7);
    g.color('#b98746')
      .box(0, 0, -3.4, 8, 0.45, 0.2)
      .box(0, 0, 3.4, 8, 0.45, 0.2)
      .box(-3.9, 0, 0, 0.2, 0.45, 6.6)
      .box(3.9, 0, 0, 0.2, 0.45, 6.6);
    g.edge = [1, 1, 1];
    for (const x of [-1.3, 1.3]) g.line([x, 0.46, -3.4], [x, 0.46, 3.4]);
    g.line([-3.9, 0.46, 0], [3.9, 0.46, 0]);
    g.edge = null;
    g.col = c;
  },
  dinoskull(g) {
    const c = g.col;
    g.solid(
      [
        [-0.9, 0, -1],
        [0.9, 0, -1],
        [0.5, 0, 1.7],
        [-0.5, 0, 1.7],
        [-0.8, 1.15, -0.9],
        [0.8, 1.15, -0.9],
        [0.36, 0.5, 1.6],
        [-0.36, 0.5, 1.6]
      ],
      SIX
    );
    g.color('#3a2c22');
    for (const s of [-1, 1]) g.ball(s * 0.72, 0.72, -0.15, 0.3, 8);
    g.box(-0.2, 0.5, 1.45, 0.14, 0.12, 0.22).box(0.2, 0.5, 1.45, 0.14, 0.12, 0.22);
    g.color('#ffffff');
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.cyl(s * (0.56 - i * 0.05), 0, 0.3 + i * 0.34, 0.02, 0.1, 0.28, 4);
    g.col = c;
  },
  dinospine(g, n) {
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.72;
      g.cyl(x, 0, 0, 0.3, 0.24, 0.34, 7);
      g.box(x, 0.34, 0, 0.16, 0.4, 0.2);
    }
    g.box(0, 0.05, 0, n * 0.72, 0.12, 0.16);
  },
  dinoribs(g, s) {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.72,
        k = i === 0 || i === 3 ? 0.8 : 1;
      for (let j = 0; j < 4; j++) {
        const a = j * 0.5,
          b = a + 0.5,
          p = t => [Math.sin(t) * 0.95 * k, s * (0.1 + (1 - Math.cos(t)) * 1.3 * k)],
          A = p(a),
          B2 = p(b),
          L = Math.hypot(B2[0] - A[0], B2[1] - A[1]);
        inside(g, [T3(x, 0.12 + A[0], A[1]), RX(Math.atan2(B2[1] - A[1], B2[0] - A[0]))], () =>
          g.cyl(0, 0, 0, 0.12, 0.1, L + 0.03, 5)
        );
      }
    }
  },
  dinobone(g) {
    g.box(0, 0.08, 0, 1.7, 0.26, 0.3);
    for (const s of [-1, 1]) g.ball(s * 0.85, 0.22, -0.18, 0.24, 6).ball(s * 0.85, 0.22, 0.18, 0.24, 6);
  },
  dinopeg(g) {
    const c = g.col;
    g.color('#ffffff').cyl(0, 0, 0, 0.07, 0.07, 1.7, 5);
    g.col = c;
    g.solid(
      [
        [0, 1.1, -0.04],
        [0.75, 1.36, 0],
        [0, 1.64, -0.04],
        [0, 1.1, 0.04],
        [0, 1.64, 0.04]
      ],
      [
        [0, 2, 1],
        [3, 1, 4],
        [0, 1, 3],
        [2, 4, 1],
        [0, 3, 4, 2]
      ]
    );
    g.col = c;
  },
  dinomap(g) {
    const c = g.col;
    for (const x of [-1.3, 1.3]) g.box(x, 0, 0, 0.22, 2.9, 0.22);
    g.box(0, 0.9, 0.14, 3, 1.9, 0.12);
    g.color('#f6e7c4').box(0, 1, 0.2, 2.7, 1.7, 0.04);
    g.color('#6fae45').box(-0.5, 1.2, 0.24, 1, 0.7, 0.03).box(0.6, 1.9, 0.24, 0.9, 0.5, 0.03);
    g.color('#7a4a26').solid(
      [
        [0.2, 1.2, 0.24],
        [1.1, 1.2, 0.24],
        [0.65, 1.9, 0.24],
        [0.2, 1.2, 0.28],
        [1.1, 1.2, 0.28],
        [0.65, 1.9, 0.28]
      ],
      [
        [3, 4, 5],
        [0, 2, 1],
        [0, 1, 4, 3],
        [1, 2, 5, 4],
        [2, 0, 3, 5]
      ]
    );
    g.color('red').box(-0.9, 2.1, 0.24, 0.5, 0.1, 0.04).box(-0.9, 1.9, 0.24, 0.1, 0.5, 0.04);
    g.col = c;
  },
  // the lookout
  dinopost(g, h) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.38, 0.34, h, 9);
    g.color('#e9d3a0');
    for (const y of [0.3, h - 0.55]) g.cyl(0, y, 0, 0.42, 0.42, 0.22, 9);
    g.col = c;
  },
  dinobeam(g, w) {
    inside(g, [RZ(Math.PI / 2)], () => g.box(0.2, -w / 2, 0, 0.4, w, 0.5));
  },
  dinobrace(g, w, h) {
    const L = Math.hypot(w, h) - 0.3,
      a = Math.atan2(w, h);
    for (const s of [-1, 1]) inside(g, [T3(0, h / 2, s * 0.09), RZ(s * a)], () => g.box(0, -L / 2, 0, 0.24, L, 0.16));
  },
  dinoladder(g, h) {
    for (const s of [-1, 1]) g.box(s * 0.5, 0, 0, 0.16, h, 0.16);
    for (let y = 0.35; y < h; y += 0.55) g.box(0, y, 0, 0.9, 0.12, 0.12);
  },
  dinorail(g, w) {
    const c = g.col,
      n = Math.round(w / 2);
    for (let i = 0; i <= n; i++) g.cyl(-w / 2 + 0.15 + (i * (w - 0.3)) / n, 0, 0, 0.13, 0.11, 1.35, 6);
    g.color('#e9d3a0');
    for (const y of [0.55, 1.05])
      for (let i = 0; i < n; i++) {
        const l = (w - 0.3) / n,
          x = -w / 2 + 0.15 + i * l;
        g.solid(
          [
            [x, y, -0.06],
            [x + l / 2, y - 0.14, -0.06],
            [x + l, y, -0.06],
            [x, y + 0.12, -0.06],
            [x + l / 2, y - 0.02, -0.06],
            [x + l, y + 0.12, -0.06],
            [x, y, 0.06],
            [x + l / 2, y - 0.14, 0.06],
            [x + l, y, 0.06],
            [x, y + 0.12, 0.06],
            [x + l / 2, y - 0.02, 0.06],
            [x + l, y + 0.12, 0.06]
          ],
          [
            [6, 7, 10, 9],
            [7, 8, 11, 10],
            [1, 0, 3, 4],
            [2, 1, 4, 5],
            [9, 10, 4, 3],
            [10, 11, 5, 4],
            [0, 1, 7, 6],
            [1, 2, 8, 7]
          ]
        );
      }
    g.col = c;
  },
  dinothatch(g) {
    const c = g.col,
      L = [
        [4.9, 0, 3.5, 1.1],
        [3.8, 0.9, 2.3, 2.1],
        [2.6, 1.9, 0.35, 3.3]
      ];
    for (const [a, y, b, Y] of L) {
      const o = -2.35;
      g.solid(
        [
          [o, y, o],
          [o + a, y - 0.25, o],
          [o + a, y - 0.25, o + a],
          [o, y - 0.25, o + a],
          [o, Y, o],
          [o + b, Y, o],
          [o + b, Y, o + b],
          [o, Y, o + b]
        ],
        [
          [3, 2, 6, 7],
          [2, 1, 5, 6],
          [7, 6, 5, 4],
          [1, 0, 4, 5],
          [0, 3, 7, 4],
          [0, 1, 2, 3]
        ]
      );
      g.edge = dark(c);
      for (let i = 1; i < 5; i++) {
        const p = i / 5;
        g.line([o + a * p, y - 0.2, o + a + 0.02], [o + b * p, Y, o + b + 0.02]);
        g.line([o + a + 0.02, y - 0.2, o + a * p], [o + b + 0.02, Y, o + b * p]);
      }
      g.edge = null;
    }
  },
  dinotuft(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.8, 0.5, 0.5, 8);
    g.color('red').cyl(0, 0.5, 0, 0.16, 0.16, 0.5, 6);
    g.col = c;
    g.ball(0, 1.25, 0, 0.4, 8);
  },
  dinoscope(g) {
    const c = g.col;
    g.color('brown');
    for (let i = 0; i < 3; i++) inside(g, [T3(0, 1.45, 0), RY(i * 2.094), RX(2.75)], () => g.cyl(0, 0, 0, 0.08, 0.07, 1.55, 5));
    g.col = c;
    inside(g, [T3(0, 1.65, 0), RX(1.3)], () => {
      g.cyl(0, -1, 0, 0.2, 0.24, 1, 10).cyl(0, 0, 0, 0.3, 0.34, 1.2, 10);
      g.color('#a5d8ff').cyl(0, 1.2, 0, 0.3, 0.3, 0.04, 10);
    });
    g.col = c;
  },
  // the nest. Four quarters, two whole eggs and one that opens
  dinonest(g) {
    const c = g.col,
      N = 5;
    for (let i = 0; i < N; i++) {
      const a = ((i / N) * Math.PI) / 2,
        b = (((i + 1) / N) * Math.PI) / 2,
        p = (r, t, y) => [Math.sin(t) * r - 1.75, y, Math.cos(t) * r - 1.75];
      g.solid(
        [
          p(2, a, 0),
          p(2, b, 0),
          p(3.2, b, 0),
          p(3.2, a, 0),
          p(2.35, a, 0.95),
          p(2.35, b, 0.95),
          p(2.9, b, 0.85),
          p(2.9, a, 0.85)
        ],
        [
          [3, 2, 6, 7],
          [7, 6, 5, 4],
          [1, 0, 4, 5],
          [0, 1, 2, 3],
          ...(i === 0 ? [[0, 3, 7, 4]] : []),
          ...(i === N - 1 ? [[2, 1, 5, 6]] : [])
        ]
      );
    }
    g.color('#d9b35a');
    for (const [t, y, q] of [
      [0.3, 0.35, 0.5],
      [0.75, 0.55, -0.4],
      [1.2, 0.3, 0.45]
    ])
      inside(g, [T3(-1.75, 0, -1.75), RY(t), T3(0, y, 3.02), RZ(1.57 + q)], () => g.cyl(0, -0.8, 0, 0.07, 0.05, 1.6, 5));
    g.col = c;
  },
  dinostraw(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.95, 1.95, 0.26, 16);
    g.edge = dark(c);
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4,
        r = 0.3 + (i % 5) * 0.3;
      g.line([Math.cos(a) * r, 0.27, Math.sin(a) * r], [Math.cos(a + 0.9) * (r + 0.35), 0.27, Math.sin(a + 0.9) * (r + 0.35)]);
    }
    g.edge = null;
  },
  dinoegg(g) {
    const c = g.col;
    g.ball(0, 0.8, 0, 0.62, 12, 1.29);
    g.color('#ff8d6b');
    for (const [a, y] of [
      [0.5, 1.1],
      [2.3, 0.7],
      [4, 1.2],
      [5.2, 0.5],
      [3.2, 0.4]
    ]) {
      const r = Math.sqrt(1 - ((y - 0.8) / 0.8) ** 2) * 0.6;
      g.ball(Math.cos(a) * r, y, Math.sin(a) * r, 0.15, 6);
    }
    g.col = c;
  },
  dinoshell(g) {
    const c = g.col,
      n = 12,
      R = 0.72,
      P = (i, y) => {
        const a = (i / n) * 6.28319,
          r = R * Math.sqrt(Math.max(0, 1 - ((y - 0.85) / 0.85) ** 2));
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      },
      zig = i => (i % 2 ? 0.95 : 0.72);
    for (let i = 0; i < n; i++)
      for (const [p, q, s] of [
        [
          [0.06, 0.06],
          [0.4, 0.4]
        ],
        [
          [0.4, 0.4],
          [zig(i), zig(i + 1)]
        ]
      ].map(([p, q]) => [p, q])) {
        const a = P(i, p[0]),
          b = P(i, q[0]),
          C = P(i + 1, q[1]),
          d = P(i + 1, p[1]),
          m = v => {
            const l = Math.hypot(v[0], v[1] - 0.85, v[2]);
            return [v[0] / l, (v[1] - 0.85) / l, v[2] / l];
          };
        for (const v of [a, b, C, a, C, d]) g._v(v, m(v));
        if (q[0] > 0.5) g.line(b, C);
      }
    g.cyl(0, 0, 0, 0.3, 0.3, 0.1, 10);
    g.color('#ff8d6b').ball(0.5, 0.45, 0.42, 0.13, 6).ball(-0.45, 0.5, 0.45, 0.11, 6);
    g.col = c;
  },
  dinolid(g) {
    const c = g.col,
      n = 12,
      R = 0.72,
      B0 = -0.13,
      P = (i, y) => {
        const a = (i / n) * 6.28319,
          r = R * Math.sqrt(Math.max(0, 1 - (y / 0.85) ** 2));
        return [Math.cos(a) * r, y, Math.sin(a) * r];
      },
      zig = i => (i % 2 ? 0.1 : B0);
    for (let i = 0; i < n; i++)
      for (const [p, q] of [
        [
          [zig(i), zig(i + 1)],
          [0.4, 0.4]
        ],
        [
          [0.4, 0.4],
          [0.7, 0.7]
        ],
        [
          [0.7, 0.7],
          [0.85, 0.85]
        ]
      ]) {
        const a = P(i, p[0]),
          b = P(i, q[0]),
          C = P(i + 1, q[1]),
          d = P(i + 1, p[1]),
          m = v => {
            const l = Math.hypot(...v);
            return v.map(t => t / l);
          };
        for (const v of [a, b, C, a, C, d]) g._v(v, m(v));
        if (p[0] < 0.2) g.line(a, d);
      }
    g.color('#ff8d6b').ball(0.4, 0.4, 0.45, 0.13, 6).ball(-0.5, 0.3, 0.35, 0.12, 6);
    g.col = c;
  },
  dinopup(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.3, 0.24, 0.5, 10);
    g.ball(0, 0.72, 0.02, 0.34, 10);
    g.ball(0, 0.64, 0.3, 0.2, 8);
    g.color('black').ball(-0.2, 0.82, 0.24, 0.07, 6).ball(0.2, 0.82, 0.24, 0.07, 6);
    g.color('#ffd05a').cyl(0, 1, -0.05, 0.1, 0.01, 0.26, 5);
    g.col = c;
  },
  // Gravel, three horns and no hurry
  dinogbody(g) {
    const c = g.col;
    dinoLoft(
      g,
      [
        [1.2, -2.3, 0.55, 0.5],
        [1.25, -1.5, 1.15, 0.95],
        [1.3, 0, 1.35, 1.1],
        [1.25, 1.3, 1.1, 0.95],
        [1.3, 1.9, 0.7, 0.65]
      ],
      '#e6d3a4'
    );
    g.color('#5c7d3c');
    for (const z of [-1.3, -0.3, 0.7]) g.ball(0, 2.22, z, 0.32, 8, 0.6);
    g.col = c;
  },
  dinogleg(g) {
    const c = g.col;
    g.cyl(0, 0.25, 0, 0.36, 0.42, 0.75, 9).cyl(0, 0, 0, 0.46, 0.4, 0.25, 9);
    g.color('#f1e3bd');
    for (const x of [-0.22, 0, 0.22]) g.ball(x, 0.1, 0.4, 0.11, 6);
    g.col = c;
  },
  dinogtail(g) {
    dinoLoft(
      g,
      [
        [0.55, -2, 0.1, 0.1],
        [0.75, -1, 0.28, 0.26],
        [1.05, 0, 0.5, 0.46]
      ],
      '#e6d3a4',
      10
    );
  },
  dinogfrill(g) {
    const c = g.col,
      V = [],
      n = 9,
      F = [];
    for (const z of [0, -0.24])
      for (let i = 0; i < n; i++) {
        const a = -0.35 + (i / (n - 1)) * 3.84,
          r = i % 2 ? 1.55 : 1.4;
        V.push([Math.cos(a) * r, 1.1 + Math.sin(a) * r * 0.92, z - Math.max(0, Math.sin(a)) * 0.55]);
      }
    F.push(
      [...Array(n).keys()],
      [...Array(n).keys()].map(i => 2 * n - 1 - i)
    );
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      F.push([j, i, i + n, j + n]);
    }
    g.solid(V, F);
    g.color('#ff8d6b');
    for (const [x, y] of [
      [-0.8, 1.7],
      [0.8, 1.7],
      [0, 2.05]
    ])
      g.ball(x, y, -0.2, 0.24, 8, 1);
    g.col = c;
  },
  dinoghead(g) {
    const c = g.col;
    dinoLoft(
      g,
      [
        [0.95, 0, 0.62, 0.6],
        [0.9, 0.7, 0.6, 0.56],
        [0.72, 1.4, 0.38, 0.4],
        [0.6, 1.75, 0.2, 0.26]
      ],
      '#e6d3a4',
      12
    );
    g.color('#3a2c22').solid(
      [
        [-0.2, 0.5, 1.6],
        [0.2, 0.5, 1.6],
        [0.2, 0.85, 1.6],
        [-0.2, 0.85, 1.6],
        [0, 0.35, 2.05]
      ],
      [
        [0, 1, 2, 3],
        [1, 0, 4],
        [2, 1, 4],
        [3, 2, 4],
        [0, 3, 4]
      ]
        .map(f => f.slice().reverse())
        .map((f, i) => (i ? f.slice().reverse() : f))
    );
    g.color('black').ball(-0.55, 1.12, 0.75, 0.11, 6).ball(0.55, 1.12, 0.75, 0.11, 6);
    g.col = c;
  },
  dinohorn(g, k) {
    inside(g, [RX(k > 1 ? 0.95 : 0.5)], () => g.cyl(0, 0, 0, 0.17 * Math.min(1, k), 0.02, k, 7));
  },
  // Skitter, who is mostly leg
  dinosbody(g) {
    const c = g.col;
    dinoLoft(
      g,
      [
        [0.55, -0.8, 0.2, 0.2],
        [0.5, -0.2, 0.44, 0.42],
        [0.55, 0.45, 0.4, 0.38],
        [0.7, 0.85, 0.2, 0.22]
      ],
      '#fff0c9',
      10
    );
    g.color('#2b7be0');
    for (const z of [-0.45, -0.05, 0.35]) g.box(0, 0.84, z, 0.5, 0.1, 0.16);
    g.col = c;
  },
  dinosleg(g, s) {
    const c = g.col;
    g.ball(0, 1.05, 0, 0.26, 8, 1.2);
    inside(g, [T3(0, 0.95, 0.05), RX(2.7)], () => g.cyl(0, 0, 0, 0.15, 0.1, 0.55, 6));
    inside(g, [T3(0, 0.5, 0.24), RX(3.55)], () => g.cyl(0, 0, 0, 0.1, 0.08, 0.48, 6));
    g.color('#ffb03a').box(0, 0, 0.16, 0.34, 0.1, 0.6);
    g.col = c;
  },
  dinoshead(g) {
    const c = g.col;
    inside(g, [RX(0.35)], () => g.cyl(0, 0, 0, 0.2, 0.15, 0.85, 8));
    inside(g, [T3(0, 0.85, 0.3)], () => {
      dinoLoft(
        g,
        [
          [0.1, -0.28, 0.22, 0.2],
          [0.12, 0.1, 0.27, 0.25],
          [0.02, 0.55, 0.14, 0.13],
          [0, 0.85, 0.08, 0.07]
        ],
        '#fff0c9',
        10
      );
      g.color('black').ball(-0.24, 0.2, 0.1, 0.09, 6).ball(0.24, 0.2, 0.1, 0.09, 6);
      g.color('#2b7be0');
      for (let i = 0; i < 3; i++)
        inside(g, [T3(0, 0.28, -0.12 - i * 0.06), RX(-0.25 - i * 0.45)], () => g.cyl(0, 0, 0, 0.08, 0.01, 0.55, 4));
    });
    g.col = c;
  },
  dinostail(g) {
    dinoLoft(
      g,
      [
        [0.4, -2.2, 0.05, 0.05],
        [0.16, -1.2, 0.1, 0.1],
        [0, 0, 0.22, 0.2]
      ],
      '#fff0c9',
      8
    );
  },
  dinosarm(g, s) {
    inside(g, [RX(2.3)], () => g.cyl(0, 0, 0, 0.08, 0.05, 0.45, 5));
  },
  // the volcano, in five rings. k: ring, s: which half of the face, j: jam running down it
  dinoflank(g, k, s, j) {
    const [A, h] = DINORING[k],
      c = g.col,
      B2 = A - 0.7,
      w = DINOWALL,
      I = A - w,
      J = B2 - w,
      [ox, oz] = dinoMid(k).f,
      P = (x, y, z) => [s * x - s * ox, y, z - oz],
      t = DINOT,
      bx = ((t * (A + B2)) / 2) * (k % 2 ? 0.62 : 0.42),
      by = h * (k % 2 ? 0.42 : 0.58);
    const V = [
        P(0, 0, A),
        P(t * A, 0, A),
        P(t * I, 0, I),
        P(0, 0, I),
        P(0, h, B2),
        P(t * B2, h, B2),
        P(t * J, h, J),
        P(0, h, J),
        P(bx, by, A - (0.7 * by) / h + 0.3)
      ],
      F = [
        [0, 1, 8],
        [1, 5, 8],
        [5, 4, 8],
        [4, 0, 8],
        [4, 5, 6, 7],
        [3, 2, 1, 0],
        [2, 3, 7, 6],
        [1, 2, 6, 5],
        [3, 0, 4, 7]
      ];
    g.solid(V, s > 0 ? F : flip(F));
    for (let x = 0.5; x < t * B2 - 0.2; x++) if (!(j && x < 1)) g.stud(...P(x, h, B2 - 0.36));
    if (j) {
      const u = 0.12 + k * 0.03,
        X = 0.62,
        L = [
          [h + 0.02, B2 - 0.72, 0.3],
          [h + 0.06, B2 + 0.04, 0.34],
          [h * 0.55, A - 0.7 * 0.55 + 0.32, 0.26],
          [0.02, A + 0.12, 0.42]
        ];
      g.color(dinoJam);
      for (let i = 0; i < 3; i++) {
        const [y0, z0, a] = L[i],
          [y1, z1, b] = L[i + 1],
          T2 = 0.12,
          n = i ? [0, 0, T2] : [0, T2, 0],
          q = [P(X - a, y0, z0), P(X + a, y0, z0), P(X + b, y1, z1), P(X - b, y1, z1)],
          o = q.map(v => [v[0], v[1] + n[1], v[2] + n[2]]);
        g.solid(
          [...q, ...o],
          (s > 0 ? x => x : flip)([
            [7, 6, 5, 4],
            [3, 2, 6, 7],
            [0, 3, 7, 4],
            [2, 1, 5, 6],
            [1, 0, 4, 5]
          ])
        );
      }
      g.ball(...P(X, 0.14, A + 0.16), 0.36, 8, 0.5);
    }
    g.col = c;
  },
  dinomouth(g, k, s) {
    const [A, h] = DINORING[k],
      c = g.col,
      w = DINOWALL,
      I = A - w,
      [ox, oz] = dinoMid(k).f,
      P = (x, y, z) => [s * x - s * ox, y, z - oz],
      t = DINOT,
      m = 1.9,
      H = 2.5,
      at = y => A - (0.7 * y) / h,
      F = s > 0 ? SIX : flip(SIX),
      q = (x0, x1, X1, y0, y1) =>
        g.solid(
          [
            P(x0, y0, at(y0) - w),
            P(X1(at(y0) - w), y0, at(y0) - w),
            P(X1(at(y0)), y0, at(y0)),
            P(x0, y0, at(y0)),
            P(x0, y1, at(y1) - w),
            P(X1(at(y1) - w), y1, at(y1) - w),
            P(X1(at(y1)), y1, at(y1)),
            P(x0, y1, at(y1))
          ],
          F
        );
    q(m, 0, z => t * z, 0, h);
    q(0, 0, () => m, H, h);
    for (let x = 0.5; x < t * at(h) - 0.2; x++) g.stud(...P(x, h, at(h) - 0.36));
    g.color('#f6ecd2');
    for (const [x, l] of [
      [0.36, 0.5],
      [0.95, 0.75],
      [1.52, 0.5]
    ])
      inside(g, [T3(...P(x, H + 0.04, at(H) - 0.3)), RX(Math.PI)], () => g.cyl(0, 0, 0, 0.24, 0.02, l, 6));
    g.color('#8f4a35');
    g.box(...P(m + 0.5, 0, A + 0.12), 0.9, 0.8, 0.3);
    g.col = c;
  },
  dinobluff(g, k) {
    const [A, h] = DINORING[k],
      c = g.col,
      B2 = A - 0.7,
      w = DINOWALL,
      I = A - w,
      J = B2 - w,
      o = dinoMid(k).c,
      t = DINOT,
      P = (x, y, z) => [x - o, y, z - o],
      q = 0.7071,
      e = (r, a) => [r * (q - a * t * q), r * (q + a * t * q)],
      C = (r, a, y) => {
        const u = r * q + a * r * t * q,
          v = r * q - a * r * t * q;
        return P(u, y, v);
      },
      by = h * (k % 2 ? 0.45 : 0.4),
      m = A - (0.7 * by) / h + (k % 2 || k === 4 ? 0.34 : 0.42),
      V = [
        C(A, -1, 0),
        C(A, 1, 0),
        C(I, 1, 0),
        C(I, -1, 0),
        C(B2, -1, h),
        C(B2, 1, h),
        C(J, 1, h),
        C(J, -1, h),
        C(m, k % 2 ? 0.3 : -0.25, by)
      ];
    g.solid(V, [
      [0, 1, 8],
      [1, 5, 8],
      [5, 4, 8],
      [4, 0, 8],
      [4, 5, 6, 7],
      [3, 2, 1, 0],
      [2, 3, 7, 6],
      [1, 2, 6, 5],
      [3, 0, 4, 7]
    ]);
    const n = Math.floor(t * B2 * 2 - 0.5);
    for (let i = 0; i < n; i++) g.stud(...C(B2 - 0.36, (i - (n - 1) / 2) / (t * B2), h));
    g.col = c;
  },
  dinorim(g) {
    const c = g.col,
      N = 4,
      p = (r, t, y) => [Math.sin(t) * r - 1.55, y, Math.cos(t) * r - 1.55],
      H = [1, 1.5, 0.9, 1.35, 1];
    for (let i = 0; i < N; i++) {
      const a = ((i / N) * Math.PI) / 2,
        b = (((i + 1) / N) * Math.PI) / 2;
      g.solid(
        [
          p(1.75, a, 0),
          p(1.75, b, 0),
          p(2.8, b, 0),
          p(2.8, a, 0),
          p(1.9, a, H[i]),
          p(1.9, b, H[i + 1]),
          p(2.4, b, H[i + 1] - 0.1),
          p(2.4, a, H[i] - 0.1)
        ],
        [
          [3, 2, 6, 7],
          [7, 6, 5, 4],
          [1, 0, 4, 5],
          [0, 1, 2, 3],
          ...(i === 0 ? [[0, 3, 7, 4]] : []),
          ...(i === N - 1 ? [[2, 1, 5, 6]] : [])
        ]
      );
    }
    g.col = c;
  },
  dinolake(g) {
    const c = g.col,
      n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28319,
        b = ((i + 1) / n) * 6.28319,
        p = (r, t, y) => [Math.cos(t) * r, y, Math.sin(t) * r];
      const u = [0, 1, 0];
      for (const v of [
        p(0.69, a, 0.35),
        p(1.72, b, 0.35),
        p(1.72, a, 0.35),
        p(0.69, a, 0.35),
        p(0.69, b, 0.35),
        p(1.72, b, 0.35)
      ])
        g._v(v, u);
      for (const v of [p(1.72, a, 0), p(1.72, a, 0.35), p(1.72, b, 0), p(1.72, b, 0), p(1.72, a, 0.35), p(1.72, b, 0.35)])
        g._v(v, [Math.cos(a), 0, Math.sin(a)]);
      for (const v of [p(0.69, a, 0), p(1.72, a, 0), p(1.72, b, 0), p(0.69, a, 0), p(1.72, b, 0), p(0.69, b, 0)])
        g._v(v, [0, -1, 0]);
      g.line(p(1.72, a, 0.35), p(1.72, b, 0.35));
      g.line(p(0.69, a, 0.35), p(0.69, b, 0.35));
    }
    g.color('#ff8a5c')
      .ball(1.25, 0.36, 0.2, 0.2, 6, 0.5)
      .ball(-0.9, 0.36, 0.85, 0.24, 6, 0.5)
      .ball(-0.5, 0.36, -1.1, 0.16, 6, 0.5);
    g.col = c;
  },
  dinoplume(g) {
    const c = g.col;
    g.noEdge = true;
    g.cyl(0, -3.6, 0, 0.68, 0.6, 3.6, 12).cyl(0, 0, 0, 0.6, 1.05, 0.55, 12).cyl(0, 0.55, 0, 1.05, 0.7, 0.45, 12);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      g.ball(Math.cos(a) * 0.85, 0.45 + (i % 2) * 0.2, Math.sin(a) * 0.85, 0.36, 8);
    }
    g.color('#ffffff');
    for (const [x, y, z, r] of [
      [0, 1.5, 0, 0.85],
      [0.75, 1.3, 0.2, 0.55],
      [-0.7, 1.35, 0.3, 0.6],
      [0.1, 1.25, -0.75, 0.55],
      [0.35, 2.15, 0.1, 0.5],
      [-0.3, 2.05, -0.2, 0.45]
    ])
      g.ball(x, y, z, r, 10);
    g.noEdge = false;
    g.col = c;
  },
  dinomarsh(g) {
    g.cyl(0, -0.3, 0, 0.3, 0.34, 0.3, 9).cyl(0, 0, 0, 0.34, 0.3, 0.3, 9);
  },
  // the jam works, inside
  dinovat(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.5, 1.75, 1.8, 16, false).cyl(0, 0, 0, 1.5, 1.5, 0.1, 16);
    g.color('#8f4a35');
    for (const y of [0.3, 1.4]) g.cyl(0, y, 0, 1.66 + y * 0.09, 1.68 + y * 0.09, 0.18, 16, false);
    g.color(dinoJam)
      .cyl(0, 1.55, 0, 1.68, 1.68, 0.08, 16)
      .ball(0.9, 1.62, 0.6, 0.22, 6, 0.6)
      .ball(-1, 1.62, 0.3, 0.18, 6, 0.6)
      .ball(0.2, 1.62, -1.1, 0.2, 6, 0.6);
    g.col = c;
  },
  dinoriser(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.55, 0.55, 2.6, 12);
    g.color('#8c97a6').cyl(0, 0, 0, 0.72, 0.72, 0.22, 12).cyl(0, 2.38, 0, 0.72, 0.72, 0.22, 12);
    g.color(dinoJam).box(0, 0.7, 0.5, 0.3, 1.2, 0.14);
    g.col = c;
  },
  dinoboiler(g) {
    const c = g.col;
    g.color('#3a2c22');
    for (const x of [-0.7, 0.7]) for (const z of [-0.5, 0.5]) g.box(x, 0, z, 0.3, 0.5, 0.3);
    g.col = c;
    g.cyl(0, 0.4, 0, 1.15, 1.15, 2.1, 14).ball(0, 2.5, 0, 1.12, 14, 0.55);
    g.color('gold').cyl(0, 0.8, 0, 1.2, 1.2, 0.16, 14).cyl(0, 2.1, 0, 1.2, 1.2, 0.16, 14).cyl(0, 3, 0, 0.3, 0.2, 0.5, 8);
    g.color('#ffffff');
    inside(g, [T3(0, 1.65, 1.1), RX(Math.PI / 2)], () => {
      g.cyl(0, 0, 0, 0.36, 0.36, 0.1, 12);
      g.color('red').box(0.06, 0.1, -0.04, 0.3, 0.04, 0.07);
    });
    g.color('glow').box(0, 0.95, 1.1, 0.7, 0.3, 0.1);
    g.col = c;
  },
  dinocrystal(g, k) {
    const c = g.col;
    for (const [x, z, h, t, u] of [
      [0, 0, 2.2, 0, 0.05],
      [0.45, 0.1, 1.5, -0.35, 0.1],
      [-0.45, 0.15, 1.3, 0.4, 0],
      [0.1, 0.45, 1, 0.05, 0.45],
      [-0.1, -0.3, 1.6, 0.1, -0.2]
    ])
      inside(g, [T3(x, 0, z), RZ(t), RX(u)], () => {
        g.cyl(0, 0, 0, 0.2, 0.26, h * k * 0.75, 6).cyl(0, h * k * 0.75, 0, 0.26, 0.01, h * k * 0.25, 6);
      });
    g.col = c;
  },
  dinojars(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 0.18, 0.8)
      .box(0, 1.1, 0, 2.6, 0.16, 0.8)
      .box(-1.25, 0, 0, 0.14, 2.1, 0.8)
      .box(1.25, 0, 0, 0.14, 2.1, 0.8)
      .box(0, 0, -0.36, 2.6, 2.1, 0.08);
    for (const [y, L] of [
      [0.18, ['#ff4d2e', '#8f2f6b', '#ffb03a']],
      [1.26, ['#ffb03a', '#ff4d2e', '#7cc43a']]
    ])
      L.forEach((k, i) => {
        g.color(k).cyl(-0.78 + i * 0.78, y, 0.05, 0.27, 0.27, 0.5, 9);
        g.color('#ffffff').cyl(-0.78 + i * 0.78, y + 0.5, 0.05, 0.3, 0.28, 0.14, 9);
      });
    g.col = c;
  },
  // painted on the wall: a long neck, a hand and a mountain, and a small person offering a leaf
  dinomural(g, k) {
    const c = g.col,
      m0 = g.m.clone();
    g.m.scale(V3(0.84, 1, 1));
    g.box(0, 0, -0.7, 2.9, 2.3, 1);
    /* a deep stone: nobody drops in behind it */ g.solid(
      [
        [-1.45, 0, -0.2],
        [1.4, 0, -0.2],
        [1.5, 0, 0.2],
        [-1.5, 0, 0.2],
        [-1.25, 2.5, -0.2],
        [1.2, 2.35, -0.2],
        [1.25, 2.35, 0.16],
        [-1.35, 2.5, 0.16]
      ],
      SIX
    );
    g.color('#8f3a22');
    const d = (x, y, w, h, a = 0) => inside(g, [T3(x, y, 0.19), RZ(a)], () => g.box(0, 0, 0, w, h, 0.06));
    if (k === 0) {
      d(-0.1, 0.85, 1.2, 0.5);
      for (const x of [-0.55, -0.3, 0.15, 0.4]) d(x, 0.4, 0.14, 0.5);
      d(0.62, 1.1, 0.2, 0.85, -0.35);
      d(1, 1.85, 0.4, 0.2);
      d(-0.85, 1.05, 0.6, 0.16, 0.5);
    }
    if (k === 1) {
      d(-0.6, 0.9, 0.5, 0.5);
      for (const [x, a] of [
        [-0.85, 0.35],
        [-0.68, 0.12],
        [-0.5, -0.1],
        [-0.33, -0.3]
      ])
        d(x, 1.36, 0.1, 0.5, a);
      d(-0.24, 1.05, 0.1, 0.4, -1);
      g.solid(
        [
          [0, 0.4, 0.19],
          [1.1, 0.4, 0.19],
          [0.7, 1.6, 0.19],
          [0.4, 1.6, 0.19],
          [0, 0.4, 0.25],
          [1.1, 0.4, 0.25],
          [0.7, 1.6, 0.25],
          [0.4, 1.6, 0.25]
        ],
        [[4, 5, 6, 7], [1, 0, 4, 5].reverse(), [2, 1, 5, 6], [3, 2, 6, 7], [0, 3, 7, 4]]
      );
      g.color('#ffb03a');
      d(0.55, 1.7, 0.3, 0.3);
    }
    if (k === 2) {
      d(-0.5, 0.5, 0.16, 0.6, 0.15);
      d(-0.3, 0.5, 0.16, 0.6, -0.15);
      d(-0.4, 1, 0.3, 0.5);
      d(-0.05, 1.35, 0.6, 0.1, 0.3);
      g.cyl(-0.4, 1.55, 0.2, 0.2, 0.2, 0.34, 8);
      g.color('#5c7d3c');
      d(0.45, 1.5, 0.5, 0.3, 0.4);
    }
    g.m.copy(m0);
    g.col = c;
  },
  // Pudding
  dinofoot(g, s) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.02, 0.82, 0.9, 14);
    g.color('#fff0c9');
    for (const x of [-0.55, 0, 0.55]) g.ball(x, 0.22, 0.86 - Math.abs(x) * 0.3, 0.24, 8, 0.9);
    g.col = c;
  },
  dinoshin(g, s) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.8, 0.88, 1.4, 14);
    g.color('#ffd05a').ball(s * 0.7, 0.8, 0.25, 0.26, 8);
    g.col = c;
  },
  dinohaunch(g, s) {
    g.cyl(0, 0, 0, 0.9, 1.1, 1, 14);
    g.ball(0, 1, 0, 1.1, 14, 0.95);
  },
  dinobelly(g, i) {
    const Z = [-4.8, -4.1, -3, -1.6, 0, 1.6, 3, 4.1, 4.8],
      W = [1, 1.55, 2, 2.28, 2.36, 2.3, 2.05, 1.65, 1.2],
      Y = [1.75, 1.7, 1.62, 1.6, 1.6, 1.62, 1.72, 1.95, 2.15],
      T = [0.95, 1.35, 1.58, 1.66, 1.68, 1.64, 1.55, 1.35, 1.1],
      L = [
        [0, 1, 2, 3],
        [3, 4, 5],
        [5, 6, 7, 8]
      ][i],
      o = (i - 1) * 3.2,
      c = g.col;
    dinoLoft(
      g,
      L.map(j => [Y[j], Z[j] - o, W[j], T[j]]),
      '#fff0c9',
      18
    );
    g.color('#ffd05a');
    for (const [a, z] of [
      [
        [0.5, -0.6],
        [2.5, 0.5],
        [2.9, -0.9],
        [0.15, 0.7]
      ],
      [
        [0.35, -0.8],
        [2.7, 0.3],
        [0.1, 0.6],
        [3.0, -0.9]
      ],
      [
        [0.4, 0],
        [2.75, -0.6],
        [0.1, -0.9],
        [2.6, 0.7]
      ]
    ][i]) {
      const f = ((z + o + 4.8) / 9.6) * 8,
        q = Math.min(7, Math.floor(f)),
        k = f - q,
        m = A => A[q] + (A[q + 1] - A[q]) * k;
      g.ball(Math.cos(a) * m(W) * 0.95, m(Y) + Math.sin(a) * m(T) * 0.95, z, 0.4, 8, 1);
    }
    g.col = c;
  },
  // a bent plate that lies over her back: half width and half height of the body there, how far down it goes, length
  dinoback(g, W, T, t, d, k) {
    const c = g.col,
      n = 6,
      H = 0.3,
      b = d / 2,
      p = (a, e, z) => [Math.sin(a) * (W + 0.04 + e), Math.cos(a) * (T + 0.04 + e) - T, z];
    for (let i = 0; i < n; i++) {
      const a = -t + (i / n) * 2 * t,
        q = -t + ((i + 1) / n) * 2 * t;
      g.solid(
        [p(a, 0, -b), p(q, 0, -b), p(q, 0, b), p(a, 0, b), p(a, H, -b), p(q, H, -b), p(q, H, b), p(a, H, b)],
        [
          [3, 2, 6, 7],
          [7, 6, 5, 4],
          [1, 0, 4, 5],
          [0, 1, 2, 3],
          ...(i === 0 ? [[0, 3, 7, 4]] : []),
          ...(i === n - 1 ? [[2, 1, 5, 6]] : [])
        ]
      );
    }
    if (!k) g.studs(2, Math.max(1, Math.round(d) - 1), H + 0.0);
    else {
      g.color('brown')
        .box(0, H - 0.02, -b + 0.2, 1.7, 0.95, 0.3)
        .box(0, H - 0.02, b - 0.2, 1.2, 0.5, 0.24);
      g.color('gold')
        .ball(0, H + 0.6, b - 0.2, 0.16, 6)
        .ball(-0.7, H + 1, -b + 0.2, 0.12, 6)
        .ball(0.7, H + 1, -b + 0.2, 0.12, 6);
    }
    g.col = c;
  },
  dinoneck(g, r, q, l, a, k) {
    const c = g.col;
    inside(g, [RX(a)], () => {
      g.cyl(0, 0, 0, r, q, l, 14);
      g.ball(0, l, 0, q * 0.99, 12);
      g.color('#ffd05a');
      if (k) g.ball((k > 1 ? -1 : 1) * r * 0.8, l * 0.55, r * 0.2, r * 0.3, 8);
    });
    g.col = c;
  },
  dinohead(g) {
    const c = g.col;
    dinoLoft(
      g,
      [
        [0.62, -0.9, 0.5, 0.45],
        [0.72, -0.4, 0.72, 0.66],
        [0.72, 0.3, 0.74, 0.66],
        [0.5, 1.1, 0.62, 0.42],
        [0.44, 1.75, 0.52, 0.34],
        [0.42, 2, 0.3, 0.22]
      ],
      null,
      14
    );
    g.ball(0, 1.12, 0.75, 0.42, 10, 0.85);
    g.color('black').ball(-0.17, 1.2, 1.08, 0.08, 6).ball(0.17, 1.2, 1.08, 0.08, 6);
    for (const s of [-1, 1]) {
      g.color('#ffffff').ball(s * 0.6, 1.02, 0.1, 0.25, 10);
      g.color('black').ball(s * 0.72, 1.05, 0.19, 0.16, 8);
      g.color('#ffffff').ball(s * 0.82, 1.12, 0.24, 0.05, 6);
    }
    g.edge = dark(c);
    g.line([-0.5, 0.34, 1.75], [0.5, 0.34, 1.75]);
    g.edge = null;
    g.col = c;
  },
  dinojaw(g) {
    const c = g.col;
    dinoLoft(
      g,
      [
        [0.16, -0.6, 0.5, 0.18],
        [0.1, 0.4, 0.58, 0.2],
        [0.08, 1.5, 0.46, 0.16],
        [0.1, 1.75, 0.3, 0.1]
      ],
      null,
      12
    );
    g.color('green');
    inside(g, [T3(0.3, 0.22, 1.45), RY(1.1)], () => {
      g.cyl(0, 0, 0, 0.05, 0.05, 0.1, 5);
      g.solid(
        [
          [-0.3, 0, 0],
          [0.3, 0, 0],
          [0.2, 0.1, 0.9],
          [-0.2, 0.1, 0.9],
          [0, 0.02, 1.3],
          [0, 0.16, 0.5]
        ],
        [
          [0, 1, 5],
          [1, 2, 5],
          [2, 4, 5],
          [4, 3, 5],
          [3, 0, 5],
          [1, 0, 3, 4, 2]
        ].map(f => f.slice().reverse())
      );
    });
    g.col = c;
  },
  dinobell(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.98, 0.98, 0.3, 16, false);
    g.color('gold').ball(0, -0.1, 1.1, 0.34, 10);
    g.color('black').box(0, -0.42, 1.1, 0.3, 0.07, 0.4);
    g.col = c;
  },
  dinopannier(g, s) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.5, 0.62, 1.2, 12);
    g.edge = dark(c);
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 12; k++) {
        const a = k * 0.5236,
          b = a + 0.5236,
          r = 0.54 + i * 0.04,
          y = 0.3 + i * 0.33;
        g.line([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r]);
      }
    g.edge = null;
    g.color('#e8362b').ball(-0.15, 1.22, 0.15, 0.26, 8).ball(0.2, 1.2, -0.15, 0.24, 8);
    g.color('#ffb03a').ball(0.2, 1.24, 0.25, 0.2, 8);
    g.col = c;
  }
});
// what the people wear. ears: the elf kind. v: a little tune
Object.assign(FOLK, {
  dinomoss: {
    boots: 'brown',
    hand: 'skin2',
    v: [67, 71, 74, 71],
    body(g, belt) {
      belt('brown', 'gold');
      g.color('gold').ball(0.3, 1.15, 0.47, 0.1, 6);
      g.color('#e3bf7a').box(-0.3, 1, 0.48, 0.3, 0.24, 0.08);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.76, 0, 1.12, 1.08, 0.1, 18).cyl(0, 0.86, 0, 0.62, 0.42, 0.6, 14);
      g.color('#7a4a26').cyl(0, 0.86, 0, 0.65, 0.62, 0.16, 14);
      g.color('green');
      inside(g, [T3(0.5, 0.95, 0.1), RZ(-0.4)], () =>
        g.solid(
          [
            [-0.02, 0, -0.12],
            [-0.02, 0, 0.12],
            [0, 0.9, 0],
            [0.06, 0.4, 0]
          ],
          [
            [0, 1, 3],
            [1, 2, 3],
            [2, 0, 3],
            [1, 0, 2]
          ]
        )
      );
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('#7a4a26').cyl(X, 0, 0.1, 0.08, 0.07, 2.7, 6);
      g.color('green').ball(X, 2.75, 0.1, 0.2, 6);
      g.color('red').box(X, 1.9, 0.1, 0.22, 0.16, 0.22);
    }
  },
  dinoshale: {
    boots: 'dark',
    hand: 'skin',
    ears: 1,
    v: [76, 72, 69, 72],
    body(g, belt) {
      g.color('#b98746').cyl(0, 0.55, 0, 0.7, 0.5, 0.75, 14);
      g.color('#ffffff').box(0, 0.95, 0.5, 0.26, 0.5, 0.1);
      belt('dark', 'grey');
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.66, 0, 0.66, 14, 0.88);
      g.box(0, 0.66, 0.62, 0.95, 0.1, 0.6);
      g.box(0, -0.1, -0.56, 1, 0.95, 0.1);
      g.color('gold').cyl(0, 0.98, 0.56, 0.2, 0.2, 0.06, 10);
      inside(g, [T3(0, 0.98, 0.52), RX(1.45)], () => {
        g.color('#8c97a6').cyl(0, 0, 0, 0.22, 0.24, 0.16, 10);
        g.color('#ffe27a').cyl(0, 0.16, 0, 0.19, 0.19, 0.04, 10);
      });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('#e8362b').cyl(X, Y - 0.7, 0.1, 0.09, 0.11, 0.9, 6);
      g.color('#8c97a6').box(X, Y + 0.2, 0.1, 0.46, 0.2, 0.2);
      g.color('#e3bf7a').box(X, Y + 0.4, 0.1, 0.44, 0.5, 0.16);
    }
  },
  dinooona: {
    boots: 'skin2',
    hand: 'skin2',
    v: [60, 64, 60, 57],
    body(g, belt) {
      g.color('#5a2f1c');
      for (const [a, y] of [
        [0, 0.6],
        [0.8, 1],
        [-0.8, 0.9],
        [1.6, 0.55],
        [-1.6, 1.1],
        [2.6, 0.8],
        [-2.4, 0.5]
      ])
        g.ball(Math.sin(a) * 0.62, y, Math.cos(a) * 0.62, 0.12, 6);
      g.color('#f6ecd2');
      for (let i = 0; i < 5; i++) g.ball(-0.36 + i * 0.18, 1.3 - Math.abs(i - 2) * -0.05, 0.46, 0.08, 6);
    },
    head(g) {
      g.color('#e8362b').box(-0.34, 0.36, 0.46, 0.2, 0.05, 0.1).box(0.34, 0.36, 0.46, 0.2, 0.05, 0.1);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.62, -0.12, 0.7, 14, 1);
      g.ball(0, 1.36, -0.15, 0.42, 10);
      g.color('#f6ecd2').box(0, 1.08, -0.12, 1.5, 0.14, 0.14);
      for (const s of [-1, 1]) g.ball(s * 0.78, 1.2, -0.12, 0.13, 6).ball(s * 0.78, 1.06, -0.12, 0.13, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('#8f4a35').cyl(X, Y - 0.3, 0.2, 0.28, 0.34, 0.5, 9);
      g.color('#ffb03a').cyl(X, Y + 0.17, 0.2, 0.3, 0.3, 0.05, 9);
      g.color('#7a4a26').cyl(X + 0.1, Y + 0.1, 0.2, 0.05, 0.05, 0.9, 5);
      g.color('#8f3a22').ball(X + 0.1, Y + 1, 0.2, 0.1, 6);
    }
  },
  dinoplum: {
    boots: 'black',
    hand: 'skin',
    v: [83, 86, 90, 86],
    body(g, belt) {
      g.color('#ffffff').box(0, 1, 0.48, 0.3, 0.5, 0.1);
      g.color('#ff8d6b').box(0, 1.24, 0.54, 0.4, 0.16, 0.08);
      belt('black', 'gold');
    },
    head(g) {
      g.color('gold');
      for (const s of [-1, 1])
        for (let i = 0; i < 8; i++)
          g.box(s * 0.22 + Math.cos(i * 0.785) * 0.17, 0.54 + Math.sin(i * 0.785) * 0.17, 0.57, 0.07, 0.07, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.76, 0, 0.66, 0.5, 0.4, 14);
      [
        ['#ff4d2e', -0.5],
        ['#ffd05a', 0],
        ['#2b7be0', 0.5]
      ].forEach(([k, a]) => {
        g.color(k);
        inside(g, [T3(0, 1.05, -0.2), RZ(-a), RX(-0.25)], () =>
          g.solid(
            [
              [-0.1, 0, 0],
              [0.1, 0, 0],
              [0.24, 0.8, -0.05],
              [0, 1.5, -0.2],
              [-0.24, 0.8, -0.05],
              [0, 0.7, 0.1]
            ],
            [
              [0, 1, 5],
              [1, 2, 5],
              [2, 3, 5],
              [3, 4, 5],
              [4, 0, 5],
              [1, 0, 4, 3, 2]
            ]
          )
        );
      });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('#ff4d2e')
        .ball(X, Y + 0.26, 0.12, 0.26, 8, 0.9)
        .ball(X, Y + 0.54, 0.24, 0.17, 8);
      g.color('#ffb03a').cyl(X, Y + 0.5, 0.42, 0.06, 0.06, 0.05, 5);
      inside(g, [T3(X, Y + 0.52, 0.38), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.06, 0.01, 0.2, 5));
      g.color('#ff4d2e');
      inside(g, [T3(X, Y + 0.3, -0.08), RX(-1.9)], () => g.cyl(0, 0, 0, 0.12, 0.04, 0.45, 5));
      g.color('black')
        .ball(X - 0.1, Y + 0.6, 0.37, 0.035, 4)
        .ball(X + 0.1, Y + 0.6, 0.37, 0.035, 4);
    }
  },
  dinojem: {
    boots: 'red',
    hand: 'skin',
    ears: 1,
    v: [72, 79, 76, 84],
    body(g, belt) {
      g.color('#ffffff').box(0, 0.38, 0.52, 0.85, 0.95, 0.2);
      g.color(dinoJam).ball(-0.15, 0.7, 0.64, 0.1, 6).ball(0.2, 0.95, 0.6, 0.07, 6);
      belt('white', 'red');
    },
    head(g) {
      g.color(dinoJam).ball(0.2, 0.3, 0.52, 0.08, 6);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, 0, 0.92, 0.78, 0.14, 16).cyl(0, 0.88, 0, 0.66, 0.7, 0.3, 16).ball(0, 1.18, 0, 0.7, 14, 0.4);
      g.color('red');
      for (let i = 0; i < 8; i++) inside(g, [RY(i * 0.785)], () => g.box(0, 0.9, 0.7, 0.26, 0.2, 0.06));
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('#b98746').cyl(X, Y - 0.9, 0.1, 0.08, 0.07, 2.1, 6);
      g.ball(X, Y + 1.35, 0.1, 0.26, 8, 1.2);
      g.color(dinoJam).ball(X, Y + 1.4, 0.24, 0.17, 6);
    }
  },
  dinoclam: {
    boots: 'brown',
    hand: 'brown',
    v: [69, 74, 76, 81],
    body(g, belt) {
      g.color('#ffffff').cyl(0, 1.2, 0, 0.6, 0.5, 0.26, 12);
      g.color('red').box(0.2, 0.85, 0.5, 0.24, 0.55, 0.1);
      belt('dark', 'gold');
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.6, -0.04, 0.68, 14, 0.95);
      for (const s of [-1, 1]) g.box(s * 0.6, -0.05, -0.02, 0.14, 0.6, 0.5);
      g.color('black').box(0, 0.8, 0.06, 1.34, 0.12, 1.12);
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.26, 0.88, 0.52), RX(1.35)], () => {
          g.color('#8c97a6').cyl(0, 0, 0, 0.25, 0.23, 0.18, 10);
          g.color('#a5d8ff').cyl(0, 0.18, 0, 0.18, 0.16, 0.05, 10);
        });
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y, 0.1), RX(1.25)], () => {
        g.color('gold').cyl(0, -0.5, 0, 0.13, 0.16, 0.6, 8).cyl(0, 0.1, 0, 0.2, 0.22, 0.6, 8).cyl(0, 0.7, 0, 0.26, 0.28, 0.4, 8);
        g.color('#a5d8ff').cyl(0, 1.1, 0, 0.23, 0.23, 0.03, 8);
      });
    }
  },
  dinoegbt: {
    boots: 'white',
    hand: 'white',
    v: [55, 59, 62, 67],
    body(g, belt) {
      g.color('#ffffff');
      for (const y of [0.5, 0.95])
        for (let i = 0; i < 10; i++) {
          const a = i * 0.628,
            r = 0.72 - (y - 0.3) * 0.25;
          g.box(Math.cos(a) * r, y + (i % 2) * 0.1, Math.sin(a) * r, 0.14, 0.12, 0.14);
        }
      g.color('#ff8d6b').cyl(0, 1.24, 0, 0.6, 0.5, 0.26, 12);
    },
    head(g) {
      g.color('dark').box(0, 0.36, 0.55, 0.44, 0.09, 0.08);
    },
    hat(g) {
      const c = g.col,
        n = 12;
      for (let i = 0; i < n; i++) {
        const P = (q, y, r) => [Math.cos((q / n) * 6.28319) * r, y, Math.sin((q / n) * 6.28319) * r],
          z = q => (q % 2 ? 0.82 : 0.52),
          a = P(i, z(i), 0.7),
          b = P(i + 1, z(i + 1), 0.7),
          m = v => {
            const l = Math.hypot(v[0], v[1] - 0.6, v[2]) || 1;
            return [v[0] / l, (v[1] - 0.6) / l, v[2] / l];
          },
          u = P(i, 1.15, 0.56),
          w = P(i + 1, 1.15, 0.56),
          t = [0, 1.5, 0];
        for (const v of [a, u, w, a, w, b, u, t, w]) g._v(v, m(v));
        g.line(a, b);
      }
      g.color('#ff8d6b').ball(0.35, 1.1, 0.45, 0.12, 6).ball(-0.4, 1.2, 0.3, 0.1, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('#ff4d2e')
        .box(X, Y - 0.45, 0.2, 0.6, 0.8, 0.22)
        .cyl(X, Y + 0.35, 0.2, 0.12, 0.12, 0.16, 8);
      g.color('#ffffff')
        .cyl(X, Y + 0.5, 0.2, 0.15, 0.15, 0.12, 8)
        .box(X, Y - 0.15, 0.32, 0.2, 0.24, 0.03);
    }
  }
});
