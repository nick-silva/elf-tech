/* ============================================================
   THE RUNAWAY SNOWBALL. A pinball machine of our own: a mountain, a yeti and one steel ball that won't sit still.
   40 by 62 studs. The player stands at the front, the scoreboard is at the back.
   Groups: 1 and 2 cabinet doors, 3 left flipper, 4 right flipper, 5 plunger, 6 spinner, 7 the snowball on top, 8 to 11 the letters S N O W, 12 the ball, 13 to 15 Kevin
   ============================================================ */
Object.assign(COL, {
  pinfield: '#146a80',
  pinfield2: '#105c70',
  pincab: '#c93a2e',
  pincab2: '#a92d25',
  pinsteel: '#b9c4d2',
  pinwood: '#b9834c',
  pincopper: '#d2763a',
  pinnight: '#101c46',
  pinsnow: '#eef5ff',
  pinpine: '#1f8a56',
  pinfur: '#dfeaf6',
  pinlit: '#ffe27a',
  pinrubber: '#f4574a',
  pinplum: '#7d3f98',
  pinice: '#a9d4ee',
  pinground: '#d5e3f3',
  pinRed: '#8d2a26',
  pinDim: '#8f7c3f',
  pinGrey: '#8896a8',
  pinGreen: '#1f6b46',
  pinGold: '#8a6a1f'
});
/* The field in numbers. x runs to the right, z towards the player, and the field climbs one stud in ten away from him.
   The bricks and the ball read the same list, so what looks like a wall is a wall. A wall is [x, z, x, z, half its thickness, how bouncy] */
const PINW = {
  R: 0.7,
  y: z => 6 - 0.1 * z,
  arch: [0, -10, 12],
  walls: {
    left: [-12.2, -10, -12.2, 22, 0.2, 0.4],
    right: [12.2, -10, 12.2, 22, 0.2, 0.4], // the cabinet
    lane: [10.2, -9.6, 10.2, 20.4, 0.2, 0.4],
    orbit: [-9.8, -9.2, -9.8, 1.2, 0.2, 0.35], // the plunger lane, and the way up on the left
    roofA: [-9.8, -7.4, -6.3, -4.3, 0.2, 0.3],
    roofB: [-6.3, -4.3, -6.3, -3.7, 0.2, 0.3],
    bank: [-9.8, -0.2, -6.3, -3.7, 0.2, 0.4], // the chalet behind S N O W
    slide: [10.2, -9.6, 2.6, -7, 0.2, 0.3],
    rampL: [2.6, -7, 2.6, 1, 0.2, 0.4],
    rampR: [5.8, -6.8, 5.8, 1, 0.2, 0.4], // the snow slide, and the ski run's sides
    caveA: [5.8, -4.4, 6.9, -6.2, 0.2, 0.2],
    caveB: [6.9, -6.2, 9.1, -6.2, 0.2, 0.2],
    caveC: [9.1, -6.2, 10.2, -4.4, 0.2, 0.2],
    e1: [-4.6, -15.6, -4.6, -13.2, 0.2, 0.4],
    e2: [-2.2, -15.6, -2.2, -13.2, 0.2, 0.4],
    e3: [0.2, -15.6, 0.2, -13.2, 0.2, 0.4],
    e4: [2.6, -15.6, 2.6, -13.2, 0.2, 0.4],
    inL: [-10.1, 9.4, -10.1, 13.2, 0.15, 0.35],
    inL2: [-10.1, 13.2, -6.5, 16.3, 0.15, 0.2],
    inR: [8.1, 9.4, 8.1, 13.2, 0.15, 0.35],
    inR2: [8.1, 13.2, 4.5, 16.3, 0.15, 0.2]
  },
  slings: [
    [
      [-8.2, 9.6],
      [-8.2, 12.4],
      [-5.4, 14.7]
    ],
    [
      [6.2, 9.6],
      [6.2, 12.4],
      [3.4, 14.7]
    ]
  ], // outside top, outside bottom, inside bottom
  gates: [
    { a: [10.2, -9.6], b: [11.6, -13.07], n: [-0.927, -0.374] },
    { a: [-4.6, -15.6], b: [-6.1, -20.35], n: [0.954, -0.301] }
  ], // only ever open one way, along n
  bumps: [
    [-5.4, -8.6],
    [-0.3, -9],
    [-2.6, -4.8]
  ],
  bumpR: 1.3,
  drops: [0, 1, 2, 3].map(i => {
    const k = (i + 0.5) / 4;
    return [-9.8 + 3.5 * k + 0.42, -0.2 - 3.5 * k + 0.42];
  }), // the middle of each letter. They face down and to the right
  stands: [
    [9.75, 2.5],
    [9.75, 4.4],
    [9.75, 6.3]
  ],
  lanes: [-3.4, -1, 1.4],
  cave: [8, -4.7],
  spin: [-10.9, -3.4],
  flip: {
    at: [
      [-6.3, 16.9],
      [4.3, 16.9]
    ],
    L: 4.55,
    r1: 0.5,
    r2: 0.3,
    rest: 0.53,
    up: -0.5
  },
  rest: [11.2, 18.35],
  tip: 19.05,
  drain: 20.9,
  spot: [0, 0.4, 27.4],
  posts: [
    [-10.1, 9.4, 0.3],
    [8.1, 9.4, 0.3],
    [2.6, 1, 0.3],
    [5.8, 1, 0.3]
  ],
  prop: [2.4, -10.83]
};
// the ski run: up the ramp, then a wire track round the back and down to the left flipper. [x, z, height over the field]
const PINRUN = [
  [4.2, 1.4, 0],
  [4.2, -0.6, 0.55],
  [4.2, -3.6, 2],
  [4.2, -6.8, 3.4],
  [3.5, -9.6, 3.8],
  [1, -11.5, 3.85],
  [-3, -11.9, 3.7],
  [-7, -10.9, 3.45],
  [-9, -8, 3.2],
  [-9.15, -4, 2.9],
  [-9.15, 1, 2.4],
  [-9.15, 6, 1.5],
  [-9.15, 9.4, 0.5]
];
// how high the ramp is over the field
const pinRise = z => {
  const P = PINRUN;
  if (z >= P[0][1]) return 0;
  for (let k = 0; k < 3; k++)
    if (z >= P[k + 1][1]) return P[k][2] + ((P[k + 1][2] - P[k][2]) * (z - P[k][1])) / (P[k + 1][1] - P[k][1]);
  return P[3][2];
};
let pinWay = null; // the same as points a quarter of a stud apart: { x, y, z, h }, y with the field in it
const pinPath = () => {
  if (pinWay) return pinWay;
  const P = PINRUN,
    out = [],
    cr = (a, b, c, d, t) =>
      0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t),
    raw = [];
  for (let i = 0; i < P.length - 1; i++) {
    const q = k => P[Math.max(0, Math.min(P.length - 1, k))];
    for (let k = 0; k < 40; k++) raw.push([0, 1, 2].map(j => cr(q(i - 1)[j], q(i)[j], q(i + 1)[j], q(i + 2)[j], k / 40)));
  }
  raw.push(P[P.length - 1]);
  let far = 0,
    next = 0;
  raw.forEach((p, i) => {
    const o = raw[i - 1] || p,
      y = PINW.y(p[1]) + Math.max(0, p[2]),
      yo = PINW.y(o[1]) + Math.max(0, o[2]);
    far += Math.hypot(p[0] - o[0], p[1] - o[1], y - yo);
    if (far >= next - 1e-6) {
      out.push({ x: p[0], z: p[1], h: Math.max(0, p[2]), y, s: far });
      next += 0.25;
    }
  });
  return (pinWay = out);
};
const pinPt = s => {
  const W = pinPath(),
    k = Math.max(0, Math.min(W.length - 1.001, s / 0.25)),
    i = Math.floor(k),
    f = k - i,
    a = W[i],
    b = W[i + 1];
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, z: a.z + (b.z - a.z) * f, h: a.h + (b.h - a.h) * f };
};
// where the wire track passes a given x, or a given z on its way down the left
const pinAt = (x, z) => {
  const W = pinPath(),
    a = W.findIndex(p => p.z < -6.8);
  let b = null,
    m = 9;
  for (let i = a; i < W.length; i++) {
    const p = W[i],
      d = z == null ? Math.abs(p.x - x) : p.x < -8 ? Math.abs(p.z - z) : 9;
    if (d < m) {
      m = d;
      b = p;
    }
  }
  return b;
};
SETS.pinball = {
  id: 'pinball',
  name: 'The Runaway Snowball',
  short: 'pinball machine',
  sheet: 'Drawing 0232, revision 14',
  figs: {
    pinflip: 'Flip',
    pinflap: 'Flap',
    pintilda: 'Tilda',
    pinmarble: 'Prof. Marble',
    pinwatts: 'Watts',
    pinpenny: 'Penny',
    pinplunk: 'Plunk'
  },
  items: {
    hat: {
      pinflip: 'Red bobble hat',
      pinflap: 'Green bobble hat',
      pintilda: 'Inspector’s cap',
      pinmarble: 'Mortarboard',
      pinwatts: 'Light bulb hat',
      pinpenny: 'Visor',
      pinplunk: 'Saucepan'
    },
    gear: {
      pinflip: 'Left flipper',
      pinflap: 'Right flipper',
      pintilda: 'Spirit level',
      pinmarble: 'Protractor',
      pinwatts: 'Test lamp',
      pinpenny: 'Bag of tokens',
      pinplunk: 'Spare spring'
    }
  },
  blurb: 'Build a pinball machine. Then play it.',
  ending: 'It has power, {name}. The bumpers are live, the yeti is awake, and the first ball is on the house.',
  box: ['#101c46', '#c93a2e', '#ffe27a'],
  notes: [
    'A 40 by 62 stud snowfield in four slabs. Level to within one snowflake, or the ball will tell on me.',
    'The cabinet. Strong enough to be leaned on, which is how everybody plays.',
    'The works: coils, relays, a transformer and three chimes. You will never see them again, unless you use the doors.',
    'Side panels, taller at the back. The slope is one stud in ten.',
    'The playfield. Ten plates, one gentle hill.',
    'Rails, an arch and two gates that only open one way.',
    'Three bumpers, two slingshots, and a word about rubber.',
    'The ski run. Forty studs of wire, and no lift pass.',
    'Four letters that fall over and a cave with somebody in it.',
    'Flippers. Two brothers looked after these before you did.',
    'The backbox. It keeps the score, and it does not round up.',
    'Lights, tokens, a lift, and one steel ball. Try not to lose it straight away.'
  ],
  bagDone: [
    'Snow is down and the paths are swept. Flip and Flap have already argued about which side is left.',
    'That is the cabinet. It looks like a very expensive bathtub. This is normal.',
    'All wired. Watts has tested every coil by standing on it.',
    'Panels up. You can see the slope now. The ball cannot see it, but it knows.',
    'Playfield in. From down here you can still see the coils. Say goodbye to the coils.',
    'Rails are on. A ball could go round now, if we had a ball, or any reason to.',
    'Bumpers in. Please do not test them with your nose. That was how we lost Tuesday.',
    'The ski run holds. Plunk rode it in a saucepan. I did not see that, officially.',
    'Kevin has moved in. He says the cave has good acoustics.',
    'Flippers fitted. This is the moment it stops being furniture.',
    'The backbox is up. One bag left, and it has the ball in it.'
  ],
  print: {
    stuff: ['cabinet red', 'playfield teal', 'spring steel'],
    top: 'Bumper caps next. They have to be perfectly round. So does everything else in this one.'
  },
  view: {
    mid: [0, 7, 0],
    r: 37,
    low: 6,
    ks: 0.53,
    plan: [0, 4.6, 0],
    planR: 18,
    planX: 26,
    box: [0, 5, 0],
    boxR: 16.4,
    boxEl: 0.5,
    end: [0, 8, 0],
    endR: 37,
    free: [0, 6, 1],
    freeR: 37,
    inside: [2],
    pageZ: 0,
    printTop: 21,
    heart: 0,
    w: 40,
    front: 31.5,
    high: 24,
    highAt: [0, -25],
    tall: '20 bricks high',
    shadow: [66, 90, 0, 0.3, 0.33],
    reach: [38, -42, 42],
    look: {},
    zc: () => 0
  },
  words: {
    open: ['Open doors', 'Close doors'],
    cap: ['Raise the snowball', 'Land the snowball'],
    beast: 'Test the lights',
    start: [0, 0, 1],
    openSnd: 'stone',
    beastSnd: 'pinhello',
    poke: 'Say hello'
  },
  fly: p =>
    p.t === 'pinbase'
      ? [p.x * 0.3, -5, p.z * 0.3]
      : p.g > 12
        ? [4, 6, 1]
        : p.z < -23 && p.y > 8
          ? [p.x * 0.35, p.y * 0.7, -5]
          : p.t === 'pinplate'
            ? [p.x * 0.5, 4, p.z * 0.35]
            : [p.x * 0.4, p.y * 0.9 + (p.y > 3.8 && p.bag > 4 ? 6 : 0), p.z * 0.4],
  // o.pin is the running game. Without one, everything rests, or shows off a little when somebody tests the lights
  moves(G, o) {
    const F = PINW.flip,
      P = o.pin,
      w = o.wake || 0,
      h = o.hit || 0,
      show = i => w * h * Math.max(0, Math.sin(NOW * 14 + i * 3)),
      y0 = PINW.y(16.9),
      T = M4().makeRotationX(0.0997);
    G[1].copy(pivot(-4.5, 0, 22.5, 0, -1.75 * o.open, 0));
    G[2].copy(pivot(4.5, 0, 22.5, 0, 1.75 * o.open, 0));
    // the flippers were drawn at rest, and they turn about the field's own upright
    [0, 1].forEach(i => {
      const [x, z] = F.at[i],
        a = P ? P.ang(i) : show(i) * (F.rest - F.up);
      G[3 + i]
        .copy(M4().makeTranslation(x, y0, z))
        .multiply(T)
        .multiply(M4().makeRotationY(i ? -a : a))
        .multiply(T.clone().invert())
        .multiply(M4().makeTranslation(-x, -y0, -z));
    });
    {
      const d = P ? P.pull * 1.5 : show(2);
      G[5].makeTranslation(0, -d * 0.1, d);
    }
    G[6].copy(pivot(PINW.spin[0], PINW.y(PINW.spin[1]) + 1.25, PINW.spin[1], P ? P.spun : w * NOW * 1.5, 0, 0));
    G[7]
      .copy(M4().makeTranslation(0, o.cap * (2 + 0.3 * Math.sin(NOW * 1.5)), 0))
      .multiply(pivot(0, 0, -25, 0, w * NOW * 0.5 + o.cap * NOW, 0));
    for (let i = 0; i < 4; i++) G[8 + i].makeTranslation(0, -(P ? P.sunk[i] : 0) * 1.75, 0);
    G[12].identity();
    const [kx, ky, kz] = SETS.pinball.beast.at,
      j = P ? P.joy : h,
      bob = w * 0.12 * Math.abs(Math.sin(NOW * 2.4)) + j * 0.7 * Math.abs(Math.sin(NOW * 9));
    G[13].makeTranslation(0, bob, 0);
    for (const s of [0, 1])
      G[14 + s]
        .copy(G[13])
        .multiply(
          pivot(kx + (s ? 1.25 : -1.25), ky + 3.1, kz, 0, 0, (s ? 1 : -1) * (w * 0.15 * (1 + Math.sin(NOW * 2 + s)) + j * 2.2))
        );
  },
  beast: {
    groups: [13, 14, 15],
    at: [8, 6.75, -7.55],
    r: 2.2,
    name: 'Kevin the yeti',
    part: 'Kevin',
    bite: 'Kevin gave you a hug. He does not know his own strength.',
    feet: [[0, 0]]
  },
  lever: {
    at: [-7.4, 0.4, 27.6],
    say: ['Open doors', 'Close doors'],
    tip: 'The lever with the red knob opens the cabinet, and the works are inside. Mind the coils.'
  },
  gate: { types: ['pindoor'], at: [0, 22.5, 0.4], r: 5, drop: 3.4 },
  lifts: [
    [17, 0.8, -25],
    [9.6, 21.4, -25]
  ],
  cogs: [
    [-13, 1.9, 28.6],
    [0, 2.2, 8],
    [-5, 2.2, -19],
    [-1, 6.5, 12.4],
    [11.2, 7.4, 1],
    [-1, 9.4, -18.2],
    [-2.6, 10.2, -4.8],
    [4.2, 11.1, -5.6],
    [-10.9, 7.9, -6.6],
    [-7, 22.6, -25],
    [0, 1.9, -29.2],
    [-17.4, 1.9, -9]
  ],
  clues: {
    6: 'The cog over the lowest bumper: hop onto the bumper first, then jump. It is switched off. Probably.',
    9: 'The cog on top of the backbox: there is a lift behind the machine, on the right. Stand on the plate.'
  },
  chat: {
    pinflip: [
      'I do the left flipper. Left is the side the ball drains on. That is not my fault.',
      'Do not flap at it. Wait until the ball is near the tip, then hit it once.',
      'Hold the flipper up and the ball rolls into the corner and stops. We call that a cradle. Then you can aim.',
      'I am the left one. We do not swap. We tried it once and both missed.'
    ],
    pinflap: [
      'I do the right flipper. My brother does the easy one.',
      'Early hits go across the table. Late hits go straight up. That is the whole secret.',
      'If the ball comes straight down the middle, wave at it. It is polite.',
      'He says he is faster. We are wired to the same battery.'
    ],
    pintilda: [
      'I am the tilt inspector. A little nudge is fine. A big one, and I switch the whole thing off.',
      'There is a brass weight on a wire in there. If it swings far enough to touch its ring, that is a tilt.',
      'Two warnings. I am very fair. I once gave myself a warning.',
      'I have inspected this machine eleven times. It leaned on me once.'
    ],
    pinmarble: [
      'A ball leaves a wall at the angle it arrived. Unless the wall is rubber. Then it is more of a discussion.',
      'The hill is one in ten. Without the hill, pinball is just a ball in a box.',
      'The ball is solid steel. A hollow one would roll slower down the same hill. I have a chart. Do you want to see the chart?',
      'If you want Kevin’s attention, stand at the top of his ski run. Nobody does. It is mostly the climb.'
    ],
    pinwatts: [
      'A coil is only a magnet when the power is on. That is why flippers let go when you do.',
      'Bumpers do not push. A ring snaps down round the skirt and squeezes the ball away. Clever, that.',
      'I wear the bulb so that I have ideas. So far, one.',
      'Those three chimes at the back do more than keep score. Somebody used them to teach Kevin a lullaby.'
    ],
    pinpenny: [
      'Tokens! One token, three balls! For you, no token!',
      'Knock down S, N, O and W, then shoot the cave. Kevin throws two more balls at you. Lovely.',
      'The high score stays on this machine. So does the blame.',
      'Kevin only ever slept to one tune. Short, long, middle. I hum it when I count tokens.'
    ],
    pinplunk: [
      'Pull the plunger halfway. Everybody pulls it all the way. The skill shot is halfway.',
      'I rode the ski run in a saucepan. Ten out of ten. Would clatter again.',
      'It is called a plunger. I did not choose the name. I would have gone for Steve.',
      'Kevin owns a golden snowball. He throws it when he is properly awake. I was not properly awake.'
    ]
  },
  sky: ['#141f5c', '#3d7fd0', 0.75],
  beam: [0, 22.4, 2, -25],
  pieceNames: {
    pinbase: 'Snow slab',
    pinslab: 'Path stone',
    pinpine: 'Pine tree',
    pinboard: 'Floorboard',
    pinpanel: 'Side panel',
    pinblock: 'Back block',
    pinbar: 'Front bar',
    pindoor: 'Cabinet door',
    pinpost: 'Post',
    pincoil: 'Coil',
    pintrafo: 'Transformer',
    pinrelay: 'Relay bank',
    pinchime: 'Chime',
    pinmotor: 'Score motor',
    pinbob: 'Tilt bob',
    pinloom: 'Cable',
    pintrough: 'Ball trough',
    pinplate: 'Playfield plate',
    pinarch: 'Arch rail',
    pincorner: 'Mountain corner',
    pinrail: 'Rail',
    pingate: 'One-way gate',
    pinring: 'Bumper ring',
    pincap: 'Bumper cap',
    pinsling: 'Slingshot',
    pinslingtop: 'Slingshot cover',
    pinstud: 'Rubber post',
    pinramp: 'Ski ramp',
    pinwire: 'Wire track',
    pinprop: 'Track support',
    pinflag: 'Slalom flag',
    pinchalet: 'Chalet',
    pindrop: 'Falling letter',
    pinmark: 'Lane letter',
    pinstand: 'Round target',
    pincave: 'Cave',
    pinhole: 'Cave floor',
    pinkevin: 'Kevin',
    pinkarm: 'Kevin’s arm',
    pinkhead: 'Kevin’s head',
    pinspin: 'Spinner',
    pinspinb: 'Spinner frame',
    pinflipper: 'Flipper',
    pinapron: 'Apron',
    pinpush: 'Plunger',
    pinhouse: 'Plunger housing',
    pinlamp: 'Lamp',
    pinhead: 'Backbox shelf',
    pinheadside: 'Backbox side',
    pinheadback: 'Backbox panel',
    pinpeak: 'Mountain',
    pinscore: 'Score window',
    pintile: 'Letter tile',
    pinhorn: 'Loudspeaker',
    pinhat: 'Backbox roof',
    pinglobe: 'Giant snowball',
    pintoken: 'Giant token',
    pinlift: 'Lift plate',
    pinliftpole: 'Lift pole',
    pinstool: 'Player’s box',
    pinball: 'The ball'
  },
  bags() {
    const F = 0.4,
      Y = PINW.y,
      L = PINW.walls,
      r3 = v => Math.round(v * 1000) / 1000,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const fig = (who, x, z, y = F) => {
      const c = {
        pinflip: ['red', 'skin', 'red'],
        pinflap: ['green', 'skin', 'green'],
        pintilda: ['navy', 'skin2', 'navy'],
        pinmarble: ['pinplum', 'skin2', 'black'],
        pinwatts: ['orange', 'skin', 'pinlit'],
        pinpenny: ['teal', 'skin2', 'green'],
        pinplunk: ['pinsteel', 'skin', 'grey']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // a rail between two points of the list above
    const rail = (k, c = 'pinsteel', h = 1.2) => {
      const [x, z, u, v, r] = L[k],
        X = (x + u) / 2,
        Z = (z + v) / 2;
      return ['pinrail', [r3(u - x), r3(v - z), r, h], c, r3(X), r3(Y(Z)), r3(Z)];
    };
    const on = (t, a, c, x, z, g = 0, up = 0) => [t, a, c, r3(x), r3(Y(z) + up), r3(z), 0, g];
    const side = (s, i) => {
      const len = [8, 8, 8, 8, 8, 6][i],
        z = -24 + [4, 12, 20, 28, 36, 43][i];
      return [
        'pinpanel',
        [len, r3(Y(z - len / 2) + 1.4 - 1.6), r3(Y(z + len / 2) + 1.4 - 1.6), s],
        i % 2 ? 'pincab' : 'pincab2',
        s * 13,
        1.6,
        z
      ];
    };
    const pine = (x, z, k) => [
        ['trunk', [0], 'brown', x, F, z],
        ['pinpine', [k], 'pinpine', x, F + 0.8, z]
      ],
      tok = (x, z, n) => row(n, i => ['pintoken', [i % 2], i % 2 ? 'pincopper' : 'gold', x, r3(F + i * 0.75), z]);
    const S = PINW.slings,
      word = (s, x0, dx, y, z, c) => [...s].map((q, i) => ['pintile', [q], c[i % c.length], r3(x0 + i * dx), y, z]);
    return [
      {
        name: 'the snowfield',
        steps: [
          {
            say: 'Four slabs of snow. The machine stands on these, so knock the corners flush.',
            parts: [-10, 10].flatMap(x =>
              [-15.5, 15.5].map(z => ['pinbase', [20, 31, Math.sign(x), Math.sign(z)], 'pinground', x, 0, z])
            )
          },
          {
            say: 'A swept path to the front, where the player stands.',
            parts: row(5, i => ['pinslab', [i % 2], i % 2 ? 'grey' : 'pinsteel', -6 + i * 3, F, 29.4])
          },
          {
            say: 'Pine trees, down the left side. Trunks first, then the green part.',
            parts: [...pine(-17, 14, 1), ...pine(-17.4, 1, 1.25), ...pine(-16.8, -18, 1.1)]
          },
          {
            say: 'Flip, left flipper. He has trained for this his whole life, mostly by slapping tables.',
            parts: fig('pinflip', -3.4, 26.4)
          },
          {
            say: 'And his twin brother Flap, right flipper. They agree on nothing except the ball.',
            parts: fig('pinflap', 3.4, 26.4)
          }
        ]
      },
      {
        name: 'the cabinet',
        steps: [
          {
            say: 'Floorboards for the inside, back to front.',
            parts: row(5, i =>
              both(s => ['pinboard', [12.5, 9], (i + (s > 0)) % 2 ? 'pinwood' : 'tan', s * 6.25, F, r3(-19.4 + i * 9.2)])
            ).flat()
          },
          {
            say: 'First course along the left. Eleven long bricks and a short one.',
            parts: [
              ...row(11, i => ['brick', [4, 1], i % 2 ? 'pincab' : 'pincab2', -13, F, -22 + i * 4, 1]),
              ['brick', [2, 1], 'white', -13, F, 21, 1]
            ]
          },
          {
            say: 'The same again on the right. Cabinets are symmetrical. Pinball is not.',
            parts: [
              ...row(11, i => ['brick', [4, 1], i % 2 ? 'pincab' : 'pincab2', 13, F, -22 + i * 4, 1]),
              ['brick', [2, 1], 'white', 13, F, 21, 1]
            ]
          },
          {
            say: 'The front, first course. Leave the gap. Doors go there.',
            parts: both(s => row(3, i => ['brick', [3, 1], i % 2 ? 'white' : 'pincab', s * (6 + i * 3), F, 22.5])).flat()
          },
          {
            say: 'Two more courses on both sides of the gap.',
            parts: [1, 2].flatMap(k =>
              both(s =>
                row(3, i => ['brick', [3, 1], (i + k) % 2 ? 'white' : 'pincab', s * (6 + i * 3), r3(F + k * 1.2), 22.5])
              ).flat()
            )
          },
          {
            say: 'The back is nine heavy blocks. They carry the scoreboard, so no gaps.',
            parts: [0, 1, 2].flatMap(k =>
              [-9, 0, 9].map((x, i) => ['pinblock', [9, 2.8], (i + k) % 2 ? 'pincab2' : 'pincab', x, r3(F + k * 2.8), -25])
            )
          },
          {
            say: 'Tilda, tilt inspector. She checks that the machine is level and that nobody is shaking it.',
            parts: fig('pintilda', -9.6, 25.6)
          }
        ]
      },
      {
        name: 'the works',
        steps: [
          {
            say: 'The transformer. It turns wall power into the gentle sort that bumpers like.',
            parts: [['pintrafo', [], 'grey', -10, 0.6, -18.6]]
          },
          {
            say: 'Coils. Copper wire round a hollow tube, with an iron rod inside. Switch it on and the rod jumps in.',
            parts: [
              [-10.6, 13],
              [-10.6, 9.6],
              [10.6, 13],
              [10.6, 9.6]
            ].map(([x, z]) => ['pincoil', [], 'pincopper', x, 0.6, z])
          },
          {
            say: 'Three more, for the bumpers. That is seven magnets, and every one of them has a temper.',
            parts: [-1.8, 1, 3.8].map(z => ['pincoil', [], 'pincopper', -10.6, 0.6, z])
          },
          {
            say: 'The relay bank. A relay is a switch that is worked by another switch. It is how the machine thinks.',
            parts: [
              ['pinrelay', [], 'pinwood', 10.6, 0.6, -2],
              ['pinrelay', [], 'pinwood', 10.6, 0.6, 3.4]
            ]
          },
          {
            say: 'Three chimes, long, middle and short. The long one is the low one. Tap them on the way past.',
            parts: [2.6, 2.1, 1.6].map((h, i) => [
              'pinchime',
              [h],
              ['gold', 'pinsteel', 'gold'][i],
              r3(-3.4 + i * 1.7),
              0.6,
              -21.6
            ])
          },
          {
            say: 'The score motor turns a stack of cams and counts out big scores five at a time. In the old days you could hear it adding up.',
            parts: [['pinmotor', [], 'steel', 9.6, 0.6, -18.4]]
          },
          {
            say: 'The tilt bob: a brass weight on a wire, inside a ring. If they touch, the game is over. Do not breathe on it.',
            parts: [['pinbob', [], 'gold', 10.4, 0.6, 18]]
          },
          {
            say: 'Cables, tied up in a neat loom. The colours mean something. Watts has written it down somewhere.',
            parts: [
              ['pinloom', [22], 'red', -11.8, 0.6, 0],
              ['pinloom', [22], 'blue', 11.8, 0.6, -3]
            ]
          },
          {
            say: 'Six posts, to hold up the playfield.',
            parts: both(s => [-14, -8, 6].map((z, i) => ['pinpost', [r3(Y(z) - 0.4 - 0.6)], 'pinwood', s * 7.4, 0.6, z])).flat()
          },
          {
            say: 'Watts, electrician. He wears a bulb so that you can see when he is working.',
            parts: fig('pinwatts', 3.2, 1.4, 0.6)
          }
        ]
      },
      {
        name: 'the side panels',
        steps: [
          {
            say: 'Left side, three back panels. Each is a little lower than the one behind it.',
            parts: [0, 1, 2].map(i => side(-1, i))
          },
          { say: 'Three more, down to the front.', parts: [3, 4, 5].map(i => side(-1, i)) },
          { say: 'Right side, from the back.', parts: [0, 1, 2].map(i => side(1, i)) },
          { say: 'And down to the front. The top edge is the slope of the whole game.', parts: [3, 4, 5].map(i => side(1, i)) },
          {
            say: 'Two doors, on hinges. The slots are for tokens. The button is for getting your token back. It has never worked.',
            parts: both(s => ['pindoor', [s], s < 0 ? 'white' : 'pinsteel', s * 2.25, F, 22.5, 0, s < 0 ? 1 : 2])
          },
          {
            say: 'The front bar. It locks the lot together, and it is where the hands go.',
            parts: both(s => ['pinbar', [13.5], 'pinsteel', s * 6.75, 4, 22.5])
          }
        ]
      },
      {
        name: 'the playfield',
        steps: [
          {
            say: 'Two plates at the back. They sit on the posts and lean towards the player.',
            parts: both(s => ['pinplate', [12.5, 9, s, 0], s < 0 ? 'pinfield' : 'pinfield2', s * 6.25, r3(Y(-18.5)), -18.5])
          },
          ...[1, 2, 3, 4].map(i => ({
            say: [
              '',
              'Two more. The lines are a map of the mountain, and every line is the same height above the sea.',
              'The middle pair. Goodbye, transformer.',
              'Next pair. Run a finger down it. That is the last time it will be clean.',
              'And the front two. That closes the lid on the works.'
            ][i],
            parts: both(s => [
              'pinplate',
              [12.5, 9, s, i],
              s < 0 === !(i % 2) ? 'pinfield' : 'pinfield2',
              s * 6.25,
              r3(Y(-18.5 + i * 9)),
              -18.5 + i * 9
            ])
          })),
          {
            say: 'The apron at the bottom. Lost balls go under it. It has a card with the rules, in very small writing.',
            parts: [on('pinapron', [], 'pincab', -1, 21.2)]
          },
          {
            say: 'Professor Marble, mathematics. Has calculated the perfect shot. Has never hit it.',
            parts: fig('pinmarble', 15.9, 22.6)
          }
        ]
      },
      {
        name: 'the rails',
        steps: [
          {
            say: 'The arch, in six pieces, right round the top. A smooth curve steers a ball without slowing it down.',
            parts: row(6, i => {
              const a = Math.PI + ((i + 0.5) * Math.PI) / 6,
                x = 12.2 * Math.cos(a),
                z = -10 + 12.2 * Math.sin(a);
              return ['pinarch', [i], 'pinsteel', r3(x), r3(Y(z)), r3(z)];
            })
          },
          {
            say: 'Two mountains fill in the corners. Decoration. Also, balls used to live there.',
            parts: both(s => on('pincorner', [s], 'pinsnow', s * 10, -21))
          },
          {
            say: 'The plunger lane, in three long rails. This is the road up.',
            parts: [-4.6, 5.4, 15.4].map((z, i) => on('pinrail', [0, 10, 0.2, 1.2], 'pinsteel', 10.2, z))
          },
          {
            say: 'One rail for the lane on the left, and two short ones that make a roof.',
            parts: [rail('orbit'), rail('roofA'), rail('roofB')]
          },
          { say: 'The snow slide. Balls that come off the arch roll down it to the bumpers.', parts: [rail('slide')] },
          {
            say: 'Four little fences at the top. The three gaps are for the letters E, L and F.',
            parts: ['e1', 'e2', 'e3', 'e4'].map(k => rail(k, 'white', 1))
          },
          {
            say: 'And the letters themselves, flat in the floor.',
            parts: PINW.lanes.map((x, i) => on('pinmark', ['ELF'[i]], 'gold', x, -14.4))
          },
          {
            say: 'Two gates, a short one and a long one. They open one way and shut the other. A ball can go through, but it cannot change its mind.',
            parts: PINW.gates.map((g, i) =>
              on('pingate', [r3(g.b[0] - g.a[0]), r3(g.b[1] - g.a[1])], 'red', (g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2)
            )
          },
          {
            say: 'Rails for the two lanes at the bottom, left and right. The inside lane feeds the flipper. The outside lane feeds nobody.',
            parts: ['inL', 'inL2', 'inR', 'inR2'].map(k => rail(k, 'pinsteel', 1))
          }
        ]
      },
      {
        name: 'the bouncy parts',
        steps: [
          {
            say: 'Three bumper rings. When the ball touches the skirt, the ring snaps down and squeezes it away. Fast.',
            parts: PINW.bumps.map(([x, z]) => on('pinring', [], 'white', x, z))
          },
          {
            say: 'Three caps on top. Red, gold and green, like a very angry traffic light.',
            parts: PINW.bumps.map(([x, z], i) => on('pincap', [i], ['red', 'gold', 'pinpine'][i], x, z, 0, 1.1))
          },
          {
            say: 'Slingshots. A rubber band, stretched round three posts, with a kicker behind the long side.',
            parts: S.map((q, i) => on('pinsling', [i], 'pinrubber', i ? 5 : -7, 12.2))
          },
          {
            say: 'Covers for the slingshots, so nobody loses a mitten.',
            parts: S.map((q, i) => on('pinslingtop', [i], i ? 'pinpine' : 'red', i ? 5 : -7, 12.2, 0, 1.15))
          },
          {
            say: 'Four rubber posts on the ends of the rails. Rubber turns a crash into a bounce.',
            parts: [
              [-10.1, 9.4],
              [8.1, 9.4],
              [2.6, 1],
              [5.8, 1]
            ].map(([x, z]) => on('pinstud', [], 'pinrubber', x, z))
          },
          {
            say: 'Three round targets on the right. Hit all three and the outside lanes are guarded again.',
            parts: PINW.stands.map(([x, z], i) => on('pinstand', [i], ['red', 'gold', 'pinpine'][i], x, z))
          }
        ]
      },
      {
        name: 'the ski run',
        steps: [
          {
            say: 'The ski ramp, bottom half. It needs a clean, fast shot. Slow ones come back and apologise.',
            parts: [on('pinramp', [0], 'pinice', 4.2, -1)]
          },
          { say: 'The top half. From here it is wire.', parts: [on('pinramp', [1], 'pinice', 4.2, -5)] },
          {
            say: 'Three supports. One by the ramp, and two that hold on to the rail on the left.',
            parts: [
              on('pinprop', [r3(pinAt(2.4).h - 0.12), 0], 'pinsteel', PINW.prop[0], PINW.prop[1]),
              ...[-7.8, 0.4].map(z => {
                const p = pinAt(null, z);
                return on('pinprop', [r3(p.h - 1.32), r3(p.x + 9.8)], 'pinsteel', -9.8, z, 0, 1.2);
              })
            ]
          },
          {
            say: 'Two lengths of wire track, bending left behind the bumpers. Two rails, one ball, no brakes.',
            parts: [0, 1].map(i => pinWirePart(i))
          },
          {
            say: 'And two more, down the left side. It lets the ball out right in front of the left flipper. That is deliberate.',
            parts: [2, 3].map(i => pinWirePart(i))
          },
          {
            say: 'Slalom flags beside the ramp. The ball ignores them. It is a ball.',
            parts: [
              [2.6, -1.8, 'red'],
              [5.8, -1.8, 'gold'],
              [2.6, -4.8, 'gold'],
              [5.8, -4.8, 'red']
            ].map(([x, z, c]) => on('pinflag', [], c, x, z, 0, r3(pinRise(z) + 0.85)))
          },
          {
            say: 'Plunk, plunger tester. The saucepan is protective equipment. He rode the ski run in it.',
            parts: fig('pinplunk', 16.4, 26)
          }
        ]
      },
      {
        name: 'the chalet and the cave',
        steps: [
          {
            say: 'The chalet, under the little roof you made earlier. The machinery for the letters is in the cellar.',
            parts: [on('pinchalet', [], 'pinwood', -8.4, -3.9)]
          },
          { say: 'The rail in front of it, for the letters to stand against.', parts: [rail('bank')] },
          {
            say: 'S, N, O and W. Hit one and it drops through the floor. Drop all four and somebody wakes up.',
            parts: PINW.drops.map(([x, z], i) => on('pindrop', ['SNOW'[i]], ['red', 'white', 'pinpine', 'gold'][i], x, z, 8 + i))
          },
          { say: 'Three rails for the back of the cave.', parts: ['caveA', 'caveB', 'caveC'].map(k => rail(k, 'grey', 1.4)) },
          {
            say: 'A round hole in the floor. Balls stop here for a rest. It is called a saucer, although nobody has ever put a cup on it.',
            parts: [on('pinhole', [], 'black', ...PINW.cave)]
          },
          { say: 'The rocks of the cave, with snow on top.', parts: [on('pincave', [], 'grey', 8, -5.6)] },
          {
            say: 'And Kevin. Body first, then the arms. He is a yeti. He is friendlier than he looks, and he looks quite friendly.',
            parts: [
              ['pinkevin', [], 'pinfur', 8, 6.75, -7.55, 0, 13],
              ...both(s => ['pinkarm', [s], 'pinfur', r3(8 + s * 1.25), 9.85, -7.55, 0, s < 0 ? 14 : 15])
            ]
          },
          {
            say: 'Kevin’s head. He would like it known that the snow gets everywhere.',
            parts: [['pinkhead', [], 'pinfur', 8, 10.05, -7.55, 0, 13]]
          }
        ]
      },
      {
        name: 'the flippers',
        steps: [
          {
            say: 'The spinner, in the lane on the left. A frame, then a paddle that turns every time a ball goes under it.',
            parts: [on('pinspinb', [], 'pinsteel', ...PINW.spin), on('pinspin', [], 'gold', ...PINW.spin, 6, 1.25)]
          },
          {
            say: 'Left flipper. Pointing down, that is how it rests. The rubber side faces up the hill.',
            parts: [on('pinflipper', [0], 'white', ...PINW.flip.at[0], 3)]
          },
          {
            say: 'Right flipper, the mirror image. Now it is a pinball machine. Before, it was a slope.',
            parts: [on('pinflipper', [1], 'white', ...PINW.flip.at[1], 4)]
          },
          {
            say: 'The plunger’s housing, at the bottom of the lane, then the plunger. Pull, let go, stand back.',
            parts: [on('pinhouse', [], 'black', 11.2, 21), on('pinpush', [], 'pinsteel', 11.2, 20.2, 5)]
          },
          {
            say: 'Lamps in the floor, six of them. Each one marks something worth hitting.',
            parts: PINLAMPS.slice(0, 6).map(q => on('pinlamp', [q[2]], q[3], q[0], q[1]))
          },
          {
            say: 'And six more, further up. When a lamp is on, it wants a ball.',
            parts: PINLAMPS.slice(6).map(q => on('pinlamp', [q[2]], q[3], q[0], q[1]))
          }
        ]
      },
      {
        name: 'the backbox',
        steps: [
          {
            say: 'A shelf across the back blocks, in two halves.',
            parts: both(s => ['pinhead', [13.5], 'pinsteel', s * 6.75, 8.8, -25])
          },
          {
            say: 'Two sides and three back panels. This is where the machine shows off.',
            parts: [
              ...both(s => ['pinheadside', [], 'pincab', s * 13, 9.4, -25]),
              ...[-8.3, 0, 8.3].map((x, i) => ['pinheadback', [8.3], 'pinnight', x, 9.4, -26])
            ]
          },
          {
            say: 'Three mountains and their snow. The tall one is called Old Slippery.',
            parts: [
              [-7.6, 5, 0],
              [6.6, 5.6, 1],
              [-0.6, 7, 2]
            ].map(([x, h, i]) => ['pinpeak', [h, r3(5 + i * 0.6)], ['blue', 'steel', 'navy'][i], x, 9.4, r3(-25.2 + i * 0.5)])
          },
          {
            say: 'The score window. Seven digits, each made of seven little lamps. You only need seven lines to draw any number. Try it.',
            parts: [['pinscore', [], 'black', 0, 9.6, -23.7]]
          },
          {
            say: 'Two loudspeakers. They only know nine tunes.',
            parts: both(s => ['pinhorn', [], 'pinsteel', s * 10.75, 11, -23.9])
          },
          { say: 'The roof, in two halves.', parts: both(s => ['pinhat', [13.7], 'pincab2', s * 6.85, 20, -25]) },
          {
            say: 'The name, in eight tiles. They hang from the front of the roof. Snowball, one word.',
            parts: word('SNOWBALL', -8.75, 2.5, 17, -23.9, ['red', 'white'])
          },
          {
            say: 'Penny, tokens and prizes. She has given away one prize. She still talks about it.',
            parts: fig('pinpenny', 9.6, 26.2)
          }
        ]
      },
      {
        name: 'the last bits',
        steps: [
          {
            say: 'Lights along the roof, seven of them.',
            parts: row(7, i => ['pinlamp', ['top'], ['pinlit', 'red', 'pinlit', 'pinpine'][i % 4], -12 + i * 4, 20.6, -23.4])
          },
          {
            say: 'Giant tokens, in three stacks. They also make good stairs. That is not an accident.',
            parts: [...tok(15.4, 17.4, 2), ...tok(15.4, 13.8, 4), ...tok(15.4, 10.2, 6)]
          },
          {
            say: 'A lift at the back: a plate, a pole in two sections and a plate at the top. For cleaning the snowball.',
            parts: [
              ['pinlift', [], 'gold', 17, F, -25],
              ['pinliftpole', [], 'pinsteel', 19, F, -25],
              ['pinliftpole', [], 'pinsteel', 19, r3(F + 10.6), -25],
              ['pinlift', [1], 'gold', 9.6, 21, -25]
            ]
          },
          {
            say: 'A box for short players to stand on. Everybody is short, next to this machine.',
            parts: [['pinstool', [], 'pinwood', 0, F, 25.4]]
          },
          {
            say: 'The giant snowball on the roof. It has run away twice already. Hence the name.',
            parts: [['pinglobe', [], 'pinsnow', 0, 21, -25, 0, 7]]
          },
          {
            say: 'And the ball. Solid steel, polished until you can see your own face looking worried. Last piece. Go on.',
            parts: [on('pinball', [], 'pinsteel', ...PINW.rest, 12, PINW.R)]
          }
        ]
      }
    ];
  }
};
// the lamps in the floor: [x, z, what it is for, colour]
const PINLAMPS = [
  [-11.1, 10.6, 'dot', 'pinRed'],
  [9.1, 10.6, 'dot', 'pinRed'],
  [-1, 9.4, 'big', 'pinDim'],
  [-3, 7.2, 'dot', 'pinDim'],
  [1, 7.2, 'dot', 'pinDim'],
  [-1, 5, 'dot', 'pinDim'],
  [4.2, 3, 'arrow', 'pinGrey'],
  [8, 1, 'arrow', 'pinGreen'],
  [-10.9, 3.4, 'arrow', 'pinGold'],
  [-6.4, 0.6, 'dot', 'pinRed'],
  [7.6, 4.4, 'dot', 'pinGold'],
  [-1, -1, 'dot', 'pinRed']
];
// one length of the wire track, as a piece: a quarter of what is left of the way after the ramp
const pinWirePart = i => {
  const W = pinPath(),
    a = W.findIndex(p => p.z < -6.6),
    n = W.length - 1 - a,
    m = W[Math.round(a + ((i + 0.5) * n) / 4)];
  return [
    'pinwire',
    [i],
    'pinsteel',
    Math.round(m.x * 1000) / 1000,
    Math.round(m.y * 1000) / 1000,
    Math.round(m.z * 1000) / 1000
  ];
};
