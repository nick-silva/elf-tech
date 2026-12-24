/* ===== the pinball machine: the ski village it stands in, and Kevin's golden snowball. The golden ball itself is in 10l-pinplay.js ===== */
const PINVILLE = {
  lift: { a: [-46, -50], b: [40, -50], z2: -59, low: 4.1, high: 15 },
  clock: 0,
  // the lift goes round for ever: over the roofs to the far platform and back behind them. k runs from 0 to 1 once round
  way(k) {
    const { a, b, z2, low, high } = this.lift,
      l = b[0] - a[0],
      r = (a[1] - z2) / 2,
      c = Math.PI * r,
      all = 2 * l + 2 * c;
    let s = (k - Math.floor(k)) * all;
    const up = x => low + (high - low) * ease(clamp((Math.min(x - a[0], b[0] - x) - 5) / 20));
    if (s < l) return [a[0] + s, up(a[0] + s), a[1]];
    s -= l;
    if (s < c) {
      const t = s / r;
      return [b[0] + Math.sin(t) * r, low, a[1] - r + Math.cos(t) * r];
    }
    s -= c;
    if (s < l) return [b[0] - s, up(b[0] - s), z2];
    s -= l;
    const t = s / r;
    return [a[0] - Math.sin(t) * r, low, z2 + r - Math.cos(t) * r];
  }
};
AREA.pinball = (() => {
  const near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w);
  // slopes all round, higher at the back, and flat wherever something stands
  const FLAT = [
    [-46, 32, 15, 7],
    [-46, -50, 14, 7],
    [40, -50, 14, 7],
    [-3, -54, 12, 8],
    [-24, -54, 12, 8],
    [18, -54, 12, 8],
    [48, -20, 11, 7],
    [52, 10, 10, 7],
    [46, 48, 19, 6],
    [-54, -10, 10, 7],
    [-30, 60, 11, 6],
    [8, 62, 9, 7]
  ];
  const height = (x, z) => {
    const d = Math.max(Math.abs(x), Math.abs(z)),
      out = ease((d - 45) / 20),
      n = 4 + 2.4 * Math.sin(x * 0.11 + 0.7) * Math.cos(z * 0.12 + 1.1) + 1.4 * Math.sin((x - z) * 0.17) + (z < -40 ? 2.4 : 0),
      rim = ease((d - 67) / 6),
      flat = Math.max(...FLAT.map(f => near(x, z, ...f)));
    return Math.max(0, out * n * (1 - rim * 0.75) * (1 - flat));
  };
  const SNOW = ['#c6d6ec', '#bccee8', '#cddcf0', '#b6c9e4'],
    WOOD = '#9a6238',
    DARK = '#6e4326',
    LIT = '#ffdf73',
    ICE1 = '#a9d8ee';
  const pine = (g, k = 1) => {
    g.color(DARK).cyl(0, -0.3, 0, 0.7 * k, 0.6 * k, 2 * k, 6);
    for (let i = 0; i < 3; i++)
      g.color(i % 2 ? '#1c7a4d' : '#1f8a56').cyl(0, (1.4 + i * 2.2) * k, 0, (3 - i * 0.8) * k, (1.2 - i * 0.4) * k, 2.4 * k, 7);
    g.color('#eef5ff').cyl(0, 7.8 * k, 0, 0.66 * k, 0.06, 1.3 * k, 6);
  };
  // a hut: log walls, a door, two lit windows and a roof with a thick lid of snow. w along x, d along z, the door at +z
  const hut = (g, w, d, wall, door) => {
    g.color(wall).box(0, -0.3, 0, w, 5.3, d);
    g.edge = hex(DARK);
    for (let i = 0; i < 4; i++) {
      const y = 0.8 + i * 1.05;
      for (const s of [-1, 1]) {
        g.line([-w / 2, y, s * (d / 2 + 0.02)], [w / 2, y, s * (d / 2 + 0.02)]);
        g.line([s * (w / 2 + 0.02), y, -d / 2], [s * (w / 2 + 0.02), y, d / 2]);
      }
    }
    g.edge = null;
    g.color(door).box(0, -0.1, d / 2, 1.9, 3.1, 0.3);
    g.color('gold').ball(0.6, 1.4, d / 2 + 0.22, 0.16, 6);
    for (const s of [-1, 1]) {
      g.color('white').box(s * (w / 2 - 1.7), 1.4, d / 2, 2, 2, 0.24);
      g.color(LIT).box(s * (w / 2 - 1.7), 1.6, d / 2 + 0.06, 1.6, 1.6, 0.2);
      g.color(LIT).box((s * w) / 2, 1.6, 0, 0.24, 1.6, 1.8);
    }
    const roof = (c, y, o, h) =>
      g.color(c).solid(
        [
          [-w / 2 - o, y, -d / 2 - o],
          [w / 2 + o, y, -d / 2 - o],
          [w / 2 + o, y, d / 2 + o],
          [-w / 2 - o, y, d / 2 + o],
          [-w / 2 - o, y + h, 0],
          [w / 2 + o, y + h, 0]
        ],
        [
          [0, 1, 2, 3],
          [3, 2, 5, 4],
          [1, 0, 4, 5],
          [0, 3, 4],
          [2, 1, 5]
        ]
      );
    roof(DARK, 4.9, 0.7, 3.2);
    roof('#f4f9ff', 5.4, 0.5, 3.3);
  };
  const post = g => {
    g.color('dark').cyl(0, -0.3, 0, 0.5, 0.4, 0.5, 8).cyl(0, 0.2, 0, 0.16, 0.16, 4.6, 8);
    g.color(LIT).box(0, 4.8, 0, 0.9, 1.1, 0.9);
    g.color('dark').box(0, 5.9, 0, 1.2, 0.25, 1.2);
  };
  const pylon = (x, h) => g => {
    g.color('pinsteel');
    for (const s of [-1, 1]) inside(g, [T3(0, 0, s * 1.1), RX(-s * 0.06)], () => g.box(0, -0.5, 0, 0.5, h + 0.5, 0.5));
    g.box(0, h - 0.2, 0, 0.8, 0.6, 11.4);
    g.color('red')
      .cyl(0, h + 0.4, 4.6, 0.5, 0.5, 0.4, 10)
      .cyl(0, h + 0.4, -4.6, 0.5, 0.5, 0.4, 10);
  };
  // a lift platform, four and a bit high, with a ramp up from the front
  const dock = (g, s) => {
    g.color(WOOD).box(0, -0.4, 0, 13, 4.5, 5.4);
    g.color('#b57a48').box(0, 4.1, 0, 13, 0.3, 5.4);
    g.edge = hex(DARK);
    for (let i = -5; i < 6; i += 2) g.line([i, 4.42, -2.7], [i, 4.42, 2.7]);
    g.edge = null;
    g.color('#b57a48').solid(
      [
        [-s * 2 - 2, -0.5, 14],
        [-s * 2 + 2, -0.5, 14],
        [-s * 2 + 2, -0.5, 2.7],
        [-s * 2 - 2, -0.5, 2.7],
        [-s * 2 - 2, -0.35, 14],
        [-s * 2 + 2, -0.35, 14],
        [-s * 2 + 2, 4.4, 2.7],
        [-s * 2 - 2, 4.4, 2.7]
      ],
      flip(SIX)
    );
    g.color('red').box(s * 6.2, 4.4, 0, 0.4, 1.3, 5.4);
  };
  return {
    hills: true,
    lines: 0.42,
    sky: ['#0b1140', '#4a63b8', 0.95, 0],
    fog: '#4a63b8',
    near: 66,
    far: 185,
    bench: { sky: ['#101a55', '#5d7bd0', 0.14], fog: '#4c66b4', mat: '#e8f1fc', shadow: [0.05, 0.12, 0.32] },
    // eight cogs out here. The order never changes, because saved games count them
    cogs: [
      [-46, 2.1, 32],
      [-40, 6.4, -46.4],
      [46, 9.4, 38.5],
      [48, 10.7, -22.6],
      [-58.4, 7.6, -10],
      [-30, 2.1, 60],
      [8, 4.1, 62],
      [58, height(58, -58) + 1.9, -58]
    ],
    clues: {
      1: 'The cog on the lift platform: there is a ramp up to it from the front.',
      2: 'The cog on the ski jump: walk up the back, where the steps are. Everybody tries the front.',
      3: 'The cog on the red hut’s chimney: the woodpile beside it is a staircase that has not been told.',
      4: 'The cog on the blocks of ice: small one, middle one, tall one.',
      5: 'The cog in the snow fort: the way in is on the far side from the machine.',
      7: 'The last hill at the back, on the right. The view is worth it. So is the cog.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) =>
          s > 0.1 ? '#93acd4' : y > 4 ? '#dde9f8' : y < 0.05 ? SNOW[Math.abs(Math.round(x * 5.1 + z * 3.7)) % 4] : '#bccfe9',
        { n: 28, tray: '#8a5a33' }
      );
      // ski tracks down to the machine, and somebody's footprints
      g.edge = hex('#a9c0e2');
      for (const [x0, z0, b] of [
        [-33, 30, 0.5],
        [32, -12, -0.4],
        [-28, -36, 1.4]
      ])
        for (let k = 0; k < 22; k++)
          for (const s of [-0.35, 0.35]) {
            const at = i => [x0 + Math.sin(i * 0.35 + b) * 4 + s, 0, z0 + i * 1.3],
              a = at(k),
              c = at(k + 1);
            if (L.h(a[0], a[2]) > -0.05 || L.h(c[0], c[2]) > -0.05) continue;
            g.line([a[0], -0.07, a[2]], [c[0], -0.07, c[2]]);
          }
      g.edge = null;
    },
    things(L) {
      // the pond, frozen, with a skater's figure of eight
      L.put(-46, 32, g => {
        g.color('#c7ddf2').cyl(0, -0.3, 0, 12.6, 12.2, 0.32, 20);
        g.color(ICE1).cyl(0, -0.28, 0, 11.4, 11.4, 0.36, 20);
        g.edge = [1, 1, 1];
        for (const s of [-1, 1])
          for (let i = 0; i < 20; i++) {
            const a = i * 0.31416,
              b = a + 0.31416;
            g.line([s * 4 + Math.cos(a) * 4, 0.1, Math.sin(a) * 4], [s * 4 + Math.cos(b) * 4, 0.1, Math.sin(b) * 4]);
          }
        g.edge = null;
      });
      // the lift: two platforms and three pylons. The cabins are parts of the secret's own machinery
      const F = PINVILLE.lift;
      L.put(-46, -45.4, g => dock(g, -1), { y: -0.1 });
      L.put(40, -45.4, g => dock(g, 1), { y: -0.1 });
      for (const x of [-24, -3, 18]) L.put(x, -54.5, pylon(x, 19.6), { y: -0.1 });
      for (const x of [F.a[0], F.b[0]])
        L.put(
          x,
          -54.5,
          g => {
            g.color('#3a4a63').cyl(0, -0.4, 0, 1.4, 1.2, 9.4, 12);
            g.color('red').cyl(0, 9, 0, 4.3, 4.3, 0.5, 16);
            g.color('white').cyl(0, 9.5, 0, 1.2, 1.2, 0.3, 14);
          },
          { y: -0.1 }
        );
      // the red hut with a chimney you can stand on, and its woodpile
      L.put(
        48,
        -20,
        g => {
          hut(g, 11, 8, '#a8412f', 'pinpine');
          g.color('#8896a8').box(0, 4, -2.6, 2.6, 4.8, 2.6);
          g.color('#f4f9ff').box(0, 8.6, -2.6, 2.9, 0.3, 2.9);
          g.color(DARK).box(-7.4, -0.4, -2.6, 3.2, 2, 3.4);
          g.color(WOOD).box(-7.4, 1.6, -2.6, 3.2, 0.3, 3.4);
          g.color(DARK).box(-4.2, 5, -2.6, 3.4, 1.9, 3.2).box(-7.2, 1.9, -2.6, 2.6, 1.7, 2.8).box(-5.6, 3.6, -2.6, 2.6, 1.7, 2.8);
          g.color('#8896a8').box(-2, 5, -2.6, 1.8, 3, 2.6);
        },
        { r: 0 }
      );
      L.put(52, 10, g => hut(g, 9, 7, '#2f6f9f', 'red'), { r: -1.45 });
      L.put(-54, -26, g => hut(g, 9, 7, '#3f8a5a', 'gold'), { r: 1.4 });
      L.put(-3, -45, g => hut(g, 10, 6.4, WOOD, 'blue'));
      // the ski jump: steps up the back, a slide down the front
      L.put(46, 48, g => {
        g.color('white').box(0, -0.4, -9.5, 5, 8, 4);
        for (let i = 0; i < 4; i++)
          g.color(i % 2 ? '#d5e3f5' : '#b9cdea').box(-4 - (3 - i) * 2.6, -0.4, -9.5, 2.6 + 0.8, 0.4 + 1.9 * (i + 0.92), 3.4);
        g.color('#eef5ff').solid(
          [
            [-2.5, -0.4, -7.5],
            [2.5, -0.4, -7.5],
            [2.5, -0.4, 8],
            [-2.5, -0.4, 8],
            [-2.5, 7.6, -7.5],
            [2.5, 7.6, -7.5],
            [2.5, 0.3, 8],
            [-2.5, 0.3, 8]
          ],
          flip(SIX)
        );
        g.color('red');
        for (const s of [-1, 1]) g.box(s * 2.4, 7.6, -11.2, 0.3, 3, 0.3);
        g.box(0, 10.4, -11.2, 5.2, 1.2, 0.3);
      });
      // three blocks of ice, waiting for a sculptor
      L.put(-54, -10, g => {
        const b = (x, w, h, c) => {
          g.color(c).box(x, -0.4, 0, w, h + 0.4, 4.4);
          g.edge = [1, 1, 1];
          g.line([x - w / 2 + 0.5, h * 0.4, 2.22], [x - 0.3, h * 0.8, 2.22]);
          g.edge = null;
        };
        b(3.6, 3.6, 1.8, '#c4e6f4');
        b(0, 3.6, 3.7, ICE1);
        b(-4.4, 5.2, 5.6, '#93cbe6');
      });
      // the snow fort: a ring of blocks with one gap, and a stack of ammunition
      L.put(-30, 60, g => {
        for (let i = 0; i < 16; i++) {
          if (i === 4) continue;
          const a = (i / 16) * 6.2832;
          inside(g, [RY(-a), T3(6.4, 0, 0)], () => {
            g.color(i % 2 ? '#eef5ff' : '#d5e3f5').box(0, -0.4, 0, 1.8, 3.9, 2.6);
            if (i % 2) g.box(0, 3.5, 0, 1.8, 0.9, 1.5);
          });
        }
        g.color('white');
        for (const [x, y, z] of [
          [0, 0, 0],
          [1.1, 0, 0],
          [0.55, 0, 0.95],
          [0.55, 0.8, 0.35]
        ])
          g.ball(x - 4, 0.4 + y, z - 1.6, 0.56, 8);
      });
      // a bench with a view of the scoreboard
      L.put(8, 62, g => {
        g.color(WOOD).box(0, 0.8, 0, 6, 0.35, 2.2);
        g.color(DARK);
        for (const s of [-1, 1]) g.box(s * 2.4, -0.4, 0, 0.5, 1.3, 2);
      });
      // a snowman. The arms are pencils, because this is still a tray on a workbench
      L.put(-20, 47, g => {
        g.color('white').ball(0, 1.5, 0, 2, 14).ball(0, 4.2, 0, 1.45, 12).ball(0, 6.3, 0, 1.05, 12);
        g.color('orange');
        inside(g, [T3(0, 6.3, -1), RX(-Math.PI / 2)], () => g.cyl(0, 0, 0, 0.22, 0.03, 1.3, 7));
        g.color('dark');
        for (const s of [-0.38, 0.38]) g.ball(s, 6.7, -0.95, 0.16, 6);
        g.cyl(0, 7.1, 0, 1.3, 1.3, 0.2, 12).cyl(0, 7.3, 0, 0.85, 0.85, 1.2, 12);
        g.color('red').cyl(0, 5.2, 0, 1.1, 1.1, 0.4, 12);
        for (const s of [-1, 1])
          inside(g, [T3(s * 1.2, 4.6, 0), RZ(-s * 1.1)], () => {
            g.color('gold').cyl(0, 0, 0, 0.2, 0.2, 2.8, 6);
            g.color('#f2d3a2').cyl(0, 2.8, 0, 0.2, 0.03, 0.5, 6);
          });
      });
      // skis in a rack, lamps, trees and rocks
      L.put(
        37,
        24,
        g => {
          g.color(DARK).box(0, 1.6, 0, 6, 0.3, 0.4);
          for (const s of [-1, 1]) g.box(s * 2.8, -0.4, 0, 0.35, 2.4, 0.5);
          ['red', 'blue', 'gold', 'pinpine'].forEach((c, i) =>
            inside(g, [T3(-2 + i * 1.3, 0, 0.3), RX(-0.14)], () => g.color(c).box(0, -0.3, 0, 0.4, 5, 0.16))
          );
        },
        { r: -1.2 }
      );
      for (const [x, z] of [
        [-31, 12],
        [-31, -14],
        [33, 34],
        [32, -30],
        [-14, 50],
        [26, 58]
      ])
        L.put(x, z, post);
      for (const [x, z, k] of [
        [-62, 14, 1.1],
        [-66, -30, 1.3],
        [-38, -30, 0.9],
        [-60, 52, 1.2],
        [-44, 54, 0.9],
        [64, 24, 1.2],
        [62, -4, 1],
        [36, -36, 0.9],
        [66, -34, 1.3],
        [-12, 67, 0.9],
        [30, 66, 1.1],
        [64, 62, 1.2],
        [-66, 0, 1],
        [8, -67, 1.2],
        [-14, -67, 1.1],
        [32, -67, 1],
        [-36, -67, 1.2],
        [62, -16, 0.8]
      ])
        L.put(x, z, g => pine(g, k), { r: x });
      for (const [x, z, s] of [
        [-37, 45, 1],
        [40, 30, 0.8],
        [-62, 34, 1.2],
        [24, 46, 0.7]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('#8896a8').solid(
              [
                [-1.8, -0.5, -1.5],
                [1.5, -0.5, -1.8],
                [2, -0.5, 1.2],
                [-1.3, -0.5, 1.8],
                [-1, 1.5, -0.8],
                [0.8, 1.9, -0.8],
                [1, 1.2, 0.7],
                [-0.8, 1.1, 0.8]
              ].map(v => v.map(q => q * s)),
              flip(SIX)
            );
            g.color('#f4f9ff').box(0, 1.2 * s, -0.1, 1.7 * s, 0.5 * s, 1.3 * s);
          },
          { r: x }
        );
      // the board where the lift's cogs belong
      L.put(
        -60,
        -45.5,
        g => {
          g.color(DARK);
          for (const s of [-1, 1]) g.box(s * 5, -0.4, 0, 0.7, 9.4, 0.7);
          g.color(WOOD).box(0, 0.6, -0.2, 9.4, 7.6, 0.35);
          g.color('red').box(0, 8.8, 0, 11.4, 0.5, 1.2);
          g.color('#f4f9ff').box(0, 9.3, 0, 11.8, 0.4, 1.6);
        },
        { y: -0.1 }
      );
    }
  };
})();

QUESTS.pinball = (() => {
  const CH = [
      [-3.4, 0.7, -21.6],
      [-1.7, 0.7, -21.6],
      [0, 0.7, -21.6]
    ],
    TOP = [4.2, 9, -5.4],
    N = 5,
    F = PINVILLE;
  for (const k of ['pinwatts', 'pinpenny', 'pinplunk', 'pinmarble']) SETS.pinball.chat[k].splice(3); // the hints for the secret are below, where they wait their turn
  const cabin = (g, c) => {
    g.color(c).box(0, 0, 0, 4.2, 0.3, 3.4);
    for (const s of [-1, 1]) g.color(c).box(0, 0.3, s * 1.6, 4.2, 0.9, 0.2);
    g.color('dark').box(0, 0.3, -1.35, 0.3, 6.2, 0.3).box(0, 6.3, 0, 0.3, 0.3, 3);
    g.color('white').box(-1.4, 0.3, -1.42, 1, 0.55, 0.1);
  };
  return {
    name: 'Kevin’s golden snowball',
    lock: 'Kevin is hiding something. He is a yeti, so it is probably cold.',
    nudge:
      'Four small rings under your name. So this machine has a secret, and it is not on my drawing. I would ask the people who work inside it.',
    trophy(g) {
      g.color('red').cyl(0, 0, 0, 0.95, 0.7, 0.5, 16);
      g.color('white').cyl(0, 0.5, 0, 0.78, 0.78, 0.16, 16);
      g.color('gold').ball(0, 1.65, 0, 1.08, 18);
      g.color('#fff3b8');
      for (const [x, y, z] of [
        [0.55, 2.3, 0.6],
        [-0.7, 1.9, 0.55],
        [0.1, 1.2, 1]
      ])
        g.ball(x, y, z, 0.2, 8);
      g.color('#f2d3a2');
      for (const s of [-1, 1]) inside(g, [T3(s * 0.55, 2.45, 0), RZ(-s * 0.5)], () => g.cyl(0, 0, 0, 0.24, 0.03, 0.8, 8));
    },
    gears: {
      why: '20 gold cogs fell out of the ski lift, so it has stopped. Hang them on the board by its left platform. A lift is only a very long clock.',
      rack: i => [-63.6 + (i % 5) * 1.8, 1.6 + Math.floor(i / 5) * 1.8, -45, 0, 0.74],
      marks: [
        [
          5,
          'Five cogs on the board, and a little gold light has come on inside the pinball machine, by the chimes. It seems to know a tune.'
        ],
        [12, 'Twelve cogs. The cabins are swinging, and there is no wind. The lift wants to go.']
      ],
      all: 'All 20 cogs are on the board, and the lift is running! Get in at either platform. I also turned up the bumpers: they count double from now on.'
    },
    parts: {
      note: {
        at: CH[0],
        hide: q => !q.gears(5) || q.did('tune'),
        draw(g) {
          g.color('gold').ball(0, 0, 0, 0.3, 8).box(0.24, 0, 0, 0.1, 1.1, 0.1).box(0.44, 0.9, 0, 0.5, 0.22, 0.1);
        },
        pose(m) {
          const i = [2, 0, 1][QUEST.S ? QUEST.S.v.tune | 0 : 0] ?? 2;
          m.makeRotationY(NOW * 1.5).setPosition(CH[i][0], 3.7 - i * 0.5 + Math.sin(NOW * 3) * 0.12, CH[i][2] + 0.2);
        }
      },
      ...Object.fromEntries(
        Array.from({ length: N }, (_, i) => [
          'cab' + i,
          {
            at: F.way(i / N),
            block: false,
            draw: g => cabin(g, ['red', 'gold', 'pinpine', 'blue', 'orange'][i]),
            solid(g) {
              g.box(0, 0, 0, 4.2, 0.3, 3.4);
              for (const s of [-1, 1]) g.box(0, 0.3, s * 1.6, 4.2, 0.9, 0.2);
            },
            pose(m, q) {
              const p = F.way(i / N + F.clock);
              m.makeRotationY(0).setPosition(
                p[0],
                p[1] + 0.3 + (q.gears(12) && !q.gears(20) ? Math.sin(NOW * 2 + i) * 0.06 : 0),
                p[2]
              );
            }
          }
        ])
      )
    },
    steps: [
      {
        id: 'tune',
        kind: 'order',
        spots: CH,
        order: [2, 0, 1],
        r: 3.1,
        label: 'Ring it',
        who: ['pinpenny', 'pinwatts'],
        press: (q, i) => {
          SND.pinchime([60, 64, 67][i], 0.14);
          buzz(12);
        },
        wrong: 'A loud snore comes down from the table. Not that tune, then. It starts over.',
        say: 'That is the tune! Up on the table, somebody has stopped snoring.',
        hints: [
          {
            pinpenny: 'Kevin the yeti snores. It makes the tokens jump. There is one tune that wakes him nicely.',
            pinwatts: 'Those three chimes inside the cabinet do more than keep score. Somebody taught Kevin a lullaby on them.'
          },
          {
            pinpenny: 'His tune? I hum it when I count. Short, long, middle. Short, long, middle.',
            pinwatts: 'The chimes are at the very back, behind the doors. The long one is the low one.'
          },
          {
            pinpenny:
              'Pull the lever, go in through the doors, all the way to the back. Ring the short chime, then the long one, then the middle one.',
            pinwatts:
              'Doors open, straight to the back wall. Short chime on the right, long on the left, then the middle. That is his tune.'
          }
        ]
      },
      {
        id: 'look',
        kind: 'stand',
        at: TOP,
        r: 1.9,
        up: 1.7,
        hold: 0.7,
        who: ['pinmarble', 'pinplunk'],
        done: () => {
          RUN.pinHi = NOW;
          RUN.stung = NOW;
          B.mv.hit = 1;
          SND.pinroar();
          buzz([20, 20, 60]);
        },
        say: 'Kevin is wide awake and wants to throw his golden snowball. Play pinball! He is so keen that he knocks two of the letters over himself.',
        hints: [
          {
            pinmarble: 'He is awake, but he has not looked round. Yetis only look at things that are higher up than they are.',
            pinplunk: 'You want Kevin’s attention? I got it by falling past him in a saucepan.'
          },
          {
            pinmarble: 'Consider the ski run. It ends right beside him, and rather above him.',
            pinplunk: 'Climb his ski run. The blue slope on the table. On foot. It is allowed.'
          },
          {
            pinmarble:
              'Up the token stacks on the right side, over the edge onto the table, then up the blue ski run. Stand still at the top.',
            pinplunk: 'Tokens, table, blue slope, all the way up. Then stand still and look important.'
          }
        ]
      },
      {
        id: 'throw',
        kind: 'when',
        test: q => !!q.S.v.thrown,
        who: ['pinflip', 'pinpenny'],
        glint: () => [],
        say: 'He threw it! A golden snowball, on my table. Get it up the ski run before it melts. It will not melt. Hurry anyway.',
        hints: [
          {
            pinflip: 'A yeti who has just woken up wants to play. I know the look.',
            pinpenny: 'He is awake and he wants a game. No token needed. I am being very brave about that.'
          },
          {
            pinflip: 'He only throws things out of that cave when all four letters are down. House rules.',
            pinpenny: 'S, N, O, W. Then the cave. That is how you get anything out of Kevin.'
          },
          {
            pinflip: 'Play a game. Knock down the letters that are still up, on the left, then shoot the hole under Kevin.',
            pinpenny: 'Knock the four letters down, then the cave lights up. Shoot the ball in there and stand back.'
          }
        ]
      },
      {
        id: 'gold',
        kind: 'when',
        test: q => !!q.S.v.scored,
        who: ['pinflap', 'pintilda'],
        glint: () => [],
        say: 'The golden snowball went over the top, and Kevin is dancing. The machine has never been this pleased with anybody.',
        hints: [
          {
            pinflap: 'Did you see it? Gold! It rolls just like a steel one, only prouder.',
            pintilda: 'I have weighed the golden snowball. It is heavier than it is modest.'
          },
          {
            pinflap: 'The golden ball stays golden, ball after ball, until it has been up the ski run. So there is no hurry.',
            pintilda: 'I have inspected the golden snowball. It is level on all sides.'
          },
          {
            pinflap:
              'The ski run is my shot or my brother’s. Hold the ball on a flipper first, let it roll towards the tip, then hit it.',
            pintilda:
              'Hold the flipper up and the ball stops on it. Let go, wait for the tip, and shoot for the blue slope. No shaking.'
          }
        ]
      }
    ],
    chat: {
      pinflip: [
        'We tried skiing in opposite directions once. We are not allowed to be left and right on a mountain.',
        'I built that snowman. The arms are pencils. Juniper has not noticed yet.'
      ],
      pinflap: [
        'The hot chocolate at the red hut is so thick that you can ski on it.',
        'I hold the village record on the ski jump. Backwards. By accident.'
      ],
      pintilda: [
        'The pond is level. The lift is level. The snowman leans two degrees, and I have told him.',
        'I have inspected this machine eleven times. It leaned on me once.'
      ],
      pinmarble: [
        'No two snowflakes are alike. I have checked nine.',
        'Snow squeaks when it is colder than about ten below. That is the crystals breaking. Under your boots! Terrible.'
      ],
      pinwatts: [
        'Every window in the village is one bulb. If you see a dark one, that is me, thinking.',
        'A ski lift is one rope in a circle. The whole trick is a very good knot.'
      ],
      pinpenny: [
        'Somebody paid for a lift ticket with a snowball. I kept the change. It was damp.',
        'The snow fort is under siege. By nobody, so far. But they are ready.'
      ],
      pinplunk: [
        'I tried the ski jump in a saucepan. The lid is still up there.',
        'If you eat snow, only the white kind. That is all I will say.'
      ]
    },
    banter: [
      [
        ['pinflip', 'I am faster than you.'],
        ['pinflap', 'We are wired to the same battery.'],
        ['pinflip', 'I am faster at it.']
      ],
      [
        ['pintilda', 'Did you lean on the machine?'],
        ['pinplunk', 'I leaned near it.'],
        ['pintilda', 'I am writing down near.']
      ],
      [
        ['pinpenny', 'What is the chance of a perfect game?'],
        ['pinmarble', 'One in eleven million.'],
        ['pinpenny', 'So you are saying there is a queue.']
      ]
    ],
    again: [-20, -0.1, 38],
    far: q => (/^cab/.test(q.aboard || '') ? 5 : 0),
    begin() {
      RUN.pinToldLift = 0;
    },
    restart(q) {
      PIN.owed = false;
    },
    frame(q, dt) {
      if (q.gears(20)) {
        let near = false;
        for (let i = 0; i < N; i++) {
          const p = F.way(i / N + F.clock);
          if (p[1] < F.lift.low + 0.3 && Math.min(Math.abs(p[0] - F.lift.a[0]), Math.abs(p[0] - F.lift.b[0])) < 4 && p[2] > -51)
            near = true;
        }
        F.v = lerp(F.v || 0, near ? 1.5 : 5.2, 1 - Math.exp(-dt * 2));
        F.clock = (F.clock + (F.v * dt) / 200.3) % 1;
      }
    }
  };
})();
// the machine tells the secret what has happened on the table, and asks it how far things are
PIN.secret = {
  scoredYet: () => !!(QUEST.S && QUEST.S.v.scored),
  awake: () => QUEST.did('look') || !!(QUEST.S && QUEST.S.v.scored),
  won: () => !!(QUEST.S && QUEST.S.won),
  thrown() {
    if (QUEST.S && !QUEST.S.v.thrown) {
      QUEST.S.v.thrown = 1;
      QUEST.keep();
    }
  },
  scored() {
    if (QUEST.S && !QUEST.S.v.scored) {
      QUEST.S.v.scored = 1;
      QUEST.keep();
    }
  },
  look() {
    if (AREAS.o) {
      const u = AREAS.o.u;
      u.uFogN.value = 95;
      u.uFogF.value = 210;
      u.uFog.value.set(...hex('#22306e'));
    }
  }
};
// during a game the score has the corner, and nobody talks into it: no lamps for the steps, no bubbles, and Juniper keeps her first hint for afterwards
{
  const hud = QUEST.hud,
    chatter = QUEST.chatter,
    busy = () => PIN.on && SET.id === 'pinball';
  QUEST.hud = function () {
    if (!busy()) return hud.call(this);
  };
  QUEST.chatter = function () {
    if (!busy()) return chatter.call(this);
    if (!this.nudged) RUN.t0 += DT;
  };
}
