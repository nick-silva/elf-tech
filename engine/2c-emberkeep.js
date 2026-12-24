/* ============================================================
   EMBERKEEP. A dark tower with a kitchen, a library and a dragon, drawn here.
   Stairs climb round the outside, all the way to the lantern on top.
   Groups: 1 left half of the front, 2 right half, 3 dragon, 4 neck and head, 5 and 6 wings, 7 flame
   ============================================================ */
SETS.emberkeep = {
  id: 'emberkeep',
  name: 'Emberkeep',
  short: 'keep',
  sheet: 'Drawing 1031, revision 13',
  figs: {
    fern: 'Fern',
    cinder: 'Lord Cinder',
    barley: 'Barley',
    flint: 'Flint',
    moth: 'Moth',
    gristle: 'Gristle',
    tansy: 'Dame Tansy'
  },
  items: {
    hat: {
      fern: 'Leaf hood',
      cinder: 'Crown of cinders',
      barley: 'Baker’s hat',
      flint: 'Forge mask',
      moth: 'Candle hat',
      gristle: 'Saucepan',
      tansy: 'Plumed helmet'
    },
    gear: {
      fern: 'Longbow',
      cinder: 'Ember staff',
      barley: 'Fresh loaf',
      flint: 'Hammer',
      moth: 'Overdue book',
      gristle: 'Ladle',
      tansy: 'Shield'
    }
  },
  blurb: 'Lava, a hundred bad decisions, and a dragon who only wants a biscuit.',
  ending: 'A dark tower, {name}, and you put every light on in it. The flame is up, and the dragon likes you.',
  box: ['#2a1450', '#8d2433', '#ffb24a'],
  notes: [
    'A 32 by 32 stud field of cold rock and warm lava. Mind the warm part.',
    'A camp kitchen and a signpost. Both arrows point here.',
    'The great hall. Throne, forge, and a table set for one. We should visit.',
    'Walls two studs thick, with a gate in the middle. The front swings open.',
    'Arrow slits. The glow is the forge, not a mood.',
    'Fourteen steps up the outside. No handrail. The architect was in a hurry.',
    'The library. Every book is overdue.',
    'A second flight round the back, and somewhere to look out from.',
    'The high tower. Nobody knows what is in it. There is no door.',
    'Twenty-one more steps, two corners. Then the lantern.',
    'The dragon, from the claws up. She is called Marmalade.',
    'Neck, wings and teeth. She has already asked about snacks.'
  ],
  bagDone: [
    'Lava is in. It has cooled to merely alarming.',
    'Camp is up. Gristle says the soup is ready. I said I had eaten.',
    'Hall is furnished. It echoes. He likes that.',
    'Two courses up. This is a very serious wall.',
    'Roof on. It is cosy, for a dungeon.',
    'First stairs done. Count them again on the way down.',
    'Library shelved. Moth has already lent you something.',
    'You can see the whole bench from up there.',
    'Sealed. I put a note inside. It says hello.',
    'The lantern is lit. Ships will be confused.',
    'She is standing up. Keep going, she is watching.'
  ],
  print: {
    stuff: ['volcano black', 'ash violet', 'ember orange'],
    top: 'The horns of the lantern print upside down. So did I, once.'
  },
  view: {
    mid: [0, 13, 0],
    r: 24.5,
    low: 99,
    ks: 0.48,
    plan: [0, 6.8, 0.3],
    planR: 13.2,
    planX: 23,
    box: [0, 6.7, 0.3],
    boxR: 11,
    boxEl: 0.2,
    end: [0, 13.4, 0],
    endR: 25,
    free: [0, 12.6, 0.3],
    freeR: 24.5,
    inside: [2, 6],
    pageZ: 0,
    printTop: 15.4,
    heart: -4,
    w: 32,
    front: 16.5,
    high: 27.6,
    highAt: [0, -4],
    tall: '23 bricks high',
    shadow: [56, 56, 0, 0.27, 0.27],
    reach: [36, -36, 36]
  },
  words: {
    open: ['Open it', 'Close it'],
    cap: ['Raise flame', 'Lower flame'],
    beast: 'Dragon',
    start: [1, 0, 1],
    openSnd: 'stone',
    beastSnd: 'roar',
    poke: 'Tickle'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.25, -4, p.z * 0.25]
      : p.g >= 3 && p.g <= 6
        ? [7, (p.y - 1) * 0.7 + 2, (p.z - 5) * 0.6 + 4]
        : [p.x * 0.7, p.y * 0.85, (p.z + 4) * 0.6],
  moves(G, o) {
    G[1].copy(pivot(-8, 0, 3, 0, -1.35 * o.open, 0));
    G[2].copy(pivot(8, 0, 3, 0, 1.35 * o.open, 0));
    const w = o.wake,
      b = M4().makeTranslation(0, w * (0.12 + 0.08 * Math.sin(NOW * 1.6)), 0);
    G[3].copy(b);
    G[4]
      .copy(b)
      .multiply(pivot(12, 2.4, 9.4, w * 0.07 * Math.sin(NOW * 1.6 + 1) + o.hit * 0.42, w * 0.14 * Math.sin(NOW * 0.9), 0));
    const f = w * 0.16 * Math.sin(NOW * 1.6) + w * 0.25 + o.hit * 0.55;
    G[5].copy(b).multiply(pivot(11, 3, 5.6, 0, 0, f));
    G[6].copy(b).multiply(pivot(13, 3, 5.6, 0, 0, -f));
    G[7]
      .copy(M4().makeTranslation(0, o.cap * (1.1 + 0.25 * Math.sin(NOW * 2.3)), 0))
      .multiply(pivot(0, 0, -4, 0, NOW * 0.4 * (0.3 + o.cap), 0));
  },
  beast: {
    groups: [3, 4, 5, 6],
    at: [12, 0.4, 6],
    r: 6.6,
    name: 'Marmalade the dragon',
    part: 'the dragon',
    bite: 'She sneezed. That is how she says hello. You are only slightly toasted.',
    feet: [
      [0, 0],
      [-1.5, -2.4],
      [1.5, -2.4],
      [-1.5, 2.6],
      [1.5, 2.6]
    ]
  },
  lever: { at: [2.6, 0.4, 15.4], say: ['Open', 'Close'] },
  gate: { swing: 1, types: ['port'], at: [0, 3, 0.4], r: 5, drop: 5 },
  shut: { box: [-4, 7.5, -8.2, 4, 12.6, 0.2], say: 'No door in the library. Stand on the gold lift and press Lift up.' },
  lifts: [
    [-4.2, 1, -8],
    [1.6, 8.2, -5.6],
    [0, 23.2, -1.5]
  ],
  cogs: [
    [0, 2, 13],
    [-7.8, 2, 14.4],
    [4, 2, -7],
    [-4, 3.6, -1.6],
    [-6.4, 9.6, 1.6],
    [6.4, 9.6, -6],
    [-0.2, 9.8, -5],
    [-9, 6.4, -7],
    [0, 13.2, -10],
    [-3.4, 14.8, -3],
    [1.4, 24.6, -6.3],
    [14.4, 2, -12.6]
  ],
  chat: {
    fern: [
      'I tracked a dragon here. It was not difficult. It is a dragon.',
      'The stairs go all the way up the outside. Do not look down. Do look out.',
      'If you stand on the orange parts, you will leave quickly.'
    ],
    cinder: [
      'Tremble. Or have a seat. I never get to finish the first bit.',
      'I once ran eleven kingdoms. Then I had to do their paperwork.',
      'The flame up top is not evil. It is a night light. I do not wish to discuss it.'
    ],
    barley: [
      'Bread is flour, water, salt and patience. I keep running out of patience.',
      'I followed the smell of soup. I regret it now.',
      'Yeast is alive, you know. Best-behaved guests I have ever had.'
    ],
    flint: [
      'Iron glows red first, then orange, then yellow. Yellow means move faster.',
      'I shoe the dragon. Four feet, one very long afternoon.',
      'Measure twice, hit it once.'
    ],
    moth: [
      'Shh. The books are asleep. The atlas snores.',
      'This one is nine hundred years overdue. I have written a stern letter.',
      'Knights in old stories fight dragons. In the older ones, they ask it riddles.'
    ],
    gristle: [
      'Soup? It is mostly soup.',
      'Secret ingredient is time. I left it on since Tuesday.',
      'Everybody says goblin like it is a bad thing. Taste the soup. Then say it.'
    ],
    tansy: [
      'I came to slay the dragon. We talked. I polish her scales on Thursdays.',
      'A good shield is mostly for other people.',
      'You can see the cocoa mug from here. I have sworn to climb it.'
    ]
  },
  sky: ['#1a0f3d', '#a3375a', 0.5],
  beam: [0, 26, 1, -4],
  pieceNames: {
    lava: 'Lava',
    crag: 'Crag',
    deadtree: 'Old tree',
    lantern: 'Lantern',
    cauldron: 'Cauldron',
    barrel: 'Barrel',
    signpost: 'Signpost',
    throne: 'Throne',
    throneback: 'Throne back',
    anvil: 'Anvil',
    forge: 'Forge',
    table: 'Table',
    stool: 'Stool',
    books: 'Bookshelf',
    candle: 'Candle',
    banner: 'Banner',
    orb: 'Star globe',
    liftpad: 'Dumbwaiter',
    block: 'Stone block',
    arrow: 'Arrow slit',
    gpost: 'Gatepost',
    port: 'Portcullis',
    merlon: 'Battlement',
    step: 'Step',
    turret: 'Turret',
    cone: 'Turret roof',
    tusk: 'Lantern horn',
    bigbowl: 'Fire bowl',
    bigflame: 'Flame',
    belly: 'Dragon body',
    shell: 'Dragon scales',
    dleg: 'Leg',
    dlink: 'Neck or tail link',
    dspike: 'Spike',
    dhead: 'Head',
    djaw: 'Jaw',
    horn: 'Horn',
    warm: 'Wing bone',
    wskin: 'Wing',
    desk: 'Desk'
  },
  bags() {
    const F = 0.4,
      CZ = -4,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r2 = v => Math.round(v * 100) / 100;
    const fig = (who, x, z, y = F) => {
      const c = {
        fern: ['green', 'skin2', 'green'],
        cinder: ['coal', 'ash', 'coal'],
        barley: ['red', 'skin', 'white'],
        flint: ['slate', 'skin2', 'steel'],
        moth: ['purple', 'skin', 'purple'],
        gristle: ['maroon', 'goblin', 'steel'],
        tansy: ['steel', 'skin2', 'steel']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z],
        ['fighead', [who], c[1], x, y + 1.6, z],
        ['hat', [who], c[2], x, y + 1.6, z],
        ['gear', [who], 'gold', x, y, z]
      ];
    };
    // a wall from a list of widths. A minus sign means an arrow slit
    const wall = (L, a, fixed, y, along, r, g, cs) => {
      let at = a;
      return L.map((w, i) => {
        const n = Math.abs(w),
          m = at + n / 2,
          slit = w < 0;
        at += n;
        const t = slit ? 'arrow' : 'block',
          s = slit ? [] : [n],
          R = slit ? r : r % 2;
        return along === 'x' ? [t, s, cs[i % cs.length], m, y, fixed, R, g] : [t, s, cs[i % cs.length], fixed, y, m, R, g];
      });
    };
    const ring = (h, y, back, side, front, gate, cs, hinge = true) => ({
      back: wall(back, -h, CZ - h + 1, y, 'x', 2, 0, cs),
      sides: both(s => wall(side, CZ - h + 2, s * (h - 1), y, 'z', s < 0 ? 3 : 1, 0, cs)).flat(),
      front: [
        ...wall(front, -h, CZ + h - 1, y, 'x', 0, hinge ? 1 : 0, cs),
        ...wall(front.slice().reverse(), gate, CZ + h - 1, y, 'x', 0, hinge ? 2 : 0, cs)
      ]
    });
    const D1 = ['coal', 'ash'],
      D2 = ['ash', 'coal', 'purple'];
    const A1 = ring(8, F, [4, 4, 4, 4], [4, 4, 4], [3, 2], 3, D1),
      A2 = ring(8, F + 2.4, [2, 4, 4, 4, 2], [2, 4, 4, 2], [2, 3], 3, D2),
      A3 = ring(8, F + 4.8, [4, -4, -4, 4], [-4, 4, -4], [4, -4], 0, D1);
    const B1 = ring(5, 8, [4, 2, 4], [2, 4], [3, 2], 0, D2),
      B2 = ring(5, 10.4, [-4, 2, -4], [4, 2], [-4, 1], 0, D1),
      C = [0, 1, 2, 3].map(i =>
        ring(3, 13.2 + i * 2.4, i % 2 ? [2, 4] : [4, 2], [2], i === 2 ? [3] : [3], 0, i % 2 ? D2 : D1, false)
      );
    const merl = (L, a, fixed, y, along, r) => {
      let at = a;
      return L.map(n => {
        const m = at + Math.abs(n) / 2;
        at += Math.abs(n);
        return n < 0 ? null : along === 'x' ? ['merlon', [n], 'ash', m, y, fixed, r] : ['merlon', [n], 'ash', fixed, y, m, r];
      }).filter(Boolean);
    };
    const st = (n, f) =>
      row(n, i => {
        const [x, z, y, w, d, r] = f(i);
        return ['step', [w, d], i % 2 ? 'steel' : 'grey', x, r2(y), z, r || 0];
      });
    // tail and neck are chains: each link starts where the last one ended
    const chain = (y, z, L) =>
        L.map(([a, k]) => {
          const p = [r2(y), r2(z), k, a];
          y += Math.cos(a) * 1.05;
          z += Math.sin(a) * 1.05;
          return p;
        }),
      tail = chain(2.5, 2.1, [
        [-1.75, 0.85],
        [-1.65, 0.72],
        [-1.5, 0.6],
        [-1.25, 0.48],
        [-0.95, 0.36]
      ]),
      neck = chain(2.4, 9.4, [
        [1.05, 1],
        [0.65, 0.9],
        [0.2, 0.8],
        [0.25, 0.72]
      ]);
    return [
      {
        name: 'the lava field',
        steps: [
          {
            say: 'Four base slabs, in volcano black.',
            parts: [-8, 8].flatMap(x => [-8, 8].map(z => ['base', [16, 16], 'coal', x, 0, z]))
          },
          {
            say: 'Lava, down the left side. It is only plastic. Probably.',
            parts: row(8, i => ['lava', [4, 4], 'lava', -14, F, -14 + i * 4])
          },
          {
            say: 'And along the back. Nobody sneaks up on a lava field.',
            parts: [-10, -6, -2, 2, 6].map(x => ['lava', [4, 3], 'lava', x, F, -14.6])
          },
          {
            say: 'The road to the gate.',
            parts: row(6, i => both(s => ['tile', [4, 2], (i + (s > 0)) % 2 ? 'ash' : 'slate', s * 2, F, 5 + i * 2])).flat()
          },
          {
            say: 'Crags. Every villain has them delivered.',
            parts: [
              [11.4, -13.4, 1.2, 0],
              [14.4, -8, 0.8, 1],
              [-10.6, 14.4, 0.7, 2],
              [5.6, 14.6, 0.5, 3],
              [-10.8, 6, 0.5, 0]
            ].map(([x, z, k, r]) => ['crag', [k], 'ash', x, F, z, 0])
          },
          {
            say: 'Two old trees. They have seen things. Mostly lava.',
            parts: [
              ['deadtree', [], 'brown', 14.4, F, -3.6],
              ['deadtree', [], 'brown', -5.6, F, 14.2]
            ]
          },
          { say: 'Fern, scout. Followed the smoke. Then followed the smell.', parts: fig('fern', 4.6, 11.4) }
        ]
      },
      {
        name: 'the camp',
        steps: [
          {
            say: 'Fire bowls either side of the road. They come in pairs, like shoes.',
            parts: [
              [-4.8, 6],
              [4.8, 6]
            ].flatMap(([x, z]) => [
              ['bowl', [], 'grey', x, F, z],
              ['flame', [], 'glow', x, F + 1.6, z]
            ])
          },
          {
            say: 'A cauldron, and the fire goes under it. In that order, please.',
            parts: [
              ['fire', [], 'brown', -8, F, 11],
              ['cauldron', [], 'black', -8, F + 0.5, 11]
            ]
          },
          {
            say: 'Barrels and crates. The label says beans. It is always beans.',
            parts: [
              ['barrel', [], 'brown', -11, F, 9.6],
              ['barrel', [], 'brown', -11, F, 11.4],
              ['crate', [], 'brown', -10.8, F, 13],
              ['crate', [], 'brown', -10.8, F + 1.3, 12.9]
            ]
          },
          { say: 'A signpost. One arrow says Doom. The other says Soup.', parts: [['signpost', [], 'brown', -4.6, F, 9.4]] },
          { say: 'Gristle, goblin and chef. Four stars, if you are brave.', parts: fig('gristle', -8, 8.4) },
          { say: 'Barley, baker. Took a wrong turn at the last village.', parts: fig('barley', -5.8, 11.6) }
        ]
      },
      {
        name: 'the great hall',
        steps: [
          {
            say: 'Hall floor, back two rows.',
            parts: [-8, -4].flatMap((z, j) =>
              [-4, 0, 4].map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'purple' : 'slate', x, F, z])
            )
          },
          {
            say: 'Last row, by the gate.',
            parts: [-4, 0, 4].map((x, i) => ['tile', [4, 4], i % 2 ? 'purple' : 'slate', x, F, 0])
          },
          {
            say: 'A red carpet. He walks up and down it when nobody is looking.',
            parts: [-4, 0].map(z => ['tile', [2, 4], 'red', 0, 0.8, z])
          },
          {
            say: 'The throne, in two parts. Seat, then drama.',
            parts: [
              ['throne', [], 'black', 0, 0.8, -8.4],
              ['throneback', [], 'black', 0, 1.2, -9.4]
            ]
          },
          {
            say: 'Forge and anvil. This is where the glow comes from.',
            parts: [
              ['forge', [], 'grey', 4.6, 0.8, -8.8],
              ['anvil', [], 'steel', 3.8, 0.8, -5.6]
            ]
          },
          {
            say: 'Dinner for one, and two stools. He lives in hope.',
            parts: [
              ['table', [], 'brown', -4, 0.8, -1.6],
              ['stool', [], 'brown', -4, 0.8, -3.3],
              ['stool', [], 'brown', -4, 0.8, 0.1]
            ]
          },
          {
            say: 'Two banners, four candles, and the dumbwaiter. It is a lift for soup.',
            parts: [
              ...both(s => ['banner', [], 'red', s * 2.8, 1.6, -9.9]),
              ...[
                [-5.4, -5],
                [5.4, -2.6],
                [-5.4, 1.4],
                [5.4, 1.4]
              ].map(([x, z]) => ['candle', [], 'cream', x, 0.8, z]),
              ['liftpad', [], 'gold', -4.2, 0.8, -8]
            ]
          },
          { say: 'Lord Cinder. Dark, terrible, and quite good company.', parts: fig('cinder', 0, -5.4, 1.2) },
          { say: 'Flint, smith. Mends everything he drops.', parts: fig('flint', 3.8, -3.4, 0.8) }
        ]
      },
      {
        name: 'the walls',
        steps: [
          { say: 'First course, along the back. These blocks are twice the height of a brick.', parts: A1.back },
          { say: 'Both sides. Quarter turns, as ever.', parts: A1.sides },
          { say: 'The front, with a gap for the gate. This half hangs on hinges.', parts: A1.front },
          { say: 'Second course, shifted along. No joint sits on a joint.', parts: A2.back },
          { say: 'Sides.', parts: A2.sides },
          { say: 'Front again.', parts: A2.front },
          {
            say: 'Gateposts, then the portcullis. It goes up for guests.',
            parts: [
              ...both(s => ['gpost', [], 'purple', s * 2.4, F, 3, 0, s < 0 ? 1 : 2]),
              ...both(s => ['port', [], 'steel', s * 0.95, F, 3.4, 0, s < 0 ? 1 : 2])
            ]
          }
        ]
      },
      {
        name: 'the arrow slits',
        steps: [
          { say: 'Third course. The slits face out, so check which way they glow.', parts: A3.back },
          { say: 'Sides. Left and right are opposite turns now.', parts: A3.sides },
          { say: 'The front spans the gate. That makes it a lintel.', parts: A3.front },
          {
            say: 'Four roof slabs. The hall goes dark, and he says finally.',
            parts: both(a => both(b => ['flat', [8, 8], 'coal', a * 4, 7.6, CZ + b * 4])).flat()
          },
          {
            say: 'Two turrets on the right-hand corners. The back one is taller, and knows it.',
            parts: [-12, 4].flatMap(z => row(z < 0 ? 4 : 3, i => ['turret', [i], i === 1 ? 'purple' : 'ash', 8, F + i * 3.4, z]))
          },
          {
            say: 'Pointed roofs. Purely for the silhouette.',
            parts: [-12, 4].map(z => ['cone', [], 'maroon', 8, F + (z < 0 ? 13.6 : 10.2), z])
          }
        ]
      },
      {
        name: 'the first stairs',
        steps: [
          { say: 'Battlements along the front.', parts: merl([4, 4, 4, 4], -8, 3.5, 8, 'x', 0) },
          { say: 'The back. Teeth face outwards.', parts: merl([4, 4, 4, 4], -8, -11.5, 8, 'x', 2) },
          {
            say: 'And the sides. The gap on the left is where the stairs arrive.',
            parts: [...merl([-3, 4, 4, 3], -11, -7.5, 8, 'z', 3), ...merl([3, 4, 4, 3], -11, 7.5, 8, 'z', 1)]
          },
          {
            say: 'Seven steps up the outside wall.',
            parts: st(14, i => [-9, 3 - i, F + (i + 1) * 0.545 - 0.5, 2, 1]).slice(0, 7)
          },
          {
            say: 'Seven more, to the roof. Fourteen, if you were counting. I was.',
            parts: st(14, i => [-9, 3 - i, F + (i + 1) * 0.545 - 0.5, 2, 1]).slice(7)
          },
          { say: 'Dame Tansy, knight. Came for the dragon, stayed for the view.', parts: fig('tansy', -2.6, 2.2, 8) }
        ]
      },
      {
        name: 'the library',
        steps: [
          {
            say: 'Two shelves, back to the wall. Tallest books at the ends, or it looks untidy.',
            parts: [
              ['books', [], 'brown', -1.6, 8, -6.4],
              ['books', [], 'brown', -2.4, 8, -3.2, 1]
            ]
          },
          {
            say: 'A desk, a star globe, a candle, and the dumbwaiter.',
            parts: [
              ['desk', [], 'brown', 1, 8, -2.2, 2],
              ['orb', [], 'blue', 0.2, 9.7, -2.2],
              ['candle', [], 'cream', 2.5, 8, -3.6],
              ['liftpad', [], 'gold', 1.6, 8, -5.6]
            ]
          },
          { say: 'Moth, night librarian. Whisper.', parts: fig('moth', -0.4, -4, 8) },
          { say: 'Library walls, back and sides.', parts: [...B1.back, ...B1.sides] },
          { say: 'Front.', parts: B1.front },
          { say: 'Second course, with slits so she can read by moonlight.', parts: [...B2.back, ...B2.sides] },
          { say: 'And close the front.', parts: B2.front }
        ]
      },
      {
        name: 'the second stairs',
        steps: [
          { say: 'Library roof.', parts: both(a => both(b => ['flat', [5, 5], 'coal', a * 2.5, 12.8, CZ + b * 2.5])).flat() },
          { say: 'Five steps round the back.', parts: st(10, i => [-4.5 + i, -10, 8 + (i + 1) * 0.52 - 0.5, 1, 2]).slice(0, 5) },
          {
            say: 'And five more. You are above the trees, if the trees were taller.',
            parts: st(10, i => [-4.5 + i, -10, 8 + (i + 1) * 0.52 - 0.5, 1, 2]).slice(5)
          },
          {
            say: 'Battlements for the look-out.',
            parts: [
              ...merl([5, 5], -5, 0.5, 13.2, 'x', 0),
              ...merl([5, 3], -5, -8.5, 13.2, 'x', 2),
              ...merl([4, 4], -8, -4.5, 13.2, 'z', 3)
            ]
          }
        ]
      },
      {
        name: 'the high tower',
        steps: [
          { say: 'Thinner now, and much taller. Back and sides first.', parts: [...C[0].back, ...C[0].sides] },
          { say: 'Front.', parts: C[0].front },
          { say: 'Second course, joints shifted.', parts: [...C[1].back, ...C[1].sides] },
          { say: 'And the front.', parts: C[1].front },
          { say: 'Third course.', parts: [...C[2].back, ...C[2].sides] },
          { say: 'Front.', parts: C[2].front },
          { say: 'Fourth. This is where the wind starts asking questions.', parts: [...C[3].back, ...C[3].sides] },
          { say: 'And the front. That is it sealed.', parts: C[3].front },
          { say: 'One big roof plate.', parts: [['flat', [6, 6], 'coal', 0, 22.8, CZ]] }
        ]
      },
      {
        name: 'the lantern',
        steps: [
          { say: 'The last stairs start on the right.', parts: st(7, i => [4, -6.5 + i, 13.2 + (i + 1) * 0.476 - 0.5, 2, 1]) },
          {
            say: 'Round the first corner, across the front.',
            parts: st(6, i => [2.5 - i, 0, 13.2 + (i + 8) * 0.476 - 0.5, 1, 2])
          },
          {
            say: 'Round the second, and up the left to the top. Twenty-one steps. Told you I count.',
            parts: st(8, i => [-4, 0.5 - i, 13.2 + (i + 14) * 0.476 - 0.5, 2, 1])
          },
          {
            say: 'Four horns for the lantern. Same part, four turns, all leaning in.',
            parts: [
              [-1, -1, 0],
              [-1, 1, 1],
              [1, 1, 2],
              [1, -1, 3]
            ].map(([a, b, r]) => ['tusk', [], 'ash', a * 2.5, 23.2, CZ + b * 2.5, r])
          },
          {
            say: 'The fire bowl, then the flame. It is a night light. He said so himself.',
            parts: [
              ['bigbowl', [], 'black', 0, 23.2, CZ],
              ['bigflame', [], 'lava', 0, 24.9, CZ, 0, 7]
            ]
          }
        ]
      },
      {
        name: 'the dragon',
        steps: [
          {
            say: 'Dragon. Three body sections, nose end towards the road.',
            parts: [
              [3.4, 2.6],
              [6, 3.2],
              [8.6, 2.7]
            ].map(([z, w]) => ['belly', [w], 'orange', 12, 1.6, z, 0, 3])
          },
          {
            say: 'Four legs, with claws. She has them trimmed.',
            parts: both(s => [3.6, 8.2].map(z => ['dleg', [s], 'orange', 12 + s * 1.6, F, z, 0, 3])).flat()
          },
          {
            say: 'Scales along her back.',
            parts: [
              [3.2, 2.8],
              [5.2, 3.2],
              [7.2, 3.2],
              [9, 2.7]
            ].map(([z, w], i) => ['shell', [w], i % 2 ? 'gold' : 'orange', 12, 2.5, z, 0, 3])
          },
          {
            say: 'Tail links, biggest first. Each one starts where the last one stops.',
            parts: tail.map(([y, z, k, a], i) => ['dlink', [k, a], i % 2 ? 'gold' : 'orange', 12, y, z, 0, 3])
          },
          {
            say: 'A spade on the end, and four spikes.',
            parts: [
              ['dspike', [1.3], 'maroon', 12, r2(tail[4][0] + 0.5), r2(tail[4][1] - 0.9), 0, 3],
              ...[3.4, 5.4, 7.4, 9.2].map(z => ['dspike', [0.9], 'maroon', 12, 3.4, z, 0, 3])
            ]
          }
        ]
      },
      {
        name: 'her head and wings',
        steps: [
          {
            say: 'Four neck links. She holds her head up. Good posture.',
            parts: neck.map(([y, z, k, a], i) => ['dlink', [k, a], i % 2 ? 'gold' : 'orange', 12, y, z, 0, 4])
          },
          {
            say: 'Jaw first, then the head on top.',
            parts: [
              ['djaw', [], 'orange', 12, r2(neck[3][0] + 0.75), r2(neck[3][1] + 0.9), 0, 4],
              ['dhead', [], 'orange', 12, r2(neck[3][0] + 1.1), r2(neck[3][1] + 0.8), 0, 4]
            ]
          },
          {
            say: 'Two horns.',
            parts: both(s => ['horn', [s], 'cream', 12 + s * 0.5, r2(neck[3][0] + 2), r2(neck[3][1] + 0.1), 0, 4])
          },
          {
            say: 'Wing bones. Left and right are mirror twins.',
            parts: both(s => ['warm', [s], 'maroon', 12 + s, 2.9, 5.6, 0, s < 0 ? 5 : 6])
          },
          {
            say: 'And the wings. Last two parts. She has been waiting ages.',
            parts: both(s => ['wskin', [s], 'gold', 12 + s, 2.9, 5.6, 0, s < 0 ? 5 : 6])
          }
        ]
      }
    ];
  }
};
