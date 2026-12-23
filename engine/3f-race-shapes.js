/* ===== shapes and people for the race track ===== */
Object.assign(TURN, {
  racestr: 2,
  raceturn: 4,
  racekerb: 4,
  raceapron: 4,
  racedoor: 2,
  racesign: 4,
  raceseat: 4,
  raceroof: 4,
  racelight: 4,
  racebeam: 2,
  racepad: 2,
  racechas: 4,
  racewheel: 2,
  racetub: 4,
  raceroot: 4,
  racebulb: 4,
  raceboard: 4,
  racefan: 4,
  racerest: 4,
  racesteer: 4,
  racetops: 4
});
// seven-stroke numbers, standing up and facing +z
const RACE7 = { 1: 'bc', 2: 'abged', 3: 'abgcd' },
  raceDigit = (g, n, x, y, z, s) => {
    const k = s * 0.18;
    for (const q of RACE7[n]) {
      const [a, b, w, h] = {
        a: [0, 1, 0.62, 0],
        g: [0, 0.5, 0.62, 0],
        d: [0, 0, 0.62, 0],
        b: [0.31, 0.75, 0, 0.5],
        c: [0.31, 0.25, 0, 0.5],
        e: [-0.31, 0.25, 0, 0.5],
        f: [-0.31, 0.75, 0, 0.5]
      }[q];
      g.box(x + (n === 1 ? a - 0.31 : a) * s, y + b * s - (h * s) / 2 - k / 2, z, w * s + k, h * s + k, 0.06);
    }
  };
// a flat slab from an outline (anticlockwise seen from above is not needed: it sorts itself out)
const raceSlab = (g, P, h) => {
  let A = 0;
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length];
    A += p[0] * q[1] - q[0] * p[1];
  });
  if (A < 0) P = P.slice().reverse();
  const n = P.length,
    V = [...P.map(p => [p[0], 0, p[1]]), ...P.map(p => [p[0], h, p[1]])];
  const F = [P.map((_, i) => i), P.map((_, i) => 2 * n - 1 - i)];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    F.push([j, i, i + n, j + n]);
  }
  g.solid(V, F);
};
const raceArc = (g, a0, a1, r0, r1, y, h, n, ox, oz) => {
  const at = (r, a) => [Math.cos(a) * r - ox, Math.sin(a) * r - oz];
  for (let i = 0; i < n; i++) {
    const a = lerp(a0, a1, i / n),
      b = lerp(a0, a1, (i + 1) / n),
      q = [at(r0, a), at(r1, a), at(r1, b), at(r0, b)];
    inside(g, [T3(0, y, 0)], () => raceSlab(g, q, h));
  }
};
// a strip between two lines of points, with no walls inside it (hidden walls shine through as hairlines)
const raceBand = (g, L, M, h) => {
  const n = L.length,
    V = [L, M].flatMap(R => [...R.map(p => [p[0], 0, p[1]]), ...R.map(p => [p[0], h, p[1]])]),
    F = [],
    l = i => i,
    lt = i => n + i,
    m = i => 2 * n + i,
    mt = i => 3 * n + i;
  for (let i = 0; i < n - 1; i++)
    F.push(
      [lt(i), mt(i), mt(i + 1), lt(i + 1)],
      [l(i), l(i + 1), m(i + 1), m(i)],
      [l(i), lt(i), lt(i + 1), l(i + 1)],
      [m(i + 1), mt(i + 1), mt(i), m(i)]
    );
  F.push([l(0), m(0), mt(0), lt(0)], [m(n - 1), l(n - 1), lt(n - 1), mt(n - 1)]);
  const a = L[0],
    b = M[0],
    c = M[1];
  if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) F.forEach(f => f.reverse());
  g.solid(V, F);
};
Object.assign(SHAPE, {
  racebase(g, w, d, sx, sz) {
    g.box(0, 0, 0, w, 0.4, d);
    g.studs(w, d, 0.4, (x, z) => raceFlat(x + sx * 12, z + sz * 14));
  },
  racestr(g, w, l) {
    const c = g.col;
    g.box(0, 0, 0, w, 0.2, l);
    g.noEdge = true;
    g.color('white')
      .box(-w / 2 + 0.35, 0.2, 0, 0.2, 0.015, l)
      .box(w / 2 - 0.35, 0.2, 0, 0.2, 0.015, l)
      .box(0, 0.2, 0, 0.18, 0.015, l * 0.5);
    g.noEdge = false;
    g.col = c;
  },
  // half a bend, 45 degrees of it. Its foot is in the middle of the piece
  raceturn(g, h) {
    const c = g.col,
      A = (h * Math.PI) / 4,
      B1 = A + Math.PI / 4,
      m = A + Math.PI / 8,
      ox = 8 * Math.cos(m),
      oz = 8 * Math.sin(m),
      N = 6,
      P = [];
    for (let i = 0; i <= N; i++) {
      const a = lerp(A, B1, i / N);
      P.push([Math.cos(a) * 12 - ox, Math.sin(a) * 12 - oz]);
    }
    for (let i = N; i >= 0; i--) {
      const a = lerp(A, B1, i / N);
      P.push([Math.cos(a) * 4 - ox, Math.sin(a) * 4 - oz]);
    }
    const L = P.slice(0, N + 1),
      M = P.slice(N + 1).reverse();
    g.noEdge = true;
    raceBand(g, L, M, 0.2);
    g.color('white');
    raceArc(g, A, B1, 11.55, 11.75, 0.2, 0.015, N, ox, oz);
    raceArc(g, A, B1, 4.25, 4.45, 0.2, 0.015, 4, ox, oz);
    raceArc(g, A + 0.12, A + 0.3, 7.91, 8.09, 0.2, 0.015, 2, ox, oz);
    raceArc(g, A + 0.5, A + 0.68, 7.91, 8.09, 0.2, 0.015, 2, ox, oz);
    g.noEdge = false;
    g.col = c;
    for (const R of [L, M]) for (let i = 0; i < N; i++) g.line([R[i][0], 0.2, R[i][1]], [R[i + 1][0], 0.2, R[i + 1][1]]);
    g.line([L[0][0], 0.2, L[0][1]], [M[0][0], 0.2, M[0][1]]);
    g.line([L[N][0], 0.2, L[N][1]], [M[N][0], 0.2, M[N][1]]);
  },
  racekerb(g) {
    const c = g.col,
      o = 2.55;
    for (let i = 0; i < 8; i++) {
      g.color(i % 2 ? 'white' : 'red');
      raceArc(g, (i * Math.PI) / 16, ((i + 1) * Math.PI) / 16, 3.25, 3.95, 0, 0.34, 1, o, o);
    }
    g.col = c;
  },
  racegrid(g) {
    const c = g.col;
    g.noEdge = true;
    g.box(0, 0, 0, 7, 0.02, 1.6);
    g.color('black');
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 2; j++) if ((i + j) % 2) g.box(-3.11 + i * 0.778, 0.02, -0.4 + j * 0.8, 0.778, 0.01, 0.8);
    g.noEdge = false;
    g.col = c;
  },
  raceslot(g) {
    g.noEdge = true;
    g.box(0, 0, 3.5, 3.5, 0.02, 0.18).box(-1.66, 0, 2.5, 0.18, 0.02, 2).box(1.66, 0, 2.5, 0.18, 0.02, 2);
    g.noEdge = false;
  },
  racepad(g, w, d) {
    g.box(0, 0, 0, w, 0.2, d);
    g.edge = dark(g.col);
    const a = w / 2 - 0.25,
      b = d / 2 - 0.25,
      y = 0.21;
    g.line([-a, y, -b], [a, y, -b]);
    g.line([a, y, -b], [a, y, b]);
    g.line([a, y, b], [-a, y, b]);
    g.line([-a, y, b], [-a, y, -b]);
    g.edge = null;
  },
  // from the sill to the outside of bend two. Its right edge is the edge of the track
  raceapron(g) {
    const c = g.col,
      X = z => 15 - Math.sqrt(144 - (z + 7) ** 2),
      N = 8,
      z0 = -4,
      z1 = 4;
    g.noEdge = true;
    {
      const Q = Array.from({ length: N + 1 }, (_, i) => lerp(z0, z1, i / N));
      raceBand(
        g,
        Q.map(z => [0, z]),
        Q.map(z => [X(z), z]),
        0.2
      );
    }
    g.color('gold');
    for (let i = 0; i < 4; i++) {
      const z = -3 + i * 2;
      g.box(1.6, 0.2, z, 1.4, 0.015, 0.3);
    }
    g.noEdge = false;
    g.col = c;
    g.line([0, 0.2, z0], [X(z0), 0.2, z0]);
    g.line([0, 0.2, z1], [X(z1), 0.2, z1]);
    g.line([0, 0.2, z0], [0, 0.2, z1]);
    for (let i = 0; i < N; i++) {
      const a = lerp(z0, z1, i / N),
        b = lerp(z0, z1, (i + 1) / N);
      g.line([X(a), 0.2, a], [X(b), 0.2, b]);
    }
  },
  // the garage
  racepost(g) {
    const c = g.col;
    g.box(0, 0, 0, 1, 4.8, 1);
    g.color('red').box(0.5, 0.4, 0, 0.06, 0.5, 1).box(0.5, 1.6, 0, 0.06, 0.5, 1).box(0.5, 2.8, 0, 0.06, 0.5, 1);
    g.col = c;
  },
  racedoor(g, top) {
    const c = g.col;
    g.box(0, 0, 0, 3.96, 2.3, 0.4);
    if (top) {
      g.color(PANE).box(-0.95, 0.5, 0, 1.4, 1.3, 0.46).box(0.95, 0.5, 0, 1.4, 1.3, 0.46);
    } else {
      g.edge = dark(c);
      for (const z of [-0.21, 0.21]) {
        g.line([-1.8, 0.2, z], [1.8, 2.1, z]);
        g.line([-1.8, 2.1, z], [1.8, 0.2, z]);
      }
      g.edge = null;
      g.color('white').box(0, 1.9, 0, 3.6, 0.16, 0.46);
    }
    g.col = c;
  },
  racesign(g) {
    const c = g.col;
    g.box(-3, 0, 0, 0.3, 0.5, 0.3).box(3, 0, 0, 0.3, 0.5, 0.3).box(0, 0.4, 0, 8, 1.9, 0.4);
    g.color('white');
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        if ((i + j) % 2) for (const s of [-1, 1]) g.box(s * (3.7 - i * 0.4), 0.55 + j * 0.4, 0.21, 0.4, 0.4, 0.04);
    inside(g, [T3(0, 1.35, 0.24), RZ(0.5)], () => {
      g.color('gold').box(0, -0.16, 0, 2.4, 0.32, 0.1);
      for (const s of [-1, 1])
        g.box(s * 1.35, -0.34, 0, 0.3, 0.68, 0.1)
          .box(s * 1.62, 0.18, 0, 0.4, 0.2, 0.1)
          .box(s * 1.62, -0.38, 0, 0.4, 0.2, 0.1);
    });
    g.col = c;
  },
  racetools(g) {
    const c = g.col;
    g.box(0, 0, 0, 4.4, 0.3, 0.3).box(-2, 0.3, 0, 0.2, 1, 0.2).box(2, 0.3, 0, 0.2, 1, 0.2).box(0, 1.3, 0, 4.4, 2, 0.2);
    g.color('steel')
      .box(-1.6, 1.6, 0.14, 0.16, 1.3, 0.08)
      .box(-1.6, 2.8, 0.14, 0.44, 0.2, 0.08)
      .box(-0.9, 1.6, 0.14, 0.14, 1, 0.08);
    g.color('red').box(-0.9, 2.5, 0.14, 0.24, 0.6, 0.1).box(0.7, 1.6, 0.14, 0.2, 0.9, 0.1);
    g.color('steel').box(0.7, 2.5, 0.14, 0.8, 0.34, 0.16);
    g.color('gold').box(1.6, 1.6, 0.14, 0.16, 1.4, 0.08).box(1.6, 2.9, 0.14, 0.5, 0.2, 0.08);
    g.color('blue').box(0, 1.7, 0.14, 0.16, 1.2, 0.08);
    g.col = c;
  },
  racetyre(g) {
    const c = g.col,
      k = c[0] + c[1] + c[2] > 2.5;
    g.cyl(0, 0, 0, 0.82, 0.95, 0.16, 14, true).cyl(0, 0.16, 0, 0.95, 0.95, 0.36, 14, false).cyl(0, 0.52, 0, 0.95, 0.82, 0.16, 14);
    g.color(k ? 'grey' : 'steel').cyl(0, 0.68, 0, 0.46, 0.46, 0.02, 12);
    g.col = c;
  },
  racedrum(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.62, 0.62, 1.9, 12);
    g.color('white').cyl(0, 0.55, 0, 0.66, 0.66, 0.1, 12, false).cyl(0, 1.2, 0, 0.66, 0.66, 0.1, 12, false);
    g.color('black').cyl(0.25, 1.9, 0, 0.13, 0.13, 0.08, 8);
    g.col = c;
  },
  racejack(g) {
    const c = g.col;
    g.box(0, 0.15, 0, 0.9, 0.25, 1.7);
    g.color('black');
    for (const x of [-0.4, 0.4])
      for (const z of [-0.65, 0.65]) inside(g, [T3(x, 0.18, z), RZ(Math.PI / 2)], () => g.cyl(0, -0.08, 0, 0.18, 0.18, 0.16, 8));
    g.color('steel').cyl(0, 0.4, 0.5, 0.3, 0.3, 0.3, 10);
    inside(g, [T3(0, 0.4, -0.8), RX(-0.5)], () => g.box(0, 0, 0, 0.12, 1.6, 0.12));
    g.col = c;
  },
  racechest(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.6, 1.5, 0.9);
    g.color('white');
    for (let i = 0; i < 3; i++) g.box(0, 0.3 + i * 0.4, -0.46, 0.7, 0.1, 0.06);
    g.color('steel').box(0, 1.5, 0, 1.2, 0.12, 0.14);
    g.col = c;
  },
  // the stand
  raceseat(g, w) {
    const c = g.col,
      n = w / 2;
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + 1 + i * 2;
      g.box(x, 0, 0, 1.7, 0.5, 0.9).box(x, 0.5, -0.36, 1.7, 0.8, 0.18);
    }
    g.col = c;
  },
  racemast(g) {
    g.cyl(0, 0, 0, 0.34, 0.34, 0.3, 10).cyl(0, 0.3, 0, 0.22, 0.22, 4.6, 8);
  },
  raceroof(g, w) {
    const c = g.col,
      n = 8;
    for (let i = 0; i < n; i++) {
      const a = -w / 2 + (i * w) / n,
        b = a + w / n;
      g.color(i % 2 ? 'white' : 'red');
      g.solid(
        [
          [a, 0, -3.5],
          [b, 0, -3.5],
          [b, 1.2, 3.8],
          [a, 1.2, 3.8],
          [a, 0.3, -3.5],
          [b, 0.3, -3.5],
          [b, 1.5, 3.8],
          [a, 1.5, 3.8]
        ],
        SIX
      );
    }
    g.col = c;
  },
  racepennant(g) {
    const c = g.col;
    g.color('steel').cyl(0, 0, 0, 0.1, 0.08, 2.6, 6);
    g.col = c;
    g.solid(
      [
        [0.05, 1.5, -0.03],
        [1.7, 2, -0.03],
        [0.05, 2.5, -0.03],
        [0.05, 1.5, 0.03],
        [1.7, 2, 0.03],
        [0.05, 2.5, 0.03]
      ],
      [
        [2, 1, 0],
        [3, 4, 5],
        [0, 1, 4, 3],
        [1, 2, 5, 4],
        [2, 0, 3, 5]
      ]
    );
  },
  racetower(g) {
    g.box(0, 0, 0, 3.4, 1.2, 1.6);
    g.edge = dark(g.col);
    g.line([-1.5, 0.6, 0.81], [1.5, 0.6, 0.81]);
    g.edge = null;
  },
  racescore(g, n) {
    const c = g.col;
    g.box(0, 0, 0, 3, 1.8, 1);
    for (const a of [0, Math.PI])
      inside(g, [RY(a)], () => {
        g.color('gold');
        raceDigit(g, n, -0.95, 0.42, 0.53, 1);
        g.color(['red', 'blue', 'raceplum'][n - 1]).box(0.45, 0.5, 0.52, 1.5, 0.8, 0.06);
        g.color('white').box(0.45, 0.8, 0.56, 1.1, 0.16, 0.06);
      });
    g.col = c;
  },
  raceclock(g) {
    const c = g.col;
    g.color('slate').box(0, 0, 0, 1, 0.3, 0.6);
    g.col = c;
    for (const a of [0, Math.PI])
      inside(g, [RY(a), T3(0, 1.5, 0), RX(Math.PI / 2)], () => {
        g.col = c;
        g.cyl(0, 0, 0, 1.25, 1.25, 0.25, 20);
        g.color('black').box(0, 0.25, -0.35, 0.12, 0.04, 0.8).box(0.3, 0.25, 0, 0.6, 0.04, 0.12);
        for (let i = 0; i < 12; i++) g.box(Math.cos(i * 0.5236) * 1.05, 0.25, Math.sin(i * 0.5236) * 1.05, 0.1, 0.03, 0.1);
      });
    g.col = c;
  },
  // over the start
  racetruss(g) {
    const c = g.col,
      a = 0.72;
    for (const x of [-a, a]) for (const z of [-a, a]) g.box(x, 0, z, 0.26, 2.4, 0.26);
    g.box(0, 0.22, 0, 1.7, 0.14, 1.7).box(0, 2.2, 0, 1.7, 0.2, 1.7);
    for (const s of [-1, 1]) {
      inside(g, [T3(0, 1.2, s * a), RZ(0.83)], () => g.box(0, -1.05, 0, 0.14, 2.1, 0.14));
      inside(g, [T3(s * a, 1.2, 0), RX(0.83)], () => g.box(0, -1.05, 0, 0.14, 2.1, 0.14));
    }
    g.col = c;
  },
  racebeam(g, w) {
    const a = w / 2;
    for (const y of [0, 0.96]) for (const z of [-0.6, 0.6]) g.box(0, y, z, w, 0.24, 0.24);
    for (let i = 0; i <= 4; i++)
      g.box(-a + 0.12 + (i * (w - 0.24)) / 4, 0.24, 0.6, 0.2, 0.72, 0.2).box(
        -a + 0.12 + (i * (w - 0.24)) / 4,
        0.24,
        -0.6,
        0.2,
        0.72,
        0.2
      );
    g.box(0, 0.24, 0, w, 0.06, 1.2).box(0, 1.14, 0, w, 0.06, 1.2);
  },
  racebanner(g) {
    const c = g.col,
      w = 7.2;
    g.box(0, 0, 0, w, 1.5, 0.16);
    g.color('black');
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 2; j++)
        if ((i + j) % 2) for (const s of [-1, 1]) g.box(-3.3 + i * 0.6, 0.15 + j * 0.6, s * 0.09, 0.6, 0.6, 0.03);
    g.col = c;
  },
  racelight(g) {
    const c = g.col;
    g.color('black').box(0, 0, 0, 1.3, 1.4, 0.8);
    g.col = c;
    for (const a of [0, Math.PI]) {
      g.col = c;
      inside(g, [RY(a), T3(0, 0.7, 0.4), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.44, 0.4, 0.14, 12));
    }
    g.color('black').box(0, 1.2, 0.55, 1, 0.12, 0.4);
    g.col = c;
  },
  raceflag(g) {
    const c = g.col;
    g.color('steel').cyl(0, 0, 0, 0.3, 0.14, 0.2, 8).cyl(0, 0.2, 0, 0.09, 0.09, 3.2, 6);
    g.noEdge = true;
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 4; j++) {
        g.color((i + j) % 2 ? 'black' : 'white');
        g.box(0.3 + i * 0.42, 1.7 + j * 0.4, Math.sin(i * 1.2) * 0.12, 0.42, 0.4, 0.06);
      }
    g.noEdge = false;
    g.col = c;
  },
  // the field
  racepod(g, n, h) {
    const c = g.col;
    g.box(0, 0, 0, 2.56, h, 2.4);
    g.color('white');
    raceDigit(g, n, 0, h / 2 - 0.28, 1.22, 0.62);
    g.col = c;
  },
  racecup(g) {
    const c = g.col;
    g.color('black').box(0, 0, 0, 1, 0.3, 1);
    g.col = c;
    g.cyl(0, 0.3, 0, 0.4, 0.14, 0.3, 12)
      .cyl(0, 0.6, 0, 0.14, 0.16, 0.3, 10)
      .cyl(0, 0.9, 0, 0.2, 0.62, 0.7, 14)
      .cyl(0, 1.6, 0, 0.62, 0.66, 0.16, 14);
    for (const s of [-1, 1])
      g.box(s * 0.78, 1.45, 0, 0.4, 0.12, 0.14)
        .box(s * 0.92, 1, 0, 0.12, 0.5, 0.14)
        .box(s * 0.66, 1, 0, 0.5, 0.12, 0.14);
    g.color('red').ball(0, 1.28, 0.5, 0.14, 6);
    g.col = c;
  },
  racestall(g) {
    const c = g.col;
    g.box(0, 0, 0.9, 4, 1.5, 0.8);
    g.color('cream').box(0, 1.5, 0.95, 4.3, 0.16, 1.1);
    g.col = c;
    for (const x of [-1.85, 1.85]) g.box(x, 0, -0.8, 0.2, 3.4, 0.2).box(x, 1.66, 1.1, 0.2, 1.74, 0.2);
    g.color('white');
    for (const x of [-1.2, -0.5, 0.2]) g.cyl(x, 1.66, 1, 0.18, 0.22, 0.4, 8);
    g.color('tan').ball(1.1, 1.8, 1, 0.26, 8, 0.8).ball(1.55, 1.8, 1.1, 0.24, 8, 0.8);
    g.col = c;
  },
  raceawn(g) {
    const c = g.col;
    for (let i = 0; i < 6; i++) {
      const a = -2.4 + i * 0.8,
        b = a + 0.8;
      g.color(i % 2 ? 'white' : 'pink');
      g.solid(
        [
          [a, 0, -1.2],
          [b, 0, -1.2],
          [b, 0, 1.8],
          [a, 0, 1.8],
          [a, 1.2, -1.2],
          [b, 1.2, -1.2],
          [b, 0.2, 1.8],
          [a, 0.2, 1.8]
        ],
        SIX
      );
    }
    g.col = c;
  },
  racemug(g) {
    const c = g.col;
    g.cyl(0, 0, -0.7, 0.8, 0.9, 1.6, 14);
    g.color('red').cyl(0, 0.5, -0.7, 0.87, 0.92, 0.4, 14, false);
    g.color('brown').cyl(0, 1.6, -0.7, 0.78, 0.78, 0.03, 14);
    g.col = c;
    g.box(1.1, 0.4, -0.7, 0.5, 0.18, 0.2).box(1.1, 1.1, -0.7, 0.5, 0.18, 0.2).box(1.28, 0.4, -0.7, 0.18, 0.88, 0.2);
  },
  racebush(g) {
    g.ball(0, 0.8, 0, 0.85, 9).ball(0.7, 0.55, 0.3, 0.6, 8).ball(-0.65, 0.6, -0.2, 0.65, 8);
  },
  raceboard(g, k) {
    const c = g.col;
    g.box(0, 0, 0, 3.9, 1.5, 0.3);
    for (const x of [-1.5, 1.5]) g.box(x, 0, -0.25, 0.2, 1.2, 0.3);
    g.color('white');
    if (k === 0) {
      g.box(-0.2, 0.35, 0.16, 0.9, 0.8, 0.04)
        .box(0.42, 0.5, 0.16, 0.36, 0.12, 0.04)
        .box(0.42, 0.86, 0.16, 0.36, 0.12, 0.04)
        .box(0.56, 0.5, 0.16, 0.12, 0.48, 0.04);
      for (const x of [-1.4, 1.4]) g.box(x, 0.7, 0.16, 0.5, 0.14, 0.04);
    } else if (k === 1)
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 3; j++) {
          if ((i + j) % 2) g.box(-1.6 + i * 0.4, 0.15 + j * 0.4, 0.16, 0.4, 0.4, 0.04);
        }
    else
      for (let i = 0; i < 4; i++)
        for (const s of [-1, 1])
          inside(g, [T3(-1.3 + i * 0.85, 0.75, 0.17), RZ(s * 0.8), T3(0, s < 0 ? -0.55 : -0.05, 0)], () =>
            g.box(0, 0, 0, 0.16, 0.6, 0.04)
          );
    g.col = c;
  },
  racefan(g, k) {
    const c = g.col;
    g.ball(0, 0.55, 0, 0.6, 10).ball(0, 1.4, 0, 0.42, 10);
    g.color('black').ball(-0.14, 1.5, 0.37, 0.06, 6).ball(0.14, 1.5, 0.37, 0.06, 6).ball(0, 0.75, 0.56, 0.06, 6);
    inside(g, [T3(0, 1.4, 0.36), RX(Math.PI / 2)], () => g.color('orange').cyl(0, 0, 0, 0.08, 0.01, 0.4, 6));
    g.color(['red', 'blue', 'gold'][k]).cyl(0, 1.02, 0, 0.44, 0.4, 0.16, 12).cyl(0, 1.7, 0, 0.36, 0.06, 0.5, 10);
    for (const s of [-1, 1]) {
      g.color('brown');
      inside(g, [T3(s * 0.5, 0.8, 0), RZ(-s * 0.7)], () => g.cyl(0, 0, 0, 0.05, 0.03, 0.8, 5));
    }
    g.col = c;
  },
  // the cars. Each part is drawn round the middle of its own spot, facing +z
  racewheel(g, r, w) {
    const c = g.col,
      wood = c[0] > 0.3;
    inside(g, [T3(0, r, 0), RZ(Math.PI / 2)], () => {
      g.cyl(0, -w / 2, 0, r, r, w, 16);
      g.color(wood ? 'cream' : 'steel');
      for (const s of [-1, 1]) {
        g.cyl(0, s < 0 ? -w / 2 - 0.03 : w / 2, 0, r * 0.55, r * 0.55, 0.03, 12);
      }
      g.color(wood ? 'brown' : 'red');
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          inside(g, [RY(i * 1.047)], () => g.box(0, s < 0 ? -w / 2 - 0.07 : w / 2 + 0.03, 0, r * 1, 0.04, r * 0.16));
      g.color('gold').cyl(0, -w / 2 - 0.1, 0, 0.12, 0.12, w + 0.2, 8);
    });
    g.col = c;
  },
  racechas(g) {
    const c = g.col;
    g.box(0, 0, -0.1, 2.2, 0.2, 5.6);
    g.color('steel');
    for (const z of [-1.95, 1.95]) inside(g, [T3(0, 0.45, z), RZ(Math.PI / 2)], () => g.cyl(0, -1.15, 0, 0.13, 0.13, 2.3, 8));
    g.box(0, 0.2, 1.95, 0.3, 0.2, 0.3).box(0, 0.2, -1.95, 0.3, 0.2, 0.3);
    g.col = c;
  },
  racetail(g) {
    const c = g.col;
    g.solid(
      [
        [-1, 0.3, -0.95],
        [1, 0.3, -0.95],
        [1.1, 0.3, 0.75],
        [-1.1, 0.3, 0.75],
        [-0.6, 1, -0.95],
        [0.6, 1, -0.95],
        [0.85, 1.45, 0.75],
        [-0.85, 1.45, 0.75]
      ],
      SIX
    );
    g.color('black').box(0, 1.1, -0.2, 0.9, 0.14, 0.9);
    for (let i = 0; i < 3; i++) g.box(0, 1.24, -0.5 + i * 0.3, 0.8, 0.08, 0.1);
    g.col = c;
  },
  raceside(g, s) {
    const c = g.col,
      V = [
        [-0.17, 0, -1.3],
        [0.17, 0, -1.3],
        [0.17, 0, 0.95],
        [-0.17, 0, 0.95],
        [-0.14, 0.9, -1.3],
        [0.14, 0.9, -1.3],
        [0.1, 0.75, 0.95],
        [-0.1, 0.75, 0.95]
      ];
    g.solid(V, SIX);
    g.color('white').box(s * 0.16, 0.35, -0.2, 0.06, 0.22, 1.6);
    g.col = c;
  },
  racenose(g) {
    const c = g.col;
    g.solid(
      [
        [-1.1, 0, 0],
        [1.1, 0, 0],
        [0.55, 0, 2.2],
        [-0.55, 0, 2.2],
        [-0.85, 0.8, 0],
        [0.85, 0.8, 0],
        [0.42, 0.4, 2.2],
        [-0.42, 0.4, 2.2]
      ],
      SIX
    );
    g.color('white').solid(
      [
        [-0.2, 0.81, 0.02],
        [0.2, 0.81, 0.02],
        [0.12, 0.41, 2.2],
        [-0.12, 0.41, 2.2],
        [-0.2, 0.84, 0.02],
        [0.2, 0.84, 0.02],
        [0.12, 0.44, 2.2],
        [-0.12, 0.44, 2.2]
      ],
      SIX
    );
    g.col = c;
  },
  racefront(g) {
    const c = g.col;
    g.box(0, 0.1, 0, 3.4, 0.16, 0.7).box(0, 0.2, -0.2, 0.7, 0.26, 0.5);
    g.color('black').box(-1.68, 0, 0, 0.1, 0.5, 0.9).box(1.68, 0, 0, 0.1, 0.5, 0.9);
    g.col = c;
  },
  racescreen(g) {
    g.solid(
      [
        [-0.75, -0.05, 0],
        [0.75, -0.05, 0],
        [0.75, -0.05, 0.08],
        [-0.75, -0.05, 0.08],
        [-0.6, 0.5, -0.35],
        [0.6, 0.5, -0.35],
        [0.6, 0.5, -0.27],
        [-0.6, 0.5, -0.27]
      ],
      SIX
    );
  },
  racerest(g) {
    const c = g.col;
    g.box(0, 0, 0.15, 1.3, 0.16, 0.9);
    g.solid(
      [
        [-0.65, 0.16, -0.3],
        [0.65, 0.16, -0.3],
        [0.65, 0.16, -0.1],
        [-0.65, 0.16, -0.1],
        [-0.5, 1.7, -0.42],
        [0.5, 1.7, -0.42],
        [0.5, 1.7, -0.22],
        [-0.5, 1.7, -0.22]
      ],
      SIX
    );
    g.color('red').box(0, 1.35, -0.2, 0.5, 0.3, 0.12);
    g.col = c;
  },
  racesteer(g) {
    const c = g.col;
    g.color('steel');
    inside(g, [T3(0, -0.75, 0.64), RX(-0.7)], () => g.cyl(0, 0, 0, 0.07, 0.07, 1.1, 6));
    g.col = c;
    inside(g, [T3(0, 0.1, -0.06), RX(-0.7)], () => {
      for (let i = 0; i < 10; i++) inside(g, [RY(i * 0.6283)], () => g.box(0.36, 0, 0, 0.1, 0.1, 0.26));
      g.box(0, 0, 0, 0.7, 0.06, 0.12);
    });
  },
  raceplate(g, n) {
    const c = g.col;
    inside(g, [RX(-Math.PI / 2 + 0.18), T3(0, 0, 0.02)], () => {
      inside(g, [RX(Math.PI / 2)], () => g.cyl(0, -0.03, 0, 0.5, 0.5, 0.06, 14));
      g.color('black');
      raceDigit(g, n, 0, -0.24, 0.05, 0.5);
    });
    g.col = c;
  },
  racepipe(g) {
    const c = g.col;
    inside(g, [RX(-Math.PI / 2)], () => {
      g.cyl(0, -0.7, 0, 0.16, 0.2, 1, 8);
      g.color('black').cyl(0, 0.3, 0, 0.15, 0.15, 0.02, 8);
    });
    g.col = c;
  },
  racelamp(g) {
    const c = g.col;
    inside(g, [RX(Math.PI / 2)], () => {
      g.color('steel').cyl(0, -0.3, 0, 0.12, 0.26, 0.3, 10);
      g.col = c;
      g.cyl(0, 0, 0, 0.24, 0.2, 0.08, 10);
    });
  },
  racewing(g) {
    const c = g.col;
    g.color('black').box(-0.8, 0, 0.2, 0.12, 0.95, 0.4).box(0.8, 0, 0.2, 0.12, 0.95, 0.4);
    g.col = c;
    inside(g, [T3(0, 0.95, 0), RX(-0.12)], () => g.box(0, 0, 0, 3.3, 0.14, 0.95));
    g.color('black').box(-1.66, 0.7, 0, 0.08, 0.55, 1.05).box(1.66, 0.7, 0, 0.08, 0.55, 1.05);
    g.col = c;
  },
  racetub(g, s) {
    const c = g.col;
    inside(g, [T3(0, 0.4, 0), new THREE.Matrix4().makeScale(0.26, 0.55, 1.25)], () => g.ball(0, 0, 0, 1, 12));
    g.color('cream').box(s * 0.24, 0.28, 0, 0.05, 0.16, 1.2);
    g.col = c;
  },
  racebulb(g) {
    const c = g.col;
    g.ball(0, 0.72, 0, 1.12, 14, 0.75);
    g.color('cream').cyl(0, -0.02, 0, 0.5, 0.9, 0.22, 14);
    g.col = c;
  },
  raceroot(g) {
    const c = g.col;
    inside(g, [T3(0, 0.32, 0.05), RX(Math.PI / 2 - 0.04)], () => {
      g.cyl(0, 0, 0, 0.92, 0.72, 0.7, 12).cyl(0, 0.7, 0, 0.72, 0.38, 0.7, 12).cyl(0, 1.4, 0, 0.38, 0.12, 0.6, 10);
    });
    inside(g, [T3(0, 0.24, 2), RX(1)], () => g.cyl(0, 0, 0, 0.12, 0.02, 0.6, 6));
    g.edge = dark(c);
    for (const z of [0.6, 1.1]) g.line([-0.4, 0.32 + (z > 1 ? 0.5 : 0.7), z], [0.3, 0.34 + (z > 1 ? 0.5 : 0.7), z]);
    g.edge = null;
  },
  racetops(g, s) {
    inside(g, [RZ(-s * 0.55), RX(-0.35)], () =>
      g.solid(
        [
          [-0.1, 0, -0.05],
          [0.1, 0, -0.05],
          [0.1, 0, 0.05],
          [-0.1, 0, 0.05],
          [-0.42, 1, -0.12],
          [0.42, 1, -0.12],
          [0.42, 1, -0.02],
          [-0.42, 1, -0.02],
          [0, 1.9, -0.35]
        ],
        [
          [0, 1, 2, 3],
          [3, 2, 6, 7],
          [1, 0, 4, 5],
          [2, 1, 5, 6],
          [0, 3, 7, 4],
          [7, 6, 8],
          [6, 5, 8],
          [5, 4, 8],
          [4, 7, 8]
        ]
      )
    );
  },
  racehorn(g) {
    const c = g.col;
    inside(g, [RX(Math.PI / 2)], () => {
      g.cyl(0, -0.2, 0, 0.07, 0.09, 0.5, 8).cyl(0, 0.3, 0, 0.09, 0.3, 0.3, 10);
      g.color('black').ball(0, -0.35, 0, 0.2, 8);
    });
    g.col = c;
  }
});
// who is who at the track
const raceHelmet = g => {
  const c = g.col;
  g.ball(0, 0.6, 0, 0.7, 14);
  g.color('black').box(0, 0.42, 0.44, 0.92, 0.34, 0.36);
  g.color(PANE).box(0, 0.46, 0.6, 0.8, 0.24, 0.06);
  g.color('white').box(0, 1.18, -0.05, 0.22, 0.14, 0.9);
  g.col = c;
};
Object.assign(FOLK, {
  racevim: {
    boots: 'white',
    hand: 'white',
    ears: 1,
    v: [79, 83, 86, 91],
    body(g, belt) {
      belt('white', 'gold');
      g.color('white').box(-0.28, 1.05, 0.45, 0.12, 0.5, 0.1).box(0.28, 1.05, 0.45, 0.12, 0.5, 0.1);
    },
    hat: raceHelmet,
    gear(g, X, Y) {
      g.color('black');
      inside(g, [T3(X, Y, 0.2)], () => {
        for (let i = 0; i < 10; i++) inside(g, [RZ(i * 0.6283)], () => g.box(0.42, -0.14, 0, 0.12, 0.28, 0.12));
        g.box(0, -0.05, 0, 0.8, 0.1, 0.1);
      });
      g.color('red').ball(X, Y, 0.28, 0.1, 6);
    }
  },
  raceolive: {
    boots: 'gold',
    hand: 'gold',
    ears: 1,
    v: [83, 81, 86, 83],
    body(g, belt) {
      belt('gold', 'white');
      g.color('gold').box(0, 1.05, 0.48, 0.12, 0.5, 0.1);
    },
    hat: raceHelmet,
    gear(g, X, Y) {
      g.color('steel');
      for (let i = 0; i < 7; i++) {
        const a = -0.6 + i * 0.72;
        g.box(X + Math.cos(a) * 0.32, Y + 0.1 + Math.sin(a) * 0.36, 0.2, 0.2, 0.22, 0.14);
      }
    }
  },
  racelug: {
    boots: 'black',
    hand: 'steel',
    v: [48, 52, 48, 43],
    body(g, belt) {
      g.color('blue').cyl(0, 0.3, 0, 0.78, 0.58, 0.75, 14).box(0, 1, 0.44, 0.6, 0.5, 0.14);
      g.color('gold').ball(-0.22, 1.42, 0.5, 0.07, 6).ball(0.22, 1.42, 0.5, 0.07, 6);
    },
    head(g) {
      g.color('brown').box(0, 0.37, 0.55, 0.5, 0.14, 0.12);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.72, 0, 0.8, 0.95, 0.14, 14).cyl(0, 0.86, 0, 0.95, 0.95, 0.3, 14, false).cyl(0, 1.16, 0, 0.95, 0.8, 0.14, 14);
      g.color('steel').cyl(0, 1.3, 0, 0.42, 0.42, 0.03, 12);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel')
        .box(X, Y - 0.7, 0.1, 0.14, 1.8, 0.14)
        .box(X, Y + 0.6, 0.1, 1.1, 0.14, 0.14);
      g.color('red').cyl(X, Y - 0.8, 0.1, 0.13, 0.13, 0.5, 8);
    }
  },
  raceflutter: {
    boots: 'navy',
    hand: 'white',
    v: [76, 81, 76, 84],
    body(g, belt) {
      g.color('orange').cyl(0, 0.9, 0, 0.6, 0.5, 0.5, 14);
      belt('navy', 'gold');
      g.color('white').box(-0.2, 0.95, 0.55, 0.1, 0.46, 0.06).box(0.2, 0.95, 0.55, 0.1, 0.46, 0.06);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.8, 0, 0.62, 0.7, 0.34, 14);
      g.box(0, 0.78, 0.55, 0.84, 0.08, 0.5);
      g.color('gold').box(0, 0.92, 0.66, 0.22, 0.2, 0.06);
      g.color('red');
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.6, 0.5, 0), RZ((-s * Math.PI) / 2)], () => g.cyl(0, -0.04, 0, 0.26, 0.22, 0.2, 10));
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('brown').cyl(X, Y - 0.7, 0.1, 0.06, 0.06, 2.6, 6);
      g.noEdge = true;
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          g.color((i + j) % 2 ? 'black' : 'white').box(
            X + 0.2 + i * 0.3,
            Y + 0.95 + j * 0.3,
            0.1 + Math.sin(i) * 0.06,
            0.3,
            0.3,
            0.05
          );
        }
      g.noEdge = false;
    }
  },
  racecrumb: {
    boots: 'white',
    hand: 'skin',
    ears: 1,
    v: [81, 77, 81, 88],
    body(g, belt) {
      g.color('white').box(0, 0.36, 0.52, 0.86, 0.9, 0.2);
      belt('white', 'red');
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, 0, 0.7, 0.8, 0.3, 14);
      g.ball(0, 1.04, 0, 0.78, 14, 0.65);
      g.color('cream');
      for (let i = 0; i < 6; i++)
        g.box(Math.cos(i * 1.1) * 0.4, 1.36 + (i % 2) * 0.06, Math.sin(i * 1.1) * 0.4, 0.12, 0.08, 0.08);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel').box(X, Y - 0.05, 0.35, 1, 0.08, 0.8);
      for (const [a, b] of [
        [-0.25, 0.2],
        [0.2, 0.45]
      ]) {
        g.color('white').cyl(X + a, Y + 0.03, b, 0.15, 0.18, 0.34, 8);
        g.color('brown').cyl(X + a, Y + 0.37, b, 0.15, 0.15, 0.02, 8);
      }
    }
  },
  racegasket: {
    boots: 'dark',
    hand: 'white',
    v: [72, 78, 73, 79],
    body(g, belt) {
      g.color('white').cyl(0, 0.3, -0.03, 0.8, 0.5, 1.2, 14);
      g.color('teal').box(0, 0.6, 0.6, 0.4, 0.9, 0.16);
      g.color('red').box(-0.34, 1.05, 0.5, 0.08, 0.3, 0.06);
    },
    head(g) {
      g.color('white').box(-0.2, 0.3, 0.54, 0.34, 0.12, 0.1).box(0.2, 0.3, 0.54, 0.34, 0.12, 0.1);
      g.color('gold').box(-0.2, 0.5, 0.57, 0.28, 0.05, 0.05).box(0.2, 0.5, 0.57, 0.28, 0.05, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.box(0, 0.8, 0, 1.3, 0.12, 1.3);
      g.cyl(0, 0.92, 0, 0.54, 0.36, 0.55, 14);
      g.color('white').cyl(0, 1.47, 0, 0.36, 0.26, 0.3, 14);
      g.col = c;
      g.cyl(0, 1.77, 0, 0.26, 0.1, 0.45, 14);
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y + 0.1, 0.15), RX(Math.PI / 2)], () => {
        g.color('steel').cyl(0, -0.1, 0, 0.42, 0.42, 0.2, 14);
        g.color('white').cyl(0, 0.1, 0, 0.34, 0.34, 0.03, 14);
        g.color('red').box(0, 0.13, -0.12, 0.06, 0.03, 0.26);
      });
      g.color('steel').box(X, Y + 0.5, 0.15, 0.14, 0.16, 0.12);
    }
  },
  racemorton: {
    boots: 'green',
    hand: 'lime',
    v: [52, 50, 48, 46],
    body(g, belt) {
      g.color('cream').box(0, 0.4, 0.5, 0.7, 0.9, 0.22);
      g.edge = dark(COL.cream ? hex(COL.cream) : [1, 1, 1]);
      for (const y of [0.62, 0.86, 1.1]) g.line([-0.34, y, 0.62], [0.34, y, 0.62]);
      g.edge = null;
      g.color('gold').box(0, 1.3, 0.5, 0.3, 0.26, 0.1);
    },
    head(g) {
      const c = g.col;
      for (const s of [-1, 1]) {
        g.col = c;
        inside(g, [T3(s * 0.24, 0.95, 0.2), RZ(-s * 0.3)], () => {
          g.cyl(0, 0, 0, 0.09, 0.07, 0.75, 6);
          g.color('white').ball(0, 0.85, 0, 0.19, 8);
          g.color('black').ball(0, 0.87, 0.15, 0.09, 6);
        });
      }
    },
    hat(g) {
      const c = g.col;
      for (let i = 0; i < 9; i++) {
        const a = 0.5 + i * 0.66;
        inside(g, [RY(a), T3(0, 0.82, 0.58), RX(-0.3)], () => g.box(0, 0, 0, 0.3, 0.2, 0.1));
      }
      g.color('gold').ball(0, 0.92, -0.58, 0.1, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('orange');
      inside(g, [T3(X + 0.1, Y + 0.1, 0), RZ(Math.PI / 2)], () => {
        for (let i = 0; i < 4; i++) g.cyl(0, -0.32 + i * 0.16, 0, 0.72 - i * 0.16, 0.66 - i * 0.16, 0.17, 14);
      });
    }
  }
});
