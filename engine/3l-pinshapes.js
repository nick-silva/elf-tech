/* ===== shapes for the pinball machine. Whatever stands on the playfield leans with it: one stud down for every ten towards the player ===== */
const PINA = 0.1; // the slope
// a flat shape from above, given as corners, pushed up from lo to hi. Its foot and its top follow the slope
const pinSlab = (g, P, lo, hi) => {
  let a = 0;
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length];
    a += p[0] * q[1] - q[0] * p[1];
  });
  if (a > 0) P = P.slice().reverse();
  const n = P.length,
    V = [...P.map(([x, z]) => [x, lo - PINA * z, z]), ...P.map(([x, z]) => [x, hi - PINA * z, z])],
    F = [P.map((_, i) => n - 1 - i), P.map((_, i) => n + i)];
  P.forEach((_, i) => {
    const j = (i + 1) % n;
    F.push([i, j, n + j, n + i]);
  });
  return g.solid(V, F);
};
// a bar between two points on the field
const pinBar = (g, x, z, u, v, r, lo, hi) => {
  const l = Math.hypot(u - x, v - z) || 1,
    a = (-(v - z) / l) * r,
    b = ((u - x) / l) * r;
  return pinSlab(
    g,
    [
      [x + a, z + b],
      [u + a, v + b],
      [u - a, v - b],
      [x - a, z - b]
    ],
    lo,
    hi
  );
};
const pinPeg = (g, x, z, r, lo, hi, seg = 8) => g.cyl(x, lo - PINA * z, z, r, r, hi - lo, seg);
const PINFONT = {
  S: ['01111', '10000', '01110', '00001', '11110'],
  N: ['10001', '11001', '10101', '10011', '10001'],
  O: ['01110', '10001', '10001', '10001', '01110'],
  W: ['10001', '10001', '10101', '11011', '10001'],
  B: ['11110', '10001', '11110', '10001', '11110'],
  A: ['01110', '10001', '11111', '10001', '10001'],
  L: ['10000', '10000', '10000', '10000', '11111'],
  E: ['11111', '10000', '11110', '10000', '11111'],
  F: ['11111', '10000', '11110', '10000', '10000']
};
// a letter, five dots by five, standing up (or lying down, z in place of y). Dots side by side are one brick
const pinLetter = (g, k, w, h, d, lie) =>
  PINFONT[k].forEach((row, j) => {
    for (let i = 0; i < 5; i++) {
      if (row[i] === '0') continue;
      let n = 1;
      while (row[i + n] === '1') n++;
      const x = ((i + n / 2 - 2.5) * w) / 5,
        W2 = (n * w) / 5,
        y = ((4 - j) * h) / 5;
      lie
        ? pinSlab(
            g,
            [
              [x - W2 / 2, h / 2 - y - h / 5],
              [x + W2 / 2, h / 2 - y - h / 5],
              [x + W2 / 2, h / 2 - y],
              [x - W2 / 2, h / 2 - y]
            ],
            0,
            d
          )
        : g.box(x, y, d, W2, h / 5, 0.14);
      i += n;
    }
  });
Object.assign(SHAPE, {
  pinbase(g, w, d, sx, sz) {
    g.box(0, 0, 0, w, 0.4, d);
    g.studs(w, d, 0.4, (x, z) => {
      const X = Math.abs(x + (sx * w) / 2),
        Z = z + (sz * d) / 2;
      return (X < 16 && Z > -28 && Z < 29) || (Math.floor(x) + Math.floor(z)) & 1;
    });
  },
  pinslab(g) {
    g.box(0, 0, 0, 2.8, 0.18, 2.4);
  },
  pinpine(g, k) {
    for (let i = 0; i < 3; i++) {
      g.cyl(0, (0.9 + i * 1.5) * k, 0, (2.3 - i * 0.55) * k, 0.5 * k, 1.7 * k, 9);
    }
    const c = g.col;
    g.color('pinsnow').cyl(0, 5.1 * k, 0, 0.62 * k, 0, 0.9 * k, 8);
    g.col = c;
  },
  pinboard(g, w, d) {
    g.box(0, 0, 0, w - 0.06, 0.2, d + (d === 9 ? 0.14 : 0));
    g.edge = dark(g.col);
    for (let x = -w / 2 + 2; x < w / 2; x += 2) g.line([x, 0.21, -d / 2], [x, 0.21, d / 2]);
    g.edge = null;
  },
  // a side panel: a sloping top edge, a white stripe and a snowflake on every second one
  pinpanel(g, len, h0, h1, s) {
    const a = len / 2,
      V = (x, k, z) => [x, k * (z < 0 ? h0 : h1), z];
    g.solid(
      [
        [-0.5, 0, -a],
        [0.5, 0, -a],
        [0.5, 0, a],
        [-0.5, 0, a],
        [-0.5, h0, -a],
        [0.5, h0, -a],
        [0.5, h1, a],
        [-0.5, h1, a]
      ],
      SIX
    );
    const c = g.col;
    g.color('white');
    const X = s * 0.5,
      e = s * 0.06;
    g.solid(
      [
        [X, h0 - 1.7, -a],
        [X + e, h0 - 1.7, -a],
        [X + e, h1 - 1.7, a],
        [X, h1 - 1.7, a],
        [X, h0 - 1.1, -a],
        [X + e, h0 - 1.1, -a],
        [X + e, h1 - 1.1, a],
        [X, h1 - 1.1, a]
      ],
      s > 0 ? SIX : flip(SIX)
    );
    if (len > 7)
      for (let i = 0; i < 3; i++)
        inside(g, [T3(s * 0.55, (h0 + h1) * 0.28, 0), RX((i * Math.PI) / 3)], () => g.box(0, -1.15, 0, 0.1, 2.3, 0.22));
    g.color('pinsteel');
    g.solid(
      [
        [-0.56, h0, -a],
        [0.56, h0, -a],
        [0.56, h1, a],
        [-0.56, h1, a],
        [-0.56, h0 + 0.16, -a],
        [0.56, h0 + 0.16, -a],
        [0.56, h1 + 0.16, a],
        [-0.56, h1 + 0.16, a]
      ],
      SIX
    );
    g.col = c;
  },
  pinblock(g, w, h) {
    g.box(0, 0, 0, w, h, 2);
    g.edge = dark(g.col);
    for (const s of [-1.01, 1.01]) {
      g.line([-w / 2 + 0.4, 0.4, s], [w / 2 - 0.4, 0.4, s]);
      g.line([-w / 2 + 0.4, h - 0.4, s], [w / 2 - 0.4, h - 0.4, s]);
      g.line([-w / 2 + 0.4, 0.4, s], [-w / 2 + 0.4, h - 0.4, s]);
      g.line([w / 2 - 0.4, 0.4, s], [w / 2 - 0.4, h - 0.4, s]);
    }
    g.edge = null;
  },
  pinbar(g, w) {
    g.box(0, 0, 0, w, 0.42, 1.2);
  },
  pindoor(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 4.4, 3.5, 0.5);
    g.color('black');
    if (s < 0) {
      g.box(-0.6, 2, 0.26, 0.2, 0.8, 0.08).box(0.5, 2, 0.26, 0.2, 0.8, 0.08);
      g.color('red').box(-0.6, 1, 0.26, 0.8, 0.6, 0.1).box(0.5, 1, 0.26, 0.8, 0.6, 0.1);
    } else {
      for (let i = 0; i < 4; i++) g.box(0, 0.8 + i * 0.55, 0.26, 2.6, 0.16, 0.08);
    }
    g.color('gold').ball(s * -1.8, 1.7, 0.32, 0.2, 8);
    g.col = c;
  },
  pinpost(g, h) {
    g.box(0, 0, 0, 0.8, h, 0.8);
  },
  // the works
  pincoil(g) {
    const c = g.col;
    g.color('black').box(0, 0, 0, 1.5, 0.2, 1.5);
    g.col = c;
    g.cyl(0, 0.2, 0, 0.58, 0.58, 1.15, 14);
    g.edge = dark(c);
    g.edge = null;
    g.color('white').cyl(0, 0.2, 0, 0.74, 0.74, 0.1, 14).cyl(0, 1.3, 0, 0.74, 0.74, 0.1, 14);
    g.color('pinsteel').cyl(0, 1.4, 0, 0.22, 0.22, 0.55, 8);
    g.col = c;
  },
  pintrafo(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 2, 2.2);
    g.color('pincopper').box(0, 0.35, 0, 1.5, 1.3, 2.7);
    g.color('dark');
    for (const x of [-1, -0.5, 0.5, 1]) g.box(x, 2, 0, 0.1, 0.12, 2.2);
    g.color('red').cyl(-0.8, 2, 0.7, 0.16, 0.16, 0.35, 8);
    g.color('gold').cyl(0.8, 2, 0.7, 0.16, 0.16, 0.35, 8);
    g.col = c;
  },
  pinrelay(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.6, 0.3, 4.4);
    for (let i = 0; i < 4; i++) {
      const z = -1.6 + i * 1.07;
      g.color('pincopper');
      inside(g, [T3(-0.2, 0.75, z), RZ(Math.PI / 2)], () => g.cyl(0, -0.45, 0, 0.32, 0.32, 0.9, 10));
      g.color('pinsteel').box(0.45, 0.3, z, 0.12, 1.2, 0.5).box(0.1, 1.3, z, 0.8, 0.08, 0.5);
    }
    g.col = c;
  },
  pinchime(g, h) {
    const c = g.col;
    g.box(0, 0.5, 0, 1.1, h, 0.2);
    g.color('dark').box(0, 0, 0, 1.3, 0.5, 0.7);
    g.col = c;
  },
  pinmotor(g) {
    const c = g.col;
    inside(g, [T3(0, 1.1, -0.7), RX(Math.PI / 2)], () => g.cyl(0, -0.7, 0, 0.9, 0.9, 1.4, 14));
    for (let i = 0; i < 5; i++) {
      g.color(i % 2 ? 'gold' : 'red');
      inside(g, [T3(0, 1.1, 0.25 + i * 0.28), RX(Math.PI / 2)], () => g.cyl(0.08 * (i % 3), 0, 0, 0.75, 0.75, 0.2, 12));
    }
    g.color('dark').box(0, 0, 0, 1.6, 0.3, 3);
    g.col = c;
  },
  pinbob(g) {
    const c = g.col;
    g.color('dark').box(0, 0, 0, 1.6, 0.2, 1.6).box(0.65, 0.2, 0, 0.16, 2.4, 0.16).box(0.3, 2.5, 0, 0.86, 0.12, 0.16);
    g.color('pinsteel').cyl(0, 0.9, 0, 0.03, 0.03, 1.62, 5);
    g.edge = hex(COL.pinsteel);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.2832,
        b = ((i + 1) / 14) * 6.2832;
      g.line([Math.cos(a) * 0.62, 1.1, Math.sin(a) * 0.62], [Math.cos(b) * 0.62, 1.1, Math.sin(b) * 0.62]);
    }
    g.edge = null;
    g.col = c;
    g.cyl(0, 0.55, 0, 0.1, 0.36, 0.75, 12);
    g.col = c;
  },
  pinloom(g, n) {
    const C = ['red', 'gold', 'blue', 'green', 'white'],
      c = g.col;
    C.forEach((k, i) => g.color(k).box(-0.24 + i * 0.12, 0.02 + (i % 2) * 0.1, 0, 0.11, 0.11, n));
    g.color('black');
    for (let z = -n / 2 + 1.5; z < n / 2; z += 4) g.box(0, 0, z, 0.7, 0.28, 0.2);
    g.col = c;
  },
  // the playfield: a leaning plate with height lines drawn on it, like a map of a mountain
  pinplate(g, w, d, s, k) {
    const e = 0.4;
    pinSlab(
      g,
      [
        [-w / 2, -d / 2],
        [w / 2, -d / 2],
        [w / 2, d / 2],
        [-w / 2, d / 2]
      ],
      -e,
      0
    );
    g.edge = [0.75, 1.5, 1.7];
    const X0 = s * 6.25,
      Z0 = -18.5 + k * 9,
      f = (x, z) => Math.hypot((x + 1) * 0.9, (z + 3) * 0.62) + 1.5 * Math.sin(x * 0.42 + 1) + 1.3 * Math.sin(z * 0.3 + x * 0.12),
      N = 14,
      M = 10,
      y = 0.02;
    for (let q = 3; q < 22; q += 2.6)
      for (let i = 0; i < N; i++)
        for (let j = 0; j < M; j++) {
          const c = [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1]
            ].map(([a, b]) => {
              const x = -w / 2 + ((i + a) * w) / N,
                z = -d / 2 + ((j + b) * d) / M;
              return [x, z, f(x + X0, z + Z0) - q];
            }),
            P = [];
          c.forEach((a, t) => {
            const b = c[(t + 1) % 4];
            if (a[2] < 0 !== b[2] < 0) {
              const m = a[2] / (a[2] - b[2]),
                x = a[0] + (b[0] - a[0]) * m,
                z = a[1] + (b[1] - a[1]) * m;
              P.push([x, y - PINA * z, z]);
            }
          });
          if (P.length > 1) g.line(P[0], P[1]);
        }
    g.edge = null;
  },
  pinapron(g) {
    const c = g.col;
    for (const P of [
      [
        [-11, -1.4],
        [-4.6, -0.3],
        [-4.6, 0.7],
        [-11, 0.7]
      ],
      [
        [-4.6, -0.3],
        [4.6, -0.3],
        [4.6, 0.7],
        [-4.6, 0.7]
      ],
      [
        [4.6, -0.3],
        [11, -1.4],
        [11, 0.7],
        [4.6, 0.7]
      ]
    ])
      pinSlab(g, P, -0.2, 0.95);
    g.color('white');
    pinSlab(
      g,
      [
        [-8.6, -0.5],
        [-5, -0.05],
        [-5, 0.6],
        [-8.6, 0.6]
      ],
      0.95,
      1
    );
    g.color('gold');
    pinSlab(
      g,
      [
        [5, -0.05],
        [8.6, -0.5],
        [8.6, 0.6],
        [5, 0.6]
      ],
      0.95,
      1
    );
    g.col = c;
  },
  pinarch(g, i) {
    const m = Math.PI + ((i + 0.5) * Math.PI) / 6,
      X = 12.2 * Math.cos(m),
      Z = 12.2 * Math.sin(m),
      P = [],
      n = 4;
    for (let k = 0; k < n; k++) {
      const a = Math.PI + ((i + k / n) * Math.PI) / 6,
        b = a + Math.PI / 6 / n,
        q = (t, r) => [r * Math.cos(t) - X, r * Math.sin(t) - Z];
      pinSlab(g, [q(a, 12), q(b, 12), q(b, 12.4), q(a, 12.4)], -0.2, 1.3);
    }
  },
  pincorner(g, s) {
    const c = g.col;
    pinSlab(
      g,
      s < 0
        ? [
            [-2.4, -2.8],
            [3.6, -2.8],
            [-2.4, 3.8]
          ]
        : [
            [2.4, -2.8],
            [2.4, 3.8],
            [-3.6, -2.8]
          ],
      -0.3,
      0.9
    );
    g.color('steel');
    g.solid(
      [
        [s * 2.2, 0.9, -2.4],
        [-s * 2, 0.9, -2.4],
        [s * 2.2, 0.5, 2.4],
        [s * 1, 3.2, -1.5]
      ],
      s > 0
        ? [
            [0, 2, 1],
            [1, 2, 3],
            [2, 0, 3],
            [0, 1, 3]
          ]
        : flip([
            [0, 2, 1],
            [1, 2, 3],
            [2, 0, 3],
            [0, 1, 3]
          ])
    );
    g.col = c;
  },
  pinrail(g, dx, dz, r, h) {
    pinBar(g, -dx / 2, -dz / 2, dx / 2, dz / 2, r, -0.2, h);
    pinPeg(g, -dx / 2, -dz / 2, r, -0.2, h);
    pinPeg(g, dx / 2, dz / 2, r, -0.2, h);
  },
  pingate(g, dx, dz) {
    const c = g.col;
    g.color('pinsteel');
    pinPeg(g, dx / 2, dz / 2, 0.12, -0.2, 2, 6);
    pinPeg(g, -dx / 2, -dz / 2, 0.12, -0.2, 2, 6);
    pinBar(g, -dx / 2, -dz / 2, dx / 2, dz / 2, 0.07, 1.85, 2);
    g.col = c;
    pinBar(g, -dx * 0.44, -dz * 0.44, dx * 0.44, dz * 0.44, 0.06, 0.35, 1.75);
  },
  pinmark(g, k) {
    pinLetter(g, k, 1.5, 2.1, 0.05, true);
  },
  pinstud(g) {
    const c = g.col;
    pinPeg(g, 0, 0, 0.3, -0.2, 0.95, 10);
    g.color('white').cyl(0, 0.95, 0, 0.2, 0.12, 0.3, 8);
    g.col = c;
  },
  pinring(g) {
    const c = g.col;
    g.cyl(0, -0.2, 0, 1.3, 1.3, 0.55, 18);
    g.color('red').cyl(0, 0.35, 0, 0.78, 0.78, 0.6, 14);
    g.color('pinsteel').cyl(0, 0.95, 0, 1.38, 1.38, 0.16, 18);
    g.col = c;
  },
  pincap(g, i) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.62, 1.5, 0.3, 20);
    g.cyl(0, 0.3, 0, 1.5, 0.9, 0.3, 20);
    g.color('pinsnow').cyl(0, 0.6, 0, 0.9, 0.7, 0.1, 16);
    for (let k = 0; k < 6; k++)
      inside(g, [RY((k * Math.PI) / 3)], () => g.color(k % 2 ? 'white' : 'pinlit').box(0, 0.42, 1.15, 0.24, 0.12, 0.4));
    g.col = c;
  },
  pinsling(g, i) {
    const S = PINW.slings[i],
      O = [i ? 5 : -7, 12.2],
      P = S.map(([x, z]) => [x - O[0], z - O[1]]),
      c = g.col;
    P.forEach((p, k) => {
      const q = P[(k + 1) % 3];
      pinBar(g, p[0], p[1], q[0], q[1], 0.16, 0.25, 0.75);
    });
    g.color('white');
    P.forEach(p => pinPeg(g, p[0], p[1], 0.16, -0.2, 1.15, 8));
    g.col = c;
  },
  pinslingtop(g, i) {
    const S = PINW.slings[i],
      O = [i ? 5 : -7, 12.2];
    const c = g.col;
    pinSlab(
      g,
      S.map(([x, z]) => [x - O[0], z - O[1]]),
      0,
      0.16
    );
    const m = S.reduce((a, [x, z]) => [a[0] + (x - O[0]) / 3, a[1] + (z - O[1]) / 3], [0, 0]);
    g.color('pinlit').cyl(m[0], 0.16 - PINA * m[1], m[1], 0.42, 0.3, 0.2, 10);
    g.col = c;
  },
  pinstand(g, i) {
    const c = g.col;
    g.color('pinsteel').box(0.12, -0.2, 0, 0.16, 0.9, 0.3);
    g.col = c;
    inside(g, [T3(0, 0.75, 0), RZ(Math.PI / 2)], () => {
      g.cyl(0, 0, 0, 0.72, 0.72, 0.16, 16);
      g.color('white').cyl(0, 0.16, 0, 0.42, 0.42, 0.05, 14);
      g.col = c;
      g.cyl(0, 0.21, 0, 0.2, 0.2, 0.05, 10);
    });
    g.col = c;
  },
  // the ski run
  pinramp(g, i) {
    const c = g.col,
      Z = i ? -5 : -1,
      zs = i ? [2, 0.8, -0.4, -1.8] : [2, 1, 0.4, -0.8, -2],
      y = (h, z) => h - PINA * z,
      part = (x, w, a, b, A, B2) =>
        g.solid(
          [
            [x - w, y(-0.2, b), b],
            [x + w, y(-0.2, b), b],
            [x + w, y(-0.2, a), a],
            [x - w, y(-0.2, a), a],
            [x - w, y(B2, b), b],
            [x + w, y(B2, b), b],
            [x + w, y(A, a), a],
            [x - w, y(A, a), a]
          ],
          SIX
        );
    for (let k = 0; k < zs.length - 1; k++) {
      const a = zs[k],
        b = zs[k + 1],
        A = Math.max(0.04, pinRise(a + Z)),
        B2 = Math.max(0.04, pinRise(b + Z));
      g.col = c;
      part(0, 1.4, a, b, A, B2);
      g.color('blue');
      part(-1.6, 0.2, a, b, A + 0.9, B2 + 0.9);
      part(1.6, 0.2, a, b, A + 0.9, B2 + 0.9);
    }
    g.color('red');
    if (!i)
      for (const x of [-0.7, 0.7])
        pinSlab(
          g,
          [
            [x - 0.3, 1.95],
            [x, 1.45],
            [x + 0.3, 1.95]
          ],
          0.03,
          0.3
        );
    g.col = c;
  },
  pinwire(g, i) {
    const W = pinPath(),
      a0 = W.findIndex(p => p.z < -6.6),
      n = W.length - 1 - a0,
      f = Math.round(a0 + (i * n) / 4),
      t = Math.round(a0 + ((i + 1) * n) / 4),
      m = W[Math.round(a0 + ((i + 0.5) * n) / 4)],
      rnd3 = v => Math.round(v * 1000) / 1000,
      O = [rnd3(m.x), rnd3(m.y), rnd3(m.z)],
      P = [];
    for (let k = f; k < t; k += 3) P.push(k);
    P.push(t);
    const at = k => {
      const p = W[k],
        u = W[Math.max(0, k - 1)],
        v = W[Math.min(W.length - 1, k + 1)],
        l = Math.hypot(v.x - u.x, v.z - u.z) || 1;
      return [p.x - O[0], p.y - O[1], p.z - O[2], -(v.z - u.z) / l, (v.x - u.x) / l];
    };
    const tube = (A, B2, w) => {
      const d = V3(B2[0] - A[0], B2[1] - A[1], B2[2] - A[2]),
        l = d.length(),
        q = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize()));
      inside(g, [T3(...A), q], () => g.cyl(0, 0, 0, w, w, l, 5, false));
    };
    for (const [s, y] of [
      [-0.55, 0],
      [0.55, 0],
      [-0.85, 0.75],
      [0.85, 0.75]
    ])
      for (let k = 0; k < P.length - 1; k++) {
        const a = at(P[k]),
          b = at(P[k + 1]);
        tube([a[0] + a[3] * s, a[1] + y, a[2] + a[4] * s], [b[0] + b[3] * s, b[1] + y, b[2] + b[4] * s], 0.08);
      }
    for (let k = f + 4; k < t; k += 14) {
      const a = at(k),
        q = (s, y) => [a[0] + a[3] * s, a[1] + y, a[2] + a[4] * s];
      tube(q(-0.85, 0.75), q(-0.55, 0), 0.07);
      tube(q(-0.55, 0), q(0.55, 0), 0.07);
      tube(q(0.55, 0), q(0.85, 0.75), 0.07);
    }
  },
  pinprop(g, h, arm) {
    g.cyl(0, -0.2, 0, 0.16, 0.16, h + 0.2, 8);
    if (arm) g.box(arm / 2, h - 0.16, 0, arm + 0.2, 0.16, 0.2);
    else g.cyl(0, -0.2, 0, 0.3, 0.2, 0.3, 10);
  },
  pinflag(g) {
    const c = g.col;
    g.color('white').cyl(0, 0, 0, 0.06, 0.06, 2.2, 6);
    g.col = c;
    g.solid(
      [
        [0.06, 1.4, -0.03],
        [0.9, 1.7, -0.03],
        [0.9, 1.7, 0.03],
        [0.06, 1.4, 0.03],
        [0.06, 2.15, -0.03],
        [0.9, 1.95, -0.03],
        [0.9, 1.95, 0.03],
        [0.06, 2.15, 0.03]
      ],
      SIX
    );
    g.col = c;
  },
  // the chalet fills the corner behind the falling letters, right up to its rails
  pinchalet(g) {
    const c = g.col,
      P = [
        [-9.6, -7],
        [-6.5, -4.2],
        [-6.5, -3.8],
        [-9.6, -0.7]
      ].map(([x, z]) => [x + 8.4, z + 3.9]);
    pinSlab(g, P, -0.2, 1.7);
    g.color('pinsnow');
    const V = [
      [-1.35, 1.7, -3.4],
      [2.1, 1.7, -0.45],
      [2.1, 1.7, 0.25],
      [-1.35, 1.7, 3.5],
      [-1.35, 3, -0.9],
      [-1.35, 3, 0.9],
      [0.7, 3, -0.1]
    ];
    g.solid(
      V,
      [
        [0, 1, 2, 3],
        [0, 4, 6, 1],
        [1, 6, 2],
        [2, 6, 5, 3],
        [3, 5, 4, 0],
        [4, 5, 6]
      ].map(f => f.slice().reverse())
    );
    g.color('red').box(-0.6, 2.6, -0.9, 0.5, 1.1, 0.5);
    g.col = c;
  },
  pindrop(g, k) {
    const c = g.col;
    inside(g, [RY(Math.PI / 4)], () => {
      g.box(0, -0.2, -0.05, 1.16, 1.75, 0.22);
      g.color(k === 'N' ? 'red' : 'white');
      inside(g, [T3(0, 0.2, 0.02)], () => pinLetter(g, k, 0.72, 1.05, 0.1));
    });
    g.col = c;
  },
  pinhole(g) {
    const c = g.col;
    g.cyl(0, -0.05, 0, 1.05, 1.05, 0.09, 18);
    g.color('dark').cyl(0, 0.04, 0, 0.8, 0.8, 0.02, 16);
    g.col = c;
  },
  pincave(g) {
    const c = g.col;
    for (const s of [-1, 1]) {
      g.col = c;
      g.solid(
        [
          [s * 1.95 - 0.35, -0.3, -1.2],
          [s * 1.95 + 0.35, -0.3, -1.2],
          [s * 1.95 + 0.3, -0.5, 1.4],
          [s * 1.95 - 0.3, -0.5, 1.4],
          [s * 1.8 - 0.3, 2.5, -1.1],
          [s * 1.8 + 0.3, 2.5, -1.1],
          [s * 1.8 + 0.25, 2.2, 1.1],
          [s * 1.8 - 0.25, 2.2, 1.1]
        ],
        SIX
      );
    }
    g.solid(
      [
        [-2.3, 2.2, -1.2],
        [2.3, 2.2, -1.2],
        [2.2, 2.2, 1.2],
        [-2.2, 2.2, 1.2],
        [-1.4, 3, -0.9],
        [1.4, 3, -0.9],
        [1.2, 2.9, 0.8],
        [-1.2, 2.9, 0.8]
      ],
      SIX
    );
    g.color('pinsnow').solid(
      [
        [-1.7, 2.85, -1],
        [1.7, 2.85, -1],
        [1.5, 2.8, 0.9],
        [-1.5, 2.8, 0.9],
        [-1, 3.3, -0.7],
        [1, 3.3, -0.7],
        [0.8, 3.25, 0.6],
        [-0.8, 3.25, 0.6]
      ],
      SIX
    );
    for (const x of [-1.2, -0.5, 0.3, 1]) g.cyl(x, 1.75, 1.1, 0.02, 0.16, 0.5, 6);
    g.col = c;
  },
  pinkevin(g) {
    const c = g.col;
    g.cyl(0, -0.2, 0, 1.5, 1.15, 3.6, 12);
    g.color('white').cyl(0, 0.5, 0.32, 1.05, 0.8, 2.4, 10);
    g.color('blue').box(-0.6, -0.2, 0.7, 0.8, 0.35, 1).box(0.6, -0.2, 0.7, 0.8, 0.35, 1);
    g.color('red').cyl(0, 3, 0, 1.2, 1.18, 0.4, 12).box(0.6, 1.8, 1.05, 0.4, 1.3, 0.14);
    g.col = c;
  },
  pinkarm(g, s) {
    const c = g.col;
    inside(g, [RZ(s * 0.5)], () => {
      g.cyl(0, -2.1, 0, 0.42, 0.36, 2.2, 9);
      g.color('blue').ball(0, -2.25, 0, 0.46, 8);
    });
    g.col = c;
  },
  pinkhead(g) {
    const c = g.col;
    g.ball(0, 0.75, 0, 1.12, 12, 0.92);
    g.color('#a9cdf2').cyl(0, 0.35, 0.55, 0.72, 0.6, 0.75, 10);
    g.color('black').ball(-0.3, 0.98, 1, 0.13, 6).ball(0.3, 0.98, 1, 0.13, 6);
    g.color('navy').ball(0, 0.7, 1.12, 0.16, 6);
    g.color('white').box(-0.18, 0.32, 1.1, 0.13, 0.16, 0.1).box(0.18, 0.32, 1.1, 0.13, 0.16, 0.1);
    g.col = c;
    for (const [x, y, z] of [
      [0, 1.75, 0],
      [-0.35, 1.65, 0.1],
      [0.35, 1.65, 0.1]
    ])
      g.cyl(x, y - 0.1, z, 0.22, 0, 0.6, 6);
    for (const s of [-1, 1]) {
      g.color('gold');
      inside(g, [T3(s * 0.85, 1.35, 0), RZ(-s * 0.6)], () => g.cyl(0, 0, 0, 0.2, 0, 0.7, 7));
    }
    g.col = c;
  },
  pinspinb(g) {
    for (const s of [-1, 1]) g.box(s * 0.95, -0.2, 0, 0.1, 2.6, 0.2);
    g.box(0, 2.3, 0, 2, 0.1, 0.2);
    g.cyl(0, 1.25, 0, 0.01, 0.01, 0.01, 3);
  },
  pinspin(g) {
    const c = g.col;
    g.box(0, -0.75, 0, 1.6, 1.5, 0.08);
    g.color('red').cyl(0, -0.05, 0, 0.01, 0.01, 0.01, 3);
    for (const s of [-1, 1]) g.box(0, -0.4, s * 0.06, 0.8, 0.8, 0.04);
    g.col = c;
  },
  // a flipper at rest, drawn from its own pivot: a white bat with a red rubber round it
  pinflipper(g, i) {
    const F = PINW.flip,
      k = i ? -1 : 1,
      d = [k * Math.cos(F.rest), Math.sin(F.rest)],
      n = [-d[1], d[0]],
      tip = [d[0] * F.L, d[1] * F.L],
      c = g.col,
      hull = (a, b) => {
        const P = [];
        for (let q = 0; q <= 6; q++) {
          const t = Math.PI / 2 + (q / 6) * Math.PI;
          P.push([(d[0] * Math.cos(t) + n[0] * Math.sin(t)) * a, (d[1] * Math.cos(t) + n[1] * Math.sin(t)) * a]);
        }
        for (let q = 0; q <= 5; q++) {
          const t = -Math.PI / 2 + (q / 5) * Math.PI;
          P.push([
            tip[0] + (d[0] * Math.cos(t) + n[0] * Math.sin(t)) * b,
            tip[1] + (d[1] * Math.cos(t) + n[1] * Math.sin(t)) * b
          ]);
        }
        return P;
      };
    g.color('pinrubber');
    pinSlab(g, hull(F.r1, F.r2), 0.22, 0.82);
    g.col = c;
    pinSlab(g, hull(F.r1 - 0.1, F.r2 - 0.1), 0.1, 1);
    g.color('gold').cyl(0, 1, 0, 0.24, 0.2, 0.14, 10);
    g.col = c;
  },
  pinhouse(g) {
    const c = g.col;
    pinSlab(
      g,
      [
        [-0.85, -0.2],
        [0.85, -0.2],
        [0.85, 1],
        [-0.85, 1]
      ],
      -0.2,
      0.25
    );
    g.box(0, 0.2, 1.7, 1.6, 1.3, 0.3);
    g.col = c;
  },
  pinpush(g) {
    const c = g.col;
    inside(g, [T3(0, 0.7, -0.75), RX(Math.PI / 2 + 0.1)], () => {
      g.cyl(0, 0, 0, 0.16, 0.16, 4.2, 8);
      g.color('pinrubber').cyl(0, -0.4, 0, 0.42, 0.42, 0.4, 12);
      g.color('red').cyl(0, 4.1, 0, 0.3, 0.62, 0.3, 14).cyl(0, 4.4, 0, 0.62, 0.5, 0.3, 14);
      g.color('gold');
      for (let i = 0; i < 6; i++) g.cyl(0, 0.5 + i * 0.34, 0, 0.32, 0.32, 0.1, 10);
    });
    g.col = c;
  },
  pinlamp(g, k) {
    const c = g.col;
    if (k === 'top') {
      g.color('pinsteel').cyl(0, 0, 0, 0.34, 0.3, 0.2, 10);
      g.col = c;
      g.ball(0, 0.5, 0, 0.42, 10);
      return;
    }
    const r = k === 'big' ? 1.25 : 0.55;
    if (k === 'arrow')
      (pinSlab(
        g,
        [
          [0, -0.9],
          [0.8, 0.2],
          [0.32, 0.2],
          [0.32, 0.9],
          [-0.32, 0.9],
          [-0.32, 0.2],
          [-0.8, 0.2]
        ]
          .slice(0, 2)
          .concat([[-0.8, 0.2]]),
        0,
        0.04
      ),
        pinSlab(
          g,
          [
            [-0.32, 0.2],
            [0.32, 0.2],
            [0.32, 0.95],
            [-0.32, 0.95]
          ],
          0,
          0.04
        ));
    else {
      const P = [];
      for (let i = 0; i < 14; i++) P.push([Math.cos((i / 14) * 6.2832) * r, Math.sin((i / 14) * 6.2832) * r]);
      pinSlab(g, P, 0, 0.04);
    }
    g.col = c;
  },
  // the backbox
  pinhead(g, w) {
    g.box(0, 0, 0, w, 0.6, 3);
  },
  pinheadside(g) {
    const c = g.col;
    g.box(0, 0, 0, 1, 10.6, 3);
    g.color('white').box(0, 1, 1.52, 0.5, 8.6, 0.06);
    g.col = c;
  },
  pinheadback(g, w) {
    const c = g.col;
    g.box(0, 0, 0, w, 10.6, 0.5);
    g.color('white');
    let s = 9;
    for (let i = 0; i < 9; i++) {
      s = (s * 16807) % 2147483647;
      const x = (s / 2147483647 - 0.5) * (w - 1);
      s = (s * 16807) % 2147483647;
      const y = 3 + (s / 2147483647) * 7;
      g.box(x, y, 0.27, 0.14, 0.14, 0.04);
    }
    g.col = c;
  },
  pinpeak(g, h, w) {
    const c = g.col,
      d = 0.5,
      cut2 = 0.62,
      a = w / 2;
    g.solid(
      [
        [-a, 0, -d / 2],
        [a, 0, -d / 2],
        [a, 0, d / 2],
        [-a, 0, d / 2],
        [0, h, -d / 2],
        [0, h, d / 2]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 5],
        [1, 0, 4],
        [2, 1, 4, 5],
        [0, 3, 5, 4]
      ]
    );
    g.color('pinsnow');
    const y = h * cut2,
      x = a * (1 - cut2) + 0.06,
      z = d / 2 + 0.04;
    g.solid(
      [
        [-x, y, z],
        [-x * 0.4, y + 0.35, z],
        [0, y - 0.3, z],
        [x * 0.45, y + 0.3, z],
        [x, y, z],
        [0, h + 0.08, z],
        [-x, y, -z],
        [-x * 0.4, y + 0.35, -z],
        [0, y - 0.3, -z],
        [x * 0.45, y + 0.3, -z],
        [x, y, -z],
        [0, h + 0.08, -z]
      ],
      [
        [0, 1, 5],
        [1, 2, 5],
        [2, 3, 5],
        [3, 4, 5],
        [7, 6, 11],
        [8, 7, 11],
        [9, 8, 11],
        [10, 9, 11],
        [4, 10, 11, 5],
        [6, 0, 5, 11]
      ]
    );
    g.col = c;
  },
  pinscore(g) {
    const c = g.col;
    g.box(0, 0, 0, 16.4, 3.4, 0.5);
    g.color('gold')
      .box(0, -0.2, 0.1, 17, 0.25, 0.6)
      .box(0, 3.35, 0.1, 17, 0.25, 0.6)
      .box(-8.35, 0, 0.1, 0.3, 3.4, 0.6)
      .box(8.35, 0, 0.1, 0.3, 3.4, 0.6);
    g.col = c;
  },
  pinhorn(g) {
    const c = g.col;
    g.box(0, 0, 0, 3.5, 3.4, 0.4);
    inside(g, [T3(0, 1.7, 0.2), RX(Math.PI / 2)], () => {
      g.color('black').cyl(0, 0, 0, 1.4, 1.4, 0.1, 18);
      g.color('grey').cyl(0, 0.1, 0, 1, 0.5, 0.14, 16);
      g.color('red').cyl(0, 0.24, 0, 0.34, 0.2, 0.12, 10);
    });
    g.col = c;
  },
  pintile(g, k) {
    const c = g.col;
    g.box(0, 0, 0, 2.3, 3, 0.4);
    g.color(c[0] > 0.8 && c[1] < 0.5 ? 'white' : 'red');
    inside(g, [T3(0, 0.4, 0)], () => pinLetter(g, k, 1.5, 2.2, 0.24));
    g.col = c;
  },
  pinhat(g, w) {
    const c = g.col;
    g.box(0, 0, 0, w, 0.6, 3.6);
    g.color('pinsnow').box(0, 0.6, 0, w - 0.4, 0.4, 3.2);
    g.col = c;
  },
  pinglobe(g) {
    const c = g.col;
    g.ball(0, 1.5, 0, 1.6, 14);
    g.color('red').cyl(0, 0, 0, 1.3, 1.1, 0.4, 14);
    g.color('#c7dcf2');
    for (const [x, y, z] of [
      [0.9, 2.4, 1],
      [-1.1, 1.8, 0.9],
      [0.3, 1.1, 1.5],
      [-0.5, 2.8, 0.5]
    ])
      g.ball(x, y, z, 0.22, 6);
    g.col = c;
  },
  pintoken(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.75, 1.75, 0.74, 20);
    g.edge = dark(c);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * 6.2832,
        b = ((i + 1) / 20) * 6.2832;
      g.line([Math.cos(a) * 1.35, 0.76, Math.sin(a) * 1.35], [Math.cos(b) * 1.35, 0.76, Math.sin(b) * 1.35]);
    }
    g.edge = null;
  },
  pinlift(g, top) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.5, 1.5, 0.4, 18);
    g.color(top ? 'red' : 'white').cyl(0, 0.4, 0, 1, 1, 0.02, 16);
    g.col = c;
  },
  pinliftpole(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.28, 0.28, 10.6, 10);
    g.color('red');
    for (let i = 0; i < 3; i++) g.cyl(0, 1 + i * 3.6, 0, 0.33, 0.33, 0.5, 10);
    g.col = c;
  },
  pinstool(g) {
    const c = g.col;
    g.box(0, 0, 0, 3.4, 0.5, 2);
    g.color('white').box(0, 0.5, 0, 3, 0.04, 1.6);
    g.col = c;
  },
  pinball(g) {
    const c = g.col;
    g.ball(0, 0, 0, PINW.R, 16);
    g.col = c;
  },
  pinshade(g) {
    const P = [];
    for (let i = 0; i < 14; i++) P.push([Math.cos((i / 14) * 6.2832), Math.sin((i / 14) * 6.2832)]);
    pinSlab(g, P, 0, 0.01);
  },
  pinseg(g, w, h) {
    g.box(0, -h / 2, 0, w, h, 0.1);
  },
  pinbeam(g) {
    g.ball(0, 0, 0, 0.5, 8);
  },
  pinglow(g) {
    SHAPE.pinshade(g);
  }
});
Object.assign(FOLK, {
  pinflip: {
    boots: 'white',
    hand: 'white',
    ears: 1,
    v: [76, 81, 84, 88],
    body(g, belt) {
      belt('white', 'gold');
      g.color('white').box(-0.25, 1.05, 0.46, 0.34, 0.1, 0.1);
    },
    hat: g => pinBobble(g, 'white'),
    gear: (g, X, Y) => pinBat(g, X, Y)
  },
  pinflap: {
    boots: 'white',
    hand: 'white',
    ears: 1,
    v: [88, 84, 81, 76],
    body(g, belt) {
      belt('white', 'gold');
      g.color('white').box(0.25, 1.05, 0.46, 0.34, 0.1, 0.1);
    },
    hat: g => pinBobble(g, 'white'),
    gear: (g, X, Y) => pinBat(g, X, Y)
  },
  pintilda: {
    boots: 'black',
    hand: 'skin2',
    v: [69, 69, 74],
    body(g, belt) {
      belt('black', 'gold');
      g.color('gold').box(-0.26, 1.1, 0.5, 0.16, 0.16, 0.08);
      g.color('white').box(0.1, 1.15, 0.48, 0.1, 0.5, 0.08);
    },
    head(g) {
      g.color('black').box(-0.2, 0.72, 0.5, 0.26, 0.06, 0.1).box(0.2, 0.72, 0.5, 0.26, 0.06, 0.1);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.82, 0, 0.6, 0.66, 0.34, 14);
      g.color('gold').box(0, 0.9, 0.6, 0.24, 0.22, 0.08);
      g.color('black').box(0, 0.8, 0.55, 0.8, 0.08, 0.5);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('gold').box(X, Y - 0.1, 0.2, 0.28, 0.3, 1.7);
      g.color('green').box(X, Y + 0.08, 0.2, 0.18, 0.16, 0.5);
      g.color('white').ball(X, Y + 0.24, 0.24, 0.08, 6);
    }
  },
  pinmarble: {
    boots: 'dark',
    hand: 'skin2',
    v: [60, 67, 64, 72],
    body(g, belt) {
      g.color('white').cyl(0, 1.12, 0.06, 0.52, 0.46, 0.45, 12);
      belt('dark', 'gold');
    },
    head(g) {
      g.color('white')
        .box(0, 0.16, 0.5, 0.5, 0.22, 0.2)
        .box(-0.3, 0.76, 0.44, 0.3, 0.08, 0.12)
        .box(0.3, 0.76, 0.44, 0.3, 0.08, 0.12);
      g.color('gold').box(-0.2, 0.5, 0.57, 0.28, 0.05, 0.05).box(0.2, 0.5, 0.57, 0.28, 0.05, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.82, 0, 0.55, 0.5, 0.3, 12);
      g.box(0, 1.12, 0, 1.5, 0.1, 1.5);
      g.color('gold').ball(0, 1.24, 0, 0.1, 6).box(0.6, 0.72, 0.5, 0.08, 0.5, 0.08);
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y - 0.1, 0.24)], () => {
        g.color('pinlit');
        for (let i = 0; i < 7; i++) {
          const a = (i * Math.PI) / 6;
          inside(g, [RZ(a - Math.PI / 2)], () => g.box(0, 0.55, 0, 0.3, 0.2, 0.08));
        }
        g.box(0, 0, 0, 1.4, 0.14, 0.08);
      });
    }
  },
  pinwatts: {
    boots: 'black',
    hand: 'white',
    v: [72, 79, 84, 91],
    body(g, belt) {
      g.color('blue').cyl(0, 0.3, 0, 0.76, 0.56, 0.7, 14).box(0, 0.95, 0.42, 0.6, 0.5, 0.16);
      belt('dark', 'gold');
    },
    hat(g) {
      const c = g.col;
      g.color('pinsteel').cyl(0, 0.86, 0, 0.42, 0.36, 0.4, 12);
      g.col = c;
      g.ball(0, 1.7, 0, 0.52, 12);
      g.color('orange').cyl(0, 1.5, 0, 0.1, 0.16, 0.3, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('red').cyl(X, Y - 0.25, 0.15, 0.14, 0.14, 0.8, 8);
      g.color('pinsteel').cyl(X, Y + 0.55, 0.15, 0.06, 0.03, 0.5, 6);
      g.color('pinlit').ball(X, Y + 0.58, 0.15, 0.16, 6);
    }
  },
  pinpenny: {
    boots: 'brown',
    hand: 'skin2',
    ears: 1,
    v: [81, 85, 88],
    body(g, belt) {
      g.color('white').box(0, 0.5, 0.55, 0.8, 0.7, 0.16);
      belt('brown', 'gold');
    },
    head(g) {
      g.color('brown').ball(-0.5, 0.5, -0.2, 0.24, 8).ball(0.5, 0.5, -0.2, 0.24, 8);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.78, 0, 0.62, 0.6, 0.18, 14);
      g.box(0, 0.8, 0.7, 1.1, 0.08, 0.6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('brown')
        .cyl(X, Y - 0.5, 0.2, 0.3, 0.42, 0.5, 9)
        .cyl(X, Y, 0.2, 0.42, 0.16, 0.3, 9);
      g.color('gold').cyl(X, Y + 0.26, 0.2, 0.2, 0.2, 0.08, 10);
    }
  },
  pinplunk: {
    boots: 'grey',
    hand: 'skin',
    ears: 1,
    v: [64, 76, 64, 79],
    body(g, belt) {
      belt('red', 'gold');
      g.color('red');
      for (let i = 0; i < 3; i++) g.box(0, 1.05 + i * 0.16, 0.5, 0.5, 0.06, 0.08);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.66, 0, 0.68, 0.72, 0.6, 14);
      g.cyl(0, 1.24, 0, 0.74, 0.74, 0.06, 14);
      g.color('black').box(1.2, 1, 0, 1, 0.14, 0.18);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('pinsteel');
      for (let i = 0; i < 6; i++) g.cyl(X, Y - 0.5 + i * 0.24, 0.16, 0.24, 0.24, 0.09, 9);
      g.color('red').cyl(X, Y + 0.95, 0.16, 0.3, 0.24, 0.16, 9);
    }
  }
});
const pinBobble = (g, c2) => {
  const c = g.col;
  g.cyl(0, 0.72, 0, 0.62, 0.34, 0.7, 12);
  g.color(c2).cyl(0, 0.66, 0, 0.66, 0.66, 0.22, 12).ball(0, 1.55, 0, 0.26, 8);
  g.col = c;
};
const pinBat = (g, X, Y) =>
  inside(g, [T3(X, Y, 0.2), RZ(-0.3)], () => {
    g.color('pinrubber').cyl(0, -0.2, 0, 0.22, 0.3, 1.2, 8);
    g.color('white').cyl(0, 1, 0, 0.3, 0.14, 0.16, 8);
  });
