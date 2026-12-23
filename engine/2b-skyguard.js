/* ============================================================
   SKYGUARD TOWER. A home for heroes of our own, drawn here.
   The tower stands on the left of the street, the landing pad on the right.
   Groups: 1 left half of the glass front, 2 right half, 3 jet, 4 tail, 5 and 6 wings, 7 beacon
   ============================================================ */
Object.assign(COL, {
  slate: '#46536b',
  glass: '#a5d8ff',
  steel: '#b7c3d6',
  purple: '#5c3f96',
  coal: '#3b364a',
  lava: '#ff5a1f',
  ash: '#7d748c',
  lime: '#7cc43a',
  pink: '#ff86b8',
  navy: '#1d3f97',
  cream: '#f6e7c4',
  maroon: '#8d2433',
  goblin: '#7d9b52'
});
SETS.skyguard = {
  id: 'skyguard',
  name: 'Skyguard Tower',
  short: 'tower',
  sheet: 'Drawing 0714, revision 4',
  figs: {
    zip: 'Zip',
    socket: 'Doc Socket',
    kettle: 'Kettle',
    bea: 'Blizzard Bea',
    bounce: 'Sir Bounce',
    marble: 'Marble',
    grumbler: 'The Grumbler'
  },
  items: {
    hat: {
      zip: 'Winged cap',
      socket: 'Lab goggles',
      kettle: 'Kettle helmet',
      bea: 'Snow hood',
      bounce: 'Springy helmet',
      marble: 'Stone crown',
      grumbler: 'Gloomy top hat'
    },
    gear: {
      zip: 'Urgent letter',
      socket: 'Remote control',
      kettle: 'Steam glove',
      bea: 'Giant snowball',
      bounce: 'Spring',
      marble: 'Dumb-bell',
      grumbler: 'Rain cloud'
    }
  },
  blurb: 'Five floors of heroes, a jet, and someone moody on the roof.',
  ending: 'Now that is a skyscraper, {name}. The beacon is lit, the jet is warm, and the whole city can see it.',
  box: ['#1b2f7a', '#5aa9f0', '#fff3c4'],
  notes: [
    'A 32 by 32 stud city block. The crossing lines up with the front door.',
    'A round landing pad with eight lights. Rated for one jet, or forty reindeer.',
    'A lobby with a sofa. Even heroes have to wait for the lift.',
    'Steel corners, glass between them. The front hangs on hidden hinges.',
    'The gadget lab. Two of these gadgets work. I will not say which two.',
    'The same bay again, one floor up. Repeating a good idea is called engineering.',
    'The gym. The climbing wall is graded, and so is the effort.',
    'Third set of walls. The tower is now taller than the paperwork.',
    'The trophy hall. The sandwich has its own alarm.',
    'The same bay, one last time. That is four storeys of glass.',
    'The command deck. Round table, so nobody has to sit at the end.',
    'A narrower top floor with a balcony all the way round.',
    'Crown and beacon. The beacon can be seen from two time zones.',
    'The jet. Nineteen parts and one very firm rule about snacks.'
  ],
  bagDone: [
    'The street is down. Look both ways.',
    'Pad is level. The lights are for the pilot. The pilot insists they are for the dance.',
    'Lobby done. Kettle is already asking about tea.',
    'First floor glazed. No fingerprints, please.',
    'Lab is live. Do not touch the green one.',
    'Second floor. Your corners are square, I checked.',
    'The gym is open. Marble has broken it in. And also just broken it.',
    'Three floors of glass. That is a lot of window cleaning.',
    'Trophies are in. Marble asked which one was hers. All of them.',
    'Four storeys. The pigeons have started paying rent.',
    'Deck is furnished. The meeting about the meeting is at four.',
    'Balcony is on. Hold the rail.',
    'Beacon is seated. One bag left, and it flies.'
  ],
  print: { stuff: ['city grey', 'cloud white', 'signal red'], top: 'Antenna next. It is thin, so think steady thoughts.' },
  view: {
    mid: [0, 16.4, 0],
    r: 25,
    low: 99,
    ks: 0.42,
    plan: [0, 7.2, 0],
    planR: 11.8,
    planX: 22,
    box: [0, 7.4, 0],
    boxR: 9.6,
    boxEl: 0.18,
    end: [0, 16.6, 0],
    endR: 25,
    free: [0, 15.6, 0],
    freeR: 25,
    inside: [2, 4, 6, 8, 10],
    pageZ: 0,
    printTop: 16,
    heart: -5,
    w: 32,
    front: 16.5,
    high: 36.2,
    highAt: [-6, -5],
    tall: '30 bricks high',
    shadow: [56, 56, 0, 0.27, 0.27],
    reach: [36, -36, 36]
  },
  words: {
    open: ['Open it', 'Close it'],
    cap: ['Raise beacon', 'Land beacon'],
    beast: 'Jet',
    start: [1, 0, 1],
    openSnd: 'stone',
    beastSnd: 'jet',
    poke: 'Rev it'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.25, -4, p.z * 0.25]
      : p.g >= 3 && p.g <= 6
        ? [6, (p.y - 1) * 0.7 + 2, (p.z + 4) * 0.5]
        : [(p.x + 6) * 0.75 + (p.x > 3 ? 4 : 0), p.y * 0.75, (p.z + 5) * 0.7],
  moves(G, o) {
    G[1].copy(pivot(-12, 0, 2.5, 0, -1.5 * o.open, 0));
    G[2].copy(pivot(0, 0, 2.5, 0, 1.5 * o.open, 0));
    const w = o.wake,
      b = M4()
        .makeTranslation(0, w * (0.35 + 0.12 * Math.sin(NOW * 2.1)) + o.hit * 3.2, o.hit * 1.4)
        .multiply(pivot(9.5, 2, -4, -o.hit * 0.28, 0, w * 0.05 * Math.sin(NOW * 1.6)));
    G[3].copy(b);
    G[4].copy(b);
    const f = w * 0.07 * Math.sin(NOW * 2.7) + o.hit * 0.22;
    G[5].copy(b).multiply(pivot(8.3, 2, -4, 0, 0, -f));
    G[6].copy(b).multiply(pivot(10.7, 2, -4, 0, 0, f));
    G[7]
      .copy(M4().makeTranslation(0, o.cap * (2.6 + 0.2 * Math.sin(NOW * 1.5)), 0))
      .multiply(pivot(-6, 0, -5, 0, o.cap * NOW * 1.1, 0));
  },
  beast: {
    groups: [3, 4, 5, 6],
    at: [9.5, 0.8, -4],
    r: 5.8,
    name: 'The Snowgoose',
    part: 'the jet',
    bite: 'That was the engine clearing its throat. Stand behind the yellow line.',
    feet: [
      [0, 0],
      [0, 3],
      [-2, -2],
      [2, -2]
    ]
  },
  lever: { at: [1.5, 0.4, 15], say: ['Open', 'Close'] },
  gate: { types: ['gdoor'], at: [-6, 2.5, 0.4], r: 5, drop: 4.6 },
  lifts: [
    [-8.4, 1, -7.6],
    [-8.4, 5.8, -7.6],
    [-8.4, 11, -7.6],
    [-8.4, 16.2, -7.6],
    [-8.4, 21.4, -7.6],
    [-6, 29.2, -3.5]
  ],
  cogs: [
    [-6, 2.2, 12],
    [14.4, 2.2, 13],
    [15, 1.8, -8],
    [-8, 2.4, -3],
    [-1.6, 7.2, -1],
    [-7, 7.2, -11],
    [-10.6, 12.4, -10],
    [-3, 12.8, -0.4],
    [-4, 17.6, -1.6],
    [-6, 22.8, -11],
    [0.2, 22.8, 0.2],
    [-6, 30.6, -6.5],
    [12, 2.2, -14.4]
  ],
  chat: {
    zip: [
      'Letter for you. It says you are doing well. That is the whole letter.',
      'I ran round the pad nine times while you were standing there.',
      'The lift is slow. I take the stairs. There are no stairs. Do not ask.'
    ],
    socket: [
      'The jet runs on cocoa. The exhaust smells wonderful.',
      'My remote does everything except the television.',
      'An engine pushes air back, so the jet goes forward. Newton wrote that one down first.'
    ],
    kettle: [
      'I have been a hero for thirty years and I am always about to boil.',
      'Reception! Sign in, take a badge, mind the steam.',
      'Tea? It is in the helmet. Bear with me.'
    ],
    bea: [
      'It is not cold in here. It is me.',
      'No two snowflakes are alike. I have checked eleven thousand.',
      'Try the green gadget. Nobody else will tell me what it does.'
    ],
    bounce: [
      'One jump is manners. Two is flair. Do it again in the air.',
      'I have hit my head on every ceiling in this building.',
      'A spring gives back almost everything you put in. So should people.'
    ],
    marble: [
      'I am mostly rock. A bit of me is opinion.',
      'Lift with your knees. If you have knees.',
      'I sat on the sofa in the lobby once. There used to be two and a half.'
    ],
    grumbler: [
      'Behold. My cloud. It is quite small today.',
      'I was going to take over the city, but it looked like rain. It was me. I was the rain.',
      'Nobody ever comes up here. Well. You did. That is annoying. Stay a bit.'
    ]
  },
  sky: ['#12388f', '#7cc0f7', 0.25],
  beam: [-6, 32.7, 2.6, -5],
  pieceNames: {
    win: 'Window',
    pil: 'Steel corner',
    gdoor: 'Glass door',
    trim: 'Trim',
    rail: 'Railing',
    lamp: 'Street lamp',
    lamphead: 'Lamp',
    treetop: 'Treetop',
    hydrant: 'Fire hydrant',
    postbox: 'Post box',
    seat: 'Park bench',
    padq: 'Pad quarter',
    padlight: 'Pad light',
    cart: 'Fuel cart',
    sock: 'Windsock',
    desk: 'Desk',
    monitor: 'Screen',
    sofa: 'Sofa',
    plant: 'Pot plant',
    liftpad: 'Lift',
    bench: 'Workbench',
    armbase: 'Robot arm base',
    armmid: 'Robot arm',
    armgrip: 'Robot gripper',
    tank: 'Specimen tank',
    climb: 'Climbing wall',
    bagp: 'Punchbag',
    weight: 'Barbell',
    mill: 'Treadmill',
    holo: 'Round table',
    globe: 'City hologram',
    chair: 'Chair',
    wall: 'Big screen',
    fin: 'Crown fin',
    beacon: 'Beacon',
    mast: 'Antenna',
    spot: 'Searchlight',
    belly: 'Hull',
    nose: 'Nose cone',
    canopy: 'Canopy',
    jwing: 'Wing',
    jtip: 'Wing tip',
    jfin: 'Tail fin',
    engine: 'Engine',
    nozzle: 'Nozzle',
    spire: 'Spire',
    case: 'Trophy case',
    suit: 'Spare suit',
    wheel: 'Landing gear',
    star: 'Emblem'
  },
  bags() {
    const F = 0.4,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const fig = (who, x, z, y = F) => {
      const c = {
        zip: ['gold', 'skin', 'red'],
        socket: ['white', 'skin2', 'teal'],
        kettle: ['steel', 'skin', 'steel'],
        bea: ['glass', 'skin2', 'white'],
        bounce: ['green', 'skin', 'green'],
        marble: ['grey', 'steel', 'slate'],
        grumbler: ['purple', 'skin', 'black']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // one 16 by 16 storey: steel corners, a low wall, windows, and a front that opens
    const Z = [-9, -5, -1],
      X = [-10, -6, -2];
    const corners = (y, c) =>
      [
        [-13, -12],
        [1, -12],
        [-13, 2],
        [1, 2]
      ].map(([x, z]) => ['pil', [], c, x, y, z]);
    const low = (y, c) => ({
        back: X.map(x => ['brick', [4, 1], c, x, y, -12.5]),
        sides: both(s => Z.map(z => ['brick', [4, 1], c, s < 0 ? -13.5 : 1.5, y, z, 1])).flat()
      }),
      glass = (y, c) => ({
        back: X.map(x => ['win', [4], c, x, y, -12.5]),
        sides: both(s => Z.map(z => ['win', [4], c, s < 0 ? -13.5 : 1.5, y, z, 1])).flat()
      });
    const slab = (y, c) => [-10, -2].flatMap(x => [-9, -1].map(z => ['flat', [8, 8], c, x, y, z]));
    const trim = (y, c) => [
      ...both(s => [-10, -2].map(x => ['trim', [8], c, x, y, s < 0 ? -13 : 3, s < 0 ? 2 : 0])).flat(),
      ...both(s => [-9, -1].map(z => ['trim', [8], c, s < 0 ? -14 : 2, y, z, s < 0 ? 3 : 1])).flat()
    ];
    const upper = (y, c, k) => {
      const L = low(y, c),
        G = glass(y + 1.2, k);
      return [
        { say: 'Four corner posts. The load runs down these.', parts: corners(y, 'white') },
        { say: 'Low walls along the back and sides. Quarter turns for the sides.', parts: [...L.back, ...L.sides] },
        { say: 'Windows across the back.', parts: G.back },
        { say: 'And down both sides.', parts: G.sides },
        {
          say: 'The front is wider bays, and it hangs on hinges.',
          parts: [
            ...both(s => ['brick', [6, 1], c, -6 + s * 3, y, 2.5, 0, s < 0 ? 1 : 2]),
            ...both(s => ['win', [6], k, -6 + s * 3, y + 1.2, 2.5, 0, s < 0 ? 1 : 2])
          ]
        }
      ];
    };
    const L1 = low(F, 'blue'),
      G1 = glass(F + 1.2, 'steel');
    return [
      {
        name: 'the street',
        steps: [
          {
            say: 'Four base slabs. Two for the plaza, two for the road.',
            parts: [-8, 8].flatMap(x => [
              ['base', [16, 16], 'steel', x, 0, -8],
              ['base', [16, 16], 'slate', x, 0, 8]
            ])
          },
          {
            say: 'Road surface, near side. Laid flat, so nobody spills anything.',
            parts: row(8, i => ['tile', [4, 4], 'black', -14 + i * 4, F, 14])
          },
          { say: 'Far side of the road.', parts: row(8, i => ['tile', [4, 4], 'black', -14 + i * 4, F, 10]) },
          {
            say: 'A crossing, five stripes, right in front of the door.',
            parts: row(5, i => ['tile', [1, 7], 'white', -10 + i * 2, F + 0.4, 12])
          },
          {
            say: 'Kerbstones. They keep the traffic honest.',
            parts: row(8, i => ['flat', [4, 1], 'white', -14 + i * 4, F, 7.5])
          },
          {
            say: 'Street lamps. Posts first, then the lamps.',
            parts: [-15, 4.6, 15].flatMap(x => [
              ['lamp', [], 'navy', x, F, 5.4],
              ['lamphead', [], 'gold', x, F + 5, 5.4]
            ])
          },
          {
            say: 'Three trees. City trees, so they are extremely tidy.',
            parts: [
              [5, -14],
              [14.4, -14],
              [12, 5]
            ].flatMap(([x, z]) => [
              ['trunk', [0], 'brown', x, F, z],
              ['trunk', [1], 'brown', x + 0.1, F + 1.7, z],
              ['treetop', [], 'green', x + 0.1, F + 3.2, z]
            ])
          },
          {
            say: 'A bench, a post box and a hydrant. This is what separates a city from a lot of roads.',
            parts: [
              ['seat', [], 'brown', 8, F, 5.4],
              ['postbox', [], 'red', 5.6, F, 3.6],
              ['hydrant', [], 'red', 15, F, 3]
            ]
          },
          { say: 'Zip, courier. Arrives before you order.', parts: fig('zip', 8, 12, F + 0.4) }
        ]
      },
      {
        name: 'the landing pad',
        steps: [
          {
            say: 'The pad comes in quarters. Same part, four turns.',
            parts: [
              [1, 1, 0],
              [1, -1, 1],
              [-1, -1, 2],
              [-1, 1, 3]
            ].map(([a, b, r]) => ['padq', [], r % 2 ? 'slate' : 'ash', 9.5 + a * 3, F, -4 + b * 3, r])
          },
          {
            say: 'Eight lights round the edge.',
            parts: row(8, i => [
              'padlight',
              [],
              i % 2 ? 'gold' : 'red',
              9.5 + Math.round(Math.cos((i * Math.PI) / 4 + 0.39) * 63) / 10,
              F,
              -4 + Math.round(Math.sin((i * Math.PI) / 4 + 0.39) * 63) / 10
            ])
          },
          {
            say: 'A windsock, so the pilot knows which way is late.',
            parts: [
              ['pole', [], 'white', 15, F, -11.4],
              ['sock', [], 'orange', 15, F + 7.4, -11.4]
            ]
          },
          {
            say: 'Fuel cart, and three crates marked biscuits. They really are, this time.',
            parts: [
              ['cart', [], 'red', 5, F, -11],
              ['crate', [], 'brown', 8.6, F, -13.4],
              ['crate', [], 'brown', 10.4, F, -13.6],
              ['crate', [], 'brown', 9.4, F + 1.3, -13.5]
            ]
          },
          { say: 'Doc Socket, gadgets. Built the jet out of two other jets and a toaster.', parts: fig('socket', 4.4, 1.2) }
        ]
      },
      {
        name: 'the lobby',
        steps: [
          {
            say: 'Lobby floor, back rows. Blue and white, like a chessboard that got a promotion.',
            parts: [0, 1].flatMap(j => X.map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'white' : 'blue', x, F, Z[j]]))
          },
          { say: 'Last row, up to the door.', parts: X.map((x, i) => ['tile', [4, 4], i % 2 ? 'white' : 'blue', x, F, Z[2]]) },
          {
            say: 'Reception. A desk and two screens, one of which is solitaire.',
            parts: [
              ['desk', [], 'white', -4, 0.8, -8.6],
              ['monitor', [], 'black', -5, 2.5, -8.8],
              ['monitor', [], 'black', -3, 2.5, -8.8]
            ]
          },
          { say: 'The lift. Stand on it and think upward thoughts.', parts: [['liftpad', [], 'gold', -8.4, 0.8, -7.6]] },
          {
            say: 'Two sofas and two plants. The plants are doing better than the sofas.',
            parts: [
              ['sofa', [], 'red', -11, 0.8, -3.6, 1],
              ['sofa', [], 'red', -1, 0.8, -3.6, 3],
              ['plant', [], 'green', -11.2, 0.8, 0.2],
              ['plant', [], 'green', -0.8, 0.8, -10.2]
            ]
          },
          { say: 'Kettle, front desk and heavy lifting. Runs on steam, literally.', parts: fig('kettle', -4, -10.4, 0.8) }
        ]
      },
      {
        name: 'the glass front',
        steps: [
          { say: 'Corner posts first. Everything above hangs on these four.', parts: corners(F, 'white') },
          { say: 'Low wall along the back.', parts: L1.back },
          { say: 'And the sides. These want a quarter turn.', parts: L1.sides },
          { say: 'Windows across the back.', parts: G1.back },
          { say: 'Side windows. Turn them the same way as the wall below.', parts: G1.sides },
          {
            say: 'The front: a low wall and a window either side of the door.',
            parts: both(s => [
              ['brick', [4, 1], 'blue', -6 + s * 4, F, 2.5, 0, s < 0 ? 1 : 2],
              ['win', [4], 'steel', -6 + s * 4, F + 1.2, 2.5, 0, s < 0 ? 1 : 2]
            ]).flat()
          },
          {
            say: 'Glass doors, and a beam over them. They open for anyone friendly.',
            parts: [
              ...both(s => ['gdoor', [s], 'steel', -6 + s, F, 2.5, 0, s < 0 ? 1 : 2]),
              ...both(s => ['flat', [2, 1], 'gold', -6 + s, F + 4.4, 2.5, 0, s < 0 ? 1 : 2])
            ]
          }
        ]
      },
      {
        name: 'the gadget lab',
        steps: [
          { say: 'The first floor slab. Four plates, and suddenly it is a building.', parts: slab(5.2, 'white') },
          { say: 'Gold trim on the edge. It covers the joint and annoys the pigeons.', parts: trim(5.2, 'gold') },
          {
            say: 'The team star, over the front door. Six points, one for every good idea they have had.',
            parts: [['star', [1.6], 'gold', -6, 5, 3.45]]
          },
          {
            say: 'A workbench, and a robot arm in three parts.',
            parts: [
              ['bench', [], 'steel', -3.8, 5.6, -10.6],
              ['armbase', [], 'orange', -11.4, 5.6, -10.4],
              ['armmid', [], 'orange', -11.4, 6.4, -10.4],
              ['armgrip', [], 'black', -11.4, 8.3, -9.4]
            ]
          },
          {
            say: 'Two tanks. The green one is not mine.',
            parts: [
              ['tank', [], 'lime', -1.2, 5.6, -7],
              ['tank', [], 'blue', -1.2, 5.6, -4.6]
            ]
          },
          {
            say: 'Another lift plate and two screens. The top one is the weather. It is always snow.',
            parts: [
              ['liftpad', [], 'gold', -8.4, 5.6, -7.6],
              ['wall', [], 'black', -12.4, 5.6, -4.6, 1],
              ['desk', [], 'steel', -9.6, 5.6, -2.6, 1]
            ]
          },
          { say: 'Blizzard Bea. Brought her own weather.', parts: fig('bea', -4, -4, 5.6) }
        ]
      },
      { name: 'the first storey', steps: upper(5.6, 'blue', 'steel') },
      {
        name: 'the training floor',
        steps: [
          { say: 'Second slab. You are higher than the trees now.', parts: slab(10.4, 'white') },
          { say: 'Trim, all the way round.', parts: trim(10.4, 'gold') },
          {
            say: 'Three gym mats.',
            parts: [
              [-7, -3.4, 'blue'],
              [-3, -3.4, 'red'],
              [-3, -7.4, 'blue']
            ].map(([x, z, c]) => ['tile', [4, 4], c, x, 10.8, z])
          },
          {
            say: 'Climbing wall and punchbag. The punchbag has filed a complaint.',
            parts: [
              ['climb', [], 'cream', -4.4, 10.8, -11.6],
              ['bagp', [], 'red', -0.2, 10.8, -10.4]
            ]
          },
          {
            say: 'Two barbells, a treadmill, and the lift.',
            parts: [
              ['weight', [], 'black', -0.1, 10.8, -5.4, 1],
              ['weight', [], 'black', -0.1, 10.8, -2.2, 1],
              ['mill', [], 'slate', -11.4, 10.8, -3.6],
              ['liftpad', [], 'gold', -8.4, 10.8, -7.6]
            ]
          },
          { say: 'Sir Bounce. Knighted twice, because he missed the first time.', parts: fig('bounce', -7, -3, 11.2) },
          { say: 'Marble. Two tonnes of good advice.', parts: fig('marble', -3, -7, 11.2) }
        ]
      },
      { name: 'the second storey', steps: upper(10.8, 'blue', 'steel') },
      {
        name: 'the trophy hall',
        steps: [
          { say: 'Third slab. Birds go past at this height.', parts: slab(15.6, 'white') },
          { say: 'Trim. You could do this one with your eyes shut. Please do not.', parts: trim(15.6, 'gold') },
          {
            say: 'Three glass cases. A golden cog, the first snowball, and a sandwich of historic importance.',
            parts: [
              [-1.6, -9.6, 0],
              [-1.6, -6.4, 1],
              [-1.6, -3.2, 2]
            ].map(([x, z, k]) => ['case', [k], 'navy', x, 16, z])
          },
          {
            say: 'Two spare hero suits. One size fits nobody.',
            parts: [
              ['suit', [0], 'red', -11.4, 16, -10.4],
              ['suit', [1], 'teal', -11.4, 16, -2]
            ]
          },
          {
            say: 'The team star on the back wall, a sofa to look at it from, and the lift.',
            parts: [
              ['star', [1.7], 'gold', -4.6, 17.2, -11.6],
              ['sofa', [], 'blue', -5.4, 16, -4.4, 2],
              ['liftpad', [], 'gold', -8.4, 16, -7.6]
            ]
          }
        ]
      },
      { name: 'the third storey', steps: upper(16, 'blue', 'steel') },
      {
        name: 'the command deck',
        steps: [
          { say: 'Fourth slab. This one sticks out past the walls above, and that makes a balcony.', parts: slab(20.8, 'white') },
          { say: 'Gold trim up here. Rank has its colours.', parts: trim(20.8, 'gold') },
          {
            say: 'A round table with the whole city on it.',
            parts: [
              ['holo', [], 'steel', -5.4, 21.2, -4.2],
              ['globe', [], 'glass', -5.4, 22.55, -4.2]
            ]
          },
          {
            say: 'Four chairs, all facing the middle. Same part, four turns.',
            parts: [
              [0, 2.4, 2],
              [2.4, 0, 3],
              [0, -2.4, 0],
              [-2.4, 0, 1]
            ].map(([x, z, r]) => ['chair', [], 'red', -5.4 + x, 21.2, -4.2 + z, r])
          },
          {
            say: 'One big screen and the last lift plate.',
            parts: [
              ['wall', [], 'black', -4.6, 21.2, -8.6],
              ['liftpad', [], 'gold', -8.4, 21.2, -7.6]
            ]
          }
        ]
      },
      {
        name: 'the top floor',
        steps: [
          {
            say: 'Corners again, closer in.',
            parts: [
              [-10, -9],
              [-2, -9],
              [-10, -1],
              [-2, -1]
            ].map(([x, z]) => ['pil', [], 'blue', x, 21.2, z])
          },
          {
            say: 'Windows all round, on every side of the deck.',
            parts: [
              ['win', [6, 4.8], 'gold', -6, 21.2, -9.5],
              ['win', [6, 4.8], 'gold', -10.5, 21.2, -5, 1],
              ['win', [6, 4.8], 'gold', -1.5, 21.2, -5, 1],
              ['win', [3, 4.8], 'gold', -7.5, 21.2, -0.5, 0, 1],
              ['win', [3, 4.8], 'gold', -4.5, 21.2, -0.5, 0, 2]
            ]
          },
          { say: 'Roof plates.', parts: both(a => both(b => ['flat', [5, 5], 'white', -6 + a * 2.5, 26, -5 + b * 2.5])).flat() },
          {
            say: 'Balcony rail along the front and back.',
            parts: both(s => row(4, i => ['rail', [4], 'steel', -12 + i * 4, 21.2, s < 0 ? -12.6 : 2.6, s < 0 ? 2 : 0])).flat()
          },
          {
            say: 'And the sides. Turn them so the rail is on the outside.',
            parts: both(s => Z.map(z => ['rail', [4], 'steel', s < 0 ? -13.6 : 1.6, 21.2, z, s < 0 ? 3 : 1])).flat()
          }
        ]
      },
      {
        name: 'the crown',
        steps: [
          {
            say: 'A sloping crown. Slopes face out, corners go last.',
            parts: both(s => [
              ['slope', [2], 'blue', -6 + s, 26.4, -8, 2],
              ['slope', [2], 'blue', -6 + s, 26.4, -2, 0],
              ['slope', [2], 'blue', -9, 26.4, -5 + s, 3],
              ['slope', [2], 'blue', -3, 26.4, -5 + s, 1]
            ]).flat()
          },
          {
            say: 'Four corners.',
            parts: [
              [-9, -8, 2],
              [-3, -8, 1],
              [-9, -2, 3],
              [-3, -2, 0]
            ].map(([x, z, r]) => ['corner', [], 'gold', x, 26.4, z, r])
          },
          {
            say: 'Four tall spires on the roof corners. Lightning loves them.',
            parts: both(a => both(b => ['spire', [], 'white', -6 + a * 4.3, 26.4, -5 + b * 4.3])).flat()
          },
          {
            say: 'A platform, then four fins.',
            parts: [
              ['flat', [4, 4], 'gold', -6, 28.8, -5],
              ...[
                [1.6, 1.4, 0],
                [1.4, -1.6, 1],
                [-1.6, -1.4, 2],
                [-1.4, 1.6, 3]
              ].map(([x, z, r]) => ['fin', [], 'white', -6 + x, 29.2, -5 + z, r])
            ]
          },
          {
            say: 'The beacon and its antenna. Our own star on every side.',
            parts: [
              ['beacon', [], 'glow', -6, 29.2, -5, 0, 7],
              ['star', [], 'gold', -6, 31.6, -5, 0, 7],
              ['mast', [], 'steel', -6, 33.2, -5, 0, 7]
            ]
          },
          {
            say: 'Searchlights on the balcony.',
            parts: [
              ['spot', [], 'navy', -12.6, 21.2, 1.4],
              ['spot', [], 'navy', 0.6, 21.2, 1.4]
            ]
          },
          {
            say: 'The Grumbler, resident villain. He has been asked to leave. He has asked to stay.',
            parts: fig('grumbler', 0.4, -8.6, 21.2)
          }
        ]
      },
      {
        name: 'the Snowgoose',
        steps: [
          {
            say: 'Now the jet. Three hull sections, widest in the middle.',
            parts: [
              ['belly', [2.6], 'white', 9.5, 1.6, -6.8, 0, 3],
              ['belly', [3.2], 'white', 9.5, 1.6, -4, 0, 3],
              ['belly', [2.6], 'white', 9.5, 1.6, -1.2, 0, 3]
            ]
          },
          {
            say: 'Landing gear, one in front and two behind. Three points always sit flat.',
            parts: [
              ['wheel', [], 'black', 9.5, 0.8, -0.4, 0, 3],
              ['wheel', [], 'black', 8.6, 0.8, -6, 0, 3],
              ['wheel', [], 'black', 10.4, 0.8, -6, 0, 3]
            ]
          },
          {
            say: 'Nose cone, and the canopy the pilot sits under.',
            parts: [
              ['nose', [], 'red', 9.5, 1.6, 0.2, 0, 3],
              ['canopy', [], 'glass', 9.5, 2.4, -1.4, 0, 3]
            ]
          },
          {
            say: 'Wings. They sweep back, so left is not right.',
            parts: both(s => ['jwing', [s], 'red', 9.5 + s * 1.3, 1.9, -4, 0, s < 0 ? 5 : 6])
          },
          { say: 'Wing tips.', parts: both(s => ['jtip', [s], 'gold', 9.5 + s * 5.2, 1.9, -5.6, 0, s < 0 ? 5 : 6]) },
          {
            say: 'Engines, then nozzles. Point them away from the biscuits.',
            parts: [
              ...both(s => ['engine', [], 'steel', 9.5 + s * 1.9, 2.1, -6.6, 0, 4]),
              ...both(s => ['nozzle', [], 'orange', 9.5 + s * 1.9, 2.1, -8.4, 0, 4])
            ]
          },
          {
            say: 'Two tail fins, and an emblem on her back. Clear for take-off.',
            parts: [
              ...both(s => ['jfin', [s], 'red', 9.5 + s * 0.9, 2.5, -7.4, 0, 4]),
              ['star', [0.6], 'gold', 9.5, 2.5, -4.2, 0, 3]
            ]
          }
        ]
      }
    ];
  }
};
