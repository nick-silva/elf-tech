/* ============================================================
   THE LAST STOP. A snowed-in station of our own: two loops that share one platform, a tunnel, a footbridge and a train.
   48 by 52 studs. The platform faces the front, the hill is at the back.
   Groups: 1 signal arm, 2 point blades, 3 Dumpling, 4 the coach, 5 the guard's van, 6 crossing gates, 7 the brass goose
   ============================================================ */
Object.assign(COL, {
  railsnow: '#eaf2fb',
  railfield: '#b4cde6',
  railgreen: '#2f8f5b',
  railbrick: '#c0563f',
  railrock: '#77839a',
  railbed: '#8b93a3',
  railwood: '#8a5a34',
  railiron: '#5b6577',
  railplum: '#7d3f7a',
  railpine: '#2e7d4f',
  raillav: '#9a86c9'
});
// two ways round, as a list of [length, how much it bends]. Both start where they join on the left, going towards the front. Bends have a radius of 8
const RAILQ = 4 * Math.PI,
  RAILWAYS = [
    [
      [8, 0],
      [RAILQ, 1],
      [20, 0],
      [RAILQ, 1],
      [24, 0],
      [RAILQ, 1],
      [20, 0],
      [RAILQ, 1],
      [16, 0]
    ],
    [
      [8, 0],
      [RAILQ, 1],
      [20, 0],
      [RAILQ, 1],
      [8, 0],
      [RAILQ, 1],
      [20, 0],
      [RAILQ, 1]
    ]
  ].map(L => {
    let x = -18,
      z = 4,
      h = 0,
      s = 0;
    const out = L.map(([l, k]) => {
      const o = { x, z, h, s, l, k: k / 8 };
      if (k) {
        x += (Math.cos(h) - Math.cos(h + l / 8)) * 8;
        z += (Math.sin(h + l / 8) - Math.sin(h)) * 8;
        h += l / 8;
      } else {
        x += Math.sin(h) * l;
        z += Math.cos(h) * l;
      }
      s += l;
      return o;
    });
    out.len = s;
    return out;
  });
const RAILBOTH = 28 + 2 * RAILQ + 8; // the first part is the same track on both
const railAt = (way, s) => {
  const W = RAILWAYS[way];
  s = ((s % W.len) + W.len) % W.len;
  let q = W[0];
  for (const o of W) if (o.s <= s) q = o;
  const d = s - q.s;
  return q.k
    ? {
        x: q.x + (Math.cos(q.h) - Math.cos(q.h + d * q.k)) * 8,
        z: q.z + (Math.sin(q.h + d * q.k) - Math.sin(q.h)) * 8,
        h: q.h + d * q.k
      }
    : { x: q.x + Math.sin(q.h) * d, z: q.z + Math.cos(q.h) * d, h: q.h };
};
// the nearest bit of track, either way round: how far off, and where
const railDots = (() => {
  const L = [];
  for (const w of [0, 1]) for (let s = w ? RAILBOTH : 0; s < RAILWAYS[w].len; s += 0.5) L.push({ ...railAt(w, s), s, w });
  return L;
})();
const railOff = (x, z) => {
  let m = 1e9;
  for (const p of railDots) {
    const d = (p.x - x) ** 2 + (p.z - z) ** 2;
    if (d < m) {
      m = d;
      railOff.at = p;
    }
  }
  return Math.sqrt(m);
};
// no studs under anything thin or anything big
const railBare = (x, z) =>
  railOff(x, z) < 2.35 ||
  (Math.abs(x) < 12 && z > 6 && z < 18) ||
  (Math.abs(x) < 8 && z < -9.4 && z > -16.6) ||
  (x < -12 && z > 5.8 && z < 10.2) ||
  (x > -12.6 && x < 0.8 && z < -7 && z > -9.5) ||
  (Math.abs(x) < 8.4 && z < -16 && z > -24);
// the train as the drawing parks it, facing right at the platform. back: how far behind the engine's middle. ax: half the distance between its axles
const RAILCARS = [
  {
    g: 3,
    at: [6.6, 0.8, 20],
    q: 1,
    back: 0,
    ax: 1.7,
    half: 3.7,
    nose: 4.2,
    boxes: [
      [0, 0.2, 1.55, 3.95, 1.82],
      [0, 1.2, 0.95, 1.95, 3.66],
      [0, -2.2, 1.55, 1.45, 2.95]
    ],
    name: 'Dumpling',
    part: 'Dumpling'
  },
  {
    g: 4,
    at: [-0.6, 0.8, 20],
    q: 1,
    back: 7.2,
    ax: 1.9,
    half: 3,
    nose: 3,
    boxes: [[0, 0, 1.58, 2.9, 2.4]],
    name: 'The coach',
    part: 'the coach'
  },
  {
    g: 5,
    at: [-6.6, 0.8, 20],
    q: 1,
    back: 13.2,
    ax: 1.5,
    half: 2.5,
    nose: 2.5,
    boxes: [
      [0, 0, 1.52, 2.4, 1.3],
      [0, 0.85, 1.5, 1.5, 4.05]
    ],
    name: 'The guard’s van',
    part: 'the van'
  }
];
const RAILHOME = 8 + RAILQ + 10 + 6.6; // where the engine stands when it is on its mark
const railNow = () => {
    const b = typeof B === 'object' && B.beast;
    return RAILCARS[(b && b.railcar) || 0];
  },
  railUp = { gate: null };
SETS.trainstation = {
  id: 'trainstation',
  name: 'The Last Stop',
  short: 'train station',
  sheet: 'Drawing 0425, revision 8',
  figs: {
    railtilda: 'Hattie',
    railpinch: 'Mr. Pinch',
    railbiscuit: 'Biscuit',
    railnettie: 'Nettie',
    railhob: 'Hob',
    railfridge: 'Fridge',
    railgander: 'Lady Gander'
  },
  items: {
    hat: {
      railtilda: 'Driver’s cap',
      railpinch: 'Stationmaster’s hat',
      railbiscuit: 'Sooty cap',
      railnettie: 'Green visor',
      railhob: 'Lantern hat',
      railfridge: 'Ear muffs',
      railgander: 'Travelling hat'
    },
    gear: {
      railtilda: 'Oil can',
      railpinch: 'Pocket watch',
      railbiscuit: 'Coal shovel',
      railnettie: 'Ticket punch',
      railhob: 'Signal flag',
      railfridge: 'Snow shovel',
      railgander: 'Very small suitcase'
    }
  },
  blurb: 'Two loops, one tunnel, and a train that waits for you.',
  ending:
    'The line is open, {name}. Steam is up, the signal is clear, and the clock is nearly right. Go on, she is waiting for a driver.',
  box: ['#12355f', '#7fb4dd', '#ffe9b0'],
  notes: [
    'A 48 by 52 stud snowfield in four slabs. Snow supplied. Please do not eat the baseplate.',
    'Four corners, two sets of points and a long way round. A train cannot steer, so the track does it.',
    'A short cut through the middle, with a signal, a level crossing and a lever that decides.',
    'The platform. Exactly one step up from the snow, and exactly level with the train.',
    'Brick, glass and two arches. The arches do the work. The glass gets the compliments.',
    'A ticket office, a stove and a board that says where the trains go. Round. They go round.',
    'Roof, canopy and railings. You can walk about up there. I would.',
    'A clock tower. All four faces agree, which took a week.',
    'A hill with a hole in it. The hole was the difficult part.',
    'A footbridge over the short cut, from the hill to the station roof. Hold on to your hat.',
    'Dumpling. Six driving wheels, two rods, one whistle, one bell and a snow plough.',
    'A coach for the passengers and a van for everything they forgot to mention.',
    'Pines, water, snow people and one brass goose who knows which way the wind blows.'
  ],
  bagDone: [
    'Track is down and it is straight. I looked along it with one eye shut, like a professional.',
    'That is a loop. You could stop here and have a perfectly good circle.',
    'Two routes now. One lever chooses. This is how all the best arguments start.',
    'Platform is level. Mr. Pinch has already asked people to stand back from it.',
    'Walls up. It echoes nicely. Mr. Pinch has been making announcements to nobody.',
    'The stove is lit. Lady Gander has missed three trains today, and there has only been one.',
    'Roof on. The snow may now stay outside, where it is happiest.',
    'It ticks. It also tocks. I tested both.',
    'Hill finished. Fridge says it is the best hill he has lived on, and he has eaten two.',
    'Hob can see both lines from up there. He waves at everything, to be on the safe side.',
    'She is in steam. That is not smoke, it is mostly weather.',
    'All coupled up. One bag to go, and it is the one with the goose in it.'
  ],
  print: {
    stuff: ['fresh snow white', 'station brick', 'engine green'],
    top: 'The goose prints last. She insisted on the best view.'
  },
  view: {
    turn: -0.4,
    mid: [0, 3.5, 0],
    r: 34,
    low: 6,
    ks: 0.57,
    plan: [0, 3, 0],
    planR: 17.5,
    planX: 26,
    box: [0, 3, 0.6],
    boxR: 15.4,
    boxEl: 0.42,
    end: [0, 5, 1],
    endR: 31,
    free: [0, 4, 2],
    freeR: 30.5,
    inside: [6],
    pageZ: 0,
    printTop: 15,
    heart: 8,
    w: 48,
    front: 26.5,
    high: 20,
    highAt: [-9, 8],
    tall: '16 bricks high',
    shadow: [74, 78, 0, 0.3, 0.31],
    reach: [38, -40, 40],
    zc: b => (b >= 3 && b <= 7 ? 11 : b === 8 || b === 9 ? -9 : 0)
  },
  words: {
    open: ['Signal up', 'Signal down'],
    cap: ['Raise goose', 'Land goose'],
    beast: 'Whistle',
    start: [1, 0, 1],
    openSnd: 'thud',
    beastSnd: 'railtoot',
    poke: 'Pat her'
  },
  fly: p =>
    p.t === 'railbase'
      ? [p.x * 0.3, -4, p.z * 0.3]
      : p.g >= 3 && p.g <= 5
        ? [(p.x - RAILCARS[p.g - 3].at[0]) * 0.8 + (p.g === 3 ? 4 : p.g === 5 ? -4 : 0), p.y * 1.3 + 3, (p.z - 20) * 1.5 + 8]
        : [p.x * 0.4, p.y * 0.9 + (p.y < 0.7 ? -1 : 1), p.z * 0.4],
  moves(G, o) {
    const up = railUp.gate == null ? o.open : railUp.gate;
    G[1].copy(pivot(14.9, 6.3, 5.6, 0, 0, -0.8 * o.open));
    G[2].makeScale(1 - 0.012 * o.open, 1, 1);
    G[6].copy(pivot(0, 1.75, 5.4, -1.35 * up, 0, 0));
    G[7]
      .copy(M4().makeTranslation(0, o.cap * (1.6 + 0.2 * Math.sin(NOW * 1.5)), 0))
      .multiply(pivot(-9.1, 0, 7.9, 0, o.cap * NOW * 0.7 + 0.12 * Math.sin(NOW * 0.9) * (1 - o.cap) * o.wake, 0));
    RAILCARS.forEach((c, i) => {
      const w = o.wake,
        h = o.hit,
        [x, y, z] = c.at;
      G[c.g]
        .copy(M4().makeTranslation(-h * 0.25 * (i + 1) * 0.5, w * 0.02 * Math.sin(NOW * 19 + i * 2) + (i ? 0 : h * 0.35), 0))
        .multiply(pivot(x, y, z, 0, 0, i ? 0 : h * 0.09));
      if (typeof railPark === 'function') railPark(G[c.g], i);
    });
  },
  // whichever vehicle was touched last is the one free building drags about
  rail: {
    cars: RAILCARS,
    stand: [
      [-4.4, 1.6, 16.3],
      [-2, 1.6, 16.3],
      [0.4, 1.6, 16.3],
      [2.6, 1.6, 16.3],
      [8.4, 1.6, 16.3],
      [10.8, 1.6, 16.3],
      [-6.4, 1.6, 14.2],
      [-1.6, 1.6, 13.6],
      [1.6, 1.6, 13.6],
      [4.6, 1.6, 13.6],
      [8.6, 1.6, 14.4],
      [-9.6, 1.6, 16]
    ]
  },
  beast: {
    get groups() {
      return [railNow().g];
    },
    get at() {
      return railNow().at;
    },
    get name() {
      return railNow().name;
    },
    get part() {
      return railNow().part;
    },
    r: 4.4,
    bite: 'She likes that. Mostly she likes going.',
    feet: [
      [0, 0],
      [1.2, 1.9],
      [-1.2, 1.9],
      [1.2, -1.9],
      [-1.2, -1.9]
    ]
  },
  lever: { at: [13.9, 0.4, 9.4], say: ['Short way', 'Long way'] },
  cogs: [
    [0, 3.4, -20],
    [0, 3.4, -4],
    [18, 3.4, -9],
    [-18, 3.4, 8],
    [0, 3.2, 9.8],
    [5.4, 8.2, 8.4],
    [3, 8.6, -4],
    [-5.4, 9, -20],
    [6.4, 8.4, -11],
    [-5.4, 1.9, 2.4],
    [22, 1.9, 3],
    [-21.8, 1.9, -16]
  ],
  chat: {
    railtilda: [
      'Push up to go, pull back to stop. Leave it alone and she keeps rolling. That is trains.',
      'Steam takes up about seventeen hundred times more room than water. That is the whole trick. The rest is brass.',
      'She stops slower than she starts. Think about the platform before you can see it.'
    ],
    railpinch: [
      'The train now standing at platform one is standing at platform one. There is only platform one.',
      'Every town used to keep its own time. Railways made the clocks agree. You are welcome.',
      'I have announced you. Twice. The second time was for me.'
    ],
    railbiscuit: [
      'Little and often with the coal. Same as snacks.',
      'Badgers are built for this. Low to the ground, good arms, already stripy.',
      'I named the shovel. I have not told anybody. Her name is Dorothy.'
    ],
    railnettie: [
      'One ticket, there and back? They are all there and back. It is a loop.',
      'I punch a star in every ticket. Then I sweep up a lot of very small stars.',
      'Short way or long way? The long way has a tunnel. I would pay extra for a tunnel.'
    ],
    railhob: [
      'Arm down means the long way. Arm up means the short cut. Arm off means I have to fetch the ladder.',
      'You may not move the points while the train is on them. It is the best rule we have.',
      'I wave at every train. There is one train. We are very close.'
    ],
    railfridge: [
      'I clear the line. Sometimes I am the thing on the line. I hop.',
      'Snow is mostly air. That is why it is warm to sleep in. That, and I am enormous.',
      'I am not lost. This is the last stop. Everything found me.'
    ],
    railgander: [
      'I am travelling north. We are at the North Pole. You see how delicate this is.',
      'Geese fly in a V so that everybody gets a rest from the wind. I prefer a window seat.',
      'My suitcase is very small because I am very organised. Also it is a sandwich.'
    ]
  },
  sky: ['#123a74', '#a9cdec', 0.45],
  beam: [-9.1, 17.6, 1.6, 7.9],
  pieceNames: {
    railbase: 'Snowfield slab',
    railstr: 'Track',
    railarc: 'Curved track',
    railpoint: 'Points',
    railblade: 'Point blades',
    railplank: 'Crossing planks',
    railroad: 'Road',
    railgpost: 'Gate post',
    railgarm: 'Crossing gate',
    railsig: 'Signal post',
    railarm: 'Signal arm',
    railraft: 'Platform block',
    railedge: 'Platform edge',
    railstep: 'Step',
    railcase: 'Trunk',
    railtrolley: 'Luggage trolley',
    railfloor: 'Hall floor',
    railpost: 'Corner post',
    railarch: 'Arch',
    railbooth: 'Ticket office',
    railstove: 'Stove',
    railboard: 'Departure board',
    railpot: 'Chimney pot',
    railcanopy: 'Canopy',
    railcolumn: 'Canopy post',
    railsign: 'Station sign',
    railfence: 'Railing',
    railtower: 'Tower section',
    railclock: 'Clock',
    railspire: 'Tower roof',
    railgoose: 'Brass goose',
    railtun: 'Tunnel section',
    railportal: 'Tunnel mouth',
    railcrag: 'Hillside',
    railsteps: 'Hill steps',
    raildeck: 'Bridge deck',
    railpier: 'Bridge pier',
    railglow: 'Bridge lamp',
    railwheel: 'Wheel',
    railframe: 'Frame',
    railplate: 'Footplate',
    railrod: 'Coupling rod',
    railboil: 'Boiler',
    railsmoke: 'Smokebox',
    raillamp: 'Headlamp',
    railchim: 'Chimney',
    raildome: 'Steam dome',
    railwhis: 'Whistle',
    railcab: 'Cab front',
    railcabs: 'Cab side',
    railcoal: 'Coal bunker',
    railregs: 'Levers',
    railplough: 'Snow plough',
    railhook: 'Coupling',
    railfloorc: 'Carriage floor',
    railside: 'Coach side',
    railend: 'Coach end',
    railbench: 'Bench',
    railstring: 'String of lights',
    railslope: 'Hill slope',
    railtwig: 'Small trunk',
    railbird: 'Small bird',
    railname: 'Nameplate',
    railtread: 'Step',
    railbell: 'Bell',
    railglim: 'Lamp',
    railigloo: 'Igloo',
    railporch: 'Igloo door',
    railpole: 'Telegraph pole',
    railbox: 'Van body',
    railroof: 'Van roof',
    railvrail: 'Balcony rail',
    railtail: 'Tail lamp',
    railpine: 'Snowy pine',
    railleg: 'Tank stand',
    railtank: 'Water tank',
    railspout: 'Water spout',
    railman: 'Snow person',
    raillogs: 'Log pile',
    railsled: 'Sledge',
    raildrift: 'Snowdrift',
    lamp: 'Lamp post',
    lamphead: 'Lamp globe',
    seat: 'Platform bench',
    postbox: 'Letterbox',
    trunk: 'Tree trunk',
    win: 'Window',
    plant: 'Plant'
  },
  bags() {
    const F = 0.4,
      P = 1.6,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r2 = v => Math.round(v * 1000) / 1000;
    const fig = (who, x, z, y = F) => {
      const c = {
        railtilda: ['railgreen', 'skin2', 'railgreen'],
        railpinch: ['navy', 'skin', 'navy'],
        railbiscuit: ['railwood', 'steel', 'black'],
        railnettie: ['raillav', 'skin2', 'railgreen'],
        railhob: ['orange', 'skin', 'red'],
        railfridge: ['railsnow', 'glass', 'red'],
        railgander: ['railplum', 'white', 'railplum']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // part of a bend, from a to b degrees, round (cx,cz), in quarter q
    const spin = (x, z, q) => (q === 0 ? [x, z] : q === 1 ? [z, -x] : q === 2 ? [-x, -z] : [-z, x]);
    const arc = (cx, cz, q, a, b) => {
        const m = ((a + b) * Math.PI) / 360,
          [x, z] = spin(8 * Math.cos(m), 8 * Math.sin(m), q);
        return ['railarc', [a, b], 'railbed', r2(cx + x), F, r2(cz + z), q];
      },
      bend = (cx, cz, q) => [arc(cx, cz, q, 0, 45), arc(cx, cz, q, 45, 90)];
    const str = (x, z, r = 0) => ['railstr', [4], 'railbed', x, F, z, r],
      fence = (w, x, y, z, r = 0) => ['railfence', [w], 'white', x, y, z, r];
    const pine = (x, z, k = 1) => [
      ['trunk', [0], 'brown', x, F, z],
      ['railpine', [k], 'railpine', x, F + 1.7, z]
    ];
    // vehicle parts. They are drawn facing +z, and the train is parked facing +x
    const car = i => (t, a, c, x, y, z) => {
        const {
          g,
          at: [X, Y, Z]
        } = RAILCARS[i];
        return [t, a, c, r2(X + z), r2(Y + y), r2(Z - x), 1, g];
      },
      E = car(0),
      C = car(1),
      V = car(2);
    return [
      {
        name: 'the snowfield',
        steps: [
          {
            say: 'Four slabs of snowfield. The bare patches are where the heavy things go.',
            parts: [-12, 12].flatMap(x =>
              [-13, 13].map(z => ['railbase', [24, 26, Math.sign(x), Math.sign(z)], 'railfield', x, 0, z])
            )
          },
          {
            say: 'Five straights along the front. Push the ends together until you cannot feel the join. The wheels will.',
            parts: row(5, i => str(-8 + i * 4, 20, 1))
          },
          {
            say: 'Two on the right, two on the left. The gaps at the corners are for later.',
            parts: both(s => [10, 6].map(z => str(s * 18, z))).flat()
          },
          { say: 'Fridge, snow clearer. He was here first. He was the snowfield, nearly.', parts: fig('railfridge', 20.6, 23) }
        ]
      },
      {
        name: 'the long way round',
        steps: [
          { say: 'Front corners, two halves each.', parts: [...bend(10, 12, 0), ...bend(-10, 12, 3)] },
          {
            say: 'Two sets of points. This is where one track turns into two. Left and right are mirror twins, so check which is which.',
            parts: both(s => ['railpoint', [s], 'railbed', s * 18, F, 0])
          },
          { say: 'Four more straights, up both sides.', parts: both(s => [-6, -10].map(z => str(s * 18, z))).flat() },
          { say: 'Back corners.', parts: [...bend(10, -12, 1), ...bend(-10, -12, 2)] },
          {
            say: 'Five straights to close the loop. There. It goes nowhere, beautifully.',
            parts: row(5, i => str(-8 + i * 4, -20, 1))
          }
        ]
      },
      {
        name: 'the short cut',
        steps: [
          { say: 'Two short curves off the points.', parts: [arc(10, 4, 1, 0, 35), arc(-10, 4, 2, 55, 90)] },
          { say: 'And five straights across the middle.', parts: row(5, i => str(-8 + i * 4, -4, 1)) },
          {
            say: 'Point blades. They slide a hair to one side, and the whole train follows. Big things, small hinges.',
            parts: both(s => ['railblade', [s], 'gold', s * 18, F + 0.4, 2.4, 0, 2])
          },
          {
            say: 'A level crossing. Planks between the rails, and a bit of road each side.',
            parts: [
              ['railplank', [], 'railwood', -18, F + 0.28, 8],
              ['railroad', [3.9], 'slate', -21.95, F, 8],
              ['railroad', [3.4], 'slate', -14.3, F, 8]
            ]
          },
          {
            say: 'One more crossing, for people on foot. It goes to the hill, once there is a hill.',
            parts: [['railplank', [], 'railwood', -9.4, F + 0.28, -4, 1]]
          },
          {
            say: 'Gate posts, then the gates. They come down for trains and go up for cocoa.',
            parts: [
              ...[-20.6, -15.4].map(x => ['railgpost', [], 'white', x, F, 5.4]),
              ...[-20.6, -15.4].map(x => ['railgarm', [], 'red', x, F + 1.2, 5.4, 0, 6])
            ]
          },
          {
            say: 'The signal. Arm down for the long way, arm up for the short cut.',
            parts: [
              ['railsig', [], 'white', 14.9, F, 5.6],
              ['railarm', [], 'red', 14.9, 6, 5.6, 0, 1]
            ]
          }
        ]
      },
      {
        name: 'the platform',
        steps: [
          {
            say: 'Platform blocks, back row. They are one step high, on purpose.',
            parts: row(4, i => ['railraft', [6, 4], i % 2 ? 'steel' : 'grey', -9 + i * 6, F, 7.9])
          },
          {
            say: 'Middle row, colours swapped.',
            parts: row(4, i => ['railraft', [6, 4], i % 2 ? 'grey' : 'steel', -9 + i * 6, F, 11.9])
          },
          {
            say: 'Front row. The edge stops just short of the train. That is the most measured gap in the building.',
            parts: row(4, i => ['railraft', [6, 4], i % 2 ? 'steel' : 'grey', -9 + i * 6, F, 15.9])
          },
          {
            say: 'A yellow line along the edge. Stand behind it. The train cannot swerve.',
            parts: row(4, i => ['railedge', [6], 'gold', -9 + i * 6, P, 17.5])
          },
          {
            say: 'Steps, left, right and round the back.',
            parts: [
              ['railstep', [], 'slate', -12.6, F, 13.4, 1],
              ['railstep', [], 'slate', 12.6, F, 13.4, 1],
              ['railstep', [], 'slate', 9.6, F, 5.3]
            ]
          },
          {
            say: 'Two lamps and two benches.',
            parts: [
              ...both(s => [
                ['lamp', [], 'railiron', s * 11.3, P, 15.8],
                ['lamphead', [], '#ffe9a8', s * 11.3, P + 5, 15.8]
              ]).flat(),
              ['seat', [], 'railwood', -9.4, P, 11.2],
              ['seat', [], 'railwood', 9.6, P, 11.4]
            ]
          },
          {
            say: 'A luggage trolley, and two trunks to put on it. They have been to more places than I have.',
            parts: [
              ['railtrolley', [], 'red', 10, P, 7.9],
              ['railcase', [0], 'railwood', 10, P + 0.75, 7.9],
              ['railcase', [1], 'teal', 10, P + 1.75, 7.9]
            ]
          },
          { say: 'Mr. Pinch, stationmaster. Very tall hat, very small station.', parts: fig('railpinch', 8.6, 14.8, P) }
        ]
      },
      {
        name: 'the station walls',
        steps: [
          {
            say: 'One course of brick along the back.',
            parts: [
              ['brick', [4, 2], 'railbrick', -5, P, 6.9],
              ['brick', [4, 2], 'railbrick', -1, P, 6.9],
              ['brick', [4, 2], 'railbrick', 3, P, 6.9],
              ['brick', [2, 2], 'railbrick', 6, P, 6.9]
            ]
          },
          { say: 'And a short one each side.', parts: both(s => ['brick', [3, 2], 'railbrick', s * 6, P, 9.4, 1]) },
          {
            say: 'Second course. Start with the short brick this time, so no joint sits on a joint.',
            parts: [
              ['brick', [2, 2], 'railbrick', -6, P + 1.2, 6.9],
              ...[-3, 1, 5].map(x => ['brick', [4, 2], 'railbrick', x, P + 1.2, 6.9]),
              ...both(s => ['brick', [3, 2], 'railbrick', s * 6, P + 1.2, 9.4, 1])
            ]
          },
          {
            say: 'Windows on the bricks. Frost not included. It will arrive by itself.',
            parts: [
              ['win', [4, 2.4], 'white', -5, P + 2.4, 6.3],
              ['win', [4, 2.4], 'white', -1, P + 2.4, 6.3],
              ['win', [4, 2.4], 'white', 3, P + 2.4, 6.3],
              ['win', [2, 2.4], 'white', 6, P + 2.4, 6.3]
            ]
          },
          { say: 'Side windows, a quarter turn round.', parts: both(s => ['win', [4, 2.4], 'white', s * 6.6, P + 2.4, 8.8, 1]) },
          {
            say: 'Two arches at the front, open to the platform. An arch pushes the weight sideways and down, so the middle can be nothing at all.',
            parts: both(s => ['railarch', [7], 'railbrick', s * 3.5, P, 11.4])
          }
        ]
      },
      {
        name: 'the booking hall',
        steps: [
          { say: 'Two floor tiles.', parts: both(s => ['railfloor', [4.9, 2.9], s < 0 ? 'cream' : 'railplum', s * 2.5, P, 9.4]) },
          {
            say: 'The ticket office. It is one person wide. It was measured with one person.',
            parts: [['railbooth', [], 'railgreen', -3.7, P + 0.1, 8.9]]
          },
          {
            say: 'A stove with a long pipe, and a plant that likes it there.',
            parts: [
              ['railstove', [], 'black', 4, P + 0.1, 8.9],
              ['plant', [], 'green', 5.5, P + 2.4, 7.3]
            ]
          },
          {
            say: 'The departure board. Every train goes to the same place, which is here.',
            parts: [['railboard', [], 'navy', 0.4, P + 2.4, 7.1]]
          },
          {
            say: 'Nettie, tickets. She has never lost one. She has lost a sandwich.',
            parts: fig('railnettie', -1.7, 9.3, P + 0.1)
          },
          {
            say: 'Lady Gander, passenger. She is early. Or extremely late. She will not say.',
            parts: fig('railgander', -9.2, 14.2, P)
          }
        ]
      },
      {
        name: 'the roof and the canopy',
        steps: [
          {
            say: 'Two roof plates. Line them up with the arches.',
            parts: both(s => ['flat', [7, 6], 'slate', s * 3.5, 6.4, 8.9])
          },
          {
            say: 'Five posts for the canopy, along the platform.',
            parts: [-6.5, -3.2, 0, 3.2, 6.5].map(x => ['railcolumn', [], 'railgreen', x, P, 15.6])
          },
          {
            say: 'Two canopy halves. Striped, so it looks like holidays even in the snow.',
            parts: both(s => ['railcanopy', [7], 'white', s * 3.5, 6, 14.2])
          },
          {
            say: 'The station sign goes on the front edge. A wheel and two arrows. It works in every language.',
            parts: [['railsign', [], 'navy', 0, 6.4, 16.1]]
          },
          {
            say: 'Railings round the roof. The gap at the back is for the footbridge.',
            parts: [
              ...both(s => fence(6.8, s * 3.5, 6.8, 11.7)),
              fence(5.4, 6.8, 6.8, 8.6, 1),
              fence(8.2, -2.8, 6.8, 6.1),
              fence(2.2, 5.8, 6.8, 6.1)
            ]
          },
          {
            say: 'A chimney pot, over the stove. Smoke goes up. It is a very simple arrangement.',
            parts: [['railpot', [], 'railbrick', 4, 6.8, 9]]
          },
          {
            say: 'Three small birds for the sign. They are waiting for a train south.',
            parts: [-1.9, -1.2, 1.7].map((x, i) => ['railbird', [], ['red', 'glass', 'gold'][i], x, 8.1, 16.1])
          }
        ]
      },
      {
        name: 'the clock tower',
        steps: [
          {
            say: 'Tower, first section. It stands beside the hall and does not lean on it.',
            parts: [['railtower', [0], 'railbrick', -9.1, P, 7.9]]
          },
          { say: 'Second section, with windows.', parts: [['railtower', [1], 'railbrick', -9.1, P + 2.8, 7.9]] },
          {
            say: 'And a third. You can stop counting now, there are only three.',
            parts: [['railtower', [2], 'railbrick', -9.1, P + 5.6, 7.9]]
          },
          {
            say: 'The clock, with four faces. When you play, it shows the real time. I am quietly pleased about that.',
            parts: [['railclock', [], 'cream', -9.1, P + 8.4, 7.9]]
          },
          {
            say: 'A pointed roof, steep enough for snow to change its mind.',
            parts: [['railspire', [], 'slate', -9.1, P + 11.4, 7.9]]
          }
        ]
      },
      {
        name: 'the snowy hill',
        steps: [
          {
            say: 'Four tunnel sections over the back straight. Look through them first. You should see daylight.',
            parts: row(4, i => ['railtun', [4], 'railrock', -6 + i * 4, F, -20, 1])
          },
          { say: 'A stone mouth at each end.', parts: both(s => ['railportal', [], 'steel', s * 8.2, F, -20, 1]) },
          {
            say: 'Now the hill, in front of the tunnel. Lower rocks, back row and front row.',
            parts: [-14.65, -11.15].flatMap((z, j) =>
              row(4, i => ['railcrag', [4, 3.2, 3.5, 0, (i + j) % 3], (i + j) % 2 ? 'railrock' : 'slate', -6 + i * 4, F, z])
            )
          },
          {
            say: 'Upper rocks, with the snow already on.',
            parts: [-14.65, -11.15].flatMap((z, j) =>
              row(4, i => [
                'railcrag',
                [4, 3.2, 3.5, 1, (i + j + 1) % 3],
                (i + j) % 2 ? 'slate' : 'railrock',
                -6 + i * 4,
                F + 3.2,
                z
              ])
            )
          },
          {
            say: 'Slopes for the two ends, so it looks like weather made it and not me.',
            parts: both(s =>
              [0, 1].map(k => ['railslope', [s, k], k ? 'slate' : 'railrock', s * 9.25, F, k ? -11.15 : -14.65])
            ).flat()
          },
          {
            say: 'Two small pines for the top. They think they are mountaineers.',
            parts: [
              [-5.6, -21.4, 0.62],
              [6.6, -21.2, 0.5]
            ].flatMap(([x, z, k]) => [
              ['railtwig', [], 'brown', x, 7.42, z],
              ['railpine', [k], 'railpine', x, 8.02, z]
            ])
          },
          {
            say: 'Steps up the front, three at a time. Twelve in all. No handrail, but a very soft landing.',
            parts: row(4, i => ['railsteps', [i], i % 2 ? 'steel' : 'grey', r2(-10.85 + i * 3.3), F, -8.2])
          }
        ]
      },
      {
        name: 'the footbridge',
        steps: [
          {
            say: 'Three piers, tall ones. They straddle the path and stay well out of the way of the train.',
            parts: [-6.35, -1.65, 2.35].map(z => ['railpier', [], 'railgreen', 3, F, z])
          },
          {
            say: 'Four lengths of deck, from the hilltop to the station roof.',
            parts: row(4, i => ['raildeck', [3, 4.25], 'railwood', 3, 6.8, r2(-8.275 + i * 4.25)])
          },
          {
            say: 'Railings both sides. Eight of them, all the same. Hum something.',
            parts: both(s => row(4, i => fence(4.2, 3 + s * 1.38, 7.2, r2(-8.275 + i * 4.25), 1))).flat()
          },
          {
            say: 'Two lamps, one at each end.',
            parts: [
              ['railglow', [], '#ffe9a8', 1.62, 8.44, 6.2],
              ['railglow', [], '#ffe9a8', 4.38, 8.44, -10]
            ]
          },
          { say: 'Hob, signals. He has the flag, the hat and the view.', parts: fig('railhob', 3, -0.6, 7.2) }
        ]
      },
      {
        name: 'Dumpling',
        steps: [
          {
            say: 'Six driving wheels, straight onto the rails. All six are driven, because snow is slippery and she knows it.',
            parts: both(s => [1.7, 0, -1.7].map(z => E('railwheel', [0.8], 'red', s * 1.25, 0, z))).flat()
          },
          {
            say: 'The frame drops between them, and the footplate goes on top.',
            parts: [E('railframe', [6.6], 'black', 0, 0.6, 0), E('railplate', [3.1, 7], 'railgreen', 0, 1.62, -0.15)]
          },
          {
            say: 'Coupling rods, one each side. They tie the wheels together, so all three go round as one.',
            parts: both(s => E('railrod', [], 'steel', s * 1.52, 0.7, 0.35))
          },
          {
            say: 'Two boiler sections, then the smokebox, which is the black one. Water in the green part, noise in the black part.',
            parts: [
              E('railboil', [], 'railgreen', 0, 1.82, -0.05),
              E('railboil', [], 'railgreen', 0, 1.82, 1.25),
              E('railsmoke', [], 'black', 0, 1.82, 2.5)
            ]
          },
          {
            say: 'Chimney, dome, whistle and headlamp. In that order, or the whistle sulks.',
            parts: [
              E('railchim', [], 'black', 0, 3.6, 2.5),
              E('raildome', [], 'gold', 0, 3.6, 1.2),
              E('railwhis', [], 'gold', 0, 3.6, -0.2),
              E('raillamp', [], '#ffe27a', 0, 1.82, 3.32)
            ]
          },
          {
            say: 'The cab: a front with two windows, and two low sides. It is open at the top, so you can see who is driving and complain to them.',
            parts: [
              E('railcab', [], 'railgreen', 0, 1.82, -0.85),
              ...both(s => E('railcabs', [s], 'railgreen', s * 1.42, 1.82, -1.9))
            ]
          },
          {
            say: 'Coal behind, levers in front.',
            parts: [E('railcoal', [], 'railgreen', 0, 1.82, -3.2), E('railregs', [], 'gold', 0, 1.82, -1.05)]
          },
          {
            say: 'Two nameplates, two steps and a bell. The nameplates say Dumpling, if you are very small.',
            parts: [
              ...both(s => E('railname', [s], 'gold', s * 1.0, 2.5, 1.25)),
              ...both(s => E('railtread', [], 'black', s * 1.42, 0.95, -2.3)),
              E('railbell', [], 'gold', 0, 3.6, 0.6)
            ]
          },
          {
            say: 'Last, the snow plough. It is not there to look brave. It does look brave.',
            parts: [E('railplough', [], 'orange', 0, 0.16, 3.45)]
          },
          {
            say: 'Hattie, driver. Thirty winters, one engine, no scratches. Well, one. She shows people.',
            parts: fig('railtilda', 1.7, 16.2, P)
          }
        ]
      },
      {
        name: 'the coach and the van',
        steps: [
          {
            say: 'Four small wheels and a floor for the coach.',
            parts: [
              ...both(s => [1.9, -1.9].map(z => C('railwheel', [0.5], 'black', s * 1.25, 0, z))).flat(),
              C('railfloorc', [5.7], 'railwood', 0, 0.6, 0)
            ]
          },
          {
            say: 'Two sides and two ends.',
            parts: [
              ...both(s => C('railside', [s], 'red', s * 1.5, 1.3, 0)),
              ...both(s => C('railend', [], 'red', 0, 1.3, s * 2.78))
            ]
          },
          {
            say: 'Three benches, and a string of lights to finish. No roof. The stars are free.',
            parts: [
              ...[1.75, 0, -1.75].map(z => C('railbench', [], 'railwood', 0, 1.3, z - 0.4)),
              C('railstring', [], 'gold', 0, 1.3, 0)
            ]
          },
          {
            say: 'Two steps, and a lamp at each end. Climb in when it stops. Not before.',
            parts: [
              ...both(s => C('railtread', [], 'black', s * 1.42, 0.6, 0)),
              ...both(s => C('railglim', [], '#ffe27a', 0, 2.43, s * 2.78))
            ]
          },
          {
            say: 'Couplings. One hook in front, one behind. The train is only as friendly as its hooks.',
            parts: [C('railhook', [], 'steel', 0, 0.7, 3.3), V('railhook', [], 'steel', 0, 0.7, 2.8)]
          },
          {
            say: 'Four more wheels and a floor, for the guard’s van.',
            parts: [
              ...both(s => [1.5, -1.5].map(z => V('railwheel', [0.5], 'black', s * 1.25, 0, z))).flat(),
              V('railfloorc', [4.7], 'railwood', 0, 0.6, 0)
            ]
          },
          {
            say: 'The van body, its roof, a rail for the balcony and a red lamp. If you can see the red lamp, you have missed it.',
            parts: [
              V('railbox', [], 'railplum', 0, 1.3, 0.85),
              V('railroof', [], 'slate', 0, 3.7, 0.85),
              V('railvrail', [], 'gold', 0, 1.3, -2.2),
              V('railtail', [], 'red', 1.15, 2.72, -2.2)
            ]
          },
          { say: 'Biscuit, stoker. A badger. He asked for a warm job.', parts: fig('railbiscuit', -4.6, 15.8, P) }
        ]
      },
      {
        name: 'the finishing touches',
        steps: [
          {
            say: 'Pines in the corners. The trunks first, then the trees, or you are only planting hats.',
            parts: [...pine(21.6, -22.8, 1.15), ...pine(-22, -22.6, 1), ...pine(-22, 22.4, 1.1)]
          },
          {
            say: 'And three more inside the loop, where the train can admire them.',
            parts: [...pine(-12.4, -12.6, 1.2), ...pine(11, -8.8, 0.9), ...pine(-6, 24, 0.7)]
          },
          {
            say: 'A water tower: a stand, a tank and a spout. Steam engines drink more than you would think.',
            parts: [
              ['railleg', [], 'railwood', 12.6, F, -13],
              ['railtank', [], 'teal', 12.6, F + 4, -13],
              ['railspout', [], 'steel', 14, F + 4.3, -13]
            ]
          },
          {
            say: 'A frozen pond with snow round it, and a bench nobody has ever sat on for long.',
            parts: [
              ['pond', [], 'glass', -5.4, F, 2.4],
              ['raildrift', [0.9], 'white', -9.8, F, 2.2],
              ['raildrift', [0.8], 'white', -1.4, F, 2.9],
              ['seat', [], 'railwood', -5.4, F, 4.9, 2]
            ]
          },
          {
            say: 'Three snow people. They were passengers. They waited.',
            parts: [
              ['railman', [0], 'white', 21.8, F, 12.5],
              ['railman', [1], 'white', 21.9, F, -5],
              ['railman', [2], 'white', 4, 7.4, -20]
            ]
          },
          {
            say: 'Fridge has built himself a house. It took four minutes and he is very proud.',
            parts: [
              ['railigloo', [], 'white', 21.7, F, 17.4],
              ['railporch', [], 'white', 21.7, F, 19.4]
            ]
          },
          {
            say: 'Telegraph poles along the back. They hum in the wind. Mostly low notes.',
            parts: [-15.4, -5.2, 5.2, 15.4].map(x => ['railpole', [], 'railwood', x, F, -24.9])
          },
          {
            say: 'Crates by the platform. All of them say this way up. None of them are.',
            parts: [
              ['crate', [], 'railwood', 11.6, F, 5],
              ['crate', [], 'railwood', 11.5, F + 1.3, 5.05, 1]
            ]
          },
          {
            say: 'Logs, a sledge and a letterbox. Letters go out on the next train, which is the same train.',
            parts: [
              ['raillogs', [], 'railwood', 10.2, F, 2.4],
              ['railsled', [], 'red', -21.8, F, 1.4],
              ['postbox', [], 'red', -11.1, P, 13]
            ]
          },
          {
            say: 'Drifts, for the corners that looked too tidy.',
            parts: [
              [21.8, -14, 1],
              [-21.9, -8, 1.1],
              [10, 24.2, 1],
              [-15, 24.6, 0.8]
            ].map(([x, z, k]) => ['raildrift', [k], 'white', x, F, z])
          },
          {
            say: 'The brass goose, on the very top. She turns to face the wind. Last piece. Go on.',
            parts: [['railgoose', [], 'gold', -9.1, 17.3, 7.9, 0, 7]]
          }
        ]
      }
    ];
  }
};
