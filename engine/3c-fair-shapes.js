/* ===== shapes for the carnival ===== */
Object.assign(TURN, {
  fairring: 4,
  fairdisc: 4,
  fairwedge: 4,
  fairsteed: 4,
  fairband: 2,
  fairboard: 4,
  fairshelf: 2,
  fairprize: 4,
  fairawn: 4,
  faircart: 4,
  fairpop: 4,
  fairwall: 4,
  fairroof: 4,
  fairsign: 4,
  fairstring: 2,
  fairduck: 4,
  fairpond: 2
});
// an arc with square edges, standing up like a wheel: radius r0 to r1, angle a0 to a1, thickness z0 to z1
const fairArc = (g, r0, r1, a0, a1, z0, z1, n) => {
    const V = [],
      Q = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n,
        c = Math.cos(a),
        s = Math.sin(a);
      V.push([r0 * c, r0 * s, z1], [r1 * c, r1 * s, z1], [r0 * c, r0 * s, z0], [r1 * c, r1 * s, z0]);
    }
    const full = Math.abs(a1 - a0) > 6.28;
    for (let i = 0; i < n; i++) {
      const k = i * 4,
        m = k + 4;
      Q.push([k, k + 1, m + 1, m], [k + 2, m + 2, m + 3, k + 3], [k + 1, k + 3, m + 3, m + 1], [k, m, m + 2, k + 2]);
    }
    if (!full) {
      const e = n * 4;
      Q.push([0, 2, 3, 1], [e, e + 1, e + 3, e + 2]);
    }
    g.solid(V, Q);
  },
  // the same lying down, height y0 to y1
  fairFlat = (g, r0, r1, a0, a1, y0, y1, n) => inside(g, [RX(Math.PI / 2)], () => fairArc(g, r0, r1, a0, a1, -y1, -y0, n)),
  // part of a round shell: a list of [radius, height], outside and inside, smooth
  fairShell = (g, L, a0, a1, n, cols, t = 0.14) => {
    const c = g.col,
      at = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
    for (let k = 0; k < L.length - 1; k++) {
      const [r, y] = L[k],
        [R, Y] = L[k + 1],
        d = Math.hypot(R - r, Y - y) || 1,
        ny = (r - R) / d,
        nr = (Y - y) / d;
      for (let i = 0; i < n; i++) {
        const A = a0 + ((a1 - a0) * i) / n,
          B2 = a0 + ((a1 - a0) * (i + 1)) / n;
        if (cols) g.color(cols[i % cols.length]);
        for (const q of [0, 1]) {
          const o = q * t,
            p = (r, a, y) => {
              const [x, z] = at(Math.max(0, r - o), a);
              return [x, y, z];
            },
            m = a => {
              const [x, z] = at(1, a),
                s = q ? -1 : 1;
              return [x * nr * s, ny * s, z * nr * s];
            },
            U = [
              [p(r, A, y), m(A)],
              [p(R, A, Y), m(A)],
              [p(R, B2, Y), m(B2)],
              [p(r, B2, y), m(B2)]
            ];
          for (const v of q ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) g._v(...U[v]);
        }
        const e0 = at(r, A),
          e1 = at(r, B2),
          f0 = at(R, A),
          f1 = at(R, B2);
        if (k === 0) g.line([e0[0], y, e0[1]], [e1[0], y, e1[1]]);
        if (k === L.length - 2) g.line([f0[0], Y, f0[1]], [f1[0], Y, f1[1]]);
        if (i === 0 || cols) g.line([e0[0], y, e0[1]], [f0[0], Y, f0[1]]);
        if (i === n - 1) g.line([e1[0], y, e1[1]], [f1[0], Y, f1[1]]);
      }
    }
    g.col = c;
  },
  // a flat outline with thickness, seen from the front: points go anticlockwise
  fairCut = (g, L, z0, z1) => {
    const n = L.length,
      m = L.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]),
      V = [...L.map(p => [...p, z1]), ...L.map(p => [...p, z0])];
    const Q = [L.map((_, i) => i), L.map((_, i) => 2 * n - 1 - i)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      Q.push([i, i + n, j + n, j]);
    }
    return g.solid(V, Q);
  },
  fairStar = (g, k, y, z, d = 0.2, N = 8) => {
    const V = [],
      F = [],
      M = N * 2;
    for (const q of [-d / 2, d / 2])
      for (let i = 0; i < M; i++) {
        const a = (i / M) * Math.PI * 2 + Math.PI / 2,
          r = k * (i % 2 ? 0.5 : i % 4 ? 0.8 : 1);
        V.push([Math.cos(a) * r, y + Math.sin(a) * r, z + q]);
      }
    V.push([0, y, z - d], [0, y, z + d]);
    for (let i = 0; i < M; i++) {
      const j = (i + 1) % M;
      F.push([i, j, j + M, i + M], [2 * M + 1, i + M, j + M], [2 * M, j, i]);
    }
    g.solid(V, F);
  };
Object.assign(SHAPE, {
  // the wheel. FAIRW knows each part's outline, so the drawing and its place always agree
  fairrim(g, i) {
    const q = FAIRW.rim(i),
      a = FAIRW.th(i);
    inside(g, [T3(-q.x, -q.y, 0)], () => {
      fairArc(g, 8.72, 9.28, a + 0.004, a + Math.PI / 4 - 0.004, -0.25, 0.25, 4);
    });
  },
  fairhoop(g, i) {
    const q = FAIRW.hoop(i),
      a = FAIRW.th(i * 2);
    inside(g, [T3(-q.x, -q.y, 0)], () => fairArc(g, 4.7, 5, a + 0.006, a + Math.PI / 2 - 0.006, -0.12, 0.12, 6));
  },
  fairspoke(g, i) {
    const q = FAIRW.spoke(i);
    fairCut(
      g,
      q.L.map(p => [p[0] - q.x, p[1] - q.y]),
      -0.16,
      0.16
    );
  },
  fairhub(g) {
    inside(g, [T3(0, 1.25, 0)], () => {
      fairArc(g, 0.5, 1.25, 0, Math.PI * 2, -0.35, 0.35, 16);
    });
  },
  fairaxle(g) {
    const c = g.col;
    inside(g, [T3(0, 0.5, 0), RX(Math.PI / 2)], () => {
      g.cyl(0, -4.2, 0, 0.5, 0.5, 8.4, 14);
      g.color('red').cyl(0, -0.4, 0, 0.54, 0.54, 0.8, 14);
    });
    g.col = c;
  },
  fairbar(g) {
    inside(g, [T3(0, 0.16, 0), RX(Math.PI / 2)], () => g.cyl(0, -1.84, 0, 0.16, 0.16, 3.68, 8));
  },
  fairbulb(g) {
    const c = g.col;
    g.color('dark').cyl(0, 0.02, 0, 0.16, 0.16, 0.12, 8);
    g.col = c;
    g.ball(0, 0.28, 0, 0.23, 8);
  },
  fairstar(g, k) {
    fairStar(g, k, k, 0, 0.22 + k * 0.06);
    const c = g.col;
    g.color('red').ball(0, k, 0.2 + k * 0.04, k * 0.24, 10, 1);
    g.col = c;
  },
  fairfoot(g) {
    g.box(0, 0, 0, 2, 0.4, 1.6);
  },
  fairleg(g, s, k) {
    const [a, b] = k ? [7.5, 14.2] : [0.8, 7.5],
      m = (FAIRW.leg(a) + FAIRW.leg(b)) / 2,
      x0 = s * (FAIRW.leg(a) - m),
      x1 = s * (FAIRW.leg(b) - m),
      h = b - a,
      w = 0.42,
      d = 0.34;
    g.solid(
      [
        [x0 - w, 0, -d],
        [x0 + w, 0, -d],
        [x0 + w, 0, d],
        [x0 - w, 0, d],
        [x1 - w, h, -d],
        [x1 + w, h, -d],
        [x1 + w, h, d],
        [x1 - w, h, d]
      ],
      SIX
    );
  },
  fairbrace(g) {
    g.box(0, 0, 0, 7.3, 0.4, 0.5);
    const c = g.col;
    g.color('red');
    for (const x of [-2, 0, 2]) inside(g, [T3(x, 0.2, 0), RX(Math.PI / 2)], () => g.cyl(0, -0.32, 0, 0.16, 0.16, 0.64, 8));
    g.col = c;
  },
  fairbearing(g) {
    g.box(0, 0, 0, 2.2, 0.78, 1).box(-0.82, 0.78, 0, 0.56, 0.9, 1).box(0.82, 0.78, 0, 0.56, 0.9, 1);
    const c = g.col;
    g.color('gold').box(-0.82, 1.68, 0, 0.3, 0.12, 0.3).box(0.82, 1.68, 0, 0.3, 0.12, 0.3);
    g.col = c;
  },
  // a gondola: roof, posts, tub
  fairtop(g) {
    const c = g.col,
      a = 1.68;
    g.box(0, 0, 0, a * 2, 0.16, a * 2);
    g.solid(
      [
        [-a, 0.16, -a],
        [a, 0.16, -a],
        [a, 0.16, a],
        [-a, 0.16, a],
        [-0.25, 0.92, -0.25],
        [0.25, 0.92, -0.25],
        [0.25, 0.92, 0.25],
        [-0.25, 0.92, 0.25]
      ],
      SIX
    );
    g.color('cream');
    for (const [q, s] of [
      [0, 1],
      [1, 1],
      [0, -1],
      [1, -1]
    ])
      inside(g, [RY((q * Math.PI) / 2 + (s < 0 ? Math.PI : 0))], () =>
        g.solid(
          [
            [-0.5, 0.18, a + 0.01],
            [0.5, 0.18, a + 0.01],
            [0.1, 0.93, 0.27],
            [-0.1, 0.93, 0.27]
          ],
          [[0, 1, 2, 3]]
        )
      );
    g.color('steel');
    for (const s of [-1, 1]) g.box(s * 0.22, 0.92, 0, 0.1, 0.6, 0.3);
    g.col = c;
  },
  fairposts(g) {
    for (const x of [-1.42, 1.42]) for (const z of [-1.42, 1.42]) g.box(x, 0, z, 0.16, 2.55, 0.16);
  },
  fairtub(g) {
    const c = g.col;
    g.color('cream').box(0, 0, 0, 3.1, 0.3, 3.1);
    g.col = c;
    for (const s of [-1, 1]) {
      g.box(0, 0.3, s * 1.42, 3.1, 0.86, 0.26);
      g.box(s * 1.42, 0.3, 0, 0.26, 0.86, 2.58);
    }
    g.color('white')
      .box(0, 1.16, 1.42, 3.2, 0.14, 0.34)
      .box(0, 1.16, -1.42, 3.2, 0.14, 0.34)
      .box(1.42, 1.16, 0, 0.34, 0.14, 2.5)
      .box(-1.42, 1.16, 0, 0.34, 0.14, 2.5);
    g.color(c[0] > 0.95 && c[1] > 0.7 ? 'red' : 'gold');
    fairStar(g, 0.36, 0.74, 1.56, 0.06, 4);
    g.col = c;
  },
  // the carousel
  fairring(g) {
    inside(g, [T3(-2.4, 0, -2.4)], () => fairFlat(g, 0.6, 5.3, 0.003, Math.PI / 2 - 0.003, 0, 0.4, 6));
  },
  fairdisc(g) {
    const c = g.col;
    inside(g, [T3(-2.2, 0, -2.2)], () => {
      fairFlat(g, 0.6, 4.7, 0.003, Math.PI / 2 - 0.003, 0, 0.4, 6);
      g.edge = dark(c);
      for (const r of [1.8, 2.6, 3.6])
        for (let i = 0; i < 6; i++) {
          const a = ((i / 6) * Math.PI) / 2,
            b = (((i + 1) / 6) * Math.PI) / 2;
          g.line([r * Math.cos(a), 0.41, r * Math.sin(a)], [r * Math.cos(b), 0.41, r * Math.sin(b)]);
        }
      g.edge = null;
    });
  },
  fairdrum(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.1, 1.1, 3.1, 8);
    g.color('gold').cyl(0, 0, 0, 1.2, 1.2, 0.2, 8).cyl(0, 2.9, 0, 1.2, 1.2, 0.2, 8);
    g.color(PANE);
    for (let i = 0; i < 8; i++) inside(g, [RY(((i + 0.5) * Math.PI) / 4)], () => g.box(0, 0.5, 1.02, 0.5, 2, 0.05));
    g.col = c;
  },
  fairrod(g, h) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.12, 0.12, h, 8);
    g.color('white').ball(0, h * 0.62, 0, 0.2, 8);
    g.col = c;
  },
  fairsteed(g, k) {
    const c = g.col;
    inside(g, [T3(0, 1.15, 0), new THREE.Matrix4().makeScale(1, 0.95, 1.75)], () => g.ball(0, 0, 0, 0.66, 12)); // it leaps along +z, with the pole through its middle
    const leg = (x, z, a) =>
      inside(g, [T3(x, 0.95, z), RX(a)], () => {
        g.col = c;
        g.cyl(0, -0.95, 0, 0.13, 0.2, 0.95, 7);
        g.color('gold').box(0, -1.02, 0.04, 0.3, 0.18, 0.38);
      });
    leg(-0.3, 0.72, -0.75);
    leg(0.3, 0.72, -0.5);
    leg(-0.3, -0.72, 0.7);
    leg(0.3, -0.72, 0.5);
    g.col = c;
    if (k === 3) {
      g.ball(0, 1.75, 1.15, 0.52, 12);
      g.color('white').cyl(-0.17, 1.05, 1.6, 0.02, 0.08, 0.5, 6).cyl(0.17, 1.05, 1.6, 0.02, 0.08, 0.5, 6);
      g.color('cream').ball(-0.16, 1.62, 1.56, 0.2, 8).ball(0.16, 1.62, 1.56, 0.2, 8);
    } else {
      inside(g, [T3(0, 1.35, 0.8), RX(0.55)], () => g.cyl(0, 0, 0, 0.42, 0.28, 1, 9));
      inside(g, [T3(0, 2.32, 1.42), RX(0.35), new THREE.Matrix4().makeScale(0.72, 0.78, 1.25)], () => g.ball(0, 0, 0, 0.46, 10));
    }
    const Y = k === 3 ? 1.95 : 2.42,
      Z2 = k === 3 ? 1.55 : 1.62;
    g.color('black').ball(-0.27, Y, Z2, 0.075, 6).ball(0.27, Y, Z2, 0.075, 6);
    if (k === 0) {
      g.ball(0, 2.18, 2.02, 0.1, 6);
      g.color('tan');
      for (const s of [-1, 1]) {
        inside(g, [T3(s * 0.16, 2.62, 1.25), RZ(-s * 0.45), RX(-0.2)], () => g.cyl(0, 0, 0, 0.06, 0.04, 0.85, 5));
        inside(g, [T3(s * 0.34, 2.98, 1.18), RZ(-s * 1.2)], () => g.cyl(0, 0, 0, 0.05, 0.03, 0.4, 5));
      }
    }
    if (k === 1) {
      g.col = c;
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.16, 2.62, 1.2), RX(-0.35), RZ(-s * 0.15)], () =>
          g.solid(
            [
              [-0.11, 0, -0.06],
              [0.11, 0, -0.06],
              [0.11, 0, 0.06],
              [-0.11, 0, 0.06],
              [-0.05, 1.05, -0.04],
              [0.05, 1.05, -0.04],
              [0.05, 1.05, 0.04],
              [-0.05, 1.05, 0.04]
            ],
            SIX
          )
        );
    }
    if (k === 2) {
      g.color('tan');
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.15, 2.62, 1.2), RX(-0.8), RZ(-s * 0.2)], () => g.cyl(0, 0, 0, 0.1, 0.02, 0.85, 6));
      g.color('white').cyl(0, 1.72, 1.72, 0.02, 0.13, 0.42, 6);
    }
    g.color(['red', 'teal', 'purple', 'gold'][k]).box(0, 1.68, -0.55, 1, 0.14, 1.05);
    inside(g, [T3(0, 1.15, -0.55), RX(Math.PI / 2)], () => g.cyl(0, -0.3, 0, 0.7, 0.7, 0.6, 14));
    g.color('gold').box(0, 1.8, -1.02, 0.9, 0.3, 0.14);
    g.col = c;
    if (k !== 1) inside(g, [T3(0, 1.4, -1.05), RX(-2.2)], () => g.cyl(0, 0, 0, 0.1, 0.04, 0.7, 6));
    else g.ball(0, 1.35, -1.2, 0.24, 8);
    g.col = c;
  },
  fairwedge(g, h) {
    const a = (h * Math.PI) / 4 + 0.003,
      b = a + Math.PI / 4 - 0.006,
      [ox, oz] = h ? [1, 2.4] : [2.4, 1],
      p = (r, t, y) => [r * Math.cos(t) - ox, y, r * Math.sin(t) - oz],
      c = g.col;
    g.solid(
      [p(0.3, a, 0), p(5, a, 0), p(5, b, 0), p(0.3, b, 0), p(0.3, a, 2.22), p(5, a, 0.55), p(5, b, 0.55), p(0.3, b, 2.22)],
      SIX
    );
    g.color('gold');
    for (let i = 0; i < 3; i++) {
      const t = a + ((i + 0.5) * (b - a)) / 3,
        u = (b - a) / 6.4;
      g.solid(
        [p(5.02, t - u, 0), p(5.02, t, -0.36), p(5.02, t + u, 0)],
        [
          [0, 2, 1],
          [0, 1, 2]
        ]
      );
    }
    g.col = c;
  },
  fairfinial(g) {
    const c = g.col;
    g.color('gold').cyl(0, 0, 0, 0.5, 0.3, 0.3, 10).cyl(0, 0.3, 0, 0.07, 0.05, 2, 6).ball(0, 2.35, 0, 0.14, 6);
    g.col = c;
    g.solid(
      [
        [0.05, 1.45, -0.03],
        [0.05, 2.25, -0.03],
        [1.35, 1.85, -0.03],
        [0.05, 1.45, 0.03],
        [0.05, 2.25, 0.03],
        [1.35, 1.85, 0.03]
      ],
      [
        [3, 5, 4],
        [0, 1, 2],
        [0, 2, 5, 3],
        [1, 4, 5, 2],
        [0, 3, 4, 1]
      ]
    );
  },
  // gate, booth, stalls
  fairarch(g, i) {
    const a = (i * Math.PI) / 4,
      ox = [3.24, 1.34, -1.34, -3.24][i],
      oy = i % 3 ? 1.768 : 0;
    inside(g, [T3(-ox, -oy, 0)], () => fairArc(g, 2.5, 4.3, a + 0.004, a + Math.PI / 4 - 0.004, -0.8, 0.8, 4));
  },
  fairpost(g, h) {
    const c = g.col;
    g.box(0, 0, 0, 0.4, h, 0.4);
    g.color('red').box(0, h * 0.5 - 0.15, 0, 0.46, 0.3, 0.46);
    g.col = c;
  },
  fairsign(g, k) {
    const c = g.col;
    if (k === 0) {
      fairCut(
        g,
        [
          [-1.5, 0],
          [1.5, 0],
          [1.5, 0.5],
          [1.32, 0.75],
          [1.5, 1],
          [1.5, 1.5],
          [-1.5, 1.5],
          [-1.5, 1],
          [-1.32, 0.75],
          [-1.5, 0.5]
        ].map(p => p),
        -0.1,
        0.1
      );
      g.color('red').box(0, 0.2, 0.11, 1.8, 0.08, 0.04).box(0, 1.22, 0.11, 1.8, 0.08, 0.04);
      fairStar(g, 0.42, 0.75, 0.14, 0.06, 4);
    } else {
      g.color('white').box(0, 0, 0, 2.6, 2, 0.2);
      g.color('red').box(0, 0, 0.02, 2.8, 0.14, 0.26).box(0, 1.9, 0.02, 2.8, 0.14, 0.26);
      g.col = c;
      inside(g, [T3(-0.1, 0.75, 0.1), new THREE.Matrix4().makeScale(1.3, 0.85, 0.25)], () => g.ball(0, 0, 0, 0.48, 12));
      inside(g, [T3(0.45, 1.28, 0.1), new THREE.Matrix4().makeScale(1, 1, 0.35)], () => g.ball(0, 0, 0, 0.34, 10));
      g.color('orange').box(0.86, 1.16, 0.14, 0.36, 0.14, 0.1);
      g.color('black').ball(0.54, 1.36, 0.22, 0.06, 6);
      g.color('blue').box(0, 0.28, 0.12, 2.2, 0.12, 0.06);
    }
    g.col = c;
  },
  fairboard(g) {
    const c = g.col;
    g.box(0, 0, 0, 6, 4.6, 0.4);
    g.color('cream');
    for (const x of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) if ((x + 2.5) % 2 === 0) g.box(x, 0.1, 0.21, 1, 4.4, 0.04);
    g.col = c;
  },
  fairshelf(g) {
    g.box(0, 0, 0, 5.4, 0.2, 0.9);
  },
  fairpond(g) {
    const c = g.col;
    g.color('red').box(0, 0, 0, 5, 0.16, 2.1);
    g.color('white');
    for (const s of [-1, 1]) g.box(0, 0.16, s * 0.97, 5, 0.74, 0.16).box(s * 2.42, 0.16, 0, 0.16, 0.74, 1.78);
    g.col = c;
    g.box(0, 0.16, 0, 4.68, 0.5, 1.78);
    g.edge = [0.8, 0.95, 1];
    for (const [x, z] of [
      [-1.2, 0.4],
      [0.2, -0.4],
      [1.3, 0.1]
    ])
      for (let i = 0; i < 8; i++) {
        const a = i * 0.785,
          b = a + 0.785;
        g.line([x + Math.cos(a) * 0.5, 0.67, z + Math.sin(a) * 0.22], [x + Math.cos(b) * 0.5, 0.67, z + Math.sin(b) * 0.22]);
      }
    g.edge = null;
  },
  fairduck(g) {
    const c = g.col;
    inside(g, [T3(0, 0.22, 0), new THREE.Matrix4().makeScale(1.35, 0.8, 1)], () => g.ball(0, 0, 0, 0.28, 10));
    g.ball(0.2, 0.55, 0, 0.2, 10);
    g.color('orange').box(0.42, 0.48, 0, 0.2, 0.08, 0.16);
    g.color('black').ball(0.32, 0.62, 0.12, 0.04, 5).ball(0.32, 0.62, -0.12, 0.04, 5);
    g.col = c;
  },
  fairprize(g, k) {
    const c = g.col;
    if (k === 2) {
      g.box(0, 0.3, 0, 0.5, 0.7, 0.4).box(0.22, 0, 0, 0.95, 0.42, 0.4);
      g.color('white').box(0, 0.88, 0, 0.58, 0.28, 0.48).ball(0.68, 0.2, 0, 0.24, 8);
      g.col = c;
      return;
    }
    g.cyl(0, 0, 0, 0.36, 0.26, 0.6, 10).ball(0, 0.8, 0, 0.3, 10);
    if (k === 0) {
      for (const s of [-1, 1]) g.ball(s * 0.22, 1.04, 0, 0.11, 6);
      g.color('tan').ball(0, 0.74, 0.24, 0.13, 6);
      g.color('red').box(0, 0.52, 0.2, 0.36, 0.14, 0.14);
    } else {
      g.color('white').ball(0, 0.32, 0.16, 0.24, 8);
      g.color('orange')
        .cyl(0, 0.74, 0.26, 0.09, 0.02, 0.1, 5)
        .box(-0.14, 0, 0.28, 0.2, 0.07, 0.24)
        .box(0.14, 0, 0.28, 0.2, 0.07, 0.24);
    }
    g.color('black').ball(-0.1, 0.88, 0.26, 0.045, 5).ball(0.1, 0.88, 0.26, 0.045, 5);
    g.col = c;
  },
  fairawn(g, w, d) {
    const c = g.col,
      a = w / 2,
      z0 = -d / 2,
      z1 = d / 2 + 0.5;
    for (let i = 0; i < w; i++) {
      const x = -a + i,
        X = x + 1;
      if (i % 2) g.color('white');
      else g.col = c;
      g.solid(
        [
          [x, 0, z0],
          [X, 0, z0],
          [X, 0, z1],
          [x, 0, z1],
          [x, 1.2, z0],
          [X, 1.2, z0],
          [X, 0.35, z1],
          [x, 0.35, z1]
        ],
        SIX
      );
      inside(g, [T3(x + 0.5, 0, z1 + 0.02), RX(Math.PI / 2)], () => {
        const V = [
          [-0.5, 0, 0],
          [0.5, 0, 0],
          [0.35, 0, 0.3],
          [0, 0, 0.42],
          [-0.35, 0, 0.3]
        ];
        g.solid(V, [
          [0, 1, 2, 3, 4],
          [4, 3, 2, 1, 0]
        ]);
      });
    }
    g.col = c;
  },
  faircart(g) {
    const c = g.col;
    g.box(0, 0.4, 0, 4.8, 1.2, 2.2);
    g.color('white').box(0, 1.6, 0, 5, 0.2, 2.4);
    for (let i = 0; i < 5; i++) if (i % 2 === 0) g.box(-1.9 + i * 0.95, 0.5, 1.12, 0.6, 1, 0.04);
    g.color('gold');
    for (const s of [-1, 1])
      inside(g, [T3(s * 1.5, 0.62, 1.3), RX(Math.PI / 2)], () => {
        g.color('gold').cyl(0, -0.12, 0, 0.62, 0.62, 0.24, 14);
        g.color('red').cyl(0, -0.16, 0, 0.2, 0.2, 0.32, 8);
      });
    g.color('dark').box(-2, 0, -0.7, 0.3, 0.4, 0.3).box(2, 0, -0.7, 0.3, 0.4, 0.3);
    g.col = c;
  },
  fairpop(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.5, 0.5, 1.1).box(0, 1.9, 0, 1.6, 0.3, 1.2);
    g.color('gold');
    for (const x of [-0.68, 0.68]) for (const z of [-0.48, 0.48]) g.box(x, 0.5, z, 0.1, 1.4, 0.1);
    g.color('cream');
    for (let i = 0; i < 13; i++) g.ball(-0.5 + ((i * 0.37) % 1.02), 0.66 + (i % 3) * 0.16, -0.32 + ((i * 0.23) % 0.66), 0.17, 6);
    g.edge = [1, 1, 1];
    for (const s of [-1, 1]) g.line([-0.4, 0.7, s * 0.5], [-0.1, 1.7, s * 0.5]);
    g.edge = null;
    g.col = c;
  },
  fairjar(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.32, 0.32, 0.7, 10);
    g.color('white').cyl(0, 0.7, 0, 0.26, 0.26, 0.1, 10);
    g.color('red').cyl(0, 0.8, 0, 0.32, 0.3, 0.16, 10);
    g.col = c;
  },
  fairfloss(g) {
    const c = g.col;
    g.color('white').cyl(0, 0, 0, 0.06, 0.07, 0.8, 6);
    g.col = c;
    g.ball(0, 1.05, 0, 0.34, 8).ball(0.16, 1.22, 0.06, 0.24, 8).ball(-0.15, 1.2, -0.05, 0.24, 8).ball(0, 1.42, 0, 0.2, 8);
  },
  // the balloon
  fairmoor(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 2.1, 2, 0.4, 18);
    g.color('gold');
    for (let i = 0; i < 4; i++) inside(g, [RY(((i + 0.5) * Math.PI) / 2)], () => g.box(0, 0.4, 1.72, 0.5, 0.06, 0.2));
    g.col = c;
  },
  fairbasket(g) {
    const c = g.col;
    g.color('brown').box(0, 0, 0, 2.5, 0.25, 2.5);
    g.col = c;
    for (const s of [-1, 1]) {
      g.box(0, 0.25, s * 1.13, 2.5, 1.1, 0.24);
      g.box(s * 1.13, 0.25, 0, 0.24, 1.1, 2.02);
    }
    g.edge = dark(c);
    for (const s of [-1, 1])
      for (let y = 0.5; y < 1.3; y += 0.27) {
        g.line([-1.2, y, s * 1.26], [1.2, y, s * 1.26]);
        g.line([s * 1.26, y, -1.2], [s * 1.26, y, 1.2]);
      }
    g.edge = null;
    g.color('red')
      .box(0, 1.35, 1.13, 2.6, 0.15, 0.34)
      .box(0, 1.35, -1.13, 2.6, 0.15, 0.34)
      .box(1.13, 1.35, 0, 0.34, 0.15, 1.92)
      .box(-1.13, 1.35, 0, 0.34, 0.15, 1.92);
    g.col = c;
  },
  fairropes(g) {
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        g.solid(
          [
            [x * 1.12 - 0.06, 0, z * 1.12 - 0.06],
            [x * 1.12 + 0.06, 0, z * 1.12 - 0.06],
            [x * 1.12 + 0.06, 0, z * 1.12 + 0.06],
            [x * 1.12 - 0.06, 0, z * 1.12 + 0.06],
            [x * 0.62 - 0.06, 3.95, z * 0.62 - 0.06],
            [x * 0.62 + 0.06, 3.95, z * 0.62 - 0.06],
            [x * 0.62 + 0.06, 3.95, z * 0.62 + 0.06],
            [x * 0.62 - 0.06, 3.95, z * 0.62 + 0.06]
          ],
          SIX
        );
  },
  fairburner(g) {
    const c = g.col;
    for (const s of [-1, 1]) g.box(0, 0, s * 0.8, 1.7, 0.12, 0.12).box(s * 0.8, 0, 0, 0.12, 0.12, 1.5);
    g.box(0, 0, 0, 1.5, 0.12, 0.12).cyl(0, 0.12, 0, 0.3, 0.24, 0.4, 10);
    g.noEdge = true;
    g.color('glow').cyl(0, 0.52, 0, 0.24, 0, 0.9, 8);
    g.color('#ffe27a').cyl(0.04, 0.52, 0.06, 0.15, 0, 0.6, 8);
    g.noEdge = false;
    g.col = c;
  },
  fairband(g, k) {
    const L = [
        [
          [0.9, 0],
          [1.7, 1]
        ],
        [
          [1.7, 0],
          [2.4, 1.05],
          [2.8, 2.2]
        ],
        [
          [2.8, 0],
          [2.88, 1],
          [2.45, 2.4]
        ],
        [
          [2.45, 0],
          [1.7, 0.95],
          [0.4, 1.6]
        ]
      ][k],
      c =
        '#' +
        g.col
          .map(v =>
            Math.round(v * 255)
              .toString(16)
              .padStart(2, '0')
          )
          .join('');
    inside(g, [T3(0, 0, -0.6)], () => fairShell(g, L, 0, Math.PI, 8, k ? [c, 'cream'] : null));
  },
  faircrown(g) {
    g.cyl(0, 0, 0, 0.55, 0.3, 0.25, 12).ball(0, 0.4, 0, 0.24, 8);
  },
  // tent, strength test, lights
  fairwall(g) {
    const c = g.col;
    inside(g, [T3(-1.8, 0, -1.8)], () => {
      for (let i = 0; i < 4; i++) {
        if (i % 2) g.color('cream');
        else g.col = c;
        fairFlat(g, 2.4, 2.7, (i * Math.PI) / 8 + 0.002, ((i + 1) * Math.PI) / 8 - 0.002, 0, 3.4, 2);
      }
    });
    g.col = c;
  },
  fairroof(g) {
    const c = g.col,
      N = 4,
      p = (r, a, y) => [r * Math.cos(a) - 1.4, y, r * Math.sin(a) - 1.4];
    for (let i = 0; i < N; i++) {
      const a = ((i / N) * Math.PI) / 2 + 0.002,
        b = (((i + 1) / N) * Math.PI) / 2 - 0.002;
      g.solid(
        [p(0.02, a, 0), p(3, a, 0), p(3, b, 0), p(0.02, b, 0), p(0.02, a, 2.4), p(3, a, 0.2), p(3, b, 0.2), p(0.02, b, 2.4)],
        SIX
      );
    }
    g.color('gold');
    for (const [r, a, y] of [
      [2.1, 0.35, 0.98],
      [1.4, 1.1, 1.52],
      [2.4, 1.2, 0.76]
    ])
      g.ball(r * Math.cos(a) - 1.4, y, r * Math.sin(a) - 1.4, 0.13, 6);
    g.col = c;
  },
  fairmoon(g) {
    g.cyl(0, 0, 0, 0.3, 0.1, 0.4, 8);
    const V = [],
      n = 9;
    for (let i = 0; i <= n; i++) {
      const a = -2.2 + (i / n) * 4.4;
      V.push([Math.cos(a + Math.PI) * 0.75, 1.1 + Math.sin(a + Math.PI) * 0.75]);
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = [V[i], V[i + 1]],
        q = t => {
          const k = Math.sin((t / n) * Math.PI) * 0.4;
          const v = V[t],
            d = Math.hypot(v[0], v[1] - 1.1);
          return [v[0] * (1 - k / d), 1.1 + (v[1] - 1.1) * (1 - k / d)];
        },
        c0 = q(i),
        c1 = q(i + 1);
      if (i === 0) fairCut(g, [a, b, c1], -0.1, 0.1);
      else if (i === n - 1) fairCut(g, [a, b, c0], -0.1, 0.1);
      else fairCut(g, [a, b, c1, c0], -0.1, 0.1);
    }
  },
  fairdrape(g) {
    const c = g.col;
    g.box(-0.85, 0, 0, 0.2, 2.9, 0.24).box(0.85, 0, 0, 0.2, 2.9, 0.24).box(0, 2.7, 0, 1.9, 0.24, 0.3);
    g.color('navy').box(0, 0.02, -0.02, 1.5, 2.68, 0.1);
    g.color('pink');
    for (const s of [-1, 1])
      g.solid(
        [
          [s * 0.75, 0.1, 0.05],
          [s * 0.5, 0.1, 0.05],
          [s * 0.32, 1.5, 0.05],
          [s * 0.05, 2.7, 0.05],
          [s * 0.75, 2.7, 0.05]
        ],
        [
          [0, 1, 2, 3, 4],
          [4, 3, 2, 1, 0]
        ]
      );
    g.col = c;
  },
  fairround(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.95, 0.8, 1.15, 14);
    g.color('gold').cyl(0, 1.15, 0, 1, 1, 0.15, 14);
    g.col = c;
  },
  fairpad(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.2, 0.4, 3);
    g.color('black').cyl(0, 0.4, 0.7, 0.5, 0.45, 0.2, 12);
    g.color('gold').cyl(0, 0.6, 0.7, 0.3, 0.3, 0.06, 12);
    g.col = c;
  },
  fairscale(g, k) {
    const c = g.col;
    g.box(0, 0, 0, 1.1 - k * 0.001, 3.2, 0.4);
    ['green', 'lime', 'gold', 'orange', 'red', 'pink']
      .slice(k * 3, k * 3 + 3)
      .forEach((q, i) => g.color(q).box(0, 0.15 + i * 1.02, 0.21, 0.7, 0.85, 0.06));
    g.col = c;
  },
  fairbell(g) {
    const c = g.col;
    g.color('dark').box(0, 0, 0, 0.3, 0.16, 0.3);
    g.col = c;
    g.cyl(0, 0.16, 0, 0.72, 0.62, 0.18, 14).cyl(0, 0.34, 0, 0.6, 0.3, 0.5, 14).ball(0, 0.88, 0, 0.16, 8);
  },
  fairlamp(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.42, 0.3, 0.4, 8).cyl(0, 0.4, 0, 0.15, 0.11, 6.4, 6);
    g.color('gold').ball(0, 7, 0, 0.3, 8).cyl(0, 6.6, 0, 0.24, 0.24, 0.1, 8);
    g.col = c;
  },
  fairstring(g, w) {
    const c = g.col,
      n = 8,
      f = t => 0.28 + 0.55 * (2 * t - 1) * (2 * t - 1),
      P = i => [-w / 2 + 0.12 + (i / n) * (w - 0.24), f(i / n)];
    for (let i = 0; i < n; i++) {
      const [a, y] = P(i),
        [b, z] = P(i + 1);
      g.col = c;
      g.solid(
        [
          [a, y - 0.03, -0.03],
          [b, z - 0.03, -0.03],
          [b, z - 0.03, 0.03],
          [a, y - 0.03, 0.03],
          [a, y + 0.03, -0.03],
          [b, z + 0.03, -0.03],
          [b, z + 0.03, 0.03],
          [a, y + 0.03, 0.03]
        ],
        SIX
      );
      if (i) {
        g.noEdge = true;
        g.color(['gold', 'red', 'teal', 'pink'][i % 4]).ball(a, y - 0.15, 0, 0.14, 6);
        g.noEdge = false;
      }
    }
    g.col = c;
  },
  fairfir(g, k) {
    const c = g.col,
      s = k ? 0.72 : 1;
    g.cyl(0, 0, 0, 1.75 * s, 0.7 * s, 1.5, 9);
    if (k) g.cyl(0, 1.5, 0, 1.2 * s, 0.04, 1.3, 9);
    else g.cyl(0, 1.5, 0, 0.7, 0.5, 0.4, 9);
    g.color('white').cyl(0, 1.02, 0, 1.08 * s, 0.72 * s, 0.5, 9);
    if (k) g.cyl(0, 2.2, 0, 0.43, 0.03, 0.64, 9);
    g.col = c;
  },
  // the llama
  fairhoof(g) {
    const c = g.col;
    g.cyl(0, 0.3, 0, 0.22, 0.4, 1.3, 9);
    g.color('dark').box(0, 0, 0.06, 0.46, 0.32, 0.56);
    g.col = c;
  },
  fairwool(g) {
    for (const [x, y, z, r] of [
      [0, 0.85, -0.95, 1],
      [0, 0.9, 0.85, 1],
      [-0.45, 0.75, 0, 0.85],
      [0.45, 0.75, 0, 0.85],
      [0, 1, 0, 0.95]
    ])
      g.ball(x, y - 0.02, z, r, 12, 0.86);
  },
  fairtail(g) {
    g.ball(0, 0.3, 0, 0.36, 8).ball(0, 0.55, -0.2, 0.26, 8);
  },
  fairneck(g) {
    inside(g, [RX(0.12)], () => {
      for (let i = 0; i < 4; i++) g.ball(0, 0.2 + i * 0.72, 0, 0.62 - i * 0.05, 10);
    });
  },
  fairhead(g) {
    const c = g.col;
    g.ball(0, 0.45, 0, 0.58, 12);
    g.color('tan').box(0, 0.08, 0.4, 0.56, 0.5, 0.62);
    g.color('dark')
      .box(0, 0.4, 0.72, 0.24, 0.12, 0.04)
      .box(0, 0.2, 0.72, 0.3, 0.05, 0.04)
      .ball(-0.36, 0.62, 0.4, 0.09, 6)
      .ball(0.36, 0.62, 0.4, 0.09, 6);
    g.col = c;
    for (const s of [-1, 1]) inside(g, [T3(s * 0.42, 0.8, -0.1), RZ(-s * 0.3)], () => g.cyl(0, 0, 0, 0.16, 0.04, 0.75, 6));
    g.color('pink').ball(-0.42, 0.4, 0.36, 0.1, 6).ball(0.42, 0.4, 0.36, 0.1, 6);
    g.col = c;
  },
  fairhat(g) {
    const c = g.col;
    g.color('white').cyl(0, -0.15, 0, 0.5, 0.48, 0.24, 12);
    g.col = c;
    g.cyl(0, 0.09, 0, 0.46, 0.14, 0.6, 12);
    g.color('red').ball(0, 0.8, 0, 0.2, 8);
    g.col = c;
  },
  fairrug(g) {
    const c = g.col,
      N = 10,
      p = (a, r, z) => [Math.sin(a) * r * 1.28, -0.93 + Math.cos(a) * r, z];
    const V = (r, z) => Array.from({ length: N + 1 }, (_, i) => p(-1.35 + (2.7 * i) / N, r, z));
    const seg = (z0, z1, k) => {
      g.color(k);
      const o0 = V(1.06, z0),
        o1 = V(1.06, z1),
        i0 = V(0.98, z0),
        i1 = V(0.98, z1);
      for (let i = 0; i < N; i++) g.solid([i0[i], i0[i + 1], i1[i + 1], i1[i], o0[i], o0[i + 1], o1[i + 1], o1[i]], SIX);
    };
    seg(-0.85, -0.45, 'red');
    seg(-0.45, -0.2, 'gold');
    seg(-0.2, 0.2, 'red');
    seg(0.2, 0.45, 'gold');
    seg(0.45, 0.85, 'red');
    g.col = c;
  },
  fairparty(g) {
    const c = g.col;
    for (const [x, y, z, k] of [
      [-0.9, 3.4, -0.3, 'red'],
      [0.1, 4.4, -0.6, 'gold'],
      [0.95, 3.6, 0, 'teal'],
      [0.1, 3.1, 0.5, 'pink']
    ]) {
      const L = Math.hypot(x, y, z),
        m = new THREE.Matrix4().makeRotationFromQuaternion(
          new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(x / L, y / L, z / L))
        );
      g.noEdge = true;
      g.color('white');
      inside(g, [m], () => g.cyl(0, 0, 0, 0.03, 0.03, L, 4));
      g.noEdge = false;
      g.color(k)
        .ball(x, y + 0.6, z, 0.62, 12, 1.15)
        .cyl(x, y - 0.16, z, 0.14, 0.02, 0.14, 6);
    }
    g.col = c;
  },
  // Juniper's umbrella, for people who leave the wheel early
  fairbrolly(g) {
    fairShell(
      g,
      [
        [1.9, 0],
        [1.5, 0.55],
        [0.8, 0.95],
        [0.02, 1.1]
      ],
      0,
      Math.PI * 2,
      8,
      ['red', 'white'],
      0.06
    );
    g.color('gold').cyl(0, -2, 0, 0.06, 0.06, 3.3, 6).ball(0, 1.35, 0, 0.12, 6);
  }
});
// how the carnival folk are dressed
Object.assign(FOLK, {
  fairtilly: {
    boots: 'black',
    hand: 'white',
    ears: 1,
    v: [79, 83, 86, 83],
    body(g, belt) {
      g.color('gold');
      for (const y of [0.55, 0.85, 1.15]) for (const s of [-1, 1]) g.ball(s * 0.16, y, 0.62 - y * 0.12, 0.06, 6);
      g.color('cream').cyl(0, 1.32, 0, 0.52, 0.48, 0.16, 12);
    },
    head(g) {
      g.color('dark').ball(0, 0.6, -0.14, 0.6, 12);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.86, 0, 0.56, 0.5, 0.42, 14);
      g.color('gold').cyl(0, 0.86, 0, 0.59, 0.59, 0.12, 14).ball(0, 1.12, 0.5, 0.1, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y, 0.15), RZ(Math.PI / 2)], () => {
        g.color('cream').cyl(0, -0.2, 0, 0.4, 0.4, 0.4, 14);
        g.color('red').cyl(0, -0.24, 0, 0.14, 0.14, 0.48, 8);
      });
      g.color('cream').box(X, Y - 0.95, 0.5, 0.34, 0.8, 0.05);
      g.color('red').box(X, Y - 0.6, 0.53, 0.24, 0.05, 0.02);
    }
  },
  fairhugo: {
    boots: 'black',
    hand: 'skin',
    v: [48, 55, 60, 55],
    body(g, belt) {
      g.color('dark').cyl(0, 0.3, 0, 0.78, 0.68, 0.5, 14);
      belt('red', 'gold');
      g.color('dark').box(-0.2, 1, 0.48, 0.16, 0.6, 0.1);
    },
    head(g) {
      g.color('dark');
      for (const s of [-1, 1]) {
        inside(g, [T3(s * 0.02, 0.36, 0.56), RZ(-s * 1.75)], () => g.cyl(0, 0, 0, 0.1, 0.05, 0.42, 6));
        g.ball(s * 0.44, 0.47, 0.5, 0.07, 6);
      }
    },
    hat(g) {
      const c = g.col;
      g.cyl(0.12, 0.94, 0, 0.46, 0.46, 0.07, 14);
      g.ball(0.12, 1.06, 0, 0.32, 12, 0.9);
      g.color('red').cyl(0.12, 1, 0, 0.34, 0.33, 0.1, 12);
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y, 0.1), RX(Math.PI / 2)], () => g.color('steel').cyl(0, -0.9, 0, 0.07, 0.07, 1.8, 6));
      g.color('red').ball(X, Y, -1, 0.46, 10);
      g.color('gold').ball(X, Y, 1.2, 0.46, 10);
    }
  },
  fairwobble: {
    boots: 'gold',
    hand: 'white',
    ears: 1,
    v: [84, 79, 88, 76],
    body(g) {
      g.color('gold');
      for (const [a, y] of [
        [-0.5, 0.6],
        [0.4, 0.8],
        [0, 1.1],
        [0.9, 0.5],
        [-1, 0.95]
      ])
        g.ball(Math.sin(a) * (0.72 - y * 0.12), y, Math.cos(a) * (0.72 - y * 0.12), 0.1, 6);
      g.color('teal');
      for (let i = 0; i < 8; i++) inside(g, [RY(i * 0.785), T3(0, 1.24, 0.42)], () => g.box(0, 0, 0, 0.3, 0.12, 0.3));
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, 0, 0.64, 0.56, 0.34, 14);
      for (const [i, k] of [
        [0, 'teal'],
        [1, 'pink'],
        [2, 'gold']
      ]) {
        g.color(k);
        inside(g, [T3(0, 1, 0), RY(i * 2.094 + 0.5), RX(0.75)], () => {
          g.cyl(0, 0, 0, 0.36, 0.16, 0.7, 8);
          inside(g, [T3(0, 0.68, 0), RX(0.8)], () => {
            g.cyl(0, 0, 0, 0.16, 0.05, 0.45, 7);
            g.color('red').ball(0, 0.52, 0, 0.13, 6);
          });
        });
      }
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('red').ball(X, Y + 0.18, 0.15, 0.24, 8);
      g.color('gold').ball(X + 0.1, Y + 0.85, 0.2, 0.24, 8);
      g.color('teal').ball(X - 0.1, Y + 1.5, 0.15, 0.24, 8);
    }
  },
  fairdip: {
    boots: 'dark',
    hand: 'dark',
    v: [62, 69, 74, 69],
    body(g, belt) {
      belt('dark', 'gold');
      g.color('white').cyl(0, 1.22, 0, 0.6, 0.52, 0.3, 12);
      inside(g, [T3(0.3, 1.15, 0.45), RX(-0.2)], () => g.box(0, -0.5, 0.06, 0.24, 0.6, 0.08));
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.62, -0.04, 0.66, 14, 0.98);
      for (const s of [-1, 1]) g.box(s * 0.6, 0.12, 0, 0.16, 0.6, 0.44);
      g.color('gold').box(0, 0.92, 0.1, 1.3, 0.1, 1.12);
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.24, 0.98, 0.52), RX(1.2)], () => {
          g.color('gold').cyl(0, 0, 0, 0.24, 0.22, 0.18, 10);
          g.color(PANE).cyl(0, 0.18, 0, 0.17, 0.17, 0.04, 10);
        });
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y, 0.1), RX(1.35)], () => {
        g.color('gold').cyl(0, -0.2, 0, 0.13, 0.13, 0.5, 8);
        g.color('brown').cyl(0, 0.3, 0, 0.17, 0.17, 0.5, 8);
        g.color('gold').cyl(0, 0.8, 0, 0.22, 0.22, 0.12, 8);
      });
    }
  },
  fairfluff: {
    boots: 'pink',
    hand: 'skin',
    ears: 1,
    v: [86, 90, 93, 98],
    body(g, belt) {
      g.color('pink').box(0, 0.36, 0.55, 0.8, 0.8, 0.18);
      belt('pink', 'white');
    },
    hat(g) {
      const c = g.col;
      for (const [x, y, z, r] of [
        [0, 1.05, -0.1, 0.56],
        [-0.42, 0.85, -0.1, 0.4],
        [0.42, 0.85, -0.1, 0.4],
        [0, 0.7, -0.42, 0.46],
        [-0.2, 1.5, -0.05, 0.4],
        [0.22, 1.45, 0, 0.38],
        [0, 1.85, 0, 0.28]
      ])
        g.ball(x, y, z, r, 9);
      g.color('red').box(0.3, 1.2, 0.42, 0.3, 0.2, 0.1);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('white').cyl(X, Y - 0.4, 0.15, 0.05, 0.08, 1.1, 6);
      g.color('glass')
        .ball(X, Y + 0.95, 0.15, 0.38, 9)
        .ball(X + 0.15, Y + 1.25, 0.2, 0.28, 8)
        .ball(X - 0.14, Y + 1.25, 0.1, 0.28, 8);
    }
  },
  fairperhaps: {
    boots: 'purple',
    hand: 'gold',
    v: [64, 68, 71, 75],
    body(g, belt) {
      belt('gold', 'purple');
      g.color('gold');
      for (let i = 0; i < 7; i++) {
        const a = i * 0.898;
        g.ball(Math.sin(a) * 0.74, 0.38, Math.cos(a) * 0.74, 0.07, 5);
      }
    },
    head(g) {
      g.color('gold').ball(-0.52, 0.24, 0.1, 0.11, 6).ball(0.52, 0.24, 0.1, 0.11, 6);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.62, -0.14, 0.7, 14);
      g.cyl(0, 0.1, -0.12, 0.76, 0.54, 0.24, 12);
      g.color('gold');
      for (let i = 0; i < 7; i++) {
        const a = -1.4 + i * 0.467;
        g.ball(Math.sin(a) * 0.3, 1.42 - Math.cos(a) * 0.3, 0.3, 0.09, 6);
      }
      g.ball(-0.4, 0.95, 0.3, 0.07, 5).ball(0.42, 0.85, 0.32, 0.07, 5);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('gold').cyl(X, Y, 0.2, 0.24, 0.18, 0.14, 8);
      g.color('#c9b6ff').ball(X, Y + 0.48, 0.2, 0.38, 12);
      g.color('white').ball(X + 0.08, Y + 0.6, 0.48, 0.07, 5);
    }
  },
  fairdull: {
    boots: 'black',
    hand: 'skin',
    v: [55, 55, 55, 56],
    body(g, belt) {
      g.color('orange').cyl(0, 0.5, 0, 0.74, 0.56, 0.8, 14);
      g.color('white').cyl(0, 0.82, 0, 0.7, 0.67, 0.12, 14);
      g.color('black').box(0, 0.9, 0.56, 0.12, 0.5, 0.1);
    },
    head(g) {
      g.color('black');
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
          g.box(
            s * 0.22 + (i < 2 ? (i ? 0.16 : -0.16) : 0),
            0.54 + (i > 1 ? (i > 2 ? 0.13 : -0.13) : 0),
            0.58,
            i < 2 ? 0.05 : 0.34,
            i < 2 ? 0.3 : 0.05,
            0.05
          );
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.76, 0.05, 0.82, 0.78, 0.08, 14);
      g.ball(0, 0.82, 0, 0.62, 14, 0.85);
      g.box(0, 1.2, 0, 0.18, 0.2, 0.9);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('brown').box(X, Y - 0.3, 0.35, 0.12, 1.1, 0.8);
      g.color('white').box(X - 0.07, Y - 0.24, 0.35, 0.04, 0.9, 0.66);
      g.color('steel').box(X, Y + 0.72, 0.35, 0.2, 0.14, 0.3);
      g.color('red');
      for (let i = 0; i < 3; i++) g.box(X - 0.1, Y + 0.4 - i * 0.22, 0.35, 0.02, 0.05, 0.44);
    }
  }
});
