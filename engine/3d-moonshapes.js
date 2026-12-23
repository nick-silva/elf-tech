/* ===== the shapes only the moon base uses. Every name starts with moon ===== */
Object.assign(TURN, {
  moonpane: 4,
  moonwall: 4,
  moonbelt: 4,
  moonpad: 4,
  moonlock: 2,
  moonside: 4,
  moonslant: 4,
  moonfin: 4,
  moonhull: 4,
  moonbunk: 2,
  moonquilt: 4,
  moonbrew: 4,
  moonhatch: 4,
  moonprint: 4
});
const MOONG = [0.52, 0.8, 1.6]; // blue above 1 means glass: the shader leaves out three dots in four
// eight corners, whichever way round they come
const moonsolid = (g, V, F = SIX) => {
  let v = 0;
  for (const f of F) for (let i = 1; i < f.length - 1; i++) v += V3(...V[f[0]]).dot(V3(...V[f[i]]).cross(V3(...V[f[i + 1]])));
  return g.solid(V, v < 0 ? flip(F) : F);
};
// a flat sheet: four corners in a row round the edge, t thick
const moonsheet = (g, P, t) => {
  const [a, b, , d] = P.map(p => V3(...p)),
    n = b
      .clone()
      .sub(a)
      .cross(d.clone().sub(a))
      .normalize()
      .multiplyScalar(t / 2)
      .toArray();
  return moonsolid(g, [...P.map(p => p.map((v, i) => v - n[i])), ...P.map(p => p.map((v, i) => v + n[i]))]);
};
const moonbar = (g, A, B, w, d = w) => {
  const a = V3(...A),
    b = V3(...B),
    l = a.distanceTo(b),
    m = M4()
      .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()))
      .setPosition(a.x, a.y, a.z);
  inside(g, [m], () => g.box(0, 0, 0, w, l, d));
};
const moonglass = (g, f) => {
  const c = g.col,
    e = g.noEdge;
  g.col = MOONG;
  g.noEdge = true;
  f();
  g.noEdge = e;
  g.col = c;
  g.p.moonclear = true;
};
const moonglare = (g, L) => {
  g.edge = [1, 1, 1];
  L.forEach(([a, b]) => g.line(a, b));
  g.edge = null;
};
// one twelfth of a ring, seen from its own flat side. half: -1 or 1 for only the left or right half of it
const moonseg = (g, out, inn, y, h, half = 0) => {
  const T = Math.tan(Math.PI / 12),
    a = out * T,
    b = inn * T,
    z = out - moonDome.wall,
    q = inn - moonDome.wall,
    l = half > 0 ? 0 : -1,
    r = half < 0 ? 0 : 1;
  moonsolid(g, [
    [l * b, y, q],
    [r * b, y, q],
    [r * a, y, z],
    [l * a, y, z],
    [l * b, y + h, q],
    [r * b, y + h, q],
    [r * a, y + h, z],
    [l * a, y + h, z]
  ]);
};
const moonaim = (g, k, f) => inside(g, [RY((k * Math.PI) / 6)], f);
Object.assign(SHAPE, {
  // the ground
  mooncrater(g, r) {
    const c = g.col,
      n = 14;
    g.cyl(0, 0, 0, r, r * 0.8, 0.55, n, false);
    g.color('moondust').cyl(0, 0.05, 0, r * 0.5, r * 0.8, 0.5, n, false);
    g.color('moondark').cyl(0, 0, 0, r * 0.52, r * 0.5, 0.06, n);
    g.col = c;
  },
  moonprint(g) {
    for (const [s, z] of [
      [-1, -0.35],
      [1, 0.35]
    ]) {
      g.box(s * 0.3, 0, z, 0.42, 0.06, 0.62);
      for (const x of [-0.14, 0, 0.14]) g.box(s * 0.3 + x, 0, z + 0.42, 0.1, 0.06, 0.16);
    }
  },
  moonpad(g) {
    const c = g.col,
      R = 4,
      N = 6,
      V = [[-R / 2, 0, -R / 2]];
    for (let i = 0; i <= N; i++) {
      const a = ((i / N) * Math.PI) / 2;
      V.push([-R / 2 + Math.sin(a) * R, 0, -R / 2 + Math.cos(a) * R]);
    }
    const n = V.length,
      F = [[...V.keys()].map(i => i + n), [...V.keys()].reverse()];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      F.push([i, j, j + n, i + n]);
    }
    g.solid([...V, ...V.map(v => [v[0], 0.4, v[2]])], F);
    g.color('gold');
    for (let i = 0; i < 4; i++) {
      const a = (((i + 0.5) / 4) * Math.PI) / 2;
      inside(g, [T3(-R / 2 + Math.sin(a) * 3.6, 0.4, -R / 2 + Math.cos(a) * 3.6), RY(a)], () => g.box(0, 0, 0, 0.7, 0.03, 0.26));
    }
    g.col = c;
  },
  moonring(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.75, 1.55, 0.5, 14, false);
    g.color('black').cyl(0, 0, 0, 1.2, 1.55, 0.5, 14, false);
    g.cyl(0, 0, 0, 1.25, 1.2, 0.08, 14);
    g.col = c;
  },
  moongantry(g) {
    const w = 1.05;
    for (const x of [-w, w]) for (const z of [-w, w]) g.box(x, 0, z, 0.26, 4, 0.26);
    for (const y of [0.02, 3.74]) {
      g.box(0, y, -w, 1.84, 0.22, 0.2);
      for (const s of [-1, 1]) g.box(s * w, y, 0, 0.2, 0.22, 1.84);
    }
    g.box(0, 3.74, w, 1.84, 0.22, 0.2);
    for (const s of [-1, 1]) {
      moonbar(g, [s * w, 0.25, -0.9], [s * w, 3.75, 0.9], 0.12);
      moonbar(g, [-s * 0.9, 0.25, -w], [s * 0.9, 3.75, -w], 0.12);
    }
  },
  moondeck(g) {
    const c = g.col;
    g.box(0, 0, 0, 3.4, 0.4, 3);
    g.color('gold');
    for (const [x, z, w, d] of [
      [0, -1.42, 3.4, 0.14],
      [-1.63, 0, 0.14, 2.7],
      [1.63, 0, 0.14, 2.7]
    ])
      g.box(x, 1.3, z, w, 0.14, d).box(x, 0.85, z, w, 0.08, d);
    for (const [x, z] of [
      [-1.63, 1.4],
      [1.63, 1.4],
      [-1.63, -1.42],
      [1.63, -1.42],
      [0, -1.42]
    ])
      g.box(x, 0.4, z, 0.14, 0.95, 0.14);
    g.col = c;
  },
  moonarm(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.8, 0.4, 1.4);
    g.color('gold');
    for (const s of [-1, 1]) {
      g.box(s * 0.83, 1.3, 0, 0.14, 0.14, 1.4).box(s * 0.83, 0.4, 0.6, 0.14, 0.95, 0.14);
    }
    g.col = c;
  },
  moonlift(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.9, 0.9, 0.2, 16);
    g.color('navy').cyl(0, 0.2, 0, 0.72, 0.72, 0.04, 16);
    g.color('white');
    for (const s of [-1, 1]) inside(g, [T3(s * 0.2, 0.24, 0), RY(-s * 0.8)], () => g.box(0, 0, 0, 0.55, 0.03, 0.16));
    g.col = c;
  },
  moontank(g) {
    const c = g.col;
    g.color('steel');
    for (let i = 0; i < 4; i++)
      moonbar(
        g,
        [Math.cos(i * 1.571 + 0.785) * 1.15, 0, Math.sin(i * 1.571 + 0.785) * 1.15],
        [Math.cos(i * 1.571 + 0.785) * 0.9, 1.7, Math.sin(i * 1.571 + 0.785) * 0.9],
        0.18
      );
    g.cyl(0, 0, 0, 0.3, 0.3, 0.9, 8);
    g.col = c;
    g.ball(0, 1.95, 0, 1.25, 14);
    g.color('red').cyl(0, 1.8, 0, 1.28, 1.28, 0.3, 16);
    g.color('steel').cyl(0, 3.1, 0, 0.3, 0.25, 0.4, 8);
    g.col = c;
  },
  // the habitat: a ring of twelve sides, and a dome of three rows of glass
  moonwall(g, k, kind) {
    const c = g.col,
      W = moonDome.wall;
    moonaim(g, k, () => {
      if (!kind) {
        moonseg(g, W, W - 0.6, 0, 2);
        g.color('orange').box(0, 0.55, 0.03, 4.6, 0.34, 0.08);
        g.color('steel');
        for (const x of [-2.2, -1.1, 0, 1.1, 2.2]) g.box(x, 1.45, 0.03, 0.2, 0.2, 0.1);
      } else {
        g.box(-1.9, 0, -0.3, 1.15, 2, 0.6)
          .box(1.9, 0, -0.3, 1.15, 2, 0.6)
          .box(0, 0, -0.3, 2.66, 0.45, 0.6)
          .box(0, 1.6, -0.3, 2.66, 0.4, 0.6);
        g.color('navy')
          .box(0, 0.37, 0.03, 2.86, 0.12, 0.1)
          .box(0, 1.58, 0.03, 2.86, 0.12, 0.1)
          .box(-1.38, 0.37, 0.03, 0.12, 1.3, 0.1)
          .box(1.38, 0.37, 0.03, 0.12, 1.3, 0.1);
        g.color(PANE).box(0, 0.45, -0.3, 2.64, 1.15, 0.14);
        g.edge = [1, 1, 1];
        for (const x of [-0.8, 0.1]) g.line([x, 0.6, -0.21], [x + 0.6, 1.45, -0.21]);
        g.edge = null;
      }
    });
    g.col = c;
  },
  moonbelt(g, k, half) {
    moonaim(g, k, () => moonseg(g, moonDome.wall + 0.14, moonDome.wall - 0.8, 0, 0.4, half));
  },
  moonpane(g, tier, k, half = 0) {
    const [a, b, h] = moonDome.tiers[tier],
      T = Math.tan(Math.PI / 12),
      l = half > 0 ? 0 : -1,
      r = half < 0 ? 0 : 1;
    const P = (u, v) => [u * lerp(a, b, v) * T, v * h, -(a - b) * v];
    const f = tier === 2 ? 0.13 : 0.075,
      e = tier === 2 ? 0.1 : 0.055,
      t = 0.28,
      L = l ? l + f : f * 0.7,
      R = r ? r - f : -f * 0.7;
    moonaim(g, k, () => {
      for (const q of [
        [
          [l, 0],
          [r, 0],
          [r, e],
          [l, e]
        ],
        [
          [l, 1 - e],
          [r, 1 - e],
          [r, 1],
          [l, 1]
        ],
        [
          [l, e],
          [L, e],
          [L, 1 - e],
          [l, 1 - e]
        ],
        [
          [R, e],
          [r, e],
          [r, 1 - e],
          [R, 1 - e]
        ]
      ])
        moonsheet(
          g,
          q.map(p => P(...p)),
          t
        );
      if (tier < 2)
        for (const s of half ? [half] : [-1, 1])
          moonsheet(
            g,
            [
              [s * (1 - f), e],
              [s * (1 - f * 2.4), e],
              [s * 0.0, 1 - e],
              [s * f * 1.4, 1 - e]
            ].map(p => P(...p)),
            0.2
          );
      moonglass(g, () =>
        moonsheet(
          g,
          [
            [L, e],
            [R, e],
            [R, 1 - e],
            [L, 1 - e]
          ].map(p => P(...p)),
          0.08
        )
      );
    });
  },
  moonhub(g) {
    inside(g, [RY(Math.PI / 12)], () => g.cyl(0, 0, 0, 2.2, 2, 0.6, 12));
    const c = g.col;
    g.color('orange');
    for (let i = 0; i < 6; i++) inside(g, [RY(i * 1.0472), T3(0, 0.6, 1.5)], () => g.box(0, 0, 0, 0.5, 0.1, 0.3));
    g.col = c;
  },
  // the airlock
  moonjamb(g) {
    const c = g.col;
    g.box(0, 0, 0, 0.7, 3.6, 0.6);
    g.edge = dark(c);
    g.edge = null;
    for (let i = 0; i < 4; i++) {
      g.color(i % 2 ? 'black' : 'gold').box(0, 0.3 + i * 0.5, 0.3, 0.5, 0.5, 0.06);
    }
    g.col = c;
  },
  moonlintel(g) {
    g.box(0, 0, 0, 2.6, 0.4, 0.6);
  },
  moondoor(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 1.86, 3.56, 0.3);
    g.color('orange').box(0, 0.5, 0.16, 1.5, 0.3, 0.06).box(0, 0.5, -0.16, 1.5, 0.3, 0.06);
    g.color('steel').box(-s * 0.76, 1.4, 0, 0.16, 1, 0.46);
    g.color(PANE).box(0, 2.2, 0, 0.9, 0.8, 0.34);
    g.col = c;
  },
  moonlock(g, top) {
    const c = g.col;
    if (!top) {
      g.box(0, 0, 0, 3.6, 1.8, 0.5);
      g.color('orange');
      for (const z of [-0.26, 0.26]) g.box(0, 0.7, z, 3.3, 0.3, 0.06);
    } else {
      g.box(-1.35, 0, 0, 0.9, 1.8, 0.5).box(1.35, 0, 0, 0.9, 1.8, 0.5).box(0, 0, 0, 1.8, 0.3, 0.5).box(0, 1.5, 0, 1.8, 0.3, 0.5);
      g.color(PANE).box(0, 0.3, 0, 1.8, 1.2, 0.14);
    }
    g.col = c;
  },
  moonlid(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 2.74, 0.4, 4.2);
    g.color('steel').box(-s * 0.3, 0.4, 0, 1.6, 0.2, 2.4);
    g.edge = dark(hex(COL.steel));
    for (let i = -2; i < 3; i++) g.line([-s * 0.3 - 0.7, 0.61, i * 0.45], [-s * 0.3 + 0.7, 0.61, i * 0.45]);
    g.edge = null;
    g.col = c;
  },
  // indoors
  moondesk(g) {
    const c = g.col;
    g.box(0, 0, 0, 5, 1.3, 1.2);
    moonsolid(g, [
      [-2.6, 1.3, -0.7],
      [2.6, 1.3, -0.7],
      [2.6, 1.3, 0.8],
      [-2.6, 1.3, 0.8],
      [-2.6, 2, -0.7],
      [2.6, 2, -0.7],
      [2.6, 1.5, 0.8],
      [-2.6, 1.5, 0.8]
    ]);
    ['red', 'lime', 'gold', 'teal', 'orange', 'red', 'glass', 'lime', 'gold'].forEach((k, i) =>
      g.color(k).cyl(-2.1 + i * 0.52, 1.72 - (i % 2) * 0.1, 0.1 + (i % 2) * 0.34, 0.15, 0.13, 0.12, 8)
    );
    g.color('steel').box(1.7, 1.75, -0.35, 0.16, 0.6, 0.16);
    g.color('red').ball(1.7, 2.4, -0.35, 0.17, 8);
    g.col = c;
  },
  moonscreen(g) {
    const c = g.col;
    g.box(-1.6, 0, 0, 0.3, 0.9, 0.4).box(1.6, 0, 0, 0.3, 0.9, 0.4).box(0, 0.9, 0, 4.8, 2.7, 0.3);
    g.color('#0a1f5c').box(0, 1.05, 0.16, 4.5, 2.4, 0.05);
    inside(g, [T3(-1.1, 2.25, 0.19), RX(Math.PI / 2)], () => {
      g.color('blue').cyl(0, 0, 0, 0.85, 0.85, 0.05, 18);
      g.color('green').cyl(-0.25, 0.05, -0.2, 0.34, 0.3, 0.03, 7).cyl(0.35, 0.05, 0.25, 0.26, 0.22, 0.03, 6);
    });
    g.color('gold');
    [0.5, 0.9, 0.6, 1.3, 1].forEach((h, i) => g.box(0.45 + i * 0.36, 1.3, 0.2, 0.24, h, 0.05));
    g.col = c;
  },
  moonbunk(g) {
    const c = g.col;
    for (const x of [-0.95, 0.95]) for (const z of [-2, 2]) g.box(x, 0, z, 0.18, 4, 0.18);
    for (const y of [0.6, 2.5]) g.box(0, y, 0, 2, 0.25, 4.1);
    g.color('gold');
    for (let i = 0; i < 4; i++) g.box(1.02, 0.9 + i * 0.5, 1.5, 0.1, 0.1, 0.7);
    g.col = c;
  },
  moonquilt(g) {
    const c = g.col;
    g.color('white').box(0, 0, 0, 1.68, 0.3, 3.7);
    g.col = c;
    g.box(0, 0.3, 0.5, 1.74, 0.16, 2.7);
    g.color('cream').box(0, 0.3, -1.35, 1.2, 0.26, 0.7);
    g.col = c;
  },
  moontripod(g) {
    for (let i = 0; i < 3; i++) moonbar(g, [Math.cos(i * 2.094) * 0.8, 0, Math.sin(i * 2.094) * 0.8], [0, 2.2, 0], 0.14);
    g.cyl(0, 2.1, 0, 0.22, 0.22, 0.3, 8);
  },
  moonscope(g) {
    const c = g.col;
    inside(g, [T3(0, 0.3, 0), RX(-0.85)], () => {
      inside(g, [RX(Math.PI / 2)], () => {
        g.cyl(0, -1.2, 0, 0.3, 0.38, 2.6, 12);
        g.color('gold').cyl(0, 1.4, 0, 0.46, 0.46, 0.3, 12).cyl(0, -1.3, 0, 0.33, 0.33, 0.2, 12);
        g.color('black').cyl(0, -1.7, 0, 0.16, 0.2, 0.4, 8);
        g.color(PANE).cyl(0, 1.7, 0, 0.38, 0.38, 0.03, 12);
      });
    });
    g.col = c;
  },
  moonbrew(g) {
    const c = g.col;
    g.box(0, 0, -0.2, 1.8, 0.9, 1.2).box(0, 0.9, -0.55, 1.8, 1.4, 0.5).box(0, 2.3, -0.2, 1.8, 0.7, 1.2);
    g.color('black').box(0, 2, 0.05, 0.3, 0.3, 0.3);
    g.color('white').cyl(0, 0.9, 0.05, 0.26, 0.3, 0.5, 10);
    g.color('brown').cyl(0, 1.38, 0.05, 0.25, 0.25, 0.04, 10);
    g.color('gold').ball(-0.55, 2.65, 0.42, 0.14, 6);
    g.color('red').ball(-0.15, 2.65, 0.42, 0.14, 6);
    g.color('lime').box(0.45, 2.5, 0.41, 0.5, 0.3, 0.05);
    g.col = c;
  },
  moonglobe(g) {
    const c = g.col;
    g.color('gold').cyl(0, 0, 0, 0.5, 0.2, 0.4, 8).cyl(0, 0.4, 0, 0.1, 0.1, 0.4, 6);
    g.col = c;
    g.ball(0, 1.5, 0, 0.75, 12);
    g.color('moondark').ball(0.3, 1.8, 0.5, 0.22, 6).ball(-0.35, 1.4, 0.56, 0.17, 6).ball(0.1, 1.1, 0.56, 0.13, 6);
    g.col = c;
  },
  // the greenhouse
  moonside(g) {
    const c = g.col;
    g.box(0, 0, -0.1, 3.8, 0.7, 0.2);
    for (const x of [-1.8, 1.8]) g.box(x, 0.7, -0.1, 0.2, 1.9, 0.2);
    g.box(0, 2.4, -0.1, 3.4, 0.2, 0.2);
    moonglass(g, () => g.box(0, 0.7, -0.1, 3.4, 1.7, 0.06));
    g.col = c;
  },
  moonslant(g) {
    const P = (x, v) => [x, v * 2.2, -v * 2.2 - 0.1];
    for (const q of [
      [
        [-1.9, 0],
        [1.9, 0],
        [1.9, 0.07],
        [-1.9, 0.07]
      ],
      [
        [-1.9, 0.93],
        [1.9, 0.93],
        [1.9, 1],
        [-1.9, 1]
      ],
      [
        [-1.9, 0.07],
        [-1.7, 0.07],
        [-1.7, 0.93],
        [-1.9, 0.93]
      ],
      [
        [1.7, 0.07],
        [1.9, 0.07],
        [1.9, 0.93],
        [1.7, 0.93]
      ],
      [
        [-0.08, 0.07],
        [0.08, 0.07],
        [0.08, 0.93],
        [-0.08, 0.93]
      ]
    ])
      moonsheet(
        g,
        q.map(p => P(...p)),
        0.2
      );
    moonglass(g, () =>
      moonsheet(
        g,
        [
          [-1.7, 0.07],
          [1.7, 0.07],
          [1.7, 0.93],
          [-1.7, 0.93]
        ].map(p => P(...p)),
        0.06
      )
    );
  },
  moonridge(g) {
    g.box(0, 0, 0, 0.3, 0.3, 3.8);
    for (const s of [-1, 1]) g.box(s * 1.3, 0, 0, 0.2, 0.2, 3.8);
    for (const z of [-1.8, 1.8]) for (const s of [-1, 1]) g.box(s * 0.67, 0, z, 1.04, 0.2, 0.2);
    moonglass(g, () => g.box(-0.67, 0.06, 0, 1.04, 0.06, 3.4).box(0.67, 0.06, 0, 1.04, 0.06, 3.4));
  },
  moonend(g, open) {
    const E = [
      [-3.6, 0],
      [-3.6, 2.6],
      [-1.4, 4.8],
      [1.4, 4.8],
      [3.6, 2.6],
      [3.6, 0]
    ].map(p => [p[0], p[1], 0]);
    for (let i = 0; i < 5; i++) moonbar(g, E[i], E[i + 1], 0.22);
    if (open) {
      for (const s of [-1, 1]) g.box(s * 1.45, 0, 0, 0.24, 4.75, 0.24);
      g.box(0, 3.7, 0, 2.7, 0.24, 0.24);
      moonglass(g, () => {
        for (const s of [-1, 1])
          moonsheet(
            g,
            [
              [s * 3.55, 0, 0],
              [s * 1.5, 0, 0],
              [s * 1.5, 4.6, 0],
              [s * 3.55, 2.6, 0]
            ],
            0.06
          );
        moonsheet(
          g,
          [
            [-1.4, 3.9, 0],
            [1.4, 3.9, 0],
            [1.4, 4.7, 0],
            [-1.4, 4.7, 0]
          ],
          0.06
        );
      });
    } else {
      g.box(0, 0, 0, 7, 0.22, 0.22).box(0, 0, 0, 0.22, 4.8, 0.22);
      moonglass(g, () => {
        for (const s of [-1, 1]) {
          moonsheet(
            g,
            [
              [s * 3.55, 0.2, 0],
              [0, 0.2, 0],
              [0, 2.6, 0],
              [s * 3.55, 2.6, 0]
            ],
            0.06
          );
          moonsheet(
            g,
            [
              [s * 3.55, 2.6, 0],
              [0, 2.6, 0],
              [0, 4.75, 0],
              [s * 1.4, 4.75, 0]
            ],
            0.06
          );
        }
      });
    }
  },
  moonplot(g) {
    const c = g.col;
    for (const s of [-1, 1]) g.box(s * 0.58, 0, 0, 0.14, 0.9, 3.5).box(0, 0, s * 1.68, 1.02, 0.9, 0.14);
    g.color('dark').box(0, 0, 0, 1.02, 0.75, 3.22);
    g.col = c;
  },
  mooncrop(g, k) {
    const c = g.col;
    for (const z of [-1.1, 0, 1.1]) {
      if (k === 0) {
        g.color('lime').ball(0, 0.22, z, 0.36, 8, 0.8);
        g.color('green').ball(0, 0.1, z, 0.44, 8, 0.4);
      } else if (k === 1) {
        g.color('orange').cyl(0, 0, z, 0.14, 0.2, 0.22, 8);
        g.color('green');
        for (const s of [-0.35, 0, 0.35]) inside(g, [T3(0, 0.2, z), RZ(s)], () => g.cyl(0, 0, 0, 0.06, 0.16, 0.7, 5));
      } else if (k === 2) {
        g.color('brown').box(0, 0, z, 0.1, 1.7, 0.1);
        g.color('green').ball(0, 0.8, z, 0.34, 6, 1.6);
        g.color('red')
          .ball(0.26, 0.7, z + 0.12, 0.17, 6)
          .ball(-0.2, 1.1, z + 0.2, 0.17, 6)
          .ball(0.06, 0.4, z - 0.3, 0.17, 6);
      } else {
        g.color('green').cyl(0, 0, z, 0.07, 0.07, 1.7, 5);
        inside(g, [T3(0, 1.9, z), RX(1.2)], () => {
          g.color('gold').cyl(0, -0.05, 0, 0.5, 0.42, 0.1, 10);
          g.color('brown').cyl(0, 0.04, 0, 0.24, 0.2, 0.1, 10);
        });
      }
    }
    g.col = c;
  },
  moonpumpkin(g) {
    const c = g.col;
    for (let i = 0; i < 6; i++) g.ball(Math.cos(i * 1.047) * 0.5, 0.85, Math.sin(i * 1.047) * 0.5, 0.85, 10);
    g.color('green').cyl(0, 1.5, 0, 0.2, 0.1, 0.6, 6);
    g.col = c;
  },
  // power, signals and the neighbour
  moonstand(g) {
    g.cyl(0, 0, 0, 0.7, 0.5, 0.25, 10).cyl(0, 0.25, 0, 0.16, 0.16, 1.45, 8);
  },
  moonsolar(g) {
    const c = g.col;
    inside(g, [T3(0, 0.55, 0), RX(0.65)], () => {
      g.color('steel').box(0, -0.1, 0, 3.7, 0.12, 2.7);
      g.col = c;
      g.box(0, 0.02, 0, 3.5, 0.06, 2.5);
      g.edge = [0.75, 0.88, 1];
      for (let i = -2; i < 3; i++) g.line([i * 0.58, 0.09, -1.25], [i * 0.58, 0.09, 1.25]);
      for (let i = -1; i < 2; i++) g.line([-1.75, 0.09, i * 0.6], [1.75, 0.09, i * 0.6]);
      g.edge = null;
    });
    g.color('steel').ball(0, 0.2, 0, 0.3, 8);
    g.col = c;
  },
  moonbattery(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.8, 1.3, 1.2);
    g.color('black').box(-0.5, 1.3, 0, 0.3, 0.16, 0.3).box(0.5, 1.3, 0, 0.3, 0.16, 0.3);
    g.color('gold');
    moonsheet(
      g,
      [
        [0.15, 1.1, 0.63],
        [-0.35, 0.6, 0.63],
        [-0.05, 0.6, 0.63],
        [0.25, 0.95, 0.63]
      ],
      0.05
    );
    moonsheet(
      g,
      [
        [-0.15, 0.2, 0.63],
        [0.35, 0.7, 0.63],
        [0.05, 0.7, 0.63],
        [-0.25, 0.35, 0.63]
      ],
      0.05
    );
    g.col = c;
  },
  moonmast(g) {
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5,
        b = a + 2.094,
        p = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r];
      moonbar(g, p(a, 0.9, 0), p(a, 0.3, 3.2), 0.16);
      moonbar(g, p(a, 0.68, 1.2), p(b, 0.68, 1.2), 0.1);
      moonbar(g, p(a, 0.5, 2.2), p(b, 0.5, 2.2), 0.1);
    }
    g.cyl(0, 3.1, 0, 0.45, 0.45, 0.3, 10);
  },
  moondish(g) {
    const c = g.col;
    g.color('steel').ball(0, 0.3, 0, 0.4, 8);
    inside(g, [T3(0, 0.5, 0), RX(0.8)], () => {
      g.col = c;
      g.cyl(0, 0, 0, 0.5, 1.5, 0.45, 16, false).cyl(0, 0.45, 0, 1.5, 2.1, 0.5, 16, false).cyl(0, 0, 0, 0.5, 0.5, 0.06, 12);
      g.color('steel');
      for (let i = 0; i < 3; i++) moonbar(g, [Math.cos(i * 2.094) * 1.4, 0.5, Math.sin(i * 2.094) * 1.4], [0, 1.7, 0], 0.08);
      g.color('red').ball(0, 1.75, 0, 0.22, 8);
    });
    g.col = c;
  },
  mooncave(g, s) {
    moonsolid(g, [
      [s * 1.5, 0, -2],
      [s * 3.1, 0, -1.7],
      [s * 2.8, 0, 1.8],
      [s * 1.6, 0, 1.6],
      [s * 1.35, 3.8, -1.9],
      [s * 2.3, 3.3, -1.5],
      [s * 2.1, 3.2, 1.3],
      [s * 1.3, 3.8, 1.4]
    ]);
    moonsolid(g, [
      [0, 3.6, -2],
      [s * 1.7, 3.4, -1.9],
      [s * 1.7, 3.4, 1.5],
      [0, 3.6, 1.7],
      [0, 5, -1.3],
      [s * 1.2, 4.6, -1.2],
      [s * 1.1, 4.5, 0.8],
      [0, 4.9, 0.9]
    ]);
    moonsolid(g, [
      [0, 0, -2.2],
      [s * 1.6, 0, -2.2],
      [s * 1.6, 0, -1.6],
      [0, 0, -1.6],
      [0, 3.7, -2],
      [s * 1.4, 3.5, -2],
      [s * 1.4, 3.5, -1.5],
      [0, 3.7, -1.5]
    ]);
  },
  moonglow(g) {
    g.noEdge = false;
    for (const [x, z, h, a, b] of [
      [0, 0, 1.4, 0, 0.1],
      [0.32, 0.1, 0.9, 0.1, -0.35],
      [-0.3, 0.12, 1, 0.1, 0.35],
      [0.05, -0.3, 0.8, -0.35, 0]
    ])
      inside(g, [T3(x, 0, z), RX(a), RZ(b)], () => g.cyl(0, 0, 0, 0.18, 0.2, h * 0.7, 6).cyl(0, h * 0.7, 0, 0.2, 0, h * 0.3, 6));
  },
  // the rocket
  moonbell(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.15, 0.75, 1.1, 14, false).cyl(0, 1.1, 0, 1.3, 1.6, 0.5, 14);
    g.color('black').cyl(0, 0.02, 0, 1.05, 0.6, 0.9, 14, false);
    g.col = c;
  },
  moonfire(g) {
    const c = g.col;
    g.noEdge = true;
    g.cyl(0, 0, 0, 0.06, 0.85, 1.1, 10).cyl(0, 1.1, 0, 0.85, 1.02, 1.1, 10);
    g.color('#ffe27a').cyl(0, 0.35, 0, 0.04, 0.88, 0.8, 10);
    g.noEdge = false;
    g.col = c;
  },
  moonfoot(g) {
    g.cyl(0, 0, 0, 0.55, 0.42, 0.3, 10);
  },
  moonfin(g) {
    const c = g.col,
      w = 0.16;
    moonsolid(g, [
      [-w, 1.9, 0],
      [w, 1.9, 0],
      [w, 0, 1.45],
      [-w, 0, 1.45],
      [-w, 4.8, 0],
      [w, 4.8, 0],
      [w * 0.6, 2.2, 1.45],
      [-w * 0.6, 2.2, 1.45]
    ]);
    g.color('gold').box(0, 0, 1.5, 0.44, 2.3, 0.3);
    g.col = c;
  },
  moonhull(g) {
    const c = g.col,
      R = 2,
      N = 8,
      h = 2.8,
      V = [];
    for (const y of [0, h])
      for (let i = 0; i <= N; i++) {
        const a = -Math.PI / 2 + (i / N) * Math.PI;
        V.push([Math.sin(a) * R, y, Math.cos(a) * R]);
      }
    const n = N + 1,
      F = [[...Array(n).keys()].reverse(), [...Array(n).keys()].map(i => i + n), [N, 0, n, N + n]];
    const keep = g.noEdge;
    g.noEdge = true;
    for (let i = 0; i < N; i++) F.push([i, i + 1, i + 1 + n, i + n]);
    moonsolid(g, V, F);
    g.noEdge = keep;
    g.edge = dark(c);
    for (let i = 0; i < N; i++) {
      const p = (q, y) => {
        const a = -Math.PI / 2 + (q / N) * Math.PI;
        return [Math.sin(a) * (R + 0.01), y, Math.cos(a) * (R + 0.01)];
      };
      for (const y of [0.02, 1.4, h - 0.02]) g.line(p(i, y), p(i + 1, y));
      if (i % 2 === 0) g.line(p(i, 0), p(i, h));
    }
    g.line([-R, 0, 0.01], [-R, h, 0.01]);
    g.line([R, 0, 0.01], [R, h, 0.01]);
    g.edge = null;
  },
  moonband(g) {
    g.cyl(0, 0, 0, 2.12, 2.12, 0.4, 16);
  },
  moonnose(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 2, 1.8, 1.3, 16).cyl(0, 1.3, 0, 1.8, 1.2, 1.4, 16);
    g.color('red').cyl(0, 2.7, 0, 1.2, 0.25, 1.4, 16);
    g.col = c;
  },
  moontip(g) {
    const c = g.col;
    g.color('steel').cyl(0, 0, 0, 0.26, 0.08, 1.1, 8);
    g.col = c;
    g.ball(0, 1.2, 0, 0.22, 8);
  },
  moonview(g) {
    const c = g.col;
    inside(g, [RX(Math.PI / 2)], () => {
      g.cyl(0, -0.2, -0.7, 0.62, 0.56, 0.36, 14);
      g.color(PANE).cyl(0, 0.16, -0.7, 0.42, 0.42, 0.05, 14);
    });
    g.col = c;
  },
  moonhatch(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.3, 2.2, 0.3);
    g.color('black').box(0, 1.4, 0.15, 0.6, 0.4, 0.05);
    g.color('gold').box(0.4, 0.9, 0.16, 0.14, 0.5, 0.1);
    g.col = c;
  },
  // the rover
  moonwheel(g) {
    const c = g.col;
    inside(g, [T3(0, 1, 0), RZ(Math.PI / 2)], () => {
      g.cyl(0, -0.35, 0, 0.88, 0.88, 0.7, 14);
      g.color('moonrock');
      for (let i = 0; i < 9; i++) inside(g, [RY(i * 0.698)], () => g.box(0.9, -0.35, 0, 0.2, 0.7, 0.24));
      g.color('gold').cyl(0, -0.39, 0, 0.4, 0.4, 0.78, 6);
    });
    g.col = c;
  },
  moonaxle(g) {
    g.box(0, 0, 0, 3.5, 0.3, 0.3).box(0, -0.1, 0, 0.8, 0.4, 0.6);
  },
  moonframe(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.7, 0.6, 3.8);
    g.color('white').box(0, 0.15, 0, 2.76, 0.16, 3.4);
    g.col = c;
  },
  moonseat(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.4, 0.5, 0.9).box(0, 0.5, -0.35, 2.4, 0.9, 0.2);
    g.color('black').box(0, 0.5, 0.05, 0.1, 0.05, 0.7);
    g.col = c;
  },
  moonhelm(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.2, 0.9, 0.5);
    g.color('black');
    inside(g, [T3(0, 1.1, -0.2), RX(-0.7)], () => g.cyl(0, 0, 0, 0.42, 0.42, 0.1, 12));
    g.color('lime').box(-0.7, 0.9, 0, 0.3, 0.12, 0.2);
    g.color('red').box(0.7, 0.9, 0, 0.3, 0.12, 0.2);
    g.col = c;
  },
  moonroll(g) {
    for (const s of [-1, 1]) g.box(s * 1.2, 0, 0, 0.18, 2.7, 0.18);
    g.box(0, 2.7, 0, 2.58, 0.18, 0.18);
  },
  moonmini(g) {
    const c = g.col;
    g.color('steel').cyl(0, 0, 0, 0.14, 0.1, 0.4, 6);
    inside(g, [T3(0, 0.4, 0), RX(0.9)], () => {
      g.col = c;
      g.cyl(0, 0, 0, 0.2, 0.8, 0.35, 12, false).cyl(0, 0, 0, 0.2, 0.2, 0.05, 8);
      g.color('red').ball(0, 0.5, 0, 0.12, 6);
    });
    g.col = c;
  },
  moonlamp(g) {
    const c = g.col;
    g.box(0, 0, -0.1, 0.5, 0.5, 0.4);
    inside(g, [T3(0, 0.25, 0.1), RX(Math.PI / 2)], () => g.color('#ffe27a').cyl(0, 0, 0, 0.22, 0.26, 0.16, 10));
    g.col = c;
  },
  moonshoulder(g) {
    g.cyl(0, 0, 0, 0.42, 0.36, 0.35, 10);
    moonbar(g, [0, 0.3, 0], [0, 1.6, -0.1], 0.26);
    g.ball(0, 1.6, -0.1, 0.24, 8);
  },
  moonelbow(g) {
    moonbar(g, [0, 0, 0], [0, 0.25, 1.3], 0.22);
    g.ball(0, 0.25, 1.3, 0.2, 8);
  },
  moonhand(g) {
    for (const s of [-1, 1]) {
      moonbar(g, [0, 0.1, 0], [s * 0.28, -0.25, 0.12], 0.1);
      moonbar(g, [s * 0.28, -0.25, 0.12], [s * 0.1, -0.6, 0.14], 0.1);
    }
  },
  moonwhip(g) {
    const c = g.col;
    g.color('steel').cyl(0, 0, 0, 0.1, 0.03, 4, 6);
    g.col = c;
    moonsheet(
      g,
      [
        [0, 3.9, 0],
        [0, 3.1, 0],
        [0, 3.5, -1.2],
        [0, 3.52, -1.2]
      ],
      0.05
    );
  }
});
// how the crew is dressed
Object.assign(FOLK, {
  moontock: {
    boots: 'steel',
    hand: 'white',
    v: [67, 72, 67, 72],
    body(g, belt) {
      belt('orange', 'gold');
      g.color('steel').box(0, 1.0, 0.46, 0.5, 0.3, 0.12);
      g.color('red').ball(-0.12, 1.15, 0.53, 0.06, 6);
      g.color('lime').ball(0.12, 1.15, 0.53, 0.06, 6);
      g.color('steel').box(0, 0.75, -0.62, 0.8, 0.9, 0.4);
    },
    head(g) {
      g.color('brown').box(0, 0.36, 0.54, 0.5, 0.1, 0.1);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.6, -0.16, 0.74, 14);
      g.cyl(0, 0.02, -0.04, 0.72, 0.62, 0.2, 14);
      g.color('gold');
      inside(g, [T3(0, 1.1, 0.1), RX(-0.35)], () => g.ball(0, 0, 0, 0.56, 12, 0.42));
      g.color('orange').box(0, 1.28, -0.2, 0.22, 0.12, 0.8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('gold');
      inside(g, [T3(X, Y - 0.15, 0.2), RX(Math.PI / 2)], () => {
        g.cyl(0, -0.1, 0, 0.44, 0.44, 0.2, 14);
        g.color('white').cyl(0, 0.1, 0, 0.36, 0.36, 0.03, 14);
        g.color('black').box(0, 0.13, -0.12, 0.06, 0.03, 0.26).box(0.09, 0.13, 0, 0.2, 0.03, 0.06);
      });
      g.color('gold').cyl(X, Y + 0.28, 0.2, 0.1, 0.1, 0.18, 8);
    }
  },
  moonsprout: {
    boots: 'brown',
    hand: 'skin',
    ears: 1,
    v: [79, 83, 86, 83],
    body(g, belt) {
      g.color('cream').box(0, 0.4, 0.52, 0.8, 0.85, 0.2);
      g.color('green').ball(0, 0.95, 0.62, 0.13, 6);
      belt('brown', 'gold');
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.72, 0, 0.5, 0.66, 0.75, 12).cyl(0, 1.4, 0, 0.76, 0.76, 0.2, 12);
      g.color('dark').cyl(0, 1.6, 0, 0.6, 0.6, 0.04, 12);
      g.color('lime');
      for (const s of [-1, 1])
        inside(g, [T3(0, 1.6, 0), RZ(-s * 0.6)], () => {
          g.cyl(0, 0, 0, 0.07, 0.06, 0.5, 5);
          inside(g, [T3(0, 0.7, 0), M4().makeScale(0.7, 1.3, 0.4)], () => g.ball(0, 0, 0, 0.3, 8));
        });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('teal').cyl(X, Y - 0.6, 0.1, 0.36, 0.32, 0.7, 10);
      inside(g, [T3(X, Y - 0.3, 0.4), RX(0.8)], () => g.cyl(0, 0, 0, 0.08, 0.07, 0.7, 6).cyl(0, 0.7, 0, 0.1, 0.2, 0.14, 8));
      g.box(X, Y + 0.1, 0.1, 0.1, 0.1, 0.7);
    }
  },
  moonbolt: {
    boots: 'black',
    hand: 'orange',
    v: [60, 64, 60, 67],
    body(g, belt) {
      g.color('blue').cyl(0, 0.3, 0, 0.76, 0.56, 0.7, 14).box(0, 0.95, 0.42, 0.6, 0.5, 0.16);
      g.color('gold').ball(-0.22, 1.38, 0.5, 0.07, 6).ball(0.22, 1.38, 0.5, 0.07, 6);
    },
    head(g) {
      g.color('dark').ball(0, 0.6, -0.16, 0.6, 12).ball(0.0, 0.2, -0.6, 0.3, 8);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.72, 0, 0.66, 14, 0.85);
      g.cyl(0, 0.66, 0.06, 0.82, 0.76, 0.12, 14);
      g.color('steel');
      inside(g, [T3(0, 1.0, 0.5), RX(1.35)], () => {
        g.cyl(0, 0, 0, 0.26, 0.3, 0.24, 10);
        g.color('#ffe27a').cyl(0, 0.24, 0, 0.24, 0.24, 0.04, 10);
      });
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X + 0.1, Y - 0.1, 0.1), RZ(Math.PI / 2)], () => {
        g.color('black').cyl(0, -0.16, 0, 0.62, 0.62, 0.32, 14);
        g.color('gold').cyl(0, -0.2, 0, 0.28, 0.28, 0.4, 6);
      });
    }
  },
  moondusk: {
    boots: 'purple',
    hand: 'skin2',
    ears: 1,
    v: [81, 78, 74, 69],
    body(g, belt) {
      g.color('gold');
      for (const [x, y, z] of [
        [-0.3, 0.6, 0.6],
        [0.28, 0.85, 0.52],
        [-0.05, 1.2, 0.46],
        [0.35, 0.45, 0.62]
      ])
        g.ball(x, y, z, 0.08, 6);
      g.color('white').cyl(0, 1.24, 0, 0.56, 0.5, 0.26, 12);
    },
    head(g) {
      g.color('white').cyl(0, -0.3, 0.3, 0.1, 0.36, 0.6, 10);
      g.color('gold').box(-0.2, 0.5, 0.57, 0.28, 0.05, 0.05).box(0.2, 0.5, 0.57, 0.28, 0.05, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.color('white').cyl(0, 0.72, 0, 0.66, 0.64, 0.22, 14);
      g.col = c;
      g.cyl(0, 0.9, 0, 0.6, 0.4, 0.7, 12);
      inside(g, [T3(0, 1.55, 0), RZ(-0.7)], () => g.cyl(0, 0, 0, 0.4, 0.12, 0.9, 10));
      g.color('gold').ball(0.66, 2.24, 0, 0.2, 8).ball(-0.2, 1.2, 0.46, 0.08, 6).ball(0.22, 1.4, 0.38, 0.07, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y, 0.1), RX(1.1)], () => {
        g.color('brown').cyl(0, -0.5, 0, 0.14, 0.17, 0.6, 10);
        g.color('gold').cyl(0, 0.1, 0, 0.2, 0.2, 0.14, 10);
        g.color('brown').cyl(0, 0.24, 0, 0.2, 0.24, 0.6, 10);
        g.color('gold').cyl(0, 0.84, 0, 0.28, 0.28, 0.12, 10);
      });
    }
  },
  moonbeep: {
    boots: 'steel',
    hand: 'steel',
    v: [96, 96, 91, 96],
    body(g, belt) {
      g.color('teal').box(0, 0.7, 0.56, 0.6, 0.5, 0.12);
      g.color('lime').box(-0.12, 0.95, 0.63, 0.12, 0.12, 0.04);
      g.color('red').box(0.12, 0.95, 0.63, 0.12, 0.12, 0.04);
      g.color('gold').box(0, 0.78, 0.63, 0.36, 0.06, 0.04);
      g.color('steel').cyl(0, 1.25, 0, 0.56, 0.5, 0.2, 12);
    },
    head(g) {
      g.color('black').box(0, 0.22, 0.36, 0.96, 0.6, 0.36);
      g.color('lime')
        .box(-0.22, 0.46, 0.55, 0.16, 0.22, 0.04)
        .box(0.22, 0.46, 0.55, 0.16, 0.22, 0.04)
        .box(0, 0.3, 0.55, 0.4, 0.06, 0.04);
      g.color('steel');
      for (const s of [-1, 1]) inside(g, [T3(s * 0.52, 0.5, 0), RZ(Math.PI / 2)], () => g.cyl(0, -0.1, 0, 0.2, 0.2, 0.2, 8));
    },
    hat(g) {
      const c = g.col;
      g.color('steel').cyl(0, 0.95, 0, 0.5, 0.3, 0.2, 12).cyl(0, 1.15, 0, 0.07, 0.07, 0.3, 6);
      g.col = c;
      inside(g, [T3(0, 1.4, 0), RX(0.5)], () => {
        g.cyl(0, 0, 0, 0.2, 0.8, 0.3, 14, false).cyl(0, 0, 0, 0.2, 0.2, 0.05, 10);
        g.color('red').ball(0, 0.45, 0, 0.12, 6);
      });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('gold').cyl(X, Y - 0.5, 0.15, 0.3, 0.3, 0.34, 12);
      g.color('black').cyl(X, Y - 0.16, 0.15, 0.3, 0.3, 0.6, 12);
      g.color('steel').cyl(X, Y + 0.44, 0.15, 0.12, 0.12, 0.12, 8);
    }
  },
  moonwobble: {
    boots: 'moonplum',
    hand: 'moonlilac',
    v: [74, 81, 76, 84],
    body(g, belt) {
      g.color('mint');
      for (const [x, y, z, r] of [
        [-0.4, 0.5, 0.5, 0.16],
        [0.3, 0.7, 0.54, 0.2],
        [-0.1, 1.05, 0.46, 0.12],
        [0.5, 0.4, 0.42, 0.1]
      ])
        g.ball(x, y, z, r, 8);
    },
    head(g) {
      const c = g.col;
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.24, 0.9, 0), RZ(-s * 0.4)], () => {
          g.col = c;
          g.cyl(0, 0, 0, 0.08, 0.07, 0.5, 6);
          g.color('white').ball(0, 0.6, 0, 0.2, 8);
          g.color('black').ball(0, 0.62, 0.15, 0.09, 6);
        });
      g.color('mint').ball(-0.36, 0.3, 0.4, 0.1, 6).ball(0.36, 0.3, 0.4, 0.1, 6);
    },
    hat(g) {
      const c = g.col;
      moonglass(g, () => g.ball(0, 0.72, 0, 0.98, 14));
      g.p.moonclear = false;
      g.color('teal').cyl(0, -0.12, 0, 0.8, 0.74, 0.2, 14);
      g.color('orange');
      inside(g, [T3(0.55, 0.62, 0.45), M4().makeScale(1.3, 0.8, 0.5)], () => g.ball(0, 0, 0, 0.15, 8));
      g.box(0.32, 0.55, 0.45, 0.12, 0.16, 0.04);
      g.edge = [1, 1, 1];
      for (let i = 0; i < 12; i++) {
        const p = q => [Math.cos(q) * 0.93, 1.02, Math.sin(q) * 0.93];
        g.line(p(i * 0.5236), p(i * 0.5236 + 0.5236));
      }
      g.edge = null;
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('moonrock').ball(X, Y - 0.05, 0.15, 0.34, 7);
      g.color('mint')
        .ball(X + 0.12, Y + 0.1, 0.3, 0.22, 6)
        .ball(X - 0.16, Y - 0.1, 0.34, 0.16, 6);
    }
  },
  moonrind: {
    boots: 'black',
    hand: 'skin',
    v: [55, 60, 59, 55],
    body(g, belt) {
      g.color('white').box(0, 1.0, 0.44, 0.34, 0.5, 0.12);
      g.color('red').box(0, 1.05, 0.51, 0.12, 0.4, 0.06);
      g.color('gold').ball(0, 0.75, 0.58, 0.06, 6).ball(0, 0.5, 0.66, 0.06, 6);
    },
    head(g) {
      g.color('dark');
      for (const s of [-1, 1]) inside(g, [T3(s * 0.2, 0.38, 0.56), RZ(s * 0.35)], () => g.box(0, -0.05, 0, 0.38, 0.11, 0.1));
      g.color('gold').box(0.2, 0.5, 0.58, 0.26, 0.05, 0.05).box(0.2, 0.66, 0.58, 0.26, 0.05, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.78, 0, 0.92, 0.9, 0.1, 16);
      g.ball(0, 0.9, 0, 0.62, 14, 0.85);
      g.color('gold').cyl(0, 0.88, 0, 0.64, 0.63, 0.14, 14);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('gold');
      moonsolid(g, [
        [X - 0.28, Y - 0.3, -0.2],
        [X + 0.28, Y - 0.3, -0.2],
        [X + 0.02, Y - 0.3, 0.9],
        [X - 0.02, Y - 0.3, 0.9],
        [X - 0.28, Y + 0.25, -0.2],
        [X + 0.28, Y + 0.25, -0.2],
        [X + 0.02, Y + 0.25, 0.9],
        [X - 0.02, Y + 0.25, 0.9]
      ]);
      g.color('orange')
        .ball(X + 0.2, Y, 0.1, 0.13, 6)
        .ball(X - 0.1, Y + 0.2, 0.2, 0.12, 6)
        .ball(X, Y + 0.2, -0.05, 0.09, 6);
    }
  }
});
