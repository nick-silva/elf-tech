/* ===== the moon base: the rest of the moon, and somebody underneath who has been knocking for years ===== */
AREA.moonbase = (() => {
  const near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w),
    LAMP = [61, 61];
  const RINGS = [
    [-46, 36, 18, 5, 2.7],
    [48, -20, 9, 4.4, 2.3],
    [-24, -56, 8, 4.2, 2.1],
    [-64, 4, 7, 4.2, 2.4],
    [32, 62, 7, 4.2, 1.8]
  ]; // craters: x, z, how far out the rim is, how wide it is, how high
  const height = (x, z) => {
    const d = Math.max(Math.abs(x), Math.abs(z)),
      out = ease((d - 57) / 11),
      n = 3.6 + 2.6 * Math.sin(x * 0.11 + 2.1) * Math.cos(z * 0.12 + 0.3) + 1.4 * Math.sin((x + z) * 0.16),
      flat = Math.max(
        near(x, z, 58, 58, 15, 7),
        near(x, z, 55, -54, 12, 6),
        near(x, z, 62, 6, 9, 5),
        near(x, z, 8, -62, 14, 5),
        near(x, z, -58, -57, 13, 6),
        near(x, z, -66, -20, 8, 5),
        near(x, z, -46, 36, 13, 4),
        near(x, z, -8, 66, 7, 4),
        near(x, z, -20, 60, 5, 4)
      );
    let y = lerp(out * n * (1 - flat), 1.6, ease((d - 68) / 5));
    for (const [a, b, r, w, h] of RINGS) {
      const q = (Math.hypot(x - a, z - b) - r) / w;
      y = Math.max(y * (q < 0 ? Math.max(0, 1 + q) : 1), h * Math.exp(-q * q * 1.6) * (Math.abs(q) < 1.7 ? 1 : 0));
    }
    return y;
  };
  const DUST = ['#9299b0', '#8b92aa', '#9aa1b6', '#858ca4'],
    ROCK = '#7d849a',
    DARK = '#565d73',
    W = '#eef2fb',
    O = '#ff9d3c';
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
  const crystal = (g, x, z, r, h, c, t = 0, u = 0) =>
    inside(g, [T3(x, -0.5, z), RZ(t), RX(u)], () => {
      g.color(c).cyl(0, 0, 0, r, r * 0.92, h, 6);
    });
  AREA.moonKit = { height };
  return {
    hills: true,
    lines: 0.4,
    sky: ['#03040f', '#1b2150', 0, 0],
    fog: '#141a44',
    near: 64,
    far: 190,
    bench: { sky: ['#070a22', '#2b2f6b', 0.14], fog: '#23295c', mat: '#c4cada', shadow: [0.05, 0.06, 0.16] },
    cogs: [
      [60.6, 29.6, 60.2],
      [56, 10.8, -55],
      [62, 9, 6],
      [8, 2, -62],
      [-66, 10.4, -20],
      [-59.6, 9.4, -59],
      [-8, 1.6, 66],
      [48, 5.2, -29]
    ],
    clues: {
      0: 'The cog on the sun: it is my desk lamp. Up the first arm to the hinge, then up the second. Please do not look straight at the bulb.',
      1: 'The cog on the old lander: one big jump to the deck, one more to the roof. Whoever parked it there owes a lot of money.',
      2: 'The cog on the golf ball: jump twice and come down on top of it. It has not finished rolling, technically.',
      4: 'The cog on the crystals: they grow in steps. Lowest first, and jump twice for the last one.',
      5: 'The cog on the broken satellite: walk up the wing that is leaning on it. It used to be a very expensive wing.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) => {
          const m = Math.abs(Math.round(x * 5.3 + z * 7.1)) % 4;
          if (y < 0.05) {
            for (const [a, b, r] of RINGS) if (Math.hypot(x - a, z - b) < r - 2.5) return ['#757c96', '#6e758f'][m % 2];
            return DUST[m];
          }
          return s > 0.16 ? '#6f768e' : s > 0.05 ? '#868da4' : '#aab1c4';
        },
        { n: 32, tray: '#2a3157' }
      );
      // the sun is low, so everything has a long shadow. They all point away from the same corner
      const sh = (x, z, w, l, w2 = w * 0.7) => {
        const a = Math.atan2(x - LAMP[0], z - LAMP[1]);
        g.at(x, -0.06, z, a);
        g.noEdge = true;
        g.color('#454b69').solid(
          [
            [-w, 0, 0],
            [w, 0, 0],
            [w2, 0, l],
            [-w2, 0, l]
          ],
          [[3, 2, 1, 0]]
        );
        g.noEdge = false;
      };
      for (const q of [
        [34, 24, 1.8, 7],
        [-26, 30, 1.4, 5],
        [28, -36, 1.6, 6],
        [-34, -8, 1.7, 7],
        [36, 40, 1.2, 5],
        [-16, -40, 1.5, 6],
        [36, 8, 1.3, 5],
        [55, -54, 5, 13],
        [62, 6, 3.6, 10, 1.4],
        [-30, -30, 1.2, 5],
        [44, 44, 1.6, 6],
        [40, -44, 1.6, 6],
        [-52, -36, 1.6, 6]
      ])
        sh(...q);
      g.at();
      // somebody's boots, a very long time ago
      g.noEdge = true;
      g.color('#5f6680');
      for (let i = 0; i < 26; i++) {
        const x = 50 - i * 0.4,
          z = -40 + i * 1.9,
          s = i % 2 ? 0.4 : -0.4;
        if (L.h(x + s, z) > -0.05) continue;
        g.at(x + s, -0.07, z, -0.2);
        g.solid(
          [
            [-0.24, 0, -0.45],
            [0.24, 0, -0.45],
            [0.28, 0, 0.45],
            [-0.28, 0, 0.45]
          ],
          [[3, 2, 1, 0]]
        );
      }
      g.noEdge = false;
      g.at();
    },
    things(L) {
      // the sun. Forty watts
      L.put(61, 61, g => {
        inside(g, [RY(Math.PI * 0.75)], () => {
          g.color(RED).cyl(0, -0.4, 0, 6, 5.6, 1.6, 22);
          g.color(W).cyl(1.6, 1.2, 0, 1.8, 0.9, 2.2, 12);
          const arm = (A, B, c, z) => {
            const l = Math.hypot(B[0] - A[0], B[1] - A[1]),
              a = Math.atan2(B[1] - A[1], B[0] - A[0]);
            inside(g, [T3((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, z), RZ(a)], () => {
              g.color(c).box(0, -0.5, 0, l + 1, 1, 2.2);
              g.color('#8c97a6')
                .box(0, 0.5, -1.3, l * 0.8, 0.3, 0.3)
                .box(0, 0.5, 1.3, l * 0.8, 0.3, 0.3);
            });
          };
          arm([-3, 0.9], [15, 13.6], '#f05a48', -1.4);
          g.color('gold').box(16, 13, 0, 4.6, 0.9, 6.2);
          inside(g, [T3(16, 12.6, 0), RX(Math.PI / 2)], () => g.color('#8c97a6').cyl(0, -3.4, 0, 1, 1, 6.8, 12));
          arm([16, 13.4], [2.6, 25], '#f05a48', 1.7);
          g.color('gold').cyl(0.6, 24.2, 0, 3.4, 3.3, 1, 14);
          g.color('#8c97a6').box(-1.8, 25.2, 0, 0.8, 5.6, 0.8).box(-0.4, 30, 0, 3.4, 0.8, 0.8);
          inside(g, [T3(1.2, 30.3, 0), RZ(-1.95)], () => {
            g.color(RED).cyl(0, -0.6, 0, 1.7, 5, 5.4, 18, false).cyl(0, -1, 0, 1.5, 1.7, 0.5, 14);
            g.color(W).cyl(0, -0.3, 0, 1.5, 4.8, 5.1, 18, false);
            g.noEdge = true;
            g.color('#ffe27a').ball(0, 2.6, 0, 1.9, 12);
            g.noEdge = false;
          });
        });
      });
      // the first visitor's lander, and its parking meter
      L.put(56, -55, g => {
        inside(g, [RY(0.39)], () => {
          g.color('gold').cyl(0, 2.6, 0, 5, 5, 1.8, 8);
          g.color('#c98f2a').cyl(0, 1.6, 0, 3, 5, 1, 8);
          g.color(W).cyl(0, 4.4, 0, 3.3, 2.7, 3.2, 8);
          g.color(RED).cyl(0, 7.6, 0, 2.7, 2.6, 0.5, 8);
          g.color(DARK).cyl(0, 0.2, 0, 1.6, 0.9, 1.6, 10);
          for (let i = 0; i < 4; i++)
            inside(g, [RY((i * Math.PI) / 2 + 0.39)], () => {
              inside(g, [T3(5.4, 1.4, 0), RZ(0.5)], () => g.color('#8c97a6').box(0, -1.6, 0, 0.5, 4, 0.5));
              g.color('#8c97a6').cyl(6.4, -0.3, 0, 1.2, 1.1, 0.4, 10);
            });
          g.color('#1c2450').box(0, 5.4, 3, 1.5, 1.2, 0.3);
        });
        g.color('#8c97a6').box(-9, -0.3, 3, 0.4, 4, 0.4);
        g.color(O).box(-9, 3.7, 3, 1.4, 1.8, 0.9).box(-9, 5.5, 3, 1, 0.4, 0.8);
        g.color(RED).box(-9, 4.6, 3.47, 0.8, 0.5, 0.06);
      });
      // a golf ball. Somebody really did play golf up here
      L.put(62, 6, g => {
        g.color(W).ball(0, 3, 0, 4.4, 14);
        g.noEdge = true;
        g.color('#cdd4e4');
        for (let i = 0; i < 34; i++) {
          const y = 1 - (i / 30) * 1.5,
            r = Math.sqrt(Math.max(0, 1 - y * y)),
            a = i * 2.4;
          if (y > 0.86) continue;
          inside(g, [T3(Math.cos(a) * r * 4.18, 3 + y * 4.18, Math.sin(a) * r * 4.18)], () => g.ball(0, 0, 0, 0.36, 6));
        }
        g.noEdge = false;
      });
      // the hole it was meant for
      L.put(-8, 66, g => {
        g.color(DARK).cyl(0, -0.3, 0, 2.6, 2.6, 0.28, 16);
        g.color(W).box(1.4, -0.2, -1.4, 0.24, 8.4, 0.24);
        g.color(RED).solid(
          [
            [1.5, 6, -1.4],
            [4.6, 7, -1.4],
            [1.5, 8, -1.4],
            [1.5, 6, -1.2],
            [4.6, 7, -1.2],
            [1.5, 8, -1.2]
          ],
          [
            [0, 2, 1],
            [3, 4, 5],
            [0, 1, 4, 3],
            [1, 2, 5, 4],
            [2, 0, 3, 5]
          ]
        );
      });
      // a tunnel the lava left, big enough to run through
      L.put(8, -62, g => {
        for (let i = 0; i < 4; i++) {
          const x = -9 + i * 6,
            h = [0, 1, 0.4, -0.3][i],
            c = [ROCK, '#8a91a6', '#747b91', '#868da3'][i];
          for (const s of [-1, 1]) {
            g.color(c).solid(
              [
                [-3.1, -0.5, s * 3],
                [3.1, -0.5, s * 3],
                [3.1, -0.5, s * 6.4],
                [-3.1, -0.5, s * 6.4],
                [-3.1, 4.4, s * 2.6],
                [3.1, 4.4, s * 2.6],
                [3.1, 4.8 + h, s * 4.4],
                [-3.1, 4.8 + h, s * 4.4]
              ].map(v => [v[0] + x, v[1], v[2]]),
              s > 0 ? SIX : flip(SIX)
            );
          }
          g.color(c).box(x, 4.4, 0, 6.2, 1.5 + h, 6.4);
        }
      });
      // crystals. They grow in steps, a little every thousand years
      L.put(-66, -20, g => {
        crystal(g, 5, 3.4, 1.7, 2.6, '#8df0c4');
        crystal(g, 4, -2, 1.8, 5, '#b79df2');
        crystal(g, 0, 0, 2.1, 9.1, '#9fe8ff');
        crystal(g, -3.6, 2.8, 1.5, 6.4, '#b79df2', 0.12);
        crystal(g, 1.4, 5.2, 1.2, 4.6, '#8df0c4', -0.1, 0.14);
        crystal(g, -3, -3.6, 1.3, 4, '#9fe8ff', 0.2, -0.1);
        crystal(g, 7.4, 0.4, 0.9, 1.7, '#9fe8ff', -0.2);
      });
      // a satellite that came down in one piece, and then in three
      L.put(-59, -59, g => {
        inside(g, [RY(0.6)], () => {
          g.color('gold').box(0, -0.6, 0, 6, 8.2, 5.4);
          g.edge = dark(hex('#ffc94a'));
          for (const s of [-1, 1]) {
            g.line([-3, 7, s * 2.72], [3, 0, s * 2.72]);
            g.line([3, 7, s * 2.72], [-3, 0, s * 2.72]);
          }
          g.edge = null;
          g.color(W).cyl(-1.4, 7.6, -1, 1.2, 0.2, 1, 12);
          const a = Math.atan2(7.4, 13);
          inside(g, [T3(9.4, 3.5, 0), RZ(-a)], () => {
            g.color('#2f5fc0').box(0, -0.2, 0, 15.6, 0.4, 4.4);
            g.edge = [0.75, 0.85, 1];
            for (let i = -7; i < 8; i++) g.line([i, 0.22, -2.2], [i, 0.22, 2.2]);
            g.line([-7.6, 0.22, 0], [7.6, 0.22, 0]);
            g.edge = null;
          });
          inside(g, [T3(-7.6, -0.2, 3.6), RY(0.5)], () => {
            g.color('#2f5fc0').box(0, 0, 0, 8, 0.4, 4.2);
            g.color('#8c97a6').box(4.6, 0, 0, 1.6, 0.5, 0.5);
          });
        });
      });
      // a sign, in case somebody comes by
      L.put(
        -30,
        60,
        g => {
          g.color('#8c97a6').box(0, -0.4, 0, 0.4, 4.6, 0.4);
          g.color(O).box(0, 3.2, 0.1, 4.6, 1.6, 0.3);
          g.color(W).box(-1, 3.8, 0.27, 1.8, 0.24, 0.06).box(-0.6, 3.45, 0.27, 2.6, 0.2, 0.06);
        },
        { r: 2.4 }
      );
      // small craters, one for every time something fell out of the sky and nobody was looking
      for (const [x, z, r] of [
        [26, 38, 2.6],
        [40, 30, 1.8],
        [-22, 44, 2],
        [-36, 14, 2.4],
        [28, -28, 1.7],
        [44, -4, 2.6],
        [-12, -36, 2.2],
        [18, -46, 3],
        [-42, -24, 2.8],
        [-50, 14, 1.6],
        [6, 52, 1.7],
        [34, -14, 1.5],
        [-28, -20, 1.6],
        [50, 34, 2.2],
        [14, 64, 1.6],
        [-40, 62, 2.2]
      ])
        L.put(x, z, g => {
          g.color('#a4abc0').cyl(0, -0.2, 0, r * 1.25, r, 0.55, 12, false);
          g.color('#6a718b').cyl(0, -0.05, 0, r * 0.6, r, 0.4, 12, false);
          g.color('#565d78').cyl(0, -0.12, 0, r * 0.62, r * 0.6, 0.1, 12);
        });
      for (const [x, z, s, r, c] of [
        [34, 24, 1.1, 0.4, ROCK],
        [-26, 30, 0.7, 1, ROCK],
        [28, -36, 0.9, 2, DARK],
        [-34, -8, 1.1, 0.2, ROCK],
        [36, 40, 0.7, 1.4, DARK],
        [-16, -40, 0.9, 0.8, ROCK],
        [36, 8, 0.7, 0.3, DARK],
        [-30, -30, 0.7, 2.2, ROCK],
        [66, -34, 1.5, 0.5, ROCK],
        [-66, -42, 1.4, 1.9, DARK],
        [-68, 62, 1.6, 0.7, ROCK],
        [30, -66, 1.3, 1, ROCK],
        [44, 14, 0.8, 2.7, ROCK],
        [-38, -48, 0.8, 0, DARK]
      ])
        L.put(x, z, g => stone(g, s, c), { r });
    }
  };
})();
SETS.moonbase.beast.hook =
  SETS.moonbase.beast.hook || 'The hook has your rover. It is rated for a small moon, so a rover is no trouble.';

QUESTS.moonbase = (() => {
  const K = AREA.moonKit;
  delete AREA.moonKit;
  const T = [-46, -0.1, 36],
    TALL = 16.8,
    PAT = [0, 0, 1, 0],
    WHEN = [0, 0.75, 1.5, 2.9]; // where it knocks, how high the town is, and the knock itself: 0 little, 1 big
  const TIER = [
    [11.2, 0, 4.2],
    [8.7, 4.2, 8.4],
    [6.5, 8.4, 12.6],
    [4.5, 12.6, TALL]
  ]; // how far out, from, to
  const EARS = { ear1: [44, -0.1, 44], ear2: [40, -0.1, -44], ear3: [-52, -0.1, -36] },
    N = 8,
    way = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]),
    goal = { ear1: 3, ear2: 6, ear3: 2 };
  const POST = [-32.6, -0.1, 24.6],
    PR = way(POST, T),
    at = (x, y, z) => {
      const c = Math.cos(PR),
        s = Math.sin(PR);
      return [POST[0] + x * c + z * s, POST[1] + y, POST[2] - x * s + z * c];
    },
    SOCK = PAT.map((b, i) => [(1.5 - i) * -2.1, 5.2]);
  // the drums on the roofs: angle, which roof, note. They go up like a scale if you go up
  const NOTES = [52, 56, 59, 64, 66, 68, 71, 75, 76, 80, 83, 88],
    PADS = NOTES.map((n, i) => {
      const t = i < 6 ? 0 : i < 10 ? 1 : 2,
        a = i < 6 ? i * 1.047 + 0.75 : i < 10 ? (i - 6) * 1.571 + 0.8 : (i - 10) * 3.14 + 2.7,
        r = [9.95, 7.6, 5.5][t];
      return [Math.sin(a) * r, TIER[t][2], Math.cos(a) * r, n];
    });
  const FOLKS = [
    [4.85, 12.6, 2.6, 1.07],
    [-7.5, 8.4, -1, -1.7],
    [2.45, 4.2, 9.6, 0.25]
  ]; // where the neighbours stand on their town
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const loud = (a, far = 95) => Math.pow(clamp(1 - Math.hypot(RUN.p.x - a[0], RUN.p.z - a[2]) / far), 1.6);
  const thump = (big, v) => {
    const t = SND.tone;
    t(big ? 74 : 132, big ? 0.5 : 0.2, 'sine', 0.9 * v, 0, big ? 38 : 84);
    t(big ? 148 : 264, 0.09, 'triangle', 0.3 * v, 0, 90);
    SND.noise(big ? 0.16 : 0.06, big ? 240 : 520, 1.4, 0.5 * v);
  };
  const crackle = v => {
    for (let i = 0; i < 9; i++)
      SND.noise(
        0.03 + Math.random() * 0.05,
        1400 + Math.random() * 3600,
        3,
        0.2 * v * Math.random(),
        i * 0.06 * (1 + Math.random())
      );
  };
  // the town: four round roofs, one on top of the other, with lit windows. The top one is all that ever showed
  const disc = (g, c, r, y0, y1, top, n = 24) => {
    g.color(c).cyl(0, y0, 0, r, r * 0.97, y1 - y0 - 0.3, n);
    g.color(top).cyl(0, y1 - 0.3, 0, r * 1.01, r, 0.3, n);
  };
  const town = (g, lite) => {
    const C = [
      ['#7a5cc4', '#b79df2'],
      ['#3f6fc4', '#8fc4ff'],
      ['#2f9a86', '#8df0c4'],
      ['#c4559a', '#ffb3dc']
    ];
    TIER.forEach(([r, a, b], i) => disc(g, C[i][0], r, a, b, C[i][1], lite ? 14 : [28, 24, 20, 20][i]));
    g.noEdge = true;
    TIER.forEach(([r, a, b], i) => {
      const n = [14, 11, 8, 6][i];
      for (let k = 0; k < n; k++) {
        const q = ((k + 0.5) / n) * 6.283;
        inside(g, [RY(q), T3(0, a + (i === 3 ? 1.2 : 1.1), r * 0.975)], () => {
          const door = k % 5 === 2;
          g.color(door ? '#ffe9b0' : k % 3 ? '#ffd76a' : '#ffb84a').box(
            0,
            door ? -1.1 : 0,
            0,
            door ? 1.3 : 1.1,
            door ? 2.4 : 1.3,
            0.16
          );
          if (lite) return;
          g.color('#2b2350').box(0, door ? -1.1 : 0, 0.09, 0.1, door ? 2.4 : 1.3, 0.06);
          if (!door) g.box(0, 0.6, 0.09, 1.1, 0.1, 0.06);
        });
      }
    });
    g.noEdge = false;
    PADS.forEach(([x, y, z], i) => {
      g.color(['#ff6a5a', '#ffc94a', '#8df0c4', '#8fc4ff'][i % 4]).cyl(x, y - 0.02, z, 0.95, 0.85, 0.2, 12);
    });
    // the lid: grey as the ground, so that nobody looked twice
    g.color('#8d94aa').cyl(0, TALL - 0.34, 0, 4.86, 4.7, 0.52, 20);
    g.color('#a2a9bc').cyl(0, TALL + 0.18, 0, 3.6, 3.5, 0.08, 20);
    g.color('#6d7490');
    for (let i = 0; i < 8; i++) inside(g, [RY(i * 0.7854)], () => g.box(0, TALL + 0.1, 3.95, 0.5, 0.16, 0.3));
  };
  const solidTown = g => {
    TIER.forEach(([r, a, b], i) => g.cyl(0, a, 0, r, r, b - a, 20));
    PADS.forEach(([x, y, z]) => g.cyl(x, y - 0.05, z, 0.95, 0.85, 0.23, 8));
    g.cyl(0, TALL - 0.1, 0, 4.5, 4.4, 0.36, 20);
  };
  const under = (g, c, d) => {
    g.color(c).ball(0, 0.95, 0, 0.85, 12, 1.1);
    g.color(d);
    for (const [x, y, z, r] of [
      [-0.45, 0.7, 0.62, 0.17],
      [0.36, 0.5, 0.7, 0.2],
      [0.55, 1.3, 0.4, 0.14]
    ])
      g.ball(x, y, z, r, 7);
    for (const s of [-1, 1]) {
      g.color(c)
        .box(s * 0.4, 0, 0.25, 0.5, 0.22, 0.8)
        .cyl(s * 0.32, 1.75, 0, 0.09, 0.08, 0.6, 6);
      g.color('#ffffff').ball(s * 0.32, 2.45, 0, 0.27, 8);
      g.color('black').ball(s * 0.32, 2.47, 0.2, 0.13, 6);
    }
    g.color('#2b2350').box(0, 0.95, 0.84, 0.5, 0.1, 0.08);
  };
  const props = [
    g => {
      g.color('gold').cyl(0.95, 0.6, 0.5, 0.1, 0.1, 1.3, 6).cyl(0.95, 1.8, 0.5, 0.14, 0.5, 0.5, 10);
    },
    g => {
      g.color('#a5713d').box(0.95, 0, 0.4, 0.12, 2.9, 0.12);
      g.color('#e3bd62').box(0.95, 2.7, 0.4, 0.8, 0.6, 0.5);
    },
    g => {
      g.color('#ff8fc0').cyl(0, 2.05, -0.25, 0.5, 0.3, 0.35, 8);
      g.color('#ffffff').box(0, 0.3, 0.8, 0.8, 0.55, 0.12);
    }
  ];
  const dish = g => {
    g.color('#8c97a6').box(0, 2.6, -0.5, 0.4, 1, 0.4);
    inside(g, [T3(0, 3.6, 0), RX(1.15)], () => {
      g.color('#eef2fb').cyl(0, -0.2, 0, 0.6, 2.3, 0.9, 18, false);
      g.color('#ff9d3c').cyl(0, 0.66, 0, 2.3, 2.36, 0.14, 18, false);
      g.color('#8c97a6').cyl(0, -0.2, 0, 0.1, 0.08, 1.9, 6);
      g.color(RED).ball(0, 1.75, 0, 0.28, 8);
    });
  };
  const lit = (q, a, w, d = 0.5) => {
    const p = at(a[0], a[1], 0.16),
      e = at(a[0], a[1], 0.16 + d);
    q.beam(p, e, w);
  };
  const right = (q, k) => q.state(k) === goal[k];
  return {
    name: 'The neighbours downstairs',
    lock: 'Every so often, something in this one goes knock.',
    nudge:
      'Knock, knock. That came up through the floor, and all of us are up here. Watch for a pale ring running over the ground. It starts where the knocking is.',
    trophy(g) {
      inside(g, [new THREE.Matrix4().makeScale(0.098, 0.098, 0.098)], () => {
        town(g, 1);
        inside(g, [T3(0, TALL + 0.2, 0), new THREE.Matrix4().makeScale(2.6, 2.6, 2.6)], () => under(g, '#8df0c4', '#ff9d3c'));
      });
    },
    gears: {
      why: '20 gold cogs have shaken loose from the listening post by the big crater. It used to hear everything. Hang them back on, and it might hear something again.',
      rack: i => {
        const row = Math.floor(i / 10),
          k = i % 10,
          p = at((k - 4.5) * 1.02, row ? 2.35 : 7.75, 0.3);
        return [...p, PR, 0.68];
      },
      marks: [
        [
          5,
          'Five cogs on the listening post, and it has remembered how to write. It has painted the knock on its front: little, little, big, little.'
        ],
        [12, 'Twelve cogs. The listening post has a foot now, and it taps along. I did not order a foot.']
      ],
      all: 'All 20 are back, and the listening post hears the lot: us, them, and somebody humming a long way off. It has also ordered a mirror ball. I have no idea who that is for.'
    },
    still(g) {
      // stars, the big blue planet, and the listening post
      g.noEdge = true;
      let q = 9;
      const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 130; i++) {
        const y = r() * 0.95 + 0.02,
          a = r() * 6.283,
          d = Math.sqrt(1 - y * y),
          s = 0.5 + r() * 1;
        g.at(Math.cos(a) * d * 300, y * 300, Math.sin(a) * d * 300, r() * 3, r() * 3, 0, s);
        g.color(i % 7 ? '#ffffff' : '#ffe0a0').solid(
          [
            [0, 1, 0],
            [0.9, -0.6, 0],
            [-0.5, -0.6, 0.8],
            [-0.5, -0.6, -0.8]
          ],
          [
            [0, 2, 1],
            [0, 3, 2],
            [0, 1, 3],
            [1, 2, 3]
          ]
        );
      }
      g.at(-150, 92, -205, 0.5, 0.3, 0.3);
      const R = 38,
        S = 30,
        P = (i, j) => {
          const u = (i / S) * 6.283,
            v = (j / (S / 2)) * Math.PI;
          return [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
        },
        tri = L => {
          const [x, y, z] = [0, 1, 2].map(k => (L[0][k] + L[1][k] + L[2][k]) / 3),
            n =
              Math.sin(x * 4.1 + 1) * Math.cos(y * 3.3 - z * 2) +
              0.6 * Math.sin(z * 6.2 - y * 3 + 2) +
              0.35 * Math.cos(x * 9 + z * 7),
            c = Math.sin(y * 9 + x * 3.4 + Math.sin(z * 5)) + 0.5 * Math.sin(x * 8 - y * 4);
          g.color(
            Math.abs(y) > 0.9
              ? '#f4f9ff'
              : c > 1.12
                ? '#eaf4ff'
                : n > 0.72
                  ? '#cdbf7c'
                  : n > 0.3
                    ? '#4aa566'
                    : n > 0.12
                      ? '#3f97d8'
                      : '#2b74d6'
          );
          for (const k of L)
            g._v(
              k.map(v => v * R),
              k
            );
        };
      for (let i = 0; i < S; i++)
        for (let j = 0; j < S / 2; j++) {
          const a = P(i, j),
            b = P(i + 1, j),
            c = P(i + 1, j + 1),
            d = P(i, j + 1);
          if (j) tri([a, b, c]);
          if (j < S / 2 - 1) tri([a, c, d]);
        }
      g.noEdge = false;
      g.at(...POST, PR);
      g.color('#565d73');
      for (const s of [-1, 1]) g.box(s * 5.6, -0.3, 0, 0.7, 9.4, 0.7).box(s * 5.6, -0.3, 0, 1.6, 0.5, 2.4);
      g.color('#2b3568').box(0, 3.3, 0, 10.6, 3.6, 0.3);
      g.color('#8c97a6').box(0, 2.1, 0, 10.8, 0.5, 0.36).box(0, 7.5, 0, 10.8, 0.5, 0.36).box(0, 8.7, 0, 12, 0.5, 0.9);
      g.color('#1a2148');
      for (const [x, y] of SOCK) inside(g, [T3(x, y, 0.13), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.95, 0.95, 0.08, 16));
      g.color('#ff9d3c');
      inside(g, [T3(0, 9.2, 0), RX(1.2)], () => g.cyl(0, 0, 0, 0.3, 1.7, 2, 14, false));
      g.at();
    },
    parts: {
      ...Object.fromEntries(
        Object.keys(EARS).map((k, i) => [
          k,
          {
            at: EARS[k],
            states: N,
            start: [0, 1, 6][i],
            mid: 3.4,
            reach: 3.3,
            solid(g) {
              g.cyl(0, -0.3, 0, 1.5, 1.2, 2.9, 8);
            },
            draw(g) {
              g.color('#565d73').cyl(0, -0.3, 0, 1.5, 1.2, 1.2, 12);
              g.color('#8c97a6').cyl(0, 0.9, 0, 0.7, 0.5, 1.8, 10);
              g.color('gold').box(0, 0.9, 1.1, 0.8, 0.5, 0.4);
              dish(g);
            },
            pose(m, q, c) {
              m.makeRotationY(q.swing(k, way(EARS[k], T) + ((c.n - goal[k]) * 6.2832) / N)).setPosition(...EARS[k]);
            }
          }
        ])
      ),
      ...Object.fromEntries(
        [0, 1, 2].map(i => [
          'ring' + i,
          {
            at: T,
            hide: q => !(q.rings && q.rings[i] && NOW - q.rings[i].t < 1.7),
            draw(g) {
              g.noEdge = true;
              g.color('#eaf4ff');
              for (let k = 0; k < 48; k++) {
                const a = (k / 48) * 6.2832,
                  b = ((k + 1) / 48) * 6.2832,
                  p = (t, r) => [Math.sin(t) * r, 0, Math.cos(t) * r];
                g.solid([p(a, 0.955), p(b, 0.955), p(b, 1), p(a, 1)], [[0, 3, 2, 1]]);
              }
              g.noEdge = false;
            },
            pose(m, q) {
              const r = q.rings[i],
                k = (NOW - r.t) / 1.7,
                s = 3 + easeOut(k) * r.r;
              m.makeScale(s, 1, s).setPosition(T[0], 0.02 + (r.big ? 0.03 : 0), T[2]);
            }
          }
        ])
      ),
      town: {
        at: T,
        mid: TALL + 1,
        block: false,
        solid: solidTown,
        draw: g => town(g),
        pose(m, q) {
          m.setPosition(T[0], T[1] - (TALL - 0.1) * (1 - (q.up || 0)), T[2]);
          if (q.shake) m.multiply(T3(Math.sin(NOW * 41) * 0.05, 0, Math.cos(NOW * 37) * 0.05));
          q.townM = (q.townM || M4()).copy(m);
        }
      },
      ...Object.fromEntries(
        FOLKS.map(([x, y, z, r], i) => [
          'folk' + i,
          {
            at: T,
            mid: 1.6,
            hide: q => !(q.up > 0.02),
            draw(g) {
              inside(
                g,
                [
                  new THREE.Matrix4().makeScale(
                    ...[
                      [0.72, 0.72, 0.72],
                      [1, 1.12, 1],
                      [1.12, 1, 1.12]
                    ][i]
                  )
                ],
                () => {
                  under(g, ['#8df0c4', '#ffb25a', '#c9a6ff'][i], ['#ff9d3c', '#7a5cc4', '#8df0c4'][i]);
                  props[i](g);
                }
              );
            },
            pose(m, q) {
              const h = (q.hop && q.hop[i]) || 0,
                b = NOW - h;
              m.copy(q.townM || m)
                .multiply(T3(x, y + (b < 0.7 ? Math.sin((b / 0.7) * Math.PI) * 0.9 : 0), z))
                .multiply(
                  RY(
                    q.near && q.did('answer') && Math.hypot(RUN.p.x - m.elements[12], RUN.p.z - m.elements[14]) < 9
                      ? Math.atan2(RUN.p.x - T[0] - x, RUN.p.z - T[2] - z)
                      : r
                  )
                );
            }
          }
        ])
      ),
      glow: {
        at: T,
        hide: q => !q.hit || NOW - q.hit.t > 0.7,
        draw(g) {
          g.noEdge = true;
          g.color('#fffbe0').cyl(0, 0.02, 0, 1.25, 1.1, 0.3, 14);
          g.color('#fff3b0').cyl(0, 0.1, 0, 0.7, 0.5, 1.6, 10);
          g.noEdge = false;
        },
        pose(m, q) {
          const h = q.hit,
            k = (1 - (NOW - h.t) / 0.7) * (h.s ? 0.22 : 1);
          m.copy(q.townM || m)
            .multiply(T3(h.x, h.y, h.z))
            .multiply(new THREE.Matrix4().makeScale(h.s || 1, Math.max(0.01, k), h.s || 1));
        }
      },
      card: {
        at: POST,
        r: PR,
        hide: q => !q.gears(5),
        draw(g) {
          g.noEdge = true;
          g.color('gold');
          PAT.forEach((b, i) =>
            inside(g, [T3(SOCK[i][0], 3.86, 0.16), RX(Math.PI / 2)], () =>
              g.cyl(0, 0, 0, b ? 0.5 : 0.26, b ? 0.5 : 0.26, 0.07, 12)
            )
          );
          g.noEdge = false;
        }
      },
      foot: {
        at: POST,
        hide: q => !q.gears(12),
        draw(g) {
          g.color(RED).box(0, 0, 0.6, 1.1, 0.8, 2).box(0, 0.8, 0, 1, 1.1, 0.9);
          g.color('#ffffff').box(0, 1.8, 0, 1.2, 0.3, 1.1);
        },
        pose(m, q) {
          const b = NOW - (q.tap || -9);
          m.makeRotationY(PR)
            .setPosition(...at(0, 0, 0.2))
            .multiply(pivot(0, 0, -0.4, b < 0.3 ? -0.35 * Math.sin((b / 0.3) * Math.PI) : 0, 0, 0));
        }
      },
      ball: {
        at: T,
        hide: q => !q.gears(20) || !(q.up >= 1),
        draw(g) {
          g.color('#8c97a6').box(0, TALL + 6.9, 0, 0.1, 1.4, 0.1);
          g.color('#dff1ff').ball(0, TALL + 5.6, 0, 1.4, 10);
          g.color('gold').cyl(0, TALL + 6.8, 0, 0.5, 0.3, 0.3, 10);
          for (const s of [-1, 1]) inside(g, [T3(s * 4, TALL, 0)], () => g.color('gold').box(0, 0, 0, 0.3, 8.4, 0.3));
          g.color('gold').box(0, TALL + 8.2, 0, 8.4, 0.3, 0.3);
        },
        pose(m, q) {
          m.copy(q.townM || m);
        }
      }
    },
    steps: [
      {
        id: 'where',
        kind: 'stand',
        at: [T[0], 0.1, T[2]],
        r: 3.6,
        up: 2,
        hold: 1.3,
        who: ['moonwobble', 'moonrind'],
        done: q => {
          crackle(0.8);
        },
        say: 'Right under your boots. It’s a pattern, but it’s all crackle. We have three old listening dishes out there. If all three point at this spot, we might hear how it goes.',
        hints: [
          {
            moonwobble: 'I hear knocking at night. I always say come in. Nobody ever does.',
            moonrind: 'Cheese doesn’t knock. I have put that in the report. Something else does.'
          },
          {
            moonwobble:
              'Watch the ground. Every knock sends out a pale ring, and rings start in the middle. That’s how rings work.',
            moonrind: 'It is louder toward the big crater on the left. I went to look, but I had a sandwich to finish.'
          },
          {
            moonwobble:
              'It comes from the big crater, front left. There is a round grey plate in the middle of it. Stand on that and hold still.',
            moonrind: 'Go to the big crater on the front left side and stand on the round grey plate in the middle. Then listen.'
          }
        ]
      },
      {
        id: 'ears',
        kind: 'turn',
        goal,
        label: 'Turn dish',
        hold: 1,
        who: ['moonbeep', 'moondusk'],
        turned: (q, k) => {
          const n = Object.keys(goal).filter(e => right(q, e)).length;
          if (right(q, k)) {
            SND.relay(n);
            q.tell(
              [
                '',
                'Clear as a bell. That dish points straight at the big crater now. Two more.',
                'That is two. The crackle is nearly gone. One more dish to go.',
                ''
              ][n]
            );
          } else crackle(0.7);
        },
        say: 'Listen to that. Little, little, BIG, little. That isn’t a noise, that’s manners. When somebody knocks, you knock back. Go and stand on the plate. The board there shows it.',
        hints: [
          {
            moonbeep: 'Beep. Three dishes. All looking the wrong way. I have told them. They are dishes.',
            moondusk: 'We once had three ears on this moon. One by the lamp, one by the old lander, one by the broken satellite.'
          },
          {
            moonbeep: 'Turn a dish until it stops going crackle and its lamp blinks. Then it is looking at the knocking.',
            moondusk:
              'Each dish has to face the big crater where the knocking is. A dish that hears it has a lamp on its rim, blinking in time.'
          },
          {
            moonbeep:
              'Dish one: front right corner, by the lamp. Dish two: back right, by the lander. Dish three: back left. Turn each one to face the big crater, front left.',
            moondusk:
              'Front right, back right, back left. Press the button beside each until its lamp blinks steadily. That is all three.'
          }
        ]
      },
      {
        id: 'answer',
        kind: 'when',
        test: q => (q.ans | 0) >= 4 && !RUN.air,
        hold: 0.4,
        who: ['moontock', 'moonbolt'],
        glint: () => [[T[0], 1, T[2]]],
        done: q => {
          thump(1, 1);
          SND.stone();
          setTimeout(() => SND.stone(), 1700);
          setTimeout(() => SND.stone(), 3600);
          buzz([80, 40, 80, 40, 80, 40, 260]);
        },
        say: 'They heard you. They heard you! Stay on the plate and hold on. The whole crater is coming up, and it has windows.',
        hints: [
          {
            moontock: 'If somebody knocks on the floor, I stamp twice. It’s an old navy thing. I was never in the navy.',
            moonbolt: 'You could answer it. No hammer, though. Boots are better. Boots are hammers with a person on.'
          },
          {
            moontock:
              'A small jump lands with a little knock. A double jump comes down with a big one. Use both, on the round plate.',
            moonbolt:
              'Stand on the plate and jump the same pattern back. One jump is a little knock. Jump twice in the air and it’s a big one.'
          },
          {
            moontock:
              'On the plate: jump, jump, double jump, jump. Take all the time you like. They have been waiting for years.',
            moonbolt:
              'Little, little, big, little. So: one jump, one jump, a double jump, one jump. Wait until you land each time. There is no hurry.'
          }
        ]
      },
      {
        id: 'door',
        kind: 'visit',
        spots: FOLKS.map(([x, y, z]) => [T[0] + x * 1.04, T[1] + y, T[2] + z * 1.04]),
        r: 2.7,
        up: 1.6,
        who: ['moonwobble', 'moonbeep'],
        each: [
          'Little Hum, top floor: “You knocked BACK! Nobody ever knocks back! I had a bet on it with the whole street!”',
          'Mr. Murmur, middle floor, with a broom: “Forty years of banging on the ceiling. We only wanted to ask if you could take your boots off indoors.”',
          'Mrs. Mumble, bottom floor: “But that last bit had a lovely beat, dear. So we have given up on quiet. We’re starting a band.”'
        ],
        done(q) {
          q.later = [
            NOW + 6,
            'So we have neighbours, and WE were the noise. And now they want us to be louder. Every round thing on those roofs is a drum. Go on. Jump on something.'
          ];
        },
        hints: [
          {
            moonwobble: 'That’s my auntie’s street! It used to be further down.',
            moonbeep: 'I have counted the new windows. Thirty-nine. One of them waved.'
          },
          {
            moonwobble: 'Three of them came out to look. It’s polite to say hello to each one. They live on different floors.',
            moonbeep: 'Beep means hello. They know that already. Go and stand near each of the three.'
          },
          {
            moonwobble:
              'One stands on the pink and green top floor, one in the middle at the back, one at the bottom in front. Go and stand beside each of them.',
            moonbeep:
              'Three neighbours on three roofs: one near the top, one in the middle, one at the bottom. Jump down floor by floor and stand beside each.'
          }
        ]
      }
    ],
    chat: {
      moontock: [
        'That bright thing in the corner is not the sun. It has a switch. I am not allowed to touch the switch.',
        'Somebody left a lander here with the meter running. The fine is now larger than the moon.',
        'On the moon you fall slowly. It gives you time to think about why you jumped.'
      ],
      moonsprout: [
        'I planted a bean outside. It came up, looked round and went back down.',
        'The crystals out west grow one millimetre in a thousand years. I still water them. It is good for morale.',
        'Weeds don’t grow on the moon. It’s the only thing I miss.'
      ],
      moonbolt: [
        'Somebody hit a golf ball up here once. With no air it went for miles. It came back on Thursday.',
        'That broken satellite was built to last ten years. It lasted ten years and one afternoon.',
        'I tightened every bolt on the base. Then I found one in my pocket. I am saying nothing.'
      ],
      moondusk: [
        'The big blue planet never rises and never sets here. It just hangs there and turns, like somebody showing off a new coat.',
        'Sound can’t cross empty space. But it goes through rock beautifully. Put your ear on the floor some time.',
        'That sun is forty watts. I have written to the elves. They said it was the brightest one that fitted.'
      ],
      moonbeep: [
        'I told a joke by radio. It takes a second and a half to reach home. Then nobody laughed, and that took a second and a half too.',
        'I can do music. Beep. Boop. That was the album.',
        'Error. Only joking. I like saying error. Everybody sits up.'
      ],
      moonwobble: [
        'My auntie says never talk to people from upstairs. I didn’t know I was from downstairs.',
        'I tried the golf hole. It’s a good hat.',
        'You walk so loudly! It’s nice. I always know when somebody is home.'
      ],
      moonrind: [
        'I licked the grey rock by the lander. Report: rock. I licked it again to be sure.',
        'The golf ball is not cheese either. That was a sad afternoon.',
        'If the moon were cheese, those craters would be the good bits.'
      ]
    },
    banter: [
      [
        ['moontock', 'Inspector, is it cheese yet?'],
        ['moonrind', 'Give it time, Captain.']
      ],
      [
        ['moonbeep', 'Beep.'],
        ['moondusk', 'So true.'],
        ['moonbeep', 'It was a question.']
      ],
      [
        ['moonrind', 'Do you have a permit for that flag?'],
        ['moontock', 'It’s a very small flag.'],
        ['moonrind', 'It’s a very small permit.']
      ],
      [
        ['moondusk', 'I have found a new star.'],
        ['moonbeep', 'That is my charging light.'],
        ['moondusk', 'It’s a lovely one.']
      ]
    ],
    again: [-30, -0.1, 42],
    far: q => (q.up > 0.5 && Math.hypot(RUN.p.x - T[0], RUN.p.z - T[2]) < 11 ? 3.5 : 0),
    begin(q) {
      q.later = null;
      q.up = q.did('answer') ? 1 : 0;
      q.ans = 0;
      q.rings = [];
      q.ringN = 0;
      q.turnV = {};
      q.next = NOW + 5;
      q.playT = null;
      q.jumpT = -99;
      q.hop = [0, 0, 0];
      q.hit = null;
      q.was = { air: 0, v: 0, j: 0 };
      q.beat = 0;
      q.shake = 0;
      q.turnT = undefined;
      q.swing = (k, to) => {
        let v = q.turnV[k];
        if (v === undefined) v = q.turnV[k] = to;
        return (q.turnV[k] = v + wrapA(to - v) * Math.min(1, (q.dt || 0) * 7));
      };
      fence(q, Object.keys(EARS));
      if (q.up) fence(q, ['town']);
    },
    restart(q) {
      this.begin(q);
      if (RUN.p.distanceTo(PV.set(...T)) < 22) RUN.p.y = Math.max(-0.05, RUN.w.floor(RUN.p.x, RUN.p.z, 1, true));
    },
    frame(q, dt) {
      /* the last neighbour finishes speaking first */ if (q.later && NOW > q.later[0]) {
        q.tell(q.later[1]);
        q.later = null;
      }
      const did = k => q.did(k),
        step = q.step && q.step.id,
        p = RUN.p,
        on = q.aboard === 'town',
        dT = Math.hypot(p.x - T[0], p.z - T[2]);
      // up it comes
      if (did('answer') && q.up < 1) {
        const u = (q.u0 = Math.min(1, (q.u0 || 0) + dt / 8));
        q.up = ease(u);
        q.shake = 1;
        if (Math.random() < dt * 40) {
          const a = Math.random() * 6.28;
          q.puff(T[0] + Math.sin(a) * 11.4, 0.3, T[2] + Math.cos(a) * 11.4, 5, ['#c0c6d4', '#eef2fb', '#8d94aa'], 150);
        }
        const b = B.beast;
        if (b && RUN.legs && !b.fly && Math.hypot(b.x - T[0], b.z - T[2]) < 18) {
          fence(q, ['town']);
          RUN.haul && RUN.haul();
        }
        if (u >= 1) {
          q.shake = 0;
          fence(q, ['town']);
          SND.thud();
          q.hop = [NOW, NOW + 0.2, NOW + 0.4];
        }
      }
      if (!did('answer')) q.u0 = 0;
      // the knock: rings over the ground, louder nearer to it
      if (!did('answer')) {
        const wait = step === 'answer' && (q.ans > 0 || NOW - q.jumpT < 5) && NOW - q.jumpT < 25;
        if (q.playT == null && NOW > q.next && !wait) {
          q.playT = NOW;
          q.playN = 0;
        }
        if (q.playT != null) {
          while (q.playN < 4 && NOW - q.playT >= WHEN[q.playN]) {
            const b = PAT[q.playN],
              clear = did('ears');
            ringOut(q, clear ? b : 0, clear ? 1 : 0.8);
            thump(clear ? b : 0, Math.max(0.05, loud(T)) * 0.8);
            q.lamp = [NOW, q.playN];
            q.playN++;
          }
          if (NOW - q.playT > 4) {
            q.playT = null;
            q.next = NOW + (step === 'where' ? 3.4 : 4.2);
          }
        }
      }
      // the three ears: the lamp on a dish that hears it blinks in time, a deaf one only flickers
      if (did('where'))
        for (const k in EARS) {
          const e = EARS[k],
            ok = right(q, k) || did('ears'),
            a = q.turnV[k] || 0,
            l = q.lamp && NOW - q.lamp[0] < 0.34,
            x = [e[0] + Math.sin(a) * 1.5, 4.9, e[2] + Math.cos(a) * 1.5];
          if (ok ? l : Math.random() < 0.12)
            q.beam([x[0], x[1] - 0.35, x[2]], [x[0], x[1] + 0.35, x[2]], ok ? (PAT[q.lamp[1]] ? 1.1 : 0.7) : 0.35);
          if (!ok && step === 'ears' && Math.hypot(p.x - e[0], p.z - e[2]) < 13 && NOW > (q.crackT || 0)) {
            q.crackT = NOW + 0.7;
            crackle(0.35);
          }
        }
      // the board by the crater
      if (did('ears'))
        SOCK.forEach((s, i) => {
          const big = PAT[i] ? 1.5 : 0.72;
          if (did('answer') || q.ans > i || (q.lamp && q.lamp[1] === i && NOW - q.lamp[0] < 0.5)) lit(q, s, big, 0.3);
        });
      // boots: one jump is a little knock, two a big one
      const w = q.was,
        landed = w.air > 0.1 && !RUN.air && on;
      if (RUN.air) {
        w.j = Math.max(w.j, RUN.jumps);
        w.v = Math.min(w.v, RUN.v.y);
      }
      if (landed) {
        const x = p.x - T[0],
          z = p.z - T[2],
          y = p.y - (T[1] - (TALL - 0.1) * (1 - q.up)),
          big = w.j > 1 ? 1 : 0;
        q.jumpT = NOW;
        let pad = null;
        for (const d of PADS) if (Math.hypot(x - d[0], z - d[2]) < 1.35 && Math.abs(y - d[1]) < 0.7) pad = d;
        if (step === 'answer' && w.j > 0) {
          ringOut(q, big, 0.7);
          thump(big, 1);
          q.playT = null;
          q.next = NOW + 7;
          q.hit = { x: 0, y: TALL + 0.1, z: 0, t: NOW, s: big ? 3 : 1.6 };
          if (PAT[q.ans] === big) {
            q.ans++;
            q.T = Math.min(q.T, 60);
            SND.step(q.ans);
          } else {
            const n = q.ans;
            q.ans = big ? 0 : 2;
            SND.nope();
            if (NOW - (q.saidT || -99) > 6) {
              q.saidT = NOW;
              q.tell(
                [
                  '“Pardon?” says the floor. That was not quite how it goes. Little, little, BIG, little. Take your time.',
                  'Close. They are waiting politely. One jump is little, a double jump is big.',
                  'Somebody down there coughed. Start again: little, little, BIG, little.'
                ][(q.saidN = (q.saidN ?? -1) + 1) % 3]
              );
            }
          }
        } else if (q.up >= 1) {
          if (pad) {
            play(q, pad);
            if (w.v < -7) {
              RUN.v.y = Math.min(11, -w.v * 0.62);
              RUN.air = 0.2;
              RUN.jumps = 1;
            }
          } else if (y > TALL - 0.5) {
            thump(1, 0.8);
            q.hit = { x, y: TALL + 0.1, z, t: NOW, s: 2.2 };
            q.hop = q.hop.map((_, i) => NOW + i * 0.08);
            ringOut(q, 1, 0.5);
          }
        }
      }
      if (!RUN.air) {
        w.j = 0;
        w.v = 0;
      }
      w.air = RUN.air;
      // the first time he stands on the plate to answer, the view turns to the board once
      if (step === 'answer' && on && !(q.turnT <= 0)) {
        q.turnT = (q.turnT ?? 2.6) - dt;
        if (!RUN.looks.size && NOW - (RUN.lookT || -9) > 0.8 && RUN.sp < 1)
          RUN.yaw += wrapA(way(POST, T) - RUN.yaw) * (1 - Math.exp(-dt * 2));
      }
      // the band: quiet when he is far away, and it waits for his drums
      if (did('door') && q.up >= 1 && dT < 34 && !RUN.lift) {
        const v = 0.05 * (1 - dT / 40);
        if (NOW > (q.beatT || 0)) {
          q.beatT = Math.max(NOW - 0.1, q.beatT || 0) + 0.27;
          const b = q.beat++ % 16;
          if ([0, 3, 8, 10].includes(b)) DRUM.k(v, 0);
          if (b % 8 === 4) DRUM.s(v * 0.7, 0);
          if (b % 2 === 0) DRUM.h(v * 0.5, 0);
          if (b % 4 === 0) {
            q.hop[(b / 4) % 3] = NOW;
            SND.tone(hz([40, 40, 45, 42][Math.floor(q.beat / 16) % 4]), 0.5, 'triangle', v * 1.4);
          }
        }
      }
      if (did('door') && q.up >= 1 && q.gears(20)) {
        const c = [T[0], TALL + 5.5, T[2]];
        for (let i = 0; i < 3; i++) {
          const a = NOW * 0.5 + i * 2.094,
            r = 26 + Math.sin(NOW * 0.7 + i) * 7;
          q.beam(c, [T[0] + Math.sin(a) * r, 0.1, T[2] + Math.cos(a) * r], 0.34);
        }
      }
      if (q.gears(12) && q.lamp && NOW - q.lamp[0] < 0.05) q.tap = NOW;
      if (q.gears(12) && did('door') && q.beat % 4 === 1) q.tap = Math.max(q.tap || 0, NOW - 0.02);
    }
  };
  function ringOut(q, big, k) {
    q.rings[q.ringN++ % 3] = { t: NOW, r: (big ? 58 : 34) * k, big };
  }
  function play(q, d) {
    const f = VOICE.glass;
    f(hz(d[3]), 0.16, 0, 0.3);
    f(hz(d[3] + 12), 0.06, 0.02, 0.2);
    thump(0, 0.35);
    q.hit = { x: d[0], y: d[1], z: d[2], t: NOW };
    const n = PADS.indexOf(d);
    q.hop[n % 3] = NOW;
    buzz(12);
    q.puff(T[0] + d[0], T[1] + d[1] + 0.6, T[2] + d[2], 8, ['#ffffff', '#8df0c4', '#ffb3dc'], 140);
  }
  // the rover has two maps of what is in its way, one for the dome shut and one for it open. These things go on both
  function fence(q, L) {
    const m = RUN.maps,
      H = RUN.high;
    if (!H) return;
    q.frameNow = 0;
    for (const h of m ? [m.all, m.shut] : [H]) {
      RUN.high = h;
      for (const k of L) {
        const c = q.P[k];
        if (c) {
          if (k === 'town') c.M.setPosition(T[0], T[1], T[2]);
          q.block(k);
        }
      }
    }
    RUN.high = H;
  }
})();
