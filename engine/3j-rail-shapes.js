/* ===== shapes and people for the train station ===== */
Object.assign(TURN, {
  railstr: 2,
  railarc: 4,
  railpoint: 2,
  railblade: 2,
  railplank: 2,
  railraft: 2,
  railedge: 4,
  railstep: 4,
  railfloor: 2,
  railarch: 2,
  railcanopy: 4,
  railfence: 2,
  railtun: 2,
  railportal: 2,
  railsteps: 4,
  raildeck: 2,
  railpier: 2,
  railsign: 4,
  railgarm: 4,
  railarm: 4,
  railbooth: 4,
  railboard: 4,
  railstove: 4,
  railcase: 2,
  railtrolley: 4,
  railwheel: 2,
  railframe: 2,
  railplate: 2,
  railrod: 2,
  railboil: 2,
  railsmoke: 4,
  raillamp: 4,
  railcab: 4,
  railcabs: 4,
  railcoal: 4,
  railregs: 4,
  railplough: 4,
  railhook: 2,
  railfloorc: 2,
  railside: 4,
  railend: 2,
  railbench: 4,
  railstring: 2,
  railbox: 4,
  railroof: 2,
  railvrail: 4,
  railtail: 4,
  railspout: 4,
  railsled: 4,
  railcrag: 4,
  railslope: 4,
  railname: 4,
  railtread: 2,
  railbird: 4,
  railporch: 4,
  railpole: 2
});
// a strip between two lines of points, with no walls inside it (hidden walls shine through as hairlines)
const railBand = (g, L, M, h) => {
  const n = L.length,
    V = [L, M].flatMap(R => [...R.map(p => [p[0], 0, p[1]]), ...R.map(p => [p[0], h, p[1]])]),
    F = [],
    t = i => n + i,
    m = i => 2 * n + i,
    mt = i => 3 * n + i;
  for (let i = 0; i < n - 1; i++)
    F.push(
      [t(i), mt(i), mt(i + 1), t(i + 1)],
      [i, i + 1, m(i + 1), m(i)],
      [i, t(i), t(i + 1), i + 1],
      [m(i + 1), mt(i + 1), mt(i), m(i)]
    );
  F.push([0, m(0), mt(0), t(0)], [m(n - 1), n - 1, t(n - 1), mt(n - 1)]);
  const a = L[0],
    b = M[0],
    c = M[1];
  if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0) F.forEach(f => f.reverse());
  g.solid(V, F);
};
// a bent piece of track. at(r, a): where a point sits, a: from and to, n: how many flats
const railBend = (g, at, a0, a1, n, low = 0) => {
  const c = g.col,
    line = r => Array.from({ length: n + 1 }, (_, i) => at(r, lerp(a0, a1, i / n))),
    lift = y => [T3(0, y, 0)];
  g.noEdge = true;
  railBand(g, line(9.9), line(6.1), 0.2 - low);
  g.color('railwood');
  const k = Math.round(Math.abs(a1 - a0) * 8);
  for (let i = 0; i < k; i++) {
    const a = lerp(a0, a1, (i + 0.5) / k),
      [x0, z0] = at(6.6, a),
      [x1, z1] = at(9.4, a);
    inside(g, [T3((x0 + x1) / 2, 0.2 - low, (z0 + z1) / 2), RY(-Math.atan2(z1 - z0, x1 - x0))], () =>
      g.box(0, 0, 0, 2.8, 0.08, 0.4)
    );
  }
  g.color('steel');
  for (const r of [6.9, 9.1]) inside(g, lift(0.28 - low), () => railBand(g, line(r + 0.08), line(r - 0.08), 0.12));
  g.noEdge = false;
  g.col = c;
  for (const r of [6.1, 9.9]) {
    const L = line(r);
    for (let i = 0; i < n; i++) g.line([L[i][0], 0.2, L[i][1]], [L[i + 1][0], 0.2, L[i + 1][1]]);
  }
};
const railLong = (g, l) => {
  const c = g.col;
  g.box(0, 0, 0, 3.8, 0.2, l);
  g.noEdge = true;
  g.color('railwood');
  for (let i = 0; i < l; i++) g.box(0, 0.2, -l / 2 + 0.5 + i, 2.8, 0.08, 0.4);
  g.color('steel').box(-1.1, 0.28, 0, 0.16, 0.12, l).box(1.1, 0.28, 0, 0.16, 0.12, l);
  g.noEdge = false;
  g.col = c;
};
const railSnow = (g, x, y, z, w, d, h = 0.22) => {
  const c = g.col;
  g.color('railsnow').solid(
    [
      [x - w / 2, y, z - d / 2],
      [x + w / 2, y, z - d / 2],
      [x + w / 2, y, z + d / 2],
      [x - w / 2, y, z + d / 2],
      [x - w / 2 + 0.15, y + h, z - d / 2 + 0.15],
      [x + w / 2 - 0.15, y + h, z - d / 2 + 0.15],
      [x + w / 2 - 0.15, y + h, z + d / 2 - 0.15],
      [x - w / 2 + 0.15, y + h, z + d / 2 - 0.15]
    ],
    SIX
  );
  g.col = c;
};
Object.assign(SHAPE, {
  railbase(g, w, d, sx, sz) {
    g.box(0, 0, 0, w, 0.4, d);
    g.studs(w, d, 0.4, (x, z) => railBare(x + sx * 12, z + sz * 13));
  },
  railstr(g, l) {
    railLong(g, l);
  },
  railarc(g, d0, d1) {
    const R = Math.PI / 180,
      m = ((d0 + d1) / 2) * R,
      ox = 8 * Math.cos(m),
      oz = 8 * Math.sin(m);
    railBend(g, (r, a) => [Math.cos(a) * r - ox, Math.sin(a) * r - oz], d0 * R, d1 * R, Math.max(4, Math.round((d1 - d0) / 7.5)));
  },
  // the long piece where one track turns into two. s: which side of the set it is on
  railpoint(g, s) {
    railLong(g, 8);
    railBend(g, (r, a) => [s * (-8 + Math.cos(a) * r), 4 - Math.sin(a) * r], 0, (55 * Math.PI) / 180, 7, 0.012);
  },
  railblade(g, s) {
    for (const x of [-1, 1]) inside(g, [T3(x * 0.96 - s * 0.05, 0, 0), RY(s * 0.06)], () => g.box(0, 0, 0, 0.1, 0.06, 2.8));
  },
  railplank(g) {
    for (let i = 0; i < 4; i++) g.box(-0.7 + i * 0.467, 0, 0, 0.42, 0.12, 4);
    for (const s of [-1, 1]) g.box(s * 1.55, 0, 0, 0.6, 0.12, 4);
  },
  railroad(g, w) {
    const c = g.col;
    g.box(0, 0, 0, w, 0.2, 4);
    g.noEdge = true;
    g.color('white').box(0, 0.2, 0, w * 0.5, 0.015, 0.16);
    g.noEdge = false;
    g.col = c;
  },
  railgpost(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.34, 0.34, 0.2, 10).cyl(0, 0.2, 0, 0.24, 0.24, 1.7, 10);
    g.color('gold').ball(0, 2.05, 0, 0.26, 8);
    g.col = c;
  },
  railgarm(g) {
    for (let i = 0; i < 6; i++) {
      g.color(i % 2 ? 'white' : 'red').box(0, 0.05, 0.35 + i * 0.72 + 0.36, 0.14, 0.26, 0.72);
    }
    g.color('railiron').box(0, 0, -0.2, 0.3, 0.36, 1).box(0, -0.1, -0.8, 0.5, 0.56, 0.5);
  },
  railsig(g) {
    const c = g.col;
    g.color('railiron').box(0, 0, 0, 0.8, 0.3, 0.8);
    g.col = c;
    g.box(0, 0.3, 0, 0.3, 6.3, 0.3);
    g.color('railiron').box(0.3, 0.3, 0, 0.08, 5.6, 0.5);
    for (let i = 0; i < 9; i++) g.box(0.3, 0.6 + i * 0.6, 0, 0.2, 0.08, 0.5);
    g.color('gold').ball(0, 6.8, 0, 0.24, 8);
    g.col = c;
  },
  railarm(g) {
    const c = g.col;
    g.box(-1.35, 0.06, 0.24, 2.2, 0.5, 0.1);
    g.color('white').box(-2, 0.06, 0.24, 0.26, 0.5, 0.13);
    g.color('railiron').box(0, 0.1, 0.22, 0.5, 0.42, 0.14);
    g.color('#7dffb0').ball(0.42, 0.3, 0.24, 0.18, 8);
    g.color('#ff6b5e').ball(-0.02, 0.3, 0.32, 0.16, 8);
    g.col = c;
  },
  // the platform
  railraft(g, w, d) {
    g.box(0, 0, 0, w, 1.2, d);
    g.edge = dark(g.col);
    const y = 1.21;
    for (let x = -w / 2 + 2; x < w / 2 - 0.5; x += 2) g.line([x, y, -d / 2], [x, y, d / 2]);
    g.line([-w / 2, y, 0], [w / 2, y, 0]);
    for (const s of [-1, 1]) g.line([-w / 2, 0.6, s * (d / 2 + 0.01)], [w / 2, 0.6, s * (d / 2 + 0.01)]);
    g.edge = null;
  },
  railedge(g, w) {
    g.noEdge = true;
    g.box(0, 0, -0.05, w, 0.03, 0.3);
    const c = g.col;
    g.color('white').box(0, 0, 0.28, w, 0.03, 0.2);
    g.noEdge = false;
    g.col = c;
  },
  railstep(g) {
    g.box(0, 0, 0, 2.6, 0.6, 1.2);
    railSnow(g, 0.9, 0.6, 0.3, 0.8, 0.5, 0.08);
  },
  railcase(g, k) {
    const c = g.col,
      w = k ? 1.5 : 1.9;
    g.box(0, 0, 0, w, k ? 0.8 : 1, 1.1);
    g.color('gold')
      .box(0, k ? 0.35 : 0.45, 0.56, 0.3, 0.24, 0.06)
      .box(0, k ? 0.35 : 0.45, -0.56, 0.3, 0.24, 0.06);
    g.color('dark');
    for (const s of [-1, 1]) g.box(s * w * 0.32, 0, 0, 0.14, (k ? 0.8 : 1) + 0.03, 1.16);
    g.col = c;
  },
  railtrolley(g) {
    const c = g.col;
    g.box(0, 0.55, 0, 2.6, 0.2, 1.4).box(1.25, 0.75, 0, 0.12, 1.3, 1.3);
    g.color('black');
    for (const x of [-0.85, 0.85])
      for (const z of [-0.6, 0.6]) inside(g, [T3(x, 0.3, z), RX(Math.PI / 2)], () => g.cyl(0, -0.09, 0, 0.3, 0.3, 0.18, 10));
    g.col = c;
  },
  // the station
  railarch(g, w) {
    const c = g.col,
      a = w / 2,
      r = a - 1,
      N = 8,
      d = 0.5,
      top = 4.8,
      sp = 2.1,
      T = Array.from({ length: N + 1 }, (_, i) => {
        const t = (Math.PI * i) / N;
        return [-Math.cos(t) * r, sp + Math.sin(t) * 2.2];
      });
    g.box(-a + 0.5, 0, 0, 1, sp, 1).box(a - 0.5, 0, 0, 1, sp, 1);
    g.noEdge = true;
    for (const [x0, x1] of [
      [-a, -r],
      [r, a]
    ])
      g.box((x0 + x1) / 2, sp, 0, x1 - x0, top - sp, 1);
    for (let i = 0; i < N; i++) {
      const [x, y] = T[i],
        [X, Y] = T[i + 1];
      g.solid(
        [
          [x, y, -d],
          [X, Y, -d],
          [X, Y, d],
          [x, y, d],
          [x, top, -d],
          [X, top, -d],
          [X, top, d],
          [x, top, d]
        ],
        SIX
      );
    }
    g.noEdge = false;
    for (const z of [-d, d]) {
      for (let i = 0; i < N; i++) g.line([...T[i], z], [...T[i + 1], z]);
      g.line([-a, top, z], [a, top, z]);
      g.line([-a, sp, z], [-a, top, z]);
      g.line([a, sp, z], [a, top, z]);
    }
    g.color('cream').box(0, 4.15, 0.5, 0.7, 0.6, 0.14);
    for (const s of [-1, 1]) g.box(s * (a - 0.5), sp - 0.3, 0, 1.06, 0.3, 1.1);
    g.col = c;
  },
  railfloor(g, w, d) {
    g.box(0, 0, 0, w, 0.1, d);
    g.edge = dark(g.col);
    for (let x = -w / 2 + 1; x < w / 2; x++) g.line([x, 0.11, -d / 2], [x, 0.11, d / 2]);
    g.line([-w / 2, 0.11, 0], [w / 2, 0.11, 0]);
    g.edge = null;
  },
  railbooth(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.3, 1.3, 1.6);
    g.color('railwood').box(0, 1.3, 0.15, 2.5, 0.14, 1.9);
    g.col = c;
    for (const s of [-1, 1]) g.box(s * 1.05, 1.44, 0.5, 0.2, 1.8, 0.3).box(s * 1.05, 1.44, -0.6, 0.2, 1.8, 0.3);
    g.box(0, 3.24, 0, 2.5, 0.24, 1.8);
    g.color('gold').box(0, 3.3, 0.92, 1.5, 0.5, 0.08);
    g.color(PANE).box(0, 2, 0.5, 1.9, 1.2, 0.06);
    g.color('cream').box(-0.4, 1.44, 0.75, 0.5, 0.06, 0.3).box(0.4, 1.44, 0.8, 0.3, 0.3, 0.2);
    g.col = c;
  },
  railstove(g) {
    const c = g.col;
    for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) g.box(x, 0, z, 0.16, 0.3, 0.16);
    g.cyl(0, 0.3, 0, 0.75, 0.7, 1.4, 12).cyl(0, 1.7, 0, 0.82, 0.7, 0.16, 12);
    g.color('glow').box(0, 0.7, 0.68, 0.6, 0.5, 0.12);
    g.col = c;
    g.cyl(0, 1.86, -0.2, 0.2, 0.2, 2.84, 8);
    g.color('steel').cyl(0.25, 1.86, 0.2, 0.26, 0.2, 0.34, 8);
    g.col = c;
  },
  railboard(g) {
    const c = g.col;
    g.box(0, 0, 0, 3.4, 2.3, 0.24);
    for (let i = 0; i < 4; i++) {
      g.color('gold').box(-1.1, 1.82 - i * 0.5, 0.13, 0.7, 0.2, 0.03);
      g.color('white').box(0.1, 1.82 - i * 0.5, 0.13, 1.3, 0.2, 0.03);
      g.color(i === 1 ? 'red' : '#7dffb0').box(1.25, 1.82 - i * 0.5, 0.13, 0.3, 0.2, 0.03);
    }
    g.col = c;
  },
  railcolumn(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.42, 0.3, 0.5, 10).cyl(0, 0.5, 0, 0.18, 0.18, 3.5, 8);
    g.color('gold').cyl(0, 3.2, 0, 0.26, 0.26, 0.14, 10);
    g.col = c;
    g.cyl(0, 4, 0, 0.18, 0.5, 0.4, 10);
  },
  railcanopy(g, w) {
    const n = 7,
      a = w / 2,
      c = g.col;
    for (let i = 0; i < n; i++) {
      const x0 = -a + (i * w) / n,
        x1 = x0 + w / n;
      g.color(i % 2 ? 'white' : 'railgreen').solid(
        [
          [x0, 0, -2.3],
          [x1, 0, -2.3],
          [x1, 0, 2.3],
          [x0, 0, 2.3],
          [x0, 0.4, -2.3],
          [x1, 0.4, -2.3],
          [x1, 0.4, 2.3],
          [x0, 0.4, 2.3]
        ],
        SIX
      );
      g.solid(
        [
          [x0, -0.4, 2.12],
          [(x0 + x1) / 2, -0.7, 2.12],
          [x1, -0.4, 2.12],
          [x1, 0, 2.12],
          [x0, 0, 2.12],
          [x0, -0.4, 2.26],
          [(x0 + x1) / 2, -0.7, 2.26],
          [x1, -0.4, 2.26],
          [x1, 0, 2.26],
          [x0, 0, 2.26]
        ],
        [
          [4, 3, 2, 1, 0],
          [5, 6, 7, 8, 9],
          [0, 1, 6, 5],
          [1, 2, 7, 6]
        ]
      );
    }
    g.col = c;
  },
  railsign(g) {
    const c = g.col;
    g.box(0, 0, 0, 5.6, 1.7, 0.3);
    g.color('white').box(0, 0.12, 0, 5.3, 0.08, 0.34).box(0, 1.5, 0, 5.3, 0.08, 0.34);
    for (const f of [0, Math.PI])
      inside(g, [RY(f), T3(0, 0.85, 0.16)], () => {
        g.color('gold');
        inside(g, [RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.5, 0.5, 0.06, 14));
        g.color('navy');
        inside(g, [RX(Math.PI / 2)], () => g.cyl(0, 0.06, 0, 0.34, 0.34, 0.02, 14));
        g.color('gold').box(0, -0.05, 0.06, 0.9, 0.1, 0.04).box(0, -0.45, 0.06, 0.1, 0.9, 0.04);
        for (const s of [-1, 1]) {
          g.box(s * 1.4, -0.08, 0.02, 1, 0.16, 0.05);
          for (const k of [-1, 1])
            inside(g, [T3(s * 1.95, 0, 0.02), RZ(s * k * 0.8), T3(-s * 0.25, -0.07, 0)], () => g.box(0, 0, 0, 0.6, 0.15, 0.05));
        }
      });
    g.col = c;
  },
  railfence(g, w) {
    const n = Math.max(2, Math.round(w / 1.1));
    for (let i = 0; i <= n; i++) g.box(-w / 2 + 0.08 + (i * (w - 0.16)) / n, 0, 0, 0.14, 1.1, 0.14);
    g.box(0, 1.1, 0, w, 0.14, 0.24).box(0, 0.5, 0, w, 0.1, 0.1);
  },
  railpot(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.2, 1.4, 1.2);
    g.color('cream').box(0, 1.4, 0, 1.4, 0.2, 1.4);
    g.col = c;
    g.cyl(0, 1.6, 0, 0.4, 0.3, 0.8, 10);
  },
  railtower(g, k) {
    const c = g.col,
      h = 2.8,
      a = 1.9;
    g.box(0, 0, 0, 3.8, h, 3.8);
    g.color('cream');
    for (const x of [-a, a]) for (const z of [-a, a]) g.box(x * 0.93, 0, z * 0.93, 0.4, h, 0.4);
    for (let f = 0; f < 4; f++)
      inside(g, [RY((f * Math.PI) / 2)], () => {
        if (k === 1) {
          g.color('cream').box(0, 0.5, a, 1.3, 1.9, 0.16);
          g.color(PANE).box(0, 0.7, a + 0.03, 0.9, 1.5, 0.16);
        } else {
          g.edge = dark(c);
          for (let y = 0.7; y < h; y += 0.7) g.line([-1.5, y, a + 0.01], [1.5, y, a + 0.01]);
          g.edge = null;
        }
      });
    if (k === 0) {
      g.color('railwood').box(0, 0, a + 0.02, 1.3, 2.2, 0.14);
      g.color('gold').ball(0.4, 1.1, a + 0.14, 0.1, 6);
    }
    g.col = c;
  },
  // ten past ten on the drawing. Play mode draws it again with the real time
  railclock(g) {
    const c = g.col;
    g.color('railbrick').box(0, 0, 0, 4.1, 3, 4.1);
    g.color('cream').box(0, 0, 0, 4.3, 0.2, 4.3).box(0, 2.8, 0, 4.3, 0.2, 4.3);
    for (let f = 0; f < 4; f++)
      inside(g, [RY((f * Math.PI) / 2), T3(0, 1.5, 2.05), RX(Math.PI / 2)], () => {
        g.color('gold').cyl(0, 0, 0, 1.24, 1.24, 0.1, 20);
        g.color('white').cyl(0, 0.1, 0, 1.08, 1.08, 0.04, 20);
        g.color('black');
        for (let i = 0; i < 12; i++)
          inside(g, [RY((i * Math.PI) / 6)], () => g.box(0, 0.14, 0.9, i % 3 ? 0.07 : 0.13, 0.02, 0.2));
        const [hh, mm] = g.railTime || [10, 10];
        inside(g, [T3(0, 0.15, 0), RY(Math.PI - (((hh % 12) + mm / 60) * Math.PI) / 6)], () =>
          g.box(0, 0, 0.28, 0.15, 0.03, 0.7)
        );
        inside(g, [T3(0, 0.18, 0), RY(Math.PI - (mm * Math.PI) / 30)], () => g.box(0, 0, 0.4, 0.09, 0.03, 0.95));
        g.color('red').cyl(0, 0.16, 0, 0.12, 0.12, 0.07, 8);
      });
    g.col = c;
  },
  railspire(g) {
    const c = g.col,
      a = 2.35;
    g.solid(
      [
        [-a, 0, -a],
        [a, 0, -a],
        [a, 0, a],
        [-a, 0, a],
        [-0.25, 4.2, -0.25],
        [0.25, 4.2, -0.25],
        [0.25, 4.2, 0.25],
        [-0.25, 4.2, 0.25]
      ],
      SIX
    );
    const k = 0.55,
      b = 0.25 + (a - 0.25) * (1 - k) * 1.05;
    g.color('railsnow').solid(
      [
        [-b, 4.2 * k, -b],
        [b, 4.2 * k, -b],
        [b, 4.2 * k, b],
        [-b, 4.2 * k, b],
        [-0.32, 4.2, -0.32],
        [0.32, 4.2, -0.32],
        [0.32, 4.2, 0.32],
        [-0.32, 4.2, 0.32]
      ],
      SIX
    );
    g.color('gold').box(0, 4.2, 0, 0.7, 0.1, 0.7);
    g.col = c;
  },
  railgoose(g) {
    g.cyl(0, 0, 0, 0.3, 0.1, 0.3, 8).cyl(0, 0.3, 0, 0.08, 0.08, 0.7, 6);
    g.box(0, 0.55, 0.2, 0.1, 0.1, 2.2);
    g.solid(
      [
        [-0.02, 0.4, 1.3],
        [0.02, 0.4, 1.3],
        [0, 0.6, 1.75],
        [0, 0.8, 1.3]
      ],
      [
        [0, 1, 3],
        [1, 2, 3],
        [2, 0, 3],
        [1, 0, 2]
      ]
    );
    inside(g, [T3(0, 1.35, -0.1), new THREE.Matrix4().makeScale(0.42, 0.5, 1)], () => g.ball(0, 0, 0, 0.75, 10));
    inside(g, [T3(0, 1.45, 0.45), RX(0.35)], () => g.cyl(0, 0, 0, 0.16, 0.11, 1, 8));
    g.ball(0, 2.5, 0.85, 0.22, 8);
    inside(g, [T3(0, 2.48, 1), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.1, 0.02, 0.35, 6));
    inside(g, [T3(0, 1.5, -0.6), RX(-1.1)], () => g.box(0, 0, 0, 0.5, 0.6, 0.08));
  },
  // the hill
  railtun(g, l) {
    const c = g.col,
      N = 8,
      r = 2.75,
      sp = 3.6,
      up = 2.6,
      T = Array.from({ length: N + 1 }, (_, i) => {
        const t = (Math.PI * i) / N;
        return [-Math.cos(t) * r, sp + Math.sin(t) * up];
      }),
      a = l / 2,
      top = 7;
    g.noEdge = true;
    for (const s of [-1, 1]) g.box(s * 3.18, 0, 0, 0.86, top, l);
    for (let i = 0; i < N; i++) {
      const [x, y] = T[i],
        [X, Y] = T[i + 1];
      g.solid(
        [
          [x, y, -a],
          [X, Y, -a],
          [X, Y, a],
          [x, y, a],
          [x, top, -a],
          [X, top, -a],
          [X, top, a],
          [x, top, a]
        ],
        SIX
      );
    }
    g.noEdge = false;
    for (const s of [-1, 1]) {
      g.line([s * 3.61, 0, -a], [s * 3.61, 0, a]);
      g.edge = dark(c);
      g.line([s * 3.62, 2.3, -a], [s * 3.62, 2.3, a]);
      g.line([s * 3.62, 4.6, -a], [s * 3.62, 4.6, a]);
      g.line([s * 3.62, 0, -a], [s * 3.62, 2.3, -a]);
      g.line([s * 3.62, 2.3, 0], [s * 3.62, 4.6, 0]);
      g.edge = null;
    }
    g.color('railsnow');
    g.noEdge = true;
    g.box(0, top, 0, 7.2, 0.08, l - 0.002);
    for (const s of [-1, 1])
      for (let i = 0; i < l; i++) g.box(s * 3.62, top - 0.35 - (i % 2) * 0.3, -a + 0.5 + i, 0.06, 0.37 + (i % 2) * 0.3, 1);
    g.noEdge = false;
    g.col = c;
  },
  railportal(g) {
    const c = g.col,
      N = 8,
      r = 2.75,
      sp = 3.6,
      up = 2.6,
      T = Array.from({ length: N + 1 }, (_, i) => {
        const t = (Math.PI * i) / N;
        return [-Math.cos(t) * r, sp + Math.sin(t) * up];
      }),
      d = 0.2,
      top = 7.6;
    g.noEdge = true;
    for (const s of [-1, 1]) g.box(s * 3.3, 0, 0, 1.1, top, 0.4);
    for (let i = 0; i < N; i++) {
      const [x, y] = T[i],
        [X, Y] = T[i + 1];
      g.solid(
        [
          [x, y, -d],
          [X, Y, -d],
          [X, Y, d],
          [x, y, d],
          [x, top, -d],
          [X, top, -d],
          [X, top, d],
          [x, top, d]
        ],
        SIX
      );
    }
    g.noEdge = false;
    for (const z of [-d, d]) {
      for (let i = 0; i < N; i++) g.line([...T[i], z], [...T[i + 1], z]);
      for (const s of [-1, 1]) {
        g.line([s * r, 0, z], [s * r, sp, z]);
        g.line([s * 3.85, 0, z], [s * 3.85, top, z]);
      }
      g.line([-3.85, top, z], [3.85, top, z]);
    }
    g.color('gold').box(0, 6.35, 0, 0.8, 0.9, 0.46);
    g.col = c;
  },
  railcrag(g, w, h, d, snow, k) {
    const a = w / 2,
      b = d / 2,
      n = [
        [0.1, 0.35, 0.05],
        [0.3, 0.1, 0.2],
        [0.05, 0.2, 0.35]
      ][k],
      c = g.col;
    g.solid(
      [
        [-a, 0, -b],
        [a, 0, -b],
        [a, 0, b],
        [-a, 0, b],
        [-a, h, -b],
        [a, h, -b],
        [a, h, b - n[1] * 0.4],
        [-a, h, b - n[0] * 0.4]
      ],
      SIX
    );
    g.edge = dark(c);
    g.line([-a * 0.5, 0.4, b - 0.02], [-a * 0.1, h * 0.6, b - 0.02]);
    g.line([a * 0.3, h * 0.3, b - 0.02], [a * 0.6, h * 0.8, b - 0.05]);
    g.edge = null;
    if (snow) {
      g.color('railsnow');
      g.noEdge = true;
      g.box(0, h, -0.07, w, 0.08, d - 0.16);
      for (let i = 0; i < 4; i++)
        g.box(-a + 0.5 + i, h - 0.3 - ((i + k) % 3) * 0.22, b - 0.12, 1, 0.32 + ((i + k) % 3) * 0.22, 0.16);
      g.noEdge = false;
    }
    g.col = c;
  },
  railsteps(g, k) {
    const u = 6.4 / 12;
    for (let i = 0; i < 3; i++) {
      const h = r => (k * 3 + i + 1) * u;
      g.box(-1.1 + i * 1.1, 0, 0, 1.1, h(), 2.4);
    }
    g.color('railsnow');
    g.noEdge = true;
    for (let i = 0; i < 3; i++) g.box(-1.1 + i * 1.1 + 0.2, (k * 3 + i + 1) * u, 0.75, 0.7, 0.03, 0.9);
    g.noEdge = false;
  },
  raildeck(g, w, d) {
    g.box(0, 0, 0, w, 0.4, d);
    g.edge = dark(g.col);
    for (let z = -d / 2 + 0.53; z < d / 2 - 0.1; z += 0.53) g.line([-w / 2, 0.41, z], [w / 2, 0.41, z]);
    g.edge = null;
  },
  railpier(g) {
    const c = g.col;
    for (const s of [-1, 1]) g.box(s * 1.3, 0, 0, 0.4, 6.4, 0.4);
    g.box(0, 6, 0, 2.2, 0.4, 0.4);
    for (const s of [-1, 1]) inside(g, [T3(s * 0.65, 5.35, 0), RZ(s * 0.8)], () => g.box(0, -0.1, 0, 1.3, 0.2, 0.2));
    g.color('steel');
    for (const s of [-1, 1]) g.box(s * 1.3, 0, 0, 0.56, 0.3, 0.56);
    g.col = c;
  },
  railglow(g) {
    const c = g.col;
    g.color('railiron').cyl(0, 0, 0, 0.14, 0.1, 1.3, 6).cyl(0, 1.3, 0, 0.3, 0.24, 0.12, 8);
    g.col = c;
    g.cyl(0, 1.42, 0, 0.24, 0.28, 0.5, 8);
    g.color('railiron').cyl(0, 1.92, 0, 0.36, 0.05, 0.3, 8);
    g.col = c;
  },
  // the train. Each part is drawn round the middle of its own spot, facing +z
  railwheel(g, r) {
    const c = g.col,
      big = r > 0.7;
    inside(g, [T3(0, r, 0), RZ(Math.PI / 2)], () => {
      g.color('railiron').cyl(0, -0.15, 0, r, r, 0.3, 18);
      g.col = c;
      for (const s of [-1, 1]) g.cyl(0, s < 0 ? -0.18 : 0.15, 0, r * 0.82, r * 0.82, 0.03, 16);
      g.color(big ? 'gold' : 'steel');
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) inside(g, [RY(i * 1.047)], () => g.box(0, s < 0 ? -0.21 : 0.18, 0, r * 1.4, 0.03, r * 0.16));
      g.color('steel').cyl(0, -0.42, 0, r * 0.2, r * 0.2, 0.84, 8);
      if (big) for (const s of [-1, 1]) g.cyl(0, s < 0 ? -0.36 : 0.16, 0.35, 0.1, 0.1, 0.2, 6);
    });
    g.col = c;
  },
  railframe(g, l) {
    const c = g.col;
    g.box(0, 0.1, 0, 1.6, 0.92, l);
    g.color('red').box(0, 0.45, l / 2, 2.6, 0.5, 0.12);
    g.color('steel');
    for (const s of [-1, 1])
      inside(g, [T3(s * 0.9, 0.7, l / 2 + 0.06), RX(Math.PI / 2)], () =>
        g.cyl(0, 0, 0, 0.16, 0.16, 0.2, 8).cyl(0, 0.2, 0, 0.28, 0.28, 0.08, 10)
      );
    g.col = c;
  },
  railplate(g, w, l) {
    const c = g.col;
    g.box(0, 0, 0, w, 0.2, l);
    g.noEdge = true;
    g.color('gold')
      .box(-w / 2, 0.04, 0, 0.04, 0.1, l)
      .box(w / 2, 0.04, 0, 0.04, 0.1, l);
    g.noEdge = false;
    g.col = c;
  },
  railrod(g) {
    g.box(0, 0, 0, 0.14, 0.2, 3.6);
    for (const z of [-1.7, 0, 1.7]) inside(g, [T3(0, 0.1, z), RZ(Math.PI / 2)], () => g.cyl(0, -0.09, 0, 0.2, 0.2, 0.18, 10));
  },
  railboil(g) {
    const c = g.col;
    inside(g, [T3(0, 0.92, 0), RX(Math.PI / 2)], () => {
      g.cyl(0, -0.65, 0, 0.92, 0.92, 1.3, 18);
      g.color('gold').cyl(0, -0.08, 0, 0.95, 0.95, 0.16, 18, false);
    });
    g.col = c;
    g.box(0, 0, 0, 1.1, 0.3, 1.28);
  },
  railsmoke(g) {
    const c = g.col;
    inside(g, [T3(0, 0.92, 0), RX(Math.PI / 2)], () => {
      g.cyl(0, -0.6, 0, 0.96, 0.96, 1.2, 18);
      g.color('railiron').cyl(0, 0.6, 0, 0.8, 0.74, 0.08, 16);
      g.color('gold').box(0, 0.68, 0, 0.9, 0.05, 0.08).cyl(0, 0.68, 0, 0.14, 0.14, 0.08, 8);
    });
    g.col = c;
    g.box(0, 0, 0, 1.2, 0.3, 1.18);
  },
  raillamp(g) {
    const c = g.col;
    g.color('railiron').box(0, 0, -0.05, 0.5, 0.16, 0.4);
    g.color('red').box(0, 0.16, -0.05, 0.5, 0.5, 0.36);
    g.col = c;
    inside(g, [T3(0, 0.4, 0.13), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.2, 0.2, 0.07, 10));
  },
  railchim(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.44, 0.3, 0.3, 12).cyl(0, 0.3, 0, 0.28, 0.34, 0.8, 12);
    g.color('gold').cyl(0, 1.1, 0, 0.36, 0.46, 0.3, 12);
    g.col = c;
    g.cyl(0, 1.4, 0, 0.3, 0.3, 0.01, 10);
  },
  raildome(g) {
    g.cyl(0, 0, 0, 0.42, 0.36, 0.4, 12).ball(0, 0.42, 0, 0.37, 12);
  },
  railwhis(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.1, 0.1, 0.4, 6).cyl(0, 0.4, 0, 0.16, 0.16, 0.5, 8);
    g.color('steel').cyl(0, 0.9, 0, 0.16, 0.06, 0.12, 8);
    g.col = c;
  },
  railcab(g) {
    const c = g.col,
      h = 2.5;
    g.box(0, 0, 0, 3, 1.2, 0.16)
      .box(0, 2.2, 0, 3, 0.3, 0.16)
      .box(-1.36, 1.2, 0, 0.28, 1, 0.16)
      .box(1.36, 1.2, 0, 0.28, 1, 0.16)
      .box(0, 1.2, 0, 0.5, 1, 0.16);
    g.color(PANE);
    for (const s of [-1, 1]) g.box(s * 0.735, 1.2, 0, 0.97, 1, 0.05);
    g.color('gold').box(0, h, 0, 3.1, 0.08, 0.24);
    g.col = c;
  },
  railcabs(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 0.14, 1, 1.9).box(0, 1, 0.7, 0.14, 0.5, 0.5);
    g.color('gold').box(s * 0.08, 0.35, 0.1, 0.03, 0.4, 1);
    g.box(0, 1, -0.15, 0.2, 0.07, 1.2);
    g.col = c;
  },
  railcoal(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.9, 1.05, 0.76);
    g.color('black');
    for (const [x, y, z, r] of [
      [-1, 1.05, 0, 0.28],
      [-0.5, 1.08, 0.08, 0.34],
      [0.05, 1.1, -0.05, 0.36],
      [0.6, 1.06, 0.06, 0.32],
      [1.05, 1.05, -0.04, 0.26],
      [-0.2, 1.35, 0, 0.24],
      [0.35, 1.35, 0.05, 0.22]
    ])
      g.ball(x, y, z, r, 6);
    g.col = c;
  },
  railregs(g) {
    const c = g.col;
    g.color('railiron').box(0, 0, 0, 1, 1, 0.2);
    g.col = c;
    for (const [x, a] of [
      [-0.35, 0.4],
      [0, -0.2],
      [0.35, 0.1]
    ])
      inside(g, [T3(x, 0.95, 0), RX(-0.5 - a * 0.4)], () => {
        g.color('steel').cyl(0, 0, 0, 0.05, 0.05, 0.7, 6);
        g.color(x ? 'black' : 'red').ball(0, 0.74, 0, 0.12, 8);
      });
    g.col = c;
  },
  railplough(g) {
    const c = g.col;
    g.solid(
      [
        [-1.7, 0, 0],
        [0, 0, 0.75],
        [1.7, 0, 0],
        [-1.7, 1.25, -0.1],
        [0, 1.45, 0.45],
        [1.7, 1.25, -0.1],
        [-1.7, 0, -0.12],
        [1.7, 0, -0.12],
        [-1.7, 1.25, -0.22],
        [1.7, 1.25, -0.22],
        [0, 0, 0.5],
        [0, 1.45, 0.3]
      ],
      [
        [0, 1, 4, 3],
        [1, 2, 5, 4],
        [6, 8, 11, 10],
        [10, 11, 9, 7],
        [3, 4, 11, 8],
        [4, 5, 9, 11],
        [0, 6, 10, 1],
        [1, 10, 7, 2],
        [0, 3, 8, 6],
        [2, 7, 9, 5]
      ]
    );
    g.color('white');
    g.noEdge = true;
    for (const s of [-1, 1])
      inside(g, [T3(s * 0.85, 0.35, 0.37), RY(s * 0.415), RX(-0.12)], () => g.box(0, 0, 0.02, 1.5, 0.22, 0.05));
    g.noEdge = false;
    g.col = c;
  },
  railhook(g) {
    g.box(0, 0, -0.05, 0.3, 0.24, 0.9);
    g.cyl(0, -0.06, 0.1, 0.22, 0.22, 0.36, 8);
  },
  railfloorc(g, l) {
    const c = g.col;
    g.color('black').box(0, -0.1, 0, 1.7, 0.52, l * 0.92);
    g.col = c;
    g.box(0, 0.42, 0, 3.1, 0.28, l);
    g.edge = dark(c);
    for (let x = -1.2; x < 1.3; x += 0.6) g.line([x, 0.71, -l / 2], [x, 0.71, l / 2]);
    g.edge = null;
  },
  railside(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 0.14, 1.05, 5.4);
    g.color('cream').box(s * 0.05, 0.55, 0, 0.08, 0.3, 5.3);
    g.color('gold').box(0, 1.05, 0, 0.24, 0.08, 5.6);
    g.col = c;
  },
  railend(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.86, 1.05, 0.12);
    g.color('gold').box(0, 1.05, 0, 2.8, 0.08, 0.22);
    g.col = c;
  },
  railbench(g) {
    g.box(0, 0.3, 0, 2.5, 0.12, 0.55).box(0, 0.42, -0.26, 2.5, 0.6, 0.1);
    for (const s of [-1, 1]) g.box(s * 1.05, 0, 0, 0.14, 0.3, 0.5);
  },
  railstring(g) {
    const c = g.col;
    g.color('railwood');
    for (const z of [-2.6, 2.6]) g.cyl(0, 0, z, 0.09, 0.09, 4.3, 6);
    g.edge = [0.2, 0.16, 0.1];
    const at = i => [0, 4.2 - Math.sin((i / 8) * Math.PI) * 0.7, -2.6 + i * 0.65];
    for (let i = 0; i < 8; i++) g.line(at(i), at(i + 1));
    g.edge = null;
    for (let i = 1; i < 8; i++) {
      const [x, y, z] = at(i);
      g.color(['gold', 'red', '#7dffb0', '#8dbcf5'][i % 4]).ball(x, y - 0.12, z, 0.14, 6);
    }
    g.col = c;
  },
  railbox(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.9, 2.4, 3);
    g.color('gold');
    for (const s of [-1, 1]) {
      g.color('gold').box(s * 1.46, 0.3, 0, 0.05, 1.7, 1.5);
      g.color('railwood').box(s * 1.48, 0.4, 0, 0.05, 1.5, 1.3);
      g.color(PANE).box(s * 1.47, 1.2, 1.1, 0.05, 0.7, 0.5);
    }
    g.color('railwood').box(0, 0, -1.5, 1, 2, 0.08);
    g.col = c;
    g.edge = dark(c);
    g.line([-1.46, 1.2, 1.51], [1.46, 1.2, 1.51]);
    g.edge = null;
  },
  railroof(g) {
    const c = g.col;
    g.solid(
      [
        [-1.6, 0, -1.7],
        [1.6, 0, -1.7],
        [1.6, 0, 1.7],
        [-1.6, 0, 1.7],
        [-1, 0.35, -1.7],
        [1, 0.35, -1.7],
        [1, 0.35, 1.7],
        [-1, 0.35, 1.7]
      ],
      SIX
    );
    g.color('railsnow').box(0, 0.35, 0.2, 1.7, 0.1, 2.6);
    g.col = c;
  },
  railvrail(g) {
    for (const x of [-1.4, -0.7, 0, 0.7, 1.4]) g.box(x, 0, 0, 0.1, 1.3, 0.1);
    g.box(0, 1.3, 0, 2.96, 0.12, 0.2);
    for (const s of [-1, 1]) g.box(s * 1.4, 1.3, 0.75, 0.16, 0.12, 1.4);
  },
  railtail(g) {
    const c = g.col;
    g.color('railiron').box(0, 0, 0, 0.4, 0.1, 0.36);
    g.col = c;
    g.cyl(0, 0.1, 0, 0.18, 0.18, 0.36, 8);
    g.color('railiron').cyl(0, 0.46, 0, 0.24, 0.06, 0.2, 8);
    g.col = c;
  },
  // the snowfield
  railpine(g, k) {
    const c = g.col;
    for (let i = 0; i < 3; i++) {
      const y = i * 1.5 * k,
        r = (2 - i * 0.5) * k;
      g.col = c;
      g.cyl(0, y, 0, r, r * 0.3, 1.9 * k, 9);
      g.color('railsnow').cyl(0, y + 1.05 * k, 0, r * 0.62, r * 0.26, 0.92 * k, 9);
    }
    g.color('gold').ball(0, 5 * k, 0, 0.2, 6);
    g.col = c;
  },
  railleg(g) {
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x, 0, z, 0.3, 3.8, 0.3);
    for (const s of [-1, 1]) {
      inside(g, [T3(0, 1.9, s), RZ(0.82)], () => g.box(0, -1.3, 0, 0.14, 2.6, 0.14));
      inside(g, [T3(s, 1.9, 0), RX(0.82)], () => g.box(0, -1.3, 0, 0.14, 2.6, 0.14));
    }
    g.box(0, 3.8, 0, 2.8, 0.2, 2.8);
  },
  railtank(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.5, 1.5, 2.2, 16);
    g.color('gold').cyl(0, 0.3, 0, 1.54, 1.54, 0.12, 16, false).cyl(0, 1.7, 0, 1.54, 1.54, 0.12, 16, false);
    g.color('slate').cyl(0, 2.2, 0, 1.7, 0.1, 1.2, 16);
    g.color('railsnow').cyl(0, 2.7, 0, 1.06, 0.1, 0.75, 16);
    g.col = c;
  },
  railspout(g) {
    const c = g.col;
    inside(g, [T3(0, 0.3, 0), RZ(-Math.PI / 2 - 0.25)], () => {
      g.cyl(0, 0, 0, 0.2, 0.2, 2, 8);
      g.color('dark').cyl(0, 2, 0, 0.24, 0.2, 0.3, 8);
    });
    g.col = c;
  },
  railman(g, k) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.5, 0.6, 0.1, 10).ball(0, 0.78, 0, 0.8, 10).ball(0, 1.85, 0, 0.6, 10);
    g.color('black').ball(-0.18, 2, 0.52, 0.07, 6).ball(0.18, 2, 0.52, 0.07, 6);
    inside(g, [T3(0, 1.85, 0.55), RX(Math.PI / 2)], () => g.color('orange').cyl(0, 0, 0, 0.1, 0.02, 0.5, 6));
    g.color(['red', 'railgreen', 'gold'][k]).cyl(0, 1.32, 0, 0.6, 0.5, 0.2, 12).box(0.35, 0.9, 0.55, 0.22, 0.55, 0.1);
    if (k === 0) g.color('black').cyl(0, 2.35, 0, 0.55, 0.55, 0.08, 12).cyl(0, 2.43, 0, 0.36, 0.36, 0.5, 12);
    else if (k === 1) g.color('railwood').box(0.9, 0, 0.2, 0.7, 0.6, 0.5);
    else g.color('navy').cyl(0, 2.33, 0, 0.44, 0.4, 0.28, 12).box(0, 2.33, 0.45, 0.6, 0.06, 0.4);
    g.color('brown');
    for (const s of [-1, 1])
      inside(g, [T3(s * 0.5, 1.2, 0), RZ(-s * (k === 0 && s > 0 ? 0.5 : 1))], () => g.cyl(0, 0, 0, 0.06, 0.04, 1, 5));
    g.col = c;
  },
  raillogs(g) {
    const c = g.col;
    for (const [x, y] of [
      [-0.9, 0.45],
      [0, 0.45],
      [0.9, 0.45],
      [-0.45, 1.2],
      [0.45, 1.2],
      [0, 1.95]
    ])
      inside(g, [T3(x, y, 0), RX(Math.PI / 2)], () => {
        g.col = c;
        g.cyl(0, -1.4, 0, 0.44, 0.44, 2.8, 9);
        g.color('tan').cyl(0, 1.4, 0, 0.36, 0.36, 0.02, 9).cyl(0, -1.42, 0, 0.36, 0.36, 0.02, 9);
      });
    g.col = c;
    railSnow(g, 0, 2.3, 0, 0.7, 2.6, 0.12);
  },
  railsled(g) {
    const c = g.col;
    g.color('railwood');
    for (let i = 0; i < 3; i++) g.box(-0.45 + i * 0.45, 0.5, 0, 0.36, 0.12, 2.6);
    g.col = c;
    for (const s of [-1, 1]) {
      g.box(s * 0.55, 0, -0.1, 0.14, 0.16, 2.8)
        .box(s * 0.55, 0.16, -0.9, 0.12, 0.34, 0.14)
        .box(s * 0.55, 0.16, 0.7, 0.12, 0.34, 0.14);
      inside(g, [T3(s * 0.55, 0.06, 1.26), RX(-0.9)], () => g.box(0, 0, 0.3, 0.14, 0.14, 0.7));
    }
    g.box(0, 0.56, 1.6, 1.24, 0.12, 0.14);
    g.col = c;
  },
  raildrift(g, k) {
    const hump = (x, z, a, h, b) =>
      inside(g, [T3(x, 0, z), new THREE.Matrix4().makeScale(a, h, b)], () => {
        let r = 1,
          y = 0;
        g.noEdge = true;
        for (const [R, Y] of [
          [0.9, 0.42],
          [0.68, 0.72],
          [0.38, 0.92],
          [0.02, 1]
        ]) {
          g.cyl(0, y, 0, r, R, Y - y, 12, y === 0);
          r = R;
          y = Y;
        }
        g.noEdge = false;
      });
    hump(0, 0, 1.7 * k, 0.75 * k, 1.1 * k);
    hump(1.3 * k, 0.2 * k, 0.95 * k, 0.5 * k, 0.8 * k);
  },
  railslope(g, s, k) {
    const c = g.col,
      h = k ? 4.6 : 5.6,
      a = s * -1.25,
      b = s * 1.25,
      z = k ? -1.75 : -1.45,
      V = [
        [a, 0, z],
        [b, 0, z],
        [b, 0, 1.75],
        [a, 0, 1.75],
        [a, h, z],
        [b, 1, z],
        [b, 0.6, 1.4],
        [a, h - 0.5, 1.5]
      ],
      F = s > 0 ? SIX : flip(SIX);
    g.solid(V, F);
    g.color('railsnow');
    g.solid(
      V.map((v, i) => [v[0], i < 4 ? V[i + 4][1] + 0.01 : v[1] + 0.22, V[(i % 4) + 4][2]]),
      F
    );
    g.col = c;
  },
  railtwig(g) {
    g.cyl(0, 0, 0, 0.28, 0.2, 0.6, 7);
  },
  railbird(g) {
    const c = g.col;
    g.ball(0, 0.3, 0, 0.28, 8, 0.9).ball(0, 0.56, 0.16, 0.18, 8);
    g.box(0, 0.3, -0.32, 0.16, 0.06, 0.3);
    g.color('orange');
    inside(g, [T3(0, 0.54, 0.32), RX(Math.PI / 2)], () => g.cyl(0, 0, 0, 0.06, 0.01, 0.14, 5));
    g.box(-0.08, 0, 0.02, 0.04, 0.1, 0.1).box(0.08, 0, 0.02, 0.04, 0.1, 0.1);
    g.color('black').ball(-0.12, 0.62, 0.27, 0.035, 5).ball(0.12, 0.62, 0.27, 0.035, 5);
    g.col = c;
  },
  railname(g, s) {
    const c = g.col;
    g.color('red').box(0, 0, 0, 0.12, 0.42, 1.5);
    g.col = c;
    g.noEdge = true;
    for (let i = 0; i < 6; i++) g.box(s * 0.07, 0.1, (-0.55 + i * 0.22) * -s, 0.03, 0.22, i % 2 ? 0.08 : 0.13);
    g.noEdge = false;
    g.col = c;
  },
  railtread(g) {
    g.box(0, 0, 0, 0.3, 0.1, 0.8);
    for (const z of [-0.34, 0.34]) g.box(0, 0.1, z, 0.1, 0.57, 0.08);
  },
  railbell(g) {
    const c = g.col;
    g.color('railiron').box(-0.26, 0, 0, 0.08, 0.75, 0.1).box(0.26, 0, 0, 0.08, 0.75, 0.1).box(0, 0.7, 0, 0.6, 0.08, 0.1);
    g.col = c;
    g.cyl(0, 0.16, 0, 0.24, 0.13, 0.4, 10);
    g.ball(0, 0.54, 0, 0.13, 8);
  },
  railglim(g) {
    const c = g.col;
    g.color('railiron').box(0, 0, 0, 0.34, 0.08, 0.3);
    g.col = c;
    g.cyl(0, 0.08, 0, 0.14, 0.14, 0.3, 8);
    g.color('railiron').cyl(0, 0.38, 0, 0.2, 0.05, 0.16, 8);
    g.col = c;
  },
  railigloo(g) {
    const c = g.col;
    let r = 1.7,
      y = 0;
    for (const [R, Y] of [
      [1.62, 0.6],
      [1.38, 1.15],
      [0.98, 1.6],
      [0.45, 1.88],
      [0.02, 1.96]
    ]) {
      g.cyl(0, y, 0, r, R, Y - y, 12, y === 0);
      if (y < 1.5) {
        g.edge = [0.6, 0.7, 0.82];
        for (let i = 0; i < 12; i += 1) {
          const a = ((i + (y > 0.5 && y < 1 ? 0.5 : 0)) / 12) * 6.2832;
          g.line([Math.cos(a) * r * 1.01, y, Math.sin(a) * r * 1.01], [Math.cos(a) * R * 1.01, Y, Math.sin(a) * R * 1.01]);
        }
        g.edge = null;
      }
      r = R;
      y = Y;
    }
    g.color('red').box(0, 1.9, 0, 0.06, 0.9, 0.06).box(0.3, 2.4, 0, 0.6, 0.4, 0.04);
    g.col = c;
  },
  railporch(g) {
    const c = g.col;
    g.box(-0.62, 0, 0, 0.3, 1, 0.9).box(0.62, 0, 0, 0.3, 1, 0.9).box(0, 1, 0, 1.54, 0.3, 0.9);
    g.color('navy').box(0, 0, -0.2, 0.94, 1, 0.06);
    g.col = c;
  },
  railpole(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.2, 0.14, 7.4, 7);
    g.box(0, 6.2, 0, 2.2, 0.16, 0.16).box(0, 5.4, 0, 1.7, 0.16, 0.16);
    g.color('white');
    for (const [x, y] of [
      [-0.95, 6.36],
      [0.95, 6.36],
      [-0.7, 5.56],
      [0.7, 5.56]
    ])
      g.cyl(x, y, 0, 0.1, 0.08, 0.22, 6);
    g.color('railsnow').cyl(0, 7.4, 0, 0.2, 0.04, 0.16, 7);
    g.col = c;
  },
  railpuff(g) {
    g.noEdge = true;
    g.ball(0, 0, 0, 1, 8).ball(0.6, 0.25, 0.2, 0.65, 6).ball(-0.5, 0.3, -0.2, 0.7, 6);
    g.noEdge = false;
  }
});
// who is who at the last stop
Object.assign(FOLK, {
  railtilda: {
    boots: 'black',
    hand: 'railwood',
    ears: 1,
    v: [67, 71, 74, 71],
    body(g, belt) {
      g.color('navy').cyl(0, 0.3, 0, 0.76, 0.56, 0.75, 14).box(0, 1, 0.42, 0.6, 0.5, 0.16);
      g.color('red').cyl(0, 1.34, 0, 0.52, 0.46, 0.2, 12);
      g.color('gold').ball(-0.2, 1.4, 0.52, 0.07, 6).ball(0.2, 1.4, 0.52, 0.07, 6);
    },
    head(g) {
      g.color('#dfe5ee').ball(0, 0.6, -0.2, 0.56, 12).ball(0, 0.3, -0.68, 0.3, 8);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.72, 0, 0.64, 0.7, 0.3, 14);
      g.ball(0, 1.02, 0, 0.68, 14, 0.45);
      g.color('black').box(0, 0.74, 0.58, 0.9, 0.08, 0.5);
      g.color('gold').box(0, 0.84, 0.66, 0.24, 0.2, 0.06);
      g.color('black').box(0, 0.66, 0, 1.3, 0.1, 1.14);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel').cyl(X, Y - 0.4, 0.2, 0.34, 0.2, 0.5, 10);
      inside(g, [T3(X, Y + 0.05, 0.28), RX(1)], () => g.cyl(0, 0, 0, 0.08, 0.03, 0.9, 6));
      g.color('red').cyl(X, Y - 0.4, 0.2, 0.36, 0.34, 0.1, 10);
    }
  },
  railpinch: {
    boots: 'black',
    hand: 'white',
    v: [55, 60, 64, 60],
    body(g, belt) {
      g.color('white').box(0, 1.05, 0.46, 0.34, 0.5, 0.12);
      g.color('red').box(0, 1.3, 0.53, 0.3, 0.14, 0.08);
      g.color('gold');
      for (const y of [0.55, 0.8]) for (const s of [-1, 1]) g.ball(s * 0.2, y, 0.62, 0.07, 6);
      g.color('gold').box(0.1, 1, 0.56, 0.5, 0.05, 0.04);
    },
    head(g) {
      g.color('white');
      for (const s of [-1, 1]) inside(g, [T3(s * 0.06, 0.4, 0.58), RZ(-s * 1.9)], () => g.cyl(0, 0, 0, 0.14, 0.02, 0.62, 6));
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.8, 0, 0.86, 0.86, 0.1, 16).cyl(0, 0.9, 0, 0.54, 0.62, 1.35, 14);
      g.color('red').cyl(0, 0.92, 0, 0.59, 0.59, 0.22, 14);
      g.color('gold').box(0, 0.96, 0.6, 0.3, 0.3, 0.06);
      g.col = c;
    },
    gear(g, X, Y) {
      inside(g, [T3(X, Y - 0.1, 0.2), RX(Math.PI / 2)], () => {
        g.color('gold').cyl(0, -0.08, 0, 0.4, 0.4, 0.16, 14);
        g.color('white').cyl(0, 0.08, 0, 0.32, 0.32, 0.03, 14);
        g.color('black').box(0, 0.11, -0.1, 0.05, 0.02, 0.24).box(0.08, 0.11, 0, 0.18, 0.02, 0.05);
      });
      g.color('gold').box(X, Y + 0.3, 0.2, 0.1, 0.16, 0.1);
    }
  },
  railbiscuit: {
    boots: 'black',
    hand: 'black',
    v: [50, 53, 57, 50],
    body(g, belt) {
      g.color('cream').box(0, 0.4, 0.5, 0.6, 0.9, 0.2);
      belt('black', 'gold');
      g.color('red').cyl(0, 1.32, 0, 0.5, 0.48, 0.16, 12);
    },
    head(g) {
      const c = g.col;
      g.color('white').box(0, 0.3, 0.32, 0.3, 0.82, 0.5);
      g.color('black');
      for (const s of [-1, 1]) g.box(s * 0.27, 0.42, 0.4, 0.2, 0.34, 0.32);
      for (const s of [-1, 1]) g.ball(s * 0.42, 0.98, -0.02, 0.17, 8);
      inside(g, [T3(0, 0.4, 0.5), RX(1.4)], () => {
        g.color('white').cyl(0, 0, 0, 0.24, 0.13, 0.36, 8);
        g.color('black').ball(0, 0.38, 0, 0.11, 6);
      });
      g.color('white').ball(-0.24, 0.6, 0.56, 0.07, 6).ball(0.24, 0.6, 0.56, 0.07, 6);
      g.col = c;
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.86, 0, 0.56, 0.62, 0.22, 12);
      g.ball(0, 1.06, 0, 0.6, 12, 0.4);
      g.color('railiron').box(0, 0.86, 0.5, 0.7, 0.08, 0.36);
      g.color('red').cyl(0, 0.86, 0, 0.6, 0.6, 0.1, 12);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('railwood')
        .cyl(X, Y - 0.6, 0.1, 0.07, 0.07, 2.1, 6)
        .box(X, Y + 1.45, 0.1, 0.4, 0.1, 0.12);
      g.color('steel')
        .box(X, Y - 0.95, 0.14, 0.6, 0.6, 0.1)
        .box(X - 0.28, Y - 0.95, 0.22, 0.06, 0.5, 0.2)
        .box(X + 0.28, Y - 0.95, 0.22, 0.06, 0.5, 0.2);
    }
  },
  railnettie: {
    boots: 'railplum',
    hand: 'railwood',
    ears: 1,
    v: [79, 76, 83, 79],
    body(g, belt) {
      belt('railplum', 'gold');
      g.color('white').cyl(0, 1.28, 0, 0.52, 0.44, 0.18, 12);
      inside(g, [T3(0, 1.05, 0), RZ(-0.7)], () => g.color('railwood').box(0, -0.6, 0.5, 0.12, 1.1, 0.1));
      g.color('railwood').box(-0.5, 0.4, 0.5, 0.46, 0.4, 0.24);
    },
    head(g) {
      g.color('dark').ball(0, 0.64, -0.14, 0.6, 12).ball(-0.5, 0.9, -0.1, 0.26, 8).ball(0.5, 0.9, -0.1, 0.26, 8);
      g.color('gold').box(-0.2, 0.56, 0.58, 0.26, 0.2, 0.03).box(0.2, 0.56, 0.58, 0.26, 0.2, 0.03);
      g.color('black').ball(-0.2, 0.56, 0.6, 0.07, 6).ball(0.2, 0.56, 0.6, 0.07, 6);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, 0, 0.63, 0.6, 0.16, 14, false);
      g.solid(
        [
          [-0.62, 0.78, 0.2],
          [0.62, 0.78, 0.2],
          [0.5, 0.68, 1.05],
          [-0.5, 0.68, 1.05],
          [-0.62, 0.86, 0.2],
          [0.62, 0.86, 0.2],
          [0.5, 0.74, 1.05],
          [-0.5, 0.74, 1.05]
        ],
        flip(SIX)
      );
      g.color('cream').box(0.42, 0.86, 0.42, 0.3, 0.42, 0.05);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel');
      for (const s of [-1, 1]) inside(g, [T3(X, Y, 0.3), RX(s * 0.3)], () => g.box(0, -0.06, 0.1, 0.16, 0.12, 1));
      g.color('red').ball(X, Y, -0.15, 0.14, 8);
      g.color('cream').box(X, Y - 0.02, 0.8, 0.4, 0.03, 0.3);
    }
  },
  railhob: {
    boots: 'black',
    hand: 'skin',
    ears: 1,
    v: [72, 79, 72, 84],
    body(g, belt) {
      g.color('gold')
        .box(-0.3, 0.85, 0.42, 0.14, 0.8, 0.2)
        .box(0.3, 0.85, 0.42, 0.14, 0.8, 0.2)
        .cyl(0, 0.55, 0, 0.73, 0.68, 0.16, 14, false);
      g.color('blue').cyl(0, 1.24, 0, 0.54, 0.5, 0.26, 12);
    },
    head(g) {
      g.color('railwood').cyl(0, -0.18, 0.3, 0.14, 0.42, 0.46, 9);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.76, 0, 0.82, 0.8, 0.1, 14).cyl(0, 0.86, 0, 0.6, 0.4, 0.3, 14);
      g.color('railiron').cyl(0, 1.16, 0, 0.34, 0.34, 0.08, 10);
      g.color('#ffe27a').cyl(0, 1.24, 0, 0.27, 0.27, 0.5, 10);
      g.color('railiron');
      for (let i = 0; i < 4; i++) g.box(Math.cos(i * 1.571) * 0.29, 1.24, Math.sin(i * 1.571) * 0.29, 0.06, 0.5, 0.06);
      g.cyl(0, 1.74, 0, 0.38, 0.08, 0.26, 10);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('railwood').cyl(X, Y - 0.5, 0.1, 0.05, 0.05, 2.3, 6);
      g.color('railgreen');
      g.noEdge = true;
      for (let i = 0; i < 3; i++) g.box(X + 0.24 + i * 0.4, Y + 0.9, 0.1 + Math.sin(i * 1.3) * 0.08, 0.42, 0.85, 0.05);
      g.noEdge = false;
    }
  },
  railfridge: {
    boots: 'glass',
    hand: 'glass',
    v: [40, 43, 47, 43],
    body(g, belt) {
      const c = g.col;
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 9; i++)
          inside(g, [RY(i * 0.698 + r * 0.35), T3(0, 0.45 + r * 0.36, 0.7 - r * 0.1), RX(2.5)], () =>
            g.cyl(0, 0, 0, 0.17, 0.01, 0.36, 5)
          );
      g.color('red').cyl(0, 1.24, 0, 0.6, 0.5, 0.22, 12).box(0.3, 0.7, 0.62, 0.24, 0.62, 0.1);
      g.col = c;
    },
    head(g) {
      const c = g.col;
      g.color('railsnow').ball(0, 0.62, -0.14, 0.62, 12);
      for (let i = 0; i < 5; i++)
        inside(g, [T3(-0.36 + i * 0.18, 1.02, 0.18), RX(0.5), RZ((2 - i) * 0.3)], () => g.cyl(0, 0, 0, 0.13, 0.01, 0.36, 5));
      g.color('white').box(-0.12, 0.16, 0.56, 0.1, 0.12, 0.06).box(0.12, 0.16, 0.56, 0.1, 0.12, 0.06);
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.34, 1, -0.05), RZ(-s * 0.4)], () => g.color('steel').cyl(0, 0, 0, 0.13, 0.02, 0.42, 6));
      g.col = c;
    },
    hat(g) {
      const c = g.col;
      for (let i = 0; i < 7; i++) {
        const a = (i / 6) * Math.PI;
        g.box(Math.cos(a) * 0.72, 0.52 + Math.sin(a) * 0.66, -0.05, 0.22, 0.22, 0.16);
      }
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.68, 0.55, -0.05), RZ((-s * Math.PI) / 2)], () => {
          g.color('white').cyl(0, -0.08, 0, 0.34, 0.3, 0.24, 12);
          g.col = c;
          g.cyl(0, 0.16, 0, 0.24, 0.2, 0.06, 12);
        });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('railwood')
        .cyl(X, Y - 0.6, 0.1, 0.07, 0.07, 2.3, 6)
        .box(X, Y + 1.6, 0.1, 0.44, 0.1, 0.12);
      g.color('blue').box(X, Y - 0.95, 0.16, 1, 0.75, 0.1);
      g.color('white').box(X, Y - 0.75, 0.24, 0.8, 0.3, 0.1);
    }
  },
  railgander: {
    boots: 'orange',
    hand: 'white',
    v: [62, 69, 66, 62],
    body(g, belt) {
      g.color('raillav').cyl(0, 0.3, 0, 0.8, 0.74, 0.2, 14);
      g.color('gold').cyl(0, 1.24, 0, 0.56, 0.48, 0.1, 12);
      for (let i = 0; i < 5; i++)
        g.color('white').ball(
          Math.cos(0.6 + i * 0.5) * 0.5,
          1.18 - Math.sin((i / 4) * Math.PI) * 0.1,
          Math.sin(0.6 + i * 0.5) * 0.5,
          0.08,
          6
        );
    },
    head(g) {
      inside(g, [T3(0, 0.4, 0.5), RX(1.5)], () => g.color('orange').cyl(0, 0, 0, 0.22, 0.08, 0.62, 8));
      g.color('steel').box(-0.2, 0.7, 0.52, 0.24, 0.05, 0.08).box(0.2, 0.7, 0.52, 0.24, 0.05, 0.08);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.78, 0, 1, 0.96, 0.09, 16).cyl(0, 0.87, 0, 0.6, 0.52, 0.4, 14);
      g.color('raillav').cyl(0, 0.87, 0, 0.63, 0.62, 0.16, 14);
      inside(g, [T3(0.45, 1, -0.1), RZ(-0.5), RX(-0.4)], () => g.color('white').cyl(0, 0, 0, 0.16, 0.02, 1.2, 6));
      g.color('red').ball(0.45, 1.02, 0.2, 0.14, 8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('railwood').box(X, Y - 0.7, 0.1, 0.28, 0.55, 0.75);
      g.color('gold')
        .box(X, Y - 0.2, 0.1, 0.08, 0.16, 0.3)
        .box(X + 0.15, Y - 0.5, 0.1, 0.03, 0.12, 0.14);
    }
  }
});
