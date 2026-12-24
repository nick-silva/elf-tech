/* ===== Skyguard Tower: the toy city around it at dusk, and the night somebody turned it all off ===== */
const SKYCITY = (() => {
  // the houses: x, z, wide, deep, how high the roof is, and which of four colors the roof has. Low is green, then red, then blue, and gold is the highest
  const HOUSES = [
    [-38, 30, 14, 12, 3.7, 0],
    [-51, 10, 13, 14, 5.4, 0],
    [-50, -14, 14, 14, 8, 1],
    [-46, -40, 14, 14, 8, 1],
    [-22, -54, 14, 13, 11.6, 2],
    [2, -56, 14, 13, 11.6, 2],
    [40, -48, 16, 16, 17, 3],
    [58, -14, 13, 14, 8, 1],
    [-8, 58, 14, 12, 8, 1],
    [46, 57, 14, 12, 11.6, 2],
    [66, 63, 8, 8, 19, 3],
    [-40, 60, 13, 10, 3.7, 0],
    [-64, -62, 11, 11, 16.6, 3],
    [66, -62, 9, 12, 5.4, 0]
  ];
  const ROOF = ['#2fa35b', '#d93d2c', '#2f74d6', '#efac24'],
    WALL = [
      ['#e9dcc3', '#d8c3a0'],
      ['#d98d6a', '#c97a5c'],
      ['#9fb2cf', '#8ea3c4'],
      ['#cfc6e4', '#bcb2d8']
    ];
  // every window of a house: f(middle of the pane, which side it looks to)
  const panes = ([x, z, w, d, h], f) => {
    for (let s = 0; s < 4; s++) {
      const W = s % 2 ? d : w,
        D = s % 2 ? w : d,
        n = Math.max(2, Math.round(W / 4)),
        a = (s * Math.PI) / 2;
      for (let y = 1.2; y < h - 1.4; y += 2.75)
        for (let i = 0; i < n; i++) f(x, z, a, ((i + 0.5) * W) / n - W / 2, y, D / 2 + 0.05);
    }
  };
  const pane = (g, x, z, a, u, y, o, w = 0.8, h = 1.35) =>
    inside(g, [T3(x, -0.1, z), RY(a)], () =>
      g.solid(
        [
          [u - w, y, o],
          [u + w, y, o],
          [u + w, y + h, o],
          [u - w, y + h, o]
        ],
        [[0, 1, 2, 3]]
      )
    );
  const LAMPS = [
    [-20.6, 20],
    [20.6, 20],
    [20.6, -20.6],
    [-20.6, -20.6],
    [32, 31],
    [-30, 46],
    [6, 45],
    [31, -30],
    [-32, -28],
    [-10, -40],
    [44, 4],
    [34, 42]
  ];
  // washing lines, from roof to roof. Feet at the two ends, and how far it sags
  const LINES = [
    { a: [-6, 29.2, -3.3], b: [-8, 8, 54], sag: 2.5 },
    { a: [33.2, 17, -45], b: [-44.3, 8, -16], sag: 3 },
    { a: [47.2, 17, -41], b: [57, 8, -19], sag: 1.6 },
    { a: [-34, 3.7, 34], b: [-14, 8, 53.2], sag: 1 },
    { a: [63.4, 8, -8.2], b: [51.6, 11.6, 52], sag: 3 },
    { a: [40, 11.6, 58], b: [-3, 8, 59], sag: 2.2 }
  ];
  const CRANE = [
    [8, 11.6, -54],
    [33, 17, -50]
  ];
  return { HOUSES, ROOF, WALL, panes, pane, LAMPS, LINES, CRANE };
})();
AREA.skyguard = (() => {
  const C = SKYCITY,
    G = -0.1;
  // a plank, a beam or a ramp between two places. Its top starts at a and ends at b
  const plank = (L, a, b, w, c, o = {}) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2],
      f = Math.hypot(dx, dz),
      l = Math.hypot(f, dy);
    L.put(
      (a[0] + b[0]) / 2,
      (a[2] + b[2]) / 2,
      g =>
        inside(g, [RY(Math.atan2(dx, dz)), RX(-Math.atan2(dy, f))], () => {
          g.color(c).box(0, -0.36, 0, w, 0.4, l + 1.4);
          if (o.ribs) {
            g.color(o.ribs);
            for (const s of [-1, 1]) {
              g.box(s * (w / 2 - 0.12), -1.5, 0, 0.24, 0.24, l);
              for (let i = -l / 2; i < l / 2 - 1; i += 2.6)
                g.solid(
                  [
                    [s * (w / 2 - 0.1), -1.4, i],
                    [s * (w / 2 - 0.1), -1.4, i + 0.3],
                    [s * (w / 2 - 0.1), -0.3, i + 1.6],
                    [s * (w / 2 - 0.1), -0.3, i + 1.3]
                  ],
                  [[0, 1, 2, 3]]
                );
            }
          } else {
            g.edge = hex('#6b4a28');
            for (let i = -l / 2; i < l / 2; i += 1.5) g.line([-w / 2, 0.06, i], [w / 2, 0.06, i]);
            g.edge = null;
          }
        }),
      { y: (a[1] + b[1]) / 2 }
    );
  };
  // freight boxes beside a house, each a double jump higher than the last
  const boxes = (L, x, z, dx, dz, n, up) => {
    for (let i = 0; i < n; i++)
      L.put(
        x + dx * i,
        z + dz * i,
        g => {
          const h = up * (i + 1);
          g.color(['#c9653a', '#3d8f8a', '#8a6bbd'][i % 3]).box(0, 0, 0, 4.1, h + 0.1, 4.1);
          g.edge = hex('#2a2f45');
          for (let y = 1.2; y < h; y += up)
            for (const s of [-1, 1]) {
              g.line([-2, y, s * 2.07], [2, y, s * 2.07]);
              g.line([s * 2.07, y, -2], [s * 2.07, y, 2]);
            }
          g.edge = null;
        },
        { y: G }
      );
  };
  return {
    lines: 0.45,
    sky: ['#141c56', '#c9688f', 0, 0],
    fog: '#7a4f86',
    near: 62,
    far: 185,
    bench: { sky: ['#17205f', '#b8648f', 0.12], fog: '#5b4680', mat: '#c3bfe0', shadow: [0.06, 0.05, 0.2] },
    // eight cogs out here. The order never changes, because saved games count them
    cogs: [
      [-49, 12.4, -43],
      [18, 1.5, 60],
      [-48, 9.5, -27],
      [21, 15.9, -51.9],
      [61.5, 12.2, -11],
      [-63, 5.8, 38],
      [57.4, 1.5, 60],
      [54, 5.9, 27]
    ],
    clues: {
      0: 'The cog on the water tank stands on a red roof. Double jump up the side of the tank. The water has been in there since spring, so do not drink it.',
      2: 'The cog on the narrow beam: follow the orange cable over the red roofs. Look where you are going and not at the cog.',
      3: 'The cog on the crane: the orange cable goes right past it. Up over the red roofs, then the blue ones.',
      4: 'The cog on the chimney: there are freight boxes behind that red house. Up the boxes, onto the roof, then double jump.',
      5: 'The cog on the billboard: a crate, then the ledge. The biscuit on the picture is larger than life.'
    },
    floor(L) {
      const g = L.g,
        R = L.R;
      g.color('#4d5673').box(0, -1.1, 0, R * 2, 1, R * 2);
      g.color('#2b3150').box(0, -4, 0, R * 2 + 1.4, 2.9, R * 2 + 1.4);
      g.edge = hex('#7f8ab0');
      for (let i = -R + 7; i < R; i += 7.4) {
        g.line([i, -0.092, -R], [i, -0.092, R]);
        g.line([-R, -0.092, i], [R, -0.092, i]);
      }
      g.edge = null;
      const flat = (x, z, w, d, c, y = -0.085) =>
        g.color(c).solid(
          [
            [x - w / 2, y, z + d / 2],
            [x + w / 2, y, z + d / 2],
            [x + w / 2, y, z - d / 2],
            [x - w / 2, y, z - d / 2]
          ],
          [[0, 1, 2, 3]]
        );
      g.noEdge = true;
      // pavement, a ring road with rails in it, and four streets that leave town over the edge
      for (const s of [-1, 1]) {
        flat(0, s * 26, 57, 7, '#343b57');
        flat(s * 25.5, 0, 6, 45, '#343b57');
        flat(s * 25.5, s * 51.7, 6, 44.4, '#343b57');
        for (const k of [-1, 1]) {
          flat(0, s * 26 + k * 0.8, 41, 0.18, '#9aa6c4', -0.07);
          flat(s * 25.5 + k * 0.8, 0, 0.18, 42, '#9aa6c4', -0.07);
        }
      }
      flat(-49, -26, 41, 7, '#343b57');
      flat(51, 45, 45, 5, '#343b57');
      for (let i = 0; i < 9; i++) {
        flat(-68 + i * 4.6, -26, 2.2, 0.35, '#e9ecf7', -0.07);
        flat(32 + i * 4.6, 45, 2.2, 0.35, '#e9ecf7', -0.07);
        flat(25.5, 33 + i * 4.6, 0.35, 2.2, '#e9ecf7', -0.07);
        flat(-25.5, -33 - i * 4.6, 0.35, 2.2, '#e9ecf7', -0.07);
      }
      flat(54, 24, 31, 30, '#3f7a55');
      flat(-60, 38, 20, 22, '#3f7a55');
      flat(22, -64, 18, 16, '#6a6480');
      g.noEdge = false;
    },
    things(L) {
      const S = '#39415f';
      C.HOUSES.forEach(([x, z, w, d, h, k], n) =>
        L.put(
          x,
          z,
          g => {
            const c = C.WALL[k][n % 2];
            g.color(c).box(0, 0, 0, w, h + 0.1 - 0.5, d);
            g.color(C.ROOF[k]).box(0, h - 0.4, 0, w + 0.7, 0.5, d + 0.7);
            g.color(S).box(0, 0, 0, w + 0.16, 0.5, d + 0.16);
            if (h > 10) g.color('#ffffff').box(0, h / 2 - 0.1, 0, w + 0.2, 0.3, d + 0.2);
            g.at();
            g.color('#262d4c');
            C.panes([x, z, w, d, h], (...q) => C.pane(g, ...q));
          },
          { y: G }
        )
      );
      // the shopping arcade: a street that goes through a house
      L.put(
        18,
        60,
        g => {
          g.color('#e9dcc3').box(-5.5, 0, 0, 5, 3.6, 10).box(5.5, 0, 0, 5, 3.6, 10);
          g.color(C.ROOF[0]).box(0, 3.6, 0, 16.6, 1.1, 10.6);
          g.color(S).box(-5.5, 0, 0, 5.1, 0.5, 10.1).box(5.5, 0, 0, 5.1, 0.5, 10.1);
          for (const s of [-1, 1])
            for (let i = 0; i < 5; i++) {
              g.color(i % 2 ? '#ffffff' : '#e0402f').solid(
                [
                  [s * 5.5 - 2.5 + i, 2.9, -5.05],
                  [s * 5.5 - 1.5 + i, 2.9, -5.05],
                  [s * 5.5 - 1.5 + i, 2.2, -6.6],
                  [s * 5.5 - 2.5 + i, 2.2, -6.6]
                ],
                [[0, 1, 2, 3]]
              );
            }
          g.color('#262d4c');
          for (const s of [-1, 1]) {
            g.box(s * 5.5, 0.8, -5.02, 3.6, 1.6, 0.1);
            g.box(s * 3.02, 0.8, 0, 0.1, 1.6, 4);
          }
        },
        { y: G }
      );
      L.put(28.6, 60, g => g.color('#3d8f8a').box(0, 0, 0, 3.6, 2.5, 4.4), { y: G });
      // up onto the roofs
      L.put(
        -29.2,
        31.5,
        g => {
          g.color('#a9713c').box(0, 0, 0, 3, 1.9, 3.4);
          g.edge = hex('#5e3b1e');
          g.line([-1.5, 0.1, 1.72], [1.5, 1.8, 1.72]);
          g.line([1.52, 0.1, -1.7], [1.52, 1.8, 1.7]);
          g.edge = null;
        },
        { y: G }
      );
      plank(L, [-43.5, 3.7, 25], [-47, 5.4, 16], 3, '#b98746');
      plank(L, [-50, 5.4, 4], [-50, 8, -7.6], 3, '#a9713c');
      plank(L, [-48, 8, -20.6], [-48, 8, -33.4], 2, '#8c97a6');
      plank(L, [-40, 8, -44], [-28, 11.6, -51.5], 3, '#b98746');
      plank(L, [-15.6, 11.6, -55], [-11.4, 11.6, -55], 2.8, '#a9713c');
      plank(L, [-8.4, 11.6, -55], [-4.4, 11.6, -55], 2.8, '#a9713c');
      plank(L, ...C.CRANE, 2.9, '#ffc02e', { ribs: '#e08a1e' });
      boxes(L, -59.1, -11.5, 0, -4.4, 2, 2.7);
      boxes(L, 66.7, -17, 0, 4.4, 2, 2.7);
      boxes(L, -26, -62.7, 4.4, 0, 3, 2.9);
      boxes(L, -17.2, 60, 0, -4.4, 2, 2.7);
      boxes(L, 50, 65.2, -4.4, 0, 3, 2.9);
      // what stands on roofs
      L.put(
        -49,
        -43,
        g => {
          g.color('#7a4a26');
          for (const x of [-1.6, 1.6]) for (const z of [-1.6, 1.6]) g.box(x, 0, z, 0.4, 0.6, 0.4);
          g.color('#a9713c').cyl(0, 0.5, 0, 2.6, 2.5, 2.7, 14);
          g.color('#8c97a6').cyl(0, 1.2, 0, 2.64, 2.62, 0.25, 14, false);
        },
        { y: 8 }
      );
      const flue = (x, z, y, h, r = 0) =>
        L.put(
          x,
          z,
          g => {
            g.color('#b5533c').box(0, 0, 0, 2.2, h, 2.2);
            g.color(S).box(0, h - 0.5, 0, 2.6, 0.5, 2.6);
          },
          { y, r }
        );
      flue(61.5, -11, 8, 2.9);
      flue(-54, -18, 8, 2.9);
      flue(-34, 27, 3.7, 1.8);
      flue(6, -60, 11.6, 2.4);
      flue(-26, -58, 11.6, 2.4);
      flue(-55, 6, 5.4, 2);
      flue(51, 60, 11.6, 2.4);
      flue(-4, 62.5, 8, 2);
      for (const [x, z, y, r] of [
        [-20, -50, 11.6, 0],
        [-12, 60.6, 8, 1],
        [-41, -36, 8, 0.5],
        [44, -53, 17, 0]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('#8c97a6').box(0, 0, 0, 2.8, 1.3, 2.2);
            g.color('#262d4c').cyl(0, 1.3, 0, 0.8, 0.8, 0.08, 10);
          },
          { y, r }
        );
      // the switch room is a roof with four levers and a very good view
      L.put(
        39.5,
        -41.3,
        g => {
          g.color('#39415f').box(0, 0, 0, 12.6, 1.05, 1.3);
          g.color('#8c97a6').box(0, 1.05, 0, 12.9, 0.16, 1.6);
          [2, 0, 3, 1].forEach((k, i) => {
            const x = -4.5 + i * 3;
            g.color(C.ROOF[k]).box(x, 0.15, -0.68, 2.2, 0.75, 0.1);
            g.color('#1a1f38').box(x, 1.2, 0, 0.5, 0.06, 1.2);
          });
        },
        { y: 17 }
      );
      // the fuse box at the foot of the gold house
      L.put(
        30.7,
        -44,
        g => {
          g.color('#8c97a6').box(0, 0, 0, 2.2, 3, 3);
          g.color('#e0402f').box(-1.12, 2.3, 0, 0.1, 0.4, 2.2);
          g.color('#1a1f38').box(-1.12, 0.7, 0, 0.1, 1.3, 2.3);
          g.color('gold').box(-1.2, 0.8, -0.8, 0.2, 1.1, 0.25).box(-1.2, 0.8, 0.8, 0.2, 1.1, 0.25);
        },
        { y: G }
      );
      // the park, with a hill, a pond and somebody's dovecote on top
      L.put(
        54,
        24,
        g => {
          g.color('#46945f').cyl(0, 0, 0, 13, 5.6, 4.5, 20);
          g.color('#5aa972').cyl(0, 4.5, 0, 5.6, 5.4, 0.1, 20);
        },
        { y: G }
      );
      L.put(
        54,
        21.6,
        g => {
          g.color('#ffffff').box(0, 0, 0, 2.2, 1.2, 1.8);
          g.color('#7a4a26').box(0, 1.2, 0, 2.8, 0.25, 2.2);
          for (const s of [-1, 1]) g.box(s * 1.25, 1.4, -0.9, 0.2, 2.2, 0.2).box(s * 1.25, 1.4, 0.9, 0.2, 2.2, 0.2);
          g.color('#e0402f').solid(
            [
              [-2.2, 3.6, 1.7],
              [2.2, 3.6, 1.7],
              [2.2, 3.6, -1.7],
              [-2.2, 3.6, -1.7],
              [-2, 5, 0],
              [2, 5, 0]
            ],
            [
              [0, 1, 5, 4],
              [2, 3, 4, 5],
              [1, 2, 5],
              [3, 0, 4],
              [3, 2, 1, 0]
            ]
          );
        },
        { y: 4.5 }
      );
      L.put(
        41.5,
        13,
        g => {
          g.color('#8c97a6').cyl(0, 0, 0, 3.4, 3.2, 0.5, 14);
          g.color('#4fb3d9').cyl(0, 0.5, 0, 2.8, 2.8, 0.03, 14);
          g.color('#8c97a6').cyl(0, 0.5, 0, 0.5, 0.35, 1.8, 8).cyl(0, 2.2, 0, 0.3, 1.2, 0.3, 10);
        },
        { y: G }
      );
      for (const [x, z, k] of [
        [43, 36, 1],
        [68, 12, 1.2],
        [68, 36, 0.9],
        [-52, 46, 1],
        [-68, 48, 1.2],
        [-66, 26, 0.9],
        [32, 52, 0.8],
        [20, -46, 1],
        [-68, -24, 0.9]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('#7a4a26').cyl(0, 0, 0, 0.55 * k, 0.4 * k, 2.8 * k, 7);
            g.color('#3aa86a')
              .ball(0, 4.3 * k, 0, 2.1 * k, 8)
              .ball(1.1 * k, 3.6 * k, 0.6 * k, 1.3 * k, 6);
          },
          { y: G }
        );
      // a billboard for the biggest biscuit in the world
      L.put(
        -63,
        38,
        g => {
          g.color(S).box(-4, 0, -0.7, 0.6, 4, 0.6).box(4, 0, -0.7, 0.6, 4, 0.6);
          g.color('#a9713c').box(0, 3.9, 0, 10.4, 0.3, 2.6);
          g.color('#ffffff').box(0, 4.2, -1, 10, 5, 0.3);
          g.color('#e8a94f');
          inside(g, [T3(-2.6, 6.8, -0.82), RX(Math.PI / 2)], () => {
            g.cyl(0, 0, 0, 1.9, 1.9, 0.16, 16);
            g.color('#5e3b1e');
            for (const [a, b] of [
              [0.7, 0.5],
              [-0.8, 0.6],
              [0, -0.9],
              [-0.3, 0.1],
              [1, -0.5]
            ])
              g.cyl(a, 0.16, b, 0.26, 0.2, 0.1, 6);
          });
          g.color('#e0402f')
            .box(2.4, 7.4, -0.82, 4, 0.6, 0.1)
            .box(1.8, 6.4, -0.82, 2.8, 0.4, 0.1)
            .box(2.2, 5.6, -0.82, 3.6, 0.4, 0.1);
          g.color('#a9713c').box(-7, 0, 0.4, 3, 2.1, 3);
        },
        { y: G, r: Math.PI / 2 }
      );
      // street lamps, a tram stop, benches, a sandpit of cones round a hole that was somebody's idea
      for (const [x, z] of C.LAMPS)
        L.put(
          x,
          z,
          g => {
            g.color('#1d3f97').cyl(0, 0, 0, 0.3, 0.16, 5.6, 7);
            g.color('#262d4c').ball(0, 5.9, 0, 0.55, 8);
          },
          { y: G }
        );
      L.put(
        10,
        31,
        g => {
          g.color('#8c97a6').box(-2.6, 0, 1, 0.25, 3.6, 0.25).box(2.6, 0, 1, 0.25, 3.6, 0.25);
          g.color('#e0402f').box(0, 3.5, 0.5, 6, 0.3, 2.6);
          g.color('#a9713c').box(0, 0.7, 1, 4.6, 0.25, 0.9).box(-1.6, 0, 1, 0.3, 0.7, 0.7).box(1.6, 0, 1, 0.3, 0.7, 0.7);
        },
        { y: G }
      );
      for (const [x, z, r] of [
        [45, 41, 0],
        [38, 22, 1.57],
        [-58, 45, 3.14]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('#a9713c').box(0, 0.7, 0, 4, 0.25, 1.1).box(0, 1.1, -0.55, 4, 0.8, 0.2);
            g.color(S).box(-1.5, 0, 0, 0.3, 0.7, 0.9).box(1.5, 0, 0, 0.3, 0.7, 0.9);
          },
          { y: G, r }
        );
      for (const [x, z] of [
        [18, -61],
        [22, -66],
        [27, -62]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('#ff7a2e').cyl(0, 0, 0, 0.8, 0.15, 1.8, 8);
            g.color('#ffffff').cyl(0, 0.7, 0, 0.58, 0.42, 0.4, 8, false);
          },
          { y: G }
        );
      // the winch that has pulled every washing line in town since before the tower was here. It is short of cogs
      L.put(
        32,
        47.6,
        g => {
          g.color('#7a4a26').box(-6.2, 0, 0, 0.8, 7.6, 0.8).box(6.2, 0, 0, 0.8, 7.6, 0.8);
          g.color('#a9713c');
          for (let i = 0; i < 3; i++) g.box(0, 1.5 + i * 1.9, 0.1, 12, 0.4, 0.4);
          g.color('#2f7be0').box(0, 7.5, 0, 14, 0.5, 1.3);
        },
        { y: G }
      );
      // this is still a workbench, whatever the tram timetable says: one paint pot, with the lid on
      L.put(
        -14,
        40.5,
        g => {
          g.color('#dfe6f5').cyl(0, 0, 0, 2.7, 2.7, 3.1, 16);
          g.color('#e0402f').cyl(0, 0.8, 0, 2.75, 2.75, 1.5, 16, false);
          g.color('#8c97a6').cyl(0, 3.1, 0, 2.9, 2.9, 0.3, 16);
        },
        { y: G }
      );
    }
  };
})();

QUESTS.skyguard = (() => {
  const C = SKYCITY,
    K = [2, 0, 3, 1],
    RANK = k => K.indexOf(k),
    POST = 3.1,
    FUSE = [29.1, 1.3, -44],
    NEST = [54, 5.95, 21.6],
    EAT = { waffle: [-38.5, 3.7, 32], scarf: [-45.5, 8, -37.5], spa: [2.5, 11.6, -56] };
  const CABLE = [
    [-16, 0.3, 8],
    [-22, 0.1, 8],
    [-28, 0.1, 27],
    [-30.7, 0.1, 27.2],
    [-30.7, 3.9, 27.2],
    [-36, 3.9, 30.5],
    [-42.6, 3.9, 25.5],
    [-45.7, 5.7, 16],
    [-48.8, 5.6, 8],
    [-48.8, 5.6, 4],
    [-48.8, 8.2, -7.6],
    [-51.4, 8.2, -14],
    [-48.7, 8.2, -20.6],
    [-48.7, 8.2, -33.4],
    [-46.4, 8.2, -39],
    [-40, 8.2, -43],
    [-28, 11.8, -50.4],
    [-15.6, 11.8, -56],
    [-4.4, 11.8, -56],
    [3.4, 11.8, -54.4],
    [8, 11.8, -53],
    [33, 17.2, -49],
    [36, 17.2, -44],
    [39.5, 17.6, -41.4]
  ];
  const rope = (g, a, b, r) => {
    const d = V3(...b).sub(V3(...a)),
      l = d.length();
    g.at();
    g.m.compose(V3(...a), new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), d.normalize()), V3(1, 1, 1));
    const e = g.noEdge;
    g.noEdge = true;
    const P = [0, 1, 2, 3].flatMap(i => {
      const t = (i * Math.PI) / 2 + 0.78;
      return [
        [Math.cos(t) * r, Math.sin(t) * r, 0],
        [Math.cos(t) * r, Math.sin(t) * r, l]
      ];
    });
    g.solid(
      P,
      [0, 1, 2, 3].map(i => [i * 2, (i * 2 + 2) % 8, (i * 2 + 3) % 8, i * 2 + 1])
    );
    g.noEdge = e;
    g.at();
  };
  const on = (l, k, up = 0) => l.a.map((v, i) => lerp(v, l.b[i], k) + (i === 1 ? up - l.sag * Math.sin(Math.PI * k) : 0));
  const far = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]),
    len = l => Math.hypot(far(l.a, l.b), l.a[1] - l.b[1]);
  // the tram goes round the block: a square with round corners
  const RAIL = (() => {
    const P = [],
      X = 25.5,
      Z = 26,
      r = 5,
      C4 = [
        [X - r, Z - r, 0],
        [X - r, -Z + r, 1],
        [-X + r, -Z + r, 2],
        [-X + r, Z - r, 3]
      ];
    for (const [x, z, q] of C4)
      for (let i = 0; i <= 6; i++) {
        const a = (Math.PI / 2) * (q + i / 6);
        P.push([x + Math.sin(a) * r, z + Math.cos(a) * r]);
      }
    P.push(P[0]);
    const S = [0];
    for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { P, S, L: S[S.length - 1] };
  })();
  const rail = s => {
      const { P, S, L } = RAIL;
      s = ((s % L) + L) % L;
      let i = 1;
      while (S[i] < s) i++;
      const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1),
        a = P[i - 1],
        b = P[i];
      return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    },
    HOME = RAIL.L - 11,
    STOPS = [HOME, 31, 82, 134];
  const long = (g, c) => {
    g.color(c).box(0, -0.9, 0, 1.1, 0.8, 0.12).box(-0.33, -2, 0, 0.44, 1.2, 0.12).box(0.33, -2, 0, 0.44, 1.2, 0.12);
  }; // long johns
  const sorts = [
    (g, i) => long(g, ['#ffffff', '#ff9ec4', '#e0402f'][i % 3]),
    (g, i) =>
      g
        .color(['#7cc43a', '#ffc02e', '#2f7be0'][i % 3])
        .box(0, -1.5, 0, 1.3, 1.4, 0.1)
        .box(-0.95, -0.8, 0, 0.7, 0.6, 0.1)
        .box(0.95, -0.8, 0, 0.7, 0.6, 0.1),
    g => g.color('#ffffff').box(0, -2, 0, 2.6, 1.9, 0.06),
    (g, i) => {
      g.color(['#e0402f', '#19a3a3'][i % 2])
        .box(-0.4, -1.1, 0, 0.45, 1, 0.12)
        .box(-0.2, -1.1, 0, 0.7, 0.4, 0.12);
    }
  ];
  const shine = (q, x, y, z) => {
    if (Math.random() < q.dt * 5) q.puff(x, y, z, 2, ['#fff', '#ffb0a0'], 50);
  };
  const go = (q, l, back) => {
    const p = RUN.p,
      to = back ? l.a : l.b,
      from = back ? l.b : l.a,
      up = to[1] > from[1] + 2,
      d = len(l) / (q.gears(21) ? 30 : up ? 15 : 19);
    RUN.v.set(0, 0, 0);
    RUN.air = 0.3;
    RUN.lift = { to: to.slice(), from: p.toArray(), t: 0, d: Math.max(1.6, d), up: -l.sag, line: 1 };
    q.ride = { l, dir: Math.atan2(to[0] - from[0], to[2] - from[2]), t: 0, L: RUN.lift };
    q.rode = 1;
    SND.swoosh();
    SND.motor(0.018, up ? 190 : 320);
    buzz([10, 20, 30]);
  };
  return {
    name: 'The night shift',
    lock: 'It is dark in this town, and somebody knows why.',
    nudge:
      'Not one window in this town is lit, and I checked the calendar. A fat orange cable comes out of the tower. I would follow that.',
    trophy(g) {
      g.color('#39415f').cyl(0, 0, 0, 1, 0.95, 0.2, 18);
      [
        [-0.45, 0, 0.55, 1.05, 0],
        [0.3, -0.32, 0.55, 1.5, 1],
        [0.38, 0.32, 0.55, 0.85, 2],
        [-0.2, 0.42, 0.4, 0.6, 3]
      ].forEach(([x, z, w, h, k]) => {
        g.color(C.WALL[k][0]).box(x, 0.2, z, w, h, w);
        g.color(C.ROOF[k]).box(x, 0.2 + h, z, w + 0.12, 0.12, w + 0.12);
        g.color('#ffe07a');
        for (let s = 0; s < 4; s++)
          for (let y = 0.4; y < h; y += 0.38)
            for (const u of [-0.13, 0.13])
              inside(g, [T3(x, 0, z), RY((s * Math.PI) / 2)], () => g.box(u, y, w / 2, 0.13, 0.2, 0.04));
      });
      rope(g, [0.3, 2.05, -0.32], [-0.45, 1.65, 0], 0.03);
      g.at(0, 0.77, 0);
      g.color('#8c97a6').cyl(0.3, 1.7, -0.32, 0.05, 0.04, 0.5, 6).cyl(-0.45, 1.35, 0, 0.05, 0.04, 0.4, 6);
      inside(g, [T3(-0.08, 1.86, -0.16), RY(1.2), new THREE.Matrix4().makeScale(0.22, 0.22, 0.22)], () => long(g, '#e0402f'));
      g.color('gold').ball(0.3, 2.3, -0.32, 0.13, 8);
    },
    gears: {
      why: '21 gold cogs came off the old winch by the park, the one that pulls the washing lines. The whole town has been wearing damp socks. I would like them back.',
      rack: i => [26.9 + (i % 7) * 1.7, 1.6 + Math.floor(i / 7) * 1.9, 47.1, 0, 0.72],
      marks: [
        [
          5,
          'Five cogs on the winch. It remembered something and put brass plates on the four big levers. I think the bars count how high the houses are.'
        ],
        [12, 'Twelve cogs. The winch has started humming a tune. It is not a good tune, but it is the winch’s own.']
      ],
      all: 'All 21 cogs are back on the winch. The washing lines are express lines now, and the long johns have turned gold. Nobody asked for that. I am keeping it.'
    },
    still(g) {
      for (let i = 1; i < CABLE.length; i++) {
        g.color(i % 2 ? '#ff8a2a' : '#ff9d45');
        rope(g, CABLE[i - 1], CABLE[i], 0.3);
      }
      g.color('#39415f').box(-16.9, 0.1, 8, 1.6, 1.8, 2.4);
      g.color('#ff8a2a').box(-17.75, 0.5, 8, 0.2, 0.8, 0.8);
      // sockets, where the cable comes past
      for (const k in EAT) {
        const [x, y, z] = EAT[k];
        g.color('#39415f').box(x + 2.1, y, z - 1.2, 0.9, 0.9, 0.9);
        g.color('#ff8a2a').box(x + 2.1, y + 0.9, z - 1.2, 0.5, 0.15, 0.5);
      }
      // the lines: a post at each end, a rope that sags, and the washing
      C.LINES.forEach((l, n) => {
        const N = 9;
        for (let i = 0; i < N; i++) {
          g.color('#f1ead8');
          rope(g, on(l, i / N, POST), on(l, (i + 1) / N, POST), 0.07);
        }
        for (const [e, k] of [
          [l.a, 0],
          [l.b, 1]
        ]) {
          if (n || k) {
            const o = on(l, k ? 1.02 : -0.02);
            g.color('#8c97a6').cyl(o[0], e[1], o[2], 0.16, 0.13, POST + 0.3, 7);
            g.color('#e0402f').ball(o[0], e[1] + POST + 0.35, o[2], 0.3, 8);
          }
        }
        const m = Math.floor(len(l) / 7),
          h = Math.atan2(l.b[0] - l.a[0], l.b[2] - l.a[2]) + Math.PI / 2;
        for (let i = 2; i < m - 1; i++) {
          const at = on(l, i / m, POST);
          inside(g, [T3(...at), RY(h)], () => sorts[(i * 3 + n) % 4](g, i + n));
        }
      });
    },
    parts: {
      // every lit window in town is in here, one after the other. How many of them show is a single number
      lights: {
        draw(g) {
          g.noEdge = true;
          const W = ['#ffdf7a', '#ffd155', '#fff1b8', '#ffc873', '#bfe9ff'],
            by = [[], [], [], []];
          C.HOUSES.forEach(h => C.panes(h, (x, z, a, u, y, o) => by[h[5]].push(() => C.pane(g, x, z, a, u, y, o + 0.07))));
          C.LAMPS.forEach(([x, z], i) => by[i % 4].push(() => g.ball(x, 5.8, z, 0.74, 8)));
          for (const s of [-1, 1])
            by[0].push(
              () => g.box(18 + s * 5.5, 0.7, 54.93, 3.6, 1.6, 0.1),
              () => g.box(18 + s * 2.96, 0.7, 60, 0.1, 1.6, 4)
            );
          by[2].push(() => {
            inside(g, [T3(-22, 13, -54), RY(0.5)], () => {
              g.color('#ff5fa0')
                .box(0, 0, 0, 5, 0.4, 0.3)
                .box(-2.3, 0, 0, 0.4, 4.2, 0.3)
                .box(2.3, 0, 0, 0.4, 4.2, 0.3)
                .box(2.9, 1, 0, 1.2, 0.35, 0.3)
                .box(2.9, 2.8, 0, 1.2, 0.35, 0.3)
                .box(3.5, 1, 0, 0.35, 2.1, 0.3);
              g.color('#fff1b8').box(0, 4, 0, 5, 0.4, 0.3);
              g.color('#bfe9ff').box(-1, 4.9, 0, 0.3, 1.2, 0.3).box(0, 5.3, 0, 0.3, 1.4, 0.3).box(1, 4.9, 0, 0.3, 1.2, 0.3);
            });
          }); // a cup of cocoa, fifteen feet across
          C.LINES.forEach(l => {
            for (let i = 1; i < 14; i++)
              by[3].push(() => {
                const p = on(l, i / 14, POST - 0.3);
                g.cyl(p[0], p[1], p[2], 0.02, 0.2, 0.3, 4);
              });
          });
          by.forEach((L, k) => {
            let q = 3 + k;
            L.map((f, i) => [f, (i * 37) % L.length])
              .sort((a, b) => a[1] - b[1])
              .forEach(([f], i) => {
                g.ord = 1000 + k * 100 + (i * 96) / L.length;
                g.color(W[(q = (q * 7 + 3) % 5)]);
                f();
              });
          });
          g.ord = 0;
          g.noEdge = false;
        }
      },
      waffle: {
        at: EAT.waffle,
        states: 2,
        solid(g) {
          g.cyl(0, 0, 0, 1.7, 1.7, 0.9, 10);
        },
        mid: 1.4,
        draw(g) {
          g.color('#8c97a6').cyl(0, 0, 0, 1.7, 1.8, 0.7, 14);
          g.color('#e8a94f').cyl(0, 0.7, 0, 1.6, 1.6, 0.22, 14);
          g.edge = hex('#8a5a24');
          for (const u of [-0.8, 0, 0.8]) {
            g.line([-1.3, 0.94, u], [1.3, 0.94, u]);
            g.line([u, 0.94, -1.3], [u, 0.94, 1.3]);
          }
          g.edge = null;
          inside(g, [T3(0, 0.8, -1.6), RX(-0.75)], () => {
            g.color('#39415f').cyl(0, 0, 1.6, 1.7, 1.5, 0.6, 14);
            g.color('#e0402f').box(0, 0.1, 3.6, 0.7, 0.35, 1.1);
          });
          plug(g);
        },
        pose: eats
      },
      scarf: {
        at: EAT.scarf,
        states: 2,
        solid(g) {
          g.box(0, 0, 0, 2.6, 2.1, 2.4);
        },
        mid: 1.6,
        draw(g) {
          for (let i = 0; i < 6; i++) {
            g.color(i % 2 ? '#e0402f' : '#ffffff');
            inside(g, [RY(i * 1.05)], () => {
              g.box(1.1, 0.1 + i * 0.32, 0, 0.5, 0.55, 1.5);
              g.box(-1.1, 0.35 + i * 0.3, 0, 0.5, 0.55, 1.5);
            });
          }
          g.color('#e0402f').box(0, 0, 0, 2, 2.1, 2);
          g.color('#ffffff').box(1.2, 0.2, 1.4, 0.8, 0.2, 1.6);
          g.color('#e0402f').box(1.2, 0.2, 2.7, 0.8, 0.2, 1);
          plug(g);
        },
        pose: eats
      },
      spa: {
        at: EAT.spa,
        states: 2,
        solid(g) {
          g.box(0, 0, 0, 3.4, 1, 2.6);
        },
        mid: 1.4,
        draw(g) {
          g.color('#8a6bbd').box(0, 0, 0, 3.4, 1, 2.6);
          g.color('#4fb3d9').box(0, 1, 0, 2.9, 0.06, 2.1);
          g.color('#ffffff');
          for (const [x, z, r] of [
            [-0.8, 0.4, 0.32],
            [0.2, -0.5, 0.4],
            [0.9, 0.5, 0.28],
            [-0.2, 0.6, 0.22]
          ])
            g.ball(x, 1.1, z, r, 7);
          g.color('#ffc02e').box(-1.1, 1.1, -0.4, 0.5, 0.4, 0.7).ball(-1.1, 1.65, -0.65, 0.28, 7);
          g.color('#ff7a2e').box(-1.1, 1.6, -1, 0.16, 0.1, 0.2);
          plug(g);
        },
        pose: eats
      }, // the duck came with it
      fuse: {
        at: NEST,
        mid: 0.7,
        draw(g) {
          inside(g, [T3(0, 0.5, 0), RZ(Math.PI / 2)], () => {
            g.color('#ffc02e').cyl(0, -1, 0, 0.48, 0.48, 0.5, 10).cyl(0, 0.5, 0, 0.48, 0.48, 0.5, 10);
            g.color('#e8f4ff').cyl(0, -0.5, 0, 0.4, 0.4, 1, 10);
            g.color('#e0402f').box(0, -0.5, 0, 0.2, 1, 0.82);
          });
        },
        pose(m, q) {
          if (q.did('fuse')) m.copy(T3(...FUSE)).multiply(RY(Math.PI / 2));
        }
      },
      bird: {
        at: [54, 6, 21.6],
        draw(g) {
          g.color('#c9a066').cyl(0, -0.1, 0, 0.9, 1.25, 0.3, 10);
          g.color('#8ea3c4').ball(0, 1.05, 0, 0.72, 9).box(0, 0.9, -0.9, 0.5, 0.2, 1);
          g.color('#5f79a8').ball(0, 1.7, 0.45, 0.38, 8);
          g.color('#ffc02e').box(0, 1.6, 0.9, 0.16, 0.14, 0.3);
          g.color('dark').ball(0.24, 1.8, 0.68, 0.08, 5).ball(-0.24, 1.8, 0.68, 0.08, 5);
        },
        pose(m, q) {
          const gone = q.did('fuse') || RUN.carry === 'fuse' ? 1 : 0,
            k = q.glide('bird', gone, 0.5),
            a = Math.atan2(RUN.p.x - 54, RUN.p.z - 21.6);
          m.makeRotationY(a + Math.sin(NOW * 1.3) * 0.2).setPosition(
            54,
            5.95 + (1 - k) * 0.55 + Math.max(0, Math.sin(NOW * 2.1) - 0.9) * 1.6,
            21.6
          );
        }
      },
      ...Object.fromEntries(
        K.map((k, i) => [
          'l' + i,
          {
            at: [35 + i * 3, 18.15, -41.3],
            draw(g) {
              g.color('#dfe6f5').cyl(0, 0, 0, 0.16, 0.14, 1.7, 7);
              g.color(C.ROOF[k]).ball(0, 1.8, 0, 0.5, 10);
            },
            pose(m, q) {
              const n = q.did('levers') ? 4 : q.S.v.levers | 0;
              m.multiply(RX(lerp(-0.6, 0.6, q.glide('l' + i, k < n ? 1 : 0, 0.25))));
            }
          }
        ])
      ),
      plates: {
        hide: q => !q.gears(5),
        draw(g) {
          K.forEach((k, i) => {
            for (let j = 0; j <= k; j++) g.color('gold').box(34.2 + i * 3 + j * 0.52, 17.2, -42.06, 0.36, 0.3 + j * 0.15, 0.1);
          });
        }
      },
      hanger: {
        hide: q => !q.ride,
        draw(g) {
          g.color('#8c97a6').cyl(0, 0, 0, 0.2, 0.2, 0.22, 8).box(0, -0.35, 0, 0.1, 0.4, 0.1).box(0, -0.42, 0, 1.6, 0.12, 0.12);
          inside(g, [T3(0, -0.1, -1.4)], () => long(g, '#e0402f'));
          inside(g, [T3(0, -0.1, 1.4)], () => long(g, '#ffffff'));
        },
        pose(m, q) {
          const r = q.ride;
          if (r)
            m.makeRotationY(r.dir)
              .setPosition(RUN.p.x, RUN.p.y + POST, RUN.p.z)
              .multiply(RZ(Math.sin(NOW * 5) * 0.12));
        }
      },
      gold: {
        hide: q => !q.gears(21),
        draw(g) {
          C.LINES.forEach((l, n) => {
            const h = Math.atan2(l.b[0] - l.a[0], l.b[2] - l.a[2]) + Math.PI / 2,
              m = Math.floor(len(l) / 7);
            for (let i = 2; i < m; i++)
              inside(g, [T3(...on(l, (i - 0.5) / m, POST)), RY(h)], () => {
                long(g, '#ffc94a');
                g.color('#fff1b8').box(0, -0.5, 0, 1.12, 0.14, 0.14);
              });
          });
        }
      },
      tram: {
        at: [12, -0.1, 26],
        solid(g) {
          g.box(0, 0.25, 0, 3.4, 0.75, 9.6);
          for (const s of [-1, 1]) {
            g.box(s * 1.6, 1, 3.1, 0.25, 0.8, 3).box(s * 1.6, 1, -3.1, 0.25, 0.8, 3);
            g.box(0, 1, s * 4.6, 3.4, 1.5, 0.5);
          }
        },
        draw(g) {
          g.color('#39415f').box(0, 0.05, 2.6, 2.6, 0.5, 1.8).box(0, 0.05, -2.6, 2.6, 0.5, 1.8);
          g.color('#e0402f').box(0, 0.35, 0, 3.4, 0.55, 9.6);
          g.color('#c08a4a').box(0, 0.9, 0, 3.3, 0.1, 9.4);
          for (const s of [-1, 1]) {
            g.color('#ffffff')
              .box(s * 1.6, 1, 3.1, 0.25, 0.8, 3)
              .box(s * 1.6, 1, -3.1, 0.25, 0.8, 3);
            g.color('gold')
              .box(s * 1.6, 1.8, 3.1, 0.3, 0.1, 3)
              .box(s * 1.6, 1.8, -3.1, 0.3, 0.1, 3);
            g.color('#e0402f').box(0, 1, s * 4.6, 3.4, 1.5, 0.5);
            g.color('#ffe07a').ball(0, 1.6, s * 4.9, 0.42, 8);
            g.color('gold').box(0, 2.1, s * 4.88, 1.5, 0.4, 0.1);
            g.color('#a9713c').box(0, 1, s * 2.6, 1.9, 0.5, 0.7);
          }
          g.color('#8c97a6').cyl(1.3, 1, 0, 0.1, 0.1, 2.8, 6);
          g.color('gold').cyl(1.3, 3.8, 0, 0.45, 0.15, 0.4, 8);
        },
        pose(m, q) {
          const s = q.tramS ?? HOME,
            a = rail(s - 2.4),
            b = rail(s + 2.4);
          m.makeRotationY(Math.atan2(b[0] - a[0], b[1] - a[1])).setPosition(
            (a[0] + b[0]) / 2,
            -0.1 + (q.tramV > 0.5 ? Math.abs(Math.sin(NOW * 9)) * 0.03 : 0),
            (a[1] + b[1]) / 2
          );
        }
      }
    },
    steps: [
      {
        id: 'unplug',
        kind: 'when',
        test: q => ['waffle', 'scarf', 'spa'].every(k => q.state(k)),
        hold: 0.8,
        who: ['socket', 'kettle', 'marble'],
        glint: q =>
          Object.keys(EAT)
            .filter(k => !q.state(k))
            .map(k => [EAT[k][0], EAT[k][1] + 1.4, EAT[k][2]]),
        say: 'That was all three. And that was the main fuse, saying goodbye. There is a grey box at the foot of the gold house, and now it has a gap in it.',
        hints: [
          {
            socket:
              'My generator is making plenty of power. It goes into the orange cable, and nothing comes out at the other end.',
            kettle: 'I boil the water for the generator myself. Good, strong steam. And still not one window. It is hurtful.',
            marble: 'Somebody up on the roofs is having waffles. I can smell it through solid rock.'
          },
          {
            socket:
              'Something along that cable is eating my electricity. Several somethings. Follow it and see who is having a nice evening.',
            kettle: 'Follow the cable, love. It goes up over the green roofs, on your right as you come out of the door.',
            marble: 'Follow the orange cable over the roofs. It is where all the heavy people are not allowed.'
          },
          {
            socket:
              'Three things are plugged into the orange cable: one on a green roof, one on a red, one on a blue. Follow it from roof to roof and unplug them all.',
            kettle:
              'Go up by the wooden crate next to the first green house. Then planks, red roofs, blue roofs. Unplug anything that hums. Three things in all.',
            marble:
              'A waffle iron, a scarf and a foot bath. Green roof, red roof, blue roof. Stand next to each and press Unplug.'
          }
        ]
      },
      {
        id: 'fuse',
        kind: 'carry',
        part: 'fuse',
        to: FUSE,
        r: 3.4,
        up: 4,
        turn: 0,
        lift: 'Take fuse',
        label: 'Fit fuse',
        who: ['zip', 'socket', 'bea'],
        took: 'The pigeon would like you to know that it was not finished. It has sat on that fuse for three weeks. It is not going to hatch. Grey box, foot of the gold house, please.',
        done: q => {
          SND.thud();
          SND.link();
        },
        say: 'It fits, and the orange cable is warm again. Now the four big levers, on top of the gold house. In the right order. There is always an order.',
        hints: [
          {
            zip: 'A pigeon in the park has not moved for three weeks. I brought it a letter. It would not get up to sign for it.',
            socket: 'I had a spare main fuse. I left it on a window sill. When I came back there was only a feather.',
            bea: 'The pigeon on the hill is very proud of its egg. I have never seen an egg with writing on it.'
          },
          {
            zip: 'That pigeon is sitting on something with gold ends. I know eggs. I deliver them, very carefully.',
            socket:
              'A fuse is a fat glass tube with gold caps, about the size of an egg, if the bird is ambitious. Try the park.',
            bea: 'Up on the hill in the park, in the little red bird house. Be polite about it.'
          },
          {
            zip: 'Take the fuse from the nest on the hill in the park, on the right side of town. Carry it to the grey box at the foot of the gold house, at the back.',
            socket:
              'The fuse is in the bird house on the hill. The grey box is on the ground beside the tallest gold house, on the side that faces the tower.',
            bea: 'Bird house, on the green hill. Take the fuse. Then to the back of town, the tall gold house, and the grey box beside it.'
          }
        ]
      },
      {
        id: 'levers',
        kind: 'order',
        spots: K.map((k, i) => [35 + i * 3, 17, -42.7]),
        order: [1, 3, 0, 2],
        r: 1.7,
        label: 'Pull it',
        who: ['zip', 'kettle', 'grumbler'],
        glint: () => [[39.5, 19.8, -41.3]],
        wrong: 'Too much at once, and it all went dark again. Nothing is broken. Try a different one first.',
        press(q, i, right) {
          const x = 35 + i * 3;
          if (right) {
            SND.thud();
            q.puff(x, 20, -41.3, 14, ['#fff', C.ROOF[K[i]]], 160);
            buzz(25);
          } else {
            SND.noise(0.4, 2600, 1, 0.4, 0, 300);
            q.puff(x, 20, -41.3, 26, ['#fff', '#ffb040', '#8c97a6'], 260);
            buzz([30, 30, 60]);
          }
        },
        done: q => {
          SND.relay(3);
          setTimeout(() => SND.fanfare(), 1500);
        },
        say: 'Every window in town. I had not noticed how many there are. And the washing lines are running again, up and down, from roof to roof. I am only mentioning it.',
        hints: [
          {
            zip: 'Electricity is like me on stairs. One floor at a time. If you ask for the top first, it sulks.',
            kettle: 'You do not start a kettle on full steam. You begin small. Then you work your way up.',
            grumbler: 'From up here I can see every roof in town. The green ones are beneath me. So are the others, but less.'
          },
          {
            zip: 'Each lever has the color of some roofs. The power wants to climb, so think about which roofs are the lowest.',
            kettle: 'Look at the colors, love, then look at the houses. Lowest roofs first, tallest last.',
            grumbler: 'Green is low. Gold is high. I resent how easy that is.'
          },
          {
            zip: 'Lowest roofs first: green, then red, then blue, then gold. The levers are on the roof of the gold house, over the crane.',
            kettle:
              'Pull green, red, blue, gold. In that order. They stand on the gold roof. Go up the way the orange cable goes, and over the yellow crane.',
            grumbler: 'Green, red, blue, gold. There. I have helped. Do not tell anybody.'
          }
        ]
      },
      {
        id: 'line',
        kind: 'when',
        test: q => !!q.rode,
        hold: 0.9,
        who: ['zip', 'bounce', 'grumbler'],
        glint: q => C.LINES.flatMap(l => [l.a, l.b]).map(e => [e[0], e[1] + 2.6, e[2]]),
        say: 'You are on the washing line. Of course you are. It holds a wet duvet, so it will hold you. Press Jump if you want to let go early.',
        hints: [
          {
            zip: 'The washing lines are moving. All that way without touching the ground. I am trying not to think about it.',
            bounce: 'I went to fetch my socks in, and the line took me with it. Best Tuesday of my life.',
            grumbler: 'Now there are lights, and people laughing, and trousers going past my window. I preferred it dark.'
          },
          {
            zip: 'Every line has a post with a red knob at each end. They pull both ways, up as well as down.',
            bounce: 'Stand by a post with a red knob, where the line begins. They go up too, which is just rude to gravity.',
            grumbler: 'There is one that starts right here at the top of this tower. The view is awful. You would love it.'
          },
          {
            zip: 'Go up on a roof, stand next to a post with a red knob, and press Grab on. There is one on the gold roof, right behind the levers.',
            bounce:
              'Any roof with a red knob on a post. Stand beside it. Press Grab on. Do not let go of the hanger until you like the look of something.',
            grumbler: 'Take the lift to the very top of this tower, step to the front, and press Grab on. If you must.'
          }
        ]
      }
    ],
    chat: {
      zip: [
        'The number seven tram has been standing there since the lights went out. The timetable says one minute.',
        'I know every street in this town. There are six. I have been lost in four of them.',
        'Somebody wrote to the moon. No stamp. I am still thinking about how to deliver it.',
        'If you run in the dark, sing. Then the lamp posts know you are coming.',
        'I raced a pigeon to the park. It walked. I do not want to talk about it.'
      ],
      socket: [
        'A volt is how hard electricity pushes. An amp is how much of it turns up. It is like relatives.',
        'I once plugged a toaster into itself. For a moment, I understood everything.',
        'Every invention starts as a mistake with good lighting. We are short of the lighting.',
        'The crane is not mine. If it were mine, it would have a kettle.'
      ],
      kettle: [
        'Forty windows on that house, and I used to clean every one. Then I got famous.',
        'I had a waffle iron. Lovely thing. I lent it to somebody. That is all I will say.',
        'Steam is just water that has made up its mind.'
      ],
      bea: [
        'I made it snow on one roof once, as a present. It was a surprise party. It was a surprise.',
        'Somebody has borrowed my second best scarf. It plugs in. I only wear it for the look.',
        'The fountain in the park and I do not get on. One of us always freezes.'
      ],
      bounce: [
        'From roof to roof is only a jump. From roof to street is only a mistake.',
        'My mother says I was a perfectly normal baby, except for the ceiling.',
        'Knees are springs that complain.'
      ],
      marble: [
        'I am not allowed on the crane. Or the planks. Or the tram, on Sundays.',
        'I had a foot bath. It was the size of a pond. It was the pond.',
        'Somebody asked me to hold their boat. It was a ship. I still have it.'
      ],
      grumbler: [
        'The biscuit on that billboard has been watching me since Thursday.',
        'They asked me to switch on the lights at the town party. I said no. Nobody had asked me. I wanted to be asked.',
        'If you hear a rubber duck somewhere, that is not mine.'
      ]
    },
    banter: [
      [
        ['zip', 'Is your generator supposed to smoke?'],
        ['socket', 'Only the one that is not smoking worries me.']
      ],
      [
        ['bounce', 'Did you know there are nineteen steps to the roof?'],
        ['marble', 'There were. I used them once.']
      ],
      [
        ['socket', 'How is the tea?'],
        ['kettle', 'Nearly boiled. Ask me again in one hero.']
      ],
      [
        ['marble', 'You are standing on my mat.'],
        ['bounce', 'I am standing over your mat, mostly.'],
        ['marble', 'That is fair.']
      ],
      [
        ['zip', 'What does the green button do?'],
        ['socket', 'It makes people ask me what it does.']
      ]
    ],
    again: [23.5, -0.1, 41],
    far: q => (q.ride ? 5 : q.aboard === 'tram' ? 4 : 0),
    acts(q, p) {
      const L = [];
      if (q.step && q.step.id === 'fuse' && !RUN.carry) {
        const c = q.P.fuse.at;
        L.push({
          at: [c.x, c.y, c.z],
          r: 3.3,
          label: 'Take fuse',
          fn: () => {
            RUN.carry = 'fuse';
            SND.lift();
            buzz(10);
            if (!q.count.fuse) {
              q.count.fuse = 1;
              q.tell(q.step.took);
            }
          }
        });
      }
      for (const k in EAT)
        if (!q.state(k))
          L.push({
            at: EAT[k],
            r: 3.9,
            label: 'Unplug',
            fn: () => {
              q.set(k, 1);
              q.T = 0;
              SND.unclick(1.6);
              SND.motor(0);
              buzz([10, 30, 10]);
              const [x, y, z] = EAT[k];
              q.puff(x, y + 1.6, z, 22, ['#fff', '#ffb040', ICE], 190);
              if (!Object.keys(EAT).every(n => q.state(n))) {
                const n = Object.keys(EAT).filter(n => !q.state(n)).length;
                q.tell(
                  {
                    waffle: 'A waffle iron, running all day with nobody near it. The waffle is now mostly carbon.',
                    scarf: 'A heated scarf. Nine yards of it, on full. The chimney was wearing it.',
                    spa: 'A foot bath, bubbling away all by itself, with a rubber duck in charge. I have questions.'
                  }[k] + (n > 1 ? ' The cable goes on.' : ' One more to find.')
                );
              }
            }
          });
      if (!q.did('levers')) {
        if (!(q.step && q.step.id === 'levers'))
          K.forEach((k, i) =>
            L.push({
              at: [35 + i * 3, 17, -42.7],
              r: 1.7,
              label: 'Pull it',
              fn: () => {
                SND.nope();
                q.tell(
                  q.did('unplug')
                    ? 'Clunk. Nothing. There is a fuse missing somewhere, and these know it.'
                    : 'Clunk. Nothing at all. No power gets this far. Something along the cable is having it all.'
                );
              }
            })
          );
        for (const l of C.LINES)
          for (const e of [l.a, l.b])
            if (e[1] < 20)
              L.push({
                at: e,
                r: 1.9,
                label: 'Tug it',
                fn: () => {
                  SND.brick(0.5, 2);
                  q.tell('A washing line on a pulley. It would run both ways, if the winch had any power.');
                }
              });
      } else
        for (const l of C.LINES) {
          const top = l.a[1] > 20;
          /* the tower's own lift stops here as well, so there are two buttons */ L.push(
            {
              at: l.a,
              r: 2,
              label: 'Grab on',
              fn: () => go(q, l, false),
              down: top
                ? () => {
                    const f = SET.lifts[0];
                    RUN.lift = { to: f, from: RUN.p.toArray(), t: 0, d: 0.6 + Math.abs(f[1] - RUN.p.y) / 14 };
                    SND.motor(0.03, 240);
                    SND.relay(0);
                  }
                : null
            },
            { at: l.b, r: 2, label: 'Grab on', fn: () => go(q, l, true) }
          );
        }
      return L;
    },
    begin(q) {
      q.ride = null;
      q.rode = 0;
      q.lit = undefined;
      q.tramS = HOME;
      q.tramV = 0;
      q.tramW = 3;
      q.skyK = -1;
    },
    restart(q) {
      q.rode = 0;
      q.tramS = HOME;
      q.tramV = 0;
    },
    frame(q, dt) {
      // how many windows are on. They go on one by one, and off all at once
      const n = q.did('levers') ? 4 : clamp(q.S.v.levers | 0, 0, 3),
        to = 999 + (n ? n * 100 + 1 : 0);
      q.lit = q.lit === undefined ? to : q.lit < to ? Math.min(to, q.lit + dt * 46) : Math.max(to, q.lit - dt * 700);
      q.o.u.uBuild.value = q.lit;
      q.o.u.uGlow.value = 0.25 + 0.6 * clamp((q.lit - 999) / 400);
      const A = AREA.skyguard,
        k = Math.round(ease((q.lit - 999) / 400) * 40) / 40;
      if (k !== q.skyK) {
        q.skyK = k;
        const mix = (a, b) => {
          const u = hex(a),
            v = hex(b);
          return (
            '#' +
            u
              .map((c, i) =>
                Math.round(lerp(c, v[i], k) * 255)
                  .toString(16)
                  .padStart(2, '0')
              )
              .join('')
          );
        };
        A.sky[0] = mix('#141c56', '#070b2e');
        A.sky[1] = mix('#c9688f', '#3c3a8c');
        A.sky[2] = k * 0.75;
        A.fog = mix('#7a4f86', '#2a2a68');
      }
      for (const e in EAT)
        if (!q.state(e) && Math.hypot(EAT[e][0] - RUN.p.x, EAT[e][2] - RUN.p.z) < 30)
          shine(q, EAT[e][0] + (Math.random() - 0.5) * 2, EAT[e][1] + 2.2, EAT[e][2]);
      if (q.did('unplug') && !q.did('fuse') && !RUN.carry) shine(q, FUSE[0], FUSE[1] + 0.4, FUSE[2]);
      if (q.did('levers'))
        [
          [34, 17.2, -55],
          [51, 11.8, 61],
          [-52, 8.2, -46],
          [-12, 8.2, 61]
        ].forEach((a, i) => {
          const t = NOW * (0.22 + i * 0.05) + i * 1.7,
            s = 0.55 + 0.25 * Math.sin(NOW * 0.3 + i);
          q.beam(a, [a[0] + Math.sin(t) * 60 * s, a[1] + 58, a[2] + Math.cos(t) * 60 * s], 0.7);
        });
      // holding on to the line, until the other end or until he lets go
      const r = q.ride;
      if (r) {
        r.t += dt;
        if (RUN.lift !== r.L) {
          q.ride = null;
          SND.motor(0);
        } else {
          RUN.h = r.dir;
          RUN.air = 0.3;
          const f = Math.floor(ease(r.L.t / r.L.d) * Math.floor(len(r.l) / 7));
          if (f !== r.f) {
            r.f = f;
            SND.noise(0.09, 1500 + Math.random() * 900, 1, 0.13, 0, 700);
          }
          /* a wet sock goes past */ if (!RUN.looks.size) RUN.yaw += wrapA(r.dir + Math.PI - RUN.yaw) * (1 - Math.exp(-dt * 2.6));
          const j = held.jump || RUN.keys.has(' ');
          if (!j) r.free = 1;
          if (j && r.free && r.t > 0.4 && r.L.t < r.L.d - 0.25 && RUN.fits(...RUN.p.toArray()) && !RUN.hollow(RUN.p)) {
            RUN.lift = null;
            q.ride = null;
            SND.motor(0);
            SND.lift();
            RUN.v.set(Math.sin(r.dir) * 9, 8, Math.cos(r.dir) * 9);
            RUN.push = NOW;
            RUN.jumps = 1;
            RUN.air = 0.2;
            RUN.stuck = RUN.pen = null;
            RUN.held = true;
          }
        }
      }
      // the tram: round the block, a little rest at every stop, and it waits for whoever stands on the rails
      if (q.did('levers')) {
        const c = q.P.tram,
          p = RUN.p;
        PV.copy(p).applyMatrix4(c.h.I);
        const way = q.aboard !== 'tram' && Math.abs(PV.x) < 2.6 && PV.z > 0 && PV.z < 10 && Math.abs(PV.y) < 3.4;
        if (way && q.tramV > 1 && NOW - (q.ding || -9) > 4) {
          q.ding = NOW;
          SND.relay(4);
          SND.relay(4);
        }
        if (way) q.tramV = 0;
        else if (q.tramW > 0) {
          q.tramW -= dt;
          q.tramV = 0;
        } else {
          q.tramV = Math.min(8, q.tramV + dt * 3);
          const s = q.tramS,
            e = s + q.tramV * dt;
          for (const x of STOPS)
            if (s < x && e >= x) {
              q.tramW = x === HOME ? 6 : 3;
              if (Math.hypot(c.M.elements[12] - p.x, c.M.elements[14] - p.z) < 26) SND.relay(2);
            }
          q.tramS = e % RAIL.L;
        }
      }
    }
  };
  // whatever eats electricity shakes while it is at it, and hops back when its plug comes out
  function eats(m, q, c) {
    const off = q.glide(c.k, c.n, 0.35);
    if (off < 1)
      m.multiply(RY(Math.sin(NOW * 31) * 0.035 * (1 - off))).multiply(T3(0, Math.abs(Math.sin(NOW * 13)) * 0.07 * (1 - off), 0));
    m.multiply(T3(-0.9 * off, Math.sin(off * Math.PI) * 0.9, 0.5 * off));
  }
  function plug(g) {
    g.color('#39415f').box(1.75, 0.15, -1, 0.9, 0.28, 0.28);
    g.color('#ffc02e').box(2.0, 0.1, -1.05, 0.5, 0.4, 0.5);
  }
})();
