/* ===== every set has its own sound. TUNES[set id] = {
     voice, notes    the instrument and the notes (low to high) for a finished step, a found cog and the quiet music
     pick            the short tune when a box is picked. It is the set's own theme, and it comes back when a step of the quest is solved
     bag             a bag is finished, or something else worth a cheer
     done            the whole set is finished, or its secret is found. The big one: once through, about five seconds, and only the first time
     music           { beat, on, bar, bass, drum } the quiet line while building: seconds a beat, which beats of the bar may have a note, how long the bar is, the low notes under it, the drums
     gate            the sound of the front doors: a name in SND, or a function }
   A song is [seconds a beat, part, part, ...]. A part is a string: the voice (with *loudness if needed), then the notes as key numbers (60 is middle C).
   62 one beat, 62:3 three beats, 60+64+67:2 a chord, . a rest. The voice "drum" takes letters instead of numbers */
const TUNES = {};
const VOICE = (() => {
  const t = SND.tone,
    z = SND.noise;
  return {
    // f pitch, v loudness, w when, d how long
    reed(f, v, w, d) {
      t(f, d * 1.25, 'sawtooth', v * 0.28, w, f * 1.004);
      t(f, d * 1.3, 'triangle', v, w);
      z(d, f * 2, 9, v * 0.5, w);
    },
    bell(f, v, w, d) {
      d = Math.max(d, 0.9);
      t(f, d, 'sine', v, w);
      t(f * 2.76, d * 0.5, 'sine', v * 0.35, w);
      t(f * 5.4, d * 0.22, 'sine', v * 0.18, w);
    },
    glock(f, v, w, d) {
      t(f, 0.8, 'sine', v, w);
      t(f * 3.93, 0.16, 'sine', v * 0.3, w);
      z(0.012, 7000, 1, v * 0.8, w);
    },
    pluck(f, v, w, d) {
      d = Math.max(d, 0.35);
      t(f, d, 'triangle', v * 1.1, w);
      t(f * 2, d * 0.4, 'sawtooth', v * 0.16, w);
      z(0.014, f * 6, 2, v, w);
    },
    banjo(f, v, w, d) {
      t(f, 0.3, 'sawtooth', v * 0.42, w);
      t(f * 2, 0.16, 'square', v * 0.2, w);
      t(f * 3.01, 0.08, 'triangle', v * 0.4, w);
      z(0.018, f * 7, 3, v * 1.6, w);
    },
    brass(f, v, w, d) {
      t(f * 0.985, d * 1.1, 'sawtooth', v * 0.34, w, f);
      t(f * 1.004, d * 1.15, 'sawtooth', v * 0.26, w);
      t(f, d * 1.1, 'triangle', v * 0.8, w);
      t(f * 2, d * 0.7, 'square', v * 0.07, w + 0.02);
    },
    organ(f, v, w, d) {
      for (const [k, g] of [
        [1, 0.6],
        [2, 0.34],
        [3, 0.16],
        [0.5, 0.3]
      ])
        t(f * k, d * 1.5, 'sine', v * g, w);
    },
    pipes(f, v, w, d) {
      t(f, d * 1.3, 'square', v * 0.2, w);
      t(f * 2, d * 1.2, 'triangle', v * 0.5, w);
      t(f * 1.007, d * 1.3, 'triangle', v * 0.5, w);
      z(0.03, f * 3, 3, v * 0.6, w);
    },
    guitar(f, v, w, d) {
      for (const [k, g] of [
        [1, 0.34],
        [1.498, 0.22],
        [2.004, 0.14]
      ])
        t(f * k, d * 1.35, 'sawtooth', v * g, w);
      t(f, d, 'square', v * 0.16, w);
    },
    wood(f, v, w, d) {
      t(f, 0.28, 'sine', v * 1.5, w, f * 0.985);
      t(f * 3.9, 0.06, 'sine', v * 0.5, w);
      z(0.02, f * 3, 2, v * 1.2, w);
    },
    glass(f, v, w, d) {
      for (const [k, e] of [
        [0, 1],
        [0.26, 0.38],
        [0.52, 0.15]
      ]) {
        t(f * 0.97, Math.max(0.5, d * 1.5), 'sine', v * e, w + k, f);
        t(f * 1.5, d, 'sine', v * 0.2 * e, w + k);
      }
    },
    squeeze(f, v, w, d) {
      t(f * 0.994, d * 1.35, 'sawtooth', v * 0.22, w);
      t(f * 1.007, d * 1.35, 'sawtooth', v * 0.22, w);
      t(f, d * 1.3, 'square', v * 0.16, w);
      t(f, d * 1.2, 'triangle', v * 0.5, w);
    },
    sonar(f, v, w, d) {
      for (const [k, e] of [
        [0, 1],
        [0.34, 0.4],
        [0.68, 0.16]
      ]) {
        t(f, 1.3, 'sine', v * e, w + k);
        t(f * 2.01, 0.3, 'sine', v * 0.2 * e, w + k);
      }
    },
    harp(f, v, w, d) {
      t(f, Math.max(1.1, d * 1.6), 'sine', v, w);
      t(f * 2, 0.4, 'triangle', v * 0.24, w);
      z(0.02, f * 4, 4, v * 0.5, w);
    },
    steam(f, v, w, d) {
      t(f * 0.96, d * 1.4, 'triangle', v * 0.6, w, f);
      t(f * 1.006, d * 1.4, 'sawtooth', v * 0.12, w);
      z(d, f * 2, 14, v * 1.1, w);
    },
    chime(f, v, w, d) {
      t(f, 0.7, 'sine', v, w);
      t(f * 2.02, 0.4, 'sine', v * 0.4, w);
      t(f * 4.1, 0.1, 'square', v * 0.08, w);
    },
    chip(f, v, w, d) {
      t(f, d * 1.1, 'square', v * 0.4, w);
    },
    beep(f, v, w, d) {
      t(f, d * 1.2, 'square', v * 0.3, w);
      t(f, d * 1.2, 'sine', v * 0.7, w);
    },
    bass(f, v, w, d) {
      t(f, d * 1.3, 'triangle', v * 1.7, w);
      t(f * 2, d * 0.6, 'sine', v * 0.5, w);
    }
  };
})();
const DRUM = (() => {
  const t = SND.tone,
    z = SND.noise;
  return {
    // one letter, one hit
    k: (v, w) => {
      t(130, 0.2, 'sine', v * 3, w, 45);
      z(0.03, 300, 1, v, w);
    },
    s: (v, w) => {
      z(0.14, 2100, 0.7, v * 1.8, w);
      t(190, 0.07, 'triangle', v, w, 120);
    },
    h: (v, w) => z(0.04, 7200, 2, v * 1.3, w),
    t: (v, w) => {
      t(118, 0.24, 'sine', v * 2.4, w, 78);
      z(0.03, 400, 2, v, w);
    },
    T: (v, w) => {
      t(205, 0.2, 'sine', v * 2, w, 140);
      z(0.03, 700, 2, v, w);
    },
    b: (v, w) => {
      for (const f of [6400, 7600, 8900]) z(0.09, f, 9, v * 1.3, w);
    }, // kick, snare, hat, low and high tom, sleigh bells
    c: (v, w) => {
      z(0.5, 5200, 0.6, v * 1.3, w, 7600);
    },
    g: (v, w) => {
      [98, 147.3, 211, 294.6].forEach((f, i) => t(f, 2.2 - i * 0.35, 'sine', (v * 1.4) / (1 + i * 0.6), w));
    },
    p: (v, w) => {
      t(320, 0.3, 'triangle', v * 1.6, w);
      t(870, 0.12, 'sine', v * 0.9, w);
      z(0.02, 2600, 3, v * 1.6, w);
    }, // cymbal, gong, a knock on a pipe
    o: (v, w) => t(300, 0.11, 'sine', v * 1.5, w, 950),
    x: (v, w) => {
      z(0.16, 900, 0.9, v * 2.2, w, 380);
      z(0.06, 4200, 1, v * 0.7, w);
    },
    r: (v, w) => {
      t(88, 0.8, 'sawtooth', v * 1.1, w, 46);
      z(0.8, 380, 1.4, v * 2, w, 170);
    },
    n: (v, w) => {
      t(170, 0.07, 'square', v * 0.9, w, 80);
      z(0.03, 1300, 1, v * 2.4, w);
    },
    w: (v, w) => z(0.5, 420, 1.2, v * 2, w, 2800)
  };
})(); // bubble, chuff, roar, knocker, whoosh

// Santa's elves use this one for a set that has not brought its own yet
TUNES.elf = {
  voice: 'bell',
  notes: [60, 62, 64, 67, 69, 72, 74, 76, 79, 81],
  gate: 'swoosh',
  pick: [0.11, 'bell 72 76 79 84:3'],
  bag: [0.12, 'bell 67 72 76 79 76 79 84:4', 'bass 48:3 43:3 48:4'],
  done: [0.14, 'bell 67 72 76 79:2 76 77 81:2 79 76 74 79 77 74 72:6', 'bass 48:4 53:4 43:4 43:3 48:6'],
  music: { beat: 0.24, bar: 16, on: [0, 3, 6, 8, 11, 14], bass: [48, 43], drum: 'h.......h.......' }
};

// the pyramid: a reed pipe, a hand drum and a gong at the end
TUNES.scorpion = {
  voice: 'reed',
  notes: [50, 57, 62, 63, 66, 67, 69, 70, 73, 74],
  gate: 'stone',
  pick: [0.16, 'reed 62 63 66 67 66:3', 'drum k . t T k:3'],
  bag: [0.15, 'reed 62 66 67 69 70 69 67 66 69:2 74:4', 'bass 38:4 45:4 38:6', 'drum k . t T k . t T k T g:4'],
  done: [
    0.15,
    'reed 62:2 63 66 67:2 66 67 69 70 69 67 66:2 63:2 62 66 69 74:2 73 74 75 78:2 75 73 74:6',
    'pluck*.8 .:16 57 62 66 69:2 69 70 70 73:2 70 67 66:6',
    'bass 38:4 38:4 45:4 38:4 38:4 43:4 45:4 38:6',
    'drum k . t T k . t T k . t T k t T T k . t T k . t T k T T T g:6'
  ],
  music: { beat: 0.21, bar: 16, on: [0, 3, 4, 6, 8, 11, 12, 14], bass: [38, 45], drum: 'k...T.k...k.T...', play: 'pluck' }
};
// the Skyguard: brass and a parade drum, as if somebody important has just landed on the roof
TUNES.skyguard = {
  voice: 'brass',
  notes: [46, 53, 58, 60, 62, 65, 67, 70, 72, 74],
  gate: 'swoosh',
  pick: [0.12, 'brass 58 58 65:2 70:4', 'brass*.7 53 53 62:2 65:4', 'drum s s s:2 k:4'],
  bag: [
    0.12,
    'brass 53 58 62 65:3 62 65 67:2 65 62 70:5',
    'brass*.6 50 53 58 62:3 58 62 63:2 62 58 65:5',
    'bass 46:6 51:4 53:2 46:5',
    'drum s s s k:3 s s k:2 s s c:5'
  ],
  done: [
    0.14,
    'brass 58:2 62 65:3 63 62 60:2 63 67:3 65 63 62:2 65 70:3 72 74 72 70 77:7',
    'brass*.6 53:2 58 62:3 60 58 57:2 60 63:3 62 60 58:2 62 65:3 69 70 69 65 74:7',
    'bass 46:6 51:8 46:8 53:4 46:7',
    'drum k . s k . s k . s . k s s . k . s . k s s . s s s s c:7'
  ],
  music: { beat: 0.2, bar: 16, on: [0, 2, 4, 7, 8, 12, 14], bass: [46, 51], drum: 'k...h.h.s...h.hh' }
};
// Emberkeep: a lute by a fire, and an organ somewhere below that nobody admits to playing
TUNES.emberkeep = {
  voice: 'pluck',
  notes: [50, 53, 57, 60, 62, 64, 65, 67, 69, 72],
  gate: 'stone',
  pick: [0.15, 'pluck 50 57 62 65 64 60 62:3', 'organ*.7 38+45:6 38+50:3'],
  bag: [0.15, 'pluck 62 64 65 69 67 65 64 60 62 57 62:4', 'organ*.6 50+57:4 48+55:4 50+57:6', 'drum t . . t T . t . t . t:4'],
  done: [
    0.145,
    'pluck 50 57 62 65 69:2 67 65 64 60 64 67 65:2 64 62 65 69 74 72 69:2 67 65 64 65 62 61 62:7',
    'organ*.55 50+57+62:4 50+57+65:4 48+55+64:4 45+57+60:4 46+53+62:4 48+55+64:4 45+52+61:4 38+50+57+66:7',
    'drum t . . t t . T . t . . t t . T . t . . t t . T T t t t t r:7'
  ],
  music: { beat: 0.25, bar: 12, on: [0, 2, 3, 5, 6, 8, 9, 11], bass: [38, 48], drum: 't.....t..t..' }
};
// the carnival: steam organ, always a waltz
TUNES.carnival = {
  voice: 'pipes',
  notes: [55, 59, 62, 64, 67, 71, 74, 76, 79, 83],
  gate: 'swoosh',
  pick: [0.12, 'pipes 67 71 74 79:3 83:3', 'pipes*.5 43 59+62 59+62 38 59+62 59+62 43:3', 'drum k h h k h h c:3'],
  bag: [
    0.13,
    'pipes 74:2 71 67 71 74 76:2 74 72:2 69 66 69 72 79:5',
    'pipes*.5 43 59+62 59+62 47 59+62 59+62 48 60+64 60+64 45 57+60 57+60 38 57+60 57+60 43:5',
    'drum k h h k h h k h h k h h s s s c:5'
  ],
  done: [
    0.125,
    'pipes 67 71 74 79:3 78 76 74 76:3 72 76 79 84:3 83 81 79 78:3 79 74 71 67 69 71 74 78 81 79:7',
    'pipes*.5 43 59+62 59+62 38 59+62 59+62 43 59+62 59+62 48 60+64 60+64 48 60+64 60+64 45 60+64 60+64 38 57+60 57+60 38 57+60 57+60 43 59+62 59+62 47 59+62 59+62 38 57+60 57+60 43:7',
    'drum k h h k h h k h h k h h k h h k h h k h h k h h k h h k h h s s s c:7'
  ],
  music: { beat: 0.23, bar: 12, on: [0, 2, 3, 5, 6, 8, 9], bass: [43, 38], drum: 'k.h.h.k.h.h.' }
};
// the race track: three red lights, one green one
TUNES.racetrack = {
  voice: 'guitar',
  notes: [45, 48, 50, 52, 55, 57, 60, 62, 64, 67],
  gate: 'lift',
  pick: [0.1, 'beep 69 . . 69 . . 69 . . 81:5', 'guitar*.8 .:9 45:6', 'drum .:9 k h s h k'],
  bag: [
    0.11,
    'guitar 45 45 57 45 55 45 52 54 57 . 60 62 57:5',
    'bass 33:2 33:2 33:2 33:2 36:2 38:2 33:5',
    'drum k h s h k h s h k k s s c:5'
  ],
  done: [
    0.115,
    'guitar 45 45 57 45 55 45 52 54 45 45 57 45 60 59 57 55 50 50 62 50 60 57 55 57 52 52 64 62 60 59 55 52 57:8',
    'bass 33:2 33:2 33:2 33:2 33:2 33:2 33:2 33:2 38:2 38:2 38:2 38:2 40:2 40:2 40:2 40:2 33:8',
    'drum k h s h k h s h k h s h k h s h k h s h k h s h k h s h s s s s c:8'
  ],
  music: { beat: 0.15, bar: 16, on: [0, 3, 6, 8, 10, 11, 14], bass: [33, 38], drum: 'k.h.s.h.k.h.s.hh', play: 'pluck' }
};
// the dinosaur valley: hollow logs, and something large that would like to join in
TUNES.dinovalley = {
  voice: 'wood',
  notes: [45, 48, 50, 52, 55, 57, 60, 62, 64, 67],
  gate: 'thud',
  pick: [0.13, 'wood 57 60 . 57 62 . 64:3', 'drum t . T t . T r:3'],
  bag: [
    0.13,
    'wood 57 57 60 62 . 64 62 60 57 . 64 67 69:4',
    'wood*.7 45 . 48 50 . 52 50 48 45 . 52 55 57:4',
    'drum t . T t T . t . T t t T r:4'
  ],
  done: [
    0.14,
    'wood 57 . 57 60 62 . 64 . 67 64 62 60 62 . 57 . 60 . 60 62 64 . 67 . 69 72 69 67 64 67 69:6',
    'wood*.7 45 . 45 48 50 . 52 . 55 52 50 48 50 . 45 . 48 . 48 50 52 . 55 . 57 60 57 55 52 55 57:6',
    'drum t . T t t . T . t . T t t . T T t . T t t . T . t t T T t T r:6'
  ],
  music: { beat: 0.19, bar: 16, on: [0, 2, 3, 6, 8, 10, 11, 14], bass: [45, 48], drum: 't..T..t.t..T.T..' }
};
// the moon base: a glass voice with a long way to go, and its own echo
TUNES.moonbase = {
  voice: 'glass',
  notes: [52, 59, 64, 66, 68, 70, 71, 75, 76, 80],
  gate: 'swoosh',
  pick: [0.17, 'glass 64 70 71 78:4', 'bass*.6 40:7'],
  bag: [0.17, 'glass 64 68 70 75 71:2 76:5', 'bass*.6 40:4 42:3 40:5', 'beep*.3 .:4 88 . 88 . 88'],
  done: [
    0.185,
    'glass 64:2 71:2 70 68 66:2 68 70 75:2 71:2 76 78 80:2 83 82 76:7',
    'organ*.4 40+52+59:8 42+54+58:6 40+52+59:5 40+52+64+68:7',
    'beep*.25 .:8 88 . 88 .:7 88 . 88 .:3 88 . 88'
  ],
  music: { beat: 0.34, bar: 16, on: [0, 3, 5, 8, 11, 13], bass: [40, 42], drum: '' }
};
// the pirate ship: a squeezebox that has been in the sea at least once
TUNES.pirateship = {
  voice: 'squeeze',
  notes: [50, 54, 57, 60, 62, 64, 66, 69, 71, 72],
  gate: 'thud',
  pick: [0.12, 'squeeze 69 66 62 64 66 64 62:3', 'bass 38:3 45:3 38:3', 'drum k . T k . T k:3'],
  bag: [
    0.12,
    'squeeze 62 66 69 71 69 66 67 64 60 64 66 67 69:2 66 62:4',
    'bass 38:3 38:3 48:3 48:3 45:3 38:4',
    'drum k . T k . T k . T k . T k T T k:4'
  ],
  done: [
    0.12,
    'squeeze 69 66 62 64 66 64 62:2 62 66 69 71 72 71 69 71 69 67 66:2 62 69 66 62 64 66 64 60 64 67 72:2 71 69 66 64 62:6',
    'bass 38:3 45:3 38:3 38:3 48:3 45:3 38:3 38:3 45:3 48:3 48:3 45:3 38:6',
    'drum k . T k . T k . T k . T k . T k . T k . T k . T k . T k . T k T T k T T k:6'
  ],
  music: { beat: 0.2, bar: 12, on: [0, 2, 3, 5, 6, 8, 9, 11], bass: [38, 48], drum: 'k..T..k..T.T' }
};
// Santa's workshop: small bells on everything. The big one is the first line of Jingle Bells (1857), once
TUNES.santaworkshop = {
  voice: 'glock',
  notes: [64, 67, 69, 72, 74, 76, 79, 81, 84, 86],
  gate: 'sleighcreak',
  pick: [0.13, 'glock 79 . 76 79 84:4', 'drum b . b . b . b'],
  bag: [
    0.13,
    'glock 72 76 79 81 79 . 76 . 77 74 71 74 84:4',
    'bass 48:2 52:2 53:2 48:2 43:4 48:4',
    'drum b . b . b . b . b . b . b . b'
  ],
  done: [
    0.13,
    'glock 76:2 76:2 76:4 76:2 76:2 76:4 76:2 79:2 72:3 74 76:8',
    'bass*.8 48:4 43:4 48:4 43:4 48:4 43:4 48:8',
    'drum b . b . b . b . b . b . b . b . b . b . b . b . b'
  ],
  music: { beat: 0.24, bar: 16, on: [0, 2, 4, 6, 8, 11, 12, 14], bass: [48, 43], drum: 'b...b...b...b.b.' }
};
// the undersea lab: one ping, a harp, and bubbles. Everything down there is a little slower
TUNES.undersealab = {
  voice: 'harp',
  notes: [45, 50, 52, 57, 59, 62, 64, 69, 71, 74],
  gate: 'swoosh',
  pick: [0.16, 'sonar 81:6', 'harp .:2 57 62 64 71:4', 'drum . . o . o o'],
  bag: [0.16, 'harp 50 57 62 64 69 71 74 71 69 76:5', 'sonar*.6 .:9 81:5', 'bass*.6 38:5 43:4 38:5', 'drum .:4 o . o . . o o'],
  done: [
    0.148,
    'harp 50 57 62 64 69:2 71 69 55 59 62 66 71:2 74 71 52 59 64 67 71:2 74 76 78:2 76 74 81:7',
    'organ*.35 38+50:8 43+50:8 40+52:8 45+52:4 38+50+57+64:7',
    'sonar*.5 .:28 86:5',
    'drum .:6 o . .:6 o o .:5 o . . . o o o'
  ],
  music: { beat: 0.3, bar: 16, on: [0, 1, 2, 3, 6, 8, 9, 10, 13], bass: [38, 43], drum: '.......o.....o..' }
};
// the train station: two short on the whistle, then the wheels
TUNES.trainstation = {
  voice: 'banjo',
  notes: [43, 50, 55, 59, 62, 64, 67, 69, 71, 74],
  gate: 'lift',
  pick: [0.13, 'steam*2.6 67+70+74+79:2 . 67+70+74+79:5', 'drum .:4 x . x x x'],
  bag: [
    0.11,
    'banjo 55 59 62 67 64 62 59 62 57 60 64 69 67 64 67:5',
    'bass 43:4 43:4 48:4 38:3 43:5',
    'drum x . h x x . h x x . h x x x x x',
    'steam*1.5 .:15 67+71+74:5'
  ],
  done: [
    0.115,
    'banjo 55 59 62 67 64 62 59 62 55 59 62 67 71 67 64 62 60 64 67 72 71 67 64 67 62 66 69 74 72 69 66 69 67:8',
    'bass 43:4 43:4 43:4 43:4 48:4 48:4 50:4 38:4 43:8',
    'drum x . h x x . h x x . h x x . h x x . h x x . h x x . h x x x x x c:4',
    'steam*1.7 .:32 67+71+74+79:2 . 67+71+74+79:6'
  ],
  music: { beat: 0.15, bar: 16, on: [0, 1, 2, 3, 5, 6, 8, 9, 11, 12, 14], bass: [43, 50], drum: 'x..hx..hx..hx.xh' }
};
// two more boxes are on their way to the shelf. Their own files may bring something better
TUNES.pinball = {
  voice: 'chime',
  notes: [60, 64, 67, 72, 76, 79, 84, 88, 91, 96],
  gate: 'lift',
  pick: [0.08, 'chime 72 76 79 84 79 84 88:4', 'drum n . . n . . n'],
  bag: [0.075, 'chime 72 72 72 76 76 76 79 79 79 84 . 84 . 88 88 91:5', 'drum n . . n . . n . . n . n . n . n'],
  done: [
    0.08,
    'chime 72 76 79 72 76 79 76 79 84 76 79 84 79 84 88 79 84 88 91 . 91 . 91 . 88 86 84 79 84 88 96:8',
    'bass 36:3 36:3 41:3 41:3 43:3 43:3 36:6 43:6 36:8',
    'drum n . . n . . n . . n . . n . . n . . n . n . n . s s s s s s n . n . n'
  ],
  music: { beat: 0.16, bar: 16, on: [0, 2, 3, 6, 7, 10, 12, 14], bass: [36, 43], drum: 'n...h...n.h.h...' }
};
TUNES.plumbers = {
  voice: 'chip',
  notes: [53, 57, 58, 60, 62, 65, 69, 70, 72, 74],
  gate: 'thud',
  pick: [0.1, 'chip 53 60 58 62 65 . 57:4', 'bass 41:3 46:3 41:4', 'drum p . p . p . p'],
  bag: [
    0.1,
    'chip 65 62 58 62 65 70 . 69 65 60 65 72 . 70 77:4',
    'bass 46:3 46:3 41:4 36:4 41:4',
    'drum p . k p . k p . k p . k p p c:4'
  ],
  done: [
    0.11,
    'chip 53 60 58 62 65 . 62 58 55 62 60 64 67 . 64 60 57 64 62 65 69 . 70 72 74 70 67 64 65 72 77:6',
    'bass 41:4 46:4 43:4 48:4 45:4 50:4 46:2 48:4 41:6',
    'drum p . k . p . k p p . k . p . k p p . k . p . k p k k p p k p c:6'
  ],
  music: { beat: 0.17, bar: 16, on: [0, 2, 3, 5, 8, 10, 12, 13], bass: [41, 46], drum: 'p...k..p..p.k...' }
};

(() => {
  const N = n => 440 * Math.pow(2, (n - 69) / 12),
    T = id => TUNES[id || SET.id] || TUNES.elf;
  let still = 0; // the quiet music waits while a tune is playing
  // reads a song and puts all of it on the clock at once. A new song politely takes over from the last one
  SND.song = (s, v = 0.12) => {
    if (!s) return 0;
    let end = 0;
    for (const p of s.slice(1))
      end = Math.max(
        end,
        p
          .split(' ')
          .slice(1)
          .reduce((t, n) => t + s[0] * (n.split(':')[1] || 1), 0)
      );
    still = Date.now() + end * 1000 + 400;
    SND.alone(() => {
      for (const p of s.slice(1)) {
        const q = p.split(' '),
          [name, k = 1] = q[0].split('*'),
          f = name === 'drum' ? null : VOICE[name];
        let t = 0;
        for (const n of q.slice(1)) {
          const [a, b = 1] = n.split(':'),
            d = b * s[0];
          if (a !== '.')
            a.split('+').forEach((c, i, l) =>
              f ? f(N(+c), (v * k) / Math.sqrt(l.length), t + 0.02, d) : DRUM[c](v * k * 0.7, t + 0.02)
            );
          t += d;
        }
        end = Math.max(end, t);
      }
    });
    return end;
  };
  SND.pick = id => SND.song(T(id).pick);
  SND.solved = () => SND.song(T().pick);
  SND.fanfare = () => SND.song(T().bag, 0.13);
  SND.finished = () => SND.song(T().done, 0.14);
  SND.gate = () => {
    const g = T().gate || 'swoosh';
    typeof g === 'function' ? g() : (SND[g] || SND.swoosh).call(SND);
  };
  SND.rise = down => {
    const t = T(),
      f = VOICE[t.voice],
      n = t.notes.filter((v, i) => i % 2);
    (down ? n.reverse() : n).forEach((v, i) => f(N(v), 0.1, i * 0.1, 0.14));
  };
  SND.step = i => {
    const t = T(),
      f = VOICE[t.voice],
      n = t.notes,
      k = n.length,
      a = i % (k - 2);
    f(N(n[a]) * (n[0] < 56 ? 2 : 1), 0.13, 0, 0.16);
    f(N(n[a + 2]) * (n[0] < 56 ? 2 : 1), 0.1, 0.09, 0.22);
  };
  // quiet music for building: a slow line in the set's own notes that never quite repeats
  let mus = 0;
  SND.music = on => {
    if (mus) {
      clearInterval(mus);
      mus = 0;
    }
    if (!on || !SND.ready) return;
    const t = T(),
      m = t.music,
      n = t.notes,
      f = VOICE[m.play || t.voice];
    let i = 0,
      at = n.length >> 1;
    mus = setInterval(() => {
      if (!SND.on || Date.now() < still || (typeof document !== 'undefined' && document.hidden)) return;
      const b = i % m.bar,
        bar = Math.floor(i / m.bar);
      if (b === 0 && m.bass) {
        const l = N(m.bass[bar % 4 === 3 ? 1 : 0]),
          d = m.bar * m.beat * 0.95;
        SND.tone(l, d, 'triangle', 0.06);
        SND.tone(l * 1.5, d, 'sine', 0.03);
      }
      const h = m.drum && m.drum[b];
      if (h && h !== '.') DRUM[h](0.035, 0);
      if (m.on.includes(b) && Math.random() < 0.7) {
        at = clamp(at + Math.round((Math.random() - 0.5) * 4), 0, n.length - 1);
        f(N(n[at]), 0.04, 0, m.beat * 1.8);
      }
      i++;
    }, m.beat * 1000);
  };
})();
// a wall of glass or a garage door does not sound like a stone slab
SND.slide = () => {
  SND.noise(0.7, 700, 1, 0.22, 0, 1900);
  SND.tone(150, 0.12, 'triangle', 0.3, 0.62, 80);
};
for (const id of ['skyguard', 'racetrack', 'dinovalley', 'undersealab']) {
  TUNES[id].gate = TUNES[id].gate === 'swoosh' || id === 'racetrack' ? 'slide' : TUNES[id].gate;
  if (SETS[id]) SETS[id].words.openSnd = 'gate';
}
