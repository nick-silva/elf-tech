/* ============================================================
   JUNIPER'S WINTER CARNIVAL. A fairground of our own, drawn here.
   The Ferris wheel stands at the back and really turns. The carousel turns with it.
   Groups: 1 the wheel, 2 to 9 its gondolas, 10 the carousel, 11 and 12 its steeds, 13 llama, 14 its neck, 15 balloon
   ============================================================ */
// where the moving things are, and how far round they have gone. a: wheel, c: carousel, w: how awake the rides are
const FAIRW = {
  y: 15.5,
  z: -12,
  R: 9,
  cx: -9.6,
  cz: 2.6,
  cr: 3.1,
  bx: -10.5,
  bz: 15.8,
  rise: 9,
  a: 0,
  c: 0,
  w: 0,
  v: 0,
  th: j => ((j * 45 - 90) * Math.PI) / 180,
  P: (r, a) => [r * Math.cos(a), r * Math.sin(a)],
  // the outline of a wheel part, and from it the spot where its foot is: rim, inner ring, spoke
  rim(i) {
    const a = this.th(i),
      s = Math.PI / 4,
      L = [];
    for (let k = 0; k <= 4; k++) for (const r of [8.72, 9.28]) L.push(this.P(r, a + (s * k) / 4));
    return this.foot(L, this.P(9, a + s / 2));
  },
  hoop(i) {
    const a = this.th(i * 2),
      s = Math.PI / 2,
      L = [];
    for (let k = 0; k <= 6; k++) for (const r of [4.7, 5]) L.push(this.P(r, a + (s * k) / 6));
    return this.foot(L, this.P(4.6, a + s / 2));
  },
  spoke(i) {
    const a = this.th(i),
      [c, s] = this.P(1, a),
      q = (r, w) => [r * c - w * s, r * s + w * c];
    return this.foot([q(1.26, -0.2), q(8.7, -0.2), q(8.7, 0.2), q(1.26, 0.2)], this.P(5, a));
  },
  foot(L, m) {
    const f = v => Math.round(v * 1000) / 1000;
    return { L, x: f(m[0]), y: f(Math.min(...L.map(p => p[1]))) };
  },
  leg: y => 7.2 - (6.6 * (y - 0.8)) / 13.4, // the slope of the big legs
  hang(j, a = 0) {
    return this.P(this.R, this.th(j) + a);
  },
  steed: j => [FAIRW.cx + [3.1, 0, -3.1, 0][j], FAIRW.cz + [0, 3.1, 0, -3.1][j], [2, 1, 0, 3][j]]
};

SETS.carnival = {
  id: 'carnival',
  name: 'Juniper’s Winter Carnival',
  short: 'carnival',
  sheet: 'Drawing 0601, revision 8',
  figs: {
    fairtilly: 'Tilly Stub',
    fairhugo: 'Gentle Hugo',
    fairwobble: 'Wobble',
    fairdip: 'Captain Updraft',
    fairfluff: 'Fluff',
    fairperhaps: 'Madame Perhaps',
    fairdull: 'Inspector Dull'
  },
  items: {
    hat: {
      fairtilly: 'Usher’s cap',
      fairhugo: 'Tiny bowler',
      fairwobble: 'Three-bell hat',
      fairdip: 'Flying cap',
      fairfluff: 'Candyfloss hair',
      fairperhaps: 'Moon hood',
      fairdull: 'Hard hat'
    },
    gear: {
      fairtilly: 'Roll of tickets',
      fairhugo: 'Balloon barbell',
      fairwobble: 'Juggling balls',
      fairdip: 'Spyglass',
      fairfluff: 'Candyfloss',
      fairperhaps: 'Crystal ball',
      fairdull: 'Clipboard'
    }
  },
  blurb: 'A Ferris wheel that turns, a carousel, and a llama with balloons.',
  ending: 'Listen to that, {name}. The wheel is turning, the organ is playing, and somebody has already lost a mitten.',
  box: ['#35206e', '#e8587f', '#ffe08a'],
  notes: [
    'A 32 by 40 stud fairground. The grass is rated for picnics.',
    'The front gate. It is wide enough for a sleigh, and I have checked with a sleigh.',
    'The ticket booth. Everything is free. The tickets are for the feeling.',
    'A carousel floor on one large bearing. The steeds were chosen by committee.',
    'The carousel roof. Eight wedges, no nails, and one flag for morale.',
    'The loading deck, and four legs for the big wheel. Triangles do not wobble.',
    'The big wheel. Eight spokes a side, so the load is always shared.',
    'Eight gondolas. They hang from the top, and that is what keeps them level.',
    'A balloon. Hot air is lighter than cold air. That is the entire trick.',
    'Hook a duck. The odds are generous and the ducks know it.',
    'The sweet cart. It fails three nutrition standards, proudly.',
    'A fortune tent and a test of strength. Neither one is very accurate.',
    'String lights, and the llama. His name is Crumpet. He came with the drawing.'
  ],
  bagDone: [
    'The grass is down. Please keep off it, apart from all of you.',
    'Gate is up. The star is straight. I used a spirit level and some spirit.',
    'Booth is open. Tilly has already torn a ticket.',
    'Steeds are in. The hare thinks it is winning.',
    'Roof on. It turns. I went round eleven times, for testing.',
    'Legs are bolted. I leaned on them, and they leaned back equally.',
    'That is the wheel. It runs true to half a snowflake.',
    'Eight gondolas, all level. Wobble got in while I was counting.',
    'The balloon is up. The captain asked which way is north. It is all north.',
    'Ducks are floating. Morale is high.',
    'The sweet cart is running. My dentist has written to me.',
    'Madame Perhaps says you will open one more bag. She may be right.'
  ],
  print: {
    stuff: ['carousel red', 'candyfloss pink', 'lamp gold'],
    top: 'Nearly at the top of the wheel. The view from up there is mostly me.'
  },
  view: {
    mid: [0, 11, 0],
    r: 25.5,
    low: 99,
    ks: 0.5,
    plan: [0, 6, 0],
    planR: 14.2,
    planX: 24,
    box: [0, 6, -0.6],
    boxR: 12.6,
    boxEl: 0.2,
    end: [0, 11.4, 0],
    endR: 26,
    free: [0, 10.4, 0],
    freeR: 25.5,
    inside: [3],
    pageZ: 0,
    printTop: 13.2,
    heart: -12,
    w: 32,
    front: 20.5,
    high: 25,
    highAt: [0, -12],
    tall: '21 bricks high',
    shadow: [56, 68, 0, 0.27, 0.285],
    reach: [36, -40, 42]
  },
  words: {
    open: ['Start rides', 'Stop rides'],
    cap: ['Balloon up', 'Balloon down'],
    beast: 'Llama',
    start: [1, 0, 1],
    openSnd: 'fairstart',
    beastSnd: 'fairhum',
    poke: 'Pat him'
  },
  fly: p =>
    p.t === 'base'
      ? [p.x * 0.25, -4, p.z * 0.2]
      : p.g >= 1 && p.g <= 9
        ? [p.x * 0.75, (p.y - 11) * 0.7 + 6, (p.z + 12) * 2.2 - 5]
        : p.g >= 10 && p.g <= 12
          ? [(p.x + 9.6) * 0.8 - 5, p.y * 0.9, (p.z - 2.6) * 0.8]
          : p.g === 15
            ? [-5, p.y * 0.8, 4]
            : [p.x * 0.55, p.y * 0.9 + 1, p.z * 0.4],
  moves(G, o) {
    const F = FAIRW,
      w = o.wake || 0;
    G[1].copy(pivot(0, F.y, F.z, 0, 0, F.a));
    for (let j = 0; j < 8; j++) {
      const [x, y] = F.hang(j),
        [X, Y] = F.hang(j, F.a);
      G[2 + j].makeTranslation(X - x, Y - y, 0);
      if (F.w) G[2 + j].multiply(pivot(x, F.y + y, F.z, 0, 0, 0.022 * F.w * Math.sin(NOW * 1.3 + j * 2)));
    }
    G[10].copy(pivot(F.cx, 0, F.cz, 0, F.c, 0));
    const b = 0.3 * Math.sin(F.c * 4);
    G[11].copy(G[10]).multiply(M4().makeTranslation(0, b, 0));
    G[12].copy(G[10]).multiply(M4().makeTranslation(0, -b, 0));
    G[13].makeTranslation(0, w * 0.04 * (1 + Math.sin(NOW * 1.7)) + (o.hit || 0) * 0.5, 0);
    G[14]
      .copy(G[13])
      .multiply(pivot(13, 3.3, 16.9, w * 0.05 * Math.sin(NOW * 1.1) + (o.hit || 0) * 0.35, w * 0.3 * Math.sin(NOW * 0.6), 0));
    G[15].makeTranslation(0, (o.cap || 0) * (F.rise + 0.25 * Math.sin(NOW * 0.9)), 0);
  },
  beast: {
    groups: [13, 14],
    at: [13, 0.4, 15.6],
    r: 3.4,
    name: 'Crumpet the llama',
    part: 'the llama',
    bite: 'He hummed at you. That is llama for hello.',
    feet: [
      [-0.7, -1.2],
      [0.7, -1.2],
      [-0.7, 1.2],
      [0.7, 1.2]
    ]
  },
  lever: {
    at: [8.8, 0.4, -5.2],
    say: ['Start', 'Stop'],
    tip: 'The lever with the red knob stops and starts the rides. Walk onto the deck and I will hold a gondola for you.'
  },
  cogs: [
    [-7.1, 9.9, 2.6],
    [7, 9.4, 16.4],
    [12, 7.8, -3.2],
    [12.2, 7.9, 7.3],
    [14, 6.6, -13.4],
    [-6, 1.8, -18.4],
    [0, 2, -16.6],
    [0, 20.5, -12],
    [-9.6, 2.6, 0.5],
    [-6.9, 1.8, 17.9],
    [13, 1.8, 18.9],
    [-14.4, 1.8, 10.4],
    [7, 1.8, -13.6]
  ],
  clues: { 7: 'The cog at the top of the big wheel: take a ride. It is on the way.' },
  chat: {
    fairtilly: [
      'One ticket. That will be nothing, please. Exact change only.',
      'Walk onto the deck by the big wheel and press the button. A gondola will wait for you. I will not.',
      'I have torn four thousand tickets in half. I have never once found out why.'
    ],
    fairhugo: [
      'I can lift anything. Today I am lifting spirits.',
      'The trick to the hammer is to let its weight do the work. The trick to everything is snacks.',
      'The barbell is balloons. Please do not tell the bell.'
    ],
    fairwobble: [
      'I drop one ball in three. I only have three, so it is easy to count.',
      'From the top you can see the cocoa mug. And my house. My house is the mug.',
      'If you jump out of the wheel, you get an umbrella. I found that out before there was an umbrella.'
    ],
    fairdip: [
      'Hot air goes up. That is why my speeches are so inspiring.',
      'Climb into the basket. We go straight up, admire things, and come straight down. That is the tour.',
      'I once drifted over eleven countries, looking for the brake.'
    ],
    fairfluff: [
      'Candyfloss is one spoon of sugar and a great deal of confidence.',
      'Is it hair or is it lunch? I am not telling.',
      'The carousel goes round once every fourteen seconds. I have done nothing but watch it.'
    ],
    fairperhaps: [
      'I see a journey. It may be round and round.',
      'You will find something small and gold. Or you will not. I am rarely wrong, because I am rarely sure.',
      'There is a cog up by the middle of the wheel. You would have to fall past it. Slowly. Possibly.'
    ],
    fairdull: [
      'I rate this carousel nine out of nine. The form only goes up to nine.',
      'I have inspected the big wheel. Twice. I may need to inspect it again.',
      'A gondola hangs from above its own middle, so it always swings back level. I find that very reassuring.'
    ]
  },
  sky: ['#2b1c66', '#f0808f', 0.5],
  pieceNames: {
    fairrim: 'Wheel rim',
    fairhoop: 'Inner ring',
    fairspoke: 'Spoke',
    fairhub: 'Hub',
    fairaxle: 'Axle',
    fairbar: 'Hanging bar',
    fairbulb: 'Fairground bulb',
    fairstar: 'Star',
    fairfoot: 'Footing',
    fairleg: 'Big leg',
    fairbrace: 'Cross brace',
    fairbearing: 'Bearing',
    fairtop: 'Gondola roof',
    fairposts: 'Gondola posts',
    fairtub: 'Gondola',
    fairring: 'Carousel base',
    fairdisc: 'Carousel floor',
    fairdrum: 'Mirror drum',
    fairrod: 'Brass pole',
    fairsteed: 'Carousel steed',
    fairwedge: 'Roof wedge',
    fairfinial: 'Flag',
    fairarch: 'Arch segment',
    fairpost: 'Post',
    fairsign: 'Sign',
    fairmoor: 'Mooring plate',
    fairbasket: 'Basket',
    fairropes: 'Ropes',
    fairburner: 'Burner',
    fairband: 'Balloon panel',
    faircrown: 'Balloon crown',
    fairboard: 'Back wall',
    fairshelf: 'Shelf',
    fairprize: 'Prize',
    fairpond: 'Duck pond',
    fairduck: 'Duck',
    fairawn: 'Awning',
    faircart: 'Sweet cart',
    fairpop: 'Popcorn machine',
    fairfloss: 'Candyfloss',
    fairjar: 'Sweet jar',
    fairwall: 'Tent wall',
    fairroof: 'Tent roof',
    fairmoon: 'Moon',
    fairdrape: 'Tent door',
    fairround: 'Table',
    orb: 'Star globe',
    stool: 'Stool',
    rail: 'Railing',
    fairpad: 'Strength pad',
    fairscale: 'Strength scale',
    fairbell: 'Bell',
    fairlamp: 'Lamp post',
    fairstring: 'String lights',
    fairfir: 'Fir branches',
    trunk: 'Tree trunk',
    fairhoof: 'Llama leg',
    fairwool: 'Llama body',
    fairrug: 'Blanket',
    fairtail: 'Tail',
    fairneck: 'Llama neck',
    fairhead: 'Llama head',
    fairhat: 'Bobble hat',
    fairparty: 'Party balloons'
  },
  bags() {
    const F = 0.4,
      W = FAIRW,
      both = f => [f(-1), f(1)],
      row = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
      r3 = v => Math.round(v * 1000) / 1000;
    const fig = (who, x, z, y = F, g = 0) => {
      const c = {
        fairtilly: ['red', 'skin2', 'red'],
        fairhugo: ['orange', 'skin', 'black'],
        fairwobble: ['purple', 'skin', 'teal'],
        fairdip: ['brown', 'skin2', 'brown'],
        fairfluff: ['white', 'skin', 'pink'],
        fairperhaps: ['navy', 'skin2', 'navy'],
        fairdull: ['grey', 'skin', 'gold']
      }[who];
      return [
        ['figbody', [who], c[0], x, y, z, 0, g],
        ['fighead', [who], c[1], x, y + 1.6, z, 0, g],
        ['hat', [who], c[2], x, y + 1.6, z, 0, g],
        ['gear', [who], 'gold', x, y, z, 0, g]
      ];
    };
    const turned =
      (cx, cz) =>
      ([t, a, c, x, y, z, r = 0, g = 0]) => [t, a, c, r3(cx - z), y, r3(cz + x), (r + 3) % 4, g]; // a stall that faces the path
    const quart = (cx, cz, q, f) =>
      [
        [1, 1, 0],
        [1, -1, 1],
        [-1, -1, 2],
        [-1, 1, 3]
      ].map(([a, b, r]) => f(r3(cx + a * q), r3(cz + b * q), r));
    const stall = [12.5, -1.6],
      cart = [12.5, 5.6],
      S = turned(...stall),
      C = turned(...cart),
      side = [-1, 1].map(s => r3(W.z + s * 2.1)),
      legz = [-1, 1].map(s => r3(W.z + s * 3.2));
    const wheel = (t, n, c, z, w) =>
      row(n, i => {
        const q = W[w](i);
        return [t, [i], c[i % c.length], q.x, r3(W.y + q.y), z, 0, 1];
      });
    const hang = f =>
      row(8, j => {
        const [x, y] = W.hang(j);
        return f(r3(x), r3(W.y + y), j);
      });
    return [
      {
        name: 'the fairground',
        steps: [
          {
            say: 'Four base slabs, in picnic green. The whole fair stands on these.',
            parts: [-8, 8].flatMap(x => [-10, 10].map(z => ['base', [16, 20], 'green', x, 0, z]))
          },
          {
            say: 'The main path, from the gate to the big wheel.',
            parts: row(6, i => ['tile', [4, 4], i % 2 ? 'cream' : 'tan', 0, F, 18 - i * 4])
          },
          {
            say: 'A path across, so nobody has to choose between cocoa and the carousel.',
            parts: row(6, i => ['tile', [4, 4], i % 2 ? 'tan' : 'cream', [-12, -8, -4, 4, 8, 12][i], F, 10])
          },
          {
            say: 'Tree trunks along the back. These trees are here for the music.',
            parts: [
              [-13, -14],
              [-9, -17.8],
              [-3.2, -18.2],
              [3.4, -18.2],
              [9.4, -18.2]
            ].map(([x, z]) => ['trunk', [0], 'brown', x, F, z])
          },
          {
            say: 'Lower branches, then the tops. Snow included, sweeping not.',
            parts: [0, 1].flatMap(k =>
              [
                [-13, -14],
                [-9, -17.8],
                [-3.2, -18.2],
                [3.4, -18.2],
                [9.4, -18.2]
              ].map(([x, z]) => ['fairfir', [k], 'green', x, r3(F + 1.7 + k * 1.9), z])
            )
          },
          { say: 'Inspector Dull, safety. Has a form for everything, including fun.', parts: fig('fairdull', -5, 10.4, 0.8) }
        ]
      },
      {
        name: 'the front gate',
        steps: [
          {
            say: 'Two gateposts. Red, cream, red, cream, like a sock.',
            parts: both(s => row(2, i => ['brick', [2, 2], i % 2 ? 'cream' : 'red', s * 3.4, r3(F + i * 1.2), 18.8])).flat()
          },
          {
            say: 'Same again on top. Four bricks a side.',
            parts: both(s => row(2, i => ['brick', [2, 2], i % 2 ? 'cream' : 'red', s * 3.4, r3(F + 2.4 + i * 1.2), 18.8])).flat()
          },
          {
            say: 'Two arch pieces, one from each side. Alone, an arch falls down.',
            parts: [
              ['fairarch', [0], 'red', 3.24, 5.2, 18.8],
              ['fairarch', [3], 'red', -3.24, 5.2, 18.8]
            ]
          },
          {
            say: 'And two in the middle. Now each half leans on the other, and it stays up for a thousand years.',
            parts: [
              ['fairarch', [1], 'cream', 1.34, 6.968, 18.8],
              ['fairarch', [2], 'cream', -1.34, 6.968, 18.8]
            ]
          },
          {
            say: 'Seven bulbs. I tested each one by saying ooh.',
            parts: row(7, i => {
              const a = (Math.PI * (i + 1)) / 8;
              return ['fairbulb', [], 'glow', r3(3.35 * Math.cos(a)), r3(5.2 + 3.35 * Math.sin(a) - 0.25), 19.6];
            })
          },
          { say: 'The star goes on top. It is the first thing anybody sees.', parts: [['fairstar', [1.1], 'gold', 0, 9.5, 18.8]] }
        ]
      },
      {
        name: 'the ticket booth',
        steps: [
          {
            say: 'A floor plate, then the first course. The short bricks fill the sides.',
            parts: [
              ['flat', [4, 4], 'white', 7, F, 16.4],
              ...both(s => ['brick', [4, 1], 'blue', 7, 0.8, 16.4 + s * 1.5]),
              ...both(s => ['brick', [2, 1], 'blue', 7 + s * 1.5, 0.8, 16.4, 1])
            ]
          },
          {
            say: 'Second course. The gap on the path side is the window.',
            parts: [['brick', [4, 1], 'red', 8.5, 2, 16.4, 1], ...both(s => ['brick', [2, 1], 'red', 7, 2, 16.4 + s * 1.5])]
          },
          { say: 'A counter, for leaning on.', parts: [['flat', [4, 1], 'gold', 5.5, 2, 16.4, 1]] },
          {
            say: 'Four posts, two long and two short. The roof does not care, as long as the tops agree.',
            parts: [
              ...both(s => ['fairpost', [2.8], 'white', 5.5, 2.4, 16.4 + s * 1.5]),
              ...both(s => ['fairpost', [2], 'white', 8.5, 3.2, 16.4 + s * 1.5])
            ]
          },
          {
            say: 'The roof plate, then four corner slopes. They all meet at one point.',
            parts: [
              ['flat', [4, 4], 'white', 7, 5.2, 16.4],
              ...[
                [-1, -1, 2],
                [1, -1, 1],
                [-1, 1, 3],
                [1, 1, 0]
              ].map(([x, z, r]) => ['corner', [], x * z > 0 ? 'red' : 'blue', 7 + x, 5.6, 16.4 + z, r])
            ]
          },
          {
            say: 'The sign. It is a ticket, in case the word ticket was not enough.',
            parts: [['fairsign', [0], 'gold', 7, 3.7, 18.15]]
          },
          { say: 'Tilly Stub, tickets. Can fold a map in one go.', parts: fig('fairtilly', -0.7, 7.6, 0.8) }
        ]
      },
      {
        name: 'the carousel',
        steps: [
          {
            say: 'The carousel base comes in quarters. Same part, four turns.',
            parts: quart(W.cx, W.cz, 2.4, (x, z, r) => ['fairring', [], r % 2 ? 'ash' : 'steel', x, F, z, r])
          },
          {
            say: 'The floor on top is the part that turns.',
            parts: quart(W.cx, W.cz, 2.2, (x, z, r) => ['fairdisc', [], r % 2 ? 'cream' : 'tan', x, 0.8, z, r, 10])
          },
          {
            say: 'A mirror drum in the middle, in two halves. It makes a small carousel look like a large one.',
            parts: row(2, i => ['fairdrum', [], i ? 'pink' : 'white', W.cx, r3(1.2 + i * 3.1), W.cz, 0, 10])
          },
          {
            say: 'Four brass poles. Somebody has to polish these, and it is not me.',
            parts: row(4, j => {
              const [x, z] = W.steed(j);
              return ['fairrod', [6.2], 'gold', r3(x), 1.2, r3(z), 0, 10];
            })
          },
          {
            say: 'Four steeds: a reindeer, a hare, a goat and a walrus. They all face the way they are going.',
            parts: row(4, j => {
              const [x, z, r] = W.steed(j);
              return ['fairsteed', [j], ['brown', 'white', 'steel', 'slate'][j], r3(x), 1.8, r3(z), r, 11 + (j % 2)];
            })
          }
        ]
      },
      {
        name: 'the carousel roof',
        steps: [
          {
            say: 'Four red wedges. Leave a gap between each one.',
            parts: quart(W.cx, W.cz, 0, (x, z, r) => [
              'fairwedge',
              [0],
              'red',
              r3(W.cx + [2.4, 1, -2.4, -1][r]),
              7.4,
              r3(W.cz + [1, -2.4, -1, 2.4][r]),
              r,
              10
            ])
          },
          {
            say: 'Four cream ones in the gaps. Now it is a circus sort of colour.',
            parts: quart(W.cx, W.cz, 0, (x, z, r) => [
              'fairwedge',
              [1],
              'cream',
              r3(W.cx + [1, 2.4, -1, -2.4][r]),
              7.4,
              r3(W.cz + [2.4, -1, -2.4, 1][r]),
              r,
              10
            ])
          },
          {
            say: 'Eight bulbs round the rim. They go round as well. It is a very good job.',
            parts: row(8, i => {
              const a = ((i + 0.5) * Math.PI) / 4;
              return ['fairbulb', [], 'glow', r3(W.cx + 5.02 * Math.cos(a)), 7.4, r3(W.cz + 5.02 * Math.sin(a)), 0, 10];
            })
          },
          { say: 'One flag on top.', parts: [['fairfinial', [], 'teal', W.cx, 9.62, W.cz, 0, 10]] }
        ]
      },
      {
        name: 'the loading deck',
        steps: [
          {
            say: 'Six plates for the deck. This is where people get on.',
            parts: [-12, -8].flatMap(z => [-4, 0, 4].map(x => ['flat', [4, 4], 'steel', x, F, z]))
          },
          {
            say: 'Boards over them, and a low step along the front.',
            parts: [
              ...[-12, -8].flatMap((z, j) =>
                [-4, 0, 4].map((x, i) => ['tile', [4, 4], (i + j) % 2 ? 'cream' : 'tan', x, 0.8, z])
              ),
              ...[-4, 0, 4].map(x => ['tile', [4, 2], 'red', x, F, -5])
            ]
          },
          {
            say: 'Four footings for the wheel, and two railings for the elbows.',
            parts: [
              ...both(s => legz.map(z => ['fairfoot', [], 'slate', s * 7.2, F, z])).flat(),
              ...both(s => ['rail', [4], 'gold', s * 5.8, 1.2, -8, s < 0 ? 3 : 1])
            ]
          },
          {
            say: 'The lower legs. They lean in, and that is on purpose.',
            parts: legz.flatMap(z => both(s => ['fairleg', [s, 0], 'blue', r3((s * (W.leg(0.8) + W.leg(7.5))) / 2), 0.8, z]))
          },
          {
            say: 'Upper legs. Two legs and the ground make a triangle, and a triangle cannot be pushed over.',
            parts: legz.flatMap(z => both(s => ['fairleg', [s, 1], 'blue', r3((s * (W.leg(7.5) + W.leg(14.2))) / 2), 7.5, z]))
          },
          {
            say: 'A brace on each side, then the bearings that will hold the axle.',
            parts: [
              ...legz.map(z => ['fairbrace', [], 'gold', 0, 7.1, z]),
              ...legz.map(z => ['fairbearing', [], 'slate', 0, 14.2, z])
            ]
          }
        ]
      },
      {
        name: 'the big wheel',
        steps: [
          { say: 'The axle. One part, and the whole wheel hangs on it.', parts: [['fairaxle', [], 'steel', 0, 15, W.z, 0, 1]] },
          { say: 'Two hubs, one at each side.', parts: side.map(z => ['fairhub', [], 'red', 0, 14.25, z, 0, 1]) },
          {
            say: 'Eight spokes for the back. Each one is cut for its own angle.',
            parts: wheel('fairspoke', 8, ['white', 'pink'], side[0], 'spoke')
          },
          {
            say: 'Eight for the front. Same angles, better view.',
            parts: wheel('fairspoke', 8, ['white', 'pink'], side[1], 'spoke')
          },
          {
            say: 'The back rim, in eight pieces. Start at the bottom and go round.',
            parts: wheel('fairrim', 8, ['red', 'gold'], side[0], 'rim')
          },
          {
            say: 'The front rim. That is a circle now. Well done, circles are hard.',
            parts: wheel('fairrim', 8, ['red', 'gold'], side[1], 'rim')
          },
          {
            say: 'Inner rings, four pieces a side. They stop the spokes from gossiping.',
            parts: [
              ...wheel('fairhoop', 4, ['teal'], r3(side[0] - 0.3), 'hoop'),
              ...wheel('fairhoop', 4, ['teal'], r3(side[1] + 0.3), 'hoop')
            ]
          },
          {
            say: 'Eight bars across, from rim to rim. Each one carries a gondola.',
            parts: hang((x, y) => ['fairbar', [], 'steel', x, r3(y - 0.16), W.z, 0, 1])
          },
          {
            say: 'Sixteen bulbs round the front. You can see these from the workshop. I know, because I keep looking.',
            parts: row(16, i => {
              const [x, y] = W.P(9, ((i + 0.5) * Math.PI) / 8);
              return ['fairbulb', [], i % 2 ? 'glow' : 'gold', r3(x), r3(W.y + y - 0.25), r3(side[1] + 0.25), 0, 1];
            })
          },
          { say: 'And a star on the front of the axle.', parts: [['fairstar', [2], 'gold', 0, 13.5, r3(W.z + 4.45), 0, 1]] }
        ]
      },
      {
        name: 'the gondolas',
        steps: [
          {
            say: 'Eight roofs first. They hook over the bars, so they always hang straight down.',
            parts: hang((x, y, j) => ['fairtop', [], ['red', 'teal', 'gold', 'purple'][j % 4], x, r3(y - 1.35), W.z, 0, 2 + j])
          },
          {
            say: 'Posts. Four to a gondola, already joined at the top.',
            parts: hang((x, y, j) => ['fairposts', [], 'white', x, r3(y - 3.9), W.z, 0, 2 + j])
          },
          {
            say: 'And the gondolas. The weight is at the bottom and the hook is at the top. That is the whole secret of level.',
            parts: hang((x, y, j) => ['fairtub', [], ['red', 'teal', 'gold', 'purple'][j % 4], x, r3(y - 5.2), W.z, 0, 2 + j])
          },
          {
            say: 'Wobble, juggler. Would like the first ride, and is already in it.',
            parts: (() => {
              const [x, y] = W.hang(2);
              return fig('fairwobble', r3(x), W.z, r3(W.y + y - 4.9), 4);
            })()
          }
        ]
      },
      {
        name: 'the balloon',
        steps: [
          {
            say: 'A mooring plate, and a basket. The basket is woven, and so is the plan.',
            parts: [
              ['fairmoor', [], 'slate', W.bx, F, W.bz],
              ['fairbasket', [], 'tan', W.bx, 0.8, W.bz, 0, 15]
            ]
          },
          {
            say: 'Ropes, then the burner between them.',
            parts: [
              ['fairropes', [], 'brown', W.bx, 2.3, W.bz, 0, 15],
              ['fairburner', [], 'steel', W.bx, 4.7, W.bz, 0, 15]
            ]
          },
          {
            say: 'The skirt of the balloon, in two halves.',
            parts: [0, 2].map(r => ['fairband', [0], 'gold', W.bx, 6.2, r3(W.bz + (r ? -0.6 : 0.6)), r, 15])
          },
          {
            say: 'It gets wider. This is where the hot air goes in.',
            parts: [0, 2].map(r => ['fairband', [1], 'red', W.bx, 7.2, r3(W.bz + (r ? -0.6 : 0.6)), r, 15])
          },
          {
            say: 'Widest here. This is where the hot air stays.',
            parts: [0, 2].map(r => ['fairband', [2], 'teal', W.bx, 9.4, r3(W.bz + (r ? -0.6 : 0.6)), r, 15])
          },
          {
            say: 'The top, and a crown to close it.',
            parts: [
              ...[0, 2].map(r => ['fairband', [3], 'red', W.bx, 11.8, r3(W.bz + (r ? -0.6 : 0.6)), r, 15]),
              ['faircrown', [], 'gold', W.bx, 13.4, W.bz, 0, 15]
            ]
          },
          { say: 'Captain Updraft, balloonist. Has never been lost, only early.', parts: fig('fairdip', -7, 11.2, 0.8) }
        ]
      },
      {
        name: 'the duck stall',
        steps: [
          {
            say: 'A floor, and the back wall with the good stripes.',
            parts: [
              ['flat', [6, 4], 'cream', 0, F, 0],
              ['fairboard', [], 'teal', 0, 0.8, -1.8]
            ].map(S)
          },
          {
            say: 'Two shelves for prizes. They are out of reach, which is how you know they are good.',
            parts: [2.6, 4].map(y => S(['fairshelf', [], 'white', 0, y, -1.15]))
          },
          {
            say: 'Prizes: two bears, two penguins and one very large sock.',
            parts: [
              [0, -1.8, 2.8],
              [1, 0, 2.8],
              [0, 1.8, 2.8],
              [2, -1.1, 4.2],
              [1, 1.1, 4.2]
            ].map(([k, x, y]) => S(['fairprize', [k], ['brown', 'slate', 'red'][k], x, y, -1.15]))
          },
          {
            say: 'The pond, and four ducks. The ducks are employed here and get weekends.',
            parts: [
              ['fairpond', [], 'blue', 0, 0.8, 0.45],
              ...[
                [-1.6, 0.2],
                [-0.5, 0.8],
                [0.6, 0.1],
                [1.6, 0.7]
              ].map(([x, z]) => ['fairduck', [], 'gold', x, 1.5, z])
            ].map(S)
          },
          {
            say: 'Two posts, then the awning. The slope is for rain and also for style.',
            parts: [...both(s => ['fairpost', [4.6], 'white', s * 2.7, 0.8, 1.7]), ['fairawn', [6, 4], 'red', 0, 5.4, 0]].map(S)
          },
          {
            say: 'A duck on the sign. Every duck in the pond says it is them.',
            parts: [S(['fairsign', [1], 'gold', 0, 5.9, 1.65])]
          }
        ]
      },
      {
        name: 'the sweet cart',
        steps: [
          { say: 'The cart. The wheels are decorative, but do not tell them.', parts: [C(['faircart', [], 'pink', 0, F, -0.4])] },
          {
            say: 'A popcorn machine, two jars and three sticks of candyfloss.',
            parts: [
              ['fairpop', [], 'red', -1.2, 2.2, -0.5],
              ['fairjar', [], 'lime', 0.1, 2.2, -1],
              ['fairjar', [], 'orange', 0.1, 2.2, -0.1],
              ...[0.8, 1.2, 1.6].map((x, i) => ['fairfloss', [], ['pink', 'glass', 'pink'][i], x, 2.2, i % 2 ? 0.1 : -0.8])
            ].map(C)
          },
          {
            say: 'Posts and a striped awning. Sugar melts in the sun. So do I.',
            parts: [...both(s => ['fairpost', [3.4], 'white', s * 2.2, 2.2, 0.2]), ['fairawn', [5, 3], 'pink', 0, 5.6, -0.4]].map(
              C
            )
          },
          { say: 'Three stools. Sit, chew, reflect.', parts: [-1.7, 0, 1.7].map(x => C(['stool', [], 'teal', x, F, 3.2])) },
          { say: 'Fluff, sweet maker. Nobody is sure where the hair ends.', parts: fig('fairfluff', 8, 11, 0.8) }
        ]
      },
      {
        name: 'the fortune tent',
        steps: [
          {
            say: 'Four curved walls for the fortune tent.',
            parts: quart(12.4, -13.4, 1.8, (x, z, r) => ['fairwall', [], 'purple', x, F, z, r])
          },
          {
            say: 'Four roof panels, and a moon. The moon is not to scale.',
            parts: [
              ...quart(12.4, -13.4, 1.4, (x, z, r) => ['fairroof', [], r % 2 ? 'navy' : 'purple', x, 3.8, z, r]),
              ['fairmoon', [], 'gold', 12.4, 6.2, -13.4]
            ]
          },
          {
            say: 'A door, a table, and a ball full of stars. Two of the stars are mine.',
            parts: [
              ['fairdrape', [], 'gold', 12.4, F, -10.65],
              ['fairround', [], 'navy', 12.4, F, -8],
              ['orb', [], 'purple', 12.4, 1.7, -8]
            ]
          },
          {
            say: 'Madame Perhaps, fortunes. Right about half the time, and very gracious about the rest.',
            parts: fig('fairperhaps', 14.4, -7.2)
          },
          {
            say: 'The strength test. A pad, a tall scale and a bell.',
            parts: [
              ['fairpad', [], 'red', 7, F, 1.4],
              ['fairscale', [0], 'white', 7, 0.8, 0.6],
              ['fairscale', [1], 'white', 7, 4, 0.6],
              ['fairbell', [], 'gold', 7, 7.2, 0.6]
            ]
          },
          { say: 'Gentle Hugo, strongman. Rings the bell by asking nicely.', parts: fig('fairhugo', 5.8, 4.4) }
        ]
      },
      {
        name: 'the lights and the llama',
        steps: [
          {
            say: 'Six lamp posts down the main path.',
            parts: [12.7, 6.2, -0.4].flatMap(z => both(s => ['fairlamp', [], 'navy', s * 3.4, F, z]))
          },
          {
            say: 'String lights from post to post. Two long runs a side.',
            parts: both(s => [
              ['fairstring', [6.5], 'black', s * 3.4, 6.5, 9.45, 1],
              ['fairstring', [6.6], 'black', s * 3.4, 6.5, 2.9, 1]
            ]).flat()
          },
          {
            say: 'And three across. Stand underneath and look up. That is an instruction.',
            parts: [12.7, 6.2, -0.4].map(z => ['fairstring', [6.8], 'black', 0, 6.5, z])
          },
          {
            say: 'Now Crumpet. Four legs, all of them his.',
            parts: both(s => [-1.2, 1.2].map(z => ['fairhoof', [], 'cream', 13 + s * 0.7, F, 15.6 + z, 0, 13])).flat()
          },
          {
            say: 'A lot of wool, a tail, and a blanket he picked himself.',
            parts: [
              ['fairwool', [], 'cream', 13, 2, 15.6, 0, 13],
              ['fairtail', [], 'cream', 13, 3.1, 13.5, 0, 13],
              ['fairrug', [], 'red', 13, 3.78, 15.3, 0, 13]
            ]
          },
          {
            say: 'Neck, then head. He is already looking at you.',
            parts: [
              ['fairneck', [], 'cream', 13, 3.3, 16.9, 0, 14],
              ['fairhead', [], 'cream', 13, 5.9, 17.3, 0, 14]
            ]
          },
          {
            say: 'A bobble hat, and balloons on a string. Last parts. Then find the button that starts it all.',
            parts: [
              ['fairhat', [], 'teal', 13, 7, 17.15, 0, 14],
              ['fairparty', [], 'red', 13, 3.6, 14.6, 0, 13]
            ]
          }
        ]
      }
    ];
  }
};
