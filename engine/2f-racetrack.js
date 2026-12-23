/* ============================================================
   THE COCOA LOOP. A race track of our own: a loop with six bends, a pit garage, a grandstand and three cars.
   48 by 56 studs. The start line is on the right, the garage at the front on the left.
   Groups: 1 and 2 garage doors, 3 Gingersnap, 4 Icicle, 5 the Turnip, 7 the cup
   ============================================================ */
Object.assign(COL, {
  racetar: '#3f4653',
  racegrass: '#58ad5c',
  racerubber: '#20242d',
  raceplum: '#8f3f8a',
  raceleaf: '#4fae4a',
  racepad: '#a9b4c6'
});
// the middle of the track, corner by corner in driving order. Every bend has a radius of 8, and the track is 8 wide
const RACELINE = [
  [18, -22],
  [18, 22],
  [-2, 22],
  [-2, 6],
  [-18, 6],
  [-18, -22]
];
let raceWay = null; // that line as points half a stud apart: { x, z, h (heading) }
const racePath = () => {
  if (raceWay) return raceWay;
  const P = RACELINE,
    n = P.length,
    out = [],
    S = 0.5,
    un = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l];
    };
  for (let i = 0; i < n; i++) {
    const a = P[i],
      b = P[(i + 1) % n],
      c = P[(i + 2) % n],
      [ux, uz, l] = un(a, b),
      [vx, vz] = un(b, c),
      m = Math.round((l - 16) / S);
    for (let k = 0; k < m; k++) out.push({ x: a[0] + ux * (8 + k * S), z: a[1] + uz * (8 + k * S), h: Math.atan2(ux, uz) });
    const ox = b[0] - ux * 8 + vx * 8,
      oz = b[1] - uz * 8 + vz * 8,
      N = 25;
    for (let k = 0; k < N; k++) {
      const t = ((k / N) * Math.PI) / 2,
        s = Math.sin(t),
        q = Math.cos(t);
      out.push({
        x: ox - vx * 8 * q + ux * 8 * s,
        z: oz - vz * 8 * q + uz * 8 * s,
        h: Math.atan2(ux * q + vx * s, uz * q + vz * s)
      });
    }
  }
  return (raceWay = out);
};
const raceOff = (x, z) => {
  let m = 1e9;
  for (const p of racePath()) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < m) m = d;
  }
  return Math.sqrt(m);
};
// no studs under anything thin
const raceFlat = (x, z) =>
  raceOff(x, z) < 4.95 || (x > -23 && x < -9 && z > 15 && z < 27) || (x > -9.2 && x < 2 && z > 16 && z < 26);
// three cars. at: where the drawing puts them. q: which way they point, in quarter turns
const RACECARS = [
  { g: 3, at: [16.1, 0.6, 1.5], q: 0, name: 'Gingersnap', part: 'Gingersnap' },
  { g: 4, at: [19.9, 0.6, -4.5], q: 0, name: 'Icicle', part: 'Icicle' },
  { g: 5, at: [-16, 0.6, 21], q: 1, name: 'The Turnip', part: 'the Turnip' }
];
const raceNow = () => {
  const b = typeof B === 'object' && B.beast;
  return RACECARS[(b && b.raceCar) || 0];
};
SETS.racetrack = {
  id: 'racetrack',
  name: 'The Cocoa Loop',
  short: 'race track',
  sheet: 'Drawing 0060, revision 11',
  figs: {
    racevim: 'Vim',
    raceolive: 'Olive',
    racelug: 'Lug',
    raceflutter: 'Miss Flutter',
    racecrumb: 'Crumb',
    racegasket: 'Dr. Gasket',
    racemorton: 'Morton'
  },
  items: {
    hat: {
      racevim: 'Red helmet',
      raceolive: 'Blue helmet',
      racelug: 'Spare tyre',
      raceflutter: 'Peaked cap',
      racecrumb: 'Bun hat',
      racegasket: 'Traffic cone',
      racemorton: 'Laurel wreath'
    },
    gear: {
      racevim: 'Steering wheel',
      raceolive: 'Lucky horseshoe',
      racelug: 'Wheel brace',
      raceflutter: 'Chequered flag',
      racecrumb: 'Tray of cocoa',
      racegasket: 'Stopwatch',
      racemorton: 'Shell'
    }
  },
  blurb: 'Six bends, three cars, and the champion is a snail.',
  ending:
    'That is a proper circuit, {name}. The cars are fuelled, the lights are green, and somebody has already spilled the cocoa.',
  box: ['#14532d', '#58b86a', '#fff3c4'],
  notes: [
    'A 48 by 56 stud field in four slabs. The mole has been consulted.',
    'Six bends, two pieces each. Five go right and one goes left, to keep you awake.',
    'A pit garage with a drive in and a drive out. They are the same drive.',
    'Everything a mechanic needs, and one thing he will not explain.',
    'The Turnip. Two horsepower, one of them asleep.',
    'Windows, a roof and two doors on long hinges. The lever swings both.',
    'Bricks in three steps. Everybody can see, except behind the tall hat.',
    'Seats, a roof and a tower that keeps score.',
    'A gantry over the start. It has never been hit, and I would like it to stay that way.',
    'Gingersnap. Nineteen parts and a rear wing with ambitions.',
    'Icicle. The same nineteen parts in blue. Ask either driver which is faster, then stand back.',
    'Trees, tyres, cocoa and a podium. The gold cup lifts off. I did not ask why.'
  ],
  bagDone: [
    'Tarmac is down. Do not lick it.',
    'The loop is closed. You could drive round it for ever, and somebody will.',
    'Garage floor and walls. It already smells of oil. I have not brought any oil.',
    'Lug has moved in. He has labelled the spanners. All of them say spanner.',
    'It runs. Nobody is more surprised than the Turnip.',
    'Doors swing, roof holds. Try the lever when you are done.',
    'Three rows. You are getting quick at bricks.',
    'Good seats. Morton has booked the front row, to be near the finish.',
    'Gantry is up. Lights work. Please stop pressing the lights.',
    'One car on the grid. It looks lonely.',
    'Two cars. Now it is a race. One bag left.'
  ],
  print: {
    stuff: ['tarmac grey', 'meadow green', 'signal red'],
    top: 'Chequered flags next. Black, white, black, white. Hypnotic.'
  },
  view: {
    mid: [0, 2.5, 0],
    r: 36,
    low: 5,
    ks: 0.56,
    plan: [0, 1.4, 0],
    planR: 17.5,
    planX: 26,
    box: [0, 1.6, 0],
    boxR: 15.6,
    boxEl: 0.52,
    end: [0, 3, 1],
    endR: 34,
    free: [0, 2, 1],
    freeR: 35,
    inside: [2, 3],
    pageZ: 0,
    printTop: 8,
    heart: 0,
    w: 48,
    front: 28.5,
    high: 11.4,
    highAt: [23, 7],
    tall: '9.5 bricks high',
    shadow: [74, 82, 0, 0.3, 0.32],
    reach: [38, -42, 42],
    look: { 9: 1.5, 10: 1.5 },
    zc: b => (b === 2 || b === 3 || b === 5 ? 21 : 0)
  },
  words: {
    open: ['Open doors', 'Close doors'],
    cap: ['Raise the cup', 'Land the cup'],
    beast: 'Engines',
    start: [1, 0, 1],
    openSnd: 'stone',
    beastSnd: 'jet',
    poke: 'Rev it'
  },
  fly: p =>
    p.t === 'racebase'
      ? [p.x * 0.3, -4, p.z * 0.3]
      : p.g >= 3 && p.g <= 5
        ? [(p.x - RACECARS[p.g - 3].at[0]) * 0.9 + p.x * 0.3, p.y * 1.5 + 3, (p.z - RACECARS[p.g - 3].at[2]) * 0.9 + p.z * 0.3]
        : [p.x * 0.4, p.y * 1.1 + (/^race(str|turn|kerb)$/.test(p.t) ? -1 : 1), p.z * 0.4],
  moves(G, o) {
    G[1].copy(pivot(-9.3, 0, 17, 0, 2.44 * o.open, 0));
    G[2].copy(pivot(-9.3, 0, 25, 0, -2.44 * o.open, 0));
    RACECARS.forEach((c, i) => {
      const w = o.wake,
        h = o.hit,
        [x, y, z] = c.at,
        s = c.q ? [0, -h * 0.16] : [-h * 0.16, 0];
      G[c.g]
        .copy(M4().makeTranslation(0, w * 0.03 * Math.sin(NOW * 31 + i * 2) + h * 0.5, 0))
        .multiply(pivot(x, y, z, s[0], 0, s[1]));
      if (typeof racePark === 'function') racePark(G[c.g], i);
    });
    G[7]
      .copy(M4().makeTranslation(0, o.cap * (2.4 + 0.2 * Math.sin(NOW * 1.5)), 0))
      .multiply(pivot(-6, 0, -9, 0, o.cap * NOW * 1.1, 0));
  },
  // whichever car was touched last is the one free building drags about
  raceCars: RACECARS,
  beast: {
    get groups() {
      return [raceNow().g];
    },
    get at() {
      return raceNow().at;
    },
    get name() {
      return raceNow().name;
    },
    get part() {
      return raceNow().part;
    },
    r: 4.2,
    bite: 'Mind the paint.',
    feet: [
      [0, 0],
      [1.4, 1.9],
      [-1.4, 1.9],
      [1.4, -1.9],
      [-1.4, -1.9]
    ]
  },
  lever: { at: [-13.4, 0.4, 12.4], say: ['Open doors', 'Close doors'] },
  gate: { types: ['racedoor'], at: [-9, 21, 0.4], r: 9, drop: 5.4 },
  cogs: [
    [18, 2.3, -10],
    [-18, 2.3, -8],
    [0, 2.3, -22],
    [-10, 2.3, 6],
    [7, 6, -2],
    [-20.4, 2.3, 21],
    [-16, 7.6, 23],
    [6, 1.9, 13],
    [-6, 5.2, -9],
    [22.6, 1.9, 14],
    [-22.8, 1.9, 1],
    [10.4, 2, -14.6]
  ],
  chat: {
    racevim: [
      'Get in, push up, steer. That is the whole course. I give a certificate.',
      'Brake before the bend, not in it. I read that on the inside of a tyre wall.',
      'I have won every race I have finished. Ask me how many I have finished.'
    ],
    raceolive: [
      'Vim says red cars are faster. Vim has never been in front of me to check.',
      'Slow in, fast out. Go wide, cut across, go wide again. It makes the corner straighter.',
      'My horseshoe is lucky. It fell on Vim.'
    ],
    racelug: [
      'Tyres are black because of soot. They mix it in so the rubber lasts longer. True, that.',
      'If it rattles, tighten it. If it still rattles, it is a feature.',
      'The Turnip runs on turnips. No, I tried cocoa. It fell asleep.'
    ],
    raceflutter: [
      'Chequered flag means finished. Waving it early is my only hobby.',
      'Drive clockwise, please. The other way round is called an argument.',
      'The clock starts when you cross the white squares. So does my heart.'
    ],
    racecrumb: [
      'Cocoa! Hot cocoa! Slightly less hot cocoa for people in fast cars!',
      'I put a lid on everything after bend three. Bend three is why.',
      'One bun is a snack. Two buns are ballast.'
    ],
    racegasket: [
      'A light car turns better. I took out the radio, the carpet and the driver. One of those was a mistake.',
      'Nineteen parts each. I counted them, then I counted what was left on my bench. We do not discuss it.',
      'The wing pushes the car down, not up. It is a plane that has given up.'
    ],
    racemorton: [
      'Reigning champion, eleven years. Everybody else keeps crashing.',
      'I set off for the finish on Tuesday. Do not tell me who won.',
      'Slow is smooth. Smooth is fast. I made that up. It took me all day.'
    ]
  },
  sky: ['#1a5fc0', '#9fd8ff', 0.15],
  beam: [-6, 5, 2.4, -9],
  pieceNames: {
    racebase: 'Field slab',
    racestr: 'Track',
    raceturn: 'Bend',
    racekerb: 'Kerb',
    racegrid: 'Start line',
    raceslot: 'Grid box',
    racepad: 'Garage floor',
    raceapron: 'Driveway',
    racepost: 'Door post',
    racedoor: 'Garage door',
    racesign: 'Garage sign',
    racetools: 'Tool board',
    racetyre: 'Tyre',
    racedrum: 'Oil drum',
    racejack: 'Trolley jack',
    racechest: 'Toolbox',
    raceseat: 'Seats',
    racemast: 'Roof post',
    raceroof: 'Stand roof',
    racepennant: 'Pennant',
    racetruss: 'Truss section',
    racebeam: 'Truss beam',
    racebanner: 'Chequered banner',
    racelight: 'Start light',
    raceflag: 'Chequered flag',
    racetower: 'Tower base',
    racescore: 'Score board',
    raceclock: 'Clock',
    racepod: 'Podium step',
    racecup: 'Gold cup',
    racestall: 'Cocoa stall',
    raceawn: 'Awning',
    racemug: 'Giant mug',
    racebush: 'Bush',
    raceboard: 'Trackside board',
    racefan: 'Snow fan',
    racechas: 'Chassis',
    racewheel: 'Wheel',
    racetail: 'Engine cover',
    raceside: 'Side pod',
    racenose: 'Nose',
    racefront: 'Front wing',
    racewing: 'Rear wing',
    racerest: 'Seat',
    racesteer: 'Steering wheel',
    raceplate: 'Number plate',
    racepipe: 'Exhaust pipe',
    racelamp: 'Headlamp',
    racescreen: 'Windscreen',
    racetub: 'Turnip side',
    racebulb: 'Turnip bulb',
    raceroot: 'Turnip root',
    racetops: 'Turnip leaf',
    racehorn: 'Brass horn',
    treetop: 'Treetop',
    trunk: 'Tree trunk',
    bench: 'Workbench',
    win: 'Window'
  },
  bags() {
    const F = 0.4,
      T = 0.6,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r2 = v => Math.round(v * 1000) / 1000;
    const fig = (who, x, z, y = F) => {
      const c = {
        racevim: ['red', 'skin', 'red'],
        raceolive: ['blue', 'skin2', 'blue'],
        racelug: ['orange', 'skin', 'racerubber'],
        raceflutter: ['white', 'skin2', 'navy'],
        racecrumb: ['pink', 'skin', 'tan'],
        racegasket: ['teal', 'skin2', 'orange'],
        racemorton: ['lime', 'lime', 'green']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // a bend: middle of its ring, and which quarter of it. Two halves and a kerb on the inside
    const spin = (x, z, q) => (q === 0 ? [x, z] : q === 1 ? [z, -x] : q === 2 ? [-x, -z] : [-z, x]);
    const bend = (cx, cz, q) =>
      [0, 1].map(h => {
        const a = ((h + 0.5) * Math.PI) / 4,
          [x, z] = spin(8 * Math.cos(a), 8 * Math.sin(a), q);
        return ['raceturn', [h], 'racetar', r2(cx + x), F, r2(cz + z), q];
      });
    const kerb = (cx, cz, q) => {
      const [x, z] = spin(2.55, 2.55, q);
      return ['racekerb', [], 'red', r2(cx + x), F, r2(cz + z), q];
    };
    // a run of wall pieces laid end to end
    const wall = (t, lens, c, a, fixed, y, along, h) =>
      lens.map((n, i) => {
        const at = a + lens.slice(0, i).reduce((p, q) => p + q, 0) + n / 2;
        return [
          t,
          h ? [n, h] : [n, 1],
          Array.isArray(c) ? c[i % c.length] : c,
          along === 'x' ? at : fixed,
          y,
          along === 'x' ? fixed : at,
          along === 'x' ? 0 : 1
        ];
      });
    // a grid car. Same nineteen parts, two colours
    const racer = (i, c1, c2, no) => {
      const {
          g,
          at: [X, Y, Z]
        } = RACECARS[i],
        P = (t, a, c, x, y, z) => [t, a, c, r2(X + x), r2(Y + y), r2(Z + z), 0, g];
      return [
        {
          say: i
            ? 'Four more tyres. Stand them in the second grid box, in the same order.'
            : 'Four tyres first, standing in the grid box. The back pair is a bit fatter. So is the front bill.',
          parts: [
            ...both(s => P('racewheel', [0.72, 0.6], 'racerubber', s * 1.5, 0, 1.95)),
            ...both(s => P('racewheel', [0.78, 0.75], 'racerubber', s * 1.5, 0, -1.95))
          ]
        },
        {
          say: i
            ? 'Chassis, dropped between the wheels. You have done this before.'
            : 'The chassis drops between the wheels. Two axles, one floor, no cup holder.',
          parts: [P('racechas', [], 'black', 0, 0.3, 0)]
        },
        {
          say: i
            ? 'Seat, then the engine cover behind it.'
            : 'A seat, and the engine cover behind it. Under the cover is a clockwork motor and one very fit hamster. I am joking. There is no hamster.',
          parts: [P('racerest', [], c2, 0, 0.5, -0.95), P('racetail', [], c1, 0, 0.5, -2.1)]
        },
        {
          say: i ? 'Side pods, left and right.' : 'Side pods. They keep the driver in and the scenery out.',
          parts: both(s => P('raceside', [s], c1, s * 0.97, 0.5, 0))
        },
        {
          say: i
            ? 'Nose, front wing, windscreen.'
            : 'The nose, the front wing and a windscreen. Air goes over, under and round, but not in.',
          parts: [
            P('racenose', [], c1, 0, 0.5, 1),
            P('racefront', [], c2, 0, 0.1, 3.1),
            P('racescreen', [], 'glass', 0, 1.3, 1.05)
          ]
        },
        {
          say: i
            ? 'Steering wheel, number two, and two headlamps.'
            : 'Steering wheel, race number and headlamps. The number is one. Olive has written in about it.',
          parts: [
            P('racesteer', [], 'black', 0, 1.25, 0.62),
            P('raceplate', [no], 'white', 0, 1.08, 1.9),
            ...both(s => P('racelamp', [], '#ffe27a', s * 0.78, 0.85, 2.2))
          ]
        },
        {
          say: i
            ? 'Exhausts and the wing. Second car done, and not one part left over. Suspicious.'
            : 'Two exhaust pipes, then the rear wing. It pushes the car onto the road, so the tyres can grip.',
          parts: [...both(s => P('racepipe', [], 'steel', s * 0.5, 0.6, -3.1)), P('racewing', [], c2, 0, 1.5, -2.6)]
        }
      ];
    };
    // the Turnip, parked facing the doors, so everything has a quarter turn
    const U = (t, a, c, x, y, z) => {
      const [X, Y, Z] = RACECARS[2].at,
        [u, v] = spin(x, z, 1);
      return [t, a, c, r2(X + u), r2(Y + y), r2(Z + v), 1, 5];
    };
    const S1 = [4, 4, 4, 2],
      S2 = [2, 4, 4, 4],
      B1 = [4, 4, 2],
      B2 = [2, 4, 4],
      sides = (t, L, c, y, h) => [...wall(t, L, c, -23, 15.5, y, 'x', h), ...wall(t, L, c, -23, 26.5, y, 'x', h)],
      tier = [-8, -4, 0, 4];
    const tree = (x, z) => [
        ['trunk', [0], 'brown', x, F, z],
        ['trunk', [1], 'brown', x + 0.1, F + 1.7, z],
        ['treetop', [], 'raceleaf', x + 0.1, F + 3.2, z]
      ],
      stack = (x, z, n = 2) => row(n, i => ['racetyre', [], ['racerubber', 'white', 'red'][i % 3], x, F + i * 0.7, z]);
    return [
      {
        name: 'the field',
        steps: [
          {
            say: 'Four slabs of field. Everything else sits on these, so push the corners together properly.',
            parts: [-12, 12].flatMap(x =>
              [-14, 14].map(z => ['racebase', [24, 28, Math.sign(x), Math.sign(z)], 'racegrass', x, 0, z])
            )
          },
          {
            say: 'The start straight, seven lengths of tarmac. They run down the right-hand side.',
            parts: row(7, i => ['racestr', [8, 4], 'racetar', 18, F, -12 + i * 4])
          },
          {
            say: 'Five more across the back. A quarter turn each, so the dashes point along the road.',
            parts: row(5, i => ['racestr', [8, 4], 'racetar', -8 + i * 4, F, -22, 1])
          },
          {
            say: 'Three down the left side, and a short one at the front. There are gaps. The gaps are the interesting part.',
            parts: [
              ...row(3, i => ['racestr', [8, 4], 'racetar', -18, F, -12 + i * 4]),
              ['racestr', [8, 4], 'racetar', 8, F, 22, 1]
            ]
          },
          {
            say: 'Vim, racing driver. Ready since breakfast. It was yesterday’s breakfast.',
            parts: fig('racevim', 15.2, -4.4, T)
          }
        ]
      },
      {
        name: 'the bends',
        steps: [
          { say: 'Bend one, at the end of the start straight. Two halves, one curve.', parts: bend(10, 14, 0) },
          { say: 'Bend two turns right again. You will meet it quicker than you expect.', parts: bend(6, 14, 3) },
          { say: 'Bend three goes left. The only one that does. Crumb calls it the cocoa bend.', parts: bend(-10, 14, 1) },
          { say: 'Bend four, back to the right.', parts: bend(-10, -2, 3) },
          { say: 'Five and six, across the back. That closes the loop.', parts: [...bend(-10, -14, 2), ...bend(10, -14, 1)] },
          {
            say: 'Kerbs on the inside of every bend. You may clip them. Everybody clips them.',
            parts: [kerb(10, 14, 0), kerb(6, 14, 3), kerb(-10, 14, 1), kerb(-10, -2, 3), kerb(-10, -14, 2), kerb(10, -14, 1)]
          },
          {
            say: 'The start line, and two grid boxes to park in.',
            parts: [
              ['racegrid', [], 'white', 18, T, 7],
              ['raceslot', [], 'white', 16.1, T, 1.5],
              ['raceslot', [], 'white', 19.9, T, -4.5]
            ]
          },
          {
            say: 'Olive, the other racing driver. She and Vim agree on nothing except lunch.',
            parts: fig('raceolive', 12.8, -12.8)
          }
        ]
      },
      {
        name: 'the pit garage',
        steps: [
          {
            say: 'Garage floor, six pads. Pale ones and dark ones, so you can find a dropped nut.',
            parts: row(3, i =>
              [18.5, 23.5].map((z, j) => ['racepad', [4, 5], (i + j) % 2 ? 'racepad' : 'white', -20 + i * 4, F, z])
            ).flat()
          },
          {
            say: 'A door sill, and the drive out to the track. The curved edge follows the bend.',
            parts: [
              ['racepad', [1, 8], 'gold', -9.5, F, 21],
              ['raceapron', [], 'racepad', -9, F, 21]
            ]
          },
          { say: 'First course, both long walls.', parts: sides('brick', S1, ['red', 'red', 'red', 'white'], F) },
          { say: 'Back wall. These run the other way.', parts: wall('brick', B1, ['white', 'red', 'red'], 16, -22.5, F, 'z') },
          {
            say: 'Second course, starting with a short one, so the joints are staggered.',
            parts: sides('brick', S2, ['white', 'red', 'red', 'red'], F + 1.2)
          },
          {
            say: 'And across the back. That will keep the snow out and Lug in.',
            parts: wall('brick', B2, ['red', 'red', 'white'], 16, -22.5, F + 1.2, 'z')
          }
        ]
      },
      {
        name: 'the workshop',
        steps: [
          {
            say: 'A workbench against the back wall, and a board with every tool in its own outline.',
            parts: [
              ['bench', [], 'steel', -21.1, T, 18.2, 1],
              ['racetools', [], 'tan', -16, T, 16.2]
            ]
          },
          {
            say: 'Two stacks of tyres. Flat ones are easier to stack. I mean lying flat.',
            parts: [
              [-20.9, 24.9],
              [-18.9, 25]
            ].flatMap(([x, z]) => row(3, i => ['racetyre', [], 'racerubber', x, T + i * 0.7, z]))
          },
          {
            say: 'Oil drums, a toolbox and a trolley jack. The jack lifts cars. It does not lift moods, I checked.',
            parts: [
              ['racedrum', [], 'blue', -11.2, T, 25.2],
              ['racedrum', [], 'orange', -12.7, T, 25.3],
              ['racechest', [], 'red', -14.8, T, 25.4],
              ['racejack', [], 'gold', -11, T, 16.8]
            ]
          },
          {
            say: 'Lug, chief mechanic. The spare tyre is his hat. He says it saves a pocket.',
            parts: fig('racelug', -13.1, 17.3, T)
          }
        ]
      },
      {
        name: 'the Turnip',
        steps: [
          {
            say: 'An old car now, for the garage. Four wooden wheels, facing the doors.',
            parts: [
              ...both(s => U('racewheel', [0.72, 0.4], 'brown', s * 1.4, 0, 1.95)),
              ...both(s => U('racewheel', [0.72, 0.4], 'brown', s * 1.4, 0, -1.95))
            ]
          },
          {
            say: 'Chassis between them. Turn it so the short end points at the doors.',
            parts: [U('racechas', [], 'dark', 0, 0.3, 0)]
          },
          {
            say: 'Two purple sides and a seat. The seat is original. So is the biscuit under it.',
            parts: [...both(s => U('racetub', [s], 'raceplum', s * 0.95, 0.5, -0.1)), U('racerest', [], 'cream', 0, 0.5, -0.95)]
          },
          {
            say: 'The bulb goes on the back and the root on the front. It won in 1911. Nobody else turned up.',
            parts: [U('racebulb', [], 'raceplum', 0, 0.5, -2.2), U('raceroot', [], 'cream', 0, 0.5, 1)]
          },
          {
            say: 'Steering wheel, two lamps and a brass horn.',
            parts: [
              U('racesteer', [], 'black', 0, 1.25, 0.62),
              ...both(s => U('racelamp', [], '#ffe27a', s * 0.85, 0.85, 1.75)),
              U('racehorn', [], 'gold', 1.25, 1.2, 0.5)
            ]
          },
          {
            say: 'Three leaves and an exhaust. That is a car. That is also a vegetable. Best not to decide.',
            parts: [
              ...[-1, 0, 1].map(s => U('racetops', [s], 'raceleaf', s * 0.3, 1.95, -2.4)),
              U('racepipe', [], 'steel', -0.5, 0.6, -3.1)
            ]
          }
        ]
      },
      {
        name: 'the garage doors',
        steps: [
          {
            say: 'Two door posts at the front corners. The hinges hang on these.',
            parts: [
              ['racepost', [], 'white', -9.5, F, 16.5],
              ['racepost', [], 'white', -9.5, F, 25.5]
            ]
          },
          { say: 'Windows along both sides.', parts: sides('win', S1, 'white', F + 2.4, 2.4) },
          {
            say: 'And three at the back, for watching the weather happen.',
            parts: wall('win', B1, 'white', 16, -22.5, F + 2.4, 'z', 2.4)
          },
          {
            say: 'The doors. Two panels each, solid below and glass above.',
            parts: [
              [19, 1],
              [23, 2]
            ].flatMap(([z, g]) => [
              ['racedoor', [0, g], 'blue', -9.5, T, z, 1, g],
              ['racedoor', [1, g], 'blue', -9.5, T + 2.3, z, 1, g]
            ])
          },
          {
            say: 'Four roof plates. You can park on it, if you can work out how.',
            parts: [-19.5, -12.5].flatMap(x => [18, 24].map(z => ['flat', [7, 6], 'steel', x, 5.2, z]))
          },
          {
            say: 'A sign over the doors, so nobody drives into the wrong garage. There is only one garage.',
            parts: [['racesign', [], 'navy', -9.6, 5.6, 21, 1]]
          },
          { say: 'Dr. Gasket, engineer. Wears a traffic cone, for safety.', parts: fig('racegasket', -17.4, 12) }
        ]
      },
      {
        name: 'the grandstand',
        steps: [
          {
            say: 'The grandstand is steps made of bricks. First layer, front row.',
            parts: tier.map((z, i) => ['brick', [4, 2], i % 2 ? 'tan' : 'sand', 11, F, z, 1])
          },
          {
            say: 'First layer, middle and back.',
            parts: [9, 7].flatMap(x => tier.map((z, i) => ['brick', [4, 2], (i + x) % 4 > 1 ? 'tan' : 'sand', x, F, z, 1]))
          },
          {
            say: 'Second layer. Leave the front row alone, that is where the feet go.',
            parts: [9, 7].flatMap(x => tier.map((z, i) => ['brick', [4, 2], (i + x) % 4 > 1 ? 'sand' : 'tan', x, F + 1.2, z, 1]))
          },
          {
            say: 'Third layer, back row only. Best view, longest walk to the cocoa.',
            parts: tier.map((z, i) => ['brick', [4, 2], i % 2 ? 'tan' : 'sand', 7, F + 2.4, z, 1])
          }
        ]
      },
      {
        name: 'the seats',
        steps: [
          {
            say: 'Front row seats. They face the track. Some people get this wrong.',
            parts: tier.map((z, i) => ['raceseat', [4], i % 2 ? 'white' : 'red', 10.5, F + 1.2, z, 1])
          },
          {
            say: 'Middle row and back row.',
            parts: [
              [8.5, 2.4],
              [6.5, 3.6]
            ].flatMap(([x, y], k) => tier.map((z, i) => ['raceseat', [4], (i + k) % 2 ? 'red' : 'white', x, F + y, z, 1]))
          },
          {
            say: 'Three tall posts behind the back row, in two sections each.',
            parts: [-9.5, -2, 5.5].flatMap(z => [
              ['racemast', [], 'navy', 5.5, F, z],
              ['racemast', [], 'navy', 5.5, F + 4.9, z]
            ])
          },
          {
            say: 'The roof, two halves, striped like a beach towel.',
            parts: [-6, 2].map(z => ['raceroof', [8], 'red', 8.6, F + 9.8, z, 1])
          },
          {
            say: 'Four pennants along the edge.',
            parts: [-8, -4, 0, 4].map((z, i) => ['racepennant', [], ['gold', 'blue', 'white', 'red'][i], 6.4, F + 10.28, z])
          },
          {
            say: 'Now the score tower, in the middle of the field. A base, then three boards. The numbers are the places.',
            parts: [
              ['racetower', [], 'slate', 1, F, -12],
              ...[3, 2, 1].map((n, i) => ['racescore', [n], 'black', 1, F + 1.2 + i * 1.8, -12])
            ]
          },
          {
            say: 'And a clock on the top. It is right twice a day, which is better than the last one.',
            parts: [['raceclock', [], 'white', 1, F + 6.6, -12]]
          },
          {
            say: 'Six fans have come early. Snow people always do, before the sun gets round.',
            parts: [
              [10.55, 1.2, -9],
              [10.55, 1.2, 1],
              [8.55, 2.4, -3],
              [8.55, 2.4, 5],
              [6.55, 3.6, -7],
              [6.55, 3.6, 3]
            ].map(([x, y, z], i) => ['racefan', [i % 3], 'white', x, F + y + 0.5, z, 1])
          }
        ]
      },
      {
        name: 'the start gantry',
        steps: [
          {
            say: 'Two towers, one each side of the road. Three sections up.',
            parts: [13, 23].flatMap(x => row(3, i => ['racetruss', [], i % 2 ? 'red' : 'white', x, F + i * 2.4, 7]))
          },
          {
            say: 'Two beams across. They meet in the middle, over the start line.',
            parts: [15, 21].map(x => ['racebeam', [6], 'steel', x, F + 7.2, 7])
          },
          {
            say: 'A chequered banner under the beams. High enough for a car, a driver and a tall hat.',
            parts: [['racebanner', [], 'white', 18, F + 5.92, 7]]
          },
          {
            say: 'Five start lights along the top. Red, red, gold, gold, green. They face the drivers.',
            parts: row(5, i => ['racelight', [], ['red', 'red', 'gold', 'gold', 'green'][i], 14.8 + i * 1.6, F + 8.4, 7, 2])
          },
          { say: 'Two chequered flags to finish.', parts: [13, 23].map(x => ['raceflag', [], 'white', x, F + 8.4, 7]) },
          { say: 'Miss Flutter, track marshal. Has a flag and is not afraid to use it.', parts: fig('raceflutter', 12.4, 10.4) }
        ]
      },
      { name: 'Gingersnap', steps: racer(0, 'red', 'white', 1) },
      { name: 'Icicle', steps: racer(1, 'blue', 'gold', 2) },
      {
        name: 'the finishing touches',
        steps: [
          {
            say: 'Three trees in the middle of the field. They have the best view and never clap.',
            parts: [...tree(-1, -5), ...tree(-11.6, -8), ...tree(10.4, 14)]
          },
          {
            say: 'Tyre walls on the far corners. White, then black underneath. Soft landings.',
            parts: [
              [21.6, -25.6],
              [18.8, -27],
              [-21.6, -25.6],
              [-18.8, -27],
              [21.6, 25.6],
              [18.8, 27]
            ].flatMap(([x, z]) => stack(x, z))
          },
          {
            say: 'Boards along the back straight. Cocoa, chequers, and arrows for anyone who has forgotten which way round.',
            parts: row(5, i => ['raceboard', [i % 3], ['red', 'gold', 'blue'][i % 3], -8 + i * 4, F, -26.6])
          },
          {
            say: 'More boards, left and right. These keep cars off my workbench. Mostly.',
            parts: [
              ...row(3, i => ['raceboard', [i % 3], ['gold', 'blue', 'red'][i % 3], -22.7, F, -12 + i * 4, 1]),
              ...row(4, i => ['raceboard', [i % 3], ['blue', 'red', 'gold'][i % 3], 22.7, F, -12 + i * 4, 3])
            ]
          },
          {
            say: 'The cocoa stall: counter, awning and one giant mug, so it can be found in fog.',
            parts: [
              ['racestall', [], 'brown', -8, F, -15],
              ['raceawn', [], 'pink', -8, F + 3.4, -15],
              ['racemug', [], 'white', -8, F + 4.6, -15]
            ]
          },
          {
            say: 'The podium. Second, first, third. One is in the middle because one likes attention.',
            parts: [
              ['racepod', [2, 1.6], 'steel', -8.6, F, -9],
              ['racepod', [1, 2.4], 'gold', -6, F, -9],
              ['racepod', [3, 0.9], 'orange', -3.4, F, -9]
            ]
          },
          {
            say: 'Four bushes and a pond. The pond is for ducks and for people who miss bend one.',
            parts: [
              ['pond', [], 'glass', 6, F, 11.4],
              ...[
                [3.2, -16.4],
                [-13, 1.4],
                [8, 16.4],
                [22.8, 18.8]
              ].map(([x, z]) => ['racebush', [], 'green', x, F, z])
            ]
          },
          { say: 'Crumb, cocoa and buns. Does not do small sizes.', parts: fig('racecrumb', -8, -16.6) },
          {
            say: 'And the champion. Morton has won eleven years running. Well, not running.',
            parts: fig('racemorton', -4.4, -5.2)
          },
          { say: 'The gold cup, on the top step. Last piece. Go on.', parts: [['racecup', [], 'gold', -6, F + 2.4, -9, 0, 7]] }
        ]
      }
    ];
  }
};
