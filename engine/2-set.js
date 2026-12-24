const SETS = {}; // the box shelf, in order
/* ============================================================
   THE PYRAMID. Our own design, made of our own pieces.
   One stud = 1. A brick is 1.2 tall, a plate 0.4. Front is +z.
   A piece: [shape, [sizes], colour, x, y, z, quarter turns, moving group]
   Moving groups: 0 fixed, 1 left half of the front, 2 right half,
   3 scorpion body, 4 tail, 5 left claw, 6 right claw, 7 capstone
   ============================================================ */
const COL = {
  sand: '#e3bf7a',
  tan: '#cf9f58',
  stone: '#b98746',
  gold: '#ffc531',
  red: '#e8362b',
  blue: '#1f6fd6',
  orange: '#f07f22',
  teal: '#19a3a3',
  dark: '#3a2c22',
  black: '#23262e',
  green: '#3aa84a',
  brown: '#7a4a26',
  white: '#f4f7fb',
  grey: '#8c97a6',
  skin: '#f0b98a',
  skin2: '#a86b42',
  glow: '#ff7a2e'
};

// a point p turned about (x,y,z). Every moving part is one of these
const M4 = () => new THREE.Matrix4(),
  pivot = (x, y, z, rx, ry, rz) =>
    M4()
      .makeTranslation(x, y, z)
      .multiply(M4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)))
      .multiply(M4().makeTranslation(-x, -y, -z));

SETS.scorpion = {
  id: 'scorpion',
  name: 'Pyramid of the Golden Scorpion',
  short: 'pyramid',
  sheet: 'Drawing 1225, revision 9',
  figs: { pip: 'Pip', dot: 'Dot', quill: 'Prof. Quill', rivet: 'Rivet', mummy: 'The mummy', king: 'King Nod', jack: 'Anka' },
  items: {
    hat: {
      pip: 'Pip’s hat',
      dot: 'Sun hat',
      quill: 'Pith helmet',
      rivet: 'Mechanic’s goggles',
      mummy: 'Night watch cap',
      king: 'Royal headcloth',
      jack: 'Jackal mask'
    },
    gear: {
      pip: 'Lantern',
      dot: 'Map',
      quill: 'Field notebook',
      rivet: 'Spanner',
      mummy: 'Ring of keys',
      king: 'Royal crook',
      jack: 'Spear'
    }
  },
  blurb: 'Tombs, treasure and one very large scorpion.',
  ending: 'That is a fine piece of engineering, {name}. The tomb is open and the scorpion is awake.',
  notes: [
    'A 32 by 44 stud base in four slabs. Flat to a hundredth of a snowflake.',
    'Expedition camp and an oasis. The biscuits are not to scale.',
    'Lapis floor and six columns, each rated for one sleigh, fully loaded.',
    'Chests, jars, a sealed sarcophagus, and a ruby that hums at 40 hertz.',
    'Running bond brickwork. No joint sits on another joint.',
    'Third course, lintel and cornice. The front half hangs on hidden hinges.',
    'Fifty-degree slopes. Steep enough to shed sand, shallow enough for goats.',
    'Two more tiers. The load runs down the corners.',
    'A gold capstone with four sensors. It is wired to something. I did not ask.',
    'Obelisks, banners, cats. The cats were not on the original drawing.',
    'Three chassis sections, eight legs, optical sensors. The firmware is seasonal.',
    'Claw actuators and a six-link tail. Do not stand behind it.'
  ],
  bagDone: [
    'Foundations are level. I checked twice, out of habit.',
    'Camp is up. Nobody has fallen in the oasis yet.',
    'Six columns, all plumb. The ceiling can wait.',
    'Treasure logged. The mummy signed for it.',
    'Two courses up, joints staggered. Proper brickwork.',
    'Gatehouse done. The hinges are in there. Trust me.',
    'First tier is tight. Anka approves, which is rare.',
    'Tomb sealed. Nobody tell the mummy it is load-bearing.',
    'Capstone seated. That is the hard part done.',
    'The avenue looks expensive. Good.',
    'It has legs. It is looking at me. Next bag, please.'
  ],
  print: { stuff: ['desert sand', 'warm stone', 'pharaoh gold'], top: 'Overhangs next. Nobody breathe near the capstone.' },
  // cameras: middle and radius on the bench, on the blueprint (at two thirds size), on the box, at the end, in free building
  view: {
    mid: [0, 7.4, 3],
    r: 25,
    low: 6,
    ks: 0.66,
    plan: [0, 5.6, 1.4],
    planR: 17,
    planX: 25,
    box: [0, 5.4, 2.2],
    boxR: 15.4,
    end: [0, 8, 3],
    endR: 24.5,
    free: [0, 6.4, 4],
    freeR: 24,
    inside: [2, 3],
    pageZ: 3,
    printTop: 13.2,
    heart: -6,
    w: 32,
    front: 25.5,
    high: 20,
    highAt: [0, -6],
    tall: '16.7 bricks high',
    shadow: [56, 76, 3, 0.27, 0.29],
    reach: [36, -32, 40]
  },
  words: {
    open: ['Open it', 'Close it'],
    cap: ['Raise cap', 'Land cap'],
    beast: 'Scorpion',
    start: [1, 0, 1],
    openSnd: 'stone',
    beastSnd: 'scorp'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.2, -4, (p.z - 3) * 0.2]
      : p.g >= 3 && p.g <= 6
        ? [p.x * 0.6, (p.y - 2) * 0.7, 9 + (p.z - 12) * 0.6]
        : [p.x * 0.55, p.y * 0.85 + (p.bag === 3 || p.bag === 2 ? 3 : 1), (p.z - 1) * 0.5],
  // the moving groups: doors, tail, claws, capstone
  moves(G, o) {
    G[1].copy(pivot(-12, 0, -6, 0, -1.25 * o.open, 0));
    G[2].copy(pivot(12, 0, -6, 0, 1.25 * o.open, 0));
    const w = o.wake,
      b = M4().makeTranslation(0, w * (0.15 + 0.1 * Math.sin(NOW * 3)), w * 1.4 + o.hit * 0.8);
    G[3].copy(b);
    G[4]
      .copy(b)
      .multiply(
        pivot(0, 3, 7.2, w * 0.12 * Math.sin(NOW * 2.2) + o.hit * 0.75 - (o.lean || 0), 0, w * 0.12 * Math.sin(NOW * 1.7))
      );
    const c = w * 0.22 * (o.calm || 1) * Math.sin(NOW * 2.6) + o.hit * 0.3;
    G[5].copy(b).multiply(pivot(-1.6, 2.3, 15.9, 0, c, 0));
    G[6].copy(b).multiply(pivot(1.6, 2.3, 15.9, 0, -c, 0));
    G[7]
      .copy(M4().makeTranslation(0, o.cap * (3.2 + 0.25 * Math.sin(NOW * 1.5)), 0))
      .multiply(pivot(0, 0, -6, 0, o.cap * NOW * 0.6, 0));
  },
  beast: {
    groups: [3, 4, 5, 6],
    at: [0, 0.4, 11.6],
    r: 6.4,
    name: 'The golden scorpion',
    part: 'the scorpion',
    bite: 'It poked back. The sting is foam. Mostly foam.',
    // what a runner bumps into, as plain rounded boxes [x, z, half width, half depth, top], measured from its middle. Nothing here can pinch
    legs: ['thigh', 'shin'],
    seat: [0, 3.55, 0.4],
    range: [-12, 30, 14, 60],
    drive: 'You are driving a scorpion. Your left thumb steers. Please indicate before turning.',
    solid: [
      [0, 0.7, 4.9, 2.9, 3],
      [0, 0.8, 1.5, 4, 3.85],
      [0, 5.9, 1.4, 1.6, 3.5],
      ...[-1, 1].flatMap(s => [
        [s * 3, 5.6, 2.2, 1.7, 3],
        [s * 4.6, 8.2, 0.6, 1.8, 3],
        [s * 4.7, 10.9, 0.8, 2.3, 2.95]
      ])
    ]
  },
  lever: { at: [7.4, 0.4, 14.6], say: ['Open', 'Close'] },
  gate: { types: ['door'], at: [0, 5, 0.4], r: 6, drop: 2.7 },
  cogs: [
    [0, 2.2, 24],
    [-10.4, 1.9, 15],
    [10.4, 1.7, 17.2],
    [0, 2.2, -11.5],
    [-9, 2.2, -7],
    [9, 2.2, 1.4],
    [0, 21.6, -6],
    [14.2, 3.2, 23],
    [-15.5, 4.4, 17],
    [-15.6, 5.7, -14.9],
    [0, 5.6, 8.6],
    [-14.4, 1.8, -20.5]
  ],
  clues: {
    1: 'The cog in the tent: the sides are canvas, and canvas does not have a door. Walk in at one of the two open ends.',
    6: 'The cog on the very top: double jump onto the ledge over the door. From there you can walk straight up the slope. Really.'
  },
  chat: {
    pip: [
      'Did you read the sign? I did not read the sign. There was a sign.',
      'I left my sandwich in the tomb. It is probably fine. It has only been three thousand years.',
      'If you climb the outside, you can stand on the gold bit. I am told I may not.'
    ],
    dot: [
      'You are here. I am also here. The map says we are both somewhere else.',
      'This whole pyramid lines up with true north. Which, as it happens, is where we live.',
      'I counted a dozen loose cogs in here, and more out on the bench.'
    ],
    quill: [
      'Pyramid comes from the Greek pyramis. It is also a kind of cake. History is mostly snacks.',
      'Hieroglyphs run left to right or right to left. Check which way the birds are facing, and read towards them.',
      'A scorpion glows under ultraviolet light. Nobody is quite sure why. I find that delightful.'
    ],
    rivet: [
      'I tuned the scorpion. It purrs now. That was not one of the options.',
      'The mug out on the bench? Cocoa, still warm. I use the coloured blocks as stairs.',
      'Righty tighty, lefty, no, hang on.'
    ],
    mummy: [
      'Visitors sign in at the desk. There is no desk. You see my problem.',
      'I have worked here since before weekends were invented.',
      'Please do not sit on the sarcophagus. He can hear you.'
    ],
    king: [
      'Five more centuries, please.',
      'We ordered a small, tasteful pyramid. The architect did not listen.',
      'Take one coin. One. We counted them.'
    ],
    jack: [
      'State your business. Building? Very well. Carry on.',
      'The mask is ceremonial. The eyebrows underneath are my own.',
      'The doors open for anyone who walks up. It is a flaw. I have written letters.'
    ]
  },
  sky: ['#0a2a70', '#2b7be0', 0.6],
  beam: [0, 19.6, 3.2, -6], // light from the top at the end: x, y, how far the cap rises, z
  bags() {
    const F = 0.4,
      CZ = -6; // top of the base, middle of the pyramid
    const both = f => [f(-1), f(1)]; // the same thing left and right
    const gx = s => (s < 0 ? 1 : 2);
    // a run of bricks or plates laid end to end from `a` upwards
    const run = (shape, lens, c, a, fixed, y, along, g) =>
      lens.map((n, i) => {
        const at = a + lens.slice(0, i).reduce((p, q) => p + q, 0) + n / 2,
          col = Array.isArray(c) ? c[i % c.length] : c;
        return along === 'x' ? [shape, [n, 2], col, at, y, fixed, 0, g] : [shape, [n, 2], col, fixed, y, at, 1, g];
      });
    // one ring round the pyramid, split where the front half swings open
    const ring = (shape, half, y, alt, c, gate) => {
      const e = half - 1,
        fit = n => {
          const L = [];
          let r = n;
          if ((alt && r % 4 !== 2) || (alt && r > 4)) {
            L.push(2);
            r -= 2;
          }
          while (r >= 4) {
            L.push(4);
            r -= 4;
          }
          if (r) L.push(r);
          return L;
        },
        q = half - 2;
      return {
        back: run(shape, fit(half * 2), c, -half, CZ - e, y, 'x', 0),
        sides: both(s => run(shape, fit(q), c, CZ - q, s * e, y, 'z', 0)).flat(),
        wings: both(s => run(shape, fit(q), c, CZ, s * e, y, 'z', gx(s))).flat(),
        front: [
          ...run(shape, fit(half - (gate || 0)), c, -half, CZ + e, y, 'x', 1),
          ...run(shape, fit(half - (gate || 0)), c, gate || 0, CZ + e, y, 'x', 2)
        ]
      };
    };
    // one sloping tier
    const tier = (half, y, lens, c, k) => {
      const e = half - 1,
        out = { back: [], sides: [], wings: [], front: [] };
      const at = i => lens.slice(0, i).reduce((p, q) => p + q, 0) + lens[i] / 2;
      const col = i => (Array.isArray(c) ? c[i % c.length] : c);
      lens.forEach((n, i) => {
        for (const s of [-1, 1]) {
          out.back.push(['slope', [n], col(i), s * at(i), y, CZ - e, 2, 0]);
          out.sides.push(['slope', [n], col(i + 1), s * e, y, CZ - at(i), s < 0 ? 3 : 1, 0]);
          out.wings.push(['slope', [n], col(i + 1), s * e, y, CZ + at(i), s < 0 ? 3 : 1, gx(s)]);
          out.front.push(['slope', [n], col(i), s * at(i), y, CZ + e, 0, gx(s)]);
        }
      });
      out.back.push(['corner', [], k, -e, y, CZ - e, 2, 0], ['corner', [], k, e, y, CZ - e, 1, 0]);
      out.front.push(['corner', [], k, -e, y, CZ + e, 3, 1], ['corner', [], k, e, y, CZ + e, 0, 2]);
      return out;
    };
    const W1 = ring('brick', 12, F, 0, ['stone', 'tan'], 4),
      W2 = ring('brick', 12, F + 1.2, 1, ['tan', 'stone'], 4),
      W3 = ring('brick', 12, F + 2.4, 0, ['stone', 'tan']),
      C1 = ring('flat', 12, F + 3.6, 1, ['blue', 'gold']);
    const T1 = tier(12, 4.4, [4, 4, 2], ['sand', 'sand', 'tan'], 'tan'),
      T2 = tier(10, 6.8, [4, 4], ['sand', 'tan'], 'tan'),
      T3 = tier(8, 9.2, [4, 2], ['tan', 'sand'], 'tan'),
      C2 = ring('flat', 6, 11.6, 0, ['gold', 'blue']),
      T4 = tier(6, 12, [4], 'sand', 'gold'),
      T5 = tier(4, 14.4, [2], 'tan', 'gold');
    const fig = (who, x, z, y = F, r = 0) => [
      [
        'figbody',
        [who],
        { pip: 'red', dot: 'teal', quill: 'brown', rivet: 'orange', mummy: 'white', king: 'blue', jack: 'black' }[who],
        x,
        y,
        z,
        0,
        0
      ],
      ['fighead', [who], { king: 'skin2', jack: 'skin2', dot: 'skin2', mummy: 'white' }[who] || 'skin', x, y + 1.6, z, 0, 0],
      [
        'hat',
        [who],
        { pip: 'red', dot: 'sand', quill: 'tan', rivet: 'grey', mummy: 'blue', king: 'gold', jack: 'black' }[who],
        x,
        y + 1.6,
        z,
        0,
        0
      ],
      ['gear', [who], 'gold', x, y, z, 0, 0]
    ];
    const road = (z0, n) =>
      Array.from({ length: n }, (_, i) =>
        both(s => ['tile', [4, 2], (i + (s > 0)) % 2 ? 'stone' : 'tan', s * 2, F, z0 + i * 2, 0, 0])
      ).flat();
    const palm = (x, z) => [0, 1, 2].map(i => ['trunk', [i], 'brown', x + i * 0.12, F + i * 1.7, z, 0, 0]);
    const leg = [8.2, 10, 11.8, 13.6];
    const floor = r =>
      Array.from({ length: 5 }, (_, i) => ['tile', [4, 4], (i + r) % 2 ? 'teal' : 'blue', -8 + i * 4, F, -14 + r * 4, 0, 0]);
    const cols = [
      [-7, -13],
      [7, -13],
      [-7, -7],
      [7, -7],
      [-7, -1],
      [7, -1]
    ];
    return [
      {
        name: 'the desert',
        steps: [
          {
            say: 'Four base slabs. Everything above depends on these being flat.',
            parts: [-8, 8].flatMap(x => [-8, 14].map(z => ['base', [16, 22], 'sand', x, 0, z, 0, 0]))
          },
          { say: 'The causeway starts at the gate. Stone, tan, stone, like a chessboard with opinions.', parts: road(7, 4) },
          { say: 'And on it goes, out towards the desert.', parts: road(15, 5) },
          {
            say: 'Gold kerbs. They keep the chariots honest.',
            parts: both(s => [11, 15, 19, 23].map(z => ['flat', [4, 1], 'gold', s * 4.5, F, z, 1, 0])).flat()
          },
          { say: 'Palm trunks, three sections each. Thickest at the bottom.', parts: [...palm(-14, -13), ...palm(14, -11)] },
          { say: 'Two more palms out front. Yes, they lean. Palms do that.', parts: [...palm(-13, 22), ...palm(13.6, 12)] },
          {
            say: 'Seven fronds each, one moulding. I am quite proud of that part.',
            parts: [
              [-14, -13],
              [14, -11],
              [-13, 22],
              [13.6, 12]
            ].map(([x, z]) => ['leaves', [], 'green', x + 0.36, F + 5.1, z, 0, 0])
          },
          {
            say: 'Rocks. Geologically important, visually lumpy.',
            parts: [
              [-14.4, -4],
              [14.6, -17],
              [-14.5, 16],
              [14.2, 23]
            ].map(([x, z], i) => ['rock', [], i % 2 ? 'grey' : 'tan', x, F, z, 0, 0])
          },
          { say: 'This is Pip, field explorer. Has never once read a warning sign.', parts: fig('pip', 7.4, 22) }
        ]
      },
      {
        name: 'base camp',
        steps: [
          {
            say: 'A tent for the expedition: frame first, then canvas.',
            parts: [
              ['tentpole', [], 'brown', -10.4, F, 15, 0, 0],
              ['tent', [], 'white', -10.4, F, 15, 0, 0]
            ]
          },
          {
            say: 'Campfire, and three crates of what the paperwork calls biscuits.',
            parts: [
              ['fire', [], 'brown', -7, F, 18, 0, 0],
              ['crate', [], 'brown', -13.4, F, 18.6, 0, 0],
              ['crate', [], 'brown', -11.6, F, 19, 0, 0],
              ['crate', [], 'brown', -12.6, F + 1.3, 18.8, 0, 0]
            ]
          },
          {
            say: 'An oasis. Two water plates and three clumps of reed.',
            parts: [
              ['pond', [], 'teal', 10.4, F, 15.6, 0, 0],
              ['pond', [], 'teal', 10.4, F, 18.8, 0, 0],
              ['reed', [], 'green', 8.4, F, 14.2, 0, 0],
              ['reed', [], 'green', 12.4, F, 17.2, 0, 0],
              ['reed', [], 'green', 8.6, F, 20.2, 0, 0]
            ]
          },
          {
            say: 'Fire bowls light the road. Purely decorative. That is what I told the safety elf.',
            parts: [
              ...[
                [-6, 23.6],
                [6, 23.6],
                [-11.6, 10.4],
                [11, 10]
              ].map(([x, z]) => ['bowl', [], 'gold', x, F, z, 0, 0]),
              ...[
                [-6, 23.6],
                [6, 23.6],
                [-11.6, 10.4],
                [11, 10]
              ].map(([x, z]) => ['flame', [], 'glow', x, F + 1.6, z, 0, 0])
            ]
          },
          {
            say: 'The yard wall, first course. These run front to back, so give them a turn.',
            parts: both(s => [13, 17, 21].map(z => ['brick', [4, 1], 'stone', s * 15.5, F, z, 1, 0])).flat()
          },
          {
            say: 'Second course, set over the joints. Staggered joints are why walls stay up.',
            parts: both(s => [15, 19].map(z => ['brick', [4, 1], 'tan', s * 15.5, F + 1.2, z, 1, 0])).flat()
          },
          {
            say: 'Coping stones on top.',
            parts: both(s => [15, 19].map(z => ['flat', [4, 1], 'blue', s * 15.5, F + 2.4, z, 1, 0])).flat()
          },
          { say: 'Dot, cartographer. Found this place by being lost.', parts: fig('dot', -7.6, 13.4) },
          { say: 'Professor Quill. Will correct your spelling in three dead languages.', parts: fig('quill', -10.4, 20.6) }
        ]
      },
      {
        name: 'the tomb floor',
        steps: [
          { say: 'Tomb floor. Lapis blue and teal, back row first.', parts: floor(0) },
          { say: 'Second row. The pattern flips, so watch your colours.', parts: floor(1) },
          { say: 'Third row, right down the middle.', parts: floor(2) },
          { say: 'Fourth row.', parts: floor(3) },
          { say: 'Last row. This one ends at the gate.', parts: floor(4) },
          {
            say: 'Six column bases. Mark out the load before you lift it.',
            parts: cols.map(([x, z]) => ['colbase', [], 'gold', x, 0.8, z, 0, 0])
          },
          { say: 'Lower drums.', parts: cols.map(([x, z]) => ['drum', [], 'red', x, 1.2, z, 0, 0]) },
          { say: 'Upper drums. Keep them plumb.', parts: cols.map(([x, z]) => ['drum', [], 'teal', x, 2.6, z, 0, 0]) },
          {
            say: 'Capitals. They spread the weight of the roof across the column.',
            parts: cols.map(([x, z]) => ['capital', [], 'gold', x, 4, z, 0, 0])
          }
        ]
      },
      {
        name: 'the treasure',
        steps: [
          {
            say: 'The dais, then the sarcophagus.',
            parts: [
              ['flat', [4, 4], 'stone', 0, 0.8, -8, 0, 0],
              ['flat', [4, 4], 'stone', 0, 0.8, -4, 0, 0],
              ['tomb', [], 'stone', 0, 1.2, -6, 0, 0]
            ]
          },
          {
            say: 'Lid and mask. Close it gently, it has an occupant.',
            parts: [
              ['lid', [], 'gold', 0, 2.7, -6, 0, 0],
              ['mask', [], 'gold', 0, 3.1, -4.2, 0, 0]
            ]
          },
          {
            say: 'The scorpion seal goes against the back wall, in three panels.',
            parts: [
              ['panel', [], 'blue', -2.6, 0.8, -15.4, 0, 0],
              ['seal', [], 'blue', 0, 0.8, -15.4, 0, 0],
              ['panel', [], 'blue', 2.6, 0.8, -15.4, 0, 0]
            ]
          },
          {
            say: 'A gold beam across the top, and the ruby. The ruby is the power source.',
            parts: [
              ['flat', [8, 1], 'gold', 0, 4.4, -15.4, 0, 0],
              ['gem', [], 'red', 0, 3.5, -14.8, 0, 0]
            ]
          },
          {
            say: 'Four chests. They face inward, so left and right need opposite turns.',
            parts: [
              [-4, -11, 1],
              [4, -11, 3],
              [-4.4, -1, 1],
              [4.4, -1, 3]
            ].map(([x, z, r]) => ['chest', [], 'brown', x, 0.8, z, r, 0])
          },
          {
            say: 'Coins, in piles. The auditors gave up at ten thousand.',
            parts: [
              [-2.6, -13],
              [2.6, -13],
              [-4.6, -13.4],
              [4.6, -13.4],
              [-2.8, 1.8],
              [2.8, 1.8]
            ].map(([x, z]) => ['pile', [], 'gold', x, 0.8, z, 0, 0])
          },
          {
            say: 'Six jars. Contents unknown. One of them hums.',
            parts: [
              [-9, -15],
              [9, -15],
              [-9, -10],
              [9, -10],
              [-9, -4],
              [9, -4]
            ].map(([x, z], i) => ['jar', [], i % 2 ? 'orange' : 'tan', x, 0.8, z, 0, 0])
          },
          { say: 'Night security. Three thousand years without a sick day.', parts: fig('mummy', 3.4, 0, 0.8) },
          { say: 'King Nod, project sponsor. Intends to sleep through the whole build.', parts: fig('king', -3.2, -8.6, 0.8) }
        ]
      },
      {
        name: 'the great walls',
        steps: [
          { say: 'Outer walls, first course. Start along the back.', parts: W1.back },
          { say: 'Side walls run the other way, so give each brick a quarter turn.', parts: W1.sides },
          { say: 'More of the same, towards the front. This half rides on hidden hinges.', parts: W1.wings },
          { say: 'Front wall. The gap is the gate, not a mistake.', parts: W1.front },
          { say: 'Second course. Half a brick over, so no joint sits on a joint.', parts: W2.back },
          { say: 'Sides again.', parts: W2.sides },
          { say: 'And the hinged half.', parts: W2.wings },
          { say: 'Front. You could park a sleigh on this already.', parts: W2.front }
        ]
      },
      {
        name: 'the gatehouse',
        steps: [
          {
            say: 'Gateposts first, then the stone doors. The posts take the weight of the lintel.',
            parts: [
              ...both(s => ['post', [], 'gold', s * 3.5, F, 5.2, 0, gx(s)]),
              ...both(s => ['door', [], 'dark', s * 1.5, F, 5, 0, gx(s)])
            ]
          },
          { say: 'Third course, along the back.', parts: W3.back },
          { say: 'Up both sides.', parts: W3.sides },
          { say: 'Hinged half.', parts: W3.wings },
          { say: 'The front spans the gate now. That is your lintel.', parts: W3.front },
          { say: 'A cornice, blue and gold. It ties the whole wall together.', parts: C1.back },
          { say: 'Round the sides.', parts: C1.sides },
          { say: 'Keep going.', parts: C1.wings },
          { say: 'Meet in the middle, over the gate.', parts: C1.front }
        ]
      },
      {
        name: 'the first climb',
        steps: [
          { say: 'Slopes now. The angled face looks outward and sheds the sand.', parts: T1.back },
          { say: 'Left and right are opposite turns of the same part.', parts: T1.sides },
          { say: 'The hinged half. Same turns as before.', parts: T1.wings },
          { say: 'Front face. Corners go last.', parts: T1.front },
          { say: 'Anka, gate guard. The jackal mask comes off. The attitude does not.', parts: fig('jack', 5.6, 9) }
        ]
      },
      {
        name: 'the second climb',
        steps: [
          { say: 'Second tier. Shorter run, same angle: fifty degrees.', parts: T2.back },
          { say: 'Side faces.', parts: T2.sides },
          { say: 'Hinged half.', parts: T2.wings },
          { say: 'Close the front and the tomb goes dark. Say goodnight to security.', parts: T2.front },
          { say: 'Third tier, back.', parts: T3.back },
          { say: 'Sides. Notice you are getting faster at this.', parts: T3.sides },
          { say: 'Hinged half.', parts: T3.wings },
          { say: 'And the front.', parts: T3.front }
        ]
      },
      {
        name: 'the golden peak',
        steps: [
          { say: 'A second cornice. The King saw the first one and wanted another.', parts: [...C2.back, ...C2.sides] },
          { say: 'Bring it round to the front.', parts: [...C2.wings, ...C2.front] },
          { say: 'Fourth tier, with gold corners.', parts: [...T4.back, ...T4.sides] },
          { say: 'Finish the ring.', parts: [...T4.wings, ...T4.front] },
          { say: 'Fifth tier. Small parts, so mind the turns.', parts: [...T5.back, ...T5.sides] },
          { say: 'One opening left, right at the top.', parts: [...T5.wings, ...T5.front] },
          {
            say: 'The capstone. The old builders called it a pyramidion. Hold your breath.',
            parts: [['cap', [], 'gold', 0, 16.8, CZ, 0, 7]]
          }
        ]
      },
      {
        name: 'the avenue',
        steps: [
          {
            say: 'A winged sun over the gate. Disc, then three feathers a side.',
            parts: [
              ['sun', [], 'red', 0, 2.9, 6.1, 0, 1],
              ...both(s =>
                [0, 1, 2].map(i => ['feather', [s, i], i % 2 ? 'blue' : 'gold', s * (1.5 + i * 1.5), 3, 6.1, 0, gx(s)])
              ).flat()
            ]
          },
          {
            say: 'Banner poles on the front wall, then the banners.',
            parts: [
              ...both(s => ['pole', [], 'white', s * 6.5, F, 6.5, 0, gx(s)]),
              ...both(s => ['flag', [], 'red', s * 6.5, F + 5, 6.5, 0, gx(s)])
            ]
          },
          {
            say: 'Obelisk plinths, two steps each.',
            parts: both(s => [
              ['flat', [3, 3], 'stone', s * 9, F, 11.6, 0, 0],
              ['plinth', [], 'tan', s * 9, F + 0.4, 11.6, 0, 0]
            ]).flat()
          },
          {
            say: 'Shafts, in sections. Each one is a little narrower than the last.',
            parts: both(s =>
              [0, 1, 2].map(i => ['shaft', [i], i === 1 ? 'tan' : 'sand', s * 9, F + 1.6 + i * 2.2, 11.6, 0, 0])
            ).flat()
          },
          {
            say: 'Gold tips. They used to catch the first light of the day.',
            parts: both(s => ['tip', [], 'gold', s * 9, F + 8.2, 11.6, 0, 0])
          },
          {
            say: 'Two stone cats by the gate. Plinth, cat, ears. Do not make eye contact.',
            parts: both(s => [
              ['plinth', [], 'stone', s * 7.6, F, 8, 0, 0],
              ['cat', [], 'black', s * 7.6, F + 1.2, 8, 0, 0],
              ['cathead', [], 'black', s * 7.6, F + 3, 8.45, 0, 0]
            ]).flat()
          },
          { say: 'Rivet, field mechanic. Fixed the tent, the kettle and most of a camel.', parts: fig('rivet', 11.4, 22.4) }
        ]
      },
      {
        name: 'the guardian',
        steps: [
          {
            say: 'Now the guardian. Three chassis sections on the causeway.',
            parts: [
              ['belly', [3.2], 'black', 0, 2, 8.6, 0, 3],
              ['belly', [4], 'black', 0, 2, 11.4, 0, 3],
              ['belly', [3.4], 'black', 0, 2, 14.2, 0, 3]
            ]
          },
          {
            say: 'Upper legs, eight of them. Spiders and scorpions are cousins, which explains the family dinners.',
            parts: both(s => leg.map(z => ['thigh', [s], 'black', s * 1.6, 2.1, z, 0, 3])).flat()
          },
          {
            say: 'Lower legs. Gold toe caps, because someone in Accounts said yes.',
            parts: both(s => leg.map(z => ['shin', [s], 'black', s * 3.9, F, z, 0, 3])).flat()
          },
          {
            say: 'Armour plating, tail end first. Each plate overlaps the next.',
            parts: [
              [7.9, 3.4],
              [9.8, 4],
              [11.7, 4],
              [13.6, 3.6]
            ].map(([z, w], i) => ['shell', [w], i % 2 ? 'orange' : 'gold', 0, 2.9, z, 0, 3])
          },
          {
            say: 'The head, then two red lenses. Those are optical sensors.',
            parts: [
              ['head', [], 'gold', 0, 2.2, 16, 0, 3],
              ['eye', [], 'red', -0.85, 3.35, 16.5, 0, 3],
              ['eye', [], 'red', 0.85, 3.35, 16.5, 0, 3]
            ]
          },
          { say: 'Mandibles. For crunching sand, mostly.', parts: both(s => ['jaw', [s], 'black', s * 0.6, 2.2, 17, 0, 3]) }
        ]
      },
      {
        name: 'the claws and the sting',
        steps: [
          {
            say: 'Upper arms. These are the actuators for the claws.',
            parts: both(s => ['armu', [s], 'black', s * 1.6, 2.3, 15.9, 0, s < 0 ? 5 : 6])
          },
          { say: 'Forearms.', parts: both(s => ['arml', [s], 'gold', s * 4.3, 2.3, 17.2, 0, s < 0 ? 5 : 6]) },
          { say: 'Claw housings.', parts: both(s => ['palm', [s], 'black', s * 4.7, 2.2, 20, 0, s < 0 ? 5 : 6]) },
          {
            say: 'Fingers and thumbs. Keep yours clear, they are live once the head is on.',
            parts: both(s => [
              ['claw', [s, 1], 'gold', s * 5.2, 2.2, 20.8, 0, s < 0 ? 5 : 6],
              ['claw', [s, 0], 'gold', s * 4.1, 2.2, 20.8, 0, s < 0 ? 5 : 6]
            ]).flat()
          },
          {
            say: 'Tail links, largest first. Each one leans on the last.',
            parts: [
              [2.9, 7.1, 1],
              [4.3, 6.9, 0.93],
              [5.6, 7, 0.86]
            ].map(([y, z, k], i) => ['link', [k, i], i % 2 ? 'black' : 'gold', 0, y, z, 0, 4])
          },
          {
            say: 'Upper links. Now it curls forward.',
            parts: [
              [6.8, 7.4, 0.8],
              [7.9, 8.2, 0.74],
              [8.7, 9.3, 0.68]
            ].map(([y, z, k], i) => ['link', [k, i + 3], i % 2 ? 'gold' : 'black', 0, y, z, 0, 4])
          },
          {
            say: 'Venom bulb and sting. Last parts of the whole machine. Go on.',
            parts: [
              ['bulb', [], 'orange', 0, 8.8, 10.9, 0, 4],
              ['sting', [], 'red', 0, 8.9, 11.6, 0, 4]
            ]
          }
        ]
      }
    ];
  }
};
