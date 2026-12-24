/* ===== The Long Drain: the job at the bottom of the Down Pipe. This file is the level and its rules, and nothing is drawn here =====
   One letter is a square of 2 by 2 studs. The game goes forward in fixed small steps of 1/120 second, so it runs and jumps the same on a slow machine.
   # brick   = grate, solid from above only   ~ water   o nut   O big nut, worth five   L leak   r rusty   C checkpoint   S start
   1 to 9 signs   V valve, G the geyser it opens (first V with first G, and so on)   ^ steam vent   J plunger   D duck   m pallet that moves   d drip from the ceiling
   P pipe that goes somewhere, Q where it comes out (the letter is its left half)   F flagpole */
const PLUMBCELL = 2,
  PLUMBDT = 1 / 120;
const PLUMBSEC = [
  {
    th: 'cellar',
    up: 0,
    rows: [
      '############################',
      '#...........................',
      '#...........................',
      '#...........................',
      '#...........................',
      '#.................o.o.......',
      '#.................===.......',
      '#........o.o.o..............',
      '#.............===.......o...',
      '#.S..1.....r..........##.r.o',
      '############################',
      '############################',
      '############################'
    ]
  },
  {
    th: 'main',
    up: 0,
    rows: [
      '################################',
      '................................',
      '................................',
      '................................',
      '................................',
      '..................ooo...........',
      '......o.................L.......',
      '.....o.o.....===................',
      '.......................===......',
      '.o.o......2................r..o.',
      '#####...######.......###########',
      '#####~~~######~~m~~~~###########',
      '################################'
    ]
  },
  {
    th: 'main',
    up: 0,
    rows: [
      '############################',
      '............................',
      '...............ooo..........',
      '...............oOo..........',
      '............................',
      '..............#####.........',
      '..............#####.........',
      '..............#####..o.o....',
      '..............#####..===....',
      '..3..V.....G..#####.L....C..',
      '############################',
      '############################',
      '############################'
    ]
  },
  {
    th: 'pond',
    up: 0,
    rows: [
      '########################################',
      '........................................',
      '...................OL...................',
      '..................====..................',
      '........................................',
      '........................................',
      '......o.o...o.o.........o.o...o.o.......',
      '........................................',
      '........................................',
      '..4..............................o.o.r..',
      '####..............#J##............######',
      '####~~~~D~~~~~D~~~####~~~~D~~~~~D~######',
      '########################################'
    ]
  },
  {
    th: 'boiler',
    up: 0,
    rows: [
      '############################################',
      '..................d.........................',
      '..........................ooo...............',
      '............................................',
      '.........................=====..............',
      '.................................L..........',
      '..................o.o...........===.........',
      '..................===.......................',
      '........==........................o.o.......',
      '.5..^..####..^..r.........####.6.....^..P...',
      '############################################',
      '############################################',
      '############################################'
    ]
  },
  {
    th: 'shaft',
    up: 0,
    rows: [
      '#...............',
      '#...............',
      '#...............',
      '#...............',
      '#...............',
      '#...............',
      '#...............',
      '#........oo.....',
      '#.......====...#',
      '#...o..........#',
      '#.===..........#',
      '#.......o......#',
      '#.....===......#',
      '#...o..........#',
      '#.===..........#',
      '#.......o......#',
      '#.....===......#',
      '#...o..........#',
      '#.===..........#',
      '........o......#',
      '......===......#',
      '..C..........m.#',
      '################',
      '################',
      '################'
    ]
  },
  {
    th: 'snow',
    up: 14,
    rows: [
      '............................................',
      '............................................',
      '.....................OL.....................',
      '...................=====....................',
      '............................................',
      '..............ooo...........................',
      '..............===..............o.o..........',
      '........................................o...',
      '...............................===.....===..',
      'C.7...r.......................r........r....',
      '##############......#J##...#################',
      '##############~~m~~~####~~~#################',
      '############################################'
    ]
  },
  {
    th: 'snow',
    up: 14,
    rows: [
      '............................',
      '............................',
      '............................',
      '............o...............',
      '............................',
      '............o...............',
      '............................',
      '............................',
      '............................',
      '.8.C...V....G......F........',
      '############################',
      '############################',
      '############################'
    ]
  },
  {
    th: 'socks',
    up: 0,
    room: 1,
    rows: [
      '##########################',
      '#........................#',
      '#........................#',
      '#......ooooo..ooooo......#',
      '#......=====..=====......#',
      '#........................#',
      '#..ooo................L..#',
      '#..===......OO......===..#',
      '#...........==...........#',
      '#..9..................P..#',
      '##########################',
      '##########################',
      '##########################'
    ]
  }
];
// what the letters can't say: how each pallet moves [across, up, seconds for there and back], how high each geyser goes
const PLUMBMOVE = [
    [7, 0, 5],
    [0, 25.4, 9],
    [4.9, 0, 4.6]
  ],
  PLUMBGEY = [15, 17.5];
const PLUMBSIGN = [
  '',
  'THE LONG DRAIN. Six leaks to fix, nuts to bring back, one flag to raise. Jump again in the air to go higher.',
  'Pallets carry water pipes and, today, you. Wait for it. It always comes back.',
  'A valve. Touch the red wheel and the water comes up through the floor. Stand in it. It is a lift with opinions.',
  'Bath ducks. They float, but not for ever with somebody on their back. Keep hopping.',
  'Boiler room. The steam comes in puffs: count to two, then go. It is hot, but it only takes your nuts and your dignity.',
  'Some pipes go somewhere. Stand on the end of the next one and press Down.',
  'Fresh air! The way to the flag is over the pond. The plunger is the wrong way up on purpose.',
  'Last valve, then the flagpole. The higher you catch the rope, the bigger the bonus.',
  'Glug’s sock store. Every sock that ever vanished, filed by colour. Help yourself to the nuts. Leave the socks. The pipe at the far end goes back up.'
];
const plumbMap = (() => {
  let M;
  return () => {
    if (M) return M;
    const C = PLUMBCELL,
      L = {
        cells: new Map(),
        nuts: [],
        leaks: [],
        rust: [],
        checks: [],
        signs: [],
        valves: [],
        geys: [],
        vents: [],
        springs: [],
        ducks: [],
        pallets: [],
        drips: [],
        pipes: [],
        outs: [],
        secs: [],
        flag: null,
        start: null
      };
    let x0 = 0;
    const key = (x, y) => x * 1000 + y + 400;
    L.at = (x, y) => L.cells.get(key(x, y)) || 0;
    L.set = (x, y, v) => L.cells.set(key(x, y), v);
    for (const s of PLUMBSEC) {
      const w = s.rows[0].length,
        n = s.rows.length;
      if (s.room) x0 += 40;
      s.rows.forEach((r, i) => {
        if (r.length !== w) throw new Error(`plumb: row ${i} of ${s.th} is ${r.length} wide, not ${w}`);
        const cy = s.up - 3 + n - 1 - i;
        for (let j = 0; j < w; j++) {
          const c = r[j],
            cx = x0 + j,
            X = (cx + 0.5) * C,
            Y = cy * C; // X: its middle, Y: its floor
          if (c === '#') L.set(cx, cy, 1);
          else if (c === '=') L.set(cx, cy, 2);
          else if (c === '~' || c === 'D' || (c === 'm' && r[j - 1] === '~')) L.set(cx, cy, 3);
          if (c === 'o' || c === 'O') L.nuts.push({ x: X, y: Y + 1, big: c === 'O' });
          else if (c === 'L') L.leaks.push({ x: X, y: Y + 1.6 });
          else if (c === 'r') L.rust.push({ x: X, y: Y });
          else if (c === 'C') L.checks.push({ x: X, y: Y });
          else if (c === 'S') L.start = { x: X, y: Y };
          else if (c >= '1' && c <= '9') L.signs.push({ x: X, y: Y, n: +c });
          else if (c === 'V') L.valves.push({ x: X, y: Y + 1.9 });
          else if (c === 'G') L.geys.push({ x: X, y: Y, h: PLUMBGEY[L.geys.length] });
          else if (c === '^') L.vents.push({ x: X, y: Y, ph: L.vents.length * 1.1 });
          else if (c === 'J') L.springs.push({ x: X, y: Y });
          else if (c === 'D') L.ducks.push({ x: X, y: Y + 1.6 });
          else if (c === 'm') {
            const [a, b, T] = PLUMBMOVE[L.pallets.length];
            L.pallets.push({ x: X, y: r[j - 1] === '~' ? Y + 3.5 : Y, a, b, T, w: 4 });
          } else if (c === 'd') L.drips.push({ x: X, y: Y + 2, ph: L.drips.length * 0.7 });
          else if (c === 'P' || c === 'Q') {
            for (const q of [0, 1]) L.set(cx + q, cy, 1);
            L.pipes.push({ x: (cx + 1) * C, y: Y + C, cx, cy, room: !!s.room });
          } else if (c === 'F') L.flag = { x: X, y: Y, h: 17 };
        }
      });
      L.secs.push({ ...s, x0: x0 * C, x1: (x0 + w) * C, g: s.up * C, y0: (s.up - 3) * C, y1: (s.up - 3 + n) * C, cx: x0, w, n });
      x0 += w;
    }
    // the two pipes: into the sock store at its left end, and out of it into the shaft
    const [a, b] = L.pipes,
      room = L.secs.find(s => s.room),
      shaft = L.secs.find(s => s.th === 'shaft');
    a.to = { x: room.x0 + 4, y: room.g, room: 1 };
    b.to = { x: shaft.x0 + 9, y: shaft.g, room: 0 };
    L.end = L.secs.filter(s => !s.room).pop().x1;
    L.room = room;
    L.total = L.nuts.reduce((n, q) => n + (q.big ? 5 : 1), 0);
    return (M = L);
  };
})();
/* ---- the state of one job, all plain numbers ---- */
const PLUMBP = { hw: 0.52, h: 2.5, run: 10.4, up: 31.5, up2: 27, g: 75, fall: 88, most: 29, coyote: 0.1, buffer: 0.14 };
const plumbNew = () => {
  const L = plumbMap();
  return {
    t: 0,
    clock: 0,
    mode: 'run',
    mt: 0,
    room: 0,
    p: {
      x: L.start.x,
      y: L.start.y + 5,
      vx: 0,
      vy: 0,
      face: 1,
      on: null,
      air: 1,
      coy: 0,
      buf: 0,
      jumps: 1,
      cut: false,
      inv: 0,
      px: L.start.x,
      py: L.start.y + 5
    },
    safe: { x: L.start.x, y: L.start.y, room: 0 },
    held: false,
    bal: 0,
    nuts: 0,
    got: L.nuts.map(() => 0),
    leaks: L.leaks.map(() => 0),
    checks: L.checks.map(() => 0),
    signs: L.signs.map(() => 0),
    rust: L.rust.map((r, i) => ({ x: r.x, x0: r.x, y: r.y, d: i % 2 ? 1 : -1, s: 0, t: 0 })),
    ducks: L.ducks.map(d => ({ y: d.y, v: 0, on: 0 })),
    valves: L.valves.map(() => -1),
    geys: L.geys.map(() => 0),
    spr: L.springs.map(() => -9),
    pal: L.pallets.map(p => ({ x: p.x, y: p.y })),
    splash: 0,
    knocks: 0,
    shiny: 0,
    flag: 0,
    grab: 0,
    bub: null,
    score: 0,
    ev: []
  };
};
const plumbPal = (p, t) => {
  const k = 0.5 - 0.5 * Math.cos((t / p.T) * 6.2832);
  return [p.x + p.a * k, p.y + p.b * k];
};
const plumbVent = (v, t) => {
  const q = (t + v.ph) % 3.3;
  return q < 1.9 ? 0 : q < 2.3 ? 0.25 : 1;
}; // 0 off, .25 a warning hiss, 1 on
const plumbDripY = (d, t) => {
  const q = (t + d.ph) % 2.6;
  return q < 0.8 ? d.y - 0.5 : d.y - 0.5 - 24 * (q - 0.8) ** 2;
};
/* one step. I: { x: -1 to 1, jump: held, press: just pressed, down } */
function plumbStep(S, I) {
  const L = plumbMap(),
    D = PLUMBDT,
    p = S.p,
    K = PLUMBP,
    C = PLUMBCELL;
  S.t += D;
  S.mt += D;
  p.px = p.x;
  p.py = p.y;
  const ev = (...a) => S.ev.push(a),
    solid = (x, y) => L.at(Math.floor(x / C), Math.floor(y / C)) === 1;
  // everything that moves by the clock
  L.pallets.forEach((q, i) => {
    const [x, y] = plumbPal(q, S.t),
      o = S.pal[i];
    if (p.on === 'p' + i) {
      p.x += x - o.x;
      p.y = y;
    }
    o.x = x;
    o.y = y;
  });
  L.ducks.forEach((q, i) => {
    const d = S.ducks[i],
      on = p.on === 'd' + i;
    d.on = on ? d.on + D : Math.max(0, d.on - D * 1.5);
    const goal = q.y - (on ? 0.25 + Math.max(0, d.on - 0.5) * 1.9 : 0) + Math.sin(S.t * 1.8 + i * 2) * 0.1;
    d.v += ((goal - d.y) * 60 - d.v * 9) * D;
    const y = d.y;
    d.y += d.v * D;
    if (on) p.y += d.y - y;
  });
  L.geys.forEach((q, i) => {
    const v = S.valves[i],
      open = v >= 0 && S.t - v < 7;
    S.geys[i] = open ? Math.min(q.h, S.geys[i] + 15 * D) : Math.max(0, S.geys[i] - 9 * D);
    if (v >= 0 && !open) {
      S.valves[i] = -1;
      ev('shut', q.x, q.y);
    }
    if (p.on === 'g' + i) {
      if (S.geys[i] > 0.4) p.y = q.y + S.geys[i];
      else p.on = null;
    }
  });
  for (const r of S.rust) {
    if (r.s) {
      r.t += D;
      if (r.t > 2.2) continue;
    }
    const v = r.s ? 0 : 2.5;
    if (!v || Math.abs(r.x - p.x) > 60) continue;
    const x = r.x + r.d * v * D,
      e = x + r.d * 0.85;
    if (solid(e, r.y + 0.5) || !solid(e, r.y - 0.5) || (Math.abs(x - r.x0) > 9 && (x - r.x0) * r.d > 0)) r.d *= -1;
    else r.x = x;
  }
  if (S.mode === 'done') return;
  if (S.mode === 'bubble') {
    const b = S.bub,
      k = Math.min(1, S.mt / b.d),
      e = k * k * (3 - 2 * k);
    p.x = b.x + (S.safe.x - b.x) * e;
    p.y = b.y + (S.safe.y + 0.6 - b.y) * e + Math.sin(k * Math.PI) * b.up;
    p.vx = p.vy = 0;
    if (k >= 1) {
      S.mode = 'run';
      p.y = S.safe.y;
      p.inv = 1;
      p.on = 'f';
      p.air = p.jumps = 0;
      ev('pop', p.x, p.y);
    }
    return;
  }
  if (S.mode === 'pipe') {
    const q = S.pipe;
    if (S.mt < 0.45) p.y = q.y0 - (S.mt / 0.45) * 3;
    else {
      if (!q.gone) {
        q.gone = true;
        S.room = q.to.room;
        p.x = p.px = q.to.x;
        p.y = p.py = q.to.y + 6.5;
        p.vx = 0;
        p.vy = -2;
        S.safe = { x: q.to.x, y: q.to.y, room: S.room };
      }
      if (S.mt > 0.6) {
        S.mode = 'run';
        p.on = null;
        p.jumps = 1;
        p.air = 0.2;
      }
    }
    return;
  }
  if (S.mode === 'flag') {
    const f = L.flag,
      d = 0.7 + S.grab * 0.075,
      k = Math.min(1, S.mt / d),
      e = k * k * (3 - 2 * k);
    p.x = f.x - 0.62;
    p.face = 1;
    p.y = f.y + S.grab * (1 - e);
    S.flag = Math.max(S.flag, e);
    if (Math.floor(e * 9) !== Math.floor((S.was || 0) * 9)) ev('click', p.x, p.y, e);
    S.was = e;
    if (k >= 1 && S.mt > d + 0.35) {
      S.mode = 'done';
      S.mt = 0;
      plumbScore(S);
      p.x = f.x + 1.8;
      p.y = f.y;
      p.on = 'f';
      ev('done', p.x, p.y);
    }
    return;
  }
  S.clock += D;
  p.inv = Math.max(0, p.inv - D);
  // running
  const ground = p.on !== null,
    ix = Math.abs(I.x) < 0.2 ? 0 : clamp(I.x * 1.35, -1, 1),
    hurt = p.inv > 1.25,
    want = ix * K.run,
    rate = hurt ? 0 : ground ? (ix && Math.sign(ix) === Math.sign(p.vx || ix) ? 62 : 95) : ix ? 52 : 22;
  p.vx += clamp(want - p.vx, -rate * D, rate * D);
  if (ix) p.face = Math.sign(ix);
  // jumping: a press just before landing counts, and so does one just after the edge
  p.buf = I.press ? K.buffer : Math.max(0, p.buf - D);
  p.coy = ground ? K.coyote : Math.max(0, p.coy - D);
  if (p.buf > 0 && !hurt) {
    if (p.coy > 0) {
      p.vy = K.up;
      p.on = null;
      p.coy = p.buf = 0;
      p.jumps = 1;
      p.cut = false;
      ev('jump', p.x, p.y);
    } else if (p.jumps < 2 && I.press) {
      p.vy = K.up2;
      p.buf = 0;
      p.jumps = 2;
      p.cut = false;
      ev('jump2', p.x, p.y);
    }
  }
  if (!p.on) {
    const up = p.vy > 0;
    if (up && !I.jump && !p.spring) p.cut = true;
    let g = up ? K.g * (p.cut ? 2.5 : 1) : K.fall;
    if (Math.abs(p.vy) < 3.4 && I.jump) g *= 0.55;
    p.vy = Math.max(-K.most, p.vy - g * D);
    if (p.vy <= 0) p.spring = false;
    p.air += D;
  }
  // in a geyser, below its top: up you go
  L.geys.forEach((q, i) => {
    const h = S.geys[i];
    if (h > 1 && Math.abs(p.x - q.x) < 1.15 && p.y < q.y + h - 0.35 && p.y > q.y - 1) {
      p.vy = Math.max(p.vy, Math.min(17, p.vy + 260 * D));
      p.on = null;
      p.jumps = 1;
      p.spring = true;
    }
  });
  // sideways, against brick. A foot that is almost on the ledge gets there
  {
    const x = p.x + p.vx * D,
      s = Math.sign(p.vx),
      e = x + s * K.hw;
    let hit = false;
    if (s)
      for (const y of [p.y + 0.02, p.y + 0.8, p.y + 1.6, p.y + K.h - 0.05])
        if (solid(e, y)) {
          hit = true;
          break;
        }
    if (hit) {
      const top = (Math.floor((p.y + 0.02) / C) + 1) * C,
        low = top - p.y;
      if (
        p.vy <= 6 &&
        low > 0 &&
        low < 0.62 &&
        !solid(e, top + 0.1) &&
        !solid(e, top + 1.2) &&
        !solid(e, top + K.h) &&
        !solid(p.x, top + K.h)
      ) {
        p.y = top;
        p.x = x;
        if (p.vy < 0) p.vy = 0;
      } else {
        p.x = s > 0 ? Math.floor(e / C) * C - K.hw - 0.001 : (Math.floor(e / C) + 1) * C + K.hw + 0.001;
        p.vx = 0;
      }
    } else p.x = x;
  }
  // up and down
  const y0 = p.y,
    was = p.on;
  if (p.vy > 0) {
    const y = p.y + p.vy * D,
      head = y + K.h,
      a = solid(p.x - K.hw + 0.04, head),
      b = solid(p.x + K.hw - 0.04, head);
    if (a || b) {
      const cell = Math.floor((a ? p.x - K.hw : p.x + K.hw) / C),
        edge = a ? (cell + 1) * C : cell * C,
        need = a ? edge + K.hw - p.x : p.x + K.hw - edge;
      if (a !== b && need < 0.5 && !solid(a ? p.x + need + K.hw : p.x - need - K.hw, p.y + 1)) {
        p.x += a ? need + 0.002 : -need - 0.002;
        p.y = y;
      } else {
        p.vy = 0;
        p.y = Math.floor(head / C) * C - K.h - 0.001;
        ev('bonk', p.x, p.y + K.h);
      }
    } else p.y = y;
    p.on = null;
  } else {
    const y = p.on ? p.y - 0.02 : p.y + p.vy * D;
    let f = -1e9,
      on = null;
    const fl = (h, n) => {
      if (h > f) {
        f = h;
        on = n;
      }
    };
    for (const q of [-K.hw + 0.06, 0, K.hw - 0.06]) {
      const cx = Math.floor((p.x + q) / C),
        cy = Math.floor((y - 0.001) / C),
        c = L.at(cx, cy),
        top = (cy + 1) * C;
      if (((c === 1 && y0 >= top - 0.3) || (c === 2 && y0 >= top - 0.06)) && y <= top) fl(top, 'f');
    }
    S.pal.forEach((o, i) => {
      if (Math.abs(p.x - o.x) < 2 + K.hw && y0 >= o.y - 0.22 && y <= o.y + 0.001) fl(o.y, 'p' + i);
    });
    S.ducks.forEach((d, i) => {
      const t = d.y + 1;
      if (Math.abs(p.x - L.ducks[i].x) < 1.35 + K.hw && y0 >= t - 0.35 && y <= t + 0.001) fl(t, 'd' + i);
    });
    L.geys.forEach((q, i) => {
      const t = q.y + S.geys[i];
      if (S.geys[i] > 1 && Math.abs(p.x - q.x) < 1.2 && y0 >= t - 0.5 && y <= t + 0.001) fl(t, 'g' + i);
    });
    if (on) {
      if (!was) {
        if (p.vy < -14) ev('land', p.x, f, on);
        p.jumps = 0;
      }
      p.y = f;
      p.on = on;
      p.vy = 0;
      p.air = 0;
    } else {
      p.y = y;
      if (was) {
        p.on = null;
        p.vy = Math.min(p.vy, 0);
        p.jumps = Math.max(p.jumps, 0);
        p.air = 0;
      }
    }
    if (!p.on && p.jumps === 0 && p.coy <= 0) p.jumps = 1;
  }
  // plungers
  L.springs.forEach((q, i) => {
    const t = q.y + 2.15;
    if (p.vy <= 0 && Math.abs(p.x - q.x) < 1.35 && y0 >= t - 0.4 && p.y <= t + 0.02) {
      p.y = t;
      p.vy = 47;
      p.on = null;
      p.jumps = 1;
      p.air = 0.1;
      p.cut = false;
      p.spring = true;
      S.spr[i] = S.t;
      ev('boing', q.x, t);
    }
  });
  // where a splash puts him back: the last piece of real floor, a step in from its edge
  if (
    p.on === 'f' &&
    solid(p.x - 1.3, p.y - 0.5) &&
    solid(p.x + 1.3, p.y - 0.5) &&
    !solid(p.x - 1.2, p.y + 0.5) &&
    !solid(p.x + 1.2, p.y + 0.5) &&
    !L.vents.some(v => Math.abs(v.x - p.x) < 2 && Math.abs(v.y - p.y) < 5) &&
    !S.rust.some(r => !r.s && Math.abs(r.x - p.x) < 4)
  )
    S.safe = { x: p.x, y: p.y, room: S.room };
  const cx = Math.floor(p.x / C),
    wy = Math.floor((p.y + 0.2) / C);
  if ((L.at(cx, wy) === 3 && p.y < (wy + 1) * C - 1.1) || p.y < -20) {
    S.splash++;
    S.mode = 'bubble';
    S.mt = 0;
    const d = Math.hypot(S.safe.x - p.x, S.safe.y - p.y);
    S.bub = { x: p.x, y: p.y, d: 0.75 + d / 26, up: 2.5 + d * 0.1 };
    p.on = null;
    ev('splash', p.x, p.y);
    return;
  }
  // things to touch
  const mid = p.y + 1.25,
    by = (x, y, r) => Math.abs(p.x - x) < r + K.hw && Math.abs(mid - y) < r + 1.25;
  L.nuts.forEach((n, i) => {
    if (!S.got[i] && by(n.x, n.y, n.big ? 0.9 : 0.55)) {
      S.got[i] = 1;
      S.nuts += n.big ? 5 : 1;
      ev(n.big ? 'big' : 'nut', n.x, n.y);
    }
  });
  L.leaks.forEach((q, i) => {
    if (!S.leaks[i] && by(q.x, q.y, 0.75)) {
      S.leaks[i] = 1;
      ev(
        'leak',
        q.x,
        q.y,
        S.leaks.reduce((a, b) => a + b, 0)
      );
    }
  });
  L.valves.forEach((q, i) => {
    if (S.valves[i] < 0 && S.geys[i] <= 0 && by(q.x, q.y, 0.6)) {
      S.valves[i] = S.t;
      ev('valve', q.x, q.y);
    }
  });
  L.checks.forEach((q, i) => {
    if (!S.checks[i] && Math.abs(p.x - q.x) < 1.3 && Math.abs(p.y - q.y) < 5) {
      S.checks[i] = 1;
      ev('check', q.x, q.y);
    }
  });
  L.signs.forEach((q, i) => {
    const n = Math.abs(p.x - q.x) < 2.2 && Math.abs(p.y - q.y) < 3;
    if (n && !S.signs[i]) ev('sign', q.x, q.y, q.n);
    S.signs[i] = n ? 1 : S.signs[i] && Math.abs(p.x - q.x) < 6 ? 1 : 0;
  });
  for (const r of S.rust)
    if (!r.s && Math.abs(p.x - r.x) < 0.82 + K.hw && p.y < r.y + 1.45 && p.y + K.h > r.y) {
      if (p.vy < 0 && y0 > r.y + 0.55) {
        r.s = 1;
        r.t = 0;
        S.shiny++;
        p.vy = I.jump ? 28 : 20;
        p.on = null;
        p.jumps = 1;
        p.cut = false;
        p.spring = !I.jump;
        p.y = Math.max(p.y, r.y + 1.45);
        ev('shine', r.x, r.y);
      } else plumbKnock(S, p.x < r.x ? -1 : 1);
    }
  L.vents.forEach(v => {
    if (plumbVent(v, S.t) === 1 && Math.abs(p.x - v.x) < 0.55 + K.hw && p.y < v.y + 4.6 && p.y > v.y - 1)
      plumbKnock(S, p.x < v.x ? -1 : 1);
  });
  L.drips.forEach(d => {
    const y = plumbDripY(d, S.t);
    if (Math.abs(p.x - d.x) < 0.4 + K.hw && y > p.y && y < p.y + K.h) plumbKnock(S, p.x < d.x ? -1 : 1);
  });
  L.pipes.forEach(q => {
    if (I.down && p.on === 'f' && Math.abs(p.x - q.x) < 1.6 && Math.abs(p.y - q.y) < 0.1) {
      S.mode = 'pipe';
      S.mt = 0;
      S.pipe = { y0: p.y, to: q.to };
      p.x = q.x;
      p.vx = 0;
      ev('pipe', p.x, p.y);
    }
  });
  if (!S.room && p.x > L.flag.x - 0.62 && S.mode === 'run') {
    S.mode = 'flag';
    S.mt = 0;
    S.was = 0;
    S.grab = clamp(p.y - L.flag.y, 0, L.flag.h - 2.5);
    p.on = null;
    p.vx = p.vy = 0;
    ev('flag', p.x, p.y, S.grab);
  }
}
function plumbKnock(S, d) {
  const p = S.p;
  if (p.inv > 0) return;
  S.knocks++;
  const n = Math.min(5, S.nuts);
  S.nuts -= n;
  p.inv = 1.7;
  p.vx = d * 9;
  p.vy = 17;
  p.on = null;
  p.jumps = 1;
  p.cut = false;
  p.spring = true;
  S.ev.push(['ouch', p.x, p.y + 1, n]);
}
// the job sheet
function plumbScore(S) {
  const L = plumbMap(),
    fixed = S.leaks.reduce((a, b) => a + b, 0),
    high = Math.round((S.grab / (L.flag.h - 2.5)) * 10),
    quick = Math.max(0, Math.round((180 - S.clock) / 5) * 10);
  S.rows = [
    ['Nuts brought back', `${S.nuts} of ${L.total}`, S.nuts * 10],
    ['Leaks fixed', `${fixed} of ${L.leaks.length}`, fixed * 200],
    ['Rusties polished', `${S.shiny} of ${S.rust.length}`, S.shiny * 50],
    ['Caught the rope at', `${high} of 10`, high * 30],
    ['Time', plumbTime(S.clock), quick]
  ];
  S.score = S.rows.reduce((a, r) => a + r[2], 0);
  S.stamps = [fixed === L.leaks.length, S.nuts >= Math.round(L.total * 0.8), high >= 9];
}
const plumbTime = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
