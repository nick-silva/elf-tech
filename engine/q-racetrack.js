/* ===== the race track: the meadow round it, the old course of 1911, and how a snail wins eleven years running ===== */
const RACEQ = {
  GATES: [
    [-19, 43],
    [-41, 54],
    [-61, 38],
    [-43, 19],
    [-60, 1]
  ],
  KETTLE: [-40, 37],
  OLD: [-50, -31.5],
  PIPE: [-38.6, -27],
  PARK: [-40, -20.5],
  REST: [10, -0.1, -35.5],
  // the old road, corner by corner
  ROAD: [
    [4, 31],
    [-4, 37.5],
    [-19, 43],
    [-32, 51],
    [-41, 54],
    [-54, 50],
    [-61, 38],
    [-55, 24],
    [-43, 19],
    [-41, 9],
    [-51, 5],
    [-60, 1],
    [-60, -11],
    [-49, -18],
    [-40, -20.5]
  ],
  // a smooth line through points. Every point may have a height as its third number
  curve(P, loop, step = 4) {
    const n = P.length,
      g = i => (loop ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]),
      out = [];
    for (let i = 0; i < (loop ? n : n - 1); i++) {
      const a = g(i - 1),
        b = g(i),
        c = g(i + 1),
        d = g(i + 2);
      for (let k = 0; k < step; k++) {
        const t = k / step;
        out.push(
          b.map(
            (_, j) =>
              0.5 *
              (2 * b[j] +
                (c[j] - a[j]) * t +
                (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
                (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)
          )
        );
      }
    }
    if (!loop) out.push(P[n - 1]);
    return out;
  },
  mix: (a, b, k) => {
    const A = hex(a),
      B = hex(b);
    return (
      '#' +
      A.map((v, i) =>
        Math.round(lerp(v, B[i], k) * 255)
          .toString(16)
          .padStart(2, '0')
      ).join('')
    );
  },
  glow: 0
};

AREA.racetrack = (() => {
  const near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w),
    Q = RACEQ,
    W = '#f4f7fb',
    way = Q.curve(Q.ROAD, false, 3);
  // meadow: rolling along the rim, one hill with a garage in it, flat wherever somebody drives
  const height = (x, z) => {
    const e = Math.max(Math.abs(x), Math.abs(z)),
      n = 2.4 + 1.6 * Math.sin(x * 0.12 + 0.4) * Math.cos(z * 0.15 + 0.9) + 0.9 * Math.sin((x + z) * 0.2);
    let flat = Math.max(
      near(x, z, 50, 24, 16, 6),
      near(x, z, 47, -16, 14, 6),
      near(x, z, 60, 58, 6, 6),
      near(x, z, 34, 58, 11, 6),
      near(x, z, 52, -52, 13, 6),
      near(x, z, -40, 37, 8, 5),
      near(x, z, 10, -42, 14, 6),
      near(x, z, -50, -31, 11, 6)
    );
    for (const p of way) flat = Math.max(flat, near(x, z, p[0], p[1], 7.5, 6));
    const d = Math.hypot((x + 50) * 0.85, z + 57),
      hill = 6.4 * ease((25 - d) / 11) * clamp((-37 - z) / 5.2) + 3.4 * ease((11 - Math.hypot(x + 50, z + 57)) / 9);
    return Math.max(lerp(ease((e - 50) / 15) * n * (1 - flat), 1.5, ease((e - 67) / 6)), hill);
  };
  const GRASS = ['#66ad4f', '#60a64b', '#6cb455', '#5ba047'],
    bale = (g, x, y, z, r = 0, s = 1) => {
      inside(g, [T3(x, y, z), RY(r)], () => {
        g.color('#e8c45c').box(0, 0, 0, 3.4 * s, 1.9 * s, 2 * s);
        g.color('#c2562f').box(0, 0.01, 0, 0.3 * s, 1.92 * s, 2.04 * s);
      });
    },
    tree = (g, s, apple) => {
      g.color('brown').cyl(0, -0.5, 0, 0.55 * s, 0.4 * s, 4.5 * s, 6, false);
      g.color('#3f9447').ball(0, 5.5 * s, 0, 2.3 * s, 8, 0.9);
      g.color('#4fa552').ball(0.9 * s, 6.9 * s, 0.3 * s, 1.5 * s, 6);
      if (apple) {
        g.noEdge = true;
        g.color('red');
        for (const [x, y, z] of [
          [1.6, 4.7, 1.4],
          [-1.7, 5.3, 1.2],
          [0.2, 6, 2.1],
          [-1, 4.7, -1.8],
          [2, 5.5, -0.8]
        ])
          g.box(x * s, y * s, z * s, 0.42, 0.42, 0.42);
        g.noEdge = false;
      }
    };
  return {
    hills: true,
    lines: 0.4,
    near: 65,
    far: 185,
    get sky() {
      const k = Q.glow;
      return [Q.mix('#1a5fc0', '#1a1a5e', k), Q.mix('#a9dcff', '#ff9a6a', k), 0.15 + 0.75 * k, 0];
    },
    get fog() {
      return Q.mix('#a6d3ee', '#c97f78', Q.glow);
    },
    bench: { sky: ['#12407c', '#7fb8e6', 0.16], fog: '#6b9fc4', mat: '#cfe6b4', shadow: [0.06, 0.2, 0.08] },
    cogs: [
      [-50, 11.4, -58],
      [-40, 8.1, 37],
      [47, 5.1, -11.4],
      [50, 6.6, 32.6],
      [48, 12.7, 23],
      [53.8, 8.4, -47.5],
      [36.6, 9.4, 60],
      [66, 2.6, -28]
    ],
    clues: {
      1: 'The cog over the big kettle: up the two boxes, then onto the lid. It is only hot chocolate. Mostly.',
      3: 'The cog in the barn: hop up the bales at the back, one after the other.',
      4: 'The cog on the barn roof: Lug has left his spanner leaning on the barn. It makes a very good ramp.',
      5: 'The cog at the windmill: climb the flour sacks and walk round the wooden balcony.',
      6: 'The cog on the straw castle: the bales go up like stairs on the side away from the track.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) =>
          y < 0.05 ? GRASS[Math.abs(Math.round(x * 5.3 + z * 3.7)) % 4] : s > 0.2 ? '#4b8c42' : y > 4 ? '#7abb5f' : '#6ab052',
        { n: 28, tray: '#6b4a2e' }
      );
      // the road of 1911, with the ruts still in it
      const strip = (P, w, c, y) => {
        g.noEdge = true;
        g.color(c);
        const S = P.map((p, i) => {
          const a = P[Math.max(0, i - 1)],
            b = P[Math.min(P.length - 1, i + 1)],
            l = Math.hypot(b[0] - a[0], b[1] - a[1]),
            u = (-(b[1] - a[1]) / l) * w,
            v = ((b[0] - a[0]) / l) * w;
          return [
            [p[0] + u, y, p[1] + v],
            [p[0] - u, y, p[1] - v]
          ];
        });
        for (let i = 0; i + 1 < S.length; i++) g.solid([S[i][0], S[i + 1][0], S[i + 1][1], S[i][1]], [[0, 1, 2, 3]]);
        g.noEdge = false;
      };
      strip(way, 3.1, '#c79a63', -0.075);
      g.edge = hex('#9c7443');
      for (const s of [-1.1, 1.1])
        for (let i = 0; i + 1 < way.length; i++) {
          const [a, b] = way[i],
            [x, z] = way[i + 1],
            l = Math.hypot(x - a, z - b),
            u = (-(z - b) / l) * s,
            v = ((x - a) / l) * s;
          g.line([a + u, -0.05, b + v], [x + u, -0.05, z + v]);
        }
      g.edge = null;
      strip(
        [
          [-40, -20.5],
          [-46, -22.6],
          [-50, -26]
        ],
        3,
        '#c79a63',
        -0.073
      );
    },
    things(L) {
      const [ox, oz] = Q.OLD;
      // five gates, as they stood in 1911. Two of them are lower than a hat with a feather
      Q.GATES.forEach(([x, z], i) => {
        const k = way.reduce((b, p, j) => (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(way[b][0] - x, way[b][1] - z) ? j : b), 0),
          a = way[Math.max(0, k - 1)],
          b = way[Math.min(way.length - 1, k + 1)];
        L.put(
          x,
          z,
          g => {
            for (const s of [-1, 1])
              for (let j = 0; j < 4; j++) g.color(j % 2 ? 'red' : W).cyl(s * 4.2, -0.4 + j * 1.6, 0, 0.36, 0.36, 1.6, 7, j === 3);
            g.color(W).box(0, 5.6, 0, 9.6, 1.5, 0.3);
            g.color('black');
            g.noEdge = true;
            for (let j = 0; j < 8; j++) g.box(-4.2 + j * 1.2, j % 2 ? 5.6 : 6.35, 0, 1.2, 0.75, 0.34);
            g.noEdge = false;
            g.color('gold');
            for (let j = 0; j <= i; j++) g.box((j - i / 2) * 0.8, 7.1, 0, 0.5, 0.5, 0.3);
          },
          { r: Math.atan2(b[0] - a[0], b[1] - a[1]), y: -0.1 }
        );
      });
      // the big kettle in the middle of the old course. It has never been empty and nobody asks
      L.put(
        ...Q.KETTLE,
        g => {
          g.color('#c96f3b').cyl(0, 0.9, 0, 2.6, 3.1, 2.4, 12).cyl(0, 3.3, 0, 3.1, 1.9, 2.3, 12);
          g.color('#a9562a').cyl(0, 5.6, 0, 2, 1.8, 0.4, 14);
          g.color('dark').ball(0, 6.2, 0, 0.34, 6);
          for (const a of [0.6, 2.7, 4.8]) g.color('dark').box(Math.cos(a) * 1.9, -0.4, Math.sin(a) * 1.9, 0.5, 1.5, 0.5);
          g.color('#c96f3b').solid(
            [
              [2.6, 2.4, -0.5],
              [2.6, 2.4, 0.5],
              [2.6, 3.8, 0.5],
              [2.6, 3.8, -0.5],
              [5, 4.9, -0.3],
              [5, 4.9, 0.3],
              [4.6, 5.4, 0.3],
              [4.6, 5.4, -0.3]
            ],
            [
              [0, 3, 2, 1],
              [4, 5, 6, 7],
              [0, 1, 5, 4],
              [2, 3, 7, 6],
              [1, 2, 6, 5],
              [3, 0, 4, 7]
            ]
          );
          g.color('orange').cyl(0, -0.2, 0, 0.9, 0.1, 1.1, 6);
          g.color('#b98746').box(-4.6, -0.4, 0.6, 2.4, 2, 2.6);
          g.color('#a87646').box(-3.9, -0.4, -1.9, 2.4, 4.1, 2.4);
        },
        { y: -0.1 }
      );
      // the garage in the hill. The door has been shut since the day after the race
      L.put(
        ox,
        oz,
        g => {
          const S = '#a9a196',
            D = '#8f877c';
          for (const s of [-1, 1]) {
            g.color(S).box(s * 8, -0.4, 5, 7.4, 6.6, 1.4);
            g.color(D).box(s * 9.6, -0.4, -0.4, 4.2, 6.6, 10.4);
            g.color(S).box(s * 4.8, -0.4, 5.3, 1, 6.6, 1.6);
          }
          g.color(D).box(0, -0.4, -5.6, 16, 6.6, 1.2);
          g.color('#7cc561').box(0, 6.2, -2.8, 24, 0.8, 17);
          g.color(S).box(0, 5.4, 5.3, 10.6, 1.9, 1.7);
          g.color(W).box(0, 7.3, 5.4, 7, 1.7, 0.4);
          g.color('red').box(0, 7.55, 5.62, 6.2, 1.2, 0.06);
          g.color(W);
          [
            [-2, 0.3],
            [-0.8, 0.9],
            [0.7, 0.3],
            [1.9, 0.3]
          ].forEach(([x, w], i) => {
            g.box(x, 7.75, 5.68, 0.28, 0.8, 0.04);
            if (i === 1) g.box(x - 0.28, 8.27, 5.68, 0.5, 0.28, 0.04).box(x - 0.5, 8.1, 5.68, 0.2, 0.4, 0.04);
          });
          g.color('#6b6459').box(0, -0.31, -0.4, 14.8, 0.36, 10.6);
          g.color('brown').box(-5.6, 0, -4, 3, 2, 1.6).box(5.8, 0, -3.8, 2.4, 1.4, 1.8);
          g.color('gold').cyl(0, 0, -1.5, 1.7, 1.5, 0.48, 12);
        },
        { y: -0.1 }
      );
      // the filler pipe, for whatever it was that the champion ran on
      L.put(
        ...Q.PIPE,
        g => {
          g.color('gold')
            .cyl(0, -0.4, 0, 0.5, 0.5, 3.4, 8)
            .cyl(0, 3, 0, 0.5, 1.5, 1.2, 12, false)
            .cyl(0, 4.2, 0, 1.6, 1.6, 0.2, 12, false);
          g.color('brown').cyl(0, 3.6, 0, 0.9, 1.1, 0.3, 10);
          g.color('gold').box(-1, 0.6, -0.4, 2.6, 0.6, 0.6);
          g.color(W).box(1.7, -0.4, 0, 0.2, 2.3, 0.2).box(1.7, 1.9, 0.1, 2, 1.1, 0.2);
          g.color('brown').cyl(1.7, 2.1, 0.22, 0.36, 0.42, 0.5, 8);
        },
        { y: -0.1 }
      );
      // the flag on the hill: finish, 1911
      L.put(-50, -57, g => {
        g.color('brown').cyl(0, -0.5, 0, 0.22, 0.16, 9, 6);
        g.color('gold').ball(0, 8.7, 0, 0.32, 6);
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 3; j++) if ((i + j) % 2) g.color('black').box(0.7 + i * 1.1, 5.4 + j, 0, 1.1, 1, 0.16);
        g.color(W).box(2.35, 5.4, 0, 4.4, 3, 0.1);
      });
      // sheep. They have seen everything and will say nothing
      for (const [x, z, r] of [
        [-41, -50, 0.6],
        [-60, -52, 2.2],
        [27, -44, -1]
      ])
        L.put(
          x,
          z,
          g => {
            for (const [a, b] of [
              [-0.5, -0.7],
              [0.5, -0.7],
              [-0.5, 0.7],
              [0.5, 0.7]
            ])
              g.color('dark').box(a, -0.2, b, 0.25, 1, 0.25);
            g.color(W).ball(0, 1.6, 0, 1.25, 7, 0.85);
            g.color('dark').box(0, 1.6, 1.3, 0.7, 0.8, 0.8);
            g.color(W).box(0, 2.3, 1.2, 0.7, 0.35, 0.6);
          },
          { r }
        );
      // the barn: drive in at one end, out at the other
      L.put(50, 24, g => {
        const R = '#b8433a';
        for (const s of [-1, 1]) {
          g.color(R).box(s * 7, -0.4, 0, 0.8, 7.4, 20);
          g.color(W).box(s * 7.02, 3, 0, 0.9, 0.4, 20.1);
        }
        for (const s of [-1, 1]) {
          g.color('#8a2f2a').solid(
            ((a, b) =>
              s > 0
                ? [
                    [a, 6.4, -10.6],
                    [b, 10.8, -10.6],
                    [b, 10.8, 10.6],
                    [a, 6.4, 10.6],
                    [a, 7, -10.6],
                    [b, 11.4, -10.6],
                    [b, 11.4, 10.6],
                    [a, 7, 10.6]
                  ]
                : [
                    [b, 10.8, -10.6],
                    [a, 6.4, -10.6],
                    [a, 6.4, 10.6],
                    [b, 10.8, 10.6],
                    [b, 11.4, -10.6],
                    [a, 7, -10.6],
                    [a, 7, 10.6],
                    [b, 11.4, 10.6]
                  ])(-s * 8.2, 0),
            SIX
          );
          g.color(R).solid(
            [
              [-7.4, 7, s * 9.8],
              [7.4, 7, s * 9.8],
              [0, 10.9, s * 9.8],
              [-7.4, 7, s * 9.4],
              [7.4, 7, s * 9.4],
              [0, 10.9, s * 9.4]
            ],
            s > 0
              ? [
                  [0, 1, 2],
                  [3, 5, 4],
                  [0, 3, 4, 1],
                  [1, 4, 5, 2],
                  [2, 5, 3, 0]
                ]
              : [
                  [0, 2, 1],
                  [3, 4, 5],
                  [0, 1, 4, 3],
                  [1, 2, 5, 4],
                  [2, 0, 3, 5]
                ]
          );
          g.color(W).box(0, 6.6, s * 9.7, 14.8, 0.5, 0.9);
        }
        bale(g, -4.6, -0.1, 5, 0, 1.15);
        bale(g, -4.5, 2.05, 8, 0, 1.15);
        bale(g, -4.5, -0.1, 8, 0, 1.15);
        bale(g, -0.6, 4, 8.4, 0, 1.1);
        for (const s of [-1, 1]) g.color('brown').box(-0.6 + s * 1.7, 0, 8.6, 0.4, 4, 1.6);
      });
      // Lug's spanner. It fits nothing on this track, so he left it here
      L.put(
        30.3,
        22,
        g => {
          inside(g, [T3(4.6, 3.4, 0), RZ(Math.atan2(7.6, 14.4))], () => {
            g.color('#9aa6b8').box(0, -0.35, 0, 16.6, 0.7, 2.6);
            g.color('#b7c2d2').box(0, 0.3, 0, 13, 0.1, 1);
            g.color('#9aa6b8')
              .box(-9, -0.4, 0, 3, 0.8, 4.4)
              .box(-10.8, -0.4, 1.7, 1.8, 0.8, 1.2)
              .box(-10.8, -0.4, -1.7, 1.8, 0.8, 1.2);
          });
        },
        { y: -0.1 }
      );
      // a ramp. Nobody asked for it to be this steep, and nobody has complained
      L.put(
        47,
        -18,
        g => {
          g.color('#d8a04c').solid(
            [
              [-4, -0.5, -6],
              [4, -0.5, -6],
              [4, -0.5, 6],
              [-4, -0.5, 6],
              [-4, -0.3, -6],
              [4, -0.3, -6],
              [4, 3.4, 6],
              [-4, 3.4, 6]
            ],
            SIX
          );
          g.edge = hex('#8a5a2a');
          for (let i = 1; i < 6; i++) g.line([-4, -0.28 + i * 0.617, -6 + i * 2], [4, -0.28 + i * 0.617, -6 + i * 2]);
          g.edge = null;
          for (const s of [-1, 1])
            for (let i = 0; i < 3; i++)
              g.color(i % 2 ? W : 'red').solid(
                [
                  [s * 4.2 - 0.2, -0.3 + i * 1.233, -6 + i * 4],
                  [s * 4.2 + 0.2, -0.3 + i * 1.233, -6 + i * 4],
                  [s * 4.2 + 0.2, 0.933 + i * 1.233, -2 + i * 4],
                  [s * 4.2 - 0.2, 0.933 + i * 1.233, -2 + i * 4],
                  [s * 4.2 - 0.2, 0.2 + i * 1.233, -6 + i * 4],
                  [s * 4.2 + 0.2, 0.2 + i * 1.233, -6 + i * 4],
                  [s * 4.2 + 0.2, 1.433 + i * 1.233, -2 + i * 4],
                  [s * 4.2 - 0.2, 1.433 + i * 1.233, -2 + i * 4]
                ],
                SIX
              );
        },
        { y: 0 }
      );
      // the windmill, with a balcony and flour sacks
      L.put(54, -53, g => {
        g.color('#e9dcc0').cyl(0, -0.4, 0, 4.4, 3, 12, 10, false);
        g.color('#8a5a33').cyl(0, 6, 0, 5.8, 5.8, 0.5, 14);
        g.color('#b8433a').cyl(0, 11.6, 0, 3.7, 0.3, 3.4, 12);
        g.color('brown').box(0, -0.4, 4.1, 2.2, 3.4, 0.5).box(0, 10.2, 3, 0.7, 0.7, 1.8);
        g.color('blue').box(0, 8, 3.3, 1.2, 1.4, 0.4);
        g.color('#d9c49a').box(6.4, -0.4, 2, 2.6, 2.4, 2.6).box(6.6, -0.4, -1, 2.6, 4.6, 2.6);
      });
      // the straw castle: three storeys, no kitchen
      L.put(34, 58, g => {
        for (const [x, y, z, r] of [
          [-5, -0.4, 0, 0],
          [-1.4, -0.4, 0, 0],
          [2.2, -0.4, 0, 0],
          [5.8, -0.4, 1, 0],
          [-1.4, -0.4, 2.2, 0],
          [2.2, -0.4, 2.2, 0],
          [-1.4, -0.4, 4.4, 0],
          [-1.2, 1.5, 0, 0],
          [2.4, 1.5, 0, 0],
          [2.4, 1.5, 2.2, 0],
          [-1.2, 1.5, 2.2, 0],
          [2.6, 3.4, 0, 0],
          [2.6, 3.4, 2.1, 0],
          [2.6, 5.3, 1.4, 0]
        ])
          bale(g, x, y, z, r, 1.03);
        g.color('brown').cyl(3.8, 7.2, 0.6, 0.1, 0.1, 2.8, 5);
        g.color('blue').box(4.6, 9, 0.6, 1.5, 0.9, 0.08);
      });
      // odds and ends: trees, bales along the road, tyres, milestones and somebody who frightens crows
      for (const [x, z, s, a] of [
        [-68, 20, 1.2, 0],
        [-66, 58, 1.1, 1],
        [-24, 60, 1, 1],
        [-31, 12, 0.9, 0],
        [-32, -8, 1, 1],
        [16, -60, 1.1, 1],
        [66, 6, 1.1, 1],
        [68, -10, 0.9, 1],
        [10, 62, 1, 0],
        [30, -62, 0.8, 0]
      ])
        L.put(x, z, g => tree(g, s, a));
      for (const [x, z, r] of [
        [-9, 52, 0.4],
        [-29, 58, 0.2],
        [-50, 57.4, -0.3],
        [-66, 45, 1.3],
        [-51, 30.4, 0.6],
        [-35.5, 14, 1.4],
        [-50.5, -0.4, 0.2],
        [-65.6, -6, 1.5],
        [36, -8, 1.5],
        [58, -10, 1.5]
      ])
        L.put(x, z, g => bale(g, 0, -0.4, 0, 0, 1), { r });
      for (const [x, z] of [
        [-37, 59.5],
        [-48, 12],
        [-55, -20.6],
        [41, -28]
      ])
        L.put(x, z, g => {
          for (let i = 0; i < 2; i++) g.color(i ? W : 'racerubber').cyl(0, -0.2 + i * 0.75, 0, 1.15, 1.15, 0.74, 8);
        });
      L.put(66, -28, g => {
        g.color('brown').box(0, -0.4, -1.6, 0.4, 5, 0.4).box(0, 3.1, -1.6, 4.6, 0.4, 0.4);
        g.color('blue').box(0, 2, -1.6, 1.7, 2, 0.8);
        g.color('#e8c45c').ball(0, 5.1, -1.6, 0.75, 8);
        g.color('dark').cyl(0, 5.5, -1.6, 1.2, 1.2, 0.14, 10).cyl(0, 5.6, -1.6, 0.7, 0.6, 0.8, 10);
        g.color('black').box(2.7, 3.6, -1.6, 0.1, 1.5, 0.1).box(3.3, 4.4, -1.6, 1.2, 0.8, 0.06);
      });
      // four masts with lamps. They are for night races, and there has never been one
      for (const [x, z] of [
        [28, 31],
        [28, -31],
        [-26.6, 30.4],
        [-28, -30]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('steel').cyl(0, -0.4, 0, 0.5, 0.28, 13, 6);
            g.color('dark').box(0, 12.4, 0, 3, 1.4, 0.6);
            g.noEdge = true;
            g.color('#fff6cf');
            for (const s of [-1, 0, 1]) g.box(s * 0.9, 12.6, 0.32, 0.7, 1, 0.08);
            g.noEdge = false;
          },
          { r: Math.atan2(-x, -z) }
        );
    }
  };
})();

QUESTS.racetrack = (() => {
  const Q = RACEQ,
    W = '#f4f7fb',
    FULL = 31,
    bits = q => (q.did('gates') ? FULL : (q.S.v.gates | 0) & FULL),
    TO = [-16, 2, 21],
    turnip = () => {
      const L = RUN.raceCars || [];
      return L.find(c => c.def.g === 5) || L[0] || null;
    };
  // round the track, over the gantry, out over the meadow, along the old road, over the hill and home
  const TRIP = (() => {
    const [rx, ry, rz] = Q.REST,
      P = Q.curve(
        [
          [rx, rz, ry],
          [20, -34, 3],
          [27, -24, 5.5],
          [21.5, -12, 3.6],
          [18, -3, 5],
          [18, 7, 13],
          [18, 15.5, 5],
          [12.5, 21.6, 3.2],
          [3, 21.4, 3.2],
          [-2, 14, 3.2],
          [-6, 7, 3.2],
          [-13, 5, 3.2],
          [-18, -2, 3.2],
          [-18, -13, 3.2],
          [-11, -21.5, 3.2],
          [2, -22, 3.2],
          [15, -21, 4.4],
          [32, -20, 8],
          [46, -8, 11],
          [50, 8, 15.4],
          [50, 28, 16],
          [40, 46, 10],
          [18, 47, 6.4],
          [-6, 42, 7.8],
          [-19, 43, 9],
          [-40, 53, 9],
          [-59, 40, 9],
          [-46, 21, 9],
          [-57, 2, 9.4],
          [-60, -18, 12],
          [-52, -40, 17],
          [-36, -56, 15],
          [-12, -48, 7],
          [2, -37.5, 1.4]
        ],
        true,
        6
      );
    let s = 0;
    const out = P.map(([x, z, y], i) => {
      if (i) s += Math.hypot(x - P[i - 1][0], z - P[i - 1][1], y - P[i - 1][2]);
      return [x, Math.max(-0.1, y), z, s];
    });
    out.push([rx, ry, rz, s + Math.hypot(rx - P[P.length - 1][0], rz - P[P.length - 1][1])]);
    out.len = out[out.length - 1][3];
    return out;
  })();
  const at = d => {
    d = clamp(d, 0, TRIP.len - 0.001);
    let a = 0,
      b = TRIP.length - 1;
    while (b - a > 1) {
      const m = (a + b) >> 1;
      TRIP[m][3] <= d ? (a = m) : (b = m);
    }
    const p = TRIP[a],
      n = TRIP[b],
      k = (d - p[3]) / (n[3] - p[3] || 1);
    return [lerp(p[0], n[0], k), lerp(p[1], n[1], k), lerp(p[2], n[2], k)];
  };
  const sled = q => {
    const s = q.s || 0,
      p = at(s),
      a = at(Math.max(0, s - 1.2)),
      b = at(Math.min(TRIP.len, s + 1.2)),
      h = Math.atan2(b[0] - a[0], b[2] - a[2]);
    return {
      p,
      h: s > TRIP.len - 9 || s < 0.5 ? h + wrapA(Math.PI / 2 - h) * (s < 0.5 ? 1 : ease((s - TRIP.len + 9) / 9)) : h,
      pit: Math.atan2(a[1] - b[1], Math.hypot(b[0] - a[0], b[2] - a[2]))
    };
  };
  // Morton's other shell: a coil, a running board to stand on, two rockets
  const shell = g => {
    g.color('#7c4a26').box(0, 0.55, -0.2, 3.5, 0.35, 6);
    g.color('gold').box(0, 0.3, -0.2, 3.8, 0.25, 6.3);
    g.color(W).box(0, 0, -3.5, 2.6, 0.45, 0.9);
    inside(g, [T3(0, 3.1, 0.9), RZ(Math.PI / 2)], () => {
      g.color('#e0763a').cyl(0, -1.2, 0, 2.2, 2.2, 2.4, 18);
      for (const s of [-1, 1]) {
        g.color('#f4c25a').cyl(0, s > 0 ? 1.2 : -1.55, 0, s > 0 ? 1.7 : 1.45, s > 0 ? 1.45 : 1.7, 0.35, 16);
        g.color('#e0763a').cyl(0, s > 0 ? 1.55 : -1.85, 0, s > 0 ? 1.1 : 0.9, s > 0 ? 0.9 : 1.1, 0.3, 14);
        g.color('#f4c25a').cyl(0, s > 0 ? 1.85 : -2.05, 0, 0.5, 0.42, 0.2, 10);
      }
    });
    for (const s of [-1, 1]) {
      inside(g, [T3(s * 2.3, 1.4, -1), RX(Math.PI / 2)], () => {
        g.color('red').cyl(0, -1.6, 0, 0.62, 0.62, 3.2, 10).cyl(0, 1.6, 0, 0.62, 0.05, 1.2, 10);
        g.color('dark').cyl(0, -2.2, 0, 0.74, 0.45, 0.6, 10);
      });
      g.color(W).box(s * 2.3, 2, -2, 0.12, 1, 1.2);
      g.color('gold').box(s * 1.6, 0.9, -1.7, 0.16, 1.3, 2.2);
    }
    g.color('gold').box(0, 2.7, -1.5, 2.6, 0.2, 0.2);
  };
  const cup = g => {
    g.color('white').cyl(0, 0, 0, 0.8, 1.05, 1.7, 14);
    g.color('red').cyl(0, 0.5, 0, 0.93, 0.99, 0.5, 14, false);
    g.color('#5a3018').cyl(0, 1.62, 0, 0.92, 0.92, 0.1, 14);
    g.color('white').box(1.15, 0.4, 0, 0.5, 0.22, 0.3).box(1.35, 0.4, 0, 0.2, 0.9, 0.3).box(1.15, 1.2, 0, 0.5, 0.22, 0.3);
    g.color('#fff6e0').ball(0.3, 1.72, 0.1, 0.24, 6).ball(-0.25, 1.72, -0.25, 0.22, 6);
  };
  const riding = () => RUN.ride && RUN.raceCar && RUN.raceCar === turnip(),
    loaded = q => q.did('cup') && !q.did('pour');
  return {
    name: 'The snail’s secret',
    lock: 'Eleven wins in a row, and he has never been seen to hurry.',
    nudge:
      'Four of our drivers are quick, and a snail has beaten them for eleven years. The archive has a page on that. Somebody has stuck it down with a biscuit.',
    trophy(g) {
      g.color('#5fae4c').cyl(0, 0, 0, 1.05, 0.8, 0.35, 14);
      g.color('orange').cyl(0, 0.3, 0, 0.5, 0.12, 0.8, 8, false);
      g.color('gold').cyl(0, 0.3, 0, 0.28, 0.06, 0.6, 6, false);
      inside(g, [T3(0, 1.05, -0.1), RX(-0.5), new THREE.Matrix4().makeScale(0.36, 0.36, 0.36)], () => {
        shell(g);
        g.color('#8fd14f').cyl(0, 0.9, 2.4, 0.5, 0.4, 2.1, 8).ball(0, 3.2, 2.5, 0.62, 8);
        for (const s of [-1, 1]) {
          g.color('#8fd14f').cyl(s * 0.3, 3.6, 2.6, 0.08, 0.06, 0.8, 5);
          g.color('black').ball(s * 0.3, 4.5, 2.6, 0.17, 5);
        }
      });
    },
    gears: {
      why: '20 gold cogs came out of the old garage in the hill. Hang them on the board beside its door. Every machine in there has been waiting for spare parts since 1911.',
      // four rows of five on the wall to the left of the old door
      rack: i => [Q.OLD[0] - 10.6 + (i % 5) * 1.12, 1.1 + Math.floor(i / 5) * 1.15, Q.OLD[1] + 5.95, 0, 0.66],
      marks: [
        [
          5,
          'Five cogs, and a small lid has dropped out of the wall. It fits a cocoa cup. You will spill half as much from now on.'
        ],
        [12, 'Twelve cogs. The Turnip’s second horse has woken up. It is a good deal quicker now, and slightly offended.']
      ],
      all: 'All 20 cogs are up. The rocket shell has found a third gear. I did not know there was a second one.'
    },
    still(g) {
      const [x, z] = [Q.OLD[0] - 8.4, Q.OLD[1] + 5.8];
      g.at(x, 0.3, z);
      g.color('#7c4a26').box(0, 0, 0, 6, 5.2, 0.16);
      g.at(...Q.REST);
      g.color(W);
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 2; j++) if ((i + j) % 2) g.box(3.4 + j * 0.8, 0.03, -2 + i * 0.8, 0.8, 0.02, 0.8);
      g.at();
    },
    parts: {
      cup: {
        at: [-5.4, 0.4, -12.4],
        mid: 1.2,
        hide: q => q.did('pour'),
        draw: cup,
        pose(m, q, c) {
          if (!q.did('cup')) return;
          const t = turnip();
          if (!t) return;
          m.makeRotationY(t.hd)
            .setPosition(t.x, t.y, t.z)
            .multiply(RX(t.pit))
            .multiply(T3(0, 1.55, 1.95))
            .multiply(RZ(clamp(q.tx || 0, -0.28, 0.28)))
            .multiply(RX(clamp(q.tz || 0, -0.28, 0.28)));
        }
      },
      arrow: {
        at: [0, 0, 0],
        hide: q => !(q.step && q.step.id === 'gates' && q.did('cup')),
        draw(g) {
          g.color('gold')
            .solid(
              [
                [-1.5, 1.6, -0.25],
                [0, 0, -0.25],
                [1.5, 1.6, -0.25],
                [-1.5, 1.6, 0.25],
                [0, 0, 0.25],
                [1.5, 1.6, 0.25]
              ],
              [
                [0, 2, 1],
                [3, 4, 5],
                [0, 1, 4, 3],
                [1, 2, 5, 4],
                [2, 0, 3, 5]
              ]
            )
            .box(0, 1.6, 0, 1.3, 1.5, 0.5);
        },
        pose(m, q) {
          const dry = q.cocoa <= 0.02,
            a = dry
              ? [Q.KETTLE[0], 9.6, Q.KETTLE[1]]
              : (() => {
                  const b = bits(q),
                    i = [0, 1, 2, 3, 4].find(i => !((b >> i) & 1)) ?? 4;
                  return [Q.GATES[i][0], 9, Q.GATES[i][1]];
                })();
          m.makeRotationY(NOW * 1.8)
            .setPosition(a[0], a[1] + Math.abs(Math.sin(NOW * 3)) * 0.9, a[2])
            .scale(V3(1.5, 1.5, 1.5));
        }
      },
      door: {
        at: [Q.OLD[0], -0.1, Q.OLD[1] + 5],
        solid: true,
        hide: q => (q.E.door || 0) > 0.97 && q.did('pour'),
        draw(g) {
          for (let i = 0; i < 5; i++) g.color(i % 2 ? '#7c5a36' : '#8a673f').box(-3.4 + i * 1.7, 0, 0, 1.7, 5.4, 0.5);
          g.color('dark').box(0, 1.2, 0.28, 8.3, 0.4, 0.1).box(0, 3.8, 0.28, 8.3, 0.4, 0.1);
          g.color('gold').ball(2.6, 2.7, 0.4, 0.28, 6);
        },
        pose(m, q) {
          const p = RUN.p,
            inn = p && Math.abs(p.x - Q.OLD[0]) < 7.6 && p.z > Q.OLD[1] - 5.4 && p.z < Q.OLD[1] + 7.6 && p.y < 5;
          m.multiply(T3(0, -5.55 * q.glide('door', q.did('pour') || inn ? 1 : 0, 2.6), 0));
        }
      },
      shell: {
        at: [Q.OLD[0], 0.35, Q.OLD[1] - 1.5],
        r: 0,
        mid: 1.6,
        draw: shell,
        pose(m, q, c) {
          const k = q.glide('grow', q.did('shell') ? 1 : 0, 1),
            s = lerp(0.5, 1, k);
          if (q.did('shell')) {
            const t = sled(q);
            m.makeRotationY(t.h)
              .setPosition(...t.p)
              .multiply(RX(t.pit))
              .multiply(RZ(q.roll || 0));
          }
          m.scale(V3(s, s, s));
        }
      },
      sled: {
        at: Q.REST,
        r: Math.PI / 2,
        hide: q => !q.did('shell'),
        solid: g => {
          g.box(0, 0, -0.2, 3.6, 0.9, 6).box(0, 0, -3.5, 2.6, 0.45, 0.9).box(0, 0.9, 0.9, 3.4, 4, 2.6);
          for (const s of [-1, 1]) g.box(s * 1.75, 0.9, -1.7, 0.3, 1.3, 2.4);
        },
        pose(m, q) {
          const t = sled(q);
          m.makeRotationY(t.h).setPosition(...t.p);
        }
      },
      sails: {
        at: [54, 10.45, -48.9],
        draw(g) {
          g.color('brown').cyl(0, -0.3, 0, 0.1, 0.1, 0.1, 4).box(0, -0.4, 0, 0.8, 0.8, 0.5);
          for (let i = 0; i < 4; i++)
            inside(g, [RZ((i * Math.PI) / 2)], () => {
              g.color('brown').box(0, 0.3, 0, 0.3, 7.6, 0.2);
              g.color(i % 2 ? '#f0e4c4' : W).box(0.95, 1.8, 0.05, 1.6, 5.8, 0.08);
            });
        },
        pose(m) {
          m.multiply(RZ(NOW * 0.55));
        }
      },
      lights: {
        at: [0, 0, 0],
        hide: q => !(RACEQ.glow > 0.02),
        draw(g) {
          g.noEdge = true;
          const P = racePath(),
            n = 26;
          for (let i = 0; i < n; i++) {
            const p = P[Math.floor((i / n) * P.length)],
              s = i % 2 ? 4.5 : -4.5;
            g.color(['#fff3b0', '#ff8a6a', '#9ff0ff'][i % 3]).ball(
              p.x + Math.cos(p.h) * s,
              1.1,
              p.z - Math.sin(p.h) * s,
              0.32,
              5
            );
          }
          g.noEdge = false;
        },
        pose(m) {
          const s = ease(RACEQ.glow);
          m.multiply(T3(0, 0.6 * (s - 1), 0));
        }
      }
    },
    steps: [
      {
        id: 'cup',
        kind: 'carry',
        part: 'cup',
        to: TO,
        r: 5,
        up: 3.4,
        lift: 'Lift cup',
        label: 'Load cup',
        who: ['racecrumb', 'racelug'],
        took: 'One large cocoa, full to the brim, for the Turnip. Do not ask me why it says that on the order. It says that every year, since 1911.',
        say: 'The cup fits the Turnip’s nose exactly. There is even a ring for it. Climb in and take the old road, off the front of the field. Slowly.',
        hints: [
          {
            racecrumb:
              'There is a standing order here for one large cocoa a year. Nobody has ever picked it up. It is getting very experienced.',
            racelug: 'There is a round ring on the Turnip’s nose. I thought it was for a carrot. It smells of cocoa.'
          },
          {
            racecrumb: 'The order says “for the Turnip”. That is a car. Cars do not drink cocoa. As a rule.',
            racelug: 'A cup would fit in that ring. A big one. Crumb has one standing about by the stall.'
          },
          {
            racecrumb: 'Take the big cup beside my stall, carry it into the garage and load it on the Turnip.',
            racelug:
              'Fetch the big cup from the cocoa stall in the middle of the field, bring it to the Turnip in the garage, press Load cup.'
          }
        ]
      },
      {
        id: 'gates',
        kind: 'when',
        hold: 0.1,
        test: q => bits(q) === FULL,
        glint: () => [],
        who: ['raceflutter', 'racevim'],
        say: 'Five out of five, and there is still cocoa in the cup. The old road ends at the hill. There is a brass pipe there, about cup size.',
        hints: [
          {
            raceflutter: 'There is an old course outside. Five gates. The rule book has one rule: “do not spill”.',
            racevim: 'I tried the old road once. I was very fast. I was also very wet, and I smelled of chocolate.'
          },
          {
            raceflutter: 'Cocoa goes over the side when you brake hard or take a bend fast. On a straight it does not mind.',
            racevim: 'I will say this once. Slower in the bends. I feel ill now.'
          },
          {
            raceflutter:
              'Drive the Turnip off the front of the field and follow the brown road and the gold arrow. Ease off before each bend. The kettle in the middle fills an empty cup.',
            racevim:
              'Get in the Turnip, follow the gold arrow through all five gates, and lift your thumb before a bend. If the cup is empty, stop at the big kettle.'
          }
        ]
      },
      {
        id: 'pour',
        kind: 'when',
        hold: 0.8,
        test: q => {
          const c = turnip();
          return c && q.cocoa > 0.02 && Math.hypot(c.x - Q.PARK[0], c.z - Q.PARK[1]) < 6 && Math.abs(c.v) < 1.5;
        },
        glint: () => [[Q.PIPE[0], 4.4, Q.PIPE[1]]],
        who: ['racegasket', 'racelug'],
        done: q => {
          SND.stone();
          buzz([60, 40, 60, 40, 200]);
          for (let i = 0; i < 8; i++) q.puff(Q.PIPE[0], 4.2, Q.PIPE[1], 6, ['#6b3d22', '#fff', '#a9562a'], 160);
        },
        say: 'It drank the whole cup. And now a door that has been shut since 1911 is going down into the ground. Mind your toes.',
        hints: [
          {
            racegasket: 'The hill hums at night. Hills do not hum. I have written to it.',
            racelug:
              'A brass pipe sticks out of that hill. It has a little cup painted on the sign. I took it for a drinking fountain.'
          },
          {
            racegasket: 'Whatever is in there runs on something warm and brown. I tested the pipe. With my finger. Twice.',
            racelug: 'You have a full cup, and the hill has a funnel. I am only a mechanic, but.'
          },
          {
            racegasket:
              'Follow the old road to its end and stop the Turnip beside the brass funnel at the hill. Stand still for a moment. It pours by itself.',
            racelug:
              'Park the Turnip at the end of the brown road, next to the funnel, and wait. There has to be some cocoa left in the cup.'
          }
        ]
      },
      {
        id: 'shell',
        kind: 'carry',
        part: 'shell',
        to: Q.REST,
        r: 4.4,
        up: 3,
        turn: Math.PI / 2,
        lift: 'Lift shell',
        label: 'Set it down',
        who: ['racemorton', 'racecrumb'],
        took: 'That is a snail shell with two rockets and a running board. Suddenly eleven years make sense. There is a chequered mark in the grass behind the back straight.',
        done: q => {
          SND.jet();
          q.s = 0;
          q.wait = -1;
          RUN.lift = { to: [3.6, -0.05, Q.REST[2]], from: RUN.p.toArray(), t: 0, d: 0.55, up: 1.6 };
        },
        say: [
          'racemorton',
          'Ah. You found my other shell. I would like to say that it is not what it looks like. It is exactly what it looks like.'
        ],
        hints: [
          {
            racemorton: 'You have opened the garage. Please do not look at the thing in the middle. You are looking at it.',
            racecrumb: 'Morton orders two buns before a race and says one is for the shell. I always thought that was a joke.'
          },
          {
            racemorton: 'It used to stand on the old start line, behind the back straight. For luck. And for thrust.',
            racecrumb:
              'There is a chequered mark in the grass behind the back boards. It is snail sized, if the snail is in a hurry.'
          },
          {
            racemorton:
              'Lift the shell in the old garage, carry it round behind the back straight, and set it down on the chequered mark.',
            racecrumb:
              'Take the shell out of the garage in the hill. Walk along the back, past the boards, to the chequers in the grass. Put it there.'
          }
        ]
      },
      {
        id: 'lap',
        kind: 'when',
        hold: 0.1,
        test: q => q.laps > 0,
        glint: () => [[Q.REST[0], 2.4, Q.REST[2]]],
        who: ['raceolive', 'raceflutter'],
        say: 'A new record, and I had to write it on the back of the page. Slow is smooth, smooth is fast, and fast is a snail with two rockets.',
        hints: [
          {
            raceolive: 'Is that Morton, sitting in a rocket? I want it written down that I said nothing.',
            raceflutter: 'There is a rocket behind the back straight. The rule book does not forbid it. I have looked twice.'
          },
          {
            raceolive: 'There is room for one more on the running board. I am not getting on. You get on.',
            raceflutter: 'I believe he is waiting for a passenger. There is a step at the back.'
          },
          {
            raceolive:
              'Go behind the back straight, step onto the board at the back of the shell and stand still. Hold on to something.',
            raceflutter: 'Step up on the running board behind the shell and wait for the three beeps. Then it goes by itself.'
          }
        ]
      }
    ],
    chat: {
      racevim: [
        'There is a ramp in the meadow. I have seen it from below, from above, and from the side.',
        'I drove through the barn without touching anything. The hay came out later and said thank you.',
        'My lap record is painted on my helmet. In pencil.'
      ],
      raceolive: [
        'Vim says he let me win. Vim says that from quite far behind.',
        'A flag tells you about the wind. A helmet full of leaves tells you about the hedge.',
        'I like the windmill. It goes round all day and nobody asks it for a lap time.'
      ],
      racelug: [
        'That big spanner in the meadow is mine. It fits a nut nobody has built yet.',
        'Bales are the best walls. They stop you, and they never bring it up again.',
        'I sort screws by size, then by colour, then by how they make me feel.'
      ],
      raceflutter: [
        'Those sheep are the jury. They have never agreed on anything.',
        'I have a flag for every occasion. This one means “nice hat”.',
        'No overtaking in the barn. It is not a rule, it is a wish.'
      ],
      racecrumb: [
        'The kettle in the meadow is older than the track. I only stir it.',
        'Cocoa stays warm longer with cream on top. Cream is a blanket.',
        'I named a bun after each bend. Bend three is the one with a dent.'
      ],
      racegasket: [
        'A tyre touches the road with a patch the size of your hand. That is all there is. Think about that at bend two.',
        'I measured the hill. It is one garage wider than it should be. I am sure it is nothing.',
        'I built a car with no wheels. It is very safe.'
      ],
      racemorton: [
        'I sleep in this shell. It has one room, and the hall goes round and round.',
        'People ask what my secret is. I say breakfast.',
        'I once stopped for a flower in the last bend. Still won. The flower came second.'
      ]
    },
    banter: [
      [
        ['racevim', 'Red goes faster.'],
        ['raceolive', 'Red goes into the hedge faster.']
      ],
      [
        ['racelug', 'Have you seen my small spanner?'],
        ['racegasket', 'I used it to stir the cocoa.'],
        ['racelug', 'That explains both of them.']
      ],
      [
        ['racecrumb', 'Another bun, champion?'],
        ['racemorton', 'Please. I am carrying my house.'],
        ['racecrumb', 'Then two.']
      ],
      [
        ['raceflutter', 'On your marks!'],
        ['racevim', 'Is there a race?'],
        ['raceflutter', 'No. I just like saying it.']
      ],
      [
        ['raceolive', 'How do you win every year?'],
        ['racemorton', 'I leave early.']
      ]
    ],
    again: [-33.5, -0.1, -23],
    far: q => (q.aboard === 'sled' && q.s > 0 ? 7 : 0),
    begin(q) {
      q.cocoa = 1;
      q.sl = 0;
      q.pv = null;
      q.s = 0;
      q.v = 0;
      q.laps = 0;
      q.wait = 0;
      q.beeps = 0;
      q.roll = 0;
      q.fit = q.hold = null;
      q.tx = q.tz = 0;
      q.home0 = {};
      q.said1 = q.said2 = 0;
      const l = B.figOf('racemorton');
      if (l) q.home0 = { x: l.x, y: l.y, z: l.z, r: l.r };
      RACEQ.glow = q.did('lap') ? 1 : 0;
    },
    restart(q) {
      q.s = q.v = q.laps = q.wait = 0;
      q.cocoa = 1;
      const l = B.figOf('racemorton');
      if (l && l !== RUN.me && q.home0.x != null) Object.assign(l, q.home0, { yv: q.home0.y, r0: null, hop: null });
    },
    frame(q, dt) {
      const c = turnip(),
        p = RUN.p,
        did = k => q.did(k);
      RACEQ.glow = q.glide('night', did('lap') ? 1 : 0, 4);
      if (c) {
        TO[0] = c.x;
        TO[1] = c.y + 1.6;
        TO[2] = c.z;
      }
      /* ---- the cup: hard braking and fast bends send it over the side ---- */
      if (c && loaded(q) && dt > 0 && !c.fly) {
        const a = c.hd - c.slip,
          vx = Math.sin(a) * c.v,
          vz = Math.cos(a) * c.v,
          o = q.pv || [vx, vz, c.up];
        const ax = (vx - o[0]) / dt,
          az = (vz - o[1]) / dt,
          up = (Math.abs(c.up - o[2]) / dt) * 0.35;
        q.pv = [vx, vz, c.up];
        const [lx, lz] = raceTurn(ax, az, -c.hd);
        q.tx = lerp(q.tx, lx * 0.013, Math.min(1, dt * 7));
        q.tz = lerp(q.tz, -lz * 0.013, Math.min(1, dt * 7));
        q.sl = lerp(q.sl, Math.min(60, Math.hypot(lx, lz * 0.6) + up), 1 - Math.exp(-dt * 5));
        const over = q.sl - 12.5;
        if (over > 0 && q.cocoa > 0 && RUN.raceCar === c) {
          q.cocoa = Math.max(0, q.cocoa - over * 0.027 * dt * (q.gears(5) ? 0.5 : 1));
          if (Math.random() < dt * 22)
            q.puff(c.x + Math.sin(c.hd) * 2, c.y + 3, c.z + Math.cos(c.hd) * 2, 3, ['#6b3d22', '#8a5230', '#fff'], 130);
          if (!q.said1 && q.cocoa < 0.93) {
            q.said1 = 1;
            q.tell(['racemorton', 'A little went over the side. Slow is smooth, smooth is fast. Ease off before the bend.']);
          }
          if (q.cocoa <= 0) {
            SND.nope();
            q.tell('Empty. The bonnet is very well fed. The big kettle in the middle of the old course fills it up again.');
          }
        }
        if (Math.hypot(c.x - Q.KETTLE[0], c.z - Q.KETTLE[1]) < 11 && q.cocoa < 0.97) {
          const was = q.cocoa;
          q.cocoa = Math.min(1, q.cocoa + dt * 0.7);
          if (Math.random() < dt * 14) q.puff(Q.KETTLE[0], 6, Q.KETTLE[1], 3, ['#fff', '#e8d8c0'], 80);
          if (was <= 0.02) SND.swoosh();
          if (q.cocoa >= 0.97) {
            SND.link();
            q.tell('Full again. The kettle does not count, and neither do I.');
          }
        }
      } else q.pv = null;
      // the gates, one after the other
      if (q.step && q.step.id === 'gates' && c && RUN.raceCar === c && RUN.ride && !c.fly) {
        const b = bits(q),
          i = [0, 1, 2, 3, 4].find(i => !((b >> i) & 1));
        if (!q.said2) {
          q.said2 = 1;
          q.tell(
            'The Turnip knows it is carrying something and keeps to its slow gear. Follow the gold arrow. Ease off before the bends.'
          );
        }
        if (i != null && Math.hypot(c.x - Q.GATES[i][0], c.z - Q.GATES[i][1]) < 3.9) {
          if (q.cocoa > 0.02) {
            q.S.v.gates = b | (1 << i);
            q.keep();
            q.T = 0;
            SND.relay(i);
            buzz([15, 30, 15]);
            q.puff(Q.GATES[i][0], 5, Q.GATES[i][1], 22, ['#fff', GOLD, RED], 220);
            if (i < 4)
              q.tell(
                [
                  'Gate one. The cup is still on speaking terms with you.',
                  'Gate two. In 1911 this one was held up by two farmers.',
                  'Gate three. The sheep are taking notes.',
                  'Gate four. One more, then the hill.'
                ][i]
              );
          } else if (NOW - (q.dryT || -9) > 6) {
            q.dryT = NOW;
            q.tell('The gate counts cups, and yours is empty. Fill up at the big kettle, then come through again.');
          }
        }
      }
      /* ---- the rocket shell: three red beeps, a green one, and round everything there is ---- */
      if (did('shell')) {
        const t0 = sled(q),
          on = q.aboard === 'sled' && p.y > at(q.s || 0)[1] + 0.2,
          top = q.gears(20) ? 50 : 41;
        if (!(q.s > 0)) {
          q.wait = on ? q.wait + dt : 0;
          if (!on) q.beeps = 0;
          const n = Math.floor((q.wait - 0.5) / 0.55);
          if (on && n >= q.beeps && q.beeps < 4 && q.wait > 0.5) {
            VOICE.beep(n === 3 ? 880 : 440, 0.16, 0, n === 3 ? 0.5 : 0.16);
            buzz(15);
            q.beeps++;
            if (q.beeps === 4) {
              q.s = 0.01;
              q.v = 2;
              q.hold = [-(p.z - t0.p[2]), p.x - t0.p[0], p.y - t0.p[1]];
              SND.jet();
              buzz([30, 30, 120]);
            }
          }
        }
        if (q.s > 0) {
          const left = TRIP.len - q.s;
          q.v = Math.min(q.v + 26 * dt, top, 2.5 + left * 1.05);
          q.s += q.v * dt;
          const a = sled(q),
            b = at(Math.min(TRIP.len, q.s + 7)),
            e = at(q.s),
            turn = wrapA(Math.atan2(b[0] - e[0], b[2] - e[2]) - a.h);
          q.roll = lerp(q.roll, clamp(-turn * 0.9, -0.7, 0.7), Math.min(1, dt * 5));
          if (q.s >= TRIP.len - 0.05) {
            q.s = 0;
            q.v = 0;
            q.hold = null;
            q.wait = -2.2;
            q.beeps = 0;
            q.laps++;
            SND.thud();
            if (on && did('lap'))
              RUN.tell(
                [
                  'Back on the mark. Stay on the board and it goes again.',
                  'Morton says you leaned the right way in the bends. He notices such things.',
                  'Again? He has nothing planned until spring.'
                ][q.laps % 3]
              );
          }
        } else q.roll *= 0.9;
        const t = sled(q),
          sn = Math.sin(t.h),
          cs = Math.cos(t.h); // he holds on to the shell, until he lets go by jumping
        if (q.hold && (RUN.jumps || RUN.lift || RUN.ride)) q.hold = null;
        if (q.hold && q.s > 0) {
          const L = q.hold,
            k = Math.min(1, dt * 7);
          L[0] = lerp(L[0], clamp(L[0], -0.9, 0.9), k);
          L[1] = lerp(L[1], -1.75, k);
          L[2] = lerp(L[2], 0.92, k);
          const [a, b] = L;
          p.set(t.p[0] + cs * a + sn * b, t.p[1] + L[2], t.p[2] - sn * a + cs * b);
          RUN.v.set(0, 0, 0);
          RUN.air = 0;
          RUN.stuck = RUN.pen = null;
          q.aboard = 'sled';
          if (!RUN.sp || RUN.sp < 1) RUN.h += wrapA(t.h - RUN.h) * Math.min(1, dt * 8);
        }
        if (q.s > 0)
          for (const s of [-1, 1]) {
            const x = t.p[0] + cs * s * 2.3 - sn * 3.2,
              z = t.p[2] - sn * s * 2.3 - cs * 3.2,
              l = 2.4 + Math.random() * 1.6 + (q.gears(20) ? 2 : 0);
            q.beam([x, t.p[1] + 1.4, z], [x - sn * l, t.p[1] + 1.2, z - cs * l], 0.75);
            if (Math.random() < dt * 16)
              q.puff(x - sn * 3, t.p[1] + 1.2, z - cs * 3, 2, q.gears(20) ? [GOLD, '#fff'] : ['#ff8a3c', GOLD, '#fff'], 90);
          }
        const l = B.figOf('racemorton');
        if (l && l !== RUN.me) {
          l.hop = null;
          const k = 2.45,
            y = t.p[1] + 0.95 - Math.sin(t.pit) * k;
          if (q.fit == null) q.fit = q.dt ? 0 : 1;
          q.fit = Math.min(1, q.fit + dt / 0.8);
          const f = ease(q.fit),
            x = t.p[0] + sn * k,
            z = t.p[2] + cs * k;
          l.x = lerp(l.x, x, f);
          l.z = lerp(l.z, z, f);
          l.y = l.yv = lerp(l.y, y, f);
          let r = t.h / (Math.PI / 4);
          r += 8 * Math.round((l.rv - r) / 8);
          l.r = l.rv = r;
          l.r0 = null;
        }
      } else q.fit = null;
      // whoever drives after that has found out what is under the bonnet
      const d = RUN.ride && RUN.raceCar;
      if (did('lap') && d && !d.fly && Math.abs(d.v) > 14 && dt > 0) {
        const sn = Math.sin(d.hd),
          cs = Math.cos(d.hd);
        for (const s of [-0.5, 0.5]) {
          const x = d.x - sn * 3.2 + cs * s,
            z = d.z - cs * 3.2 - sn * s,
            l = (d.v - 12) * 0.22 * (0.7 + Math.random() * 0.6);
          q.beam([x, d.y + 0.9, z], [x - sn * l, d.y + 0.9, z - cs * l], 0.35);
        }
      }
      if (RACEQ.glow > 0.05)
        [
          [28, 31],
          [28, -31],
          [-26.6, 30.4],
          [-28, -30]
        ].forEach(([x, z], i) => {
          const a = NOW * 0.35 + i * 1.6;
          q.beam([x, 13, z], [Math.sin(a) * 17, 0.5, Math.cos(a * 0.8) * 19], 0.8 * RACEQ.glow);
        });
    }
  };
})();

/* ---- the Turnip keeps to its slow gear with a cup on its nose, and every car goes better once the secret is out ---- */
{
  const move = RUN.raceMove,
    hud = RUN.hud,
    rescue = RUN.raceRescue,
    road = RACEQ.curve(RACEQ.ROAD, false, 6),
    on = () => QUEST.on && QUEST.on === QUESTS.racetrack,
    load = c => c && c.def.g === 5 && QUEST.did('cup') && !QUEST.did('pour');
  RUN.raceMove = function (c, dt, go, turn, cap) {
    if (on() && c === this.raceCar && this.ride)
      cap = load(c) ? Math.min(cap, 13) : cap * (QUEST.did('lap') ? 1.32 : 1) * (c.def.g === 5 && QUEST.gears(12) ? 1.2 : 1);
    return move.call(this, c, dt, go, turn, cap);
  };
  // out in the meadow the crane sets the Turnip back on the old road and not on the track
  RUN.raceRescue = function (c, bad) {
    rescue.call(this, c, bad);
    if (bad || !on() || !load(c) || !c.fly || (Math.abs(c.x) < 25 && Math.abs(c.z) < 29)) return;
    let best = null,
      m = 1e9;
    road.forEach(([x, z], i) => {
      const n = road[Math.min(road.length - 1, i + 1)],
        a = i < road.length - 1 ? Math.atan2(n[0] - x, n[1] - z) : 1.7,
        d = Math.hypot(x - c.x, z - c.z);
      if (d > 1.5 && d < m && this.raceClear(c, x, z, a)) {
        m = d;
        best = [x, -0.1, z, a];
      }
    });
    if (best) {
      c.fly.to = best;
      c.fly.d = 0.8 + Math.min(1, m / 40);
    }
  };
  // how full the cup is, under the lap clock
  RUN.hud = function () {
    hud.call(this);
    if (!on() || !this.ride || !load(this.raceCar) || this.pickWho) return;
    const tip = (this.msg && NOW - this.msgT < 5) || NOW - this.tip < 27,
      y = (tip && !wide ? 168 : 78) + 68,
      k = QUEST.cocoa,
      hot = QUEST.sl > 12.5;
    plate(14, y, 158, 34, hot ? RED : '#0b2f7e', 0.88, 9);
    text('Cocoa', 26, y + 23, 17, { w: 700, max: 56 });
    rect(84, y + 11, 76, 12, '#fff', 0.3);
    rect(84, y + 11, 76 * k, 12, '#b9774a', 1);
  };
}
