/* ===== Emberkeep: black rock, warm lava, mushrooms the size of houses, and somebody is one hundred today ===== */
const EMBERS = (() => {
  // the lava comes down from the volcano, goes round the back and leaves over the edge on the right
  const RIVER = [
      [-19, -54],
      [0, -50],
      [22, -46],
      [37, -30],
      [44, -8],
      [55, 14],
      [74, 20]
    ],
    CRATER = [-46, 14.9, -46];
  const flow = (x, z) => {
    let m = 1e9;
    for (let i = 1; i < RIVER.length; i++) {
      const [a, b] = RIVER[i - 1],
        [c, d] = RIVER[i],
        k = clamp(((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2));
      m = Math.min(m, Math.hypot(x - lerp(a, c, k), z - lerp(b, d, k)));
    }
    return m;
  };
  // mushrooms: x, z, how wide the cap is, how high its top, color
  const CAPS = [
    [-34, 45, 4, 3.3, '#e0452f'],
    [-46, 49, 4.3, 6.7, '#ff9a2e'],
    [-55, 41, 4, 10, '#c04fb0'],
    [-61.5, 52, 5, 13.4, '#e0452f'],
    [-39, 62, 4.4, 9.4, '#2fa8a0'],
    [-24, 64, 3.8, 5.6, '#ff9a2e'],
    [66, -10, 3.8, 5.8, '#2fa8a0'],
    [-66, 26, 3.6, 5, '#ff9a2e'],
    [8, 64, 3.4, 4, '#c04fb0']
  ];
  // hot springs that throw people about: x, z, how hard
  const VENTS = [
    [-50, 60, 29],
    [38, 41, 25],
    [29, -24, 23],
    [-14, -62, 26],
    [64, 4, 25],
    [-24, 52, 21]
  ];
  const TALL = [58, 33],
    PILLARS = [...Array(8)].map((_, i) => [
      TALL[0] + Math.sin(i * 0.78 + 3.6) * 5.6,
      TALL[1] + Math.cos(i * 0.78 + 3.6) * 5.6,
      1.7 * (i + 1)
    ]);
  return { RIVER, CRATER, flow, CAPS, VENTS, TALL, PILLARS, POT: [-32, 20], CAKE: [12, 25.4] };
})();
AREA.emberkeep = (() => {
  const E = EMBERS,
    G = -0.1,
    near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w);
  const height = (x, z) => {
    const v = 15 * (1 - ease((Math.hypot(x + 46, z + 46) - 5) / 24)),
      d = Math.max(Math.abs(x), Math.abs(z)),
      out = ease((d - 54) / 12) * (2.6 + 1.8 * Math.sin(x * 0.17 + 2) * Math.cos(z * 0.13) + Math.sin((x - z) * 0.23)),
      flat = Math.max(
        near(x, z, 60, -40, 12, 7),
        near(x, z, ...E.TALL, 11, 7),
        near(x, z, -62, -4, 10, 7),
        near(x, z, -50, 60, 5, 6),
        near(x, z, 64, 4, 5, 5),
        near(x, z, -14, -62, 5, 5),
        near(x, z, 60, 57, 5, 5),
        1 - ease((E.flow(x, z) - 5) / 6)
      );
    return Math.max(v, Math.max(0, out) * (1 - flat));
  };
  const block = (g, x, y, z, w, h, d, c) => {
    const a = w / 2,
      b = d / 2;
    g.color(c).solid(
      [
        [x - a, y, z - b],
        [x + a, y, z - b * 0.9],
        [x + a * 0.92, y, z + b],
        [x - a, y, z + b * 0.94],
        [x - a * 0.86, y + h, z - b * 0.84],
        [x + a * 0.8, y + h, z - b * 0.9],
        [x + a * 0.84, y + h, z + b * 0.8],
        [x - a * 0.8, y + h, z + b * 0.86]
      ],
      SIX
    );
  };
  return {
    lines: 0.5,
    sky: ['#170c33', '#f0602c', 0, 0],
    fog: '#8a3436',
    near: 58,
    far: 180,
    bench: { sky: ['#1a0f3d', '#b84a34', 0.12], fog: '#5c2a3c', mat: '#e6cfc0', shadow: [0.12, 0.03, 0.05] },
    // eight cogs out here. The order never changes, because saved games count them
    cogs: [
      [-39, 11.2, 62],
      [E.PILLARS[5][0], 11.8, E.PILLARS[5][1]],
      [64.5, 1.6, -41],
      [-62, 1.5, -12],
      [-46, 16.9, -39.5],
      [40.5, 2.8, -20],
      [21, 6.6, 58.6],
      [66, 7.6, -10]
    ],
    clues: {
      0: 'The cog on the green mushroom: mushrooms are springy, so jump from one to the next. Or stand on the hot spring beside it and steer.',
      1: 'The cog on the stone pillars: they are stairs for somebody with very long legs. Start at the lowest one.',
      4: 'The cog on top of the volcano: just walk up. It is steep, and that is allowed.',
      6: 'The cog on my matchbox: jump on the match that lies beside it, then double jump. Please do not light anything.',
      7: 'The cog on the lonely mushroom, past the lava: the hot spring next to it throws exactly high enough.'
    },
    floor(L) {
      const g = L.g,
        C = ['#4a4058', '#423950', '#51465f', '#3d3549'];
      L.land(
        height,
        (x, z, y, s) =>
          y > 12.5 ? '#7a3a34' : s > 0.16 ? '#5c4a5e' : y > 6 ? '#54404f' : C[Math.abs(Math.round(x * 5.1 + z * 2.7)) % 4],
        { n: 28, tray: '#2c2533' }
      );
      g.noEdge = true;
      const strip = (w, y, c) => {
        g.color(c);
        for (let i = 1; i < E.RIVER.length; i++) {
          const [a, b] = E.RIVER[i - 1],
            [p, q] = E.RIVER[i],
            l = Math.hypot(p - a, q - b),
            u = ((q - b) / l) * w,
            v = (-(p - a) / l) * w;
          g.solid(
            [
              [a - u, y, b - v],
              [a + u, y, b + v],
              [p + u, y, q + v],
              [p - u, y, q - v]
            ],
            [[3, 2, 1, 0]]
          );
          if (i < E.RIVER.length - 1)
            g.solid(
              Array.from({ length: 9 }, (_, j) => [p + Math.cos(j * 0.698) * w, y, q - Math.sin(j * 0.698) * w]),
              [[0, 1, 2, 3, 4, 5, 6, 7, 8]]
            );
        }
      };
      strip(3.6, -0.075, '#e8481c');
      strip(2.3, -0.06, '#ff8a24');
      strip(0.9, -0.045, '#ffd257');
      g.noEdge = false;
      // cracks that glow a little
      g.edge = [1.9, 0.7, 0.2];
      let q = 11;
      const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 46; i++) {
        let x = r() * 128 - 64,
          z = r() * 128 - 64,
          a = r() * 6.3;
        for (let k = 0; k < 4; k++) {
          const X = x + Math.sin(a) * 1.8,
            Z = z + Math.cos(a) * 1.8;
          if (Math.max(Math.abs(X), Math.abs(Z)) < 70 && L.h(x, z) < -0.05 && L.h(X, Z) < -0.05)
            g.line([x, -0.07, z], [X, -0.07, Z]);
          x = X;
          z = Z;
          a += (r() - 0.5) * 1.8;
        }
      }
      g.edge = null;
    },
    things(L) {
      const R = ['#5a4d68', '#4d4259', '#665775'];
      // the top of the volcano
      L.put(
        -46,
        -46,
        g => {
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * 6.283;
            if (i === 0 || i === 4) continue;
            block(g, Math.sin(a) * 5.6, -0.8, Math.cos(a) * 5.6, 3.4, 1.7 + (i % 3) * 0.7, 2.8, R[i % 3]);
          }
          g.color('#e8481c').cyl(0, -0.3, 0, 4.2, 4, 0.42, 14);
          g.color('#ffd257').cyl(0, 0.12, 0, 2.4, 2.4, 0.04, 12);
        },
        { y: 14.8 }
      );
      // mushrooms
      E.CAPS.forEach(([x, z, r, h, c], n) =>
        L.put(
          x,
          z,
          g => {
            if (h < 4.2)
              g.color('#efe2cc').cyl(0, 0, 0, r * 0.86, r * 0.96, h - 1.25, 14, false); /* no crawling under the low ones */
            else {
              g.color('#efe2cc').cyl(0, 0, 0, r * 0.3, r * 0.2, h - 1.5, 8, false);
              g.color('#d9c4a6').cyl(0, h - 1.75, 0, r * 0.3, r * 0.98, 0.5, 14, false);
            }
            g.color(c)
              .cyl(0, h - 1.25, 0, r, r * 0.8, 0.95, 14)
              .cyl(0, h - 0.3, 0, r * 0.8, r * 0.4, 0.35, 14);
            g.color('#fff4e0');
            for (let i = 0; i < 5; i++) {
              const a = i * 1.26 + n,
                k = i % 2 ? 0.62 : 0.84;
              g.cyl(Math.sin(a) * r * k, h - (i % 2 ? 0.24 : 0.52), Math.cos(a) * r * k, r * 0.14, r * 0.1, 0.12, 6);
            }
          },
          { y: G }
        )
      );
      for (const [x, z, k] of [
        [-28, 41, 0.5],
        [-41, 41, 0.7],
        [-20, 58, 0.6],
        [-52, 53, 0.5],
        [44, 58, 0.6],
        [56, 63, 0.7],
        [-58, 12, 0.6],
        [18, -60, 0.6]
      ])
        L.put(x, z, g => {
          g.color('#efe2cc').cyl(0, 0, 0, 0.4 * k, 0.3 * k, 1.5 * k, 6);
          g.color('#c04fb0').cyl(0, 1.4 * k, 0, 1.3 * k, 0.4 * k, 0.8 * k, 9);
        });
      // pillars that the lava left behind: a staircase round a tall one
      L.put(
        ...E.TALL,
        g => {
          E.PILLARS.forEach(([x, z, h], i) => g.color(R[i % 3]).cyl(x - E.TALL[0], 0, z - E.TALL[1], 2.8, 2.7, h, 6));
          g.color(R[1]).cyl(0, 0, 0, 4.3, 3.6, 15.2, 8);
          g.color('#6f8f4a').cyl(0, 15.2, 0, 2.8, 2.4, 0.25, 8);
        },
        { y: G }
      );
      for (const [x, z, h] of [
        [35, 62, 2.4],
        [37.6, 63.6, 1.3],
        [67, 47, 3.4],
        [68, 50.8, 1.8]
      ])
        L.put(x, z, g => g.color(R[2]).cyl(0, 0, 0, 2, 1.95, h, 6), { y: G });
      // the cold grotto. It is colder in there than it has any right to be
      L.put(
        60,
        -40,
        g => {
          block(g, 0, 0, -6.6, 15, 6.4, 3, R[0]);
          block(g, 7.2, 0, 0, 3, 6, 12, R[1]);
          block(g, -7.2, 0, -2.4, 3, 6.6, 8, R[2]);
          g.color(R[0]).box(0, 4.6, -0.6, 17, 1.6, 13);
          block(g, -2, 6.2, -2, 9, 2.4, 7, R[1]);
          block(g, 4.4, 6.2, 1, 5, 1.4, 6, R[2]);
          g.color('#bfe9ff').cyl(0, 0, -1, 4.6, 4.4, 0.06, 14);
          g.color('#e8f8ff');
          for (const [x, z, h] of [
            [-3.6, -3.8, 1.9],
            [2.6, -4.2, 2.6],
            [4.6, -2.6, 1.6],
            [-4.6, 0.4, 1.2]
          ])
            g.cyl(x, 0, z, 0.7, 0.05, h, 6);
          for (const [x, z, h] of [
            [-2, -1, 1.1],
            [1.4, 0.8, 0.8],
            [3, -1.6, 1.3],
            [-3.6, 2.4, 0.9],
            [0.2, 3.6, 1]
          ])
            g.cyl(x, 4.62 - h, z, 0.02, 0.42, h, 6);
        },
        { y: G, r: -0.5 }
      );
      // an old lava tube: dark in the middle, open at both ends
      L.put(
        -62,
        -4,
        g => {
          for (const s of [-1, 1]) {
            g.color(R[0]).box(s * 3.7, 0, 0, 1.8, 3.4, 19);
            inside(g, [T3(s * 3.1, 3.2, 0), RZ(s * 0.7)], () => g.color(R[2]).box(0, 0, 0, 1.4, 2.4, 18.6));
            block(g, s * 5.1, 0, s * 4, 2.6, 2.2, 6, R[1]);
          }
          g.color(R[1]).box(0, 4.6, 0, 4.4, 1.1, 18.8);
          block(g, 0.4, 5.7, -3, 4.4, 1.3, 7, R[2]);
        },
        { y: G }
      );
      // hot springs
      for (const [x, z] of E.VENTS)
        L.put(
          x,
          z,
          g => {
            g.color('#8c7a92').cyl(0, 0, 0, 2.5, 1.5, 0.5, 10);
            g.color('#4fd0c8').cyl(0, 0.5, 0, 1.2, 1.2, 0.03, 9);
          },
          { y: G }
        );
      // stones in the lava, and a bridge that somebody left there because it was too hot to take home
      for (const [x, z, h] of [
        [40.5, -20, 0.9],
        [10, -48, 0.8],
        [50, 4, 0.8],
        [28, -39.5, 1]
      ])
        L.put(
          x,
          z,
          g => {
            block(g, 0, 0, 0, 3.6, h, 3.4, R[2]);
          },
          { y: G }
        );
      L.put(
        47.5,
        -1,
        g => {
          for (let i = -3; i < 4; i++) g.color(i % 2 ? '#8a5a33' : '#7a4a26').box(i * 1.5, 1.5 - i * i * 0.13, 0, 1.45, 0.4, 3);
          g.color('#4d4259').box(-5.7, 0, 0, 1.2, 0.6, 3.2).box(5.7, 0, 0, 1.2, 0.6, 3.2);
        },
        { y: G, r: 0.5 }
      );
      // the big pot. It used to be a bath
      L.put(
        ...E.POT,
        g => {
          g.color('#262230').cyl(0, 0.9, 0, 2.2, 3.1, 1.3, 16).cyl(0, 2.2, 0, 3.1, 2.8, 1.5, 16, false);
          g.color('#3a3346').cyl(0, 3.6, 0, 3.15, 3.15, 0.3, 16, false);
          for (let i = 0; i < 4; i++) {
            const a = i * 1.571 + 0.4;
            g.color('#262230').cyl(Math.sin(a) * 1.9, 0, Math.cos(a) * 1.9, 0.3, 0.45, 1.2, 6);
            g.color('#ff8a24').cyl(Math.sin(a + 0.8) * 1.3, 0, Math.cos(a + 0.8) * 1.3, 0.5, 0, 1.2, 6);
          }
        },
        { y: G }
      );
      L.put(
        -41.5,
        14,
        g => {
          g.color('#8a5a33').box(-2.3, 0, 0, 0.4, 4.6, 0.4).box(2.3, 0, 0, 0.4, 4.6, 0.4);
          g.color('#f3e6c8').box(0, 1.5, 0.1, 4.4, 3, 0.2);
          g.edge = hex('#8a6b4a');
          for (let i = 0; i < 4; i++) g.line([-1.7, 4 - i * 0.66, 0.22], [0.7, 4 - i * 0.66, 0.22]);
          g.edge = null;
          g.color('#a9713c').box(0, 4.5, 0.1, 5.2, 0.3, 0.6);
        },
        { y: G, r: 1.05 }
      );
      L.put(
        -38,
        27,
        g => {
          g.color('#8a5a33').cyl(0, 0, 0, 1, 1.2, 1.4, 10).cyl(0, 1.4, 0, 1.2, 1, 1.4, 10);
          g.color('#262230').cyl(0, 0.5, 0, 1.12, 1.16, 0.2, 10).cyl(0, 2.1, 0, 1.16, 1.1, 0.2, 10);
          g.color('#a9713c').box(2.6, 0, 0.6, 2.2, 1.8, 2.2);
        },
        { y: G }
      );
      // the birthday clock, waiting for its insides
      L.put(
        27,
        48,
        g => {
          g.color('#7a4a26').box(-3, 0, 0.9, 0.8, 9, 0.8).box(3, 0, 0.9, 0.8, 9, 0.8).box(0, 9, 0.9, 7.4, 0.6, 1);
          inside(g, [T3(0, 5.2, 0.6), RX(Math.PI / 2)], () => {
            g.color('#f3e6c8').cyl(0, -0.2, 0, 4.9, 4.9, 0.4, 24);
            g.color('#8d2433').cyl(0, -0.3, 0, 3.1, 3.1, 0.1, 20);
          });
        },
        { y: G }
      );
      // everything here still stands on a workbench, which explains the matches
      L.put(
        21,
        59,
        g => {
          g.color('#e9c86a').box(0, 0, 0, 7, 4.4, 4);
          g.color('#8d2433').box(0, 0.5, 0, 7.04, 3.2, 4.04);
          g.color('#f3e6c8').box(0, 1, -2.03, 4, 2.2, 0.06);
          g.color('#ff8a24').cyl(0, 1.2, -2.1, 0.5, 0, 1.6, 6);
        },
        { y: G, r: 0.2 }
      );
      L.put(
        15.6,
        53,
        g =>
          inside(g, [T3(0, 0.55, 0), RZ(Math.PI / 2)], () => {
            g.color('#e8c994').box(0, -6, 0, 1.1, 11, 1.1);
            g.color('#e0452f').ball(0, 5.4, 0, 1.05, 9);
          }),
        { y: G, r: 0.5 }
      );
      // black trees and loose rock
      for (const [x, z, k, r] of [
        [-16, 45, 1.3, 0],
        [-30, 4, 1.4, 2],
        [28, 24, 1.2, 1],
        [-26, -30, 1.5, 4],
        [34, -60, 1.3, 3],
        [67, 66, 1.2, 5]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('#2f2836');
            g.cyl(0, 0, 0, 0.6 * k, 0.32 * k, 3.4 * k, 6);
            for (const [y, a, b, l] of [
              [3.2, 0.5, 0, 2.2],
              [2.8, -0.8, 1.6, 2.3],
              [2, 0.9, 3.4, 1.8]
            ])
              inside(g, [T3(0, y * k, 0), RY(b), RZ(a)], () => g.cyl(0, 0, 0, 0.24 * k, 0.06, l * k, 5));
          },
          { r }
        );
      for (const [x, z, k] of [
        [-26, 34, 1],
        [40, 20, 1.1],
        [24, 20.5, 0.7],
        [-40, -6, 1.3],
        [8, -40, 0.8],
        [46, -56, 1.5],
        [-68, -28, 1.4],
        [30, 66, 1]
      ])
        L.put(x, z, g => block(g, 0, -0.4, 0, 3.6 * k, 2.3 * k, 3.2 * k, R[Math.abs(Math.round(x)) % 3]), { r: x });
    }
  };
})();

QUESTS.emberkeep = (() => {
  const E = EMBERS,
    [PX, PZ] = E.POT,
    [CX, CZ] = E.CAKE,
    GOOD = ['pepper', 'ice', 'glow', 'cheese'],
    ODD = ['candle', 'coin', 'boot'],
    ALL = [...GOOD, ...ODD],
    BOOK = [1, 8.6, -2.2],
    TURNS = 3;
  const HOME = {
    pepper: [E.TALL[0], 15.35, E.TALL[1]],
    ice: [58.6, -0.04, -42],
    glow: [-62, -0.1, -3],
    cheese: [-61.5, 13.5, 52],
    candle: [-27.6, -0.1, 30],
    coin: [40.4, -0.1, 12],
    boot: [-20, -0.1, -26]
  };
  const RIDDLE = {
    pepper: 'It burns, and it has never been hot.',
    ice: 'It is frozen stiff, and it lives next door to the fire.',
    glow: 'It shines, but only where nobody can see anything.',
    cheese: 'It is full of holes, and it still holds together.'
  };
  const IN = {
    pepper: 'That was the pepper. The soup changed color and said a word that I am not going to write down.',
    ice: 'Ice from the grotto. The soup changed color, and now it is steaming in both directions.',
    glow: 'A glow cap, of course. The soup changed color, and I can read by it.',
    cheese: 'The cheese. A new color again. It stretches when it bubbles, which soup should not do.'
  };
  const NO = {
    candle: 'It burped. A candle burns, and it is hot while it does it. Read that line again.',
    coin: 'It burped. A coin only shines if there is light. In the dark it is just a cold button.',
    boot: 'It burped. To be fair, that was a boot. It is not in the recipe. I did look twice.'
  };
  const pot = q => q.S.v.pot | 0,
    missing = q => GOOD.filter((k, i) => !((pot(q) >> i) & 1)),
    atPot = () => Math.hypot(RUN.p.x - PX, RUN.p.z - PZ) < 6.8 && RUN.p.y < 6;
  const HINTS = {
    pepper: [
      'Red things are usually hot. This one only thinks it is.',
      'Something red grows on top of the tall stone pillars, on the right. My eyes water just looking at it.',
      'Climb the stone pillars, front right, up to the bush on top. Take the pepper. Drop it in the big pot, on the left.'
    ],
    ice: [
      'There is a cold draught from the far side of the lava. I wore two socks and one was not enough.',
      'Behind the lava, back right, there is a cave with ice in it. Nobody has told the ice where it is.',
      'Cross the lava at the back right and go into the cold cave. Take the loose piece of ice. Carry it to the big pot.'
    ],
    glow: [
      'I dropped a lantern in a tunnel once. I found it by the light of something that was not a lantern.',
      'There is an old lava tube on the far left. It is dark in the middle, apart from one small thing.',
      'Walk into the stone tunnel on the far left. Take the glowing mushroom from the middle. Carry it to the big pot.'
    ],
    cheese: [
      'The moon is made of rock. I was as disappointed as anybody. Luckily there is a spare.',
      'Somebody keeps a cheese on the highest mushroom, front left. Mushrooms are springy, by the way.',
      'Jump from mushroom to mushroom, front left, up to the highest red one. Take the cheese. Carry it to the big pot.'
    ]
  };
  // a hundred candles. The cake has forty, the rest are wherever there was room
  const HUNDRED = (() => {
    const L = [];
    for (const [r, y, n] of [
      [3.8, 1.5, 18],
      [2.5, 3, 13],
      [1.3, 4.4, 8]
    ])
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        L.push([CX + Math.sin(a) * r, y - 0.1, CZ + Math.cos(a) * r]);
      }
    L.push([CX, 4.3, CZ]);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) L.push([s * 5.4, -0.1, 19 + i * 5]);
    E.CAPS.slice(0, 6).forEach(([x, z, r, h]) => {
      for (let i = 0; i < 4; i++)
        L.push([x + Math.sin(i * 1.571 + 0.5) * r * 0.86, h - 0.55, z + Math.cos(i * 1.571 + 0.5) * r * 0.86]);
    });
    E.PILLARS.forEach(([x, z, h]) => L.push([x + (x - E.TALL[0]) * 0.3, h - 0.1, z + (z - E.TALL[1]) * 0.3]));
    for (let i = L.length; i < 100; i++) {
      const a = ((i - 86) / 14) * 6.283;
      L.push([Math.sin(a) * 22.5, -0.1, Math.cos(a) * 22.5 - 2]);
    }
    return L.sort((a, b) => Math.hypot(a[0] - CX, a[2] - CZ) - Math.hypot(b[0] - CX, b[2] - CZ));
  })();
  const burp = () => {
    SND.tone(120, 0.5, 'sawtooth', 0.28, 0, 62);
    SND.tone(84, 0.55, 'triangle', 0.4, 0.04, 46);
    SND.noise(0.3, 300, 2, 0.3, 0.05, 160);
  };
  const cake = g => {
    g.color('#7a4426').cyl(0, 0, 0, 4.4, 4.4, 1.5, 22).cyl(0, 1.5, 0, 3.1, 3.1, 1.5, 20).cyl(0, 3, 0, 1.9, 1.9, 1.4, 16);
    g.color('#ffb6d0').cyl(0, 1.12, 0, 4.5, 4.44, 0.4, 22).cyl(0, 2.62, 0, 3.2, 3.14, 0.4, 20).cyl(0, 4.02, 0, 2, 1.94, 0.4, 16);
    g.color('#fff4e0');
    for (const [r, y, n] of [
      [4.45, 0.55, 14],
      [3.15, 2.05, 10],
      [1.95, 3.45, 7]
    ])
      for (let i = 0; i < n; i++) g.ball(Math.sin((i / n) * 6.283) * r, y, Math.cos((i / n) * 6.283) * r, 0.3, 5);
  };
  const scoop = (g, u) => {
    g.color('#efe2cc').cyl(0, 0, 0, 0.16, 0.13, 0.5, 6);
    u();
  };
  return {
    name: 'A hundred candles',
    lock: 'Somebody in this castle has a birthday. Nobody will say who.',
    nudge:
      'Everybody here is whispering, and the big pot on the left is empty and warm. I think somebody has forgotten something important. Ask the cook.',
    trophy(g) {
      g.color('#efe2cc').cyl(0, 0, 0, 1, 0.95, 0.16, 18);
      inside(g, [T3(0, 0.16, 0), new THREE.Matrix4().makeScale(0.19, 0.19, 0.19)], () => cake(g));
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283,
          [r, y] = i % 3 === 0 ? [0.24, 1] : i % 3 === 1 ? [0.48, 0.73] : [0.72, 0.45];
        g.color(['#e0452f', '#2fa8a0', '#ffc02e'][i % 3]).cyl(Math.sin(a) * r, y, Math.cos(a) * r, 0.035, 0.035, 0.26, 5);
        g.color('#ffd257').cyl(Math.sin(a) * r, y + 0.26, Math.cos(a) * r, 0.05, 0, 0.15, 5);
      }
      inside(g, [T3(0, 1, 0), new THREE.Matrix4().makeScale(0.5, 0.5, 0.5)], () => {
        g.color('orange').ball(0, 0.5, 0, 0.6, 8);
        inside(g, [T3(0, 0.9, 0.1)], () => {
          g.color('orange');
          SHAPE.dhead(g);
          g.color('cream').cyl(-0.4, 1, -0.6, 0.16, 0.03, 0.6, 5).cyl(0.4, 1, -0.6, 0.16, 0.03, 0.6, 5);
          g.color('#c04fb0').cyl(0, 1.1, -0.2, 0.5, 0.03, 1.2, 9);
        });
      });
    },
    gears: {
      why: '20 gold cogs fell out of the birthday clock, front right. It has been telling one of us that she is forty-three. She would like the right number.',
      rack: i => {
        const a = (i / 20) * 6.283;
        return [27 + Math.sin(a) * 4, 5.1 + Math.cos(a) * 4, 48.1, 0, 0.74];
      },
      marks: [
        [
          5,
          'Five cogs in the clock. The gold arrow on its roof is turning. It points at the next thing the soup is missing, which is very clever for a clock.'
        ],
        [12, 'Twelve cogs, and the clock says ninety-one. We are getting there.']
      ],
      all: 'All 20 cogs, and the clock says one hundred. There is a gold balloon on the list now. It falls so slowly that you can have a think on the way.'
    },
    still(g) {
      // a paper chain from the keep to nowhere in particular, and strings for the lanterns
      const S = [
        [
          [-20, 8.5, 34],
          [6, 9.5, 40]
        ],
        [
          [6, 9.5, 40],
          [27, 9.6, 48]
        ]
      ];
      for (const [a, b] of S)
        for (let i = 0; i < 12; i++) {
          const at = k => a.map((v, j) => lerp(v, b[j], k) - (j === 1 ? 2.6 * Math.sin(Math.PI * k) : 0)),
            p = at(i / 12),
            r = at((i + 1) / 12),
            m = p.map((v, j) => (v + r[j]) / 2);
          g.edge = hex('#f3e6c8');
          g.line(p, r);
          g.edge = null;
          g.color(['#e0452f', '#ffc02e', '#2fa8a0', '#c04fb0'][i % 4]).solid(
            [
              [p[0], p[1], p[2]],
              [r[0], r[1], r[2]],
              [m[0], m[1] - 1.5, m[2]]
            ],
            [[0, 2, 1]]
          );
        }
      for (const [x, z, h] of [
        [-20, 34, 8.7],
        [6, 40, 9.7]
      ])
        g.color('#7a4a26').cyl(x, -0.1, z, 0.25, 0.2, h, 6);
      // the four lines of the recipe, on the board
      inside(g, [T3(-41.5, -0.1, 14), RY(1.05)], () => {
        for (let i = 0; i < 4; i++) g.color('#d9c4a6').box(1.45, 3.85 - i * 0.66, 0.2, 0.44, 0.4, 0.06);
      });
    },
    parts: {
      // what shows up one by one: the marks on the board, the soup and its colors, the candles
      count: {
        draw(g) {
          const C = ['#e0352a', '#4fb3ff', '#c8ff6a', '#ffc02e'];
          g.noEdge = true;
          for (let i = 0; i < 4; i++) {
            g.ord = 1000 + i * 10;
            g.color(C[i])
              .cyl(PX, 3.1 + i * 0.05, PZ, 2.86, 2.86, 0.04, 16)
              .ball(PX + 1, 3.2 + i * 0.05, PZ + 0.6, 0.5, 7)
              .ball(PX - 1.1, 3.2 + i * 0.05, PZ - 0.4, 0.4, 7);
            inside(g, [T3(-41.5, -0.1, 14), RY(1.05)], () => g.color('#3aa84a').box(1.45, 3.9 - i * 0.66, 0.28, 0.5, 0.5, 0.06));
          }
          HUNDRED.forEach(([x, y, z], i) => {
            g.ord = 1100 + i;
            g.color(['#e0452f', '#fff4e0', '#2fa8a0', '#ffc02e'][i % 4]).cyl(x, y, z, 0.13, 0.13, 1, 4);
            g.color('#ffd257').cyl(x, y + 1, z, 0.2, 0, 0.7, 5);
            g.color('#fff8d8').cyl(x, y + 1, z, 0.1, 0, 0.4, 4);
          });
          g.ord = 0;
          g.noEdge = false;
        }
      },
      pepper: thingy('pepper', g => {
        g.color('#e0352a').cyl(0, 0.5, 0, 0.32, 0.5, 0.7, 8).cyl(0, 0, 0, 0.06, 0.32, 0.5, 8).cyl(0, 1.2, 0, 0.5, 0.2, 0.15, 8);
        g.color('#3aa84a').cyl(0, 1.3, 0, 0.1, 0.07, 0.4, 5);
      }),
      ice: thingy('ice', g => {
        g.color('#8fd6ff').cyl(0, 0, 0, 0.5, 0.4, 0.9, 6);
        g.color('#d8f4ff').cyl(0, 0.9, 0, 0.4, 0.03, 0.9, 6).cyl(0.35, 0, 0.2, 0.3, 0.02, 1, 5);
      }),
      glow: thingy('glow', g => {
        scoop(g, () => {});
        g.color('#d8ff7a').cyl(0, 0.45, 0, 0.75, 0.25, 0.55, 9);
        g.color('#ffffff').ball(0.3, 0.8, 0.2, 0.12, 5).ball(-0.25, 0.85, 0.15, 0.1, 5);
      }),
      cheese: thingy('cheese', g => {
        g.color('#ffc93a').solid(
          [
            [-0.9, 0, -0.8],
            [0.9, 0, -0.8],
            [0, 0, 1],
            [-0.9, 0.9, -0.8],
            [0.9, 0.9, -0.8],
            [0, 0.9, 1]
          ],
          [
            [0, 1, 2],
            [5, 4, 3],
            [1, 0, 3, 4],
            [2, 1, 4, 5],
            [0, 2, 5, 3]
          ]
        );
        g.color('#d99a1e')
          .cyl(-0.25, 0.9, -0.35, 0.2, 0.2, 0.02, 7)
          .cyl(0.3, 0.9, -0.1, 0.15, 0.15, 0.02, 7)
          .cyl(0, 0.9, 0.4, 0.12, 0.12, 0.02, 6);
      }),
      candle: thingy('candle', g => {
        g.color('#f3e6c8').cyl(0, 0, 0, 0.4, 0.36, 1.1, 8);
        g.color('#ff9a2e').cyl(0, 1.15, 0, 0.2, 0, 0.6, 6);
      }),
      coin: thingy('coin', g =>
        inside(g, [T3(0, 0.7, 0), RX(1.35)], () => {
          g.color('gold').cyl(0, -0.1, 0, 0.7, 0.7, 0.2, 14);
          g.color('#c98f1c').cyl(0, 0.1, 0, 0.42, 0.42, 0.03, 6);
        })
      ),
      boot: thingy('boot', g => {
        g.color('#7a4a26').box(0, 0.15, -0.3, 0.7, 1.4, 0.7).box(0, 0.15, 0.25, 0.7, 0.55, 0.8);
        g.color('#262230').box(0, 0, 0.02, 0.8, 0.18, 1.5);
        g.color('#f3e6c8').box(0, 1.5, -0.3, 0.76, 0.12, 0.76);
      }),
      ladle: {
        at: [PX, 3, PZ],
        draw(g) {
          inside(g, [T3(0, 0.2, 1.3), RX(0.5)], () => {
            g.color('#b7c3d6').cyl(0, -0.4, 0, 0.14, 0.14, 6, 7);
            g.color('#8d2433').cyl(0, 4.4, 0, 0.22, 0.22, 1.4, 7);
          });
        },
        pose(m, q) {
          m.multiply(RY(q.ladle || 0));
        }
      },
      vane: {
        at: [27, 9.6, 48.9],
        hide: q => !q.gears(5),
        draw(g) {
          g.color('gold').cyl(0, 0, 0, 0.16, 0.16, 1.3, 6).box(0, 1.2, 0, 0.3, 0.3, 3.4);
          g.solid(
            [
              [-0.8, 1.35, 1.6],
              [0.8, 1.35, 1.6],
              [0, 1.35, 3.1],
              [0, 1.8, 1.7],
              [0, 0.9, 1.7]
            ],
            [
              [0, 4, 2],
              [4, 1, 2],
              [1, 3, 2],
              [3, 0, 2],
              [0, 3, 1, 4]
            ]
          );
        },
        pose(m, q) {
          const s = missing(q),
            k = q.did('cook') || !s.length ? 0 : 1;
          let a = NOW * 0.7;
          if (k) {
            let b = 1e9;
            for (const n of s) {
              const c = q.P[n].at,
                d = Math.hypot(c.x - RUN.p.x, c.z - RUN.p.z);
              if (d < b) {
                b = d;
                a = Math.atan2(c.x - 27, c.z - 48.9);
              }
            }
          }
          m.multiply(RY(a));
        }
      },
      cake: {
        at: [CX, -0.1, CZ],
        hide: q => q.glide('cake', q.did('stir') ? 1 : 0, 3.4) < 0.02,
        solid(g) {
          g.cyl(0, 0, 0, 4.4, 4.4, 1.5, 14).cyl(0, 1.5, 0, 3.1, 3.1, 1.5, 12).cyl(0, 3, 0, 1.9, 1.9, 1.4, 10);
        },
        draw: cake,
        pose(m, q) {
          const k = q.glide('cake', q.did('stir') ? 1 : 0, 3.4);
          if (k < 1)
            m.makeRotationY(k * 9).setPosition(lerp(PX, CX, k), lerp(3, -0.1, k) + 15 * Math.sin(Math.PI * k), lerp(PZ, CZ, k));
        }
      },
      balloon: {
        hide: q => !q.glider,
        draw(g) {
          g.color('#e0452f').ball(0, 6.2, 0, 1.5, 14, 1.12);
          g.color('#8d2433').cyl(0, 4.35, 0, 0.2, 0.3, 0.3, 7);
          g.edge = hex('#f3e6c8');
          g.line([0, 4.4, 0], [0, 2.7, 0]);
          g.edge = null;
          g.color('#fff4e0').ball(-0.5, 6.9, 0.8, 0.3, 6);
        },
        pose: (m, q) => floats(m, q, !q.gears(20))
      },
      golden: {
        hide: q => !q.glider || !q.gears(20),
        draw(g) {
          g.color('#ffc94a').ball(0, 6.4, 0, 1.8, 14, 1.12);
          g.color('#c98f1c').cyl(0, 4.3, 0, 0.2, 0.3, 0.3, 7);
          g.edge = hex('#f3e6c8');
          g.line([0, 4.4, 0], [0, 2.7, 0]);
          g.edge = null;
          g.color('#fff8d8').ball(-0.6, 7.2, 1, 0.34, 6);
        },
        pose: (m, q) => floats(m, q, true)
      },
      hat: {
        hide: q => !q.did('sneeze'),
        draw(g) {
          g.color('#c04fb0').cyl(0, 0, 0, 0.75, 0.04, 2, 12);
          g.color('#ffc02e').cyl(0, 0.35, 0, 0.66, 0.54, 0.3, 12, false).ball(0, 2.05, 0, 0.3, 7);
        },
        pose(m, q) {
          m.copy(kit.u.uG.value[4]).multiply(T3(...HEAD));
        }
      }
    },
    steps: [
      {
        id: 'book',
        kind: 'when',
        test: q => !!q.read,
        hold: 0.1,
        who: ['gristle', 'barley', 'moth'],
        glint: () => [[BOOK[0], 10.4, BOOK[2]]],
        say: 'A recipe for exactly one occasion: “For a dragon who is one hundred today.” Four things, and none of them has its real name. The big pot is outside, on the left.',
        hints: [
          {
            gristle: 'I am not allowed to say whose birthday it is. She has very good ears. And a very good sneeze.',
            barley: 'I would bake her something, but what do you bake for somebody who can breathe on it?',
            moth: 'Shh. She is asleep, and she is a hundred, and nobody has made anything.'
          },
          {
            gristle:
              'There is one recipe for a day like this. It is in a book, and the book is in the library, and it is overdue.',
            barley: 'Grandmother’s cookbook. Moth has it upstairs. There are no stairs, so take the lift.',
            moth: 'The cookbook is open on my desk. I left it open. I hoped somebody would look.'
          },
          {
            gristle:
              'Go through the gate into the hall, stand on the gold plate at the back left, and press Lift up. The book is on the desk in the library. Read it.',
            barley: 'Into the hall, gold lift, up to the library. Go to the desk and press Read it.',
            moth: 'My desk, at the front of the library. Stand next to it and press Read it. Quietly.'
          }
        ]
      },
      {
        id: 'cook',
        kind: 'when',
        test: q => pot(q) === 15,
        hold: 0.9,
        who: ['gristle', 'fern', 'moth'],
        glint: q =>
          RUN.carry
            ? [[PX, 4.6, PZ]]
            : missing(q).map(k => {
                const c = q.P[k].at;
                return [c.x, c.y + 0.9, c.z];
              }),
        get hints() {
          const q = QUEST,
            k = (q.on && q.S && missing(q)[0]) || 'pepper';
          return HINTS[k];
        },
        done: () => SND.thud(),
        say: 'That is all four. It smells like a very good idea. Now somebody has to stir it. The ladle is quite long, so you will have to run.'
      },
      {
        id: 'stir',
        kind: 'when',
        test: q => (q.turned || 0) >= TURNS,
        hold: 0.05,
        who: ['gristle', 'barley', 'fern'],
        glint: q => {
          const a = (q.ladle || 0) + 0.5;
          return [[PX + Math.sin(a) * 5, 1.6, PZ + Math.cos(a) * 5]];
        },
        done: () => {
          SND.swoosh();
          buzz([30, 40, 90]);
        },
        say: 'It was soup, and now it is cake. I have written that down, and I do not expect to be believed. It has landed right under her nose.',
        hints: [
          {
            gristle: 'Soup is only half the work. The other half goes round and round.',
            barley: 'Dough, soup, cake: all of it wants stirring. One way, mind. If you change your mind, it sulks.',
            fern: 'The ladle follows whoever walks round the pot. I found that out by accident, for an hour.'
          },
          {
            gristle: 'Run round the big pot. The ladle comes along. Always the same way round.',
            barley: 'Round the pot, always the same way. Three times is plenty.',
            fern: 'Go round the big pot in a circle. Do not turn back half way.'
          },
          {
            gristle: 'Stay close to the big pot on the left and run three full circles round it, always in the same direction.',
            barley: 'Three times round the pot, close to it, in one direction. That is the whole trick.',
            fern: 'Big pot, left side. Run round it three times without turning back.'
          }
        ]
      },
      {
        id: 'sneeze',
        kind: 'when',
        test: q => q.did('stir') && q.glide('cake', 1, 3.4) >= 1 && RUN.stung > (q.ready || 1e9),
        hold: 0.5,
        who: ['flint', 'tansy', 'fern'],
        glint: () => [[12, 6.6, 12.6]],
        done: q => {
          q.flash = NOW;
          SND.roar();
          for (let i = 0; i < 6; i++)
            setTimeout(
              () => sparks(W * Math.random(), H * 0.3 * Math.random() + 60, 40, ['#fff', RED, GOLD], 380),
              300 + i * 420
            );
        },
        say: 'She sneezed, and that was all hundred of them. Happy birthday, Marmalade. The hot springs would like to join in. Stand on one.',
        hints: [
          {
            flint: 'Lovely cake. No candles lit. I have a forge, but I would not bring a forge to a party.',
            tansy: 'One hundred candles. I tried with a match. I got to four, and then I was tired.',
            fern: 'A cake without lights is only a very large bun.'
          },
          {
            flint:
              'When my forge goes out, I ask her. She sneezes, and it is lit. Works on anything that stands in front of her.',
            tansy: 'The cake is right in front of her nose. All we need is a sneeze.',
            fern: 'She sneezes when somebody tickles her. I will not say how I know.'
          },
          {
            flint: 'Go up to the dragon and press Tickle. She will sneeze right over the cake.',
            tansy: 'Stand beside the dragon and press Tickle. Then be somewhere else, quickly.',
            fern: 'Tickle the dragon. She stands on the right side of the road. The rest happens by itself.'
          }
        ]
      },
      {
        id: 'fly',
        kind: 'when',
        test: q => !!q.glider && RUN.p.y > 15,
        hold: 0.1,
        who: ['fern', 'barley', 'cinder'],
        glint: () => E.VENTS.map(([x, z]) => [x, 2, z]),
        say: 'There you go, with a balloon. It lets you down slowly, so steer wherever you like. Press Jump to let go of it. From up here it looks as if we planned this.',
        hints: [
          {
            fern: 'The springs are throwing water higher than the tower. In my day they did half of that.',
            barley: 'I put a bun on a hot spring. It came down in the next valley.',
            cinder: 'Everybody is having fun outside. I can hear it. I am having fun in here, by myself, on purpose.'
          },
          {
            fern: 'If you stand on a hot spring, it throws you. Today it throws you properly.',
            barley: 'Stand on a spring. They all have a blue pool in the middle. And hold on to your hat.',
            cinder:
              'Step on one of those steaming pools. The party gives everybody a balloon for the way down. I had mine framed.'
          },
          {
            fern: 'Find a steaming pool out on the rocks and run onto it. There is one on the front right, and one by the small mushrooms, front left.',
            barley: 'Go out to the front left, by the mushrooms. Step into the middle of the steaming pool. Up you go.',
            cinder: 'Out of the gate, to the right or to the left, there is a steaming pool on either side. Step in. Do wave.'
          }
        ]
      }
    ],
    chat: {
      fern: [
        'Mushrooms are springy. I measured, and then I fell off.',
        'I followed those footprints round the volcano for a day. They were mine.',
        'If you get lost, find the smoke. If there are two smokes, one is lunch.',
        'I can tell what the weather will be from the sky. It will be on fire.',
        'Those giant matches are older than me. Whoever lit things with them had long arms.'
      ],
      cinder: [
        'I had the grotto built as a dungeon. It was too cold. The prisoners complained, and I agreed with them.',
        'Lava is only rock that has given up pretending.',
        'My portrait is late. The painter says my scowl keeps slipping.',
        'I have forty-one cloaks. They are all the same cloak.',
        'Nobody knocks any more. They just walk in and ask where the lift is.'
      ],
      barley: [
        'I tried baking on the lava. Crisp on the outside. There was no inside.',
        'A baker’s dozen is thirteen. A dragon’s dozen is whatever is on the tray.',
        'My sister makes bread shaped like hats. Or it may have been a hat.',
        'Flour gets everywhere. I found some in last week.',
        'I name my loaves. It makes breakfast rather difficult.'
      ],
      flint: [
        'Obsidian is glass that a volcano made in a hurry. It is sharper than anything of mine. We do not speak of it.',
        'I made a horseshoe for a snail once. One. He was very pleased.',
        'Three things improve with hitting: iron, dough and that door.',
        'Pumice is a rock that floats. I dropped one in a bucket and lost an argument.',
        'I made myself a hat out of iron. Then I sat down for a week.'
      ],
      moth: [
        'I have a book about silence. It is very short.',
        'A snail lives in the poetry section. We think he is a critic.',
        'The word volcano comes from Vulcan, a smith who worked under a mountain. Flint has asked for the address.',
        'I lent somebody a map. They brought back a different place.',
        'The books at the top are for tall people. The books at the bottom are for people who drop things.'
      ],
      gristle: [
        'The boot was in the last soup. People said it had depth.',
        'You can tell a good soup by the spoon. If it stands up, serve it. If it walks, wait.',
        'I have been asked for the recipe eleven times. Always by a doctor.',
        'Lord Cinder says my stew is a crime. He has had three bowls of it.',
        'Green is a flavor. Ask anybody who has had it.'
      ],
      tansy: [
        'From up here the lava looks like a road. It is not. I have had that conversation with my horse.',
        'I challenged the volcano once. It did not come out.',
        'Marmalade snores in the key of F.',
        'My armor squeaks. I tell people it is a mouse. It is easier.',
        'I have written nine poems about bravery. I am too shy to show anybody.'
      ]
    },
    banter: [
      [
        ['gristle', 'Try the soup.'],
        ['barley', 'What is in it?'],
        ['gristle', 'Do you want to try it, or do you want to know?']
      ],
      [
        ['barley', 'Is that smoke from your kitchen?'],
        ['gristle', 'That is the volcano. Mine is the green one.']
      ],
      [
        ['cinder', 'Flint, is my throne ready?'],
        ['flint', 'It is hot.'],
        ['cinder', 'Hot as in fashionable?'],
        ['flint', 'Hot as in stand up.']
      ],
      [
        ['fern', 'What do you feed a dragon?'],
        ['barley', 'Whatever is left of the last person who asked. I am joking. Buns.']
      ],
      [
        ['tansy', 'I can see your house from here, Barley.'],
        ['barley', 'Is it on fire?'],
        ['tansy', 'Not more than usual.']
      ]
    ],
    again: [-27, -0.1, 12],
    far: q => (q.glider ? 6 : 0),
    acts(q, p) {
      const L = [
        {
          at: BOOK,
          r: 2.7,
          label: 'Read it',
          fn: () => {
            SND.brick(0.3);
            if (!q.did('book')) {
              q.read = 1;
              return;
            }
            riddle(q);
          }
        }
      ];
      if (q.did('book') && !q.did('cook')) L.push({ at: [-39.6, -0.1, 15.1], r: 2.8, label: 'Read it', fn: () => riddle(q) });
      if (!q.did('cook') && !q.did('stir'))
        for (const k of ALL) {
          const c = q.P[k];
          if (!c.off && !c.fly)
            L.push({
              at: [c.at.x, c.at.y, c.at.z],
              r: 2.7,
              label: 'Take it',
              fn: () => {
                RUN.carry = k;
                SND.lift();
                buzz(10);
                if (!q.count['got' + k]) {
                  q.count['got' + k] = 1;
                  q.tell(
                    q.did('book')
                      ? GOOD.includes(k)
                        ? 'Taken. The big pot is on the left side, near the front.'
                        : 'Taken. I have no idea why, but you look very sure.'
                      : 'Very nice. I do not know what it is for. Yet.'
                  );
                }
              }
            });
        }
      return L;
    },
    begin(q) {
      q.read = q.did('book') ? 1 : 0;
      q.turned = 0;
      q.ladle = 0.6;
      q.lit = undefined;
      q.glider = 0;
      q.ready = q.did('stir') ? NOW : 0;
      q.skyK = -1;
      q.said = -1;
      q.was = null;
      q.flash = -9;
      q.cap = 0;
    },
    restart(q) {
      q.read = 0;
      q.turned = 0;
      q.glider = 0;
      q.ready = 0;
      for (const k of ALL) q.P[k].fly = null;
    },
    frame(q, dt) {
      const p = RUN.p,
        v = RUN.v,
        did = k => q.did(k),
        free = !RUN.lift && !RUN.ride;
      // soup, marks and candles
      const n = did('cook') ? 4 : [0, 1, 2, 3].filter(i => (pot(q) >> i) & 1).length,
        to = did('sneeze') ? 1202 : did('stir') ? 999 : n ? 1001 + (n - 1) * 10 : 999;
      if (q.lit === undefined) q.lit = to;
      else if (to > 1200 && q.lit < 1099) q.lit = 1099;
      else q.lit = q.lit < to ? Math.min(to, q.lit + dt * 20) : to;
      q.o.u.uBuild.value = q.lit;
      q.o.u.uGlow.value = did('sneeze') ? 0.55 : 0.2;
      const A = AREA.emberkeep,
        k = Math.round(ease((q.lit - 1100) / 100) * 40) / 40;
      if (k !== q.skyK) {
        q.skyK = k;
        const mix = (a, b) => {
          const u = hex(a),
            w = hex(b);
          return (
            '#' +
            u
              .map((c, i) =>
                Math.round(lerp(c, w[i], k) * 255)
                  .toString(16)
                  .padStart(2, '0')
              )
              .join('')
          );
        };
        A.sky[0] = mix('#170c33', '#0c1a4d');
        A.sky[1] = mix('#f0602c', '#7446a6');
        A.sky[2] = k * 0.9;
        A.fog = mix('#8a3436', '#4c3478');
      }
      // something falls into the pot
      if (did('book') && !did('cook') && !did('stir'))
        for (const [i, s] of ALL.entries()) {
          const c = q.P[s];
          if (c.fly) {
            c.fly.t += dt;
            const u = Math.min(1, c.fly.t / 1.5),
              h = HOME[s];
            c.at.set(lerp(PX, h[0], u), lerp(3.4, h[1], u) + 13 * Math.sin(Math.PI * u), lerp(PZ, h[2], u));
            c.r += dt * 9;
            if (u >= 1) {
              c.fly = null;
              c.r = 0;
              SND.thud();
            }
          }
        }
      if (RUN.carry && ODD.concat(GOOD).includes(RUN.carry) && p.y > 60) QUEST.drop();
      // round and round. Whoever changes direction loses a little, never all of it
      const dx = p.x - PX,
        dz = p.z - PZ,
        r = Math.hypot(dx, dz),
        a = Math.atan2(dx, dz);
      if (r < 9 && r > 2 && p.y < 5 && free) {
        if (q.was !== null && did('cook') && !did('stir')) {
          const d = wrapA(a - q.was);
          if (Math.abs(d) < 1) {
            q.turned = q.turned || 0;
            const s = q.way || Math.sign(d);
            if (d * s >= 0) {
              q.turned += Math.abs(d) / 6.283;
              q.way = s;
            } else {
              q.turned = Math.max(0, q.turned - (Math.abs(d) / 6.283) * 1.5);
              if (!q.turned) q.way = 0;
            }
            const h = Math.floor(q.turned * 4);
            if (h > (q.heard4 || 0)) {
              SND.relay(h);
              SND.noise(0.2, 500, 1, 0.25, 0, 900);
              q.puff(PX, 4, PZ, 8, ['#fff', '#ffc02e'], 110);
              if (h === 4) q.tell('That is once round. Keep going, the same way.');
              if (h === 8) q.tell('Twice. It is getting thicker. So is the smell, in a good way.');
            }
            q.heard4 = h;
          }
        }
        q.was = a;
        if (did('cook') && !did('stir')) q.ladle += wrapA(a - q.ladle) * (1 - Math.exp(-dt * 9));
      } else q.was = null;
      if (did('stir') && !q.ready && q.glide('cake', 1, 3.4) >= 1) {
        q.ready = NOW;
        SND.thud();
        q.puff(CX, 2, CZ, 30, ['#fff', '#ffb6d0', '#7a4426'], 220);
      }
      if (NOW - q.flash < 0.7) q.beam([12, 6.4, 13], [CX, 4, CZ], 0.9 * (1 - (NOW - q.flash) / 0.7) + 0.1);
      // hot springs: they breathe, and they throw whoever steps on them. On her birthday they do it properly
      const big = did('sneeze');
      E.VENTS.forEach(([x, z, f], i) => {
        const h = (big ? 9 : 2.4) + Math.sin(NOW * 2.2 + i * 1.9) * (big ? 2 : 0.9);
        q.beam([x, 0.3, z], [x, h, z], 0.9 + 0.15 * Math.sin(NOW * 7 + i));
        if (Math.random() < dt * 3 && Math.hypot(x - p.x, z - p.z) < 40) q.puff(x, h, z, 2, ['#fff', '#cfeeff'], 60);
        if (free && !RUN.air && Math.hypot(x - p.x, z - p.z) < 1.5 && p.y < 1.2) {
          v.y = big ? 40 : f;
          RUN.jumps = 1;
          RUN.air = 0.2;
          RUN.stuck = RUN.pen = null;
          q.up = big;
          SND.noise(0.8, 700, 0.8, 0.45, 0, 3600);
          SND.lift();
          buzz([20, 20, 60]);
          q.puff(p.x, 0.6, p.z, 24, ['#fff', '#cfeeff', '#4fd0c8'], 260);
          if (!big && !q.count.vent) {
            q.count.vent = 1;
            q.tell('A hot spring. It throws first and says sorry never. Steer while you are up there.');
          }
        }
      });
      // down again under a balloon
      if (q.up && RUN.air && v.y < 0 && free) {
        q.up = 0;
        q.glider = NOW;
        SND.link();
      }
      if (!RUN.air || !free) {
        q.glider = 0;
        if (!RUN.air) q.up = 0;
      }
      if (q.glider) {
        const slow = q.gears(20) ? -2.6 : -4.2;
        if (v.y < slow) v.y = slow;
        RUN.jumps = 2;
        RUN.stuck = RUN.pen = null;
        const j = held.jump || RUN.keys.has(' ');
        if (!j) q.let = 1;
        if (j && q.let && NOW - q.glider > 0.3) {
          q.glider = 0;
          q.let = 0;
          SND.unclick(1);
        }
      } else q.let = 0;
      // caps are springy: whoever jumps off one goes higher
      if (!RUN.air && free)
        q.cap =
          p.y > 2 && E.CAPS.some(([x, z, r, h]) => Math.hypot(x - p.x, z - p.z) < r + 0.4 && Math.abs(p.y - h + 0.4) < 1.2)
            ? NOW
            : 0;
      else if (q.cap && NOW - q.cap < 0.2 && v.y > 10) {
        v.y = 16.5;
        q.cap = 0;
        SND.tone(180, 0.22, 'sine', 0.25, 0, 520);
      }
      // the lava bounces, like the lava in the set
      if (
        free &&
        !RUN.air &&
        ((p.y < 0.1 && E.flow(p.x, p.z) < 3.5) || (p.y > 14.6 && p.y < 15.6 && Math.hypot(p.x + 46, p.z + 46) < 4.1))
      ) {
        v.y = 12;
        RUN.jumps = 1;
        RUN.air = 0.2;
        SND.unclick(1);
        buzz(30);
        q.puff(p.x, p.y + 0.2, p.z, 14, [GOLD, RED, '#ff8a3c'], 160);
        if (NOW - (q.hotT || -9) > 9)
          RUN.tell('Hot. The river is lava as well. It is the same lava, it has just been for a walk.');
        q.hotT = NOW;
      }
      if (!did('stir') && did('cook') && Math.random() < dt * 9)
        q.puff(PX + Math.random() * 3 - 1.5, 3.8, PZ + Math.random() * 3 - 1.5, 2, ['#ffe27a', '#ffb6d0', '#fff'], 90);
    },
    // what goes into the pot, and what comes out again
    feed(q, k) {
      const c = q.P[k],
        i = GOOD.indexOf(k);
      RUN.carry = null;
      SND.noise(0.35, 900, 1, 0.4, 0, 300);
      SND.tone(220, 0.3, 'sine', 0.3, 0, 90);
      buzz(25);
      q.puff(PX, 4, PZ, 26, ['#fff', '#ffc02e', '#4fb3ff'], 220);
      if (i >= 0) {
        q.S.v.pot = pot(q) | (1 << i);
        q.T = 0;
        q.keep();
        SND.relay(i);
        q.tell(IN[k]);
      } else {
        c.at.set(PX, 3.4, PZ);
        c.fly = { t: -0.7 };
        setTimeout(burp, 500);
        q.tell(NO[k]);
      }
    },
    nearPot: atPot,
    takes: k => ALL.includes(k)
  };
  // the next line of the recipe that has not been solved
  function riddle(q) {
    const L = missing(q);
    if (q.did('cook') || !L.length)
      return q.tell('“Then stir it three times round, and stand back.” There is a small burn mark on this page.');
    q.said = (q.said + 1) % L.length;
    q.tell(
      `The recipe says: “${RIDDLE[L[q.said]]}”${L.length > 1 ? ` That is one of ${['', '', 'two', 'three', 'four'][L.length]} lines still open.` : ' That is the last line.'}`
    );
  }
  function thingy(k, draw) {
    return {
      at: HOME[k],
      mid: 0.8,
      draw,
      hide: q => q.did('cook') || q.did('stir') || !!((q.S.v.pot >> GOOD.indexOf(k)) & 1 && GOOD.includes(k)),
      pose(m, q, c) {
        if (RUN.carry !== k && !c.fly) m.multiply(T3(0, 0.12 + Math.sin(NOW * 2 + HOME[k][0]) * 0.08, 0));
        m.multiply(new THREE.Matrix4().makeScale(1.25, 1.25, 1.25));
      }
    };
  }
  function floats(m, q, on) {
    if (!on) {
      m.makeScale(0, 0, 0);
      return;
    }
    const k = ease((NOW - q.glider) / 0.5),
      s = Math.sin(NOW * 2.2) * 0.12;
    m.makeTranslation(RUN.p.x, RUN.p.y, RUN.p.z)
      .multiply(RZ(s))
      .multiply(new THREE.Matrix4().makeScale(k, k, k));
  }
})();
// where the party hat sits on her: worked out once from the head itself
const HEAD = (() => {
  const p = SETS.emberkeep
    .bags()
    .flatMap(b => b.steps)
    .flatMap(s => s.parts)
    .find(q => q[0] === 'dhead');
  return p ? [p[3], p[4] + 1.05, p[5] - 0.2] : [12, 9, 12];
})();
// whatever he carries, the pot is happy to try it
{
  const act = QUEST.act;
  QUEST.act = function (a) {
    const Q = this.on,
      k = RUN.carry;
    return Q && Q === QUESTS.emberkeep && k && Q.takes(k) && Q.nearPot()
      ? this.did('book')
        ? { label: 'Drop it in', fn: () => Q.feed(this, k) }
        : {
            label: 'Put down',
            fn: () => {
              this.drop();
              this.tell('The pot is ready, but nobody has said what we are cooking. Somebody here must have a recipe.');
            }
          }
      : act.call(this, a);
  };
}
