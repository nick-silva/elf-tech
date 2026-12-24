/* ===== the train station: the valley it stands in, and the train that has been on the board for forty years ===== */
const RVAL = (() => {
  // where everything out here is
  const BEND = 52,
    LAP = BEND * 6.2832,
    STOP = 10.4,
    ALL = LAP * 2,
    AWAY = -92; // the night train goes twice round the valley and comes back to where it started
  const PORTAL = (() => {
    const a = -20 / BEND,
      c = Math.cos(a),
      s = Math.sin(a);
    return { h: Math.atan2(-s, c), at: k => [c * BEND + s * k, s * BEND - c * k] };
  })();
  // s: how far along. Below zero it is still coming out of the mountain
  const high = s => {
    const a = clamp((s - 16) / (ALL - 36));
    return 27 * (a < 0.5 ? ease(a * 2) : 1 - ease(a * 2 - 1));
  };
  const line = s => {
    if (s < -20) {
      const [x, z] = PORTAL.at(-20 - s);
      return [x, 0, z, PORTAL.h];
    }
    const a = s / BEND;
    return [Math.cos(a) * BEND, high(s), Math.sin(a) * BEND, Math.atan2(-Math.sin(a), Math.cos(a))];
  };
  const TWO = [46.2, 1.1, 1.5],
    CLOCK = [-41, -0.1, 46],
    SIG = [55, 6.4, 55],
    POINTS = [-9, -0.1, -61],
    INN = [-55, 59],
    HUT = [-27, -0.1, -61],
    HOOK = [47.4, 1.1, 9.4],
    BOARD = [43.7, 1.1, -5];
  return { BEND, LAP, STOP, ALL, AWAY, PORTAL, line, TWO, CLOCK, SIG, POINTS, INN, HUT, HOOK, BOARD, HOLE: PORTAL.at(41) };
})();

AREA.trainstation = (() => {
  const V = RVAL,
    near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w),
    bx = (g, c, x, y, z, w, h, d) => g.color(c).box(x, y, z, w, h, d),
    ROCK = '#7d8798',
    DARK = '#646e80',
    RED2 = '#b8402f',
    WOOD = '#8a5a34',
    PLANK = '#b98746',
    WARM = '#ffd98a';
  const cone = (x, z, a, b, r, h, k = 1) => {
    const d = Math.hypot(x - a, z - b) / r;
    return d < 1 ? h * Math.pow(1 - d, k) : 0;
  };
  const FLAT = [
    [-52, 54, 19, 7],
    [-9, -63, 9, 5],
    [-27, -62, 7, 5],
    [61, 24, 6, 5],
    [-64, -6, 6, 30],
    [55, 55, 0, 1],
    [31, -54, 5, 3],
    [61, -30, 6, 5]
  ];
  const height = (x, z) => {
    const r = Math.hypot(x, z),
      m = Math.max(Math.abs(x), Math.abs(z)),
      o = ease((r - 59) / 9),
      n = 2.6 + 1.8 * Math.sin(x * 0.14 + 2) * Math.cos(z * 0.12) + Math.sin((x + z) * 0.2),
      rim = ease((m - 67) / 6);
    let f = 0;
    for (const q of FLAT) f = Math.max(f, near(x, z, ...q));
    f = Math.max(f, (1 - ease((Math.abs(x + 64) - 6) / 5)) * (1 - ease((Math.abs(z) - 35) / 5)));
    let y = lerp(o * n * (1 - f), 1.5, rim);
    const w = 1 + 0.13 * Math.sin(x * 0.9) * Math.cos(z * 0.8);
    y = Math.max(y, cone(x, z, -57, -57, 26, 24, 1.15) * w, cone(x, z, 39, -73, 17, 25, 0.62) * w * ease((-z - 57) / 5));
    return Math.max(y, 6.5 * near(x, z, 55, 55, 5, 13));
  };
  const fir = (g, k) => {
    const c = (y, a, b, h, q) => g.color(q).cyl(0, y * k, 0, a * k, b * k, h * k, 6, false);
    c(-0.6, 1.7, 1.15, 2.4, '#1d5a4a');
    c(1.7, 1.45, 0.86, 2.2, '#256b57');
    c(3.8, 1.1, 0.64, 1.8, '#2f7d66');
    c(5.5, 0.78, 0, 2.7, '#e6f1f4');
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
  const rails = (g, pts, rust) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        h = Math.atan2(b[0] - a[0], b[1] - a[1]),
        n = Math.round(l / 2.2);
      inside(g, [T3((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2), RY(h)], () => {
        g.color(rust ? '#8d5a3c' : '#5b6577');
        for (const s of [-1, 1]) g.box(s * 1.25, 0, 0, 0.3, 0.34, l + 0.3);
        g.color(WOOD);
        for (let j = 0; j < n; j++) g.box(0, -0.06, -l / 2 + ((j + 0.5) * l) / n, 3.5, 0.18, 0.7);
      });
    }
  };
  return {
    hills: true,
    lines: 0.35,
    sky: ['#0f2f5c', '#9ad0cf', 0.15, 0],
    fog: '#86b3bf',
    near: 64,
    far: 185,
    bench: { sky: ['#143a72', '#93c4c6', 0.12], fog: '#7fa9b8', mat: '#e4eef0', shadow: [0.1, 0.2, 0.3] },
    cogs: [
      [-57, 25.4, -57],
      [-65, 10.7, -16],
      [55, 14.9, 59.1],
      [-55, 13.6, 59],
      [-33, 8, -38.6],
      [V.HOLE[0], 9.5, V.HOLE[1]],
      [-28, 1.4, -62.4],
      [-68, 6.1, 44]
    ],
    clues: {
      0: 'The cog on the summit: walk. That is the whole secret of mountains. Slowly on the painted side, slowly on the side I still have to paint.',
      1: 'The cog on the old viaduct: get up at the end with the fallen stones, and jump the gap in the middle. The trains did, for a while.',
      2: 'The cog on the signal: there are steps up the back of the mast, left and right in turn. They are further apart than I remember drawing them.',
      3: 'The cog on the roof of the inn: there is a crate behind it, and a lean-to next to the crate. Crate, lean-to, roof. Double jumps.',
      4: 'The cog on my paint pot: the lid is leaning against it. Walk up the lid.',
      5: 'The cog over the tunnel mouth: go up the stones on one side, biggest at the bottom.',
      7: 'The cog on the smallest house in the village: there is a woodpile behind it.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) => {
          const m = Math.hypot(x + 57, z + 57);
          if (m < 25 && y > 1.6) return x - z > 6 ? '#efe6d6' : y > 15 ? '#f4f8fb' : s > 0.3 ? ROCK : DARK;
          if (y > 13) return '#f4f8fb';
          if (Math.hypot(x - 39, z + 73) < 18 && y > 2) return s > 0.4 ? DARK : ROCK;
          return s > 0.16 ? '#8fb0a4' : ['#b3cdbd', '#aac6b5', '#bcd3c6', '#a5c1b1'][Math.abs(Math.round(x * 4.7 + z * 2.9)) % 4];
        },
        { n: 28, tray: '#6b4a30' }
      );
      // patches of snow that did not get the message, and a path from the station to everything
      g.noEdge = true;
      for (const [x, z, r] of [
        [-33, 12, 4],
        [30, -26, 3.6],
        [32, 40, 4.4],
        [-16, 40, 3.4],
        [-34, -18, 4],
        [14, -42, 3.6],
        [-24, -40, 3],
        [38, 22, 3]
      ])
        g.color('#eef5f6').cyl(x, -0.3, z, r, r, 0.23, 9);
      g.noEdge = false;
      g.edge = hex('#7f9c8d');
      const T = [
        [
          [27, 4],
          [36, 3],
          [43, 2]
        ],
        [
          [-6, 28],
          [-20, 36],
          [-38, 44]
        ],
        [
          [24, 28],
          [36, 38],
          [44, 45]
        ],
        [
          [0, -28],
          [-4, -42],
          [-9, -57]
        ]
      ];
      for (const P of T)
        for (let i = 0; i < P.length - 1; i++) {
          const [a, b] = [P[i], P[i + 1]],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            nx = (-(b[1] - a[1]) / l) * 0.9,
            nz = ((b[0] - a[0]) / l) * 0.9,
            n = Math.ceil(l / 2);
          for (let j = 0; j < n; j += 2)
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
      const P = V.PORTAL;
      // platform two, under forty years of weather
      L.put(46.2, 1.5, g => {
        bx(g, '#8f98a8', 0, -0.3, 0, 6.2, 1.3, 22);
        bx(g, '#c7ced8', 0, 1, 0, 6.2, 0.2, 22);
        bx(g, '#e8d9a8', 2.7, 1.16, 0, 0.4, 0.06, 22);
        bx(g, '#8f98a8', -4, -0.3, 1.5, 2, 0.9, 5);
        for (const [x, z, r] of [
          [-1.4, 7.6, 1.5],
          [0.8, -8.6, 1.7]
        ])
          g.color('#f4f8fb').cyl(x, 1.1, z, r, r * 0.7, 0.22, 8);
        // a big brick two on a post
        inside(g, [T3(-2.4, 0, 9), RY(Math.PI / 2)], () => {
          bx(g, WOOD, 0, 1.2, 0, 0.4, 5.4, 0.4);
          bx(g, '#1d2c52', 0, 6.4, 0, 3.4, 3.8, 0.4);
          for (const [x, y, w, h] of [
            [0, 2.9, 1.7, 0.4],
            [0.65, 2, 0.4, 1],
            [0, 1.65, 1.7, 0.4],
            [-0.65, 0.9, 0.4, 0.8],
            [0, 0.55, 1.7, 0.4]
          ])
            for (const s of [-1, 1]) bx(g, '#f4f8fb', s * x, 6.4 + y, s * 0.24, w, h, 0.1);
        });
        bx(g, WOOD, 1.2, 1.2, 8.4, 0.35, 3.6, 0.35);
        bx(g, WOOD, 1.2, 4.6, 7.9, 0.3, 0.3, 1.4);
      });
      // the old line: three ways out of one, and only one of them goes into the mountain
      L.put(
        -9,
        -63.5,
        g => {
          rails(
            g,
            [
              [-16, 0],
              [0, 0]
            ],
            1
          );
          rails(
            g,
            [
              [0, 0],
              [7, 0],
              [20, 1.6]
            ],
            0
          );
          rails(
            g,
            [
              [0, 0],
              [7, 3.6],
              [11, 4]
            ],
            1
          );
          rails(
            g,
            [
              [0, 0],
              [8, -4.2]
            ],
            1
          );
          bx(g, RED2, 12, 0, 4.1, 0.6, 2, 3.4);
          bx(g, '#f4f8fb', 12, 1, 4.1, 0.66, 0.5, 3.44);
          g.color('#6fb3c9').cyl(9.6, -0.3, -5.6, 2.2, 2.2, 0.36, 10);
        },
        { y: -0.1 }
      );
      // the pointsman's hut
      L.put(-27, -61, g => {
        bx(g, WOOD, 0, 0, -3, 7.4, 4.2, 0.5);
        for (const s of [-1, 1]) bx(g, WOOD, s * 3.5, 0, -0.6, 0.5, 4.2, 5.2);
        roof(g, RED2, 4.4, 3.8, 4.4, 1.6, 0, -0.6);
        bx(g, PLANK, 2, 0, -2, 1.6, 1.6, 1.4);
        bx(g, PLANK, 0, 0, 3, 2.6, 0.5, 1.4);
      });
      // the mountain has a door
      L.put(
        ...V.HOLE,
        g => {
          const S = '#a9b2c0';
          for (const s of [-1, 1]) {
            bx(g, S, s * 3.7, -0.3, 0, 2, 6.4, 3.4);
            bx(g, '#8f98a8', s * 5.9, -0.3, 0.4, 2.6, 4.2, 3.4);
            bx(g, S, s * 8, -0.3, 0.8, 2.4, 2.1, 3.4);
          }
          bx(g, S, 0, 6, 0, 9.6, 2, 3.4);
          bx(g, '#c7ced8', 0, 7.7, 0, 10.4, 0.5, 4);
          bx(g, '#0c1222', 0, -0.2, 0.2, 5.6, 6.3, 0.3);
          g.color(RED2).ball(0, 7, 1.7, 0.5, 6);
        },
        { r: P.h, y: -0.1 }
      );
      // the village: an inn, a clock and three small houses
      L.put(
        ...V.INN,
        g => {
          bx(g, '#e9dcc0', 0, 0, 0, 13, 8.6, 7);
          bx(g, WOOD, 0, 4.2, 0, 13.3, 0.4, 7.3);
          for (const s of [-1, 1]) bx(g, WOOD, s * 6.4, 0, 0, 0.5, 8.6, 7.3);
          roof(g, '#4d5f86', 7.6, 4.6, 8.7, 3.6);
          for (const [i, c] of ['#b8402f', '#2f7d66', '#3d6db0', '#2f7d66', '#3d6db0', '#b8402f'].entries()) {
            const x = ((i % 3) - 1) * 4.1,
              y = i < 3 ? 5.2 : 1;
            bx(g, '#f4f8fb', x, y, 3.5, 2, 2.4, 0.2);
            bx(g, '#2c3f63', x, y + 0.25, 3.56, 1.5, 1.9, 0.2);
            for (const s of [-1, 1]) bx(g, c, x + s * 1.45, y, 3.6, 0.8, 2.4, 0.2);
          }
          bx(g, '#b0705a', 8.2, 0, 0.6, 3, 2, 3);
          g.color('#b0705a').cyl(8.2, 2, 0.6, 1.2, 0.5, 1, 8);
          bx(g, PLANK, 5, 0, -5.6, 5.4, 4.6, 3.6);
          bx(g, '#4d5f86', 5, 4.6, -5.6, 6, 0.4, 4.2);
          bx(g, PLANK, 0, 0, -6.2, 2.6, 2.2, 2.6);
          bx(g, '#b0705a', -3.6, 10.6, 0.4, 1.5, 3, 1.5);
        },
        { r: 2.45, y: -0.1 }
      );
      L.put(
        -68,
        44,
        g => {
          bx(g, '#d9c3a0', 0, 0, 0, 5, 3, 5);
          roof(g, RED2, 3.2, 3.2, 3.1, 1.6);
          bx(g, '#2c3f63', 0, 0, 2.5, 1.4, 2.2, 0.14);
          bx(g, WARM, 1.7, 1.2, 2.5, 0.8, 0.9, 0.14);
          bx(g, WOOD, 3.6, 0, -0.6, 1.8, 1.7, 3);
        },
        { r: 1.9, y: -0.1 }
      );
      L.put(
        -37,
        66,
        g => {
          bx(g, '#dfe5ea', 0, 0, 0, 7, 4, 5.4);
          roof(g, '#2f7d66', 4.2, 3.4, 4.1, 2.6);
          bx(g, RED2, 0, 0, 2.75, 1.7, 2.8, 0.16);
          for (const s of [-1, 1]) bx(g, WARM, s * 2.3, 1.4, 2.72, 1.1, 1.2, 0.14);
        },
        { r: 3.1 }
      );
      L.put(
        -67,
        66,
        g => {
          bx(g, '#d9c3a0', 0, 0, 0, 5, 4.6, 5);
          roof(g, '#4d5f86', 3.2, 3.2, 4.7, 2.4);
          bx(g, WARM, 0, 1.4, 2.5, 1.2, 1.4, 0.14);
        },
        { r: 2.4 }
      );
      L.put(
        V.CLOCK[0],
        V.CLOCK[2],
        g => {
          bx(g, '#8f98a8', 0, -0.2, 0, 4.4, 0.7, 4.4);
          bx(g, '#1d2c52', 0, 0.5, 0, 1, 5.6, 1);
          inside(g, [T3(0, 8, 0), RX(Math.PI / 2)], () => {
            g.color('#1d2c52').cyl(0, -0.5, 0, 2.7, 2.7, 1, 20);
            g.color('#fff6dc').cyl(0, 0.5, 0, 2.35, 2.35, 0.06, 20);
            g.color('#23262e');
            for (let i = 0; i < 12; i++)
              inside(g, [RY(i * 0.5236)], () => g.box(0, 0.55, 1.95, i % 3 ? 0.14 : 0.26, 0.05, i % 3 ? 0.3 : 0.55));
          });
          bx(g, 'gold', 0, 10.6, 0, 0.5, 1, 0.5);
          bx(g, '#5b6577', 0, 0.5, 1.1, 0.3, 1.5, 0.3);
          g.color(RED2).ball(0, 2.2, 1.1, 0.3, 6);
        },
        { r: 2.5, y: -0.1 }
      );
      // the signal on its hill, with rungs up the back
      L.put(
        V.SIG[0],
        V.SIG[2] + 5,
        g => {
          bx(g, '#8f98a8', 0, -1.6, 0, 4.4, 1.8, 4.4);
          bx(g, '#f4f8fb', 0, 0, 0, 0.8, 11, 0.8);
          bx(g, RED2, 0, 0, 0, 0.86, 1.2, 0.86);
          for (let i = 0; i < 3; i++) bx(g, i % 2 ? WOOD : PLANK, (i - 1) * 2.7, -1.6, 2.4, 2.7, 3.3 + i * 1.75, 2.6);
          bx(g, PLANK, 0, 6.8, -0.9, 4.4, 0.4, 2.6);
        },
        { y: 6.4 }
      );
      L.put(
        V.SIG[0],
        V.SIG[2] - 1.2,
        g => {
          bx(g, '#5b6577', 0, 0, 0, 1.6, 0.5, 1);
          bx(g, '#5b6577', 0, 0.5, 0, 0.3, 1.4, 0.3);
          g.color(RED2).ball(0, 2, 0, 0.32, 6);
        },
        { y: 6.4 }
      );
      // the old viaduct. One arch has gone home
      L.put(
        -65,
        -5,
        g => {
          const S = '#a2a4ae',
            D = '#8d909c';
          for (const [i, z] of [-30, -20, -10, 0, 10, 20, 30].entries()) {
            bx(g, i % 2 ? S : D, 0, -0.6, z, 4.2, 8.6, 2.6);
          }
          for (const z of [-25, -15, 5, 15, 25]) {
            bx(g, S, 0, 8, z, 4.4, 1.2, 12);
            for (const s of [-1, 1])
              g.color(D).solid(
                [
                  [-2, 5.4, z + s * 3.8],
                  [2, 5.4, z + s * 3.8],
                  [2, 8, z + s * 3.8],
                  [-2, 8, z + s * 3.8],
                  [-2, 8, z + s * 1.4],
                  [2, 8, z + s * 1.4]
                ],
                s > 0
                  ? [
                      [0, 1, 2, 3],
                      [0, 4, 5, 1],
                      [0, 3, 4],
                      [1, 5, 2]
                    ]
                  : [
                      [3, 2, 1, 0],
                      [1, 5, 4, 0],
                      [4, 3, 0],
                      [2, 5, 1]
                    ]
              );
          }
          bx(g, S, 0, 8, -9.6, 4.4, 1.2, 3.2);
          bx(g, S, 0, 8, -0.6, 4.4, 1.2, 4);
          for (const [x, y, z, w] of [
            [3.4, 0, 33, 3],
            [3.2, 0, 36, 3],
            [0, 0, 35.6, 3.4]
          ])
            bx(g, D, x, y, z, w, [2.2, 4.4, 6.6][[33, 36, 35.6].indexOf(z)], 3);
        },
        { y: -0.1 }
      );
      // the paint Juniper did half a mountain with
      L.put(
        -33,
        -38.6,
        g => {
          g.color('#c3ccd8').cyl(0, 0, 0, 3.6, 3.6, 6.6, 16);
          g.color('#3d6db0').cyl(0, 1.4, 0, 3.66, 3.66, 3.4, 16, false);
          g.color(ROCK).cyl(0, 6.6, 0, 3.2, 3.2, 0.1, 14);
          for (const a of [0.6, 2.2, 3.4]) g.color(ROCK).box(Math.sin(a) * 3.62, 3.4, Math.cos(a) * 3.62, 0.7, 3.2, 0.7);
          inside(g, [T3(7.9, 3, 0), RZ(-Math.atan2(6.4, 9))], () => {
            g.color('#c3ccd8').box(0, -0.2, 0, 11.2, 0.4, 5);
            g.color(ROCK).box(-1, 0.2, 0, 5, 0.05, 3.4);
          });
        },
        { y: -0.1 }
      );
      for (const [i, [x, z, k]] of [
        [-30, 26, 1],
        [-34, 32, 0.8],
        [-36, -8, 1.1],
        [-41, 4, 0.9],
        [-33, 2, 0.7],
        [30, -34, 1],
        [34, -28, 1.2],
        [36, 32, 0.9],
        [30, 46, 0.8],
        [66, 40, 1.1],
        [68, 12, 1.2],
        [64, -4, 1],
        [68, -20, 1.2],
        [60, -48, 1.1],
        [66, -60, 1],
        [12, -66, 1],
        [18, -70, 1.2],
        [4, -70, 0.9],
        [-20, 68, 1.1],
        [-8, 64, 1],
        [6, 68, 1.2],
        [20, 64, 0.9],
        [32, 66, 1.1],
        [-44, -30, 1],
        [-28, -70, 1.1],
        [68, 66, 1.1]
      ].entries())
        L.put(x, z, g => fir(g, k), { r: i * 1.7 });
      for (const [x, z, r, s] of [
        [60, 14, 0.3, 1.1],
        [-38, -24, 1, 0.9],
        [24, -62, 1.9, 1.2],
        [62, -40, 0.6, 1.3],
        [14, 62, 2.1, 0.9],
        [44, 66, 0.8, 1]
      ])
        L.put(
          x,
          z,
          g => {
            g.color(DARK).solid(
              [
                [-1.8, -0.6, -1.5],
                [1.5, -0.6, -1.8],
                [2, -0.6, 1.2],
                [-1.3, -0.6, 1.8],
                [-1, 1.7, -0.8],
                [0.8, 2.2, -0.8],
                [1, 1.4, 0.7],
                [-0.8, 1.3, 0.8]
              ].map(v => v.map(q => q * s)),
              SIX
            );
          },
          { r }
        );
    }
  };
})();

QUESTS.trainstation = (() => {
  const V = RVAL,
    { STOP, ALL, AWAY, line } = V,
    N = 8,
    MIN = -20; // the clock goes from 2:47 to 3:22, five minutes at a time
  // three different nights. The mountain never agrees with the station about the time
  const CASES = [
    {
      clk: 6,
      sig: 1,
      win: 1,
      time: 'The mountain line runs ten minutes behind us. So when it is 3:07 up there, it is later down here. You do the sum. I have done mine.',
      arms: 'For the night train? Top arm up, bottom arm down. My grandfather taught me that. He never saw it.',
      where: 'The lamp goes upstairs in the inn, behind the green shutters. That is how the driver finds the valley.'
    },
    {
      clk: 2,
      sig: 3,
      win: 5,
      time: 'The mountain clock is ten minutes ahead of ours. It has always been in a hurry. So 3:07 up there is earlier down here.',
      arms: 'For the night train? Bottom arm up, top arm down. It looks wrong. That is how you know.',
      where: 'The lamp goes downstairs in the inn, behind the red shutters. That is how the driver finds the valley.'
    },
    {
      clk: 5,
      sig: 2,
      win: 3,
      time: 'The mountain clock is five minutes slow. When it says 3:07, ours has already moved on by one mark.',
      arms: 'Both arms up. It looks like somebody who has just heard good news.',
      where: 'The lamp goes downstairs in the inn, behind the green shutters. That is how the driver finds the valley.'
    }
  ];
  const TRACK =
    'I have cleared those rails for years. Only the clean ones go into the mountain. One stops at a buffer, and one goes into a pond. Set the arrow for the clean ones.';
  const S = () => QUEST.S || { v: {}, won: 0 },
    num = () => {
      const n = S().v.case | 0;
      return n > 0 && n <= CASES.length ? n - 1 : (S().won | 0) % CASES.length;
    },
    kase = () => CASES[num()],
    goal = () => ({ clk: kase().clk, sig: kase().sig, pts: 0, win: kase().win });
  const CTRL = {
      clk: [V.CLOCK[0], 0.4, V.CLOCK[2]],
      sig: [V.SIG[0], 6.4, V.SIG[2] - 1.2],
      pts: [V.POINTS[0], -0.1, V.POINTS[2] + 2.4],
      win: null
    },
    WORD = { clk: 'Move hands', sig: 'Move arms', pts: 'Pull lever', win: 'Move lamp' };
  const RI = 2.45,
    innAt = (x, y, z) => [
      V.INN[0] + x * Math.cos(RI) + z * Math.sin(RI),
      y - 0.1,
      V.INN[1] - x * Math.sin(RI) + z * Math.cos(RI)
    ];
  CTRL.win = innAt(0, 0, 5.2);
  // who can help with what. If he is one of them himself, somebody else knows it as well
  const KNOW = { clk: 'railpinch', sig: 'railhob', pts: 'railfridge', win: 'railnettie' },
    SPARE = ['railgander', 'railbiscuit', 'railtilda'],
    EITHER = ['railnettie', ...SPARE],
    knows = k =>
      KNOW[k] === RUN.who ? SPARE.filter(w => w !== RUN.who) : k === 'win' ? EITHER.filter(w => w !== RUN.who) : [KNOW[k]],
    tells = k => (k === 'pts' ? TRACK : kase()[{ clk: 'time', sig: 'arms', win: 'where' }[k]]);
  const BITS = { clk: 1, sig: 2, pts: 4, win: 8 },
    NOTE = {
      clk: [
        'The clock is ten minutes ahead of the board',
        'The clock is ten minutes before the board',
        'The clock is five minutes after the board'
      ],
      sig: ['top arm up, bottom arm down', 'bottom arm up, top arm down', 'both arms up'],
      pts: ['arrow to the clean rails', 'arrow to the clean rails', 'arrow to the clean rails'],
      win: ['lamp upstairs, green shutters', 'lamp downstairs, red shutters', 'lamp downstairs, green shutters']
    };
  const heard = () => (S().v.heard | 0) & 15,
    right = k => QUEST.state(k) === goal()[k],
    open = () => Object.keys(BITS).filter(k => !right(k)),
    did = k => !!QUEST.S && QUEST.did(k);
  const list = L => (L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0] || ''),
    NAMED = {
      clk: 'the clock in the village',
      sig: 'the signal on the hill',
      pts: 'the points at the back',
      win: 'the lamp at the inn'
    };
  const LAMP = [
      [-0.4, 5.2],
      [0, 5.2],
      [0.4, 5.2]
    ],
    HANG = [V.HUT[0] + 2, 1.5, V.HUT[2] - 1.7];
  const star = (g, x, y, z, r) =>
    inside(g, [T3(x, y, z)], () => {
      for (let i = 0; i < 3; i++) inside(g, [RZ(i * 1.0472)], () => g.box(0, -r, 0, r * 0.3, r * 2, 0.08));
    });
  // one carriage of the night train, looking along +z
  const NIGHT = '#141d4a',
    PLUM = '#2b2a6b',
    LIT = '#ffe09a',
    bogie = (g, zs, r) => {
      for (const z of zs)
        for (const s of [-1, 1])
          inside(g, [T3(s * 1.45, r, z), RZ(Math.PI / 2)], () => {
            g.color('#0c1222').cyl(0, -0.18, 0, r, r, 0.36, 12);
            g.color('gold').cyl(0, s > 0 ? -0.22 : 0.18, 0, r * 0.4, r * 0.4, 0.05, 8);
          });
    };
  const ENGINE = g => {
    g.color('#0c1222').box(0, 0.7, 0, 2.6, 0.7, 8);
    g.color(NIGHT).box(0, 1.2, 0, 3.6, 0.3, 8.4);
    inside(g, [T3(0, 2.75, 1.1), RX(Math.PI / 2)], () => {
      g.color(PLUM).cyl(0, -2.6, 0, 1.35, 1.35, 5.4, 14);
      g.color('gold').cyl(0, -0.6, 0, 1.4, 1.4, 0.25, 14).cyl(0, 1.5, 0, 1.4, 1.4, 0.25, 14);
      g.color(NIGHT).cyl(0, 2.8, 0, 1.45, 1.2, 0.5, 14);
    });
    g.color('#0c1222').cyl(0, 3.9, 2.9, 0.45, 0.75, 1.6, 10);
    g.color('gold').cyl(0, 5.4, 2.9, 0.82, 0.82, 0.2, 10).ball(0, 4.1, 0.9, 0.55, 8);
    // the headlamp is a small moon
    g.color('#fff3c4').ball(0, 2.8, 4.5, 0.85, 12);
    g.color('#e8d28a').ball(0.3, 3.1, 5.15, 0.16, 6).ball(-0.25, 2.6, 5.25, 0.12, 6);
    g.color(NIGHT).box(0, 1.5, -2.9, 3.4, 1.7, 2.6);
    g.color(LIT).box(0, 1.6, -1.55, 2.6, 1.2, 0.1);
    for (const s of [-1, 1]) {
      g.color(NIGHT)
        .box(s * 1.5, 3.2, -1.8, 0.3, 1.8, 0.3)
        .box(s * 1.5, 3.2, -4, 0.3, 1.8, 0.3);
      g.color('gold').box(s * 1.72, 1.4, 1, 0.1, 0.16, 6);
      star(g.color('gold'), s * 1.78, 2.35, -2.9, 0.5);
    }
    g.color('gold').box(0, 5, -2.9, 3.9, 0.3, 3);
    g.color('#e0503a').solid(
      [
        [-1.7, 0.2, 4.2],
        [1.7, 0.2, 4.2],
        [0, 0.2, 5.6],
        [-1.5, 1.2, 4.2],
        [1.5, 1.2, 4.2],
        [0, 1.2, 4.8]
      ],
      [
        [0, 2, 1],
        [3, 4, 5],
        [0, 1, 4, 3],
        [1, 2, 5, 4],
        [2, 0, 3, 5]
      ]
    );
    bogie(g, [-2.6, -0.5, 1.6], 0.85);
  };
  const COACH = g => {
    g.color('#0c1222').box(0, 0.6, 0, 2.6, 0.5, 6.6);
    g.color('#8a5a34').box(0, 1.05, 0, 3.8, 0.25, 7.2);
    g.color(PLUM);
    const wall = (x, z, w, d) => g.color(PLUM).box(x, 1.2, z, w, 1.5, d);
    wall(1.8, 0, 0.25, 7.2);
    wall(-1.8, -2.5, 0.25, 2.2);
    wall(-1.8, 2.5, 0.25, 2.2);
    wall(0, 3.5, 3.8, 0.25);
    wall(0, -3.5, 3.8, 0.25);
    g.color('gold')
      .box(1.8, 2.7, 0, 0.35, 0.15, 7.3)
      .box(-1.8, 2.7, -2.5, 0.35, 0.15, 2.3)
      .box(-1.8, 2.7, 2.5, 0.35, 0.15, 2.3)
      .box(0, 2.7, 3.5, 3.9, 0.15, 0.35)
      .box(0, 2.7, -3.5, 3.9, 0.15, 0.35);
    g.color(LIT);
    for (const z of [-2.5, -0.8, 0.8, 2.5])
      g.box(1.95, 1.6, z, 0.06, 0.8, 1).box(-1.95, 1.6, Math.abs(z) > 2 ? z : 9, 0.06, Math.abs(z) > 2 ? 0.8 : 0.01, 1);
    g.color('#c9483a').box(0.9, 1.3, 2.7, 1.4, 0.6, 0.9).box(0.9, 1.3, -0.2, 1.4, 0.6, 0.9);
    for (const x of [-1.7, 1.7])
      for (const z of [-3.4, 3.4]) {
        g.color('gold').box(x, 2.8, z, 0.14, 1.9, 0.14);
        g.color(LIT).ball(x, 4.9, z, 0.28, 6);
      }
    bogie(g, [-2.2, 2.2], 0.6);
    // the conductor: a dormouse, awake at last
    inside(g, [T3(-0.7, 1.3, -2.7), RY(0.4)], () => {
      g.color('#b98b5e').ball(0, 0.75, 0, 0.62, 8, 1.2).ball(0, 1.75, 0.1, 0.5, 8);
      for (const s of [-1, 1]) {
        g.color('#8f6844').ball(s * 0.42, 2.15, 0, 0.26, 6);
        g.color('#23262e').ball(s * 0.18, 1.85, 0.54, 0.08, 5);
      }
      g.color('#1d2c52').cyl(0, 0.35, 0, 0.66, 0.6, 0.75, 8).cyl(0, 2.15, 0.05, 0.42, 0.46, 0.3, 8);
      g.color('gold').box(0, 2.2, 0.48, 0.3, 0.14, 0.06);
    });
  };
  const VAN = g => {
    g.color('#0c1222').box(0, 0.6, 0, 2.6, 0.5, 5.6);
    g.color('#8a5a34').box(0, 1.05, 0, 3.8, 0.25, 6.2);
    g.color(NIGHT).box(0, 1.3, 1.1, 3.4, 2.9, 3.6);
    g.color(LIT);
    for (const s of [-1, 1]) g.box(s * 1.72, 2.2, 1.1, 0.06, 1, 1.6);
    g.color('gold').box(0, 4.2, 1.1, 3.9, 0.25, 4.2);
    for (const s of [-1, 1]) g.color('gold').box(s * 1.75, 1.3, -1.9, 0.15, 1.4, 2.3);
    g.box(0, 1.3, -3, 3.6, 1.4, 0.15);
    g.color('#e0503a').ball(0, 3.2, -0.9, 0.35, 8);
    star(g.color('gold'), 0, 5.1, 1.1, 0.8);
    bogie(g, [-1.8, 1.8], 0.6);
  };
  const body = {
    eng(g) {
      g.box(0, 0.6, 0, 3.6, 0.9, 8.4);
      g.box(0, 1.5, 1.3, 2.7, 2.6, 5.4);
      g.box(0, 1.5, -2.9, 3.4, 3.8, 2.8);
    },
    coach(g) {
      g.box(0, 0.6, 0, 3.8, 0.7, 7.2);
      g.box(1.8, 1.3, 0, 0.25, 1.55, 7.2)
        .box(-1.8, 1.3, -2.5, 0.25, 1.55, 2.2)
        .box(-1.8, 1.3, 2.5, 0.25, 1.55, 2.2)
        .box(0, 1.3, 3.5, 3.8, 1.55, 0.25)
        .box(0, 1.3, -3.5, 3.8, 1.55, 0.25);
      g.box(0.9, 1.3, 2.7, 1.4, 0.6, 0.9).box(0.9, 1.3, -0.2, 1.4, 0.6, 0.9);
      g.box(-0.7, 1.3, -2.8, 1, 2.2, 1);
    },
    van(g) {
      g.box(0, 0.6, 0, 3.8, 0.7, 6.2);
      g.box(0, 1.3, 1.1, 3.5, 3.1, 3.7);
      for (const s of [-1, 1]) g.box(s * 1.75, 1.3, -1.9, 0.15, 1.4, 2.3);
      g.box(0, 1.3, -3, 3.6, 1.4, 0.15);
    }
  };
  const GAP = { eng: 0, coach: 8.4, van: 15.8 },
    car = (k, solid) => ({
      at: [0, 0, 0],
      hide: q => !q.out,
      solid: body[k],
      draw: solid,
      pose(m, q) {
        const [x, y, z, h] = line((q.s ?? AWAY) - GAP[k]);
        m.makeRotationY(h).setPosition(x, y + (q.v > 0.5 ? Math.sin(NOW * 13 + GAP[k]) * 0.015 : 0), z);
      }
    });
  // rails of its own: laid in front of the train out of nothing, and gone again behind it
  let R1 = null;
  const free = () => {
      if (R1) {
        main3.remove(R1.o);
        R1.free();
      }
      R1 = null;
    },
    Q4 = new THREE.Quaternion(),
    UP = V3(0, 1, 0);
  SHAPE.railtie = g => {
    g.noEdge = true;
    g.color('#ffe9a6').box(0, -0.2, 0, 3.4, 0.16, 0.6);
    g.color('#ffffff').box(-1.35, -0.06, 0, 0.22, 0.2, 2.3).box(1.35, -0.06, 0, 0.22, 0.2, 2.3);
    g.noEdge = false;
  };
  {
    const end = QUEST.end;
    QUEST.end = function () {
      free();
      return end.call(this);
    };
  }
  const STOPS = [
      'Next stop, Nearly There. Please mind the view.',
      'This is Tuesday. Change here for Wednesday.',
      'Next stop, Somewhere Else. It has moved since last time.',
      'We are now passing over the station. Do wave. They have waited longer than you.',
      'Next stop, Home, platform two. After that, all of it again.'
    ],
    CHAT = [
      'Forty years late. I overslept. I am a dormouse, it was always a risk.',
      'Your ticket, please. No? Good. We never printed any.',
      'The rails go wherever she thinks of. Try not to think of soup. We were in soup for a week.',
      'We have a quiet carriage. It is all of them.'
    ];
  return {
    name: 'The 3:07',
    lock: 'The board shows one more train. Nobody has ever seen it.',
    nudge:
      'Four small rings under your name. Mr. Pinch’s board has shown one last train for forty years: 3:07, platform two. I drew this station. I did not draw a platform two.',
    trophy(g) {
      g.color('#5b6577').cyl(0, 0, 0, 0.98, 0.9, 0.25, 16);
      inside(g, [T3(0, 0.25, 0), new THREE.Matrix4().makeScale(0.235, 0.235, 0.235), RY(-0.9), T3(0, 1.4, 0)], () => {
        g.off3 = true;
        for (const z of [-3, -1, 1, 3]) {
          g.color('#ffe9a6').box(0, -0.2, z, 3.4, 0.2, 0.7);
        }
        g.color('gold').box(-1.35, 0, 0, 0.25, 0.25, 8).box(1.35, 0, 0, 0.25, 0.25, 8);
        ENGINE(g);
      });
      inside(g, [T3(0.55, 2.25, -0.2)], () => {
        g.color('gold');
        star(g, 0, 0, 0, 0.3);
      });
    },
    gears: {
      why: '20 gold cogs fell out of the big board on platform two, which I did not know we had. Put them back, and it might tell you things that Mr. Pinch’s board won’t.',
      rack: i => [
        V.BOARD[0] + 0.55,
        V.BOARD[1] + 1.5 + Math.floor(i / 5) * 1.12,
        V.BOARD[2] + 2.3 - (i % 5) * 1.15,
        Math.PI / 2,
        0.68
      ],
      marks: [
        [
          5,
          'Five cogs in the big board, and it can count again. Whenever something out there is set right for the night train, a light stands over it. You can see it from anywhere.'
        ],
        [12, 'Twelve cogs. The board now lists a train to Nearly There, and one to Tuesday. I am not sure those are places.']
      ],
      all: 'All 20 cogs are in, and the big board runs. It says the night train has a new fireman. It is putting stars on the fire instead of coal. Watch the chimney.'
    },
    still(g) {
      // the big board, and the panel with four lamps: clock, signal, points, window
      g.at(...V.BOARD, Math.PI / 2);
      g.color('#8a5a34').box(-3.4, 0, 0, 0.4, 6.6, 0.4).box(3.4, 0, 0, 0.4, 6.6, 0.4);
      g.color('#1d2c52').box(0, 0.8, 0, 6.6, 5.4, 0.5);
      g.color('gold').box(0, 6.2, 0, 7.2, 0.3, 0.8);
      g.at();
      g.at(V.TWO[0] - 2.5, 1.1, V.TWO[2] + 2.3, Math.PI / 2);
      g.color('#5b6577').box(-2.7, 0, 0, 0.3, 3.2, 0.3).box(2.7, 0, 0, 0.3, 3.2, 0.3);
      g.color('#1d2c52').box(0, 1.6, 0, 6.4, 2.6, 0.4);
      for (let i = 0; i < 4; i++) {
        const x = (1.5 - i) * -1.5;
        g.color('#7c2b28').ball(x, 3.4, 0, 0.42, 8);
        g.color('#f4f8fb');
        if (i === 0) {
          g.box(x, 1.95, 0.22, 0.12, 0.6, 0.06).box(x + 0.2, 1.95, 0.22, 0.4, 0.12, 0.06);
        }
        if (i === 1) g.box(x - 0.1, 1.85, 0.22, 0.14, 0.9, 0.06).box(x + 0.2, 2.5, 0.22, 0.5, 0.16, 0.06);
        if (i === 2)
          g.box(x, 1.85, 0.22, 0.14, 0.9, 0.06).solid(
            [
              [x - 0.3, 2.5, 0.22],
              [x + 0.3, 2.5, 0.22],
              [x, 2.9, 0.22]
            ],
            [[0, 1, 2]]
          );
        if (i === 3)
          g.box(x, 1.85, 0.22, 0.8, 0.12, 0.06)
            .box(x, 2.65, 0.22, 0.8, 0.12, 0.06)
            .box(x - 0.34, 1.85, 0.22, 0.12, 0.9, 0.06)
            .box(x + 0.34, 1.85, 0.22, 0.12, 0.9, 0.06)
            .box(x, 1.85, 0.22, 0.1, 0.9, 0.06);
      }
      g.at();
      g.at(V.HOOK[0], 1.1, V.HOOK[2]);
      g.at();
    },
    parts: {
      clk: {
        at: CTRL.clk,
        states: N,
        start: 0,
        mid: 7.6,
        reach: 4.4,
        draw(g) {
          g.color('#23262e').box(0, -0.25, 0.72, 0.16, 2.15, 0.06);
        },
        pose(m, q, c) {
          hand(m, ((47 + 5 * c.n) / 60) * 6.2832, q, 'mh');
        }
      },
      hr: {
        at: CTRL.clk,
        draw(g) {
          g.color('#b8402f').box(0, -0.2, 0.66, 0.26, 1.4, 0.06);
          g.color('gold').cyl(0, 0, 0.6, 0.01, 0.01, 0.01, 3).ball(0, 0, 0.72, 0.2, 6);
        },
        pose(m, q) {
          hand(m, ((2 + (47 + 5 * q.state('clk')) / 60) / 12) * 6.2832, q, 'hh');
        }
      },
      sig: {
        at: CTRL.sig,
        states: 4,
        start: 0,
        mid: 1.6,
        reach: 2.8,
        draw: arm,
        pose(m, q, c) {
          lift(m, q, 'a1', c.n === 1 || c.n === 2, 16.2);
        }
      },
      arm2: {
        at: CTRL.sig,
        draw: arm,
        pose(m, q) {
          const n = q.state('sig');
          lift(m, q, 'a2', n === 3 || n === 2, 14);
        }
      },
      pts: {
        at: CTRL.pts,
        states: 3,
        start: 1,
        mid: 1.6,
        reach: 3,
        solid(g) {
          g.box(0, 0, 0, 1.2, 1.2, 1.2);
        },
        draw(g) {
          g.color('#5b6577').box(0, 0, 0, 1.2, 1.2, 1.2);
          g.color('gold').solid(
            [
              [-0.9, 1.3, -1.4],
              [0.9, 1.3, -1.4],
              [0.9, 1.3, 0.6],
              [1.7, 1.3, 0.6],
              [0, 1.3, 2.6],
              [-1.7, 1.3, 0.6],
              [-0.9, 1.3, 0.6],
              [-0.9, 1.6, -1.4],
              [0.9, 1.6, -1.4],
              [0.9, 1.6, 0.6],
              [1.7, 1.6, 0.6],
              [0, 1.6, 2.6],
              [-1.7, 1.6, 0.6],
              [-0.9, 1.6, 0.6]
            ].map(v => [v[0] * 0.62, v[1], v[2] * 0.62]),
            [
              [7, 13, 9, 8],
              [12, 11, 10],
              [0, 1, 8, 7],
              [1, 2, 9, 8],
              [2, 3, 10, 9],
              [3, 4, 11, 10],
              [4, 5, 12, 11],
              [5, 6, 13, 12],
              [6, 0, 7, 13]
            ]
          );
        },
        pose(m, q, c) {
          m.makeRotationY(turn(q, 'pt', [1.57, 0.95, 2.2][c.n])).setPosition(...CTRL.pts);
        }
      },
      win: {
        at: CTRL.win,
        states: 6,
        start: 4,
        mid: 2,
        reach: 4.6,
        draw(g) {
          g.color('#ffd98a').box(0, 0, 0, 1.5, 1.9, 0.12);
          g.color('#fff6dc').ball(0, 0.8, 0.2, 0.4, 8);
        },
        pose(m, q, c) {
          const n = c.n;
          m.makeRotationY(RI).setPosition(...innAt(((n % 3) - 1) * 4.1, n < 3 ? 5.45 : 1.25, 3.68));
        }
      },
      ...Object.fromEntries(
        ['clk', 'sig', 'pts', 'win'].map((k, i) => [
          'ok' + i,
          {
            at: [V.TWO[0] - 2.5, 4.5, V.TWO[2] + 2.3 - (1.5 - i) * -1.5],
            hide: q => !(q.done || q.did('set') || (q.did('two') && right(k))),
            draw(g) {
              g.color('#5fe08a').ball(0, 0, 0, 0.5, 8);
            }
          }
        ])
      ),
      lantern: {
        get at() {
          return did('light') ? V.HOOK : HANG;
        },
        mid: 0.8,
        draw(g) {
          g.color('#23262e').cyl(0, 0, 0, 0.5, 0.5, 0.14, 8).cyl(0, 1.05, 0, 0.5, 0.2, 0.3, 8);
          g.color('#ffe09a').cyl(0, 0.14, 0, 0.4, 0.4, 0.9, 8);
          g.color('gold').box(0, 1.35, 0, 0.5, 0.1, 0.1);
        },
        pose(m, q) {
          if (q.did('light')) m.setPosition(47.4, 4.2, 8.9);
        }
      },
      eng: car('eng', ENGINE),
      coach: car('coach', COACH),
      van: car('van', VAN)
    },
    steps: [
      {
        id: 'two',
        kind: 'stand',
        at: V.TWO,
        r: 4.4,
        up: 1.6,
        hold: 0.3,
        who: ['railpinch', 'railnettie'],
        done: () => SND.relay(2),
        say: 'Platform two. It is real. There is a panel here with four lamps, all red: a clock, a signal, points and a window. Something is still waiting for them.',
        hints: [
          {
            railpinch:
              'My board shows one last train. 3:07, platform two. I have announced it every day for forty years. Nobody has got on.',
            railnettie: 'I have sold one ticket for platform two. It was to myself. I still have it.'
          },
          {
            railpinch:
              'There is only platform one. There used to be a path on the right, over by the snow patches. I do not go there. I am on duty.',
            railnettie:
              'My gran said platform two is outside, on the other side of the tracks. I have only ever looked at the front of the station.'
          },
          {
            railpinch:
              'Stand at the front, facing the station. Go out to the right, past the last signal. Follow the marks on the ground, and climb onto the old platform.',
            railnettie:
              'Go round to the right side of the station and away from it. The big brick two is hard to miss, once you know.'
          }
        ]
      },
      {
        id: 'set',
        kind: 'turn',
        get goal() {
          return goal();
        },
        get label() {
          let b = 'Turn it',
            m = 9;
          for (const k in CTRL) {
            const d = Math.hypot(CTRL[k][0] - RUN.p.x, CTRL[k][2] - RUN.p.z);
            if (d < m) {
              m = d;
              b = WORD[k];
            }
          }
          return b;
        },
        hold: 0.8,
        get who() {
          const L = open().map(k => knows(k)[0]);
          return L.length > 1 ? L : [...L, 'railpinch', 'railhob'].filter((v, i, a) => a.indexOf(v) === i);
        },
        turned: (q, k) => {
          if (right(k) && !q.count['ok' + k]) {
            q.count['ok' + k] = 1;
          }
          if (k === 'clk') {
            const n = 47 + 5 * q.state('clk');
            RUN.tell(`The hands say ${n < 60 ? '2:' + n : '3:' + String(n - 60).padStart(2, '0')}. That is station time.`);
          }
          if (q.gears(5) && right(k)) SND.relay(5);
        },
        done: () => {
          SND.gong();
          setTimeout(() => SND.railtoot(0.35), 1500);
        },
        say: 'Four green lamps. And something just whistled, inside the mountain. Of course. It is a request stop. It only stops if somebody shows it a light.',
        get hints() {
          const L = open(),
            P = L.filter(k => !(heard() & BITS[k])).map(k => FIGS[knows(k)[0]]);
          return [
            {
              all: 'Four things have to be right at the same time. Everybody here remembers one of them. Nobody has ever put them together.'
            },
            {
              all: P.length
                ? `Go up to ${list(P)}, and press Ask. The panel on platform two remembers the answers.`
                : `What is still wrong: ${list(L.map(k => NAMED[k]))}.`
            },
            {
              all: `Still red: ${list(L.map(k => NAMED[k]))}. ${L.length ? 'For the first one: ' + NOTE[L[0]][num()] + '.' : ''}`
            }
          ];
        }
      },
      {
        id: 'light',
        kind: 'carry',
        part: 'lantern',
        to: V.HOOK,
        r: 6,
        up: 2.6,
        lift: 'Take lantern',
        label: 'Hang it up',
        who: ['railfridge', 'railbiscuit'],
        took: 'A platelayer’s lantern, and it is still burning. Somebody has been filling it up. For forty years. I would like to meet them.',
        say: 'It has seen the light. Stand back from the edge of platform two. Something is coming out of the mountain, and there are no rails.',
        done: q => {
          q.s = AWAY;
          q.v = 0;
          q.out = 1;
          setTimeout(() => SND.railtoot(0.7), 900);
        },
        hints: [
          { all: 'A request stop is a very polite thing. You wave a light, and the train says yes.' },
          {
            all: 'There used to be a lantern in the hut by the old points, behind the station. Nobody goes there. Something keeps it lit.'
          },
          {
            all: 'Take the lantern out of the hut with the red roof, by the points behind the station. Carry it to platform two, and hang it on the hook by the big two.'
          }
        ]
      },
      {
        id: 'aboard',
        kind: 'when',
        hold: 0.8,
        test: q => q.out && q.v < 0.1 && Math.abs(q.s - STOP) < 0.3 && (q.aboard === 'coach' || q.aboard === 'van'),
        glint: q => {
          const [x, y, z] = line(q.s - GAP.coach);
          return [[x, y + 3, z]];
        },
        who: ['railtilda', 'railpinch'],
        say: 'All aboard the 3:07. It brings its own rails, so please do not ask me where it goes. I have looked, and it goes up.',
        hints: [
          { all: 'I heard a whistle that is not one of ours. I know all of ours. We have one.' },
          { all: 'It is here. It is really here. It stands at platform two, and the middle carriage has a door.' },
          { all: 'Go to platform two, walk through the gap in the side of the middle carriage, and stand still for a moment.' }
        ]
      }
    ],
    chat: {
      railtilda: [
        'Someone has painted half of that mountain. I asked which half was finished. Nobody would say.',
        'I asked Dumpling if she was jealous of other trains. She let off steam for an hour.',
        'The viaduct is missing one arch. It was here on Monday.'
      ],
      railpinch: [
        'Please do not run. Please do not walk either. Please proceed.',
        'I have a whistle for trains and a whistle for geese. I have mixed them up once. It was a long day.',
        'The village clock and I do not speak. It knows what it did.'
      ],
      railbiscuit: [
        'I had a holiday once. I went to look at a different fire.',
        'The inn over there does a soup so thick that you have to sign for it.',
        'You can fry an egg on a shovel. You can fry the next one on the same shovel. That is all I know about cooking.'
      ],
      railnettie: [
        'A return ticket costs the same as two singles, but it feels more hopeful.',
        'Somebody asked me for a ticket to the top of the mountain. I sold them a pair of socks.',
        'I collect the little round bits from my punch. I have one million. They live in a bath.'
      ],
      railhob: [
        'Red means stop. Green means go. White means it has snowed on the signal.',
        'From up here I can see a pond with half a railway in it.',
        'There is a second signal, on the hill by the village road. We are not related, but we nod.'
      ],
      railfridge: [
        'There are fish under that ice. They look up at me. I look down at them. It is a sort of television.',
        'I tried to hibernate. I kept thinking of things to shovel.',
        'The paint pot is not food. I have a grey tongue now.'
      ],
      railgander: [
        'I sent a postcard ahead to say that I am coming. It is behind me somewhere.',
        'I only ever travel with hand luggage. I do not have hands. You see the problem.',
        'That mountain is very well brought up. It has stayed exactly where it was put.'
      ]
    },
    banter: [
      [
        ['railpinch', 'Miss Nettie, is this your sandwich on my timetable?'],
        ['railnettie', 'It is a bookmark, Mr. Pinch.']
      ],
      [
        ['railtilda', 'More coal, Biscuit?'],
        ['railbiscuit', 'One more. She likes the round ones.'],
        ['railtilda', 'She does like the round ones.']
      ],
      [
        ['railgander', 'Is this seat taken?'],
        ['railnettie', 'That is a suitcase, my lady. It is yours.']
      ],
      [
        ['railgander', 'My good man, when is the next train?'],
        ['railpinch', 'It is behind you, madam.'],
        ['railgander', 'How rude of it.']
      ]
    ],
    again: [37.5, -0.1, -4],
    far: q => (/^(eng|coach|van)$/.test(q.aboard || '') && q.v > 1 ? 7 : 0),
    begin(q) {
      const v = q.S.v;
      if (!((v.case | 0) > 0 && (v.case | 0) <= CASES.length)) v.case = num() + 1;
      v.heard = heard();
      q.turnR = {};
      if (q.did('set')) {
        const G = goal();
        for (const k in G) q.P[k].n = v[k] = G[k];
      }
      q.P.lantern.at.set(...(q.did('light') ? V.HOOK : HANG));
      q.out = q.did('light') ? 1 : 0;
      q.s = STOP;
      q.v = 0;
      q.dusk = null;
      q.stopN = 0;
      free();
      R1 = new Batch({ key: 'railtie', t: 'railtie', a: [], c: 'white' }, 30, { uLA: 0, uFog: V3(1, 0.87, 0.5) });
      R1.o.lines.visible = false;
      main3.add(R1.o);
    },
    restart(q) {
      q.S.v.case = num() + 1;
      q.S.v.heard = 0;
      q.out = 0;
      q.s = AWAY;
      q.v = 0;
      q.P.lantern.at.set(...HANG);
      q.keep();
    },
    acts(q, p) {
      const L = [],
        s = q.step;
      if (RUN.ride) return L;
      if (s && s.id === 'set') {
        for (const l of B.loose) {
          if (!l.fig || l === RUN.me || Math.hypot(l.x - p.x, l.z - p.z) > 3.6 || Math.abs(l.y - p.y) > 3) continue;
          const k = Object.keys(BITS).find(k => !(heard() & BITS[k]) && knows(k).includes(l.fig));
          if (k)
            L.push({
              at: [p.x, p.y, p.z],
              label: 'Ask',
              fn: () => {
                q.S.v.heard = heard() | BITS[k];
                q.T = 0;
                q.keep();
                q.bubble(l, tells(k));
                SND.relay([1, 2, 4, 8].filter(b => heard() & b).length);
                buzz(12);
              }
            });
        }
      }
      if (q.did('two') && !q.out)
        L.push({
          at: [V.TWO[0] - 1.4, 1.1, V.TWO[2] + 2.3],
          r: 2,
          label: 'Read panel',
          fn: () => {
            SND.link();
            const K = Object.keys(BITS),
              known = K.filter(k => heard() & BITS[k]);
            RUN.tell(
              !open().length
                ? 'Four green lamps. It hums a little.'
                : known.length
                  ? `The board says 3:07. ${known
                      .map(k => NOTE[k][num()])
                      .map((t, i) => (i ? t : t[0].toUpperCase() + t.slice(1)))
                      .join('; ')}.`
                  : `Night train 3:07. ${FIGS[knows('clk')[0]]} knows about the clock, ${FIGS[knows('sig')[0]]} the signal, ${FIGS[knows('pts')[0]]} the points and ${FIGS[knows('win')[0]]} the lamp.`
            );
          }
        });
      if (q.done && q.out && q.aboard === 'coach') {
        const c = q.P.coach.M,
          w = V3(-0.7, 1.3, -2.7).applyMatrix4(c);
        L.push({
          at: w.toArray(),
          r: 3.4,
          label: 'Talk',
          fn: () => {
            SND.who('railbiscuit');
            q.said2 = ((q.said2 ?? -1) + 1) % CHAT.length;
            RUN.tell('The conductor: ' + CHAT[q.said2]);
          }
        });
      }
      if (q.done && !q.aboard && Math.abs(q.s - STOP) > 20 && q.s < ALL - 80)
        L.push({
          at: V.HOOK,
          r: 3.4,
          label: 'Call train',
          fn: () => {
            q.s = ALL - 78;
            q.v = 12;
            SND.railtoot(0.6);
            RUN.tell('It heard you. It is already on its way down.');
          }
        });
      return L;
    },
    frame(q, dt) {
      const k = q.glide('night', q.out ? 1 : 0, 6),
        A = AREA.trainstation,
        m = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
      if (q.dusk !== k) {
        q.dusk = k;
        A.sky[0] = m('#0f2f5c', '#060b2a');
        A.sky[1] = m('#9ad0cf', '#33589a');
        A.fog = m('#86b3bf', '#33558f');
        A.sky[2] = 0.15 + 0.75 * k;
      }
      // whoever knows something waits on the platform, and does not go for a ride just now
      if (q.step && q.step.id === 'set')
        for (const c in BITS)
          if (!(heard() & BITS[c])) {
            const l = B.figOf(knows(c)[0]);
            if (l) l.railT = NOW + 5;
          }
      // with five cogs in the board, a light stands over whatever is right
      if (q.step && q.step.id === 'set' && q.gears(5))
        for (const c in CTRL)
          if (right(c)) {
            const a = CTRL[c];
            q.beam([a[0], a[1] + (c === 'clk' ? 11 : 3), a[2]], [a[0], a[1] + 40, a[2]], 0.7);
          }
      if (!R1) return;
      R1.begin();
      if (q.out) {
        const on = q.aboard === 'coach' || q.aboard === 'van' || q.aboard === 'eng',
          p = RUN.p,
          here = Math.abs(q.s - STOP) < 0.05 && q.v < 0.05;
        let want = 12.5;
        if (q.s < STOP) want = Math.min(13, Math.sqrt(2 * 3 * Math.max(0, STOP - q.s)) + 0.15);
        else if (here) {
          q.wait = on && q.done ? (q.wait || 0) + dt : 0;
          want = q.wait > 1.6 ? 12.5 : 0;
          if (want && q.wait < 5) {
            q.wait = 9;
            SND.railtoot(0.8);
            q.told3 = 0;
          }
        } else if (q.s > ALL - 60) want = Math.min(12.5, Math.sqrt(2 * 2.6 * Math.max(0, ALL + STOP - q.s)) + 0.15);
        // it never runs into anybody
        if (!on && !here && p.y < 40)
          for (let d = 5; d < 9 + q.v; d += 1.5) {
            const [x, y, z] = line(q.s + d);
            if (Math.hypot(x - p.x, z - p.z) < 2.6 && p.y > y - 3 && p.y < y + 4) {
              want = 0;
              if (NOW - (q.saidW || -99) > 9) {
                q.saidW = NOW;
                SND.railtoot(0.4);
                RUN.tell(
                  'The night train is waiting for you to step aside. It has waited for forty years, so there is no hurry.'
                );
              }
              break;
            }
          }
        q.v = q.v + clamp(want - q.v, -7 * dt, 3.2 * dt);
        if (q.v < 0) q.v = 0;
        const s0 = q.s;
        q.s += q.v * dt;
        if (s0 < STOP && q.s >= STOP - 0.02) {
          q.s = STOP;
          q.v = 0;
          SND.gate();
        }
        if (q.s >= ALL + STOP - 0.02) {
          q.s = STOP;
          q.v = 0;
          q.wait = -5;
          SND.gate();
          if (on) RUN.tell('Platform two. Stay aboard, and it goes round again. It has a lot of time to catch up.');
        }
        // what the conductor calls out on the way
        if (on && q.done) {
          const n = Math.floor(((q.s - 60) / (ALL - 60)) * STOPS.length);
          if (q.s > 60 && n !== q.told3 - 1 && n < STOPS.length) {
            q.told3 = n + 1;
            RUN.tell('The conductor: ' + STOPS[n]);
          }
        }
        q.ph = (q.ph || 0) + (q.v * dt) / 2.6;
        const far = clamp(1.2 - Math.hypot(p.x - q.P.eng.M.elements[12], p.z - q.P.eng.M.elements[14]) / 60);
        if (q.ph > 1) {
          q.ph %= 1;
          if (far > 0 && q.v > 0.5) SND.railchuff(0.3 * far, 6);
          const e = V3(0, 5.8, 2.9).applyMatrix4(q.P.eng.M);
          q.puff(
            e.x,
            e.y,
            e.z,
            q.gears(20) ? 14 : 5,
            q.gears(20) ? ['#fff', GOLD, '#ffe9a6'] : ['#cfd8f0', '#fff'],
            q.gears(20) ? 170 : 70
          );
        }
        const base = Math.floor(q.s / 2.3) * 2.3;
        for (let i = 0; i < 26; i++) {
          const s = base + 27 - i * 2.3,
            d = s - q.s,
            g = Math.min(1, (27 - d) / 9, (d + 30) / 8);
          if (g <= 0.02) continue;
          const [x, y, z, h] = line(s);
          R1.add(x, y - (1 - g) * 2.4 + 0.05, z, 0.25 + 0.75 * g, Q4.setFromAxisAngle(UP, h), 0.15 + 0.55 * k, 0.2);
        }
      }
      R1.end();
    }
  };
  function hand(m, a, q, k) {
    const v = turn(q, k, a);
    m.makeRotationY(2.5).setPosition(V.CLOCK[0], 7.9, V.CLOCK[2]).multiply(RZ(-v));
  }
  function turn(q, k, to) {
    const t = (q.turnR = q.turnR || {});
    let v = t[k];
    if (v === undefined) v = to;
    const d = wrapA(to - v);
    return (t[k] = v + d * Math.min(1, (q.dt || 0) * 7));
  }
  function arm(g) {
    g.color('#d8412f').box(-1.9, -0.35, 0.5, 3.4, 0.7, 0.14);
    g.color('#f4f8fb').box(-2.9, -0.36, 0.5, 0.4, 0.72, 0.16);
    g.color('gold').ball(0, 0, 0.5, 0.3, 6);
  }
  function lift(m, q, k, up, y) {
    m.makeTranslation(V.SIG[0], y, V.SIG[2] + 5)
      .multiply(RY(Math.PI))
      .multiply(RZ(turn(q, k, up ? -0.85 : 0)));
  }
})();
