/* The words and settings around the engine. Change the elf's name or what they say here. The kid's name, badge and
   Santa's lines are not here. They come from the family's own setup (window.ELF_FAMILY, put there by src/play.js before this runs). */
const FAMILY = self.ELF_FAMILY;
let asker = null; // whose request is being sent. One that waited for the line goes out under the name of the child who asked
const CONFIG = {
  guide: 'Juniper Volt', // the elf engineer who talks them through it
  guideJob: 'Chief Fabrication Engineer',
  players: FAMILY.players, // { k1: { name, scan, list?, welcome, santa: [...], ending, set?, last? } }
  first: FAMILY.first,
  saveKey: 'elf-tech-' + FAMILY.id, // where this family's progress is kept on this device
  // The engineer, right after Santa.
  guideHello: [
    '{guide}, {job}. I keep 24 printers running on cocoa and strong opinions.',
    'You have engineer access tonight, {name}. First stop is the blueprint. Measure twice, print once, blame the reindeer.'
  ],
  // The signal climbs from the family's part of the world to the Pole in four hops.
  stops: [0, 0.232, 0.459, 0.703, 1].map((k, i) => [
    FAMILY.start[0] + (90 - FAMILY.start[0]) * k,
    FAMILY.start[1] + [0, 5, 12, 21, 27][i]
  ]),
  turn: -2.042 - (FAMILY.start[1] * Math.PI) / 180, // turns the globe so that the start is in view
  server: {
    on: true,
    every: 15000,
    call: (what, opts) => FAMILY.call(what, opts, what === 'ask' ? asker : DATA.who),
    path: 'ask',
    hello: 'hello',
    type: 'application/json',
    limit: 400,
    body(a) {
      asker = Object.keys(DATA.players).find(k => (DATA.players[k].asks || []).includes(a)) || DATA.who;
      return a.note ? `${a.set}. ${a.note}` : a.set;
    },
    ok: reply => reply.ok === true
  }
};
// Recordings of real bricks can replace the made-up sounds: put the files in play/ and name them here,
// like snap: ['snap1.mp3', 'snap2.mp3']. Leave a list empty to keep the built-in sound.
const RECORDINGS = { snap: [], unsnap: [], clatter: [] };
let WHO = CONFIG.players[CONFIG.first]; // whoever is playing now
// a page for people we don't know puts a few lines another way. For a family there are none
const REWORD = new Map(FAMILY.reword || []),
  OURS = new RegExp([...REWORD.keys()].join('|') || '(?!)', 'g');
const sayName = s =>
  s
    .replaceAll('{Hello}', 'Hello, ' + WHO.name)
    .replaceAll('{name}', WHO.name)
    .replaceAll('{guide}', CONFIG.guide)
    .replaceAll('{job}', CONFIG.guideJob)
    .replace(OURS, s => REWORD.get(s));
