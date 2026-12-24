/* ===== the plumbers: the wet yard their shop stands in, and the secret in the pipes ===== */
const PLUMBQ = (() => {
  const R = 44,
    TH = -0.9,
    GAP = 0.15; // the flume: once round the shop, from a jet of water down into the pond
  const angle = k => TH + GAP + k * (Math.PI * 2 - GAP * 2),
    high = k =>
      k < 0.88
        ? lerp(13.2, 5.4, k / 0.88) + 0.8 * Math.sin(k * 34) * Math.sin((k / 0.88) * Math.PI)
        : lerp(5.4, 0.5, Math.pow((k - 0.88) / 0.12, 1.25));
  return {
    R,
    TH,
    POND: [Math.sin(TH) * R, 0, Math.cos(TH) * R],
    angle,
    high,
    at: k => {
      const a = angle(k);
      return [Math.sin(a) * R, high(k), Math.cos(a) * R];
    },
    // three joints in the water pipe. A bend joins the side it is turned to and the next one round: 0 north, 1 east, 2 south, 3 west
    J: {
      a: { at: [-30, -0.1, -50], in: 3, out: 2 },
      b: { at: [-30, -0.1, -27], in: 0, out: 1 },
      c: { at: [6, -0.1, -27], in: 3, out: 2 }
    },
    D: [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0]
    ]
  };
})();
AREA.plumbers = (() => {
  const TILE = ['#e4f4f1', '#a9d8d4', '#7cc4c4'],
    CU = 'plumbCop',
    ST = 'plumbSteel',
    IR = 'plumbIron';
  const tube = (g, a, b, r, c, n = 12) => {
    const A = V3(...a),
      v = V3(...b).sub(A),
      l = v.length(),
      q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), v.normalize());
    inside(g, [new THREE.Matrix4().compose(A, q, V3(1, 1, 1))], () => {
      g.color(c);
      g.cyl(0, 0, 0, r, r, l, n);
    });
  };
  const collar = (g, a, b, r, k) => {
    const p = a.map((v, i) => v + (b[i] - v) * k),
      q = a.map((v, i) => v + (b[i] - v) * Math.min(1, k + 0.55 / Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
    tube(g, p, q, r, IR, 12);
  };
  const nut = (g, x, y, z, r, h, c = 'gold') => {
    g.color(c).cyl(x, y, z, r, r, h, 6);
    g.color(IR).cyl(x, y + h, z, r * 0.5, r * 0.5, 0.04, 12);
  };
  return {
    lines: 0.4,
    sky: ['#0a3c5c', '#86dcd0', 0, 0.3],
    fog: '#8ed3cc',
    near: 66,
    far: 180,
    bench: { sky: ['#0c3b63', '#3fb6b4', 0.25], fog: '#3c98a0', mat: '#f3fbfa', shadow: [0.04, 0.2, 0.24] },
    // eight cogs out here. The order never changes, because saved games count them
    cogs: [
      [-56, 3.4, -58],
      [66, 9.3, -61],
      [0, 9.6, -61],
      [61, 8.2, 0],
      [61, 1.9, 61],
      [-61, 9.2, 2],
      [-58, 3.6, 57],
      [4, 7.6, 61]
    ],
    clues: {
      0: 'The cog in the big sink: walk up the draining board and hop in. The plates in the corner are the way out again.',
      1: 'The cog in the jaw of the red wrench: the brass nuts beside it are stairs. Then it is only a handle.',
      2: 'The cog on the pipe rack: the crate at the left end, then the low pipes, then the high ones.',
      4: 'The cog in the corner pipe: go in at either end. It is dark round the bend. It is also only a bend.',
      5: 'The cog on the yellow sign: walk straight up the board. It says the floor is slippery. It says nothing about itself.',
      6: 'The cog in the toolbox: the red trays at the front are steps. Inside, the tape measure gets you out.',
      7: 'The cog on the tape measure: the yellow tape is a ramp. All twenty studs of it.'
    },
    floor(L) {
      const g = L.g;
      L.land(
        () => 0,
        (x, z) => {
          const i = Math.floor((x + 74) / 5.2857),
            j = Math.floor((z + 74) / 5.2857);
          return TILE[(i + j) & 1 ? ((i * 7 + j * 3) % 11 === 0 ? 2 : 1) : 0];
        },
        { n: 28, tray: '#7f97a6', rim: 1.9 }
      );
      // wet patches, and the pond where everything ends up
      const wet = (x, z, r, k, c = '#8fd0e2') => {
        g.color(c).cyl(x, -0.12, z, r, r, 0.05, 18, true);
        g.edge = [0.85, 0.97, 1];
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7 + k,
            b = a + 0.4;
          g.line(
            [x + Math.cos(a) * r * 0.6, -0.04, z + Math.sin(a) * r * 0.6],
            [x + Math.cos(b) * r * 0.6, -0.04, z + Math.sin(b) * r * 0.6]
          );
        }
        g.edge = null;
      };
      wet(27, -37, 4, 0);
      wet(-24, 60, 3.4, 1);
      wet(30, 26, 3, 2);
      wet(-28, -10, 2.6, 3);
      wet(36, -14, 2.4, 4);
      // the drawing of the Long Drain, unrolled where everybody can walk on it
      g.at(25, -0.1, 47, -0.18);
      g.color('#1d4fa8').box(0, -0.1, 0, 27, 0.16, 14);
      g.color('#e9f1ff').box(13.6, -0.1, 0, 0.9, 0.8, 14.2).box(-13.6, -0.1, 0, 0.9, 0.8, 14.2);
      g.edge = [0.86, 0.93, 1];
      const ln3 = (...p) => {
        for (let i = 0; i < p.length - 1; i++) g.line([p[i][0], 0.09, p[i][1]], [p[i + 1][0], 0.09, p[i + 1][1]]);
      };
      ln3([-12, -6], [12, -6], [12, 6], [-12, 6], [-12, -6]);
      ln3([-10, -4], [-10, 2], [-4, 2], [-4, 0], [-1, 0], [-1, 2], [4, 2], [4, -3], [8, -3], [8, 3]);
      ln3([-9, -4], [-9, 1], [-5, 1], [-5, -1], [0, -1], [0, 1], [3, 1], [3, -4], [9, -4], [9, 3]);
      ln3([8, 3], [8, 4], [10, 4]);
      ln3([-10, 4.6], [-3, 4.6]);
      ln3([-10, 5.2], [-5, 5.2]);
      for (let i = 0; i < 12; i++)
        g.line(
          [5.6 + Math.cos(i * 0.5236) * 1.2, 0.09, 4 + Math.sin(i * 0.5236) * 1.2],
          [5.6 + Math.cos(i * 0.5236 + 0.5236) * 1.2, 0.09, 4 + Math.sin(i * 0.5236 + 0.5236) * 1.2]
        );
      g.edge = null;
      g.at();
    },
    things(L) {
      const P = PLUMBQ;
      L.put(P.POND[0], P.POND[2], g => {
        g.color('plumbWater').cyl(0, -0.08, 0, 6.1, 6.1, 0.12, 24);
        g.edge = [0.9, 0.98, 1];
        for (const r of [2.6, 4.4])
          for (let i = 0; i < 14; i++) {
            const a = i * 0.4488,
              b = a + 0.28;
            g.line([Math.cos(a) * r, 0.06, Math.sin(a) * r], [Math.cos(b) * r, 0.06, Math.sin(b) * r]);
          }
        g.edge = null;
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * 6.283;
          g.color(i % 2 ? 'plumbCream' : 'plumbTurq').box(Math.cos(a) * 6.5, -0.2, Math.sin(a) * 6.5, 1.5, 0.75, 1.5);
        }
      });
      // the big sink: a draining board to walk up, a tap that drips, plates for getting out
      L.put(-56, -56, g => {
        g.color('white').box(0, -0.2, 0, 26, 1.4, 24);
        for (const s of [-1, 1]) g.box(s * 12.1, 1.2, 0, 1.8, 5.8, 24).box(0, 1.2, s * 11.1, 22.4, 5.8, 1.8);
        g.color('#5fc3e8').box(0, 1.2, 0, 22.4, 0.12, 20.4);
        g.color(IR).cyl(0, 1.32, 3, 1.5, 1.5, 0.1, 14);
        g.color('white');
        g.solid(
          [
            [-4.5, -0.3, 12],
            [4.5, -0.3, 12],
            [4.5, -0.3, 31],
            [-4.5, -0.3, 31],
            [-4.5, 7, 12],
            [4.5, 7, 12],
            [4.5, -0.1, 31],
            [-4.5, -0.1, 31]
          ],
          SIX
        );
        g.edge = [0.55, 0.7, 0.78];
        for (let i = -3.5; i < 4; i += 1) g.line([i, 7.03, 12.2], [i, -0.06, 30.8]);
        g.edge = null;
        for (const [x, z, h, c] of [
          [-8.4, -7.4, 1.9, 'plumbSun'],
          [-8.4, -3, 3.8, 'plumbRose']
        ])
          g.color(c).cyl(x, 1.2, z, 2.4, 2.4, h, 16);
        g.color('#ffe06a').box(8, 1.2, 6, 5, 1.7, 3.4);
        g.color('lime').box(8, 2.9, 6, 5, 0.4, 3.4);
        tube(g, [0, 7, -11], [0, 15, -11], 1.1, ST);
        tube(g, [0, 14.4, -11.8], [0, 14.4, -2], 1, ST);
        tube(g, [0, 14.6, -2.6], [0, 12, -2.6], 0.9, ST);
        g.color('gold').ball(0, 15.2, -11, 1.4, 10);
        for (const s of [-1, 1]) {
          tube(g, [s * 1, 9, -11], [s * 4, 9, -11], 0.6, ST);
          g.color(s < 0 ? 'red' : 'blue').cyl(s * 4.4, 8.2, -11, 0.9, 0.9, 1.7, 10);
        }
        g.color('plumbWater');
        g.noEdge = true;
        g.anim = [2, 0, 0.5, -10.4];
        g.ball(0, 11.6, -2.6, 0.42, 6, 1.4);
        g.anim = [0, 0, 0, 0];
        g.noEdge = false;
      });
      // the water pipe from the sink to the shop, with three gaps for the joints
      const run = (x, z, a, b) =>
        L.put(
          x,
          z,
          g => {
            tube(g, a, b, 0.75, CU, 10);
            collar(g, a, b, 0.98, 0);
            collar(g, a, b, 0.98, 0.94);
            collar(g, a, b, 0.95, 0.48);
          },
          { y: -0.1 }
        );
      run(-37.6, -50, [-6, 1.1, 0], [5.4, 1.1, 0]);
      run(-30, -38.5, [0, 1.1, -9.3], [0, 1.1, 9.3]);
      run(-12, -27, [-15.8, 1.1, 0], [15.8, 1.1, 0]);
      L.put(
        6,
        -21.6,
        g => {
          tube(g, [0, 1.1, -3.2], [0, 1.1, 2.6], 0.75, CU, 10);
          tube(g, [0, 0.5, 2.6], [0, 11, 2.6], 0.6, CU, 10);
          collar(g, [0, 0.5, 2.6], [0, 11, 2.6], 0.85, 0.5);
        },
        { y: -0.1 }
      );
      // brass nuts for stairs, and the wrench that opened something enormous
      L.put(56, -58, g => {
        nut(g, -13, -0.2, 7, 3.4, 2);
        nut(g, -11, -0.2, 1.4, 3.4, 3.9, 'plumbSun');
        nut(g, -12, -0.2, -4.4, 3.6, 5.8);
        nut(g, 9, -0.2, -3.4, 4.2, 5.8, 'plumbSun');
        g.color('red').box(-1, 5.6, -4, 22, 0.9, 3);
        g.color(ST)
          .box(-13, 5.6, -4, 3, 1, 4.4)
          .box(9.6, 5.6, -4, 2.6, 1.2, 5.4)
          .box(12.6, 5.6, -6.6, 5, 1.2, 1.9)
          .box(12.2, 5.6, -0.4, 4.2, 1.2, 1.9)
          .box(11, 5.6, -3.4, 1.4, 1.2, 5);
        g.color('dark').box(-6, 6.52, -4, 8, 0.06, 1.2);
      });
      // a rack of pipes
      L.put(0, -61, g => {
        for (const z of [-4, 0, 4]) {
          tube(g, [-14, 1.8, z], [14, 1.8, z], 1.95, z ? CU : 'plumbTurq', 12);
          g.color('#17323c').cyl(0, 0, 0, 0.01, 0.01, 0.01, 3);
        }
        for (const z of [-2, 2]) tube(g, [-14, 5.1, z], [14, 5.1, z], 1.95, z > 0 ? ST : 'plumbCop2', 12);
        g.color('#a9713c').box(-16.6, -0.2, 3.4, 4, 2, 4.4);
        g.edge = hex('#6b4a28');
        g.line([-18.6, 1.82, 3.4], [-14.6, 1.82, 3.4]);
        g.edge = null;
        g.color('brown');
        for (const x of [-9, 9]) g.box(x, -0.2, 6.6, 1, 2.6, 0.8).box(x, -0.2, -6.6, 1, 2.6, 0.8);
      });
      // a coil of hose, as tidy as it has ever been
      L.put(61, 0, g => {
        for (let i = 0; i < 4; i++) {
          const r = 9.2 - i * 1.9;
          g.color(i % 2 ? '#2f83d6' : '#3a94ea')
            .cyl(0, -0.2 + i * 1.7, 0, r - 0.6, r, 0.85, 22, false)
            .cyl(0, 0.65 + i * 1.7, 0, r, r - 0.6, 0.85, 22);
        }
        tube(g, [0, 6.4, 0], [0, 6.9, 0], 1.1, 'gold');
        tube(g, [-7, 0.6, 7.4], [-2.6, 0.6, 12.6], 0.85, '#3a94ea', 8);
        tube(g, [-2.6, 0.6, 12.6], [1.4, 0.8, 14.2], 0.7, 'gold', 8);
      });
      // the corner pipe: big enough to walk through, with a bend in it
      L.put(56, 56, g => {
        const W = 'plumbTurq',
          leg = f => {
            const b = (x, y, z, w, h, d) => (f ? g.box(z, y, x, d, h, w) : g.box(x, y, z, w, h, d));
            g.color(W);
            b(-9, -0.2, 5 - 3.2, 18, 5.4, 0.7);
            b(-9, -0.2, 5 + 3.2, 18, 5.4, 0.7);
            b(-9, 5.2, 5, 18, 0.6, 7.1);
            g.color(CU);
            for (const x of [-17.6, -9]) {
              b(x, -0.2, 5 - 3.7, 1.4, 6.2, 0.4);
              b(x, -0.2, 5 + 3.7, 1.4, 6.2, 0.4);
              b(x, 5.8, 5, 1.4, 0.4, 7.8);
            }
          };
        leg(false);
        leg(true);
        g.color('plumbDeep').box(5, 5.2, 5, 10, 0.6, 10);
        g.color(W).box(9.6, -0.2, 5, 0.8, 5.4, 10).box(5, -0.2, 9.6, 10, 5.4, 0.8).box(0.3, -0.2, 0.3, 1.4, 5.4, 1.4);
        g.color('plumbSun').cyl(5, 5.8, 5, 1.3, 1.3, 0.7, 12);
        nut(g, -13.6, -0.2, 11.2, 2.2, 2);
        nut(g, -10, -0.2, 10.8, 2, 4, 'plumbSun');
      });
      // the sign
      L.put(-61, 2, g => {
        const c = 'plumbSun';
        for (const s of [-1, 1]) {
          const V = [
              [s * 11, -0.3, -4.6],
              [s * 11, -0.3, 4.6],
              [0, 7, 4.6],
              [0, 7, -4.6],
              [s * 10.1, -0.3, -4.6],
              [s * 10.1, -0.3, 4.6],
              [0, 6.2, 4.6],
              [0, 6.2, -4.6]
            ],
            F = [
              [0, 3, 2, 1],
              [4, 5, 6, 7],
              [0, 1, 5, 4],
              [1, 2, 6, 5],
              [3, 0, 4, 7]
            ];
          g.color(c).solid(V, s > 0 ? F : flip(F));
          const w = [
              [s * 10.1, -0.3, -4.5],
              [s * 10.1, -0.3, 4.5],
              [s * 5.5, -0.3, 4.5],
              [s * 5.5, -0.3, -4.5],
              [s * 5.5, 2.65, 4.5],
              [s * 5.5, 2.65, -4.5]
            ],
            f = [
              [0, 5, 4, 1],
              [2, 4, 5, 3],
              [1, 4, 2],
              [0, 3, 5],
              [0, 1, 2, 3]
            ];
          g.color('#c98a12').solid(w, s > 0 ? f : flip(f));
        }
        g.color(c).box(0, 6.5, 0, 1.4, 0.5, 9.2);
        g.at(-61, -0.1, 2); // a little person who has met the floor
        g.edge = [0.1, 0.12, 0.16];
        const q = (x, z) => [11 - x * 0.85, -0.3 + (x * 0.85 * 7.3) / 11 + 0.08, z];
        for (const [a, b] of [
          [
            [6, -1.4],
            [4.4, 0.2]
          ],
          [
            [4.4, 0.2],
            [2.4, -1.4]
          ],
          [
            [4.4, 0.2],
            [2.6, 1.6]
          ],
          [
            [5.4, -0.8],
            [4.8, 1.8]
          ],
          [
            [5.4, -0.8],
            [6.8, 0.6]
          ]
        ])
          for (const d of [-0.08, 0, 0.08]) g.line(q(a[0], a[1] + d), q(b[0], b[1] + d));
        g.edge = null;
      });
      // the toolbox
      L.put(
        -57,
        57,
        g => {
          const c = 'red';
          g.color(c).box(0, -0.2, 0, 22, 1.2, 13);
          g.box(0, 1, -6, 22, 4.6, 1).box(0, 1, 6, 22, 4.6, 1);
          for (const s of [-1, 1]) g.box(s * 10.5, 1, 0, 1, 4.6, 11);
          g.color('#c42a1c').box(4, -0.2, 11, 10, 2, 4).box(4, -0.2, 8, 10, 3.9, 3);
          g.color(ST).box(4, 1.8, 11, 9, 0.08, 3.2).box(4, 3.7, 8, 9, 0.08, 2.4);
          g.color('plumbSun').cyl(6, 1, -1.6, 2.4, 2.4, 1.9, 16);
          g.color(IR).cyl(6, 2.9, -1.6, 1, 1, 0.06, 12);
          g.color('brown').box(-6, 1, -3, 7, 0.8, 0.9);
          g.color(ST).box(-9.6, 0.9, -3, 1.4, 1.2, 2.6);
          g.color(c);
          inside(g, [T3(0, 5.4, -6.4), RX(-0.5)], () => g.box(0, 0, -0.4, 22, 9, 0.8));
          g.color(ST).box(-6, 5.6, -6, 1.6, 0.8, 1.2).box(6, 5.6, -6, 1.6, 0.8, 1.2);
        },
        { r: Math.PI }
      );
      // the tape measure
      L.put(4, 61, g => {
        g.color('plumbDeep').box(6.4, -0.2, 0, 9, 6, 6.6);
        g.color('plumbSun').box(6.4, 0.8, 3.32, 6.4, 4, 0.1).box(6.4, 0.8, -3.32, 6.4, 4, 0.1);
        g.color('dark').box(6.4, 5.8, 0, 3, 0.3, 2);
        g.color('plumbSun').solid(
          [
            [-18, -0.3, -1.9],
            [2.2, -0.3, -1.9],
            [2.2, -0.3, 1.9],
            [-18, -0.3, 1.9],
            [-18, -0.1, -1.9],
            [2.2, 5.8, -1.9],
            [2.2, 5.8, 1.9],
            [-18, -0.1, 1.9]
          ],
          SIX
        );
        g.edge = [0.12, 0.14, 0.2];
        for (let i = 0; i < 20; i++) {
          const x = -17.4 + i,
            y = -0.1 + ((x + 18) / 20.2) * 5.9 + 0.04;
          g.line([x, y, 1.9], [x, y, i % 5 ? 0.9 : -0.4]);
        }
        g.edge = null;
        g.color(ST).box(-18.2, -0.3, 0, 0.4, 0.5, 4);
      });
      // a bar of soap and what it has been up to
      L.put(30, -61, g => {
        g.color('#ff9fb2').box(0, -0.2, 0, 8, 2, 5);
        g.color('#ffc2cd').box(0, 1.8, 0, 6.6, 0.3, 3.8);
        g.noEdge = true;
        g.color('#eefcff');
        for (const [x, y, z, r] of [
          [-5.4, 0.8, 2.6, 1.2],
          [-6.6, 0.5, 0.6, 0.8],
          [-4.6, 0.4, 4.2, 0.7],
          [5, 0.6, -2, 0.9],
          [-1.6, 3, 0.6, 0.9],
          [0.4, 2.8, -1, 0.7]
        ])
          g.ball(x, y, z, r, 8);
        g.noEdge = false;
      });
      // odds and ends of a plumber's day
      for (const [x, z, r, c] of [
        [34, -40, 1.6, 'gold'],
        [-34, 8, 1.3, 'plumbSun'],
        [33, 40, 1.5, 'gold'],
        [-8, 38, 1.2, 'gold']
      ])
        L.put(x, z, g => nut(g, 0, -0.2, 0, r, 1, c));
      L.put(26, -56, g => {
        g.color('plumbRose').cyl(0, -0.2, 0, 3, 1.2, 2.1, 14);
        g.color('tan').cyl(0, 1.9, 0, 0.45, 0.45, 7, 8);
      });
      L.put(
        -24,
        48,
        g => {
          tube(g, [-3, 0.7, 0], [2.6, 0.7, 0], 0.8, CU, 10);
          tube(g, [2.6, 0.7, 0], [2.6, 0.7, 3.6], 0.8, CU, 10);
          g.color(CU).ball(2.6, 0.7, 0, 0.95, 8);
        },
        { r: 0.5 }
      );
    }
  };
})();

QUESTS.plumbers = (() => {
  const P = PLUMBQ,
    J = P.J,
    D = P.D,
    PIPE = [PLUMBW.px, 4.7, PLUMBW.pz],
    POND = P.POND,
    goal = { a: 2, b: 0, c: 2 },
    arms = n => [n, (n + 1) % 4],
    head = k => P.angle(k) + Math.PI / 2;
  let RIDE = { m: 'wait', t: 0 };
  // where the water comes out now: the first joint that is not turned right. null when it runs all the way to the shop
  const spill = q => {
    for (const k of ['a', 'b', 'c']) {
      const j = J[k],
        L = arms(q.state(k));
      if (L.includes(j.in)) {
        const o = L.find(v => v !== j.in);
        if (o === j.out) continue;
        return { at: [j.at[0] + D[o][0] * 2.4, 1, j.at[2] + D[o][1] * 2.4], d: D[o], up: 0 };
      }
      return { at: [j.at[0] + D[j.in][0] * 2.3, 1.5, j.at[2] + D[j.in][1] * 2.3], d: [-D[j.in][0], -D[j.in][1]], up: 1 };
    }
    return null;
  };
  // the big duck: waits on the pond, goes up on a jet of water, comes down the flume
  const UP = 2.6,
    LAP = 19,
    duckAt = () => {
      const { m, t } = RIDE,
        bob = Math.sin(NOW * 1.7) * 0.07;
      if (m === 'run') {
        const k = t,
          a = P.at(k),
          b = P.at(Math.min(1, k + 0.004)),
          s = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
        return {
          x: a[0],
          y: a[1] + 0.1,
          z: a[2],
          h: head(k),
          p: k > 0.99 ? 0 : -Math.atan2(b[1] - a[1], s),
          r: Math.sin(k * 60) * 0.05
        };
      }
      if (m === 'up') {
        const u = clamp(t / UP),
          e = ease(clamp(u / 0.78)),
          f = ease(clamp((u - 0.74) / 0.26)),
          a = P.TH + f * 0.15;
        return {
          x: Math.sin(a) * P.R,
          y: lerp(0.05, 13.9, e) - f * 0.6,
          z: Math.cos(a) * P.R,
          h: a + Math.PI / 2,
          p: 0,
          r: Math.sin(u * 20) * 0.04
        };
      }
      return { x: POND[0], y: 0.05 + bob, z: POND[2], h: P.TH + Math.PI / 2, p: 0, r: bob * 0.4 };
    };
  // what he stands on stays level, and only the duck that is seen leans into the dips
  const place = (m, lean) => {
    const d = duckAt();
    m.makeRotationY(d.h);
    if (lean) m.multiply(RX(d.p)).multiply(RZ(d.r));
    m.setPosition(d.x, d.y, d.z);
  };
  const bigDuck = g => {
    g.noEdge = true;
    g.color('gold');
    inside(g, [new THREE.Matrix4().makeScale(1, 0.78, 1.42)], () => g.ball(0, 1.75, 0, 2.05, 16));
    g.ball(0, 4.1, 2.1, 1.3, 14);
    g.color('#ffd75a');
    for (const s of [-1, 1])
      inside(g, [T3(s * 1.75, 1.7, -0.5), new THREE.Matrix4().makeScale(0.35, 0.7, 1.2)], () => g.ball(0, 0, 0, 1.2, 10));
    g.color('orange').box(0, 3.8, 3.45, 1.3, 0.3, 1).box(0, 3.55, 3.3, 1.1, 0.25, 0.8);
    g.color('dark').ball(-0.62, 4.5, 3.12, 0.22, 8).ball(0.62, 4.5, 3.12, 0.22, 8);
    g.color('white').ball(-0.56, 4.6, 3.3, 0.08, 5).ball(0.68, 4.6, 3.3, 0.08, 5);
    g.noEdge = false;
    g.color('gold').solid(
      [
        [-1, 1.6, -2.4],
        [1, 1.6, -2.4],
        [0.5, 3, -3.7],
        [-0.5, 3, -3.7],
        [0, 1.2, -2.8]
      ],
      [
        [0, 1, 2, 3],
        [4, 3, 2],
        [4, 2, 1],
        [4, 0, 3],
        [4, 1, 0]
      ]
    );
    g.color('red').cyl(0, 2.45, -0.7, 1.65, 1.65, 0.28, 18);
    g.color('white').cyl(0, 2.73, -0.7, 1.3, 1.3, 0.05, 18);
    g.color('orange');
    for (const s of [-1, 1]) g.box(s * 2.15, 0.7, -0.6, 0.9, 0.5, 2);
  };
  // the flume itself: a floor and two sides in 44 lengths, on legs, and shut underneath where nobody could walk
  const flume = (g, solid) => {
    const N = 44,
      w = 2.75,
      c = (k, o, y) => {
        const a = P.angle(k),
          r = P.R + o;
        return [Math.sin(a) * r, P.high(k) + y, Math.cos(a) * r];
      };
    g.noEdge = !!solid;
    for (let i = 0; i < N; i++) {
      const a = i / N,
        b = (i + 1) / N,
        bar = (o0, o1, y0, y1) =>
          g.solid(
            [c(a, o0, y0), c(a, o1, y0), c(b, o1, y0), c(b, o0, y0), c(a, o0, y1), c(a, o1, y1), c(b, o1, y1), c(b, o0, y1)],
            SIX
          );
      const low = Math.min(P.high(a), P.high(b)) < 3.2;
      g.color(i % 2 ? 'plumbTurq' : '#14a3a1');
      if (low) {
        const f = v => {
          const q = v.slice();
          q[1] = -0.3;
          return q;
        };
        g.solid(
          [f(c(a, -w, 0)), f(c(a, w, 0)), f(c(b, w, 0)), f(c(b, -w, 0)), c(a, -w, 0), c(a, w, 0), c(b, w, 0), c(b, -w, 0)],
          SIX
        );
      } else bar(-w, w, -0.45, 0);
      g.color('plumbCream');
      bar(w - 0.3, w + 0.1, 0, 1.15);
      bar(-w - 0.1, -w + 0.3, 0, 1.15);
    }
    if (!solid) {
      g.edge = [0.95, 1, 1];
      for (let i = 0; i < 88; i++)
        for (const o of [-1.5, 0, 1.5]) {
          const a = (i + (o ? 0.5 : 0)) / 88;
          if (a > 0.985) continue;
          g.line(c(a, o, 0.16), c(a + 0.005, o, 0.16));
        }
      g.edge = null;
      g.noEdge = true;
      g.color('plumbWater');
      for (let i = 0; i < N; i++) {
        const a = i / N,
          b = (i + 1) / N;
        g.solid([c(a, -w + 0.3, 0.1), c(a, w - 0.3, 0.1), c(b, w - 0.3, 0.1), c(b, -w + 0.3, 0.1)], [[3, 2, 1, 0]]);
      }
      g.noEdge = false;
    }
    for (let i = 0; i < 13; i++) {
      const k = (i + 0.25) / 14.4,
        a = P.angle(k),
        y = P.high(k);
      if (y < 3.4) continue;
      const x = Math.sin(a) * P.R,
        z = Math.cos(a) * P.R;
      g.color('plumbCop').cyl(x, -0.2, z, 0.6, 0.6, y - 0.2, 10);
      if (!solid)
        g.color('plumbIron')
          .cyl(x, -0.2, z, 1.1, 0.9, 0.5, 10)
          .cyl(x, y - 1.2, z, 0.85, 1.3, 0.8, 10);
    }
    g.noEdge = false;
  };
  const joint = {
    draw(g) {
      const c = 'plumbCop';
      g.color('plumbIron').cyl(0, 0, 0, 1.7, 1.5, 0.3, 14);
      g.color(c).ball(0, 1.2, 0, 1, 12);
      for (const [m, e] of [
        [RX(-Math.PI / 2), 0],
        [RZ(-Math.PI / 2), 1]
      ])
        inside(g, [T3(0, 1.2, 0), m], () => {
          g.color(c).cyl(0, 0, 0, 0.78, 0.78, 2.1, 12);
          g.color('gold').cyl(0, 1.7, 0, 1.05, 1.05, 0.45, 12);
        });
      g.color('plumbIron').cyl(0, 2, 0, 0.2, 0.2, 0.9, 8);
      g.color('red');
      for (let i = 0; i < 8; i++) inside(g, [RY(i * 0.7854), T3(0, 2.75, 1)], () => g.box(0, 0, 0, 0.86, 0.26, 0.26));
      for (let i = 0; i < 2; i++) inside(g, [RY(i * 1.5708)], () => g.box(0, 2.78, 0, 0.2, 0.18, 2));
    },
    solid(g) {
      g.cyl(0, 0, 0, 1.25, 1.1, 2.1, 8);
    }
  };
  return {
    name: 'The duck in the Long Drain',
    lock: 'Something in these pipes says quack.',
    nudge:
      'Six small rings under your name. That means somebody here has lost something, and it is not on my drawing. Ask the lady with the umbrella.',
    trophy(g) {
      g.color('plumbIron').cyl(0, 0, 0, 1, 0.92, 0.3, 6);
      g.color('plumbCop').cyl(0, 0.3, 0, 0.42, 0.42, 0.7, 14);
      g.color('plumbCop2').cyl(0, 0.9, 0, 0.62, 0.62, 0.22, 14);
      inside(g, [T3(0, 1.05, 0), new THREE.Matrix4().makeScale(0.32, 0.32, 0.32)], () => bigDuck(g));
      g.color('white').cyl(0, 2.1, -0.12, 0.035, 0.035, 0.75, 6);
      for (let i = 0; i < 8; i++)
        inside(g, [T3(0, 2.75, -0.12), RY(i * 0.7854)], () => {
          g.color(i % 2 ? 'plumbTurq' : 'white').solid(
            [
              [0, 0.4, 0],
              [-0.32, 0, 0.78],
              [0.32, 0, 0.78],
              [0, 0.36, 0],
              [-0.32, -0.04, 0.78],
              [0.32, -0.04, 0.78]
            ],
            [
              [0, 1, 2],
              [3, 5, 4]
            ]
          );
        });
    },
    gears: {
      why: 'Not cogs. Washers, off the rim of the Down Pipe. It hums since they went. Somebody else would call that a tune.',
      rack: (i, n) => {
        const a = (i / n) * Math.PI * 2 + 0.15;
        return [PLUMBW.px + Math.sin(a) * 3.9, 3.05, PLUMBW.pz + Math.cos(a) * 3.9, a, 0.62];
      },
      marks: [
        [
          5,
          'Five washers back on the rim. The Down Pipe pulls better now. A new job starts at the lamp by the ice pond, not in the cellar.'
        ],
        [
          12,
          'Twelve washers. There are brass arrows beside the joints out in the yard now. They show which way the water would like to go.'
        ]
      ],
      all: 'Every washer is back, and the rim has stopped humming. The duck has been given a hard hat. He is on the staff.'
    },
    still(g) {
      // which way round the pipe goes, painted on the floor a long time ago
      g.at(POND[0] + 5.5, -0.1, POND[2] + 8.6, 0.5);
      g.color('brown').box(0, 0, 0, 0.3, 3, 0.3);
      g.color('plumbSun').box(0, 2.2, 0.1, 3.4, 1.7, 0.2);
      g.color('dark').box(0, 2.9, 0.22, 2.4, 0.2, 0.05).box(-0.3, 2.5, 0.22, 1.8, 0.2, 0.05);
      g.at();
    },
    parts: {
      ...Object.fromEntries(
        ['a', 'b', 'c'].map(k => [
          k,
          {
            at: J[k].at,
            states: 4,
            start: { a: 0, b: 2, c: 1 }[k],
            mid: 3,
            reach: 4.4,
            ...joint,
            pose(m, q, c) {
              m.makeRotationY(q.glideTurn(k, (-c.n * Math.PI) / 2)).setPosition(...J[k].at);
            }
          }
        ])
      ),
      jet: {
        hide: q => !q.did('duck') || !spill(q),
        draw(g) {
          g.noEdge = true;
          for (let i = 0; i < 9; i++) {
            const t = i / 8;
            g.color(i % 3 ? 'plumbWater' : '#dff5ff').ball(
              Math.sin(i * 2.1) * 0.2 * t,
              2.2 * t - 3.1 * t * t,
              0.3 + t * 5,
              0.62 - t * 0.2,
              7
            );
          }
          g.noEdge = false;
        },
        pose(m, q) {
          const s = spill(q);
          if (!s) return;
          const k = 1 + Math.sin(NOW * 23) * 0.07;
          m.makeRotationY(Math.atan2(s.d[0], s.d[1])).setPosition(s.at[0], s.at[1], s.at[2]);
          if (s.up) m.multiply(RX(-1.1));
          m.multiply(new THREE.Matrix4().makeScale(k, k, 0.9 + Math.sin(NOW * 17) * 0.1));
        }
      },
      arrows: {
        hide: q => q.did('water') || !q.gears(12),
        draw(g) {
          g.color('gold');
          for (const k in J) {
            const j = J[k];
            for (const [d, s] of [
              [D[j.in], -1],
              [D[j.out], 1]
            ]) {
              const h = Math.atan2(d[0] * s, d[1] * s);
              inside(g, [T3(j.at[0] + d[0] * 3.2 - d[1] * 1.9, -0.1, j.at[2] + d[1] * 3.2 + d[0] * 1.9), RY(h)], () =>
                g.solid(
                  [
                    [-0.7, 0.02, 0],
                    [0.7, 0.02, 0],
                    [0, 0.02, 1.6],
                    [-0.7, 0.16, 0],
                    [0.7, 0.16, 0],
                    [0, 0.16, 1.6]
                  ],
                  [
                    [0, 1, 2],
                    [3, 5, 4],
                    [0, 3, 4, 1],
                    [1, 4, 5, 2],
                    [2, 5, 3, 0]
                  ]
                )
              );
            }
          }
        }
      },
      duck: {
        at: [-3.2, 0.42, 9.2],
        mid: 1.2,
        hide: q => !q.did('flag') || q.did('home'),
        draw(g) {
          inside(g, [new THREE.Matrix4().makeScale(0.36, 0.36, 0.36)], () => bigDuck(g));
        }
      },
      flume: {
        hide: q => q.glide('flume', q.did('home') ? 1 : 0, 7) < 0.002,
        solid: g => flume(g, true),
        draw: g => flume(g),
        pose(m, q) {
          const r = q.glide('flume', q.did('home') ? 1 : 0, 7);
          m.setPosition(0, -17 * (1 - r), 0);
        }
      },
      gey: {
        hide: q => RIDE.m !== 'up',
        draw(g) {
          g.noEdge = true;
          g.color('plumbWater').cyl(0, 0, 0, 1.7, 1.35, 1, 14);
          g.color('#e9f8ff');
          for (let i = 0; i < 7; i++) g.box(Math.cos(i * 0.9) * 1.45, 0.06 + i * 0.12, Math.sin(i * 0.9) * 1.45, 0.5, 0.1, 0.5);
          g.noEdge = false;
        },
        pose(m) {
          const u = clamp(RIDE.t / UP),
            h = Math.max(0.05, lerp(0.05, 13.9, ease(clamp(u / 0.78))) * (u > 0.85 ? 1 - (u - 0.85) * 5 : 1));
          m.makeRotationY(NOW * 9)
            .setPosition(POND[0], 0, POND[2])
            .multiply(new THREE.Matrix4().makeScale(1, h, 1));
        }
      },
      big: {
        hide: q => q.glide('big', q.did('home') ? 1 : 0, 2.2) < 0.01,
        solid(g) {
          g.box(0, 0, 0, 3.6, 2.45, 5.2);
          g.cyl(0, 2.45, -0.7, 1.65, 1.65, 0.28, 12);
          g.cyl(0, 2.4, 2.1, 1.1, 1.1, 3, 10);
          g.box(0, 0, -3.1, 2.2, 1.3, 1.2);
          for (const s of [-1, 1]) g.box(s * 2.15, 0.7, -0.6, 0.9, 0.5, 2);
        },
        pose(m, q) {
          place(m);
        }
      },
      look: {
        hide: q => q.glide('big', q.did('home') ? 1 : 0, 2.2) < 0.01,
        draw(g) {
          bigDuck(g);
          g.color('orange').box(0, 0, -3.1, 2.2, 1.3, 1.2);
        },
        pose(m, q) {
          place(m, true);
          const k = q.glide('big', q.did('home') ? 1 : 0, 2.2);
          if (k < 1) m.multiply(new THREE.Matrix4().makeScale(k, k, k));
        }
      },
      hat: {
        hide: q => !q.gears(21) || !q.did('home') || q.glide('big', 1, 2.2) < 1,
        draw(g) {
          g.color('white').cyl(0, 5, 2, 1.45, 1.45, 0.16, 16).cyl(0, 5.16, 2, 1.1, 0.6, 0.75, 14);
          g.color('plumbSun').box(0, 5.3, 3, 0.6, 0.5, 0.3);
        },
        pose(m) {
          place(m, true);
        }
      }
    },
    steps: [
      {
        id: 'duck',
        kind: 'talk',
        get with() {
          return RUN.who === 'plumbpuddle' ? 'plumbgauge' : 'plumbpuddle';
        },
        get line() {
          return RUN.who === 'plumbpuddle'
            ? 'Your duck, madam? Down the plughole, on Tuesday. My form says yellow, polite, about so high. The pipes have no pressure, or he would be home by now.'
            : 'You have not seen a duck? Yellow, polite, about so high. He went down the plughole on Tuesday. I can still hear him, being brave.';
        },
        who: ['plumbpuddle', 'plumbgauge'],
        hints: [
          {
            plumbpuddle: 'I had a duck. I do not like to talk about it. You could ask me about it.',
            plumbgauge: 'Mrs. Puddle has lost something. She has filled in the form twice, and there were tears on it.'
          },
          { all: 'Talk to Mrs. Puddle. She is the one with the umbrella, by the path.' },
          { all: 'Stand next to Mrs. Puddle, the lady with the yellow and white umbrella, and press Talk.' }
        ]
      },
      {
        id: 'water',
        kind: 'turn',
        goal,
        label: 'Turn it',
        hold: 1,
        who: ['plumbgauge', 'plumbelbow'],
        turned: q => {
          const s = spill(q);
          if (s) SND.noise && SND.noise(0.5, 2600, 0.8, 0.16, 0, 1100);
        },
        done: () => {
          RUN.plumbWet = false;
          if (SND.plumbfx) SND.plumbfx('steam', 1);
        },
        say: 'Water all the way from the sink to the roof. Pressure is up. Now somebody only has to open the big tap.',
        hints: [
          {
            plumbgauge:
              'Nothing moves down a pipe without pressure. The needle on my hat has not moved since Tuesday. I am only saying.',
            plumbelbow:
              'The copper pipe behind the shop comes from the big sink. It leaks at every joint. We were going to get to it.'
          },
          {
            plumbgauge:
              'Follow the pipe from the sink. Three joints, and each one turns. Water has to go in at one end and out at the other. That is the whole of plumbing.',
            plumbelbow:
              'Each joint is a bend, like me. Turn it until it joins the pipe that arrives to the pipe that leaves. Start at the sink.'
          },
          {
            all: 'Out behind the shop are three joints with red wheels. Start with the one by the sink. Turn each until the water stops spraying there and comes out at the next one.'
          }
        ]
      },
      {
        id: 'tap',
        kind: 'when',
        test: () => !!RUN.plumbWet,
        hold: 1.4,
        who: ['plumbauntie', 'plumbtee'],
        glint: () => [[PLUMBW.tx, 14.5, PLUMBW.tz]],
        say: 'There goes the Long Drain, end to end. I heard a splash, a spoon, and then a very small quack. He is on the move.',
        hints: [
          {
            plumbauntie:
              'The big tap on our roof is not for show, dear. It flushes everything. Your uncle did it once. We found the piano.',
            plumbtee: 'You take the lift to the top for the big tap. Or you jump up on the outside. I have done both on purpose.'
          },
          { all: 'The big yellow tap on the roof pushes water through the whole drain. The lift goes up there.' },
          { all: 'Take the lift inside the shop up to the roof, stand by the red wheel of the big tap, and press Tap on.' }
        ]
      },
      {
        id: 'glug',
        kind: 'when',
        test: () => false,
        who: ['plumbglug', 'plumbtee'],
        glint: () => [PIPE],
        say: 'He has the duck. He has him on his head, where he can see.',
        hints: [
          {
            plumbglug:
              'Things that go down the drain come to my store in the end. I write them all in a book. Socks, spoons, one duck.',
            plumbtee: 'Whatever gets washed down ends up at Glug’s place. I lost a sandwich that way. He sent it back.'
          },
          {
            plumbglug:
              'I keep a night shift down there. Take the pipe with the arrow, two thirds of the way along. Mind the socks.',
            plumbtee:
              'There is a pipe with an arrow on it, down past the boilers. I have never gone in. Elbow says it is full of socks.'
          },
          {
            all: 'Go down the big copper pipe and run right, past the ice pond and the boilers. Stand on the pipe with the white arrow and press Down. The duck is at the far end of the socks.'
          }
        ]
      },
      {
        id: 'flag',
        kind: 'when',
        test: () => false,
        who: ['plumbelbow', 'plumbtee'],
        glint: () => [PIPE],
        say: 'Flag up, duck up. He came out of the pipe by himself and is sitting next to it, looking pleased.',
        hints: [
          {
            plumbelbow: 'A job is not done until the flag is up. That is not a rule. It is just how you get out.',
            plumbtee: 'The way out of the Long Drain is the flag. Otherwise you are only visiting.'
          },
          { all: 'Take the duck to the flag at the end of the Long Drain. He rides on your helmet.' },
          {
            all: 'Go down again, carry on to the right, climb up into the snow, and jump at the flagpole. The duck stays on, whatever happens.'
          }
        ]
      },
      {
        id: 'home',
        kind: 'carry',
        part: 'duck',
        to: [POND[0], 0.1, POND[2]],
        r: 7.4,
        up: 5,
        turn: P.TH + Math.PI / 2,
        lift: 'Lift duck',
        label: 'Let him swim',
        who: ['plumbpuddle', 'plumbgasket'],
        took: 'There is small print on his base. It says: compressed duck, add water. There is a pond on the left, with a ring of tiles.',
        done: () => {
          RIDE = { m: 'wait', t: 0 };
          if (SND.plumbfx) SND.plumbfx('splash');
          buzz([60, 40, 60, 40, 200]);
        },
        say: 'Oh. That is what the small print was for. Hop on his back and hold on to something yellow.',
        hints: [
          {
            plumbpuddle: 'He is out! He is by the big pipe. He will want a proper swim after all that. My kitchen is full.',
            plumbgasket: 'BEEP. Dry duck detected near the big pipe. This is not how ducks are kept.'
          },
          {
            plumbpuddle:
              'There is a pond out in the yard, on the left, with tiles all round it. Carry him there, would you, dear?',
            plumbgasket: 'Pond detected. Left side of the yard. Ring of tiles. Suitable for one duck, any size.'
          },
          {
            all: 'Pick up the duck next to the big copper pipe, carry him to the round pond on the left side of the yard, and press Let him swim.'
          }
        ]
      }
    ],
    chat: {
      plumbelbow: [
        'I once fixed a tap by looking at it. I looked at it for four hours.',
        'That wrench out there is mine. I bought it by post. The picture was smaller.'
      ],
      plumbtee: [
        'Elbow says he is the eldest. We are the same age. He is just louder.',
        'I measured the yard with the big tape. It is as long as the tape. I was hoping for more.',
        'You can stand inside the corner pipe and sing. You sound like four people. Three of them are flat.'
      ],
      plumbauntie: [
        'I have two pens. One is for good news. It is nearly full.',
        'A lady rang about a noise in her pipes. I listened. It was a trombone. Next door is learning.',
        'The Romans had taps, dear. And bills. We still have one of the bills.'
      ],
      plumbgauge: [
        'I measured my sandwich. It was within tolerance.',
        'Water runs downhill. It is the only one here that always follows the rules.',
        'The yellow sign says the floor is wet. I checked. It is. I have signed the sign.'
      ],
      plumbgasket: [
        'BEEP. That was not an alarm. That was a hum.',
        'I am made of rubber and good intentions.',
        'The toolbox has 206 tools in it. One is a spoon. We do not discuss the spoon.'
      ],
      plumbglug: [
        'People think it is dark down there. It is only dark if you open your eyes.',
        'I have 61 left socks. Somewhere there is a troll with 61 right ones. We should meet.',
        'That big sink has a very good plughole. Oak-aged.'
      ],
      plumbpuddle: [
        'I have named the leak. It seemed rude not to.',
        'I came for a washer. I have been here since breakfast. The company is very good.',
        'My cat has learned to swim. She has not forgiven me.'
      ]
    },
    banter: [
      [
        ['plumbelbow', 'Did you turn the water off?'],
        ['plumbtee', 'Which water?'],
        ['plumbelbow', 'That is not the answer I was hoping for.']
      ],
      [
        ['plumbpuddle', 'Is it always this damp here?'],
        ['plumbgauge', 'No, madam. On Mondays it is wet.']
      ],
      [
        ['plumbgasket', 'BEEP. You are leaking.'],
        ['plumbpuddle', 'It is the umbrella, dear. It works both ways.']
      ],
      [
        ['plumbelbow', 'She has been waiting since nine.'],
        ['plumbpuddle', 'I brought a book. I am on the second one.']
      ]
    ],
    again: [-25, -0.1, 33],
    far: q => (q.aboard === 'big' && RIDE.m !== 'wait' ? 7 : 0),
    begin(q) {
      RIDE = { m: 'wait', t: 0 };
      q.turnV = {};
      q.glideTurn = (k, to) => {
        let v = q.turnV[k];
        if (v === undefined) v = q.turnV[k] = to;
        const d = wrapA(to - v);
        return (q.turnV[k] = v + d * Math.min(1, (q.dt || 0) * 7));
      };
    },
    restart() {
      RIDE = { m: 'wait', t: 0 };
      RUN.plumbKept = null;
      RUN.plumbWet = false;
    },
    frame(q, dt) {
      const did = k => q.did(k);
      if (q.o) q.o.u.uT.value = NOW;
      if (AREAS.o) AREAS.o.u.uT.value = NOW;
      if (did('duck')) {
        const s = spill(q);
        if (s && Math.random() < dt * 14)
          q.puff(
            s.at[0] + s.d[0] * (s.up ? 1 : 4),
            s.up ? 4 : 0.4,
            s.at[2] + s.d[1] * (s.up ? 1 : 4),
            2,
            ['#fff', '#4fb8ee'],
            70
          );
      }
      const up = q.glide('flume', did('home') ? 1 : 0, 7);
      if (up > 0 && up < 1 && Math.random() < dt * 26) {
        const a = Math.random() * 6.3;
        q.puff(Math.sin(a) * P.R, 0.5, Math.cos(a) * P.R, 4, ['#fff', '#4fb8ee', '#cfeeea'], 140);
      }
      // the ride: off he goes as soon as somebody sits on him for a moment. He finishes the lap alone if they get off, and waits for anybody who stands in the way
      const on = q.aboard === 'big',
        r = RIDE;
      if (on && r.m !== 'wait' && !RUN.air && !RUN.keys.size && !RUN.stick) {
        const d = duckAt(),
          e = 1 - Math.exp(-dt * 2),
          x = d.x - Math.sin(d.h) * 0.7,
          z = d.z - Math.cos(d.h) * 0.7;
        RUN.p.x += (x - RUN.p.x) * e;
        RUN.p.z += (z - RUN.p.z) * e;
      }
      if (!did('home') || up < 1) {
        r.m = 'wait';
        r.t = 0;
        return;
      }
      if (r.m === 'wait') {
        r.t = on ? Math.max(0, r.t) + dt : Math.min(r.t, 0);
        if (r.t > 1.5) {
          r.m = 'up';
          r.t = 0;
          SND.plumbfx && SND.plumbfx('steam', 1);
          SND.lift();
          buzz(40);
        }
      } else if (r.m === 'up') {
        r.t += dt;
        if (Math.random() < dt * 40)
          q.puff(
            POND[0] + (Math.random() - 0.5) * 4,
            1 + Math.random() * 3,
            POND[2] + (Math.random() - 0.5) * 4,
            3,
            ['#fff', '#4fb8ee'],
            120
          );
        if (r.t >= UP) {
          r.m = 'run';
          r.t = 0;
        }
      } else {
        const d = duckAt(),
          p = RUN.p,
          fx = Math.sin(d.h),
          fz = Math.cos(d.h),
          ax = p.x - d.x,
          az = p.z - d.z,
          ahead = ax * fx + az * fz,
          inWay = !on && ahead > 1 && ahead < 8 && Math.abs(ax * fz - az * fx) < 3 && Math.abs(p.y - d.y) < 4;
        if (inWay) {
          if (!r.said) {
            r.said = 1;
            RUN.tell('The duck is waiting for you to get out of his way. He is very polite about it.');
          }
        } else {
          const slope = -d.p;
          r.t += (dt / LAP) * (1 + clamp(-slope * 3, -0.35, 0.9)) * Math.min(1, 0.35 + r.t * 14);
        }
        if (Math.random() < dt * 20)
          q.puff(
            d.x - fx * 2.6 + (Math.random() - 0.5) * 3,
            d.y + 0.5,
            d.z - fz * 2.6 + (Math.random() - 0.5) * 3,
            2,
            ['#fff', '#4fb8ee'],
            90
          );
        if (r.t >= 1) {
          r.m = 'wait';
          r.t = -1.2;
          r.said = 0;
          if (SND.plumbfx) SND.plumbfx('splash');
          buzz(30);
          q.puff(POND[0], 1, POND[2], 30, ['#fff', '#4fb8ee'], 260);
          if (on) RUN.tell('Splash. Stay where you are and he goes round again. He could do this all day. He has done.');
        }
      }
    }
  };
})();
/* ---- what the level under the shop has to do with it. The level asks, the secret answers ---- */
PLUMB.quest = {
  at: () => (QUEST.on && PLUMB.on() && QUEST.step ? QUEST.step.id : ''),
  duck: () => PLUMB.on() && QUEST.did('glug') && !QUEST.did('flag'),
  known: () => QUEST.did('duck'),
  over(s) {
    return this.at() === 'glug' && (s.mode === 'done' || (!s.room && s.p.x > 345));
  }, // already past the sock store: a new job, so that he gets there again
  start(s, S) {
    if (!['glug', 'flag'].includes(this.at()) || !QUEST.gears(5)) return;
    const c = plumbMap().checks[0];
    s.checks[0] = 1;
    s.p.x = s.p.px = c.x;
    s.p.y = s.p.py = c.y + 4;
    s.safe = { x: c.x, y: c.y, room: 0 };
    S.back = true;
    S.msg = 'The pipe pulls well today. It dropped you at the lamp by the ice pond.';
    S.msgT = NOW + 0.5;
  },
  glug() {
    if (this.at() !== 'glug')
      return QUEST.did('glug') && PLUMB.on() ? 'Glug: How is the duck? Tell him the socks say hello.' : null;
    QUEST.pass();
    return `${RUN.who === 'plumbglug' ? 'Gasket' : 'Glug'}: One duck, yellow, polite. I washed him. He likes to sit where he can see, so put him on your helmet and take him up to the flag.`;
  },
  flag() {
    if (this.at() === 'flag') QUEST.pass();
  }
};
{
  const draw = RUN.draw,
    hud = RUN.hud;
  RUN.draw = function () {
    this.plumb ? PLUMB.draw.call(this) : draw.call(this);
  };
  RUN.hud = function () {
    this.plumb ? PLUMB.hud.call(this) : hud.call(this);
  };
}
// she says it as soon as he comes near. Somebody who presses Talk right after that hears it once more, and not a remark about her cat
{
  const talk = RUN.talk;
  RUN.talk = function (l) {
    const s = PLUMB.on() && QUEST.on && QUEST.step && QUEST.step.id === 'water' && QUEST.T < 6 ? QUESTS.plumbers.steps[0] : null;
    s && s.with === l.fig ? QUEST.bubble(l, s.line) : talk.call(this, l);
  };
}
