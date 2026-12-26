/* ===== the plumbers in play mode: down the pipe into the Long Drain, seen from the side, and back up =====
   The level has a scene of its own (plumb3), so the set on the bench is left exactly as it was. Everything wraps the shared engine and steps aside at once when another set is on the bench. All new names start with plumb */
for (const t of [
  'plumbtapwater',
  'plumbpool',
  'plumbarrow',
  'plumbletter',
  'plumbtrade',
  'plumblight',
  'plumbdial',
  'plumbball',
  'plumbscarf',
  'plumbbrush',
  'plumbducky',
  'plumbgrid'
])
  DECOR.add(t);
const PLUMB = { on: () => SET.id === 'plumbers', old: {}, tune: 0 },
  plumb3 = new THREE.Scene();
const plumbIn = o => {
  o.u.uCutK = NOCUT;
  plumb3.add(o);
}; // the camera's cut-away, which opens walls round him on the bench, has no business down here
const plumbOn = (o, name, f) => {
  const was = (PLUMB.old[name] = o[name]);
  o[name] = function (...a) {
    return PLUMB.on() ? f.apply(this, a) : was.apply(this, a);
  };
};
/* ---- how each part of the drain looks: bricks, their top, the wall behind, the ground around it ---- */
const PLUMBLOOK = {
  cellar: {
    b: ['#d9734a', '#cc6840', '#c25f3b'],
    top: '#f3dcb4',
    back: '#8c4a37',
    back2: '#7b3f30',
    pipe: 'plumbTurq',
    earth: '#4d2a26'
  },
  main: {
    b: ['#23a5a4', '#1d9796', '#198a8b'],
    top: '#cfeeea',
    back: '#135a66',
    back2: '#104d59',
    pipe: 'plumbCop',
    earth: '#0c3540'
  },
  pond: {
    b: ['#7fb6e0', '#73aad6', '#699fcc'],
    top: '#eaf6ff',
    back: '#2d5d8f',
    back2: '#275283',
    pipe: 'plumbSteel',
    earth: '#1b3a63'
  },
  boiler: {
    b: ['#5d6b7e', '#536073', '#4b586a'],
    top: '#ffb35c',
    back: '#4a2b34',
    back2: '#40242d',
    pipe: 'plumbCop2',
    earth: '#251820'
  },
  shaft: {
    b: ['#c98a55', '#bd7f4b', '#b17542'],
    top: '#ffe3b0',
    back: '#5a4668',
    back2: '#50405e',
    pipe: 'plumbTurq',
    earth: '#33283d'
  },
  snow: { b: ['#6f97c9', '#658cbe', '#5c82b3'], top: '#ffffff', pipe: 'plumbCop', earth: '#2f5188' },
  socks: {
    b: ['#9a6bc8', '#8f61bd', '#8457b1'],
    top: '#f6dcff',
    back: '#583a78',
    back2: '#4e336b',
    pipe: 'plumbRose',
    earth: '#2c1c40'
  }
};
const plumbHash = (a, b) => {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
Object.assign(SND, {
  plumbcoil() {
    if (!this.tone) return this.lift();
    for (let i = 0; i < 6; i++) this.tone(190 + i * 46, 0.1, 'triangle', 0.16, i * 0.05, 150 + i * 60);
    this.noise(0.5, 3200, 3, 0.14, 0.3, 1500);
  },
  plumbfx(k, n = 0) {
    const T = (...a) => this.tone && this.tone(...a),
      H = (...a) => this.noise && this.noise(...a),
      M = q => 440 * Math.pow(2, (q - 69) / 12);
    if (k === 'jump') {
      H(0.05, 900, 1.6, 0.22, 0, 2400);
      T(300, 0.11, 'triangle', 0.2, 0, 205);
    } else if (k === 'jump2') {
      H(0.05, 1300, 1.6, 0.2, 0, 3000);
      T(420, 0.1, 'triangle', 0.18, 0, 290);
      T(M(86), 0.2, 'sine', 0.05, 0.03);
    } else if (k === 'nut') {
      const f = M([79, 81, 84, 86, 88, 91][Math.min(5, n)]);
      T(f, 0.22, 'triangle', 0.09);
      T(f * 2.42, 0.1, 'sine', 0.05);
      H(0.012, 6000, 2, 0.16);
    } else if (k === 'big') {
      [74, 81, 86].forEach((q, i) => {
        T(M(q), 0.5, 'triangle', 0.1, i * 0.05);
        T(M(q) * 2.42, 0.2, 'sine', 0.04, i * 0.05);
      });
    } else if (k === 'leak') {
      for (let i = 0; i < 6; i++) H(0.02, 2400 + i * 160, 3, 0.4, i * 0.055);
      T(M(69), 0.3, 'triangle', 0.14, 0.36);
      T(M(76), 0.6, 'triangle', 0.14, 0.48);
      T(M(81), 0.6, 'sine', 0.06, 0.48);
    } else if (k === 'valve') {
      for (let i = 0; i < 3; i++) T(620 + i * 130, 0.13, 'sawtooth', 0.035, i * 0.15, 900 + i * 150);
      H(1.5, 500, 0.6, 0.4, 0.35, 1700);
    } else if (k === 'shine') {
      T(820, 0.12, 'sine', 0.14, 0, 1500);
      T(1100, 0.14, 'sine', 0.12, 0.1, 2100);
      T(M(88), 0.5, 'triangle', 0.07, 0.2);
    } else if (k === 'ouch') {
      T(196, 0.22, 'sawtooth', 0.1, 0, 120);
      H(0.08, 1800, 1, 0.3);
      this.brick(0.6, 2);
    } else if (k === 'splash') {
      H(0.45, 900, 0.7, 0.5, 0, 280);
      for (let i = 0; i < 6; i++) T(280 + i * 70, 0.08, 'sine', 0.08, 0.2 + i * 0.07, 520 + i * 90);
    } else if (k === 'boing') {
      T(130, 0.32, 'triangle', 0.3, 0, 520);
      T(260, 0.3, 'sine', 0.1, 0.03, 900);
      H(0.06, 500, 1, 0.3);
    } else if (k === 'check') {
      T(M(67), 0.3, 'triangle', 0.13);
      T(M(74), 0.3, 'triangle', 0.13, 0.11);
      T(M(71), 0.6, 'triangle', 0.12, 0.22);
    } else if (k === 'pipe') {
      H(0.5, 1200, 0.8, 0.3, 0, 240);
      T(320, 0.45, 'triangle', 0.16, 0, 90);
    } else if (k === 'steam') H(0.9, 4200, 0.7, 0.1 * n, 0, 2600);
    else if (k === 'click') {
      H(0.018, 2600, 3, 0.4);
      T(M(62 + Math.round(n * 9) * 2), 0.09, 'triangle', 0.12);
    } else if (k === 'land') H(0.05, 420, 1, 0.2);
    else if (k === 'bonk') this.brick(0.4, 1.4);
    else if (k === 'done' && this.fanfare) this.fanfare();
    else if (k === 'done') {
      [
        [62, 0],
        [66, 1],
        [69, 2],
        [74, 3],
        [73, 4.5],
        [74, 5],
        [76, 6],
        [78, 7.5],
        [74, 8],
        [81, 9]
      ].forEach(([q, w]) => {
        T(M(q), 0.5, 'triangle', 0.14, w * 0.13);
        T(M(q - 12), 0.4, 'sine', 0.08, w * 0.13);
        T(M(q) * 2.42, 0.2, 'sine', 0.025, w * 0.13);
      });
    }
  },
  // a jig for wet boots, in A dorian, six to the bar. Ours
  plumbtune(on) {
    if (PLUMB.tune) {
      clearInterval(PLUMB.tune);
      PLUMB.tune = 0;
    }
    if (!on || !this.tone) return;
    const M = q => 440 * Math.pow(2, (q - 69) / 12),
      A = [
        69, 0, 72, 76, 0, 74, 74, 71, 0, 67, 0, 71, 69, 0, 72, 76, 78, 79, 78, 0, 74, 0, 0, 0, 81, 0, 79, 76, 0, 72, 74, 0, 71,
        67, 69, 71, 74, 78, 0, 81, 0, 78, 76, 0, 0, 71, 74, 71
      ],
      B2 = [45, 43, 45, 50, 45, 43, 50, 52];
    let i = 0;
    PLUMB.tune = setInterval(() => {
      if ((typeof document !== 'undefined' && document.hidden) || !this.on) return;
      const S = RUN.plumb,
        th = S ? S.th : 'cellar',
        low = th === 'boiler',
        q = i % 48,
        bar = Math.floor(q / 6),
        e = q % 6,
        turn = Math.floor(i / 48) % 4;
      if (S && S.s.mode === 'done') return;
      const n = turn === 3 && bar % 2 ? 0 : A[q];
      if (n) {
        const f = M(n - (low ? 12 : 0) + (th === 'snow' ? 12 : 0));
        this.tone(f, th === 'snow' ? 0.5 : 0.2, 'triangle', 0.05);
        this.tone(f * 2, 0.1, 'sine', 0.014);
      }
      if (e === 0) this.tone(M(B2[bar] - (low ? 0 : 0)), 0.3, 'triangle', 0.085);
      if (e === 3) this.tone(M(B2[bar] + 7), 0.22, 'triangle', 0.06);
      if (e === 2 || e === 5) this.noise(0.03, low ? 900 : 3600, 3, 0.045);
      if (th !== 'snow' && q === 44) this.tone(1300, 0.07, 'sine', 0.04, 0, 2300);
      i++;
    }, 158);
  }
});
/* ---- building the scene. Bricks in pieces of eight squares, so only what is near gets drawn ---- */
const plumbDeco = (g, s, L, a, b) => {
  const K = PLUMBLOOK[s.th],
    C = PLUMBCELL,
    X0 = a * C,
    X1 = b * C,
    g0 = s.g,
    mid = (X0 + X1) / 2,
    w = X1 - X0;
  g.at();
  g.noEdge = true;
  g.color(K.earth).box(mid, g0 - 46, -2.9, w, 40, 8.6);
  if (s.th !== 'snow') {
    g.box(mid, s.y1, -2.9, w, 40, 8.6);
    g.color(K.back).box(mid, g0 - 1, -8, w, s.y1 - g0 + 1, 1);
  }
  g.noEdge = false;
  if (s.th === 'snow') {
    for (let x = Math.ceil(X0 / 9) * 9; x < X1; x += 9) {
      const h = plumbHash(x, 3),
        z = -9 - h * 9,
        k = 1 + h * 0.8;
      g.color('#dfeefc').ball(x + h * 5, g0 - 3.2, z, 5.5 * k, 10, 0.7);
      g.color('brown').cyl(x, g0 - 0.5, z + 3, 0.4, 0.3, 2, 6);
      for (let i = 0; i < 3; i++) {
        g.color(i % 2 ? '#2f8f6a' : '#2a8060').cyl(x, g0 + 1.2 + i * 1.7 * k, z + 3, (2.3 - i * 0.6) * k, 0.2, 2.4 * k, 8);
      }
      g.color('#ffffff').cyl(x, g0 + 1.2 + 2 * 1.7 * k + 1.4 * k, z + 3, 0.7 * k, 0.1, 1.1 * k, 8);
    }
    for (let x = Math.ceil(X0 / 26) * 26; x < X1; x += 26)
      if (L.at(Math.floor(x / C), s.up - 1) === 1) {
        g.color('plumbIron').cyl(x, g0, -2.4, 0.3, 0.18, 5.4, 8);
        g.color('glow').ball(x, g0 + 5.8, -2.4, 0.55, 10);
        g.color('white').cyl(x, g0 + 6.2, -2.4, 0.6, 0.1, 0.4, 10);
      }
    return;
  }
  // the wall at the back: courses of brick, arches, pipes, dials and lamps
  g.color(K.back2);
  for (let y = g0; y < s.y1 - 1; y += 2)
    for (let x = Math.floor(X0 / 5) * 5; x < X1; x += 5)
      if (plumbHash(x, y + 9) < 0.3) {
        const p = Math.max(X0, x + ((y / 2) % 2) * 2.5),
          q = Math.min(X1, p + 4.6);
        if (q - p > 1) g.box((p + q) / 2, y, -7.55, q - p, 1.8, 0.2);
      }
  const pipe = (y, r, c, z) => {
    g.color(c);
    g.noEdge = true;
    inside(g, [T3(X0, y, z), RZ(-Math.PI / 2)], () => g.cyl(0, 0, 0, r, r, w, 10, false));
    g.color('plumbIron');
    for (let x = Math.ceil((X0 - 3) / 10) * 10 + 3; x < X1; x += 10)
      inside(g, [T3(x, y, z), RZ(-Math.PI / 2)], () => g.cyl(0, 0, 0, r + 0.2, r + 0.2, 0.5, 10));
    g.noEdge = false;
  };
  const tall = s.y1 - g0 > 30;
  if (!tall) {
    pipe(s.y1 - 3.2, 0.8, K.pipe, -6.4);
    pipe(s.y1 - 5.2, 0.45, 'plumbSteel', -6.6);
    pipe(g0 + 1.1, 0.4, 'plumbSun', -6.8);
  }
  for (let x = Math.ceil(X0 / 13) * 13; x < X1; x += 13) {
    const h = plumbHash(x, 7),
      y = g0 + 6 + h * 5;
    if (x < s.x0 + 2 || x > s.x1 - 2) continue;
    if (h < 0.3) {
      inside(g, [T3(x, y, -7.4), RX(Math.PI / 2)], () => {
        g.color('gold').cyl(0, 0, 0, 1.3, 1.3, 0.4, 16);
        g.color('white').cyl(0, 0.36, 0, 1.08, 1.08, 0.1, 16);
      });
      inside(g, [T3(x, y, -6.9), RZ(h * 9 - 1.4)], () => g.color('red').box(0, -0.1, 0, 0.14, 0.95, 0.06));
    } else if (h < 0.62) {
      g.color(K.pipe).cyl(x, g0 - 1, -6.6, 0.6, 0.6, s.y1 - g0, 10);
      g.color('plumbIron').cyl(x, y, -6.6, 0.85, 0.85, 0.5, 10);
    } else {
      g.color('plumbIron').box(x, y - 0.4, -7.4, 1.9, 2.9, 0.3);
      g.color(s.th === 'boiler' ? 'glow' : '#ffe9a8').box(x, y - 0.1, -7.22, 1.4, 2.3, 0.14);
      g.color('plumbIron')
        .box(x, y - 0.1, -7.1, 0.12, 2.3, 0.06)
        .box(x, y + 1, -7.1, 1.4, 0.12, 0.06);
    }
  }
  if (s.th === 'boiler')
    for (let x = Math.ceil((X0 - 6) / 22) * 22 + 6; x < X1; x += 22) {
      if (x < s.x0 + 4 || x > s.x1 - 5) continue;
      g.color('plumbDeep')
        .cyl(x, g0 - 0.5, -5.4, 2.9, 2.9, 7, 18)
        .cyl(x, g0 + 6.5, -5.4, 2.9, 1, 1.4, 18);
      g.color('gold')
        .cyl(x, g0 + 1.4, -5.4, 3, 3, 0.3, 18, false)
        .cyl(x, g0 + 5, -5.4, 3, 3, 0.3, 18, false);
      g.color('plumbIron').box(x, g0 + 2.2, -2.7, 2, 1.7, 0.5);
      g.color('glow').box(x, g0 + 2.5, -2.44, 1.4, 1.1, 0.1);
    }
  if (s.th === 'pond')
    for (let x = X0 + 1.5; x < X1; x += 2.6) {
      const h = plumbHash((x * 10) | 0, 5);
      g.color('#d9f0ff').cyl(x + h, s.y1 - 2 - 1 - h * 2.2, -1 - h, 0.02, 0.3, 1 + h * 2.2, 6);
    }
  if (s.th === 'socks') {
    for (const y of [g0 + 9.5, g0 + 14.5]) {
      g.color('white').box(mid, y, -6.6, w, 0.1, 0.1);
      for (let x = X0 + 1.5, i = 0; x < X1 - 1; x += 2.1, i++) {
        const c = ['plumbSun', 'red', 'plumbTurq', 'white', 'orange', 'plumbWater', 'lime'][
          Math.floor(plumbHash((x * 7) | 0, y | 0) * 7)
        ];
        g.color(c)
          .box(x, y - 1.6, -6.5, 0.8, 1.6, 0.4)
          .box(x + 0.35, y - 2.1, -6.5, 1.5, 0.7, 0.4);
        g.color('white').box(x, y - 0.4, -6.5, 0.86, 0.4, 0.46);
      }
    }
  }
};
const plumbFig = (g, who, x, y, z, h, wave) => {
  g.at(x, y, z, h, 0, 0, 1.12);
  const q = t => KIT.find(p => p.t === t && p.a[0] === who);
  drawPiece(g, q('figbody'));
  g.at(x, y + 1.6 * 1.12, z, h, 0, 0, 1.12);
  drawPiece(g, q('fighead'));
  drawPiece(g, q('hat'));
  g.at(x, y, z, h, 0, 0, 1.12);
  drawPiece(g, q('gear'));
  g.at();
};
const plumbChunk = (s, a, b, who) => {
  const L = plumbMap(),
    g = new Geo(),
    C = PLUMBCELL,
    K = PLUMBLOOK[s.th],
    y0 = s.up - 3;
  g.at();
  plumbDeco(g, s, L, a, b);
  const isPipe = (x, y) => L.pipes.some(q => q.cy === y && (q.cx === x || q.cx + 1 === x)),
    over = (x, y) => (L.at(x, y) === 1 && !isPipe(x, y) ? 0 : 0.03);
  for (let y = y0; y < y0 + s.n; y++) {
    let x = a;
    while (x < b) {
      const t = L.at(x, y);
      if (t === 1 && !isPipe(x, y)) {
        let n = 1;
        while (n < 2 && x + n < b && L.at(x + n, y) === 1 && !isPipe(x + n, y) && (x + n + y) % 2 !== 0) n++;
        g.color(K.b[Math.floor(plumbHash(x, y) * 3)]).box((x + n / 2) * C, y * C, -0.75, n * C, C, 4.5);
        x += n;
        continue;
      }
      if (t === 2) {
        g.color('plumbSteel').box((x + 0.5) * C, (y + 1) * C - 0.3, -0.4, C, 0.3, 3.2);
        g.color('plumbIron').box((x + 0.5) * C, (y + 1) * C - 0.5, 1, C, 0.22, 0.2);
        for (const i of [0.35, 0.85, 1.35, 1.85]) g.box(x * C + i - 0.1, (y + 1) * C - 0.03, -0.4, 0.14, 0.06, 2.9);
        if (L.at(x - 1, y) !== 2 || L.at(x + 1, y) !== 2) {
          const e = L.at(x - 1, y) !== 2 ? x * C + 0.3 : (x + 1) * C - 0.3;
          g.color('plumbCop').box(e, (y + 1) * C - 0.4, -4.4, 0.3, 0.3, 5);
        }
      }
      if (t === 3) {
        const top = L.at(x, y + 1) !== 3;
        g.noEdge = true;
        g.color('#3fa3dc').box((x + 0.5) * C, y * C, -0.8, C, top ? C - 0.42 : C, 4.36);
        if (top) {
          g.color('#bfe9ff');
          for (let i = 0; i < 2; i++) {
            g.anim = [1, plumbHash(x, i) * 6, 1.2 + i * 0.4, 0.35];
            g.box((x + 0.5) * C, (y + 1) * C - 0.44 - i * 0.5, 1.4, 0.8 - i * 0.2, 0.1, 0.06);
            g.box((x + 0.3 + i * 0.5) * C, (y + 1) * C - 0.44, 0.3 - i * 1.4, 0.9, 0.05, 0.14);
          }
          g.anim = [0, 0, 0, 0];
        }
        g.noEdge = false;
      }
      x++;
    }
    // the top of every open brick: studs, or snow. It stands a little above the brick and past its open ends: two colors in one place flicker
    for (let x = a; x < b; x++)
      if (
        L.at(x, y) === 1 &&
        !isPipe(x, y) &&
        L.at(x, y + 1) !== 1 &&
        (y + 1 < y0 + s.n || s.th === 'snow' || s.th === 'shaft')
      ) {
        const l = over(x - 1, y),
          r = over(x + 1, y),
          X = (x + 0.5) * C,
          M = X + (r - l) / 2,
          Y = (y + 1) * C;
        if (s.th === 'snow') {
          g.color('#ffffff').box(M, Y - 0.5, -0.7, C + l + r, 0.53, 4.7);
          g.box(X - 0.5 + plumbHash(x, 1) * 0.9, Y - 0.95, 1.55, 0.7, 0.5, 0.14);
        } else {
          g.color(K.top).box(M, Y - 0.3, -0.72, C + l + r, 0.33, 4.6);
          for (const i of [-0.5, 0.5])
            for (const z of [0.9, -0.1, -1.1, -2.1]) {
              g.at(X + i, Y, z);
              g.stud(0, 0, 0);
            }
          g.at();
        }
      }
  }
  const IN = o => o.x >= a * C && o.x < b * C && o.y >= s.y0 - 1 && o.y < s.y1 + 20;
  for (const q of L.leaks.filter(IN)) {
    g.color(K.pipe);
    g.noEdge = true;
    inside(g, [T3(q.x - 2.96, q.y, -2.2), RZ(-Math.PI / 2)], () => g.cyl(0, 0, 0, 0.55, 0.55, 5.92, 12));
    g.noEdge = false;
    g.color('plumbIron');
    for (const d of [-3, 2.6]) inside(g, [T3(q.x + d, q.y, -2.2), RZ(-Math.PI / 2)], () => g.cyl(0, 0, 0, 0.78, 0.78, 0.4, 12));
    for (const d of [-2.8, 2.8]) g.color(K.pipe).box(q.x + d, q.y - 0.3, -5.02, 0.7, 0.7, 5.04);
  }
  for (const q of L.valves.filter(IN)) {
    g.color('plumbIron')
      .cyl(q.x, q.y - 1.9, -1.6, 0.5, 0.4, 0.3, 10)
      .cyl(q.x, q.y - 1.6, -1.6, 0.24, 0.24, 1.7, 8);
    inside(g, [T3(q.x, q.y, -1.6), RX(Math.PI / 2)], () => g.color('gold').cyl(0, 0, 0, 0.42, 0.42, 0.5, 10));
  }
  for (const q of L.geys.filter(IN)) {
    g.color('plumbIron').cyl(q.x, q.y, -0.1, 1.35, 1.15, 0.22, 16);
    g.color('#17212b').cyl(q.x, q.y + 0.2, -0.1, 0.85, 0.85, 0.06, 14);
    g.color('gold');
    for (let i = 0; i < 6; i++)
      g.cyl(q.x + Math.cos(i * 1.047 + 0.5) * 1.12, q.y + 0.2, -0.1 + Math.sin(i * 1.047 + 0.5) * 1.12, 0.12, 0.1, 0.1, 6);
  }
  for (const q of L.vents.filter(IN)) {
    g.color('#17212b').box(q.x, q.y, -0.1, 1.5, 0.23, 1.7);
    g.color('orange');
    for (const d of [-0.55, -0.18, 0.18, 0.55]) g.box(q.x + d, q.y + 0.2, -0.1, 0.14, 0.08, 1.62);
    g.color('plumbSun').box(q.x, q.y - 0.3, 1.56, 1.5, 0.3, 0.06);
  }
  for (const q of L.drips.filter(IN)) {
    g.color(K.pipe).cyl(q.x, q.y - 0.7, 0, 0.3, 0.5, 0.9, 10);
    g.color('plumbIron').cyl(q.x, q.y - 0.8, 0, 0.42, 0.42, 0.2, 10);
  }
  for (const q of L.signs.filter(IN)) {
    g.color('brown').box(q.x, q.y, -2.1, 0.24, 2.6, 0.24);
    g.color('plumbSun').box(q.x, q.y + 1.7, -1.9, 2.1, 1.5, 0.16);
    g.color('black');
    g.box(q.x, q.y + 2.25, -1.8, 0.22, 0.65, 0.06).box(q.x, q.y + 1.95, -1.8, 0.22, 0.2, 0.06);
  }
  for (const q of L.pipes.filter(o => o.x > a * C - 1 && o.x <= b * C && o.y > s.y0 && o.y < s.y1)) {
    g.color(K.pipe === 'plumbTurq' ? 'plumbCop' : 'plumbTurq').cyl(q.x, q.y - 2, -0.5, 1.7, 1.7, 1.5, 20);
    g.cyl(q.x, q.y - 0.6, -0.5, 2, 2, 0.6, 20);
    g.color('#10181f').cyl(q.x, q.y - 0.02, -0.5, 1.55, 1.55, 0.04, 18);
    g.color('white');
    inside(g, [T3(q.x, q.y - 1.75, 1.22)], () =>
      plumbCut(
        g,
        [
          [0, 0],
          [0.5, 0.5],
          [0.2, 0.5],
          [0.2, 1],
          [-0.2, 1],
          [-0.2, 0.5],
          [-0.5, 0.5]
        ],
        0,
        0.08
      )
    );
  }
  const S0 = L.start;
  if (IN(S0)) {
    g.color('plumbCop')
      .cyl(S0.x, s.y1 - 6.5, -0.5, 2, 2, 0.7, 20)
      .cyl(S0.x, s.y1 - 5.8, -0.5, 1.7, 1.7, 8, 20);
    g.color('#10181f').cyl(S0.x, s.y1 - 6.52, -0.5, 1.6, 1.6, 0.05, 18);
  }
  for (const p of L.pipes) {
    const to = p.to;
    if (to.x >= a * C && to.x < b * C && !!to.room === !!s.room && to.y >= s.y0 && to.y < s.y1) {
      g.color('plumbTurq').box(to.x, to.y + 9.4, -3.6, 1.2, 1.2, 6);
      g.cyl(to.x, to.y + 7.2, -0.5, 1.9, 1.9, 0.6, 18).cyl(to.x, to.y + 7.8, -0.5, 1.6, 1.6, 2.2, 18);
      g.color('#10181f').cyl(to.x, to.y + 7.18, -0.5, 1.5, 1.5, 0.04, 16);
    }
  }
  if (s.room && b >= s.cx + s.w) plumbFig(g, who === 'plumbglug' ? 'plumbgasket' : 'plumbglug', s.x1 - 14, s.g, -1.8, 0.3);
  const F = L.flag;
  if (IN(F)) {
    g.color('plumbIron').box(F.x, F.y, -0.2, 2, 0.6, 2);
    g.color('white').cyl(F.x, F.y + 0.6, 0, 0.16, 0.13, F.h - 0.6, 10);
    g.color('gold').ball(F.x, F.y + F.h + 0.2, 0, 0.42, 10);
    g.color('plumbIron').box(F.x + 0.2, F.y + F.h - 0.5, 0, 0.7, 0.2, 0.2);
    g.edge = [1, 1, 1];
    g.line([F.x + 0.36, F.y + 0.8, 0.1], [F.x + 0.36, F.y + F.h - 0.4, 0.1]);
    g.edge = null;
    for (let i = 1; i < 10; i++) g.color(i % 2 ? 'red' : 'white').cyl(F.x, F.y + 0.6 + i * 1.58, 0, 0.19, 0.19, 0.16, 10);
    const M = T3(F.x + 9, F.y - 0.4, -5.4).multiply(RY(-Math.PI / 2));
    for (const p of KIT)
      if ((p.bag === 10 || p.bag === 11) && !/^fig|^hat|^gear/.test(p.t)) {
        g.m
          .copy(M)
          .multiply(T3(p.x - PLUMBW.vx, p.y, p.z - PLUMBW.vz))
          .multiply(RY((p.r * Math.PI) / 2));
        drawPiece(g, p);
      }
    g.at();
    const crew = ['plumbtee', 'plumbelbow', 'plumbgauge', 'plumbpuddle'].filter(k => k !== who);
    crew.slice(0, 3).forEach((k, i) => plumbFig(g, k, F.x + 4.6 + i * 2.1, F.y, -1.7, -0.5 + i * 0.12));
  }
  g.at();
  return g;
};
Object.assign(RUN, {
  plumbBuild() {
    const S = this.plumb,
      t = [],
      C = PLUMBCELL;
    for (const s of plumbMap().secs)
      for (let a = s.cx; a < s.cx + s.w; a += 8)
        t.push({ s, a, b: Math.min(a + 8, s.cx + s.w), x0: a * C, x1: Math.min(a + 8, s.cx + s.w) * C, o: null });
    S.chunks = t;
    const K = {
      nut: ['plumbnut', [], 'gold', 90],
      big: ['plumbbignut', [], 'gold', 10],
      r0: ['plumbrusty', [0, 0], 'red', 12],
      r1: ['plumbrusty', [0, 1], 'red', 12],
      s0: ['plumbrusty', [1, 0], 'red', 12],
      s1: ['plumbrusty', [1, 1], 'red', 12],
      duck: ['plumbduck', [], 'gold', 8],
      pal: ['plumbpallet', [4], 'plumbTurq', 6],
      cup: ['plumbcup', [], 'orange', 6],
      stick: ['plumbstick', [], 'tan', 6],
      jet: ['plumbjet', [], 'plumbWater', 60],
      foam: ['plumbfoam', [], 'white', 4],
      puff: ['plumbpuff', [], '#f4f8fc', 70],
      drip: ['plumbdrip', [], 'plumbWater', 8],
      bub: ['plumbbub', [], '#9fdcff', 90],
      valve: ['plumbvalve', [], 'red', 6],
      l0: ['plumblamp', [0], 'gold', 8],
      l1: ['plumblamp', [1], 'gold', 8],
      clamp: ['plumbclamp', [], 'gold', 8],
      crack: ['plumbcrack', [], 'gold', 8]
    };
    S.B = {};
    for (const k in K) {
      const [t, a, c, n] = K[k],
        b = new Batch({ key: t + a.join('x') + c, t, a, c }, n, { uLA: /jet|foam|puff|bub|drip/.test(k) ? 0.12 : 0.5 });
      b.max = n;
      plumbIn(b.o);
      S.B[k] = b;
    }
    {
      const g = new Geo();
      g.at();
      g.color('plumbTurq');
      SHAPE.plumbbanner(g);
      S.flag = thing(g, { uLA: 0.6 });
      plumbIn(S.flag);
    }
  },
  plumbFree() {
    const S = this.plumb;
    if (!S) return;
    for (const c of S.chunks || [])
      if (c.o) {
        plumb3.remove(c.o);
        c.o.free();
      }
    for (const k in S.B || {}) {
      plumb3.remove(S.B[k].o);
      S.B[k].free();
    }
    if (S.flag) {
      plumb3.remove(S.flag);
      S.flag.free();
    }
    this.plumb = null;
    this.away = false;
  },
  /* ---- in and out ---- */
  plumbHatch() {
    const p = this.p,
      W = PLUMBW;
    this.lift = {
      to: [W.px, 3.9, W.pz],
      from: p.toArray(),
      t: 0,
      d: 0.55,
      up: 2.6,
      then: () => {
        this.p.set(W.px, 3.5, W.pz);
        this.v.set(0, 0, 0);
        this.air = this.jumps = 0;
        this.stuck = this.pen = null;
        this.plumbGo();
      }
    };
    SND.lift();
  },
  plumbGo(fresh) {
    const K = this.plumbKept,
      who = DATA.who,
      Q = PLUMB.quest;
    const s = !fresh && !(Q && K && Q.over(K.s)) && K && K.who === who && K.s.mode !== 'done' ? K.s : plumbNew();
    this.plumbFree();
    this.keys.clear();
    this.stick = null;
    this.looks.clear();
    tapped.clear();
    this.plumb = {
      s,
      th: 'cellar',
      acc: 0,
      fx: [],
      cam: null,
      h: 1.2,
      walk: 0,
      iris: 0,
      combo: 0,
      comboT: -9,
      msg: '',
      msgT: -99,
      doneT: 0,
      seen: {},
      back: s.t > 0
    };
    if (s.t > 0) {
      s.p.inv = 1;
      s.ev.length = 0;
      if (s.mode !== 'run') {
        s.mode = s.mode === 'flag' ? 'flag' : 'run';
        if (s.mode === 'run') {
          s.p.x = s.safe.x;
          s.p.y = s.safe.y;
          s.room = s.safe.room;
          s.p.on = 'f';
        }
      }
    }
    if (Q && !s.t) Q.start(s, this.plumb);
    this.plumbKept = { who, s };
    this.away = true;
    this.plumbBuild();
    main3.remove(this.o);
    plumb3.add(this.o);
    SND.music(false);
    SND.hum(0);
    SND.plumbtune(true);
    SND.plumbfx('pipe');
    this.msg = null;
    this.bub = null;
    this.pickWho = false;
    say(
      s.t > 0
        ? 'Back in the Long Drain, where you left off.'
        : 'The Long Drain. Run to the right, jump, and raise the flag at the end.'
    );
    if (s.t > 0) this.plumbSay('Back where you left off. Nobody has tidied.');
  },
  // where he lands beside the pipe: the first spot with room to walk away from
  plumbSpot() {
    const W = PLUMBW;
    for (const [x, z] of [
      [4.6, 3.4],
      [4.8, 0],
      [0, 5.2],
      [5.6, 4.6],
      [-4.4, 1],
      [4, -4.8],
      [9, 5]
    ]) {
      const X = W.px + x,
        Z = W.pz + z,
        f = this.w.floor(X, Z, 2.4, false),
        y = f + 0.02;
      if (
        f > 0.2 &&
        f < 1.7 &&
        this.room(X, y, Z) &&
        this.roomy(V3(X, y, Z)) &&
        !B.loose.some(l => l.fig && l !== this.me && Math.hypot(l.x - X, l.z - Z) < 1.3)
      )
        return [X, y, Z];
    }
    return [0, 0.85, 12];
  },
  plumbOff(quick) {
    const S = this.plumb;
    if (!S) return;
    const won = S.s.mode === 'done' && S.s.score;
    SND.plumbtune(false);
    plumb3.remove(this.o);
    if (this.o) {
      main3.add(this.o);
      this.o.u.uG.value.forEach(m => m.identity());
    }
    this.plumbFree();
    tapped.clear();
    this.keys.clear();
    this.stick = null;
    this.looks.clear();
    this.held = !!held.jump;
    this.heldA = !!held.act;
    const to = this.plumbSpot(),
      W = PLUMBW;
    this.v.set(0, 0, 0);
    this.sp = 0;
    this.air = this.jumps = 0;
    this.stuck = this.pen = this.hook = null;
    this.camS = null;
    this.safe.set(...to);
    if (quick) {
      this.p.set(...to);
      this.lift = null;
      return;
    }
    this.p.set(W.px, 3.7, W.pz);
    this.lift = { to, from: this.p.toArray(), t: 0, d: 0.6, up: 2.4 };
    this.h = Math.atan2(to[0] - W.px, to[2] - W.pz);
    this.yaw = this.h + Math.PI;
    SND.hum(0.03);
    SND.music(true);
    SND.plumbfx('pipe');
    this.t0 = NOW;
    this.tip = NOW - 30;
    this.tell(
      won
        ? `Job done, ${won} points. Auntie Valve has written it on the wall, in ink.`
        : 'Up you come. I have kept your place down there. Press Go down to carry on.'
    );
  },
  plumbHop() {
    const S = this.plumb;
    if (!S || S.out) return;
    S.out = 0.001;
    SND.tap();
  },
  plumbSay(s) {
    const S = this.plumb;
    S.msg = s;
    S.msgT = NOW;
    say(s);
  },
  /* ---- one picture of the level ---- */
  plumbDraw() {
    const S = this.plumb,
      s = S.s,
      p = s.p,
      L = plumbMap(),
      K = this.keys,
      B3 = S.B,
      dt = DT;
    // hands. A tap that came and went between two pictures still counts
    const tj = tapped.has('jump') || S.press,
      to = tapped.has('plumbout'),
      td = tapped.has('plumbdown');
    tapped.clear();
    S.press = false;
    if (this.held && !held.jump) this.held = false;
    let press = tj;
    if (held.jump && !this.held) press = true;
    this.held = !!held.jump;
    if (to && !S.out) this.plumbHop();
    let ix = this.stick ? this.stick.dx : 0;
    if (K.has('a') || K.has('arrowleft')) ix -= 1;
    if (K.has('d') || K.has('arrowright')) ix += 1;
    ix = clamp(ix, -1, 1);
    const jump = !!held.jump || K.has(' ') || K.has('arrowup') || K.has('w') || tj,
      down =
        td ||
        !!held.plumbdown ||
        K.has('s') ||
        K.has('arrowdown') ||
        (this.stick && this.stick.dy > 0.75 && Math.abs(this.stick.dx) < 0.5);
    if (press) S.pressed = 0.1;
    if (S.out) {
      S.out += dt;
      if (S.out > 0.36) {
        this.plumbOff();
        return true;
      }
    }
    S.iris += dt;
    // the game itself, in steps of 1/120
    if (!S.out && S.iris > 0.15) {
      S.acc = Math.min(0.1, S.acc + dt);
      let first = press || S.pressed > 0;
      while (S.acc >= PLUMBDT) {
        S.acc -= PLUMBDT;
        plumbStep(s, { x: ix, jump, press: first, down });
        if (first) {
          first = false;
          S.pressed = 0;
        }
      }
    }
    const mix = clamp(S.acc / PLUMBDT),
      px = lerp(p.px, p.x, mix),
      py = lerp(p.py, p.y, mix),
      t = s.t;
    for (const e of s.ev.splice(0)) this.plumbHear(e);
    const sec = L.secs.find(q => p.x >= q.x0 && p.x < q.x1 && !!q.room === !!s.room) || L.secs[0];
    S.th = sec.th;
    S.sec = sec;
    if (s.room && !S.seen.glug && p.on && p.x > L.room.x1 - 19) {
      S.seen.glug = this.plumbDid.glug = 1;
      SND.plumbfx('check');
      this.plumbSay(
        (PLUMB.quest && PLUMB.quest.glug()) ||
          'Glug: Oh! A visitor. Socks on the left, spoons on the right. Help yourself to the big nuts. I do not eat metal. Any more.'
      );
    }
    // the camera: always from the side, a little above, looking ahead
    const fin = s.mode === 'done' || s.mode === 'flag';
    S.z = lerp(S.z || 0, fin ? 1 : 0, 1 - Math.exp(-dt * 2.6));
    const V0 = Math.max(18.5, (19.5 * H) / W),
      V = lerp(V0, Math.max(V0, 23.5), S.z),
      dist = V / 2 / Math.tan((15 * Math.PI) / 180),
      half = (V * W) / H / 2;
    let c = S.cam;
    if (!c || Math.abs(c.x - px) > 40 || c.room !== s.room) c = S.cam = { x: px + 2, y: py + 3, la: 0, room: s.room, gy: py };
    const k = r => 1 - Math.exp(-dt * r);
    // an upright phone shows only 19 studs, so there he looks further ahead, and on the ducks far enough to see the next one
    const nar = clamp((13 - half) / 3),
      pond = !s.room && L.ducks.some(d => Math.abs(d.x - px) < 13) ? 1 : 0;
    c.la = lerp(
      c.la,
      clamp(p.vx / 10, -1, 1) * lerp(Math.min(3.6, half * 0.34), lerp(5, 2.7, pond), nar) +
        p.face * lerp(0.6, lerp(1.4, 4.9, pond), nar),
      k(lerp(2.2, 3, nar))
    );
    c.x = lerp(c.x, px + c.la, k(7));
    if (p.on || s.mode !== 'run') c.gy = py;
    else if (py < c.gy) c.gy = py;
    else if (py > c.gy + V * 0.27) c.gy = py - V * 0.27;
    const up = V * (wide ? 0.14 : 0.1);
    c.y = lerp(c.y, c.gy + up + 1.4, k(p.vy < -20 ? 9 : 4.6));
    if (fin) {
      c.x = lerp(c.x, L.flag.x + (wide ? 3 : 2), k(3));
      if (V > V0 + 0.01 || V0 < 23.5) c.y = lerp(c.y, L.flag.y + V / 2 - 3.4, k(3.4));
    }
    const room = s.room ? L.room : null,
      x0 = room ? room.x0 : 0,
      x1 = room ? room.x1 : L.end;
    const X = x1 - x0 > half * 2 ? clamp(c.x, x0 + half - 0.5, x1 - half + 0.5) : (x0 + x1) / 2;
    cam.clearViewOffset();
    cam.fov = 30;
    cam.aspect = W / H;
    // only as deep as the level is: a phone may have few steps to tell near from far
    cam.near = dist - 14;
    cam.far = dist + 60;
    cam.up.set(0, 1, 0);
    cam.position.set(X, c.y + dist * 0.115, dist * 0.993);
    cam.lookAt(X, c.y, 0);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // bricks near the picture. One new piece at a time, so nothing stutters; the first picture takes what it needs
    const lo = X - half - 7,
      hi = X + half + 7;
    let made = 0;
    for (const q of S.chunks) {
      const near = q.x1 > lo && q.x0 < hi && !!q.s.room === !!s.room;
      if (q.o) {
        q.o.visible = near;
        if (!near && (q.x1 < lo - 90 || q.x0 > hi + 90)) {
          plumb3.remove(q.o);
          q.o.free();
          q.o = null;
        }
      } else if (near || (made < 1 && S.iris > 0.5 && q.x1 > lo - 20 && q.x0 < hi + 40 && !!q.s.room === !!s.room)) {
        q.o = thing(plumbChunk(q.s, q.a, q.b, this.who), {
          uLA: 0.42,
          uFog: V3(...hex('#0b2348')),
          uFogN: dist + 30,
          uFogF: dist + 140
        });
        q.o.visible = near;
        plumbIn(q.o);
        made++;
      }
      if (q.o) q.o.u.uT.value = NOW;
    }
    const seen = x => x > lo && x < hi,
      add = (b, x, y, z, k = 1, q = QT.identity(), gl = 0) => {
        if (b.n < b.max && seen(x)) b.add(x, y, z, k, q, 0, gl);
      },
      rot = (x, y, z) => QT.setFromEuler(EU.set(x, y, z));
    for (const b in B3) B3[b].begin();
    L.nuts.forEach((n, i) => {
      if (!s.got[i])
        add(n.big ? B3.big : B3.nut, n.x, n.y + Math.sin(NOW * 2.4 + n.x) * 0.1, 0, 1, rot(0, NOW * 2.6 + n.x * 0.3, 0), 0.3);
    });
    s.rust.forEach((r, i) => {
      if (r.s && r.t > 2.2) {
        add((NOW * 2) % 1 < 0.5 ? B3.s0 : B3.s1, r.x, r.y + 0.36, -1.7, 1, rot(0, 0, 0), 0.15);
        return;
      }
      const st = (r.s ? r.t * 9 : r.x * 2.2) % 1;
      const f = ((st % 1) + 1) % 1 < 0.5;
      add(
        r.s ? (f ? B3.s0 : B3.s1) : f ? B3.r0 : B3.r1,
        r.x,
        r.y + 0.36 + (r.s ? Math.abs(Math.sin(r.t * 9)) * 0.7 * clamp(2.2 - r.t) : 0),
        r.s ? lerp(0, -1.7, ease(r.t / 1.6)) : 0,
        1,
        rot(0, r.s ? r.t * 5 * clamp(2 - r.t) : r.d * 0.95, 0),
        r.s ? 0.2 : 0.05
      );
    });
    s.ducks.forEach((d, i) =>
      add(B3.duck, L.ducks[i].x, d.y, 0, 1, rot(0, i % 2 ? Math.PI - 0.25 : 0.25, Math.sin(NOW * 1.3 + i) * 0.04))
    );
    s.pal.forEach(o => add(B3.pal, o.x, o.y, 0));
    L.springs.forEach((q, i) => {
      const a = s.t - s.spr[i],
        sq = a < 0.5 ? Math.sin(a * 26) * 0.34 * (1 - a * 2) : 0;
      add(B3.cup, q.x, q.y, 0);
      add(B3.stick, q.x, q.y + 0.62 - sq, 0);
    });
    L.geys.forEach((q, i) => {
      const h = s.geys[i];
      if (h > 0.2) {
        const f = (NOW * 9) % 1;
        for (let j = 0; j < h; j++) add(B3.jet, q.x, q.y + Math.min(h - 1, j + f - 0.9), -0.1, 1, rot(0, j * 1.7, 0), 0.15);
        add(B3.foam, q.x, q.y + h - 0.1, -0.1, 1 + Math.sin(NOW * 20) * 0.05);
        if (Math.random() < dt * 30)
          this.plumbPuff('bub', q.x + (Math.random() - 0.5) * 2, q.y + h, 1, (Math.random() - 0.5) * 7, 4, 0.5, 0.4);
      } else if (!s.out && Math.random() < dt * 3 && seen(q.x)) this.plumbPuff('bub', q.x, q.y + 0.2, 0.4, 0, 2, 0.6, 0.25);
    });
    L.valves.forEach((q, i) => {
      const v = s.valves[i],
        a = v >= 0 ? t - v : 9,
        turn = a < 0.7 ? a * 9 : a < 7 ? 6.3 - (a - 0.7) : 0;
      add(B3.valve, q.x, q.y, -1.05, v < 0 ? 1.15 + Math.sin(NOW * 5) * 0.06 : 1.05, rot(0, 0, -turn), v < 0 ? 0.25 : 0);
    });
    L.vents.forEach((v, i) => {
      const q = plumbVent(v, t);
      if (q && seen(v.x)) {
        if (q === 1)
          for (let j = 0; j < 6; j++) {
            const u = (NOW * 2.2 + j / 6) % 1;
            add(B3.puff, v.x + Math.sin(j * 5 + NOW * 9) * 0.2 * u, v.y + u * 4.7, 0.1, 0.7 + u * 0.7, rot(0, j, u * 3), 0.1);
          }
        else if (Math.random() < dt * 40) this.plumbPuff('puff', v.x, v.y + 0.2, 0.2, Math.random() - 0.5, 1.5, 0.4, 0.35);
      }
      const key = 'v' + i;
      if (q === 1 && !S.seen[key] && Math.abs(v.x - px) < 16) SND.plumbfx('steam', clamp(1 - Math.abs(v.x - px) / 18));
      S.seen[key] = q === 1;
    });
    L.drips.forEach(d => {
      const y = plumbDripY(d, t);
      let f = -99;
      for (let q = Math.floor(d.y / 2) - 1; q > Math.floor(d.y / 2) - 14 && f < -98; q--)
        if (L.at(Math.floor(d.x / 2), q)) f = q * 2 + 2;
      if (y > f + 0.3) add(B3.drip, d.x, y, 0, y > d.y - 0.55 ? 0.4 + ((t + d.ph) % 2.6) * 0.7 : 1);
      else if (y > f - 1.5) {
        for (let i = -1; i < 2; i++) add(B3.bub, d.x + i * (f + 1 - y) * 0.5, f + 0.3 + (y > f - 0.7 ? 0.3 : 0), 0.4, 0.3);
      }
    });
    L.checks.forEach((q, i) => add(s.checks[i] ? B3.l1 : B3.l0, q.x, q.y, -1.7));
    L.leaks.forEach((q, i) => {
      if (s.leaks[i]) {
        add(B3.clamp, q.x, q.y, -2.2, 1, QT.identity(), 0.15);
        return;
      }
      add(B3.crack, q.x, q.y, -2.2, 1.3);
      for (let j = 0; j < 9; j++) {
        const u = (NOW * 1.5 + j / 9) % 1,
          a = j * 2.4;
        add(B3.bub, q.x + Math.cos(a) * u * 2, q.y + 0.1 + u * 1.3 - u * u * 3.2, -1.5 + u * 1.6, 0.34 - u * 0.14);
      }
    });
    for (let i = S.fx.length - 1; i >= 0; i--) {
      const f = S.fx[i];
      f.t += dt;
      if (f.t > f.d) {
        S.fx.splice(i, 1);
        continue;
      }
      if (f.g) f.vy -= f.g * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      const u = f.t / f.d;
      add(B3[f.b], f.x, f.y, f.z, f.r * (f.b === 'puff' ? 0.6 + u : 1 - u * 0.6));
    }
    if (s.mode === 'bubble') {
      const e = project(px, py + 1.3, 0),
        r = Math.abs(project(px + 2.1, py + 1.3, 0)[0] - e[0]);
      S.bubble = [e[0], e[1], r];
    } else S.bubble = null;
    {
      const F = L.flag,
        u = s.mode === 'done' ? 1 : s.flag;
      S.flag.visible = !s.room;
      S.flag.position.set(F.x + 0.3, F.y + 0.9 + u * (F.h - 3.9), 0.1);
      S.flag.rotation.y = Math.sin(NOW * 2.1) * 0.16;
    }
    if (PLUMB.quest && PLUMB.quest.duck() && s.mode !== 'pipe') {
      S.dk = lerp(S.dk || 0, clamp(p.vy / 30, -1, 1), 1 - Math.exp(-dt * 10));
      add(
        B3.duck,
        px,
        py + 3.55 + Math.max(0, -S.dk) * 0.5,
        0.1,
        0.3,
        rot(0, p.face > 0 ? 0 : Math.PI, S.dk * 0.3 * p.face),
        0.1
      );
    }
    for (const b in B3) B3[b].end();
    this.plumbPose(px, py);
    const snowy = sec.th === 'snow' || (sec.th === 'shaft' && py > 20);
    if (snowy) sky('#0b1d55', '#4f86cf', 0.9, 0);
    else sky('#08142e', '#0d2142', 0, 0);
    R3.render(plumb3, cam);
    return true;
  },
  plumbPuff(b, x, y, z, vx, vy, d, r, g = 0) {
    const S = this.plumb;
    if (S.fx.length < 80) S.fx.push({ b, x, y, z, vx, vy, d, r, g, t: 0 });
  },
  // what just happened, as sound, sparks and words
  plumbHear([k, x, y, n]) {
    const S = this.plumb,
      s = S.s,
      e = project(x, y, 0),
      spark = (m, c, v = 160) => sparks(e[0], e[1], m, c, v);
    const spray = (m, b = 'bub', v = 7, r = 0.4) => {
      for (let i = 0; i < m; i++) {
        const a = Math.random() * 3.14;
        this.plumbPuff(
          b,
          x + Math.cos(a) * 0.5,
          y + 0.3,
          0.6,
          Math.cos(a) * v * Math.random(),
          4 + Math.sin(a) * v,
          0.5 + Math.random() * 0.3,
          r,
          b === 'bub' ? 24 : 0
        );
      }
    };
    if (k === 'nut' || k === 'big') {
      S.combo = s.t - S.comboT < 0.7 ? S.combo + 1 : 0;
      S.comboT = s.t;
      SND.plumbfx(k, S.combo);
      spark(k === 'big' ? 20 : 7, [GOLD, '#fff'], k === 'big' ? 220 : 120);
      if (k === 'big') {
        buzz(15);
        this.plumbPop(x, y, '+5');
      }
    } else if (k === 'jump' || k === 'jump2') {
      SND.plumbfx(k);
      if (k === 'jump2') spray(4, 'puff', 2, 0.3);
    } else if (k === 'land') {
      SND.plumbfx('land');
      if (n !== 'f' && n[0] === 'd') spray(5);
    } else if (k === 'bonk') {
      if (NOW - (S.bonk || -9) > 0.3) {
        S.bonk = NOW;
        SND.plumbfx('bonk');
      }
    } else if (k === 'leak') {
      SND.plumbfx('leak');
      buzz([15, 30, 15]);
      spark(24, ['#fff', GOLD, '#4fb8ee'], 240);
      this.plumbPop(x, y, 'Fixed');
      this.plumbSay(
        [
          '',
          'First one. Hand tight, then a quarter turn. That is the whole trade.',
          'Two fixed. It is drier in here already. Slightly.',
          'Three. Halfway. Water always finds the lowest place, and today so did you.',
          'Four fixed. The pressure is coming up nicely. That is a good thing. Mostly.',
          'Five. One left. Listen for the drip.',
          'All six. Not a drop. I shall frame the drawing.'
        ][n] || 'Fixed.'
      );
    } else if (k === 'valve') {
      SND.plumbfx('valve');
      buzz(20);
      if (!S.seen.valve) {
        S.seen.valve = 1;
        this.plumbSay('Up she comes. You have seven seconds before the valve closes. Stand in the water.');
      }
    } else if (k === 'shut') {
      if (Math.abs(x - s.p.x) < 24) SND.plumbfx('steam', 0.8);
    } else if (k === 'shine') {
      SND.plumbfx('shine');
      buzz(12);
      spark(18, ['#fff', '#cfe6ff', GOLD], 200);
      this.plumbPop(x, y + 1, 'Polished');
      if (!S.seen.shine) {
        S.seen.shine = 1;
        this.plumbSay('Good as new. He was only rusty because nobody ever stood on him kindly.');
      }
    } else if (k === 'ouch') {
      SND.plumbfx('ouch');
      buzz([30, 20, 30]);
      spark(10 + n * 2, n ? [GOLD, '#fff'] : ['#fff'], 240);
      if (!S.seen.ouch) {
        S.seen.ouch = 1;
        this.plumbSay(
          n
            ? 'Mind out. That cost a few nuts. Land on top of a rusty, and wait for steam to stop.'
            : 'Mind out. Land on top of a rusty, and wait for steam to stop.'
        );
      }
    } else if (k === 'splash') {
      SND.plumbfx('splash');
      buzz(30);
      spray(14, 'bub', 9, 0.5);
      if (!S.seen.splash) {
        S.seen.splash = 1;
        this.plumbSay('Splash. I keep a bubble for that. No charge, and nothing lost.');
      }
    } else if (k === 'pop') {
      spark(12, ['#fff', ICE], 150);
      SND.tap();
    } else if (k === 'boing') {
      SND.plumbfx('boing');
      buzz(15);
    } else if (k === 'check') {
      SND.plumbfx('check');
      spark(16, ['#8dffb0', '#fff'], 180);
      this.plumbPop(x, y + 3.6, 'Lamp on');
    } else if (k === 'sign') this.plumbSay(this.plumbWords(PLUMBSIGN[n]));
    else if (k === 'pipe') SND.plumbfx('pipe');
    else if (k === 'flag') {
      SND.plumbfx('boing');
      spark(20, ['#fff', GOLD], 220);
      this.plumbSay('That is a pulley. You go down, the flag goes up. Same rope.');
    } else if (k === 'click') SND.plumbfx('click', n);
    else if (k === 'done') {
      SND.plumbfx('done');
      buzz([40, 40, 40, 40, 120]);
      S.doneT = NOW;
      this.plumbDid.flag = 1;
      if (s.leaks.every(Boolean)) this.plumbDid.leaks = 1;
      if (PLUMB.quest) PLUMB.quest.flag();
      for (let i = 0; i < 5; i++)
        setTimeout(
          () =>
            sparks(W * (0.15 + Math.random() * 0.7), H * (0.1 + Math.random() * 0.3), 44, ['#fff', RED, GOLD, '#4fb8ee'], 380),
          i * 320
        );
      const b = obj(SAVE.plumb),
        best = Math.max(b.best | 0, s.score);
      S.record = s.score > (b.best | 0);
      SAVE.plumb = {
        best,
        runs: (b.runs | 0) + 1,
        time: Math.round(Math.min(+b.time || 9999, s.clock)),
        stamps: [0, 1, 2].map(i => +!!(s.stamps[i] || (Array.isArray(b.stamps) && b.stamps[i])))
      };
      store();
    }
  },
  plumbWords(s) {
    return this.touch || !wide
      ? s.replace('press Down', 'press Down, or pull your thumb down')
      : s.replace('press Down', 'press the down arrow');
  },
  plumbPop(x, y, s) {
    const S = this.plumb;
    (S.pops = S.pops || []).push({ x, y: y + 1, s, t: NOW });
  },
  // the little person, from the side
  plumbPose(x, y) {
    const S = this.plumb,
      s = S.s,
      p = s.p,
      u = this.o.u.uG.value,
      dt = DT,
      run = clamp(Math.abs(p.vx) / 9),
      air = !p.on && s.mode === 'run';
    S.walk += Math.abs(p.vx) * dt * 1.35;
    if (p.on && run > 0.2 && Math.floor(S.walk / Math.PI) !== S.stepN) {
      S.stepN = Math.floor(S.walk / Math.PI);
      SND.brick(0.07, 0.7);
    }
    const goal = s.mode === 'done' ? 0.35 : p.face * 1.22;
    S.h += (goal - S.h) * (1 - Math.exp(-dt * 16));
    const ak = (S.ak = lerp(S.ak || 0, air ? 1 : 0, 1 - Math.exp(-dt * 18))),
      a = Math.sin(S.walk) * run,
      hold = s.mode === 'flag' ? 1 : 0,
      wt = s.mode === 'done' ? NOW - S.doneT : 9,
      cheer = s.mode === 'done' ? ease(wt / 0.3) : 0,
      tumble = s.mode === 'bubble' ? Math.sin(NOW * 5) * 0.35 : 0,
      bob = p.on ? Math.abs(Math.sin(S.walk)) * 0.13 * run + (run < 0.1 ? Math.sin(NOW * 2.4) * 0.015 : 0) : 0,
      hop = cheer * Math.abs(Math.sin(NOW * 6)) * 0.35;
    u[0].makeTranslation(0, 0.1 + bob + hop, 0).multiply(M4().makeRotationX(run * 0.16 * (1 - ak) - ak * 0.06));
    const J = (i, ...q) => u[i].copy(u[0]).multiply(pivot(...q));
    const rise = clamp(p.vy / 24, -1, 1),
      arm = hold ? -2.7 : cheer ? -2.9 + Math.sin(NOW * 12) * 0.25 : null;
    J(1, -0.45, 1.38, 0, arm ?? lerp(a * 1.25, -1.5 - rise * 1.1, ak), 0, lerp(0, -0.35, ak));
    J(2, 0.45, 1.38, 0, arm ?? lerp(-a * 1.25, -1.5 - rise * 1.1, ak), 0, 0.35 * ak);
    u[6].copy(u[2]).multiply(pivot(...HAND, hold || cheer ? 2.4 : 1.2 * ak, 0, 0));
    J(3, -0.32, 0.75, 0, ak > 0.4 ? 0.75 - rise * 0.3 : -a * 1.1, 0, 0);
    J(4, 0.32, 0.75, 0, ak > 0.4 ? -0.6 - rise * 0.3 : a * 1.1, 0, 0);
    J(5, 0, 1.6, 0, -0.1 * ak * rise, s.mode === 'run' ? -p.face * 0.25 : 0, 0);
    this.o.matrix
      .makeRotationY(S.h)
      .premultiply(M4().makeRotationZ(tumble))
      .scale(V3(1.12, 1.12, 1.12))
      .setPosition(x, y, 0);
    this.o.matrixWorldNeedsUpdate = true;
    this.o.visible =
      !(p.inv > 0 && p.inv < 1.4 && s.mode === 'run' && Math.floor(NOW * 14) % 2) &&
      !(s.mode === 'pipe' && s.mt > 0.4 && s.mt < 0.5);
    this.o.u.uGlow.value = p.inv > 0 ? 0.25 : 0.08;
  },
  /* ---- words and buttons ---- */
  plumbHud() {
    const S = this.plumb;
    if (!S) return;
    const s = S.s,
      pd = 14,
      L = plumbMap(),
      done = s.mode === 'done',
      fixed = s.leaks.reduce((a, b) => a + b, 0);
    if (S.th === 'snow') snow(0.9);
    if (S.bubble) {
      const b = S.bubble;
      dot(b[0], b[1], b[2], ICE, 0.16);
      ring(b[0], b[1], b[2], '#fff', 3, 0, 6.3, 0.85);
      ring(b[0], b[1], b[2] * 0.8, '#fff', 4, 3.6, 4.6, 0.8);
    }
    for (const q of (S.pops = (S.pops || []).filter(q => NOW - q.t < 1.1))) {
      const e = project(q.x, q.y + (NOW - q.t) * 2, 0);
      text(q.s, e[0] + 1.5, e[1] + 1.5, 22, { al: 'center', w: 700, c: NAVY, a: clamp((1.1 - NOW + q.t) * 3) });
      text(q.s, e[0], e[1], 22, { al: 'center', w: 700, c: GOLD, a: clamp((1.1 - NOW + q.t) * 3) });
    }
    if (S.pipeAt !== undefined) S.pipeAt = undefined;
    this.ways();
    rect(pd, 12, 142, 56, NAVY, 0.72);
    {
      const x = pd + 18,
        y = 28;
      G2.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        G2[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 10, y + Math.sin(a) * 10);
      }
      G2.closePath();
      G2.fillStyle = GOLD;
      G2.fill();
      dot(x, y, 4.5, NAVY);
      text(`${s.nuts}`, x + 17, y + 7, 21, { w: 700 });
      const X = pd + 84;
      dot(X, y + 3, 7, '#4fb8ee');
      G2.beginPath();
      G2.moveTo(X - 6, y);
      G2.lineTo(X, y - 11);
      G2.lineTo(X + 6, y);
      G2.fillStyle = '#4fb8ee';
      G2.fill();
      text(`${fixed}/${L.leaks.length}`, X + 13, y + 7, 21, { w: 700 });
      mono(plumbTime(s.clock), pd + 9, 60, 14, { c: ICE });
      text('The Long Drain', pd + 52, 60, 15, { c: ICE, max: 86 });
    }
    if (!s.room && !done) {
      const x = pd,
        w = wide ? Math.min(420, W * 0.4) : W - pd * 2,
        y = wide ? 82 : 86,
        X = wide ? pd : x;
      rect(X, y, w, 5, NAVY, 0.75);
      rect(X, y, w * clamp(s.p.x / L.flag.x), 5, GOLD, 0.95);
      L.checks.forEach((c, i) => dot(X + (w * c.x) / L.flag.x, y + 2.5, 4.5, s.checks[i] ? '#8dffb0' : '#fff'));
      const e = X + w;
      G2.fillStyle = RED;
      G2.beginPath();
      G2.moveTo(e - 2, y - 11);
      G2.lineTo(e - 15, y - 6);
      G2.lineTo(e - 2, y - 1);
      G2.fill();
      rect(e - 2, y - 12, 2.5, 18, '#fff');
    }
    if (done) this.plumbSheet();
    else {
      const jb = wide ? 84 : 92,
        jx = W - pd - jb,
        jy = H - pd - jb - (wide ? 0 : 18),
        round = (id, label, x, y, d, on) => {
          dot(x + d / 2, y + d / 2, d / 2, held[id] ? RED : on ? '#c98a12' : NAVY, 0.8);
          ring(x + d / 2, y + d / 2, d / 2, '#fff', 2, 0, 6.3, 0.9);
          text(label, x + d / 2, y + d / 2 + 7, 20, { al: 'center', w: 700, max: d - 12 });
          button(id, label, x, y, d, d, () => {}, { draw: false, quiet: true });
        };
      round('jump', 'Jump', jx, jy, jb);
      round('plumbout', 'Hop out', jx + jb - 68, jy - 68 - 18, 68);
      const q =
        s.mode === 'run' && s.p.on === 'f' && L.pipes.find(q => Math.abs(s.p.x - q.x) < 1.6 && Math.abs(s.p.y - q.y) < 0.1);
      if (q) round('plumbdown', 'Down', jx - 80, jy + jb - 72, 72, true);
      if ((this.touch !== false && !wide) || this.touch) {
        const k = this.stick,
          x = k ? k.x : 78,
          y = k ? k.y : H - 96;
        ring(x, y, 52, '#fff', 2, 0, 6.3, k ? 0.8 : 0.45);
        for (const d of [-1, 1]) {
          G2.globalAlpha = k && k.dx * d > 0.25 ? 1 : 0.5;
          G2.beginPath();
          G2.moveTo(x + d * 44, y);
          G2.lineTo(x + d * 32, y - 9);
          G2.lineTo(x + d * 32, y + 9);
          G2.fillStyle = '#fff';
          G2.fill();
          G2.globalAlpha = 1;
        }
        dot(x + (k ? k.dx * 52 : 0), y + (k ? k.dy * 52 : 0), 22, '#fff', k ? 0.85 : 0.4);
      }
      const age = NOW - S.msgT,
        start = s.t < 5.5 && !S.back,
        tip =
          age < 6.5
            ? S.msg
            : start
              ? this.touch || !wide
                ? 'Left thumb runs. Jump is on the right: hold it to go higher. Hop out brings you back up, any time.'
                : 'Arrow keys or A and D run. Space jumps, hold it to go higher. E hops out, any time.'
              : '';
      if (tip) {
        const w = Math.min(460, W - 28),
          L2 = wrap(tip, w - 28, 18),
          h = L2.length * 23 + 18,
          y = 102,
          a = clamp((6.5 - age) * 3, 0.01, 1);
        plate(wide ? (W - w) / 2 : 14, y, w, h, '#0b2f7e', 0.9 * (age < 6.5 ? a : 1), 10);
        L2.forEach((l, i) => text(l, wide ? W / 2 : 14 + w / 2, y + 26 + i * 23, 18, { al: 'center', a: age < 6.5 ? a : 1 }));
      }
    }
    // in and out through a round hole
    const r = S.out ? 1 - S.out / 0.34 : clamp(S.iris / 0.5),
      pm = s.mode === 'pipe' ? clamp(Math.abs(s.mt - 0.45) / 0.3) : 1,
      hole = Math.min(r, pm);
    if (hole < 1) {
      const e = project(s.p.x, s.p.y + 1.4, 0),
        R = ease(clamp(hole)) * Math.hypot(W, H);
      G2.fillStyle = '#050b18';
      G2.beginPath();
      G2.rect(0, 0, W, H);
      G2.moveTo(clamp(e[0], 0, W) + Math.max(0, R), clamp(e[1], 0, H));
      G2.arc(clamp(e[0], 0, W), clamp(e[1], 0, H), Math.max(0, R), 0, 6.2832, true);
      G2.fill('evenodd');
    }
  },
  plumbSheet() {
    const S = this.plumb,
      s = S.s,
      t = NOW - S.doneT - 2.4,
      w = Math.min(420, W - 28),
      x = wide ? 26 : (W - w) / 2,
      rows = s.rows,
      h = 262 + rows.length * 30,
      y = wide ? Math.max(74, (H - h) / 2) : 96;
    if (t < 0) return;
    G2.save();
    G2.translate(0, (1 - easeOut(t / 0.4)) * -40);
    plate(x, y, w, h, '#0b2f7e', 0.95, 14);
    text('Job sheet', x + 20, y + 38, 30, { w: 700 });
    mono('No. 1313', x + w - 20, y + 36, 14, { al: 'right', c: ICE });
    ln(x + 20, y + 50, x + w - 20, y + 50, ICE, 0.5);
    rows.forEach((r, i) => {
      const k = clamp((t - 0.4 - i * 0.35) / 0.3);
      if (k <= 0) return;
      if (!S.seen['row' + i]) {
        S.seen['row' + i] = 1;
        SND.plumbfx('click', i / 6);
      }
      const Y = y + 78 + i * 30;
      text(r[0], x + 20, Y, 19, { c: ICE, a: k, max: w * 0.44 });
      text(r[1], x + w - 88, Y, 19, { al: 'right', a: k });
      text(`${Math.round(r[2] * k)}`, x + w - 20, Y, 19, { al: 'right', w: 700, c: GOLD, a: k });
    });
    const T = 0.4 + rows.length * 0.35,
      Y = y + 78 + rows.length * 30,
      k = clamp((t - T) / 0.4);
    if (k > 0) {
      ln(x + 20, Y - 12, x + w - 20, Y - 12, ICE, 0.5);
      text('Points', x + 20, Y + 20, 24, { w: 700, a: k });
      text(`${Math.round(s.score * k)}`, x + w - 20, Y + 22, 32, { al: 'right', w: 700, c: GOLD, a: k });
      text(S.record ? 'A new best. It goes on the wall.' : `Best so far: ${obj(SAVE.plumb).best | 0}`, x + w / 2, Y + 24, 16, {
        al: 'center',
        c: ICE,
        a: k,
        max: w * 0.42
      });
    }
    const best = obj(SAVE.plumb).stamps || [];
    ['All six leaks', 'Most of the nuts', 'Top of the rope'].forEach((n, i) => {
      const q = clamp((t - T - 0.5 - i * 0.3) / 0.25),
        X = x + (w * (i + 0.5)) / 3,
        Z2 = Y + 66;
      if (q <= 0) return;
      const ok = s.stamps[i],
        had = best[i];
      if (ok && !S.seen['st' + i]) {
        S.seen['st' + i] = 1;
        SND.thud();
        buzz(25);
      }
      G2.save();
      G2.translate(X, Z2);
      G2.rotate((i - 1) * 0.12);
      const z = ok ? 1 + (1 - q) * 1.4 : 1;
      G2.scale(z, z);
      ring(0, 0, 24, ok ? RED : ICE, ok ? 4 : 2, 0, 6.3, ok ? q : 0.4);
      if (ok || had) {
        G2.beginPath();
        G2.moveTo(-10, 0);
        G2.lineTo(-3, 8);
        G2.lineTo(11, -9);
        G2.globalAlpha = ok ? q : 0.35;
        stroke(ok ? RED : ICE, 5);
        G2.globalAlpha = 1;
      }
      G2.restore();
      text(n, X, Z2 + 44, 15, { al: 'center', c: ok ? '#fff' : ICE, a: q, max: w / 3 - 8 });
    });
    G2.restore();
    const by = y + h - 62;
    if (t > 0.3) {
      button('plumbagain', 'Do it again', x + 14, by, w / 2 - 20, 50, () => this.plumbGo(true), { size: 21 });
      button('plumbup', 'Back to the shop', x + w / 2 + 6, by, w / 2 - 20, 50, () => this.plumbHop(), { kind: 'red', size: 21 });
    }
  },
  /* ---- the big tap on the roof really works ---- */
  plumbDid: {}, // what he has done in this set, for a quest to look at: glug, flag, leaks, tap
  plumbTap() {
    this.plumbWet = !this.plumbWet;
    if (this.plumbWet) this.plumbDid.tap = 1;
    SND.plumbfx('valve');
    buzz(20);
    this.tell(
      this.plumbWet
        ? 'Tap on. That is a lot of water. It is also a very good pool now.'
        : 'Tap off. Righty tighty. The silence is lovely.'
    );
  }
});
/* ---- the engine's own methods, wrapped ---- */
plumbOn(RUN, 'around', function () {
  if (this.lift || this.ride) return PLUMB.old.around.call(this);
  const p = this.p,
    W = PLUMBW,
    d = Math.hypot(p.x - W.px, p.z - W.pz),
    a = PLUMB.old.around.call(this);
  if (a && a.label !== 'Wave' && a.label !== 'Talk' && a.label !== SET.words.poke) return a;
  const nd = a && a.npc ? Math.hypot(a.npc.x - p.x, a.npc.z - p.z) : 9;
  if (d < 6.6 && p.y < 6.5 && (nd > 2 || d < 3.4)) return { label: 'Go down', fn: () => this.plumbHatch() };
  if (p.y > 11 && Math.hypot(p.x - W.tx, p.z - W.tz) < 3.4 && nd > 2)
    return { label: this.plumbWet ? 'Tap off' : 'Tap on', fn: () => this.plumbTap() };
  return a;
});
plumbOn(RUN, 'draw', function () {
  if (this.plumb && this.plumbDraw()) {
    if (this.plumb) return; /* he has just come up: the shop, from the next picture on */
  }
  if (this.plumbTold && PLUMB.quest && PLUMB.quest.known()) this.plumbTold = 0;
  if (this.plumbTold && NOW > this.plumbTold && NOW - (this.msgT || 0) > 4) {
    this.plumbTold = 0;
    this.tell('There is a job down the big copper pipe. Stand beside it and press Go down.');
  }
  B.mv.cap = clamp(B.mv.cap + (this.plumbWet ? DT : -DT) * 0.9);
  if (this.plumbWet && Math.random() < DT * 9) {
    const W = PLUMBW,
      e = project(W.ox, 1.6, W.tz);
    if (e[2] < 1 && Math.hypot(this.p.x - W.ox, this.p.z - W.tz) < 22) sparks(e[0], e[1], 3, ['#fff', '#4fb8ee'], 90);
  }
  PLUMB.old.draw.call(this);
});
plumbOn(RUN, 'hud', function () {
  this.plumb ? this.plumbHud() : PLUMB.old.hud.call(this);
});
plumbOn(RUN, 'enter', function (a) {
  this.plumbFree();
  this.plumbWet = false;
  PLUMB.old.enter.call(this, a);
  this.plumbTold = this.plumbDid.flag ? 0 : NOW + 8;
});
plumbOn(RUN, 'raw', function (...a) {
  if (!this.plumb) return PLUMB.old.raw.apply(this, a);
  const { yaw, pit, dist, lookT } = this;
  this.pickWho = false;
  PLUMB.old.raw.apply(this, a);
  Object.assign(this, { yaw, pit, dist, lookT });
});
plumbOn(RUN, 'pinch', function (k) {
  if (!this.plumb) PLUMB.old.pinch.call(this, k);
});
plumbOn(RUN, 'jump', function () {
  if (this.plumb) this.plumb.press = true;
  else PLUMB.old.jump.call(this);
});
plumbOn(RUN, 'key', function (k) {
  if (!this.plumb) return PLUMB.old.key.call(this, k);
  const l = k.toLowerCase(),
    done = this.plumb.s.mode === 'done';
  this.touch = false;
  if (l === 'e' || l === 'escape') return this.plumbHop();
  if (l === 'enter') {
    if (done && NOW - this.plumb.doneT > 3) this.plumbGo(true);
    return;
  }
  if ((l === ' ' || l === 'w' || l === 'arrowup') && !this.keys.has(l)) this.plumb.press = true;
  this.keys.add(l);
});
// whatever takes him out of play mode takes him out of the level first
{
  const was = RUN.leave;
  RUN.leave = function () {
    if (this.plumb) this.plumbOff(true);
    if (PLUMB.tune) SND.plumbtune(false);
    was.call(this);
  };
}
{
  const was = RUN.be;
  RUN.be = function (k) {
    if (this.plumb) this.plumbOff(true);
    was.call(this, k);
  };
}
beforeSet.push(() => {
  if (RUN.plumb) RUN.plumbFree();
  RUN.plumbKept = null;
  RUN.plumbWet = false;
  RUN.plumbDid = {};
});
// the level's own picture and words, as they are before anything else is hooked in after this file (the secret does that)
PLUMB.draw = RUN.draw;
PLUMB.hud = RUN.hud;
PLUMB.quest = null;
