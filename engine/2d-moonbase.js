/* ============================================================
   MOON BASE. A glass dome, a greenhouse, a rocket on its pad and a rover, drawn here.
   The dome is a ring of twelve sides at (-5, -8). Side 0 faces the front and holds the airlock.
   Groups: 1 left front of the dome, 2 right front, 3 rover, 4 its dish, 5 its arm, 6 its flag, 7 rocket
   ============================================================ */
Object.assign(COL, {
  moondust: '#b4bac9',
  moonrock: '#858ca0',
  moondark: '#565d73',
  moonlilac: '#b79df2',
  moonplum: '#7a5cc4',
  mint: '#8df0c4',
  solar: '#1d3a8f'
});
const moonDome = {
  x: -5,
  z: -8,
  wall: 9.7,
  tiers: [
    [9.7, 8.4, 4.4],
    [8.4, 5.5, 3.1],
    [5.5, 2, 1.6]
  ]
}; // each row of glass: how far out at the bottom, at the top, how tall
SETS.moonbase = (() => {
  const DX = moonDome.x,
    DZ = moonDome.z,
    W = moonDome.wall,
    RX = 4.2,
    RZ = 15,
    PX = 10.6,
    PZ = -12.4,
    GX = -11.5,
    GZ = 16; // dome, rover, rocket, greenhouse
  return {
    id: 'moonbase',
    name: 'Moon Base Marshmallow',
    short: 'moon base',
    sheet: 'Drawing 0384, revision 11',
    figs: {
      moontock: 'Captain Tock',
      moonsprout: 'Sprout',
      moonbolt: 'Nell Bolt',
      moondusk: 'Prof. Dusk',
      moonbeep: 'Beep',
      moonwobble: 'Wobble',
      moonrind: 'Inspector Rind'
    },
    items: {
      hat: {
        moontock: 'Space helmet',
        moonsprout: 'Flowerpot',
        moonbolt: 'Headlamp helmet',
        moondusk: 'Starry nightcap',
        moonbeep: 'Radio dish',
        moonwobble: 'Borrowed fishbowl',
        moonrind: 'Bowler hat'
      },
      gear: {
        moontock: 'Enormous watch',
        moonsprout: 'Watering can',
        moonbolt: 'Spare wheel',
        moondusk: 'Pocket telescope',
        moonbeep: 'Battery',
        moonwobble: 'Glowing pebble',
        moonrind: 'Cheese sample'
      }
    },
    blurb: 'A glass dome, a rocket, a rover and one neighbour.',
    ending:
      'You have built the quietest town there is, {name}. The dome is open, the rocket is up, and I can see your lights from here.',
    box: ['#0a0f2e', '#434a8c', '#e9edff'],
    notes: [
      'A 32 by 44 stud piece of moon. The craters were extra.',
      'Pad, gantry and tanks. The gantry has a lift, because rockets are tall and ladders are long.',
      'A twelve-sided floor laid in squares. The gaps at the edge are for your broom.',
      'Two bunks, one cocoa machine. On the moon a cup pours at one sixth of the speed.',
      'Solid panels below, windows above, one orange stripe all round. Twelve sides, eleven panels. The twelfth is the door.',
      'Two sets of doors with a small room between them. One set keeps the air in. The other keeps the first set company.',
      'Lower glass, thirteen panes. Triangles inside every frame, because a triangle cannot lean.',
      'Two more rows, each one leaning further in. The top ring holds them all apart.',
      'Five bays, no soil from here. The carrots flew in first class.',
      'Solar panels, a dish, and a cave that turned out to be somebody’s house.',
      'Engine, fins and the first stage. The pointy end goes on later. Do not skip ahead.',
      'Upper stage and nose cone. From here on it is a rocket, legally.',
      'Six wheels, one dish, one arm. It has a horn. In a vacuum, that is a matter of faith.'
    ],
    bagDone: [
      'Surface is down. Your footprints will last a few million years, so walk nicely.',
      'Pad is level and the lift works. I went up twice to be sure. Then once more.',
      'Mission control is on. The big red ball is a stick for steering. Nobody knows what it steers.',
      'Beds made, cocoa on. That is most of a space programme.',
      'Eleven walls and a gap. The gap is the good part.',
      'Airlock done. It goes hiss. We tested the hiss for a week.',
      'Lower dome is up. Please do not lean a ladder on it. Or a person.',
      'Dome closed. It holds air, warmth and one very pleased captain.',
      'Greenhouse planted. The sunflowers are confused about which way to look.',
      'Power is on, and you have met the neighbour. He says the rent is fine.',
      'First stage standing. It is allowed to look unfinished. It is.',
      'That is a whole rocket. One bag left, and that one has wheels.'
    ],
    print: {
      stuff: ['moon grey', 'dome white', 'signal orange'],
      top: 'The nose cone prints last. It has the best view of the queue.'
    },
    view: {
      mid: [0, 8.4, 2.5],
      r: 26,
      low: 9,
      ks: 0.62,
      plan: [0, 5.6, 1.4],
      planR: 17.6,
      planX: 26,
      box: [0.4, 5.7, 1],
      boxR: 14.8,
      boxEl: 0.34,
      end: [0, 10, 2],
      endR: 26.5,
      free: [0, 7.4, 3],
      freeR: 25,
      inside: [2, 3, 8],
      pageZ: 2,
      printTop: 15.4,
      heart: DZ,
      turn: 0.6,
      w: 32,
      front: 25.5,
      high: 21.6,
      highAt: [PX, PZ],
      tall: '17 bricks',
      shadow: [56, 76, 3, 0.27, 0.29],
      reach: [36, -32, 40]
    },
    words: {
      open: ['Open dome', 'Close dome'],
      cap: ['Launch', 'Land'],
      beast: 'Rover',
      start: [1, 0, 1],
      openSnd: 'moonair',
      beastSnd: 'moonhorn',
      poke: 'Honk'
    },
    fly: p =>
      p.t === 'base'
        ? [p.x * 0.2, -4, (p.z - 3) * 0.2]
        : p.g >= 3 && p.g <= 6
          ? [(p.x - RX) * 0.8 + 3, (p.y - 1) * 0.8 + 1, (p.z - RZ) * 0.5 + 8]
          : p.x > 5 && p.z < -7
            ? [(p.x - PX) * 1.2 + 5, p.y * 0.8, (p.z - PZ) * 0.9 - 3]
            : [(p.x - DX) * 0.7 - 2, p.y * 0.9 + (p.bag === 2 || p.bag === 3 ? 2 : 0), (p.z - DZ) * 0.5],
    // the front of the dome swings like two doors, hinged at the fifth pair of corners
    moves(G, o) {
      const q = W * Math.tan(Math.PI / 12);
      G[1].copy(pivot(DX - W, 0, DZ + q, 0, -1.3 * o.open, 0));
      G[2].copy(pivot(DX + W, 0, DZ + q, 0, 1.3 * o.open, 0));
      const w = o.wake,
        b = M4()
          .makeTranslation(0, w * 0.03 * Math.sin(NOW * 9) + o.hit * 1.1, 0)
          .multiply(pivot(RX, 0.4, RZ + 1.8, -o.hit * 0.16, 0, 0));
      G[3].copy(b);
      G[4].copy(b).multiply(pivot(RX, 0, RZ + 0.1, 0, w * 1.3 * Math.sin(NOW * 0.6), 0));
      G[5]
        .copy(b)
        .multiply(pivot(RX, 2.3, RZ + 5, w * 0.22 * Math.sin(NOW * 1.3) - o.hit * 0.5, w * 0.5 * Math.sin(NOW * 0.8), 0));
      G[6]
        .copy(b)
        .multiply(pivot(RX - 1.1, 2.2, RZ - 1.7, w * 0.05 * Math.sin(NOW * 5) - o.hit * 0.3, 0, w * 0.06 * Math.sin(NOW * 4.1)));
      G[7]
        .copy(M4().makeTranslation(0.12 * o.cap * Math.sin(NOW * 2.3), o.cap * (6.5 + 0.3 * Math.sin(NOW * 1.4)), 0))
        .multiply(pivot(PX, 0, PZ, 0, o.cap * 0.35 * Math.sin(NOW * 0.5), 0));
    },
    // the rover: where it stands is the middle of its back axle
    beast: {
      groups: [3, 4, 5, 6],
      at: [RX, 0.4, RZ],
      r: 6.2,
      name: 'The rover',
      part: 'the rover',
      bite: 'Honk. In a vacuum nobody hears it, but it is still rude.',
      feet: [
        [-2, -1],
        [2, -1],
        [-2, 4.6],
        [2, 4.6],
        [0, 1.8]
      ],
      legs: ['moonwheel'],
      wheels: 1,
      solid: [
        [0, 1.85, 2.5, 3.95, 1.75],
        [0, -1, 1.5, 0.7, 3.05]
      ],
      seat: [0, 1.75, 2.7],
      range: [-14, 27, 16, 62],
      drive: 'You have the rover. Your left thumb steers. There is no traffic, so please use the horn sparingly.',
      tip: 'The rover drives itself about. Climb on from any side and it is yours.'
    },
    fall: 12, // how hard the moon pulls. Everywhere else it is 30
    lever: { at: [-1, 0.4, 10.6], say: ['Open', 'Close'] },
    gate: { types: ['moondoor'], at: [DX, DZ + 11.6, 0.4], r: 5.6, drop: 4.2 },
    lifts: [
      [PX, 0.7, -17.3],
      [PX, 9.1, -17.3],
      [PX, 17.5, -17.3]
    ],
    clues: {
      2: 'The cog against the back wall of the dome: there is no door back there. Go round to the front and walk in through the airlock.'
    },
    cogs: [
      [8.7, 1.9, 22],
      [-5, 2, 3.4],
      [-8.6, 2.6, -14.2],
      [GX, 2.6, 13],
      [12.9, 2.2, 11.6],
      [PX, 10.7, -17.3],
      [PX, 19.1, -17.3],
      [-3.4, 16.1, -8],
      [-14.9, 1.9, -14.6],
      [GX, 7.8, 16],
      [13, 2.1, 18.9],
      [8, 2.2, -9.8]
    ],
    chat: {
      moontock: [
        'It is always exactly on time o’clock up here. I set the clock myself.',
        'One day here lasts about twenty-nine and a half days back home. I have had lunch eleven times since breakfast.',
        'I planted the flag. There is no wind, so it has a stick along the top. Every explorer needs a good stick.'
      ],
      moonsprout: [
        'Plants grow up because of light, not because of up. I had to explain that to the carrots.',
        'Do not step on the lettuce. The lettuce is the crew’s favourite. Nobody has told the tomatoes.',
        'The pumpkin weighs one sixth of what it should. It still thinks it is important.'
      ],
      moonbolt: [
        'The wheels are metal mesh in my book. Rubber gets terribly brittle in the cold.',
        'I fixed the squeak. Then I remembered there is no air, so there was no squeak. Lovely afternoon, though.',
        'Take the rover out. Bring it back with the same number of wheels.'
      ],
      moondusk: [
        'Moonlight is second-hand sunlight. It left the Sun eight minutes ago and bounced off my roof.',
        'The Moon moves away from Earth by about as much as your fingernails grow. I send it a card every year.',
        'With no air to blur them, the stars do not twinkle. I find that very restful.'
      ],
      moonbeep: [
        'Beep. That means hello. Beep. That one meant beep.',
        'I have counted the stars. I lost my place at nine thousand and six. Starting again. One.',
        'My dish hears radio from very far away. Mostly it is static. The static is quite good.'
      ],
      moonwobble: [
        'You built a house next to my house. Good. I had nobody to wave at.',
        'This bowl was in the box marked spare. The fish came with it. We are very happy.',
        'I tried your cocoa. My feet went purple. They were purple before. I am only reporting.'
      ],
      moonrind: [
        'I am here to find out if it is cheese. So far: rock, rock, rock, biscuit, rock.',
        'The craters look like holes in cheese. They are from things falling out of the sky. That is worse, frankly.',
        'I brought my own cheese, to compare. It is getting smaller. The investigation continues.'
      ]
    },
    sky: ['#070a22', '#2b2f6b', 0.35],
    beam: [DX, 16.8, 0, DZ],
    pieceNames: {
      mooncrater: 'Crater',
      moonpad: 'Pad quarter',
      moonring: 'Blast ring',
      padlight: 'Marker light',
      moongantry: 'Gantry section',
      moondeck: 'Gantry deck',
      moonarm: 'Walkway',
      moonlift: 'Lift',
      moontank: 'Fuel tank',
      moonwall: 'Wall panel',
      moonbelt: 'Ring beam',
      moonpane: 'Dome glass',
      moonhub: 'Top ring',
      beacon: 'Beacon',
      moonjamb: 'Door post',
      moonlintel: 'Door beam',
      moondoor: 'Airlock door',
      moonlock: 'Airlock wall',
      moonlid: 'Airlock roof',
      moondesk: 'Mission control',
      moonscreen: 'Big screen',
      chair: 'Chair',
      moonbunk: 'Bunk bed',
      moonquilt: 'Mattress',
      moontripod: 'Tripod',
      moonscope: 'Telescope',
      moonbrew: 'Cocoa machine',
      moonglobe: 'Moon globe',
      table: 'Table',
      stool: 'Stool',
      suit: 'Spare suit',
      plant: 'Pot plant',
      moonside: 'Greenhouse wall',
      moonslant: 'Greenhouse roof',
      moonridge: 'Roof ridge',
      moonend: 'Greenhouse end',
      moonplot: 'Planter',
      mooncrop: 'Crop',
      moonpumpkin: 'Prize pumpkin',
      moonstand: 'Stand',
      moonsolar: 'Solar panel',
      moonbattery: 'Battery box',
      moonmast: 'Mast',
      moondish: 'Dish',
      mooncave: 'Cave rock',
      moonprint: 'Footprints',
      moonglow: 'Crystals',
      postbox: 'Letterbox',
      moonbell: 'Engine',
      moonfire: 'Exhaust flame',
      moonfoot: 'Landing foot',
      moonfin: 'Fin',
      moonhull: 'Hull half',
      moonband: 'Stage ring',
      moonview: 'Porthole',
      moonhatch: 'Hatch',
      moonnose: 'Nose cone',
      moontip: 'Aerial',
      moonwheel: 'Wheel',
      moonaxle: 'Axle',
      moonframe: 'Chassis',
      moonseat: 'Bench seat',
      moonhelm: 'Steering',
      moonroll: 'Roll bar',
      moonmini: 'Rover dish',
      moonlamp: 'Headlamp',
      moonshoulder: 'Arm',
      moonelbow: 'Forearm',
      moonhand: 'Gripper',
      moonwhip: 'Whip aerial',
      flag: 'Flag',
      pole: 'Flagpole',
      reed: 'Reeds'
    },
    bags() {
      const F = 0.4,
        both = f => [f(-1), f(1)],
        row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
        r2 = v => Math.round(v * 100) / 100;
      const fig = (who, x, z, y = F) => {
        const c = {
          moontock: ['white', 'skin2', 'white'],
          moonsprout: ['green', 'skin', 'orange'],
          moonbolt: ['orange', 'skin2', 'gold'],
          moondusk: ['navy', 'skin', 'navy'],
          moonbeep: ['white', 'steel', 'white'],
          moonwobble: ['moonlilac', 'moonlilac', 'teal'],
          moonrind: ['brown', 'skin', 'black']
        }[who];
        return [
          ['figbody', [who], c[0], x, y, z],
          ['fighead', [who], c[1], x, y + 1.6, z],
          ['hat', [who], c[2], x, y + 1.6, z],
          ['gear', [who], 'gold', x, y, z]
        ];
      };
      // a piece on side n of the ring, d studs out from the middle. Every side is one of three shapes and a number of quarter turns
      const at = (t, n, d, y, c, more = [], half = 0) => {
        const r = Math.floor((n + 1) / 3) % 4,
          k = ((n + 1) % 3) - 1,
          a = (n * Math.PI) / 6;
        return [
          t,
          half ? [...more[0], k, ...more[1], half] : [...more[0], k, ...more[1]],
          c,
          r2(DX + Math.sin(a) * d),
          y,
          r2(DZ + Math.cos(a) * d),
          r,
          half ? (half < 0 ? 1 : 2) : n === 1 || n === 2 ? 2 : n > 9 ? 1 : 0
        ];
      };
      const BACK = [3, 4, 5, 6, 7, 8, 9],
        FRONT = [10, 11, 1, 2],
        wall = (L, y, k, c) => L.map(n => at('moonwall', n, W, y, c, [[], [k]]));
      const pane = (L, i, y, c) => L.map(n => at('moonpane', n, moonDome.tiers[i][0], y, c, [[i], []])),
        split = (i, y, c) => both(h => at('moonpane', 0, moonDome.tiers[i][0], y, c, [[i], []], h));
      const g12 = s => (s < 0 ? 1 : 2),
        D = (x, z) => [r2(DX + x), r2(DZ + z)],
        V = (t, a, c, x, y, z, r = 0, g = 3) => [t, a, c, r2(RX + x), r2(F + y), r2(RZ + z), r, g];
      const hull = (y, a, b) => both(s => ['moonhull', [], s < 0 ? a : b, PX, y, PZ, s < 0 ? 3 : 1, 7]);
      return [
        {
          name: 'the landing site',
          steps: [
            {
              say: 'Four slabs of moon. Grey, dusty, and flat to a hundredth of a snowflake.',
              parts: [-8, 8].flatMap(x => [-8, 14].map(z => ['base', [16, 22], 'moondust', x, 0, z]))
            },
            {
              say: 'Craters. Each one is a small disagreement between the moon and a rock.',
              parts: [
                [8.7, 22, 2.2],
                [9.4, 17.8, 1.4],
                [-14, -17, 1.8],
                [3.9, -17.4, 1.2]
              ].map(([x, z, r]) => ['mooncrater', [r], 'moonrock', x, F, z])
            },
            {
              say: 'A path to the front door. Dust gets everywhere, so please wipe all of your feet.',
              parts: row(7, i => ['tile', [4, 2], i % 2 ? 'steel' : 'white', -5, F, 11 + i * 2])
            },
            {
              say: 'Rocks, delivered free, about four billion years ago.',
              parts: [
                [-14.6, 23.8],
                [12, 23.9],
                [15, 6.6],
                [1.1, -17.7]
              ].map(([x, z], i) => ['rock', [], i % 2 ? 'moonrock' : 'moondark', x, F, z])
            },
            {
              say: 'Marker lights along the path. Night lasts two weeks here, so they earn their keep.',
              parts: [13.5, 17.5, 21.5].map((z, i) => ['padlight', [], i % 2 ? 'gold' : 'orange', -2.4, F, z])
            },
            {
              say: 'A flag. No wind up here, so there is a stick along the top. I will not be taking questions.',
              parts: [
                ['pole', [], 'white', 0.4, F, 23.6],
                ['flag', [], 'orange', 0.4, F + 5, 23.6]
              ]
            },
            { say: 'Captain Tock, base commander. Landed four seconds early and apologised.', parts: fig('moontock', 0.2, 21) }
          ]
        },
        {
          name: 'the launch pad',
          steps: [
            {
              say: 'The pad comes in quarters. One part, four turns.',
              parts: [
                [1, 1, 0],
                [1, -1, 1],
                [-1, -1, 2],
                [-1, 1, 3]
              ].map(([a, b, r]) => ['moonpad', [], r % 2 ? 'moondark' : 'slate', PX + a * 2, F, r2(PZ + b * 2), r])
            },
            {
              say: 'A blast ring in the middle, and four lights. The ring points the noise downwards.',
              parts: [
                ['moonring', [], 'steel', PX, F + 0.4, PZ],
                ...[
                  [-3.6, 3.7],
                  [3.6, 3.7],
                  [-3.5, -3.4],
                  [3.5, -3.4]
                ].map(([x, z], i) => ['padlight', [], i % 2 ? 'red' : 'gold', r2(PX + x), F, r2(PZ + z)])
              ]
            },
            {
              say: 'Gantry, first two sections, with a lift inside. The braces are triangles. Triangles do not wobble.',
              parts: [
                ['moonlift', [], 'gold', PX, F, -17.3],
                ['moongantry', [], 'orange', PX, F, -17.3],
                ['moongantry', [], 'orange', PX, F + 4, -17.3]
              ]
            },
            {
              say: 'A deck, a walkway, and the next lift stop. Hold the rail. There is a lot of down.',
              parts: [
                ['moondeck', [], 'steel', PX, 8.4, -17.3],
                ['moonarm', [], 'steel', PX, 8.4, -15.1],
                ['moonlift', [], 'gold', PX, 8.8, -17.3]
              ]
            },
            {
              say: 'Two more sections, on top of the deck.',
              parts: [
                ['moongantry', [], 'orange', PX, 8.8, -17.3],
                ['moongantry', [], 'orange', PX, 12.8, -17.3]
              ]
            },
            {
              say: 'Top deck, top walkway, top stop. The view is mostly black, with one blue dot.',
              parts: [
                ['moondeck', [], 'steel', PX, 16.8, -17.3],
                ['moonarm', [], 'steel', PX, 16.8, -15.1],
                ['moonlift', [], 'gold', PX, 17.2, -17.3]
              ]
            },
            {
              say: 'Two fuel tanks. Round, because a round tank has no corners to burst at.',
              parts: [
                ['moontank', [], 'white', 14.5, F, -17.3],
                ['moontank', [], 'white', 6.8, F, -17.3]
              ]
            },
            { say: 'Nell Bolt, engineer. Has never met a machine she did not want to open.', parts: fig('moonbolt', 8.4, -5.6) }
          ]
        },
        {
          name: 'mission control',
          steps: [
            {
              say: 'Dome floor, back rows. Six big tiles, white and teal.',
              parts: [
                [-2, -6],
                [2, -6],
                [-6, -2],
                [-2, -2],
                [2, -2],
                [6, -2]
              ].map(([x, z], i) => [
                'tile',
                [4, 4],
                ((x + z) / 4) % 2 ? 'white' : 'teal',
                ...[D(x, z)].flatMap(([a, b]) => [a, F, b])
              ])
            },
            {
              say: 'Front rows. Same again, the other way about.',
              parts: [
                [-6, 2],
                [-2, 2],
                [2, 2],
                [6, 2],
                [-2, 6],
                [2, 6]
              ].map(([x, z]) => ['tile', [4, 4], ((x + z) / 4) % 2 ? 'white' : 'teal', DX + x, F, DZ + z])
            },
            {
              say: 'Four small tiles for the corners. It is very nearly round now.',
              parts: [
                [-5, -5],
                [5, -5],
                [-5, 5],
                [5, 5]
              ].map(([x, z]) => ['tile', [2, 2], 'orange', DX + x, F, DZ + z])
            },
            {
              say: 'Mission control. A desk with nine buttons, and a screen showing home.',
              parts: [
                ['moonscreen', [], 'steel', DX, 0.8, DZ - 7.4],
                ['moondesk', [], 'white', DX, 0.8, DZ - 5.4]
              ]
            },
            {
              say: 'Two chairs, facing the screen. That takes a half turn.',
              parts: both(s => ['chair', [], 'orange', DX + s * 1.4, 0.8, DZ - 3.6, 2])
            },
            {
              say: 'Beep, communications. Speaks four hundred languages, all of them beep.',
              parts: fig('moonbeep', DX - 3.4, DZ + 3.8, 0.8)
            }
          ]
        },
        {
          name: 'the living quarters',
          steps: [
            {
              say: 'A bunk bed, then two mattresses. Top bunk goes to whoever floats up first.',
              parts: [
                ['moonbunk', [], 'steel', DX - 6.9, 0.8, DZ],
                ['moonquilt', [], 'red', DX - 6.9, 1.65, DZ],
                ['moonquilt', [], 'blue', DX - 6.9, 3.55, DZ]
              ]
            },
            {
              say: 'The cocoa machine, against the right-hand wall. The most important instrument on the base.',
              parts: [['moonbrew', [], 'red', DX + 7.1, 0.8, DZ - 0.6, 3]]
            },
            {
              say: 'A table and two stools. The goblet is a prize for the tidiest astronaut. It has never been awarded.',
              parts: [
                ['table', [], 'white', DX + 4.6, 0.8, DZ + 3],
                ['stool', [], 'orange', DX + 4.6, 0.8, DZ + 1.3],
                ['stool', [], 'orange', DX + 4.6, 0.8, DZ + 4.7]
              ]
            },
            {
              say: 'The telescope. Tripod first. Without air in the way, it sees twice as much and complains half as often.',
              parts: [
                ['moontripod', [], 'steel', DX + 6, 0.8, DZ - 3.6],
                ['moonscope', [], 'white', DX + 6, 3.2, DZ - 3.6]
              ]
            },
            {
              say: 'Two spare suits, a pot plant and a small moon, for anyone who misses the big one.',
              parts: [
                ['suit', [0], 'white', DX - 5.4, 0.8, DZ - 5.2],
                ['suit', [1], 'orange', DX - 7, 0.8, DZ - 3.5],
                ['plant', [], 'green', DX + 4.9, 0.8, DZ - 5.6],
                ['moonglobe', [], 'moondust', DX - 5.4, 0.8, DZ + 5.3]
              ]
            },
            {
              say: 'Professor Dusk, astronomer. Works nights. It is usually night.',
              parts: fig('moondusk', DX + 4, DZ - 2.6, 0.8)
            }
          ]
        },
        {
          name: 'the ring wall',
          steps: [
            {
              say: 'The wall is a ring of twelve sides. Seven solid panels make the back. Watch the angles.',
              parts: wall(BACK, F, 0, 'white')
            },
            {
              say: 'Four more for the front. These ride on hidden hinges. The gap is for the airlock.',
              parts: wall(FRONT, F, 0, 'white')
            },
            {
              say: 'Windows, round the back. Triple glazed. The third layer is mostly for confidence.',
              parts: wall(BACK, F + 2, 1, 'white')
            },
            { say: 'And four at the front.', parts: wall(FRONT, F + 2, 1, 'white') },
            {
              say: 'A ring beam on top. It squeezes the wall together, like a hoop on a barrel.',
              parts: BACK.map(n => at('moonbelt', n, W, F + 4, 'steel', [[], []]))
            }
          ]
        },
        {
          name: 'the airlock',
          steps: [
            {
              say: 'Inner door posts, and a beam across. Yellow and black means mind your fingers.',
              parts: [
                ...both(s => ['moonjamb', [], 'white', r2(DX + s * 2.25), F, DZ + 9.4, 0, g12(s)]),
                ...both(s => ['moonlintel', [], 'white', r2(DX + s * 1.3), 4, DZ + 9.4, 0, g12(s)])
              ]
            },
            {
              say: 'Inner doors. They slide down into the floor, because sideways was taken.',
              parts: both(s => ['moondoor', [s], 'white', r2(DX + s * 0.95), F, DZ + 9.4, 0, g12(s)])
            },
            {
              say: 'Side walls, lower half. A quarter turn each.',
              parts: both(s => ['moonlock', [0], 'white', r2(DX + s * 2.4), F, r2(DZ + 11.52), 1, g12(s)])
            },
            {
              say: 'Upper half, with a window. You can wave while you wait for the air.',
              parts: both(s => ['moonlock', [1], 'white', r2(DX + s * 2.4), 2.2, r2(DZ + 11.52), 1, g12(s)])
            },
            {
              say: 'Outer posts, then the outer doors. In theory only one pair opens at a time. In theory.',
              parts: [
                ...both(s => ['moonjamb', [], 'white', r2(DX + s * 2.25), F, r2(DZ + 13.62), 0, g12(s)]),
                ...both(s => ['moondoor', [s], 'white', r2(DX + s * 0.95), F, r2(DZ + 13.62), 0, g12(s)])
              ]
            },
            {
              say: 'The roof, in two halves, and a light on each corner.',
              parts: [
                ...both(s => ['moonlid', [s], 'orange', r2(DX + s * 1.37), 4, DZ + 11.8, 0, g12(s)]),
                ...both(s => ['padlight', [], 'red', r2(DX + s * 2.2), 4.4, r2(DZ + 13.3), 0, g12(s)])
              ]
            },
            {
              say: 'Ring beam, front half. It crosses over the door, in two short pieces.',
              parts: [
                ...FRONT.map(n => at('moonbelt', n, W, F + 4, 'steel', [[], []])),
                ...both(h => at('moonbelt', 0, W, F + 4, 'steel', [[], []], h))
              ]
            },
            {
              say: 'Inspector Rind, from the Cheese Office. He will not leave until he has a result.',
              parts: fig('moonrind', -2.1, 23.3)
            }
          ]
        },
        {
          name: 'the lower dome',
          steps: [
            {
              say: 'Glass, bottom row, round the back. Each pane leans in a little, and they hold each other up.',
              parts: pane(BACK, 0, 4.8, 'white')
            },
            { say: 'Four at the front. Same three shapes, different turns.', parts: pane(FRONT, 0, 4.8, 'white') },
            { say: 'And two half panes over the door, so the front can split down the middle.', parts: split(0, 4.8, 'white') }
          ]
        },
        {
          name: 'the top of the dome',
          steps: [
            { say: 'Second row, back. Leaning harder now.', parts: pane(BACK, 1, 9.2, 'white') },
            { say: 'Second row, front, halves and all.', parts: [...pane(FRONT, 1, 9.2, 'white'), ...split(1, 9.2, 'white')] },
            { say: 'Third row, back. Small panes, nearly flat.', parts: pane(BACK, 2, 12.3, 'white') },
            {
              say: 'Third row, front. One hole left, right at the top.',
              parts: [...pane(FRONT, 2, 12.3, 'white'), ...split(2, 12.3, 'white')]
            },
            {
              say: 'The top ring, and a beacon. Ships use it to find us. So does the post.',
              parts: [
                ['moonhub', [], 'white', DX, 13.9, DZ],
                ['beacon', [], 'glow', DX, 14.5, DZ]
              ]
            }
          ]
        },
        {
          name: 'the greenhouse',
          steps: [
            {
              say: 'Greenhouse floor. Six tiles, swept once.',
              parts: [-4, 0, 4].flatMap((z, i) =>
                both(s => ['tile', [4, 4], (i + (s > 0)) % 2 ? 'steel' : 'white', GX + s * 2, F, GZ + z])
              )
            },
            {
              say: 'Four planters. The brown part is real pretend soil.',
              parts: both(s => [-3.2, 0.5].map(z => ['moonplot', [], 'white', r2(GX + s * 2.7), 0.8, r2(GZ + z)])).flat()
            },
            {
              say: 'Lettuce, carrots, tomatoes and sunflowers. One of each, so nobody argues.',
              parts: [
                [-1, -3.2, 0],
                [-1, 0.5, 1],
                [1, -3.2, 3],
                [1, 0.5, 2]
              ].map(([s, z, k]) => ['mooncrop', [k], 'green', r2(GX + s * 2.7), 1.55, r2(GZ + z)])
            },
            {
              say: 'One pumpkin. It won a prize. There was one entry.',
              parts: [
                ['moonpumpkin', [], 'orange', GX, 0.8, GZ - 4.3],
                ...both(s => ['plant', [], 'lime', r2(GX + s * 2.7), 0.8, GZ + 3.6])
              ]
            },
            {
              say: 'Sprout, gardener. Wears a flowerpot in case of emergency gardening.',
              parts: fig('moonsprout', GX - 0.2, GZ - 1.2, 0.8)
            },
            {
              say: 'Glass walls, three a side. Left and right are opposite turns.',
              parts: [-3.8, 0, 3.8].flatMap(z =>
                both(s => ['moonside', [], 'white', r2(GX + s * 3.6), 0.8, r2(GZ + z), s < 0 ? 3 : 1])
              )
            },
            {
              say: 'The back end, and the front end with a doorway.',
              parts: [
                ['moonend', [0], 'white', GX, 0.8, r2(GZ - 5.82)],
                ['moonend', [1], 'white', GX, 0.8, r2(GZ + 5.82)]
              ]
            },
            {
              say: 'Sloping roof panes. They let the light in and keep the warm from leaving.',
              parts: [-3.8, 0, 3.8].flatMap(z =>
                both(s => ['moonslant', [], 'white', r2(GX + s * 3.6), 3.4, r2(GZ + z), s < 0 ? 3 : 1])
              )
            },
            {
              say: 'Three ridge pieces to close the top. Good. Now it can rain in there and nowhere else.',
              parts: [-3.8, 0, 3.8].map(z => ['moonridge', [], 'white', GX, 5.6, r2(GZ + z)])
            }
          ]
        },
        {
          name: 'power and neighbours',
          steps: [
            {
              say: 'Two solar panels on stands. No clouds, no rain, no excuses.',
              parts: [-4.6, -0.6].flatMap(z => [
                ['moonstand', [], 'steel', 13.7, F, z],
                ['moonsolar', [], 'solar', 13.7, 2.1, z]
              ])
            },
            {
              say: 'A battery box. The night here is two weeks long, so it is a big one.',
              parts: [['moonbattery', [], 'orange', 14, F, 2.6]]
            },
            {
              say: 'Mast and dish. It is aimed at home. If you wave, we can hear it.',
              parts: [
                ['moonmast', [], 'steel', 13, F, 21.6],
                ['moondish', [], 'white', 13, 3.8, 21.6]
              ]
            },
            {
              say: 'Two big rocks that lean together. It was marked on the map as a cave.',
              parts: both(s => ['mooncave', [s], s < 0 ? 'moonrock' : 'moondark', 12.9, F, 11.6])
            },
            {
              say: 'Crystals. They glow by themselves. Nobody has found the switch.',
              parts: [
                [12, 10.7, 'mint'],
                [13.9, 10.8, 'moonlilac'],
                [15.3, 8.8, 'mint']
              ].map(([x, z, c]) => ['moonglow', [], c, x, F, z])
            },
            {
              say: 'Footprints. Three toes each. They were here before we were, and they go right up to our window.',
              parts: [
                [9.1, 10.6],
                [8.7, 8.7],
                [8.2, 6.8],
                [7.7, 4.9],
                [7.1, 3],
                [6.5, 1.1],
                [5.9, -0.8]
              ].map(([x, z]) => ['moonprint', [], 'moondark', x, F, z, 2])
            },
            {
              say: 'It has a letterbox. Caves do not have letterboxes. So this is Wobble, who lives here.',
              parts: [['postbox', [], 'moonplum', 15.3, F, 14.5], ...fig('moonwobble', 14.6, 17.2)]
            }
          ]
        },
        {
          name: 'the first stage',
          steps: [
            {
              say: 'Three landing feet, and the engine over the blast ring.',
              parts: [
                ...[1, 0, 3].map(r => [
                  'moonfoot',
                  [],
                  'steel',
                  r2(PX + [0, 3.4, 0, -3.4][r]),
                  0.8,
                  r2(PZ + (r ? 0 : 3.4)),
                  0,
                  7
                ]),
                ['moonfire', [], 'glow', PX, 0.15, PZ, 0, 7],
                ['moonbell', [], 'steel', PX, 1.6, PZ, 0, 7]
              ]
            },
            { say: 'First stage, in two halves. The same part, turned to face itself.', parts: hull(3.2, 'white', 'white') },
            {
              say: 'Three fins. One forward, one either side. The gantry gets the fourth side.',
              parts: [1, 0, 3].map(r => ['moonfin', [], 'red', r2(PX + [0, 1.9, 0, -1.9][r]), 1.1, r2(PZ + (r ? 0 : 1.9)), r, 7])
            },
            {
              say: 'A stage ring, then two more halves. The hatch goes at the back, where the walkway is.',
              parts: [
                ['moonband', [], 'steel', PX, 6, PZ, 0, 7],
                ...hull(6.4, 'white', 'white'),
                ['moonhatch', [], 'orange', PX, 8.8, r2(PZ - 2), 2, 7]
              ]
            }
          ]
        },
        {
          name: 'the nose cone',
          steps: [
            {
              say: 'Third pair of halves, in red. Red ones go faster. That is not science, but it is popular.',
              parts: hull(9.2, 'red', 'red')
            },
            {
              say: 'Another ring, and the last pair.',
              parts: [['moonband', [], 'steel', PX, 12, PZ, 0, 7], ...hull(12.4, 'white', 'white')]
            },
            {
              say: 'Three portholes down the front. The middle one has the best view of the other two.',
              parts: [6.9, 9.8, 13].map(y => ['moonview', [], 'gold', PX, y, r2(PZ + 2), 0, 7])
            },
            {
              say: 'Nose cone, then the aerial. Pointy end up. I cannot stress this enough.',
              parts: [
                ['moonnose', [], 'white', PX, 15.2, PZ, 0, 7],
                ['moontip', [], 'red', PX, 19.3, PZ, 0, 7]
              ]
            }
          ]
        },
        {
          name: 'the rover',
          steps: [
            {
              say: 'Six wheels. With no roads for a quarter of a million miles, six is about right.',
              parts: both(s => [-1.2, 1.8, 4.8].map(z => V('moonwheel', [], 'moondark', s * 2.1, 0, z))).flat()
            },
            {
              say: 'Three axles. They let each pair climb a rock by itself.',
              parts: [-1.2, 1.8, 4.8].map(z => V('moonaxle', [], 'steel', 0, 0.85, z))
            },
            {
              say: 'Two chassis sections. You could stand a reindeer on this. We did. She enjoyed it.',
              parts: [-0.05, 3.75].map(z => V('moonframe', [], 'orange', 0, 1.15, z))
            },
            {
              say: 'A bench, the steering, and a roll bar. Rolling over here takes a very long time.',
              parts: [
                V('moonseat', [], 'white', 0, 1.75, 1),
                V('moonhelm', [], 'white', 0, 1.75, 4.1),
                V('moonroll', [], 'steel', 0, 1.75, 0.1)
              ]
            },
            {
              say: 'Two crates of samples. Both say cheese, question mark.',
              parts: both(s => V('crate', [], 'brown', s * 0.77, 1.75, -1))
            },
            {
              say: 'Headlamps, a small dish on the roll bar, and a whip aerial with a flag.',
              parts: [
                ...both(s => V('moonlamp', [], 'white', s * 0.95, 1.75, 5.35)),
                V('moonmini', [], 'white', 0, 4.63, 0.1, 0, 4),
                V('moonwhip', [], 'red', -1.1, 1.75, -1.75, 0, 6)
              ]
            },
            {
              say: 'Last of all, the arm: shoulder, elbow and gripper. It waves. Wave back, and you are done.',
              parts: [
                V('moonshoulder', [], 'gold', 0, 1.75, 5, 0, 5),
                V('moonelbow', [], 'gold', 0, 3.35, 4.9, 0, 5),
                V('moonhand', [], 'steel', 0, 3.6, 6.2, 0, 5)
              ]
            }
          ]
        }
      ];
    }
  };
})();
