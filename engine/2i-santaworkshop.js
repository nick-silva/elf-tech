/* ============================================================
   SANTA'S WORKSHOP. Our own design: a log workshop with a toy line,
   a stable, and a sleigh with two reindeer that can fly.
   Front is +z. The workshop stands back left, the stable back right, the snow strip runs out in front.
   Groups: 1 left leaf of the big doors, 2 right leaf, 3 sleigh, 4 left reindeer, 5 right reindeer, 6 everything on the toy line, 7 roof star
   ============================================================ */
Object.assign(COL, {
  sleighwarm: '#ffd27a',
  sleighsnow: '#e1ecfb',
  sleighice: '#bfe2ff',
  sleighlog: '#a46a3a',
  sleighbark: '#8a552c',
  sleighpine: '#1f7f4c',
  sleighred: '#d3262c',
  sleighdeer: '#94603a',
  sleighfawn: '#b98050',
  sleighhay: '#e6b94a',
  sleighfloor: '#c99a5e'
});
// where things are, for the drawing and for play mode alike. SLEIGHW.m is the slope of the roof
const SLEIGHW = {
  x: -4,
  m: 0.64,
  park: [-4, 0.8, 9],
  stack: [-11.6, -12.4],
  under: d => 8 + (10 - d) * 0.64,
  hips: [
    [-0.34, -0.95],
    [0.34, -0.95],
    [-0.34, 0.75],
    [0.34, 0.75]
  ]
};
SETS.santaworkshop = {
  id: 'santaworkshop',
  name: 'Santa’s Workshop',
  short: 'workshop',
  sheet: 'Drawing 2412, revision 24',
  figs: {
    sleighsanta: 'Santa',
    sleighclaus: 'Mrs. Claus',
    sleighvesper: 'Vesper',
    sleighspindle: 'Spindle',
    sleighrosette: 'Rosette',
    sleighoats: 'Barnaby Oats',
    sleighmelvin: 'Melvin'
  },
  items: {
    hat: {
      sleighsanta: 'Red hat',
      sleighclaus: 'Green bonnet',
      sleighvesper: 'Flying cap',
      sleighspindle: 'Lamp helmet',
      sleighrosette: 'Large bow',
      sleighoats: 'Straw hat',
      sleighmelvin: 'Ear warmers'
    },
    gear: {
      sleighsanta: 'Pocket watch',
      sleighclaus: 'The list',
      sleighvesper: 'Signal lamp',
      sleighspindle: 'Wooden mallet',
      sleighrosette: 'Roll of ribbon',
      sleighoats: 'Bucket of carrots',
      sleighmelvin: 'Broom'
    }
  },
  blurb: 'A toy line, a warm stove, and a sleigh with room for one more.',
  ending:
    'You built my workshop, {name}. I know every board of it, and you did not miss one. The sleigh is outside, and she is yours to fly.',
  box: ['#0d1f55', '#3f7fd6', '#fff0c0'],
  notes: [
    'A 32 by 40 stud snowfield, with a flat strip for take-off. The snow was levelled by hand. By mitten.',
    'Six runway lamps, four pines and one pole. The pole is the North one.',
    'The workshop floor. Swept twice a day, and once more when someone says glitter.',
    'The toy line. Bears go in, parcels come out. In between is a trade secret.',
    'Log walls. Each log is cut flat at the top and bottom, so the wind has to go round.',
    'Windows on three sides. We keep the lamps on so nobody trips on the way home.',
    'The top logs, and a flat plate all the way round for the roof to sit on.',
    'The big doors. Twelve studs wide, because the reindeer do not breathe in.',
    'The gables and the first half of the roof. Steep enough that the snow gets the hint.',
    'The rest of the roof, the chimney and the star. He has never once been stuck in this chimney.',
    'The stable. It is warmer than my office. I have asked about this.',
    'The tree. It is ten bricks tall, and each bauble was hung by someone standing on someone else.',
    'The night sleigh. Two runners, one bench, and a sack that is bigger on the inside.',
    'Nutmeg and Gasket. Reindeer fly on oats, practice and being believed in. Mostly oats.'
  ],
  bagDone: [
    'The snow is down. Try not to walk on it. All right, once.',
    'Runway lit. Santa checked the pole. It is still at the North.',
    'Floor is in and the stove is warm. Mrs. Claus has already found a crumb.',
    'The toy line runs. That is eleven bears a minute, and none of them are ticklish. We test that.',
    'Two rows of logs, tight as a drum. A log drum.',
    'Windows are in. Somebody breathed on one and drew a reindeer.',
    'Walls done. It echoes in here now. Echo. See?',
    'Doors are hung. They weigh as much as a walrus, and they open with one finger.',
    'Half a roof. It is already snowing on the other half.',
    'The star is up. You can see it from the reindeer’s summer house.',
    'Stable is open. Pocket moved in before I had finished the roof.',
    'The tree is up. Melvin cried. It is fine, it freezes.',
    'The sleigh is ready. One bag left. It eats carrots.'
  ],
  print: { stuff: ['snow white', 'log brown', 'mitten red'], top: 'Nearly at the star. Do not sneeze. I say that to everyone.' },
  view: {
    mid: [0, 7.6, 0],
    r: 24,
    low: 99,
    ks: 0.5,
    plan: [0, 4.6, 0],
    planR: 13,
    planX: 24,
    box: [-0.6, 5.4, 0],
    boxR: 12.4,
    boxEl: 0.24,
    end: [0, 8, 1],
    endR: 25,
    free: [0, 7, 0],
    freeR: 25,
    inside: [2, 3],
    pageZ: 0,
    zc: () => 0,
    printTop: 9.6,
    heart: 0,
    turn: -0.4,
    w: 32,
    front: 20.5,
    high: 18.4,
    highAt: [-4, -3.6],
    tall: '15 bricks high',
    shadow: [56, 68, 0, 0.27, 0.285],
    reach: [36, -40, 42]
  },
  words: {
    open: ['Open doors', 'Close doors'],
    cap: ['Raise star', 'Land star'],
    beast: 'Sleigh',
    start: [1, 0, 1],
    openSnd: 'sleighcreak',
    beastSnd: 'sleighbells',
    poke: 'Pat them'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.25, -4, p.z * 0.2]
      : p.g === 4 || p.g === 5
        ? [(p.x + 4) * 1.2 + 1, p.y * 0.5, 9]
        : p.g === 3
          ? [(p.x + 4) * 0.8 + 1, p.y * 1.2, 5 + (p.z - 9) * 0.3]
          : p.x > 7
            ? [4 + (p.x - 11) * 0.4, p.y * 0.8, p.z * 0.2]
            : /^sleigh(roof|ridge|gable|lights|icicle|stack|pot|roofstar)$/.test(p.t) || p.y > 9
              ? [(p.x + 4) * 0.5 - 1, 5 + (p.y - 8) * 0.7, (p.z + 11) * 0.35]
              : [(p.x + 4) * 0.45 - 1, p.y * 0.6 + (p.z > -3 ? 0 : 1), (p.z + 11) * 0.4],
  moves(G, o) {
    const w = o.wake || 0,
      h = o.hit || 0,
      t = NOW;
    G[1].copy(pivot(-10, 0, -3.5, 0, -1.78 * o.open, 0));
    G[2].copy(pivot(2, 0, -3.5, 0, 1.78 * o.open, 0));
    G[3].copy(M4().makeTranslation(0, h * 1.1, 0)).multiply(pivot(-4, 0.8, 7, -h * 0.16, 0, w * 0.008 * Math.sin(t * 1.3)));
    for (const [g, k] of [
      [4, 0],
      [5, 2.1]
    ])
      G[g].copy(G[3]).multiply(M4().makeTranslation(0, w * 0.035 * (1 + Math.sin(t * 2 + k)), w * 0.05 * Math.sin(t * 0.9 + k)));
    G[6].makeTranslation(((t * 0.75) % 2) * w, 0, 0);
    G[7]
      .copy(M4().makeTranslation(0, (o.cap || 0) * (2.6 + 0.2 * Math.sin(t * 1.5)), 0))
      .multiply(pivot(-4, 0, -3.6, 0, (o.cap || 0) * t * 0.8, 0));
  },
  beast: {
    groups: [3, 4, 5],
    at: SLEIGHW.park,
    r: 5.4,
    name: 'The night sleigh',
    part: 'the sleigh',
    bite: 'Bells tested.',
    feet: [
      [0, -2],
      [0, 1.4],
      [-1, 5],
      [1, 5]
    ],
    // what somebody on foot bumps into, as rounded boxes [x, z, half width, half depth, top], from the middle of the sleigh
    solid: [
      [0, -0.3, 1.2, 1.7, 2.5],
      [0, 2.7, 0.2, 1, 1.5],
      [0, 5, 1.2, 1.2, 2.7]
    ],
    seat: [0, 1.15, 0.45],
    // what the sleigh itself bumps into things with, as balls [x, y, z, radius]
    balls: [
      [0, 1.55, -1.2, 1.55],
      [0, 1.5, 1, 1.5],
      [0, 1.1, 3, 1.1],
      [-0.85, 1.15, 4.4, 1.15],
      [0.85, 1.15, 4.4, 1.15],
      [-0.85, 1.1, 5.9, 1.1],
      [0.85, 1.1, 5.9, 1.1],
      [0, 3.5, 0.3, 1.25],
      [0, 3.6, 5.7, 1.3]
    ]
  },
  lever: { at: [5.6, 0.4, 1.4], say: ['Open', 'Close'] },
  gate: { types: ['sleighdoor'], at: [4, -3.5, 0.4], r: 4, drop: 3.7 },
  lifts: [
    [-9.3, 0.8, -12.4],
    [-11.6, 14.6, -12.4]
  ],
  cogs: [
    [-4, 2.4, -9],
    [3.6, 3.8, -13],
    [-9.6, 2.2, -5.6],
    [-7.2, 3.7, -16],
    [-4, 17, -12],
    [-11.6, 16.4, -12.4],
    [2.6, 12.6, -8.8],
    [12, 2, -13],
    [12, 8.4, -13.4],
    [11.6, 1.8, 4],
    [5.6, 2, 18.6],
    [-14.6, 1.8, 11],
    [-11.4, 1.8, 0.6],
    [14.6, 1.8, 18.6]
  ],
  chat: {
    sleighsanta: [
      'Hello there. I was hoping you would look in. Mind the ice, it minds you.',
      'She flies best with a light hand. Hold Up to climb, and she will do the rest.',
      'I have read every letter twice. Some of them three times, because they were funny.'
    ],
    sleighclaus: [
      'He does the waving. I do the timetable. We are both very good at our jobs.',
      'It takes one night because of the time zones. The world hands us twenty-four extra hours, so it would be rude not to use them.',
      'Stand by the stove and press the button. Yes, up the chimney. He started like that too.'
    ],
    sleighvesper: [
      'Runway is clear. Wind is from the north. It is always from the north.',
      'I drop the parcels in the middle of the X. There is no X. That is the hard part.',
      'Everybody here would like a parcel. Hint. Fly over them and drop one. Hint.'
    ],
    sleighspindle: [
      'Bears go in there. Parcels come out there. I have never seen the middle and I built it.',
      'Measure twice, cut once, hug the bear to check.',
      'My helmet has a lamp, so I can see what I am thinking.'
    ],
    sleighrosette: [
      'A good bow has two loops, two tails and no regrets.',
      'I once wrapped a bicycle. Everybody knew. Nobody said.',
      'Triangular paper is for people who enjoy a challenge. I am one of them.'
    ],
    sleighoats: [
      'This is Pocket. Too small to pull, too fast to catch.',
      'A reindeer’s eyes turn blue in the winter, to see better in the dark. That one is true. Look it up.',
      'Carrots are for after the flight. Tell them that. They will not listen to me.'
    ],
    sleighmelvin: [
      'Night watch. Nothing to report. A leaf went by. It was a good leaf.',
      'I went into the workshop once. By the stove. We do not talk about the stove.',
      'If you lose the sleigh, walk a little way off and whistle. She always comes back.'
    ]
  },
  sky: ['#081b52', '#3a78cc', 0.85],
  beam: [-4, 16.8, 2.6, -3.6],
  pieceNames: {
    sleighlamp: 'Runway lamp',
    sleighbulb: 'Lamp',
    sleighfir: 'Fir branches',
    sleighpole: 'Striped pole',
    sleighball: 'Gold ball',
    sleighsign: 'Sign',
    sleighmail: 'Letter box',
    sleighdrift: 'Snowdrift',
    sleighboard: 'Floorboards',
    sleighstove: 'Stove',
    sleighpipe: 'Stove pipe',
    sleighdesk: 'Santa’s desk',
    sleighscroll: 'The long list',
    sleighchair: 'Armchair',
    sleighbench: 'Workbench',
    sleighpots: 'Paint pots',
    sleighbelt: 'Toy line',
    sleighpress: 'Bear maker',
    sleighwrap: 'Wrapping machine',
    sleighsorter: 'Sorting machine',
    sleighbear: 'Toy bear',
    sleighparcel: 'Parcel',
    sleighsack: 'Sack',
    sleighlog: 'Log',
    sleighframe: 'Door frame',
    sleighdoor: 'Elf door',
    sleighwin: 'Window',
    sleighleaf: 'Big door',
    sleighwreath: 'Wreath',
    sleighhandle: 'Door handle',
    sleighgable: 'Gable',
    sleighpeak: 'Gable top',
    sleighroof: 'Roof panel',
    sleighridge: 'Ridge snow',
    sleighlights: 'Roof lights',
    sleighicicle: 'Icicles',
    sleighstack: 'Chimney foot',
    sleighpot: 'Chimney top',
    sleighroofstar: 'Roof star',
    sleighpost: 'Post',
    sleighshed: 'Stable roof',
    sleighbale: 'Hay bale',
    sleightrough: 'Trough',
    sleighfoal: 'Small reindeer',
    sleighfoalhead: 'Small reindeer’s head',
    sleighfence: 'Fence',
    sleighbough: 'Tree layer',
    sleighbaubles: 'Baubles',
    sleightreestar: 'Tree star',
    sleighgift: 'Present',
    sleighrunner: 'Runner',
    sleighhull: 'Sleigh floor',
    sleighside: 'Sleigh side',
    sleighback: 'Sleigh back',
    sleighdash: 'Sleigh front',
    sleighseat: 'Seat',
    sleighlantern: 'Sleigh lamp',
    sleighload: 'Santa’s sack',
    sleighshaft: 'Shaft',
    sleighleg: 'Reindeer leg',
    sleighbody: 'Reindeer',
    sleighface: 'Reindeer head',
    sleighantler: 'Antlers',
    sleighstrap: 'Harness and bells',
    sleighreins: 'Reins',
    sleighcane: 'Striped cane',
    sleighrug: 'Rug',
    sleighclock: 'Sleep clock',
    sleighhook: 'Lantern',
    books: 'Bookshelf',
    stool: 'Stool',
    trunk: 'Tree trunk'
  },
  bags() {
    const F = 0.4,
      S = SLEIGHW,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r3 = v => Math.round(v * 1000) / 1000,
      logs = ['sleighlog', 'sleighbark'];
    const fig = (who, x, z, y = F) => {
      const c = {
        sleighsanta: ['sleighred', 'skin', 'sleighred'],
        sleighclaus: ['sleighpine', 'skin', 'sleighpine'],
        sleighvesper: ['navy', 'skin2', 'brown'],
        sleighspindle: ['orange', 'skin2', 'steel'],
        sleighrosette: ['purple', 'skin', 'pink'],
        sleighoats: ['teal', 'skin', 'sleighhay'],
        sleighmelvin: ['white', 'white', 'sleighred']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // logs laid end to end. along x from a, or along z with a quarter turn
    const run = (L, c, a, at, y, along) =>
        L.map((n, i) => {
          const m = r3(a + L.slice(0, i).reduce((p, q) => p + q, 0) + n / 2);
          return along === 'x' ? ['sleighlog', [n], c, m, y, at] : ['sleighlog', [n], c, at, y, m, 1];
        }),
      Y = i => r3(F + i * 1.2);
    const pine = (x, z) => [0, 1, 2].map(k => ['sleighfir', [k], 'sleighpine', x, r3(F + 1.2 + k * 1.35), z]);
    const pines = [
        [-13.4, 5.4],
        [-13.2, 16.4],
        [14, 15],
        [14.2, -4.6]
      ],
      lamps = [5, 11, 17].flatMap(z => [-9.4, 1.4].map(x => [x, z]));
    const roof = (k, s) =>
      row(4, i => [
        'sleighroof',
        [k],
        k ? 'sleighsnow' : 'sleighred',
        r3(S.x + s * (k ? 2.7 : 8.1)),
        r3(S.under(k ? 5.4 : 10.8)),
        r3(-17.45 + i * 4.3),
        s < 0 ? 3 : 1
      ]);
    const [px, py, pz] = S.park,
      at = (x, y, z) => [r3(px + x), r3(py + y), r3(pz + z)];
    const deer = s => [px + s * 1.05, py, pz + 5],
      hip = (s, f) => S.hips.map(([x, z], i) => f(r3(px + s * 1.05 + x), r3(pz + 5 + z), i));
    return [
      {
        name: 'the snowfield',
        steps: [
          {
            say: 'Four base slabs, in snow. It is the good kind, that squeaks.',
            parts: [-8, 8].flatMap(x => [-10, 10].map(z => ['base', [16, 20], 'sleighsnow', x, 0, z]))
          },
          {
            say: 'The take-off strip, nearest the doors. Polished ice and packed snow, one of each.',
            parts: [5, 9].flatMap((z, j) =>
              [-6, -2].map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'white' : 'sleighice', x, F, z])
            )
          },
          {
            say: 'And the far end. After this it is mostly sky.',
            parts: [13, 17].flatMap((z, j) =>
              [-6, -2].map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'white' : 'sleighice', x, F, z])
            )
          },
          {
            say: 'Snowdrifts. I drew them exactly where the wind wanted them.',
            parts: [
              [-14.6, 11, 0],
              [8.6, 18.6, 0],
              [15, 4.4, 1],
              [-14.6, -0.6, 1]
            ].map(([x, z, r]) => ['sleighdrift', [], 'white', x, F, z, r])
          },
          { say: 'A letter box. It has never been empty. I have looked.', parts: [['sleighmail', [], 'sleighred', 8.6, F, 1]] },
          {
            say: 'Stepping stones to the little door. The big doors are for reindeer.',
            parts: [
              [4, -1.6],
              [4.6, 0.9 - 3.2 + 2.9],
              [6.4, 3.6],
              [6.6, 6.2]
            ].map(([x, z], i) => ['tile', [2, 2], i % 2 ? 'sleighice' : 'ash', x, F, z])
          }
        ]
      },
      {
        name: 'the runway lights',
        steps: [
          {
            say: 'Six lamp posts, striped like the good sort of sweet.',
            parts: lamps.map(([x, z]) => ['sleighlamp', [], 'white', x, F, z])
          },
          {
            say: 'A lamp on each. Pilots like a straight line. So do I.',
            parts: lamps.map(([x, z]) => ['sleighbulb', [], 'sleighwarm', x, r3(F + 3.6), z])
          },
          { say: 'Four tree trunks.', parts: pines.map(([x, z]) => ['trunk', [0], 'brown', x, F, z]) },
          {
            say: 'Lowest branches. The wide ones go first.',
            parts: pines.map(([x, z]) => ['sleighfir', [0], 'sleighpine', x, r3(F + 1.7), z])
          },
          { say: 'Then the middle ones.', parts: pines.map(([x, z]) => ['sleighfir', [1], 'sleighpine', x, r3(F + 3.1), z]) },
          {
            say: 'And the tops. That is how you draw a tree, too.',
            parts: pines.map(([x, z]) => ['sleighfir', [2], 'sleighpine', x, r3(F + 4.5), z])
          },
          {
            say: 'The pole, its gold ball, and a sign. Without the sign it is just a pole.',
            parts: [
              ['sleighpole', [], 'white', 5.6, F, 15.6],
              ['sleighball', [], 'gold', 5.6, F + 5.6, 15.6],
              ['sleighsign', [], 'sleighlog', 5.6, F + 2.6, 16.05]
            ]
          },
          {
            say: 'Six striped canes along the front. They are not for eating. That one has been eaten.',
            parts: [-14, -11.6, 1.6, 11, 12.9, 14.8].map((x, i) => ['sleighcane', [], 'white', x, F, 19.2, i % 2 ? 2 : 0])
          },
          { say: 'Santa. You know what he does.', parts: fig('sleighsanta', 3.4, 8.6) }
        ]
      },
      {
        name: 'the workshop floor',
        steps: [
          {
            say: 'Floorboards, back row. Three big sheets.',
            parts: [-10, -4, 2].map((x, i) => ['sleighboard', [6, 7], i % 2 ? 'sleighhay' : 'sleighfloor', x, F, -14.5])
          },
          {
            say: 'And the front row. This one ends at the doors.',
            parts: [-10, -4, 2].map((x, i) => ['sleighboard', [6, 7], i % 2 ? 'sleighfloor' : 'sleighhay', x, F, -7.5])
          },
          {
            say: 'A stove. It runs on logs and heats cocoa, mittens and one elf at a time.',
            parts: [['sleighstove', [], 'slate', S.stack[0], 0.8, S.stack[1], 1]]
          },
          {
            say: 'The stove pipe, in two lengths. It stops in mid-air for now. The roof comes later.',
            parts: [
              ['sleighpipe', [], 'coal', S.stack[0], 3.2, S.stack[1]],
              ['sleighpipe', [], 'coal', S.stack[0], 6.25, S.stack[1]]
            ]
          },
          {
            say: 'Santa’s desk, his chair, and the list. The list goes over the edge and carries on.',
            parts: [
              ['sleighdesk', [], 'brown', -11.8, 0.8, -7.2, 1],
              ['sleighscroll', [], 'cream', -11.8, 2.5, -7.2, 1],
              ['stool', [], 'sleighred', -9.6, 0.8, -7.2]
            ]
          },
          {
            say: 'A workbench under where the window will be, and paint pots. Eleven colours, and nine of them are red.',
            parts: [
              ['sleighbench', [], 'sleighlog', 4, 0.8, -8, 3],
              ['sleighpots', [], 'steel', 4.1, 2.4, -9.2, 3]
            ]
          },
          {
            say: 'A rug, a bookshelf and a clock that only shows how many sleeps are left.',
            parts: [
              ['sleighrug', [], 'sleighred', -4, 0.8, -9],
              ['books', [], 'brown', -11.6, 0.8, -4.6, 2],
              ['sleighclock', [], 'white', -12.4, 0.8, -10.3, 1]
            ]
          },
          {
            say: 'Mrs. Claus, operations. If you want to know how it gets done in one night, ask her.',
            parts: fig('sleighclaus', -8.4, -9.4, 0.8)
          }
        ]
      },
      {
        name: 'the toy line',
        steps: [
          {
            say: 'Four lengths of belt, along the back. Rollers up.',
            parts: row(4, i => ['sleighbelt', [4], 'steel', -10 + i * 4, 0.8, -16])
          },
          {
            say: 'Three bears and three parcels, evenly spaced. Two studs apart, or they start chatting.',
            parts: [
              ...[-10, -8, -6].map(x => ['sleighbear', [], 'sleighfawn', x, 2, -16, 0, 6]),
              ...[-4, -2, 0].map(x => ['sleighparcel', [], 'teal', x, 2, -16, 0, 6])
            ]
          },
          { say: 'The bear maker goes over the start of the belt.', parts: [['sleighpress', [], 'sleighred', -10.4, 0.8, -16]] },
          {
            say: 'The wrapping machine goes over the middle. In as a bear, out as a surprise.',
            parts: [['sleighwrap', [], 'purple', -4.2, 0.8, -16]]
          },
          {
            say: 'And the sorting machine at the end. It knows who gets what. Do not ask it.',
            parts: [['sleighsorter', [], 'sleighpine', 2.4, 0.8, -16]]
          },
          {
            say: 'A sack and some finished parcels.',
            parts: [
              ['sleighsack', [], 'sleighhay', 3.9, 0.8, -12.6],
              ['sleighgift', [0], 'sleighred', 1.6, 0.8, -13.4],
              ['sleighgift', [1], 'blue', -7.4, 0.8, -13.2],
              ['sleighgift', [2], 'gold', 1.6, r3(0.8 + 1.2), -13.4]
            ]
          },
          { say: 'Spindle, toys. Tests everything personally, including the naps.', parts: fig('sleighspindle', 1.4, -8, 0.8) },
          {
            say: 'Rosette, wrapping. Can fold a corner so sharp it needs a licence.',
            parts: fig('sleighrosette', -3.8, -12.6, 0.8)
          }
        ]
      },
      {
        name: 'the log walls',
        steps: [
          { say: 'First logs, along the back. Flat side down.', parts: run([8, 4, 8], logs[0], -14, -18.5, Y(0), 'x') },
          {
            say: 'The sides run the other way, so give each log a quarter turn.',
            parts: both(s => run([8, 6], logs[1], -18, s < 0 ? -13.5 : 5.5, Y(0), 'z')).flat()
          },
          {
            say: 'Two short logs for the front corner, and the frame of the elf door.',
            parts: [
              ['sleighlog', [4], logs[0], -12, Y(0), -3.5],
              ['sleighlog', [4], logs[1], -12, Y(1), -3.5],
              ['sleighframe', [], 'white', 4, F, -3.5]
            ]
          },
          {
            say: 'The elf door. It opens for anybody who walks up. The big ones have a lever.',
            parts: [['sleighdoor', [], 'sleighpine', 4, F, -3.5]]
          },
          {
            say: 'Second row at the back. The joints move along, so no crack goes all the way up.',
            parts: run([6, 8, 6], logs[1], -14, -18.5, Y(1), 'x')
          },
          { say: 'Second row, both sides.', parts: both(s => run([6, 8], logs[0], -18, s < 0 ? -13.5 : 5.5, Y(1), 'z')).flat() }
        ]
      },
      {
        name: 'the windows',
        steps: [
          {
            say: 'Three short logs along the back, with two gaps. The gaps are on purpose.',
            parts: [-12, -4, 4].map(x => ['sleighlog', [4], logs[0], x, Y(2), -18.5])
          },
          { say: 'Three more on top.', parts: [-12, -4, 4].map(x => ['sleighlog', [4], logs[1], x, Y(3), -18.5]) },
          {
            say: 'Two windows in the gaps. The light is on. It always is.',
            parts: [-8, 0].map(x => ['sleighwin', [], 'white', x, Y(2), -18.5])
          },
          {
            say: 'The sides: one long log and one short one, with a gap between.',
            parts: both(s => [
              ['sleighlog', [8], logs[1], s < 0 ? -13.5 : 5.5, Y(2), -14, 1],
              ['sleighlog', [2], logs[1], s < 0 ? -13.5 : 5.5, Y(2), -5, 1]
            ]).flat()
          },
          {
            say: 'Same again.',
            parts: both(s => [
              ['sleighlog', [8], logs[0], s < 0 ? -13.5 : 5.5, Y(3), -14, 1],
              ['sleighlog', [2], logs[0], s < 0 ? -13.5 : 5.5, Y(3), -5, 1]
            ]).flat()
          },
          {
            say: 'Side windows, turned to match, and one at the front.',
            parts: [
              ...both(s => ['sleighwin', [], 'white', s < 0 ? -13.5 : 5.5, Y(2), -8, 1]),
              ['sleighwin', [], 'white', -12, Y(2), -3.5]
            ]
          },
          { say: 'One log over the elf door.', parts: [['sleighlog', [4], logs[0], 4, Y(3), -3.5]] }
        ]
      },
      {
        name: 'the top logs',
        steps: [
          { say: 'Long logs again, over the windows.', parts: run([8, 4, 8], logs[0], -14, -18.5, Y(4), 'x') },
          { say: 'Sides.', parts: both(s => run([8, 6], logs[1], -18, s < 0 ? -13.5 : 5.5, Y(4), 'z')).flat() },
          { say: 'Last row at the back.', parts: run([6, 8, 6], logs[1], -14, -18.5, Y(5), 'x') },
          { say: 'Last row at the sides.', parts: both(s => run([6, 8], logs[0], -18, s < 0 ? -13.5 : 5.5, Y(5), 'z')).flat() },
          {
            say: 'And the two front corners. The big gap in the middle is for the doors.',
            parts: [4, 5].flatMap(i => [-12, 4].map(x => ['sleighlog', [4], logs[i % 2], x, Y(i), -3.5]))
          },
          {
            say: 'Plates along the front and back. The front one bridges the gap, and that makes it a beam.',
            parts: [-3.5, -18.5].flatMap(z => both(s => ['flat', [10, 1], 'sleighred', S.x + s * 5, Y(6), z]))
          },
          { say: 'And along the sides.', parts: both(s => ['flat', [14, 1], 'sleighred', s < 0 ? -13.5 : 5.5, Y(6), -11, 1]) }
        ]
      },
      {
        name: 'the big doors',
        steps: [
          {
            say: 'Lower halves of the doors. They hang on hinges, so they swing.',
            parts: both(s => ['sleighleaf', [s, 0], 'sleighred', S.x + s * 3, F, -3.5, 0, s < 0 ? 1 : 2])
          },
          {
            say: 'Upper halves, with a window in each. That is so the reindeer can look out.',
            parts: both(s => ['sleighleaf', [s, 1], 'sleighred', S.x + s * 3, F + 3.6, -3.5, 0, s < 0 ? 1 : 2])
          },
          {
            say: 'Two handles. Brass, because everybody touches them.',
            parts: both(s => ['sleighhandle', [], 'gold', S.x + s * 0.6, 2.4, -3.13, 0, s < 0 ? 1 : 2])
          },
          {
            say: 'A lantern on each side, so the doors can be found in a blizzard. Or on a Tuesday.',
            parts: both(s => ['sleighhook', [], 'gold', S.x + s * 7.2, 4.9, -2.98])
          },
          {
            say: 'A wreath on each door. Holly, ribbon, and no actual berries. The berries were eaten.',
            parts: both(s => ['sleighwreath', [], 'sleighpine', S.x + s * 3, 2, -3.13, 0, s < 0 ? 1 : 2])
          }
        ]
      },
      {
        name: 'the gables',
        steps: [
          {
            say: 'The back gable. Two ends, then the top.',
            parts: [
              ...both(s => ['sleighgable', [], 'sleighlog', S.x + s * 7, 8, -18.5, s < 0 ? 2 : 0]),
              ['sleighpeak', [], 'sleighbark', S.x, 8, -18.5]
            ]
          },
          {
            say: 'The front gable. Same three parts, better audience.',
            parts: [
              ...both(s => ['sleighgable', [], 'sleighlog', S.x + s * 7, 8, -3.5, s < 0 ? 2 : 0]),
              ['sleighpeak', [], 'sleighbark', S.x, 8, -3.5]
            ]
          },
          { say: 'Lower roof panels, right side. They slope outwards, so turn them to the right.', parts: roof(0, 1) },
          { say: 'Left side. The opposite turn.', parts: roof(0, -1) },
          {
            say: 'Icicles along the edge, right. Mind your head.',
            parts: row(4, i => ['sleighicicle', [], 'sleighice', S.x + 10.9, 7.3, r3(-17.45 + i * 4.3), 1])
          },
          {
            say: 'And left. I counted them. There are lots.',
            parts: row(4, i => ['sleighicicle', [], 'sleighice', S.x - 10.9, 7.3, r3(-17.45 + i * 4.3), 3])
          }
        ]
      },
      {
        name: 'the chimney and the star',
        steps: [
          { say: 'Upper panels, right side. Now the two halves lean on each other.', parts: roof(1, 1) },
          { say: 'Left side. That is the rain out. We do not get rain. Still.', parts: roof(1, -1) },
          {
            say: 'Snow along the ridge. It holds nothing up. It just looks right.',
            parts: row(4, i => ['sleighridge', [], 'white', S.x, r3(S.under(1) + 0.5), r3(-17.45 + i * 4.3)])
          },
          {
            say: 'The chimney foot is cut to the slope of the roof, so the chimney stands straight.',
            parts: [['sleighstack', [], 'sleighred', S.stack[0], r3(S.under(8.6) + 0.5), S.stack[1], 3]]
          },
          {
            say: 'Two bricks and a chimney pot. There. Now the stove has somewhere to go.',
            parts: [
              ['brick', [2, 2], 'sleighred', S.stack[0], 11.4, S.stack[1]],
              ['brick', [2, 2], 'white', S.stack[0], 12.6, S.stack[1]],
              ['sleighpot', [], 'slate', S.stack[0], 13.8, S.stack[1]]
            ]
          },
          {
            say: 'Lights along the front edge. Four strings. None of them are tangled. This took a week.',
            parts: both(s =>
              [0, 1].map(k => [
                'sleighlights',
                [],
                'gold',
                r3(S.x + s * (k ? 2.7 : 8.1)),
                r3(S.under(k ? 5.4 : 10.8)),
                -2.21,
                s < 0 ? 2 : 0
              ])
            ).flat()
          },
          {
            say: 'The star, right at the front of the roof. It comes loose, and it is meant to.',
            parts: [['sleighroofstar', [], 'gold', S.x, r3(S.under(0) + 0.8), -3.6, 0, 7]]
          }
        ]
      },
      {
        name: 'the stable',
        steps: [
          {
            say: 'The back wall of the stable. Five logs, one on top of the other.',
            parts: row(5, i => ['sleighlog', [8], logs[i % 2], 12, Y(i), -17.5])
          },
          {
            say: 'Low walls at the sides, so the reindeer can see who is coming.',
            parts: [0, 1].flatMap(i => both(s => ['sleighlog', [7], logs[i % 2], 12 + s * 3.5, Y(i), -13.5, 1]))
          },
          { say: 'Two front posts.', parts: both(s => ['sleighpost', [4.4], 'white', 12 + s * 3.5, F, -9.5]) },
          {
            say: 'Hay bales and a trough. The hay is for sleeping on. They eat it anyway.',
            parts: [
              ['sleighbale', [], 'sleighhay', 10.4, F, -15.8],
              ['sleighbale', [], 'sleighhay', 13.1, F, -15.8],
              ['sleighbale', [], 'sleighhay', 11.7, r3(F + 1.3), -15.8],
              ['sleightrough', [], 'steel', 14.2, F, -12.4, 1]
            ]
          },
          {
            say: 'This is Pocket. Body, then head. Too young to fly, and has been told so.',
            parts: [
              ['sleighfoal', [], 'sleighfawn', 10.8, F, -11.6],
              ['sleighfoalhead', [], 'sleighfawn', 10.8, r3(F + 1.62), -10.9]
            ]
          },
          {
            say: 'The stable roof, in two panels, with the snow already on.',
            parts: both(s => ['sleighshed', [], 'sleighlog', 12 + s * 2.15, 4.68, -13.4])
          },
          {
            say: 'A bit of fence. It is more of a suggestion.',
            parts: [
              ['sleighfence', [], 'white', 15.4, F, -6.6, 1],
              ['sleighfence', [], 'white', 13.6, F, -1.6],
              ['sleighfence', [], 'white', 9.4, F, -1.6]
            ]
          },
          { say: 'Barnaby Oats, stables. Speaks fluent reindeer, with an accent.', parts: fig('sleighoats', 11.6, -6.6) }
        ]
      },
      {
        name: 'the tree',
        steps: [
          { say: 'A thick trunk for the big tree.', parts: [['trunk', [0], 'brown', 11.4, F, 8]] },
          { say: 'Two wide layers.', parts: [0, 1].map(k => ['sleighbough', [k], 'sleighpine', 11.4, r3(F + 1.7 + k * 2), 8]) },
          {
            say: 'Baubles on those, before the next layer gets in the way.',
            parts: [0, 1].map(k => ['sleighbaubles', [k], k ? 'gold' : 'sleighred', 11.4, r3(F + 1.7 + k * 2), 8])
          },
          {
            say: 'Two more layers, and their baubles.',
            parts: [
              ...[2, 3].map(k => ['sleighbough', [k], 'sleighpine', 11.4, r3(F + 1.7 + k * 2), 8]),
              ['sleighbaubles', [2], 'blue', 11.4, r3(F + 5.7), 8]
            ]
          },
          {
            say: 'The star. Somebody has to be lifted up to do this. Today it is you.',
            parts: [['sleightreestar', [], 'gold', 11.4, r3(F + 9.7), 8]]
          },
          {
            say: 'Presents underneath. No shaking.',
            parts: [
              [0, 'sleighred', 8.4, 10.6],
              [1, 'teal', 10.4, 11.8],
              [2, 'gold', 12.4, 11.6],
              [0, 'blue', 14.2, 10.4],
              [1, 'purple', 8.7, 5.4]
            ].map(([k, c, x, z]) => ['sleighgift', [k], c, x, F, z])
          },
          { say: 'Melvin, night watch. He is a snowman. He knows. He is fine about it.', parts: fig('sleighmelvin', 8.4, 14.4) }
        ]
      },
      {
        name: 'the night sleigh',
        steps: [
          {
            say: 'Two runners. The curl at the front is so she climbs over snow, and not under it.',
            parts: both(s => ['sleighrunner', [], 'gold', ...at(s * 1.2, 0, 0), 0, 3])
          },
          { say: 'The floor of the sleigh goes across them.', parts: [['sleighhull', [], 'sleighlog', ...at(0, 0.9, 0), 0, 3]] },
          {
            say: 'Two sides. They are mirror images, so left is not right.',
            parts: both(s => ['sleighside', [s], 'sleighred', ...at(s * 1.4, 1.15, 0), 0, 3])
          },
          {
            say: 'The back, then the curved front that keeps the wind off your knees.',
            parts: [
              ['sleighback', [], 'sleighred', ...at(0, 1.15, -2.05), 0, 3],
              ['sleighdash', [], 'sleighred', ...at(0, 1.15, 1.75), 0, 3]
            ]
          },
          {
            say: 'A seat, and the sack behind it. It weighs nothing at all. I have stopped asking.',
            parts: [
              ['sleighseat', [], 'sleighpine', ...at(0, 1.15, -0.5), 0, 3],
              ['sleighload', [], 'sleighhay', ...at(0, 1.15, -1.35), 0, 3]
            ]
          },
          {
            say: 'Two lamps for the front, and the long shaft the team pulls on.',
            parts: [
              ...both(s => ['sleighlantern', [], 'glow', ...at(s * 1.25, 2.5, 1.75), 0, 3]),
              ['sleighshaft', [], 'brown', ...at(0, 1, 1.95), 0, 3]
            ]
          },
          {
            say: 'Vesper, flight officer. Has landed on every kind of roof there is, and one hat.',
            parts: fig('sleighvesper', -11.6, 9)
          }
        ]
      },
      {
        name: 'Nutmeg and Gasket',
        steps: [
          {
            say: 'Eight legs, four each. Nutmeg stands on the left. She insists.',
            parts: both(s => hip(s, (x, z, i) => ['sleighleg', [], 'sleighdeer', x, py, z, 0, s < 0 ? 4 : 5])).flat()
          },
          {
            say: 'Two reindeer, more or less. The bodies go on the legs.',
            parts: both(s => [
              'sleighbody',
              [],
              'sleighdeer',
              ...(d => [r3(d[0]), r3(d[1] + 1.4), d[2]])(deer(s)),
              0,
              s < 0 ? 4 : 5
            ])
          },
          {
            say: 'Heads. Now they are looking at you. Say something nice.',
            parts: both(s => [
              'sleighface',
              [],
              'sleighdeer',
              ...(d => [r3(d[0]), r3(d[1] + 2.1), r3(d[2] + 0.95)])(deer(s)),
              0,
              s < 0 ? 4 : 5
            ])
          },
          {
            say: 'Antlers. In winter it is the females and the young ones who still have theirs. Look it up, it is true.',
            parts: both(s => [
              'sleighantler',
              [],
              'cream',
              ...(d => [r3(d[0]), r3(d[1] + 3.62), r3(d[2] + 1.1)])(deer(s)),
              0,
              s < 0 ? 4 : 5
            ])
          },
          {
            say: 'Harness, with bells. The bells are so people have time to pretend they are asleep.',
            parts: both(s => [
              'sleighstrap',
              [],
              'sleighred',
              ...(d => [r3(d[0]), r3(d[1] + 1.3), r3(d[2] + 0.1)])(deer(s)),
              0,
              s < 0 ? 4 : 5
            ])
          },
          {
            say: 'Reins, last of all. Hold them loosely. They know the way. Off you go.',
            parts: both(s => ['sleighreins', [s], 'brown', ...at(s * 0.8, 2.35, 1.9), 0, 3])
          }
        ]
      }
    ];
  }
};
