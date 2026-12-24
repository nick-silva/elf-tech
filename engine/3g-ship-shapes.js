/* ===== pieces and crew for the pirate ship. Every name here starts with ship, so nothing can clash ===== */
Object.assign(TURN, { shipisle: 4, shipplank: 4, shiprail: 2, shipport: 2 });
// the line of the hull seen from above: how wide it is at the deck, and lower down, on the way to the bow
const shipTop = [
    [8, 5],
    [10, 4.86],
    [12, 4.36],
    [14, 3.4],
    [15.6, 2.3],
    [16.6, 1.3],
    [17.2, 0.35]
  ],
  shipLow = [
    [8, 3.2],
    [9.8, 3],
    [11.6, 2.5],
    [13.2, 1.8],
    [14.4, 1.2],
    [15.2, 0.7],
    [15.8, 0.25]
  ];
// a solid drawn through a row of outlines. It works out by itself which side is the outside
function shipLoft(g, L) {
  const n = L[0].length,
    V = L.flat(),
    F = [[...L[0].keys()].reverse(), L[0].map((_, j) => (L.length - 1) * n + j)];
  for (let i = 0; i < L.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const a = i * n + j,
        b = i * n + ((j + 1) % n);
      F.push([a, b, b + n, a + n]);
    }
  let vol = 0;
  const a = V3(),
    b = V3(),
    c = V3();
  for (const f of F)
    for (let i = 1; i < f.length - 1; i++) vol += a.set(...V[f[0]]).dot(b.set(...V[f[i]]).cross(c.set(...V[f[i + 1]])));
  return g.solid(V, vol > 0 ? F : flip(F));
}
const shipRing = (g, r, t, n, a0 = 0, a1 = 6.2832) => {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n,
      l = (r * (a1 - a0)) / n;
    inside(g, [RZ(a), T3(r, 0, 0)], () => g.box(0, -l * 0.54, 0, t, l * 1.08, t));
  }
}; // a hoop standing up, seen from the front
const shipPatches = [
  'shipcloth',
  'cream',
  'white',
  'shipcloth',
  'shippatch',
  'cream',
  'gold',
  'shipcloth',
  'glass',
  'white',
  'cream',
  'shipteal',
  'shipcloth',
  'orange',
  'cream'
];
// one sheet of patchwork. at(u, v) gives the cloth, u across and v up
function shipQuilt(g, nu, nv, at, seed) {
  const keep = g.col;
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = at(i / nu, j / nv),
        b = at((i + 1) / nu, j / nv),
        c = at((i + 1) / nu, (j + 1) / nv),
        d = at(i / nu, (j + 1) / nv),
        n = V3(...b)
          .sub(V3(...a))
          .cross(V3(...d).sub(V3(...a)))
          .normalize()
          .toArray();
      g.color(shipPatches[(i * 4 + j * 7 + seed * 5 + ((i * j) % 3)) % shipPatches.length]);
      for (const v of [a, b, c, a, c, d]) g._v(v, n);
      g.edge = [0.55, 0.42, 0.3];
      g.line(a, b);
      g.line(a, d);
      if (i === nu - 1) g.line(b, c);
      if (j === nv - 1) g.line(d, c);
      g.edge = null;
    }
  g.col = keep;
}
const shipMug = (g, k) => {
  // our emblem: a steaming mug over two crossed spoons, on both sides of the flag
  for (const s of [-1, 1]) {
    g.color('gold');
    for (const q of [-1, 1])
      inside(g, [T3(0, 0, s * 0.05), RZ(q * 0.85)], () =>
        g.box(0, -0.95 * k, 0, 0.1 * k, 1.7 * k, 0.05).ball(0, 0.85 * k, 0, 0.2 * k, 6)
      );
    g.color('white')
      .box(0, -0.42 * k, s * 0.09, 0.74 * k, 0.8 * k, 0.05)
      .box(0.46 * k, -0.2 * k, s * 0.09, 0.16 * k, 0.4 * k, 0.04);
    g.color('red').box(0, -0.2 * k, s * 0.11, 0.74 * k, 0.2 * k, 0.04);
    g.color('white')
      .box(-0.14 * k, 0.5 * k, s * 0.09, 0.08 * k, 0.3 * k, 0.03)
      .box(0.14 * k, 0.56 * k, s * 0.09, 0.08 * k, 0.3 * k, 0.03);
  }
};
Object.assign(SHAPE, {
  // the sea and the jetty
  shipwave(g) {
    for (const [x, z, k] of [
      [-0.7, 0, 1],
      [0.75, 0.35, 0.8]
    ])
      shipLoft(
        g,
        [-1, -0.5, 0, 0.5, 1].map(u => {
          const h = (1 - u * u * 0.92) * 0.95 * k;
          return [
            [x + u * 1.1 * k, 0, z - 0.45 * k],
            [x + u * 1.1 * k, 0, z + 0.4 * k],
            [x + u * 1.1 * k, h, z + 0.32 * k],
            [x + u * 1.1 * k, h * 0.82, z + 0.02]
          ];
        })
      );
  },
  shippost(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.42, 0.38, 1.4, 8);
    g.color('shiprope').cyl(0, 0.9, 0, 0.44, 0.44, 0.24, 8);
    g.col = c;
  },
  shipdeck(g, w, d) {
    g.box(0, 0, 0, w, 0.4, d);
    g.edge = dark(g.col);
    for (let x = -w / 2 + 1; x < w / 2 - 0.1; x++) g.line([x, 0.41, -d / 2], [x, 0.41, d / 2]);
    g.edge = null;
  },
  shipbollard(g) {
    g.cyl(0, 0, 0, 0.4, 0.3, 0.7, 8).cyl(0, 0.7, 0, 0.5, 0.42, 0.25, 8);
    const c = g.col;
    g.color('shiprope').cyl(0, 0.2, 0, 0.44, 0.44, 0.3, 8);
    g.col = c;
  },
  shipdinghy(g) {
    const c = g.col,
      L = [
        [-2.3, 0.75, 0.45],
        [-1.4, 1.15, 0.1],
        [0, 1.3, 0],
        [1.4, 1.1, 0.1],
        [2.6, 0.12, 0.7]
      ];
    shipLoft(
      g,
      L.map(([z, w, y]) => [
        [-w * 0.6, y, z],
        [w * 0.6, y, z],
        [w, 1.15, z],
        [w - 0.2 * Math.min(1, w), 1.15, z],
        [w * 0.5, y + 0.25, z],
        [-w * 0.5, y + 0.25, z],
        [-w + 0.2 * Math.min(1, w), 1.15, z],
        [-w, 1.15, z]
      ])
    );
    g.color('tan').box(0, 0.75, -1, 1.7, 0.14, 0.5).box(0, 0.75, 0.6, 1.8, 0.14, 0.5);
    g.col = c;
  },
  shipoar(g) {
    inside(g, [RX(Math.PI / 2)], () => {
      g.cyl(0, -1.9, 0, 0.09, 0.09, 3.2, 6);
      g.box(0, 1.1, 0, 0.42, 1, 0.1);
    });
  },
  shipplank(g, n, h) {
    const a = n / 2;
    g.solid(
      [
        [-a, h - 0.02, -1],
        [a, 0, -1],
        [a, 0, 1],
        [-a, h - 0.02, 1],
        [-a, h + 0.16, -1],
        [a, 0.18, -1],
        [a, 0.18, 1],
        [-a, h + 0.16, 1]
      ],
      SIX
    );
    const c = g.col;
    g.edge = dark(c);
    for (let i = 1; i < 7; i++) {
      const x = -a + (n * i) / 7,
        y = h + 0.17 - (h * i) / 7;
      g.line([x, y, -0.9], [x, y, 0.9]);
    }
    g.edge = null;
    g.col = c;
  },
  shipfish(g) {
    const c = g.col;
    shipLoft(
      g,
      [
        [-0.75, 0.12, 0.3],
        [-0.3, 0.34, 0.62],
        [0.4, 0.36, 0.66],
        [1, 0.1, 0.28]
      ].map(([z, a, b]) =>
        Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.7854) * a, 0.75 + Math.sin(i * 0.7854) * b - z * z * 0.25, z])
      )
    );
    g.solid(
      [
        [-0.05, 0.35, -1.3],
        [0.05, 0.35, -1.3],
        [0.05, 0.5, -0.6],
        [-0.05, 0.5, -0.6],
        [-0.05, 1.3, -1.35],
        [0.05, 1.3, -1.35],
        [0.05, 0.85, -0.6],
        [-0.05, 0.85, -0.6]
      ],
      SIX
    );
    g.color('white').ball(-0.3, 0.85, 0.55, 0.13, 6).ball(0.3, 0.85, 0.55, 0.13, 6);
    g.color('black').ball(-0.36, 0.87, 0.6, 0.07, 5).ball(0.36, 0.87, 0.6, 0.07, 5);
    g.color('shipfoam').cyl(0, 0, 0, 0.8, 0.55, 0.24, 9);
    g.col = c;
  },
  shipbuoy(g) {
    const c = g.col;
    g.ball(0, 0.7, 0, 0.85, 12, 0.85);
    g.color('white').cyl(0, 0.55, 0, 0.87, 0.87, 0.3, 12);
    g.color('black').cyl(0, 1.3, 0, 0.1, 0.08, 1.2, 6);
    g.color('gold').ball(0, 2.6, 0, 0.22, 8);
    g.col = c;
  },
  shipcoil(g) {
    for (let i = 0; i < 3; i++) g.cyl(0, i * 0.17, 0, 0.62 - i * 0.06, 0.62 - i * 0.06, 0.15, 12);
    const c = g.col;
    g.color('dark').cyl(0, 0.5, 0, 0.24, 0.24, 0.03, 10);
    g.col = c;
  },
  shipbucket(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.32, 0.44, 0.75, 10);
    g.color('steel').cyl(0, 0.5, 0, 0.43, 0.45, 0.1, 10);
    g.color('glass').cyl(0, 0.74, 0, 0.38, 0.38, 0.04, 10);
    g.col = c;
  },
  shiprug(g) {
    g.box(0, 0, 0, 2.4, 0.06, 3);
    const c = g.col;
    g.color('gold').box(0, 0.06, 0, 1.9, 0.02, 2.5);
    g.col = c;
    g.box(0, 0.08, 0, 1.5, 0.02, 2.1);
    g.col = c;
  },
  shipgull(g) {
    const c = g.col;
    g.color('orange').cyl(-0.1, 0, 0, 0.04, 0.04, 0.25, 5).cyl(0.1, 0, 0, 0.04, 0.04, 0.25, 5);
    g.col = c;
    g.ball(0, 0.5, 0, 0.32, 8).ball(0, 0.95, 0.22, 0.22, 8);
    g.color('grey');
    for (const s of [-1, 1]) inside(g, [T3(s * 0.26, 0.55, -0.12), RX(0.5)], () => g.box(0, -0.12, -0.1, 0.1, 0.3, 0.8));
    g.color('orange').box(0, 0.9, 0.48, 0.1, 0.08, 0.26);
    g.color('black').ball(-0.12, 1.02, 0.38, 0.05, 5).ball(0.12, 1.02, 0.38, 0.05, 5);
    g.col = c;
  },
  // the island
  shipisle(g) {
    const N = 6,
      R = (r, y) => [
        [-3, y, -3],
        ...Array.from({ length: N + 1 }, (_, i) => {
          const a = ((i / N) * Math.PI) / 2;
          return [-3 + Math.sin(a) * r, y, -3 + Math.cos(a) * r];
        })
      ];
    shipLoft(g, [R(6, 0), R(5.2, 0.8)]);
  },
  shipdune(g) {
    shipLoft(
      g,
      [
        [2.3, 0],
        [1.9, 0.45],
        [1.5, 0.7]
      ].map(([r, y]) => Array.from({ length: 12 }, (_, i) => [Math.cos(i * 0.5236) * r * 1.12, y, -Math.sin(i * 0.5236) * r]))
    );
  },
  shipx(g) {
    for (const a of [0.8, -0.8]) inside(g, [RY(a)], () => g.box(0, 0, 0, 2, 0.12, 0.42));
  },
  shipspade(g) {
    const c = g.col;
    g.color('brown');
    inside(g, [RZ(0.16)], () => {
      g.cyl(0, 0.5, 0, 0.08, 0.08, 1.7, 6).box(0, 2.15, 0, 0.5, 0.14, 0.14);
      g.col = c;
      g.box(0, 0, 0, 0.56, 0.8, 0.12);
    });
    g.col = c;
  },
  shiphut(g) {
    /* high enough to stand up in at its low side */ const c = g.col;
    g.color('brown');
    for (const z of [-1.2, 1.2]) {
      g.cyl(-1, 0, z, 0.11, 0.1, 2.25, 6).cyl(0.8, 0, z, 0.11, 0.1, 3.25, 6);
    }
    g.box(0.8, 3.15, 0, 0.16, 0.16, 2.9).box(-1, 2.15, 0, 0.16, 0.16, 2.9);
    g.col = c;
    for (let i = 0; i < 4; i++) {
      const z = -1.2 + i * 0.8;
      g.solid(
        [
          [-1.7, 1.9, z - 0.48],
          [1.3, 3.57, z - 0.48],
          [1.3, 3.57, z + 0.48],
          [-1.7, 1.9, z + 0.48],
          [-1.7, 2.02, z - 0.3],
          [1.3, 3.71, z - 0.3],
          [1.3, 3.71, z + 0.3],
          [-1.7, 2.02, z + 0.3]
        ],
        SIX
      );
    }
  },
  shipcrab(g) {
    const c = g.col;
    g.ball(0, 0.42, 0, 0.5, 10, 0.6);
    for (const s of [-1, 1]) {
      for (let i = -1; i < 2; i++) g.box(s * 0.55, 0.05, i * 0.24, 0.5, 0.1, 0.08);
      g.ball(s * 0.62, 0.45, 0.42, 0.2, 6);
      g.color('white').ball(s * 0.16, 0.8, 0.28, 0.1, 6);
      g.color('black').ball(s * 0.16, 0.82, 0.36, 0.05, 5);
      g.col = c;
      g.box(s * 0.16, 0.6, 0.28, 0.06, 0.2, 0.06);
    }
  },
  shipshell(g) {
    inside(g, [RX(-0.5)], () => {
      for (let i = 0; i < 5; i++) inside(g, [RZ((i - 2) * 0.36)], () => g.cyl(0, 0, 0, 0.1, 0.17, 0.9, 5));
    });
  },
  // the hull. Left and right halves meet in the middle
  shiphull(g, s, k) {
    const cut = (z, lo, hi) =>
      [
        [0, 0],
        [lo, 0],
        [lo + (hi - lo) * 0.62, 1.05],
        [hi, 2.4],
        [0, 2.4]
      ].map(([x, y]) => [s * (x - 2.5), y, z]);
    if (k < 4) shipLoft(g, [cut(-3, k ? 3.2 : 2.6, 5), ...(k ? [] : [cut(-1, 3.1, 5)]), cut(3, 3.2, 5)]);
    else
      shipLoft(
        g,
        shipTop.map(([z, w], i) =>
          cut(z - 12, shipLow[i][1], w).map((p, j) => [
            p[0],
            p[1],
            j < 2 ? shipLow[i][0] - 12 : j === 2 ? (shipLow[i][0] + z) / 2 - 12 : z - 12
          ])
        )
      );
  },
  shiprudder(g) {
    const c = g.col;
    g.solid(
      [
        [-0.18, 0, -0.75],
        [0.18, 0, -0.75],
        [0.18, 0, 0.48],
        [-0.18, 0, 0.48],
        [-0.18, 3.6, -0.35],
        [0.18, 3.6, -0.35],
        [0.18, 3.6, 0.48],
        [-0.18, 3.6, 0.48]
      ],
      SIX
    );
    g.color('gold').box(0, 0.8, 0.1, 0.44, 0.22, 0.74).box(0, 2.4, 0.1, 0.44, 0.22, 0.74);
    g.col = c;
  },
  shipbow(g, s, k) {
    const h = k === 2 ? 0.4 : 1.2,
      o = 0;
    shipLoft(
      g,
      shipTop.map(([z, w]) => {
        const x = s * (w + o - 3),
          i = s * (Math.max(0, w - 1 - o) - 3),
          q = Math.min(z, 16.3 - o) - 12;
        return [
          [x, 0, z + o - 12],
          [x, h, z + o - 12],
          [i, h, q],
          [i, 0, q]
        ];
      })
    );
  },
  shipbowdeck(g) {
    const P = [
      ...shipTop.map(([z, w]) => [w, z - 12]),
      ...shipTop
        .slice()
        .reverse()
        .map(([z, w]) => [-w, z - 12])
    ];
    shipLoft(
      g,
      [0, 0.4].map(y => P.map(([x, z]) => [x, y, z]))
    );
    g.edge = dark(g.col);
    for (let x = -4; x < 5; x++) {
      let z = 0;
      for (const [a, w] of shipTop) if (w >= Math.abs(x)) z = a;
      g.line([x, 0.41, -4], [x, 0.41, z - 12]);
    }
    g.edge = null;
  },
  shiprail(g, w) {
    g.box(0, 0, 0, w, 0.4, 1);
  },
  shipport(g) {
    g.box(-1.1, 0, 0, 0.8, 1.2, 0.99).box(1.1, 0, 0, 0.8, 1.2, 0.99).box(0, 0, 0, 1.4, 0.25, 0.99);
  },
  shiplid(g, s) {
    const c = g.col;
    inside(g, [T3(s * 0.02, 0.5, 0), RZ(s * 0.5)], () => {
      g.box(s * 0.6, 0, 0, 1.2, 0.16, 1.4);
      g.color('gold').box(s * 0.6, -0.05, 0, 0.16, 0.26, 1.1);
    });
    g.col = c;
  },
  shipgun(g, s) {
    const c = g.col;
    g.box(0, 0.16, 0, 1.9, 0.14, 0.9).box(0, 0.3, 0.5, 1.7, 0.5, 0.12).box(0, 0.3, -0.5, 1.7, 0.5, 0.12);
    g.color('gold');
    for (const x of [-0.6, 0.6])
      for (const z of [-0.67, 0.67]) inside(g, [T3(x, 0.3, z), RX(Math.PI / 2)], () => g.cyl(0, -0.1, 0, 0.3, 0.3, 0.2, 10));
    g.col = c;
  },
  shipbarrel(g, s) {
    const c = g.col;
    inside(g, [T3(0, 0.52, 0), RZ((-s * Math.PI) / 2)], () => {
      g.ball(0, -1.95, 0, 0.24, 8)
        .cyl(0, -1.75, 0, 0.43, 0.38, 2.1, 12)
        .cyl(0, 0.35, 0, 0.38, 0.35, 1.5, 12)
        .cyl(0, 1.85, 0, 0.46, 0.46, 0.22, 12);
      g.color('gold').cyl(0, -1.3, 0, 0.44, 0.44, 0.16, 12).cyl(0, 0.3, 0, 0.44, 0.44, 0.16, 12);
      g.color('shipfoam').cyl(0, 2.06, 0, 0.3, 0.3, 0.05, 10);
    });
    g.col = c;
  },
  shipballs(g) {
    for (const [x, y, z] of [
      [-0.4, 0.36, -0.35],
      [0.4, 0.36, -0.35],
      [0, 0.36, 0.36],
      [0, 0.98, -0.1]
    ])
      g.ball(x, y, z, 0.4, 8);
  },
  shiphatch(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 0.3, 2.6);
    g.color('tan');
    for (let i = 0; i < 4; i++) g.box(-0.9 + i * 0.6, 0.3, 0, 0.2, 0.06, 2.2);
    g.col = c;
  },
  // the cabin and the quarterdeck
  shiparch(g) {
    const c = g.col;
    g.box(-1.55, 0, 0, 0.9, 3.6, 0.99).box(1.55, 0, 0, 0.9, 3.6, 0.99).box(0, 3.05, 0, 2.2, 0.55, 0.99);
    g.color('gold')
      .box(-1.02, 0, 0.5, 0.16, 3.05, 0.1)
      .box(1.02, 0, 0.5, 0.16, 3.05, 0.1)
      .box(0, 3.05, 0.5, 2.2, 0.16, 0.1)
      .ball(0, 3.35, 0.5, 0.16, 8);
    g.col = c;
  },
  shipbunk(g) {
    const c = g.col;
    g.color('shipoak').box(0, 0, 0, 2.1, 0.7, 4).box(0, 0.7, -1.9, 2.1, 0.8, 0.2).box(0, 0.7, 1.9, 2.1, 0.5, 0.2);
    g.col = c;
    g.box(0, 0.7, 0.4, 1.9, 0.4, 2.7);
    g.color('white').box(0, 0.7, -1.4, 1.6, 0.5, 0.7);
    g.col = c;
  },
  shipcat(g) {
    const c = g.col;
    g.ball(0, 0.36, 0, 0.62, 12, 0.6).ball(0.36, 0.42, 0.42, 0.33, 10);
    for (const s of [-1, 1]) g.cyl(0.36 + s * 0.18, 0.62, 0.42, 0.12, 0.01, 0.28, 4);
    inside(g, [T3(-0.3, 0.16, 0.3), RY(0.6), RZ(Math.PI / 2)], () => g.cyl(0, -0.5, 0, 0.12, 0.08, 1, 6));
    g.color('white').ball(0.42, 0.36, 0.7, 0.1, 6);
    g.col = c;
  },
  shipglobe(g) {
    const c = g.col;
    g.color('shipdark').cyl(0, 0, 0, 0.6, 0.5, 0.2, 10).cyl(0, 0.2, 0, 0.1, 0.1, 0.7, 6);
    g.col = c;
    g.ball(0, 1.5, 0, 0.68, 12);
    g.color('green').ball(0.22, 1.62, 0.36, 0.4, 8).ball(-0.3, 1.36, 0.3, 0.36, 8).ball(0.1, 1.3, -0.4, 0.4, 8);
    g.color('gold').box(0, 2.14, 0, 0.1, 0.2, 0.1);
    g.col = c;
  },
  shipchart(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.7, 1.5, 0.1);
    g.color('shipteal').box(-0.3, 0.7, -0.06, 0.5, 0.4, 0.04).box(0.45, 0.3, -0.06, 0.4, 0.5, 0.04);
    g.color('red').box(0.4, 1.1, -0.06, 0.3, 0.08, 0.04).box(0.4, 1, -0.06, 0.08, 0.3, 0.04);
    g.color('brown').ball(-0.4, 0.3, -0.04, 0.12, 6);
    g.col = c;
  },
  shipstair(g, i) {
    const r = 4 / 7;
    for (let j = 0; j < 3; j++) g.box(0, 0, 0.8 - j * 0.8, 2, r * (i * 3 + j + 1), 0.8);
  },
  shippillar(g) {
    const c = g.col;
    g.box(0, 0, 0, 1, 0.3, 1).box(0, 0.3, 0.04, 0.56, 1.9, 0.5);
    g.color('gold').box(0, 2.2, 0.04, 0.7, 0.16, 0.64);
    inside(g, [T3(0, 1.9, -0.2), RX(-Math.PI / 2)], () => g.cyl(0, 0, 0, 0.14, 0.14, 0.3, 8));
    g.col = c;
  },
  shipwheel(g) {
    const c = g.col;
    inside(g, [T3(0, 1.1, 0)], () => {
      shipRing(g, 0.92, 0.18, 14);
      for (let i = 0; i < 8; i++) inside(g, [RZ((i * Math.PI) / 4)], () => g.box(0, 0.1, 0, 0.12, 1.26, 0.12));
      g.color('gold').box(0, -0.2, 0, 0.4, 0.4, 0.24).box(0, 1.05, 0, 0.16, 0.3, 0.16);
    });
    g.col = c;
  },
  shipbinnacle(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.5, 0.4, 1.2, 8);
    g.color('gold').cyl(0, 1.2, 0, 0.56, 0.56, 0.14, 12);
    g.color('white').cyl(0, 1.34, 0, 0.42, 0.42, 0.05, 12);
    g.color('red').box(0, 1.39, -0.14, 0.08, 0.05, 0.3);
    g.col = c;
  },
  shiplantern(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.3, 0.12, 0.3, 8).cyl(0, 0.3, 0, 0.08, 0.08, 0.5, 6).cyl(0, 0.8, 0, 0.36, 0.44, 0.16, 8);
    g.color('#ffe27a').cyl(0, 0.96, 0, 0.36, 0.42, 0.8, 8);
    g.col = c;
    g.cyl(0, 1.76, 0, 0.52, 0.08, 0.45, 8).ball(0, 2.25, 0, 0.12, 6);
  },
  shipparrot(g) {
    const c = g.col;
    g.ball(0, 0.62, 0, 0.36, 10, 1.25).ball(0, 1.2, 0.08, 0.3, 10);
    g.color('green');
    for (const s of [-1, 1]) inside(g, [T3(s * 0.32, 0.7, -0.05), RX(0.25)], () => g.box(0, -0.4, 0, 0.1, 0.8, 0.4));
    g.color('blue');
    inside(g, [T3(0, 0.4, -0.24), RX(0.5)], () => g.box(0, -0.75, 0, 0.26, 0.8, 0.08));
    g.color('gold').cyl(-0.14, 0, 0.06, 0.05, 0.05, 0.24, 5).cyl(0.14, 0, 0.06, 0.05, 0.05, 0.24, 5);
    inside(g, [T3(0, 1.2, 0.3), RX(1.9)], () => g.cyl(0, 0, 0, 0.13, 0.01, 0.32, 5));
    g.color('white').ball(-0.16, 1.28, 0.28, 0.08, 6).ball(0.16, 1.28, 0.28, 0.08, 6);
    g.color('black').ball(-0.18, 1.29, 0.34, 0.04, 5).ball(0.18, 1.29, 0.34, 0.04, 5);
    g.col = c;
  },
  // masts, sails and rigging
  shipmast(g, h, r) {
    const c = g.col;
    g.cyl(0, 0, 0, r, r * 0.86, h, 10);
    g.color('gold').cyl(0, 0.1, 0, r + 0.07, r + 0.07, 0.22, 10);
    if (h > 6) g.cyl(0, h * 0.55, 0, r * 0.93 + 0.06, r * 0.93 + 0.06, 0.2, 10);
    g.col = c;
  },
  shiptop(g) {
    g.cyl(0, 0, 0, 0.5, 0.5, 0.24, 10).cyl(0, 0.24, 0, 0.12, 0.08, 2.6, 6).ball(0, 2.95, 0, 0.2, 8);
  },
  shipsprit(g) {
    const c = g.col;
    inside(g, [RX(1.19)], () => {
      g.cyl(0, 0, 0, 0.38, 0.2, 10.4, 10);
      g.color('gold').cyl(0, 10.4, 0, 0.26, 0.1, 0.3, 8).cyl(0, 3.4, 0, 0.4, 0.4, 0.2, 10);
    });
    g.col = c;
  },
  shipbitt(g) {
    g.box(0, 0, 0, 1.4, 1.02, 0.9);
  },
  shipnarwhal(g) {
    const c = g.col;
    inside(g, [T3(0, 0.7, -0.4), RX(-0.5)], () => {
      shipLoft(
        g,
        [
          [-0.3, 0.3],
          [0.6, 0.72],
          [1.5, 0.66],
          [2.2, 0.3]
        ].map(([z, r]) => Array.from({ length: 8 }, (_, i) => [Math.cos(i * 0.7854) * r, Math.sin(i * 0.7854) * r, z]))
      );
      g.color('gold');
      inside(g, [T3(0, 0.2, 2.1), RX(1.4)], () => g.cyl(0, 0, 0, 0.16, 0.01, 1.9, 6));
      g.color('shipteal');
      for (const s of [-1, 1]) inside(g, [T3(s * 0.6, -0.2, 0.7), RZ(-s * 0.5)], () => g.box(s * 0.3, 0, 0, 0.8, 0.1, 0.5));
      g.color('black').ball(-0.45, 0.24, 1.55, 0.11, 6).ball(0.45, 0.24, 1.55, 0.11, 6);
    });
    g.col = c;
  },
  shipanchor(g, s) {
    g.box(0, 0.4, 0, 0.2, 2.2, 0.24).box(0, 2, 0, 0.22, 0.2, 1.1);
    inside(g, [T3(0, 1.1, 0), RY(Math.PI / 2)], () => shipRing(g, 0.95, 0.2, 7, 3.5, 5.92));
    inside(g, [T3(0, 2.8, 0), RY(Math.PI / 2)], () => shipRing(g, 0.2, 0.1, 6));
  },
  shipwinch(g) {
    const c = g.col;
    g.box(-0.75, 0, 0, 0.2, 1.3, 0.8).box(0.75, 0, 0, 0.2, 1.3, 0.8);
    inside(g, [T3(0, 0.8, 0), RZ(Math.PI / 2)], () => {
      g.color('shiprope').cyl(0, -0.65, 0, 0.36, 0.36, 1.3, 12);
      g.color('black').cyl(0, -1, 0, 0.1, 0.1, 2, 6);
    });
    g.color('gold');
    for (const s of [-1, 1]) g.box(s * 0.98, 0.72, 0, 0.1, 0.16, 0.9);
    g.col = c;
  },
  shipyard(g, w) {
    const c = g.col;
    for (const s of [-1, 1]) inside(g, [T3(0, 0.3, 0.78), RZ((-s * Math.PI) / 2)], () => g.cyl(0, 0, 0, 0.24, 0.13, w / 2, 8));
    g.color('gold').box(0, 0.1, 0.5, 0.7, 0.4, 0.6);
    g.col = c;
  },
  // furled or full, a sail is the same sheet. The set squeezes it up against its yard
  shipsail(g, w, h, k) {
    shipQuilt(
      g,
      6,
      5,
      (u, v) => {
        const x = (u - 0.5) * w * (1 - v * 0.1),
          d = Math.sin(Math.pow(v, 0.8) * Math.PI) * (1 - Math.pow(Math.abs(u - 0.5) * 2, 2.4) * 0.75);
        return [x, v * h, 0.84 + d * h * 0.26];
      },
      k
    );
    g.edge = hex(COL.shiprope);
    for (const s of [-1, 1]) g.line([(s * w) / 2, 0, 0.84], [s * w * 0.45, h, 0.84]);
    g.edge = null;
  },
  shipjib(g) {
    const A = V3(0.02, 6.4, -4.7),
      Bq = V3(0, 0.42, 7.2),
      C = V3(0, -0.4, -1.7);
    shipQuilt(
      g,
      3,
      5,
      (u, v) => {
        const p = C.clone()
          .lerp(Bq, u)
          .lerp(A, v * 0.985);
        p.x += Math.sin(v * Math.PI) * Math.sin(Math.min(1, u + v * 0.5) * Math.PI) * 0.9;
        return p.toArray();
      },
      7
    );
  },
  shipnest(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.3, 1.85, 0.3, 14);
    for (let i = 0; i < 14; i++)
      inside(g, [RY((i / 14) * 6.2832), T3(0, 0.3, 1.76)], () => {
        g.col = c;
        g.box(0, 0, 0, 0.8, 0.95, 0.16);
      });
    g.color('gold');
    for (let i = 0; i < 14; i++) inside(g, [RY((i / 14) * 6.2832), T3(0, 1.25, 1.76)], () => g.box(0, 0, 0, 0.86, 0.16, 0.28));
    g.col = c;
  },
  shipflag(g) {
    const c = g.col;
    g.solid(
      [
        [0.2, 0, -0.05],
        [2, 0.12, -0.05],
        [3.9, -0.1, -0.05],
        [3.9, 2.3, -0.05],
        [2, 2.52, -0.05],
        [0.2, 2.4, -0.05],
        [0.2, 0, 0.05],
        [2, 0.12, 0.05],
        [3.9, -0.1, 0.05],
        [3.9, 2.3, 0.05],
        [2, 2.52, 0.05],
        [0.2, 2.4, 0.05]
      ],
      [
        [6, 7, 8, 9, 10, 11],
        [5, 4, 3, 2, 1, 0],
        [0, 1, 7, 6],
        [1, 2, 8, 7],
        [2, 3, 9, 8],
        [3, 4, 10, 9],
        [4, 5, 11, 10],
        [5, 0, 6, 11]
      ]
    );
    inside(g, [T3(2.05, 1.2, 0)], () => shipMug(g, 0.95));
    g.color('gold').box(0.2, 0, 0, 0.16, 2.4, 0.16);
    g.col = c;
  },
  shippennant(g) {
    g.solid(
      [
        [0, 0, -0.04],
        [2.6, 0.45, -0.04],
        [0, 0.9, -0.04],
        [0, 0, 0.04],
        [2.6, 0.45, 0.04],
        [0, 0.9, 0.04]
      ],
      [
        [3, 4, 5],
        [2, 1, 0],
        [0, 1, 4, 3],
        [1, 2, 5, 4],
        [2, 0, 3, 5]
      ]
    );
    g.box(0, 0, 0, 0.3, 0.9, 0.3);
  },
  shipratline(g, s) {
    const P = [
        [2.05, 0, -1],
        [2.05, 0, 0],
        [2.05, 0, 1]
      ],
      T = [-2.25, 8.5, -0.7];
    const at = (p, k) => [s * lerp(p[0], T[0], k), lerp(p[1], T[1], k), lerp(p[2], T[2], k)];
    const bar = (a, b, r) => {
      const d = V3(...b).sub(V3(...a)),
        m = new THREE.Matrix4()
          .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()))
          .setPosition(...a);
      inside(g, [m], () => g.cyl(0, 0, 0, r, r, d.length(), 4));
    };
    for (const p of P) bar(at(p, 0), at(p, 1), 0.07);
    for (let i = 1; i < 11; i++) {
      const k = i / 12.5;
      bar(at(P[0], k), at(P[2], k), 0.05);
    }
    g.box(s * 2.05, 0, 0, 0.3, 0.16, 2.4);
  },
  shipbunting(g, k) {
    const c = g.col,
      [a, b] = k
        ? [
            [0, 14.4, -7.6],
            [0, -0.4, 7.6]
          ]
        : [
            [0, 3.4, -5.3],
            [0, 0.1, 5.2]
          ],
      n = k ? 9 : 6,
      at = t => [0, lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * 1.1, lerp(a[2], b[2], t)];
    for (let i = 0; i < n; i++) {
      const p = at(i / n),
        q = at((i + 1) / n),
        y = Math.min(p[1], q[1]);
      g.color('shiprope').solid(
        [
          [-0.04, p[1], p[2]],
          [0.04, p[1], p[2]],
          [0.04, q[1], q[2]],
          [-0.04, q[1], q[2]],
          [-0.04, p[1] + 0.1, p[2]],
          [0.04, p[1] + 0.1, p[2]],
          [0.04, q[1] + 0.1, q[2]],
          [-0.04, q[1] + 0.1, q[2]]
        ],
        flip(SIX)
      );
      g.color([RED, 'shipteal', 'gold', 'white'][i % 4]);
      const m = at((i + 0.5) / n),
        l = [m[0], m[1], m[2] - 0.42],
        r = [m[0], m[1], m[2] + 0.42],
        t = [m[0], m[1] - 0.95, m[2]],
        s = ((p[1] - q[1]) / (q[2] - p[2])) * 0.42;
      l[1] += s;
      r[1] -= s;
      g.solid(
        [
          [-0.03, l[1], l[2]],
          [-0.03, r[1], r[2]],
          [-0.03, t[1], t[2]],
          [0.03, l[1], l[2]],
          [0.03, r[1], r[2]],
          [0.03, t[1], t[2]]
        ],
        [
          [3, 5, 4],
          [0, 1, 2],
          [0, 3, 4, 1],
          [1, 4, 5, 2],
          [2, 5, 3, 0]
        ]
      );
    }
    g.col = c;
  },
  shiponions(g) {
    const c = g.col;
    g.color('shiprope').box(0, 0, -0.02, 0.1, 2.2, 0.1);
    g.col = c;
    for (const [x, y] of [
      [-0.22, 0.2],
      [0.22, 0.35],
      [-0.2, 0.8],
      [0.22, 0.95],
      [-0.18, 1.35],
      [0.18, 1.5]
    ])
      g.ball(x, y, 0.16, 0.27, 8);
  },
  shipfishbox(g) {
    const c = g.col;
    g.color('shipoak').box(0, 0, 0, 1.5, 0.7, 1.1);
    g.col = c;
    for (const [x, z] of [
      [-0.4, -0.2],
      [0.1, 0.15],
      [0.45, -0.15]
    ]) {
      inside(g, [T3(x, 0.78, z), RY(x * 2)], () => {
        g.ball(0, 0, 0, 0.28, 8, 0.5);
        g.box(0, -0.08, -0.38, 0.3, 0.16, 0.16);
      });
    }
  },
  // Maureen. She stands in the water in four bits
  shiphump(g, k) {
    const c = g.col,
      n = 8,
      r = 1.45 * k,
      t = 0.62 * k;
    inside(g, [RY(0.62)], () => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI,
          b = ((i + 1) / n) * Math.PI,
          P = q => [Math.cos(q) * r, Math.sin(q) * r * 1.15, 0],
          p = P(a),
          q = P(b),
          d = V3(...q).sub(V3(...p)),
          m = new THREE.Matrix4()
            .makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()))
            .setPosition(...p);
        inside(g, [m], () => g.cyl(0, 0, 0, t, t, d.length() * 1.1, 8));
      }
      g.color('shippatch');
      for (let i = 1; i < 4; i++) {
        const a = (i / 4) * Math.PI;
        inside(g, [RZ(a - Math.PI / 2), T3(0, r * 1.05 + t * 0.8, 0)], () => g.cyl(0, 0, 0, 0.26 * k, 0.01, 0.6 * k, 4));
      }
    });
    g.col = c;
  },
  shipneck(g) {
    const c = g.col;
    for (let i = 0; i < 4; i++) {
      const z = [0, 0.34, 0.3, 0.06, 0.1];
      g.cyl(0, i * 1.2, z[i], 0.7 - i * 0.06, 0.64 - i * 0.06, 1.24, 10);
      g.color('cream').box(0, i * 1.2 + 0.3, z[i] + 0.56 - i * 0.06, 0.7 - i * 0.06, 0.3, 0.2);
      g.col = c;
    }
  },
  shiptail(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.5, 0.34, 1, 8).cyl(0.1, 1, 0, 0.34, 0.2, 0.8, 8);
    g.color('shippatch').solid(
      [
        [0.05, 1.6, -0.08],
        [0.2, 1.6, -0.08],
        [0.2, 1.6, 0.08],
        [0.05, 1.6, 0.08],
        [-0.75, 2.7, -0.05],
        [1, 2.7, -0.05],
        [1, 2.7, 0.05],
        [-0.75, 2.7, 0.05]
      ],
      SIX
    );
    g.col = c;
  },
  shipfrill(g) {
    inside(g, [T3(0, 0.3, 0)], () => {
      for (let i = 0; i < 7; i++) inside(g, [RZ((i - 3) * 0.55), T3(0, 0.42, 0)], () => g.cyl(0, 0, 0, 0.2, 0.02, 0.85, 4));
    });
  },
  shiphead(g) {
    const c = g.col;
    g.ball(0, 0.5, 0, 0.66, 12, 0.9);
    g.solid(
      [
        [-0.5, 0.05, 0],
        [0.5, 0.05, 0],
        [0.4, 0.1, 1.35],
        [-0.4, 0.1, 1.35],
        [-0.5, 0.75, 0],
        [0.5, 0.75, 0],
        [0.38, 0.55, 1.35],
        [-0.38, 0.55, 1.35]
      ],
      SIX
    );
    g.color('cream').box(0, 0, 0.75, 0.7, 0.12, 1);
    g.color('white').ball(-0.34, 0.98, 0.3, 0.25, 8).ball(0.34, 0.98, 0.3, 0.25, 8);
    g.color('black')
      .ball(-0.36, 1.02, 0.5, 0.12, 6)
      .ball(0.36, 1.02, 0.5, 0.12, 6)
      .ball(-0.18, 0.5, 1.36, 0.06, 5)
      .ball(0.18, 0.5, 1.36, 0.06, 5);
    g.color('red').box(0, 0.22, 1.36, 0.5, 0.05, 0.05);
    g.col = c;
  },
  // only in play mode
  shipduck(g) {
    g.color('gold').ball(0, 0.42, 0, 0.62, 12, 0.7).ball(0, 1.08, 0.34, 0.4, 10);
    inside(g, [T3(0, 0.55, -0.5), RX(-0.9)], () => g.cyl(0, 0, 0, 0.28, 0.04, 0.5, 6));
    g.color('orange').box(0, 0.98, 0.72, 0.34, 0.12, 0.32);
    g.color('black').ball(-0.2, 1.18, 0.66, 0.07, 5).ball(0.2, 1.18, 0.66, 0.07, 5);
  },
  shipduckhat(g) {
    g.color('red').cyl(0, 1.38, 0.3, 0.34, 0.02, 0.9, 10);
    g.color('white').ball(0, 2.3, 0.3, 0.14, 6).cyl(0, 1.36, 0.3, 0.4, 0.38, 0.14, 10);
  },
  shipshot(g) {
    g.color('white').ball(0, 0, 0, 0.42, 8);
  },
  shipfroth(g) {
    g.noEdge = true;
    g.color('shipfoam').cyl(0, 0, 0, 1, 1, 0.03, 10);
    g.noEdge = false;
  }
});
// the crew
Object.assign(FOLK, {
  shipcaptain: {
    boots: 'black',
    hand: 'skin',
    v: [55, 60, 64, 67, 72],
    body(g, belt) {
      g.color('white').box(0, 0.95, 0.46, 0.36, 0.6, 0.16);
      g.color('gold')
        .cyl(0, 0.3, 0, 0.78, 0.77, 0.12, 14)
        .cyl(-0.52, 1.3, 0, 0.22, 0.2, 0.14, 8)
        .cyl(0.52, 1.3, 0, 0.22, 0.2, 0.14, 8);
      belt('black', 'gold');
    },
    head(g) {
      g.color('orange')
        .ball(0, 0.2, 0.34, 0.36, 10, 0.9)
        .box(-0.2, 0.36, 0.56, 0.34, 0.1, 0.1)
        .box(0.2, 0.36, 0.56, 0.34, 0.1, 0.1);
    },
    hat(g) {
      const c = g.col;
      shipLoft(
        g,
        [
          [0.7, 1.05, 0.52],
          [0.95, 1.55, 0.3],
          [1.5, 0.75, 0.2],
          [1.8, 0.3, 0.1]
        ].map(([y, a, b]) =>
          Array.from({ length: 10 }, (_, i) => [
            Math.cos(i * 0.6283) * a,
            y + Math.pow(Math.abs(Math.cos(i * 0.6283)), 3) * (y < 1.2 ? 0.22 : 0),
            -Math.sin(i * 0.6283) * b
          ])
        )
      );
      g.color('gold').ball(0, 1.18, 0.28, 0.2, 8);
      g.color('shippatch');
      inside(g, [T3(0.45, 1.2, -0.1), RZ(-0.7)], () => {
        for (let i = 0; i < 4; i++) g.ball(0, 0.2 + i * 0.3, -i * 0.06, 0.22 - i * 0.03, 6);
      });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('tan');
      inside(g, [T3(X, Y, 0.15), RX(0.5)], () => {
        g.cyl(0, 0.1, 0, 0.15, 0.1, 2, 7);
        g.color('gold').box(0, 0, 0, 0.5, 0.12, 0.2).cyl(0, -0.3, 0, 0.07, 0.07, 0.3, 6);
        g.color('brown');
        for (let i = 0; i < 3; i++) g.box(0, 0.6 + i * 0.45, 0.1, 0.2, 0.06, 0.1);
      });
    }
  },
  shipmate: {
    boots: 'black',
    hand: 'skin2',
    ears: 1,
    v: [74, 77, 81],
    body(g, belt) {
      g.color('white').cyl(0, 1.14, 0.03, 0.54, 0.46, 0.42, 12);
      g.color('gold')
        .ball(-0.2, 0.7, 0.6, 0.07, 6)
        .ball(0.2, 0.7, 0.6, 0.07, 6)
        .ball(-0.2, 0.48, 0.66, 0.07, 6)
        .ball(0.2, 0.48, 0.66, 0.07, 6);
      belt('black', 'steel');
    },
    head(g) {
      g.color('dark').ball(0, 0.6, -0.16, 0.6, 12).cyl(0.0, -0.3, -0.42, 0.06, 0.22, 0.9, 8);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.78, 0, 0.62, 0.74, 0.4, 14).cyl(0, 1.18, 0, 0.74, 0.6, 0.1, 14);
      g.color('blue').cyl(0, 0.76, 0, 0.64, 0.64, 0.16, 14).box(0, 0.72, 0.55, 0.8, 0.08, 0.4);
      g.color('gold').cyl(0, 1.28, 0, 0.3, 0.3, 0.06, 12);
      g.color('red').box(0, 1.33, 0.1, 0.07, 0.05, 0.3);
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y, 0.25), RX(Math.PI / 2)], () => {
        g.color('cream').cyl(0, -0.7, 0, 0.17, 0.17, 1.4, 8);
        g.color('blue').cyl(0, -0.1, 0, 0.19, 0.19, 0.2, 8);
      });
    }
  },
  shipbosun: {
    boots: 'dark',
    hand: 'skin',
    v: [43, 43, 48],
    body(g, belt) {
      g.color('blue');
      for (let i = 0; i < 3; i++) g.cyl(0, 0.5 + i * 0.32, 0, 0.72 - i * 0.08, 0.69 - i * 0.08, 0.13, 14);
      belt('brown', 'gold');
    },
    head(g) {
      g.color('dark').box(0, 0.4, 0.54, 0.56, 0.12, 0.12).ball(0, 0.1, 0.36, 0.32, 8, 0.7);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.66, 0, 0.66, 0.64, 0.26, 14);
      g.ball(0, 0.92, 0, 0.6, 12, 0.8);
      g.color('white').ball(0, 1.48, 0, 0.2, 8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('tan').cyl(X, Y - 0.4, 0.1, 0.09, 0.09, 1.5, 6);
      g.color('shipoak');
      inside(g, [T3(X, Y + 1.2, 0.1), RX(Math.PI / 2)], () => g.cyl(0, -0.6, 0, 0.36, 0.36, 1.2, 10));
    }
  },
  shipcook: {
    boots: 'brown',
    hand: 'skin2',
    v: [64, 67, 64, 71],
    body(g, belt) {
      g.color('white').box(0, 0.36, 0.52, 0.86, 0.9, 0.22);
      belt('white', 'red');
      g.color('red').ball(-0.2, 0.6, 0.66, 0.08, 6);
    },
    head(g) {
      g.color('steel').ball(-0.4, 0.8, -0.1, 0.3, 8).ball(0.4, 0.8, -0.1, 0.3, 8).ball(0, 0.5, -0.42, 0.4, 8);
      g.color('black').box(-0.2, 0.7, 0.54, 0.24, 0.06, 0.06).box(0.2, 0.7, 0.54, 0.24, 0.06, 0.06);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.76, 0, 0.68, 0.64, 0.72, 14).cyl(0, 0.74, 0, 0.74, 0.74, 0.1, 14);
      g.color('black').box(0.98, 1.3, 0, 0.72, 0.12, 0.18).ball(0, 1.56, 0, 0.13, 6);
      g.color('red').cyl(0, 0.98, 0, 0.69, 0.68, 0.12, 14);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel').cyl(X, Y - 0.5, 0.1, 0.07, 0.07, 2, 6);
      g.ball(X, Y + 1.6, 0.24, 0.32, 8, 0.7);
      g.color('orange').cyl(X, Y + 1.62, 0.24, 0.24, 0.24, 0.14, 8);
    }
  },
  shiplook: {
    boots: 'brown',
    hand: 'skin',
    ears: 1,
    v: [88, 91, 96, 91],
    body(g, belt) {
      g.color('cream').cyl(0, 1.2, 0.02, 0.54, 0.46, 0.36, 12);
      belt('red', 'gold');
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.68, -0.04, 0.66, 14, 0.85);
      g.cyl(0, 0.62, 0, 0.66, 0.64, 0.2, 14);
      g.color('white');
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          y = 0.8 + (i % 3) * 0.16,
          r = 0.62 - (i % 3) * 0.1;
        g.ball(Math.cos(a) * r, y, Math.sin(a) * r - 0.04, 0.09, 5);
      }
      g.col = c;
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.1, 0.6, -0.64), RX(0.5), RZ(s * 0.4)], () => g.box(0, -0.7, 0, 0.22, 0.74, 0.08));
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y, 0.1), RX(1.25)], () => {
        g.color('gold').cyl(0, -0.4, 0, 0.15, 0.15, 0.5, 10);
        g.color('shipdark').cyl(0, 0.1, 0, 0.19, 0.19, 0.5, 10);
        g.color('gold').cyl(0, 0.6, 0, 0.23, 0.25, 0.5, 10);
        g.color('glass').cyl(0, 1.1, 0, 0.22, 0.22, 0.04, 10);
      });
    }
  },
  shipgunner: {
    boots: 'red',
    hand: 'skin2',
    ears: 1,
    v: [79, 72, 84],
    body(g, belt) {
      g.color('red').box(-0.26, 0.5, 0.48, 0.16, 1, 0.2).box(0.26, 0.5, 0.48, 0.16, 1, 0.2);
      belt('red', 'white');
    },
    hat(g) {
      const c = g.col;
      g.color('dark').ball(0, 0.7, -0.05, 0.6, 12, 0.7);
      for (let i = 0; i < 6; i++) g.ball(Math.cos(i * 1.047) * 0.34, 1.05, Math.sin(i * 1.047) * 0.34, 0.24, 6);
      g.color('black');
      inside(g, [T3(0, 0.55, 0)], () => shipRing(g, 0.72, 0.12, 8, 0, 3.1416));
      g.col = c;
      g.ball(-0.72, 0.5, 0, 0.28, 8).ball(0.72, 0.5, 0, 0.28, 8);
    },
    gear(g, X, Y) {
      g.color('tan').cyl(X, Y - 0.7, 0.1, 0.07, 0.07, 2.6, 6);
      g.color('white').ball(X, Y + 2, 0.1, 0.3, 8, 0.8);
      for (let i = 0; i < 5; i++)
        inside(g, [T3(X, Y + 2, 0.1), RY(i * 1.257), RX(2.4)], () => g.cyl(0, 0, 0, 0.12, 0.05, 0.6, 5));
    }
  },
  shipwick: {
    boots: 'skin',
    hand: 'skin',
    v: [59, 57, 55, 62],
    body(g, belt) {
      g.color('green').cyl(0, 0.28, 0, 0.86, 0.62, 0.55, 9);
      belt('shiprope', 'brown');
    },
    head(g) {
      g.color('white').cyl(0, -0.75, 0.3, 0.08, 0.46, 1.05, 9).ball(-0.16, 0.32, 0.54, 0.14, 6).ball(0.16, 0.32, 0.54, 0.14, 6);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.74, 0, 0.68, 12, 0.85);
      g.color('cream').cyl(0, 0.62, 0, 0.7, 0.7, 0.1, 12);
      g.color('green');
      for (let i = 0; i < 4; i++) inside(g, [T3(0, 1.26, 0), RY(i * 1.571 + 0.4), RX(1)], () => g.cyl(0, 0, 0, 0.17, 0.02, 1, 4));
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('glass')
        .cyl(X, Y - 0.3, 0.15, 0.26, 0.26, 0.7, 10)
        .cyl(X, Y + 0.4, 0.15, 0.26, 0.1, 0.3, 10)
        .cyl(X, Y + 0.7, 0.15, 0.1, 0.1, 0.25, 8);
      g.color('brown').cyl(X, Y + 0.95, 0.15, 0.1, 0.1, 0.14, 6);
      g.color('cream').box(X, Y - 0.2, 0.15, 0.2, 0.5, 0.56);
    }
  }
});
