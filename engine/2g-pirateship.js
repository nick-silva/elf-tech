/* ============================================================
   THE PIRATE SHIP SECOND HELPING. Our own ship, our own crew, drawn here.
   The ship lies on the left with her bow to the front, the jetty and the island are on the right.
   Groups: 0 sea, jetty, island. 1 ship, 2 lower sails, 3 upper sails, 4 and 5 guns, 6 wheel, 7 stern windows
   Needs 3g-ship-shapes.js (pieces and crew) and 10g-ship-play.js (steering, cannons, water)
   ============================================================ */
Object.assign(COL, {
  shipoak: '#9a6534',
  shipdark: '#5b3820',
  shipteal: '#138f8f',
  shipplum: '#6d2f63',
  shipsea: '#2f8fe0',
  shipfoam: '#e6f6ff',
  shipserp: '#35b58d',
  shippatch: '#f3a6b8',
  shipcloth: '#f6ecd2',
  shiprope: '#d8b777'
});
// where she lies, and the heights the sails hang from. SHIP also holds what play mode is doing with her
const SHIP = { X: -6, LOW: 14.8, TOP: 20.6, kick: [0, 0], turn: null, guns: [0.5, 3.5, 6.5] };
SETS.pirateship = {
  id: 'pirateship',
  name: 'The Pirate Ship Second Helping',
  short: 'ship',
  sheet: 'Drawing 1719, revision 7',
  figs: {
    shipcaptain: 'Captain Plumduff',
    shipmate: 'Tilda Fathom',
    shipbosun: 'Bosun Thud',
    shipcook: 'Ma Ladle',
    shiplook: 'Nettle',
    shipgunner: 'Tuppence',
    shipwick: 'Old Wick'
  },
  items: {
    hat: {
      shipcaptain: 'Very large hat',
      shipmate: 'Compass cap',
      shipbosun: 'Knitted cap',
      shipcook: 'Second-best saucepan',
      shiplook: 'Spotted headscarf',
      shipgunner: 'Fluffy ear muffs',
      shipwick: 'Coconut hat'
    },
    gear: {
      shipcaptain: 'Breadstick sword',
      shipmate: 'Rolled-up chart',
      shipbosun: 'Wooden mallet',
      shipcook: 'Soup ladle',
      shiplook: 'Spyglass',
      shipgunner: 'Cannon mop',
      shipwick: 'Message in a bottle'
    }
  },
  blurb: 'Six snowball cannons, a crew of seven, and patchwork sails that really go up and down.',
  ending: 'She floats, {name}. The sails are up, the cannons are loaded with snow, and the captain has asked for you by name.',
  box: ['#0c3f7d', '#39a9d8', '#ffe2a0'],
  notes: [
    'Four sea slabs and a jetty. The sea is flat because I asked it nicely.',
    'One island, two palms, one chest. The X is accurate to half a stud.',
    'A lower hull in ten mouldings. Below the waterline is where good ships are won.',
    'A planked deck on five beams. It has to carry six cannons and one opinionated cook.',
    'Six cannons, six ports. They fire snowballs. That was my one condition.',
    'The captain’s cabin. The stern windows swing open, for air and for quick exits.',
    'Quarterdeck, wheel and compass. Two of those three know where they are going.',
    'Three masts in sections, stepped straight onto the deck. Plumb to a whisker.',
    'Lower yards and lower sails. The cloth is old bedspreads, which is why she sails so sleepily.',
    'Upper sails. All of them run up and down their masts on one winch.',
    'Crow’s nest, flag and rigging. No crows have applied.',
    'The galley and everything it needs, which is mostly onions.',
    'A sea serpent. She came with the sea. I have written to the supplier.'
  ],
  bagDone: [
    'The sea is down and the jetty holds. Wipe your boots.',
    'Island complete. Old Wick says it was complete before we came.',
    'That is a hull. Tap it. Hear that? That is a good hull.',
    'Decked. You could dance on it, and by tonight somebody will.',
    'All six guns run out. Tuppence is trying very hard not to press anything.',
    'Cabin furnished. The cat has already chosen the bunk.',
    'Helm is live. Left is port, right is starboard, and forward is lunch.',
    'Three masts up. From here on, everything is ropes and arithmetic.',
    'Lower sails hung. She is starting to lean on the breeze.',
    'Every sail is up. Stand well back and admire it for four seconds.',
    'Rigged from top to toe. Nettle can see your house. Nettle can see everybody’s house.',
    'Galley open. The soup has been called ambitious.'
  ],
  print: {
    stuff: ['deep sea blue', 'ship’s oak', 'bedspread cream'],
    top: 'Mast tops next. Long, thin and dramatic, like the captain.'
  },
  view: {
    mid: [-2, 11, 2],
    r: 26,
    low: 14,
    ks: 0.5,
    plan: [-1, 6.2, 0.8],
    planR: 14.6,
    planX: 24,
    box: [-2.2, 6.7, 1.2],
    boxR: 12.6,
    end: [-2, 11.4, 2],
    endR: 25.5,
    free: [-2, 10, 3],
    freeR: 25.5,
    inside: [1, 5],
    pageZ: 1,
    printTop: 14.6,
    heart: 0,
    w: 32,
    front: 25.5,
    high: 27.6,
    highAt: [-6, -1.5],
    tall: '23 bricks high',
    shadow: [56, 76, 3, 0.27, 0.29],
    reach: [36, -32, 40]
  },
  words: {
    open: ['Furl sails', 'Set sails'],
    cap: ['Open cabin', 'Shut cabin'],
    beast: 'Cannons',
    start: [0, 1, 1],
    openSnd: 'shipsail',
    beastSnd: 'shipboom',
    poke: 'Fire'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.2, -4, (p.z - 3) * 0.2]
      : p.g === 0
        ? [5 + (p.x - 8) * 0.4, p.y * 0.3, (p.z - 2) * 0.35]
        : [(p.x + 6) * 0.9 - 2, p.y * 0.62, p.z * 0.42],
  moves(G, o) {
    const X = SHIP.X,
      fin = typeof B !== 'undefined' && B.mode === 'finale',
      k = Math.max(0.12, 1 - 0.88 * (fin ? Math.sin(Math.PI * o.open) : o.open)),
      w = o.wake,
      f = w * 0.035 * Math.sin(NOW * 1.6),
      hang = (g, y, sway) => g.set(1, 0, 0, 0, 0, k, 0, y * (1 - k), 0, sway * k, 1, -sway * y * k, 0, 0, 0, 1);
    G[0].identity();
    G[1].identity();
    hang(G[2], SHIP.LOW, f);
    hang(G[3], SHIP.TOP, f * 1.3 + w * 0.012 * Math.sin(NOW * 2.3));
    const L = Math.max(o.hit || 0, SHIP.kick[0]),
      R = Math.max(o.hit || 0, SHIP.kick[1]);
    G[4].makeTranslation(L * 0.9, 0, 0);
    G[5].makeTranslation(-R * 0.9, 0, 0);
    G[6].copy(pivot(X, 10.3, -8.75, 0, 0, SHIP.turn == null ? w * 0.5 * Math.sin(NOW * 0.7) : SHIP.turn));
    G[7].copy(pivot(X + 4, 0, -16, 0, -1.9 * o.cap, 0));
  },
  beast: {
    groups: [1, 2, 3, 4, 5, 6, 7],
    at: [-6, 0.4, 0],
    r: 15,
    name: 'The Second Helping',
    part: 'the ship',
    bite: '',
    solid: [],
    legs: []
  },
  lever: { at: [3, 2.2, 4.4], say: ['Sails down', 'Sails up'], sails: true },
  cogs: [
    [-6, 23.2, -2.7],
    [-6, 10.6, 22.4],
    [-5.6, 5.6, -11.6],
    [-3.4, 9.8, -13.8],
    [-6, 5.8, 10.8],
    [-3, 5.8, -5],
    [7.2, 3.6, -4.4],
    [9.8, 4.2, -12.9],
    [15.2, 1.9, -7.4],
    [9, 2.7, 3],
    [-14, 1.9, 19],
    [-14.4, 1.9, -13],
    [3, 3.6, -5]
  ],
  aboard: 6, // the first so many cogs sail with the ship
  chat: {
    shipcaptain: [
      'Welcome aboard! I am the captain. It says so inside the hat.',
      'We only ever steal biscuits. And we leave a thank-you note.',
      'Take the wheel, if you like. I steer mainly by pointing and shouting.'
    ],
    shipmate: [
      'A chart is a map that has been wet.',
      'Longitude was a puzzle for centuries. A carpenter solved it, with a very good clock.',
      'See the red lever on the jetty? One pull and all six sails move at once.'
    ],
    shipbosun: [
      'I hit things until they fit. It is a proper job. I have a certificate.',
      'Speed at sea comes in knots, because sailors counted real knots on a rope.',
      'She will not sink. I have told her not to.'
    ],
    shipcook: [
      'It is stew. If it moves, it is fresh stew.',
      'Sailors ate limes so their teeth stayed in. I put them in the custard.',
      'One lump or two? I am talking about the custard.'
    ],
    shiplook: [
      'Land ahoy! Sorry. Mug ahoy.',
      'From up here the edge of the world is about twelve feet away.',
      'You can see farther from higher up, because the sea is curved. Not this sea. This one is a workbench.'
    ],
    shipgunner: [
      'Snowballs only. Captain’s orders. Also my orders. Mostly I just like snow.',
      'There are ducks out there. They enjoy it. I have asked them.',
      'Every push pushes back. That is why the cannon rolls.'
    ],
    shipwick: [
      'I am not marooned. I am on holiday, and have been for eleven years.',
      'I put a message in a bottle once. It said please bring another bottle.',
      'The serpent is called Maureen. She is shy. Do not mention her neck.'
    ]
  },
  sky: ['#0d4f9e', '#8fd3f2', 0.1],
  pieceNames: {
    base: 'Sea slab',
    shipwave: 'Wave',
    shipfish: 'Fish',
    shipbuoy: 'Buoy',
    shipcoil: 'Rope coil',
    shipbucket: 'Bucket',
    shiprug: 'Rug',
    shipgull: 'Gull',
    trim: 'Trim',
    shippost: 'Jetty post',
    shipdeck: 'Deck planks',
    shipbollard: 'Bollard',
    shipdinghy: 'Rowing boat',
    shipoar: 'Oar',
    shipplank: 'Gangplank',
    shipisle: 'Island quarter',
    shipdune: 'Sand dune',
    shipx: 'The X',
    shipspade: 'Spade',
    shipcrab: 'Crab',
    shiphut: 'Palm shelter',
    shipshell: 'Seashell',
    shiphull: 'Hull moulding',
    shiprudder: 'Rudder',
    shipbow: 'Bow planking',
    shipbowdeck: 'Bow deck',
    shiprail: 'Rail cap',
    shipport: 'Gunport',
    shiplid: 'Port lid',
    shipgun: 'Gun carriage',
    shipbarrel: 'Cannon',
    shipballs: 'Snowball pile',
    shiparch: 'Cabin door',
    shipbunk: 'Bunk',
    shipcat: 'Ship’s cat',
    shipglobe: 'Globe',
    shipchart: 'Chart',
    shipstair: 'Stairs',
    shippillar: 'Wheel post',
    shipwheel: 'Ship’s wheel',
    shipbinnacle: 'Compass',
    shiplantern: 'Stern lantern',
    shipparrot: 'Parrot',
    shipmast: 'Mast section',
    shiptop: 'Mast top',
    shipsprit: 'Bowsprit',
    shipbitt: 'Bowsprit post',
    shipnarwhal: 'Figurehead',
    shipanchor: 'Anchor',
    shipwinch: 'Sail winch',
    shiphatch: 'Hatch',
    shipyard: 'Yard',
    shipsail: 'Sail',
    shipjib: 'Front sail',
    shipnest: 'Crow’s nest',
    shipflag: 'Flag',
    shippennant: 'Pennant',
    shipratline: 'Rope ladder',
    shipbunting: 'Bunting',
    shiponions: 'String of onions',
    shipfishbox: 'Fish box',
    shiptail: 'Serpent tail',
    shiphump: 'Serpent coil',
    shipneck: 'Serpent neck',
    shiphead: 'Serpent head',
    shipfrill: 'Serpent frill',
    win: 'Window',
    lantern: 'Lantern',
    rail: 'Railing',
    step: 'Step',
    table: 'Table',
    stool: 'Stool',
    books: 'Bookshelf',
    cauldron: 'Cauldron',
    barrel: 'Barrel',
    signpost: 'Signpost'
  },
  bags() {
    const F = 0.4,
      X = SHIP.X,
      D = 4.4,
      Q = 8.4,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i));
    const fig = (who, x, z, y) => {
      const c = {
        shipcaptain: ['maroon', 'skin', 'shipplum'],
        shipmate: ['blue', 'skin2', 'white'],
        shipbosun: ['white', 'skin', 'shipteal'],
        shipcook: ['orange', 'skin2', 'steel'],
        shiplook: ['green', 'skin', 'red'],
        shipgunner: ['gold', 'skin2', 'pink'],
        shipwick: ['sand', 'skin', 'brown']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    const palm = (x, z, y) => row(3, i => ['trunk', [i], 'brown', x + i * 0.12, y + i * 1.7, z]);
    // a run of bricks or rail caps down one side of the ship, from the back to the front
    const side = (shape, lens, c, s, z, y) =>
      lens.map((n, i) => [
        shape,
        shape === 'brick' ? [n, 1] : [n],
        c,
        X + s * 4.5,
        y,
        z + lens.slice(0, i).reduce((p, q) => p + q, 0) + n / 2,
        1,
        1
      ]);
    const G = SHIP.guns,
      gun = s => (s < 0 ? 4 : 5);
    return [
      {
        name: 'the sea',
        steps: [
          {
            say: 'Four sea slabs. This is the calmest the sea will ever be.',
            parts: [-8, 8].flatMap(x => [-8, 14].map(z => ['base', [16, 22], 'shipsea', x, 0, z]))
          },
          {
            say: 'Jetty posts, in pairs. Drive them in straight. The barnacles are picky.',
            parts: [
              [1.8, -5.2],
              [4.2, -5.2],
              [1.8, -0.2],
              [4.2, -0.2],
              [1.8, 4.8],
              [4.2, 4.8],
              [8.2, -5],
              [8.2, -3]
            ].map(([x, z]) => ['shippost', [], 'shipdark', x, F, z])
          },
          {
            say: 'Planks on top, front to back.',
            parts: row(3, i => ['shipdeck', [4, 4], i % 2 ? 'tan' : 'shipoak', 3, F + 1.4, -4 + i * 4])
          },
          { say: 'One more to the side. That way lies the island.', parts: [['shipdeck', [4, 4], 'shipoak', 7, F + 1.4, -4]] },
          {
            say: 'Two bollards and three crates. The crates say biscuits. The crates are right.',
            parts: [
              ...both(s => ['shipbollard', [], 'black', 1.6, 2.2, s < 0 ? -0.8 : 2.4]),
              ['crate', [], 'brown', 6, 2.2, -2.7],
              ['crate', [], 'brown', 7.7, 2.2, -2.7],
              ['crate', [], 'brown', 6.8, 3.5, -2.7]
            ]
          },
          {
            say: 'A rowing boat and two oars, for when the wind has the day off.',
            parts: [['shipdinghy', [], 'red', 9, F, 2], ...both(s => ['shipoar', [], 'tan', 9 + s * 0.45, F + 1.24, 2])]
          },
          {
            say: 'Three fish and a buoy. The fish are not included in the price of the fish.',
            parts: [
              ['shipfish', [], 'orange', 5.4, F, 7.6],
              ['shipfish', [], 'gold', 12.6, F, 4],
              ['shipfish', [], 'orange', -14, F, 14],
              ['shipbuoy', [], 'red', -14.6, F, 23.6]
            ]
          },
          {
            say: 'Waves. I numbered them, but they moved.',
            parts: [
              [-14, 20],
              [-13.4, 9],
              [-14.2, -4],
              [-13.6, -16],
              [2.4, 11],
              [2.6, 22.4],
              [13.4, 7],
              [14, -2.6]
            ].map(([x, z], i) => ['shipwave', [], i % 2 ? 'glass' : 'white', x, F, z])
          },
          {
            say: 'Tilda Fathom, first mate. Has never been lost. Has often been somewhere else.',
            parts: fig('shipmate', 2.6, 0.8, 2.2)
          }
        ]
      },
      {
        name: 'the island',
        steps: [
          {
            say: 'An island in four quarters. Same part, four turns.',
            parts: [
              [1, 1, 0],
              [1, -1, 1],
              [-1, -1, 2],
              [-1, 1, 3]
            ].map(([a, b, r]) => ['shipisle', [], r % 2 ? 'tan' : 'sand', 9.7 + a * 3, F, -12.5 + b * 3, r])
          },
          {
            say: 'A dune in the middle. Islands like to have a high point.',
            parts: [['shipdune', [], 'sand', 9.8, F + 0.8, -12.8]]
          },
          {
            say: 'A plank from the jetty, so nobody arrives with wet socks.',
            parts: [['shipplank', [3.4, 1], 'tan', 7.4, 1.2, -7.6, 1]]
          },
          {
            say: 'Palm trunks, thickest at the bottom. You may have met these before.',
            parts: [...palm(13, -14.6, 1.2), ...palm(6.4, -14.9, 1.2)]
          },
          {
            say: 'Fronds. Seven each, one moulding, still proud of it.',
            parts: [
              ['leaves', [], 'green', 13.36, 6.3, -14.6],
              ['leaves', [], 'green', 6.76, 6.3, -14.9]
            ]
          },
          {
            say: 'Treasure, an X so nobody loses it, and a spade in case somebody does.',
            parts: [
              ['chest', [], 'brown', 9.8, 1.9, -12.9],
              ['shipx', [], 'red', 13, 1.2, -10.4],
              ['shipspade', [], 'steel', 14.4, 1.2, -11]
            ]
          },
          {
            say: 'A palm shelter, a campfire and three rocks. All the comforts.',
            parts: [
              ['shiphut', [], 'green', 6, 1.2, -11.6],
              ['fire', [], 'brown', 11.8, 1.2, -9],
              ['rock', [], 'grey', 14.8, F, -17.8],
              ['rock', [], 'ash', 4.4, F, -17.8],
              ['rock', [], 'grey', 2.9, F, -12.8]
            ]
          },
          {
            say: 'Spare coins, a jar of something, and three clumps of grass.',
            parts: [
              ['pile', [], 'gold', 13.3, 1.2, -12.2],
              ['pile', [], 'gold', 9.7, 1.2, -16.1],
              ['jar', [], 'shipteal', 11.4, 1.2, -16.2],
              ['reed', [], 'green', 12.4, 1.2, -16.8],
              ['reed', [], 'green', 6.4, 1.2, -9.7],
              ['reed', [], 'green', 7.2, 1.2, -16.4]
            ]
          },
          {
            say: 'A signpost, a crab and a seashell. The crab is on duty.',
            parts: [
              ['signpost', [], 'brown', 9.9, 1.2, -8],
              ['shipcrab', [], 'red', 13.9, 1.2, -13.6],
              ['shipshell', [], 'pink', 8.3, 1.2, -16.7]
            ]
          },
          { say: 'Old Wick, castaway. Rescued four times, and very cross about it.', parts: fig('shipwick', 9.4, -9.9, 1.2) }
        ]
      },
      {
        name: 'the lower hull',
        steps: [
          {
            say: 'Hull mouldings, stern first. Left and right are mirror images.',
            parts: both(s => ['shiphull', [s, 0], 'shipdark', X + s * 2.5, F, -13, 0, 1])
          },
          {
            say: 'Two pairs amidships. That is the middle, said properly.',
            parts: [1, 2].flatMap(k => both(s => ['shiphull', [s, k], 'shipdark', X + s * 2.5, F, -13 + k * 6, 0, 1]))
          },
          {
            say: 'One more pair, then the bow. The bow is the pointy end. Never say pointy end.',
            parts: [
              ...both(s => ['shiphull', [s, 3], 'shipdark', X + s * 2.5, F, 5, 0, 1]),
              ...both(s => ['shiphull', [s, 4], 'shipdark', X + s * 2.5, F, 12, 0, 1])
            ]
          },
          {
            say: 'The rudder. It steers by getting in the way, like some people I work with.',
            parts: [['shiprudder', [], 'shipteal', X, F, -16.5, 0, 1]]
          },
          {
            say: 'Five deck beams, side to side.',
            parts: [-12, -7.5, -3, 2, 6.5].map(z => ['brick', [8, 1], 'shipoak', X, 2.8, z, 0, 1])
          },
          {
            say: 'Ballast goes low down. Most ships use stones. This crew uses its savings.',
            parts: [
              [-2, -14.2],
              [2, -9.8],
              [-2, -5.2],
              [2, -0.6],
              [-2, 4.2]
            ].map(([x, z]) => ['pile', [], 'gold', X + x, 2.8, z, 0, 1])
          },
          { say: 'Planking, port side. A quarter turn each.', parts: side('brick', [4, 4, 4, 4, 4, 4], 'shipoak', -1, -16, 2.8) },
          { say: 'And starboard.', parts: side('brick', [4, 4, 4, 4, 4, 4], 'shipoak', 1, -16, 2.8) },
          {
            say: 'Close the stern, and bend two long planks round the bow.',
            parts: [
              ...both(s => ['brick', [4, 1], 'shipoak', X + s * 2, 2.8, -15.5, 0, 1]),
              ...both(s => ['shipbow', [s, 0], 'shipoak', X + s * 3, 2.8, 12, 0, 1])
            ]
          }
        ]
      },
      {
        name: 'the main deck',
        steps: [
          {
            say: 'Deck planks from the stern forward. Joints meet over the beams.',
            parts: [0, 1].flatMap(i =>
              both(s => ['shipdeck', [5, 4], (i + (s > 0)) % 2 ? 'tan' : 'sand', X + s * 2.5, 4, -14 + i * 4, 0, 1])
            )
          },
          {
            say: 'Two more rows.',
            parts: [2, 3].flatMap(i =>
              both(s => ['shipdeck', [5, 4], (i + (s > 0)) % 2 ? 'tan' : 'sand', X + s * 2.5, 4, -14 + i * 4, 0, 1])
            )
          },
          {
            say: 'Last two rows, then the bow deck in one piece.',
            parts: [
              ...[4, 5].flatMap(i =>
                both(s => ['shipdeck', [5, 4], (i + (s > 0)) % 2 ? 'tan' : 'sand', X + s * 2.5, 4, -14 + i * 4, 0, 1])
              ),
              ['shipbowdeck', [], 'tan', X, 4, 12, 0, 1]
            ]
          },
          {
            say: 'Gold trim along the deck edge, both sides. Strictly speaking it does nothing. It does it beautifully.',
            parts: both(s => row(6, i => ['trim', [4], 'gold', X + s * 5, 4, -14 + i * 4, s < 0 ? 3 : 1, 1])).flat()
          },
          {
            say: 'Bulwarks. A wall that keeps the sea out and the crew in.',
            parts: [
              ...side('brick', [4, 4, 2, 4, 1], 'shipteal', -1, -16, D),
              ...side('brick', [4, 4, 2, 1], 'shipteal', 1, -16, D),
              ['brick', [1, 1], 'shipteal', X + 4.5, D, -1.5, 1, 1]
            ]
          },
          {
            say: 'Six gunports. The gap goes down the middle, like a missing tooth.',
            parts: both(s => G.map(z => ['shipport', [], 'shipteal', X + s * 4.5, D, z, 1, 1])).flat()
          },
          { say: 'Carry the bulwark round the bow.', parts: both(s => ['shipbow', [s, 1], 'shipteal', X + s * 3, D, 12, 0, 1]) },
          { say: 'Gold rail caps, port side.', parts: side('shiprail', [4, 4, 4, 2], 'gold', -1, -6, 5.6) },
          {
            say: 'Starboard, leaving a gap for the gangplank. Pirates also use doors.',
            parts: [...side('shiprail', [1], 'gold', 1, -6, 5.6), ...side('shiprail', [4, 4, 2], 'gold', 1, -2, 5.6)]
          },
          {
            say: 'Rail round the bow, and the plank to the jetty. For walking on, not off.',
            parts: [
              ...both(s => ['shipbow', [s, 2], 'gold', X + s * 3, 5.6, 12, 0, 1]),
              ['shipplank', [4.7, 2.25], 'shipoak', 1.2, 2.2, -3.5]
            ]
          },
          {
            say: 'Two coils of rope and two buckets. Half of sailing is rope. The other half is buckets.',
            parts: [
              ['shipcoil', [], 'shiprope', X + 2.4, D, -3.4 + 5.5, 0, 1],
              ['shipcoil', [], 'shiprope', X - 2.6, D, 7.9, 0, 1],
              ['shipbucket', [], 'shipoak', X + 2.7, D, 8.2, 0, 1],
              ['shipbucket', [], 'shipoak', X - 1.4, D, -5.4, 0, 1]
            ]
          },
          { say: 'Bosun Thud. Fixes anything that can be hit.', parts: fig('shipbosun', X + 1.3, -3.9, D) }
        ]
      },
      {
        name: 'the snowball cannons',
        steps: [
          {
            say: 'Port gun carriages. Wheels and all, because a cannon kicks back.',
            parts: G.map(z => ['shipgun', [-1], 'red', X - 2.9, D, z, 0, 4])
          },
          { say: 'Port barrels, noses out.', parts: G.map(z => ['shipbarrel', [-1], 'black', X - 4, D + 0.28, z, 0, 4]) },
          { say: 'Starboard carriages.', parts: G.map(z => ['shipgun', [1], 'red', X + 2.9, D, z, 0, 5]) },
          {
            say: 'Starboard barrels. Point them at something that deserves a snowball.',
            parts: G.map(z => ['shipbarrel', [1], 'black', X + 4, D + 0.28, z, 0, 5])
          },
          {
            say: 'Port lids, propped open. They keep the weather out and the draught in.',
            parts: both(s => G.map(z => ['shiplid', [s], 'red', X + s * 5, D + 0.6, z, 0, 1])).flat()
          },
          {
            say: 'A cargo hatch and two heaps of snowballs. Freshly rolled this morning.',
            parts: [
              ['shiphatch', [], 'shipdark', X, D, 5, 0, 1],
              ['shipballs', [], 'white', X - 3, D, 2, 0, 1],
              ['shipballs', [], 'white', X + 3, D, 5, 0, 1]
            ]
          },
          {
            say: 'Tuppence, master gunner. Wears ear muffs, so you will have to wave.',
            parts: fig('shipgunner', X - 0.4, 5, D + 0.3)
          }
        ]
      },
      {
        name: 'the captain’s cabin',
        steps: [
          {
            say: 'Bookshelf and bunk. The bunk folds away. The books do not.',
            parts: [
              ['books', [], 'shipdark', X - 3.4, D, -10.6, 1, 1],
              ['shipbunk', [], 'red', X + 2.9, D, -12.6, 0, 1]
            ]
          },
          {
            say: 'Table, stool, and a globe. The globe is wrong, but nobody likes to say.',
            parts: [
              ['table', [], 'shipoak', X - 2.65, D, -14.2, 0, 1],
              ['shipglobe', [], 'blue', X + 3.1, D, -8.8, 0, 1],
              ['stool', [], 'shipoak', X - 1.9, D, -12.6, 0, 1]
            ]
          },
          {
            say: 'A rug, a chest and the ship’s cat. The cat outranks everyone.',
            parts: [
              ['shiprug', [], 'shipplum', X + 0.3, D, -10.6, 0, 1],
              ['chest', [], 'brown', X + 0.2, D, -13.9, 0, 1],
              ['shipcat', [], 'orange', X + 2.9, D + 1.1, -12, 0, 1]
            ]
          },
          {
            say: 'Cabin windows, down both sides.',
            parts: both(s => [
              ['win', [4, 2.4], 'cream', X + s * 4.5, 5.6, -14, 1, 1],
              ['win', [4, 2.4], 'cream', X + s * 4.5, 5.6, -10, 1, 1],
              ['win', [2, 2.4], 'cream', X + s * 4.5, 5.6, -7, 1, 1]
            ]).flat()
          },
          {
            say: 'The front wall: a doorway, bricks either side, and a chart with a gravy stain in a very suspicious place.',
            parts: [
              ['shipchart', [], 'cream', X + 3, D + 1.1, -7.06, 0, 1],
              ['shiparch', [], 'cream', X, D, -6.5, 0, 1],
              ...both(s => row(3, i => ['brick', [2, 1], 'shipplum', X + s * 3, D + i * 1.2, -6.5, 0, 1])).flat()
            ]
          },
          {
            say: 'Stern windows. The whole panel hangs on one hinge, so you can see what he is up to.',
            parts: [
              ...both(s => ['brick', [4, 1], 'shipplum', X + s * 2, D, -15.5, 0, 7]),
              ...both(s => ['win', [4, 2.4], 'gold', X + s * 2, 5.6, -15.5, 0, 7])
            ]
          }
        ]
      },
      {
        name: 'the quarterdeck',
        steps: [
          {
            say: 'The cabin roof is also the quarterdeck, with a lamp hung under it. Nothing on a ship has only one job.',
            parts: [
              ...both(s =>
                [-13.5, -8.5].map(z => ['shipdeck', [5, 5], s < 0 === z < -10 ? 'tan' : 'sand', X + s * 2.5, 8, z, 0, 1])
              ).flat(),
              ['lantern', [], 'glow', X, 6.7, -11.6, 0, 1]
            ]
          },
          {
            say: 'Stairs up the port side, in two halves.',
            parts: [
              ['shipstair', [0], 'shipoak', X - 3, D, -2.4, 0, 1],
              ['shipstair', [1], 'shipoak', X - 3, D, -4.8, 0, 1]
            ]
          },
          {
            say: 'Railings along both sides.',
            parts: both(s => [
              ['rail', [4], 'gold', X + s * 4.7, Q, -14, 1, 1],
              ['rail', [4], 'gold', X + s * 4.7, Q, -10, 1, 1],
              ['rail', [2], 'gold', X + s * 4.7, Q, -7, 1, 1]
            ]).flat()
          },
          {
            say: 'Across the back, and across the front. Mind the gap for the stairs.',
            parts: [
              ...both(s => ['rail', [4], 'gold', X + s * 2, Q, -15.7, 0, 1]),
              ['rail', [4], 'gold', X + 2, Q, -6.2, 0, 1],
              ['rail', [2], 'gold', X - 1, Q, -6.2, 0, 1]
            ]
          },
          {
            say: 'The wheel, on its post. Eight spokes, one captain, no brakes.',
            parts: [
              ['shippillar', [], 'shipdark', X, Q, -8.2, 0, 1],
              ['shipwheel', [], 'shipoak', X, Q + 0.8, -8.75, 0, 6]
            ]
          },
          {
            say: 'A compass, a barrel and two stern lanterns.',
            parts: [
              ['shipbinnacle', [], 'shipoak', X + 2, Q, -7.8, 0, 1],
              ['barrel', [], 'shipoak', X - 3.4, Q, -13.6, 0, 1],
              ...both(s => ['shiplantern', [], 'gold', X + s * 3.6, Q + 1.46, -15.7, 0, 1])
            ]
          },
          {
            say: 'A parrot, for the railing. He only knows one word, and it is biscuit.',
            parts: [['shipparrot', [], 'red', X + 3.4, Q + 1.46, -6.2, 0, 1]]
          },
          { say: 'Captain Plumduff. Fears nothing except thin soup.', parts: fig('shipcaptain', X + 2.6, -10.6, Q) }
        ]
      },
      {
        name: 'three masts',
        steps: [
          {
            say: 'Lower masts. The mainmast stands in the middle, the foremast in front.',
            parts: [
              ['shipmast', [8.5, 0.62], 'shipoak', X, D, -1.5, 0, 1],
              ['shipmast', [8.5, 0.56], 'shipoak', X, D, 9, 0, 1]
            ]
          },
          {
            say: 'The mizzen mast, on the quarterdeck. Mizzen is a real word. I looked it up twice.',
            parts: [['shipmast', [8, 0.46], 'shipoak', X, Q, -13, 0, 1]]
          },
          {
            say: 'Upper masts. Each one a little thinner, so the top stays light.',
            parts: [
              ['shipmast', [8.5, 0.5], 'shipoak', X, D + 8.5, -1.5, 0, 1],
              ['shipmast', [8.5, 0.45], 'shipoak', X, D + 8.5, 9, 0, 1],
              ['shipmast', [5.6, 0.39], 'shipoak', X, Q + 8, -13, 0, 1],
              ['shiptop', [], 'gold', X, Q + 13.6, -13, 0, 1],
              ['shiptop', [], 'gold', X, D + 17, 9, 0, 1]
            ]
          },
          {
            say: 'The bowsprit post, then the bowsprit. It holds up the front sail and frightens gulls.',
            parts: [
              ['shipbitt', [], 'shipdark', X, D, 14.2, 0, 1],
              ['shipsprit', [], 'shipoak', X, 5.5, 14.4, 0, 1]
            ]
          },
          {
            say: 'A narwhal for the figurehead, and an anchor on each side.',
            parts: [
              ['shipnarwhal', [], 'white', X, 2.74, 17.5, 0, 1],
              ...both(s => ['shipanchor', [s], 'black', X + s * 4.72, 2.4, 11.4, 0, 1])
            ]
          },
          {
            say: 'The winch. One turn of this, and every sail moves. That is gearing for you.',
            parts: [['shipwinch', [], 'red', X, D, 1.4, 0, 1]]
          }
        ]
      },
      {
        name: 'the lower sails',
        steps: [
          {
            say: 'Two lower yards. A yard is a pole, not a garden and not three feet.',
            parts: [
              ['shipyard', [12.6], 'shipdark', X, SHIP.LOW - 0.3, -1.5, 0, 1],
              ['shipyard', [11.6], 'shipdark', X, SHIP.LOW - 0.3, 9, 0, 1]
            ]
          },
          {
            say: 'The mainsail. Thirty patches, no two the same family.',
            parts: [['shipsail', [12, 5.4, 1], 'shipcloth', X, SHIP.LOW - 5.4, -1.5, 0, 2]]
          },
          {
            say: 'Foresail next. It catches the wind first and never lets you forget it.',
            parts: [['shipsail', [11, 5.4, 2], 'shipcloth', X, SHIP.LOW - 5.4, 9, 0, 2]]
          },
          {
            say: 'The front sail, a triangle. It pulls the nose round when we turn.',
            parts: [['shipjib', [], 'shipcloth', X, 8.4, 15, 0, 2]]
          }
        ]
      },
      {
        name: 'the upper sails',
        steps: [
          {
            say: 'Three upper yards. Shorter, because it is windier up there.',
            parts: [
              ['shipyard', [6.8], 'shipdark', X, SHIP.TOP - 0.3, -13, 0, 1],
              ['shipyard', [9.4], 'shipdark', X, SHIP.TOP - 0.3, -1.5, 0, 1],
              ['shipyard', [8.6], 'shipdark', X, SHIP.TOP - 0.3, 9, 0, 1]
            ]
          },
          {
            say: 'Main topsail and fore topsail.',
            parts: [
              ['shipsail', [8.8, 4.8, 4], 'shipcloth', X, SHIP.TOP - 4.8, -1.5, 0, 3],
              ['shipsail', [8, 4.8, 5], 'shipcloth', X, SHIP.TOP - 4.8, 9, 0, 3]
            ]
          },
          {
            say: 'And a small one on the mizzen. That is for steering, and for shade.',
            parts: [['shipsail', [6.2, 4.2, 3], 'shipcloth', X, SHIP.TOP - 4.2, -13, 0, 3]]
          }
        ]
      },
      {
        name: 'the rigging',
        steps: [
          {
            say: 'The crow’s nest, right on top of the mainmast. Then the last bit of mast.',
            parts: [
              ['shipnest', [], 'shipteal', X, D + 17, -1.5, 0, 1],
              ['shipmast', [5.4, 0.3], 'shipoak', X, D + 17.3, -1.5, 0, 1]
            ]
          },
          {
            say: 'Our flag: a mug and two crossed spoons. It means put the kettle on.',
            parts: [
              ['shipflag', [], 'shipplum', X, D + 20.1, -1.5, 0, 1],
              ['shippennant', [], 'red', X, D + 17.2, 9, 0, 1],
              ['shippennant', [], 'gold', X, Q + 13.8, -13, 0, 1]
            ]
          },
          {
            say: 'Rope ladders. The crew calls them ratlines. The rats call them stairs.',
            parts: both(s => [
              ['shipratline', [s], 'shiprope', X + s * 2.7, 6, -0.8, 0, 1],
              ['shipratline', [s], 'shiprope', X + s * 2.7, 6, 9.7, 0, 1]
            ]).flat()
          },
          {
            say: 'Bunting, from mast to mast. Pirates have birthdays too.',
            parts: [
              ['shipbunting', [0], 'red', X, D + 17.6, 3.8, 0, 1],
              ['shipbunting', [1], 'gold', X, 9.9, 16.6, 0, 1]
            ]
          },
          {
            say: 'Two gulls. They are not part of the crew, but nobody has told them.',
            parts: [
              ['shipgull', [], 'white', X + 3.4, SHIP.LOW + 0.22, 9.78, 0, 1],
              ['shipgull', [], 'white', X - 2.8, SHIP.TOP + 0.22, -0.72, 0, 1]
            ]
          },
          { say: 'Nettle, lookout. Shouts first, looks second.', parts: fig('shiplook', X, -0.42, D + 17.3) }
        ]
      },
      {
        name: 'the galley',
        steps: [
          {
            say: 'The cauldron goes up front, where the smell can escape.',
            parts: [['cauldron', [], 'black', X - 1.8, D, 11.4, 0, 1]]
          },
          {
            say: 'Two barrels and a fish box. One barrel is water. The other is gravy.',
            parts: [
              ['barrel', [], 'shipoak', X + 2.9, D, 10.4, 0, 1],
              ['barrel', [], 'shipdark', X + 1.6, D, 13.5, 0, 1],
              ['shipfishbox', [], 'steel', X - 1.5, D, 13.6, 0, 1]
            ]
          },
          {
            say: 'Onions on the foremast. For flavour, and for crying at sea.',
            parts: [['shiponions', [], 'orange', X, D + 1.4, 9.62, 0, 1]]
          },
          {
            say: 'Ma Ladle, ship’s cook. The saucepan is a helmet. The helmet is a saucepan.',
            parts: fig('shipcook', X + 0.3, 11.7, D)
          }
        ]
      },
      {
        name: 'Maureen',
        steps: [
          {
            say: 'Something is in the water. Start with the tail. Work calmly.',
            parts: [['shiptail', [], 'shipserp', 13.6, F, 11.4]]
          },
          {
            say: 'Three coils, biggest in the middle. She goes up and down for a living.',
            parts: [
              ['shiphump', [0.8], 'shipserp', 12.4, F, 13.8, 0],
              ['shiphump', [1], 'shipserp', 10.6, F, 16.6, 0],
              ['shiphump', [0.9], 'shipserp', 8, F, 19.4, 0]
            ]
          },
          {
            say: 'Three more waves, because wherever she goes, she makes them.',
            parts: [
              [2.4, 16.4],
              [12.2, 22.4],
              [14.6, 17.6]
            ].map(([x, z], i) => ['shipwave', [], i % 2 ? 'glass' : 'white', x, F, z])
          },
          {
            say: 'Neck, frill and head. Hold her steady, say something nice, and that is everything afloat.',
            parts: [
              ['shipneck', [], 'shipserp', 5, F, 20.4],
              ['shipfrill', [], 'shippatch', 5, F + 4.3, 20.35],
              ['shiphead', [], 'shipserp', 5, F + 4.75, 20.7]
            ]
          }
        ]
      }
    ];
  }
};
