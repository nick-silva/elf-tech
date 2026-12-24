/* ===== the pirate ship: the sea she sails on, and the other half of the map ===== */
AREA.pirateship = (() => {
  const near = (x, z, a, b, rx, rz, w) => {
    const d = Math.hypot((x - a) / rx, (z - b) / rz);
    return 1 - ease(((d - 1) * Math.min(rx, rz)) / w);
  }; // 1 on an island, gliding to 0 out in the water
  const BANK = [-53, 47, 14.5, 19, 7]; // the long sandbank in the west, where all the pacing is done
  const height = (x, z) => {
    const k = near(x, z, ...BANK);
    return k * (2.1 + 0.35 * Math.sin(x * 0.31 + z * 0.17) + 0.3 * Math.sin(z * 0.27));
  };
  const shoal = (x, z) =>
    Math.max(
      near(x, z, -53, 47, 20, 24, 9),
      near(x, z, -50, -46, 13, 13, 9),
      near(x, z, 48, -46, 14, 13, 8),
      near(x, z, 49, 49, 13, 13, 9),
      near(x, z, 60, 1, 11, 12, 8),
      near(x, z, -60, 2, 8, 9, 7)
    );
  const DEEP = ['#2a83cf', '#2c8bd6', '#2f8fd8', '#2780cb'],
    LAG = ['#4fc3d9', '#58cadd', '#4cbcd6'],
    SAND = ['#f0d79a', '#edd292', '#f3dca4'],
    ROCK = ['#7f8ca3', '#8a97ae', '#98a5ba', '#74819a'],
    W = '#a9713c',
    w = '#c08a4a',
    D = '#6d4630';
  // a lump of rock: a crooked block with a flat top, so it can be stood on
  const rock = (g, x, y, z, a, h, b, k = 0) =>
    g.color(ROCK[(k + 40) % 4]).solid(
      [
        [x - a, y, z - b * 0.9],
        [x + a * 0.9, y, z - b],
        [x + a, y, z + b * 0.9],
        [x - a * 0.9, y, z + b],
        [x - a * 0.78, y + h, z - b * 0.7],
        [x + a * 0.7, y + h, z - b * 0.78],
        [x + a * 0.78, y + h, z + b * 0.7],
        [x - a * 0.7, y + h, z + b * 0.78]
      ],
      SIX
    );
  const palm = (g, lean, h, top) => {
    const n = 6;
    for (let i = 0; i < n; i++)
      g.color(i % 2 ? '#8a5a33' : '#7a4a26').solid(
        [
          [-1, 0],
          [1, 0],
          [1, 1],
          [-1, 1]
        ]
          .flatMap(([s, j]) => {
            const u = (i + j) / n,
              x = lean * u,
              y = h * u - (j ? 0 : 0.3),
              r = 0.95 - u * 0.3;
            return [
              [x, y, s * r],
              [x + (lean ? 0.55 : r), y - (lean ? 0.8 : 0), s * r]
            ];
          })
          .map(v => v),
        [
          [0, 2, 4, 6],
          [1, 7, 5, 3],
          [0, 1, 3, 2],
          [6, 4, 5, 7],
          [0, 6, 7, 1],
          [2, 3, 5, 4]
        ]
      );
    inside(g, [T3(lean, h, 0)], () => {
      g.color('green');
      for (let i = 0; i < 7; i++)
        inside(g, [RY(i * 0.8976 + 0.4)], () =>
          g.solid(
            [
              [0.2, 0.1, -0.4],
              [0.2, 0.1, 0.4],
              [2.8, 0.9, -1],
              [2.8, 0.9, 1],
              [5.4, -1.4, 0],
              [2.7, 0.5, 0]
            ].map(v => [v[0] * top, v[1] * top, v[2] * top]),
            [
              [0, 1, 3, 2],
              [2, 3, 4],
              [1, 0, 5],
              [3, 1, 5],
              [0, 2, 5],
              [5, 2, 4],
              [3, 5, 4]
            ]
          )
        );
      g.color('brown').ball(0.5, -0.5, 0.6, 0.42, 6).ball(-0.6, -0.5, 0.2, 0.42, 6);
    });
  };
  const barrel = (g, x, z, h = 2.4, r = 1.35) => {
    g.color(w)
      .cyl(x, -0.3, z, r * 0.88, r, h * 0.5 + 0.3, 10, false)
      .cyl(x, h * 0.5, z, r, r * 0.88, h * 0.5, 10);
    g.color(D)
      .cyl(x, h * 0.22, z, r * 1.02, r * 1.04, 0.22, 10, false)
      .cyl(x, h * 0.72, z, r * 1.04, r * 1.02, 0.22, 10, false);
  };
  return {
    lines: 0.4,
    sky: ['#1f74c4', '#bfe9f5', 0, 0],
    fog: '#a9dcef',
    near: 66,
    far: 190,
    bench: { sky: ['#0d4f9e', '#8fd3f2', 0.1], fog: '#8fd3f2', mat: '#d6eefb', shadow: [0.02, 0.12, 0.3] },
    // eight cogs out here. The order never changes, because saved games count them
    cogs: [
      [-61, 7.6, 1.6],
      [66.2, 7.3, 6.2],
      [0, 1.9, -61],
      [54.6, 1.4, -46],
      [57.6, 9.3, -46],
      [50.5, 14.4, 49],
      [5.6, 10.1, 65.4],
      [-67.7, 8.3, 53]
    ],
    clues: {
      0: 'The cog on the iceberg: go up it like stairs, lowest ledge first. The penguin will not help, but it will watch.',
      1: 'The cog on the sandcastle: in at the gate, up the blocks inside, and along the top of the wall.',
      3: 'The cog in the wreck is under the deck. Walk round to the broken end and go in there.',
      4: 'The cog at the top of the wreck: the deck is one long ramp. It starts under water and ends in the sky.',
      5: 'The cog on the skull: there are steps up the back of its head. It will not feel a thing.',
      6: 'The cog on the fishing hut: get up by the barrels, climb the crates beside the hut, then hop on the roof.',
      7: 'The cog in the palm that leans: the trunk leans so much that you can walk up it. Slowly.'
    },
    palm,
    rock,
    barrel,
    floor(L) {
      const g = L.g,
        q = (x, z, n) => Math.abs(Math.round(x * 7.3 + z * 3.1)) % n;
      L.land(
        height,
        (x, z, y) =>
          y > 0.75 ? SAND[q(x, z, 3)] : y > 0.3 ? '#d9c58e' : shoal(x, z) > 0.45 ? LAG[q(x, z, 3)] : DEEP[q(x, z, 4)],
        { n: 28, tray: '#f4f7fb', rim: 1.4 }
      );
      // ripples in the dry sand
      g.edge = hex('#d2b36c');
      let s = 9;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 46; i++) {
        const x = -53 + (r() - 0.5) * 30,
          z = 47 + (r() - 0.5) * 38;
        if (L.h(x, z) < 1.3 || L.h(x + 1.6, z) < 1.3) continue;
        for (let k = 0; k < 3; k++) {
          const a = x + k * 0.8,
            b = a + 0.8;
          g.line([a, L.h(a, z) + 0.04, z + (k % 2) * 0.3], [b, L.h(b, z) + 0.04, z + ((k + 1) % 2) * 0.3]);
        }
      }
      g.edge = null;
    },
    things(L) {
      // the lighthouse: a rock, a striped tower, and steps all the way round it with a rope to lean on
      L.put(-50, -46, g => {
        g.color('#7f8ca3').cyl(0, -0.4, 0, 10.5, 9.4, 1.9, 11);
        rock(g, -8.6, -0.4, 4.4, 2.8, 3.3, 2.6, 1);
        rock(g, 5.6, -0.4, -8.4, 3, 2.6, 2.4, 2);
        rock(g, -4, -0.4, -9, 2.4, 4.4, 2.2, 3);
        for (let i = 0; i < 5; i++)
          g.color(i % 2 ? RED : '#ffffff').cyl(0, 1.5 + i * 2.7, 0, 3.5 - i * 0.14, 3.36 - i * 0.14, 2.7, 16, i === 4);
        g.color('dark').box(0, 1.5, 3.3, 1.7, 2.6, 0.5);
        g.color('gold').ball(0.5, 2.7, 3.6, 0.14, 6);
        for (let i = 0; i < 27; i++) {
          const a = i * 0.3491 + 0.9,
            y = 1.5 + (i + 1) * 0.5;
          inside(g, [RY(a)], () => {
            g.color(i % 2 ? w : W).box(4.75, y - 0.55, 0, 3.3, 0.55, 2.35);
            g.color('#f4ead0').box(6.3, y, 0, 0.22, 1.05, 2.45);
          });
        }
        for (let i = 0; i < 8; i++)
          inside(g, [RY(26 * 0.3491 + 0.9 + 0.56 + i * 0.4363)], () => {
            g.color('#ffffff').box(4.3, 14.35, 0, 4.4, 0.65, 2.9);
            g.color(RED).box(6.3, 15, 0, 0.22, 1.1, 2.9);
          });
        g.color('gold').cyl(0, 15, 0, 1.7, 1.7, 0.4, 12);
        g.color('#fff0b8').cyl(0, 15.4, 0, 1.25, 1.25, 2.3, 10);
        g.color('gold');
        for (let i = 0; i < 4; i++) inside(g, [RY(i * 1.5708 + 0.4)], () => g.box(1.45, 15.4, 0, 0.24, 2.4, 0.24));
        g.color(RED).cyl(0, 17.8, 0, 2.5, 0.3, 2, 12);
        g.color('gold').ball(0, 20, 0, 0.42, 8);
      });
      // a landing stage at its foot. Somebody built it for a very wide boat
      L.put(
        -39.4,
        -41.6,
        g => {
          g.color(D);
          for (const x of [-3.4, 0, 3.4]) for (const s of [-1, 1]) g.cyl(x, -0.4, s * 1.5, 0.32, 0.32, 1.8, 6);
          for (let i = 0; i < 9; i++) g.color(i % 2 ? w : W).box(-4 + i, 1.3, 0, 0.94, 0.4, 3.8);
          g.color(RED).cyl(4, 1.7, -1.5, 0.34, 0.3, 1.1, 8).cyl(4, 1.7, 1.5, 0.34, 0.3, 1.1, 8);
        },
        { r: -0.42 }
      );
      // the wreck: half of a ship, on a reef, with her nose in the air
      L.put(
        48,
        -46,
        g => {
          const a = 12,
            top = x => 0.1 + (x + a) * 0.325,
            F = (x0, x1, z0, z1, d, c) =>
              g.color(c).solid(
                [
                  [x0, top(x0) - d, z0],
                  [x1, top(x1) - d, z0],
                  [x1, top(x1) - d, z1],
                  [x0, top(x0) - d, z1],
                  [x0, top(x0), z0],
                  [x1, top(x1), z0],
                  [x1, top(x1), z1],
                  [x0, top(x0), z1]
                ],
                SIX
              );
          for (let i = 0; i < 8; i++) F(-13.5 + i * 3.2, -10.3 + i * 3.2, -4.4, 4.4, 0.45, i % 2 ? '#8d6a45' : '#9c7750'); // the deck is one long ramp
          for (const s of [-1, 1]) {
            const z0 = s > 0 ? 4.1 : -4.6,
              z1 = z0 + 0.5;
            g.color(D).solid(
              [
                [-3, -0.4, z0],
                [12, -0.4, z0],
                [12, -0.4, z1],
                [-3, -0.4, z1],
                [-3, top(-3) - 0.3, z0],
                [12, top(12) - 0.3, z0],
                [12, top(12) - 0.3, z1],
                [-3, top(-3) - 0.3, z1]
              ],
              SIX
            );
            const T = (x0, x1) =>
              g.color('shipteal').solid(
                [
                  [x0, top(x0), z0],
                  [x1, top(x1), z0],
                  [x1, top(x1), z1],
                  [x0, top(x0), z1],
                  [x0, top(x0) + 1.1, z0],
                  [x1, top(x1) + 1.1, z0],
                  [x1, top(x1) + 1.1, z1],
                  [x0, top(x0) + 1.1, z1]
                ],
                SIX
              );
            T(-6, 2.5);
            T(4.3, 12);
          }
          g.color(D).box(-3, -0.4, 0, 0.5, top(-3) - 0.1, 9); // no crawling into the narrow end
          g.color('#5b3820');
          for (const x of [4, 8]) g.box(x, -0.4, -3.9, 0.4, top(x), 0.4).box(x, -0.4, 3.9, 0.4, top(x), 0.4);
          g.color(W).box(1, -0.4, -2.6, 2.2, 1.9, 2.2).box(1.2, 1.5, -2.7, 1.6, 1.4, 1.6);
          inside(g, [T3(-1.6, 3.2, 2.7), RZ(0.42)], () => {
            g.color('shipoak').cyl(0, -0.6, 0, 0.6, 0.48, 10.5, 8);
            g.color('shipdark').box(0, 7.6, -0.6, 0.4, 0.4, 7);
            g.color('shipcloth').solid(
              [
                [0.1, 7.6, -3.2],
                [0.1, 7.6, 3.2],
                [0.6, 3.6, 2.2],
                [0.9, 4.4, 0.6],
                [0.8, 3.2, -0.4],
                [0.4, 5, -1.6],
                [0.7, 4.2, -2.6]
              ],
              [[0, 1, 2, 3, 4, 5, 6]]
            );
          });
          g.color('gold').ball(12.6, top(12) + 0.3, 0, 0.9, 8);
          rock(g, -9, -0.4, -7.4, 2.6, 2.4, 2.2, 1);
          rock(g, 5, -0.4, 8, 3, 1.9, 2, 2);
        },
        { r: 0 }
      );
      // the skull: whoever carved it had a good eye for teeth
      L.put(49, 49, g => {
        const B1 = '#e9e2cf',
          B2 = '#d8cfb8';
        g.color('#7f8ca3').cyl(0, -0.4, 0, 11, 10, 1.7, 11);
        rock(g, -11, -0.4, 1.4, 2.4, 1.1, 3, 2);
        g.color(B2).box(-1, 1.2, 0, 11, 0.5, 9.6);
        g.color(B1).box(-1, 1.7, 5, 9, 4.2, 2).box(-1, 1.7, -5, 9, 4.2, 2).box(4.4, 1.7, 0, 2.4, 4.2, 9);
        g.color(B2).box(-1, 5.6, 0, 11.4, 0.9, 12);
        g.color('#fffaf0');
        for (let i = -2; i < 3; i++) g.box(-6.2, 4.95, i * 1.55, 0.7, 0.7, 1.25);
        for (const i of [-2, 2]) g.box(-6.1, 1.7, i * 1.55, 0.7, 0.55, 1.25);
        g.color(B1).cyl(0, 6.5, 0, 6.6, 7.3, 2.4, 14).cyl(0, 8.9, 0, 7.3, 6.2, 2.4, 14, false).cyl(0, 11.3, 0, 6.2, 2.6, 1.7, 14);
        g.color('#2b2f3d');
        for (const s of [-1, 1])
          inside(g, [T3(-6.75, 9.1, s * 2.7), RZ(Math.PI / 2 - 0.05)], () => g.cyl(0, 0, 0, 1.75, 1.75, 0.5, 12));
        g.solid(
          [
            [-7.2, 6.7, -0.7],
            [-7.2, 6.7, 0.7],
            [-7.35, 8, 0],
            [-6.4, 6.7, -0.7],
            [-6.4, 6.7, 0.7],
            [-6.4, 8, 0]
          ],
          [
            [0, 1, 2],
            [3, 5, 4],
            [0, 2, 5, 3],
            [2, 1, 4, 5],
            [1, 0, 3, 4]
          ]
        );
        [
          [8.6, 5.8, 3],
          [9.8, 2.2, 4.8],
          [9.6, -1.6, 6.6],
          [7.4, -5, 8.3],
          [4, -7.4, 9.9]
        ].forEach(([x, z, y], i) => rock(g, x, 1, z, 2.8, y - 1, 2.8, i));
      });
      // a fishing hut on stilts, and barrels all the way out to it
      L.put(
        4,
        64.5,
        g => {
          g.color(D);
          for (const x of [-4, 4]) for (const z of [-3.6, 3.6]) g.cyl(x, -0.4, z, 0.42, 0.36, 5.4, 7);
          for (let i = 0; i < 6; i++) g.color(i % 2 ? w : W).box(-4.2 + i * 1.68, 4.8, 0, 1.62, 0.5, 9);
          g.color('shipteal').box(1.4, 5.3, 3.6, 5.6, 3, 0.4).box(4.1, 5.3, 0.9, 0.4, 3, 5.6).box(1.4, 5.3, -1.9, 5.6, 1.1, 0.3);
          g.color(D).box(-1.2, 5.3, 3.6, 0.4, 3.3, 0.4).box(-1.2, 5.3, -1.9, 0.4, 3.3, 0.4);
          g.color(RED).solid(
            [
              [-2.2, 8.4, -2.7],
              [5, 8.4, -2.7],
              [5, 8.4, 4.5],
              [-2.2, 8.4, 4.5],
              [-2.2, 9.5, 0.9],
              [5, 9.5, 0.9]
            ],
            [
              [0, 1, 2, 3],
              [4, 5, 1, 0],
              [5, 4, 3, 2],
              [0, 3, 4],
              [2, 1, 5]
            ]
          );
          g.color(W).box(2.9, 5.3, -3.4, 2, 1.8, 2);
          g.color(w).box(0.4, 5.3, -3.4, 1.2, 0.8, 1.2);
          inside(g, [T3(-4, 5.2, -3), RZ(0.9), RX(-0.5)], () => g.color('#c9a15a').cyl(0, 0, 0, 0.13, 0.06, 7, 5));
        },
        { y: -0.6 }
      );
      [
        [-29, 57.5, 2.2],
        [-25, 60, 2.2],
        [-21, 58, 2.3],
        [-17, 60.6, 2.4],
        [-13, 59, 2.4],
        [-8.8, 61.4, 2.6],
        [-3.9, 62.4, 3.7]
      ].forEach(([x, z, h], i) =>
        L.put(
          x,
          z,
          g => {
            barrel(g, 0, 0, h, i === 6 ? 2.1 : 1.9);
            if (i === 6)
              g.color(W).solid(
                [
                  [-1, 3.5, -1.1],
                  [3.1, 4.5, -1.1],
                  [3.1, 4.5, 1.1],
                  [-1, 3.5, 1.1],
                  [-1, 3.76, -1.1],
                  [3.1, 4.78, -1.1],
                  [3.1, 4.78, 1.1],
                  [-1, 3.76, 1.1]
                ],
                SIX
              );
          },
          { y: -0.1 }
        )
      );
      // the palm that can't stand up straight
      L.put(-60, 58, g => {
        inside(g, [RY(2.57)], () => palm(g, 9, 6.4, 0.9));
        rock(g, 2.6, -0.4, -1.5, 1.2, 1.1, 1, 1);
      });
      for (const [x, z, h, r] of [
        [-42, 57, 7.5, 1],
        [-64, 37, 8.2, 2.4],
        [58.5, 9.8, 7, 0.3]
      ])
        L.put(x, z, g => palm(g, 0, h, 0.95), { r });
      // a sandcastle, with a moat, because there is a whole sea to choose from
      L.put(60, 0, g => {
        const S = '#efd596',
          T = '#e2c27c',
          tw = (x, z, h) => {
            g.color(S).cyl(x, 0.9, z, 2.5, 2.2, h, 10);
            g.color(T);
            for (let i = 0; i < 5; i++) inside(g, [T3(x, 0, z), RY(i * 1.2566)], () => g.box(1.75, 0.9 + h, 0, 0.8, 0.65, 0.9));
          };
        g.color(T).cyl(0, -0.4, 0, 11.6, 10.2, 1.4, 14);
        for (const [x, z, h] of [
          [-6, -6.2, 5.2],
          [-6, 6.2, 5.2],
          [6.2, -6.2, 5.2],
          [6.2, 6.2, 5.2]
        ])
          tw(x, z, h);
        g.color(S)
          .box(0, 0.9, -6.2, 9, 3.6, 2.2)
          .box(0, 0.9, 6.2, 9, 3.6, 2.2)
          .box(6.2, 0.9, 0, 2.2, 3.6, 9)
          .box(-6, 0.9, -3.6, 2, 3.6, 3)
          .box(-6, 0.9, 3.6, 2, 3.6, 3);
        g.color(T).box(2.6, 0.9, 3, 3, 1.8, 3).box(-0.6, 0.9, 3.4, 2.8, 0.9, 2.6);
        g.color('brown').cyl(-6, 5.6, -6.2, 0.1, 0.1, 3.4, 5);
        g.color(RED).solid(
          [
            [-5.9, 8.9, -6.2],
            [-3.4, 8.1, -6.2],
            [-5.9, 7.4, -6.2],
            [-5.9, 8.9, -6.1],
            [-3.4, 8.1, -6.1],
            [-5.9, 7.4, -6.1]
          ],
          [
            [0, 1, 2],
            [3, 5, 4],
            [0, 3, 4, 1],
            [1, 4, 5, 2],
            [2, 5, 3, 0]
          ]
        );
        g.color('pink').ball(-7.4, 3.6, 3.2, 0.5, 6).ball(-7.2, 3.4, -3.2, 0.5, 6);
      });
      // a bucket and a spade, for whoever built it. They were called in for lunch
      L.put(52, -13, g => {
        g.color(RED).cyl(0, -0.4, 0, 2.5, 3.2, 5.2, 14, false).cyl(0, 3.6, 0, 3, 3, 0.2, 14);
        g.color('#ffffff').cyl(0, 4.4, 0, 3.32, 3.38, 0.5, 14, false);
      });
      // the iceberg, a long way from anywhere
      L.put(-61, 1.6, g => {
        const I = ['#e8f7ff', '#d4eefc', '#f7fcff'],
          b = (x, z, y, a, h, d, k) =>
            g.color(I[k]).solid(
              [
                [x - a, y, z - d],
                [x + a * 0.9, y, z - d * 0.9],
                [x + a, y, z + d],
                [x - a * 0.92, y, z + d * 0.94],
                [x - a * 0.84, y + h, z - d * 0.8],
                [x + a * 0.72, y + h, z - d * 0.8],
                [x + a * 0.84, y + h, z + d * 0.8],
                [x - a * 0.76, y + h, z + d * 0.82]
              ],
              SIX
            );
        b(0, 0, -0.4, 8, 2.1, 9, 0);
        b(5.4, 6.5, -0.4, 3, 1.3, 2.6, 1);
        b(-1.2, -1, 1.7, 5.8, 1.9, 6.2, 1);
        b(0, 0, 3.6, 3.7, 2.1, 4, 2);
        b(-3.6, -5.4, 1.7, 2, 4.6, 2, 0);
        inside(g, [T3(3.6, 1.7, 5)], () => {
          g.color('dark').cyl(0, 0.1, 0, 0.62, 0.5, 1.3, 10).ball(0, 1.7, 0, 0.5, 10);
          g.color('white').ball(0.26, 0.75, 0.1, 0.48, 8, 1.3);
          g.color('orange')
            .box(0.62, 1.55, 0, 0.5, 0.16, 0.26)
            .box(0.3, 0, -0.28, 0.7, 0.12, 0.36)
            .box(0.3, 0, 0.28, 0.7, 0.12, 0.36);
          g.color('white').ball(0.4, 1.85, 0.22, 0.1, 6).ball(0.4, 1.85, -0.22, 0.1, 6);
        });
      });
      // the plug. This is still a paddling pool on a workbench, whatever the lighthouse says
      L.put(0, -61, g => {
        g.color('#343a48').cyl(0, -0.3, 0, 5.4, 4.8, 1, 24).cyl(0, 0.7, 0, 2.2, 1.7, 0.6, 16);
        g.color('#c7d0dc');
        for (let i = 0; i < 8; i++) {
          const t = i / 7,
            y = 1.4 + t * 0.5 + Math.sin(t * Math.PI) * -0.4;
          inside(g, [T3(1.2 + i * 1.5, y, -i * 1.45), RY(0.77), RX(i % 2 ? 0 : Math.PI / 2)], () =>
            g
              .box(0, -0.12, 0, 0.3, 0.24, 1.7)
              .box(0.7, -0.12, 0, 0.3, 0.24, 1.7)
              .box(0.35, -0.12, 0.75, 0.5, 0.24, 0.24)
              .box(0.35, -0.12, -0.75, 0.5, 0.24, 0.24)
          );
        }
      });
      // stray rocks, a bell buoy, and a boot
      for (const [x, z, k] of [
        [-66, -20, 1],
        [30, -63, 1.2],
        [-26, -64, 0.9],
        [66, -22, 1.1],
        [26, 66, 0.9]
      ])
        L.put(
          x,
          z,
          g => {
            rock(g, 0, -0.3, 0, 2.4 * k, 2.4 * k, 2 * k, Math.round(k * 10));
            rock(g, 2.6 * k, -0.3, 1.2, 1.5 * k, 1.5 * k, 1.4 * k, 3);
          },
          { y: -0.1 }
        );
      L.put(30, -34, g => {
        g.color(RED).cyl(0, -0.3, 0, 1.6, 1.3, 1.9, 10);
        g.color('#ffffff').cyl(0, 0.6, 0, 1.52, 1.48, 0.5, 10, false);
        g.color('dark');
        for (let i = 0; i < 3; i++) inside(g, [RY(i * 2.094), T3(0.8, 1.6, 0), RZ(0.22)], () => g.box(0, 0, 0, 0.16, 2.6, 0.16));
        g.color('gold').cyl(0, 2.9, 0, 0.62, 0.3, 0.8, 8);
      });
    }
  };
})();

QUESTS.pirateship = (() => {
  const A = AREA.pirateship,
    D2 = '#6d4630',
    PACE = 1.5,
    LIGHT = [-50, 15, -46],
    STONE = [-55.6, 0, 56.4],
    SKULL = [49, 9, 49],
    HUT = [4, 6, 64.5],
    DOCK = [-30.5, 0.3, -37.5],
    HORN = [-47.1, 15, -46],
    NAMES = { light: 'the light', skull: 'the skull', hut: 'the hut on stilts' },
    AT = { light: LIGHT, skull: SKULL, hut: HUT };
  // three maps. Whoever plays it again gets the next one: [how many paces, toward what], twice
  const MAPS = [
    [
      [12, 'light'],
      [8, 'skull']
    ],
    [
      [8, 'skull'],
      [10, 'light']
    ],
    [
      [14, 'light'],
      [6, 'hut']
    ]
  ];
  const SCRAPS = [
    [-47.5, 15.1, -49.9],
    [57.4, 6.9, -47.6],
    [46.8, 1.7, 49],
    [0.6, 4.8, 67]
  ]; // the light, the wreck, the skull, the hut
  const go = (from, [n, k]) => {
    const x = AT[k][0] - from[0],
      z = AT[k][2] - from[2],
      l = Math.hypot(x, z);
    return [from[0] + (x / l) * n * PACE, 0, from[2] + (z / l) * n * PACE];
  };
  const way = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]),
    mix = (a, b, k) =>
      '#' +
      hex(a)
        .map((v, i) =>
          Math.round(clamp(lerp(v, hex(b)[i], k)) * 255)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
  const plan = q => MAPS[clamp((q.S && q.S.v.map) | 0, 0, MAPS.length - 1)],
    ground = (x, z) => (RUN.w ? Math.max(-0.1, A_h(x, z)) : 0),
    A_h = (x, z) => RUN.w.still.floor(x, z, 6, true);
  const lay = q => {
    const M = plan(q),
      a = go(STONE, M[0]),
      b = go(a, M[1]);
    a[1] = ground(a[0], a[2]);
    b[1] = ground(b[0], b[2]);
    q.mark = a;
    q.spot = b;
    const put = (k, p) => {
      const c = q.P[k];
      c.d.at = p.slice();
      c.at.set(...p);
    };
    put('flag', a);
    put('chest', b);
    put('lid', b);
    put('shell', [b[0], b[1] + 0.9, b[2]]);
    if (q.did('horn')) q.P.shell.at.set(...HORN);
  };
  const paces = (q, a) => Math.hypot(RUN.p.x - a[0], RUN.p.z - a[2]) / PACE,
    words = q => {
      const M = plan(q);
      return [
        'Start under the palm that cannot stand up straight.',
        `${M[0][0]} paces toward ${NAMES[M[0][1]]}.`,
        `From there, ${M[1][0]} paces toward ${NAMES[M[1][1]]}.`,
        'Dig. Then call the crew. She has waited long enough.'
      ];
    };
  const got = (q, i) => q.did('map') || !!((q.S.v.map4 >> i) & 1),
    onSand = p => Math.hypot((p.x + 53) / 17, (p.z - 47) / 21.5) < 1.06 && p.y > 0.9 && p.y < 4;
  /* ---- the whale: round the whole sea and back to her stage by the lighthouse ---- */
  const TRIP = 50,
    path = t => {
      const a = -2.35 + t * Math.PI * 2,
        e = ease(Math.min(1, Math.min(t, 1 - t) * 7));
      return [lerp(DOCK[0], Math.sin(a) * 34, e), lerp(DOCK[2], 3 + Math.cos(a) * 41, e)];
    };
  const hops = q =>
      q.gears(21)
        ? [
            [0.2, 7],
            [0.5, 13],
            [0.8, 7]
          ]
        : [[0.5, 7]],
    WIDE = 0.065,
    air = (q, t) => {
      for (const [m, h] of hops(q)) {
        const u = (t - m) / WIDE;
        if (Math.abs(u) < 1) return h * (1 - u * u) ** 2;
      }
      return 0;
    };
  const whale = g => {
    const B = '#3d6fb8',
      L = '#e4f0fb',
      S = (x, y, z, a, b, c, col, n = 12) =>
        inside(g, [T3(x, y, z), new THREE.Matrix4().makeScale(a, b, c)], () => g.color(col).ball(0, 0, 0, 1, n));
    g.noEdge = true;
    S(0, 0.4, 1, 4, 2.5, 8.4, B, 16);
    S(0, -0.1, 3.2, 3.75, 2.25, 6.6, L, 14);
    S(0, 0.9, -6, 2.4, 1.5, 4.6, B, 10);
    g.noEdge = false;
    for (const s of [-1, 1]) {
      g.color('white').ball(s * 3.35, 0.75, 5.6, 0.52, 8);
      g.color('dark').ball(s * 3.68, 0.78, 5.85, 0.3, 8);
      g.color(B).solid(
        [
          [s * 3.4, 0.9, 3.6],
          [s * 3.4, 0.9, 0.6],
          [s * 6.4, 1.1, -1.2],
          [s * 6.6, 1.1, 0.4],
          [s * 3.4, 0.4, 3.6],
          [s * 3.4, 0.4, 0.6],
          [s * 6.4, 0.8, -1.2],
          [s * 6.6, 0.8, 0.4]
        ],
        s > 0
          ? [
              [0, 3, 2, 1],
              [4, 5, 6, 7],
              [0, 4, 7, 3],
              [3, 7, 6, 2],
              [2, 6, 5, 1],
              [1, 5, 4, 0]
            ]
          : flip([
              [0, 3, 2, 1],
              [4, 5, 6, 7],
              [0, 4, 7, 3],
              [3, 7, 6, 2],
              [2, 6, 5, 1],
              [1, 5, 4, 0]
            ])
      );
    }
    g.color('#2b5596').cyl(0, 2.72, 5, 0.62, 0.5, 0.24, 10);
    g.color('dark').cyl(0, 2.94, 5, 0.34, 0.34, 0.05, 8);
    // somebody hoped for passengers: a deck, a rail, a bench and a lamp
    g.color('shipoak').box(0, 2.4, -0.6, 5.6, 0.5, 6.4);
    g.edge = hex('#6b4a28');
    for (let i = -2; i < 3; i++) g.line([i, 2.92, -3.8], [i, 2.92, 2.6]);
    g.edge = null;
    g.color('gold');
    for (const s of [-1, 1]) g.box(s * 2.7, 2.9, -2.4, 0.2, 0.9, 2.8).box(s * 2.7, 2.9, 2.1, 0.2, 0.9, 0.8);
    g.box(0, 2.9, -3.7, 5.6, 0.9, 0.2);
    g.color(RED).box(0, 2.9, -3.05, 3.4, 0.55, 0.9);
    g.color('brown').cyl(-2.5, 2.9, -3.5, 0.12, 0.1, 4.4, 6);
    g.color('gold').ball(-2.5, 7.4, -3.5, 0.3, 6);
  };
  const shell = (g, k = 1) => {
    g.color('#ffb3a0');
    for (let i = 0; i < 6; i++)
      inside(g, [RZ(-0.35), T3(0, i * 0.34 * k, 0)], () =>
        g.color(i % 2 ? '#ffd9c4' : '#ff9f8a').cyl(0, 0, 0, (0.95 - i * 0.15) * k, (0.86 - i * 0.16) * k, 0.36 * k, 9)
      );
    g.color('#fff0e6').ball(0.5 * k, 0.1 * k, 0.5 * k, 0.5 * k, 8);
    g.color('gold').cyl(0.72 * k, 1.75 * k, 0, 0.2 * k, 0.28 * k, 0.3 * k, 8);
  };
  const ODD = [
    'A boot. Left foot. It has been here since the last person who guessed.',
    'A biscuit tin with a note in it. The note says nice try.',
    'You have dug up a crab. The crab has filled the hole in again. It has views.',
    'One spoon. Ma Ladle has been looking for that spoon since Tuesday.',
    'Sand, and under it some more sand. It is good sand, though.',
    'A smaller spade. We do not talk about how it got there.'
  ];
  const ASIDE = [
    'Excuse me. Which Pole is this? I was promised the other one.',
    'I have been told to wait here for a bigger iceberg.',
    'I am not lost. I am early.',
    'Do you sell fish? No? Then what are we even talking about.'
  ];
  // the map itself, on the screen: a torn sheet, the bay as the gulls see it, and four lines in good handwriting
  const chart = q => {
    const k = (q.mapK = clamp((q.mapK || 0) + DT * 4)),
      w = Math.min(330, W - 40),
      h = w * 1.04,
      x = (W - w) / 2,
      y = Math.max(wide ? 84 : 118, RUN.tipEnd && RUN.tipEnd[0] > NOW - 0.1 ? RUN.tipEnd[1] + 8 : 0),
      S = w / 158,
      X = v => x + w / 2 + v * S,
      Y = v => y + 6 + (v + 76) * S * 0.78,
      ink = '#5b3a1e',
      M = plan(q);
    G2.save();
    G2.globalAlpha = k;
    for (let i = 0; i < 4; i++) {
      const R = i & 1,
        Bt = i >> 1,
        qx = x + (R ? w / 2 : 0),
        qy = y + (Bt ? w * 0.39 : 0),
        id = [0, 1, 3, 2][i],
        on = got(q, id);
      if (!on) {
        G2.setLineDash([5, 5]);
        G2.strokeStyle = 'rgba(255,255,255,.6)';
        G2.lineWidth = 1.5;
        G2.strokeRect(qx + 5, qy + 5, w / 2 - 10, w * 0.39 - 10);
        G2.setLineDash([]);
        text('?', qx + w / 4, qy + w * 0.23, 34, { al: 'center', w: 700, a: 0.7 * k });
        G2.globalAlpha = k;
        continue;
      }
      G2.fillStyle = '#f1dfae';
      G2.beginPath();
      const j = n => ((n * 37 + i * 11) % 7) - 3,
        N = 7,
        a = w / 2,
        b = w * 0.39;
      for (let n = 0; n <= N; n++) G2[n ? 'lineTo' : 'moveTo'](qx + (a * n) / N, qy + (Bt ? 0 : j(n) * 0.8 + 2));
      for (let n = 1; n <= N; n++) G2.lineTo(qx + a - (R ? 2 - j(n + 3) * 0.8 : 0), qy + (b * n) / N);
      for (let n = 1; n <= N; n++) G2.lineTo(qx + a - (a * n) / N, qy + b - (Bt ? 2 - j(n + 5) * 0.8 : 0));
      for (let n = 1; n < N; n++) G2.lineTo(qx + (R ? 0 : 2 + j(n + 1) * 0.8), qy + b - (b * n) / N);
      G2.closePath();
      G2.fill();
    }
    const at = (f, a, b, d) => {
        if (!got(q, f)) return;
        G2.save();
        G2.translate(X(a), Y(b));
        G2.strokeStyle = G2.fillStyle = ink;
        G2.lineWidth = 1.8;
        G2.lineJoin = 'round';
        d();
        G2.restore();
      },
      pen = (...P) => {
        G2.beginPath();
        P.forEach(([a, b], i) => (i ? G2.lineTo(a, b) : G2.moveTo(a, b)));
        G2.stroke();
      },
      blob = (r, s = 0.7) => {
        G2.beginPath();
        G2.ellipse(0, 4, r, r * s, 0, 0, 6.3);
        G2.stroke();
      };
    at(0, -50, -46, () => {
      blob(17, 0.5);
      pen([-5, 3], [-3, -17], [3, -17], [5, 3]);
      pen([-4, -4], [4, -7]);
      pen([-4, -10], [3, -13]);
      pen([-4, -17], [0, -23], [4, -17]);
      pen([-9, -19], [-17, -22]);
      pen([9, -19], [17, -22]);
      pen([-9, -16], [-16, -14]);
      pen([9, -16], [16, -14]);
    });
    at(1, 48, -46, () => {
      pen([-17, 6], [16, 6], [16, -10], [-17, 6]);
      pen([-3, -1], [3, -20]);
      pen([-4, -14], [10, -9]);
    });
    at(3, -53, 47, () => {
      G2.fillStyle = 'rgba(214,176,98,.45)';
      G2.beginPath();
      G2.ellipse(0, 0, 17 * S, 21 * S * 0.78, 0, 0, 6.3);
      G2.fill();
      G2.stroke();
      G2.fillStyle = ink;
    });
    at(3, -60, 58, () => {
      pen([0, 2], [-5, -3], [-14, -7]);
      for (const a of [-2.6, -1.8, -1, -0.2, 2.7]) pen([-14, -7], [-14 + Math.cos(a) * 9, -7 + Math.sin(a) * 9]);
    });
    at(3, STONE[0], STONE[2], () => {
      G2.beginPath();
      G2.arc(0, 0, 3.4, 0, 6.3);
      G2.fill();
    });
    at(2, 49, 49, () => {
      G2.beginPath();
      G2.arc(0, -4, 11, 2.6, 6.8);
      G2.stroke();
      pen([-9, 2], [-6, 2], [-6, 9], [6, 9], [6, 2], [9, 2]);
      for (const s of [-1, 1]) {
        G2.beginPath();
        G2.arc(s * 4, -4, 2.6, 0, 6.3);
        G2.fill();
      }
      pen([-2, 9], [-2, 5]);
      pen([2, 9], [2, 5]);
    });
    at(2, 4, 64.5, () => {
      pen([-8, 5], [-8, -6], [8, -6], [8, 5]);
      pen([-10, -6], [0, -14], [10, -6]);
    });
    if (q.did('map')) {
      G2.strokeStyle = 'rgba(91,58,30,.55)';
      G2.lineWidth = 1.4;
      G2.strokeRect(X(-14), Y(-19), 28 * S, 42 * S * 0.78);
      const p = RUN.p;
      dot(X(p.x), Y(p.z), 5, '#fff', k);
      dot(X(p.x), Y(p.z), 3.6, RED, k);
    } else {
      const p = RUN.p;
      dot(X(p.x), Y(p.z), 5, '#fff', k);
      dot(X(p.x), Y(p.z), 3.6, RED, k);
    }
    const L = words(q),
      y1 = y + w * 0.8,
      done = [q.did('palm'), q.did('flag'), q.did('dig'), q.did('ride')];
    let yy = y1 + 25;
    const rows = L.map((t, i) => (got(q, [3, 0, 2, 1][i]) ? wrap(`${i + 1}. ${t}`, w - 30, 18) : [`${i + 1}. ~ ~ ~ ~ ~ ~`])),
      hh = rows.flat().length * 22 + 20;
    G2.globalAlpha = k;
    G2.fillStyle = '#f1dfae';
    G2.fillRect(x, y1, w, hh);
    rows.forEach((r, i) =>
      r.forEach(t => {
        text(t, x + 15, yy, 18, { c: done[i] ? '#a68a5e' : '#4a2c12', w: 600, a: k });
        yy += 22;
      })
    );
    G2.restore();
    G2.globalAlpha = 1;
  };
  shipHook(RUN, 'hud', function (was) {
    was();
    const q = QUEST,
      s = q.on && q.on === QUESTS.pirateship && q.step && q.step.id;
    if (!q.on || q.on !== QUESTS.pirateship) return;
    if (/^(flag|dig)$/.test(s || '') && !this.ride && !this.pickWho && !q.mapOpen) {
      const n = Math.round(paces(q, s === 'flag' ? STONE : q.mark)),
        p = this.p;
      if (n < 40 && onSand(p)) {
        const a = project(p.x, p.y + 4.3, p.z),
          t = `${n} pace${n === 1 ? '' : 's'}`;
        if (a[2] < 1) {
          rect(a[0] - 44, a[1] - 20, 88, 28, NAVY, 0.8);
          text(t, a[0], a[1], 20, { al: 'center', w: 700, c: GOLD });
        }
      }
    }
    if (q.mapOpen && !this.pickWho) chart(q);
    else q.mapK = 0;
  });
  return {
    name: 'The whale who wanted a crew',
    lock: 'Half a map is only a drawing. Somebody tore this one up on purpose.',
    nudge:
      'Six small rings under your name. Somebody tore up a map in this bath, and the bits are still about. Look on the tall things.',
    trophy(g) {
      g.color('#2b7fd0').cyl(0, 0, 0, 1.05, 0.98, 0.3, 16);
      g.color('#e6f6ff').cyl(0, 0.28, 0, 0.92, 0.7, 0.1, 14);
      inside(g, [T3(0, 1.05, -0.05), RX(-0.26), new THREE.Matrix4().makeScale(0.135, 0.135, 0.135)], () => {
        whale(g);
        inside(g, [T3(0, 0.8, -9.8)], () => fluke(g));
      });
      g.color('#dff4ff');
      for (let i = 0; i < 5; i++)
        inside(g, [T3(0, 1.62, 0.6), RY(i * 1.2566), RZ(-0.5)], () => g.cyl(0, 0, 0, 0.05, 0.1, 0.75, 6));
    },
    gears: {
      why: '21 gold cogs fell out of the lighthouse clockwork. It turns the lamp. Without them it is a very tall house with stairs on the outside.',
      rack: i => {
        const a = 26 * 0.3491 + 0.9 + 0.5 + (i / 21) * 3.4;
        return [-50 + Math.cos(a) * 6.75, 15.75 + (i % 2) * 0.35, -46 - Math.sin(a) * 6.75, a + Math.PI / 2, 0.72];
      },
      marks: [
        [
          5,
          'Five cogs round the gallery, and the lamp has come on by itself. With the map in your hand you can see a thin line of light where it wants you to walk.'
        ],
        [12, 'Twelve cogs. The lamp is turning. Two ships have waved, and one of them was ours.']
      ],
      all: 'All 21 cogs, and the lamp keeps perfect time. There is somebody in this sea who has been waiting for that signal. I hope you like jumping.'
    },
    still(g) {
      // a flat stone with two feet on it, and the stand for the horn up on the gallery
      const y = ground(STONE[0], STONE[2]);
      g.at(STONE[0], y - 0.1, STONE[2], way(STONE, LIGHT));
      g.color('#8c97a6').cyl(0, 0, 0, 1.7, 1.55, 0.3, 9);
      g.color('#4a5468');
      for (const s of [-1, 1]) g.box(s * 0.45, 0.3, 0.1, 0.5, 0.04, 0.9).box(s * 0.45, 0.3, -0.6, 0.42, 0.04, 0.3);
      g.at(HORN[0], HORN[1] - 0.1, HORN[2]);
      g.color('gold').cyl(0, 0, 0, 0.7, 0.55, 0.3, 10).cyl(0, 0.3, 0, 0.18, 0.18, 0.5, 8);
      g.at();
    },
    parts: {
      ...Object.fromEntries(
        SCRAPS.map((p, i) => [
          'm' + (i + 1),
          {
            at: p,
            mid: 0.8,
            hide: q => got(q, i),
            draw(g) {
              inside(g, [T3(0, 0.85, 0), RX(0.35)], () => {
                g.color('#f1dfae').solid(
                  [
                    [-0.8, -0.6, 0],
                    [0.7, -0.7, 0],
                    [0.85, 0.1, 0],
                    [0.6, 0.75, 0],
                    [-0.5, 0.65, 0],
                    [-0.9, 0.1, 0],
                    [-0.8, -0.6, 0.06],
                    [0.7, -0.7, 0.06],
                    [0.85, 0.1, 0.06],
                    [0.6, 0.75, 0.06],
                    [-0.5, 0.65, 0.06],
                    [-0.9, 0.1, 0.06]
                  ],
                  [
                    [5, 4, 3, 2, 1, 0],
                    [6, 7, 8, 9, 10, 11]
                  ]
                );
                g.color(RED)
                  .box(i % 2 ? 0.2 : -0.2, -0.2, 0.06, 0.5, 0.1, 0.04)
                  .box(i % 2 ? -0.2 : 0.2, 0.15, 0.06, 0.5, 0.1, 0.04);
              });
            },
            pose(m) {
              m.multiply(T3(0, 0.12 * Math.sin(NOW * 2 + i), 0)).multiply(RY(NOW * 0.9 + i));
            }
          }
        ])
      ),
      // the spade sticks in the sand by the stone. After that it goes where he goes, on his back
      spade: {
        at: [STONE[0] + 1.9, 0, STONE[2] - 1.2],
        hide: q => q.did('palm') && !(q.step && /flag|dig/.test(q.step.id)) && !(q.digT > 0),
        draw(g) {
          g.color('brown').cyl(0, 0.5, 0, 0.1, 0.1, 2.2, 7);
          g.color('steel').box(0, -0.5, 0, 0.85, 1.1, 0.12);
          g.color('gold').box(0, 2.6, 0, 0.8, 0.16, 0.2);
        },
        pose(m, q, c) {
          if (!q.did('palm')) {
            c.at.y = ground(c.at.x, c.at.z) + 0.2;
            m.makeRotationZ(0.16).setPosition(c.at.x, c.at.y, c.at.z);
            return;
          }
          const p = RUN.p,
            k = q.digT > 0 ? Math.abs(Math.sin(q.digT * 9)) : 0;
          if (q.digT > 0)
            m.makeRotationY(RUN.h)
              .setPosition(p.x, p.y, p.z)
              .multiply(T3(0, 0.5 - k * 0.7, 1.15))
              .multiply(RX(0.3));
          else
            m.makeRotationY(RUN.h)
              .setPosition(p.x, p.y, p.z)
              .multiply(T3(0, 1.25, -0.62))
              .multiply(RZ(2.5))
              .multiply(T3(0, -1, 0));
        }
      },
      flag: {
        at: [0, 0, 0],
        mid: 1.6,
        hide: q => !q.did('flag'),
        draw(g) {
          g.color('brown').cyl(0, -0.4, 0, 0.1, 0.08, 3.6, 6);
          g.color(RED).solid(
            [
              [0.05, 3.1, 0],
              [1.7, 2.6, 0],
              [0.05, 2, 0],
              [0.05, 3.1, 0.08],
              [1.7, 2.6, 0.08],
              [0.05, 2, 0.08]
            ],
            [
              [0, 1, 2],
              [3, 5, 4],
              [0, 3, 4, 1],
              [1, 4, 5, 2],
              [2, 5, 3, 0]
            ]
          );
          g.color('gold').ball(0, 3.3, 0, 0.18, 6);
        },
        pose(m, q) {
          const k = q.glide('pole', q.did('flag') ? 1 : 0, 0.5);
          m.multiply(T3(0, -3 * (1 - k), 0));
        }
      },
      chest: {
        at: [0, 0, 0],
        hide: q => q.glide('chest', q.did('dig') ? 1 : 0, 1.6) < 0.01,
        draw(g) {
          g.color('#c9a463').cyl(0, -0.3, 0, 2.6, 2, 0.42, 12);
          g.color(D2).box(0, 0.1, 0, 2.6, 1.1, 1.7);
          g.color('gold')
            .box(-0.95, 0.08, 0, 0.24, 1.16, 1.78)
            .box(0.95, 0.08, 0, 0.24, 1.16, 1.78)
            .box(0, 0.7, 0.86, 0.5, 0.5, 0.12);
        },
        pose(m, q) {
          m.multiply(T3(0, -1.6 * (1 - q.glide('chest', q.did('dig') ? 1 : 0, 1.6)), 0));
        }
      },
      lid: {
        at: [0, 0, 0],
        hide: q => q.glide('chest', q.did('dig') ? 1 : 0, 1.6) < 0.01,
        draw(g) {
          inside(g, [RZ(Math.PI / 2)], () => g.color(D2).cyl(0, -1.3, 0.85, 0.85, 0.85, 2.6, 12));
          g.color('gold').box(-0.95, 0.3, 0.85, 0.26, 0.6, 1.76).box(0.95, 0.3, 0.85, 0.26, 0.6, 1.76);
        },
        pose(m, q) {
          m.multiply(T3(0, 1.2 - 1.6 * (1 - q.glide('chest', q.did('dig') ? 1 : 0, 1.6)), -0.85)).multiply(
            RX(-1.75 * q.glide('lid', q.did('dig') && q.glide('chest', 1, 1.6) > 0.98 ? 1 : 0, 0.7))
          );
        }
      },
      shell: {
        at: [0, 0, 0],
        mid: 0.8,
        hide: q => !q.did('dig') || q.glide('lid', 1, 0.7) < 0.4,
        draw(g) {
          shell(g, 0.8);
        },
        pose(m, q, c) {
          if (q.did('horn')) m.makeRotationY(2.2).setPosition(HORN[0], HORN[1] + 0.7, HORN[2]);
        }
      },
      whale: {
        at: DOCK,
        block: false,
        hide: q => q.up < 0.01,
        solid(g) {
          g.box(0, -1.6, 1, 5.4, 3.9, 13)
            .box(0, 0, 1, 6.6, 1.6, 10)
            .box(0, 2.3, 4.4, 3.4, 0.45, 3.4)
            .box(0, 2.4, -0.6, 5.6, 0.5, 6.4)
            .box(0, 2.9, -3.7, 5.6, 0.9, 0.2)
            .box(0, 2.9, -3.05, 3.4, 0.55, 0.9)
            .box(0, 0, -7, 3, 1.9, 4);
          for (const s of [-1, 1]) g.box(s * 4.9, 0.6, 1, 3.2, 0.5, 3.2).box(s * 2.7, 2.9, -2.4, 0.2, 0.9, 2.8);
        },
        draw: whale,
        pose(m, q) {
          m.copy(swim(q));
        }
      },
      fluke: {
        at: DOCK,
        hide: q => q.up < 0.01,
        draw: g => fluke(g),
        pose(m, q) {
          m.copy(q.whaleT)
            .multiply(T3(0, 0.9, -9.6))
            .multiply(RX(Math.sin(NOW * (q.trip ? 3.4 : 1.5)) * (q.trip ? 0.34 : 0.16)));
        }
      },
      spout: {
        at: DOCK,
        hide: q => !(q.jet > 0),
        draw(g) {
          g.noEdge = true;
          g.color('#dff4ff').cyl(0, 0, 0, 0.5, 0.75, 1, 10, false);
          for (let i = 0; i < 6; i++)
            inside(g, [T3(0, 1, 0), RY(i * 1.047), RZ(-0.9)], () =>
              g.color(i % 2 ? '#ffffff' : '#bfe6fb').cyl(0, -0.05, 0, 0.22, 0.5, 2.6, 6, false)
            );
          g.noEdge = false;
        },
        pose(m, q) {
          const k = Math.sin(Math.PI * clamp(q.jet || 0)),
            h = Math.max(0.05, 11 * k);
          m.copy(q.whaleT)
            .multiply(T3(0, 2.8, 5))
            .multiply(new THREE.Matrix4().makeScale(1 + 0.1 * Math.sin(NOW * 30), h, 1));
        }
      },
      calf: {
        at: DOCK,
        hide: q => q.up < 0.01,
        draw(g) {
          inside(g, [new THREE.Matrix4().makeScale(0.36, 0.36, 0.36)], () => {
            const B = '#6fa0dc';
            g.noEdge = true;
            inside(g, [T3(0, 0.4, 1), new THREE.Matrix4().makeScale(4, 3.2, 8)], () => g.color(B).ball(0, 0, 0, 1, 12));
            g.color(B).ball(0, 0.9, -7, 2, 8);
            g.noEdge = false;
            for (const s of [-1, 1]) {
              g.color('white').ball(s * 3.2, 1.2, 5.4, 0.8, 8);
              g.color('dark').ball(s * 3.7, 1.25, 5.8, 0.5, 8);
            }
            inside(g, [T3(0, 0.8, -9)], () => fluke(g));
          });
        },
        pose(m, q) {
          const t = q.trip ? (q.trip + 0.982) % 1 : 0,
            a = path(t),
            b = path((t + 0.004) % 1),
            y = 0.4 - 6 * (1 - q.up) + (q.trip ? air(q, t) * 0.8 + 0.5 * Math.sin(NOW * 3) : 0.15 * Math.sin(NOW * 2));
          if (q.trip)
            m.makeRotationY(way([a[0], 0, a[1]], [b[0], 0, b[1]]))
              .setPosition(a[0], y, a[1])
              .multiply(T3(6.2, 0, 0));
          else {
            const s = NOW * 0.5;
            m.makeRotationY(s + Math.PI / 2).setPosition(DOCK[0] + 11 + Math.sin(s) * 3, y, DOCK[2] + 3 + Math.cos(s) * 3);
          }
        }
      },
      star: {
        at: DOCK,
        hide: q => q.up < 0.01 || !q.gears(21),
        draw(g) {
          g.color('gold').cyl(0, 0.5, 0, 0.16, 0.16, 0.4, 6);
          for (let i = 0; i < 9; i++) {
            const x = -2.6 + i * 0.65;
            g.color([RED, '#ffffff', GOLD][i % 3]).solid(
              [
                [x, 4.3 - Math.sin((i / 8) * 3.1) * 0.5, 2.4],
                [x + 0.5, 4.3 - Math.sin((i / 8) * 3.1) * 0.5, 2.4],
                [x + 0.25, 3.6 - Math.sin((i / 8) * 3.1) * 0.5, 2.4]
              ],
              [[0, 1, 2]]
            );
          }
          g.color('gold').cyl(-2.7, 2.9, 2.4, 0.1, 0.1, 1.8, 6).cyl(2.7, 2.9, 2.4, 0.1, 0.1, 1.8, 6);
          g.color('gold').cyl(0, 3.1, 7, 1.1, 1.2, 0.4, 10);
          for (let i = 0; i < 6; i++) inside(g, [T3(0, 0, 7), RY(i * 1.047)], () => g.box(1.05, 3.4, 0, 0.3, 0.7, 0.5));
        },
        pose(m, q) {
          m.copy(q.whaleT);
        }
      }
    },
    steps: [
      {
        id: 'map',
        kind: 'when',
        who: ['shipmate', 'shiplook'],
        hold: 0,
        test: q => (q.S.v.map4 & 15) === 15,
        glint: q => SCRAPS.filter((p, i) => !got(q, i)).map(p => [p[0], p[1] + 0.9, p[2]]),
        say: 'Four pieces, one map. Press Read map whenever you like. It was written by somebody who counted everything in paces.',
        hints: [
          {
            shipmate: 'Somebody tore a perfectly good chart into four. Who does that? Sorry. I feel strongly about paper.',
            shiplook: 'Bits of paper all over this sea! I can see them from up here. I thought they were gulls. Flat gulls.'
          },
          {
            shipmate: 'Four pieces, four places. One went up, one went out, one went aground and one got eaten. Roughly.',
            shiplook:
              'I can see one by the lamp of the lighthouse. And one on a wreck, right at the top. The rest are under roofs.'
          },
          {
            shipmate:
              'Look at the top of the lighthouse, at the high end of the wreck, in the skull’s mouth, and on the fishing hut. The barrels lead to the hut.',
            shiplook:
              'Lighthouse, right at the top. Wreck, high end. Skull, in the mouth. Fishing hut on stilts, over the barrels. That is four! I counted with my hand.'
          }
        ]
      },
      {
        id: 'palm',
        kind: 'when',
        who: ['shipwick', 'shipmate'],
        hold: 0.35,
        test: q => q.near([STONE[0], ground(STONE[0], STONE[2]) + 0.2, STONE[2]], 1.9, 1.6) && !RUN.air,
        glint: () => [[STONE[0], ground(STONE[0], STONE[2]) + 0.8, STONE[2]]],
        say: 'Two feet carved in a stone, and a spade. The spade is yours now. Read the map, face the right way, and start counting.',
        hints: [
          {
            shipwick: 'I know a palm that leans so far it can read over your shoulder. Lovely tree. No backbone.',
            shipmate: 'My mother said never trust a palm that will not look you in the eye.'
          },
          {
            shipwick: 'It grows on the long sandbank, out by the fishing hut. Mine stand up straight. I raised them properly.',
            shipmate:
              'The map starts at a palm that leans. Those on our little island are straight, so it is one of the others. Try the big sandbank.'
          },
          {
            shipwick:
              'Go to the long sandbank on the left of the bay. One palm there lies nearly flat. Stand on the flat stone beside it.',
            shipmate:
              'The long sandbank, front left, as you see it on the box. Find the leaning palm, and stand on the stone with two feet on it.'
          }
        ]
      },
      {
        id: 'flag',
        kind: 'when',
        who: ['shipbosun', 'shipcaptain'],
        hold: 0.3,
        test: q => !RUN.air && RUN.sp < 9 && q.near(q.mark, 1.75, 2.4),
        glint: () => [],
        done: () => {
          SND.shipplop();
          SND.link();
        },
        say: 'That is the place. I have put a flag in, so you can count from here. Read the last bit of the map again.',
        hints: [
          {
            shipbosun: 'My pace is exactly one pace. I measured it with my own feet.',
            shipcaptain: 'A captain never counts his own steps. He has people for that. I have Tilda.'
          },
          {
            shipbosun:
              'Start on the stone, look at what the map says, and walk straight at it. The number over your head is your paces from the stone.',
            shipcaptain:
              'Walk straight at the thing on the map, my friend. Not nearly at it. Nearly is how we lost the last captain. He is fine. He runs a shop.'
          },
          {
            shipbosun:
              'Stand on the stone and press Read map. Walk straight toward the thing in the second line, and stop when the number over your head is the same.',
            shipcaptain:
              'Read the map, second line. From the stone, walk straight toward what it names, count the paces over your head, and stop on the right one.'
          }
        ]
      },
      {
        id: 'dig',
        kind: 'when',
        who: ['shipbosun', 'shipwick'],
        hold: 0,
        test: q => !!q.dug,
        glint: () => [],
        done: q => {
          q.dug = false;
          SND.stone();
          buzz([40, 30, 60]);
        },
        say: 'A chest! Not gold. Better. That is the loudest shell in the world, and it fits something at the top of the lighthouse.',
        hints: [
          {
            shipbosun: 'I once dug for a week. Turned out I was in a flower bed.',
            shipwick: 'Everybody digs at my red X. It is a towel rail, that X. It has never been anything else.'
          },
          {
            shipbosun:
              'Count from the flag this time, not from the stone. Then press Dig. If it goes clonk, that is a chest or my toe.',
            shipwick: 'New flag, new count. Turn to face the next thing on the map, walk your paces, and dig.'
          },
          {
            shipbosun:
              'Stand at the red flag and press Read map. Third line. Walk straight toward what it names, stop at the right number, and press Dig.',
            shipwick:
              'From the red flag, walk straight at what the third line says. When the number over your head is right, press Dig. A wrong hole costs nothing.'
          }
        ]
      },
      {
        id: 'horn',
        kind: 'carry',
        part: 'shell',
        to: HORN,
        r: 3,
        up: 3,
        lift: 'Lift shell',
        label: 'Blow it',
        who: ['shipcook', 'shipmate'],
        took: 'Careful. It is older than the workshop, and it has only one volume. There is a small gold stand up on the lighthouse gallery.',
        done: q => {
          q.blow = NOW;
          const t = SND.tone;
          if (t) {
            [55, 82.5, 110].forEach((f, i) => t(f, 2.6, 'sawtooth', 0.16 / (i + 1), 0, f * 1.06));
            [220, 196, 247].forEach((f, i) => t(f, 1.8, 'sine', 0.16, 3 + i * 1.3, f * (i ? 1.3 : 0.75)));
          }
          buzz([80, 40, 200]);
          SND.stone();
        },
        say: 'Something just answered. Something large. She is coming up by the landing stage, and she looks delighted.',
        hints: [
          {
            shipcook: 'A shell that size? You could serve soup for six in it. Please do not. It has been in the ground.',
            shipmate: 'Old sailors blew a big shell when they wanted the crew back. Ours only blow their noses.'
          },
          {
            shipcook: 'My gran said the lighthouse used to toot. Up at the top, in the open. Then somebody buried the tooter.',
            shipmate:
              'There is a little gold stand up by the lamp of the lighthouse, with nothing on it. I drew it on my chart as a small mystery.'
          },
          {
            shipcook:
              'Take the shell from the chest, dear, carry it up the lighthouse steps, and put it on the gold stand by the lamp.',
            shipmate:
              'Lift the shell out of the chest on the sandbank, carry it all the way up the lighthouse, and press Blow it at the gold stand.'
          }
        ]
      },
      {
        id: 'ride',
        kind: 'when',
        who: ['shipcaptain', 'shiplook'],
        hold: 0.9,
        test: q => q.aboard === 'whale' && q.up > 0.98,
        glint: () => [[DOCK[0], 3.6, DOCK[2]]],
        say: 'All aboard. She has waited a hundred years for a crew, and one will do nicely. If you stand on her nose, be ready to go up.',
        hints: [
          {
            shipcaptain: 'That is not a reef. Reefs do not hum.',
            shiplook: 'Whale ahoy! I have been waiting to say that my whole life. It was worth it.'
          },
          {
            shipcaptain:
              'She has a deck on her back, and a bench. I think she would like some passengers. I would go, but I have a hat to look after.',
            shiplook: 'She has parked by the lighthouse, at the wooden stage. There is a bench on her back! It says reserved.'
          },
          {
            shipcaptain: 'Go to the wooden stage by the lighthouse and jump onto the deck on her back. She does the rest.',
            shiplook: 'Lighthouse, wooden stage, one good jump onto her back. Then hold on to your hat. I would lose mine.'
          }
        ]
      }
    ],
    chat: {
      shipcaptain: [
        'I have crossed the seven seas. This is the eighth. It has a plug.',
        'My hat has its own cabin. It is bigger than mine.',
        'I keep a very strict ship. Bedtime is whenever the soup runs out.'
      ],
      shipmate: [
        'North is that way. It is also this way. We are at the Pole, so everybody is right.',
        'I have charted the whole sea. It has corners. Nobody wants to hear that.',
        'If you wade far enough you reach a wall, red and white. I have named it the Coast of Inflatable.'
      ],
      shipbosun: [
        'I offered to mend the wreck. She said she was not broken, she was resting.',
        'That lighthouse has 27 steps. I hit every one of them. They are good steps.',
        'Do not pull the plug. I say that to everybody. You would be amazed how many people have a go.'
      ],
      shipcook: [
        'There is a penguin on that iceberg. It sent back my fish pie. Rude, but fair.',
        'I put an onion in the sea once, for flavour. Nobody noticed. I noticed.',
        'A sandcastle is only a pie with ambition.'
      ],
      shiplook: [
        'The skull has terrible teeth. I shouted that it should floss. It has not answered.',
        'If you jump off the lighthouse, tell me first. I like to give marks.',
        'I counted the ducks. Then the ducks counted me. We got the same answer.'
      ],
      shipgunner: [
        'I fired a snowball at the iceberg. It said thank you and got bigger.',
        'The crab by the X has asked me to keep it down. It used the word neighbourhood.',
        'Somebody built a sandcastle just out of range. I respect that.'
      ],
      shipwick: [
        'The fishing hut is mine. I have never caught anything. The fish and I have an understanding.',
        'Visitors always ask about the skull. It was here when I came. It is a good listener.',
        'Low tide is at four. High tide is also at four. It is a bath, you see.'
      ]
    },
    banter: [
      [
        ['shipcaptain', 'Bosun! Is she sound?'],
        ['shipbosun', 'I hit her this morning, Captain. She rang.']
      ],
      [
        ['shipgunner', 'Can I fire one now?'],
        ['shipbosun', 'What did we say about indoors?'],
        ['shipgunner', 'We are at sea.'],
        ['shipbosun', 'What did we say about at sea?']
      ],
      [
        ['shipcook', 'Soup is ready!'],
        ['shipgunner', 'What kind?'],
        ['shipcook', 'Ready.']
      ],
      [
        ['shipbosun', 'Who left a duck in the bilge?'],
        ['shipcook', 'It let itself in.']
      ],
      [
        ['shipmate', 'Wick, do you want rescuing today?'],
        ['shipwick', 'Ask me after lunch.']
      ]
    ],
    again: [-61.5, 2, 40],
    far: q => (q.aboard === 'whale' ? 6.5 : 0),
    begin(q) {
      q.trip = 0;
      q.scoop = null;
      q.wait = 0;
      q.jet = 0;
      q.digT = 0;
      q.dug = false;
      q.up = q.did('horn') ? 1 : 0;
      q.dive = 0;
      q.whaleM = M4();
      q.mapT = -99;
      q.tall = 0;
      q.plug = -99;
      if (!(Number.isInteger(q.S.v.map) && q.S.v.map >= 0 && q.S.v.map < MAPS.length)) q.S.v.map = q.S.won % MAPS.length;
      q.S.v.map4 = q.S.v.map4 & 15;
      lay(q);
      q.P._again.at.y = ground(-61.5, 40);
      swim(q);
    },
    restart(q) {
      q.trip = q.wait = q.jet = q.digT = 0;
      q.dug = false;
      q.up = 0;
      q.aboard = null;
      q.S.v.map = q.S.won % MAPS.length;
      q.S.v.map4 = 0;
      lay(q);
      q.keep();
    },
    acts(q, p) {
      const L = [],
        put = (at, r, label, fn) => L.push({ at, r, label, fn }),
        far = [p.x + 3.5, p.y, p.z];
      if (
        q.did('palm') &&
        onSand(p) &&
        !(q.digT > 0) &&
        !RUN.carry &&
        !(q.step && q.step.id === 'horn') &&
        paces(q, STONE) > 1.4 &&
        (!q.mapOpen || (q.step && q.step.id === 'dig'))
      )
        L.push({
          at: [p.x + 1.9, p.y, p.z],
          r: 2,
          label: 'Dig',
          fn: () => {
            q.digT = 0.001;
            RUN.v.set(0, 0, 0);
          }
        });
      if (Math.hypot(p.x - 13, p.z + 10.4) < 1.7 && p.y < 3 && !RUN.air)
        put([p.x + 1.9, p.y, p.z], 2, 'Dig', () => {
          SND.sand();
          q.puff(13, 1.6, -10.4, 14, ['#e3bf7a', '#fff'], 120);
          RUN.tell('Nothing. The X is accurate to half a stud. Nobody said what it was accurate about.');
        });
      if ((q.S.v.map4 || q.did('map')) && !q.did('horn'))
        put(far, 3.6, q.mapOpen ? 'Close map' : 'Read map', () => {
          q.mapT = q.mapOpen ? -99 : NOW;
          SND.tap();
        });
      put([-57.4, 1.7, 6.6], 2.6, 'Say hello', () => {
        q.said2 = ((q.said2 ?? -1) + 1) % ASIDE.length;
        SND.shipquack();
        RUN.tell('Penguin: ' + ASIDE[q.said2]);
      });
      put([0, 1.3, -61], 2.6, 'Pull it', () => {
        if (NOW - q.plug < 7) return;
        q.plug = NOW;
        SND.shipplop();
        SND.swoosh();
        buzz(40);
        RUN.tell(
          q.plugs
            ? 'Again? The ducks have started to pack.'
            : 'Glug. That is the plug. Please put it back before anybody runs aground. Thank you.'
        );
        q.plugs = 1;
      });
      if (q.aboard === 'whale' && !(q.jet > 0)) {
        const n = V3(0, 2.9, 5).applyMatrix4(q.whaleM);
        put(n.toArray(), 1.7, 'Tickle', () => spray(q));
      }
      return L;
    },
    frame(q, dt) {
      const did = k => q.did(k),
        p = RUN.p,
        S = SHIP;
      if (!q.P.whale.off) q.o.u.uG.value[q.P.whale.i].copy(q.whaleT); // she leans into a jump, her deck stays level under his feet
      // scraps of map: he only has to touch them
      if (!did('map'))
        SCRAPS.forEach((s, i) => {
          if (got(q, i) || !q.near(s, 2.1, 2.4) || RUN.lift) return;
          q.S.v.map4 |= 1 << i;
          q.keep();
          SND.relay(i);
          buzz(20);
          q.puff(s[0], s[1] + 1, s[2], 22, ['#f1dfae', '#fff', GOLD], 180);
          q.T = 0;
          q.mapT = NOW - 6;
          const n = [0, 1, 2, 3].filter(k => got(q, k)).length;
          if (n < 4)
            RUN.tell(
              [
                ,
                'A scrap of map, torn on two sides. There must be more of it about. Press Read map to look at it.',
                'Two pieces. They fit. Somebody had lovely handwriting and no patience.',
                'Three pieces. One more, and we will know what all the fuss was about.'
              ][n]
            );
        });
      if (NOW - q.mapT > 11 || RUN.ride || RUN.pickWho) q.mapT = -99;
      q.mapOpen = NOW - q.mapT < 11;
      // five cogs: a thin light shows the way the map means
      if (q.gears(5) && q.step && /flag|dig/.test(q.step.id)) {
        const M = plan(q),
          a = q.step.id === 'flag' ? STONE : q.mark,
          k = M[q.step.id === 'flag' ? 0 : 1][1],
          b = AT[k],
          y = ground(a[0], a[2]) + 0.5,
          l = Math.hypot(b[0] - a[0], b[2] - a[2]);
        q.beam([a[0], y, a[2]], [a[0] + ((b[0] - a[0]) / l) * 34, y + 1.4, a[2] + ((b[2] - a[2]) / l) * 34], 0.14);
      }
      // the wrong way at the right number: say so, once in a while
      {
        const s = q.step && q.step.id,
          a = s === 'flag' ? STONE : s === 'dig' ? q.mark : null;
        if (a && !RUN.air && RUN.sp < 0.5) {
          const M = plan(q)[s === 'flag' ? 0 : 1],
            b = s === 'flag' ? q.mark : q.spot,
            off = Math.hypot(p.x - b[0], p.z - b[2]) > (s === 'flag' ? 1.75 : 2.4);
          if (q.since('astray', Math.round(paces(q, a)) === M[0] && off && onSand(p)) > 1.6 && NOW - (q.toldOff || -99) > 14) {
            q.toldOff = NOW;
            RUN.tell(
              `${M[0]} paces, that part is right. But the map wants them straight toward ${NAMES[M[1]]}. Look up, find it, and walk at it.`
            );
          }
        } else q.since('astray', false);
      }
      // digging
      if (q.digT > 0) {
        const k = Math.floor(q.digT * 3);
        q.digT += dt;
        RUN.v.x = RUN.v.z = 0;
        if (Math.floor(q.digT * 3) !== k) {
          SND.sand();
          buzz(12);
          q.puff(p.x + Math.sin(RUN.h), p.y + 0.3, p.z + Math.cos(RUN.h), 9, ['#e3bf7a', '#f3dca4', '#fff'], 130);
        }
        if (q.digT > 1.05) {
          q.digT = 0;
          const ok = q.step && q.step.id === 'dig' && Math.hypot(p.x - q.spot[0], p.z - q.spot[2]) < 2.4;
          if (ok) q.dug = true;
          else {
            SND.nope();
            q.odd = ((q.odd ?? -1) + 1) % ODD.length;
            RUN.tell(ODD[q.odd]);
          }
        }
      }
      // she comes up when she is called, and dives out of the way of the ship
      const near = did('horn') && S.on && !q.trip && q.aboard !== 'whale' && S.off(DOCK[0], DOCK[2]) < 12;
      const want = did('horn') && !near && !(q.blow && NOW - q.blow < 3) ? 1 : 0,
        was = q.up;
      q.up = dt ? (want > q.up ? Math.min(1, q.up + dt / 3.2) : Math.max(0, q.up - dt / 1.4)) : q.up;
      if (q.up > was && was < 0.9 && Math.random() < dt * 26) {
        S.foam(DOCK[0] + (Math.random() - 0.5) * 9, DOCK[2] + (Math.random() - 0.5) * 14, 1.4, 1.6);
      }
      if (was < 0.75 && q.up >= 0.75) {
        SND.shipplop();
        spray(q, true);
      }
      const on = q.aboard === 'whale';
      if (did('ride')) {
        if (!q.trip) {
          q.wait = on ? q.wait + dt : 0;
          if (q.wait > 1.3) {
            q.trip = 1e-4;
            q.wait = 0;
            q.clear = false;
            SND.gong();
            SND.lift();
          }
        } else {
          if (!q.clear) {
            q.clear = true;
            if (
              S.on &&
              !S.fly &&
              [...Array(60).keys()].some(i => {
                const a = path(i / 60);
                return S.off(a[0], a[1]) < 5.5;
              })
            ) {
              const b = B.beast;
              S.fly = { from: [b.x, b.z, S.h], to: [-6, 0, 0], t: 0, d: 2 };
              S.sp = S.om = 0;
              RUN.tell('I am just moving the ship out of her way. Whales do not indicate.');
            }
          }
          const t = q.trip,
            v = Math.min(1, 0.3 + Math.min(t, 1 - t) * 14),
            high = air(q, t);
          q.trip = t + (dt / TRIP) * v * 1.12;
          const a = air(q, q.trip),
            m = path(q.trip);
          if (high <= 0 && a > 0) {
            SND.swoosh();
            SND.lift();
            buzz(30);
            splash(m, 10);
          }
          if (high > 0 && a <= 0) {
            SND.thud();
            SND.shipplop();
            buzz([30, 20, 60]);
            splash(m, 16);
          }
          if (!a && NOW - (q.frT || 0) > 0.2) {
            q.frT = NOW;
            S.foam(m[0], m[1], 2.2, 2);
          }
          if (q.trip >= 1) {
            q.trip = 0;
            q.wait = -5;
            SND.shipplop();
            if (on) RUN.tell('Back at the stage. Stay on deck and she goes round again. She would like that.');
          }
        }
      }
      // somebody in the water right in her way: she takes him along on her head, very gently
      if (q.scoop && RUN.lift === q.scoop) q.scoop.to = V3(0, 3, 1).applyMatrix4(q.whaleM).toArray();
      else {
        q.scoop = null;
        if (q.trip && !on && !RUN.lift && !RUN.ride) {
          const e = V3(p.x, p.y, p.z).applyMatrix4(M4().copy(q.whaleM).invert());
          if (Math.abs(e.x) < 4.2 && Math.abs(e.z - 1) < 8.4 && e.y < 2 && e.y > -2.4) {
            RUN.lift = q.scoop = { to: V3(0, 3, 1).applyMatrix4(q.whaleM).toArray(), from: p.toArray(), t: 0, d: 0.5, up: 1.6 };
            RUN.v.set(0, 0, 0);
            RUN.stuck = RUN.pen = null;
            SND.lift();
            SND.shipplop();
            buzz(20);
            RUN.tell('You were in the road, so now you are crew. That is how she does it.');
          }
        }
      }
      if (q.jet > 0) {
        q.jet += dt / 1.5;
        if (q.jet >= 1) q.jet = 0;
      }
      if (q.up > 0.5 && S.on) {
        const e = q.whaleM.elements;
        for (const d of S.ducks || []) {
          const x = d.x - e[12],
            z = d.z - e[14],
            l = Math.hypot(x, z) || 0.1;
          if (l < 7) {
            d.vx += (x / l) * 26 * dt;
            d.vz += (z / l) * 26 * dt;
            d.spin = Math.max(d.spin, 2);
          }
        }
        const m = S.worm;
        if (m) {
          const x = m.x - e[12],
            z = m.z - e[14],
            l = Math.hypot(x, z) || 0.1;
          if (l < 11) {
            m.goal = [clamp(m.x + (x / l) * 16, -56, 56), clamp(m.z + (z / l) * 16, -56, 56)];
            m.next = NOW + 3;
          }
        }
      }
      // the evening comes when the shell has been blown, and the lamp starts to turn
      const e = q.glide('dusk', did('horn') ? 1 : 0, 7);
      if (q.dusk !== e || !dt) {
        q.dusk = e;
        A.sky = [mix('#1f74c4', '#33358c', e), mix('#bfe9f5', '#ffb27a', e), 0.55 * e, 0];
        A.fog = mix('#a9dcef', '#f0a184', e);
        if (S.sea) {
          const f = V3(...hex(A.fog));
          S.sea.u.uFog.value.copy(f);
          S.rim.u.uFog.value.copy(f);
          S.sea.u.uFogN.value = S.rim.u.uFogN.value = 66;
          S.sea.u.uFogF.value = S.rim.u.uFogF.value = 190;
        }
      }
      if (did('horn') || q.gears(5)) {
        const a = q.gears(12) || did('horn') ? NOW * 0.55 : 1.2,
          c = [LIGHT[0], 16.6, LIGHT[2]];
        for (const s of did('horn') ? [0, Math.PI] : [0])
          q.beam(c, [c[0] + Math.sin(a + s) * 62, 13, c[2] + Math.cos(a + s) * 62], 0.5 + 0.5 * e);
      }
      // off the lighthouse and into the sea: Nettle gives marks
      if (!RUN.ride && !RUN.lift && !q.aboard) {
        if (RUN.air) q.tall = Math.max(q.tall, p.y);
        else {
          if (q.tall > 9 && p.y < 0.75) {
            S.foam(p.x, p.z, 2.6, 1.2);
            SND.shipplop();
            SND.thud();
            buzz([20, 60]);
            q.puff(p.x, 1.4, p.z, 30, ['#fff', ICE], 260);
            if (NOW - (q.marks || -99) > 20) {
              q.marks = NOW;
              q.n9 = ((q.n9 ?? -1) + 1) % 3;
              q.tell([
                'shiplook',
                [
                  'Nine and a half! Lost half a point for the hat.',
                  'Eight! The ducks gave you ten, but they always do.',
                  'Ten! Do it again, I blinked.'
                ][q.n9]
              ]);
            }
          }
          q.tall = 0;
        }
      } else q.tall = 0;
      // the plug: the sea goes down a hand’s breadth, thinks better of it, and comes back
      if (S.sea) {
        const t = NOW - q.plug,
          k = t < 7 ? Math.sin(Math.PI * clamp(t / 7)) : 0;
        S.sea.position.y = -0.55 * k;
        if (k > 0.05 && Math.random() < dt * 14) S.foam(Math.sin(NOW * 5) * 4, -61 + Math.cos(NOW * 5) * 4, 1.2, 1);
      }
    }
  };
  function swim(q) {
    const t = q.trip || 0,
      a = path(t),
      b = path((t + 0.004) % 1),
      h = air(q, t),
      r = ease(q.up),
      m = q.whaleM,
      tilt = t ? clamp((air(q, Math.min(1, t + 0.004)) - air(q, t - 0.004)) * -0.12, -0.17, 0.17) : 0;
    m.makeRotationY(way([a[0], 0, a[1]], [b[0], 0, b[1]])).setPosition(
      a[0],
      DOCK[1] - 8 * (1 - r) + h + (t && !h ? 0.16 * Math.sin(NOW * 2.4) : 0),
      a[1]
    );
    q.whaleT = q.whaleT || M4();
    q.whaleT.copy(m);
    if (tilt) q.whaleT.multiply(RX(tilt));
    return m;
  }
  function fluke(g) {
    const B = '#3d6fb8';
    g.color(B);
    for (const s of [-1, 1])
      g.solid(
        [
          [0, 0.2, 1.4],
          [0, 0.2, -0.6],
          [s * 3.6, 0.35, -2.6],
          [s * 2.6, 0.3, -0.4],
          [0, -0.2, 1.4],
          [0, -0.2, -0.6],
          [s * 3.6, 0.1, -2.6],
          [s * 2.6, 0, -0.4]
        ],
        s > 0
          ? [
              [0, 3, 2, 1],
              [4, 5, 6, 7],
              [0, 4, 7, 3],
              [3, 7, 6, 2],
              [2, 6, 5, 1]
            ]
          : flip([
              [0, 3, 2, 1],
              [4, 5, 6, 7],
              [0, 4, 7, 3],
              [3, 7, 6, 2],
              [2, 6, 5, 1]
            ])
      );
  }
  function splash(m, n) {
    for (let i = 0; i < n; i++) SHIP.foam(m[0] + (Math.random() - 0.5) * 11, m[1] + (Math.random() - 0.5) * 11, 1.8, 1.8);
    QUEST.puff(m[0], 2, m[1], 40, ['#fff', ICE], 300);
  }
  // a tickle, a sneeze, and whoever stands on her nose goes up like a cork
  function spray(q, only) {
    q.jet = 0.001;
    SND.swoosh();
    SND.shipplop();
    buzz([20, 20, 80]);
    const n = V3(0, 3, 5).applyMatrix4(q.whaleM);
    q.puff(n.x, n.y + 3, n.z, 36, ['#fff', ICE], 300);
    if (only) return;
    RUN.v.y = 27;
    RUN.air = 0.2;
    RUN.jumps = 1;
  }
})();
