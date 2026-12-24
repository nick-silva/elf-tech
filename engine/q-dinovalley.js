/* ===== Pudding's Valley: the wild end of it, and somebody small who would rather not be seen ===== */
AREA.dinovalley = (() => {
  const near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w);
  // hills along the rim, and flat wherever people land, drive or are walked over
  const height = (x, z) => {
    const d = Math.max(Math.abs(x), Math.abs(z)),
      out = ease((d - 58) / 11),
      n = 4.4 + 2.8 * Math.sin(x * 0.12 + 0.6) * Math.cos(z * 0.1 - 0.8) + 1.5 * Math.sin((x - z) * 0.17),
      flat = Math.max(
        near(x, z, 53, 53, 13, 7),
        near(x, z, 50, -53, 21, 6),
        near(x, z, 63, 4, 11, 5),
        near(x, z, -2, -63, 19, 5),
        near(x, z, -54, -55, 14, 6),
        near(x, z, -52, 58, 13, 6),
        near(x, z, -64, 24, 7, 5),
        near(x, z, 8, 66, 12, 4)
      );
    return lerp(out * n * (1 - flat), 1.6, ease((d - 68) / 5));
  };
  const GRASS = [
      ['#6aa545', '#74ae4a', '#639c40', '#7ab350'],
      ['#8fae4c', '#98b554', '#87a546', '#a0b95c'],
      ['#b89a62', '#ae9059', '#c0a26a', '#a68852'],
      ['#4f9145', '#58994a', '#478840', '#5fa04f']
    ],
    ROCK = '#8b7a68',
    MOSS = '#5f9a40';
  const slab = (g, x, y, z, w, h, d, c) => g.color(c).box(x, y, z, w, h, d),
    hexa = (g, x, z, r, h, c) => g.color(c).cyl(x, -0.5, z, r, r, h + 0.5, 6);
  const stone = (g, s, c) =>
    g.color(c).solid(
      [
        [-1.8, -0.5, -1.5],
        [1.5, -0.5, -1.8],
        [2, -0.5, 1.2],
        [-1.3, -0.5, 1.8],
        [-1, 1.5, -0.8],
        [0.8, 1.9, -0.8],
        [1, 1.3, 0.7],
        [-0.8, 1.2, 0.8]
      ].map(v => v.map(q => q * s)),
      SIX
    );
  const tree = (g, h, c) => {
    for (let i = 0; i < 4; i++)
      g.color(i % 2 ? '#7a4a26' : '#8a5a33').cyl(i * 0.12, (i * h) / 4 - 0.2, 0, 0.8 - i * 0.08, 0.6 - i * 0.06, h / 4 + 0.1, 7);
    inside(g, [T3(0.4, h, 0)], () => {
      g.color(c);
      for (let i = 0; i < 8; i++)
        inside(g, [RY(i * 0.7854)], () =>
          g.solid(
            [
              [0.2, 0.2, -0.3],
              [0.2, 0.2, 0.3],
              [2.6, 1.3, -0.8],
              [2.6, 1.3, 0.8],
              [4.9, -0.4, 0]
            ],
            [
              [0, 1, 3, 2],
              [2, 3, 4],
              [1, 0, 2, 3],
              [4, 3, 2]
            ]
          )
        );
    });
  };
  // a green hill in three steps. There are several, and nobody has ever counted them twice
  const ring = (k, sx, sz, y) =>
    Array.from({ length: 12 }, (_, i) => {
      const a = i * 0.5236 + 0.26,
        w = 1 + (i % 3 === 1 ? 0.04 : 0);
      return [Math.sin(a) * sx * k * w, y, Math.cos(a) * sz * k * w];
    });
  const step = (g, sx, sz, y0, y1, k0, k1, side, top) => {
    const a = ring(k0, sx, sz, y0),
      b = ring(k1, sx, sz, y1),
      e = g.noEdge;
    g.color(side).solid(
      [...a, ...b],
      a.map((_, i) => [i, (i + 1) % 12, 12 + ((i + 1) % 12), 12 + i])
    );
    g.noEdge = true;
    g.color(top).solid(b, [b.map((_, i) => i)]);
    g.noEdge = e;
  };
  const hill = (g, sx = 9, sz = 13) => {
    step(g, sx, sz, -0.6, 2, 1, 0.95, '#8a6a42', '#74b348');
    step(g, sx, sz, 2, 4, 0.8, 0.75, '#7d6040', '#7cba4e');
    step(g, sx, sz, 4, 6, 0.6, 0.55, '#8a6a42', '#86c256');
  };
  const DV = (AREA.dvKit = { height, hill, step, tree, stone });
  return {
    hills: true,
    lines: 0.4,
    sky: ['#2f79b8', '#ffe0a2', 0, 0],
    fog: '#dfe0a8',
    near: 62,
    far: 180,
    bench: { sky: ['#1f5f8a', '#d9c98a', 0.16], fog: '#7f9c7a', mat: '#e9dcb0', shadow: [0.1, 0.2, 0.06] },
    cogs: [
      [54, 4.9, 54],
      [51, 9.4, -53],
      [64, 11.6, 5.4],
      [-2, 8, -63],
      [-54.6, 9.6, 57.4],
      [-29.4, 1.7, -58],
      [-65, 7.8, 24],
      [8, 2, 66]
    ],
    clues: {
      0: 'The cog in the tar pond: hop along the logs. The tar is only sticky if you are forty tonnes and in no hurry.',
      1: 'The cog on the big skeleton: start at the tip of the tail. A backbone is a staircase that used to have opinions.',
      2: 'The cog on the stone pillars: they go up in a spiral, lowest first. Nature made them six-sided. Nature is a show-off.',
      3: 'The cog on the fallen tree: climb the stones at either end, then walk along the trunk.',
      4: 'The cog on my tape measure: walk up the tape. It is marked in inches, so you will know how well you are doing.',
      6: 'The cog on the round green hill in the west: three steps, one jump each. It is just a hill.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) => {
          const m = Math.abs(Math.round(x * 5.3 + z * 7.1)) % 4,
            n = Math.sin(x * 0.09 + 1) + Math.cos(z * 0.11 - 0.5) + Math.sin((x + z) * 0.06),
            mud = Math.hypot(x - 14, z - 45) < 19 || n > 1.35;
          if (y > 0.05) return s > 0.16 ? '#8c7a4a' : y > 4 ? '#9ccb62' : GRASS[0][m];
          return GRASS[mud ? 2 : n > 0.5 ? 1 : n < -0.9 ? 3 : 0][m];
        },
        { n: 28, tray: '#6e4a2a' }
      );
      // two puddles. They have the shape of a foot. Nobody has remarked on it
      for (const [x, z, r] of [
        [31, 43, 0.7],
        [-24, 48, -0.5]
      ]) {
        g.at(x, -0.1, z, r);
        g.color('#59a9c9').cyl(0, 0, 0, 3.4, 3.4, 0.06, 18);
        for (const [a, b] of [
          [-2.7, 3],
          [-0.95, 4],
          [0.95, 4],
          [2.7, 3]
        ])
          g.cyl(a, 0, b, 0.95, 0.95, 0.06, 10);
      }
      g.at();
    },
    things(L) {
      // the tar pond, with logs to hop along
      L.put(54, 54, g => {
        g.color('#1c1a20').cyl(0, -0.4, 0, 11.6, 11.6, 0.5, 26);
        g.edge = [0.45, 0.4, 0.5];
        for (const r of [4.6, 8.4])
          for (let i = 0; i < 14; i++) {
            const a = i * 0.4488,
              b = a + 0.26;
            g.line([Math.cos(a) * r, 0.12, Math.sin(a) * r], [Math.cos(b) * r, 0.12, Math.sin(b) * r]);
          }
        g.edge = null;
        for (let i = 0; i < 17; i++) {
          if (i > 8 && i < 13) continue;
          const a = (i / 17) * 6.283;
          slab(g, Math.cos(a) * 12, -0.4, Math.sin(a) * 12, 2.4 + (i % 3) * 0.4, 0.8 + (i % 2) * 0.4, 2, i % 3 ? ROCK : MOSS);
        }
        g.color('#7a5230');
        for (const [x, z, r] of [
          [-8, -6.4, 0.6],
          [-3.6, -3, 0.9]
        ])
          inside(g, [T3(x, 0.5, z), RY(r), RX(Math.PI / 2)], () => g.cyl(0, -2.6, 0, 0.8, 0.8, 5.2, 8));
        hexa(g, 0, 0, 2.6, 2, ROCK);
        g.color(MOSS).cyl(0, 2, 0, 2.6, 2.4, 0.3, 6);
        g.color('#2b2730').ball(4.6, 0.1, 3, 0.9, 8, 0.6).ball(5.8, 0.1, 5, 0.5, 8, 0.6).ball(-4, 0.1, 5.6, 0.7, 8, 0.6);
      });
      // the largest skeleton in the valley: a tail to walk up, ribs to walk through
      L.put(51, -53, g => {
        const B = '#efe3c4',
          b = '#dccda6';
        for (let i = 0; i < 9; i++) {
          const x = -19 + i * 1.75;
          inside(g, [T3(x, 0.1 + i * 0.82, 0), RZ(0.44)], () => {
            g.color(i % 2 ? B : b).box(0, -0.8, 0, 2.1, 0.9, 1.5 + i * 0.12);
          });
          if (i > 3) g.color(b).box(x, i * 0.82 - 1.3, 0, 0.5, 0.6, 1);
        }
        for (let i = 0; i < 8; i++) {
          const x = -3 + i * 1.9;
          g.color(i % 2 ? b : B).box(x, 6.4, 0, 1.9, 0.9, 2.4);
          if (i % 2 === 0)
            for (const s of [-1, 1]) {
              inside(g, [T3(x, 6.6, s * 1), RX(s * 0.95)], () => g.color(B).box(0, -0.4, s * 1.7, 0.7, 0.7, 3.8));
              inside(g, [T3(x, 0, s * 4.3), RX(s * -0.12)], () => g.color(B).box(0, -0.5, 0, 0.7, 5.4, 0.75));
            }
        }
        for (let i = 0; i < 4; i++)
          inside(g, [T3(13 + i * 1.6, 6.2 - i * 1.25, 0), RZ(-0.66)], () =>
            g.color(i % 2 ? B : b).box(0, -0.5, 0, 2, 0.9, 1.7 - i * 0.1)
          );
        g.color(B).box(18.6, -0.4, 0, 4.2, 2.6, 3.6).box(21.4, -0.4, 0, 2.6, 1.6, 2.8);
        g.color('#4a4238').box(18.8, 1, 1.75, 1, 0.7, 0.2).box(18.8, 1, -1.75, 1, 0.7, 0.2).box(22.1, 0.8, 0, 0.3, 0.3, 1.4);
      });
      // stone pillars, six-sided, as lava leaves them when it cools slowly
      L.put(64, 4, g => {
        const C = ['#5d6470', '#6d7480', '#535a66'];
        [
          [-6.4, 6.8, 1.6],
          [-6.6, 2.6, 3.4],
          [-4.4, -1.2, 5.2],
          [-0.4, -2.6, 7],
          [2.2, 0.8, 8.8],
          [0, 1.4 + 0, 10]
        ].forEach(([x, z, h], i) => {
          hexa(g, x, z, 2.35, h, C[i % 3]);
          g.color('#8a93a0').cyl(x, h, z, 2.35, 2.2, 0.08, 6);
        });
        for (const [x, z, h] of [
          [-2.8, 5.4, 1],
          [2.6, 5.2, 4.6],
          [4.6, -3, 6.2],
          [-3.8, -5.2, 2.4],
          [6, 2.4, 3]
        ])
          hexa(g, x, z, 2.2, h, C[((h * 10) | 0) % 3]);
      });
      // a tree that fell over between two rocks, some time before lunch, some time before people
      L.put(-2, -63, g => {
        for (const s of [-1, 1]) {
          const w = (x, W, D, H, c) =>
            g.color(c).solid(
              [
                [x - W, -0.5, -D],
                [x + W, -0.5, -D],
                [x + W, -0.5, D],
                [x - W, -0.5, D],
                [x - W * 0.85, H, -D * 0.85],
                [x + W * 0.85, H, -D * 0.85],
                [x + W * 0.85, H, D * 0.85],
                [x - W * 0.85, H, D * 0.85]
              ],
              SIX
            );
          w(s * 13, 4.4, 4.2, 4.6, ROCK);
          w(s * 17.6, 3.2, 3.6, 2.8, '#7a6b5c');
          w(s * 21, 2.2, 3, 1.2, MOSS);
        }
        inside(g, [T3(0, 5.4, 0), RZ(Math.PI / 2)], () => {
          g.color('#7a5230').cyl(0, -17, 0, 1.5, 1.2, 34, 9);
        });
        g.color(MOSS).box(-5, 6.5, 0, 5, 0.3, 1.7).box(6, 6.4, 0, 7, 0.3, 1.6);
      });
      // the den: a mossy rock with a door for somebody up to one and a half studs tall
      L.put(-55, -55, g => {
        const W = (x, z, w, d, h, c, k = 0.78) =>
          g.color(c).solid(
            [
              [x - w, -0.5, z - d],
              [x + w, -0.5, z - d],
              [x + w, -0.5, z + d],
              [x - w, -0.5, z + d],
              [x - w * k, h, z - d * k],
              [x + w * k, h, z - d * k],
              [x + w * k, h, z + d * k],
              [x - w * k, h, z + d * k]
            ],
            SIX
          );
        inside(g, [RY(Math.PI / 4)], () => {
          W(-3.4, -1, 2.2, 3.2, 4.2, ROCK, 0.9);
          W(3.6, -1, 2.4, 3.4, 4.8, '#7a6b5c', 0.88);
          W(-6.6, -0.6, 1.8, 2.2, 2.2, '#9a8874');
          W(7, 0.4, 1.7, 1.8, 1.8, ROCK);
          slab(g, 0, 1.6, -1, 3, 2.6, 5.6, '#9a8874');
          slab(g, 0, -0.4, -3.4, 2.8, 2.2, 1.2, '#1e1712');
          W(0, -1.6, 4.6, 2.7, 6, '#7a6b5c', 0.7);
          g.color('#74b348');
          W(-0.3, -1.7, 3.6, 2.2, 6.5, '#74b348', 0.8);
          W(-3.6, -0.8, 1.9, 2.4, 4.5, MOSS, 0.8);
          W(7, 0.4, 1.4, 1.5, 2.1, MOSS, 0.8);
          slab(g, 0, -0.38, 0.2, 2.4, 0.3, 5.4, '#4d3a28');
          g.color('#a5713d')
            .box(-1.5, 1.5, 1.9, 0.3, 0.5, 0.3)
            .box(1.5, 1.5, 1.9, 0.3, 0.5, 0.3)
            .box(0, 1.9, 1.9, 3.6, 0.32, 0.5);
        });
      });
      // two more hills of the same make
      L.put(-65, 24, g => {
        hill(g, 7.4, 8.4);
      });
      L.put(
        24,
        -68,
        g => {
          hill(g, 8, 6);
        },
        { y: -0.1 }
      );
      // a hollow log you can run through
      L.put(8, 66, g => {
        const W = ['#7a5230', '#86592f', '#6d4827'];
        [
          [-2.5, 1.4, 1.1, 3.4, 0],
          [2.5, 1.4, 1.1, 3.4, 0]
        ].forEach(([x, y, w, h]) => g.color(W[0]).box(x, y - 1.9, 0, w, h, 13));
        for (const s of [-1, 1])
          inside(g, [T3(s * 1.75, 3.35, 0), RZ(s * -0.8)], () => g.color(W[1]).box(0, -0.45, 0, 2.3, 0.9, 13));
        g.color(W[2]).box(0, 3.7, 0, 2.2, 0.9, 13);
        g.color(MOSS).box(0.3, 4.6, 2, 2, 0.3, 4);
      });
      // Juniper's tape measure. This is still a tray on a workbench, whatever is growing on it
      L.put(-54, 57, g => {
        g.color('gold').box(0, -0.4, 0, 9, 8, 6);
        g.color('dark').box(0, 1.6, 0, 6, 4, 6.2);
        g.color('red').cyl(0, 7.6, 0, 1.5, 1.4, 0.5, 14);
        const a = Math.atan2(7.4, 17);
        inside(g, [T3(12.6, 3.75, 0), RZ(-a)], () => {
          g.color('#fff3b0').box(0, -0.2, 0, 18.7, 0.4, 3.4);
          g.edge = [0.15, 0.12, 0.1];
          for (let i = -18; i < 19; i++) g.line([i * 0.5, 0.22, 1.7], [i * 0.5, 0.22, i % 2 ? 1 : 0.2]);
          g.edge = null;
        });
        g.color('#8c97a6').box(21.4, -0.4, 0, 0.5, 1.2, 3.4);
      });
      for (const [x, z, s, r, c] of [
        [-34, 60, 1.1, 0.4, ROCK],
        [38, 24, 0.9, 1, ROCK],
        [-38, -14, 0.8, 2, ROCK],
        [66, 30, 1.3, 0.2, '#7a6b5c'],
        [66, -24, 1.4, 1.6, ROCK],
        [30, -34, 0.8, 0.7, MOSS],
        [-66, 46, 1.2, 0, ROCK],
        [30, 62, 1, 2.2, ROCK],
        [-30, 34, 0.7, 1, '#9a8874'],
        [40, 6, 0.8, 0.5, '#7a6b5c'],
        [-40, -8, 0.6, 2.6, MOSS],
        [10, -40, 0.7, 1.4, ROCK],
        [-14, -42, 0.8, 0.2, '#9a8874'],
        [44, -34, 0.7, 3, ROCK],
        [-34, 46, 0.9, 2, '#7a6b5c'],
        [60, 20, 0.8, 1.1, ROCK]
      ])
        L.put(x, z, g => stone(g, s, c), { r });
      for (const [x, z, h, c] of [
        [-36, 38, 7.4, '#3f9a4a'],
        [38, -26, 7, '#4aa552'],
        [-68, -10, 8.4, '#3f9a4a'],
        [67, -38, 8, '#58ad4a'],
        [-30, -66, 8.6, '#3f9a4a'],
        [36, 66, 7.6, '#58ad4a'],
        [-14, 67, 8, '#4aa552'],
        [67, 66, 7, '#3f9a4a'],
        [-68, -34, 7.6, '#58ad4a']
      ])
        L.put(x, z, g => tree(g, h, c), { r: x });
    }
  };
})();

SHAPE.dinobloom = g => {
  const c = g.col;
  g.noEdge = true;
  g.color('#3f8f3a').box(0, 0, 0, 0.14, 1.1, 0.14);
  g.color('#ff8fc0');
  for (let i = 0; i < 6; i++)
    inside(g, [T3(0, 1.15, 0), RY(i * 1.047)], () =>
      g.solid(
        [
          [0.1, 0, -0.12],
          [0.1, 0, 0.12],
          [0.75, 0.28, 0.3],
          [0.95, 0.2, 0],
          [0.75, 0.28, -0.3]
        ],
        [[0, 1, 2, 3, 4]]
      )
    );
  g.color('gold').ball(0, 1.2, 0, 0.24, 6);
  g.noEdge = false;
  g.col = c;
};

QUESTS.dinovalley = (() => {
  const K = AREA.dvKit;
  delete AREA.dvKit;
  const HOME = [-50, -0.1, 4],
    C = [0, 4],
    R0 = 50,
    TALL = 14,
    LAP = 62; // the hill, the middle of its walk, how wide the walk is, how long the legs are, seconds for once round
  const DEN = [-52.6, -0.1, -52.6],
    EAT = [
      [-42, -0.1, -42],
      [-33, -0.1, -30],
      [-50, -0.1, -27]
    ],
    HIDE = [DEN, [-26, -0.1, -38], [-63, -0.1, -31]];
  const HOMES = { fan: [24, -0.1, -36], curl: [-27, -0.1, -47], spike: [-60, -0.1, -20] };
  const PATH = [
    [1, 27],
    [9, 36],
    [26, 40],
    [40, 41],
    [44, 34],
    [50, 18],
    [53, -8],
    [50, -28],
    [47, -44],
    [36, -46],
    [18, -49],
    [2, -54],
    [-14, -56],
    [-26, -53],
    [-36, -48],
    [-46, -46],
    [-51, -51]
  ];
  const chirp = (up = 1) => {
    const t = SND.tone;
    for (const [f, w] of [
      [1250, 0],
      [1700, 0.09],
      [up > 1 ? 2300 : 1500, 0.17]
    ])
      t(f, 0.07, 'triangle', 0.11, w, f * 1.35);
  };
  const deep = () => {
    const t = SND.tone;
    for (const [f, v, y] of [
      [41, 0.4, 'sawtooth'],
      [61.5, 0.28, 'triangle'],
      [82, 0.16, 'sawtooth'],
      [123, 0.07, 'square']
    ]) {
      t(f, 0.9, y, v, 0, f * 1.45);
      t(f * 1.45, 2.2, y, v, 0.75, f * 0.8);
    }
    SND.noise(1.6, 300, 1.4, 0.35, 0.5, 120);
  };
  // where she is at k of her walk: she comes home to where she started
  const walk = k => {
    const a = -Math.PI / 2 + k * Math.PI * 2;
    return [C[0] + Math.sin(a) * R0, C[1] + Math.cos(a) * R0, a + Math.PI / 2];
  };
  const SKIN = '#4f9f94',
    SKIN2 = '#5fb3a4',
    BELLY = '#cfe3b4';
  const hillBody = g => {
    K.hill(g); // the hill, and what is under it
    K.step(g, 9, 13, -2.4, -0.6, 0.8, 1, BELLY, BELLY);
    g.color('#74b348').solid(
      [
        [-2.6, 5.6, -8],
        [2.6, 5.6, -8],
        [1, -0.5, -24.4],
        [-1, -0.5, -24.4],
        [-3, 0.2, -8],
        [3, 0.2, -8],
        [1.1, -1.4, -24.4],
        [-1.1, -1.4, -24.4]
      ],
      [
        [1, 0, 3, 2],
        [4, 0, 1, 5],
        [5, 1, 2, 6],
        [0, 4, 7, 3],
        [6, 7, 4, 5],
        [2, 3, 7, 6]
      ].map(f => f.slice().reverse())
    );
  };
  const headSolid = g => {
    g.box(0, -0.4, 16.2, 5, 4.2, 6.4);
    g.solid(
      [
        [-1.5, 1.6, 13.6],
        [1.5, 1.6, 13.6],
        [1.5, -6.4, 5.6],
        [-1.5, -6.4, 5.6],
        [-1.5, 3.6, 13.6],
        [1.5, 3.6, 13.6],
        [1.5, -4.4, 5.6],
        [-1.5, -4.4, 5.6]
      ],
      SIX
    );
  };
  const leaf = {
    fan(g) {
      g.color('#e8c33a').solid(
        [
          [0, 0.1, -1],
          [-1.3, 0.1, 0.3],
          [-0.8, 0.22, 0.9],
          [-0.12, 0.16, 0.5],
          [0.12, 0.16, 0.5],
          [0.8, 0.22, 0.9],
          [1.3, 0.1, 0.3],
          [0, 0.02, -1]
        ],
        [
          [0, 1, 2, 3],
          [0, 4, 5, 6],
          [3, 2, 1, 0],
          [6, 5, 4, 0]
        ]
      );
      g.color('#b98f22').box(0, 0, -1.4, 0.14, 0.14, 1);
    },
    curl(g) {
      g.color('#5aa83e');
      let x = 0,
        y = 0.2,
        a = 1.4;
      for (let i = 0; i < 9; i++) {
        g.box(x, y, 0, 0.34, 0.34, 0.4);
        x += Math.cos(a) * 0.36;
        y += Math.sin(a) * 0.36;
        a -= i < 3 ? 0.05 : 0.85;
      }
      g.box(0, 0, 0, 0.3, 0.5, 0.3);
    },
    spike(g) {
      for (let i = 0; i < 5; i++)
        inside(g, [RY(i * 1.2566)], () =>
          g.color(i % 2 ? '#2f7f5a' : '#3a9068').solid(
            [
              [-0.2, 0.02, 0.1],
              [0.2, 0.02, 0.1],
              [0, 0.8, 1.5],
              [0, 0.3, 0.1]
            ],
            [
              [0, 1, 2],
              [1, 3, 2],
              [3, 0, 2]
            ]
          )
        );
    }
  };
  const legAt = [
    [-5.4, 7.4],
    [5.4, 7.4],
    [-5.4, -7.4],
    [5.4, -7.4]
  ];
  const still = q => !RUN.air && RUN.sp < 1.1,
    dist = a => Math.hypot(RUN.p.x - a[0], RUN.p.z - a[2]);
  // the body of the hill in the world, for whoever stands on it
  const onHill = (q, x, y, z) => PV.set(x, y, z).applyMatrix4(q.hillM || (q.hillM = M4().setPosition(...HOME)));
  let bloom = null; // the first flowers there ever were
  return {
    name: 'The baby of the family',
    lock: 'Somebody has been leaving very small footprints in this one.',
    nudge:
      'Fresh footprints, going east from the end of the trail. Three toes, about the size of a cookie. Nobody on my list has feet that small.',
    trophy(g) {
      g.color('#74b348').cyl(0, 0, 0, 1.05, 0.85, 0.3, 14);
      inside(g, [T3(0, 1.06, -0.1), new THREE.Matrix4().makeScale(0.07, 0.07, 0.07)], () => {
        hillBody(g);
        inside(g, [T3(0, 7, 5)], () => bigHead(g));
        for (const [x, z] of legAt) leg(g, x, z, 11);
      });
      inside(g, [T3(0, 1.48, -0.1), new THREE.Matrix4().makeScale(0.5, 0.5, 0.5)], () => {
        small(g);
        inside(g, [T3(0, 1.05, 0.35)], () => {
          smallHead(g);
        });
      });
    },
    gears: {
      why: '20 gold cogs have gone missing, one at a time, at night. Something with three toes likes shiny things. Bring me what you find and I’ll hang them over its den.',
      rack: i => {
        const o = i < 12,
          n = o ? 12 : 8,
          a = ((o ? i : i - 12) / n) * 6.283 + (o ? 0 : 0.3),
          r = o ? 3.5 : 1.8;
        return [-46 + Math.sin(a) * r, (o ? 4.7 : 6.3) + (i % 2) * 0.5, -63 + Math.cos(a) * r, a, 0.72];
      },
      marks: [
        [
          5,
          'Five cogs over the den. It is a mobile now, the kind that hangs over a cot. Somebody small has noticed, and is a little braver.'
        ],
        [
          12,
          'Twelve cogs on the mobile. When the wind turns it, it plays three notes. I did not build that in. I am not complaining.'
        ]
      ],
      all: 'All 20 are home, and the mobile is complete. There were enough left over for one very long gold chain. Now who in this valley has a neck that size?'
    },
    still(g) {
      // everything you can walk through: tall ferns, horsetails, prints
      g.noEdge = true;
      let q = 11;
      const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
      const fern = (x, z, s, c) => {
        g.at(x, K.height(x, z) - 0.1, z, r() * 6, 0, 0, s);
        g.color(c);
        for (let i = 0; i < 6; i++)
          inside(g, [RY(i * 1.047 + r() * 0.3)], () =>
            g.solid(
              [
                [0.1, 0, -0.12],
                [0.1, 0, 0.12],
                [1.3, 2.5, -0.5],
                [1.3, 2.5, 0.5],
                [2.9, 1.9, 0]
              ],
              [
                [0, 1, 3, 2],
                [2, 3, 4]
              ]
            )
          );
      };
      for (const [x, z] of [
        [-14, -48],
        [-18, -55],
        [-9, -57],
        [-22, -58],
        [-13, -62],
        [-27, -60],
        [-4, -52],
        [4, -56],
        [-20, -48],
        [10, -58],
        [-31, -56],
        [-1, -57],
        [-24, -52],
        [-9, -50]
      ])
        fern(x + r(), z + r(), 1.5 + r() * 0.5, r() < 0.5 ? '#3f9a4a' : '#58ad4a'); // the ferns that are taller than he is
      for (const [x, z] of [
        [-26, -38],
        [-27.4, -36.6],
        [-24.8, -36.8],
        [-63, -31],
        [-64.6, -29.6],
        [-62, -32.6]
      ])
        fern(x, z, 1.15, '#4aa552');
      for (const [x, z] of [
        [34, -16],
        [-34, 22],
        [36, 14],
        [-60, 40],
        [58, 32],
        [60, -30],
        [22, -50],
        [-40, 60],
        [44, 62],
        [-66, 4],
        [32, -56],
        [-46, 30],
        [12, -44],
        [58, 18],
        [-29, 26],
        [40, 30],
        [30, -22],
        [-30, -4],
        [-34, 8],
        [38, 2],
        [-16, -40],
        [6, -39],
        [48, 8],
        [-58, 14],
        [-44, 48],
        [46, -20],
        [-40, -34],
        [0, 56],
        [-10, 58],
        [22, 58],
        [-58, -44],
        [64, -46],
        [36, -40]
      ])
        fern(x, z, 0.8 + r() * 0.5, r() < 0.5 ? '#6fb84a' : '#4aa552');
      for (const [x, z] of [
        [41, 47],
        [43, 60],
        [60, 41],
        [66, 58],
        [47, 66],
        [39, 54]
      ])
        for (let i = 0; i < 4; i++) {
          g.at(x + r() * 2.4, -0.1, z + r() * 2.4, 0, (r() - 0.5) * 0.16, (r() - 0.5) * 0.16);
          const h = 2.2 + r() * 2;
          g.color('#5d9c3f').box(0, 0, 0, 0.3, h, 0.3);
          g.color('#d8c06a').box(0, h, 0, 0.4, 0.6, 0.4);
          g.color('#3f7a32')
            .box(0, h * 0.35, 0, 0.4, 0.16, 0.4)
            .box(0, h * 0.7, 0, 0.4, 0.16, 0.4);
        }
      // three plants and what grows on them
      g.at(HOMES.fan[0] + 2.4, -0.1, HOMES.fan[2] - 2);
      g.color('#8c7a5e').cyl(0, 0, 0, 0.7, 0.5, 5, 7);
      for (const [x, y, z, s] of [
        [0, 6, 0, 2.6],
        [1.6, 5, 0.8, 1.7],
        [-1.5, 5.2, -0.6, 1.8]
      ])
        g.color(s > 2 ? '#e8c33a' : '#dcb32e').ball(x, y, z, s, 9, 0.8);
      g.at(HOMES.curl[0] - 1.8, -0.1, HOMES.curl[2] - 1.4);
      for (let i = 0; i < 4; i++) inside(g, [RY(i * 1.6), T3(0.7, 0, 0)], () => leaf.curl(g));
      g.at(HOMES.spike[0] - 2.6, -0.1, HOMES.spike[2] - 1);
      g.color('#6b4a2c').cyl(0, 0, 0, 0.9, 0.8, 1.3, 8);
      inside(g, [T3(0, 1.2, 0), new THREE.Matrix4().makeScale(1.7, 1.7, 1.7)], () => leaf.spike(g));
      // breakfast, or what is left of it, on the doorstep: always the same leaf
      for (const [x, z, a] of [
        [-48.8, -47.6, 0.5],
        [-46.6, -49.6, 2.1],
        [-50, -45.4, 4]
      ]) {
        g.at(x, -0.06, z, a, 0, 0, 0.62);
        leaf.fan(g);
        g.color('#6fae45').cyl(0.7, 0.1, 0.5, 0.34, 0.34, 0.16, 8);
      }
      // the prints, two and two
      g.color('#5a4326');
      let odd = 1;
      for (let i = 0; i < PATH.length - 1; i++) {
        const [a, b] = PATH[i],
          [c, d] = PATH[i + 1],
          l = Math.hypot(c - a, d - b),
          h = Math.atan2(c - a, d - b);
        for (let k = 0; k < l; k += 1.7) {
          odd = -odd;
          const x = lerp(a, c, k / l),
            z = lerp(b, d, k / l);
          g.at(x + Math.cos(h) * 0.36 * odd, Math.max(-0.1, K.height(x, z) - 0.1) + 0.035, z - Math.sin(h) * 0.36 * odd, h);
          for (const t of [-0.6, 0, 0.6])
            inside(g, [RY(t)], () =>
              g.solid(
                [
                  [-0.13, 0, -0.12],
                  [0.13, 0, -0.12],
                  [0.15, 0, t ? 0.4 : 0.55],
                  [0, 0, t ? 0.62 : 0.85],
                  [-0.15, 0, t ? 0.4 : 0.55]
                ],
                [[4, 3, 2, 1, 0]]
              )
            );
        }
      }
      // the mobile over the den
      g.noEdge = false;
      g.at(-46, -0.1, -63);
      g.color('#7a5230').cyl(0, 0, 0, 0.5, 0.4, 8.4, 8);
      for (let i = 0; i < 4; i++)
        inside(g, [RY(i * 0.7854)], () => {
          g.color(i % 2 ? '#a5713d' : '#b98746').box(0, 8 - i * 0.06, 0, 7.4, 0.24, 0.24);
        });
      g.edge = [0.35, 0.28, 0.2];
      for (let i = 0; i < 20; i++) {
        const o = i < 12,
          a = (o ? i / 12 : (i - 12) / 8) * 6.283 + (o ? 0 : 0.3),
          d = o ? 3.5 : 1.8;
        g.line([Math.sin(a) * d, 8, Math.cos(a) * d], [Math.sin(a) * d, (o ? 5.4 : 7) + (i % 2) * 0.5, Math.cos(a) * d]);
      }
      g.edge = null;
      g.at();
    },
    parts: {
      // Thimble: body, head, and a crest that goes up when somebody is watched
      body: {
        at: DEN,
        draw: small,
        pose(m, q) {
          m.copy(q.tm || m);
        }
      },
      head: {
        at: DEN,
        mid: 1.4,
        draw: smallHead,
        pose(m, q) {
          const t = q.th;
          if (!t) return;
          m.copy(q.tm)
            .multiply(pivot(0, 1.05, 0.35, t.nod, t.turn, 0))
            .multiply(T3(0, 1.05, 0.35));
          q.hm = (q.hm || M4()).copy(m);
        }
      },
      crest: {
        at: DEN,
        hide: q => !q.th || q.th.up < 0.04,
        draw(g) {
          g.color('#ff5a4a').solid(
            [
              [0, 0, 0.1],
              [-0.75, 0.75, -0.05],
              [-0.4, 1.1, -0.05],
              [0, 1.25, -0.05],
              [0.4, 1.1, -0.05],
              [0.75, 0.75, -0.05]
            ],
            [
              [0, 1, 2, 3, 4, 5],
              [5, 4, 3, 2, 1, 0]
            ]
          );
          g.color('gold').ball(0, 0.72, 0.02, 0.17, 6).ball(-0.36, 0.6, 0.02, 0.12, 6).ball(0.36, 0.6, 0.02, 0.12, 6);
        },
        pose(m, q) {
          const k = q.th ? q.th.up : 0;
          if (q.hm)
            m.copy(q.hm)
              .multiply(T3(0, 0.55, -0.05))
              .multiply(new THREE.Matrix4().makeScale(k * 1.25, 0.3 + k * 0.95, 1));
        }
      },
      ...Object.fromEntries(
        Object.keys(HOMES).map(k => [
          k,
          {
            at: HOMES[k],
            r: { fan: 0.6, curl: 2, spike: 0 }[k],
            mid: 0.6,
            draw(g) {
              inside(g, [new THREE.Matrix4().makeScale(1.25, 1.25, 1.25)], () => leaf[k](g));
            },
            hide: k === 'fan' ? q => q.did('shy') : undefined,
            pose(m, q) {
              if (k === 'fan' && q.did('leaf') && q.hm) {
                m.copy(q.hm)
                  .multiply(T3(0, -0.1, 0.95))
                  .multiply(new THREE.Matrix4().makeScale(0.5, 0.5, 0.5));
              }
            }
          }
        ])
      ),
      // the hill
      hill: {
        at: HOME,
        block: true,
        solid(g) {
          hillBody(g);
        },
        draw(g) {
          hillBody(g);
          g.noEdge = true;
          for (const [x, y, z, s] of [
            [-3.6, 6, -4, 0.5],
            [3.4, 6, 5.4, 0.45],
            [6.2, 4, -3, 0.5],
            [-6, 4, 5, 0.55],
            [7.6, 2, 7, 0.5],
            [-7.8, 2, -5, 0.55]
          ]) {
            inside(g, [T3(x, y - 0.05, z), new THREE.Matrix4().makeScale(s, s, s)], () => {
              g.color('#3f9a4a');
              for (let i = 0; i < 6; i++)
                inside(g, [RY(i * 1.047)], () =>
                  g.solid(
                    [
                      [0.1, 0, -0.12],
                      [0.1, 0, 0.12],
                      [1.3, 2.3, -0.5],
                      [1.3, 2.3, 0.5],
                      [2.9, 1.7, 0]
                    ],
                    [
                      [0, 1, 3, 2],
                      [2, 3, 4]
                    ]
                  )
                );
            });
          }
          g.noEdge = false;
          for (const s of [-1, 1])
            for (const z of [-6.5, -1.5, 3.5])
              inside(g, [T3(s * 7.5, 1.9, z)], () => {
                g.color('#8f8a80').cyl(0, 0, 0, 0.75, 0.2, 1.1, 6);
              });
        },
        pose(m, q) {
          m.copy(q.hillM || m);
        }
      },
      snout: {
        at: HOME,
        block: true,
        solid(g) {
          headSolid(g);
        },
        draw: bigHead,
        pose(m, q) {
          m.copy(q.hillM || m).multiply(T3(0, 7 * (q.neck || 0) + (q.neck ? Math.sin(NOW * 1.1) * 0.25 : 0), 5 * (q.neck || 0)));
          q.headM = (q.headM || M4()).copy(m);
        }
      },
      lids: {
        at: HOME,
        hide: q => q.awake && NOW % 4.7 > 0.16,
        draw(g) {
          g.color('#8f8a80');
          for (const s of [-1, 1]) g.ball(s * 2.35, 2.7, 17.4, 0.98, 10);
          g.color('#5c5850');
          for (const s of [-1, 1]) g.box(s * 3.2, 2.35, 17.5, 0.3, 0.16, 1.3);
        },
        pose(m, q) {
          m.copy(q.headM || m);
        }
      },
      ...Object.fromEntries(
        legAt.map(([x, z], i) => [
          'leg' + i,
          {
            at: HOME,
            hide: q => !(q.up > 0.02),
            draw(g) {
              leg(g, 0, 0, TALL + 1);
            },
            pose(m, q) {
              const a = (q.pace || 0) + [0, Math.PI, Math.PI * 1.5, Math.PI * 0.5][i],
                k = q.going || 0,
                y = Math.max(0.02, q.up || 0);
              m.copy(q.hillM || m)
                .multiply(T3(x, 0, z))
                .multiply(new THREE.Matrix4().makeRotationX(-Math.sin(a) * 0.2 * k))
                .multiply(T3(0, Math.max(0, Math.cos(a)) * 1.7 * k, 0))
                .multiply(new THREE.Matrix4().makeScale(1, y, 1));
            }
          }
        ])
      ),
      chain: {
        at: HOME,
        hide: q => !q.gears(20) || !q.awake,
        draw(g) {
          for (let i = 0; i < 12; i++)
            inside(g, [T3(0, -0.2, 11), RX(-Math.PI / 4), RY(i * 0.5236)], () => {
              g.color(i % 3 ? 'gold' : 'red').ball(2.1, 1, 0, i % 3 ? 0.5 : 0.62, 8);
            });
          g.color('gold').cyl(0, -1.6, 14.4, 0.9, 0.4, 1.1, 10).ball(0, -1.7, 14.4, 0.3, 6);
        },
        pose(m, q) {
          m.copy(q.headM || m);
        }
      }
    },
    steps: [
      {
        id: 'prints',
        kind: 'visit',
        spots: [
          [43, -0.1, 41],
          [49, -0.1, -46],
          [-12, -0.1, -55.4],
          [-45, -0.1, -45.6]
        ],
        r: 4.6,
        who: ['dinomoss', 'dinoclam'],
        each: [
          'The prints go straight past the tar pond. Sensible. Things that did not go past it are still in it.',
          'They go right between the ribs, in at one side and out at the other. Whoever this is, it is short.',
          'In among the tall ferns they get closer together. It was tiptoeing.',
          'They end at a hole under a rock. One and a half studs high, very tidy, and there are crumbs of leaf on the step.'
        ],
        done(q) {
          q.later = [
            NOW + 6,
            'So that is four corners of the valley and one front door. Somebody lives there. It looked at you, and then it was gone.'
          ];
        },
        hints: [
          {
            dinomoss: 'Somebody has walked over my nice clean mud. Three toes, tiny. Not one of mine.',
            dinoclam: 'I can see little marks from up here, going off to the east. They start where the trail stones stop.'
          },
          {
            dinomoss: 'Prints are a story. Start where they start, at the end of the trail, and read to the end.',
            dinoclam: 'They go past the tar, then the big bones, then into the ferns at the back. After that I lose them.'
          },
          {
            dinomoss:
              'From the end of the trail go right to the tar pond, up to the big skeleton, left through the tall ferns, and on to the rock in the far corner.',
            dinoclam:
              'Tar pond, front right. Skeleton, back right. Tall ferns, back middle. Mossy rock, back left. Go to all four.'
          }
        ]
      },
      {
        id: 'leaf',
        kind: 'carry',
        part: 'fan',
        to: EAT[0],
        r: 4,
        up: 3,
        lift: 'Pick leaf',
        label: 'Leave it',
        who: ['dinoplum', 'dinoshale'],
        took: 'A fan leaf. That tree looks the same today as it did two hundred million years ago. It found something that worked and stopped there.',
        say: 'It is out. It is eating. Now the hard part. Move when it eats. When the red crest goes up, it is looking, so be a tree.',
        wrong: 'Not that one.',
        hints: [
          {
            dinoplum: 'You can tell who lives in a house by what they drop on the doorstep. With owls it is dreadful.',
            dinoshale: 'I study what animals ate. It is mostly teeth marks and patience.'
          },
          {
            dinoplum:
              'Look at the scraps in front of the den. Three kinds of leaf grow near there, and only one kind has been nibbled.',
            dinoshale: 'Somebody that small won’t come out for a person. It might come out for the right leaf.'
          },
          {
            dinoplum:
              'The scraps are yellow and shaped like a fan. That tree stands at the back, between the skeleton and the tall ferns. Leave a leaf by the den.',
            dinoshale:
              'Take a yellow fan leaf from the round yellow tree at the back, and put it down in front of the mossy rock in the far left corner.'
          }
        ]
      },
      {
        id: 'shy',
        kind: 'when',
        test: q => (q.stage || 0) >= 3,
        hold: 0.1,
        who: ['dinoegbt', 'dinomoss'],
        glint: q => (q.tpos ? [[q.tpos[0], q.tpos[1] + 1.6, q.tpos[2]]] : []),
        say: 'It has a name. It’s Thimble. I know because it just told me, and I am as surprised as you are. Now it wants you up on that green hill.',
        hints: [
          {
            dinoegbt: 'I hatched forty eggs by not doing anything. It is harder than it sounds.',
            dinomoss: 'You don’t find shy animals. You stay in one place until they find you.'
          },
          {
            dinoegbt: 'Go closer while it eats. Stop when it looks up. The red crest is a stop light with feathers.',
            dinomoss: 'If it runs, you moved while the crest was up. Nothing lost. Stand still, and it comes back out.'
          },
          {
            dinoegbt:
              'Crest down, walk. Crest up, freeze. Get right beside it and stand still for a moment. It does this three times, a bit further on each time.',
            dinomoss:
              'Freeze when the red crest is up. Or just stand near the leaf and do nothing at all for ten seconds. It will come to you.'
          }
        ]
      },
      {
        id: 'call',
        kind: 'stand',
        at: [HOME[0], 5.9, HOME[2]],
        r: 3.6,
        up: 1.6,
        hold: 2.2,
        who: ['dinooona', 'dinoclam'],
        done: q => {
          deep();
          setTimeout(deep, 2600);
          setTimeout(() => SND.pudding(), 5200);
          buzz([60, 60, 60, 60, 300]);
        },
        say: 'That is not a hill. I repeat, that is NOT a hill. That is Thimble’s little sister. She is the baby of the family. Hold on!',
        hints: [
          {
            dinooona: 'I painted that green hill in the west. Next day I painted it again, and it was a bit further left.',
            dinoclam: 'I measured the green hills. One of them goes up and down. About four times a minute.'
          },
          {
            dinooona: 'Thimble is on top of the hill, calling for somebody. It is a small voice for a big hill.',
            dinoclam: 'The little one ran up the long green slope and is waiting for you at the top.'
          },
          {
            dinooona:
              'Go up the green hill on the left side of the valley, the one with Thimble on it. Stand in the middle of the top and stay there.',
            dinoclam: 'West side. Walk up the long slope at the back of the hill, stand on top beside Thimble, and wait.'
          }
        ]
      }
    ],
    chat: {
      dinomoss: [
        'I put up a sign that says Please do not feed the tar. People keep feeding the tar.',
        'A path is only a place where enough feet agreed.',
        'I counted the hills on Monday. Nine. On Tuesday I counted eight. I don’t count hills any more.'
      ],
      dinoshale: [
        'Those stone pillars were lava once. It cooled slowly, shrank and cracked into six sides. Mud does the same when it dries.',
        'The big skeleton is a cast. The real one is in a museum, complaining about the light.',
        'Tar is wonderful. It keeps everything. I lost a sandwich in there and somebody will be thrilled one day.'
      ],
      dinooona: [
        'I have never seen a flower. Everybody asks me to paint one, and I have to say, a what?',
        'Green is easy here. You just hold up the paper.',
        'I drew a map of the valley, and Pudding sat on it. It is a very flat map now.'
      ],
      dinoplum: [
        'The tree with the yellow fans is the last of its whole family. It has been the last one for ages. It seems cheerful about it.',
        'Three toes forward, tiny claws, light on its feet. My chickens walk exactly like that when they have been in the kitchen.',
        'Tuesday can’t fly. He can fall with great style.'
      ],
      dinojem: [
        'I tried fern jam. Once. The jar is still on the shelf. Nobody will stand next to it.',
        'The tar pond is not jam. I have had to say this more often than you would think.',
        'If the ground shakes, it’s the boiler. If it shakes twice, it isn’t the boiler.'
      ],
      dinoclam: [
        'That tape measure out there says two hundred and eleven. It doesn’t say two hundred and eleven what.',
        'I waved to somebody in the ferns. A fern waved back. I am fairly sure that was the wind.',
        'From up here everybody looks small. Except Pudding. Pudding looks medium.'
      ],
      dinoegbt: [
        'Crumb has learned to say one word. It is a loud word. It doesn’t mean anything yet.',
        'I read them a story every night. They like the one about the omelette least.',
        'Being small is not a problem. It’s only a problem if everybody else is Pudding.'
      ]
    },
    banter: [
      [
        ['dinomoss', 'Did you move that hill?'],
        ['dinoegbt', 'With what?'],
        ['dinomoss', 'Good point.']
      ],
      [
        ['dinoshale', 'I have found a very old kettle.'],
        ['dinomoss', 'That is our kettle.'],
        ['dinoshale', 'Then we are very old.']
      ],
      [
        ['dinojem', 'Taste this.'],
        ['dinooona', 'It tastes red.'],
        ['dinojem', 'Finally, somebody who understands jam.']
      ],
      [
        ['dinoegbt', 'The left egg snored.'],
        ['dinomoss', 'Eggs don’t snore.'],
        ['dinoegbt', 'Then the rock did, and that is worse.']
      ]
    ],
    again: [-38, -0.1, 14],
    far: q => (q.aboard === 'hill' || q.aboard === 'snout' ? 8 : 0),
    begin(q) {
      q.later = null;
      q.trip = 0;
      q.up = 0;
      q.wait = 0;
      q.pace = 0;
      q.going = 0;
      q.awake = q.did('call');
      q.neck = q.awake ? 1 : 0;
      q.hillM = M4().setPosition(...HOME);
      q.stage = clamp(q.S.v.shy | 0, 0, q.did('shy') ? 3 : 2);
      q.tm = M4();
      q.hm = M4();
      q.th = { m: 'hid', t: 0, nod: 0, turn: 0, up: 0, h: Math.PI / 4, hop: 0, calm: 0, near: 0, sit: 0 };
      q.tpos = q.did('leaf') ? HIDE[Math.min(2, q.stage)].slice() : DEN.slice();
      if (q.did('shy')) {
        q.th.m = 'top';
        q.th.k = 1;
      }
      q.wrongT = 0;
      if (!bloom) bloom = new Batch({ key: 'dinobloom', t: 'dinobloom', a: [], c: 'white' }, 64, { uLA: 0.4 });
      q.o.add(bloom.o);
      q.blooms = q.did('call') && q.S.v.bloom ? 1 : 0;
      bloom.begin();
      bloom.end();
      q.bloomN = -1;
    },
    restart(q) {
      this.begin(q);
    },
    // the two leaves that nobody has nibbled
    acts(q) {
      return q.step && q.step.id === 'leaf'
        ? ['curl', 'spike'].map(k => ({
            at: q.P[k].at.toArray(),
            r: 2.2,
            label: 'Pick leaf',
            fn: () => {
              RUN.carry = k;
              SND.lift();
              buzz(10);
            }
          }))
        : [];
    },
    frame(q, dt) {
      /* the last find is read out in full first */ if (q.later && NOW > q.later[0]) {
        q.tell(q.later[1]);
        q.later = null;
      }
      hold(q);
      shy(q, dt);
      sister(q, dt);
      flowers(q, dt);
    }
  };
  /* ---- Thimble ---- */
  function small(g) {
    const c = '#b48cf0',
      w = '#fff1d6';
    g.color(c).ball(0, 0.85, 0, 0.56, 10, 0.92);
    g.color(w).ball(0, 0.78, 0.2, 0.42, 8, 0.9);
    for (const s of [-1, 1]) {
      g.color(c).ball(s * 0.3, 0.5, 0, 0.24, 8);
      g.color('#7d5ac0')
        .box(s * 0.3, 0, 0, 0.15, 0.5, 0.15)
        .box(s * 0.3, 0, 0.14, 0.3, 0.12, 0.42);
      g.color('#ff8fc0').ball(s * 0.45, 1, -0.2, 0.12, 6);
    }
    inside(g, [T3(0, 0.85, -0.4), RX(-1.9)], () => g.color(c).cyl(0, 0, 0, 0.3, 0.04, 1.1, 8));
  }
  function smallHead(g) {
    const c = '#b48cf0';
    g.color(c).ball(0, 0.28, 0, 0.46, 10, 0.92);
    g.color('#ffd23a').solid(
      [
        [-0.2, 0.1, 0.36],
        [0.2, 0.1, 0.36],
        [0, 0.06, 0.8],
        [-0.18, 0.3, 0.36],
        [0.18, 0.3, 0.36]
      ],
      [
        [0, 1, 2],
        [4, 3, 2],
        [3, 0, 2],
        [1, 4, 2]
      ]
    );
    for (const s of [-1, 1]) {
      g.color('#ffffff').ball(s * 0.27, 0.42, 0.24, 0.18, 8);
      g.color('black').ball(s * 0.3, 0.43, 0.36, 0.1, 6);
    }
  }
  function shy(q, dt) {
    const t = q.th,
      p = q.tpos,
      P = RUN.p,
      D = dist(p),
      calm = still(q);
    if (!t) return;
    t.t += dt;
    t.calm = calm ? t.calm + dt : 0;
    let up = 0,
      nod = 0,
      want = null,
      sp = 9,
      look = Math.atan2(P.x - p[0], P.z - p[2]);
    const step = q.step && q.step.id;
    const spot = EAT[Math.min(2, q.stage)],
      hide = HIDE[Math.min(2, q.stage)],
      set = m => {
        t.m = m;
        t.t = 0;
        t.len = m === 'eat' ? 1.5 + rnd() * 0.8 + (q.gears(5) ? 0.8 : 0) : m === 'warn' ? 0.8 : 1.3 + rnd() * 0.6;
        if (m === 'warn') chirp();
      };
    if (t.m === 'top') {
      // on the hill, and wherever the hill goes
      t.k = Math.min(1, t.k + dt / 3.2);
      const k = t.k,
        z = lerp(-23, 3.4, k),
        y = z < -8 ? lerp(-0.5, 5.6, (z + 24.4) / 16.4) : 6;
      const a = onHill(q, 1.9 * k, y, z);
      p[0] = a.x;
      p[1] = a.y;
      p[2] = a.z;
      up = k < 1 ? 0 : step === 'call' ? 0.5 + 0.5 * Math.sin(NOW * 5) : 0.25;
      t.hop = k < 1 || step === 'call' || q.trip ? NOW * (k < 1 ? 3 : 1.2) : 0;
      if (k >= 1 && step === 'call' && NOW - (t.sang || 0) > 2.6) {
        t.sang = NOW;
        chirp(2);
      }
      if (k >= 1) nod = -0.25;
      else look = 0;
    } else if (!q.did('leaf')) {
      // at home. It only looks out when it's quiet
      const out = D > 30 || (t.calm > 1.6 && D > 3);
      const to = out ? 0.9 : -1.1;
      t.peek = lerp(t.peek ?? to, to, 1 - Math.exp(-dt * (out ? 2.2 : 12)));
      p[0] = DEN[0] + t.peek * 0.707 * 1.6;
      p[1] = -0.02;
      p[2] = DEN[2] + t.peek * 0.707 * 1.6;
      if (out !== t.out) {
        if (!out && D < 24) chirp();
        t.out = out;
      }
      up = out && D < 26 ? 0.5 : 0;
      for (const k of ['curl', 'spike']) {
        const c = q.P[k];
        if (RUN.carry !== k && Math.hypot(c.at.x - EAT[0][0], c.at.z - EAT[0][2]) < 11 && c.at.y < 2) {
          q.wrongT += dt;
          if (q.wrongT > 1.6) {
            q.wrongT = 0;
            q.puff(c.at.x, 0.6, c.at.z, 10, ['#fff', '#58ad4a']);
            c.at.set(...HOMES[k]);
            c.r = 0;
            SND.nope();
            chirp();
            q.tell(
              k === 'curl'
                ? 'It came out, sniffed, and carried that one all the way back to where you got it. That is a very polite no.'
                : 'It sneezed at that one and put it back where it grew. Prickly. Look at what is on its doorstep.'
            );
          }
        }
      }
    } else {
      const h = Math.hypot(p[0] - spot[0], p[2] - spot[2]);
      if (t.m === 'hid') {
        if (t.calm > 2.2 || (dist(spot) > 9 && t.t > 1.2)) set('go');
      } else if (t.m === 'go') {
        want = spot;
        sp = 7;
        if (h < 0.3) set('eat');
        else if (!calm && D < 5 && t.t > 0.5) set('flee');
      } else if (t.m === 'flee') {
        want = hide;
        sp = 15;
        up = 1;
        if (Math.hypot(p[0] - hide[0], p[2] - hide[2]) < 0.4) set('hid');
      } else {
        if (t.m === 'eat') {
          nod = 0.75 + 0.2 * Math.sin(t.t * 9);
          look = Math.atan2(spot[0] - P.x, spot[2] - P.z);
          look = t.h + wrapA(look - t.h) * 0.02;
          if (t.t > t.len) set('warn');
        } else if (t.m === 'warn') {
          up = clamp(t.t / 0.5);
          nod = -0.1;
          if (t.t > t.len) set('look');
        } else {
          up = 1;
          nod = -0.2;
          if (t.t > 0.12 && D < 34 && (RUN.sp > 2.4 || RUN.air > 0.12)) {
            set('flee');
            SND.nope();
            chirp(2);
            q.near(p, 12, 9) &&
              NOW - (q.saidT || -99) > 14 &&
              ((q.saidT = NOW),
              q.tell(
                [
                  'It saw you move. No harm done. Stand still for a moment and it will come out again.',
                  'Off it goes. When the red crest is up, you are a tree. Trees don’t run.',
                  'Nearly. Wait until the crest is down and it is chewing.'
                ][(q.saidN = (q.saidN ?? -1) + 1) % 3]
              ));
          } else if (t.t > t.len) set('eat');
        }
        // close by and quiet: that is all it wanted. Or he has been a very good tree for a while
        t.near = calm && D < 3.6 ? t.near + dt : 0;
        t.sit = calm && D < 14 && t.m !== 'flee' ? t.sit + dt : 0;
        if (t.near > 1 || t.sit > 9) {
          t.near = t.sit = 0;
          q.stage++;
          q.S.v.shy = q.stage;
          q.T = 0;
          q.keep();
          chirp(2);
          setTimeout(() => chirp(2), 240);
          SND.relay(q.stage);
          q.puff(p[0], 1.6, p[2], 16, ['#ff8fc0', GOLD, '#fff']);
          if (q.stage < 3) {
            q.tell(
              q.stage === 1
                ? 'It looked at you. You looked at it. Nobody ran. It has taken the leaf a bit further on, and it is looking back.'
                : 'It let you stand right beside it. Once more, by the long green slope. It keeps looking up that hill.'
            );
            t.m = 'go';
            t.t = -1;
          } else {
            t.m = 'top';
            t.k = 0;
          }
        }
      }
    }
    if (want) {
      const dx = want[0] - p[0],
        dz = want[2] - p[2],
        l = Math.hypot(dx, dz),
        s = Math.min(l, sp * dt);
      if (l > 0.01) {
        p[0] += (dx / l) * s;
        p[2] += (dz / l) * s;
        look = Math.atan2(dx, dz);
      }
      p[1] = Math.max(-0.1, K.height(p[0], p[2]) - 0.1);
      t.hop = NOW * 3;
    } else if (t.m !== 'top') t.hop = 0;
    t.up = lerp(t.up, up, 1 - Math.exp(-dt * 14));
    t.nod = lerp(t.nod, nod, 1 - Math.exp(-dt * 12));
    t.h += wrapA(look - t.h) * (1 - Math.exp(-dt * 9));
    t.turn = t.m === 'look' ? Math.sin(NOW * 2.2) * 0.35 : lerp(t.turn, 0, 1 - Math.exp(-dt * 6));
    const j = t.hop ? Math.abs(Math.sin(t.hop * Math.PI)) * 0.55 : 0,
      s = 1.25;
    q.tm
      .makeRotationY(t.h)
      .setPosition(p[0], p[1] + j, p[2])
      .multiply(new THREE.Matrix4().makeScale(s, s, s));
  }
  // on a slope that walks he would slip a little with every step. This keeps him where his feet are, and at the edge of a ledge too
  function hold(q) {
    const p = RUN.p,
      w = RUN.w;
    if (RUN.air || RUN.lift || RUN.ride || RUN.fairRide || !(q.up > 0.001)) return;
    for (const [x, z] of [
      [0, 0],
      [0.32, 0],
      [-0.32, 0],
      [0, 0.32],
      [0, -0.32]
    ])
      if (w.floor(p.x + x, p.z + z, p.y + 0.5, false) > p.y - 0.5)
        for (const k of ['hill', 'snout'])
          if (q.P[k].h === w.top) {
            q.aboard = k;
            return;
          }
  }
  /* ---- her little sister ---- */
  function bigHead(g) {
    g.color(SKIN).solid(
      [
        [-1.5, 1.6, 13.6],
        [1.5, 1.6, 13.6],
        [2, -6.4, 5.6],
        [-2, -6.4, 5.6],
        [-1.3, 3.6, 13.6],
        [1.3, 3.6, 13.6],
        [1.7, -4, 5.2],
        [-1.7, -4, 5.2]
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
    g.color('#8f8a80').solid(
      [
        [-2.2, -0.4, 13],
        [2.2, -0.4, 13],
        [1.7, -0.4, 19.4],
        [-1.7, -0.4, 19.4],
        [-2.4, 3, 13],
        [2.4, 3, 13],
        [1.8, 2.2, 19.2],
        [-1.8, 2.2, 19.2]
      ],
      SIX
    );
    g.color('#74b348').solid(
      [
        [-2.4, 3, 13],
        [2.4, 3, 13],
        [1.9, 2.7, 17.2],
        [-1.9, 2.7, 17.2],
        [-1.6, 3.9, 13.6],
        [1.6, 3.9, 13.6],
        [1.2, 3.5, 16.4],
        [-1.2, 3.5, 16.4]
      ],
      SIX
    );
    g.color('#5c5850').box(0, 0.5, 19.2, 2.8, 0.16, 0.3);
    for (const s of [-1, 1]) {
      g.color('#4a463f').ball(s * 0.6, 1.6, 19.3, 0.2, 6);
      g.color('#ffffff').ball(s * 2.35, 2.7, 17.4, 0.85, 10);
      g.color('black').ball(s * 2.95, 2.75, 17.75, 0.42, 8);
    }
  }
  function leg(g, x, z, l) {
    g.color(SKIN).cyl(x, -l, z, 2.5, 2, l + 1, 10);
    g.color(SKIN2).cyl(x, -l, z, 2.8, 2.5, 1.3, 10);
    g.color(BELLY);
    for (const a of [-0.6, 0, 0.6]) g.ball(x + Math.sin(a) * 2.5, -l + 0.5, z + Math.cos(a) * 2.5, 0.55, 6);
  }
  function sister(q, dt) {
    const did = q.did('call'),
      on = q.aboard === 'hill' || q.aboard === 'snout',
      p = RUN.p;
    q.awake = did;
    const slow = (v, to, s) => (v < to ? Math.min(to, v + dt / s) : Math.max(to, v - dt / s));
    q.neck0 = slow(q.neck0 ?? (did ? 1 : 0), did ? 1 : 0, 2.4);
    q.neck = ease(q.neck0);
    const ready = did && q.neck0 >= 1;
    if (did && q.neck0 < 1 && Math.random() < dt * 30) {
      const a = Math.random() * 6.28;
      q.puff(HOME[0] + Math.sin(a) * 9, 0.4, HOME[2] + Math.cos(a) * 13, 5, ['#74b348', '#8a6a42', '#fff'], 150);
    }
    if (!q.trip) q.wait = ready && on ? q.wait + dt : 0;
    const go = q.trip > 0 || q.wait > (q.rest || 0.4);
    if (go && !q.going0) {
      q.going0 = 1;
      q.turnT = 3;
      deep();
    }
    if (q.turnT > 0 && on && go) {
      q.turnT -= dt;
      if (!RUN.looks.size && !(NOW - RUN.lookT < 0.6))
        RUN.yaw += wrapA(walk(q.trip)[2] + Math.PI - 0.35 - RUN.yaw) * (1 - Math.exp(-dt * 1.6));
    } // once, gently: this is the way she is going
    // down again, but never onto anybody
    const [cx, cz, h] = walk(q.trip),
      s = Math.sin(h),
      c = Math.cos(h),
      dx = p.x - cx,
      dz = p.z - cz,
      X = dx * c - dz * s,
      Z = dx * s + dz * c,
      y0 = HOME[1] + ease(q.up) * TALL,
      under = !on && Math.abs(X) < 11 && Z > -26.5 && Z < 26 && p.y < y0 + 5 && q.up > 0.01;
    if (go) q.up = slow(q.up, 1, 3.4);
    else if (!under) q.up = slow(q.up, 0, 3.4);
    else if (NOW - (q.underT || -99) > 20) {
      q.underT = NOW;
      RUN.tell('She would like to lie down. Somebody is standing where she lies down. She is far too polite to mention it.');
    }
    if (go && q.up >= 1) {
      const v = Math.min(1, 0.2 + Math.min(q.trip, 1 - q.trip) * 16);
      q.trip += (dt / LAP) * v * 1.12;
      q.going = lerp(q.going, v, 1 - Math.exp(-dt * 3));
      const n = Math.floor(((q.pace || 0) / Math.PI) * 2);
      q.pace += dt * 2.1 * v;
      if (Math.floor((q.pace / Math.PI) * 2) !== n) {
        const d = Math.hypot(dx, dz);
        if (d < 60) SND.dinoStep(1 - d / 66);
        if (on) buzz(8);
      }
      if (on && q.trip > 0.32 && !q.neckSaid) {
        q.neckSaid = 1;
        RUN.tell('You can walk up her neck, by the way. She does not mind, and the view from her head is even better.');
      }
      if (q.trip >= 1) {
        q.trip = 0;
        q.wait = 0;
        q.rest = 4.5;
        q.going0 = 0;
        q.S.v.bloom = 1;
        q.blooms = 1;
        q.keep();
        if (on) RUN.tell('Home again. Stay up there and she will go once more. She has decided this is what she is for.');
      }
    } else q.going = lerp(q.going, 0, 1 - Math.exp(-dt * 4));
    if (did && !q.S.v.bloom) q.blooms = Math.max(q.blooms || 0, q.trip);
    const a = walk(q.trip),
      bob = q.going * Math.abs(Math.sin(q.pace)) * 0.3 - (did ? 0 : 0);
    q.hillM
      .makeRotationY(a[2])
      .setPosition(a[0], HOME[1] + ease(q.up) * TALL + bob + (did ? 0 : Math.sin(NOW * 0.42) * 0.05), a[1]);
  }
  // where she has walked, the first flowers there ever were come up
  function flowers(q) {
    const n = Math.floor((q.blooms || 0) * 64);
    if (n === q.bloomN && !(q.bloomT > NOW)) return;
    if (n !== q.bloomN) {
      q.bloomT = NOW + 1.2;
      if (n && n % 9 === 1 && q.bloomN >= 0) SND.step((n / 9) | 0);
      if (n && q.bloomN === 0)
        setTimeout(
          () =>
            RUN.tell(
              'Look behind her. Where she steps, something is coming up. It’s pink, it has petals, and it isn’t in the book. I think we have just had the first flowers.'
            ),
          3500
        );
      q.bloomN = n;
    }
    bloom.begin();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 64) * 6.283,
        r = R0 + (((i * 37) % 17) - 8) * 1.15,
        x = C[0] + Math.sin(a) * r,
        z = C[1] + Math.cos(a) * r,
        new1 = i > n - 5 ? clamp(1 - (q.bloomT - NOW) / 1.2) : 1;
      if (Math.hypot(x - HOME[0], z - HOME[2]) < 15 && Math.abs(x - HOME[0]) < 10) continue;
      bloom.add(
        x,
        Math.max(-0.1, K.height(x, z) - 0.1),
        z,
        (1.5 + (i % 4) * 0.3) * back(new1),
        QT.setFromEuler(EU.set(0, i * 2.4, 0)),
        0,
        0
      );
    }
    bloom.end();
  }
})();
