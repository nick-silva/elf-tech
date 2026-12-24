/* ============================================================
   THE DEEP END. A lab on the sea floor, a submarine to pilot and a squid with good manners, drawn here.
   The lab stands at the back, the dock is on the right, the squid sits on the left, and the way out is over the sand in front.
   Groups: 1 left half of the front, 2 right half, 3 the submarine, 4 its propeller, 5 squid, 6 its arms, 7 its two feelers
   ============================================================ */
Object.assign(COL, {
  seaSand: '#ecd39a',
  seaPath: '#bfe3ea',
  seaWall: '#f3f7f4',
  seaBlue: '#2b8fc4',
  seaDeep: '#1c5f8f',
  seaMar: '#ff8a1f',
  seaCream: '#fff1d0',
  seaBrass: '#f2b632',
  seaInk: '#e8649c',
  seaInk2: '#9c4fc0',
  seaKelp: '#3f9d52',
  seaKelp2: '#7dbb3c',
  seaCor1: '#ff6f61',
  seaCor2: '#ffb347',
  seaCor3: '#b46be0',
  seaCor4: '#ff9ec4',
  seaWood: '#8a5a3a',
  seaWood2: '#6d4630',
  seaRock: '#7f8fa6'
});
// where the submarine and the squid live when nobody is using them: middle x and z, and the height of the middle
const SEAW = { sx: 10, sy: 3.7, sz: 9, qx: -10.6, qy: 3, qz: 10, lidx: -12.2, lidz: -15.6 };
const SEABEASTS = {
  squid: {
    groups: [5, 6, 7],
    at: [SEAW.qx, 0.4, SEAW.qz],
    r: 4.4,
    name: 'Blot the squid',
    part: 'the squid',
    snd: 'seasquid',
    feet: [
      [0, 0],
      [2.6, 0],
      [-2.6, 0],
      [0, 2.6],
      [0, -2.6]
    ]
  },
  sub: {
    groups: [3, 4],
    at: [SEAW.sx, 1.2, SEAW.sz],
    r: 5,
    name: 'The Marmalade',
    part: 'the submarine',
    snd: 'seahorn',
    feet: [
      [1.2, 2],
      [-1.2, 2],
      [1.2, -2],
      [-1.2, -2]
    ]
  }
};
const seaNow = () => {
  const b = typeof B === 'object' && B.beast;
  return SEABEASTS[(b && b.sea) || 'squid'];
}; // whichever of the two was touched last
SETS.undersealab = {
  id: 'undersealab',
  name: 'The Deep End',
  short: 'lab',
  sheet: 'Drawing 0808, revision 12',
  figs: {
    seapenny: 'Penny Drop',
    seadunk: 'Captain Dunk',
    seabrine: 'Dr. Brine',
    seanori: 'Nana Nori',
    seawick: 'Old Wick',
    searipple: 'Ripple',
    seaclonk: 'Clonk'
  },
  items: {
    hat: {
      seapenny: 'Mask and snorkel',
      seadunk: 'Captain’s cap',
      seabrine: 'Splash goggles',
      seanori: 'Soup pot',
      seawick: 'Storm hat',
      searipple: 'Shell crown',
      seaclonk: 'Diving helmet'
    },
    gear: {
      seapenny: 'Treasure finder',
      seadunk: 'Spare steering wheel',
      seabrine: 'Jar of plankton',
      seanori: 'Ladle',
      seawick: 'Mop',
      searipple: 'Conch phone',
      seaclonk: 'Deep-sea lantern'
    }
  },
  blurb: 'A lab on the sea floor, a submarine to pilot, and a squid who likes you.',
  ending:
    'All the way to the bottom of the sea, {name}, and not one leak. The lamp is lit, the submarine is ready, and Blot is waving at you with everything he has.',
  box: ['#0e4f86', '#2fc0c9', '#fff1c9'],
  notes: [
    'A 32 by 40 stud piece of sea floor. The water is not included. I checked twice.',
    'A dock for one submarine. The bell calls it home, and it comes, which is more than I can say for the fish.',
    'The wet lab. The fish tank is so the fish can get some peace.',
    'Portholes are round because corners crack under pressure. So do I.',
    'Bunks, soup and cocoa. A submarine periscope, in a house. It looks at the garden.',
    'The second storey. The front hangs on hidden hinges and opens in two halves.',
    'The lookout deck, with a rail all round. You can fall off, but only slowly.',
    'Eight sides of glass. I polished it so well that you cannot see it at all.',
    'A coral garden. Coral is an animal that builds houses, so we get on.',
    'An old sleigh. It went overboard in a storm. Everybody was fine, except the biscuits.',
    'The Marmalade. A round hull shares the squeeze of the water equally, like a good family.',
    'Lamps, fins, a propeller and an open top. An open-topped submarine. I have had letters.',
    'Blot. Eight arms, two feelers, three hearts and one bow tie.'
  ],
  bagDone: [
    'Sea floor is down. It is already damp.',
    'Dock is ready. Captain Dunk has parked himself in the middle of it.',
    'The lab has a floor and a fish tank. That is most of science.',
    'Walls up. Tap the glass. Something taps back.',
    'The soup is on. Nana Nori says it is nearly always nearly ready.',
    'Two storeys, no leaks. Apart from the one we call the sink.',
    'Rails are on. Old Wick has mopped the sea and is starting again.',
    'The dome is on. If you cannot see the glass, that is the idea.',
    'The garden is planted. Some of it waved.',
    'The sleigh is just as we found it. The chest was like that when I got here.',
    'She has a hull. Knock on it. Lovely note.',
    'The Marmalade is ready to dive. One bag left, and it has a lot of elbows.'
  ],
  print: {
    stuff: ['reef blue', 'marmalade orange', 'polite pink'],
    top: 'Just the lamp and the brass fish to go. Hold your breath. Or do not. It is fine down here.'
  },
  view: {
    mid: [0, 8, 0],
    r: 26.5,
    low: 99,
    ks: 0.52,
    plan: [0, 4.8, 0],
    planR: 14.2,
    planX: 24,
    box: [0, 5, -0.4],
    boxR: 12.6,
    boxEl: 0.26,
    end: [0, 8.6, 0],
    endR: 26.5,
    free: [0, 7.4, 1],
    freeR: 26,
    inside: [2, 4, 6],
    pageZ: 0,
    printTop: 11,
    heart: -8,
    w: 32,
    front: 20.5,
    high: 21,
    highAt: [0, -10],
    tall: '17 bricks high',
    shadow: [56, 68, 0, 0.27, 0.285],
    reach: [36, -40, 42]
  },
  words: {
    open: ['Open it', 'Close it'],
    cap: ['Sub up', 'Sub down'],
    beast: 'Squid',
    start: [1, 0, 1],
    openSnd: 'stone',
    get beastSnd() {
      return seaNow().snd;
    },
    poke: 'Say hi'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.25, -4, p.z * 0.2]
      : p.g === 3 || p.g === 4
        ? [(p.x - 10) * 0.9 + 3, (p.y - 3) * 0.7 + 2, (p.z - 9) * 0.8 + 2]
        : p.g >= 5
          ? [(p.x + 10.6) * 0.9 - 3, (p.y - 2) * 0.7 + 1, (p.z - 10) * 0.9 + 2]
          : p.z < -1.4 && p.x > -8.4 && p.x < 8.4
            ? [p.x * 0.6, p.y * 0.8, (p.z + 10) * 0.6 - 2]
            : [p.x * 0.5, p.y * 0.6 + 0.5, p.z * 0.35],
  moves(G, o) {
    const W = SEAW,
      w = o.wake || 0,
      h = o.hit || 0,
      c = o.cap || 0;
    G[1].copy(pivot(-6, 0, -2.5, 0, -1.5 * o.open, 0));
    G[2].copy(pivot(6, 0, -2.5, 0, 1.5 * o.open, 0));
    G[3]
      .makeTranslation(0, c * (4.6 + 0.25 * Math.sin(NOW * 1.3)) + h * 0.3, 0)
      .multiply(pivot(W.sx, W.sy, W.sz, c * 0.05 * Math.sin(NOW * 0.9), 0, c * 0.05 * Math.sin(NOW * 1.1)));
    G[4].copy(G[3]).multiply(pivot(W.sx, W.sy, W.sz, 0, 0, c * NOW * 7));
    G[5].makeTranslation(0, w * 0.1 * (1 + Math.sin(NOW * 1.6)) + h * 1.4, 0);
    const k = 1 + w * 0.035 * Math.sin(NOW * 1.6) - h * 0.14;
    G[6]
      .copy(G[5])
      .multiply(M4().makeTranslation(W.qx, 2.3, W.qz))
      .multiply(M4().makeScale(k, 2 - k, k))
      .multiply(M4().makeTranslation(-W.qx, -2.3, -W.qz));
    G[7].copy(G[5]).multiply(pivot(W.qx, 2.3, W.qz + 1.2, w * 0.06 * Math.sin(NOW * 1.9), w * 0.1 * Math.sin(NOW * 1.2), 0));
    if (typeof seaPark === 'function') seaPark(G);
  },
  beast: {
    get groups() {
      return seaNow().groups;
    },
    get at() {
      return seaNow().at;
    },
    get r() {
      return seaNow().r;
    },
    get name() {
      return seaNow().name;
    },
    get part() {
      return seaNow().part;
    },
    get feet() {
      return seaNow().feet;
    },
    bite: 'He waved. With all of it.'
  },
  lever: { at: [-3.7, 0.4, 6.4], say: ['Open', 'Close'] },
  gate: { types: ['seadoor'], at: [0, -2.5, 0.8], r: 4.6, drop: 4.9 },
  lifts: [
    [-2.6, 1.4, -12.6],
    [-2.6, 6.2, -12.6],
    [-2.6, 11.4, -12.6]
  ],
  cogs: [
    [0, 1.8, 18.6],
    [14.6, 1.8, 16.4],
    [3.4, 2.4, -10.4],
    [6.1, 2.6, -4.6],
    [-5.6, 7.4, -15.6],
    [3.4, 7.4, -9.6],
    [0, 12.6, -10],
    [6.6, 12.6, -3.6],
    [-6.6, 12.6, -16.4],
    [-12.2, 4.3, -9],
    [-9, 1.8, -17.4],
    [12.4, 1.8, -10.4],
    [-14.8, 1.8, 3.4]
  ],
  chat: {
    seapenny: [
      'My finder goes ping. That was me. I say ping.',
      'There is a chest behind the old sleigh. I have not opened it. I am enjoying the not knowing.',
      'I found nine bottle tops and a very cross crab. We are both still upset.'
    ],
    seadunk: [
      'She steers like a dream. The sort where you are late and it is raining.',
      'Up is up and down is down. The rest is confidence.',
      'Lose the submarine? Ring the bell. It comes home by itself. So do I, usually.'
    ],
    seabrine: [
      'A squid has three hearts. Two for the gills, and one for everybody else.',
      'Squid change colour when they feel something. Blot goes gold when you toot the horn.',
      'I asked the fish a question last March. I am giving it time.'
    ],
    seanori: [
      'Soup? It is mostly sea. I add a carrot.',
      'Everybody down here is damp, dear. Have a mug.',
      'You are too thin to float. Sit. Eat.'
    ],
    seawick: [
      'I light the lamp so the ships can see us. We are under them. They wave.',
      'I mopped the floor of the ocean. It took a while. Mind your feet.',
      'From up here you can jump off and drift all the way down. I do it on Fridays.'
    ],
    searipple: [
      'I am a merperson. I walk to work. Do not make it strange.',
      'That one is not a rock. It is a brain coral. It knows what you did.',
      'The shell is a phone. It is always my mother.'
    ],
    seaclonk: [
      'BONG. Sorry. Helmet.',
      'This lantern works down to four thousand metres. I work down to lunch.',
      'Heavy boots, light heart. That is on my card.'
    ]
  },
  sky: ['#0f6fa6', '#5fd3d3', 0],
  beam: [0, 18.4, 0.6, -10],
  pieceNames: {
    seaslab: 'Floor slab',
    seaport: 'Porthole wall',
    seabay: 'Double porthole',
    seadoor: 'Hatch door',
    pil: 'Steel corner',
    trim: 'Trim',
    rail: 'Railing',
    liftpad: 'Lift',
    stool: 'Stool',
    table: 'Table',
    barrel: 'Barrel',
    chair: 'Chair',
    plant: 'Pot plant',
    seakelp: 'Kelp',
    seastar: 'Starfish',
    seawhelk: 'Shell',
    seamush: 'Path light',
    seabollard: 'Bollard',
    sealamp: 'Lure lamp',
    seabell: 'Dock bell',
    seatank: 'Fish tank',
    seabench: 'Lab bench',
    seasonar: 'Sonar desk',
    seashelf: 'Sample shelf',
    seabunk: 'Bunk',
    seacocoa: 'Cocoa machine',
    seastove: 'Stove',
    seaperi: 'Periscope',
    seapipe: 'Air pipe',
    seabottle: 'Air bottles',
    seadring: 'Dome ring',
    seahelm: 'Ship’s wheel',
    seascope: 'Telescope',
    seaplaque: 'Emblem',
    seaglass: 'Dome glass',
    seaarch: 'Dome doorway',
    seacap: 'Dome top',
    seacrown: 'Dome cap',
    sealight: 'Lookout lamp',
    seavane: 'Brass fish',
    seabrain: 'Brain coral',
    seafan: 'Sea fan',
    seatube: 'Tube sponge',
    seaantler: 'Antler coral',
    seanem: 'Anemone',
    seaclam: 'Giant clam',
    seafish: 'Fish on a stand',
    seajelly: 'Jellyfish on a stand',
    searunner: 'Sleigh runner',
    seasledbed: 'Sleigh floor',
    seasledside: 'Sleigh side',
    seasledback: 'Sleigh back',
    seasledseat: 'Sleigh seat',
    seadune: 'Heap of sand',
    seachest: 'Old chest',
    sealid: 'Chest lid',
    seaanchor: 'Anchor',
    seaskid: 'Skid',
    seabelly: 'Lower hull',
    seaflank: 'Upper hull',
    seastern: 'Engine deck',
    seanose: 'Nose window',
    seatail: 'Tail cone',
    seaduct: 'Propeller ring',
    seaprop: 'Propeller',
    seafin: 'Fin',
    searim: 'Cockpit rim',
    seadash: 'Dashboard',
    seabub: 'Glass bubble',
    seahead: 'Headlamp',
    seatoot: 'Bubble horn',
    seaeye: 'Side window',
    seaperch: 'Squid’s rock',
    seaface: 'Squid head',
    seaball: 'Eye',
    seacollar: 'Collar',
    seamantle: 'Mantle',
    seaflap: 'Squid fin',
    seaarm: 'Arm',
    seafeeler: 'Feeler',
    seabow: 'Bow tie'
  },
  bags() {
    const F = 0.4,
      W = SEAW,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r3 = v => Math.round(v * 1000) / 1000,
      spin = (x, z, r) =>
        [
          [x, z],
          [z, -x],
          [-x, -z],
          [-z, x]
        ][r].map(r3);
    const fig = (who, x, z, y = F) => {
      const c = {
        seapenny: ['teal', 'skin', 'red'],
        seadunk: ['navy', 'skin2', 'white'],
        seabrine: ['white', 'skin', 'lime'],
        seanori: ['seaCor1', 'skin2', 'steel'],
        seawick: ['gold', 'skin', 'gold'],
        searipple: ['seaCor3', 'skin2', 'seaCor4'],
        seaclonk: ['seaWood', 'skin', 'seaBrass']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // one storey of the lab, 16 by 16: corners, a low wall, and portholes on top
    const Z = [-14, -10, -6],
      X = [-4, 0, 4],
      corners = (y, c) =>
        [
          [-7, -17],
          [7, -17],
          [-7, -3],
          [7, -3]
        ].map(([x, z]) => ['pil', [], c, x, y, z]);
    const back = (t, a, c, y) => X.map(x => [t, a, c, x, y, -17.5]),
      sides = (t, a, c, y) => both(s => Z.map(z => [t, a, c, s * 7.5, y, z, 1])).flat();
    const slab = (y, t = 'flat') => [-14, -6].flatMap(z => [-4, 4].map(x => [t, t === 'flat' ? [8, 8] : [], 'seaPath', x, y, z])),
      trim = (y, c) => [
        ...both(s => [-4, 4].map(x => ['trim', [8], c, x, y, s < 0 ? -18 : -2, s < 0 ? 2 : 0])).flat(),
        ...both(s => [-14, -6].map(z => ['trim', [8], c, s * 8, y, z, s < 0 ? 3 : 1])).flat()
      ];
    const ring = (x, z, f) =>
        row(4, r => {
          const [a, b] = spin(x, z, r);
          return f(a, r3(b - 10), r);
        }),
      D = 5.45,
      Q = r3(D * Math.SQRT1_2); // the dome: eight flat sides round (0, -10)
    const hull = (t, a, c, y, z, x = 0, g = 3) => [t, a, c, r3(W.sx + x), y, r3(W.sz + z), 0, g];
    return [
      {
        name: 'the sea floor',
        steps: [
          {
            say: 'Four base slabs of sea floor. Sand, then more sand.',
            parts: [-8, 8].flatMap(x => [-10, 10].map(z => ['base', [16, 20], 'seaSand', x, 0, z]))
          },
          {
            say: 'The path to the lab. Five tiles, in the colour of shallow water.',
            parts: row(5, i => ['tile', [4, 4], i % 2 ? 'seaPath' : 'seaBlue', 0, F, 16 - i * 4])
          },
          { say: 'One tile sideways, for people who came by submarine.', parts: [['tile', [3, 4], 'seaPath', 3.5, F, 8]] },
          {
            say: 'Rocks. They were here first, so we are going round them.',
            parts: [
              [-14.4, 1.4, 'seaRock'],
              [14.4, -16.2, 'grey'],
              [-14.4, 18, 'seaRock']
            ].map(([x, z, c]) => ['rock', [], c, x, F, z])
          },
          {
            say: 'Tall kelp along the back. It grows half a metre a day. Stand clear.',
            parts: [
              [-14.6, -18.4],
              [-9.6, -18.8],
              [10, -18.6],
              [12.4, -17.2]
            ].map(([x, z], i) => ['seakelp', [2], i % 2 ? 'seaKelp2' : 'seaKelp', x, F, z])
          },
          {
            say: 'Shorter kelp at the front, so you can see who is waving.',
            parts: [
              [-7, 17.8],
              [-9.2, 18.8],
              [-15, 5.4]
            ].map(([x, z], i) => ['seakelp', [1], i % 2 ? 'seaKelp' : 'seaKelp2', x, F, z])
          },
          {
            say: 'Six little lights along the path. They are mushrooms. They are also lights.',
            parts: [16, 12, 1.6].flatMap(z => both(s => ['seamush', [], 'glow', s * 2.7, F, z]))
          },
          {
            say: 'Two starfish. They have no brain and are never late.',
            parts: [
              ['seastar', [], 'seaCor1', -5.6, F, 15.4],
              ['seastar', [], 'seaCor2', -13.4, F, 14.6]
            ]
          },
          {
            say: 'Five shells. Hold one to your ear. That is not the sea. That is Ripple’s mother.',
            parts: [
              [-4.6, 17.8, 'seaCor4'],
              [-9, -0.8, 'white'],
              [3.4, 13.8, 'seaCor2'],
              [-12.6, 3.4, 'seaCor4'],
              [8.4, -19, 'seaCor2']
            ].map(([x, z, c]) => ['seawhelk', [], c, x, F, z])
          },
          {
            say: 'Penny Drop, treasure hunter. Has found almost everything except the treasure.',
            parts: fig('seapenny', -4.8, 12.4)
          }
        ]
      },
      {
        name: 'the dock',
        steps: [
          {
            say: 'Six plates for the dock. The odd size is on purpose.',
            parts: [5, 9, 13].flatMap(z => [7.5, 12.5].map(x => ['flat', [5, 4], 'slate', x, F, z]))
          },
          {
            say: 'Two cradle plates. The submarine sits on these when it is tired.',
            parts: [7, 11].map(z => ['flat', [4, 2], 'red', 10, 0.8, z])
          },
          {
            say: 'Four bollards. You tie things to them. Mostly we lean.',
            parts: [3.7, 14.3].flatMap(z => [5.7, 14.3].map(x => ['seabollard', [], 'white', x, 0.8, z]))
          },
          {
            say: 'Three railings, on the sea side. It is all sea side.',
            parts: [5, 9, 13].map(z => ['rail', [4], 'white', 14.84, 0.8, z, 1])
          },
          {
            say: 'Two lure lamps. A deep-sea fish had the idea first, and it has been very nice about it.',
            parts: [
              ['sealamp', [], 'navy', 15.2, F, 1.4],
              ['sealamp', [], 'navy', 15.2, F, 16.6]
            ]
          },
          { say: 'The dock bell. Ring it and the submarine comes home.', parts: [['seabell', [], 'seaBrass', 5.4, F, 17.2]] },
          {
            say: 'Two crates and a barrel. Dry biscuits. They are the only dry thing here.',
            parts: [
              ['crate', [], 'brown', 11.6, F, 18.4],
              ['crate', [], 'brown', 13.4, F, 18.5],
              ['barrel', [], 'seaWood', 12.5, 1.7, 18.4]
            ]
          },
          { say: 'Captain Dunk. Has sailed the seven seas, underneath.', parts: fig('seadunk', 8.4, 17.4) }
        ]
      },
      {
        name: 'the wet lab',
        steps: [
          {
            say: 'Four big plates. The lab stands on these, one step above the sand.',
            parts: [-14, -6].flatMap(z => [-4, 4].map(x => ['seaslab', [], 'steel', x, F, z]))
          },
          {
            say: 'Floor tiles, two rows. They are meant to be wet.',
            parts: [0, 1].flatMap(j => X.map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'seaWall' : 'seaBlue', x, 0.8, Z[j]]))
          },
          {
            say: 'Last row, up to the hatch.',
            parts: X.map((x, i) => ['tile', [4, 4], i % 2 ? 'seaWall' : 'seaBlue', x, 0.8, Z[2]])
          },
          { say: 'A fish tank. Under the sea. The fish asked for it.', parts: [['seatank', [], 'seaDeep', 0.6, 1.2, -15.9]] },
          {
            say: 'A bench with a microscope, and a desk with a sonar. One is for small things and one is for far things.',
            parts: [
              ['seabench', [], 'white', -6.2, 1.2, -5.9, 1],
              ['seasonar', [], 'seaDeep', 5.8, 1.2, -8, 3]
            ]
          },
          {
            say: 'The lift, a stool, and three shelves of labelled mud.',
            parts: [
              ['liftpad', [], 'gold', -2.6, 1.2, -12.6],
              ['stool', [], 'red', 3.3, 1.2, -6.8],
              ['seashelf', [], 'seaWood', -6.5, 1.2, -14.5, 1]
            ]
          },
          { say: 'Dr. Brine, plankton. Knows eleven thousand of them by name.', parts: fig('seabrine', -1.4, -8.6, 1.2) }
        ]
      },
      {
        name: 'the lower walls',
        steps: [
          { say: 'Four corner posts. The whole lab hangs its hat on these.', parts: corners(0.8, 'seaDeep') },
          { say: 'Low wall along the back.', parts: back('brick', [4, 1], 'seaBlue', 0.8) },
          { say: 'And down both sides. Quarter turns for these.', parts: sides('brick', [4, 1], 'seaBlue', 0.8) },
          { say: 'Portholes across the back. Each ring is one part, bolts and all.', parts: back('seaport', [], 'seaWall', 2) },
          { say: 'Six more for the sides, turned the same way as the wall below.', parts: sides('seaport', [], 'seaWall', 2) },
          {
            say: 'The front: a low wall and a porthole on each side of the hatch.',
            parts: both(s => [
              ['brick', [4, 1], 'seaBlue', s * 4, 0.8, -2.5, 0, s < 0 ? 1 : 2],
              ['seaport', [], 'seaWall', s * 4, 2, -2.5, 0, s < 0 ? 1 : 2]
            ]).flat()
          },
          {
            say: 'The hatch, in two halves, with a beam over it. It opens for anybody who walks up. That is the airlock. It is a very trusting airlock.',
            parts: [
              ...both(s => ['seadoor', [s], 'red', s, 0.8, -2.5, 0, s < 0 ? 1 : 2]),
              ...both(s => ['flat', [2, 1], 'gold', s, 5.2, -2.5, 0, s < 0 ? 1 : 2])
            ]
          },
          {
            say: 'Two air pipes up the back corners, and a rack of air bottles for guests with lungs.',
            parts: [...both(s => ['seapipe', [], 'seaBrass', s * 6.9, F, -18.45]), ['seabottle', [], 'red', 8.6, F, -4.4]]
          }
        ]
      },
      {
        name: 'the living quarters',
        steps: [
          { say: 'The first floor. Four plates.', parts: slab(5.6, 'seaslab') },
          {
            say: 'Brass trim, all the way round. It covers the joint and keeps the barnacles off.',
            parts: trim(5.6, 'seaBrass')
          },
          {
            say: 'Nine carpet tiles. Soft, warm, and nearly dry.',
            parts: [0, 1, 2].flatMap(j => X.map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'seaCream' : 'seaCor2', x, 6, Z[j]]))
          },
          {
            say: 'Bunks. Lower one first, or it gets complicated.',
            parts: [
              ['seabunk', [0], 'seaWood', 3.2, 6.4, -15.9],
              ['seabunk', [1], 'seaWood', 3.2, 8, -15.9]
            ]
          },
          {
            say: 'A stove with soup on it, and a cocoa machine. This is the most important wall in the ocean.',
            parts: [
              ['seastove', [], 'black', -6.2, 6.4, -7.35, 1],
              ['seacocoa', [], 'red', -6.3, 6.4, -5.1, 1]
            ]
          },
          {
            say: 'A table and two stools. The soup slides, so eat quickly.',
            parts: [
              ['table', [], 'seaWood', 1.2, 6.4, -6.4],
              ['stool', [], 'teal', -1.2, 6.4, -6.4],
              ['stool', [], 'teal', 3.5, 6.4, -6.4]
            ]
          },
          {
            say: 'A periscope and the lift. The periscope goes up to the lookout and looks at the lift.',
            parts: [
              ['seaperi', [], 'steel', 5, 6.4, -9.6],
              ['liftpad', [], 'gold', -2.6, 6.4, -12.6]
            ]
          },
          {
            say: 'Two pot plants. They think it has been raining for years.',
            parts: [
              ['plant', [], 'green', 5.2, 6.4, -5.2],
              ['plant', [], 'green', -0.1, 6.4, -15.9]
            ]
          },
          { say: 'Nana Nori, cook. Her hat is also her best pot.', parts: fig('seanori', -2.4, -8.4, 6.4) }
        ]
      },
      {
        name: 'the upper walls',
        steps: [
          { say: 'Corners again. Same part, higher up.', parts: corners(6, 'seaDeep') },
          { say: 'Low wall along the back.', parts: back('brick', [4, 1], 'seaBlue', 6) },
          { say: 'Low walls down the sides.', parts: sides('brick', [4, 1], 'seaBlue', 6) },
          { say: 'Three more portholes at the back. You know how these go.', parts: back('seaport', [], 'seaWall', 7.2) },
          { say: 'And six down the sides.', parts: sides('seaport', [], 'seaWall', 7.2) },
          {
            say: 'The front is in wide bays. Two portholes each, so nobody has to share.',
            parts: both(s => [
              ['brick', [6, 1], 'seaBlue', s * 3, 6, -2.5, 0, s < 0 ? 1 : 2],
              ['seabay', [], 'seaWall', s * 3, 7.2, -2.5, 0, s < 0 ? 1 : 2]
            ]).flat()
          }
        ]
      },
      {
        name: 'the lookout deck',
        steps: [
          { say: 'The top floor. Mind the edge, or do not. You float.', parts: slab(10.8) },
          { say: 'Trim. Brass again, because it matched so nicely.', parts: trim(10.8, 'seaBrass') },
          { say: 'The emblem goes over the front: our star, on a wave.', parts: [['seaplaque', [], 'seaDeep', 0, 10.7, -1.63]] },
          {
            say: 'Railings along the back and the front. The gap at the front is for jumping off.',
            parts: [
              ...X.map(x => ['rail', [4], 'seaWall', x, 11.2, -17.7, 2]),
              ...both(s => ['rail', [4], 'seaWall', s * 4, 11.2, -2.3])
            ]
          },
          {
            say: 'Railings down both sides.',
            parts: both(s => Z.map(z => ['rail', [4], 'seaWall', s * 7.7, 11.2, z, s < 0 ? 3 : 1])).flat()
          },
          {
            say: 'A ring for the dome, in quarters. Same part, four turns.',
            parts: ring(3.75, 3.75, (x, z, r) => ['seadring', [], r % 2 ? 'seaDeep' : 'seaBlue', x, 11.2, z, r])
          },
          {
            say: 'A ship’s wheel, a telescope and the last lift. The wheel is not connected to anything. Please do not tell Old Wick.',
            parts: [
              ['seahelm', [], 'seaWood', 2.4, 11.2, -7.4],
              ['seascope', [], 'seaBrass', 2.6, 11.2, -12.4],
              ['liftpad', [], 'gold', -2.6, 11.2, -12.6]
            ]
          },
          { say: 'Old Wick, lamp keeper. Mops the sea every morning.', parts: fig('seawick', -2.9, -8.2, 11.2) }
        ]
      },
      {
        name: 'the glass dome',
        steps: [
          {
            say: 'Three sides of glass, straight on to the ring.',
            parts: ring(0, D, (x, z, r) => ['seaglass', [0], 'seaBrass', x, 11.6, z, r]).slice(1)
          },
          { say: 'The front side has a doorway in it.', parts: [['seaarch', [], 'seaBrass', 0, 11.6, r3(D - 10)]] },
          {
            say: 'Four more for the slanting corners. Eight sides now, and every one of them leans on its neighbours.',
            parts: ring(Q, Q, (x, z, r) => ['seaglass', [1], 'seaBrass', x, 11.6, z, r])
          },
          {
            say: 'The top of the dome, in quarters. Pressure pushes in from every side at once, and a dome does not mind.',
            parts: ring(1.1, 2.7, (x, z, r) => ['seacap', [], 'seaBrass', x, 14.8, z, r])
          },
          {
            say: 'A cap to close it, then the lamp, then a brass fish that turns with the tide.',
            parts: [
              ['seacrown', [], 'seaDeep', 0, 17.3, -10],
              ['sealight', [], 'glow', 0, 17.8, -10],
              ['seavane', [], 'seaBrass', 0, 19.3, -10]
            ]
          }
        ]
      },
      {
        name: 'the coral garden',
        steps: [
          {
            say: 'Two brain corals. They are not thinking. They just look like it.',
            parts: [
              ['seabrain', [], 'seaCor2', 11.2, F, -13.6],
              ['seabrain', [], 'seaCor4', 14, F, -4.4]
            ]
          },
          {
            say: 'Three sea fans. They stand sideways to the water and wait for lunch to drift in.',
            parts: [
              ['seafan', [], 'seaCor3', 14.2, F, -12.2, 1],
              ['seafan', [], 'seaCor1', 10.2, F, -7.2],
              ['seafan', [], 'seaCor3', 14.4, F, -0.8, 1]
            ]
          },
          {
            say: 'Tube sponges. Water goes in at the side and out at the top, like a very slow kettle.',
            parts: [
              ['seatube', [], 'seaCor2', 14.4, F, -8.6],
              ['seatube', [], 'seaCor3', 9.8, F, -16],
              ['seatube', [], 'seaCor1', 11.8, F, -0.4]
            ]
          },
          {
            say: 'Antler coral. No reindeer were involved. I asked all of them.',
            parts: [
              ['seaantler', [], 'seaCor1', 12.4, F, -15.4],
              ['seaantler', [], 'white', 11.4, F, -4]
            ]
          },
          {
            say: 'Three anemones. They sting a bit, but only fish, and only rude ones.',
            parts: [
              ['seanem', [], 'seaCor4', 9.4, F, -11.2],
              ['seanem', [], 'teal', 14.8, F, -14],
              ['seanem', [], 'seaCor4', 9.6, F, 1]
            ]
          },
          {
            say: 'A giant clam with a pearl in it. It is not for sale. It is its only pearl.',
            parts: [['seaclam', [], 'seaCor3', 12.6, F, -7.4]]
          },
          {
            say: 'Four fish and two jellyfish, on stands. In play mode they get the day off and swim.',
            parts: [
              ...[
                [9.2, -9.2, 'seaCor2'],
                [13.6, -2.6, 'seaBlue'],
                [9.4, -13.8, 'red'],
                [15.2, -6.4, 'gold']
              ].map(([x, z, c]) => ['seafish', [], c, x, F, z]),
              ['seajelly', [], 'seaCor4', 13.4, F, -9.9],
              ['seajelly', [], 'glass', 9.2, F, -2]
            ]
          },
          { say: 'Ripple, gardener and merperson. Commutes.', parts: fig('searipple', 11.4, -11.3) }
        ]
      },
      {
        name: 'the old sleigh',
        steps: [
          {
            say: 'Two runners, with a good curl. Even at the bottom of the sea you can tell quality.',
            parts: both(s => ['searunner', [], 'seaBrass', -12.2 + s * 1.05, F, -9])
          },
          {
            say: 'The floor, then the two sides.',
            parts: [
              ['seasledbed', [], 'seaWood', -12.2, 1.6, -9],
              ...both(s => ['seasledside', [s], 'red', -12.2 + s * 1.3, 1.95, -9])
            ]
          },
          {
            say: 'The back, the seat, and a bag of something that used to be biscuits.',
            parts: [
              ['seasledback', [], 'red', -12.2, 1.95, -11.3],
              ['seasledseat', [], 'seaWood2', -12.2, 1.95, -10.2],
              ['barrel', [], 'seaWood', -12.2, 2.91, -10.3]
            ]
          },
          {
            say: 'Two heaps of sand against the side. The sea does its own tidying.',
            parts: [
              ['seadune', [], 'seaSand', -14.7, F, -10.6],
              ['seadune', [], 'seaSand', -9.6, F, -6.6]
            ]
          },
          {
            say: 'An anchor. The sleigh did not have one. That was the problem.',
            parts: [['seaanchor', [], 'slate', -14.2, F, -4.2]]
          },
          {
            say: 'An old chest, its lid, and some coins that did not wait to be found.',
            parts: [
              ['seachest', [], 'seaWood', W.lidx, F, W.lidz],
              ['sealid', [], 'seaWood', W.lidx, 1.7, W.lidz],
              ['pile', [], 'gold', -15, F, -14.6],
              ['pile', [], 'gold', -9.3, F, -13.4]
            ]
          },
          { say: 'Clonk, deep-sea diver. Hears everything twice.', parts: fig('seaclonk', -11.2, -3.2) }
        ]
      },
      {
        name: 'the hull',
        steps: [
          {
            say: 'Two skids first. She has to sit on something while we work.',
            parts: both(s => hull('seaskid', [], 'slate', 1.2, 0, s * 1.2))
          },
          {
            say: 'The lower hull, in two halves. Round, so the water has nothing to lean on.',
            parts: [-1, 1].map(s => hull('seabelly', [], 'seaCream', 1.7, s))
          },
          {
            say: 'Upper hull, left and right. The gap in the middle is where you sit.',
            parts: both(s => hull('seaflank', [s], 'seaMar', 3.7, 0.7))
          },
          {
            say: 'The engine deck, behind the seat. It runs on cocoa and good intentions.',
            parts: [hull('seastern', [], 'seaMar', 3.7, -1.3)]
          },
          {
            say: 'The nose, with a big round window, and the tail.',
            parts: [hull('seanose', [], 'seaMar', 1.7, 2), hull('seatail', [], 'seaMar', 1.7, -2)]
          }
        ]
      },
      {
        name: 'the Marmalade',
        steps: [
          {
            say: 'A ring for the propeller, then the propeller. The ring is so that fish keep all their corners.',
            parts: [hull('seaduct', [], 'seaCream', 2.3, -4.45), hull('seaprop', [], 'seaBrass', 2.55, -4.45, 0, 4)]
          },
          {
            say: 'Three fins. One on top so she goes straight, two at the sides so she stays level.',
            parts: [hull('seafin', [0], 'red', 4.75, -3.1), ...both(s => hull('seafin', [s], 'red', 3.6, -3.1, s * 1.15))]
          },
          {
            say: 'A dashboard with a wheel, and a rim round the seat.',
            parts: [hull('seadash', [], 'seaDeep', 3.7, 1.3), hull('searim', [], 'seaBrass', 5.46, 0.6)]
          },
          {
            say: 'Side windows and two headlamps. One lamp is for looking and one is for being seen.',
            parts: [
              ...both(s => hull('seaeye', [s], 'seaBrass', 3.35, 0.7, s * 1.94)),
              ...both(s => hull('seahead', [], 'seaBrass', 5, 1.5, s * 1.5))
            ]
          },
          {
            say: 'The bubble horn, on the engine deck. Press it for a toot and a lot of bubbles.',
            parts: [hull('seatoot', [], 'seaBrass', 5.7, -1.3)]
          },
          {
            say: 'The glass bubble. The glass is so clean that all you can see is the brass. I am told that is the point.',
            parts: [hull('seabub', [], 'seaBrass', 5.66, 0.6)]
          }
        ]
      },
      {
        name: 'Blot',
        steps: [
          { say: 'A good rock to sit on.', parts: [['seaperch', [], 'seaRock', W.qx, F, W.qz]] },
          {
            say: 'The head goes at the bottom. Squid are built in a different order from us.',
            parts: [['seaface', [], 'seaInk', W.qx, 2, W.qz, 0, 5]]
          },
          {
            say: 'Two eyes. A squid has the biggest eyes in the sea, and he is looking at you.',
            parts: both(s => ['seaball', [s], 'white', r3(W.qx + s * 1.09), 2.3, r3(W.qz + 1.25), 0, 5])
          },
          { say: 'Four arms, every quarter turn.', parts: row(4, r => ['seaarm', [0], 'seaInk', W.qx, F, W.qz, r, 6]) },
          {
            say: 'Four more in between. That is eight. Shaking hands takes all morning.',
            parts: row(4, r => ['seaarm', [1], 'seaInk2', W.qx, F, W.qz, r, 6])
          },
          {
            say: 'A collar, then the body in two parts.',
            parts: [
              ['seacollar', [], 'seaInk2', W.qx, 3.7, W.qz, 0, 5],
              ['seamantle', [0], 'seaInk', W.qx, 4.3, W.qz, 0, 5],
              ['seamantle', [1], 'seaInk', W.qx, 6.4, W.qz, 0, 5]
            ]
          },
          {
            say: 'Fins near the top. He flaps them when he is pleased.',
            parts: both(s => ['seaflap', [s], 'seaInk2', r3(W.qx + s * 1.0), 6.7, W.qz, 0, 5])
          },
          {
            say: 'Two long feelers, a bow tie, and that is everybody. Now find the button that lets you dive.',
            parts: [
              ...both(s => ['seafeeler', [s], 'seaInk', W.qx, F, W.qz, 0, 7]),
              ['seabow', [], 'red', W.qx, 3.62, r3(W.qz + 1.72), 0, 5]
            ]
          }
        ]
      }
    ];
  }
};
