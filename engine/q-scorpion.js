/* ===== the pyramid: the desert it stands in, and the secret under the sand ===== */
AREA.scorpion = (() => {
  const near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w); // 1 inside a circle, gliding to 0 outside it
  // dunes all along the rim, none in the middle, and none where people land, drive or sail
  const height = (x, z) => {
    const d = Math.max(Math.abs(x), Math.abs(z + 2)),
      out = ease((d - 47) / 18),
      n = 3.4 + 2.2 * Math.sin(x * 0.13 + 1.3) * Math.cos(z * 0.11 + 0.4) + 1.2 * Math.sin((x + z) * 0.19),
      rim = ease((Math.max(Math.abs(x), Math.abs(z)) - 67) / 6),
      flat = Math.max(
        near(x, z, 28, 50, 13, 8),
        near(x, z, 54, 46, 16, 7),
        near(x, z, -40, 24, 10, 8),
        near(x, z, -40, 46, 8, 8),
        near(x, z, 4, 62, 8, 7),
        near(x, z, 47, -14, 14, 7),
        near(x, z, 45, -47, 15, 6),
        near(x, z, -46, -8, 14, 7),
        near(x, z, 0, -56, 9, 5),
        near(x, z, -56, 54, 7, 6),
        near(x, z, -26, 66, 6, 5)
      );
    return lerp(out * n * (1 - flat), 1.5, rim);
  };
  const SAND = ['#e6c07a', '#e3bb73', '#dfb66d', '#e9c581'],
    block = (g, x, y, z, w, h, d, c, st) => {
      g.color(c).box(x, y, z, w, h, d);
      if (st)
        for (let i = -(w - 2) / 2; i <= (w - 2) / 2 + 0.1; i += 2)
          for (let j = -(d - 2) / 2; j <= (d - 2) / 2 + 0.1; j += 2) g.cyl(x + i, y + h, z + j, 0.5, 0.5, 0.28, 8);
      return g;
    };
  const palm = (g, k = 1) => {
    for (let i = 0; i < 5; i++)
      g.color(i % 2 ? '#8a5a33' : '#7a4a26').cyl(i * 0.22, i * 1.7 * k, 0, 0.85 - i * 0.08, 0.62 - i * 0.06, 1.75 * k, 8);
    inside(g, [T3(1.1, 8.4 * k, 0)], () => {
      g.color('green');
      for (let i = 0; i < 7; i++)
        inside(g, [RY(i * 0.8976)], () =>
          g.solid(
            [
              [0.2, 0.3, -0.4],
              [0.2, 0.3, 0.4],
              [2.8, 1.2, -1],
              [2.8, 1.2, 1],
              [5.4, -0.9, 0],
              [2.7, 0.8, 0]
            ],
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
      g.color('brown').ball(0.5, -0.1, 0.5, 0.38, 6).ball(-0.5, -0.1, 0.2, 0.38, 6);
    });
  };
  return {
    hills: true,
    lines: 0.4,
    sky: ['#3f48a8', '#ffb070', 0, 0],
    fog: '#f0aa78',
    near: 60,
    far: 175,
    bench: { sky: ['#1d3f93', '#e8a06a', 0.16], fog: '#8d7486', mat: '#f0dcb4', shadow: [0.28, 0.16, 0.08] },
    // eight cogs out here. The order never changes, because saved games count them
    cogs: [
      [-46, 13.4, -9.4],
      [47, 2.5, -14],
      [0, 12.4, -56],
      [45, 1.9, -47],
      [-56, 7.6, 54],
      [-8.6, 8.4, 66],
      [30.6, 6.3, -33],
      [66, 5.4, 8]
    ],
    clues: {
      0: 'The cog on the big stone king: his own collar and shoulder are steps. Start on the low block behind him.',
      2: 'The cog on the stone arch: a ramp of fallen rock leads up one side of it. Walk up, then across.',
      3: 'The cog in the maze: keep one hand on the wall. It works for mazes, and for finding the kitchen at night.',
      5: 'The cog on my brush: it is lying in the sand like a bridge. Walk up the handle.',
      6: 'The cog on the camel sits between the humps. Get up on the hay beside it, then double jump. The camel does not mind.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) =>
          y < 0.05 ? SAND[Math.abs(Math.round(x * 7.3 + z * 3.1)) % 4] : s > 0.06 ? '#cf9c56' : y > 3 ? '#f2d194' : '#e6bd74',
        { n: 28 }
      );
      // wind lines in the flat sand, and the drawing office's survey string from the days of the first dig
      g.edge = hex('#c99a52');
      let q = 5;
      const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 130; i++) {
        const x = r() * 124 - 62,
          z = r() * 124 - 62,
          w = 1.6 + r() * 3;
        if (L.h(x, z) > -0.05 || L.h(x + w, z) > -0.05 || L.h(x - w, z) > -0.05) continue;
        for (let k = 0; k < 4; k++)
          g.line(
            [x - w + (k * w) / 2, -0.07, z + Math.sin(k * 1.4 + i) * 0.4],
            [x - w + ((k + 1) * w) / 2, -0.07, z + Math.sin(k * 1.4 + 1.4 + i) * 0.4]
          );
      }
      g.edge = null;
    },
    things(L) {
      const S = 'stone',
        T = '#d6a55c',
        D = '#a87b40';
      // a stone king, up to his collar in sand
      L.put(-46, -8, g => {
        block(g, 0, -0.4, 0, 18, 2.4, 11, S, 0);
        block(g, 0, 2, -0.4, 12, 1.7, 8.4, T, 1);
        block(g, 0, 3.7, -0.6, 6, 1.6, 6, S);
        g.color(T).box(0, 5.2, -0.4, 6.4, 7, 6);
        g.color('blue');
        for (const s of [-1, 1]) {
          g.box(s * 4.2, 3.7, -0.8, 2, 7, 5);
          g.color('gold')
            .box(s * 4.2, 5.4, -0.8, 2.08, 0.7, 5.08)
            .box(s * 4.2, 7.6, -0.8, 2.08, 0.7, 5.08);
          g.color('blue');
        }
        g.box(0, 12.2, -0.5, 8, 0.5, 6.6);
        g.color('gold').box(0, 11.2, 2.7, 6.5, 1, 0.3);
        g.color('dark').box(-1.5, 9, 2.62, 1.5, 0.5, 0.1).box(1.5, 9, 2.62, 1.5, 0.5, 0.1).box(0, 6.4, 2.62, 1.8, 0.3, 0.1);
        g.color(T).box(0, 7.3, 2.8, 1, 1.9, 0.8);
        g.color('blue').cyl(0, 3.2, 2.6, 0.5, 0.42, 2.2, 8);
        block(g, 4, -0.4, -8, 4, 2.4, 4, D, 1);
        block(g, 0, -0.4, -8, 4, 4.3, 4, S, 1);
        block(g, -4, -0.4, -8, 4, 6.2, 4, T, 1);
        block(g, -4.2, 5.8, -5, 3, 2, 3.4, D);
        block(g, -1, 7.8, -5, 3.6, 2, 3.4, S);
        block(g, 2.4, 9.8, -5, 3.4, 1.2, 3.4, T);
      });
      // the oasis
      L.put(47, -14, g => {
        g.color('#19a3a3').cyl(0, -0.3, 0, 11, 11, 0.34, 28);
        g.edge = [0.8, 0.95, 1];
        for (const r of [5, 8])
          for (let i = 0; i < 16; i++) {
            const a = i * 0.3927,
              b = a + 0.25;
            g.line([Math.cos(a) * r, 0.07, Math.sin(a) * r], [Math.cos(b) * r, 0.07, Math.sin(b) * r]);
          }
        g.edge = null;
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * 6.283;
          if (i % 6 === 2) continue;
          g.color(i % 3 ? '#b98746' : '#8c97a6').box(
            Math.cos(a) * 11.4,
            -0.3,
            Math.sin(a) * 11.4,
            2.2 + (i % 3) * 0.4,
            0.75 + (i % 2) * 0.3,
            1.8
          );
        }
        g.color('#3aa84a').cyl(0, 0, 0, 3.6, 3, 0.55, 14);
        g.color(SAND[0]).cyl(0, 0.55, 0, 2.4, 2.2, 0.2, 12);
      });
      for (const [x, z, r, k] of [
        [58, -22, 0.4, 1],
        [57, -5, 2.6, 0.85],
        [36, -23, 4.4, 0.9]
      ])
        L.put(x, z, g => palm(g, k), { r });
      // two stacks of sandstone with a bridge the wind left over
      L.put(0, -56, g => {
        const w = (x, W, D, H, c, y = -0.4) =>
          g.color(c).solid(
            [
              [x - W, y, -D],
              [x + W, y, -D],
              [x + W, y, D],
              [x - W, y, D],
              [x - W * 0.8, H, -D * 0.82],
              [x + W * 0.8, H, -D * 0.82],
              [x + W * 0.8, H, D * 0.82],
              [x - W * 0.8, H, D * 0.82]
            ],
            SIX
          );
        w(-14, 6, 5.4, 4.6, '#c98d4e');
        w(-14, 5, 4.6, 10, '#d9a062', 4.4);
        w(14, 6, 5.4, 5.6, '#d9a062');
        w(14, 5, 4.6, 10, '#c98d4e', 5.4);
        g.color('#e0ac6c').box(0, 9.2, 0, 21, 1.4, 4.6);
        g.color('#c98d4e').box(0, 8.4, 0, 14, 0.9, 3.6);
        const a = -44 - 0,
          R0 = -18.6;
        g.color('#cf9854').solid(
          [
            [a + 6, -0.5, -3.4],
            [R0, -0.5, -3.4],
            [R0, -0.5, 3.4],
            [a + 6, -0.5, 3.4],
            [a + 6, -0.35, -3.4],
            [R0, 9.9, -2.6],
            [R0, 9.9, 2.6],
            [a + 6, -0.35, 3.4]
          ],
          SIX
        );
      });
      // the mud-brick maze: one way in, one cog in the middle, walls too high to jump
      L.put(45, -47, g => {
        const W = (x0, z0, x1, z1) =>
          g
            .color((x0 + z1) % 4 ? '#c08a4a' : '#b57f42')
            .box((x0 + x1) / 2, -0.4, (z0 + z1) / 2, Math.abs(x1 - x0) + 1.2, 4.9, Math.abs(z1 - z0) + 1.2);
        W(-12, -12, 12, -12);
        W(-12, -12, -12, 12);
        W(12, -12, 12, 12);
        W(-12, 12, -4, 12);
        W(0, 12, 12, 12);
        W(-8, -8, 8, -8);
        W(8, -8, 8, 8);
        W(-8, 8, 8, 8);
        W(-8, -8, -8, 3.6);
        W(-4, -4, 4, -4);
        W(-4, -4, -4, 4);
        W(-4, 4, 4, 4);
        W(4, 0, 4, 4);
        W(-12, 8, -8, 8);
      });
      // the scaffold over the old dig, with a plank up to it
      L.put(-56, 54, g => {
        g.color('brown');
        for (const x of [-3.4, 3.4]) for (const z of [-3.4, 3.4]) g.box(x, -0.4, z, 0.7, 6, 0.7);
        g.color('#a9713c').box(0, 5.1, 0, 8, 0.5, 8);
        inside(g, [T3(12.6, 2.55, 0), RZ(-Math.atan2(5.5, 17.5))], () => {
          g.color('#b98746').box(0, -0.25, 0, 18.4, 0.5, 3);
          g.edge = hex('#6b4a28');
          for (let i = -8; i < 9; i += 2) g.line([i, 0.27, -1.5], [i, 0.27, 1.5]);
          g.edge = null;
        });
        g.color('red').box(-3.4, 5.6, 3.4, 0.3, 3, 0.3);
        g.solid(
          [
            [-3.3, 7.2, 3.4],
            [-1, 7.7, 3.4],
            [-3.3, 8.4, 3.4],
            [-3.3, 7.2, 3.5],
            [-1, 7.7, 3.5],
            [-3.3, 8.4, 3.5]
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
      // Juniper's dusting brush: this is still a tray on a workbench, whatever the sand says
      L.put(
        -26,
        66,
        g => {
          g.color('#f4f7fb').box(-5, -0.4, 0, 6, 1.7, 5.4);
          g.edge = [0.6, 0.55, 0.5];
          for (let i = -2.4; i < 2.6; i += 0.4) g.line([-8, 1.32, i], [-2, 1.32, i]);
          g.edge = null;
          g.color('gold').box(-0.8, -0.4, 0, 2.6, 2.3, 5);
          inside(g, [T3(9.3, 3.7, 0), RZ(Math.atan2(4.4, 18))], () => {
            g.color('red').box(0, -0.7, 0, 18.6, 1.4, 2.8);
            g.color('white').box(3, -0.72, 0, 2, 1.45, 2.84);
          });
          g.color('#b98746').box(17.4, -0.4, 0, 2.4, 6, 3);
        },
        { y: -0.1 }
      );
      // a camel. It came with the tent
      L.put(30, -33, g => {
        const c = '#c98b4e';
        g.color(c);
        for (const x of [-2.4, 2.4]) for (const z of [-1, 1]) g.box(x, -0.3, z, 0.9, 3, 0.9);
        g.box(0, 2.6, 0, 7, 2, 3);
        g.color('red').box(0.2, 4.6, 0, 2.4, 0.2, 3.1);
        g.color(c).cyl(-2, 4.5, 0, 1.4, 0.5, 1.5, 8).cyl(2.4, 4.5, 0, 1.4, 0.5, 1.5, 8);
        g.box(4.2, 3.2, 0, 1.2, 4, 1.2).box(5, 6.9, 0, 2.6, 1.3, 1.4);
        g.color('dark').ball(5.4, 7.7, 0.7, 0.16, 6).ball(5.4, 7.7, -0.7, 0.16, 6).box(6.2, 7.1, 0, 0.3, 0.3, 1.42);
        g.color(c).box(3.9, 8.1, 0.5, 0.3, 0.6, 0.3).box(3.9, 8.1, -0.5, 0.3, 0.6, 0.3);
        g.color('#e9c86a').cyl(-1.2, -0.3, 4.4, 1.9, 1.9, 1.9, 12).cyl(2.8, -0.3, 5, 1.6, 1.6, 1.3, 12);
      });
      // odds and ends that make a place of it
      for (const [x, z, r, s] of [
        [-30, -44, 0.3, 1],
        [-26, -40, 1.2, 0.7],
        [22, -40, 0.8, 1],
        [-60, -36, 2, 1.3],
        [62, 26, 0.2, 1.2],
        [-62, 10, 1, 1.1],
        [18, 68, 0.4, 0.8]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('tan').solid(
              [
                [-1.8, -0.5, -1.5],
                [1.5, -0.5, -1.8],
                [2, -0.5, 1.2],
                [-1.3, -0.5, 1.8],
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
      for (const [x, z] of [
        [-33, -20],
        [33, 12],
        [-22, 58],
        [62, -52],
        [-60, -58]
      ])
        L.put(x, z, g => {
          g.color('green').cyl(0, -0.2, 0, 0.55, 0.5, 3.4, 8).ball(0, 3.2, 0, 0.5, 8);
          for (const s of [-1, 1]) {
            g.box(s * 0.9, 1 + s * 0.3, 0, 1.1, 0.5, 0.5).cyl(s * 1.3, 1 + s * 0.3, 0, 0.34, 0.3, 1.5, 7);
          }
          g.color('red').ball(0, 3.75, 0, 0.22, 6);
        });
      // three broken columns and one that lies down
      L.put(-44, -48, g => {
        for (const [x, h] of [
          [-5, 7],
          [0, 4.4],
          [5, 8.6]
        ]) {
          g.color(S).box(x, -0.4, 0, 3, 0.9, 3);
          g.color(T).cyl(x, 0.5, 0, 1.15, 1, h, 12);
          if (h > 6) g.color('gold').box(x, h + 0.5, 0, 2.8, 0.6, 2.8);
        }
        inside(g, [T3(2, 0.75, 6), RZ(Math.PI / 2)], () => g.color(T).cyl(0, -5, 0, 1.15, 1, 10, 12));
      });
      // the frame the sun disc hangs over: from here the light starts
      L.put(-40, 24, g => {
        block(g, 0, -0.4, 0, 5, 0.9, 5, S);
        g.color('gold').box(-2, 0.5, 0, 0.5, 2.2, 0.5).box(2, 0.5, 0, 0.5, 2.2, 0.5);
        g.color('blue').box(0, 0.5, 0, 3.6, 0.35, 1.2);
      });
    }
  };
})();

QUESTS.scorpion = (() => {
  // where the light goes: the lens on its stand, three mirrors, the capstone, and then down onto the plate
  const LENS = [-40, 2.6, 24],
    M = { m1: [-40, -0.1, 46], m2: [4, -0.1, 62], m3: [44, -0.1, 20] },
    CAP = [0, 21.4, -6],
    PLATE = [28, -0.1, 50],
    DOCK = [54, -0.1, 46],
    N = 8,
    eye = a => [a[0], 3.1, a[2]];
  const next = { m1: eye(M.m2), m2: eye(M.m3), m3: CAP },
    from = { m1: LENS, m2: eye(M.m1), m3: eye(M.m2) },
    goal = { m1: 5, m2: 2, m3: 6 };
  const way = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]),
    out = (k, n) => way(M[k], next[k]) + ((n - goal[k]) * Math.PI * 2) / N; // which way mirror k sends the light when it is turned to n
  // half way between where it comes from and where it goes, as a real mirror has to stand
  const face = (k, n) => {
    const i = way(M[k], from[k]),
      o = out(k, n);
    return i + wrapA(o - i) / 2;
  };
  const L = {}; // how far each beam gets. Asked again now and then, not in every picture
  const reach = (k, a, d) => {
    const c = L[k];
    if (c && NOW - c.t < 0.25 && c.s === d.join()) return c.l;
    const v = V3(...d).normalize(),
      l = Math.min(80, RUN.w.ray(V3(...a).addScaledVector(v, 1.7), v, 80, 0, false) + 1.7);
    L[k] = { t: NOW, s: d.join(), l };
    return l;
  };
  // the boat goes once round the pyramid and back to where it came from, a little higher over the back
  const TRIP = 46,
    path = k => {
      const a = way([0, 0, 4], DOCK) - k * Math.PI * 2,
        u = Math.min(1, Math.min(k, 1 - k) * 7),
        r0 = Math.hypot(DOCK[0], DOCK[2] - 4),
        e = ease(u),
        r = lerp(r0, 37, e);
      return [Math.sin(a) * r, lerp(DOCK[1], 13 + 5 * Math.sin(k * Math.PI), e), 4 + Math.cos(a) * r];
    };
  const boat = g => {
    const W = '#a9713c',
      w = '#c08a4a'; // reed bundles bent up at both ends, a cabin, a mast
    g.color(W).solid(
      [
        [-2, 0, -6],
        [2, 0, -6],
        [2, 0, 6],
        [-2, 0, 6],
        [-3.2, 1.2, -7],
        [3.2, 1.2, -7],
        [3.2, 1.2, 7],
        [-3.2, 1.2, 7]
      ],
      SIX
    );
    for (const s of [-1, 1]) {
      g.color(w)
        .box(s * 3.05, 1.2, 1.4, 0.4, 1, 11.2)
        .box(s * 3.05, 1.2, -6.2, 0.4, 1, 1.6);
      g.color('gold').box(s * 3.05, 2.2, 1.4, 0.5, 0.2, 11.2);
      const e = s > 0 ? SIX : flip(SIX);
      g.color(W).solid(
        [
          [-2.4, 0.4, s * 6.4],
          [2.4, 0.4, s * 6.4],
          [0.5, 2.6, s * 11],
          [-0.5, 2.6, s * 11],
          [-3.2, 1.6, s * 6.9],
          [3.2, 1.6, s * 6.9],
          [0.5, 5.4, s * 11.6],
          [-0.5, 5.4, s * 11.6]
        ].map(v => v),
        s > 0
          ? [
              [0, 1, 2, 3],
              [7, 6, 5, 4],
              [3, 2, 6, 7],
              [1, 0, 4, 5],
              [2, 1, 5, 6],
              [0, 3, 7, 4]
            ]
          : flip([
              [0, 1, 2, 3],
              [7, 6, 5, 4],
              [3, 2, 6, 7],
              [1, 0, 4, 5],
              [2, 1, 5, 6],
              [0, 3, 7, 4]
            ])
      );
      g.color('gold').ball(0, 5.9, s * 11.4, 0.8, 10);
    }
    g.color('white').box(0, 1.2, -4.6, 3.4, 2.3, 2.6);
    g.color('blue').box(0, 3.5, -4.6, 4, 0.35, 3.2);
    g.color('dark').box(0, 1.2, -3.25, 1.1, 1.7, 0.1);
    g.color('brown').cyl(0, 1.2, 0.8, 0.22, 0.18, 9.4, 8);
    g.color('gold').ball(0, 10.8, 0.8, 0.4, 8);
  };
  return {
    name: 'The sun boat',
    lock: 'Something under this sand is not on any drawing.',
    nudge:
      'Four small rings under your name. That means the archive knows something about this place that is not on my drawing. Ask around.',
    trophy(g) {
      inside(g, [T3(0, 0.28, 0), new THREE.Matrix4().makeScale(0.155, 0.155, 0.155), RY(Math.PI / 2)], () => {
        boat(g);
        g.color('red').solid(
          [
            [-3, 3.6, 0.9],
            [3, 3.6, 0.9],
            [3.4, 9.6, 0.9],
            [-3.4, 9.6, 0.9],
            [-3, 3.6, 1.1],
            [3, 3.6, 1.1],
            [3.4, 9.6, 1.1],
            [-3.4, 9.6, 1.1]
          ],
          SIX
        );
        g.color('gold').ball(0, 6.6, 1.1, 1.3, 12);
      });
      g.color('#e8c27c').cyl(0, 0, 0, 1.05, 0.8, 0.36, 14);
    },
    gears: {
      why: '20 gold cogs came off the winding gear of something very old. Hang them back on the frame by the east dune, and it might remember what it was for.',
      // the frame: four rows of five, in the order he finds them
      rack: i => [61.1, 1.7 + Math.floor(i / 5) * 1.75, 41.4 + (i % 5) * 1.75, Math.PI / 2, 0.72],
      marks: [
        [
          5,
          'Five cogs on the winding frame, and something clicked under the sand. The mirrors have little gold pointers now. They show where the light wants to go.'
        ],
        [12, 'Twelve cogs. The frame has started to turn by itself. I have checked, and nobody is pushing it.']
      ],
      all: q =>
        q.did('plate')
          ? 'All 20 cogs are back on the frame, and it runs like new. Go and look at the boat. That sail is real gold.'
          : 'All 20 cogs are back on the frame, and it runs like new. It is winding up something gold, somewhere under the sand.'
    },
    still(g) {
      // the frame for the cogs, and the gold ring that waits for a lens
      g.at(62, -0.1, 45);
      g.color('brown').box(0, 0, -5, 0.8, 9.6, 0.8).box(0, 0, 5, 0.8, 9.6, 0.8);
      g.color('#a9713c');
      for (let i = 0; i < 4; i++) g.box(0, 1.6 + i * 1.75, 0, 0.4, 0.4, 10);
      g.color('red').box(0, 9.6, 0, 1.2, 0.5, 11.2);
      g.color('dark').cyl(0, 0, -5, 0.9, 0.8, 0.5, 10).cyl(0, 0, 5, 0.9, 0.8, 0.5, 10);
      g.at(...LENS);
      g.color('gold');
      for (let i = 0; i < 12; i++) inside(g, [RZ(i * 0.5236), T3(0, 1.32, 0)], () => g.box(0, -0.12, 0, 0.74, 0.24, 0.4));
      g.at();
    },
    parts: {
      lens: {
        at: [0, 1.2, -12.9],
        mid: 0.9,
        draw(g) {
          inside(g, [T3(0, 1.1, 0), RX(Math.PI / 2)], () => {
            g.color('#bfe9ff').cyl(0, -0.12, 0, 0.95, 0.95, 0.24, 18);
            g.color('gold');
            for (let i = 0; i < 14; i++) inside(g, [RY(i * 0.4488)], () => g.box(1.02, -0.18, 0, 0.18, 0.36, 0.48));
          });
          g.color('brown').cyl(0, -0.55, 0, 0.14, 0.14, 0.7, 8);
        },
        pose(M4_, q, c) {
          if (q.did('lens')) M4_.multiply(T3(0, -1.1, 0));
        }
      },
      ...Object.fromEntries(
        Object.keys(M).map(k => [
          k,
          {
            at: M[k],
            states: N,
            start: { m1: 1, m2: 7, m3: 1 }[k],
            mid: 3,
            reach: 3.2,
            solid(g) {
              g.cyl(0, 0, 0, 1.3, 1.1, 1.1, 10);
              g.box(0, 1.1, 0, 0.5, 3.4, 0.5);
            },
            draw(g) {
              g.color('stone').cyl(0, 0, 0, 1.3, 1.1, 1.1, 12);
              g.color('gold').cyl(0, 1.1, 0, 0.5, 0.4, 0.5, 10);
              for (const s of [-1, 1]) g.box(s * 1.85, 1.5, 0, 0.3, 3.2, 0.4);
              g.box(0, 1.5, 0, 3.9, 0.3, 0.4);
              inside(g, [T3(0, 3.1, 0), RX(Math.PI / 2)], () => {
                g.color('#dff1ff').cyl(0, -0.1, 0, 1.6, 1.6, 0.2, 24);
                g.color('orange').cyl(0, -0.24, 0, 1.72, 1.72, 0.14, 24);
              });
            },
            pose(m, q, c) {
              const n = q.glideTurn(k, face(k, c.n));
              m.makeRotationY(n).setPosition(...M[k]);
            }
          }
        ])
      ),
      ...Object.fromEntries(
        Object.keys(M).map(k => [
          'p' + k[1],
          {
            at: M[k],
            hide: q => !q.gears(5),
            draw(g) {
              g.color('gold').box(0, 0.02, 2, 0.5, 0.12, 1.4);
              g.solid(
                [
                  [-0.7, 0.02, 2.6],
                  [0.7, 0.02, 2.6],
                  [0, 0.02, 3.8],
                  [-0.7, 0.16, 2.6],
                  [0.7, 0.16, 2.6],
                  [0, 0.16, 3.8]
                ],
                [
                  [0, 1, 2],
                  [3, 5, 4],
                  [0, 3, 4, 1],
                  [1, 4, 5, 2],
                  [2, 5, 3, 0]
                ]
              );
            },
            pose(m) {
              m.makeRotationY(way(M[k], next[k])).setPosition(...M[k]);
            }
          }
        ])
      ),
      plate: {
        at: PLATE,
        solid(g) {
          g.cyl(0, -0.6, 0, 6.6, 6.4, 0.95, 24);
        },
        draw(g) {
          g.color('stone').cyl(0, -0.6, 0, 6.6, 6.4, 0.95, 28);
          g.color('gold').cyl(0, 0.35, 0, 5.4, 5.4, 0.06, 28);
          g.color('dark').cyl(0, 0.41, 0, 4.8, 4.8, 0.04, 28);
          g.color('gold').box(0, 0.45, 0.2, 1.4, 0.06, 3).box(0, 0.45, -2, 0.5, 0.06, 1.6).box(0.6, 0.45, -2.9, 1.3, 0.06, 0.5);
          for (const s of [-1, 1]) {
            for (let i = 0; i < 3; i++) g.box(s * 1.5, 0.45, -0.6 + i * 0.9, 1.4, 0.06, 0.3);
            g.box(s * 1.4, 0.45, 2.2, 0.4, 0.06, 1.6).box(s * 1.9, 0.45, 3.1, 1.2, 0.06, 0.5);
          }
        },
        pose(m, q) {
          m.multiply(T3(0, -0.34 * q.glide('plate', q.did('plate') ? 1 : 0, 1.2), 0));
        }
      },
      boat: {
        at: DOCK,
        block: false,
        hide: q => q.glide('rise', q.did('plate') ? 1 : 0, 6) < 0.005,
        solid(g) {
          g.box(0, 0, 0, 6.4, 1.2, 14);
          for (const s of [-1, 1])
            g.box(s * 3.05, 1.2, 1.4, 0.4, 1, 11.2)
              .box(s * 3.05, 1.2, -6.2, 0.4, 1, 1.6)
              .box(0, 1.2, s * 8.6, 4, 2.2, 3.4);
          g.box(0, 1.2, -4.6, 3.4, 2.3, 2.6).box(0, 3.5, -4.6, 4, 0.35, 3.2).cyl(0, 1.2, 0.8, 0.3, 0.3, 9, 8);
          g.box(-3.9, 0, -4.8, 1.5, 0.6, 1.2);
        },
        draw(g) {
          boat(g);
          g.color('#b98746').box(-3.9, 0, -4.8, 1.5, 0.6, 1.2);
        },
        pose(m, q) {
          const k = q.trip || 0,
            a = path(k),
            b = path(Math.min(0.999, k + 0.004)),
            h = k ? way(a, b) : way(path(0), path(0.004)),
            r = q.glide('rise', q.did('plate') ? 1 : 0, 6);
          m.makeRotationY(h).setPosition(a[0], a[1] - 12 * (1 - r) + (k ? Math.sin(NOW * 1.6) * 0.1 : 0), a[2]);
          q.boatM = q.boatM || M4();
          q.boatM.copy(m);
        }
      },
      sail: {
        at: DOCK,
        hide: q => !q.P.boat || q.P.boat.off || q.gears(20),
        draw(g) {
          g.color('red').solid(
            [
              [-3, 5.4, 0.9],
              [3, 5.4, 0.9],
              [3.4, 9.6, 0.9],
              [-3.4, 9.6, 0.9],
              [-3, 5.4, 1.1],
              [3, 5.4, 1.1],
              [3.4, 9.6, 1.1],
              [-3.4, 9.6, 1.1]
            ],
            SIX
          );
          g.color('gold')
            .box(0, 9.5, 0.95, 7.4, 0.3, 0.3)
            .box(0, 5.3, 0.95, 6.6, 0.3, 0.3)
            .cyl(0, 7.6, 0.85, 0.01, 0.01, 0.01, 3);
          inside(g, [T3(0, 7.6, 0.82), RX(Math.PI / 2)], () => g.color('gold').cyl(0, 0, 0, 1.4, 1.4, 0.36, 18));
        },
        pose(m, q) {
          m.copy(q.boatM || m);
          unfurl(m, q);
        }
      },
      gold: {
        at: DOCK,
        hide: q => !q.P.boat || q.P.boat.off || !q.gears(20),
        draw(g) {
          g.color('gold').solid(
            [
              [-3, 5.4, 0.9],
              [3, 5.4, 0.9],
              [3.4, 9.6, 0.9],
              [-3.4, 9.6, 0.9],
              [-3, 5.4, 1.1],
              [3, 5.4, 1.1],
              [3.4, 9.6, 1.1],
              [-3.4, 9.6, 1.1]
            ],
            SIX
          );
          g.color('red').box(0, 9.5, 0.95, 7.4, 0.3, 0.3).box(0, 5.3, 0.95, 6.6, 0.3, 0.3);
          inside(g, [T3(0, 7.6, 0.82), RX(Math.PI / 2)], () => {
            g.color('red').cyl(0, 0, 0, 1.4, 1.4, 0.36, 18);
            for (let i = 0; i < 8; i++) inside(g, [RY(i * 0.785)], () => g.box(2, 0, 0, 0.8, 0.36, 0.3));
          });
        },
        pose(m, q) {
          m.copy(q.boatM || m);
          unfurl(m, q);
        }
      }
    },
    steps: [
      {
        id: 'lens',
        kind: 'carry',
        part: 'lens',
        to: LENS,
        r: 4.4,
        up: 6,
        lift: 'Lift lens',
        label: 'Fit lens',
        who: ['quill', 'mummy'],
        took: 'That is a lens, and a good one. Somebody ground it by hand. There is an empty gold ring out in the desert, near the stone king, about that size.',
        say: 'It fits. The low sun goes straight in, and a very old mirror just woke up.',
        hints: [
          {
            quill: 'I have mislaid my reading glass. I was looking at the back wall of the tomb when the lamp went out.',
            mummy: 'Somebody left a round glass thing in my tomb, by the back wall. I have filled in a form.'
          },
          {
            quill: 'It is not really a reading glass. I found it here. It belongs in a gold ring, out west in the sand.',
            mummy: 'The glass belongs in the gold ring outside. West side. I only do nights, so I have never seen it lit.'
          },
          {
            quill:
              'Go into the tomb, all the way to the back. Lift the lens, carry it out, and fit it in the gold ring in front of the big stone face.',
            mummy:
              'Back wall of the tomb. Lift the glass. Carry it to the gold ring in the sand. As you come out, that is on your right. Sign here.'
          }
        ]
      },
      {
        id: 'light',
        kind: 'turn',
        goal,
        label: 'Turn it',
        hold: 0.9,
        who: ['dot', 'jack'],
        turned: q => {
          L.m1 = L.m2 = L.m3 = null;
        },
        say: 'Direct hit on the capstone. So that is what the four sensors are for.',
        hints: [
          {
            dot: 'My map shows three round lakes out there. Very shiny. Possibly not lakes.',
            jack: 'Three mirrors stand out in the sand. I have guarded them for years. Nobody told me from what.'
          },
          {
            dot: 'Light goes in a straight line until something sends it somewhere else. The three mirrors turn, if you ask them.',
            jack: 'Each mirror passes the light on to the next. The last one looks up at the gold on top.'
          },
          {
            dot: 'Follow the beam to the first mirror and turn it until the light lands on the next one. The third goes to the very top of the pyramid.',
            jack: 'Turn the first mirror until its light meets the second. Then the second to the third. Then the third to the capstone. That is all of them.'
          }
        ]
      },
      {
        id: 'plate',
        kind: 'beast',
        at: [PLATE[0], 0.3, PLATE[2]],
        r: 3.6,
        hold: 0.5,
        who: ['rivet', 'pip'],
        done: q => {
          SND.thud();
          SND.stone();
          setTimeout(() => SND.stone(), 1800);
          buzz([60, 40, 60, 40, 200]);
        },
        say: 'The plate is down, and the ground is humming. Something is coming up by the east dune. I am not in charge of this part.',
        hints: [
          {
            rivet:
              'The light comes down on a big round plate. I stood on it. Nothing. I have been told I am not heavy enough, which was kind.',
            pip: 'I jumped on the big round plate where the light lands. It moved a tiny bit. I had a sandwich with me, so that may have helped.'
          },
          {
            rivet:
              'There is a scorpion drawn on that plate. Somebody wanted something with eight legs and a good service record.',
            pip: 'There is a picture of a scorpion on the plate. We know a scorpion!'
          },
          {
            rivet:
              'Climb on the scorpion from the side, press Drive if it asks, and park it in the middle of the round plate where the light lands.',
            pip: 'Ride the scorpion onto the round plate with the light on it. Right in the middle. It is very brave about it.'
          }
        ]
      },
      {
        id: 'sail',
        kind: 'when',
        test: q => q.aboard === 'boat' && q.glide('rise', 1, 6) > 0.98,
        hold: 1.1,
        who: ['king', 'quill'],
        glint: q => [[DOCK[0], 2.6, DOCK[2]]],
        say: 'All aboard the sun boat. It has not flown for three thousand years, so please hold on to something.',
        hints: [
          {
            king: 'Is that my boat? I ordered it for the afterlife. Delivery was very slow.',
            quill: 'A solar barque! They buried real ones beside real pyramids. Very few of those came back up by themselves.'
          },
          {
            king: 'You may borrow it. Get in on the low side, by the little step.',
            quill: 'It is waiting by the east dune. I believe it only leaves with somebody on deck.'
          },
          {
            king: 'Go to the boat by the east dune, hop up on the little step, stand on the deck, and wait. My people will do the rest.',
            quill: 'Climb onto the deck by the step at its side, and stand still for a moment. It does the rest.'
          }
        ]
      }
    ],
    chat: {
      pip: [
        'I drew a treasure map. Then a goat ate it. Now the goat knows where the treasure is.',
        'The stone king out there is up to his chin in sand. I asked if he was all right. He is thinking about it.',
        'I ran up a dune and slid down on a plate. It was somebody’s dinner plate. Sorry, somebody.'
      ],
      dot: [
        'The maze by the north dunes is on my map. I drew it from inside. It took a while.',
        'Dunes move, you know. About as fast as a tired camel with a clipboard.',
        'If you get lost, find the sun. If you find two suns, one of them is Rivet welding.'
      ],
      quill: [
        'Real pyramid builders had bakers, brewers and a doctor on site. An army runs on bread. So does an expedition.',
        'The mortar in the great pyramid is still stronger than some of the stone. Nobody wrote down the recipe. Typical.',
        'They moved the stones on sledges and wetted the sand in front. Damp sand is twice as easy to pull over. Try it at the beach.'
      ],
      rivet: [
        'I oiled the camel. It is not that kind of camel. We have both agreed to forget it.',
        'Eight legs, twenty-four joints, one screw left over. It is always one screw left over.',
        'That wooden frame by the east dune is winding gear. It wants cogs the way I want lunch.'
      ],
      mummy: [
        'The night shift is quiet. That is the best thing about it, and also the worst.',
        'I came unravelled once, on a Tuesday. We do not discuss it.',
        'Everybody asks about the curse. It is mostly damp.'
      ],
      king: [
        'That is my face, out in the sand. They got the nose right and the neck wrong.',
        'I had a chariot, a barge and nine cats. The cats were in charge.',
        'Wake me when lunch is served. Or in the year four thousand, whichever is sooner.'
      ],
      jack: [
        'No running in the tomb. Jogging is a grey area.',
        'I have stood here for two thousand years. My left foot is asleep.',
        'The camel has a permit. You would be surprised how few camels do.'
      ]
    },
    banter: [
      [
        ['pip', 'Is it true there are traps in here?'],
        ['jack', 'There is one step that is slightly higher than the others.']
      ],
      [
        ['dot', 'Which way is north?'],
        ['quill', 'All of it, my dear. We are at the Pole.']
      ],
      [
        ['rivet', 'Does the scorpion need a name?'],
        ['pip', 'It has one. It is Gerald.'],
        ['rivet', 'It is on the service sheet now.']
      ],
      [
        ['mummy', 'You are up late, your majesty.'],
        ['king', 'I am up early. About five centuries early.']
      ]
    ],
    again: [48, -0.1, 58],
    far: q => (q.aboard === 'boat' ? 6 : 0),
    begin(q) {
      q.trip = 0;
      q.turnV = {};
      q.glideTurn = (k, to) => {
        let v = q.turnV[k];
        if (v === undefined) v = q.turnV[k] = to;
        const d = wrapA(to - v);
        return (q.turnV[k] = v + d * Math.min(1, (q.dt || 0) * 7));
      };
      for (const k in L) delete L[k];
    },
    restart(q) {
      q.trip = 0;
    },
    frame(q, dt) {
      const did = k => q.did(k),
        night = 1;
      // the light, as far as it gets
      if (did('lens')) {
        const a = LENS,
          sun = [-74, 24, 2];
        q.beam(sun, a, 0.26);
        let ok = true,
          at = a;
        const b = eye(M.m1);
        q.beam(a, b, 0.34);
        for (const k of ['m1', 'm2', 'm3']) {
          const p = eye(M[k]),
            to = next[k],
            right = q.state(k) === goal[k],
            o = out(k, q.state(k)),
            d = k === 'm3' && right ? [to[0] - p[0], to[1] - p[1], to[2] - p[2]] : [Math.sin(o), 0, Math.cos(o)];
          if (right) {
            q.beam(p, to, 0.34);
            continue;
          }
          const l = reach(k, p, d),
            n = Math.hypot(...d),
            e = p.map((v, i) => v + (d[i] / n) * l);
          q.beam(p, e, 0.3);
          if (Math.random() < dt * 8) q.puff(e[0], e[1], e[2], 2, ['#fff', GOLD], 60);
          ok = false;
          break;
        }
      }
      const up = q.glide('cap', did('light') ? 1 : 0, 2.4);
      B.mv.cap = Math.max(up, B.mv.cap > up ? up : 0);
      if (did('light')) q.beam([CAP[0], CAP[1] + 2.6 * up, CAP[2]], [PLATE[0], 0.4, PLATE[2]], 0.5 * up + 0.1);
      // the boat: up out of the sand, then once round for anybody who gets on
      const r = q.glide('rise', did('plate') ? 1 : 0, 6);
      if (r > 0 && r < 1 && Math.random() < dt * 30)
        q.puff(
          DOCK[0] + (Math.random() - 0.5) * 10,
          0.4,
          DOCK[2] + (Math.random() - 0.5) * 22,
          5,
          ['#edca88', '#d9ab62', '#fff'],
          150
        );
      if (r >= 1 && !q.docked) {
        q.docked = 1;
        q.block('boat');
      }
      if (!did('plate')) q.docked = 0;
      const on = q.aboard === 'boat';
      if (did('sail') || q.trip > 0) {
        if (!q.trip) q.wait = on ? (q.wait || 0) + dt : 0;
        if (q.trip || q.wait > 1.4) {
          if (!q.trip) {
            SND.gong();
            SND.lift();
          }
          const t = q.trip,
            v = Math.min(1, 0.25 + Math.min(t, 1 - t) * 14);
          q.trip = t + (dt / TRIP) * v * 1.15;
          if (q.trip >= 1) {
            q.trip = 0;
            q.wait = -6;
            SND.thud();
            if (on) RUN.tell('Back at the dock. Stay on deck and it goes round again.');
          }
        }
      }
    }
  };
  // the sail comes down once the boat is up
  function unfurl(m, q) {
    const k = q.glide('sail', q.did('plate') && q.glide('rise', 1, 6) >= 1 ? 1 : 0, 1.6);
    m.multiply(T3(0, 9.6 * (1 - k), 0)).multiply(new THREE.Matrix4().makeScale(1, Math.max(0.02, k), 1));
  }
})();
