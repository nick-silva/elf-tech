/* ===== the undersea lab: the deep water round it, and three shoals of lights that have lost their way ===== */
AREA.undersealab = (() => {
  const near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w);
  // dunes and a ridge further out, flat where people land, where the submarine is parked and where something large will want to lie down
  const height = (x, z) => {
    const d = Math.max(Math.abs(x), Math.abs(z)),
      out = ease((d - 38) / 16),
      n = 1.7 + 1.5 * Math.sin(x * 0.12 + 2) * Math.cos(z * 0.13 + 0.8) + 0.8 * Math.sin((x - z) * 0.21),
      rim = ease((d - 66) / 7),
      ridge = 3.4 * near(x, z, -57, -14, 5, 11),
      flat = Math.max(
        near(x, z, 0, 46, 15, 7),
        near(x, z, 50, 47, 12, 7),
        near(x, z, 50, -44, 16, 7),
        near(x, z, -6, -53, 6, 6),
        near(x, z, 48, 6, 11, 6),
        near(x, z, -48, -44, 7, 6),
        near(x, z, -52, 14, 9, 6),
        near(x, z, 24, 60, 7, 5)
      );
    return lerp(out * Math.max(0.15, n) * (1 - flat) + ridge * (1 - flat), 2.2, rim);
  };
  const S = ['#4f93a0', '#5a9daa', '#468996', '#66a8b0'],
    R = ['#4a6488', '#556f95', '#425b7d', '#617ca2'],
    K = ['#2f8a5a', '#3fa35f', '#247a5c', '#6db24a'];
  const crag = (g, x, y, z, a, h, b, k = 0, t = 0.8) =>
    g.color(R[(k + 40) % 4]).solid(
      [
        [x - a, y, z - b * 0.92],
        [x + a * 0.94, y, z - b],
        [x + a, y, z + b * 0.9],
        [x - a * 0.9, y, z + b],
        [x - a * t, y + h, z - b * t * 0.94],
        [x + a * t * 0.92, y + h, z - b * t],
        [x + a * t, y + h, z + b * t * 0.93],
        [x - a * t * 0.94, y + h, z + b * t]
      ],
      SIX
    );
  const stalk = (g, h, k, lean = 0) => {
    let x = 0,
      z = 0;
    g.color(K[k % 4]);
    for (let i = 0; i < 4; i++) {
      const X = Math.sin(i * 1.7 + k + lean) * 0.5,
        Z = Math.cos(i * 1.3 + k) * 0.5,
        y = (h * i) / 4,
        Y = (h * (i + 1)) / 4,
        r = 0.26 - i * 0.04;
      g.solid(
        [
          [x - r, y, z - r],
          [x + r, y, z - r],
          [x + r, y, z + r],
          [x - r, y, z + r],
          [X - r, Y, Z - r],
          [X + r, Y, Z - r],
          [X + r, Y, Z + r],
          [X - r, Y, Z + r]
        ],
        [
          [3, 2, 6, 7],
          [1, 0, 4, 5],
          [2, 1, 5, 6],
          [0, 3, 7, 4]
        ]
      );
      x = X;
      z = Z;
    }
    for (let i = 0; i < 5; i++) {
      const y = 4.6 + (i * (h - 5)) / 5,
        a = i * 2.4 + k;
      inside(g, [T3((x * y) / h, y, (z * y) / h), RY(a)], () =>
        g.color(K[(k + i) % 4]).solid(
          [
            [0, 0, -0.12],
            [0, 0.5, 0.12],
            [1.5, 0.9, 0.35],
            [3, 0.5, 0],
            [1.5, 0.5, -0.35]
          ],
          [
            [0, 1, 2],
            [0, 2, 4],
            [4, 2, 3],
            [2, 1, 0],
            [4, 2, 0],
            [3, 2, 4]
          ]
        )
      );
    }
  };
  // where bubbles come out of the ground and take people along: [x, foot, z, how high]
  const VENTS = [
    [35.4, -0.1, -43, 7.6],
    [42.4, 5.6, -50.6, 13.4],
    [-30, -0.1, 60, 9]
  ];
  return {
    hills: true,
    lines: 0.35,
    sky: ['#08304f', '#17607a', 0, 0],
    fog: '#155068',
    near: 30,
    far: 135,
    VENTS,
    stalk,
    KELP: K,
    bench: { sky: ['#0b4a78', '#46b9c4', 0], fog: '#2f97ad', mat: '#e6f6f3', shadow: [0.02, 0.16, 0.2] },
    // eight cogs out here. The order never changes, because saved games count them
    cogs: [
      [-52, 10.6, 14],
      [42.6, 9.4, 47],
      [2, 2.3, 61.4],
      [58, 12.7, -39],
      [48, 12, 6],
      [-27.4, 10.6, 60.4],
      [-52, 7.2, 48],
      [-6, 2.2, -63]
    ],
    clues: {
      0: 'The cog on the spectacles: walk up the arm that lies in the sand, and along the top of the glasses.',
      1: 'The cog on the teapot: the lid is leaning on it, round the side. Up the lid, then onto the shoulder.',
      3: 'The cog on the high rock: the bubbles by its foot will lift you. There is a second lot on the ledge.',
      4: 'The cog on the stone arch: it has a sloping end on the far side. Or jump off the submarine, if you must.',
      5: 'The cog over the anchor: stand in the bubbles beside it. They go up, and so will you.',
      6: 'The cog in the kelp sits on a rock in the middle. The rock has a lower rock for a step.'
    },
    floor(L) {
      const g = L.g,
        q = (x, z, n) => Math.abs(Math.round(x * 7.3 + z * 3.1)) % n;
      L.land(height, (x, z, y, s) => (s > 0.13 ? R[q(x, z, 4)] : y > 4.2 ? '#5b8aa6' : S[q(x, z, 4)]), {
        n: 28,
        tray: '#1f5f86',
        rim: 2.4
      });
      g.edge = hex('#8fc4c8');
      let s = 11;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 90; i++) {
        const x = r() * 128 - 64,
          z = r() * 128 - 64,
          w = 1 + r() * 2;
        if (L.h(x, z) > -0.05 || L.h(x + w, z) > -0.05 || L.h(x - w, z) > -0.05) continue;
        for (let k = 0; k < 4; k++)
          g.line(
            [x - w + (k * w) / 2, -0.07, z + Math.sin(k * 1.6 + i) * 0.3],
            [x - w + ((k + 1) * w) / 2, -0.07, z + Math.sin(k * 1.6 + 1.6 + i) * 0.3]
          );
      }
      g.edge = null;
    },
    things(L) {
      // a pair of spectacles, two storeys high. Somebody at the North Pole has been squinting since 1962
      L.put(-52, 14, g => {
        const F = '#c9973a',
          G = '#f0c766';
        for (const s of [-1, 1])
          for (let i = 0; i < 12; i++)
            inside(g, [T3(0, 4.6, s * 5.6), RX(i * 0.5236)], () => g.color(i % 2 ? F : G).box(0, 3.9, 0, 1.5, 0.8, 2.42));
        g.color(F).box(0, 7.6, 0, 1.5, 0.8, 3.4);
        for (const s of [-1, 1]) g.color(G).box(0, 6, s * 10.4, 1.6, 1, 1.4);
        g.color(F).solid(
          [
            [-0.7, 7.1, 9.6],
            [0.7, 7.1, 9.6],
            [0.7, 7.1, 11.2],
            [-0.7, 7.1, 11.2],
            [-0.7, 7.9, 9.6],
            [0.7, 7.9, 9.6],
            [0.7, 7.9, 11.2],
            [-0.7, 7.9, 11.2]
          ],
          SIX
        );
        const T = (z0, z1, c) =>
          g.color(c).solid(
            [
              [0.7, 7.1, z0],
              [17, -1.4, z0],
              [17, -1.4, z1],
              [0.7, 7.1, z1],
              [0.7, 7.9, z0],
              [17, -0.5, z0],
              [17, -0.5, z1],
              [0.7, 7.9, z1]
            ],
            SIX
          );
        T(9.2, 11.6, G);
      });
      // a teapot. It went overboard with the sleigh. Come in, there is room
      L.put(50, 47, g => {
        const P = '#f3ead2',
          Q = '#e58f6a',
          B = '#c9543f',
          n = 12,
          W = (i, r0, y0, r1, y1, c) => {
            const a = (i * Math.PI * 2) / n - Math.PI / n,
              b = a + (Math.PI * 2) / n,
              p = (r, t, y) => [Math.cos(t) * r, y, Math.sin(t) * r];
            g.color(c).solid(
              [
                p(r0 - 0.6, a, y0),
                p(r0, a, y0),
                p(r0, b, y0),
                p(r0 - 0.6, b, y0),
                p(r1 - 0.6, a, y1),
                p(r1, a, y1),
                p(r1, b, y1),
                p(r1 - 0.6, b, y1)
              ],
              [
                [3, 2, 1, 0],
                [4, 5, 6, 7],
                [2, 6, 5, 1],
                [0, 4, 7, 3],
                [1, 5, 4, 0],
                [3, 7, 6, 2]
              ]
            );
          };
        for (let i = 0; i < n; i++) {
          const door = i === 6 || i === 7;
          if (!door) {
            W(i, 7.6, -0.4, 8.6, 3.4, P);
          }
          W(i, 8.6, door ? 3.8 : 3.4, 8, 5, Q);
          W(i, 8, 5, 7, 6.6, P);
          W(i, 7, 6.6, 4.8, 7.7, i % 2 ? P : '#e9dfc3');
        }
        for (let i = 0; i < 6; i++) {
          const a = i * 0.55 - 1.35,
            r = 3.3;
          inside(g, [RY(-0.25), T3(0, 4, -8), RX(0)], () =>
            inside(g, [T3(0, Math.sin(a) * r, -Math.cos(a) * r), RX(a)], () => g.color(B).box(0, -1.05, 0, 1.3, 2.1, 1))
          );
        }
        g.color(P).solid(
          [
            [7.4, 1.6, -1.1],
            [8.4, 0.6, -1.1],
            [8.4, 0.6, 1.1],
            [7.4, 1.6, 1.1],
            [13.4, 6.4, -0.7],
            [13.9, 5.2, -0.7],
            [13.9, 5.2, 0.7],
            [13.4, 6.4, 0.7]
          ],
          [
            [0, 1, 2, 3],
            [7, 6, 5, 4],
            [3, 2, 6, 7],
            [1, 0, 4, 5],
            [2, 1, 5, 6],
            [0, 3, 7, 4]
          ]
        ); // spout
        inside(g, [RY(0.95), T3(0, 2.6, -10.4), RX(-0.98)], () => {
          g.color(Q).cyl(0, 0, 0, 5, 4.4, 0.8, 14);
          g.color(B).ball(0, -0.7, 0, 1, 8);
        });
      });
      // the high rock, with a ledge half way
      L.put(50, -44, g => {
        crag(g, -7, -0.6, -2, 6.4, 6.2, 8.4, 1, 0.86);
        crag(g, 5, -0.6, 0, 9.6, 11.6, 11.4, 2, 0.84);
        crag(g, -10.4, -0.6, 7.8, 2.6, 2.6, 2.2, 3);
        crag(g, 12.6, -0.6, 11, 3, 4.4, 2.6, 0);
      });
      // the pillar in the north. Nothing without a propeller gets up there
      L.put(-6, -53, g => {
        g.color(R[2]).cyl(0, -0.6, 0, 4.6, 3.6, 5.4, 9);
        g.color(R[1]).cyl(0.3, 4.6, 0, 3.8, 3.2, 5, 9);
        g.color(R[3]).cyl(0, 9.4, 0.2, 3.4, 3.9, 3.6, 9);
        crag(g, 5.6, -0.6, 2.4, 2.4, 2, 2, 0);
        crag(g, -4.8, -0.6, 3, 2, 3, 1.9, 1);
      });
      // an arch for people who fly submarines
      L.put(48, 6, g => {
        crag(g, 0, -0.6, -8.6, 3, 9.4, 2.8, 0, 0.9);
        crag(g, 0, -0.6, 8.6, 3, 9.4, 2.8, 1, 0.9);
        g.color(R[3]).box(0, 8.6, 0, 5, 1.6, 20.4);
        g.color(R[1]).solid(
          [
            [-2.2, -0.6, 25],
            [2.2, -0.6, 25],
            [2.2, -0.6, 10],
            [-2.2, -0.6, 10],
            [-2.2, 0.1, 25.4],
            [2.2, 0.1, 25.4],
            [2.2, 10.2, 9.8],
            [-2.2, 10.2, 9.8]
          ],
          flip(SIX)
        );
      });
      // a clam with its mouth open. It has been about to say something for years
      L.put(2, 61.4, g => {
        for (const s of [0, 1])
          for (let i = 0; i < 7; i++)
            inside(g, [T3(0, 0.1, 2.6), RY((i - 3) * 0.38), RX(s ? 0.95 : 0.06)], () =>
              g.color(i % 2 ? '#b98fd6' : '#a277c8').solid(
                [
                  [-0.4, 0, 0],
                  [0.4, 0, 0],
                  [1.3, 0.2, -5.4],
                  [-1.3, 0.2, -5.4],
                  [-0.4, 0.5, 0],
                  [0.4, 0.5, 0],
                  [1.3, 0.8, -5.6],
                  [-1.3, 0.8, -5.6]
                ],
                flip(SIX)
              )
            );
        g.color('#f6ecff').ball(0, 1.1, -0.6, 0.8, 10);
      });
      // an anchor, for something that has long since left
      L.put(-22, 63, g => {
        g.color('#3a4b5e');
        inside(g, [T3(0, 0.4, 0), RZ(-0.2)], () => {
          g.box(4, 0, 0, 12, 1.1, 1.1).box(9.2, 0, 0, 1.1, 1.1, 6);
          for (const s of [-1, 1])
            inside(g, [T3(-2, 0.5, 0), RY(s * 0.7), T3(-2.4, -0.5, 0)], () =>
              g.box(0, 0, 0, 5.4, 1.1, 1.1).box(-2.5, -0.4, 0, 1.6, 1.9, 2.2)
            );
        });
      });
      // a rock in the kelp, and the kelp
      L.put(-52, 48, g => {
        crag(g, 0, -0.8, 0, 3.4, 4.4, 3.2, 2);
        crag(g, 4, -0.8, 1.4, 2.2, 2.4, 2.2, 0);
      });
      for (const [x, z, h, k] of [
        [-44, 40, 12, 0],
        [-50, 38, 14, 1],
        [-58, 41, 11, 2],
        [-41, 50, 13, 3],
        [-46, 56, 12, 1],
        [-55, 57, 14, 0],
        [-62, 50, 12, 2],
        [-60, 60, 11, 3],
        [-49, 63, 13, 2],
        [-39, 60, 11, 0],
        [-64, 36, 13, 1]
      ])
        L.put(x, z, g => stalk(g, h, k));
      // chimneys that breathe
      for (const [x, y, z] of VENTS)
        L.put(
          x,
          z,
          g => {
            g.color(R[2]).cyl(0, 0, 0, 1.9, 1.3, 0.5, 9);
            g.color('#18334a').cyl(0, 0.5, 0, 0.8, 0.8, 0.05, 8);
          },
          { y }
        );
      // the bubble organ, or what is left of it
      L.put(24, 61, g => {
        g.color('seaWood').box(0, -0.3, 1.6, 11, 1.3, 3);
        g.color('seaBrass');
        [6.4, 7.6, 9, 7.6, 6.4].forEach((h, i) => {
          g.color(i % 2 ? '#d9a02c' : 'seaBrass')
            .cyl(-4 + i * 2, 1, 1.9, 0.72, 0.72, h - 1, 10)
            .cyl(-4 + i * 2, h, 1.9, 0.72, 1.05, 0.8, 10, false);
        });
        g.color('red').box(0, 1, 0.5, 7, 0.5, 0.8);
        g.color('white').box(0, 1.5, 0.4, 6.4, 0.12, 0.6);
      });
      for (const [x, z, k] of [
        [-66, -2, 1],
        [30, -62, 1.2],
        [-34, -62, 1],
        [66, -10, 1.1],
        [64, 66, 1],
        [-30, 40, 0.7],
        [-66, -60, 1.2],
        [22, -46, 0.8]
      ])
        L.put(x, z, g => {
          crag(g, 0, -0.9, 0, 2.6 * k, 3 * k, 2.2 * k, Math.round(k * 10));
          crag(g, 2.7 * k, -0.9, 1.2, 1.6 * k, 2 * k, 1.5 * k, 3);
        });
    }
  };
})();

QUESTS.undersealab = (() => {
  const PV2 = V3(),
    A = AREA.undersealab,
    JAR = [4.6, 1.2, -13.9],
    DOCK = [0, 0.8, 46],
    K = ['gold', 'blue', 'pink'];
  const RGB = { gold: [1.75, 1.2, 0.25], blue: [0.35, 1.35, 1.19], pink: [1.8, 0.55, 1.05] },
    TINT = { gold: '#ffd75e', blue: '#7df5e6', pink: '#ff8fd0' },
    light = (g, c) => {
      g.col = c.slice();
      return g;
    },
    sw = c => c.map((v, i) => (i === 2 ? Math.min(v, 1.18) : v)); // brighter than white is fine for red and green. Blue stays under 1.2, above that means glass
  // each shoal: where it is lost, how near he has to come, how fast it swims, how far behind it gets before it gives up, where its tower is, and how near that he has to bring it
  const SH = {
    gold: { at: [-55, 4, 52.6], r: 6.5, v: 6.5, lag: 14, tower: [-48, -0.1, -44], top: 6.7, to: 5.5 },
    blue: { at: [50, 2.6, 47], r: 5.5, v: 8.2, lag: 17, tower: [56, 11, -47], top: 6.7, to: 5.5 },
    pink: { at: [-49, 17, -6], r: 9, v: 10.4, lag: 24, tower: [-6, 13, -53], top: 5, to: 8.5 }
  };
  const lamp = k => [SH[k].tower[0], SH[k].tower[1] + SH[k].top, SH[k].tower[2]],
    has = (q, k) => !!(q.S && (q.S.v.lit >> K.indexOf(k)) & 1),
    lit = q => K.filter(k => has(q, k)).length,
    all = q => q.did('three'),
    mix = (a, b, k) =>
      '#' +
      hex(a)
        .map((v, i) =>
          Math.round(clamp(lerp(v, hex(b)[i], k)) * 255)
            .toString(16)
            .padStart(2, '0')
        )
        .join('');
  const way = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
  /* ---- the ray: once round everything, over the roof and under the arch of the evening ---- */
  const TRIP = 46,
    path = t => {
      const a = t * Math.PI * 2,
        e = ease(Math.min(1, Math.min(t, 1 - t) * 6));
      return [
        lerp(DOCK[0], Math.sin(a) * 39, e),
        lerp(DOCK[1], 13.5 + 5 * Math.sin(a * 2 + 0.6), e),
        lerp(DOCK[2], 3 + Math.cos(a) * 39, e)
      ];
    };
  // how he arrives: out of the dark behind the lab, over the roof, and down onto the sand
  const come = k => {
    const e = ease(k);
    return [
      Math.sin(e * 5) * 5 * (1 - e),
      lerp(17, DOCK[1], ease((k - 0.62) / 0.38)) + 9 * Math.sin(Math.PI * clamp(k * 1.25)),
      lerp(-92, DOCK[2], e)
    ];
  };
  const fish = (g, c, n, r, big = 1) => {
    for (let i = 0; i < n; i++) {
      const a = i * 2.399,
        R = r * (0.35 + 0.65 * Math.sqrt((i + 0.5) / n)),
        y = Math.sin(i * 1.9) * r * 0.5;
      inside(g, [T3(Math.cos(a) * R, y, Math.sin(a) * R), RY(-a), new THREE.Matrix4().makeScale(big, big, big)], () => {
        light(g, i % 3 ? c : sw(c.map(v => v * 0.72 + 0.3)));
        g.solid(
          [
            [0, 0, 0.62],
            [0.24, 0, 0],
            [0, 0.3, 0.02],
            [-0.24, 0, 0],
            [0, -0.3, 0.02],
            [0, 0, -0.42],
            [0, 0.34, -0.8],
            [0, -0.34, -0.8]
          ],
          [
            [0, 1, 2],
            [0, 2, 3],
            [0, 3, 4],
            [0, 4, 1],
            [5, 2, 1],
            [5, 3, 2],
            [5, 4, 3],
            [5, 1, 4],
            [5, 6, 7],
            [5, 7, 6]
          ]
        );
      });
    }
  };
  const coral = (g, h, k) => {
    const C = { gold: ['#c97a4a', '#b5663c'], blue: ['#5f7fb0', '#4d6b9c'], pink: ['#a7638f', '#8f4f7c'] }[k];
    for (let i = 0; i < 4; i++)
      g.color(C[i % 2]).cyl(
        Math.sin(i * 2) * 0.2,
        (h * i) / 4,
        Math.cos(i * 2) * 0.2,
        1.35 - i * 0.2,
        1.1 - i * 0.18,
        h / 4 + 0.02,
        8
      );
    for (let i = 0; i < 5; i++)
      inside(g, [T3(0, h * (0.3 + i * 0.11), 0), RY(i * 2.3), RZ(-0.8)], () => {
        g.color(C[(i + 1) % 2])
          .cyl(0, 0.4, 0, 0.4, 0.28, 1.9, 6)
          .ball(0, 2.4, 0, 0.42, 6);
      });
    for (let i = 0; i < 6; i++)
      inside(g, [T3(0, h - 0.3, 0), RY(i * 1.047), RZ(-0.45)], () => g.color(C[0]).box(0.5, 0.4, 0, 0.3, 1.9, 0.5));
  };
  const TALK = {
    gold: {
      who: ['seapenny', 'seaclonk'],
      say: 'Gold tower lit. They came all that way behind you, on fins the size of a raisin.',
      hints: [
        {
          seapenny: 'My finder went ping in the kelp. I dug. It was a fish, looking at me. We both said sorry.',
          seaclonk: 'There is something golden in the tall kelp. I thought it was my lunch tin. It winked.'
        },
        {
          seapenny:
            'The gold ones are in the kelp forest. They will follow the jar, but they have very short fins. Do not run off on them.',
          seaclonk: 'Gold fish follow that jar. Slowly. Like me on stairs. Wait for them now and then.'
        },
        {
          seapenny:
            'Take the jar to the kelp, front left. When the gold shoal joins you, lead it to the brown coral tower, back left. Stop when it falls behind.',
          seaclonk:
            'Kelp, front left. Tower, back left, past the big spectacles. Walk, stop, let them catch up, walk. That is the whole trick.'
        }
      ]
    },
    blue: {
      who: ['searipple', 'seabrine'],
      say: 'Blue tower lit. I had always wondered what that rock was for. It was for this.',
      hints: [
        {
          searipple: 'I heard humming in the old teapot. It was not my mother. She hums louder.',
          seabrine: 'Someone sent me a paper on life inside teapots. I thought it was a joke. I owe someone an apology.'
        },
        {
          searipple: 'The blue ones moved into the teapot. Their tower is on the high rock, and the only way up is bubbles.',
          seabrine:
            'Warm water rises, and it is not fussy about what it takes along. There is a vent at the foot of the high rock.'
        },
        {
          searipple:
            'Walk into the teapot, front right, with the jar. Then to the high rock, back right. Stand in the bubbles, twice, and bring them to the tower on top.',
          seabrine:
            'Teapot, front right. High rock, back right. Step into the bubbles at its foot, then into the ones on the ledge. The tower is on top.'
        }
      ]
    },
    pink: {
      who: ['seadunk', 'seawick'],
      say: 'Pink tower lit. That was some very tidy driving, and nobody lost a mirror.',
      hints: [
        {
          seadunk:
            'Something pink was following my headlamps last night. Big crowd. No manners. They all had their high beams on.',
          seawick: 'Pink ones, up near the surface. They only care for a proper lamp. I respect that.'
        },
        {
          seadunk: 'The pink ones will not look at a jar. They like headlamps. Take the Marmalade. Up is up and down is down.',
          seawick: 'Their tower is on top of the pillar in the north. Nobody walks up that. You want something with a propeller.'
        },
        {
          seadunk:
            'Board the submarine and go up, over the big spectacles on the left. Lamp on. When they join you, fly to the pillar behind the lab.',
          seawick:
            'Submarine, lamp on, up high on the left. Collect the pink ones. Then to the tall pillar behind the lab, and close to the tower on top.'
        }
      ]
    }
  };
  // the three shoals can be brought home in any order, so what people say is about one that is still missing
  const one = (id, n) => ({
    id,
    kind: 'when',
    hold: 0,
    test: q => lit(q) > n,
    get now() {
      const q = QUEST,
        m = q.on && q.on === QUESTS.undersealab && q.S && !q.did(id) ? K.filter(k => !has(q, k)) : K;
      return TALK[q.shLead && m.includes(q.shLead) ? q.shLead : m.includes(K[n]) ? K[n] : m[0]];
    },
    get who() {
      return this.now.who;
    },
    get hints() {
      return this.now.hints;
    },
    glint: q =>
      K.filter(k => !has(q, k)).map(k => {
        const s = q.shoal && q.shoal[k];
        return s && s.on ? lamp(k) : s ? [s.x, s.y, s.z] : SH[k].at;
      }),
    say: [
      'One tower lit. Two to go. The water looks better already.',
      'Two towers. I can read my own handwriting out there now. It still says biscuits.',
      'All three. Look at the sea floor. Look at it! And, um. Look behind the lab. Something is getting up.'
    ][n],
    done:
      n === 2
        ? q => {
            q.shAll = NOW;
            SND.seablub(9);
            buzz([40, 60, 200]);
          }
        : null
  });
  const saddle = g => {
    g.color('#8a5a3a').box(0, 0.82, -0.4, 5.2, 0.35, 6.4);
    g.color('seaBrass');
    for (const s of [-1, 1]) g.box(s * 2.5, 1.17, -0.9, 0.22, 0.95, 5);
    g.box(0, 1.17, -3.5, 5.2, 0.95, 0.22);
    g.color('red').box(0, 1.17, -2.7, 3.6, 0.5, 1.1);
  };
  return {
    name: 'The Old Light',
    lock: 'It used to be brighter down here. Nobody remembers who had the switch.',
    nudge:
      'Five small rings under your name. The sea floor used to glow, and then somebody lost the lights. Ask around. Start with whoever knows plankton.',
    trophy(g) {
      g.color('#1c5f8f').cyl(0, 0, 0, 1.05, 0.95, 0.3, 16);
      g.color('#5f7fb0').cyl(0, 0.28, 0, 0.5, 0.22, 0.9, 8);
      inside(g, [T3(0, 1.95, 0), RY(Math.PI), RX(-1), RZ(0.14), new THREE.Matrix4().makeScale(0.122, 0.122, 0.122)], () => {
        body(g, 1);
        wing(g, 1, 1);
        wing(g, -1, 1);
        inside(g, [T3(0, 0.2, -5.4)], () => tail(g));
      });
      for (let i = 0; i < 3; i++) {
        light(g, RGB[K[i]]);
        g.ball(Math.sin(i * 2.094) * 0.72, 0.42, Math.cos(i * 2.094) * 0.72, 0.17, 6);
      }
    },
    gears: {
      why: '21 gold cogs belong to the bubble organ at the front, by the big clam. It runs the vents, and little fish like the tune.',
      rack: i => {
        const a = (i / 21) * Math.PI * 2;
        return [24 + Math.sin(a) * 6.1, 7.2 + Math.cos(a) * 4.4, 61.6, 0, 0.72];
      },
      marks: [
        [5, 'Five cogs, and the organ is humming. The little gold fish swim faster when there is a tune. So do I.'],
        [12, 'Twelve cogs. The vents have found their second wind. Mind the ceiling. There is no ceiling.']
      ],
      all: 'All 21 cogs, and the organ plays like new. The shoals have asked if they may come along with you from now on. I said yes for you.'
    },
    still(g) {
      // what waits for light, and the soft part of the kelp, which nobody bumps into
      for (const k of K) {
        const [x, y, z] = SH[k].tower;
        g.at(x, y, z);
        coral(g, SH[k].top - 0.9, k);
        g.at();
      }
      let s = 21;
      const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 46; i++) {
        const x = -51 + (r() - 0.5) * 27,
          z = 49 + (r() - 0.5) * 28,
          y = RUN.w.floor(x, z, 4, true),
          h = 2.2 + r() * 3;
        if (y > 3) continue;
        g.at(x, y - 0.1, z, r() * 6);
        g.color(A.KELP[i % 4]);
        g.anim = [1, i, 0.8, 0.12];
        for (const a of [0, 2.1, 4.2])
          inside(g, [RY(a)], () =>
            g.solid(
              [
                [0.1, 0, -0.22],
                [0.1, 0, 0.22],
                [0.7, h * 0.55, 0.3],
                [0.7, h * 0.55, -0.3],
                [1.3, h, 0]
              ],
              [
                [0, 1, 2, 3],
                [3, 2, 4],
                [3, 2, 1, 0],
                [4, 2, 3]
              ]
            )
          );
        g.anim = [0, 0, 0, 0];
      }
      g.at();
    },
    parts: {
      jar: {
        at: JAR,
        mid: 1,
        draw(g) {
          g.color('#bfe9ff').cyl(0, 0, 0, 0.5, 0.56, 1.1, 10);
          g.color('seaBrass').cyl(0, 1.1, 0, 0.5, 0.46, 0.2, 10).cyl(0, -0.05, 0, 0.58, 0.56, 0.12, 10);
          for (let i = 0; i < 7; i++) {
            light(g, i % 2 ? [0.6, 1.9, 1.1] : [1.5, 1.8, 0.7]);
            g.ball(Math.sin(i * 2) * 0.56, 0.25 + i * 0.12, Math.cos(i * 2) * 0.56, 0.12, 5);
          }
          g.color('seaBrass')
            .box(0, 1.55, 0, 0.9, 0.1, 0.1)
            .box(-0.42, 1.25, 0, 0.08, 0.32, 0.1)
            .box(0.42, 1.25, 0, 0.08, 0.32, 0.1);
        },
        pose(m, q) {
          if (!q.did('jar')) return;
          const p = RUN.p;
          m.makeRotationY(RUN.h)
            .setPosition(p.x, p.y, p.z)
            .multiply(T3(-0.95, 0.95 + Math.sin(NOW * 2) * 0.05, 0.35))
            .multiply(new THREE.Matrix4().makeScale(0.8, 0.8, 0.8));
          if (RUN.seaIn) m.multiply(T3(1.2, 0.5, -0.6));
        }
      },
      ...Object.fromEntries(
        K.map(k => [
          k,
          {
            at: SH[k].at,
            draw: g => fish(g, RGB[k], 15, 2.1, 1.15),
            pose(m, q) {
              const s = q.shoal && q.shoal[k];
              if (!s) return;
              const R = s.wide;
              m.makeRotationY(-NOW * (s.home ? 1.5 : 1.1) - K.indexOf(k))
                .scale(PV3(R, R * 0.8, R))
                .setPosition(s.x, s.y + Math.sin(NOW * 1.3 + s.x) * 0.25, s.z);
            }
          }
        ])
      ),
      ...Object.fromEntries(
        K.map(k => [
          'l' + k,
          {
            at: lamp(k),
            hide: q => q.glide('l' + k, has(q, k) ? 1 : 0, 1.4) < 0.02,
            draw(g) {
              light(g, RGB[k]).ball(0, 0, 0, 1.05, 12);
              for (let i = 0; i < 8; i++)
                inside(g, [RY(i * 0.785)], () =>
                  light(g, sw(RGB[k].map(v => v * 0.8 + 0.2))).solid(
                    [
                      [1.2, 0.1, -0.25],
                      [1.2, 0.1, 0.25],
                      [2.3, 0.7, 0],
                      [1.2, -0.2, 0]
                    ],
                    [
                      [0, 1, 2],
                      [1, 3, 2],
                      [3, 0, 2],
                      [0, 3, 1]
                    ]
                  )
                );
            },
            pose(m, q) {
              const v = q.glide('l' + k, has(q, k) ? 1 : 0, 1.4) * (1 + 0.07 * Math.sin(NOW * 2.2));
              m.multiply(RY(NOW * 0.4)).scale(PV3(v, v, v));
            }
          }
        ])
      ),
      // the sea floor, edge to edge
      glow: {
        at: [0, 0, 0],
        hide: q => q.glide('glow', all(q) ? 1 : 0, 4) < 0.01,
        draw(g) {
          g.noEdge = true;
          const C = [
            [0.4, 1.5, 1.1],
            [0.35, 1.25, 1.18],
            [1.5, 0.6, 1.15],
            [1.6, 1.25, 0.4]
          ];
          const dot4 = (x, z, r, c) => {
            const y = RUN.w.floor(x, z, 30, true);
            if (y < -0.5) return;
            const v = [
              [x - r, y + 0.09, z],
              [x, y + 0.09, z + r],
              [x + r, y + 0.09, z],
              [x, y + 0.09, z - r]
            ];
            const e = v.map(([a, , b]) => RUN.w.floor(a, b, y + 1.2, true));
            if (e.some(h => Math.abs(h - y) > 0.8)) return;
            light(g, c).solid(
              v.map(([a, , b], i) => [a, e[i] + 0.1, b]),
              [[0, 1, 2, 3]]
            );
          }; // seven long arms, like a galaxy that sank
          for (let a = 0; a < 7; a++)
            for (let i = 0; i < 46; i++) {
              const d = 25 + i * 1.02,
                t = a * 0.8976 + i * 0.035,
                x = Math.sin(t) * d,
                z = Math.cos(t) * d;
              if (Math.max(Math.abs(x), Math.abs(z)) < 71) dot4(x, z, 0.42 + (i % 4 === 0 ? 0.4 : 0), C[(a + (i % 4 === 0)) % 4]);
            }
          let s = 3;
          const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
          for (let i = 0; i < 330; i++) {
            const x = r() * 140 - 70,
              z = r() * 140 - 70;
            if (Math.abs(x) < 17 && Math.abs(z) < 21) continue;
            dot4(x, z, 0.18 + r() * 0.3, C[i % 4]);
          }
          g.noEdge = false;
        },
        pose(m, q) {
          const v = q.glide('glow', all(q) ? 1 : 0, 4);
          m.makeScale(v, 1, v);
        }
      },
      ray: {
        at: [0, -60, 0],
        solid(g) {
          g.box(0, -0.7, -0.2, 6.8, 1.5, 10.6)
            .box(0, 0.82, -0.4, 5.2, 0.35, 6.4)
            .box(0, 1.17, -3.5, 5.2, 0.95, 0.22)
            .box(0, 1.17, -2.7, 3.6, 0.5, 1.1);
          for (const s of [-1, 1]) g.box(s * 2.5, 1.17, -0.9, 0.22, 0.95, 5).box(s * 6, -0.35, -0.4, 5.4, 0.7, 5.4);
        },
        draw: g => body(g),
        pose(m, q) {
          m.copy(ride(q));
        }
      },
      ...Object.fromEntries(
        [1, -1].map(s => [
          s > 0 ? 'wingR' : 'wingL',
          {
            at: [0, -60, 0],
            draw: g => wing(g, s),
            pose(m, q) {
              m.copy(q.rayM).multiply(
                pivot(s * 3.2, 0.1, 0, 0, 0, s * Math.sin(NOW * (q.trip ? 1.9 : 1.1)) * (q.trip || q.shCome < 1 ? 0.2 : 0.07))
              );
            }
          }
        ])
      ),
      tail: {
        at: [0, -60, 0],
        draw: g => tail(g),
        pose(m, q) {
          m.copy(q.rayM)
            .multiply(T3(0, 0.2, -5.4))
            .multiply(RY(Math.sin(NOW * 1.2) * 0.22))
            .multiply(RX(Math.sin(NOW * 0.9) * 0.1));
        }
      }
    },
    steps: [
      {
        id: 'jar',
        kind: 'when',
        who: ['seabrine', 'seanori'],
        hold: 0,
        test: q => !!q.shJar,
        glint: () => [[JAR[0], JAR[1] + 0.8, JAR[2]]],
        say: 'That is a jar of glow. Little lights follow it about, like Clonk follows soup. There are three dark towers out there, and three lost shoals.',
        hints: [
          {
            seabrine:
              'I had a second jar of plankton. A bright one. I put it down by the fish tank so that I would not forget it. I have forgotten it.',
            seanori: 'The Doctor left a glowing jar downstairs. I nearly made soup with it, dear. It hummed at me.'
          },
          {
            seabrine: 'It glows, and glowing things like company. If you are going out in the dark, take my bright jar along.',
            seanori: 'Take that jar out for a walk, dear. It is on the lab floor, at the back. It is no good to anybody in there.'
          },
          {
            seabrine:
              'Go in at the hatch. My bright jar stands on the floor at the back, on the right of the fish tank. Press Take jar.',
            seanori: 'Ground floor, all the way to the back, on the right of the fish tank. Press Take jar. Wipe your feet.'
          }
        ]
      },
      one('one', 0),
      one('two', 1),
      one('three', 2),
      {
        id: 'ray',
        kind: 'when',
        who: ['seawick', 'seaclonk'],
        hold: 0.9,
        test: q => q.aboard === 'ray' && q.shCome >= 1,
        glint: () => [[DOCK[0], 2.6, DOCK[2]]],
        say: 'He says good evening, and are you comfortable. And one more thing: the water knows you now. Press Jump as often as you like. You can swim.',
        hints: [
          {
            seawick: 'So that is who used to switch the sea on. I have been writing him rude notes for eleven years.',
            seaclonk: 'BONG. Sorry. That was me falling over. Have you SEEN him?'
          },
          {
            seawick:
              'He has laid himself down on the sand in front. That is a seat on his back. I would say he is offering you a lift.',
            seaclonk:
              'He is waiting on the sand, straight out from the hatch. He took his moustache off to say hello. No, it is back on.'
          },
          {
            seawick: 'Go out of the hatch, straight ahead over the sand, and hop onto the seat on the back of the big ray.',
            seaclonk: 'Straight out over the sand in front. Hop up onto his back, stand on the brown deck, and wait a moment.'
          }
        ]
      }
    ],
    chat: {
      seapenny: [
        'There is a pair of glasses out there the size of a bus. Whoever lost them has not seen them. That is the problem.',
        'I looked in the giant clam. It has a pearl. I shut my eyes and backed out politely.',
        'Finders keepers does not count if you find it in somebody’s kitchen. I have been told.'
      ],
      seadunk: [
        'I parked under the stone arch once. For a week. I could not find reverse.',
        'Bubbles go up. Submarines go up. Prices go up. Only the soup goes down.',
        'The Marmalade does twelve miles to the jar.'
      ],
      seabrine: [
        'Nine out of ten living things in the deep sea can make their own light. I am the tenth. It is a sore point.',
        'An octopus has nine brains. It still forgets where it put its keys.',
        'That high rock used to be a volcano. It has retired. It gives lectures.'
      ],
      seanori: [
        'There is a teapot out there big enough for everybody. Finally, somebody who understands catering.',
        'Salt? No, dear. Look around you.',
        'If you go out, take a scarf. It will not help, but take a scarf.'
      ],
      seawick: [
        'I have a lamp, a mop and a view. That is three more things than most people.',
        'The kelp grows so fast you can hear it. It sounds like somebody ironing.',
        'Do not tap the dome. Something out there taps back, and it has better rhythm.'
      ],
      searipple: [
        'Sea cucumbers are not vegetables. Tell Nana Nori. Tell her soon.',
        'The anchor by the kelp belongs to my uncle. He says he will be back for it. He said that in 1740.',
        'Spectacles, teapots, sleighs. People keep dropping things on us. Has anybody up there tried pockets?'
      ],
      seaclonk: [
        'I went into the kelp and came out the same side. Twice.',
        'Pressure down here is like an elephant standing on a postcard. I brought a thick postcard.',
        'I sneezed in this helmet once. It is still a sad memory.'
      ]
    },
    banter: [
      [
        ['seapenny', 'Captain, is that your submarine?'],
        ['seadunk', 'Depends. Has it hit something?']
      ],
      [
        ['seabrine', 'Did somebody move my mud?'],
        ['seanori', 'Which one, dear? Labelled or gravy?']
      ],
      [
        ['searipple', 'Clonk, what is the time?'],
        ['seaclonk', 'BONG.'],
        ['searipple', 'One o’clock. Thank you.']
      ],
      [
        ['seaclonk', 'Penny, have you found my other boot?'],
        ['seapenny', 'I have found four. None of them is speaking to me.']
      ],
      [
        ['seawick', 'Lovely evening.'],
        ['seanori', 'It is noon, dear.'],
        ['seawick', 'Lovely noon.']
      ]
    ],
    again: [12, -0.1, 40],
    far: q => (q.aboard === 'ray' ? 7 : 0),
    begin(q) {
      q.trip = q.wait = 0;
      q.shJar = false;
      q.shLead = null;
      q.shSaid = {};
      q.shCome = q.did('three') ? 1 : 0;
      q.rayM = M4();
      q.shGlow = null;
      q.S.v.lit = q.did('three') ? 7 : q.S.v.lit & 7;
      const need = ['one', 'two', 'three'].filter(k => q.did(k)).length;
      for (const k of K) if (lit(q) < need && !has(q, k)) q.S.v.lit |= 1 << K.indexOf(k);
      if (!q.did('jar')) q.S.v.lit = 0;
      q.shoal = {};
      for (const k of K)
        q.shoal[k] = has(q, k)
          ? { x: lamp(k)[0], y: lamp(k)[1], z: lamp(k)[2], home: true, on: false, way: [], wide: 1.5 }
          : lost(k);
      ride(q);
    },
    restart(q) {
      q.trip = q.wait = 0;
      q.shJar = false;
      q.shLead = null;
      q.shCome = 0;
      q.aboard = null;
      q.S.v.lit = 0;
      for (const k of K) q.shoal[k] = lost(k);
    },
    acts(q, p) {
      const L = [],
        put = (at, r, label, fn) => L.push({ at, r, label, fn });
      if (q.step && q.step.id === 'jar')
        put(JAR, 2.6, 'Take jar', () => {
          q.shJar = true;
          SND.lift();
          SND.seablub(4);
          buzz(20);
        });
      if (Math.hypot(p.x - 24, p.z - 59.6) < 4 && p.y < 3)
        put([p.x + 1.9, p.y, p.z], 2, 'Play', () => {
          const n = (QUESTS.undersealab.tune = ((QUESTS.undersealab.tune ?? -1) + 1) % 4);
          SND.song([
            0.17,
            [
              'organ 50 57 62 64 69:2 66 62:3',
              'organ 55 59 62 67 66 62 64:4',
              'organ 45 52 57 61 64:2 62 57:3',
              'organ 38+50 57 62 38+66 69 71 74:5'
            ][n],
            'drum o . o . o o'
          ]);
          RUN.seaPuff(24, 9, 61.6, 14, 4);
          if (NOW - (q.shPlay || -99) > 14) {
            q.shPlay = NOW;
            RUN.tell(
              q.gears(21)
                ? 'Every pipe works. That is Ripple’s mother, singing along.'
                : ['Mostly bubbles, with some music in it.', 'That pipe has a crab in it. He is getting better.'][n % 2]
            );
          }
        });
      return L;
    },
    frame(q, dt) {
      const p = RUN.p,
        sub = RUN.seaSub,
        fast = q.gears(5);
      // vents: in with a hop or a step, and up
      if (dt && !RUN.ride && !RUN.lift && q.aboard !== 'ray')
        for (const [x, y, z, top] of A.VENTS) {
          const h = top + (q.gears(12) ? 2.4 : 0);
          if (Math.hypot(p.x - x, p.z - z) < 1.75 && p.y > y - 0.4 && p.y < h) {
            if (NOW - (q.shVent || -9) > 1.2) {
              SND.seablub(5);
              buzz(12);
            }
            q.shVent = NOW;
            RUN.v.y = Math.max(RUN.v.y, Math.min(9.2, 3 + (h - p.y) * 3));
            RUN.air = Math.max(RUN.air, 0.2);
            RUN.jumps = 1;
          }
        }
      for (const [x, y, z, top] of A.VENTS)
        if (Math.random() < dt * 5 && Math.hypot(p.x - x, p.z - z) < 60)
          RUN.seaPuff(x, y + 0.6 + Math.random() * (top - y) * 0.7, z, 1, 0.7);
      // the shoals. A lost one waits. One that has seen the light follows the very way he went, as fast as it can
      if (q.did('jar') && q.shoal)
        for (const k of K) {
          const s = q.shoal[k],
            d = SH[k];
          if (s.home) {
            const pal = q.gears(21) && q.done,
              i = K.indexOf(k),
              t = pal
                ? [p.x + Math.sin(NOW * 0.5 + i * 2.1) * 3.4, p.y + 3.2 + i * 0.9, p.z + Math.cos(NOW * 0.5 + i * 2.1) * 3.4]
                : lamp(k);
            s.wide = lerp(s.wide, pal ? 0.8 : 1.5, Math.min(1, dt * 2));
            glideTo(s, t, pal ? 12 : 9, dt);
            continue;
          }
          const pink = k === 'pink' && sub,
            L = pink ? sub : p,
            seen = pink ? RUN.seaIn && !sub.fly : !RUN.seaIn && q.aboard !== 'ray',
            ly = pink ? L.y : L.y + 2.6,
            dist = Math.hypot(s.x - L.x, (s.y - ly) * 0.8, s.z - L.z),
            end = lamp(k),
            T = pink ? [L.x, L.y, L.z] : [L.x, L.y + 1.5, L.z];
          if (!s.on) {
            if (seen && dist < d.r) {
              if (pink && !sub.lamp) {
                once(q, 'lamp', 'They are looking at your headlamps. Those are off. Press Lamp, or L.');
                continue;
              }
              s.on = true;
              s.way = [];
              q.shLead = k;
              q.T = Math.min(q.T, 60);
              SND.relay(K.indexOf(k) + 1);
              SND.seablub(5);
              buzz(20);
              q.puff(s.x, s.y, s.z, 24, ['#fff', TINT[k]], 200);
              if (s.met)
                RUN.tell(
                  [
                    'And they are off again.',
                    'Back together. They were very brave.',
                    'There you are. They were starting a small song about you.'
                  ][(q.shBack = (q.shBack || 0) + 1) % 3]
                );
              else {
                s.met = 1;
                RUN.tell(
                  k === 'pink' && !sub
                    ? 'No submarine today, so they follow your jar. Their tower is the tall pillar behind the lab. Walk to the foot of it and they do the rest.'
                    : {
                        gold: 'The gold ones like your jar. They will follow it, but they are slow. Look round now and then. Their tower is dark brown, back left.',
                        blue: 'Hello, blue ones. They come out of the pot and after the jar. Their tower stands on the high rock, back right. Nothing walks up there.',
                        pink: 'They like your headlamps. Lead them to the tower on the tall pillar, behind the lab. Smoothly, please. They are holding hands.'
                      }[k]
                );
              }
            }
            continue;
          }
          // breadcrumbs
          const w = s.way,
            e = w.length ? w[w.length - 1] : [s.x, s.y, s.z];
          if (seen && Math.hypot(T[0] - e[0], T[1] - e[1], T[2] - e[2]) > 1.1) {
            w.push(T);
            if (w.length > 90) w.shift();
          }
          for (let i = w.length - 1; i > 0; i--)
            if (Math.hypot(w[i][0] - s.x, w[i][1] - s.y, w[i][2] - s.z) < 3.4) {
              w.splice(0, i);
              break;
            }
          /* no need to swim his detours */ let v = d.v * (fast && k === 'gold' ? 1.32 : 1) * dt;
          if (dist > (pink ? 5.5 : 3))
            while (v > 0 && w.length) {
              const c = w[0],
                x = c[0] - s.x,
                y = c[1] - s.y,
                z = c[2] - s.z,
                l = Math.hypot(x, y, z);
              if (l < 0.3) {
                w.shift();
                continue;
              }
              const m = Math.min(v, l);
              s.x += (x / l) * m;
              s.y += (y / l) * m;
              s.z += (z / l) * m;
              v -= m;
              if (m === l) w.shift();
            }
          s.wide = lerp(s.wide, 0.85, Math.min(1, dt * 2));
          if (Math.random() < dt * 4) q.puff(s.x, s.y, s.z, 2, [TINT[k]], 50);
          const lag = dist > d.lag;
          if (dist > d.lag * 0.68 && dist <= d.lag)
            once(
              q,
              'slow' + k,
              k === 'gold'
                ? 'Wait for them a moment. They are paddling as hard as they can.'
                : 'Not so fast. They are getting smaller in the mirror.'
            );
          if (lag || (!seen && dist > d.r + 3)) {
            s.on = false;
            s.way = [];
            q.shLead = null;
            SND.nope();
            RUN.tell(
              k === 'pink'
                ? 'The pink ones have lost sight of your lamps. They wait where they are. Go back and pick them up.'
                : 'They have lost sight of you, so they stopped. They wait right there. Go back a little and they will join you.'
            );
            continue;
          }
          if (
            seen &&
            Math.hypot(L.x - end[0], L.z - end[2]) < d.to + (k === 'pink' && !sub ? 5 : 0) &&
            ((k === 'pink' && !sub) || Math.abs((pink ? L.y : L.y + 3) - end[1]) < (pink ? 7 : 6)) &&
            dist < d.lag * 0.8
          ) {
            s.on = false;
            s.home = true;
            s.way = [];
            q.shLead = null;
            q.S.v.lit |= 1 << K.indexOf(k);
            q.keep();
            q.T = 0;
            const n = lit(q);
            SND.fanfare();
            buzz([20, 40, 90]);
            for (let i = 0; i < 3; i++) setTimeout(() => q.puff(end[0], end[1], end[2], 40, ['#fff', TINT[k]], 340), i * 260);
            RUN.seaPuff(end[0], end[1], end[2], 12, 1.4);
            q.shNext = n < 3 ? TALK[k].say : null;
            q.shNextT = NOW + 7;
          }
        }
      if (q.shNext && NOW > q.shNextT) {
        RUN.tell(q.shNext);
        q.shNext = null;
      }
      for (const k of K)
        if (has(q, k)) {
          const a = lamp(k),
            v = q.glide('l' + k, 1, 1.4);
          q.beam([a[0], a[1], a[2]], [a[0], a[1] + 26 * v, a[2]], 0.5);
        }
      // he gets up, comes over, and lies down in front
      if (q.did('three')) {
        const was = q.shCome;
        if (dt && was < 1 && !(q.shAll && NOW - q.shAll < 4)) {
          q.shCome = Math.min(1, was + dt / 11);
          if (was <= 0.02 && q.shCome > 0.02) deep(0);
          if (was < 0.5 && q.shCome >= 0.5) {
            deep(1);
            RUN.tell('Oh. Oh my. That is not a cloud. That is the Old Light. My grandmother told me about him.');
          }
          if (was < 0.9 && q.shCome >= 0.9 && sub && !RUN.seaIn && !sub.fly && Math.hypot(sub.x - DOCK[0], sub.z - DOCK[2]) < 14)
            RUN.seaCarry(SEA.dock, 'home');
          if (q.shCome >= 1) {
            SND.thud();
            for (let i = 0; i < 5; i++) RUN.seaPuff(DOCK[0], 1, DOCK[2], 4, 7);
          }
        }
      } else q.shCome = 0;
      // whoever stands where he lies down goes on his back
      if (q.shUp && RUN.lift === q.shUp) q.shUp.to = V3(0, 2, 0).applyMatrix4(q.rayM).toArray();
      else {
        q.shUp = null;
        if (
          dt &&
          q.did('three') &&
          ((q.shCome > 0.84 && q.shCome < 1) || q.trip > 0.93) &&
          !RUN.lift &&
          !RUN.ride &&
          !RUN.seaIn &&
          q.aboard !== 'ray'
        ) {
          const e = V3(p.x, p.y, p.z).applyMatrix4(M4().copy(q.rayM).invert());
          if (Math.abs(e.x) < 4.4 && Math.abs(e.z) < 7.6 && e.y < 1.2 && e.y > -3.4) {
            RUN.lift = q.shUp = { to: V3(0, 2, 0).applyMatrix4(q.rayM).toArray(), from: p.toArray(), t: 0, d: 0.7, up: 2.4 };
            RUN.v.set(0, 0, 0);
            RUN.stuck = RUN.pen = null;
            SND.lift();
            SND.seablub(6);
            buzz(20);
            RUN.tell('You were lying in his bed, so he moved you over. He is very polite about it.');
          }
        }
      }
      const on = q.aboard === 'ray';
      if (q.did('ray')) {
        if (!q.trip) {
          q.wait = on ? q.wait + dt : 0;
          if (q.wait > 1.3) {
            q.trip = 1e-4;
            q.wait = 0;
            deep(1);
            SND.swoosh();
          }
        } else {
          const t = q.trip,
            v = Math.min(1, 0.3 + Math.min(t, 1 - t) * 12);
          q.trip = t + (dt / TRIP) * v * 1.12;
          if (Math.random() < dt * 6) {
            const e = q.rayM.elements;
            q.puff(
              e[12] + (Math.random() - 0.5) * 12,
              e[13],
              e[14] + (Math.random() - 0.5) * 12,
              3,
              ['#7df5e6', '#ffd75e', '#ff8fd0'],
              60
            );
          }
          if (q.trip >= 1) {
            q.trip = 0;
            q.wait = -5;
            if (on)
              RUN.tell('Back on the sand. Stay where you are and he goes round again. He has nothing else on until spring.');
          }
        }
        // the water knows him now: he can swim
        if (RUN.air && RUN.jumps >= 2 && p.y < 25 && !RUN.lift) RUN.jumps = 1;
      }
      // how light it is
      const n = K.reduce((a, k) => a + q.glide('day' + k, has(q, k) ? 1 : 0, 3), 0) / 3,
        g = q.glide('glow', all(q) ? 1 : 0, 4),
        key = n + g * 9;
      if (key !== q.shGlow || !dt) {
        q.shGlow = key;
        const c = mix(mix('#155068', '#1c6f8c', n), '#1d3f94', g);
        A.fog = c;
        A.sky = [mix(mix('#08304f', '#0c4470', n), '#120f45', g), mix(mix('#17607a', '#2283a0', n), '#2c56b8', g), 0.9 * g, 0];
        SEA.haze.set(...hex(c));
        for (const o of [
          kit,
          RUN.o,
          RUN.lever,
          RUN.cogs && RUN.cogs.o,
          ...(RUN.doors || []).map(d => d.o),
          ...B.loose.map(v => v.o),
          ...(RUN.seaThings || []),
          ...(RUN.seaShoal || []).map(b => b.o)
        ])
          if (o && o.seaHaze) o.u.uFog.value.copy(SEA.haze);
        if (AREAS.o) AREAS.o.u.uGlow.value = -0.25 + 0.45 * n - 1.45 * g;
      }
      if (q.o) q.o.u.uT.value = NOW;
    }
  };
  function PV3(x, y, z) {
    return PV2.set(x, y, z);
  }
  function lost(k) {
    const [x, y, z] = SH[k].at;
    return { x, y: k === 'pink' && !RUN.seaSub ? 5 : y, z, home: false, on: false, way: [], wide: 1 };
  }
  function glideTo(s, t, v, dt) {
    const x = t[0] - s.x,
      y = t[1] - s.y,
      z = t[2] - s.z,
      l = Math.hypot(x, y, z),
      m = Math.min(l, v * dt * clamp(l / 3, 0.25, 1));
    if (l > 0.01) {
      s.x += (x / l) * m;
      s.y += (y / l) * m;
      s.z += (z / l) * m;
    }
  }
  function once(q, k, s) {
    if (NOW - (q.shSaid[k] || -99) < 16) return;
    q.shSaid[k] = NOW;
    RUN.tell(s);
  }
  function deep(i) {
    const t = SND.tone;
    SND.seablub(8);
    if (t)
      [
        [98, 147, 131],
        [131, 196, 165, 220]
      ][i].forEach((f, j) => {
        t(f, 1.7, 'sine', 0.2, j * 0.75, f * 1.12);
        t(f * 2.01, 1.2, 'triangle', 0.05, j * 0.75 + 0.1);
      });
  }
  function ride(q) {
    const m = q.rayM;
    if (!q.did('three')) return m.makeTranslation(0, -60, 0);
    if (q.shCome < 1) {
      const a = come(q.shCome),
        b = come(Math.min(1, q.shCome + 0.01));
      return m.makeRotationY(q.shCome > 0.985 ? 0 : way(a, b) * (1 - ease((q.shCome - 0.8) / 0.18))).setPosition(...a);
    }
    const t = q.trip || 0,
      a = path(t),
      b = path((t + 0.004) % 1),
      h0 = Math.PI / 2,
      h = t ? way(a, b) : 0,
      e = t ? ease(Math.min(1, t * 22)) * ease(Math.min(1, (1 - t) * 22)) : 0;
    return m.makeRotationY(wrapA(h) * e).setPosition(a[0], a[1] + (t ? 0 : 0.08 * Math.sin(NOW * 1.1)), a[2]);
  }
  // made of lights: dark blue, with every pattern in the sea written on him
  function body(g, cup) {
    const B = cup ? '#4a78e8' : '#23357f',
      C = cup ? '#6d98f5' : '#2f479c';
    g.color(B).solid(
      [
        [0, -0.6, 6.4],
        [-3.4, -0.7, 3],
        [-3.4, -0.7, -4],
        [0, -0.5, -6.2],
        [3.4, -0.7, -4],
        [3.4, -0.7, 3],
        [0, 0.1, 6.8],
        [-3.4, 0.5, 3.2],
        [-3.4, 0.5, -4],
        [0, 0.3, -6.2],
        [3.4, 0.5, -4],
        [3.4, 0.5, 3.2],
        [0, 0.82, 2.8],
        [0, 0.82, -4]
      ],
      [
        [0, 1, 2, 3, 4, 5],
        [6, 7, 1, 0],
        [7, 8, 2, 1],
        [8, 9, 3, 2],
        [9, 10, 4, 3],
        [10, 11, 5, 4],
        [11, 6, 0, 5],
        [6, 12, 7],
        [7, 12, 13, 8],
        [8, 13, 9],
        [9, 13, 10],
        [10, 13, 12, 11],
        [11, 12, 6]
      ].map(f => f.slice().reverse())
    );
    g.color(C);
    for (const s of [-1, 1]) {
      g.color('white').ball(s * 1.9, 0.75, 4.5, 0.55, 8);
      g.color('dark').ball(s * 2.05, 0.85, 4.88, 0.3, 8);
      g.color(C).box(s * 1.5, -0.3, 6.5, 0.7, 0.5, 1.5);
      g.color('#f4f7fb');
      for (let i = 0; i < 3; i++)
        inside(g, [T3(s * (0.5 + i * 0.75), -0.05 - i * 0.12, 6.3 - i * 0.55), RY(s * -0.6), RZ(s * -0.25)], () =>
          g.box(0, 0, 0, 1, 0.32, 0.4)
        );
      g.color('#f4f7fb').box(s * 1.9, 1.35, 4.6, 1.1, 0.2, 0.3);
    }
    if (!cup) saddle(g);
    const e = g.noEdge;
    g.noEdge = true;
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1]) {
        light(
          g,
          [
            [0.4, 1.6, 1.15],
            [1.7, 1.3, 0.4],
            [1.7, 0.6, 1.1]
          ][i % 3]
        );
        g.box(s * 3.05, 0.5, 3 - i * 0.8, 0.34, 0.16, 0.34);
        if (i < 3) g.box(s * (0.4 + i * 0.5), 0.8 - i * 0.06, 3.9 + (2 - i) * 0.3, 0.26, 0.12, 0.26);
      }
    g.noEdge = e;
  }
  function wing(g, s, cup) {
    const B = cup ? '#5a88f0' : '#2a3f90',
      f = s > 0 ? F => F : flip;
    g.color(B).solid(
      [
        [s * 3.2, -0.6, 3.4],
        [s * 3.2, -0.6, -3.8],
        [s * 9.6, -0.15, -2.2],
        [s * 8.8, -0.1, -0.4],
        [s * 3.2, 0.5, 3.4],
        [s * 3.2, 0.5, -3.8],
        [s * 9.6, 0.1, -2.2],
        [s * 8.8, 0.15, -0.4]
      ],
      f([
        [0, 3, 2, 1].reverse(),
        [4, 5, 6, 7].reverse(),
        [0, 4, 7, 3].reverse(),
        [3, 7, 6, 2].reverse(),
        [2, 6, 5, 1].reverse(),
        [1, 5, 4, 0].reverse()
      ])
    );
    const e = g.noEdge;
    g.noEdge = true;
    for (let i = 0; i < 8; i++) {
      light(
        g,
        [
          [1.7, 0.6, 1.1],
          [0.4, 1.6, 1.15],
          [1.7, 1.3, 0.4]
        ][i % 3]
      );
      const k = i / 7;
      g.box(s * lerp(3.9, 8.7, k), lerp(0.5, 0.16, k), lerp(2.4, -0.8, k), 0.36, 0.16, 0.36);
      if (i < 6) g.box(s * lerp(3.9, 8.6, k), lerp(0.5, 0.18, k), lerp(-2.9, -2, k), 0.3, 0.16, 0.3);
      if (i % 2 && i < 6) g.box(s * lerp(4, 7, k), lerp(0.52, 0.3, k), -0.6, 0.5, 0.16, 0.5);
    }
    g.noEdge = e;
  }
  function tail(g) {
    for (let i = 0; i < 7; i++) {
      g.color(i % 2 ? '#2a3f90' : '#23357f').box(0, -0.2 + i * 0.02, -i * 1.05 - 0.4, 0.8 - i * 0.09, 0.42 - i * 0.04, 1.06);
      if (i % 2) {
        light(g, [0.4, 1.6, 1.15]);
        g.box(0, 0.2 - i * 0.01, -i * 1.05 - 0.4, 0.24, 0.12, 0.24);
      }
    }
    light(g, [1.7, 1.3, 0.4]).ball(0, -0.02, -8.2, 0.5, 8);
  }
})();
