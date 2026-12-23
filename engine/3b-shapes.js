/* ===== more shapes, for the two towers ===== */
Object.assign(TURN, {
  win: 2,
  trim: 4,
  rail: 4,
  padq: 4,
  sofa: 4,
  wall: 4,
  desk: 4,
  chair: 4,
  weight: 2,
  fin: 4,
  block: 2,
  arrow: 4,
  merlon: 4,
  step: 4,
  books: 4,
  banner: 4
});
const PANE = '#a5d8ff';
Object.assign(SHAPE, {
  // the city
  win(g, w, h = 3.6) {
    const c = g.col,
      a = w / 2;
    g.box(0, 0, 0, w, 0.3, 0.7)
      .box(0, h - 0.3, 0, w, 0.3, 0.7)
      .box(-a + 0.15, 0.3, 0, 0.3, h - 0.6, 0.7)
      .box(a - 0.15, 0.3, 0, 0.3, h - 0.6, 0.7);
    if (w >= 4) for (let x = -a + 2; x < a - 0.5; x += 2) g.box(x, 0.3, 0, 0.16, h - 0.6, 0.5);
    g.color(PANE).box(0, 0.3, 0, w - 0.6, h - 0.6, 0.16);
    g.edge = [1, 1, 1];
    for (let x = -a + 0.6; x < a - 1; x += 2)
      for (const z of [-0.09, 0.09]) {
        g.line([x, 0.7, z], [x + 0.8, h - 0.8, z]);
      }
    g.edge = null;
    g.col = c;
  },
  pil(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.98, 4.8, 1.98);
    g.edge = dark(c);
    for (const s of [-1, 1])
      for (const x of [-0.4, 0.4]) {
        g.line([x, 0.2, s], [x, 4.6, s]);
        g.line([s, 0.2, x], [s, 4.6, x]);
      }
    g.edge = null;
    g.studs(2, 2, 4.8);
  },
  gdoor(g, s) {
    const c = g.col;
    g.box(0, 0, 0, 1.96, 0.3, 0.3)
      .box(0, 4.1, 0, 1.96, 0.3, 0.3)
      .box(-0.86, 0.3, 0, 0.22, 3.8, 0.3)
      .box(0.86, 0.3, 0, 0.22, 3.8, 0.3);
    g.color(PANE).box(0, 0.3, 0, 1.5, 3.8, 0.12);
    g.color('gold').box(-s * 0.7, 1.6, 0, 0.12, 1.1, 0.5);
    g.col = c;
  },
  trim(g, w) {
    g.box(0, 0, 0.14, w, 0.4, 0.26);
  },
  rail(g, w) {
    const n = w / 2;
    for (let i = 0; i <= n; i++) g.box(-w / 2 + 0.1 + (i * (w - 0.2)) / n, 0, 0, 0.16, 1.3, 0.16);
    g.box(0, 1.3, 0, w, 0.16, 0.26).box(0, 0.6, 0, w, 0.1, 0.1);
  },
  lamp(g) {
    g.cyl(0, 0, 0, 0.5, 0.34, 0.5, 8);
    g.cyl(0, 0.5, 0, 0.16, 0.12, 4.5, 6);
  },
  lamphead(g) {
    const c = g.col;
    g.ball(0, 0.42, 0, 0.46, 10);
    g.color('navy').cyl(0, 0.8, 0, 0.5, 0.1, 0.3, 8);
    g.col = c;
  },
  treetop(g) {
    g.ball(0, 1.5, 0, 1.75, 10).ball(0.9, 0.9, 0.5, 1.1, 8).ball(-0.9, 1, -0.3, 1.15, 8).ball(-0.1, 2.7, 0.1, 1.1, 8);
  },
  hydrant(g) {
    g.cyl(0, 0, 0, 0.5, 0.45, 0.2, 8).cyl(0, 0.2, 0, 0.34, 0.34, 1, 8).ball(0, 1.25, 0, 0.36, 8);
    for (const s of [-1, 1]) g.box(s * 0.4, 0.7, 0, 0.3, 0.26, 0.26);
  },
  postbox(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.55, 0.55, 2, 12).cyl(0, 2, 0, 0.66, 0.5, 0.3, 12);
    g.color('black').box(0, 1.5, 0.5, 0.6, 0.12, 0.14);
    g.color('white').box(0, 0.8, 0.5, 0.5, 0.5, 0.1);
    g.col = c;
  },
  seat(g) {
    const c = g.col;
    for (let i = 0; i < 3; i++) g.box(0, 0.8, -0.4 + i * 0.36, 3.2, 0.12, 0.28);
    for (let i = 0; i < 2; i++) g.box(0, 1.2 + i * 0.4, -0.62, 3.2, 0.28, 0.12);
    g.color('black').box(-1.3, 0, -0.1, 0.2, 0.8, 0.9).box(1.3, 0, -0.1, 0.2, 0.8, 0.9);
    g.col = c;
  },
  padq(g) {
    const c = g.col,
      V = [[-3, 0, -3]],
      N = 6;
    for (let i = 0; i <= N; i++) {
      const a = ((i / N) * Math.PI) / 2;
      V.push([-3 + Math.sin(a) * 6, 0, -3 + Math.cos(a) * 6]);
    }
    const n = V.length,
      T = V.map(v => [v[0], 0.4, v[2]]),
      F = [[...T.keys()].map(i => i + n), [...V.keys()].reverse()];
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      F.push([i, j, j + n, i + n]);
    }
    g.solid([...V, ...T], F);
    g.color('gold');
    for (let i = 0; i < 5; i++) {
      const a = (((i + 0.5) / 5) * Math.PI) / 2;
      inside(g, [T3(-3 + Math.sin(a) * 5, 0.4, -3 + Math.cos(a) * 5), RY(a)], () => g.box(0, 0, 0, 0.8, 0.03, 0.3));
    }
    g.col = c;
  },
  padlight(g) {
    const c = g.col;
    g.color('black').cyl(0, 0, 0, 0.4, 0.3, 0.3, 8);
    g.col = c;
    g.ball(0, 0.4, 0, 0.28, 8);
  },
  sock(g) {
    const c = g.col;
    for (let i = 0; i < 4; i++) {
      g.color(i % 2 ? 'white' : 'orange');
      inside(g, [RZ(-Math.PI / 2)], () => g.cyl(0, 0.15 + i * 0.6, 0, 0.5 - i * 0.08, 0.42 - i * 0.08, 0.6, 8));
    }
    g.col = c;
  },
  cart(g) {
    const c = g.col;
    g.box(0, 0.4, 0, 1.6, 0.3, 2.6);
    inside(g, [T3(0, 1.4, 0), RX(Math.PI / 2)], () => g.cyl(0, -1.1, 0, 0.7, 0.7, 2.2, 12));
    g.color('black');
    for (const x of [-0.8, 0.8])
      for (const z of [-0.8, 0.8]) inside(g, [T3(x, 0.4, z), RZ(Math.PI / 2)], () => g.cyl(0, -0.1, 0, 0.4, 0.4, 0.2, 10));
    g.color('white').box(0, 1.3, 1.12, 0.6, 0.6, 0.1);
    g.col = c;
  },
  desk(g) {
    const c = g.col;
    g.box(0, 0, 0, 3.6, 1.5, 1.2);
    g.color('blue').box(0, 1.5, 0.1, 3.9, 0.2, 1.5);
    g.color('gold').box(0, 0.5, 0.62, 1, 0.5, 0.06);
    g.col = c;
  },
  monitor(g) {
    const c = g.col;
    g.box(0, 0, 0, 0.5, 0.3, 0.3).box(0, 0.3, 0, 1.3, 0.9, 0.14);
    g.color(PANE).box(0, 0.4, 0.08, 1.1, 0.7, 0.04);
    g.col = c;
  },
  sofa(g) {
    const c = g.col;
    g.box(0, 0, 0, 3.4, 0.8, 1.4)
      .box(0, 0.8, -0.5, 3.4, 0.9, 0.4)
      .box(-1.55, 0.8, 0.1, 0.3, 0.5, 1)
      .box(1.55, 0.8, 0.1, 0.3, 0.5, 1);
    g.color('cream').box(-0.6, 0.8, 0.1, 0.8, 0.4, 0.3);
    g.col = c;
  },
  plant(g) {
    const c = g.col;
    g.color('orange').cyl(0, 0, 0, 0.4, 0.6, 0.8, 10);
    g.col = c;
    for (let i = 0; i < 6; i++) inside(g, [T3(0, 0.7, 0), RY(i * 1.05), RX(0.5)], () => g.cyl(0, 0, 0, 0.22, 0.02, 1.8, 5));
  },
  liftpad(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.4, 1.4, 0.2, 18);
    g.color('navy').cyl(0, 0.2, 0, 1.15, 1.15, 0.04, 18);
    g.color('white');
    for (const y of [-0.25, 0.35])
      for (const s of [-1, 1]) inside(g, [T3(s * 0.28, 0.24, y), RY(-s * 0.8)], () => g.box(0, 0, 0, 0.75, 0.03, 0.18));
    g.col = c;
  },
  bench(g) {
    const c = g.col;
    g.box(0, 1.3, 0, 3.6, 0.2, 1.6);
    for (const x of [-1.6, 1.6]) for (const z of [-0.6, 0.6]) g.box(x, 0, z, 0.2, 1.3, 0.2);
    g.color('red').box(-1, 1.5, 0, 0.8, 0.4, 0.5);
    g.color('gold').cyl(0.1, 1.5, 0.1, 0.3, 0.3, 0.5, 8);
    g.color('teal').ball(1.1, 1.8, 0, 0.34, 8);
    g.col = c;
  },
  armbase(g) {
    g.cyl(0, 0, 0, 0.8, 0.6, 0.7, 12).ball(0, 0.8, 0, 0.42, 8);
  },
  armmid(g) {
    inside(g, [T3(0, 0.1, 0), RX(0.35)], () => g.box(0, 0, 0, 0.4, 1.9, 0.5));
    g.ball(0, 1.95, 0.7, 0.36, 8);
  },
  armgrip(g) {
    inside(g, [T3(0, 0.1, -0.3), RX(1.7)], () => g.box(0, 0, 0, 0.32, 1.4, 0.36));
    const c = g.col;
    g.color('steel');
    for (const s of [-1, 1]) g.box(s * 0.22, -0.75, 1.05, 0.12, 0.7, 0.3);
    g.col = c;
  },
  tank(g) {
    const c = g.col;
    g.color('steel').cyl(0, 0, 0, 0.95, 0.95, 0.5, 14).cyl(0, 3.3, 0, 0.95, 0.8, 0.4, 14);
    g.col = c;
    g.cyl(0, 0.5, 0, 0.8, 0.8, 2.8, 14);
    g.edge = [1, 1, 1];
    for (const [a, y] of [
      [0.4, 1.2],
      [1.2, 2],
      [2.4, 1.6],
      [3.6, 2.6],
      [5, 1.4]
    ])
      for (let i = 0; i < 6; i++) {
        const p = q => [
          Math.cos(a) * 0.81 - Math.sin(a) * Math.cos(q) * 0.14,
          y + Math.sin(q) * 0.14,
          Math.sin(a) * 0.81 + Math.cos(a) * Math.cos(q) * 0.14
        ];
        g.line(p(i * 1.05), p(i * 1.05 + 1.05));
      }
    g.edge = null;
  },
  wall(g) {
    const c = g.col;
    g.box(0, 0, 0, 3.8, 0.4, 0.5).box(0, 0.4, 0, 4, 2.9, 0.3);
    g.color(PANE).box(0, 0.6, 0.16, 3.6, 2.5, 0.05);
    g.color('red').ball(-0.8, 1.7, 0.22, 0.16, 6);
    g.color('navy');
    for (const [x, h] of [
      [-0.2, 0.8],
      [0.4, 1.4],
      [1, 1.1],
      [1.5, 0.6]
    ])
      g.box(x, 0.7, 0.2, 0.4, h, 0.05);
    g.col = c;
  },
  climb(g) {
    const c = g.col;
    g.box(0, 0, 0, 5, 4.2, 0.7);
    ['red', 'blue', 'green', 'gold', 'red', 'orange', 'blue', 'green', 'gold', 'red', 'blue'].forEach((k, i) => {
      g.color(k).ball(-2 + ((i * 1.7) % 4), 0.5 + i * 0.33, 0.4, 0.24, 6);
    });
    g.col = c;
  },
  bagp(g) {
    const c = g.col;
    g.color('black').cyl(0, 0, 0, 0.8, 0.8, 0.2, 10).cyl(0, 0.2, 0, 0.1, 0.1, 1, 6);
    g.col = c;
    g.cyl(0, 1, 0, 0.6, 0.6, 2.2, 12);
    g.color('white').cyl(0, 2.6, 0, 0.62, 0.62, 0.3, 12);
    g.col = c;
  },
  weight(g) {
    const c = g.col;
    inside(g, [T3(0, 0.55, 0), RZ(Math.PI / 2)], () => {
      g.color('steel').cyl(0, -1.3, 0, 0.1, 0.1, 2.6, 6);
      g.col = c;
      for (const y of [-1.3, -0.95, 0.7, 1.05]) g.cyl(0, y, 0, 0.55, 0.55, 0.25, 12);
    });
    g.col = c;
  },
  mill(g) {
    const c = g.col;
    g.box(0, 0, 0, 1.6, 0.4, 3);
    g.color('black').box(0, 0.4, 0.1, 1.2, 0.05, 2.6);
    g.col = c;
    g.box(-0.7, 0.4, -1.3, 0.14, 1.9, 0.14).box(0.7, 0.4, -1.3, 0.14, 1.9, 0.14).box(0, 2.2, -1.25, 1.6, 0.5, 0.3);
    g.color('lime').box(0, 2.3, -1.09, 0.8, 0.3, 0.05);
    g.col = c;
  },
  holo(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.9, 0.5, 1, 12).cyl(0, 1, 0, 1.6, 1.8, 0.3, 18);
    g.color(PANE).cyl(0, 1.3, 0, 1.4, 1.4, 0.06, 18);
    g.col = c;
  },
  globe(g) {
    const c = g.col;
    for (const [x, z, h, w] of [
      [0, 0, 1.5, 0.4],
      [0.55, 0.2, 0.9, 0.34],
      [-0.5, 0.3, 1.1, 0.3],
      [0.2, -0.6, 0.7, 0.36],
      [-0.45, -0.45, 0.8, 0.3],
      [0.7, -0.4, 0.5, 0.3]
    ])
      g.box(x, 0, z, w, h, w);
    g.color('gold').ball(0, 1.6, 0, 0.12, 6);
    g.col = c;
  },
  chair(g) {
    const c = g.col;
    g.color('black').cyl(0, 0, 0, 0.5, 0.12, 0.5, 8);
    g.col = c;
    g.box(0, 0.5, 0, 1, 0.25, 1).box(0, 0.75, -0.42, 1, 1.3, 0.2);
  },
  spire(g) {
    const c = g.col;
    g.solid(
      [
        [-0.5, 0, -0.5],
        [0.5, 0, -0.5],
        [0.5, 0, 0.5],
        [-0.5, 0, 0.5],
        [-0.3, 4, -0.3],
        [0.3, 4, -0.3],
        [0.3, 4, 0.3],
        [-0.3, 4, 0.3]
      ],
      SIX
    );
    g.cyl(0, 4, 0, 0.22, 0.03, 3, 6);
    g.color('gold').box(0, 1, 0, 1, 0.16, 1).box(0, 2.6, 0, 0.84, 0.16, 0.84);
    g.col = c;
  },
  case(g, k) {
    const c = g.col;
    g.box(0, 0, 0, 1.6, 1.3, 1.6);
    g.color('gold').box(0, 1.3, 0, 1.7, 0.12, 1.7);
    if (k === 0) {
      g.cyl(0, 1.8, 0, 0.4, 0.4, 0.2, 12);
      for (let i = 0; i < 6; i++) inside(g, [RY(i * 1.047)], () => g.box(0.45, 1.8, 0, 0.2, 0.2, 0.2));
    } else if (k === 1) g.color('white').ball(0, 1.95, 0, 0.46, 10);
    else {
      g.color('cream').box(0, 1.6, 0, 0.9, 0.16, 0.7).box(0, 2, 0, 0.9, 0.16, 0.7);
      g.color('green').box(0, 1.76, 0, 1, 0.1, 0.8);
      g.color('red').box(0, 1.86, 0, 0.94, 0.14, 0.74);
    }
    g.edge = [1, 1, 1];
    const a = 0.74,
      h = 1.42,
      t = 3;
    for (const [x, z, X, Z] of [
      [-a, -a, a, -a],
      [a, -a, a, a],
      [a, a, -a, a],
      [-a, a, -a, -a]
    ]) {
      g.line([x, h, z], [x, t, z]);
      g.line([x, t, z], [X, t, Z]);
    }
    g.edge = null;
    g.col = c;
  },
  suit(g, k) {
    const c = g.col;
    g.color('black').cyl(0, 0, 0, 0.7, 0.6, 0.2, 12).cyl(0, 0.2, 0, 0.08, 0.08, 2.4, 6);
    g.col = c;
    g.cyl(0, 0.9, 0, 0.7, 0.45, 1.3, 14);
    g.color(k ? 'gold' : 'white')
      .box(0, 1.5, 0.5, 0.4, 0.4, 0.12)
      .cyl(0, 1.2, 0, 0.66, 0.62, 0.18, 14);
    g.col = c;
    g.ball(0, 2.75, 0, 0.5, 12);
    g.color('black').box(0, 2.66, 0.36, 0.7, 0.2, 0.24);
    g.col = c;
    for (const s of [-1, 1]) inside(g, [T3(s * 0.45, 2, 0), RZ(-s * 2.5)], () => g.cyl(0, 0, 0, 0.18, 0.15, 0.75, 8));
  },
  fin(g) {
    g.solid(
      [
        [-0.16, 0, -0.5],
        [0.16, 0, -0.5],
        [0.16, 0, 0.6],
        [-0.16, 0, 0.6],
        [-0.1, 2.6, -0.5],
        [0.1, 2.6, -0.5],
        [0.1, 1.4, 0.1],
        [-0.1, 1.4, 0.1]
      ],
      SIX
    );
  },
  beacon(g) {
    const c = g.col;
    g.color('steel').cyl(0, 0, 0, 1, 0.8, 0.4, 12);
    g.color('#ffe27a').cyl(0, 0.4, 0, 0.7, 0.7, 1.6, 12);
    g.color('steel');
    for (let i = 0; i < 4; i++)
      g.box(Math.cos(i * 1.571 + 0.785) * 0.75, 0.4, Math.sin(i * 1.571 + 0.785) * 0.75, 0.16, 1.6, 0.16);
    g.cyl(0, 2, 0, 0.85, 0.85, 0.4, 12);
    g.col = c;
  },
  // our own emblem: a six-pointed snow star
  star(g, k = 1) {
    const V = [],
      N = 12;
    for (const z of [-0.12, 0.12])
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + Math.PI / 2,
          r = (i % 2 ? 0.42 : 0.95) * k;
        V.push(k < 1 ? [Math.cos(a) * r, z * 0.6 + 0.07, Math.sin(a) * r] : [Math.cos(a) * r, 0.72 + Math.sin(a) * r, z]);
      }
    const F = [];
    V.push(k < 1 ? [0, 0, 0] : [0, 0.72, -0.2], k < 1 ? [0, 0.22, 0] : [0, 0.72, 0.2]);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      F.push([i, j, j + N, i + N], [2 * N + 1, i + N, j + N], [2 * N, j, i]);
    }
    g.solid(V, F);
  },
  mast(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.3, 0.12, 1.6, 8).cyl(0, 1.6, 0, 0.1, 0.04, 1.5, 6);
    g.color('red').ball(0, 3.1, 0, 0.16, 6);
    g.box(0, 0.8, 0, 1.4, 0.1, 0.1).box(0, 1.3, 0, 0.1, 0.1, 1);
    g.col = c;
  },
  spot(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.5, 0.4, 0.4, 10).cyl(0, 0.4, 0, 0.12, 0.12, 0.6, 6);
    inside(g, [T3(0, 1.3, 0), RX(1.05)], () => {
      g.cyl(0, -0.5, 0, 0.4, 0.6, 1, 12);
      g.color('#ffe27a').cyl(0, 0.5, 0, 0.52, 0.52, 0.06, 12);
    });
    g.col = c;
  },
  nose(g) {
    g.solid(
      [
        [-1.1, 0, 0],
        [1.1, 0, 0],
        [0.2, 0.35, 3],
        [-0.2, 0.35, 3],
        [-1.3, 0.9, 0],
        [1.3, 0.9, 0],
        [0.2, 0.6, 3],
        [-0.2, 0.6, 3]
      ],
      SIX
    );
  },
  canopy(g) {
    inside(g, [T3(0, 0.1, 0), new THREE.Matrix4().makeScale(0.8, 0.8, 1.5)], () => g.ball(0, 0, 0, 1, 12));
  },
  jwing(g, s) {
    g.solid(
      [
        [0, 0, -1.8],
        [s * 4, 0.1, -2.6],
        [s * 4, 0.1, -1.2],
        [0, 0, 2],
        [0, 0.35, -1.8],
        [s * 4, 0.3, -2.6],
        [s * 4, 0.3, -1.2],
        [0, 0.35, 2]
      ],
      s > 0 ? SIX : flip(SIX)
    );
  },
  jtip(g, s) {
    g.solid(
      [
        [-0.12, -0.2, -1],
        [0.12, -0.2, -1],
        [0.12, -0.2, 0.5],
        [-0.12, -0.2, 0.5],
        [-0.12, 1, -1.3],
        [0.12, 1, -1.3],
        [0.12, 1, -0.6],
        [-0.12, 1, -0.6]
      ],
      SIX
    );
  },
  jfin(g, s) {
    g.solid(
      [
        [-0.12, 0, -1],
        [0.12, 0, -1],
        [0.12, 0, 0.9],
        [-0.12, 0, 0.9],
        [s * 0.6 - 0.08, 1.9, -1.4],
        [s * 0.6 + 0.08, 1.9, -1.4],
        [s * 0.6 + 0.08, 1.9, -0.5],
        [s * 0.6 - 0.08, 1.9, -0.5]
      ],
      SIX
    );
  },
  engine(g) {
    const c = g.col;
    inside(g, [RX(Math.PI / 2)], () => {
      g.cyl(0, -1.4, 0, 0.6, 0.7, 2.8, 12);
      g.color('black').cyl(0, 1.4, 0, 0.5, 0.5, 0.04, 12);
      g.col = c;
    });
  },
  nozzle(g) {
    inside(g, [RX(-Math.PI / 2)], () => {
      g.cyl(0, 0, 0, 0.5, 0.66, 0.6, 12);
      g.color('#ffe27a').cyl(0, 0.6, 0, 0.4, 0.4, 0.03, 12);
    });
    g.col = hex(COL.orange);
  },
  wheel(g) {
    const c = g.col;
    g.color('steel').box(0, 0.4, 0, 0.2, 0.9, 0.2);
    g.col = c;
    inside(g, [T3(0, 0.4, 0), RZ(Math.PI / 2)], () => g.cyl(0, -0.2, 0, 0.4, 0.4, 0.4, 10));
  },
  // the dark keep
  lava(g, w, d) {
    const c = g.col;
    g.box(0, 0, 0, w, 0.3, d);
    g.noEdge = true;
    g.color('#ffc531');
    for (const [x, z, r] of [
      [-1, -0.8, 0.55],
      [0.9, 0.5, 0.7],
      [-0.4, 1.2, 0.35],
      [1.3, -1.3, 0.3]
    ])
      g.cyl(x, 0.3, z, r, r * 0.8, 0.05, 8);
    g.noEdge = false;
    g.col = c;
  },
  crag(g, k = 1) {
    g.solid(
      [
        [-1.2, 0, -1],
        [1, 0, -1.2],
        [1.3, 0, 0.8],
        [-0.9, 0, 1.2],
        [-0.4, 2.6 * k, -0.3],
        [0.3, 3.2 * k, -0.4],
        [0.4, 2.4 * k, 0.3],
        [-0.3, 2 * k, 0.4]
      ],
      SIX
    );
  },
  block(g, w) {
    const c = g.col,
      a = w / 2;
    g.box(0, 0, 0, w, 2.4, 1.98);
    g.edge = dark(c);
    for (const s of [-1, 1]) {
      const z = s * 1.005;
      g.line([-a + 0.1, 1.2, z], [a - 0.1, 1.2, z]);
      for (let x = -a + 1; x < a; x += 2) {
        g.line([x, 0.06, z], [x, 1.2, z]);
        if (x + 1 < a - 0.1) g.line([x + 1, 1.2, z], [x + 1, 2.34, z]);
      }
    }
    g.edge = null;
    g.studs(w, 2, 2.4);
  },
  arrow(g) {
    const c = g.col;
    g.box(-1.25, 0, 0, 1.5, 2.4, 1.98).box(1.25, 0, 0, 1.5, 2.4, 1.98).box(0, 0, 0, 1, 0.5, 1.98).box(0, 1.9, 0, 1, 0.5, 1.98);
    g.color('glow').box(0, 0.5, -0.4, 0.98, 1.4, 0.3);
    g.col = c;
    g.box(0, 0.5, 0.4, 0.18, 1.4, 0.18);
    g.studs(4, 2, 2.4);
  },
  merlon(g, w) {
    g.box(0, 0, 0, w, 0.4, 0.98);
    const n = Math.max(1, Math.round(w / 2));
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n,
        V = [
          [x - 0.5, 0.4, -0.3],
          [x + 0.5, 0.4, -0.3],
          [x + 0.5, 0.4, 0.45],
          [x - 0.5, 0.4, 0.45],
          [x - 0.32, 1.7, 0],
          [x + 0.32, 1.7, 0],
          [x + 0.32, 1.4, 0.4],
          [x - 0.32, 1.4, 0.4]
        ];
      g.solid(V, SIX);
    }
  },
  step(g, w, d = 1) {
    g.box(0, 0, 0, w, 0.5, d);
    g.edge = dark(g.col);
    g.line([-w / 2, 0.51, d / 2 - 0.15], [w / 2, 0.51, d / 2 - 0.15]);
    g.edge = null;
  },
  gpost(g) {
    const c = g.col;
    g.box(0, 0, 0, 1, 4.8, 1.98);
    g.color('red').box(0, 3.4, 1, 0.5, 0.5, 0.1);
    g.color('gold').box(0, 0.4, 1, 0.6, 2.4, 0.06);
    g.col = c;
  },
  port(g) {
    for (let i = 0; i < 3; i++) {
      g.box(-0.5 + i * 0.5, 0.3, 0, 0.18, 4.4, 0.18);
      g.cyl(-0.5 + i * 0.5, 0, 0, 0.02, 0.12, 0.3, 4);
    }
    for (let i = 0; i < 4; i++) g.box(0, 0.8 + i * 1.1, 0, 1.46, 0.16, 0.24);
  },
  deadtree(g) {
    g.cyl(0, 0, 0, 0.55, 0.3, 2.6, 7);
    inside(g, [T3(0, 2.4, 0), RZ(0.5)], () => g.cyl(0, 0, 0, 0.28, 0.1, 1.8, 6));
    inside(g, [T3(0, 2.2, 0), RZ(-0.8)], () => g.cyl(0, 0, 0, 0.24, 0.06, 1.9, 6));
    inside(g, [T3(0, 1.6, 0), RX(0.9)], () => g.cyl(0, 0, 0, 0.18, 0.05, 1.4, 5));
  },
  lantern(g) {
    const c = g.col;
    g.color('black').box(0, 0.9, 0, 0.06, 0.4, 0.06).box(0, 0.7, 0, 0.6, 0.12, 0.6).box(0, 0, 0, 0.6, 0.1, 0.6);
    g.col = c;
    g.box(0, 0.1, 0, 0.44, 0.6, 0.44);
  },
  cauldron(g) {
    const c = g.col;
    g.ball(0, 0.95, 0, 0.95, 12, 0.85);
    g.cyl(0, 1.5, 0, 0.85, 1, 0.3, 14);
    for (let i = 0; i < 3; i++) g.cyl(Math.cos(i * 2.1) * 0.55, 0, Math.sin(i * 2.1) * 0.55, 0.1, 0.16, 0.4, 6);
    g.color('lime').cyl(0, 1.72, 0, 0.82, 0.82, 0.06, 14).ball(0.3, 1.82, 0.2, 0.2, 6).ball(-0.3, 1.8, -0.1, 0.14, 6);
    g.col = c;
  },
  barrel(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.55, 0.7, 0.8, 12).cyl(0, 0.8, 0, 0.7, 0.55, 0.8, 12);
    g.color('black').cyl(0, 0.3, 0, 0.66, 0.69, 0.12, 12).cyl(0, 1.2, 0, 0.69, 0.66, 0.12, 12);
    g.col = c;
  },
  signpost(g) {
    const c = g.col;
    g.box(0, 0, 0, 0.24, 3, 0.24);
    g.color('cream').box(0.3, 2.1, 0.16, 1.9, 0.5, 0.12).box(-0.3, 1.4, 0.16, 1.7, 0.5, 0.12);
    g.edge = [0.3, 0.2, 0.1];
    g.line([-0.4, 2.36, 0.23], [1, 2.36, 0.23]);
    g.line([-1, 1.66, 0.23], [0.3, 1.66, 0.23]);
    g.edge = null;
    g.col = c;
  },
  throne(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 0.4, 2.4).box(0, 0.4, 0, 2, 0.8, 1.6);
    g.color('red').box(0, 1.2, 0.05, 1.5, 0.16, 1.4);
    g.col = c;
    g.box(-0.95, 1.2, 0.1, 0.3, 0.6, 1.4).box(0.95, 1.2, 0.1, 0.3, 0.6, 1.4);
  },
  throneback(g) {
    g.box(0, 0, 0, 2, 2.6, 0.4);
    for (const [x, h] of [
      [-0.8, 1],
      [-0.4, 1.5],
      [0, 2],
      [0.4, 1.5],
      [0.8, 1]
    ])
      g.cyl(x, 2.6, 0, 0.2, 0.02, h, 4);
  },
  anvil(g) {
    const c = g.col;
    g.color('brown').cyl(0, 0, 0, 0.6, 0.5, 0.7, 8);
    g.col = c;
    g.box(0, 0.7, 0, 0.7, 0.3, 0.5).box(0, 1, 0, 1.5, 0.4, 0.6);
    inside(g, [T3(0.7, 1.22, 0), RZ(-Math.PI / 2)], () => g.cyl(0, 0, 0, 0.2, 0.02, 0.6, 6));
  },
  forge(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.4, 1.4, 1.8);
    g.color('glow').box(0, 1.4, 0.1, 1.7, 0.08, 1.2);
    g.col = c;
    g.box(-1, 1.4, -0.1, 0.4, 1.8, 1.6).box(1, 1.4, -0.1, 0.4, 1.8, 1.6).box(0, 3.2, -0.1, 2.4, 0.4, 1.8);
    g.box(0, 3.6, -0.3, 1, 1.6, 1);
  },
  table(g) {
    const c = g.col;
    g.box(0, 1.1, 0, 2.6, 0.2, 1.5);
    for (const x of [-1.1, 1.1]) g.box(x, 0, 0, 0.24, 1.1, 1);
    g.color('gold').cyl(-0.6, 1.3, 0, 0.1, 0.22, 0.4, 8);
    g.color('red').ball(0.5, 1.5, 0.1, 0.24, 6).ball(0.8, 1.45, -0.2, 0.2, 6);
    g.color('cream').box(0, 1.3, -0.3, 0.7, 0.08, 0.5);
    g.col = c;
  },
  stool(g) {
    g.cyl(0, 0.6, 0, 0.5, 0.5, 0.18, 10);
    for (let i = 0; i < 3; i++) g.cyl(Math.cos(i * 2.1) * 0.3, 0, Math.sin(i * 2.1) * 0.3, 0.08, 0.08, 0.6, 5);
  },
  books(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 0.2, 1).box(-1.2, 0.2, 0, 0.2, 3.2, 1).box(1.2, 0.2, 0, 0.2, 3.2, 1).box(0, 0.2, -0.4, 2.4, 3.2, 0.16);
    for (let j = 0; j < 3; j++) {
      g.col = c;
      g.box(0, 1.2 + j * 1.07, 0, 2.3, 0.14, 1);
      let x = -1.05;
      for (let i = 0; x < 0.95; i++) {
        const w = 0.16 + ((i * 7 + j * 5) % 4) * 0.05,
          h = 0.6 + ((i * 3 + j) % 3) * 0.1;
        g.color(['red', 'teal', 'gold', 'purple', 'cream', 'green'][(i + j * 2) % 6]).box(
          x + w / 2,
          0.2 + j * 1.07,
          0.05,
          w,
          h,
          0.6
        );
        x += w + 0.02;
      }
    }
    g.col = c;
  },
  candle(g) {
    const c = g.col;
    g.color('black').cyl(0, 0, 0, 0.4, 0.1, 0.2, 8).cyl(0, 0.2, 0, 0.08, 0.08, 1.4, 6);
    g.col = c;
    g.cyl(0, 1.6, 0, 0.18, 0.16, 0.6, 8);
    g.noEdge = true;
    g.color('#ffb52e').cyl(0, 2.2, 0, 0.12, 0, 0.4, 6);
    g.noEdge = false;
    g.col = c;
  },
  banner(g) {
    const c = g.col;
    g.color('gold').box(0, 3.6, 0, 1.7, 0.12, 0.16);
    g.col = c;
    g.solid(
      [
        [-0.7, 0.7, -0.03],
        [0, 0.1, -0.03],
        [0.7, 0.7, -0.03],
        [0.7, 3.6, -0.03],
        [-0.7, 3.6, -0.03],
        [-0.7, 0.7, 0.05],
        [0, 0.1, 0.05],
        [0.7, 0.7, 0.05],
        [0.7, 3.6, 0.05],
        [-0.7, 3.6, 0.05]
      ],
      [
        [5, 6, 7, 8, 9],
        [4, 3, 2, 1, 0],
        [0, 1, 6, 5],
        [1, 2, 7, 6],
        [2, 3, 8, 7],
        [4, 0, 5, 9],
        [3, 4, 9, 8]
      ]
    );
    g.color('gold');
    for (let i = 0; i < 3; i++) g.cyl(-0.3 + i * 0.3, 1.6 + (i === 1 ? 0.1 : 0), 0.06, 0.16, 0.02, 0.8 + (i === 1 ? 0.4 : 0), 4);
    g.col = c;
  },
  orb(g) {
    const c = g.col;
    g.color('gold').cyl(0, 0, 0, 0.5, 0.2, 0.4, 8).cyl(0, 0.4, 0, 0.1, 0.1, 0.5, 6);
    g.col = c;
    g.ball(0, 1.45, 0, 0.6, 12);
    g.edge = hex('#ffc531');
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832,
        b = ((i + 1) / 16) * 6.2832;
      g.line(
        [Math.cos(a) * 0.7, 1.45 + Math.sin(a) * 0.25, Math.sin(a) * 0.66],
        [Math.cos(b) * 0.7, 1.45 + Math.sin(b) * 0.25, Math.sin(b) * 0.66]
      );
    }
    g.edge = null;
  },
  turret(g, i) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.4 - i * 0.06, 1.34 - i * 0.06, 3.4, 10);
    if (i % 2) {
      g.color('glow').box(0, 1.2, 1.18 - i * 0.05, 0.3, 1, 0.3);
      g.col = c;
    }
    g.edge = dark(c);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.2832,
        b = ((k + 1) / 10) * 6.2832,
        r = 1.39 - i * 0.06;
      g.line([Math.cos(a) * r, 1.7, Math.sin(a) * r], [Math.cos(b) * r, 1.7, Math.sin(b) * r]);
    }
    g.edge = null;
  },
  cone(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1.9, 0.05, 3.6, 10);
    g.color('gold').ball(0, 3.7, 0, 0.2, 6);
    g.col = c;
  },
  tusk(g) {
    for (let i = 0; i < 4; i++) {
      const p = [
          [0, 0],
          [0.35, 1.2],
          [0.35, 2.5],
          [0, 3.7],
          [-0.5, 4.6]
        ],
        r = [0.42, 0.36, 0.3, 0.24, 0.16],
        [a, y] = p[i],
        [b, z] = p[i + 1],
        d = 0.707,
        l = Math.hypot(b - a, z - y);
      const m = new THREE.Matrix4()
        .makeRotationFromQuaternion(
          new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3((b - a) * d, z - y, (b - a) * d).normalize())
        )
        .setPosition(a * d, y, a * d);
      inside(g, [m], () => g.cyl(0, 0, 0, r[i], r[i + 1], l + 0.06, 8));
    }
  },
  bigbowl(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 1, 0.6, 0.7, 12).cyl(0, 0.7, 0, 0.7, 1.7, 1, 14);
    g.color('glow').cyl(0, 1.68, 0, 1.5, 1.5, 0.05, 14);
    g.col = c;
  },
  bigflame(g) {
    g.noEdge = true;
    const c = g.col;
    for (const [x, z, r, h] of [
      [0, 0, 1, 2.6],
      [0.55, 0.2, 0.5, 1.6],
      [-0.5, 0.3, 0.55, 1.8],
      [0, -0.5, 0.5, 1.5]
    ])
      g.cyl(x, 0, z, r, 0, h, 8);
    g.color('#ffe27a').cyl(0.1, 0.02, 0.5, 0.55, 0, 1.6, 8).cyl(-0.2, 0.02, -0.4, 0.5, 0, 1.4, 8);
    g.col = c;
    g.noEdge = false;
  },
  // the dragon
  dlink(g, k, a) {
    inside(g, [RX(a)], () => {
      g.cyl(0, 0, 0, 0.7 * k, 0.95 * k, 0.55, 10);
      g.cyl(0, 0.55, 0, 0.95 * k, 0.7 * k, 0.75, 10);
    });
  },
  dspike(g, k = 1) {
    g.solid(
      [
        [-0.12 * k, 0, -0.45 * k],
        [0.12 * k, 0, -0.45 * k],
        [0.12 * k, 0, 0.45 * k],
        [-0.12 * k, 0, 0.45 * k],
        [0, 1.1 * k, -0.5 * k]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 4],
        [2, 1, 4],
        [1, 0, 4],
        [0, 3, 4]
      ]
    );
  },
  dhead(g) {
    const c = g.col;
    g.solid(
      [
        [-0.8, 0, -0.9],
        [0.8, 0, -0.9],
        [0.45, 0.1, 1.7],
        [-0.45, 0.1, 1.7],
        [-0.65, 1.1, -0.9],
        [0.65, 1.1, -0.9],
        [0.35, 0.6, 1.7],
        [-0.35, 0.6, 1.7]
      ],
      SIX
    );
    g.ball(-0.3, 0.62, 1.55, 0.16, 6).ball(0.3, 0.62, 1.55, 0.16, 6);
    g.color('gold').ball(-0.55, 0.85, 0.2, 0.22, 8).ball(0.55, 0.85, 0.2, 0.22, 8);
    g.color('black').ball(-0.68, 0.88, 0.3, 0.1, 6).ball(0.68, 0.88, 0.3, 0.1, 6);
    g.col = c;
  },
  djaw(g) {
    const c = g.col;
    g.solid(
      [
        [-0.6, 0, -0.7],
        [0.6, 0, -0.7],
        [0.35, 0.15, 1.5],
        [-0.35, 0.15, 1.5],
        [-0.7, 0.35, -0.7],
        [0.7, 0.35, -0.7],
        [0.4, 0.4, 1.5],
        [-0.4, 0.4, 1.5]
      ],
      SIX
    );
    g.color('white');
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.cyl(s * (0.38 - i * 0.02), 0.38, 1.3 - i * 0.5, 0.08, 0.01, 0.28, 4);
    g.col = c;
  },
  horn(g, s) {
    inside(g, [RX(-0.9), RZ(-s * 0.25)], () => {
      g.cyl(0, 0, 0, 0.24, 0.14, 0.9, 7).cyl(0, 0.9, 0, 0.14, 0.02, 0.7, 7);
    });
  },
  dleg(g, s) {
    const c = g.col;
    g.ball(0, 1.5, 0, 0.7, 10);
    g.solid(
      [
        [-0.3, 0.3, -0.2],
        [0.3, 0.3, -0.2],
        [0.3, 0.3, 0.5],
        [-0.3, 0.3, 0.5],
        [-0.35, 1.6, -0.4],
        [0.35, 1.6, -0.4],
        [0.35, 1.6, 0.3],
        [-0.35, 1.6, 0.3]
      ],
      SIX
    );
    g.box(0, 0, 0.3, 0.9, 0.4, 1.2);
    g.color('cream');
    for (let i = -1; i < 2; i++) inside(g, [T3(i * 0.3, 0.12, 0.85), RX(1.4)], () => g.cyl(0, 0, 0, 0.12, 0.01, 0.4, 5));
    g.col = c;
  },
  warm(g, s) {
    inside(g, [RZ(-s * 0.75)], () => g.cyl(0, 0, 0, 0.28, 0.22, 3.2, 8));
    g.ball(s * 2.2, 2.35, 0, 0.32, 8);
    inside(g, [T3(s * 2.2, 2.35, 0), RZ(-s * 0.15)], () => g.cyl(0, 0, 0, 0.2, 0.06, 3.4, 6));
  },
  wskin(g, s) {
    const V = [
        [s * 0.1, 0.1, 0],
        [s * 2.2, 2.35, 0],
        [s * 2.7, 5.6, 0],
        [s * 2.4, 3.6, -2.2],
        [s * 1.8, 2, -3.2],
        [s * 0.9, 0.8, -2.6]
      ],
      n = V.length,
      B = V.map(v => [v[0] - s * 0.06, v[1], v[2]]),
      F = [];
    for (const f of [
      [0, 1, 5],
      [1, 4, 5],
      [1, 3, 4],
      [1, 2, 3]
    ]) {
      F.push(s > 0 ? f : f.slice().reverse());
      F.push((s > 0 ? f.slice().reverse() : f).map(i => i + n));
    }
    g.solid([...V, ...B], F);
  }
});
// how everybody in the two towers is dressed. ears: the elf kind. v: their little tune
const FOLK = {
  zip: {
    boots: 'red',
    hand: 'skin',
    ears: 1,
    v: [84, 88, 91, 96],
    body(g, belt) {
      belt('red', 'white');
      g.color('white').box(0, 1.15, 0.46, 0.5, 0.3, 0.12);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.72, -0.03, 0.63, 14, 0.85);
      g.color('white');
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) g.box(s * (0.68 + i * 0.14), 0.75 + i * 0.16, -0.15 - i * 0.12, 0.3, 0.14, 0.5);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('cream').box(X, Y - 0.1, 0.3, 0.1, 0.5, 0.8);
      g.color('red').ball(X + 0.08, Y + 0.15, 0.3, 0.1, 6);
    }
  },
  socket: {
    boots: 'dark',
    hand: 'teal',
    ears: 1,
    v: [76, 79, 74, 81],
    body(g, belt) {
      g.color('teal').box(0, 0.95, 0.5, 0.34, 0.8, 0.1);
      g.color('gold').box(-0.34, 1, 0.47, 0.16, 0.3, 0.08);
      belt('dark', 'gold');
    },
    hat(g) {
      const c = g.col;
      g.color('orange').cyl(0, 0.76, 0, 0.58, 0.62, 0.2, 12);
      for (let i = 0; i < 9; i++) inside(g, [T3(0, 0.9, 0), RY(i * 0.7), RX(0.55)], () => g.cyl(0, 0, 0, 0.3, 0.02, 0.75, 5));
      g.color('dark').box(0, 0.5, 0.05, 1.24, 0.16, 1.1);
      g.col = c;
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.24, 0.58, 0.5), RX(Math.PI / 2)], () => {
          g.color('gold').cyl(0, 0, 0, 0.24, 0.22, 0.2, 10);
          g.col = c;
          g.cyl(0, 0.2, 0, 0.17, 0.17, 0.04, 10);
        });
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('black').box(X, Y - 0.2, 0.2, 0.3, 0.7, 0.2);
      g.color('red').ball(X, Y + 0.1, 0.34, 0.09, 6);
      g.color('steel').cyl(X, Y + 0.5, 0.2, 0.03, 0.03, 0.6, 4);
    }
  },
  kettle: {
    boots: 'black',
    hand: 'slate',
    v: [55, 62, 67],
    body(g) {
      g.color('red').ball(0, 0.95, 0.5, 0.24, 10);
      g.color('gold').cyl(0, 1.25, 0, 0.6, 0.56, 0.16, 14).cyl(0, 0.45, 0, 0.76, 0.74, 0.16, 14);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.7, 0, 0.72, 0.5, 0.6, 14);
      g.color('red').cyl(0, 1.3, 0, 0.52, 0.3, 0.14, 12).ball(0, 1.55, 0, 0.16, 8);
      g.col = c;
      inside(g, [T3(0.5, 0.85, 0), RZ(-0.9)], () => g.cyl(0, 0, 0, 0.2, 0.12, 0.8, 8));
      for (let i = 0; i < 5; i++) {
        const a = 0.5 + i * 0.55;
        g.box(-0.62 - Math.sin(a) * 0.4, 0.95 - Math.cos(a) * 0.35, 0, 0.18, 0.24, 0.18);
      }
    },
    gear(g, X, Y) {
      g.color('slate').ball(X, Y - 0.15, 0.1, 0.42, 10);
      g.color('gold').cyl(X, Y + 0.1, 0.1, 0.36, 0.3, 0.3, 10);
    }
  },
  bea: {
    boots: 'blue',
    hand: 'white',
    ears: 1,
    v: [91, 86, 83, 79],
    body(g, belt) {
      g.color('white').cyl(0, 0.3, 0, 0.82, 0.78, 0.22, 14).cyl(0, 1.28, 0, 0.62, 0.5, 0.3, 12);
      g.color('blue').box(0, 0.7, 0.58, 0.16, 0.5, 0.06);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.62, -0.12, 0.7, 14);
      g.cyl(0, 0.1, -0.06, 0.66, 0.5, 0.2, 12);
      g.color('blue').box(0, 1.24, 0.1, 0.1, 0.3, 0.1).box(0, 1.34, 0.1, 0.34, 0.1, 0.1);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('white').ball(X, Y + 0.15, 0.2, 0.5, 10);
    }
  },
  bounce: {
    boots: 'gold',
    hand: 'gold',
    v: [60, 67, 72, 79],
    body(g, belt) {
      belt('gold', 'white');
      g.color('white').cyl(0, 1.05, 0, 0.58, 0.52, 0.12, 12);
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.66, 0, 0.66, 14, 0.95);
      g.color('black').box(0, 0.52, 0.5, 0.8, 0.24, 0.24);
      g.color('steel');
      for (let i = 0; i < 4; i++) g.cyl(0, 1.24 + i * 0.2, 0, 0.26, 0.26, 0.08, 10);
      g.color('red').ball(0, 2.1, 0, 0.22, 8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel');
      for (let i = 0; i < 6; i++) g.cyl(X, Y - 0.6 + i * 0.24, 0.12, 0.24, 0.24, 0.1, 10);
      g.color('gold').cyl(X, Y + 0.84, 0.12, 0.3, 0.3, 0.1, 10);
    }
  },
  marble: {
    boots: 'slate',
    hand: 'steel',
    v: [43, 38, 45],
    body(g, belt) {
      g.edge = [1, 1, 1];
      for (const [a, b] of [
        [
          [-0.5, 0.5, 0.5],
          [-0.1, 0.9, 0.56]
        ],
        [
          [-0.1, 0.9, 0.56],
          [0.1, 1.3, 0.48]
        ],
        [
          [0.3, 0.5, 0.62],
          [0.45, 0.8, 0.48]
        ]
      ])
        g.line(a, b);
      g.edge = null;
      belt('blue', 'gold');
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.8, 0, 0.6, 0.62, 0.3, 10);
      for (let i = 0; i < 6; i++)
        inside(g, [RY(i * 1.047), T3(0, 1.1, 0.5)], () => g.box(0, 0, 0, 0.34, 0.3 + (i % 2) * 0.25, 0.24));
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('black');
      inside(g, [T3(X, Y, 0.1), RX(Math.PI / 2)], () => {
        g.cyl(0, -0.9, 0, 0.1, 0.1, 1.8, 6).cyl(0, -1, 0, 0.42, 0.42, 0.36, 10).cyl(0, 0.64, 0, 0.42, 0.42, 0.36, 10);
      });
    }
  },
  grumbler: {
    boots: 'black',
    hand: 'lime',
    v: [50, 49, 48, 47],
    body(g, belt) {
      g.color('black').cyl(0, 0.3, -0.12, 0.86, 0.5, 1.25, 12);
      g.color('purple').box(0, 0.35, 0.5, 0.7, 1, 0.24);
      g.color('gold').ball(0, 0.7, 0.64, 0.08, 6).ball(0, 1, 0.62, 0.08, 6);
    },
    head(g) {
      g.color('black')
        .box(-0.22, 0.76, 0.5, 0.3, 0.08, 0.1)
        .box(0.22, 0.76, 0.5, 0.3, 0.08, 0.1)
        .box(-0.18, 0.36, 0.56, 0.34, 0.09, 0.08)
        .box(0.18, 0.36, 0.56, 0.34, 0.09, 0.08);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.82, 0, 0.95, 0.95, 0.1, 16).cyl(0, 0.92, 0, 0.55, 0.66, 1.3, 14);
      g.color('purple').cyl(0, 0.92, 0, 0.6, 0.6, 0.26, 14);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('slate')
        .ball(X, Y + 1.1, 0.1, 0.42, 8)
        .ball(X + 0.36, Y + 1, 0.1, 0.32, 8)
        .ball(X - 0.34, Y + 1, 0.15, 0.32, 8);
      g.color('blue');
      for (const [a, b] of [
        [-0.2, 0.1],
        [0.1, -0.15],
        [0.35, 0.05]
      ])
        g.cyl(X + a, Y + 0.2 + b, 0.1, 0.07, 0, 0.3, 5);
    }
  },
  cinder: {
    boots: 'black',
    hand: 'black',
    v: [45, 44, 40, 45],
    body(g) {
      g.color('maroon').cyl(0, 0.3, 0, 0.84, 0.8, 0.2, 14);
      g.color('lava').box(0, 0.5, 0.6, 0.14, 0.8, 0.1);
      g.color('black').cyl(0, 1.25, 0, 0.72, 0.5, 0.35, 10);
    },
    head(g) {
      g.color('glow').ball(-0.2, 0.57, 0.52, 0.1, 6).ball(0.2, 0.57, 0.52, 0.1, 6);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, 0, 0.64, 0.62, 0.3, 10);
      for (let i = 0; i < 7; i++)
        inside(g, [RY(i * 0.898), T3(0, 1, 0.54), RX(-0.12)], () => g.cyl(0, 0, 0, 0.15, 0.01, i === 0 ? 1.5 : 0.8, 4));
      g.color('red').ball(0, 0.92, 0.62, 0.12, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('black').cyl(X, 0, 0.1, 0.08, 0.08, 2.8, 6);
      g.color('glow').ball(X, 3, 0.1, 0.32, 8);
      g.color('gold');
      for (let i = 0; i < 3; i++) inside(g, [T3(X, 2.6, 0.1), RY(i * 2.1), RX(0.35)], () => g.cyl(0, 0, 0, 0.06, 0.02, 0.8, 4));
    }
  },
  fern: {
    boots: 'brown',
    hand: 'skin2',
    ears: 1,
    v: [79, 74, 76, 71],
    body(g, belt) {
      belt('brown', 'gold');
      inside(g, [T3(0, 1.05, 0), RZ(0.7)], () => g.color('brown').box(0, -0.55, 0.5, 0.14, 1.1, 0.1));
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.66, -0.14, 0.72, 14);
      g.cyl(0, 0.14, -0.1, 0.74, 0.5, 0.2, 12);
      inside(g, [T3(0, 1.1, -0.4), RX(-0.9)], () => g.cyl(0, 0, 0, 0.4, 0.04, 0.8, 8));
      g.color('red').box(0.5, 1.0, 0.1, 0.06, 0.7, 0.16);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('brown');
      for (let i = 0; i < 6; i++) {
        const a = -1.1 + i * 0.44;
        inside(g, [T3(X, Y + Math.sin(a) * 1.1, 0.1 + Math.cos(a) * 0.7), RX(-a)], () => g.box(0, -0.26, 0, 0.12, 0.54, 0.12));
      }
      g.edge = [1, 1, 1];
      g.line([X, Y - 1, 0.42], [X, Y + 1, 0.42]);
      g.edge = null;
    }
  },
  barley: {
    boots: 'dark',
    hand: 'skin',
    v: [72, 76, 72, 79],
    body(g, belt) {
      g.color('white').box(0, 0.4, 0.52, 0.8, 0.8, 0.2);
      belt('white', 'red');
    },
    head(g) {
      g.color('white').box(0, 0.4, 0.56, 0.5, 0.1, 0.08);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.8, 0, 0.58, 0.62, 0.4, 14);
      for (let i = 0; i < 6; i++) g.ball(Math.cos(i * 1.047) * 0.36, 1.36, Math.sin(i * 1.047) * 0.36, 0.38, 8);
      g.ball(0, 1.5, 0, 0.42, 8);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('tan');
      inside(g, [T3(X, Y, 0.1), RX(0.5)], () => g.cyl(0, -0.7, 0, 0.2, 0.26, 0.8, 8).cyl(0, 0.1, 0, 0.26, 0.16, 0.8, 8));
    }
  },
  flint: {
    boots: 'black',
    hand: 'skin2',
    v: [52, 59, 52],
    body(g, belt) {
      g.color('brown').box(0, 0.35, 0.5, 0.9, 1, 0.24);
      belt('dark', 'steel');
    },
    head(g) {
      g.color('orange').cyl(0, -0.35, 0.2, 0.15, 0.48, 0.65, 8);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, 0, 0.64, 0.58, 0.24, 12);
      g.ball(0, 0.96, 0, 0.56, 12, 0.55);
      g.box(0, 0.8, 0.5, 0.9, 0.4, 0.12);
      g.color('black').box(0, 0.92, 0.57, 0.6, 0.16, 0.04);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('brown').box(X, Y - 0.4, 0.1, 0.16, 1.5, 0.16);
      g.color('steel').box(X, Y + 0.9, 0.1, 0.5, 0.5, 1);
    }
  },
  moth: {
    boots: 'purple',
    hand: 'skin',
    ears: 1,
    v: [83, 82, 78, 82],
    body(g, belt) {
      g.color('cream').cyl(0, 1.2, 0, 0.6, 0.5, 0.3, 12);
      belt('gold', 'purple');
    },
    head(g) {
      g.color('gold');
      for (const s of [-1, 1])
        for (let i = 0; i < 8; i++)
          g.box(s * 0.22 + Math.cos(i * 0.785) * 0.17, 0.54 + Math.sin(i * 0.785) * 0.17, 0.57, 0.07, 0.07, 0.05);
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.74, 0, 0.98, 0.9, 0.12, 14).cyl(0, 0.86, 0, 0.58, 0.1, 1.5, 12);
      g.color('gold').ball(0.1, 1.3, 0.38, 0.1, 6).ball(-0.15, 1.7, 0.22, 0.08, 6);
      g.color('cream').cyl(0, 2.3, 0, 0.1, 0.1, 0.35, 6);
      g.noEdge = true;
      g.color('#ffb52e').cyl(0, 2.65, 0, 0.09, 0, 0.3, 6);
      g.noEdge = false;
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('maroon').box(X, Y - 0.3, 0.35, 0.26, 0.9, 0.7);
      g.color('cream').box(X + 0.04, Y - 0.24, 0.4, 0.2, 0.8, 0.66);
    }
  },
  gristle: {
    boots: 'brown',
    hand: 'goblin',
    v: [57, 54, 60, 53],
    body(g, belt) {
      g.color('white').box(0, 0.4, 0.54, 0.7, 0.7, 0.18);
      belt('brown', 'steel');
    },
    head(g) {
      const c = g.col;
      for (const s of [-1, 1]) inside(g, [T3(s * 0.46, 0.6, 0), RZ(-s * 0.7)], () => g.cyl(0, 0, 0, 0.2, 0.04, 0.6, 5));
      inside(g, [T3(0, 0.46, 0.5), RX(1.4)], () => g.cyl(0, 0, 0, 0.13, 0.06, 0.5, 6));
      g.color('white').cyl(-0.14, 0.24, 0.56, 0.05, 0.01, 0.18, 4).cyl(0.14, 0.24, 0.56, 0.05, 0.01, 0.18, 4);
      g.col = c;
    },
    hat(g) {
      const c = g.col;
      g.cyl(0, 0.78, 0, 0.72, 0.62, 0.7, 14).cyl(0, 0.72, 0, 0.8, 0.8, 0.1, 14);
      g.box(0.95, 0.9, 0, 0.6, 0.1, 0.16);
      g.col = c;
    },
    gear(g, X, Y) {
      g.color('steel').cyl(X, Y - 0.9, 0.1, 0.07, 0.07, 1.8, 6);
      g.ball(X, Y - 1 + 0.05, 0.1, 0.28, 8);
    }
  },
  tansy: {
    boots: 'steel',
    hand: 'steel',
    v: [67, 71, 74, 79],
    body(g, belt) {
      g.color('gold').box(0, 0.4, 0.56, 0.3, 0.9, 0.1).box(0, 0.85, 0.56, 0.7, 0.24, 0.1);
      belt('brown', 'gold');
    },
    hat(g) {
      const c = g.col;
      g.ball(0, 0.6, 0, 0.68, 14, 0.98);
      g.color('black').box(0, 0.5, 0.56, 0.74, 0.1, 0.2).box(0, 0.22, 0.56, 0.08, 0.34, 0.18);
      g.color('pink');
      for (let i = 0; i < 4; i++) g.ball(0, 1.35 + Math.sin(i * 0.7) * 0.3, -0.1 - i * 0.24, 0.24 - i * 0.02, 6);
      g.col = c;
    },
    gear(g, X, Y) {
      const V = [
        [-0.6, 0.7],
        [0.6, 0.7],
        [0.6, -0.1],
        [0, -0.9],
        [-0.6, -0.1]
      ];
      const T = V.map(([a, b]) => [X + a, Y + b, 0.32]),
        B = V.map(([a, b]) => [X + a, Y + b, 0.2]);
      g.color('gold').solid(
        [...T, ...B],
        [
          [0, 4, 3, 2, 1],
          [5, 6, 7, 8, 9],
          [0, 1, 6, 5],
          [1, 2, 7, 6],
          [2, 3, 8, 7],
          [3, 4, 9, 8],
          [4, 0, 5, 9]
        ].map(f => f)
      );
      g.color('red').ball(X, Y + 0.1, 0.34, 0.2, 8);
    }
  }
};
useSet('scorpion');
