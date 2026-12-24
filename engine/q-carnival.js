/* ===== the carnival: a snowy fairground at night, and the four notes that went out for some air ===== */
const FAIRQ = {
  ring: () => {
    const a = 22.5,
      b = 26.5,
      r = 8,
      L = [],
      arc = (x, z, t) => {
        for (let i = 0; i <= 6; i++) {
          const u = t + ((i / 6) * Math.PI) / 2;
          L.push([x + Math.cos(u) * r, z + Math.sin(u) * r]);
        }
      };
    arc(a - r, b - r, 0);
    arc(-a + r, b - r, Math.PI / 2);
    arc(-a + r, -b + r, Math.PI);
    arc(a - r, -b + r, Math.PI * 1.5);
    return [...L, L[0]];
  },
  ORG: [53, 30],
  MID: [39.5, 30],
  STAGE: [0, -44],
  DRUM: [22, -48, 3.7, 1.5],
  POND: [-47, 8, 14],
  CHUTE: [-42, -41, -5, 11.95],
  HILL: [-48, -50],
  BOARD: [-52, 16.8],
  INK: ['#e8362b', '#ffc531', '#19a3a3', '#8d5bd6'],
  TONES: [67, 71, 74, 79],
  // from the organ's own directions to the fairground's: it looks towards the big wheel
  org: (x, y, z) => [FAIRQ.ORG[0] - z, y, FAIRQ.ORG[1] + x],
  pipe: k => [-3.9 + k * 2.6, 10.1 - k * 1.05, 3.3],
  pad: k => {
    const a = ([-75, -25, 25, 75][k] * Math.PI) / 180;
    return [FAIRQ.MID[0] + 5.4 * Math.cos(a), -0.1, FAIRQ.MID[1] + 5.4 * Math.sin(a)];
  }
};

AREA.carnival = (() => {
  const near = (x, z, a, b, r, w) => 1 - ease((Math.hypot(x - a, z - b) - r) / w),
    Q = FAIRQ,
    [hx, hz] = Q.HILL;
  // snow drifts along the rim, one proper hill, and flat where people skate, sell soup or play the organ
  const height = (x, z) => {
    const e = Math.max(Math.abs(x), Math.abs(z)),
      n = 2.6 + 1.7 * Math.sin(x * 0.16 + 0.7) * Math.cos(z * 0.13 + 1.1) + 0.9 * Math.sin((x - z) * 0.21),
      flat = Math.max(
        near(x, z, 47, 30, 16, 8),
        near(x, z, 6, -57, 27, 7),
        near(x, z, 52, -30, 20, 6),
        near(x, z, -47, 8, 17, 6),
        near(x, z, -30, 55, 11, 6),
        near(x, z, 25, 59, 10, 6),
        near(x, z, 60, 57, 6, 6)
      );
    return Math.max(
      lerp(ease((e - 50) / 16) * n * (1 - flat), 1.5, ease((e - 67) / 6)),
      12 * ease((30 - Math.hypot(x - hx, z - hz)) / 20)
    );
  };
  const SNOW = ['#b4c1ea', '#aebce7', '#a8b7e4', '#bac6ed'],
    W = '#f4f7fb';
  const fir = (g, s) => {
    g.color('brown').cyl(0, -0.5, 0, 0.5 * s, 0.45 * s, 2 * s, 5, false);
    g.color('#23784a').cyl(0, 1.2 * s, 0, 2.5 * s, 1.1 * s, 2.4 * s, 7);
    g.color('#2a8551').cyl(0, 3.2 * s, 0, 1.9 * s, 0.1 * s, 3.2 * s, 7);
    g.color('#dfe7fb').cyl(0, 5 * s, 0, 0.92 * s, 0.05 * s, 1.6 * s, 7, false);
  };
  const lamp = g => {
    g.color('navy').cyl(0, -0.2, 0, 0.5, 0.35, 0.6, 6).cyl(0, 0.4, 0, 0.16, 0.12, 6.2, 5);
    g.noEdge = true;
    g.color('#ffe9a0').ball(0, 7, 0, 0.62, 6);
    g.noEdge = false;
  };
  // a stall: counter, back wall, posts and a striped roof somebody can walk on
  const stall = (g, a, b, goods) => {
    g.color(a).box(0, -0.3, 1.8, 8, 2.1, 1.4);
    g.color(b).box(0, 1.8, 1.8, 8.4, 0.25, 1.8);
    g.color(a).box(0, -0.3, -2.3, 8, 6.2, 0.5);
    for (const s of [-1, 1])
      g.color(W)
        .box(s * 3.75, 2, 2.2, 0.4, 3.9, 0.4)
        .box(s * 3.75, -0.3, -0.3, 0.3, 3.2, 3.6);
    for (let i = 0; i < 4; i++) g.color(i % 2 ? W : a).box(-3.3 + i * 2.2, 5.9, 0, 2.2, 0.5, 6.2);
    g.color(W).box(0, 6.4, -1.2, 8.8, 0.2, 3);
    goods(g);
  };
  return {
    lines: 0.4,
    near: 60,
    far: 175,
    get sky() {
      const k = FAIRQ.glow || 0;
      return [FAIRQ.mix('#15123f', '#0e1a5c', k), FAIRQ.mix('#7f4a93', '#e07f86', k), 0.3 + 0.7 * k, 0];
    },
    get fog() {
      return FAIRQ.mix('#6d5296', '#a87099', FAIRQ.glow || 0);
    },
    bench: { sky: ['#1b1650', '#8a549c', 0.14], fog: '#6a4f92', mat: '#e6ecfb', shadow: [0.16, 0.13, 0.34] },
    cogs: [
      [hx - 4, 13.2, hz - 7],
      [-49, 1.1, 3],
      [48, 7.9, -23],
      [Q.DRUM[0], 9, Q.DRUM[1]],
      [-30, 1.3, 58.6],
      [27.4, 9.4, 61.6],
      [56, 11.6, 30],
      [-62, 1.4, 40]
    ],
    clues: {
      2: 'The cog on the stall roofs: climb the crates at the soup end, then walk the planks from roof to roof.',
      3: 'The cog above the big drum: stand on the drum. It is a very bouncy drum. Jump again on the way up if you like.',
      5: 'The cog on the parcels: each parcel is one double jump above the last. Start with the small blue one.',
      6: 'The cog on top of the organ: crates, then the little roof at its side, then the big roof. The organ is used to feet.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        height,
        (x, z, y, s) =>
          y < 0.05
            ? near(x, z, 0, 0, 27, 3) > 0.5
              ? '#a3b2e0'
              : SNOW[Math.abs(Math.round(x * 5.7 + z * 2.9)) % 4]
            : s > 0.16
              ? '#94a5da'
              : s > 0.05
                ? '#a9b8e6'
                : '#c3cef2',
        { n: 28, tray: '#5b3a6e' }
      );
      // trodden paths: once round the fair, and out to everything worth a visit
      {
        const strip = (P, w, c) => {
            g.noEdge = true;
            g.color(c);
            for (let i = 0; i + 1 < P.length; i++) {
              const [a, b] = P[i],
                [x, z] = P[i + 1],
                l = Math.hypot(x - a, z - b),
                u = ((z - b) / l) * w,
                v = (-(x - a) / l) * w;
              g.solid(
                [
                  [a - u, -0.075, b - v],
                  [x - u, -0.075, z - v],
                  [x + u, -0.075, z + v],
                  [a + u, -0.075, b + v]
                ],
                [[0, 1, 2, 3]]
              );
            }
            g.noEdge = false;
          },
          C = '#8f9fd2',
          R = FAIRQ.ring();
        for (const P of [
          [
            [0, 21],
            [0, 27]
          ],
          [
            [21, 24],
            [29, 30],
            [38, 30]
          ],
          [
            [22, -16],
            [43, -30]
          ],
          [
            [43, -14],
            [43, -46]
          ],
          [
            [0, -26],
            [0, -50]
          ],
          [
            [-22, 14],
            [-33, 14]
          ],
          [
            [-20, 26],
            [-30, 48]
          ],
          [
            [14, 26],
            [22, 54]
          ],
          [
            [-20, -24],
            [-30, -38]
          ],
          [
            [-40, 24],
            [-52, 30],
            [-24, 22]
          ],
          [
            [4, -40],
            [18, -46]
          ]
        ])
          strip(P, 1.5, C);
        strip(R, 1.9, C);
      }
      // the pond, with the marks of everybody who has fallen over on it
      const [px, pz, r] = Q.POND;
      g.color('#a9d8f5').cyl(px, -0.4, pz, r, r, 0.35, 26);
      g.edge = [1, 1, 1];
      let q = 9;
      const rr = () => (q = (q * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 16; i++) {
        let a = rr() * 6.3,
          x = px + (rr() - 0.5) * 15,
          z = pz + (rr() - 0.5) * 15;
        const t = (rr() - 0.5) * 0.5;
        for (let k = 0; k < 5; k++) {
          const X = x + Math.sin(a) * 1.5,
            Z = z + Math.cos(a) * 1.5;
          g.line([x, -0.03, z], [X, -0.03, Z]);
          x = X;
          z = Z;
          a += t;
        }
      }
      g.edge = null;
    },
    things(L) {
      const [cx, z0, z1, top] = Q.CHUTE;
      // the ice chute, from the top of the hill straight onto the pond
      L.put(
        cx,
        0,
        g => {
          const w = 3,
            y1 = -0.06,
            P = (a, b, u, v) => [
              [-a, -1.4, z0],
              [b, -1.4, z0],
              [b, -1.4, z1],
              [-a, -1.4, z1],
              [-a, u, z0],
              [b, u, z0],
              [b, v, z1],
              [-a, v, z1]
            ];
          g.color('#c4e6fb').solid(P(w, w, top, y1), SIX);
          g.color('#ffffff')
            .solid(P(w + 0.7, -w + 0.1, top + 0.8, y1 + 0.6), SIX)
            .solid(P(-w + 0.1, w + 0.7, top + 0.8, y1 + 0.6), SIX);
          g.edge = [0.45, 0.7, 0.95];
          for (let i = 1; i < 9; i++) {
            const k = i / 9,
              z = lerp(z0, z1, k),
              y = lerp(top, y1, k) + 0.03;
            g.line([-1.2, y - 0.3, z - 1], [0, y, z]);
            g.line([0, y, z], [1.2, y - 0.3, z - 1]);
          }
          g.edge = null;
          g.color('red')
            .box(-w - 0.4, top + 0.6, z0 + 0.4, 0.3, 4.6, 0.3)
            .box(w + 0.4, top + 0.6, z0 + 0.4, 0.3, 4.6, 0.3);
          g.color(W).box(0, top + 4.7, z0 + 0.4, 7, 1.1, 0.3);
          g.color('red').box(0, top + 4.95, z0 + 0.58, 2.6, 0.55, 0.06);
        },
        { y: 0 }
      );
      // the bell, on top of the hill
      L.put(hx - 4, hz, g => {
        for (const s of [-1, 1])
          g.color('brown')
            .box(s * 2.4, -0.6, 0, 0.6, 6.6, 0.6)
            .box(s * 2.4, -0.6, 0, 0.7, 0.9, 3);
        g.color('red').box(0, 6, 0, 6.4, 0.5, 1.2);
        g.color(W).box(0, 6.5, 0, 6.6, 0.2, 1.3);
        g.color('gold').cyl(0, 3.1, 0, 1.5, 0.95, 1.5, 14).cyl(0, 4.6, 0, 0.95, 0.35, 0.7, 14);
        g.color('dark').cyl(0, 5.2, 0, 0.12, 0.12, 0.9, 6).ball(0, 3, 0, 0.32, 6);
        g.color(W).cyl(0.4, 1, 0, 0.06, 0.06, 2.1, 5);
      });
      // a jetty, and one board nobody has ever nailed down
      L.put(Q.BOARD[0], 23, g => {
        g.color('#9a6a3c');
        for (let i = 0; i < 8; i++) g.color(i % 2 ? '#9a6a3c' : '#a87646').box(0, -0.4, -4.7 + i * 1.5, 4, 0.95, 1.42);
        g.color('brown');
        for (const s of [-1, 1]) g.cyl(s * 2.2, -0.4, -5, 0.3, 0.3, 2.6, 6).cyl(s * 2.2, -0.4, 6.2, 0.3, 0.3, 2.6, 6);
        g.color(W).ball(2.2, 2.3, -5, 0.42, 6).ball(-2.2, 2.3, 6.2, 0.42, 6);
      });
      // three stalls with a walk over their roofs
      const F = -Math.PI / 2;
      L.put(
        48,
        -16,
        g =>
          stall(g, 'teal', 'gold', g => {
            ['red', 'purple', 'gold', 'teal'].forEach((c, i) =>
              g
                .color(c)
                .cyl(-2.7 + i * 1.8, 2.05, 1.8, 0.62, 0.3, 1.1, 8)
                .color(W)
                .ball(-2.7 + i * 1.8, 3.2, 1.8, 0.24, 6)
            );
            g.color('gold').box(0, 4.3, 2.5, 3.4, 1, 0.2);
          }),
        { r: F }
      );
      L.put(
        48,
        -30,
        g =>
          stall(g, 'red', 'white', g => {
            FAIRQ.glass.forEach(([x, h, c]) =>
              g
                .color('#d8f1ff')
                .cyl(x, 2.05, 1.8, 0.42, 0.42, 1.3, 8)
                .cyl(x, 3.35, 1.8, 0.2, 0.16, 0.6, 6)
                .color(c)
                .cyl(x, 2.07, 1.8, 0.45, 0.45, h, 8)
            );
            g.color('gold').box(0, 4.3, 2.5, 4.4, 1, 0.2);
          }),
        { r: F }
      );
      L.put(
        48,
        -44,
        g =>
          stall(g, 'orange', 'cream', g => {
            g.color('dark').cyl(-1.6, 2.05, 1.8, 0.8, 1, 1.1, 10);
            g.color('#7fc96b').cyl(-1.6, 3.1, 1.8, 0.85, 0.85, 0.08, 10);
            for (const x of [0.6, 1.6, 2.6]) g.color(W).cyl(x, 2.05, 1.8, 0.3, 0.42, 0.5, 8);
            g.color('gold').box(0, 4.3, 2.5, 3, 1, 0.2);
          }),
        { r: F }
      );
      L.put(
        48,
        -23,
        g => {
          g.color('#a87646').box(0, 6.2, 0, 2.6, 0.4, 7.4);
        },
        { y: 0 }
      );
      L.put(
        48,
        -37,
        g => {
          g.color('#9a6a3c').box(0, 6.2, 0, 2.6, 0.4, 7.4);
        },
        { y: 0 }
      );
      L.put(48, -51, g => {
        g.color('#b98746').box(1, -0.4, 1.4, 4, 2.4, 3);
        g.color('#a87646').box(-1.6, -0.4, 0.8, 3.2, 5.7, 3);
        g.edge = hex('#6b4a28');
        g.line([-3.2, 2.4, 2.32], [0, 2.4, 2.32]);
        g.edge = null;
      });
      // the organ. It looks at the big wheel all day and plays for it all night
      L.put(
        ...Q.ORG,
        g => {
          g.color('#7c2340').box(0, 0.5, 0, 14, 3.3, 5);
          g.color('gold').box(0, 3.8, 0.2, 14.4, 0.35, 5.6);
          g.color('#c8322b').box(0, 4.1, -0.9, 13, 4.9, 3.4);
          g.color('gold').box(0, 9, -0.9, 13.6, 0.4, 4.2);
          g.color('#7c2340').box(0, 9.4, -0.9, 5, 1.1, 3.6);
          for (const s of [-1, 1]) {
            g.color('teal').box(s * 6.3, 4.1, 1, 1.6, 3.6, 1.6);
            g.color('gold').box(s * 6.3, 7.7, 1, 2, 0.3, 2);
            for (let i = 0; i < 3; i++) g.color('#f0d48a').cyl(s * (6.8 - i * 0.5), 4.4, 2, 0.18, 0.18, 2.7 - i * 0.4, 6);
            g.color('dark');
            inside(g, [T3(s * 4.6, 0.75, 2.55), RX(Math.PI / 2)], () => {
              g.color('dark').cyl(0, -0.2, 0, 1.15, 1.15, 0.4, 12);
              g.color('gold').cyl(0, 0.2, 0, 0.4, 0.3, 0.2, 8);
            });
          }
          FAIRQ.TONES.forEach((n, k) => {
            const [x, y, z] = Q.pipe(k);
            g.color('#f0d48a').cyl(x, 4.1, z - 0.5, 0.62, 0.72, y - 4.6, 10);
            g.color(Q.INK[k])
              .cyl(x, y - 0.5, z - 0.5, 0.9, 0.98, 0.45, 10)
              .cyl(x, 4.1, z - 0.5, 0.85, 0.75, 0.5, 10);
            g.color('dark').box(x, 5, z + 0.12, 0.6, 0.3, 0.12);
          });
          // steps for people who can't leave a roof alone
          g.color('#b98746').box(8.6, -0.4, 1, 2.6, 2.4, 3);
          g.color('#a87646').box(9, -0.4, -1.8, 3, 5.6, 2.6);
        },
        { r: F }
      );
      // the little round floor in front of it, with room for four pedals
      L.put(Q.MID[0], Q.MID[1], g => {
        g.color('#b9c8ee').cyl(0, -0.4, 0, 2.2, 2.2, 0.32, 14);
        g.edge = hex('#7c8fc8');
        for (let k = 0; k < 4; k++) {
          const a = Q.pad(k),
            x = a[0] - Q.MID[0],
            z = a[2] - Q.MID[1];
          g.line([x * 0.45, -0.06, z * 0.45], [x * 0.68, -0.06, z * 0.68]);
        }
        g.edge = null;
      });
      // the bandstand. The three on it have never played a note
      L.put(0, -57.5, g => {
        g.color('#5a3f8f').box(0, -0.4, 0, 34, 1.6, 11);
        g.color('gold').box(0, 1.2, 0, 34.4, 0.25, 11.4);
        g.color('#7a5bb5').box(0, -0.4, 6.6, 10, 1, 2);
        for (const s of [-1, 1]) {
          g.color(W).box(s * 16, 1.4, -4.4, 0.8, 12, 0.8);
          g.color('gold').ball(s * 16, 13.9, -4.4, 0.8, 8);
        }
        for (let i = 0; i < 8; i++)
          g.color(['red', 'cream', 'teal', 'cream'][i % 4]).solid(
            [
              [-15.6 + i * 3.9, 11.5, -4.4],
              [-11.7 + i * 3.9, 11.5, -4.4],
              [-13.65 + i * 3.9, 9, -4.4],
              [-15.6 + i * 3.9, 11.5, -4.2],
              [-11.7 + i * 3.9, 11.5, -4.2],
              [-13.65 + i * 3.9, 9, -4.2]
            ],
            [
              [1, 0, 2],
              [3, 4, 5],
              [0, 1, 4, 3],
              [1, 2, 5, 4],
              [2, 0, 3, 5]
            ]
          );
      });
      // the big drum. Nobody told it that it is a drum and not a trampoline
      L.put(Q.DRUM[0], Q.DRUM[1], g => {
        const r = Q.DRUM[2],
          h = Q.DRUM[3];
        g.color('red').cyl(0, -0.4, 0, r - 0.1, r - 0.1, h, 20);
        g.color('gold')
          .cyl(0, -0.4, 0, r + 0.1, r + 0.1, 0.5, 20)
          .cyl(0, h - 0.5, 0, r + 0.1, r + 0.1, 0.5, 20);
        g.color('#fff6e0').cyl(0, h, 0, r - 0.4, r - 0.4, 0.08, 20);
        g.edge = [1, 1, 1];
        for (let i = 0; i < 16; i++) {
          const a = i * 0.3927,
            b = a + 0.3927 * (i % 2 ? 1 : -1) * 0.9;
          g.line([Math.cos(a) * r, 0.1, Math.sin(a) * r], [Math.cos(b) * r, h - 0.5, Math.sin(b) * r]);
        }
        g.edge = null;
        g.color('gold').box(r + 1.2, -0.4, 0.6, 1.6, 0.7, 2);
      });
      // somebody has lost a mitten. Somebody large
      L.put(-30, 55, g => {
        const R = '#d8362f';
        g.color(R)
          .box(-4.6, -0.4, 1, 1.4, 5.4, 11)
          .box(4.6, -0.4, 1, 1.4, 5.4, 11)
          .box(0, 4, 1, 7.8, 1, 11)
          .box(0, -0.4, 7, 7.8, 5.4, 1.4);
        g.color('#c12c28').box(0, 5, 1.6, 7, 0.9, 9);
        g.color(W).box(-4.7, -0.4, -5, 2, 6, 2).box(4.7, -0.4, -5, 2, 6, 2).box(0, 4, -5, 7.4, 1.6, 2);
        g.color(R).box(7, -0.4, 2.2, 3.6, 2.6, 4).box(8.2, -0.4, -0.8, 2.8, 2.2, 3);
        g.color('gold').box(0, 5.9, 2, 2.2, 0.06, 2.2);
        g.edge = [1, 1, 1];
        for (let i = 0; i < 5; i++) g.line([-3.5, 5.03 + 0.9, -2 + i * 1.8], [3.5, 5.03 + 0.9, -2 + i * 1.8]);
        g.edge = null;
      });
      // parcels for the coconut shy. There were no coconuts
      L.put(25, 59, g => {
        const box = (x, y, z, w, h, c, r) => {
          g.color(c).box(x, y, z, w, h, w);
          g.color(r)
            .box(x, y + 0.01, z, 0.7, h + 0.03, w + 0.08)
            .box(x, y + 0.01, z, w + 0.08, h + 0.03, 0.7);
        };
        box(-5, -0.4, -2, 3.4, 2.4, 'blue', 'gold');
        box(-1.4, -0.4, 0.6, 4.4, 5.2, 'red', 'white');
        box(3, -0.4, 2.4, 5, 8, 'teal', 'gold');
        box(4.4, -0.4, -3.4, 3, 1.8, 'purple', 'white');
        g.color('gold').ball(2.1, 7.95, 1.6, 0.5, 6).ball(3.9, 7.95, 1.6, 0.5, 6);
      });
      // a small wood, some lamps, and people made of snow who came to listen
      for (const [x, z, s] of [
        [-58, 46, 1.2],
        [-66, 44, 1],
        [-56, 36, 0.9],
        [-66, 33, 1.3],
        [-20, -62, 1.2],
        [-26, -52, 0.9],
        [40, -62, 1.2],
        [68, 50, 1.2],
        [66, 66, 0.9],
        [4, 66, 1.1],
        [-66, -14, 1],
        [66, 4, 1.1],
        [-8, 60, 0.8]
      ])
        L.put(x, z, g => fir(g, s));
      for (const [x, z] of [
        [32, 18],
        [32, 43],
        [-29, 22],
        [-32, -10],
        [34, -24],
        [34, -42],
        [-12, -45]
      ])
        L.put(x, z, lamp);
      for (const [x, z, r] of [
        [-7, -40, 0],
        [8, -41, 0.2],
        [12, -43, -0.2]
      ])
        L.put(
          x,
          z,
          g => {
            g.color(W).ball(0, 0.5, 0, 1, 8).ball(0, 1.85, 0, 0.65, 8);
            g.color('orange').cyl(0, 1.75, -0.9, 0.02, 0.13, 0.4, 5);
          },
          { r }
        );
      // cones to slide between, and a curling stone the size of a sofa
      for (const [x, z] of [
        [-42, 6],
        [-45, 13],
        [-54, 6]
      ])
        L.put(
          x,
          z,
          g => {
            g.color('orange').cyl(0, -0.1, 0, 0.7, 0.1, 1.7, 8);
            g.color(W).cyl(0, 0.6, 0, 0.48, 0.3, 0.4, 8);
          },
          { y: -0.1 }
        );
      L.put(
        -38,
        15,
        g => {
          g.color('grey').cyl(0, -0.1, 0, 1.7, 1.7, 1, 14);
          g.color('red').cyl(0, 0.9, 0, 0.9, 0.8, 0.25, 12).box(0, 1.1, 0, 0.4, 0.8, 1.6);
        },
        { y: -0.1 }
      );
    }
  };
})();
FAIRQ.glass = [
  [-2.6, 0.3, '#e8362b'],
  [-1.3, 0.6, '#f07f22'],
  [0, 0.85, '#ffc531'],
  [1.3, 1.05, '#3aa84a'],
  [2.6, 1.25, '#1f6fd6']
];
FAIRQ.mix = (a, b, k) => {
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
};

QUESTS.carnival = (() => {
  const Q = FAIRQ,
    W = FAIRW,
    INK = Q.INK,
    HZ = n => 440 * Math.pow(2, (n - 69) / 12),
    ALL = 15,
    TUNE = [2, 1, 2, 3, 0],
    LONG = 4; // the four rounds are two, three, four and five notes long
  // where the notes are hiding: the bell, the bottles, the loose board, the test of strength
  const DEN = [
      [Q.HILL[0] - 4, 12.9, Q.HILL[1]],
      [45.9, 2.4, -30],
      [Q.BOARD[0], 0.9, Q.BOARD[1]],
      [7, 1.2, 1.9]
    ],
    POP = [
      [Q.HILL[0] - 4, 14, Q.HILL[1] + 1.4],
      [44.4, 3.4, -30],
      [Q.BOARD[0], 1.6, Q.BOARD[1]],
      [7, 7.6, 1.6]
    ],
    RINGS = ['bell', 'glock', 'wood', 'chime'];
  const NAMES = ['Oom', 'Pah', 'Bernard', 'Ting'],
    bits = q => (q.did('out') ? ALL : (q.S.v.out | 0) & ALL),
    P = k => Q.pad(k);
  // a tune goes round the fair in this order: out of the front, past the stalls, behind the wheel, past the pond
  const RING = (() => {
    let s = 0;
    const L = Q.ring(),
      out = L.map((p, i) => {
        if (i) s += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]);
        return [...p, s];
      });
    out.len = s;
    return out;
  })();
  const ringAt = d => {
    d = ((d % RING.len) + RING.len) % RING.len;
    let i = 1;
    while (i < RING.length - 1 && RING[i][2] < d) i++;
    const a = RING[i - 1],
      b = RING[i],
      k = (d - a[2]) / (b[2] - a[2]);
    return [lerp(a[0], b[0], k), -0.1, lerp(a[1], b[1], k)];
  };
  const ring = (k, v = 0.15, w = 0, d = 0.5) => VOICE.pipes(HZ(Q.TONES[k]), v, w, d),
    loud = (x, z, far) => clamp(1.1 - Math.hypot(RUN.p.x - x, RUN.p.z - z) / far);
  // one of the four sings: its pipe, its pedal and the note itself all jump, and a light stands on the pedal (see frame). Ears are never needed
  const sing = (q, k) => {
    ring(k);
    if (q.gears(21))
      [
        [-12, 4],
        [-12, 3],
        [-12, 5],
        [-12, 4]
      ][k].forEach(n => VOICE.pipes(HZ(Q.TONES[k] + (n < 0 ? n : -n)), 0.08, 0.01, 0.5));
    q.lit[k] = NOW;
    const a = Q.org(...Q.pipe(k)),
      b = P(k);
    q.puff(b[0], b[1] + 0.7, b[2], 9, [INK[k], '#fff'], 130);
    q.puff(a[0], a[1] + 1, a[2], 5, [INK[k], '#fff'], 90);
  };
  const note = (g, k) => {
    const c = INK[k];
    g.color(c).ball(0, 0.62, 0, 0.62, 8, 0.86);
    g.box(0.5, 0.8, -0.05, 0.16, 1.75, 0.16).solid(
      [
        [0.44, 2.55, -0.1],
        [1.3, 1.9, -0.1],
        [1.3, 1.5, -0.1],
        [0.44, 2.05, -0.1],
        [0.44, 2.55, 0.06],
        [1.3, 1.9, 0.06],
        [1.3, 1.5, 0.06],
        [0.44, 2.05, 0.06]
      ],
      [
        [0, 1, 2, 3],
        [7, 6, 5, 4],
        [0, 4, 5, 1],
        [1, 5, 6, 2],
        [2, 6, 7, 3],
        [3, 7, 4, 0]
      ]
    );
    g.color('white').ball(-0.2, 0.78, 0.5, 0.16, 6).ball(0.2, 0.78, 0.5, 0.16, 6);
    g.color('black').ball(-0.2, 0.78, 0.63, 0.08, 5).ball(0.2, 0.78, 0.63, 0.08, 5);
    g.color('dark').box(-0.25, 0, 0.1, 0.3, 0.16, 0.5).box(0.25, 0, 0.1, 0.3, 0.16, 0.5);
  };
  const man = i => g => {
    const X = '#f4f8ff',
      b = ['#19a3a3', '#e8362b', '#8d5bd6'][i];
    g.color(X).ball(0, 2, 0, 2.9, 12, 0.92).ball(0, 5.6, 0, 2.1, 10).ball(0, 8.4, 0, 1.5, 10);
    g.color(b).cyl(0, 6.9, 0, 1.75, 1.65, 0.7, 10).box(1, 5, 1.6, 0.8, 2.2, 0.4);
    g.color('dark');
    for (const y of [4.9, 5.7]) g.ball(0, y, 2.05, 0.2, 6);
    for (const s of [-1, 1]) g.ball(s * 0.5, 8.8, 1.32, 0.2, 6);
    g.color('orange');
    inside(g, [T3(0, 8.4, 1.4), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.28, 0.02, 1.2, 7));
    g.color('navy').cyl(0, 9.55, -0.1, 1.7, 1.7, 0.22, 10).cyl(0, 9.75, -0.1, 1.1, 1.2, 1.5, 10);
    g.color(b).cyl(0, 9.8, -0.1, 1.17, 1.17, 0.4, 10);
    if (i === 0) {
      g.color('gold');
      inside(g, [T3(1.6, 5.4, 2), RZ(-0.25)], () => {
        g.cyl(0, 0, 0, 0.35, 0.5, 3.6, 10).cyl(0, 3.6, 0, 0.5, 2, 1.6, 14);
        g.box(-0.9, 0.2, 0, 1.4, 0.3, 0.3).box(-1.5, 0.2, 0, 0.3, 2.4, 0.3).ball(-1.5, 2.7, 0, 0.28, 6);
      });
    }
    if (i === 1) {
      inside(g, [T3(0, 4.3, 2.5), RX(Math.PI / 2)], () => {
        g.color('red').cyl(0, 0, 0, 1.9, 1.9, 1.3, 18);
        g.color('gold').cyl(0, 1.2, 0, 2, 2, 0.25, 18);
        g.color('#fff6e0').cyl(0, 1.45, 0, 1.75, 1.75, 0.06, 18);
      });
      for (const s of [-1, 1])
        inside(g, [T3(s * 2, 5.8, 1.4), RZ(-s * 0.9), RX(0.7)], () => {
          g.color('brown').cyl(0, 0, 0, 0.12, 0.12, 2.2, 6);
          g.color('white').ball(0, 2.4, 0, 0.42, 8);
        });
    }
    if (i === 2)
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.75, 6.1, 2.9), RZ((s * Math.PI) / 2)], () => {
          g.color('gold').cyl(0, 0, 0, 1.7, 0.5, 0.3, 16).cyl(0, 0.3, 0, 0.3, 0.2, 0.3, 8);
        });
  };
  const beatOf = () => {
    const t = (NOW / 0.9) * Math.PI * 1.5;
    return Math.abs(Math.sin(t));
  };
  return {
    name: 'The tune that got away',
    lock: 'The organ sounds as if it has a tooth missing. Four teeth.',
    nudge:
      'Do you hear holes in the music? Four small rings under your name say it is not only me. Ask somebody about the organ.',
    trophy(g) {
      inside(g, [T3(0, 0.3, 0.1), new THREE.Matrix4().makeScale(0.23, 0.23, 0.23)], () => {
        man(1)(g);
      });
      g.color('#eaf0fd').cyl(0, 0, 0, 1.05, 0.85, 0.4, 14);
      [
        [-1.0, 1.5, 0],
        [0.95, 1.9, 2],
        [-0.75, 2.35, 3],
        [0.8, 1.0, 1]
      ].forEach(([x, y, k]) => inside(g, [T3(x, y, 0.3), new THREE.Matrix4().makeScale(0.27, 0.27, 0.27)], () => note(g, k)));
    },
    gears: {
      why: '21 cogs fell out of the organ’s clockwork, one for every hiccup. Hang them on its front. An organ with cogs in it is a much better teacher.',
      // three rows of seven on the organ's front, under the pipes
      rack: i => {
        const [x, y, z] = Q.org(-3 + (i % 7), 1.05 + Math.floor(i / 7) * 1.05, 2.72);
        return [x, y, z, -Math.PI / 2, 0.62];
      },
      marks: [
        [
          5,
          'Five cogs on the organ. If you get lost in a tune now, the pedal you want gives a little hop. It is being helpful. It is also ticklish.'
        ],
        [12, 'Twelve cogs, and a small brass conductor has popped up on the roof of the organ. He says you were all late.']
      ],
      all: 'All 21 cogs are back in the organ. Every pedal plays a whole chord now. Stand on one and feel important.'
    },
    parts: {
      ...Object.fromEntries(
        [0, 1, 2, 3].map(k => [
          'n' + k,
          {
            at: POP[k],
            hide: q => !((bits(q) >> k) & 1),
            draw(g) {
              note(g, k);
            },
            pose(m, q) {
              const n = q.note[k],
                j = clamp(1 - (NOW - q.lit[k]) / 0.5),
                s = 1 + 0.45 * j;
              m.makeRotationY(n.h).setPosition(n.x, n.y + n.hop + 1.1 * Math.sin(j * Math.PI), n.z);
              m.scale(V3(s, s, s));
            }
          }
        ])
      ),
      ...Object.fromEntries(
        [0, 1, 2, 3].map(k => [
          'p' + k,
          {
            at: P(k),
            solid: g => g.cyl(0, 0, 0, 1.6, 1.5, 0.4, 12),
            draw(g) {
              g.color('navy').cyl(0, 0, 0, 1.7, 1.6, 0.2, 18);
              g.color(INK[k]).cyl(0, 0.2, 0, 1.5, 1.45, 0.2, 18);
              g.color('white');
              for (let i = 0; i <= k; i++) g.cyl((i - k / 2) * 0.56, 0.4, 0, 0.19, 0.17, 0.05, 8);
            },
            pose(m, q) {
              const s = q.song,
                j = clamp(1 - (NOW - q.lit[k]) / 0.4),
                low = s && s.ph === 'hum' ? 0.27 : 0,
                up = low ? 0.6 : 0.2,
                tip = s && s.tip === k ? 0.22 * Math.abs(Math.sin(NOW * 7)) : 0,
                dn = (q.dip[k] = lerp(q.dip[k], low + (q.padOn === k ? 0.16 : 0), Math.min(1, (q.dt || 0) * 14))),
                [x, y, z] = P(k);
              m.makeRotationY(-Math.PI / 2).setPosition(x, y - dn + tip + (q.padOn === k ? 0 : up * j), z);
            }
          }
        ])
      ),
      ...Object.fromEntries(
        [0, 1, 2].map(i => [
          's' + i,
          {
            at: [
              [-10, 1.4, -58],
              [0, 1.4, -58.5],
              [10, 1.4, -58]
            ][i],
            solid: g => g.cyl(0, 0, 0, 2.4, 2.7, 4.6, 10),
            draw: man(i),
            pose(m, q) {
              const k = q.glide('band', q.did('parade') ? 1 : 0, 1.4),
                t = NOW * 3.49 + i * 2.1,
                up = k * Math.abs(Math.sin(t)) * 0.9,
                r = k * Math.sin(t) * 0.13,
                hop = clamp(1 - (NOW - Math.max(...q.lit)) / 0.5) * (q.S.won ? 0.8 : 0);
              m.multiply(T3(0, up + hop, 0)).multiply(RZ(r));
            }
          }
        ])
      ),
      master: {
        at: Q.org(0, 10.5, -0.9),
        r: -Math.PI / 2,
        hide: q => !q.gears(12),
        draw(g) {
          g.color('gold').cyl(0, 0, 0, 0.6, 0.5, 0.3, 10).cyl(0, 0.3, 0, 0.42, 0.24, 1, 10).ball(0, 1.65, 0, 0.4, 8);
          g.color('dark').cyl(0, 1.9, 0, 0.5, 0.5, 0.08, 10).cyl(0, 1.95, 0, 0.32, 0.32, 0.55, 10);
          g.color('gold').box(0.5, 1, 0.2, 0.8, 0.16, 0.16).box(-0.45, 0.8, 0.2, 0.6, 0.16, 0.16);
          g.color('white').box(1.1, 1, 0.35, 0.08, 0.9, 0.08);
        },
        pose(m) {
          m.multiply(RY(Math.sin(NOW * 1.75) * 0.6)).multiply(T3(0, 0.12 * Math.abs(Math.sin(NOW * 3.49)), 0));
        }
      },
      glow: {
        at: [0, 0, 0],
        hide: q => !(q.shine > 0.01),
        draw(g) {
          g.noEdge = true;
          for (let i = 0; i < 16; i++) {
            const a = ((i + 0.5) / 16) * Math.PI * 2;
            g.color(['#fff3b0', '#ff9ec4', '#9ff0ff'][i % 3]).ball(9.9 * Math.cos(a), 9.9 * Math.sin(a), 2.9, 0.34, 6);
          }
          for (let i = 0; i < 8; i++)
            for (const r of [3.4, 6.4]) {
              const a = ((i * 45 - 90) * Math.PI) / 180;
              g.color(i % 2 ? '#fff3b0' : '#ffd1e4').ball(r * Math.cos(a), r * Math.sin(a), 2.7, 0.24, 6);
            }
          g.noEdge = false;
        },
        pose(m, q) {
          const s = q.shine;
          m.makeTranslation(0, W.y, W.z)
            .multiply(RZ(W.a))
            .scale(V3(s, s, s));
        }
      },
      puck: {
        at: [7, 0, 0.95],
        mid: 1.4,
        draw(g) {
          g.color('white').box(0, 0, 0, 0.9, 0.3, 0.2);
          g.color(INK[3]).box(0, 0.05, 0.05, 0.6, 0.2, 0.2);
        },
        pose(m, q) {
          const t = NOW - (q.hitT || -9),
            h = (q.hitH || 0) * 6.1,
            k = t < 0.35 ? easeOut(t / 0.35) : clamp(1 - (t - 0.55) / 0.7);
          m.setPosition(7, 0.9 + h * k * k * (3 - 2 * k), 0.95);
        }
      }
    },
    steps: [
      {
        id: 'out',
        kind: 'when',
        hold: 0.1,
        test: q => bits(q) === ALL,
        who: ['fairtilly', 'fairhugo'],
        glint: q => DEN.filter((d, k) => !((bits(q) >> k) & 1)),
        say: 'That is all four. They follow you like ducklings, only in tune. The organ is over on the right, on its own round floor.',
        hints: [
          {
            fairtilly:
              'The organ is missing its four best notes. They went out for some air on Tuesday. They did not buy a ticket.',
            fairhugo: 'Hear that? Pom, pom, nothing. Four notes have walked out of the organ. I would have carried them.'
          },
          {
            fairtilly:
              'A note hides in something that rings. I have heard one on the hill, one at the bottles, one on the jetty, and one right here on the path.',
            fairhugo:
              'One of them is in my own bell. Have a go with the hammer. The others like a big bell, glass bottles and one loose board.'
          },
          {
            fairtilly:
              'Ring the bell on the hill. Tap the bottles at the red stall. Jump twice on the end of the jetty by the pond. Strike Hugo’s hammer three times.',
            fairhugo:
              'Stand on my red pad and strike three times. Then the hilltop bell, the bottles at the red stall, and two jumps on the last board of the jetty.'
          }
        ]
      },
      {
        id: 'home',
        kind: 'stand',
        at: [Q.MID[0], -0.1, Q.MID[1]],
        r: 4,
        up: 2,
        hold: 0.3,
        who: ['fairfluff', 'fairwobble'],
        done: q => {
          for (let k = 0; k < 4; k++)
            setTimeout(
              () => {
                if (QUEST.on) sing(q, k);
              },
              300 + k * 220
            );
        },
        say: 'Home again, each on its own pipe. But listen: they have forgotten when to come in. The organ hums it and lights it up. You play it back on the pedals.',
        hints: [
          {
            fairfluff: 'You have something behind you. Four somethings. They are humming.',
            fairwobble: 'Four notes in a row! I once had three balls in a row. For almost a second.'
          },
          {
            fairfluff: 'Notes live in pipes. The big organ has four empty ones, all in the right colours.',
            fairwobble: 'Take them back to the organ. It has been going pom, pom, pff all week, and I juggle to that.'
          },
          {
            fairfluff:
              'Go out through the gate and turn left. Stand on the pale circle in front of the organ. They will find their own pipes.',
            fairwobble:
              'The organ is outside. Walk out of the gate, and it is on your left. Stand on the circle in the middle of the pedals.'
          }
        ]
      },
      {
        id: 'song',
        kind: 'when',
        hold: 0.5,
        test: q => (q.S.v.round | 0) >= LONG,
        who: ['fairperhaps', 'fairdip'],
        glint: q => (q.song && q.song.ph === 'play' ? [] : [Q.org(0, 6, 4)]),
        say: 'That is the whole tune, all five notes of it. Now it wants an audience. The three on the bandstand have waited years for this.',
        hints: [
          {
            fairperhaps: 'I see an organ. It asks a question. I see you, answering with your feet.',
            fairdip: 'Up in the balloon I heard the organ hum two notes, then stop, as if it was waiting for somebody.'
          },
          {
            fairperhaps:
              'It hums, you repeat. First two notes, then three, then four, then five. A wrong one costs nothing. I would know.',
            fairdip:
              'Stand in the middle of the four pedals. First see which ones light up, one after the other. Then step on the same ones, same order.'
          },
          {
            fairperhaps:
              'Stand on the pale circle and wait. The pedals sink, and light up one by one. When they rise, it is your turn: step on the colours in the order the organ showed.',
            fairdip:
              'Low notes are left, high notes are right. Step on a pedal, back to the middle, then the next one. Hang five cogs on the organ and it helps you.'
          }
        ]
      },
      {
        id: 'parade',
        kind: 'when',
        hold: 0.8,
        test: q => {
          const p = RUN.p;
          return (
            q.lead &&
            Math.hypot(p.x - Q.STAGE[0], p.z - Q.STAGE[1]) < 8 &&
            q.crew.filter(l => Math.hypot(l.x - p.x, l.z - p.z) < 18).length >= Math.min(4, q.crew.length)
          );
        },
        who: ['fairdull', 'fairfluff'],
        glint: () => [[0, 3, -52]],
        done: q => {
          SND.gong();
          q.leadT = NOW + 4;
          buzz([60, 40, 60, 40, 200]);
        },
        say: 'Two, three, and everybody! The wheel has just gone into reverse out of pure joy. I am choosing to call that a feature.',
        hints: [
          {
            fairdull: 'We appear to be walking in a line. I have a form for lines. Lead on.',
            fairfluff: 'Are we a parade? I think we are a parade. Do not stop, I am only here for the walking.'
          },
          {
            fairdull:
              'A parade needs a band. There are three large musicians on the stage behind the big wheel. They have never moved. I timed them.',
            fairfluff: 'The snow people have a drum and nobody has ever hit it. They are waiting for a tune. We have a tune!'
          },
          {
            fairdull:
              'Walk round the outside of the fair to the bandstand, behind the big wheel. We will follow. Stop in front of the stage.',
            fairfluff:
              'Lead us to the bandstand at the back, behind the wheel and the trees. Stand in front of the steps until we have all caught up.'
          }
        ]
      }
    ],
    chat: {
      fairtilly: [
        'Somebody has lost a mitten out by the parcels. If you find a person that size, be polite.',
        'The ice chute is free. Coming back up is also free, but it takes longer.',
        'I printed one ticket for the big drum. It bounced.'
      ],
      fairhugo: [
        'I bent an iron bar this morning. Then I bent it back. It was somebody’s coat hook.',
        'Snow is only heavy when there is a lot of it. The same goes for marshmallows.',
        'I can hold my breath for one whole waltz.'
      ],
      fairwobble: [
        'On the pond I am not falling over. I am sitting down very quickly.',
        'I tried to juggle snowballs. Now I have one large one.',
        'Point your toes inward to stop on the ice. Or use a snowdrift. I use a snowdrift.'
      ],
      fairdip: [
        'Sound travels faster in warm air than in cold. So up here you hear the soup bell late, and miss the soup.',
        'From the balloon the pond looks like a plate. I do not know who took the biscuit.',
        'I never look down. I look across, and let down happen.'
      ],
      fairfluff: [
        'Sugar and snow look the same from here. They do not taste the same. Ask me how I know.',
        'The soup at the end stall is green. The cook says pea. I did not ask further.',
        'Snowflakes always have six arms. Candyfloss has as many as it likes.'
      ],
      fairperhaps: [
        'I foresee cold feet. That one is not very hard tonight.',
        'The three on the bandstand told me nothing. They told me it very clearly.',
        'You will soon stand on something and it will go boing. There is a drum on my list of maybes.'
      ],
      fairdull: [
        'The ice is four hands thick. I checked with four hands.',
        'Stall roofs are rated for one elf and one regret.',
        'That bell weighs as much as two reindeer. It says so on the reindeer.'
      ]
    },
    banter: [
      [
        ['fairtilly', 'How many tickets for the llama?'],
        ['fairfluff', 'He ate his.'],
        ['fairtilly', 'Then he is on until March.']
      ],
      [
        ['fairhugo', 'Is the carousel safe?'],
        ['fairdull', 'I went round eleven times to be sure.'],
        ['fairhugo', 'And?'],
        ['fairdull', 'I will need a twelfth.']
      ],
      [
        ['fairperhaps', 'You will meet a tall stranger.'],
        ['fairhugo', 'I am the tall stranger.'],
        ['fairperhaps', 'Then you are early.']
      ],
      [
        ['fairfluff', 'What does a waltz go like?'],
        ['fairtilly', 'One, two, three. One, two, three.'],
        ['fairfluff', 'That is just counting with coats on.']
      ],
      [
        ['fairdull', 'Where is Wobble?'],
        ['fairfluff', 'Up. Or down. Ask again in ten seconds.']
      ]
    ],
    again: [32.6, -0.1, 36.5],
    far: q => (q.lead ? 5 : q.song ? (wide ? 3.5 : 7.5) : 0),
    begin(q) {
      q.lit = [-9, -9, -9, -9];
      q.dip = [0, 0, 0, 0];
      q.padOn = -1;
      q.song = null;
      q.home0 = {};
      q.lead = q.was = q.sung = false;
      q.trail = [];
      q.s0 = 0;
      q.line0 = null;
      q.taps = 0;
      q.hits = 0;
      q.stamps = 0;
      q.humT = 0;
      q.crew = [];
      q.wasWho = RUN.who;
      q.air0 = 0;
      q.iceV = null;
      q.hitT = -9;
      for (const l of B.loose) if (l.fig) q.home0[l.fig] = { x: l.x, y: l.y, z: l.z, r: l.r, seat: l.seat || null };
      q.note = [0, 1, 2, 3].map(k => {
        const a = q.did('home') ? Q.org(...Q.pipe(k)) : [RUN.p.x, RUN.p.y, RUN.p.z];
        return { x: a[0], y: a[1], z: a[2], h: q.did('home') ? -Math.PI / 2 : 0, hop: 0 };
      });
      FAIRQ.glow = q.shine = q.did('parade') ? 1 : 0;
    },
    restart(q) {
      q.song = null;
      q.lead = false;
      q.taps = q.hits = q.stamps = 0;
      q.goHome = true;
    },
    acts(q, p) {
      const L = [],
        got = bits(q);
      const pop = k => {
        q.S.v.out = got | (1 << k);
        q.keep();
        const a = POP[k];
        Object.assign(q.note[k], { x: a[0], y: a[1], z: a[2] });
        q.puff(a[0], a[1], a[2], 26, [INK[k], '#fff', GOLD], 240);
        ring(k, 0.2, 0.1, 0.9);
        buzz([15, 40, 25]);
        q.T = 0;
        const n = [0, 1, 2, 3].filter(i => ((got | (1 << k)) >> i) & 1).length;
        if (n < 4)
          q.tell(
            [
              `Out pops a note. This one is called ${NAMES[k]}. It is coming with you.`,
              `${NAMES[k]}! Two notes. That is already nearly a doorbell.`,
              `And ${NAMES[k]} makes three. One more is out there, humming to itself.`
            ][n - 1]
          );
      };
      q.pop = pop;
      if (q.step && q.step.id === 'out') {
        if (!(got & 1))
          L.push({
            at: DEN[0],
            r: 3.2,
            label: 'Ring',
            fn: () => {
              VOICE.bell(HZ(55), 0.2, 0, 2.4);
              VOICE.bell(HZ(67), 0.16, 0.02, 2);
              pop(0);
            }
          });
        if (!(got & 2))
          L.push({
            at: DEN[1],
            r: 3.4,
            label: 'Tap',
            fn: () => {
              const i = q.taps++;
              VOICE.glock(HZ([62, 64, 71][i % 3]), 0.2, 0, 0.4);
              const b = FAIRQ.glass[[4, 3, 1][i % 3]];
              q.puff(46.2, 3.6, -30 + b[0], 8, [b[2], '#fff'], 100);
              if (i >= 2) pop(1);
              else
                q.tell(
                  [
                    'Clink. A full bottle sounds high when you blow it, and low when you tap it. Try the next.',
                    'Clonk. Closer. One of these is not empty in the usual way.'
                  ][i]
                );
            }
          });
        if (!(got & 8))
          L.push({
            at: DEN[3],
            r: 2.6,
            label: 'Strike',
            fn: () => {
              if (NOW - q.hitT < 0.7) return;
              const i = q.hits++;
              q.hitT = NOW;
              q.hitH = [0.4, 0.72, 1][Math.min(2, i)];
              SND.thud();
              buzz(25);
              if (i >= 2) {
                setTimeout(() => {
                  VOICE.chime(HZ(79), 0.2, 0, 0.8);
                  if (QUEST.on === QUESTS.carnival && !(bits(q) & 8)) q.pop(3);
                }, 330);
              } else
                q.tell(
                  [
                    'Not bad for a warm up. The puck went as far as “tea spoon”.',
                    '“Wheelbarrow”. That is nearly the bell. Once more, and think of something heavy.'
                  ][i]
                );
            }
          });
      }
      if (q.did('song') && q.near([Q.MID[0], -0.1, Q.MID[1]], 3, 2) && q.S.won)
        L.push({
          at: [Q.MID[0], -0.1, Q.MID[1]],
          r: 2.4,
          label: q.lead ? 'Thanks' : 'Lead',
          fn: () => {
            q.lead = !q.lead;
            q.leadT = NOW;
            SND.solved();
            q.tell(
              q.lead
                ? 'They are all yours. Walk, and the whole parade walks behind you. Jump, and it jumps.'
                : 'Parade dismissed. They will carry on round the fair by themselves.'
            );
          }
        });
      return L;
    },
    frame(q, dt) {
      const p = RUN.p,
        did = k => q.did(k),
        got = bits(q),
        busy = RUN.fairRide || RUN.lift;
      q.fresh = q.fresh === undefined;
      FAIRQ.glow = q.shine = q.glide('shine', did('parade') ? 1 : 0, 2.5);
      q.way = lerp(q.way ?? (did('parade') ? -1 : 1), did('parade') ? -1 : 1, Math.min(1, dt * 1.2));
      /* ---- skating, sliding and bouncing. He keeps his speed on ice, and the chute does the rest ---- */
      {
        const K = RUN.keys,
          s = RUN.stick;
        let mx = s ? s.dx : 0,
          my = s ? -s.dy : 0;
        if (K.has('a') || K.has('arrowleft')) mx -= 1;
        if (K.has('d') || K.has('arrowright')) mx += 1;
        if (K.has('w') || K.has('arrowup')) my += 1;
        if (K.has('s') || K.has('arrowdown')) my -= 1;
        const n = Math.hypot(mx, my);
        if (n > 1) {
          mx /= n;
          my /= n;
        }
        if (n < 0.12) mx = my = 0;
        const sn = Math.sin(RUN.yaw),
          cs = Math.cos(RUN.yaw),
          dx = -sn * my + cs * mx,
          dz = -cs * my - sn * mx,
          [cx, z0, z1, top] = Q.CHUTE,
          t = (p.z - z0) / (z1 - z0),
          on = !busy && dt > 0,
          v = RUN.v;
        const chute = on && Math.abs(p.x - cx) < 2.75 && t > 0.015 && t < 1 && Math.abs(p.y - lerp(top, -0.06, t)) < 1,
          ice = on && !chute && p.y < 0.35 && Math.hypot(p.x - Q.POND[0], p.z - Q.POND[1]) < Q.POND[2] - 0.3;
        if (chute && !RUN.air) {
          const w = q.iceV || { x: v.x, z: v.z };
          w.z += (dz < -0.4 && w.z < 3 ? -14 : 15) * dt;
          w.z = clamp(w.z, -7, 19);
          w.x = lerp(w.x, dx * 6, Math.min(1, dt * 4));
          q.iceV = w;
          if (!q.whee && w.z > 9) {
            q.whee = NOW;
            SND.swoosh();
            if (!q.said1) {
              q.said1 = 1;
              RUN.tell('Steering is optional. Stopping is not included.');
            }
          }
          if (Math.random() < dt * 14) q.puff(p.x, p.y + 0.2, p.z, 2, ['#fff', '#cfe9ff'], 90);
        } else if (ice && !RUN.air) {
          const w = q.iceV || { x: v.x, z: v.z },
            m = Math.hypot(dx, dz),
            k = 1 - Math.exp(-dt * (m ? 1.5 : 0.55));
          w.x = lerp(w.x, dx * 12, k);
          w.z = lerp(w.z, dz * 12, k);
          q.iceV = w;
        } else if (!RUN.air || !(chute || ice)) {
          if (q.iceV && !RUN.air) {
            RUN.push = 0;
            q.iceV = null;
          }
          if (RUN.air > 0.6) q.iceV = null;
          q.whee = 0;
        }
        if (q.iceV && (chute || ice || RUN.air)) {
          const w = q.iceV;
          if (q.px != null && !RUN.air) {
            const ax = (p.x - q.px) / (q.pd || 0.02),
              az = (p.z - q.pz) / (q.pd || 0.02);
            if (Math.abs(ax) < Math.abs(w.x) * 0.4) w.x *= 0.5;
            if (Math.abs(az) < Math.abs(w.z) * 0.4) w.z *= 0.5;
          }
          if (!RUN.air) {
            v.x = w.x;
            v.z = w.z;
          }
          RUN.push = NOW;
        } else if (RUN.push && q.wasIce) RUN.push = 0;
        q.wasIce = !!q.iceV;
        q.px = p.x;
        q.pz = p.z;
        q.pd = dt || 0.02;
        const D = Q.DRUM;
        if (on && !RUN.air && Math.hypot(p.x - D[0], p.z - D[1]) < D[2] - 0.1 && Math.abs(p.y - D[3]) < 0.3) {
          v.y = 17;
          RUN.jumps = 1;
          RUN.air = 0.2;
          RUN.y0 = null;
          SND.tone(74, 0.5, 'sine', 0.5, 0, 48);
          SND.noise(0.12, 260, 1, 0.3);
          buzz(20);
          q.puff(D[0], D[3], D[1], 8, ['#fff', RED], 150);
          if (!q.said2) {
            q.said2 = 1;
            RUN.tell('Boing. It is tuned to B flat, if you were wondering.');
          }
        }
      }
      /* ---- the loose board: it wants to be jumped on ---- */
      if (q.step && q.step.id === 'out' && !(got & 4)) {
        const on = Math.abs(p.x - Q.BOARD[0]) < 2.1 && Math.abs(p.z - Q.BOARD[1]) < 2.3 && p.y < 1;
        if (on && !RUN.air && q.air0 > 0.3) {
          q.stamps++;
          VOICE.wood(HZ(62 + q.stamps * 2), 0.22, 0, 0.3);
          SND.thud();
          buzz(20);
          q.puff(p.x, 0.7, p.z, 8, ['#c08a4a', '#fff'], 110);
          if (q.stamps >= 2) {
            if (!q.pop) q.on.acts(q, p);
            q.on.acts(q, p);
            q.pop(2);
          } else q.tell('That board jumped when you did. Do that again.');
        }
      }
      q.air0 = RUN.air;
      // whoever is near hears the ones that are still out there
      if (q.step && q.step.id === 'out' && (q.humT -= dt) < 0) {
        q.humT = 2.7;
        let b = -1,
          m = 30;
        for (let k = 0; k < 4; k++)
          if (!((bits(q) >> k) & 1)) {
            const d = Math.hypot(DEN[k][0] - p.x, DEN[k][2] - p.z);
            if (d < m) {
              m = d;
              b = k;
            }
          }
        if (b >= 0) {
          VOICE[RINGS[b]](HZ(Q.TONES[b]), 0.1 * clamp(1.15 - m / 30), 0, 0.5);
          if (m < 20) q.puff(DEN[b][0], DEN[b][1] + 1, DEN[b][2], 4, [INK[b], '#fff'], 70);
        }
      }
      /* ---- the pedals ---- */
      {
        let on = -1;
        if (!busy)
          for (let k = 0; k < 4; k++) {
            const a = P(k);
            if (Math.hypot(p.x - a[0], p.z - a[2]) < 1.6 && p.y < 0.75 && !RUN.air) on = k;
          }
        const hit = on >= 0 && on !== q.padOn ? on : -1;
        q.padOn = on;
        const st = q.step && q.step.id === 'song';
        if (st) song(q, dt, hit);
        else {
          q.song = null;
          if (hit >= 0) {
            if (did('home')) sing(q, hit);
            else {
              SND.noise(0.35, 500, 1, 0.25, 0, 240);
              q.puff(...(a => [a[0], a[1] + 0.4, a[2]])(Q.org(...Q.pipe(hit))), 5, ['#fff', '#cfd9f7'], 60);
              if (!q.said3) {
                q.said3 = 1;
                RUN.tell('Pff. That pipe has nobody in it at the moment.');
              }
            }
          }
        }
      }
      // the light: a pillar on the pedal that sounds and a ray from there to its pipe. His own steps get the ray alone, so he still sees himself
      for (let k = 0; k < 4; k++) {
        const l = 0.6 - (NOW - q.lit[k]);
        if (l <= 0) continue;
        const w = Math.min(1, l / 0.18),
          a = P(k),
          t = [a[0], a[1] + 0.3, a[2]];
        if (q.song && q.song.ph === 'hum') q.beam(t, [t[0], 7, t[2]], 2.3 * w);
        q.beam(t, Q.org(...Q.pipe(k)), 0.45 * w);
      }
      /* ---- who walks where ---- */
      if (RUN.who !== q.wasWho) {
        q.wasWho = RUN.who;
        if (q.lead && q.did('parade')) q.lead = false;
      }
      q.crew = B.loose.filter(l => l.fig && l !== RUN.me && !l.hop);
      const st = q.step && q.step.id;
      if (st === 'parade' && !busy) q.lead = true;
      if ((q.lead && !q.was && dt) || (q.song && !q.sung)) RUN.pit = Math.max(RUN.pit, q.lead ? 0.62 : 0.42);
      q.sung = !!q.song;
      if (st && st !== 'parade') q.lead = false;
      if (q.lead && did('parade') && ((RUN.idle > 9 && NOW - (q.leadT || 0) > 9) || (busy && RUN.fairRide))) {
        q.lead = false;
        if (RUN.idle > 9)
          q.tell('They have gone on without you, once round the fair. Stand on the pale circle at the organ to lead them again.');
      }
      if (q.was && !q.lead && did('parade')) {
        const l = q.crew[0] || p;
        let b = 0,
          m = 1e9;
        for (let d = 0; d < RING.len; d += 2) {
          const a = ringAt(d),
            e = Math.hypot(a[0] - l.x, a[2] - l.z);
          if (e < m) {
            m = e;
            b = d;
          }
        }
        q.s0 = b;
      }
      q.was = q.lead;
      const walk = q.lead || did('parade');
      {
        const T = q.trail,
          e = T[0];
        if (!e || Math.hypot(p.x - e[0], p.y - e[1], p.z - e[2]) > 0.3) {
          if (!busy) T.unshift([p.x, Math.max(-0.1, p.y), p.z]);
          if (T.length > 120) T.length = 120;
        }
      }
      const back = d => {
        const T = q.trail;
        let a = [p.x, p.y, p.z];
        for (const b of T) {
          const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
          if (l >= d) {
            const k = d / l;
            return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
          }
          d -= l;
          a = b;
        }
        return a;
      };
      // by themselves they go round and round, and stop for anybody who wants a word
      if (did('parade') && !q.lead) {
        const close = q.crew.some(l => Math.hypot(l.x - p.x, l.z - p.z) < 3.6 && Math.abs(l.y - p.y) < 3),
          f = ringAt(q.s0 + 3);
        q.pace = lerp(q.pace || 0, close || (Math.hypot(f[0] - p.x, f[2] - p.z) < 3 && p.y < 3) ? 0 : 3.4, Math.min(1, dt * 5));
        q.s0 += q.pace * dt;
      } else q.pace = Math.min(6, RUN.sp || 0);
      const go = (o, to, top, far) => {
        const dx = to[0] - o.x,
          dz = to[2] - o.z,
          d = Math.hypot(dx, dz),
          m = Math.min(d, (d > 14 ? far : top) * dt);
        if (d > 0.01) {
          o.x += (dx / d) * m;
          o.z += (dz / d) * m;
        }
        o.y0 = lerp(o.y0 ?? o.y, to[1], Math.min(1, dt * 9));
        return { d, m, a: Math.atan2(dx, dz) };
      };
      q.crew.forEach((l, i) => {
        const h = q.home0[l.fig];
        if (walk) {
          l.seat = null;
          if (l.r0 != null) l.r0 = null;
          const D = 6.6 + i * 1.75,
            to = q.lead ? back(D) : ringAt(q.s0 - i * 1.75),
            s = go(l, to, 13, 34),
            moving = s.m > dt * 0.8;
          l.y = Math.max(-0.1, l.y0) + (moving ? Math.abs(Math.sin(NOW * 7 + i)) * 0.3 : 0);
          if (moving) {
            let r = s.a / (Math.PI / 4);
            r += 8 * Math.round((l.rv - r) / 8);
            l.r = r;
          }
          l.marching = true;
        } else if (l.marching || (q.goHome && h)) {
          if (!h) {
            l.marching = false;
            return;
          }
          const v = h.seat ? FAIR.spot(h.seat, V3()) : h,
            s = go(l, [v.x, v.y, v.z], 24, 40);
          l.y = l.y0;
          if (s.d < 0.4) {
            l.x = v.x;
            l.y = l.yv = v.y;
            l.z = v.z;
            l.r = h.r;
            l.seat = h.seat;
            l.r0 = null;
            l.y0 = undefined;
            l.marching = false;
          }
        }
      });
      q.goHome = false;
      for (let k = 0, j = 0; k < 4; k++) {
        const n = q.note[k];
        if (!((got >> k) & 1)) continue;
        const i = j++,
          pipe = Q.org(...Q.pipe(k)),
          sit = did('home') && !walk,
          to = sit ? pipe : walk && !q.lead ? ringAt(q.s0 + 2.2 + i * 1.5) : back(1.7 + i * 1.25),
          s = go(n, to, sit ? 22 : 12, 40);
        n.y = n.y0;
        if (s.d > 40 && !sit) {
          n.x = to[0];
          n.z = to[2];
          n.y = n.y0 = to[1];
        }
        n.hop = s.m > dt * 0.8 ? Math.abs(Math.sin(NOW * 8 + i * 1.3)) * 0.45 : 0.08 * Math.abs(Math.sin(NOW * 3 + i));
        const want = sit && s.d < 2 ? -Math.PI / 2 : s.d > 0.4 ? s.a : n.h;
        n.h += wrapA(want - n.h) * Math.min(1, dt * 8);
      }
      /* ---- after the win: search lights over the bandstand, and a bit of confetti ---- */
      if (q.shine > 0.05) {
        for (let i = 0; i < 6; i++) {
          const x = [-16, 16, -9, 9, -3, 3][i],
            a = NOW * 0.5 + i * 1.7,
            b = [x, 1.4, -61.5];
          q.beam(b, [x + Math.sin(a) * 26, 44 * q.shine, -58 + Math.cos(a * 0.8) * 18], 0.7);
        }
        if (Math.random() < dt * 2 * q.shine) q.puff((Math.random() - 0.5) * 26, 9, -54, 7, INK, 170);
      }
    }
  };
  // the organ asks, he answers. Pedals sink while it hums and rise when it is his turn
  function song(q, dt, hit) {
    const s = (q.song = q.song || {
        r: clamp(q.S.v.round | 0, 0, LONG),
        ph: 'idle',
        t: q.S.v.round ? 0 : -3,
        i: 0,
        miss: 0,
        tip: -1
      }),
      p = RUN.p,
      n = s.r + 2,
      near = Math.hypot(p.x - Q.MID[0], p.z - Q.MID[1]) < 11;
    s.tip = -1;
    if (s.r >= LONG) return;
    if (!near || RUN.lift) {
      s.ph = 'idle';
      s.t = 0;
      return;
    }
    s.t += dt;
    if (s.ph === 'idle') {
      /* whoever stands there looking the other way is turned to the pedals, unless he is looking around himself */ if (
        s.t > 0.15 &&
        !(RUN.sp > 0.5) &&
        !RUN.looks.size
      ) {
        const d = wrapA(-Math.PI / 2 - RUN.yaw);
        if (Math.abs(d) > 0.5 || s.turn) {
          s.turn = Math.abs(d) > 0.06;
          RUN.yaw += d * Math.min(1, dt * 6);
        }
      }
      if (s.t < 0.9) return;
      s.ph = 'hum';
      s.i = 0;
      s.t = 0;
      if (s.r === LONG - 1 && !s.told) {
        s.told = 1;
        q.tell('The last round: all five. Watch the lights, and take your time.');
      }
      return;
    }
    if (s.ph === 'hum') {
      const k = Math.floor((s.t - 0.35) / 0.66);
      if (s.t > 0.35 && k >= s.i && s.i < n) {
        sing(q, TUNE[s.i]);
        s.i++;
      }
      if (s.t > 0.35 + n * 0.66 + 0.15) {
        s.ph = 'play';
        s.i = 0;
        s.t = 0;
      }
      return;
    }
    if (hit >= 0) {
      s.t = 0;
      sing(q, hit);
      if (hit === TUNE[s.i]) {
        s.i++;
        if (s.i >= n) {
          s.r++;
          q.S.v.round = s.r;
          q.T = 0;
          q.keep();
          s.ph = 'idle';
          s.t = -1;
          s.miss = 0;
          for (let k = 0; k < 4; k++) VOICE.glock(HZ(Q.TONES[k] + 12), 0.08, 0.35 + k * 0.07, 0.3);
          buzz([15, 40, 25]);
          const a = Q.org(0, 7, 4);
          q.puff(...a, 22, [GOLD, '#fff', ...INK], 220);
          if (s.r < LONG)
            q.tell(
              [
                'Two out of two. It has already thought of a third.',
                'Three in a row. The organ is showing off now. So are you.',
                'Four. One more round, and that is the whole tune.'
              ][s.r - 1]
            );
        }
      } else {
        s.miss++;
        s.ph = 'idle';
        s.t = -0.7;
        s.i = 0;
        SND.nope();
        if (s.miss < 4 || s.miss % 3 === 0)
          q.tell(
            [
              'Close. It hums the same bit again. Nothing is lost.',
              'That was a good note, only not this one. Listen once more.',
              'Take your time between two notes. The organ has all evening.'
            ][(s.miss - 1) % 3]
          );
      }
      return;
    }
    if (q.gears(5) && s.t > 2.6) s.tip = TUNE[s.i];
    if (s.t > 12) {
      s.ph = 'idle';
      s.t = 0;
    }
  }
})();

/* ---- the organ's waltz, on organ pipes at last. While the four are out there are holes in it, and when they are back there is a drum ---- */
{
  const V = (n, v, w, d) => n > 0 && VOICE.pipes(440 * Math.pow(2, (n - 69) / 12), v, w, d),
    tick = FAIR.tick;
  FAIR.organ = function () {
    const go = this.on() && this.live() && FAIRW.w > 0.3;
    if (go !== !!this.playing) {
      this.playing = go;
      fairMusic.call(SND, !go && this.asked);
      this.bar = 0;
    }
    if (!go || (typeof document !== 'undefined' && document.hidden)) return;
    const q = QUEST.on === QUESTS.carnival ? QUEST : null;
    if (q && q.song) return; /* it can't hum and play at the same time */
    let v = 0.05;
    if (scene === 'play') {
      const p = RUN.p;
      v *= clamp(
        1.25 -
          Math.min(
            Math.hypot(p.x - FAIRW.cx, p.z - FAIRW.cz),
            Math.hypot(p.x, p.z - FAIRW.z),
            Math.hypot(p.x - FAIRQ.ORG[0], p.z - FAIRQ.ORG[1])
          ) /
            34,
        0.14,
        1
      );
    }
    const i = this.bar++ % 16,
      [b, c] = this.CHORD[i],
      holes = q && !q.did('song'),
      all = q && q.did('parade');
    this.WALTZ[i].forEach((n, k) => {
      if (holes && FAIRQ.TONES.includes(n)) {
        if (n > 0) SND.noise(0.16, 620, 1, v * 0.8, k * 0.3, 300);
        return;
      }
      V(n, v, k * 0.3, 0.27);
      if (all && n > 0) VOICE.glock(440 * Math.pow(2, (n + 12 - 69) / 12), v * 0.6, k * 0.3, 0.3);
    });
    V(b, v * 1.3, 0, 0.28);
    V(c, v * 0.55, 0.3, 0.24);
    V(c, v * 0.55, 0.6, 0.24);
    if (all) {
      DRUM.k(v * 0.7, 0);
      DRUM.h(v * 0.8, 0.3);
      DRUM.h(v * 0.8, 0.6);
      if (i % 4 === 3) DRUM.c(v * 0.5, 0.6);
    }
  };
  // everything that turns can turn the other way
  FAIR.tick = function (dt, on, call = null) {
    const q = QUEST.on === QUESTS.carnival ? QUEST : null,
      way = q ? (q.way ?? 1) : 1;
    if (way > 0.99) return tick.call(this, dt, on, call);
    const W = FAIRW;
    W.w = lerp(W.w, on ? 1 : 0, 1 - Math.exp(-dt * 1.3));
    if (!on && W.w < 0.004) W.w = 0;
    let v = 0.23 * W.w * way,
      d = 0;
    if (call) {
      d = wrapA((-call.j * Math.PI) / 4 - W.a);
      v = clamp(d * 2.2, -0.95, 0.95);
    }
    W.v = lerp(W.v, v, 1 - Math.exp(-dt * (call ? 5 : 2.5)));
    if (!on && !call && Math.abs(W.v) < 0.002) W.v = 0;
    W.a = wrapA(W.a + W.v * dt);
    this.dc = 0.5 * W.w * dt * way;
    W.c = wrapA(W.c + this.dc);
    return !!call && Math.abs(d) < 0.05;
  };
  Object.assign(SND, {
    fairstart() {
      SND.relay(1);
      [55, 59, 62, 67, 71, 74].forEach((n, i) => V(n, 0.1, i * 0.09, 0.12));
    },
    fairstop() {
      SND.relay(0);
      [74, 71, 67, 62, 59, 55].forEach((n, i) => V(n, 0.09, i * 0.12, 0.15));
    },
    fairhum() {
      [57, 60, 59].forEach((n, i) => VOICE.squeeze(220 * Math.pow(2, (n - 57) / 12), 0.15, i * 0.2, 0.2));
    }
  });
}
