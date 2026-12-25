/* ============================================================
   THE FAMILY FIRM. Two brothers, one shop, a van, a drain snake with a nice face, and a pipe that goes a long way down. All drawn here.
   The shop stands at the back, the Down Pipe is on the left, the van on the right, and the way out is over the pavement in front.
   Groups: 1 left half of the front, 2 right half, 3 the snake, 4 its neck and head, 5 the wheel of the big tap, 6 the water out of it
   ============================================================ */
const PLUMBCO = 'Silva Bros.'; // the name over the door, and the only place it is written. A copy for other families puts another name here: up to 13 letters, dots and spaces. A dot is part of the letter before it, because saved builds count the pieces
Object.assign(COL, {
  plumbWall: '#d9734a',
  plumbWall2: '#c25f3b',
  plumbCream: '#fff0d2',
  plumbPave: '#a9bccf',
  plumbTile: '#dce8f2',
  plumbTurq: '#16b3b0',
  plumbDeep: '#0f6f78',
  plumbCop: '#d98a4e',
  plumbCop2: '#b4662f',
  plumbPlum: '#7b45b8',
  plumbSun: '#ffc93c',
  plumbLamp: '#ffe68f',
  plumbWater: '#4fb8ee',
  plumbSteel: '#aebccb',
  plumbIron: '#4c5a6b',
  plumbRust: '#c2551f',
  plumbMoss: '#8fae5a',
  plumbRose: '#ff7f8f'
});
// where the pipe, the tap and the snake are. x and z of their middles
const PLUMBW = { px: -10.4, pz: 8, ph: 3.2, tx: 4.8, tz: -11, ox: 11.2, vx: 11, vz: 6, sx: 9, sz: 16.6 };
SETS.plumbers = {
  id: 'plumbers',
  name: PLUMBCO + ' Plumbing',
  short: 'plumbing shop',
  sheet: 'Drawing 1313, revision 4',
  figs: {
    plumbelbow: 'Elbow',
    plumbtee: 'Tee',
    plumbauntie: 'Auntie Valve',
    plumbgauge: 'Inspector Gauge',
    plumbgasket: 'Gasket',
    plumbglug: 'Glug',
    plumbpuddle: 'Mrs. Puddle'
  },
  items: {
    hat: {
      plumbelbow: 'Cave helmet',
      plumbtee: 'Bobble hat',
      plumbauntie: 'Hair and headset',
      plumbgauge: 'Pressure hat',
      plumbgasket: 'Spring cap',
      plumbglug: 'Somebody’s sock',
      plumbpuddle: 'Umbrella hat'
    },
    gear: {
      plumbelbow: 'Pipe wrench',
      plumbtee: 'Plunger',
      plumbauntie: 'Telephone',
      plumbgauge: 'Clipboard',
      plumbgasket: 'Oil can',
      plumbglug: 'The other sock',
      plumbpuddle: 'Bucket'
    }
  },
  blurb: 'Two brothers, one van, and a pipe with a whole level at the bottom of it.',
  ending:
    'Every joint is tight, {name}. The shop is open, the tap works, and the Down Pipe is waiting. There is a job at the bottom of it.',
  box: ['#0d4f63', '#1fb7a6', '#ffd27a'],
  notes: [
    'A 32 by 40 stud street corner. It slopes one snowflake in forty, so the water knows where to go.',
    'The Down Pipe. Eight curved sections. Water pushes harder the deeper you go, so the joints overlap.',
    'The shop floor. The counter, the fittings, and one demonstration toilet. It is not connected. Please.',
    'Ground floor walls. The front hangs on hidden hinges and opens in two halves.',
    'The flat upstairs, where the brothers live. The sink has dripped since they moved in. They are waiting for a plumber.',
    'Upper walls. Warm bricks outside, warm pipes inside.',
    'The roof, with a water tank. Height makes pressure: ten metres up is one whole atmosphere more.',
    'The sign. One part for each letter, so spelling is now an engineering job.',
    'The big tap. It is real. It works. Somebody will ask why, and the answer is that it was that or a flag.',
    'The yard. A boiler, a pipe rack, and Gasket, who is also partly boiler.',
    'The van, from the ground up. Four wheels, one ladder, no brakes worth mentioning. It is parked.',
    'The van, upwards. There is a place for everything, and everything is in the other place.',
    'Coil, the drain snake. He goes round bends for a living.'
  ],
  bagDone: [
    'The street is down. The drain cover fits, which has never happened before.',
    'The Down Pipe is in. I called into it. Something called back, and it had better manners than me.',
    'The shop has a floor. The toilet is for looking at.',
    'Walls up. Tap one. That hollow note is the hot water.',
    'The flat is furnished. There is a duck in the bath, and he will not discuss it.',
    'Two storeys, dead plumb. Plumb is a real word for upright. It comes from the lead weight on the string.',
    'The tank is full. It weighs as much as four reindeer, and complains about as often.',
    'The sign is up and it is spelled right. I checked it backwards as well.',
    'The tap turns. Remember which way is off. I say this from experience.',
    'The boiler is lit. Gasket is standing next to it for the company.',
    'She has wheels. I did the lights, the ladder is next, and the biscuits go in the door.',
    'The van is ready. One bag left, and it is looking at me through the paper.'
  ],
  print: {
    stuff: ['terracotta', 'plumber’s turquoise', 'polished brass'],
    top: 'Just the tap to go. It is hollow all the way through. Nobody sneeze.'
  },
  view: {
    turn: -0.3,
    mid: [0, 7.6, 0],
    r: 26.5,
    low: 99,
    ks: 0.52,
    plan: [0, 4.6, 0],
    planR: 14.2,
    planX: 24,
    box: [0, 4.8, -0.4],
    boxR: 12.6,
    boxEl: 0.24,
    end: [0, 8.2, 0],
    endR: 26.5,
    free: [0, 7, 1],
    freeR: 26,
    inside: [2, 4],
    pageZ: 0,
    printTop: 11,
    heart: -8,
    w: 32,
    front: 20.5,
    high: 19,
    highAt: [0, -10],
    tall: '14 bricks high',
    shadow: [56, 68, 0, 0.27, 0.285],
    reach: [36, -40, 42]
  },
  words: {
    open: ['Open it', 'Close it'],
    cap: ['Tap on', 'Tap off'],
    beast: 'Snake',
    start: [1, 0, 1],
    openSnd: 'stone',
    beastSnd: 'plumbcoil',
    poke: 'Pat him'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.25, -4, p.z * 0.2]
      : p.g === 3 || p.g === 4
        ? [(p.x - 9) * 0.9 + 2, (p.y - 1) * 0.8 + 1, (p.z - 16.6) * 0.9 + 3]
        : p.g === 5 || p.g === 6 || /^plumbtap/.test(p.t)
          ? [(p.x - 5) * 0.5 + 1, p.y * 0.6 - 1, 0]
          : p.z < -1.4 && p.x > -8.4 && p.x < 8.4
            ? [p.x * 0.6, p.y * 0.8, (p.z + 10) * 0.6 - 2]
            : [p.x * 0.5, p.y * 0.6 + 0.5, p.z * 0.35],
  moves(G, o) {
    const W = PLUMBW,
      w = o.wake || 0,
      h = o.hit || 0,
      c = o.cap || 0;
    G[1].copy(pivot(-6, 0, -2.5, 0, -1.5 * o.open, 0));
    G[2].copy(pivot(6, 0, -2.5, 0, 1.5 * o.open, 0));
    const k = 1 + w * 0.02 * Math.sin(NOW * 1.7) + h * 0.12;
    G[3]
      .makeTranslation(W.sx, 0.4, W.sz)
      .multiply(M4().makeScale(1, k, 1))
      .multiply(M4().makeTranslation(-W.sx, -0.4, -W.sz));
    G[4]
      .makeTranslation(0, (k - 1) * 2.4 + h * 0.7, 0)
      .multiply(
        pivot(
          W.sx,
          2.4,
          W.sz,
          w * 0.05 * Math.sin(NOW * 1.3) - h * 0.2,
          w * 0.28 * Math.sin(NOW * 0.8),
          w * 0.05 * Math.sin(NOW * 1.9) + h * 0.2 * Math.sin(NOW * 22)
        )
      );
    G[5].copy(pivot(W.tx, 16, W.tz, 0, c * 4.7124, 0));
    G[6]
      .makeTranslation(W.ox, 13.3, W.tz)
      .multiply(
        M4().makeScale(
          c > 0.3 ? 1 + 0.04 * Math.sin(NOW * 23) : 0.001,
          Math.max(0.001, clamp(c * 2 - 1)),
          c > 0.3 ? 1 + 0.04 * Math.sin(NOW * 19) : 0.001
        )
      )
      .multiply(M4().makeTranslation(-W.ox, -13.3, -W.tz));
  },
  beast: {
    groups: [3, 4],
    at: [PLUMBW.sx, 0.4, PLUMBW.sz],
    r: 3.6,
    name: 'Coil the drain snake',
    part: 'the snake',
    bite: 'He nudged you back. Snakes have no hands, so that was a handshake.',
    feet: [
      [0, 0],
      [1.8, 0],
      [-1.8, 0],
      [0, 1.8],
      [0, -1.8]
    ]
  },
  lever: {
    at: [-3.7, 0.4, 5.4],
    say: ['Open', 'Close'],
    tip: 'The lever with the red knob opens the whole front. The big pipe goes to work: stand beside it and press Go down.'
  },
  gate: { types: ['gdoor'], at: [0, -2.5, 0.8], r: 4.6, drop: 4.9 },
  lifts: [
    [-2.6, 1.4, -12.6],
    [-2.6, 6.2, -12.6],
    [-2.6, 11.4, -12.6]
  ],
  cogs: [
    [0, 1.8, 18.4],
    [-14.4, 1.8, 13.4],
    [PLUMBW.px, 5, PLUMBW.pz],
    [4.6, 2.7, -5],
    [-5.4, 2.6, -8.6],
    [3.2, 7.8, -9.4],
    [-5.2, 7.8, -4.8],
    [1.4, 12.7, -8.8],
    [5.8, 12.7, -15.8],
    [11, 7, 5.6],
    [-12, 1.8, -17.6],
    [12, 3, -5.6],
    [14.6, 1.8, 18.6]
  ],
  clues: {
    2: 'The cog over the Down Pipe: go up the two steps, then double jump onto the rim. You can stand on the dark part. It is much deeper than it looks, but not from up there.',
    9: 'The cog on the van: double jump onto the front of it, then up onto the roof. The ladder is only for show. It is my best ladder.'
  },
  chat: {
    plumbelbow: [
      'I am the bent one. In pipes, an elbow is how you get round a corner.',
      'There is a job down the pipe. It leaks in six places. I counted five, got wet, and counted again.',
      'Land on a rusty and it comes up shiny. They complain first and thank you after. Same as my brother.'
    ],
    plumbtee: [
      'I am the one with three ends. A tee joint goes left, right and up. I also cannot decide.',
      'Lefty loosey, righty tighty. Unless you are upside down, and in our trade you usually are.',
      'My record for the Long Drain is on the wall. Do not look at the wall.'
    ],
    plumbauntie: [
      `${PLUMBCO} Plumbing, please hold. Not you, dear. You are fine.`,
      'Somebody rang to say their tap says moo. I have sent it to the vet.',
      'A drip a second fills dozens of baths a year. I worked it out during a very dull phone call.'
    ],
    plumbgauge: [
      'Pressure is how hard it pushes. Flow is how much goes past. People mix them up. I have a form for those people.',
      'I inspected the big tap. It is a tap. It is big. Passed.',
      'My hat reads four bar. If it reads nine, stand over there.'
    ],
    plumbgasket: [
      'A gasket is the soft thing between two hard things. It is the most important job there is.',
      'BEEP. I am watertight up to the ears. Do not test the ears.',
      'The boiler is my cousin. We both run hot and rattle.'
    ],
    plumbglug: [
      'You flush it, I file it. Socks on the left, spoons on the right.',
      'I live in the bend. It is called a trap. It keeps the smells down there with me, and I like them.',
      'I did not steal the sock. The sock came to me.'
    ],
    plumbpuddle: [
      'It started as a drip. Now I have a lake with a kitchen in it.',
      'The boys said they would come at nine. They did not say which nine.',
      'I wear the umbrella indoors. That is the sort of week it has been.'
    ]
  },
  sky: ['#0c3b63', '#3fb6b4', 0.45],
  beam: [0, 18, 0.5, -10],
  pieceNames: {
    plumbslab: 'Floor slab',
    win: 'Window',
    gdoor: 'Shop door',
    pil: 'Corner',
    trim: 'Trim',
    rail: 'Railing',
    liftpad: 'Lift',
    stool: 'Stool',
    table: 'Table',
    barrel: 'Barrel',
    lamp: 'Lamp post',
    lamphead: 'Lamp',
    hydrant: 'Hydrant',
    postbox: 'Postbox',
    seat: 'Bench',
    plant: 'Pot plant',
    step: 'Step',
    plumbgrid: 'Drain cover',
    plumbpool: 'Puddle',
    plumbfoot: 'Footing',
    plumbtube: 'Curved pipe section',
    plumblip: 'Rim section',
    plumbhole: 'The dark part',
    plumblid: 'Pipe lid',
    plumbarrow: 'Way down',
    plumbdesk: 'Counter',
    plumbfits: 'Shelf of fittings',
    plumbloo: 'Demonstration toilet',
    plumbbunk: 'Bunk',
    plumbbath: 'Bathtub',
    plumbducky: 'Duck',
    plumbsink: 'Dripping sink',
    plumbtank: 'Water tank',
    plumbtankleg: 'Tank stand',
    plumbtanktop: 'Tank roof',
    plumbboard: 'Sign board',
    plumbletter: 'Letter',
    plumbtrade: 'Trade sign',
    plumbawn: 'Awning',
    plumbtapfoot: 'Tap foot',
    plumbtapbody: 'Tap body',
    plumbtaparm: 'Spout',
    plumbtapend: 'Spout end',
    plumbtapwheel: 'Tap wheel',
    plumbtapwater: 'Water',
    plumbbasin: 'Splash pool',
    plumbboiler: 'Boiler',
    plumbflue: 'Chimney pipe',
    plumbdial: 'Pressure dial',
    plumbrack: 'Pipe rack',
    plumbbend: 'Wall pipe',
    plumbchas: 'Van floor',
    plumbwheel: 'Wheel',
    plumbbumper: 'Bumper',
    plumbcab: 'Cab',
    plumbscreen: 'Windscreen',
    plumbbox: 'Van side',
    plumbroof: 'Van roof',
    plumbdoors: 'Back doors',
    plumbladder: 'Ladder',
    plumbload: 'Pipes on the roof',
    plumblight: 'Headlight',
    plumbring: 'Coil',
    plumbneck: 'Neck',
    plumbface: 'Snake head',
    plumbball: 'Eye',
    plumbbrush: 'Tail brush',
    plumbscarf: 'Scarf'
  },
  bags() {
    const F = 0.4,
      W = PLUMBW,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r3 = v => Math.round(v * 1000) / 1000;
    const fig = (who, x, z, y = F) => {
      const c = {
        plumbelbow: ['plumbTurq', 'skin', 'white'],
        plumbtee: ['plumbPlum', 'skin', 'plumbSun'],
        plumbauntie: ['plumbRose', 'skin2', 'white'],
        plumbgauge: ['grey', 'skin', 'plumbIron'],
        plumbgasket: ['plumbSteel', 'plumbSteel', 'orange'],
        plumbglug: ['brown', 'plumbMoss', 'plumbRose'],
        plumbpuddle: ['navy', 'skin2', 'plumbSun']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // one storey of the shop, 16 by 16: corners, a course of brick, and windows or more brick on top
    const Z = [-14, -10, -6],
      X = [-4, 0, 4],
      corners = (y, c) =>
        [
          [-7, -17],
          [7, -17],
          [-7, -3],
          [7, -3]
        ].map(([x, z]) => ['pil', [], c, x, y, z]),
      wc = i => (i % 2 ? 'plumbWall2' : 'plumbWall');
    const back = (y, n) => row(n, k => X.map((x, i) => ['brick', [4, 1], wc(i + k), x, r3(y + k * 1.2), -17.5])).flat(),
      course = y => both(s => Z.map((z, i) => ['brick', [4, 1], wc(i), s * 7.5, y, z, 1])).flat(),
      glass = y => both(s => Z.map(z => ['win', [4], 'plumbCream', s * 7.5, y, z, 1])).flat();
    const slab = (y, t = 'flat') =>
        [-14, -6].flatMap(z => [-4, 4].map(x => [t, t === 'flat' ? [8, 8] : [], 'plumbTile', x, y, z])),
      trim = (y, c) => [
        ...both(s => [-4, 4].map(x => ['trim', [8], c, x, y, s < 0 ? -18 : -2, s < 0 ? 2 : 0])).flat(),
        ...both(s => [-14, -6].map(z => ['trim', [8], c, s * 8, y, z, s < 0 ? 3 : 1])).flat()
      ];
    const quarter = (x, z, f) => row(4, r => f(x, z, r)),
      van = (t, a, c, y, z, x = 0, r = 0) => [t, a, c, r3(W.vx + x), y, r3(W.vz + z), r];
    const name = [...PLUMBCO.toUpperCase().slice(0, 13)],
      wide = q => (({ M: 5, W: 5, N: 4, ' ': 2, '.': 2 })[q] || 3) * 0.34 + 0.3,
      all = name.reduce((n, q) => n + wide(q), 0),
      squash = Math.min(1, 13.6 / all),
      letters = name
        .map((q, i) => [
          name[i + 1] === '.' ? q + '.' : q,
          r3((name.slice(0, i).reduce((n, v) => n + wide(v), 0) + wide(q) / 2 - all / 2) * squash)
        ])
        .filter(([q]) => q !== ' ' && q !== '.'),
      half = Math.ceil(letters.length / 2),
      put = L => L.map(([q, x]) => ['plumbletter', [q], 'plumbLamp', x, 12.05, -2.3]);
    return [
      {
        name: 'the street',
        steps: [
          {
            say: 'Four base slabs of pavement. Flat enough to roll a marble on, which I did.',
            parts: [-8, 8].flatMap(x => [-10, 10].map(z => ['base', [16, 20], 'plumbPave', x, 0, z]))
          },
          {
            say: 'The path to the door. Five tiles.',
            parts: row(5, i => ['tile', [4, 4], i % 2 ? 'plumbTurq' : 'plumbCream', 0, F, 16 - i * 4])
          },
          {
            say: 'A path across, from the big pipe to the van. Plumbers walk it forty times a day.',
            parts: [-1, 1].map(s => ['tile', [4, 4], 'plumbTurq', s * 4, F, 12])
          },
          {
            say: 'Two lamp posts, then their lamps. Water and electricity: we keep them on separate days.',
            parts: [
              ...both(s => ['lamp', [], 'plumbIron', s * 5.2, F, 19]),
              ...both(s => ['lamphead', [], 'glow', s * 5.2, 5.4, 19])
            ]
          },
          {
            say: 'Two drain covers. The slots are narrow so that wheels and mittens stay up here.',
            parts: [
              ['plumbgrid', [], 'plumbIron', -5.6, F, 15.4],
              ['plumbgrid', [], 'plumbIron', 14.2, F, 13]
            ]
          },
          {
            say: 'Two puddles. They are on the drawing. I do not hide things.',
            parts: [
              ['plumbpool', [], 'plumbWater', -7.4, F, 17.6],
              ['plumbpool', [], 'plumbWater', 4.6, F, 7.6]
            ]
          },
          {
            say: 'A hydrant, a postbox and a bench. The hydrant is the reliable one.',
            parts: [
              ['hydrant', [], 'red', -13.8, F, 18.6],
              ['postbox', [], 'plumbTurq', 14.6, F, 10.6],
              ['seat', [], 'plumbCop', -11, F, 17]
            ]
          },
          { say: 'Mrs. Puddle, customer. She has a small leak. She arrived by boat.', parts: fig('plumbpuddle', -3.4, 15.6) }
        ]
      },
      {
        name: 'the Down Pipe',
        steps: [
          {
            say: 'A square footing. Everything heavy starts with something flat.',
            parts: [['plumbfoot', [], 'plumbIron', W.px, F, W.pz]]
          },
          {
            say: 'Four curved sections make a ring. Same part, four turns.',
            parts: quarter(W.px, W.pz, (x, z, r) => ['plumbtube', [], 'plumbCop', x, 0.8, z, r])
          },
          {
            say: 'Four more on top, one shade darker. A round pipe is the strongest pipe: it has no corner for the pressure to pick on.',
            parts: quarter(W.px, W.pz, (x, z, r) => ['plumbtube', [], 'plumbCop2', x, 2, z, r])
          },
          {
            say: 'The rim, in quarters, with bolts. Tighten opposite bolts first. Always. I will know.',
            parts: quarter(W.px, W.pz, (x, z, r) => ['plumblip', [], 'plumbCop', x, 3.2, z, r])
          },
          {
            say: 'The dark part. It is only a black tile. In play mode it is a great deal more than that.',
            parts: [['plumbhole', [], 'black', W.px, 3.2, W.pz]]
          },
          {
            say: 'Two steps up, on the path side.',
            parts: [
              ['step', [3, 1.4], 'plumbSteel', -7.1, F, W.pz, 1],
              ['step', [3, 0.8], 'plumbSteel', -7.5, 0.9, W.pz, 1]
            ]
          },
          {
            say: 'The lid, on its hinge, and a sign for people who have never seen a downward pipe.',
            parts: [
              ['plumblid', [], 'plumbTurq', W.px, 3.6, 5.1],
              ['plumbarrow', [], 'plumbSun', -14.3, F, 11.4]
            ]
          },
          { say: 'Inspector Gauge. He measures things and is quietly disappointed.', parts: fig('plumbgauge', -14.2, 4.2) }
        ]
      },
      {
        name: 'the shop floor',
        steps: [
          {
            say: 'Four big plates. The shop stands on these, one step above the wet.',
            parts: slab(F, 'plumbslab').map(p => [p[0], p[1], 'plumbSteel', ...p.slice(3)])
          },
          {
            say: 'Floor tiles, two rows. The grey lines between tiles are called grout. It is mostly patience.',
            parts: [0, 1].flatMap(j => X.map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'white' : 'plumbTurq', x, 0.8, Z[j]]))
          },
          {
            say: 'Last row, up to the door.',
            parts: X.map((x, i) => ['tile', [4, 4], i % 2 ? 'white' : 'plumbTurq', x, 0.8, Z[2]])
          },
          {
            say: 'The counter, with a till and a bell. Ring once for service, twice for a flood.',
            parts: [['plumbdesk', [], 'plumbCop', 4.2, 1.2, -7.6]]
          },
          {
            say: 'Two shelves of fittings. Elbows, tees, caps, unions. The brothers were named after the top shelf.',
            parts: [
              ['plumbfits', [], 'plumbDeep', 0.6, 1.2, -16.3],
              ['plumbfits', [], 'plumbDeep', 4.2, 1.2, -16.3]
            ]
          },
          {
            say: 'One demonstration toilet. The S-shaped bend in it holds a little water, and that keeps the smell out. Cleverest bend in the house.',
            parts: [['plumbloo', [], 'white', -5.9, 1.2, -13.9, 1]]
          },
          {
            say: 'The lift, a stool and a pot plant. The plant is the only thing here that wants a drip.',
            parts: [
              ['liftpad', [], 'gold', -2.6, 1.2, -12.6],
              ['stool', [], 'plumbRose', -5.4, 1.2, -5.2],
              ['plant', [], 'green', 6, 1.2, -13.4]
            ]
          },
          {
            say: 'Auntie Valve, telephones. She decides who gets a plumber, so be polite.',
            parts: fig('plumbauntie', 4.2, -10, 1.2)
          }
        ]
      },
      {
        name: 'the lower walls',
        steps: [
          { say: 'Four corner posts.', parts: corners(0.8, 'plumbDeep') },
          {
            say: 'Two courses along the back. The joints are staggered, so a crack has to go the long way round.',
            parts: back(0.8, 2)
          },
          { say: 'Two more courses. That is a proper wall.', parts: back(3.2, 2) },
          { say: 'One course down each side.', parts: course(0.8) },
          { say: 'Six windows on top of it.', parts: glass(2) },
          {
            say: 'The front: a course of brick and a shop window on each side of the door.',
            parts: both(s => [
              ['brick', [4, 1], 'plumbWall', s * 4, 0.8, -2.5, 0, s < 0 ? 1 : 2],
              ['win', [4], 'plumbCream', s * 4, 2, -2.5, 0, s < 0 ? 1 : 2]
            ]).flat()
          },
          {
            say: 'Two doors and a beam over them. They open for anybody who walks up, especially if dripping.',
            parts: [
              ...both(s => ['gdoor', [s], 'plumbTurq', s, 0.8, -2.5, 0, s < 0 ? 1 : 2]),
              ...both(s => ['flat', [2, 1], 'gold', s, 5.2, -2.5, 0, s < 0 ? 1 : 2])
            ]
          },
          {
            say: 'Awnings, so customers can drip in the dry.',
            parts: both(s => ['plumbawn', [], 'plumbTurq', s * 4, 5, -2, 0, s < 0 ? 1 : 2])
          }
        ]
      },
      {
        name: 'the flat upstairs',
        steps: [
          { say: 'The first floor. Four plates.', parts: slab(5.6, 'plumbslab') },
          { say: 'Brass trim, all the way round.', parts: trim(5.6, 'gold') },
          {
            say: 'Nine carpet tiles. The brothers wanted one colour each. This is what a compromise looks like.',
            parts: [0, 1, 2].flatMap(j => X.map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'plumbTurq' : 'plumbPlum', x, 6, Z[j]]))
          },
          {
            say: 'Bunk beds. Elbow sleeps on top. Tee says he chose the bottom one, and we let him say it.',
            parts: [
              ['plumbbunk', [0], 'plumbCop2', 3.9, 6.4, -15.9],
              ['plumbbunk', [1], 'plumbCop2', 3.9, 8, -15.9]
            ]
          },
          {
            say: 'A bath, and then the duck. In that order, or he floats off.',
            parts: [
              ['plumbbath', [], 'white', -5.8, 6.4, -14, 1],
              ['plumbducky', [], 'gold', -5.8, 7.52, -14.6]
            ]
          },
          {
            say: 'The sink. It drips. Both of them have offered to fix it, on Tuesday.',
            parts: [['plumbsink', [], 'plumbTile', -6.3, 6.4, -8.2, 1]]
          },
          {
            say: 'A table, two stools, and the lift.',
            parts: [
              ['table', [], 'plumbCop2', 1.4, 6.4, -6.2],
              ['stool', [], 'plumbSun', -1, 6.4, -6.2],
              ['stool', [], 'plumbPlum', 3.7, 6.4, -6.2],
              ['liftpad', [], 'gold', -2.6, 6.4, -12.6]
            ]
          },
          {
            say: 'Tee. The younger brother by nine minutes, and he brings a plunger to breakfast.',
            parts: fig('plumbtee', 0.4, -9, 6.4)
          }
        ]
      },
      {
        name: 'the upper walls',
        steps: [
          { say: 'Corners again, higher up.', parts: corners(6, 'plumbDeep') },
          { say: 'Two courses along the back.', parts: back(6, 2) },
          { say: 'And two more, up to the roof.', parts: back(8.4, 2) },
          { say: 'A course down each side.', parts: course(6) },
          { say: 'Six more windows. If you see a duck in one, wave.', parts: glass(7.2) },
          {
            say: 'The front, in wide pieces: a course of brick and a big window, twice.',
            parts: both(s => [
              ['brick', [6, 1], 'plumbWall', s * 3, 6, -2.5, 0, s < 0 ? 1 : 2],
              ['win', [6], 'plumbCream', s * 3, 7.2, -2.5, 0, s < 0 ? 1 : 2]
            ]).flat()
          }
        ]
      },
      {
        name: 'the roof',
        steps: [
          {
            say: 'The roof. Four plates with studs, because something is always going to be added to a roof.',
            parts: slab(10.8)
          },
          { say: 'Trim, to match.', parts: trim(10.8, 'gold') },
          {
            say: 'Railings along the back and down the left.',
            parts: [
              ...X.map(x => ['rail', [4], 'plumbCream', x, 11.2, -17.7, 2]),
              ...Z.map(z => ['rail', [4], 'plumbCream', -7.7, 11.2, z, 3])
            ]
          },
          { say: 'Railings down the right.', parts: Z.map(z => ['rail', [4], 'plumbCream', 7.7, 11.2, z, 1]) },
          {
            say: 'A stand for the tank, and the last lift.',
            parts: [
              ['plumbtankleg', [], 'plumbIron', -5, 11.2, -6],
              ['liftpad', [], 'gold', -2.6, 11.2, -12.6]
            ]
          },
          {
            say: 'The tank, then its roof. Water up here pushes the water down there. That is the whole secret of upstairs baths.',
            parts: [
              ['plumbtank', [], 'plumbCop', -5, 12.4, -6],
              ['plumbtanktop', [], 'plumbDeep', -5, 15.4, -6]
            ]
          }
        ]
      },
      {
        name: 'the sign',
        steps: [
          {
            say: 'Two halves of the board. Join them in the middle.',
            parts: both(s => ['plumbboard', [], 'plumbDeep', s * 3.6, 11.2, -2.5])
          },
          {
            say: 'First letters. Read it out as you go. If it makes a noise like a drain, start again.',
            parts: put(letters.slice(0, half))
          },
          { say: 'The rest of the letters. Stand back. Squint. Good.', parts: put(letters.slice(half)) },
          {
            say: 'The trade sign goes over the door, for anybody who thought they sold violins.',
            parts: [['plumbtrade', [], 'plumbCream', 0, 10.82, -1.7]]
          }
        ]
      },
      {
        name: 'the big tap',
        steps: [
          { say: 'A foot, bolted to the roof.', parts: [['plumbtapfoot', [], 'plumbIron', W.tx, 11.2, W.tz]] },
          {
            say: 'The tap body. Inside is a rubber washer on a screw. Screw it down and the water stops. That is all a tap is.',
            parts: [['plumbtapbody', [], 'gold', W.tx, 11.6, W.tz]]
          },
          {
            say: 'The spout, then the end of the spout. It clears the railing by a hand.',
            parts: [
              ['plumbtaparm', [], 'gold', W.tx, 14.2, W.tz],
              ['plumbtapend', [], 'gold', W.ox, 13.3, W.tz]
            ]
          },
          {
            say: 'The wheel. Press Tap on to try it. A big wheel means a small push does a big job.',
            parts: [['plumbtapwheel', [], 'red', W.tx, 16, W.tz, 0, 5]]
          },
          {
            say: 'A pool for it to land in. We learned that one the wet way.',
            parts: [['plumbbasin', [], 'plumbCop', W.ox, F, W.tz]]
          },
          {
            say: 'And the water. It only shows when the tap is on. You are holding a very quiet waterfall.',
            parts: [['plumbtapwater', [], 'plumbWater', W.ox, 1.9, W.tz, 0, 6]]
          }
        ]
      },
      {
        name: 'the yard',
        steps: [
          { say: 'The boiler. It makes the hot in hot water.', parts: [['plumbboiler', [], 'plumbDeep', -11.8, F, -9.4]] },
          {
            say: 'A chimney pipe on top and a pressure dial on the front. Green is good. Red is when we go and look at something else.',
            parts: [
              ['plumbflue', [], 'plumbSteel', -11.8, 5.2, -9.4],
              ['plumbdial', [], 'white', -11.8, 2.9, -7.36]
            ]
          },
          {
            say: 'Two wall pipes, hot and cold, up the back corners.',
            parts: [
              ['plumbbend', [], 'red', -6.9, F, -18.45],
              ['plumbbend', [], 'plumbWater', 6.9, F, -18.45]
            ]
          },
          {
            say: 'The pipe rack. Six sizes. You will always need the seventh.',
            parts: [['plumbrack', [], 'plumbIron', -13.6, F, -2, 1]]
          },
          {
            say: 'Two barrels, for catching things.',
            parts: [
              ['barrel', [], 'plumbCop2', -9.6, F, -15.6],
              ['barrel', [], 'plumbDeep', 14.4, F, -4.6]
            ]
          },
          { say: 'Gasket, robot. He is built from spare parts and good advice.', parts: fig('plumbgasket', -9.6, -4.2) }
        ]
      },
      {
        name: 'the van',
        steps: [
          {
            say: 'Four wheels. Push each one until it stops arguing.',
            parts: [-2.7, 2.7].flatMap(z => both(s => van('plumbwheel', [], 'black', 0.4, z, s * 1.95)))
          },
          { say: 'The van floor.', parts: [van('plumbchas', [], 'plumbIron', 0.9, 0)] },
          {
            say: 'Bumpers, front and back.',
            parts: [van('plumbbumper', [], 'plumbSteel', 1, 4.25), van('plumbbumper', [], 'plumbSteel', 1, -4.25, 0, 2)]
          },
          { say: 'The cab. Two seats, one map, no agreement.', parts: [van('plumbcab', [], 'plumbTurq', 1.4, 2.75)] },
          {
            say: 'Windscreen and two headlights.',
            parts: [
              van('plumbscreen', [], 'plumbDeep', 2.9, 2.6),
              ...both(s => van('plumblight', [], 'glow', 1.95, 4.18, s * 1.35))
            ]
          }
        ]
      },
      {
        name: 'the back of the van',
        steps: [
          {
            say: 'Two sides, with a drop on each. It is our mark. It means: we know.',
            parts: both(s => van('plumbbox', [s], 'plumbCream', 1.4, -1.6, s * 1.9))
          },
          {
            say: 'Back doors, and the roof.',
            parts: [van('plumbdoors', [], 'plumbCream', 1.4, -4.05), van('plumbroof', [], 'plumbTurq', 4.9, -1.6)]
          },
          {
            say: 'A ladder and a bundle of pipes on top. Tied down. Mostly.',
            parts: [van('plumbladder', [], 'plumbSun', 5.3, -1.6, 1), van('plumbload', [], 'plumbCop', 5.3, -1.6, -0.85)]
          },
          {
            say: 'Elbow. The older brother by nine minutes, and he has never once stopped mentioning it.',
            parts: fig('plumbelbow', 5.4, 9.2)
          }
        ]
      },
      {
        name: 'Coil',
        steps: [
          {
            say: 'A drain snake is a long spring that goes round bends. This one starts with four big quarters.',
            parts: quarter(W.sx, W.sz, (x, z, r) => ['plumbring', [0], r % 2 ? 'plumbSteel' : 'plumbTurq', x, F, z, r, 3])
          },
          {
            say: 'Four smaller quarters on top. Coiled up, he fits in a bucket. Straight, he reaches next Wednesday.',
            parts: quarter(W.sx, W.sz, (x, z, r) => ['plumbring', [1], r % 2 ? 'plumbTurq' : 'plumbSteel', x, 1.5, z, r, 3])
          },
          {
            say: 'A tail brush, for scrubbing. He is ticklish at that end.',
            parts: [['plumbbrush', [], 'plumbSun', W.sx + 2.6, 0.7, W.sz - 1.6, 0, 3]]
          },
          {
            say: 'The neck, and a scarf. It is damp down there.',
            parts: [
              ['plumbneck', [], 'plumbSteel', W.sx, 2.5, W.sz, 0, 4],
              ['plumbscarf', [], 'plumbRose', W.sx, 4.3, W.sz + 0.2, 0, 4]
            ]
          },
          {
            say: 'His head, then two eyes.',
            parts: [
              ['plumbface', [], 'plumbTurq', W.sx, 5, W.sz + 0.3, 0, 4],
              ...both(s => ['plumbball', [s], 'white', r3(W.sx + s * 0.52), 6.05, r3(W.sz + 0.75), 0, 4])
            ]
          },
          {
            say: 'Glug. He lives at the bottom of the pipe and came up to see who was hammering. That is everybody. Now find the Down Pipe, and press Go down.',
            parts: fig('plumbglug', 3.8, 16.8)
          }
        ]
      }
    ];
  }
};
