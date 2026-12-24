/* ===== shapes for Santa's workshop ===== */
Object.assign(TURN, {
  sleighlog: 2,
  sleighboard: 2,
  sleighwin: 2,
  sleighroof: 4,
  sleighgable: 4,
  sleighpeak: 2,
  sleighridge: 2,
  sleighicicle: 4,
  sleighlights: 4,
  sleighstack: 4,
  sleighdrift: 2,
  sleighmail: 4,
  sleighsign: 4,
  sleighstove: 4,
  sleighdesk: 4,
  sleighscroll: 4,
  sleighbench: 4,
  sleighpots: 4,
  sleighbelt: 2,
  sleighpress: 4,
  sleighwrap: 4,
  sleighsorter: 4,
  sleighbear: 4,
  sleighframe: 2,
  sleighdoor: 4,
  sleighleaf: 4,
  sleighhandle: 4,
  sleighwreath: 4,
  sleighbale: 2,
  sleightrough: 2,
  sleighfence: 2,
  sleighfoal: 4,
  sleighfoalhead: 4,
  sleighshed: 4,
  sleighcane: 2,
  sleighclock: 4,
  sleighhook: 4,
  sleighrug: 2
});
// a flat outline with thickness: points [x, y] go round either way, and the outline has to be convex
const sleighCut = (g, L, z0, z1) => {
    let a = 0;
    L.forEach((p, i) => {
      const q = L[(i + 1) % L.length];
      a += p[0] * q[1] - q[0] * p[1];
    });
    if (a < 0) L = L.slice().reverse();
    const n = L.length,
      V = [...L.map(p => [...p, z1]), ...L.map(p => [...p, z0])],
      Q = [L.map((_, i) => i), L.map((_, i) => 2 * n - 1 - i)];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      Q.push([i, i + n, j + n, j]);
    }
    g.solid(V, Q);
    return g;
  },
  // the same, seen from the side: points [z, y], thickness along x
  sleighSide = (g, L, x0, x1) =>
    inside(g, [RY(Math.PI / 2)], () =>
      sleighCut(
        g,
        L.map(([z, y]) => [-z, y]),
        x0,
        x1
      )
    ),
  // a bent strip, seen from the side: a path of [z, y], t thick
  sleighStrip = (g, P, x0, x1, t) => {
    for (let i = 0; i < P.length - 1; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1],
        l = Math.hypot(c - a, d - b),
        u = ((b - d) / l) * t,
        v = ((c - a) / l) * t;
      sleighSide(
        g,
        [
          [a, b],
          [c, d],
          [c + u, d + v],
          [a + u, b + v]
        ],
        x0,
        x1
      );
    }
  },
  sleighTick = (g, c, f) => {
    const k = g.col;
    g.color(c);
    f();
    g.col = k;
  };
const SLEIGHSHELL = [
    [1.95, 1.4, 0.85],
    [1.6, 1.4, 0.7],
    [1.2, 2.2, 0.02]
  ],
  SLEIGHBOUGH = [3, 2.45, 1.85, 1.25];
Object.assign(SHAPE, {
  // the yard
  sleighdrift(g) {
    g.solid(
      [
        [-1.8, 0, -0.8],
        [1.8, 0, -0.9],
        [1.7, 0, 0.9],
        [-1.7, 0, 0.8],
        [-0.9, 0.55, -0.4],
        [0.5, 0.8, -0.3],
        [0.7, 0.7, 0.3],
        [-0.8, 0.5, 0.3]
      ],
      SIX
    );
  },
  sleighmail(g) {
    const c = g.col;
    g.color('white').box(0, 0, 0, 0.3, 1.5, 0.3);
    g.col = c;
    g.box(0, 1.5, 0, 1.2, 0.7, 1.7);
    g.solid(
      [
        [-0.6, 2.2, -0.85],
        [0.6, 2.2, -0.85],
        [0.6, 2.2, 0.85],
        [-0.6, 2.2, 0.85],
        [-0.3, 2.6, -0.85],
        [0.3, 2.6, -0.85],
        [0.3, 2.6, 0.85],
        [-0.3, 2.6, 0.85]
      ],
      SIX
    );
    sleighTick(g, 'cream', () => {
      g.box(0, 1.95, 0.86, 0.7, 0.12, 0.06);
      inside(g, [T3(0.25, 2.5, -0.2), RZ(0.2)], () => g.box(0, 0, 0, 0.06, 0.5, 0.75));
    });
    sleighTick(g, 'gold', () => g.box(0.63, 2, -0.4, 0.06, 0.7, 0.12));
  },
  sleighlamp(g) {
    const c = g.col;
    for (let i = 0; i < 6; i++) {
      g.color(i % 2 ? 'sleighred' : 'white').cyl(0, 0.3 + i * 0.5, 0, 0.17, 0.17, 0.5, 8);
    }
    g.col = c;
    g.cyl(0, 0, 0, 0.5, 0.4, 0.3, 8).cyl(0, 3.3, 0, 0.2, 0.42, 0.3, 8);
  },
  sleighbulb(g) {
    g.ball(0, 0.4, 0, 0.42, 10);
    sleighTick(g, 'sleighsnow', () => g.cyl(0, 0.7, 0, 0.5, 0.12, 0.3, 8));
  },
  sleighfir(g, k) {
    const [r, h, t] = SLEIGHSHELL[k];
    g.cyl(0, 0, 0, r, t * 0.5, h, 9);
    sleighTick(g, 'sleighsnow', () => {
      g.cyl(0, h * 0.62, 0, lerp(r, t * 0.5, 0.62) + 0.07, t * 0.5 + 0.06, h * 0.38 + (k === 2 ? 0.05 : 0), 9);
    });
  },
  sleighpole(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.8, 0.7, 0.4, 12);
    for (let i = 0; i < 8; i++) g.color(i % 2 ? 'white' : 'sleighred').cyl(0, 0.4 + i * 0.65, 0, 0.32, 0.32, 0.65, 12);
    g.col = c;
  },
  sleighball(g) {
    g.ball(0, 0.55, 0, 0.58, 12);
  },
  sleighsign(g) {
    sleighCut(
      g,
      [
        [-1.5, 0],
        [1.1, 0],
        [1.6, 0.5],
        [1.1, 1],
        [-1.5, 1]
      ],
      -0.1,
      0.1
    );
    g.color('cream');
    for (const [x, w] of [
      [-1.05, 0.1],
      [-0.6, 0.3],
      [-0.12, 0.3],
      [0.36, 0.3],
      [0.84, 0.3]
    ])
      g.box(x, 0.3, 0.1, w, 0.4, 0.04);
  },
  sleighcane(g) {
    const N = 7;
    for (let i = 0; i < 5; i++) g.color(i % 2 ? 'white' : 'sleighred').cyl(0, i * 0.42, 0, 0.16, 0.16, 0.42, 8);
    for (let i = 0; i < N; i++) {
      const a = (i / (N - 1)) * Math.PI * 1.1;
      g.color(i % 2 ? 'sleighred' : 'white').ball(0.42 - Math.cos(a) * 0.42, 2.1 + Math.sin(a) * 0.45, 0, 0.2, 7);
    }
  },
  // indoors
  sleighrug(g) {
    const c = g.col;
    inside(g, [new THREE.Matrix4().makeScale(1.25, 1, 1)], () => {
      g.cyl(0, 0, 0, 2.2, 2.2, 0.1, 18);
      g.color('white').cyl(0, 0.1, 0, 1.8, 1.8, 0.02, 18);
      g.col = c;
      g.cyl(0, 0.12, 0, 1.4, 1.4, 0.02, 18);
      g.color('sleighpine').cyl(0, 0.14, 0, 0.8, 0.8, 0.02, 18);
    });
    g.col = c;
  },
  sleighclock(g) {
    const c = g.col;
    g.color('sleighbark').box(0, 0, 0, 1.3, 0.4, 0.9).box(0, 0.4, 0, 1, 3, 0.7).box(0, 3.4, 0, 1.3, 1.1, 0.9);
    g.solid(
      [
        [-0.75, 4.5, -0.5],
        [0.75, 4.5, -0.5],
        [0.75, 4.5, 0.5],
        [-0.75, 4.5, 0.5],
        [0, 5.1, -0.5],
        [0, 5.1, 0.5]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 5],
        [1, 0, 4],
        [2, 1, 4, 5],
        [0, 3, 5, 4]
      ]
    );
    g.color('white');
    inside(g, [T3(0, 3.95, 0.45), RX(Math.PI / 2)], () => {
      g.cyl(0, 0, 0, 0.46, 0.46, 0.06, 14);
      g.color('sleighred').cyl(0, 0.06, 0, 0.1, 0.1, 0.04, 8);
      g.color('black').box(0, 0.07, -0.18, 0.07, 0.03, 0.36);
    });
    g.color('gold').ball(0, 1.3, 0.42, 0.22, 8).box(0, 1.5, 0.4, 0.06, 1.6, 0.06);
    g.col = c;
  },
  sleighhook(g) {
    const c = g.col;
    g.box(0, 0.9, 0, 0.2, 0.2, 0.24).box(0, 1, 0.3, 0.1, 0.1, 0.5).cyl(0, 0.75, 0.5, 0.24, 0.05, 0.2, 8);
    g.color('glow').cyl(0, 0.25, 0.5, 0.2, 0.2, 0.5, 8);
    g.col = c;
    g.cyl(0, 0.15, 0.5, 0.24, 0.24, 0.1, 8);
  },
  sleighboard(g, w, d) {
    g.box(0, 0, 0, w, 0.4, d);
    g.edge = dark(g.col);
    for (let x = -w / 2 + 1; x < w / 2; x++) g.line([x, 0.41, -d / 2 + 0.05], [x, 0.41, d / 2 - 0.05]);
    for (let i = 0; i < w; i++) {
      const z = -d / 2 + 1.2 + ((i * 2.7) % (d - 2));
      g.line([-w / 2 + i, 0.41, z], [-w / 2 + i + 1, 0.41, z]);
    }
    g.edge = null;
  },
  sleighstove(g) {
    const c = g.col;
    for (const x of [-0.9, 0.9]) for (const z of [-0.8, 0.8]) g.box(x, 0, z, 0.24, 0.3, 0.24);
    g.box(0, 0.3, 0, 2.3, 1.7, 2.1).box(0, 2, 0, 2.6, 0.24, 2.4);
    g.cyl(0, 2.24, 0, 0.5, 0.44, 0.16, 12);
    sleighTick(g, 'glow', () => g.box(0, 0.75, 1.06, 1.1, 0.7, 0.06));
    g.color('black');
    for (const x of [-0.36, 0, 0.36]) g.box(x, 0.72, 1.12, 0.08, 0.76, 0.06);
    g.box(0, 0.66, 1.12, 1.3, 0.08, 0.08).box(0, 1.45, 1.12, 1.3, 0.08, 0.08);
    g.color('sleighred').cyl(-0.78, 2.24, 0.55, 0.36, 0.3, 0.5, 10);
    g.color('white').cyl(-0.78, 2.7, 0.55, 0.28, 0.28, 0.06, 10);
    g.col = c;
  },
  sleighpipe(g) {
    g.cyl(0, 0, 0, 0.35, 0.35, 3.05, 10);
    g.cyl(0, 0, 0, 0.44, 0.44, 0.2, 10);
  },
  sleighdesk(g) {
    const c = g.col;
    g.box(0, 1.5, 0, 4, 0.2, 1.8);
    for (const s of [-1, 1]) {
      g.box(s * 1.4, 0, 0, 1, 1.5, 1.5);
      g.color('gold');
      for (const y of [0.35, 0.95]) g.ball(s * 1.4, y + 0.1, 0.78, 0.09, 6);
      g.col = c;
    }
    g.color('gold').cyl(1.5, 1.7, -0.4, 0.3, 0.1, 0.15, 8).cyl(1.5, 1.85, -0.4, 0.06, 0.06, 0.6, 6);
    g.color('sleighpine').cyl(1.5, 2.35, -0.4, 0.5, 0.25, 0.35, 10);
    g.color('white').cyl(-1.5, 1.7, 0.3, 0.22, 0.24, 0.4, 10);
    g.col = c;
  },
  sleighscroll(g) {
    const c = g.col;
    g.box(-0.1, 0, -0.1, 1.3, 0.06, 1.7);
    sleighStrip(
      g,
      [
        [0.9, -1.66],
        [0.9, 0.06]
      ],
      -0.75,
      0.55,
      -0.05
    );
    sleighStrip(
      g,
      [
        [1.6, -1.66],
        [0.9, -1.66]
      ],
      -0.75,
      0.55,
      0.05
    );
    inside(g, [T3(-0.1, 0.16, -0.95), RZ(Math.PI / 2)], () => g.cyl(0, -0.75, 0, 0.17, 0.17, 1.5, 8));
    g.edge = dark(c);
    for (let i = 0; i < 7; i++) g.line([-0.6, 0.07, -0.6 + i * 0.2], [0.1 + (i % 3) * 0.15, 0.07, -0.6 + i * 0.2]);
    for (let i = 0; i < 7; i++) g.line([-0.6, -0.2 - i * 0.2, 0.96], [0.05 + ((i * 2) % 3) * 0.15, -0.2 - i * 0.2, 0.96]);
    g.edge = null;
  },
  sleighbench(g) {
    const c = g.col;
    g.box(0, 1.35, 0, 4, 0.25, 2);
    for (const x of [-1.75, 1.75]) for (const z of [-0.75, 0.75]) g.box(x, 0, z, 0.3, 1.35, 0.3);
    g.box(0, 0.4, 0, 3.4, 0.16, 1.5);
    g.color('steel').box(-1.5, 1.6, 0.5, 0.6, 0.4, 0.5).box(-1.5, 1.8, 0.95, 0.16, 0.16, 0.5);
    g.color('sleighred').box(0.2, 1.6, 0.1, 0.9, 0.3, 0.5);
    g.color('gold');
    for (const x of [-0.1, 0.5])
      for (const z of [-0.2, 0.4]) inside(g, [T3(x, 1.76, z), RX(Math.PI / 2)], () => g.cyl(0, -0.06, 0, 0.16, 0.16, 0.12, 8));
    g.color('sleighhay').box(1, 1.6, -0.5, 1.2, 0.1, 0.3);
    g.col = c;
  },
  sleighpots(g) {
    const c = g.col;
    ['sleighred', 'sleighred', 'sleighpine', 'sleighred'].forEach((k, i) => {
      const x = -0.55 + (i % 2) * 0.6,
        z = -0.5 + Math.floor(i / 2) * 0.6;
      g.col = c;
      g.cyl(x, 0, z, 0.24, 0.24, 0.42, 10);
      g.color(k).cyl(x, 0.42, z, 0.21, 0.21, 0.03, 10);
    });
    g.col = c;
  },
  // the toy line. Everything on it is open at both ends, so the toys go through
  sleighbelt(g, w) {
    const c = g.col;
    for (const s of [-1, 1]) {
      g.box(0, 0.7, s * 0.92, w, 0.5, 0.12);
      for (const x of [-w / 2 + 0.5, w / 2 - 0.5]) g.box(x, 0, s * 0.8, 0.24, 0.7, 0.24);
    }
    g.color('coal').box(0, 0.86, 0, w, 0.34, 1.7);
    g.edge = [0.5, 0.55, 0.7];
    for (let x = -w / 2 + 0.5; x < w / 2; x += 0.5) g.line([x, 1.21, -0.84], [x, 1.21, 0.84]);
    g.edge = null;
    g.color('gold');
    for (let x = -w / 2 + 1; x < w / 2; x += 2)
      for (const s of [-1, 1]) inside(g, [T3(x, 0.95, s * 0.98), RX(Math.PI / 2)], () => g.cyl(0, -0.05, 0, 0.13, 0.13, 0.1, 8));
    g.col = c;
  },
  sleighbear(g) {
    const c = g.col;
    g.ball(0, 0.42, 0, 0.4, 9, 1.05).ball(0, 1.02, 0.02, 0.32, 9);
    for (const s of [-1, 1])
      g.ball(s * 0.24, 1.28, 0, 0.12, 6)
        .ball(s * 0.36, 0.5, 0.2, 0.14, 6)
        .ball(s * 0.22, 0.12, 0.32, 0.16, 6);
    g.color('cream').ball(0, 0.96, 0.27, 0.15, 6).ball(0, 0.42, 0.2, 0.26, 8);
    g.color('black').ball(0, 1.01, 0.41, 0.05, 5).ball(-0.12, 1.12, 0.28, 0.045, 5).ball(0.12, 1.12, 0.28, 0.045, 5);
    g.color('sleighred').box(0, 0.73, 0.24, 0.34, 0.12, 0.14);
    g.col = c;
  },
  sleighparcel(g) {
    const c = g.col;
    g.box(0, 0, 0, 1, 0.95, 1);
    g.color('white').box(0, 0, 0, 0.2, 0.97, 1.03).box(0, 0, 0, 1.03, 0.97, 0.2);
    for (const s of [-1, 1]) inside(g, [T3(0, 0.97, 0), RZ(s * 0.7)], () => g.box(s * 0.24, 0, 0, 0.4, 0.1, 0.2));
    g.col = c;
  },
  sleighpress(g) {
    const c = g.col,
      X = 1.4;
    for (const s of [-1, 1]) g.box(0, 0, s * 1.15, X * 2, 3.3, 0.24);
    g.box(0, 3.3, 0, X * 2 + 0.1, 0.6, 2.6).box(-X + 0.1, 1.5, 0, 0.2, 1.8, 2.06);
    g.color('coal').box(X - 0.06, 2.75, 0, 0.06, 0.55, 2.06);
    g.color('gold').cyl(-0.3, 3.9, 0, 0.5, 1, 0.9, 12);
    g.color('sleighfawn').ball(-0.5, 4.75, 0.2, 0.34, 8).ball(0, 4.8, -0.2, 0.3, 8);
    g.color('steel').cyl(0.95, 3.9, 0.6, 0.14, 0.14, 0.9, 8);
    g.color('white').cyl(0.95, 4.8, 0.6, 0.2, 0.2, 0.1, 8);
    g.color('cream');
    inside(g, [T3(-0.4, 2.3, 1.27), RX(Math.PI / 2)], () => {
      g.cyl(0, 0, 0, 0.5, 0.5, 0.06, 14);
      g.color('black').box(0.1, 0.06, -0.1, 0.5, 0.04, 0.06);
    });
    g.color('sleighhay').box(0.75, 2, 1.3, 0.6, 0.24, 0.06).box(0.75, 2.45, 1.3, 0.6, 0.24, 0.06);
    g.col = c;
  },
  sleighwrap(g) {
    const c = g.col,
      X = 1.5;
    for (const s of [-1, 1]) g.box(0, 0, s * 1.15, X * 2, 3, 0.24);
    g.box(0, 3, 0, X * 2 + 0.1, 0.4, 2.6);
    g.color('coal')
      .box(-X + 0.06, 2.5, 0, 0.06, 0.5, 2.06)
      .box(X - 0.06, 2.5, 0, 0.06, 0.5, 2.06);
    [
      ['pink', -0.85],
      ['gold', 0],
      ['sleighred', 0.85]
    ].forEach(([k, x]) =>
      inside(g, [T3(x, 3.95, 0), RX(Math.PI / 2)], () => {
        g.color(k).cyl(0, -0.9, 0, 0.5, 0.5, 1.8, 12);
        g.color('cream').cyl(0, -0.96, 0, 0.16, 0.16, 1.92, 8);
      })
    );
    g.color('gold');
    for (const s of [-1, 1]) inside(g, [T3(s * 0.42, 1.75, 1.29), RZ(s * 0.5)], () => g.box(0, 0, 0, 0.75, 0.4, 0.08));
    g.box(0, 1.8, 1.31, 0.26, 0.3, 0.1);
    g.col = c;
  },
  sleighsorter(g) {
    const c = g.col,
      X = 1.6;
    for (const s of [-1, 1]) g.box(0, 0, s * 1.15, X * 2, 3.4, 0.24);
    g.box(0, 3.4, 0, X * 2 + 0.1, 0.4, 2.6).box(X - 0.1, 0, 0, 0.2, 3.4, 2.06);
    g.color('coal').box(-X + 0.06, 2.8, 0, 0.06, 0.6, 2.06);
    for (let i = 0; i < 9; i++)
      g.color(['sleighred', 'gold', 'white'][(i * 2 + (i > 4 ? 1 : 0)) % 3]).ball(
        -0.9 + (i % 3) * 0.9,
        1.5 + Math.floor(i / 3) * 0.6,
        1.3,
        0.16,
        6
      );
    g.color('gold').cyl(-0.8, 3.8, 0, 0.16, 0.16, 0.5, 8).cyl(-0.8, 4.3, 0, 0.2, 0.55, 0.5, 12);
    g.color('white').cyl(0.7, 3.8, 0, 0.45, 0.45, 0.7, 12).cyl(0.7, 4.5, 0, 0.5, 0.3, 0.2, 12);
    g.col = c;
  },
  sleighsack(g) {
    const c = g.col;
    g.ball(0, 0.75, 0, 0.95, 12, 0.8);
    g.cyl(0, 1.2, 0, 0.6, 0.85, 0.5, 12);
    for (const [k, x, z] of [
      ['sleighred', -0.25, 0.1],
      ['blue', 0.3, -0.2],
      ['white', 0.2, 0.3]
    ]) {
      g.color(k).box(x, 1.6, z, 0.5, 0.5, 0.45);
    }
    g.col = c;
  },
  // the walls. w long, one course high, flat at the top and bottom
  sleighlog(g, w) {
    inside(g, [RY(Math.PI / 2)], () =>
      sleighCut(
        g,
        [
          [-0.36, 0],
          [0.36, 0],
          [0.5, 0.26],
          [0.5, 0.94],
          [0.36, 1.2],
          [-0.36, 1.2],
          [-0.5, 0.94],
          [-0.5, 0.26]
        ],
        -w / 2,
        w / 2
      )
    );
    sleighTick(g, 'cream', () => {
      for (const s of [-1, 1])
        g.solid(
          [
            [s * (w / 2 + 0.012), 0.3, -0.3],
            [s * (w / 2 + 0.012), 0.3, 0.3],
            [s * (w / 2 + 0.012), 0.9, 0.3],
            [s * (w / 2 + 0.012), 0.9, -0.3]
          ],
          [s > 0 ? [3, 2, 1, 0] : [0, 1, 2, 3]]
        );
    });
    g.edge = dark(g.col);
    for (let i = 0; i < w / 2; i++)
      for (const s of [-1, 1]) {
        const x = -w / 2 + 0.4 + i * 2,
          y = 0.42 + ((i * 3 + (s > 0 ? 1 : 0)) % 3) * 0.18;
        g.line([x, y, s * 0.512], [x + 1.1, y + 0.03, s * 0.512]);
      }
    g.edge = null;
  },
  sleighframe(g) {
    const c = g.col;
    for (const s of [-1, 1]) g.box(s * 1.62, 0, 0, 0.76, 3.6, 0.98);
    g.box(0, 3.38, 0, 2.48, 0.22, 0.98);
    g.color('sleighpine');
    for (const s of [-1, 1]) g.box(s * 1.6, 0, 0.5, 0.2, 3.4, 0.06);
    g.col = c;
  },
  sleighdoor(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.44, 3.36, 0.3);
    g.color('gold').ball(0.85, 1.5, 0.24, 0.14, 8);
    g.box(-0.7, 0.7, 0.16, 1, 0.14, 0.06).box(-0.7, 2.6, 0.16, 1, 0.14, 0.06);
    g.color('sleighwarm').box(0.15, 2, 0.16, 0.7, 0.7, 0.06);
    g.color('white').box(0.15, 2.31, 0.18, 0.72, 0.07, 0.06).box(0.15, 2, 0.18, 0.07, 0.7, 0.06);
    g.col = c;
  },
  sleighwin(g) {
    const c = g.col;
    g.box(0, 0, 0, 4, 0.3, 0.98)
      .box(0, 2.12, 0, 4, 0.28, 0.98)
      .box(-1.85, 0.3, 0, 0.3, 1.82, 0.98)
      .box(1.85, 0.3, 0, 0.3, 1.82, 0.98);
    g.box(0, 0.3, 0, 0.16, 1.82, 0.4).box(0, 1.15, 0, 3.4, 0.14, 0.4);
    g.color('#ffd98a').box(0, 0.3, 0, 3.4, 1.82, 0.16);
    g.color('sleighsnow');
    for (const s of [-1, 1])
      g.solid(
        [
          [-1.7, 0.3, s * 0.1],
          [1.7, 0.3, s * 0.1],
          [1.7, 0.3, s * 0.45],
          [-1.7, 0.3, s * 0.45],
          [-1.5, 0.5, s * 0.1],
          [1.6, 0.42, s * 0.1],
          [1.6, 0.36, s * 0.4],
          [-1.5, 0.4, s * 0.4]
        ],
        s > 0 ? SIX : flip(SIX)
      );
    g.col = c;
  },
  // the big doors: s is the leaf, k the lower or the upper half
  sleighleaf(g, s, k) {
    const c = g.col,
      h = 3.6;
    g.box(0, 0, 0, 5.96, h - 0.02, 0.5);
    g.color('white');
    for (const z of [-0.27, 0.27]) {
      g.box(-2.8, 0, z, 0.36, h - 0.02, 0.08)
        .box(2.8, 0, z, 0.36, h - 0.02, 0.08)
        .box(0, k ? h - 0.4 : 0, z, 5.24, 0.36, 0.08);
      if (!k) inside(g, [T3(0, 1.98, z), RZ(s * 0.54)], () => g.box(0, -0.18, 0, 5.7, 0.36, 0.07));
    }
    if (k) {
      for (const z of [-0.28, 0.28]) {
        g.color('white').box(0, 0.7, z, 2.6, 2, 0.1);
        g.color('#ffd98a')
          .box(-0.6, 0.9, z * 1.1, 0.96, 1.6, 0.1)
          .box(0.6, 0.9, z * 1.1, 0.96, 1.6, 0.1);
      }
    }
    g.color('gold');
    for (const z of [-0.33, 0.33]) g.box(-s * -1 * 2.1, k ? 2.95 : 0.5, z, 1.7, 0.22, 0.06);
    g.col = c;
  },
  sleighhandle(g) {
    g.box(0, 0.1, 0.1, 0.12, 0.9, 0.12).box(0, 0, 0, 0.3, 0.24, 0.24).box(0, 0.86, 0, 0.3, 0.24, 0.24);
  },
  sleighwreath(g) {
    const c = g.col;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      g.color(i % 2 ? 'green' : 'sleighpine').ball(Math.cos(a) * 0.85, 1 + Math.sin(a) * 0.85, 0.14, 0.3, 7);
    }
    g.color('sleighred');
    for (const s of [-1, 1]) inside(g, [T3(0, 0.2, 0.4), RZ(s * 0.45)], () => g.box(s * 0.36, -0.12, 0, 0.6, 0.32, 0.1));
    g.ball(0, 0.24, 0.42, 0.15, 6);
    g.color('gold');
    for (const a of [0.6, 1.9, 2.9, 5.9]) g.ball(Math.cos(a) * 0.85, 1 + Math.sin(a) * 0.85, 0.42, 0.1, 6);
    g.col = c;
  },
  // the roof. Slopes down towards +z, like every slope in the kit
  sleighroof(g, k) {
    const c = g.col,
      m = SLEIGHW.m,
      w = 4.28,
      y = z => (2.7 - z) * m;
    sleighSide(
      g,
      [
        [2.7, 0],
        [2.7, 0.5],
        [-2.7, y(-2.7) + 0.5],
        [-2.7, y(-2.7)]
      ],
      -w / 2,
      w / 2
    );
    if (!k) {
      g.edge = dark(c);
      for (let i = 0; i < 6; i++) {
        const z = 2.4 - i * 0.8,
          e = y(z) + 0.515;
        g.line([-w / 2, e, z], [w / 2, e, z]);
        for (let x = -w / 2 + 0.5 + (i % 2) * 0.5; x < w / 2; x += 1) g.line([x, e, z], [x, y(z - 0.8) + 0.515, z - 0.8]);
      }
      g.edge = null;
      g.color('sleighsnow');
      for (let i = 0; i < 4; i++) {
        const x = -w / 2 + 0.535 + i * 1.07,
          d = [1.1, 0.7, 1.4, 0.8][i],
          a = -2.7,
          b = a + d;
        g.solid(
          [
            [x - 0.535, y(a) + 0.5, a],
            [x - 0.535, y(b) + 0.5, b - 0.3],
            [x, y(b + 0.15) + 0.5, b + 0.15],
            [x + 0.535, y(b) + 0.5, b - 0.3],
            [x + 0.535, y(a) + 0.5, a],
            [x - 0.535, y(a) + 0.62, a],
            [x - 0.535, y(b - 0.3) + 0.62, b - 0.3],
            [x, y(b + 0.15) + 0.58, b + 0.15],
            [x + 0.535, y(b - 0.3) + 0.62, b - 0.3],
            [x + 0.535, y(a) + 0.62, a]
          ].map(([X, Y, Z], j) => [X, j % 5 === 1 || j % 5 === 3 ? y(b - 0.3) + (j < 5 ? 0.5 : 0.62) : Y, Z]),
          [
            [5, 6, 7, 8, 9],
            [0, 1, 6, 5],
            [1, 2, 7, 6],
            [2, 3, 8, 7],
            [3, 4, 9, 8]
          ]
        );
      }
      g.col = c;
    }
  },
  sleighridge(g) {
    const m = SLEIGHW.m,
      w = 4.28;
    for (const s of [-1, 1])
      sleighCut(
        g,
        [
          [0, m],
          [s * 1, 0],
          [s * 1.06, 0.2],
          [s * 0.75, 0.42],
          [0, m + 0.3]
        ],
        -w / 2,
        w / 2
      );
  },
  sleighicicle(g) {
    const c = g.col,
      w = 4.28;
    g.color('white').box(0, 0.2, 0, w, 0.5, 0.19);
    g.col = c;
    for (let i = 0; i < 7; i++) {
      const x = -w / 2 + 0.35 + i * 0.6,
        h = [0.8, 0.45, 1.1, 0.6, 0.9, 0.4, 0.7][i];
      inside(g, [T3(x, 0.22, 0), RX(Math.PI)], () => g.cyl(0, 0, 0, 0.11, 0.01, h, 5));
    }
  },
  sleighgable(g) {
    sleighCut(
      g,
      [
        [-3, 0],
        [3, 0],
        [-3, 6 * SLEIGHW.m]
      ],
      -0.4,
      0.4
    );
    g.edge = dark(g.col);
    for (const s of [-1, 1]) for (let y = 0.8; y < 3.6; y += 0.8) g.line([-3, y, s * 0.405], [3 - y / SLEIGHW.m, y, s * 0.405]);
    g.edge = null;
  },
  sleighpeak(g) {
    const c = g.col,
      m = SLEIGHW.m;
    sleighCut(
      g,
      [
        [-4, 0],
        [4, 0],
        [4, 6 * m],
        [0, 10 * m],
        [-4, 6 * m]
      ],
      -0.4,
      0.4
    );
    g.edge = dark(c);
    for (const s of [-1, 1])
      for (let y = 0.8; y < 6; y += 0.8) {
        const w = y < 6 * m ? 4 : (10 * m - y) / m;
        g.line([-w, y, s * 0.405], [w, y, s * 0.405]);
      }
    g.edge = null;
    for (const s of [-1, 1])
      inside(g, [T3(0, 2.9, s * 0.4), RX((s * Math.PI) / 2)], () => {
        g.color('white').cyl(0, 0, 0, 1.4, 1.35, 0.14, 18);
        g.color('#ffd98a').cyl(0, 0.12, 0, 1.08, 1.08, 0.08, 18);
        g.color('white').box(0, 0.14, 0, 2.2, 0.1, 0.14).box(0, 0.14, 0, 0.14, 0.1, 2.2);
      });
    g.col = c;
  },
  sleighlights(g) {
    const m = SLEIGHW.m,
      a = 2.7,
      y = x => (a - x) * m;
    sleighCut(
      g,
      [
        [a, 0],
        [a, 0.5],
        [-a, y(-a) + 0.5],
        [-a, y(-a)]
      ],
      -0.18,
      0.18
    );
    const c = g.col;
    for (let i = 0; i < 5; i++) {
      const x = -2.16 + i * 1.08;
      g.color(['sleighred', 'sleighice', 'green', 'glow', 'blue'][i]);
      g.ball(x, y(x) - 0.08, 0, 0.18, 7);
    }
    g.col = c;
  },
  sleighstack(g) {
    const h = 11.4 - (SLEIGHW.under(8.6) + 0.5),
      r = 2 * SLEIGHW.m;
    g.solid(
      [
        [-1, 0, 1],
        [1, 0, 1],
        [1, h, 1],
        [-1, h, 1],
        [-1, r, -1],
        [1, r, -1],
        [1, h, -1],
        [-1, h, -1]
      ],
      [
        [0, 1, 2, 3],
        [5, 4, 7, 6],
        [1, 5, 6, 2],
        [4, 0, 3, 7],
        [3, 2, 6, 7],
        [4, 5, 1, 0]
      ]
    );
  },
  sleighpot(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.4, 0.5, 2.4);
    g.color('sleighsnow').box(0, 0.5, 0, 2.3, 0.3, 2.3);
    g.color('black').cyl(0, 0.8, 0, 0.7, 0.7, 0.02, 12);
    g.col = c;
  },
  sleighroofstar(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.5, 0.3, 0.4, 8).cyl(0, 0.4, 0, 0.12, 0.12, 0.5, 6);
    g.col = c;
    sleighStar(g, 1.35, 1.95, 0.3);
    g.color('sleighred').ball(0, 1.95, 0, 0.42, 8);
    g.col = c;
  },
  sleightreestar(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.3, 0.1, 0.4, 8);
    sleighStar(g, 0.85, 1, 0.24);
    g.col = c;
  },
  // the stable and the tree
  sleighpost(g, h) {
    g.box(0, 0, 0, 1, h, 1);
    sleighTick(g, 'sleighred', () => {
      for (let y = 0.5; y < h - 0.5; y += 1.1) g.box(0, y, 0, 1.04, 0.4, 1.04);
    });
  },
  sleighshed(g) {
    const c = g.col,
      w = 4.28,
      m = 0.2,
      y = z => (5 - z) * m;
    sleighSide(
      g,
      [
        [5, 0],
        [5, 0.28],
        [-5, y(-5) + 0.28],
        [-5, y(-5)]
      ],
      -w / 2,
      w / 2
    );
    g.color('sleighsnow');
    sleighSide(
      g,
      [
        [4.7, y(4.7) + 0.28],
        [4.5, y(4.5) + 0.6],
        [-4.9, y(-4.9) + 0.6],
        [-5, y(-5) + 0.28]
      ],
      -w / 2,
      w / 2
    );
    g.col = c;
  },
  sleighbale(g) {
    g.box(0, 0, 0, 2.6, 1.3, 1.5);
    g.edge = dark(g.col);
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1])
        g.line([-1.2 + i * 0.28, 0.15 + ((i * 5) % 4) * 0.2, s * 0.76], [-0.85 + i * 0.28, 0.3 + ((i * 3) % 4) * 0.22, s * 0.76]);
    g.edge = null;
    sleighTick(g, 'sleighred', () => {
      for (const x of [-0.7, 0.7]) g.box(x, -0.0, 0, 0.12, 1.33, 1.54);
    });
  },
  sleightrough(g) {
    const c = g.col;
    for (const x of [-1.1, 1.1]) g.box(x, 0, 0, 0.3, 0.5, 1);
    g.solid(
      [
        [-1.4, 0.5, -0.4],
        [1.4, 0.5, -0.4],
        [1.4, 0.5, 0.4],
        [-1.4, 0.5, 0.4],
        [-1.5, 1.2, -0.65],
        [1.5, 1.2, -0.65],
        [1.5, 1.2, 0.65],
        [-1.5, 1.2, 0.65]
      ],
      SIX
    );
    g.color('orange');
    for (const [x, z, a] of [
      [-0.8, 0, 0.3],
      [-0.2, 0.15, -0.5],
      [0.4, -0.1, 0.9],
      [0.9, 0.1, -0.2]
    ])
      inside(g, [T3(x, 1.25, z), RY(a), RZ(Math.PI / 2)], () => g.cyl(0, -0.35, 0, 0.14, 0.03, 0.7, 6));
    g.col = c;
  },
  sleighfence(g) {
    for (const x of [-1.35, 0, 1.35])
      sleighCut(
        g,
        [
          [x - 0.2, 0],
          [x + 0.2, 0],
          [x + 0.2, 1.5],
          [x, 1.8],
          [x - 0.2, 1.5]
        ],
        -0.1,
        0.1
      );
    for (const y of [0.45, 1.1]) g.box(0, y, -0.15, 3.4, 0.22, 0.1);
  },
  sleighfoal(g) {
    const c = g.col;
    for (const x of [-0.26, 0.26])
      for (const z of [-0.5, 0.45]) {
        g.col = c;
        g.cyl(x, 0.12, z, 0.1, 0.14, 0.8, 6);
        g.color('dark').cyl(x, 0, z, 0.14, 0.1, 0.16, 6);
      }
    g.col = c;
    inside(g, [T3(0, 1.2, 0), new THREE.Matrix4().makeScale(0.85, 0.85, 1.5)], () => g.ball(0, 0, 0, 0.52, 10));
    g.color('white').ball(0, 1.38, -0.8, 0.16, 6);
    g.color('sleighred').cyl(0, 1.44, 0.5, 0.34, 0.28, 0.2, 10);
    g.col = c;
  },
  sleighfoalhead(g) {
    const c = g.col;
    inside(g, [T3(0, 0, 0), RX(0.35)], () => g.cyl(0, -0.15, 0, 0.24, 0.18, 0.6, 8));
    inside(g, [T3(0, 0.6, 0.32), new THREE.Matrix4().makeScale(0.8, 0.8, 1.25)], () => g.ball(0, 0, 0, 0.36, 9));
    for (const s of [-1, 1]) {
      inside(g, [T3(s * 0.24, 0.74, 0.1), RZ(-s * 1.1)], () => g.cyl(0, 0, 0, 0.1, 0.02, 0.42, 5));
      g.color('cream').cyl(s * 0.12, 0.84, 0.14, 0.06, 0.04, 0.2, 5);
      g.color('black').ball(s * 0.2, 0.68, 0.56, 0.06, 6);
      g.col = c;
    }
    g.color('black').ball(0, 0.55, 0.78, 0.09, 6);
    g.col = c;
  },
  sleighbough(g, k) {
    const r = SLEIGHBOUGH[k],
      n = 12,
      h = 2,
      t = k === 3 ? 0.1 : SLEIGHBOUGH[k + 1] * 0.5;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832,
        b = ((i + 1) / n) * 6.2832,
        m = (a + b) / 2,
        p = (q, R, y) => [Math.cos(q) * R, y, Math.sin(q) * R],
        u = k ? 0 : 0.32;
      /* the lowest branches hang just high enough to walk under, in and out */ g.solid(
        [p(a, r * 0.88, 0.25 + u), p(m, r, u), p(b, r * 0.88, 0.25 + u), p(a, t, h), p(b, t, h), [0, 0.3 + u, 0]],
        [
          [1, 0, 3],
          [2, 1, 4],
          [1, 3, 4],
          [0, 1, 5],
          [1, 2, 5]
        ]
      );
    }
    g.cyl(0, h - 0.02, 0, t, t * 0.9, 0.02, 12);
  },
  sleighbaubles(g, k) {
    const c = g.col,
      r = SLEIGHBOUGH[k],
      n = [9, 8, 6][k],
      t = SLEIGHBOUGH[k + 1] * 0.5;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * 6.2832,
        up = i % 2 ? 0.95 : 0.45,
        R = lerp(r * 0.97, t, up / 2) + [0.32, 0.24, 0.2][k];
      if (i % 3) g.col = c;
      else g.color('white');
      g.ball(Math.cos(a) * R, up, Math.sin(a) * R, 0.24, 8);
    }
    g.col = c;
  },
  sleighgift(g, k) {
    const c = g.col,
      [w, h, d] = [
        [1.4, 1.2, 1.4],
        [1.8, 0.8, 1.2],
        [1, 1.5, 1]
      ][k];
    g.box(0, 0, 0, w, h, d);
    const y = c[0] > 0.9 && c[1] > 0.7;
    g.color(y ? 'sleighred' : 'gold')
      .box(0, 0, 0, 0.22, h + 0.03, d + 0.05)
      .box(0, 0, 0, w + 0.05, h + 0.03, 0.22);
    for (const s of [-1, 1]) inside(g, [T3(0, h + 0.02, 0), RZ(s * 0.6)], () => g.box(s * 0.3, 0, 0, 0.5, 0.12, 0.24));
    g.col = c;
  },
  // the sleigh. Its middle is under the seat, and it looks towards +z
  sleighrunner(g) {
    sleighStrip(
      g,
      [
        [-2.7, 0],
        [2.3, 0],
        [2.85, 0.25],
        [3.05, 0.75],
        [2.8, 1.2],
        [2.45, 1.15]
      ],
      -0.14,
      0.14,
      0.18
    );
    for (const z of [-1.6, 0, 1.4]) g.box(0, 0.16, z, 0.16, 0.76, 0.2);
  },
  sleighhull(g) {
    g.box(0, 0, -0.1, 2.9, 0.25, 4.1);
    g.edge = dark(g.col);
    for (const x of [-0.8, 0, 0.8]) g.line([x, 0.26, -2.1], [x, 0.26, 1.9]);
    g.edge = null;
  },
  sleighside(g, s) {
    const c = g.col;
    sleighSide(
      g,
      [
        [-2.15, 0],
        [-2.15, 1.9],
        [-1.5, 1.75],
        [-0.9, 1.2],
        [-0.4, 0.95],
        [-0.4, 0]
      ],
      -0.1,
      0.1
    );
    sleighSide(
      g,
      [
        [-0.4, 0],
        [-0.4, 0.95],
        [0.6, 0.85],
        [1.8, 1.35],
        [1.8, 0]
      ],
      -0.1,
      0.1
    );
    g.color('gold');
    sleighStrip(
      g,
      [
        [1.85, 1.35],
        [0.6, 0.85],
        [-0.4, 0.95],
        [-0.9, 1.2],
        [-1.5, 1.75],
        [-2.2, 1.9]
      ],
      -0.16,
      0.16,
      -0.14
    );
    g.color('white');
    inside(g, [T3(s * 0.1, 0.45, 0.7), RY((s * Math.PI) / 2)], () => {
      for (let i = 0; i < 3; i++) inside(g, [RZ(i * 1.047)], () => g.box(0, -0.32, 0.01, 0.08, 0.64, 0.03));
    });
    g.col = c;
  },
  sleighback(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 2.1, 0.2);
    inside(g, [T3(0, 2.1, -0.12), RZ(Math.PI / 2)], () => {
      g.color('gold').cyl(0, -1.45, 0, 0.22, 0.22, 2.9, 10);
    });
    g.col = c;
  },
  sleighdash(g) {
    const c = g.col;
    sleighStrip(
      g,
      [
        [0, 0],
        [0.35, 0.5],
        [0.4, 1.05],
        [0.1, 1.5]
      ],
      -1.3,
      1.3,
      0.18
    );
    inside(g, [T3(0, 1.6, 0.02), RZ(Math.PI / 2)], () => {
      g.color('gold').cyl(0, -1.35, 0, 0.15, 0.15, 2.7, 8);
    });
    g.col = c;
  },
  sleighseat(g) {
    g.box(0, 0, 0, 2.5, 0.5, 0.75);
    g.edge = dark(g.col);
    for (const x of [-0.6, 0, 0.6]) g.line([x, 0.51, -0.35], [x, 0.51, 0.35]);
    g.edge = null;
  },
  sleighload(g) {
    const c = g.col;
    inside(g, [new THREE.Matrix4().makeScale(1.35, 1, 0.72)], () => {
      g.ball(0, 0.8, 0, 0.85, 12, 0.95);
      g.cyl(0, 1.35, 0, 0.55, 0.7, 0.4, 12);
    });
    for (const [k, x, y, w] of [
      ['sleighred', -0.5, 1.65, 0.55],
      ['blue', 0.15, 1.7, 0.6],
      ['sleighpine', 0.62, 1.55, 0.45]
    ]) {
      g.color(k).box(x, y, 0, w, 0.6, 0.5);
      g.color('white').box(x, y, 0, 0.12, 0.62, 0.53);
    }
    g.color('sleighfawn').ball(-0.12, 2.35, 0.05, 0.22, 8).ball(-0.3, 2.53, 0.05, 0.09, 6).ball(0.06, 2.53, 0.05, 0.09, 6);
    g.col = c;
  },
  sleighlantern(g) {
    const c = g.col;
    g.color('gold').cyl(0, 0, 0, 0.12, 0.24, 0.2, 8).cyl(0, 0.72, 0, 0.28, 0.06, 0.24, 8);
    g.col = c;
    g.cyl(0, 0.2, 0, 0.2, 0.24, 0.52, 8);
    g.col = c;
  },
  sleighshaft(g) {
    g.box(0, 0, 1.95, 0.2, 0.2, 3.9);
    g.box(0, 0, 0.4, 1.6, 0.2, 0.2);
    sleighTick(g, 'gold', () => g.box(0, -0.02, 3.7, 0.9, 0.24, 0.24));
  },
  // reindeer, a bit rounder than the real ones
  sleighleg(g) {
    const c = g.col;
    g.cyl(0, 0.25, 0, 0.11, 0.2, 1.3, 7);
    g.color('dark').cyl(0, 0, 0.02, 0.2, 0.14, 0.28, 7);
    g.col = c;
  },
  sleighbody(g) {
    const c = g.col;
    inside(g, [T3(0, 0.5, 0), new THREE.Matrix4().makeScale(0.92, 0.92, 1.75)], () => g.ball(0, 0, 0, 0.66, 12));
    g.color('cream').ball(0, 0.62, -1.2, 0.2, 7);
    inside(g, [T3(0, 0.42, 0.95), new THREE.Matrix4().makeScale(0.9, 1, 0.7)], () => g.ball(0, 0, 0, 0.46, 9));
    g.col = c;
  },
  sleighface(g) {
    const c = g.col;
    inside(g, [T3(0, 0.02, 0.08), RX(0.4)], () => g.cyl(0, 0, 0, 0.34, 0.25, 1, 9));
    inside(g, [T3(0, 1.18, 0.62), RX(0.25), new THREE.Matrix4().makeScale(0.8, 0.8, 1.3)], () => g.ball(0, 0, 0, 0.46, 10));
    for (const s of [-1, 1]) {
      inside(g, [T3(s * 0.28, 1.34, 0.3), RZ(-s * 1.15), RX(-0.2)], () => g.cyl(0, 0, 0, 0.13, 0.02, 0.55, 5));
      g.color('black').ball(s * 0.29, 1.3, 0.82, 0.08, 6);
      g.col = c;
    }
    g.color('dark').ball(0, 1, 1.18, 0.17, 7);
    g.color('cream').box(0, 0.86, 1.0, 0.3, 0.08, 0.2);
    g.col = c;
  },
  sleighantler(g) {
    for (const s of [-1, 1]) {
      inside(g, [T3(s * 0.14, -0.12, 0.12), RZ(-s * 0.55), RX(-0.35)], () => {
        g.cyl(0, 0, 0, 0.09, 0.07, 0.75, 6);
        inside(g, [T3(0, 0.3, 0), RX(1.1)], () => g.cyl(0, 0, 0, 0.06, 0.03, 0.45, 5));
      });
      inside(g, [T3(s * 0.52, 0.46, -0.12), RZ(-s * 0.05)], () => {
        g.cyl(0, 0, 0, 0.08, 0.03, 0.85, 6);
        inside(g, [T3(0, 0.3, 0), RX(0.9)], () => g.cyl(0, 0, 0, 0.05, 0.02, 0.42, 5));
      });
    }
  },
  sleighstrap(g) {
    const c = g.col;
    inside(g, [T3(0, 0.6, 0)], () => {
      for (const z of [-0.35, 0.55])
        inside(g, [T3(0, 0, z), RX(Math.PI / 2)], () => {
          const n = 14,
            r = z > 0 ? 0.64 : 0.66;
          for (let i = 0; i < n; i++) {
            const a = (i / n) * 6.2832;
            inside(g, [RY(a)], () => g.box(0, -0.08, r - 0.02, 0.3, 0.16, 0.06));
          }
        });
      for (const s of [-1, 1]) g.box(s * 0.6, -0.05, 0.1, 0.06, 0.14, 1.05);
      g.box(0, 0.6, 0.1, 0.5, 0.06, 0.7);
      g.color('gold');
      for (let i = -2; i < 3; i++) g.ball(Math.sin(i * 0.5) * 0.72, Math.cos(i * 0.5) * 0.72 - 0.0, 0.55, 0.1, 6);
    });
    g.col = c;
  },
  sleighreins(g, s) {
    const P = [
      [0, 0],
      [1.6, -0.12],
      [3.1, 0.35]
    ];
    for (let i = 0; i < 2; i++) {
      const [a, b] = P[i],
        [c, d] = P[i + 1];
      g.solid(
        [
          [-0.04, b, a],
          [0.04, b, a],
          [0.04 + s * 0.25 * i, d, c],
          [-0.04 + s * 0.25 * i, d, c],
          [-0.04, b + 0.1, a],
          [0.04, b + 0.1, a],
          [0.04 + s * 0.25 * i, d + 0.1, c],
          [-0.04 + s * 0.25 * i, d + 0.1, c]
        ],
        SIX
      );
    }
  }
});
// a plain five-pointed star with a raised middle, standing up
function sleighStar(g, k, y, d) {
  const V = [],
    F = [],
    N = 10;
  for (const q of [-d / 3, d / 3])
    for (let i = 0; i < N; i++) {
      const a = (i / N) * 6.2832 + Math.PI / 2,
        r = k * (i % 2 ? 0.45 : 1);
      V.push([Math.cos(a) * r, y + Math.sin(a) * r, q]);
    }
  V.push([0, y, -d], [0, y, d]);
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    F.push([i, j, j + N, i + N], [2 * N + 1, i + N, j + N], [2 * N, j, i]);
  }
  g.solid(V, F);
}
// how everybody here is dressed
Object.assign(FOLK, {
  sleighsanta: {
    boots: 'black',
    hand: 'white',
    v: [55, 59, 62, 67],
    body(g, belt) {
      belt('black', 'gold');
      g.color('white').cyl(0, 0.3, 0, 0.8, 0.77, 0.2, 14).box(0, 0.5, 0.6, 0.16, 0.9, 0.14).cyl(0, 1.3, 0, 0.56, 0.46, 0.28, 12);
    },
    head(g) {
      g.color('white')
        .ball(0, 0.12, 0.28, 0.42, 10, 1)
        .ball(-0.26, 0.2, 0.3, 0.26, 8)
        .ball(0.26, 0.2, 0.3, 0.26, 8)
        .ball(0, -0.2, 0.34, 0.28, 8);
      g.ball(-0.16, 0.38, 0.56, 0.13, 6)
        .ball(0.16, 0.38, 0.56, 0.13, 6)
        .box(-0.2, 0.72, 0.5, 0.24, 0.07, 0.1)
        .box(0.2, 0.72, 0.5, 0.24, 0.07, 0.1);
      g.color('pink').ball(0, 0.48, 0.6, 0.1, 6);
    },
    hat(g) {
      const c = g.col;
      g.color('white').cyl(0, 0.76, 0, 0.66, 0.64, 0.28, 14);
      g.col = c;
      g.cyl(0, 1, 0, 0.58, 0.36, 0.6, 12);
      inside(g, [T3(0, 1.55, 0), RZ(-0.8)], () => g.cyl(0, 0, 0, 0.37, 0.12, 0.7, 10));
      g.color('white').ball(0.56, 2.05, 0, 0.2, 8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('gold');
      inside(g, [T3(X, Y - 0.1, 0.3), RX(Math.PI / 2)], () => {
        g.cyl(0, -0.08, 0, 0.34, 0.34, 0.16, 14);
        g.color('white').cyl(0, 0.08, 0, 0.27, 0.27, 0.03, 14);
        g.color('black').box(0, 0.1, -0.08, 0.04, 0.03, 0.2).box(0.07, 0.1, 0, 0.16, 0.03, 0.04);
      });
      g.color('gold').ball(X, Y + 0.3, 0.3, 0.08, 6);
    }
  },
  sleighclaus: {
    boots: 'black',
    hand: 'skin',
    v: [72, 76, 79, 76],
    body(g, belt) {
      g.color('white').box(0, 0.32, 0.5, 0.8, 0.9, 0.26).cyl(0, 0.3, 0, 0.78, 0.75, 0.14, 14);
      belt('sleighred', 'white');
      g.color('white').cyl(0, 1.28, 0, 0.54, 0.46, 0.2, 12);
    },
    head(g) {
      g.color('white').ball(0, 0.66, -0.16, 0.6, 12).ball(0, 1.06, -0.42, 0.3, 8);
      g.color('gold');
      for (const s of [-1, 1])
        for (let i = 0; i < 8; i++)
          g.box(s * 0.22 + Math.cos(i * 0.785) * 0.15, 0.5 + Math.sin(i * 0.785) * 0.15, 0.58, 0.06, 0.06, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.74, -0.18, 0.68, 14, 0.9);
      g.color('white').cyl(0, 0.92, 0.04, 0.66, 0.6, 0.18, 14);
      g.color('sleighred').ball(0.5, 1.06, 0.22, 0.13, 6).ball(0.62, 0.94, 0.16, 0.11, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('brown').box(X, Y - 0.35, 0.28, 0.8, 1.05, 0.08);
      g.color('white').box(X, Y - 0.3, 0.33, 0.66, 0.9, 0.03);
      g.color('steel').box(X, Y + 0.58, 0.33, 0.3, 0.14, 0.08);
      g.edge = [0.3, 0.35, 0.45];
      for (let i = 0; i < 5; i++)
        g.line([X - 0.24, Y + 0.42 - i * 0.15, 0.351], [X + 0.1 + (i % 2) * 0.12, Y + 0.42 - i * 0.15, 0.351]);
      g.edge = null;
    }
  },
  sleighvesper: {
    boots: 'brown',
    hand: 'brown',
    ears: 1,
    v: [79, 83, 86, 91],
    body(g, belt) {
      g.color('cream').cyl(0, 1.2, 0, 0.62, 0.5, 0.34, 12);
      belt('brown', 'gold');
      g.color('sleighred');
      inside(g, [T3(-0.28, 1.1, 0.42), RZ(0.25), RX(0.25)], () => g.box(0, -0.7, 0.1, 0.24, 0.8, 0.08));
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.66, -0.05, 0.66, 14, 0.92);
      for (const s of [-1, 1]) g.box(s * 0.56, 0.1, -0.02, 0.16, 0.6, 0.42);
      g.color('gold').box(0, 0.86, 0.5, 1, 0.1, 0.16);
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.24, 0.92, 0.5), RX(1.3)], () => {
          g.color('gold').cyl(0, 0, 0, 0.24, 0.22, 0.16, 10);
          g.color('sleighice').cyl(0, 0.16, 0, 0.17, 0.17, 0.04, 10);
        });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('black').cyl(X, Y - 0.5, 0.1, 0.07, 0.07, 0.8, 6);
      g.color('gold')
        .cyl(X, Y + 0.3, 0.1, 0.28, 0.28, 0.1, 10)
        .cyl(X, Y + 0.85, 0.1, 0.28, 0.1, 0.2, 10);
      g.color('glow').cyl(X, Y + 0.4, 0.1, 0.22, 0.22, 0.45, 10);
    }
  },
  sleighspindle: {
    boots: 'dark',
    hand: 'skin2',
    ears: 1,
    v: [76, 72, 76, 84],
    body(g, belt) {
      g.color('brown')
        .box(0, 0.34, 0.46, 0.86, 1, 0.26)
        .box(-0.3, 1.2, 0.44, 0.12, 0.34, 0.1)
        .box(0.3, 1.2, 0.44, 0.12, 0.34, 0.1);
      g.color('steel').box(-0.2, 0.6, 0.6, 0.1, 0.4, 0.08);
      g.color('sleighred').box(0.08, 0.6, 0.6, 0.1, 0.34, 0.08);
    },
    head(g) {
      g.color('dark').box(0, 0.4, 0.56, 0.5, 0.1, 0.1);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.72, 0, 0.65, 14, 0.85);
      g.cyl(0, 0.66, 0, 0.74, 0.68, 0.12, 14);
      g.color('glow');
      inside(g, [T3(0, 0.98, 0.5), RX(1.25)], () => {
        g.cyl(0, 0.06, 0, 0.2, 0.2, 0.08, 10);
        g.color('dark').cyl(0, -0.1, 0, 0.24, 0.26, 0.16, 10);
      });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('sleighhay').box(X, Y - 0.5, 0.1, 0.14, 1.3, 0.14);
      g.color('sleighbark');
      inside(g, [T3(X, Y + 0.95, 0.1), RX(Math.PI / 2)], () => g.cyl(0, -0.45, 0, 0.3, 0.3, 0.9, 10));
    }
  },
  sleighrosette: {
    boots: 'sleighred',
    hand: 'skin',
    ears: 1,
    v: [83, 86, 88, 95],
    body(g, belt) {
      g.color('pink').cyl(0, 0.3, 0, 0.82, 0.76, 0.2, 14).cyl(0, 1.24, 0, 0.58, 0.48, 0.16, 12);
      belt('white', 'pink');
      g.color('white').box(-0.44, 0.4, 0.46, 0.36, 0.4, 0.16);
    },
    head(g) {
      g.color('orange').ball(0, 0.64, -0.14, 0.6, 12).ball(-0.6, 0.42, -0.1, 0.26, 8).ball(0.6, 0.42, -0.1, 0.26, 8);
    },
    hat(g) {
      const c = g.col;
      for (const s of [-1, 1])
        g.solid(
          [
            [0, 0.95, -0.1],
            [0, 1.25, -0.1],
            [s * 0.95, 1.6, -0.2],
            [s * 0.95, 0.8, -0.2],
            [0, 0.95, 0.14],
            [0, 1.25, 0.14],
            [s * 0.95, 1.6, 0.26],
            [s * 0.95, 0.8, 0.26]
          ],
          s > 0
            ? [
                [0, 1, 2, 3],
                [7, 6, 5, 4],
                [3, 2, 6, 7],
                [1, 0, 4, 5],
                [2, 1, 5, 6],
                [0, 3, 7, 4]
              ]
            : flip([
                [0, 1, 2, 3],
                [7, 6, 5, 4],
                [3, 2, 6, 7],
                [1, 0, 4, 5],
                [2, 1, 5, 6],
                [0, 3, 7, 4]
              ])
        );
      g.color('white').ball(0, 1.1, 0.06, 0.22, 8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('cream').cyl(X, Y - 0.3, 0.15, 0.14, 0.14, 0.8, 8);
      g.color('sleighred').cyl(X, Y - 0.12, 0.15, 0.38, 0.38, 0.42, 14);
      g.solid(
        [
          [X - 0.06, Y - 0.9, 0.5],
          [X + 0.1, Y - 0.9, 0.5],
          [X + 0.1, Y + 0.1, 0.5],
          [X - 0.06, Y + 0.1, 0.5],
          [X - 0.06, Y - 0.9, 0.55],
          [X + 0.1, Y - 0.9, 0.55],
          [X + 0.1, Y + 0.1, 0.55],
          [X - 0.06, Y + 0.1, 0.55]
        ],
        SIX
      );
    }
  },
  sleighoats: {
    boots: 'brown',
    hand: 'skin',
    v: [48, 55, 52, 60],
    body(g, belt) {
      g.color('brown')
        .cyl(0, 0.3, 0, 0.77, 0.6, 0.62, 14)
        .box(-0.3, 0.8, 0.44, 0.14, 0.6, 0.12)
        .box(0.3, 0.8, 0.44, 0.14, 0.6, 0.12);
      g.color('sleighred').cyl(0, 1.24, 0, 0.58, 0.5, 0.24, 12);
    },
    head(g) {
      g.color('steel').box(0, 0.38, 0.54, 0.62, 0.14, 0.12).ball(-0.5, 0.42, 0.24, 0.16, 6).ball(0.5, 0.42, 0.24, 0.16, 6);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.8, 0, 1.08, 1, 0.1, 14).cyl(0, 0.9, 0, 0.62, 0.5, 0.44, 12);
      g.color('sleighred').cyl(0, 0.9, 0, 0.65, 0.63, 0.14, 12);
      g.edge = dark(c);
      for (let i = 0; i < 14; i++) {
        const a = i * 0.449;
        g.line([Math.cos(a) * 0.66, 0.91, Math.sin(a) * 0.66], [Math.cos(a) * 1.02, 0.905, Math.sin(a) * 1.02]);
      }
      g.edge = null;
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel').cyl(X, Y - 0.75, 0.1, 0.3, 0.42, 0.62, 12);
      g.color('orange');
      for (const [a, b] of [
        [-0.14, 0.1],
        [0.12, 0],
        [0, 0.26]
      ])
        g.cyl(X + a, Y - 0.3, b + 0.02, 0.03, 0.13, 0.5, 6);
      g.color('green');
      for (const [a, b] of [
        [-0.14, 0.1],
        [0.12, 0],
        [0, 0.26]
      ])
        g.cyl(X + a, Y + 0.2, b + 0.02, 0.05, 0.12, 0.18, 5);
      g.edge = [0.2, 0.2, 0.25];
      g.line([X - 0.4, Y - 0.15, 0.1], [X, Y + 0.05, 0.1]);
      g.line([X, Y + 0.05, 0.1], [X + 0.4, Y - 0.15, 0.1]);
      g.edge = null;
    }
  },
  sleighmelvin: {
    boots: 'sleighsnow',
    hand: 'brown',
    v: [91, 88, 84, 79],
    body(g) {
      g.ball(0, 0.72, 0, 0.82, 14, 0.82);
      g.color('coal').ball(0, 0.6, 0.8, 0.09, 6).ball(0, 0.95, 0.76, 0.09, 6);
      g.color('teal').cyl(0, 1.3, 0, 0.56, 0.5, 0.26, 12).box(0.3, 0.8, 0.56, 0.24, 0.62, 0.12);
    },
    head(g) {
      g.color('orange');
      inside(g, [T3(0, 0.46, 0.5), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.12, 0.01, 0.62, 7));
      g.color('coal').ball(-0.22, 0.24, 0.52, 0.05, 5).ball(0.22, 0.24, 0.52, 0.05, 5);
    },
    hat(g) {
      const c = g.col;
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.54, 0.5, 0), RZ((-s * Math.PI) / 2)], () => {
          g.cyl(0, 0, 0, 0.3, 0.26, 0.2, 12);
        });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI + 0.2;
        inside(g, [T3(Math.cos(a) * 0.66, 0.52 + Math.sin(a) * 0.66, 0), RZ(a)], () => g.box(0, -0.12, 0, 0.09, 0.3, 0.16));
      }
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('sleighbark').cyl(X, Y - 0.4, 0.1, 0.06, 0.06, 2, 6);
      g.color('sleighhay').cyl(X, Y + 1.4, 0.1, 0.16, 0.4, 0.8, 8);
      g.color('sleighred').cyl(X, Y + 1.4, 0.1, 0.2, 0.24, 0.14, 8);
    }
  }
});
