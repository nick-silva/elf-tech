/* ===== Santa's workshop: the village it stands in, and a parcel with a wet label ===== */
const SVIL = (() => {
  // where everything in the village is, for the ground, the secret and the tests alike
  // the five houses: place, which way the door looks, how far the door is from the middle, and the number beside it
  const H = {
    hog: { at: [-37, 50], r: 1.75, d: 5.6, n: 3 },
    owl: { at: [-52, -20], r: 1.1, d: 3.5, n: 2, y: 7.9 },
    pen: { at: [31, -58], r: -0.55, d: 6.1, n: 5 },
    bear: { at: [37, 54], r: -1.65, d: 4.1, n: 4 },
    wal: { at: [60, -19], r: -1.5, d: 5.6, n: 1 }
  };
  const out = (k, x, y, z) => {
    const h = H[k],
      c = Math.cos(h.r),
      s = Math.sin(h.r);
    return [h.at[0] + x * c + z * s, (h.y ?? -0.1) + y, h.at[1] - x * s + z * c];
  };
  for (const k in H) {
    H[k].step = out(k, 0, 0, H[k].d + 1.5);
    H[k].by = out(k, -2.6, 0, H[k].d + 1.4);
  }
  const STREAM = [
      [22, -50],
      [33, -45],
      [43, -32],
      [46, -12],
      [46, 12],
      [54, 31],
      [65, 38]
    ],
    LAKE = [9, -54, 14],
    STAGE = [0, 0.4, 54],
    RACK = [0, 5.6, 67.4],
    BOARD = [9.5, -0.1, 45];
  const seg = (x, z, a, b) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      k = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz));
    return [Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k), k];
  };
  const stream = (x, z) => {
      let m = 99;
      for (let i = 0; i < STREAM.length - 1; i++) m = Math.min(m, seg(x, z, STREAM[i], STREAM[i + 1])[0]);
      return m;
    },
    ice = (x, z) => stream(x, z) < 3.1 || Math.hypot(x - LAKE[0], z - LAKE[1]) < LAKE[2] - 0.3;
  const RUNW = [
    [-46, 8.1, -30.5],
    [-33, 6.2, -37.5],
    [-28, 5.6, -40],
    [-14, 2.6, -46],
    [-3, 0.05, -50.5]
  ]; // the toboggan run: x, height, z
  const slide = (x, y, z) => {
    for (let i = 0; i < RUNW.length - 1; i++) {
      const a = RUNW[i],
        b = RUNW[i + 1],
        [d, k] = seg(x, z, [a[0], a[2]], [b[0], b[2]]);
      if (d < 1.9 && k > 0 && k < 1 && Math.abs(y - lerp(a[1], b[1], k)) < 0.5) {
        const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
        return [(b[0] - a[0]) / l, (b[2] - a[2]) / l];
      }
    }
    return null;
  };
  const LAMPS = [
      [-8, 38.5],
      [8, 38.5],
      [-23, 45],
      [23, 47],
      [25, 20],
      [37, -4],
      [-25, 12],
      [-29, -7],
      [-9, -30],
      [21, -36]
    ],
    POLES = [0, 1, 2, 3, 4, 5].map(i => {
      const a = i * 1.0472;
      return [Math.sin(a + 0.5236) * 11.4, 54 + Math.cos(a + 0.5236) * 11.4];
    });
  const FIRS = [
    [-47, 44, 1.1],
    [-46, 53, 0.9],
    [-43, 60, 1.2],
    [-33, 60, 1],
    [-28, 58, 0.8],
    [-31, 42, 1],
    [-39, 40, 1.2],
    [-52, 49, 1.3],
    [-24, 64, 1.1],
    [-56, 58, 1],
    [-60, 44, 1.2],
    [-55, 36, 0.9],
    [48, 64, 1.1],
    [56, 58, 1.3],
    [62, 52, 1],
    [24, 66, 1],
    [16, 68, 0.8],
    [66, -36, 1.2],
    [68, 4, 1.1],
    [62, 18, 1.3],
    [-64, 2, 1.2],
    [-68, -14, 1],
    [-66, -38, 1.3],
    [-40, -52, 1],
    [-52, -58, 1.3],
    [-24, -62, 1.1],
    [-34, -66, 0.9],
    [14, -70, 1],
    [46, -68, 1.2],
    [38, 32, 1],
    [-30, 24, 0.9]
  ];
  return { H, out, STREAM, LAKE, STAGE, RACK, BOARD, stream, ice, RUNW, slide, seg, LAMPS, POLES, FIRS };
})();

AREA.santaworkshop = (() => {
  const V = SVIL,
    near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w),
    H = V.H;
  const FLAT = [
    [0, 54, 14, 8],
    [0, 67, 7, 5],
    [-37, 50, 10, 7],
    [37, 54, 10, 7],
    [59, -19, 9, 6],
    [31, -58, 8, 6],
    [9, -54, 16, 6],
    [-47, 16, 12, 6],
    [58, -50, 10, 6],
    [-16, -46, 9, 7],
    [-28, -40, 6, 6],
    [61, 60, 5, 5]
  ];
  const height = (x, z) => {
    const d = Math.max(Math.abs(x), Math.abs(z)),
      o = ease((d - 44) / 20),
      n = 3.2 + 2 * Math.sin(x * 0.12 + 0.6) * Math.cos(z * 0.13 + 1.1) + 1.1 * Math.sin((x - z) * 0.17),
      rim = ease((d - 67) / 6);
    let f = 1 - ease((V.stream(x, z) - 4) / 5);
    for (const q of FLAT) f = Math.max(f, near(x, z, ...q));
    return Math.max(lerp(o * n * (1 - f), 1.5, rim), 8 * near(x, z, H.owl.at[0], H.owl.at[1], 9.5, 14));
  };
  const SNOW = ['#d9e3f8', '#d0dcf4', '#d5e0f6', '#cbd8f2'],
    RED2 = '#c8332f',
    LOG = '#9a6236',
    BARK = '#7f4e2a',
    WARM = '#ffd98a',
    DOOR = { hog: RED2, owl: '#2566c8', pen: RED2, bear: '#1f7f4c', wal: '#2566c8' },
    bx = (g, c, x, y, z, w, h, d) => g.color(c).box(x, y, z, w, h, d);
  const PIPS = {
    1: [[0, 0]],
    2: [
      [-1, 1],
      [1, -1]
    ],
    3: [
      [-1, 1],
      [0, 0],
      [1, -1]
    ],
    4: [
      [-1, 1],
      [1, 1],
      [-1, -1],
      [1, -1]
    ],
    5: [
      [-1, 1],
      [1, 1],
      [0, 0],
      [-1, -1],
      [1, -1]
    ]
  };
  // the front of every house: a door in its color, a step, and the number in dots beside it
  const front = (g, k, w = 0) => {
    const z = H[k].d;
    bx(g, '#ffffff', 0, 0, z, 2.9, 3.5, 0.3);
    bx(g, DOOR[k], 0, 0.1, z + 0.1, 2.2, 3, 0.24);
    g.color('gold').ball(0.7, 1.5, z + 0.3, 0.16, 6);
    bx(g, '#f6ead0', 2.6, 1.1, z + w, 1.7, 1.7, 0.3);
    for (const [a, b] of PIPS[H[k].n]) bx(g, '#23262e', 2.6 + a * 0.48, 1.8 + b * 0.48, z + w + 0.13, 0.32, 0.32, 0.1);
    bx(g, '#dbe6f5', 0, -0.1, z + 1.1, 3.4, 0.2, 1.8);
    bx(g, '#23262e', 0, 3.7, z + 0.3, 0.5, 0.16, 0.7);
  };
  const win = (g, x, y, z, w = 1.5, h = 1.4) => {
    bx(g, '#ffffff', x, y, z, w + 0.4, h + 0.4, 0.2);
    bx(g, WARM, x, y + 0.2, z + 0.03, w, h, 0.2);
  };
  const stack = (g, x, y, z) => {
    bx(g, RED2, x, y, z, 1.4, 2.4, 1.4);
    bx(g, '#ffffff', x, y + 2.4, z, 1.7, 0.4, 1.7);
  };
  const fir = (g, k) => {
    const c = (y, a, b, h, q) => g.color(q).cyl(0, y * k, 0, a * k, b * k, h * k, 7, false);
    c(-0.6, 1.8, 1.2, 2.4, '#17633b');
    c(1.7, 1.55, 0.92, 2.2, '#1f7f4c');
    c(3.8, 1.2, 0.7, 1.8, '#27915a');
    c(5.5, 0.85, 0, 2.8, '#ffffff');
  };
  const roof = (g, c, w, d, y, h, x = 0, z = 0) =>
    g.color(c).solid(
      [
        [x - w, y - 0.5, z - d],
        [x + w, y - 0.5, z - d],
        [x + w, y - 0.5, z + d],
        [x - w, y - 0.5, z + d],
        [x - w, y, z - d],
        [x + w, y, z - d],
        [x + w, y, z + d],
        [x - w, y, z + d],
        [x - w, y + h, z],
        [x + w, y + h, z]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 6, 7],
        [1, 0, 4, 5],
        [2, 1, 5, 9, 6],
        [0, 3, 7, 8, 4],
        [7, 6, 9, 8],
        [5, 4, 8, 9]
      ]
    );
  return {
    hills: true,
    lines: 0.35,
    sky: ['#121c5c', '#c08fd2', 0.1, 0],
    fog: '#9c8fd2',
    near: 62,
    far: 180,
    bench: { sky: ['#1c3a8c', '#b9a4e0', 0.1], fog: '#8f97cf', mat: '#eef4ff', shadow: [0.2, 0.26, 0.5] },
    cogs: [
      [-52, 20.4, -20],
      [-30.4, 1.4, -38.8],
      [58, 5, -52],
      [-47, 16.6, 16],
      [37, 10.1, 54],
      [60, 8, -19],
      [46, 3.6, 12],
      [-55, 1.8, 53]
    ],
    clues: {
      0: 'The cog on the owl’s tower: the steps go round the outside. She put them there for visitors. She does not like visitors.',
      2: 'The cog in the big sieve: walk up the handle, then hop over the edge. That is icing sugar in there. I ran out of snow.',
      3: 'The cog on the half-finished snowman: go round behind him. The snow blocks are stairs, smallest first.',
      4: 'The cog on the log cabin’s roof: get on the low crate by the front, then the tall one, then double jump.',
      5: 'The cog on the upside-down boat: the barrel beside it is just high enough. After that it is a hill with a keel.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) => (s > 0.1 ? '#b3c5ea' : y > 4 ? '#e4ecfb' : SNOW[Math.abs(Math.round(x * 5.1 + z * 2.3)) % 4]),
        { n: 28, tray: '#7a4a26' }
      );
      // the frozen stream and the lake
      const S = V.STREAM;
      g.noEdge = true;
      g.color('#a9d8f7');
      for (let i = 0; i < S.length - 1; i++) {
        const [a, b] = [S[i], S[i + 1]],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]),
          nx = (-(b[1] - a[1]) / l) * 3.2,
          nz = ((b[0] - a[0]) / l) * 3.2;
        g.solid(
          [
            [a[0] - nx, -0.05, a[1] - nz],
            [b[0] - nx, -0.05, b[1] - nz],
            [b[0] + nx, -0.05, b[1] + nz],
            [a[0] + nx, -0.05, a[1] + nz]
          ],
          [[3, 2, 1, 0]]
        );
        if (i) g.cyl(a[0], -0.3, a[1], 3.2, 3.2, 0.245, 12);
      }
      g.cyl(V.LAKE[0], -0.3, V.LAKE[1], 14, 14, 0.25, 26);
      g.noEdge = false;
      g.edge = [1, 1, 1];
      let q = 9;
      const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) {
        const a = r() * 6.28,
          d = r() * 11,
          x = V.LAKE[0] + Math.sin(a) * d,
          z = V.LAKE[1] + Math.cos(a) * d,
          b = r() * 6;
        g.line([x, -0.03, z], [x + Math.sin(b) * 2.4, -0.03, z + Math.cos(b) * 2.4]);
      }
      // sledge tracks: from the big doors to the square, and on to every door
      g.edge = hex('#a9bde6');
      const T = [
        [
          [-4, 21],
          [-3, 32],
          [0, 42]
        ],
        [
          [-8, 46],
          [-20, 48],
          [-28, 50]
        ],
        [
          [9, 50],
          [20, 53],
          [30, 54]
        ],
        [
          [8, 42],
          [22, 28],
          [34, 14],
          [41, 11]
        ],
        [
          [-10, 42],
          [-24, 20],
          [-32, -4],
          [-38, -12]
        ]
      ];
      for (const P of T)
        for (let i = 0; i < P.length - 1; i++) {
          const [a, b] = [P[i], P[i + 1]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            nx = (-(b[1] - a[1]) / l) * 0.7,
            nz = ((b[0] - a[0]) / l) * 0.7,
            n = Math.ceil(l / 3);
          for (let j = 0; j < n; j++)
            for (const s of [-1, 1]) {
              const p = k => {
                const x = lerp(a[0], b[0], k) + nx * s,
                  z = lerp(a[1], b[1], k) + nz * s;
                return [x, L.h(x, z) + 0.05, z];
              };
              g.line(p(j / n), p((j + 1) / n));
            }
        }
      g.edge = null;
    },
    things(L) {
      const P = (k, f) => L.put(H[k].at[0], H[k].at[1], f, { r: H[k].r, y: H[k].y ?? -0.1 });
      // three: a round house with a roof of grass, in the wood
      P('hog', g => {
        g.color('#3f8a4b').ball(0, 0, 0, 5.5, 14, 0.82);
        g.color('#ffffff').ball(0, 3.05, 0, 2.6, 10, 0.62);
        bx(g, '#b98746', 0, 0, 4.2, 4.6, 4, 2.6);
        bx(g, '#ffffff', 0, 4, 4.2, 5.2, 0.5, 3.2);
        front(g, 'hog', -0.2);
        g.color('#8c97a6').cyl(-2.2, 3, -1, 0.7, 0.6, 2.6, 8);
        bx(g, '#a9713c', -4.6, 0, 5, 0.3, 1.2, 2);
        bx(g, '#a9713c', -5.9, 0, 5, 0.3, 1.2, 2);
        bx(g, '#a46a3a', -5.2, 1.2, 5, 1.8, 0.3, 2.4);
      });
      // two: the owl's tower, on the hill
      P('owl', g => {
        g.color('#8d86b8').cyl(0, -1, 0, 3.7, 3.3, 11, 12);
        g.color('#ffffff').cyl(0, 10, 0, 3.8, 3.8, 0.9, 14);
        front(g, 'owl', -0.7);
        for (const s of [-1, 1]) {
          inside(g, [RY(s * 0.5), T3(0, 7.2, 3.2), RX(Math.PI / 2)], () => {
            g.color('#ffffff').cyl(0, 0, 0, 1.25, 1.25, 0.5, 12);
            g.color(WARM).cyl(0, 0.4, 0, 0.9, 0.9, 0.2, 12);
            g.color('#23262e').cyl(0, 0.5, 0, 0.42, 0.42, 0.2, 8);
          });
          g.color('#8d86b8').solid(
            [
              [s * 2.9 - 0.9, 10.9, 0.6],
              [s * 2.9 + 0.9, 10.9, 0.6],
              [s * 2.9 + 0.9, 10.9, 1.6],
              [s * 2.9 - 0.9, 10.9, 1.6],
              [s * 3.3, 13.6, 1.1]
            ],
            [
              [0, 1, 2, 3],
              [1, 0, 4],
              [2, 1, 4],
              [3, 2, 4],
              [0, 3, 4]
            ]
          );
        }
        g.color('gold').solid(
          [
            [-0.5, 6.6, 3.35],
            [0.5, 6.6, 3.35],
            [0, 5.3, 3.5],
            [0, 6.4, 4.2]
          ],
          [
            [0, 2, 3],
            [2, 1, 3],
            [1, 0, 3],
            [0, 1, 2]
          ]
        );
        stack(g, 0, 10.9, -2.2);
        for (let i = 0; i < 7; i++)
          inside(g, [RY(1.45 + i * 0.72), T3(0, 0.9 + i * 1.5, 4.5)], () => {
            bx(g, i % 2 ? '#dbe6f5' : '#ffffff', 0, 0, 0, 2.7, 0.6, 2.6);
          });
      });
      // five: a snow house by the lake
      P('pen', g => {
        g.color('#e8f3ff').ball(0, -0.2, 0, 5, 14, 0.95);
        g.edge = hex('#9cc4ea');
        for (const [y, r] of [
          [1.4, 4.8],
          [2.9, 3.85]
        ])
          for (let i = 0; i < 14; i++) {
            const a = (i / 14) * 6.2832,
              b = a + 0.4488;
            g.line([Math.cos(a) * r, y, Math.sin(a) * r], [Math.cos(b) * r, y, Math.sin(b) * r]);
          }
        g.edge = null;
        bx(g, '#d3e6fb', 0, 0, 4.7, 4.2, 3.9, 2.8);
        front(g, 'pen', -0.2);
        inside(g, [T3(-3.2, 0, 5.4), RZ(0.12)], () => bx(g, 'gold', 0, 0, 0, 0.5, 4.4, 0.16));
        inside(g, [T3(-3.9, 0, 5.2), RZ(0.2)], () => bx(g, 'gold', 0, 0, 0, 0.5, 4.4, 0.16));
      });
      // four: a very large log cabin, with very large socks
      P('bear', g => {
        for (let i = 0; i < 4; i++) bx(g, i % 2 ? BARK : LOG, 0, i * 1.15, 0, 11.6, 1.15, 8.2);
        roof(g, '#ffffff', 6.5, 5, 4.9, 3.8);
        front(g, 'bear', 0);
        win(g, -3.4, 1.6, 4.06, 1.9);
        bx(g, '#a9713c', -8.2, 0, 6.6, 2.6, 1.7, 2.6);
        bx(g, '#b98746', -5.3, 0, 6.9, 2.8, 3.2, 2.8);
        for (const z of [-7, -13.5]) bx(g, 'brown', 6, 0, z, 0.4, 5, 0.4);
        g.edge = hex('#ffffff');
        g.line([6, 4.8, -7], [6, 4.6, -13.5]);
        g.edge = null;
        for (const [z, c] of [
          [-8.6, RED2],
          [-10.3, '#1f7f4c'],
          [-12, 'gold']
        ]) {
          bx(g, c, 6, 2.6, z, 0.3, 2.1, 0.9);
          bx(g, c, 6, 2.2, z + 0.4, 0.3, 0.7, 1.6);
        }
      });
      // one: somebody's old boat, upside down
      P('wal', g => {
        bx(g, '#f6ead0', 0, 0, 0, 6.8, 2.8, 11);
        g.color('#2f6f8f').solid(
          [
            [-4.4, 2.6, -6.2],
            [4.4, 2.6, -6.2],
            [4.4, 2.6, 5.9],
            [-4.4, 2.6, 5.9],
            [-0.6, 6.4, -4.8],
            [0.6, 6.4, -4.8],
            [0.6, 6.4, 4.6],
            [-0.6, 6.4, 4.6]
          ],
          SIX
        );
        bx(g, RED2, 0, 6.3, 0, 0.7, 0.5, 9.6);
        bx(g, '#f6ead0', 0, 2.6, 5, 3.4, 1.4, 1.4);
        front(g, 'wal', 0);
        win(g, -2.3, 1, 5.5, 0.9, 1);
        g.color('#8c97a6').cyl(2, 4, -2, 0.55, 0.5, 3.6, 8);
        g.color('#a9713c').cyl(-5.4, 0, 2, 1.5, 1.5, 1.7, 10);
      });
      // the square: a round stone stage
      L.put(0, 54, g => {
        g.color('#c9d3e6').cyl(0, -0.4, 0, 7, 6.7, 0.7, 24);
        g.color('#e3bf7a').cyl(0, 0.3, 0, 5.6, 5.6, 0.08, 24);
        g.color('#c9d3e6').cyl(0, 0.38, 0, 4.9, 4.9, 0.04, 24);
      });
      for (const [x, z] of V.POLES)
        L.put(x, z, g => {
          bx(g, '#ffffff', 0, 0, 0, 0.5, 7.2, 0.5);
          for (const y of [1, 3, 5]) bx(g, RED2, 0, y, 0, 0.54, 0.9, 0.54);
        });
      for (const [x, z] of V.LAMPS)
        L.put(x, z, g => {
          g.color('#2b3a67').cyl(0, -0.1, 0, 0.5, 0.2, 0.8, 6, false).cyl(0, 0.6, 0, 0.2, 0.16, 4, 6, false);
          bx(g, '#2b3a67', 0, 5.4, 0, 1.1, 0.3, 1.1);
        });
      V.FIRS.forEach(([x, z, k], i) => L.put(x, z, g => fir(g, k), { r: i * 1.3 }));
      // Melvin's big brother, not finished yet. The head is lying next to him
      L.put(-47, 16, g => {
        g.color('#ffffff').ball(0, 4, 0, 6.2, 14);
        g.ball(0, 11, 0, 4.3, 12);
        bx(g, '#ffffff', 0, 14.4, 0, 3, 0.6, 3);
        for (const y of [9.8, 11.6]) g.color('#23262e').ball(4.1, y, 0, 0.5, 6);
        g.color(RED2).ball(4.2, 13, 0, 0.4, 6);
        for (let i = 0; i < 8; i++) {
          inside(g, [RY(2.6 + i * 0.52), T3(0, 0, 7.4)], () =>
            bx(g, i % 2 ? '#b9c9ea' : '#dbe6f8', 0, -0.3, 0, 3.8, 2.1 + i * 1.75, 5.4)
          );
        }
        inside(g, [RY(2.6 + 7 * 0.52), T3(0, 14.1, 4.5)], () => bx(g, '#a9713c', 0, 0, 0, 1.8, 0.4, 7.4));
      });
      L.put(-37, 25, g => {
        g.color('#ffffff').ball(0, 2, 0, 2.8, 12);
        inside(g, [T3(1.4, 2.4, 2.2), RY(0.5), RX(1.4)], () => g.color('#ff8a3c').cyl(0, 0, 0, 0.5, 0.05, 2.6, 8));
        g.color('#23262e').ball(0.1, 3.3, 2.5, 0.3, 6).ball(2.1, 3.3, 1.7, 0.3, 6);
      });
      // Juniper's sieve: some of the snow is icing sugar
      L.put(58, -52, g => {
        g.color('#ffffff').cyl(0, -0.4, 0, 8.6, 6, 3, 18);
        g.color('#8c97a6').cyl(0, 2.6, 0, 6, 6.6, 2.2, 20, false);
        g.color('#c3ccd8').cyl(0, 2.6, 0, 6, 6, 0.3, 20);
        inside(g, [T3(-0.4, 2.2, 14.2), RX(Math.atan2(5.2, 15.6))], () => {
          bx(g, '#c08a4a', 0, -0.3, 0, 3, 0.6, 16.4);
        });
      });
      // a bridge of planks over the stream
      L.put(46, 12, g => {
        for (const s of [-1, 1]) {
          inside(g, [T3(s * 5, 0.8, 0), RZ(-s * 0.3)], () => bx(g, '#b98746', 0, -0.25, 0, 6.2, 0.5, 3.6));
          for (const z of [-1.9, 1.9]) bx(g, '#a9713c', s * 2.4, 0, z, 0.4, 3.4, 0.4);
        }
        bx(g, '#c08a4a', 0, 1.35, 0, 5, 0.5, 3.6);
        for (const z of [-1.9, 1.9]) bx(g, RED2, 0, 3.2, z, 5.2, 0.3, 0.3);
      });
      // the toboggan run, from the hill down to the lake, with a hole to walk through under it
      {
        const R = V.RUNW;
        for (let i = 0; i < R.length - 1; i++) {
          const a = R[i],
            b = R[i + 1],
            m = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2];
          L.put(
            m[0],
            m[1],
            g => {
              const l = Math.hypot(b[0] - a[0], b[2] - a[2]),
                nx = -(b[2] - a[2]) / l,
                nz = (b[0] - a[0]) / l,
                w = (p, s, y) => [p[0] - m[0] + nx * s, y, p[2] - m[1] + nz * s],
                slab = (s0, s1, up, dn, c) =>
                  g
                    .color(c)
                    .solid(
                      [
                        w(a, s0, dn(a)),
                        w(b, s0, dn(b)),
                        w(b, s1, dn(b)),
                        w(a, s1, dn(a)),
                        w(a, s0, a[1] + up),
                        w(b, s0, b[1] + up),
                        w(b, s1, b[1] + up),
                        w(a, s1, a[1] + up)
                      ],
                      flip(SIX)
                    );
              const low = i === 1 ? p => p[1] - 0.9 : () => -0.6;
              slab(-2.1, 2.1, 0, low, '#a9d8f7');
              slab(-2.6, -2.1, 0.6, low, '#ffffff');
              slab(2.1, 2.6, 0.6, low, '#ffffff');
              if (i === 1)
                for (let j = 0; j < 5; j++) {
                  const p = [lerp(a[0], b[0], 0.15 + j * 0.17), 0, lerp(a[2], b[2], 0.15 + j * 0.17)],
                    y = lerp(a[1], b[1], 0.15 + j * 0.17) - 0.9;
                  for (const s of [-2.4, 2.4]) {
                    const c = w(p, s, 0);
                    g.color('#d9efff').cyl(c[0], y - 0.9 - (j % 2) * 0.5, c[2], 0.03, 0.2, 0.9 + (j % 2) * 0.5, 5, false);
                  }
                }
            },
            { y: 0 }
          );
        }
      }
    }
  };
})();

QUESTS.santaworkshop = (() => {
  const V = SVIL,
    H = V.H,
    STAGE = V.STAGE,
    SORT = [-0.1, 0.8, -14.1],
    STOVE = [-8.2, 0.8, -11.4],
    SLED = [4.6, 0.4, 51];
  const NAME = { hog: 'Thimble', owl: 'Ulla', pen: 'Eustace', bear: 'Torben', wal: 'Colonel Moss' },
    WHERE = {
      hog: 'the round grass house in the little wood',
      owl: 'the tall tower on the hill',
      pen: 'the snow house by the lake',
      bear: 'the log cabin with the green door',
      wal: 'the upside-down boat by the frozen stream'
    };
  // what can be true of a house, how somebody says it, and how it stands on the board
  const FACT = {
    chim: [['hog', 'owl', 'wal'], 'That house has a chimney.', 'a chimney'],
    notred: [['owl', 'bear', 'wal'], 'The door is not red.', 'the door is not red'],
    notblue: [['hog', 'pen', 'bear'], 'The door is not blue.', 'the door is not blue'],
    noice: [['hog', 'owl', 'bear'], 'It is nowhere near the ice.', 'not near the ice'],
    nofe: [['hog', 'bear', 'wal'], 'Whoever lives there has no feathers.', 'nobody with feathers'],
    odd: [['hog', 'pen', 'wal'], 'The number of dots by the door is odd.', 'an odd number of dots'],
    nowood: [['owl', 'pen', 'bear', 'wal'], 'It is not in the wood.', 'not in the wood']
  };
  // three facts that leave one house, and no two of them do
  const CASES = [
    ['bear', 'notred', 'nofe', 'noice'],
    ['pen', 'nowood', 'odd', 'notblue'],
    ['owl', 'chim', 'notred', 'noice'],
    ['wal', 'notred', 'chim', 'nofe'],
    ['hog', 'chim', 'nofe', 'noice']
  ];
  const ASK = ['sleighmelvin', 'sleighoats', 'sleighclaus', 'sleighvesper', 'sleighsanta', 'sleighrosette', 'sleighspindle'],
    LEAD = {
      sleighsanta: 'I go there every year, so I should know. Yes.',
      sleighclaus: 'It is in my book, under W for wet.',
      sleighvesper: 'I have flown over it a hundred times.',
      sleighspindle: 'I mended something there once.',
      sleighrosette: 'I wrapped it, so I remember this much.',
      sleighoats: 'Pocket followed me there last week.',
      sleighmelvin: 'I pass it every night on my round.'
    };
  const S = () => QUEST.S || { v: {}, won: 0 },
    num = () => {
      const n = S().v.case | 0;
      return n > 0 && n <= CASES.length ? n - 1 : (S().won | 0) % CASES.length;
    },
    kase = () => CASES[num()],
    home = () => kase()[0],
    heard = () => (S().v.heard | 0) & 7,
    did = k => !!QUEST.S && QUEST.did(k);
  const holder = i => {
      const n = num(),
        a = ASK[(n + i) % 7];
      return a === RUN.who ? ASK[(n + i + 3) % 7] : a;
    },
    ask = () => [0, 1, 2].filter(i => !((heard() >> i) & 1)),
    known = () => [0, 1, 2].filter(i => (heard() >> i) & 1).map(i => kase()[i + 1]),
    notes = () =>
      known()
        .map(f => FACT[f][2])
        .join(', '),
    can = k => known().every(f => FACT[f][0].includes(k));
  const cap = s => s[0].toUpperCase() + s.slice(1),
    door = k => H[k].step,
    from = (k, s) => {
      SND.who(k === 'bear' || k === 'wal' ? 'sleighoats' : 'sleighrosette');
      RUN.tell(`${NAME[k]}: ${s}`);
    };
  const KNOCK = {
    hog: [
      'Closed for the winter. I am a hedgehog, I am asleep, and this is a recording.',
      'If it is about the leaves, I need all of them.',
      'Come back in April. Bring April with you.'
    ],
    owl: [
      'Who? No, I am asking. I am an owl, it is what we do.',
      'I sleep all day. It is day at the North Pole for six months. I have complained.',
      'Mind the steps. I put them there to discourage people.'
    ],
    pen: [
      'A penguin, at the North Pole? I took one wrong turn, and I do not wish to discuss it.',
      'Wipe your feet. It is only snow in here as well, but it is my snow.',
      'I am not lost. I am exploring very slowly.'
    ],
    bear: [
      'Come in! No, wait, do not. I am a polar bear, and I am in all of the room.',
      'Those socks are drying. They have been drying since October.',
      'I knitted a hat for the chimney. Then I remembered that I have no chimney.'
    ],
    wal: [
      'Colonel Moss, walrus, retired. The boat is upside down on purpose. Now.',
      'We hit an iceberg. It has apologised, and we send each other cards.',
      'My moustache has frozen to the kettle. Carry on. I shall manage.'
    ]
  };
  const WRONG = {
    hog: 'Not mine. I ordered nothing. I am asleep.',
    owl: 'Not mine. Mine would have a mouse on it.',
    pen: 'Not mine. Post for me goes to the other pole.',
    bear: 'Not mine. My parcels come by crane.',
    wal: 'Not mine. Wrong house, right spirit. Carry on.'
  };
  const RIGHT = {
    hog: 'I am awake! It says: for Thimble, and everybody else. That is a lot of people. Let us open it in the square.',
    owl: 'It is for me. And for everybody, it says underneath, in very small letters. The square, then. Quickly.',
    pen: 'For Eustace, North Pole. They found me! And it says: open it with the neighbours. To the square.',
    bear: 'For me? It is so small. Oh, it says: do not open indoors, invite everybody. Then to the square with it!',
    wal: 'By my whiskers, it is mine. Orders inside the ribbon: open in the square, all hands present.'
  };
  const AFTER = {
    hog: [
      'I have stayed up past winter. I feel terrible, and I would not miss it.',
      'Snow that goes up. So that is where it all went in April.'
    ],
    owl: [
      'Who made this? For once I would really like to know.',
      'I have flown through snow for years. It has never held the door for me before.'
    ],
    pen: [
      'I can fly! It is the snow that does it, but do not tell the other penguins.',
      'If the snow falls up, then I am at the South Pole. I knew it.'
    ],
    bear: [
      'I stood on a snowflake. It was very polite about it.',
      'I brought socks for everybody. One each. That is all of my socks.'
    ],
    wal: [
      'Sixty years at sea, and I never saw weather with manners before.',
      'All hands on the lid! It is what I would have done. Good work, builder.'
    ]
  };
  // the neighbours, about as tall as he is. The bear is the exception
  const eye = (g, x, y, z) => g.color('#23262e').ball(x, y, z, 0.13, 6).ball(-x, y, z, 0.13, 6),
    WHO = {
      hog(g) {
        g.color('#6b4a2e').ball(0, 1.05, -0.15, 1.05, 10);
        for (let i = 0; i < 9; i++)
          inside(g, [T3(0, 1.1, -0.2), RY(i * 2.4), RX(-0.5 - (i % 3) * 0.45)], () =>
            g.color(i % 2 ? '#4a3220' : '#8a5a33').cyl(0, 0.8, 0, 0.2, 0, 0.7, 5, false)
          );
        g.color('#e8c49a').ball(0, 0.95, 0.7, 0.6, 8);
        g.color('#23262e').ball(0, 1, 1.32, 0.14, 6);
        eye(g, 0.26, 1.25, 1.18);
        g.color('red').cyl(0, 0.35, 0.2, 0.85, 0.85, 0.35, 10);
      },
      owl(g) {
        g.color('#8a6f9e').ball(0, 1.3, 0, 1, 10, 1.3);
        g.color('#efe3f7').ball(0, 1.05, 0.35, 0.74, 8, 1.2);
        for (const s of [-1, 1]) {
          g.color('#ffffff').ball(s * 0.4, 2.1, 0.72, 0.36, 8);
          g.color('#6f5583')
            .ball(s * 0.98, 1.2, 0, 0.4, 6, 2)
            .solid(
              [
                [s * 0.7 - 0.2, 2.3, 0],
                [s * 0.7 + 0.2, 2.3, 0],
                [s * 0.7, 2.3, 0.4],
                [s * 0.85, 3, 0.1]
              ],
              [
                [0, 1, 2],
                [0, 3, 1],
                [1, 3, 2],
                [2, 3, 0]
              ]
            );
        }
        eye(g, 0.4, 2.1, 1.06);
        g.color('gold').cyl(0, 1.75, 0.95, 0.16, 0.01, 0.3, 6);
      },
      pen(g) {
        g.color('#23262e').ball(0, 1.25, 0, 0.92, 10, 1.35);
        g.color('#ffffff').ball(0, 1.1, 0.25, 0.76, 8, 1.3);
        for (const s of [-1, 1]) {
          inside(g, [T3(s * 0.85, 1.9, 0), RZ(s * 0.5)], () => g.color('#23262e').box(0, -1.3, 0, 0.2, 1.3, 0.6));
          g.color('orange').box(s * 0.4, 0, 0.4, 0.5, 0.16, 0.8);
        }
        g.color('#ffffff');
        eye(g, 0.28, 2, 0.82);
        g.color('orange').box(0, 1.65, 0.95, 0.34, 0.2, 0.55);
        g.color('red').cyl(0, 1.35, 0.05, 0.92, 0.88, 0.3, 10).box(0.4, 0.7, 0.95, 0.34, 0.8, 0.14);
      },
      bear(g) {
        g.color('#f7f9ff').ball(0, 2, 0, 1.75, 10, 1.15);
        g.ball(0, 4.3, 0.3, 1.15, 10);
        for (const s of [-1, 1]) {
          g.ball(s * 0.85, 5.2, 0.1, 0.36, 6)
            .ball(s * 1.6, 2.4, 0.5, 0.6, 6, 1.7)
            .ball(s * 0.8, 0.5, 0.7, 0.72, 6);
        }
        g.color('#dfe6f2').ball(0, 4, 1.25, 0.5, 8);
        g.color('#23262e').ball(0, 4.2, 1.7, 0.2, 6);
        eye(g, 0.42, 4.65, 1.28);
        g.color('#1f7f4c').cyl(0, 3.15, 0.1, 1.3, 1.2, 0.45, 12);
      },
      wal(g) {
        g.color('#8f6a5a').ball(0, 1.3, 0, 1.35, 10);
        g.ball(0, 2.5, 0.4, 0.95, 10);
        g.color('#c9a893').ball(0.32, 2.25, 1.15, 0.42, 8).ball(-0.32, 2.25, 1.15, 0.42, 8);
        g.color('#ffffff');
        for (const s of [-1, 1]) {
          g.cyl(s * 0.32, 1.1, 1.3, 0.04, 0.14, 1, 6);
        }
        g.color('#8f6a5a').box(1.35, 0.3, 0.6, 1, 0.25, 0.6).box(-1.35, 0.3, 0.6, 1, 0.25, 0.6);
        eye(g, 0.38, 2.95, 1.18);
        g.color('#2566c8').cyl(0, 3.3, 0.3, 0.78, 0.85, 0.4, 10);
        g.color('gold').ball(0, 3.55, 1.05, 0.16, 6);
      }
    };
  const gift = (g, s, h) => {
      g.color('#d3262c').box(0, 0, 0, s, h, s);
      g.color('gold')
        .box(0, 0, 0, s * 0.2, h + 0.01, s + 0.04)
        .box(0, 0, 0, s + 0.04, h + 0.01, s * 0.2);
    },
    bow = (g, k) => {
      g.color('gold');
      for (const s of [-1, 1])
        g.solid(
          [
            [0, 0, -0.2],
            [0, 0, 0.2],
            [s * 1.1, 0.75, 0.32],
            [s * 1.1, 0.75, -0.32],
            [s * 1.2, 0.1, 0]
          ].map(v => v.map(q => q * k)),
          s > 0
            ? [
                [0, 3, 2, 1],
                [0, 4, 3],
                [1, 2, 4],
                [0, 1, 4],
                [3, 4, 2]
              ]
            : [
                [1, 2, 3, 0],
                [3, 4, 0],
                [4, 2, 1],
                [4, 1, 0],
                [2, 4, 3]
              ]
        );
      g.ball(0, 0.1 * k, 0, 0.28 * k, 6);
    };
  const flake = (g, r, h) => {
    g.color('#e8f6ff');
    for (let i = 0; i < 6; i++)
      inside(g, [RY((i * Math.PI) / 3)], () => {
        g.box(0, 0, r * 0.5, r * 0.3, h, r);
        for (const s of [-1, 1]) inside(g, [T3(0, 0, r * 0.62), RY(s * 0.9)], () => g.box(0, 0, r * 0.19, r * 0.16, h, r * 0.38));
      });
    g.color('#a9d8f7').cyl(0, -0.02, 0, r * 0.42, r * 0.42, h + 0.06, 6);
  };
  // the big snowflakes sail once round the workshop, slowly where he can step over from the lid
  const LAP = 66,
    TOP = 14,
    lane = u => {
      const a = u * 6.2832 - 0.55 * Math.sin(u * 6.2832);
      return [Math.sin(a) * 41, TOP - 0.75 + 5 * (1 - Math.cos(a)), 5.6 + Math.cos(a) * 41];
    };
  const grown = q => q.glide('grow', q.did('square') ? 1 : 0, 1.8),
    party = q => q.glide('party', q.done ? 1 : 0, 5),
    up = () => (did('square') ? STAGE : did('door') ? H[home()].by : did('dry') ? (S().v.sled ? SLED : STOVE) : SORT);
  // where somebody who lives here stands: at his door when he has just been given the parcel, then in the square
  const spot = (k, q) => {
    const n = Object.keys(H).indexOf(k),
      a = -1.9 + n * 0.95;
    return q.did('square')
      ? [Math.sin(a) * 9.2, -0.1, 54 + Math.cos(a) * 9.2, Math.atan2(-Math.sin(a), -Math.cos(a))]
      : [...H[k].by.map((v, i) => (i === 1 ? v : v + (H[k].step[i] - V.out(k, 0, 0, H[k].d)[i]))), H[k].r];
  };
  // little lights: snow, lamps and the strings over the square all come out of one batch
  let B1 = null;
  const free = () => {
    if (B1) {
      main3.remove(B1.o);
      B1.free();
    }
    B1 = null;
  };
  SHAPE.sleighmote = g => {
    g.noEdge = true;
    g.color('#ffffff').ball(0, 0, 0, 0.54, 4);
    g.noEdge = false;
  };
  const bulbs = [];
  {
    const P = V.POLES,
      n = P.length;
    for (let i = 0; i < n; i++) {
      const a = P[i],
        b = P[(i + 1) % n];
      for (let j = 1; j < 5; j++) {
        const k = j / 5;
        bulbs.push([lerp(a[0], b[0], k), 7 - 1.5 * Math.sin(k * Math.PI), lerp(a[1], b[1], k)]);
      }
    }
  }
  let rs = 3;
  const rr = () => (rs = (rs * 16807) % 2147483647) / 2147483647,
    DRIFT = Array.from({ length: 110 }, () => [rr() * 128 - 64, rr() * 30, rr() * 128 - 64, rr() * 6, 0.13 + rr() * 0.14]),
    ID = new THREE.Quaternion();
  const give = (q, k) => {
    RUN.carry = null;
    const c = q.P.parcel;
    if (k === home()) {
      q.S.v.in = 1;
      c.at.set(...H[k].by);
      c.r = 0;
      q.keep();
      return;
    }
    SND.nope();
    from(k, WRONG[k]);
    q.S.v.sled = 1;
    q.keep();
    c.at.set(...SLED);
    c.r = 0.4;
    q.puff(...door(k), 10);
    q.T += 20;
    q.count.miss = (q.count.miss || 0) + 1;
    setTimeout(() => {
      if (QUEST.on === q.on && SET.id === 'santaworkshop' && QUEST.step && QUEST.step.id === 'door')
        RUN.tell(`Wrong house, no harm done. The parcel is back on the sledge in the square. So far: ${notes()}.`);
    }, 3800);
  };
  {
    const around = RUN.around;
    RUN.around = function () {
      const a = around.call(this);
      if (SET.id !== 'santaworkshop' || this.carry !== 'parcel' || !QUEST.on || !QUEST.step || QUEST.step.id !== 'door') return a;
      for (const k in H) if (QUEST.near(door(k), 3, 2.4)) return { label: 'Deliver', fn: () => give(QUEST, k) };
      return a;
    };
    // ice is slippery, and the toboggan run runs by itself
    const step = RUN.step;
    RUN.step = function (dt) {
      if (SET.id !== 'santaworkshop' || !QUEST.on) return step.call(this, dt);
      const v = this.v,
        p = this.p,
        x = v.x,
        z = v.z;
      step.call(this, dt);
      if (this.air || this.ride || this.lift || this.onBeast) return;
      const s = p.y > 0.1 && V.slide(p.x, p.y, p.z);
      if (s) {
        const k = 1 - Math.exp(-dt * 3.4);
        v.x = lerp(x, s[0] * 21 + (v.x - x) * 4, k);
        v.z = lerp(z, s[1] * 21 + (v.z - z) * 4, k);
        if (NOW - (this.svilT || -9) > 0.45) {
          this.svilT = NOW;
          SND.sleighwind(Math.min(1, Math.hypot(v.x, v.z) / 18));
        }
      } else if (p.y < 0.3 && V.ice(p.x, p.z)) {
        v.x = lerp(x, v.x, 0.17);
        v.z = lerp(z, v.z, 0.17);
      }
    };
  }
  {
    const end = QUEST.end;
    QUEST.end = function () {
      free();
      return end.call(this);
    };
  }
  return {
    name: 'Snow that falls up',
    lock: 'One parcel did not get delivered. Nobody can read why.',
    nudge:
      'Four small rings and one more under your name. That means the workshop is hiding something. The sorting machine at the end of the toy line has been coughing all morning.',
    trophy(g) {
      g.color('#dbe6f5').cyl(0, 0, 0, 0.98, 0.9, 0.22, 16);
      inside(g, [T3(0, 0.22, 0)], () => gift(g, 1.15, 0.8));
      inside(g, [T3(0.1, 1.45, 0), RZ(-0.22)], () => {
        gift(g, 1.3, 0.24);
        inside(g, [T3(0, 0.24, 0)], () => bow(g, 0.4));
      });
      inside(g, [T3(0, 2.55, 0), RX(Math.PI / 2)], () => flake(g, 0.55, 0.1));
      for (const [x, y, z] of [
        [0.4, 1.2, 0.3],
        [-0.35, 1.32, -0.2],
        [-0.75, 1.9, 0.2],
        [0.75, 2.1, -0.1]
      ])
        g.color('#ffffff').ball(x, y, z, 0.09, 6);
    },
    gears: {
      why: '22 gold cogs belong on the big lamp wheel in the square. It lights every lamp in the village. Hang them back up, and it might even take requests.',
      rack: i => {
        const n = i < 8 ? 8 : 14,
          r = i < 8 ? 1.75 : 3.5,
          a = ((i < 8 ? i : i - 8) / n) * 6.2832;
        return [V.RACK[0] - Math.sin(a) * r, V.RACK[1] + Math.cos(a) * r, V.RACK[2] - 0.55, Math.PI, 0.78];
      },
      marks: [
        [
          5,
          'Five cogs on the lamp wheel, and it has started to think. Whenever somebody tells you something about the parcel, the lamps go out at every house it cannot be.'
        ],
        [12, 'Twelve cogs. The strings of lights over the square are awake now. They are humming. I have asked them to stop.']
      ],
      all: 'All 22 cogs are back, and the lamp wheel runs. Watch the lights: they go round the whole village now. That is not a fault. That is dancing.'
    },
    still(g) {
      const [x, y, z] = V.RACK;
      g.at(x, 0, z);
      for (const s of [-1, 1])
        inside(g, [T3(s * 2.6, -0.3, 0.5), RZ(s * 0.16)], () => g.color('#a9713c').box(0, 0, 0, 0.8, y + 0.6, 0.8));
      inside(g, [T3(0, y, 0), RX(-Math.PI / 2)], () => {
        g.color('#2b3a67').cyl(0, -0.1, 0, 4.7, 4.7, 0.5, 24);
        g.color('gold').cyl(0, 0.3, 0, 4.4, 4.4, 0.06, 24);
        g.color('#1a2752').cyl(0, 0.34, 0, 4.1, 4.1, 0.05, 24);
      });
      g.at();
      // the board with everything he has been told, and the little sledge beside the stage
      g.at(...V.BOARD, -2.6);
      g.color('#a9713c').box(-1.6, 0, 0, 0.35, 4, 0.35).box(1.6, 0, 0, 0.35, 4, 0.35).box(0, 3.7, 0, 4, 0.35, 0.4);
      g.color('#24493a').box(0, 1.2, 0, 3.2, 2.5, 0.2);
      g.edge = [1, 1, 1];
      for (let i = 0; i < 3; i++)
        for (const s of [-1, 1]) {
          g.line([-1.2, 3.1 - i * 0.7, s * 0.13], [-0.8, 3.1 - i * 0.7, s * 0.13]);
          g.line([-0.5, 3.1 - i * 0.7, s * 0.13], [1.2 - i * 0.3, 3.1 - i * 0.7, s * 0.13]);
        }
      g.edge = null;
      g.at();
      g.at(SLED[0], 0.3, SLED[2], 0.4);
      g.color('red').box(-0.7, 0, 0, 0.2, 0.3, 2.8).box(0.7, 0, 0, 0.2, 0.3, 2.8);
      g.at();
    },
    parts: {
      parcel: {
        get at() {
          return up();
        },
        mid: 0.9,
        hide: q => q.did('square'),
        draw(g) {
          gift(g, 1.5, 1.3);
          inside(g, [T3(0, 1.3, 0)], () => bow(g, 0.55));
          inside(g, [T3(0.78, 0.9, 0.2), RZ(-0.2)], () => g.color('#f6ead0').box(0, -0.5, 0, 0.06, 0.6, 0.9));
        }
      },
      box: {
        at: STAGE,
        hide: q => !q.did('square'),
        solid(g) {
          g.box(0, 0, 0, 7, 2.6, 7);
          g.box(0, 0, -4.6, 2.6, 1.7, 2.2);
        },
        draw(g) {
          gift(g, 7, 2.6);
          g.color('#a9d8f7').box(0, 2.45, 0, 6.4, 0.2, 6.4);
          g.color('teal').box(0, 0, -4.6, 2.6, 1.7, 2.2);
          g.color('white').box(0, 0, -4.6, 0.5, 1.72, 2.24);
        },
        pose(m, q) {
          const k = lerp(0.2, 1, back(grown(q)));
          m.multiply(new THREE.Matrix4().makeScale(k, k, k));
        }
      },
      lid: {
        at: STAGE,
        hide: q => !q.did('square'),
        solid(g) {
          g.box(0, 2.6, 0, 7.6, 0.9, 7.6);
        },
        draw(g) {
          inside(g, [T3(0, 2.6, 0)], () => {
            gift(g, 7.6, 0.9);
            for (const [x, z] of [
              [-2.9, -2.9],
              [2.9, -2.9],
              [-2.9, 2.9],
              [2.9, 2.9]
            ])
              inside(g, [T3(x, 0.9, z)], () => bow(g, 0.7));
          });
        },
        pose(m, q) {
          const k = lerp(0.2, 1, back(grown(q)));
          m.multiply(T3(0, q.high || 0, 0)).multiply(new THREE.Matrix4().makeScale(k, k, k));
        }
      },
      open: {
        at: [0, 0, 0],
        hide: q => !q.did('door'),
        draw(g) {
          g.color('#ffe9b0').box(0, 0.1, 0.28, 2.2, 3, 0.12);
          inside(g, [T3(-1.1, 0.1, 0.3), RY(-1.9)], () => {
            g.color('#ffffff').box(1.1, 0, 0, 2.2, 3, 0.2);
            g.color('#1f7f4c').cyl(1.1, 1.5, 0.1, 0.01, 0.01, 0.01, 3);
          });
          g.color('#fff3cf').solid(
            [
              [-1.1, 0.13, 0.4],
              [1.1, 0.13, 0.4],
              [1.9, 0.13, 3],
              [-1.9, 0.13, 3]
            ],
            [[3, 2, 1, 0]]
          );
        },
        pose(m) {
          const k = home(),
            a = V.out(k, 0, 0, H[k].d);
          m.makeRotationY(H[k].r).setPosition(...a);
        }
      },
      ...Object.fromEntries(
        Object.keys(H).map(k => [
          k,
          {
            at: [0, 0, 0],
            hide: q => !(q.done || (q.did('door') && k === home())),
            draw: WHO[k],
            pose(m, q) {
              const [x, y, z, r] = spot(k, q),
                t = NOW * 3.4 + H[k].n,
                n = q.done ? Math.abs(Math.sin(t)) * 0.5 : Math.abs(Math.sin(t * 0.5)) * 0.08;
              m.makeRotationY(r + (q.done ? Math.sin(t * 0.5) * 0.4 : 0)).setPosition(x, y + n, z);
            }
          }
        ])
      ),
      ...Object.fromEntries(
        [0, 1, 2].map(i => [
          'f' + i,
          {
            at: [0, 0, 0],
            hide: q => !q.done || q.glide('fl', q.done ? 1 : 0, 3) < 0.2,
            solid(g) {
              g.cyl(0, 0, 0, 3.6, 3.6, 0.7, 12);
            },
            draw(g) {
              flake(g, 3.9, 0.7);
            },
            pose(m, q) {
              const [x, y, z] = lane(((q.air0 || 0) / LAP + i / 3) % 1),
                k = q.glide('fl', q.done ? 1 : 0, 3);
              m.makeRotationY(NOW * 0.12 + i).setPosition(x, y - 26 * (1 - k), z);
            }
          }
        ])
      )
    },
    steps: [
      {
        id: 'dry',
        kind: 'carry',
        part: 'parcel',
        to: STOVE,
        r: 3.4,
        up: 2.4,
        lift: 'Pick up',
        label: 'Dry it',
        who: ['sleighrosette', 'sleighspindle', 'sleighclaus'],
        took: 'One parcel, very damp. Something has dripped on the label, and I am not looking at Melvin. The stove would dry it.',
        say: 'Dry, and still no name. It only says: the house with, and then a smudge. Three people here saw it before it got wet. Ask around.',
        hints: [
          {
            sleighrosette:
              'I counted the parcels twice. There is one more than there should be. It is sulking by the sorting machine.',
            sleighspindle:
              'The sorting machine spat one out this morning. It has never done that before. I think it was embarrassed.',
            sleighclaus: 'My list says we are finished. My eyes say there is a wet parcel on the floor back there.'
          },
          {
            sleighrosette: 'You cannot read a wet label. I once dried one on a reindeer. I would use the stove.',
            sleighspindle: 'It spat it out because the label is wet. Machines are like cats that way. Something warm would help.',
            sleighclaus: 'Wet things go by the stove in my house. It is the black one in the corner, next to the clock.'
          },
          {
            all: 'Go into the workshop by the little green door. Pick up the red parcel by the toy line at the back, and carry it to the black stove in the corner.'
          }
        ]
      },
      {
        id: 'ask',
        kind: 'when',
        hold: 4.5,
        /* first he reads what the third one said */ test: () => heard() === 7,
        glint: () =>
          ask()
            .map(i => B.figOf(holder(i)))
            .filter(Boolean)
            .map(l => [l.x, l.y + 4.2, l.z]),
        get who() {
          const w = [0, 1, 2].filter(i => !((heard() >> i) & 1)).map(holder);
          return w.length > 1 ? w : [0, 1, 2].map(holder);
        },
        get say() {
          return `So: ${notes()}. That leaves one house. The parcel is by the stove.`;
        },
        get hints() {
          const L = ask().map(i => FIGS[holder(i)]);
          const l = L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || 'Nobody';
          return [
            { all: 'I heard about that parcel. Everybody seems to remember one thing about it, and nobody remembers two.' },
            { all: `Ask ${l}. Go up close and press Ask.` },
            { all: `You still need to ask ${l}. Whatever they tell you goes on the green board in the square.` }
          ];
        }
      },
      {
        id: 'door',
        kind: 'when',
        hold: 0.1,
        test: q => q.S.v.in === 1,
        glint: q =>
          RUN.carry
            ? Object.keys(H).map(k => [door(k)[0], door(k)[1] + 2, door(k)[2]])
            : [[q.P.parcel.at.x, q.P.parcel.at.y + 1, q.P.parcel.at.z]],
        who: ['sleighsanta', 'sleighvesper', 'sleighmelvin'],
        done: q => {
          SND.gate();
          const k = home();
          q.puff(...door(k), 30);
        },
        get say() {
          return `${NAME[home()]}: ${RIGHT[home()]}`;
        },
        get hints() {
          return [
            {
              sleighsanta: 'Five houses, five front doors. I would walk round once and look at all of them before I knocked.',
              sleighvesper: 'From the air it is easy. There is a wood, a hill, a lake, a stream and a square. One house each.',
              sleighmelvin:
                'Knock on a door and they will tell you who they are. They will also tell you other things. You cannot stop them.'
            },
            { all: `What we know: ${notes()}. Cross out every house that does not fit.` },
            { all: `I think it is ${WHERE[home()]}. Take the parcel there, go up to the door, and press Deliver.` }
          ];
        }
      },
      {
        id: 'square',
        kind: 'carry',
        part: 'parcel',
        to: STAGE,
        r: 6.8,
        up: 2.4,
        lift: 'Pick up',
        label: 'Put down',
        who: ['sleighclaus', 'sleighsanta', 'sleighoats'],
        done: q => {
          SND.swoosh();
          SND.motor(0.03, 200);
          setTimeout(() => {
            SND.motor(0);
            SND.thud();
          }, 1700);
          RUN.lift = { to: [0, -0.05, 43.4], from: RUN.p.toArray(), t: 0, d: 0.9, up: 3.4 };
          RUN.h = 0;
          q.puff(...STAGE, 40, ['#fff', RED, GOLD], 300);
        },
        say: 'It is bigger on the outside now. That is new. There is a small present beside it, just right as a step. I believe somebody has to stand on the lid.',
        hints: [
          { all: 'For everybody, in the square. I have put my good scarf on, and I do not even know what it is yet.' },
          { all: 'Take the parcel to the round stage in the square, where the poles with the lights are.' },
          {
            all: 'Pick up the parcel outside the door. Carry it to the round stone stage in front of the workshop, and put it down in the middle.'
          }
        ]
      },
      {
        id: 'lid',
        kind: 'when',
        hold: 0.7,
        test: q => q.aboard === 'lid' && grown(q) >= 1,
        glint: () => [[STAGE[0], 5, STAGE[2]]],
        who: ['sleighvesper', 'sleighspindle', 'sleighrosette'],
        done: q => {
          SND.sleighbells();
          setTimeout(() => SND.sleighbells(), 700);
          q.high0 = NOW;
        },
        say: 'It is snow. It falls up. I have been an engineer for a very long time, and I have no drawing for this. Hold on.',
        hints: [
          { all: 'That is a very large present for a very small label.' },
          { all: 'Presents open at the top. This one seems to want somebody on it first.' },
          { all: 'Hop on the small teal present next to the big one, then up onto the red lid. Stand still for a moment.' }
        ]
      }
    ],
    chat: {
      sleighsanta: [
        'That snowman out there is Melvin’s big brother. The head is not finished thinking yet.',
        'I tried the toboggan run once. They had to move the lake.',
        'People ask what I do on the twenty-sixth. I look for my other boot.'
      ],
      sleighclaus: [
        'Somebody has been sprinkling icing sugar on the hills. I know who. She left the sieve.',
        'I run a clean workshop, a tidy list and a very untidy husband.',
        'If the ice is slippery, that is the ice doing its job.'
      ],
      sleighvesper: [
        'I logged a flying fish yesterday. It was a mitten. I have corrected the log.',
        'Weather today: snow. Tomorrow: more of the same, but further along.',
        'The owl on the hill files complaints about our bells. In triplicate. On both sides.'
      ],
      sleighspindle: [
        'I built a machine that finds lost mittens. It has found nine left ones and a badger.',
        'The toboggan run is ice on top and mathematics underneath.',
        'I put one screw in every toy that does nothing. It keeps people guessing.'
      ],
      sleighrosette: [
        'I can wrap a bell so that it does not ring. Then I shake it, to see it be surprised.',
        'Nobody has ever wrapped a snowflake. I am on my fourth try.',
        'Blue ribbon for Mondays. It is not a rule. It just feels like a Monday.'
      ],
      sleighoats: [
        'Pocket slid across the lake this morning. On purpose, he says. Backwards, I say.',
        'Reindeer have hollow hair. It holds the warm in, like a very small duvet for every hair.',
        'I have been told that I smell of hay. I took it as a compliment.'
      ],
      sleighmelvin: [
        'My brother will be eleven metres tall. In brick metres. That is nearly up to a knee.',
        'I like ice. It is snow that has made up its mind.',
        'I once saw the sun. We nodded. We kept it short.'
      ]
    },
    banter: [
      [
        ['sleighsanta', 'Have you seen my other glove, Vesper?'],
        ['sleighvesper', 'It is on the runway, sir. We have been using it as a windsock.']
      ],
      [
        ['sleighspindle', 'What rhymes with ribbon?'],
        ['sleighrosette', 'Nothing. That is why we do not write songs about it.'],
        ['sleighspindle', 'I had nine verses.']
      ],
      [
        ['sleighclaus', 'Rosette, is there glitter on the floor?'],
        ['sleighrosette', 'Define floor.']
      ],
      [
        ['sleighmelvin', 'Is it warm in there?'],
        ['sleighsanta', 'Lovely and warm.'],
        ['sleighmelvin', 'I am so sorry to hear that.']
      ]
    ],
    again: [-9.5, -0.1, 45],
    far: q => (/^(lid|f\d)$/.test(q.aboard || '') && RUN.p.y > 5 ? 6 : 0),
    begin(q) {
      const v = q.S.v;
      if (!((v.case | 0) > 0 && (v.case | 0) <= CASES.length)) v.case = num() + 1;
      v.heard = q.did('ask') ? 7 : q.did('dry') ? heard() : 0;
      if (q.did('door')) v.in = 1;
      else delete v.in;
      q.P.parcel.at.set(...up());
      q.high = 0;
      q.air0 = 0;
      q.dusk = null;
      free();
      B1 = new Batch({ key: 'sleighmote', t: 'sleighmote', a: [], c: 'white' }, DRIFT.length + 48, {
        uLA: 0,
        uFog: V3(1, 0.83, 0.46)
      });
      B1.o.lines.visible = false;
      main3.add(B1.o); /* its far away color is lamp light, so one batch does snow and lamps */
    },
    restart(q) {
      q.S.v.case = num() + 1;
      q.S.v.heard = 0;
      q.high = 0;
      q.P.parcel.at.set(...SORT);
      q.keep();
    },
    // what the one button can do out here besides
    acts(q, p) {
      const L = [],
        s = q.step;
      if (RUN.ride) return L;
      if (s && s.id === 'ask')
        for (const i of ask()) {
          const k = holder(i),
            l = B.figOf(k);
          if (l && l !== RUN.me && Math.hypot(l.x - p.x, l.z - p.z) < 3.6 && Math.abs(l.y - p.y) < 3)
            L.push({
              at: [p.x, p.y, p.z],
              label: 'Ask',
              fn: () => {
                q.S.v.heard = heard() | (1 << i);
                q.T = 0;
                q.keep();
                q.bubble(l, `${LEAD[k]} ${FACT[kase()[i + 1]][1]}`);
                SND.relay(3 - ask().length);
                buzz(12);
                if (ask().length)
                  RUN.tell(
                    `On the board: ${notes()}. ${ask().length > 1 ? 'Two more people know something.' : 'One more person knows something.'}`
                  );
              }
            });
        }
      if (s && s.id === 'door' && !RUN.carry) {
        const a = q.P.parcel.at;
        L.push({
          at: a.toArray(),
          r: 2.2,
          label: 'Pick up',
          fn: () => {
            RUN.carry = 'parcel';
            SND.lift();
            buzz(10);
            if (!q.count.took) {
              q.count.took = 1;
              RUN.tell(`One house fits all three: ${notes()}.`);
            }
          }
        });
      }
      if (!(q.did('door') && !q.did('square')))
        for (const k in H)
          if (!(q.did('door') && k === home()))
            L.push({
              at: door(k),
              r: 2.6,
              label: 'Knock',
              fn: () => {
                const n = (q.count['k' + k] = (q.count['k' + k] || 0) + 1);
                SND.brick(0.7, 0.8);
                setTimeout(() => SND.brick(0.7, 0.8), 160);
                from(k, q.done ? 'Nobody in. I am in the square, like everybody else.' : KNOCK[k][(n - 1) % 3]);
              }
            });
      if (q.did('square'))
        for (const k in H) {
          if (!q.done && k !== home()) continue;
          const [x, y, z] = spot(k, q);
          L.push({
            at: [x, y, z],
            r: 2.8,
            label: 'Talk',
            fn: () => {
              const n = (q.count['t' + k] = (q.count['t' + k] || 0) + 1);
              from(k, q.done ? AFTER[k][(n - 1) % 2] : 'I do not know what it is either. Up you go. I will hold your hat.');
            }
          });
        }
      L.push({
        at: V.BOARD,
        r: 2.4,
        label: 'Read board',
        fn: () => {
          SND.link();
          RUN.tell(
            q.done
              ? 'Somebody has drawn a very happy snowflake on the board.'
              : !q.did('dry')
                ? 'The board is empty. It has the look of a board that is waiting for something.'
                : known().length
                  ? `On the board: ${notes()}.`
                  : 'It says: parcel, no name. Three people know something. Below that is a drawing of a duck.'
          );
        }
      });
      return L;
    },
    frame(q, dt) {
      const k = party(q),
        t = NOW,
        five = q.gears(5) && !q.did('door'),
        twelve = q.gears(12),
        all = q.gears(22);
      {
        const A = AREA.santaworkshop,
          m = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
        if (q.dusk !== k) {
          q.dusk = k;
          A.sky[0] = m('#121c5c', '#070d33');
          A.sky[1] = m('#c08fd2', '#4d3f9e');
          A.fog = m('#9c8fd2', '#5a4fae');
          A.sky[2] = 0.1 + 0.9 * k;
        }
      }
      // the lid goes up with him and waits up there. When nobody is on it any more it comes down again
      const on = q.aboard === 'lid';
      if (q.did('lid')) {
        q.away0 = on ? 0 : (q.away0 || 0) + dt;
        const to = on ? TOP - 3.9 : q.away0 > 2.5 ? 0 : q.high;
        const v = (q.lidV = lerp(q.lidV || 0, clamp((to - q.high) * 1.2, -3.2, 3.2), 1 - Math.exp(-dt * 3)));
        q.high = Math.max(0, q.high + v * dt);
        /* nobody gets squashed under it */ if (
          v < 0 &&
          !on &&
          Math.abs(RUN.p.x) < 4.4 &&
          Math.abs(RUN.p.z - 54) < 4.4 &&
          RUN.p.y < q.high + 3 &&
          RUN.p.y + 3 > q.high + 2.5
        )
          q.high -= v * dt;
      } else q.high = 0;
      if (q.done) q.air0 += dt;
      // everybody falls softly from now on
      if (q.done && !RUN.ride && !RUN.lift && RUN.air > 0.1) {
        RUN.v.y += 11 * dt;
        if (RUN.v.y < -7) RUN.v.y = -7;
      }
      if (!B1) return;
      const b = B1,
        f = b,
        dance = d => 0.55 + 0.45 * Math.sin(t * 3 - d * 0.22);
      b.begin();
      q.fall = (q.fall || 0) + dt * lerp(-1.7, 3.4, k);
      for (const [x, y, z, a, s] of DRIFT) {
        const h = (((y + q.fall * (0.7 + s * 2)) % 30) + 30) % 30;
        f.add(
          x + Math.sin(t * 0.6 + a) * 1.4,
          h - 0.2,
          z + Math.cos(t * 0.5 + a) * 1.4,
          s * (1 + k * 0.7) * Math.min(1, h * 0.5, (30 - h) * 0.5),
          ID,
          0,
          0.3 + k * 0.5
        );
      }
      for (const [x, z] of V.LAMPS) {
        const d = Math.hypot(x, z - 54),
          g = q.done || all ? dance(d) : 0.8;
        b.add(x, AREAS_H(x, z) + 5, z, 0.95, ID, g, 0);
      }
      for (const h in H) {
        const lit = !five || can(h),
          o = V.out(h, 0, 3.4, H[h].d + 0.55);
        b.add(o[0], o[1], o[2], lit ? 0.8 : 0.4, ID, lit ? (q.done ? dance(H[h].n * 9) : 1) : 0, 0);
      }
      bulbs.forEach(([x, y, z], i) => {
        const l = q.done || twelve;
        b.add(x, y, z, l ? 0.75 : 0.45, ID, l ? (q.done || all ? dance(i * 4) : 0.85) : 0.12, 0);
      });
      b.end();
    }
  };
  function AREAS_H(x, z) {
    const c = (QUEST.svil = QUEST.svil || {}),
      k = x + ',' + z;
    return c[k] ?? (c[k] = RUN.w ? RUN.w.floor(x + 0.9, z, 30, true) : 0);
  }
})();
