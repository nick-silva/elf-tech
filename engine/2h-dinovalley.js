/* ============================================================
   PUDDING'S VALLEY. A long-neck you can ride, a nest, a lookout and a volcano full of jam, drawn here.
   Everybody walks out of the front edge, so the middle stays clear and she has room to turn.
   Groups: 1 left half of the volcano's front, 2 right half, 3 Pudding, 4 neck and head, 5 tail, 6 lid of the egg, 7 the jam
   ============================================================ */
Object.assign(COL, {
  dinoGrass: '#6fae45',
  dinoLeaf: '#2f8f4a',
  dinoLime: '#93c747',
  dinoMud: '#8a5a30',
  dinoSand: '#e8cf94',
  dinoBone: '#f3e7c8',
  dinoRock1: '#6e5a4e',
  dinoRock2: '#8f4a35',
  dinoRock3: '#5a4a48',
  dinoRock4: '#a85a3a',
  dinoRock5: '#3f3639',
  dinoJam: '#ff4d2e',
  dinoPud: '#6a7fe0',
  dinoPud2: '#8496ee',
  dinoWood: '#a5713d',
  dinoStraw: '#e3bd62',
  dinoSky: '#59c3d6',
  dinoGem: '#c58cf0'
});
SETS.dinovalley = {
  id: 'dinovalley',
  name: 'Pudding’s Valley',
  short: 'valley',
  sheet: 'Drawing 0066, revision 65 million',
  figs: {
    dinomoss: 'Ranger Moss',
    dinoshale: 'Dr. Shale',
    dinooona: 'Oona',
    dinoplum: 'Professor Plume',
    dinojem: 'Jem',
    dinoclam: 'Clamber',
    dinoegbt: 'Eggbert'
  },
  items: {
    hat: {
      dinomoss: 'Ranger hat',
      dinoshale: 'Digging cap',
      dinooona: 'Bun with a bone in it',
      dinoplum: 'Feathered cap',
      dinojem: 'Jam cook’s cap',
      dinoclam: 'Look-out’s goggles',
      dinoegbt: 'Half an eggshell'
    },
    gear: {
      dinomoss: 'Walking stick',
      dinoshale: 'Fossil brush',
      dinooona: 'Pot of paint',
      dinoplum: 'Small red bird',
      dinojem: 'Long jam spoon',
      dinoclam: 'Telescope',
      dinoegbt: 'Hot-water bottle'
    }
  },
  blurb: 'A long-neck to ride, an egg that opens, and a volcano full of jam.',
  ending:
    'A whole valley, {name}, and nobody got trodden on. The volcano is awake, the egg has opened, and Pudding has saved you a seat.',
  box: ['#12605a', '#f08a3c', '#ffe08a'],
  notes: [
    'A 40 by 44 stud valley. The trail is wide because the traffic is wide.',
    'No grass and no flowers. Neither was in fashion yet, so ferns do the work.',
    'A dig, a camp and a kettle. The kettle was found first.',
    'Eight posts, seven braces. A square will lean over. A triangle will not.',
    'The look-out deck. You can see the weather, the tea and the dinosaur.',
    'A nest with three eggs. The middle one is due any minute.',
    'The jam works. Heat below, strawberries above, a pipe between them.',
    'Ring one of five. Eight sides, so every corner is a quarter turn.',
    'Two more rings. Each one sits on a ledge, and so may you.',
    'The crater. The red stuff is jam. We checked with toast.',
    'Four legs, straight down, like a table. That is how you hold up forty tonnes.',
    'Neck and tail balance each other over the hips, like a seesaw that eats.',
    'A saddle, two baskets of fruit and one bell, so that you hear her coming.'
  ],
  bagDone: [
    'The valley is flat. Enjoy that while it lasts.',
    'Everything green is planted. Something has already eaten one.',
    'Camp is up. Dr. Shale has found a bone, and a second bone. She says that is a trend.',
    'The frame stands up by itself. I leaned on it. Then I let go quickly.',
    'Roof on. Clamber has gone up and will not come down for lunch.',
    'The nest is warm. The middle egg just knocked.',
    'The boiler is lit. Try not to think about how much jam that is.',
    'First ring is on. It already smells like breakfast.',
    'You are above the trees. The jam is right behind you.',
    'Topped up and simmering. Do not pull the lever. All right, pull the lever.',
    'She is standing. She has no head yet, so she is taking it very well.',
    'She can see you now. She likes you. You smell a bit like a fern.'
  ],
  print: {
    stuff: ['fern green', 'volcano red', 'long-neck blue'],
    top: 'Her neck prints as one tall thin thing. Nobody sneeze.'
  },
  view: {
    mid: [0, 7.6, 3],
    r: 28,
    low: 7,
    ks: 0.58,
    plan: [0, 4.6, 1.2],
    planR: 16.6,
    planX: 25,
    box: [0, 4.6, 2],
    boxR: 14,
    end: [0, 8, 3],
    endR: 27,
    free: [0, 6.6, 4],
    freeR: 26.5,
    inside: [6],
    pageZ: 3,
    printTop: 11.6,
    heart: -9,
    w: 40,
    front: 25.5,
    high: 17.4,
    highAt: [0, -9],
    tall: '14 bricks high',
    shadow: [68, 76, 3, 0.29, 0.29],
    reach: [36, -32, 40]
  },
  words: {
    open: ['Open volcano', 'Close it'],
    cap: ['Wake it', 'Let it doze'],
    beast: 'Pudding',
    start: [1, 0, 1],
    openSnd: 'stone',
    beastSnd: 'pudding',
    poke: 'Say hello'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.2, -4, (p.z - 3) * 0.2]
      : p.g >= 3 && p.g <= 5
        ? [p.x * 0.7, (p.y - 3) * 0.6 + 1, 8 + (p.z - 13) * 0.5]
        : [p.x * 0.55, p.y * 0.85 + (p.bag === 6 ? 2 : 1), p.z < 1 ? (p.z + 9) * 0.6 - 3 : (p.z - 8) * 0.35],
  // egg and jam: in play mode (calm is set) the button and the lever move them, otherwise they follow the workshop's switches
  moves(G, o) {
    const run = o.calm != null,
      w = o.wake;
    G[1].copy(pivot(-9, 0, -9, 0, -1.1 * o.open, 0));
    G[2].copy(pivot(9, 0, -9, 0, 1.1 * o.open, 0));
    const b = M4().makeTranslation(0, w * 0.06 * Math.sin(NOW * 1.3), 0),
      lean = (o.lean || 0) * 0.22;
    G[3].copy(b);
    G[4]
      .copy(b)
      .multiply(pivot(0, 6.6, 17, w * 0.045 * Math.sin(NOW * 0.9) + o.hit * 0.5 + lean, w * 0.16 * Math.sin(NOW * 0.55), 0));
    G[5]
      .copy(b)
      .multiply(
        pivot(
          0,
          6,
          8.6,
          -w * 0.05 * Math.sin(NOW * 1.1) + lean * 0.5,
          w * 0.22 * Math.sin(NOW * 0.8) + o.hit * 0.3 * Math.sin(NOW * 9),
          0
        )
      );
    const e = run ? o.egg || 0 : w;
    G[6].copy(pivot(13.5, 1.46, 16.55, -1.95 * e + 0.05 * e * Math.sin(NOW * 5), 0, 0));
    const j = run ? o.open : o.cap;
    G[7].makeTranslation(0, j * (2.5 + 0.3 * Math.sin(NOW * 2.4)), 0).multiply(pivot(0, 0, -9, 0, j * NOW * 0.9, 0));
  },
  beast: {
    groups: [3, 4, 5],
    at: [0, 0.8, 13],
    r: 7,
    name: 'Pudding',
    part: 'Pudding',
    bite: 'She sneezed. Forty tonnes of hello. It is mostly fern.',
    feet: [
      [0, 0],
      [-1.5, -2.8],
      [1.5, -2.8],
      [-1.5, 2.8],
      [1.5, 2.8]
    ],
    legs: ['dinofoot', 'dinoshin', 'dinohaunch'],
    seat: [0, 6.95, 1.5],
    range: [-20, 32, 22, 60],
    drive: 'You are driving Pudding. She weighs as much as six elephants and corners like a sofa.',
    hook: 'That was a tight corner for forty tonnes. I keep a larger hook for those.',
    tip: 'Pudding is the big blue one. Climb on from the side, and your thumb steers her.',
    solid: [
      [0, 0, 1.65, 3.7, 6.4],
      [0, 4.6, 0.5, 0.5, 6.2],
      [0, -4.8, 0.4, 0.8, 5.2]
    ]
  },
  lever: {
    at: [7.2, 0.4, 6.8],
    say: ['Wake', 'Doze'],
    tip: 'The lever with the red knob wakes the volcano. It is only jam. Mostly.'
  },
  lifts: [
    [14.5, 1, 7],
    [14.5, 8.2, 7]
  ],
  // the back corners of the cave behind the crystals, and the slots beside the boiler and the jam shelf
  plugs: [-1, 1].flatMap(s => [
    [s * 5.5, 0.4, -13.1, 2.6, 3, 3, ['dinocrystal', 'dinobluff', 'dinomural']],
    [s * 6.55, 0.4, -10.35, 1.7, 3, 2.7, ['dinoflank', 'dinoboiler', 'dinojars']]
  ]),
  // play mode extras: the egg that opens, somebody to scratch, and somebody who follows you
  dino: {
    crater: [0, 14.6, -9],
    egg: [13.5, 1.4, 17.1],
    pats: [
      {
        at: [-14.5, 0.4, -12.6],
        r: 4.8,
        say: 'Scratch',
        lines: [
          'Gravel leans into it. The whole valley leans a bit.',
          'He made a noise like a door. It was a happy door.',
          'Three horns, one frill, and he only wants the itchy bit behind it.'
        ]
      }
    ],
    pal: {
      name: 'Skitter',
      types: ['dinosbody', 'dinosleg', 'dinoshead', 'dinostail', 'dinosarm'],
      at: [10.4, 0.4, -12.6],
      lines: [
        'Skitter chirps, runs round you twice and forgets why.',
        'Skitter has decided that you are the leader. There was a vote. It was one vote.',
        'Skitter found a crumb. This is the best day so far.'
      ]
    },
    flyer: { types: ['dinokbody', 'dinokhead', 'dinokwing'], at: [7.8, 4.84, 15] },
    hatch: [
      'Crumb is out. He looked at you first, so you are his favourite. Eggbert is pretending not to mind.',
      'Crumb would like the lid shut again. It is bright out here.'
    ]
  },
  cogs: [
    [0, 2.2, 23.4],
    [-14, 2.1, 8],
    [-15, 2.2, 17],
    [14.5, 9.6, 5],
    [14.5, 2.4, 9.4],
    [9, 2, 20.6],
    [3.8, 2.4, -6],
    [-3.6, 2.4, -13.4],
    [-17.6, 2, -9.4],
    [17.4, 2, -8.4],
    [-3.4, 9.8, -4.1],
    [16.6, 9.7, 8.8]
  ],
  chat: {
    dinomoss: [
      'Rule one of the valley: look up. Rule two: also look down. It is mostly feet.',
      'Those are her footprints. Real ones turn to stone if mud covers them quickly enough. People have found trails with dozens of steps.',
      'She stops for people. Everybody else stops for her.'
    ],
    dinoshale: [
      'A fossil is not really bone any more. Water carries minerals in, and slowly it becomes rock in the shape of a bone.',
      'I brush, then I blow, then I write it down. Then I sneeze and start again.',
      'The nearest I got to a whole skeleton was ninety parts out of three hundred. You did better than that before lunch.'
    ],
    dinooona: [
      'I paint what I see. Long neck. Mountain. Snack.',
      'People and big dinosaurs missed each other by sixty-six million years. I am very, very late.',
      'Red comes from rusty rock and black comes from burnt sticks. Blue is hard. So I made the sky red.'
    ],
    dinoplum: [
      'Birds are dinosaurs. That is not a joke, that is the family tree. A pigeon has more in common with a big meat-eater than a lizard does.',
      'Plenty of the small ones had feathers. For warmth first, and for showing off a close second.',
      'This one is called Tuesday. He is a dinosaur too. He is aware of it.'
    ],
    dinojem: [
      'It is strawberry. People keep asking, and it keeps being strawberry.',
      'A real volcano is pushed up by gas in the melted rock, like a shaken bottle. Ours is pushed up by enthusiasm.',
      'Jam sets at a hundred and four degrees. That is hotter than boiling water, because of all the sugar. So no fingers.'
    ],
    dinoclam: [
      'From up here I can see the mug, the pencil and somebody I assume is you.',
      'The ledges on the volcano are for climbing. One double jump each. The view is sticky.',
      'I came up for the view, and I stayed because Pudding ate the ladder. We made another one.'
    ],
    dinoegbt: [
      'Shh. The left one is a heavy sleeper. The right one is a rock. I have not told him.',
      'Nobody has ever found a long-neck egg much bigger than a football. She started out the size of a cat.',
      'I sat on them myself for a week. I would not do it again. I would, though.'
    ]
  },
  sky: ['#0f4f8a', '#ffb870', 0.25],
  beam: null,
  pieceNames: {
    base: 'Base slab',
    dinotrack: 'Trail stone',
    dinofern: 'Fern',
    dinocycad: 'Cycad',
    dinoreed: 'Horsetails',
    dinofrond: 'Tree fern top',
    dinorock: 'Mossy boulder',
    dinopit: 'Dig site',
    dinoskull: 'Fossil skull',
    dinospine: 'Fossil backbone',
    dinoribs: 'Fossil ribs',
    dinobone: 'Fossil bone',
    dinopeg: 'Marker flag',
    dinomap: 'Map board',
    signpost: 'Signpost',
    barrel: 'Barrel',
    table: 'Camp table',
    dinopost: 'Log post',
    dinobeam: 'Beam',
    dinobrace: 'Cross brace',
    dinoladder: 'Ladder',
    dinorail: 'Rope rail',
    dinothatch: 'Thatch',
    dinotuft: 'Roof knot',
    dinoscope: 'Telescope',
    liftpad: 'Hoist',
    dinonest: 'Nest',
    dinostraw: 'Straw',
    dinoegg: 'Egg',
    dinoshell: 'Bottom of the egg',
    dinolid: 'Lid of the egg',
    dinopup: 'Crumb',
    dinogbody: 'Gravel’s body',
    dinogleg: 'Gravel’s leg',
    dinogtail: 'Gravel’s tail',
    dinogfrill: 'Gravel’s frill',
    dinoghead: 'Gravel’s head',
    dinohorn: 'Horn',
    dinosbody: 'Skitter’s body',
    dinosleg: 'Skitter’s leg',
    dinoshead: 'Skitter’s head',
    dinostail: 'Skitter’s tail',
    dinosarm: 'Skitter’s arm',
    dinoflank: 'Volcano wall',
    dinomouth: 'Cave mouth',
    dinobluff: 'Volcano corner',
    dinorim: 'Crater rim',
    dinolake: 'Jam lake',
    dinoplume: 'Jam and marshmallow',
    dinovat: 'Jam vat',
    dinoriser: 'Jam pipe',
    dinoboiler: 'Boiler',
    dinocrystal: 'Crystals',
    dinojars: 'Jam shelf',
    dinomural: 'Cave painting',
    dinofoot: 'Foot',
    dinoshin: 'Lower leg',
    dinohaunch: 'Upper leg',
    dinobelly: 'Pudding’s body',
    dinoback: 'Back plate or saddle',
    dinoneck: 'Neck or tail link',
    dinohead: 'Pudding’s head',
    dinojaw: 'Jaw',
    dinobell: 'Bell collar',
    dinopannier: 'Fruit basket',
    lantern: 'Lantern',
    dinolily: 'Lily pads',
    dinofly: 'Dragonfly',
    dinofence: 'Fence',
    dinobed: 'Sleeping bag',
    dinokettle: 'Kettle',
    dinoperch: 'Perch',
    dinokbody: 'Kite’s body',
    dinokhead: 'Kite’s head',
    dinokwing: 'Kite’s wing'
  },
  bags() {
    const F = 0.4,
      P = 0.8,
      CZ = -9,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r2 = v => Math.round(v * 100) / 100;
    const fig = (who, x, z, y = F) => {
      const c = {
        dinomoss: ['dinoGrass', 'skin2', 'tan'],
        dinoshale: ['white', 'skin', 'orange'],
        dinooona: ['orange', 'skin2', 'black'],
        dinoplum: ['blue', 'skin', 'blue'],
        dinojem: ['red', 'skin2', 'white'],
        dinoclam: ['brown', 'skin', 'brown'],
        dinoegbt: ['teal', 'skin', 'dinoBone']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    const palm = (x, z) => row(3, i => ['trunk', [i], 'brown', r2(x + i * 0.12), F + i * 1.7, z]),
      top = (x, z) => ['leaves', [], 'dinoLeaf', r2(x + 0.36), F + 5.1, z];
    // one ring of the volcano. The front half hangs on hinges
    const HY = [0, 3.2, 6.2, 9, 11.6],
      C = [
        ['dinoRock1', 'dinoRock2'],
        ['dinoRock2', 'dinoRock4'],
        ['dinoRock3', 'dinoRock2'],
        ['dinoRock4', 'dinoRock2'],
        ['dinoRock3', 'dinoRock5']
      ],
      M = [[3.77 * 0, 0]],
      mid = k => {
        const m = [9, 7.6, 6.2, 4.9, 3.7][k] - 1.3;
        return [r2((Math.tan(Math.PI / 8) * m) / 2), r2(m), r2(m * 0.7071)];
      };
    const flank = (k, r, s, j) => {
      const [a, b] = mid(k),
        x = s * a,
        z = b,
        X = [x, z, -x, -z][r],
        Z = [z, -x, -z, x][r],
        g = Z > 0 ? (X < 0 ? 1 : 2) : 0;
      return k === 0 && r === 0
        ? ['dinomouth', [0, s], C[0][0], X, F, CZ + Z, 0, g]
        : ['dinoflank', [k, s, j ? 1 : 0], C[k][(r + (s > 0)) % 2], X, r2(F + HY[k]), CZ + Z, r, g];
    };
    const bluff = (k, r) => {
      const c = mid(k)[2],
        X = [c, c, -c, -c][r],
        Z = [c, -c, -c, c][r];
      return ['dinobluff', [k], C[k][r % 2], X, r2(F + HY[k]), CZ + Z, r, Z > 0 ? (X < 0 ? 1 : 2) : 0];
    };
    const J = {
        1: [
          [0, 1],
          [1, 1],
          [3, -1]
        ],
        2: [
          [0, -1],
          [0, 1],
          [3, 1]
        ],
        3: [
          [0, 1],
          [1, -1],
          [2, 1]
        ],
        4: [
          [0, -1],
          [0, 1],
          [1, 1],
          [3, 1],
          [2, -1]
        ]
      },
      jam = (k, r, s) => (J[k] || []).some(q => q[0] === r && q[1] === s);
    const fl = (k, rs) => rs.flatMap(r => both(s => flank(k, r, s, jam(k, r, s)))),
      bl = (k, rs) => rs.map(r => bluff(k, r));
    // neck and tail are chains: each link starts where the last one stopped
    const chain = (y, z, l, L) =>
        L.map(([a, r, q]) => {
          const p = [r2(y), r2(z), r, q, a];
          y += Math.cos(a) * l;
          z += Math.sin(a) * l;
          return p;
        }),
      nk = chain(P + 5.75, 17.4, 1.35, [
        [0.72, 1.15, 1.02],
        [0.5, 1.02, 0.9],
        [0.36, 0.9, 0.8],
        [0.26, 0.8, 0.72],
        [0.3, 0.72, 0.66],
        [0.5, 0.66, 0.62]
      ]),
      tl = chain(P + 5.12, 8.3, 1.15, [
        [-1.5, 0.92, 0.76],
        [-1.42, 0.76, 0.6],
        [-1.28, 0.6, 0.46],
        [-1.05, 0.46, 0.32],
        [-0.8, 0.32, 0.2],
        [-0.6, 0.2, 0.06]
      ]);
    const last = nk[5],
      hy = r2(last[0] + Math.cos(last[4]) * 1.35),
      hz = r2(last[1] + Math.sin(last[4]) * 1.35),
      leg = [
        [-1, 10.7],
        [1, 10.7],
        [-1, 15.3],
        [1, 15.3]
      ],
      T = [14.5, 7];
    const trail = (a, n) =>
      row(n, i =>
        both(s => [
          'dinotrack',
          [4, 2, (i * 2 + (s > 0)) % 4 === 1 ? 1 : 0],
          (i + (s > 0)) % 2 ? 'dinoSand' : 'tan',
          s * 2,
          F,
          a + i * 2
        ])
      ).flat();
    return [
      {
        name: 'the valley floor',
        steps: [
          {
            say: 'Four base slabs in fern green. One valley, slightly folded.',
            parts: [-10, 10].flatMap(x => [-8, 14].map(z => ['base', [20, 22], 'dinoGrass', x, 0, z]))
          },
          { say: 'The trail starts under the volcano. Some of these stones already have a foot in them.', parts: trail(1, 6) },
          {
            say: 'And on to the front edge. Three toes means a meat-eater went first. Everybody else waited.',
            parts: trail(13, 6)
          },
          {
            say: 'A waterhole at the back. Two plates of water, one of lily pads, no plates of crocodile.',
            parts: [
              ['pond', [], 'dinoSky', 13.6, F, -12],
              ['pond', [], 'dinoSky', 13.6, F, -15.1],
              ['dinolily', [], 'dinoLeaf', 14.6, F + 0.35, -15.2]
            ]
          },
          {
            say: 'A fence, front corners only. It is a suggestion. She has never taken a suggestion.',
            parts: both(s => [
              ['dinofence', [6], 'dinoWood', s * 13, F, 24.4],
              ['dinofence', [4], 'dinoWood', s * 7.6, F, 24.4]
            ]).flat()
          },
          {
            say: 'Boulders, with moss on. The moss is about four hundred million years older than the joke.',
            parts: [
              [-18, -2],
              [18, -2.6],
              [-19 + 0.8, 19.4],
              [18.3, 18.6]
            ].map(([x, z]) => ['dinorock', [], 'grey', x, F, z])
          },
          {
            say: 'Ranger Moss. Knows every path in the valley, because she fell down most of them.',
            parts: fig('dinomoss', -5.8, 21)
          }
        ]
      },
      {
        name: 'the jungle',
        steps: [
          { say: 'Palm trunks. Three sections, thickest at the bottom.', parts: [...palm(-17.2, -16), ...palm(17.2, -16.6)] },
          {
            say: 'Two more at the front corners. She uses the left one for scratching.',
            parts: [...palm(-17.6, 12.6), ...palm(17.6, 22.4)]
          },
          {
            say: 'Tops on. Ordinary palms on two, and on two of them the crown of a tree fern, which is older and knows it.',
            parts: [
              top(-17.2, -16),
              top(17.6, 22.4),
              ['dinofrond', [], 'dinoLime', 17.56, F + 5.1, -16.6],
              ['dinofrond', [], 'dinoLime', -17.24, F + 5.1, 12.6]
            ]
          },
          {
            say: 'Cycads. They look like palms and are not. They were about before there was a single flower.',
            parts: [
              [-18, 3.4],
              [18.2, 1],
              [-11, -17],
              [18, 14.4]
            ].map(([x, z]) => ['dinocycad', [], 'dinoLeaf', x, F, z])
          },
          {
            say: 'Horsetails by the water. These still grow in ditches today, only shorter and less smug.',
            parts: [
              [10, -10.4],
              [17.2, -12],
              [16.8, -15],
              [10.2, -17.4]
            ].map(([x, z]) => ['dinoreed', [], 'green', x, F, z])
          },
          {
            say: 'Two dragonflies. Relatives of theirs were once as wide as a seagull. These are the small, polite kind.',
            parts: [
              ['dinofly', [], 'red', 11, F, -8.6],
              ['dinofly', [], 'dinoSky', -8.4, F, 19.8]
            ]
          },
          {
            say: 'Ferns, big and small. You are now the salad chef.',
            parts: [
              [-8, 5.4, 1],
              [-18.6, 6.6, 0],
              [8.6, 11.4, 1],
              [18.6, 8, 0],
              [-8.2, 13.2, 0],
              [9, 23.4, 1],
              [-18.6, 23, 1],
              [-7.4, 2.8, 0]
            ].map(([x, z, k]) => ['dinofern', [k ? 1.1 : 0.75], k ? 'dinoLeaf' : 'dinoLime', x, F, z])
          },
          {
            say: 'Professor Plume, bird person. Will tell you that birds are dinosaurs. Is right.',
            parts: fig('dinoplum', 7.6, -15.4)
          }
        ]
      },
      {
        name: 'the dig and the camp',
        steps: [
          {
            say: 'The dig. Sand, a wooden frame, and string, so that everybody agrees where things were.',
            parts: [['dinopit', [], 'dinoSand', -13.4, F, 7.6]]
          },
          {
            say: 'A backbone, in two lengths. It runs through the middle, which is where they keep them.',
            parts: [
              ['dinospine', [5], 'dinoBone', -15, 0.66, 7.6],
              ['dinospine', [4], 'dinoBone', -11.7, 0.66, 7.6]
            ]
          },
          {
            say: 'Ribs on both sides. Left and right are mirror twins.',
            parts: both(s => ['dinoribs', [s], 'dinoBone', -14.9, 0.66, r2(7.6 + s * 0.16)])
          },
          {
            say: 'Two leg bones and the skull. Nothing is missing except the rest.',
            parts: [
              ['dinobone', [], 'dinoBone', -11.4, 0.66, 9.8],
              ['dinobone', [], 'dinoBone', -11.4, 0.66, 5.6],
              ['dinoskull', [], 'dinoBone', -16.2, 0.66, 9.6]
            ]
          },
          {
            say: 'Four flags, one for each thing found. The fourth is for the kettle.',
            parts: [
              [-17.6, 11.6, 'red'],
              [-9, 11.6, 'gold'],
              [-9, 3.6, 'red'],
              [-9, 7.6, 'gold']
            ].map(([x, z, c]) => ['dinopeg', [], c, x, F, z])
          },
          {
            say: 'Tent frame, canvas, and a fire for the kettle.',
            parts: [
              ['tentpole', [], 'brown', -14.6, F, 17.2],
              ['tent', [], 'gold', -14.6, F, 17.2],
              ['fire', [], 'brown', -10, F, 17.4]
            ]
          },
          {
            say: 'A table, a map board, two crates and a barrel. The map shows the way to the table.',
            parts: [
              ['table', [], 'dinoWood', -13, F, 22],
              ['dinomap', [], 'dinoWood', -16.6, F, 22.2],
              ['crate', [], 'brown', -11, F, 14],
              ['crate', [], 'brown', -11, F + 1.3, 14],
              ['barrel', [], 'brown', -9.4, F, 15]
            ]
          },
          {
            say: 'Two sleeping bags and the kettle. That is everything a scientist needs.',
            parts: [
              ['dinobed', [], 'blue', -15.5, F, 17],
              ['dinobed', [], 'orange', -13.7, F, 17],
              ['dinokettle', [], 'dinoSky', -10.4, F, 19.6]
            ]
          },
          {
            say: 'Dr. Shale, fossils. Has waited three hundred years to say the word stratigraphy to you.',
            parts: fig('dinoshale', -8, 9.4)
          }
        ]
      },
      {
        name: 'the look-out',
        steps: [
          {
            say: 'Four log posts, in a square.',
            parts: both(a => both(b => ['dinopost', [3.2], 'dinoWood', T[0] + a * 2.6, F, T[1] + b * 2.6])).flat()
          },
          {
            say: 'Four beams on top. Two go across, two fit in between, so give those a turn.',
            parts: [
              ...both(s => ['dinobeam', [6], 'brown', T[0], 3.6, T[1] + s * 2.6]),
              ...both(s => ['dinobeam', [4.6], 'brown', T[0] + s * 2.6, 3.6, T[1], 1])
            ]
          },
          {
            say: 'Cross braces. Push a square and it leans. Put a triangle in it and it argues back.',
            parts: [
              ['dinobrace', [4.4, 3.2], 'dinoStraw', T[0], F, T[1] - 2.6],
              ...both(s => ['dinobrace', [4.4, 3.2], 'dinoStraw', T[0] + s * 2.6, F, T[1], 1])
            ]
          },
          {
            say: 'Four more posts, straight above the first four.',
            parts: both(a => both(b => ['dinopost', [3.2], 'dinoWood', T[0] + a * 2.6, 4, T[1] + b * 2.6])).flat()
          },
          {
            say: 'Braces again, all four sides this time.',
            parts: [
              ...both(s => ['dinobrace', [4.4, 3.2], 'dinoStraw', T[0], 4, T[1] + s * 2.6]),
              ...both(s => ['dinobrace', [4.4, 3.2], 'dinoStraw', T[0] + s * 2.6, 4, T[1], 1])
            ]
          },
          {
            say: 'The deck. Four plates, and suddenly there is an upstairs.',
            parts: both(a => both(b => ['flat', [4, 4], 'dinoMud', T[0] + a * 2, 7.2, T[1] + b * 2])).flat()
          },
          {
            say: 'A ladder in two lengths, and a hoist for people who have seen the ladder.',
            parts: [
              ['dinoladder', [3.6], 'dinoStraw', T[0], F, T[1] + 4.2],
              ['dinoladder', [3.6], 'dinoStraw', T[0], 4, T[1] + 4.2],
              ['liftpad', [], 'gold', T[0], F + 0.4 - 0.4, T[1]]
            ]
          }
        ]
      },
      {
        name: 'the deck and the roof',
        steps: [
          {
            say: 'Roof posts in the corners.',
            parts: both(a => both(b => ['dinopost', [3.4], 'dinoWood', T[0] + a * 3.5, 7.6, T[1] + b * 3.5])).flat()
          },
          {
            say: 'Rope rails, back and sides.',
            parts: [
              ['dinorail', [6], 'dinoWood', T[0], 7.6, T[1] - 3.6, 2],
              ...both(s => ['dinorail', [6], 'dinoWood', T[0] + s * 3.6, 7.6, T[1], s < 0 ? 3 : 1])
            ]
          },
          {
            say: 'And the front, with a gap for the ladder. The gap is the important part.',
            parts: both(s => ['dinorail', [2], 'dinoWood', T[0] + s * 2, 7.6, T[1] + 3.6, 0])
          },
          {
            say: 'The hoist arrives here. There is also a telescope, pointed at the sandwiches.',
            parts: [
              ['liftpad', [], 'gold', T[0], 7.6, T[1]],
              ['dinoscope', [], 'red', T[0] - 2.4, 7.6, T[1] + 2]
            ]
          },
          {
            say: 'Clamber, look-out. Has seen everything twice, once with each eye.',
            parts: fig('dinoclam', T[0] + 2.2, T[1] - 2, 7.6)
          },
          {
            say: 'Thatch. One part, four turns, thick enough to sleep on. People have.',
            parts: [
              [1, 1, 0],
              [1, -1, 1],
              [-1, -1, 2],
              [-1, 1, 3]
            ].map(([a, b, r]) => ['dinothatch', [], r % 2 ? 'dinoStraw' : 'tan', T[0] + a * 2.35, 11.2, T[1] + b * 2.35, r])
          },
          { say: 'A knot on top, to stop the roof getting ideas.', parts: [['dinotuft', [], 'dinoMud', T[0], 14.5, T[1]]] }
        ]
      },
      {
        name: 'the nest',
        steps: [
          {
            say: 'A nest, in quarters. Mud outside, straw inside, no corners to bump a head on.',
            parts: [
              [1, 1, 0],
              [1, -1, 1],
              [-1, -1, 2],
              [-1, 1, 3]
            ].map(([a, b, r]) => ['dinonest', [], r % 2 ? 'dinoMud' : 'brown', 13.5 + a * 1.75, F, 17.1 + b * 1.75, r])
          },
          {
            say: 'Straw, then two eggs. Spots on the outside, homework on the inside.',
            parts: [
              ['dinostraw', [], 'dinoStraw', 13.5, F, 17.1],
              ['dinoegg', [], 'dinoBone', 12.2, F + 0.2, 17.5],
              ['dinoegg', [], 'dinoBone', 14.85, F + 0.2, 17.4]
            ]
          },
          {
            say: 'The middle egg comes in three parts. Bottom, tenant, lid.',
            parts: [
              ['dinoshell', [], 'dinoBone', 13.5, F + 0.2, 17.1],
              ['dinopup', [], 'dinoLime', 13.5, F + 0.3, 17.1],
              ['dinolid', [], 'dinoBone', 13.5, F + 1.05, 17.1, 0, 6]
            ]
          },
          {
            say: 'Eggbert, nest warden. The hat was not his idea. It was the last baby’s idea.',
            parts: fig('dinoegbt', 8.8, 17.6)
          },
          {
            say: 'Gravel, over in the corner. Four legs first, then the body, then the tail.',
            parts: [
              ...both(s => [-1.25, 1.1].map(z => ['dinogleg', [], 'dinoLeaf', -14.5 + s * 0.8, F, r2(-13.5 + z)])).flat(),
              ['dinogbody', [], 'dinoLeaf', -14.5, F, -13.5],
              ['dinogtail', [], 'dinoLeaf', -14.5, F, -15.8]
            ]
          },
          {
            say: 'His frill, his head and three horns. He eats ferns with great seriousness.',
            parts: [
              ['dinogfrill', [], 'orange', -14.5, F, -11.5],
              ['dinoghead', [], 'dinoLeaf', -14.5, F, -11.45],
              ...both(s => ['dinohorn', [1.5], 'dinoBone', -14.5 + s * 0.34, F + 1.35, -10.85]),
              ['dinohorn', [0.7], 'dinoBone', -14.5, F + 1, -10]
            ]
          },
          {
            say: 'A perch by the trail, and Kite sits on it. Body, head, two wings. Kite is not a dinosaur. She is a pterosaur, and she will correct you.',
            parts: [
              ['dinoperch', [], 'brown', 7.8, F, -1.4 + 16.4],
              ['dinokbody', [], 'dinoSky', 7.8, F + 4.44, 15],
              ['dinokhead', [], 'dinoSky', 7.8, F + 5.05, 15.65],
              ...both(s => ['dinokwing', [s], 'dinoSky', r2(7.8 + s * 0.28), F + 5.05, 15])
            ]
          },
          {
            say: 'Skitter. Two legs, two arms, no plan. Will follow you if you let him.',
            parts: [
              ...both(s => ['dinosleg', [s], 'orange', r2(10.4 + s * 0.34), F, -12.6]),
              ['dinosbody', [], 'orange', 10.4, F + 0.85, -12.6],
              ...both(s => ['dinosarm', [s], 'orange', r2(10.4 + s * 0.4), F + 1.3, -12.05]),
              ['dinostail', [], 'orange', 10.4, F + 1.4, -13.3],
              ['dinoshead', [], 'orange', 10.4, F + 1.5, -11.85]
            ]
          }
        ]
      },
      {
        name: 'the jam works',
        steps: [
          {
            say: 'Cave floor, five big tiles in a plus.',
            parts: [
              [0, 0],
              [-4, 0],
              [4, 0],
              [0, -4],
              [0, 4]
            ].map(([x, z], i) => ['tile', [4, 4], i ? 'dinoRock4' : 'dinoRock1', x, F, CZ + z])
          },
          {
            say: 'And four small ones to round off the corners.',
            parts: both(a => both(b => ['tile', [2, 2], 'dinoRock1', a * 3, F, CZ + b * 3])).flat()
          },
          {
            say: 'The vat, and on top of it the first length of pipe. Eight hundred litres of strawberry.',
            parts: [
              ['dinovat', [], 'gold', 0, P, CZ],
              ['dinoriser', [], 'orange', 0, P + 1.63, CZ]
            ]
          },
          {
            say: 'Two more lengths, straight up. Hot things rise, and so does jam if you are firm with it.',
            parts: [
              ['dinoriser', [], 'orange', 0, r2(P + 4.23), CZ],
              ['dinoriser', [], 'orange', 0, r2(P + 6.83), CZ]
            ]
          },
          {
            say: 'The boiler goes on the left. The needle should stay out of the red. It lives in the red.',
            parts: [['dinoboiler', [], 'teal', -4.2, P, CZ - 2.2]]
          },
          {
            say: 'Two shelves of jam for the winter. This is one winter for one volcano.',
            parts: [
              ['dinojars', [], 'brown', 5.3, P, CZ - 0.4, 3],
              ['dinojars', [], 'brown', -5.3, P, CZ + 1.6, 1]
            ]
          },
          {
            say: 'Three painted stones along the back wall. A long-neck, a hand with a mountain, and lunch.',
            parts: [-2.6, 0, 2.6].map((x, i) => ['dinomural', [i], 'dinoSand', x, x ? F : P, CZ - 5.3])
          },
          {
            say: 'Crystals. They grow by themselves if you leave them alone for a very long time. So do elves.',
            parts: [
              [4.7, -3.6, 1.1, 'dinoGem'],
              [-4.7, -4.1, 0.8, 'dinoSky'],
              [4.6, 3.7, 0.9, 'dinoSky'],
              [-4.4, 4, 1, 'dinoGem']
            ].map(([x, z, k, c]) => ['dinocrystal', [k], c, x, F, CZ + z])
          },
          {
            say: 'Jem, jam cook. And Oona, who was here when we arrived and has notes on the walls.',
            parts: [...fig('dinojem', 2.8, CZ + 2.2, P), ...fig('dinooona', -1.6, CZ - 3.6, P)]
          }
        ]
      },
      {
        name: 'the foot of the volcano',
        steps: [
          {
            say: 'Corner stones first, at the back. The volcano has eight sides, and these are two of them.',
            parts: bl(0, [1, 2])
          },
          { say: 'Now the back wall, in two halves. Left and right are mirror twins.', parts: fl(0, [2]) },
          { say: 'Both sides. The same twins, a quarter turn on.', parts: fl(0, [1, 3]) },
          { say: 'Front corners. From here on, the front half hangs on hidden hinges.', parts: bl(0, [0, 3]) },
          { say: 'And the cave mouth, teeth and all. They are stalactites. That is what we tell visitors.', parts: fl(0, [0]) }
        ]
      },
      {
        name: 'the ledges',
        steps: [
          { say: 'Second ring, corners at the back. It stands on the ledge of the first.', parts: bl(1, [1, 2]) },
          { say: 'The back wall, and round both sides. Some of these come with jam already on.', parts: fl(1, [2, 1, 3]) },
          { say: 'And the front, corners first.', parts: [...bl(1, [0, 3]), ...fl(1, [0])] },
          { say: 'Third ring, corners at the back. Smaller, so it goes faster.', parts: bl(2, [1, 2]) },
          { say: 'Back and sides.', parts: fl(2, [2, 1, 3]) },
          { say: 'Front. The cave is getting dark. Jem has asked for a lamp.', parts: [...bl(2, [0, 3]), ...fl(2, [0])] }
        ]
      },
      {
        name: 'the crater',
        steps: [
          { say: 'Fourth ring, back half.', parts: [...bl(3, [1, 2]), ...fl(3, [2])] },
          { say: 'Sides.', parts: fl(3, [1, 3]) },
          { say: 'And the front half.', parts: [...bl(3, [0, 3]), ...fl(3, [0])] },
          {
            say: 'Last ring. Same shape as the first, only it has been on a diet.',
            parts: [...bl(4, [1, 2]), ...fl(4, [2, 1, 3])]
          },
          { say: 'Close the front.', parts: [...bl(4, [0, 3]), ...fl(4, [0])] },
          {
            say: 'The jam lake. It has a hole in the middle, and the hole is there on purpose.',
            parts: [['dinolake', [], 'dinoJam', 0, r2(F + 14), CZ]]
          },
          {
            say: 'The rim, in quarters. Ragged, because the last eruption was more of a sneeze.',
            parts: [
              [1, 1, 0],
              [1, -1, 1],
              [-1, -1, 2],
              [-1, 1, 3]
            ].map(([a, b, r]) => [
              'dinorim',
              [],
              r % 2 ? 'dinoRock5' : 'dinoRock3',
              a * 1.55,
              r2(F + 14),
              CZ + b * 1.55,
              r,
              b > 0 ? (a < 0 ? 1 : 2) : 0
            ])
          },
          {
            say: 'Jam and marshmallow, down the hole. This is the part the lever is attached to.',
            parts: [['dinoplume', [], 'dinoJam', 0, r2(F + 14.4), CZ, 0, 7]]
          }
        ]
      },
      {
        name: 'her legs and her middle',
        steps: [
          {
            say: 'Pudding, from the ground up. Four feet, toes to the front.',
            parts: leg.map(([s, z]) => ['dinofoot', [s], 'dinoPud', s * 1.35, P, z, 0, 3])
          },
          {
            say: 'Lower legs. Straight pillars. A sprawling lizard would be tired by now.',
            parts: leg.map(([s, z]) => ['dinoshin', [s], 'dinoPud2', s * 1.35, r2(P + 0.9), z, 0, 3])
          },
          {
            say: 'Upper legs. Each one ends in a ball, and the ball goes up into a socket. Your hips do the same.',
            parts: leg.map(([s, z]) => ['dinohaunch', [s], 'dinoPud', s * 1.35, r2(P + 2.3), z, 0, 3])
          },
          {
            say: 'Three body sections, tail end first. Many of her bones were full of air. It is the only reason this works.',
            parts: [0, 1, 2].map(i => ['dinobelly', [i], 'dinoPud', 0, r2(P + 3.3), r2(9.8 + i * 3.2), 0, 3])
          },
          {
            say: 'Two back plates. Bring a cushion.',
            parts: [
              ['dinoback', [1.95, 1.56, 0.62, 2.6], 'orange', 0, r2(P + 6.49), 9.8, 0, 3],
              ['dinoback', [2.33, 1.67, 0.55, 1.8], 'dinoPud2', 0, r2(P + 6.57), 12.2, 0, 3]
            ]
          }
        ]
      },
      {
        name: 'her neck and tail',
        steps: [
          {
            say: 'Three neck links, biggest first. Each one starts where the last one stops.',
            parts: nk
              .slice(0, 3)
              .map(([y, z, r, q, a], i) => [
                'dinoneck',
                [r, q, 1.35, a, (i % 2) + 1],
                i % 2 ? 'dinoPud2' : 'dinoPud',
                0,
                y,
                z,
                0,
                4
              ])
          },
          {
            say: 'Three more. Some long-necks had fifteen bones in here. You have seven, and so do giraffes.',
            parts: nk
              .slice(3)
              .map(([y, z, r, q, a], i) => [
                'dinoneck',
                [r, q, 1.35, a, (i % 2) + 1],
                i % 2 ? 'dinoPud' : 'dinoPud2',
                0,
                y,
                z,
                0,
                4
              ])
          },
          {
            say: 'Jaw first, then her head. She has a fern in her mouth. She always has a fern in her mouth.',
            parts: [
              ['dinojaw', [], 'dinoPud2', 0, r2(hy + 0.02), r2(hz + 0.55), 0, 4],
              ['dinohead', [], 'dinoPud', 0, r2(hy + 0.12), r2(hz + 0.5), 0, 4]
            ]
          },
          {
            say: 'Tail links, biggest first. She holds it off the ground. The footprints prove it: no drag marks.',
            parts: tl
              .slice(0, 3)
              .map(([y, z, r, q, a], i) => [
                'dinoneck',
                [r, q, 1.15, a, (i % 2) + 1],
                i % 2 ? 'dinoPud2' : 'dinoPud',
                0,
                y,
                z,
                0,
                5
              ])
          },
          {
            say: 'And three to the tip. Now she balances.',
            parts: tl
              .slice(3)
              .map(([y, z, r, q, a], i) => ['dinoneck', [r, q, 1.15, a, 0], i % 2 ? 'dinoPud' : 'dinoPud2', 0, y, z, 0, 5])
          }
        ]
      },
      {
        name: 'the saddle',
        steps: [
          {
            say: 'A saddle, just behind her shoulders. Best seat in the valley, after the hammock we have not built.',
            parts: [['dinoback', [2.28, 1.63, 0.72, 2.4, 1], 'red', 0, r2(P + 6.57), 14.7, 0, 3]]
          },
          {
            say: 'Two baskets of fruit. One is for you. She does not know which.',
            parts: both(s => ['dinopannier', [s], 'dinoStraw', s * 2.82, r2(P + 4.4), 14.4, 0, 3])
          },
          {
            say: 'A rope ladder down one side, for the short, and a lantern at the back, for the late.',
            parts: [
              ['dinoladder', [3], 'dinoStraw', 2.42, r2(P + 2.6), 12.1, 1, 3],
              ['lantern', [], 'glow', 0, r2(P + 6.87), 10.4, 0, 3]
            ]
          },
          {
            say: 'A collar and a bell. Last piece of the valley. Ring it when you are ready.',
            parts: [['dinobell', [], 'red', 0, r2(nk[2][0] + 0.1), r2(nk[2][1] + 0.1), 0, 4]]
          }
        ]
      }
    ];
  }
};
