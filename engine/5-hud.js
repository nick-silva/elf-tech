/* ===== flat layer over the 3D: text, buttons, wipes ===== */
let W = 390,
  H = 780,
  DPR = 1,
  Z = 1,
  wide = false,
  NOW = 0,
  DT = 0;
const stage = document.getElementById('stage'),
  glc = document.getElementById('gl'),
  hud = document.getElementById('hud'),
  pool = document.getElementById('buttons'),
  live = document.getElementById('live');
let G2 = hud.getContext('2d');
const TITLE = '"Saira Condensed","Arial Narrow",sans-serif',
  MONO = '"JetBrains Mono",Menlo,Consolas,monospace';
const font = (s, w = 500, f = TITLE) => {
  G2.font = `${w} ${s}px ${f}`;
};
function text(s, x, y, size = 18, o = {}) {
  G2.globalAlpha = o.a ?? 1;
  font(size, o.w || 500, o.f || TITLE);
  G2.fillStyle = o.c || '#fff';
  G2.textAlign = o.al || 'left';
  G2.textBaseline = o.b || 'alphabetic';
  if (o.max) {
    let k = size;
    while (k > 12 && G2.measureText(s).width > o.max) {
      k -= 1;
      font(k, o.w || 500, o.f || TITLE);
    }
  }
  G2.fillText(s, x, y);
  G2.globalAlpha = 1;
}
const mono = (s, x, y, size = 13, o = {}) => text(s, x, y, size, { f: MONO, w: 400, ...o });
const width = (s, size, w = 500, f = TITLE) => {
  font(size, w, f);
  return G2.measureText(s).width;
};
function wrap(s, max, size, w = 500, f = TITLE) {
  font(size, w, f);
  const out = [];
  let l = '';
  for (const word of s.split(' ')) {
    const t = l ? l + ' ' + word : word;
    if (G2.measureText(t).width > max && l) {
      out.push(l);
      l = word;
    } else l = t;
  }
  out.push(l);
  return out;
}
const typed = (s, t, cps = 42) => s.slice(0, Math.max(0, Math.floor(t * cps)));
function rect(x, y, w, h, c, a = 1) {
  G2.globalAlpha = a;
  G2.fillStyle = c;
  G2.fillRect(x, y, w, h);
  G2.globalAlpha = 1;
}
function cut(x, y, w, h, k = 10) {
  G2.beginPath();
  G2.moveTo(x + k, y);
  G2.lineTo(x + w, y);
  G2.lineTo(x + w, y + h - k);
  G2.lineTo(x + w - k, y + h);
  G2.lineTo(x, y + h);
  G2.lineTo(x, y + k);
  G2.closePath();
}
function plate(x, y, w, h, c = NAVY, a = 0.86, k = 12, line = 'rgba(207,230,255,.45)') {
  G2.globalAlpha = a;
  G2.fillStyle = c;
  cut(x, y, w, h, k);
  G2.fill();
  G2.globalAlpha = 1;
  if (line) {
    G2.strokeStyle = line;
    G2.lineWidth = 1;
    cut(x + 0.5, y + 0.5, w - 1, h - 1, k);
    G2.stroke();
  }
}
function ln(x1, y1, x2, y2, c = ICE, a = 0.6, w = 1, dash) {
  G2.globalAlpha = a;
  G2.strokeStyle = c;
  G2.lineWidth = w;
  if (dash) G2.setLineDash(dash);
  G2.beginPath();
  G2.moveTo(x1, y1);
  G2.lineTo(x2, y2);
  G2.stroke();
  if (dash) G2.setLineDash([]);
  G2.globalAlpha = 1;
}
function ring(x, y, r, c = '#fff', w = 2, a0 = 0, a1 = Math.PI * 2, a = 1) {
  G2.globalAlpha = a;
  G2.strokeStyle = c;
  G2.lineWidth = w;
  G2.beginPath();
  G2.arc(x, y, Math.max(0, r), a0, a1);
  G2.stroke();
  G2.globalAlpha = 1;
}
function dot(x, y, r, c = '#fff', a = 1) {
  G2.globalAlpha = a;
  G2.fillStyle = c;
  G2.beginPath();
  G2.arc(x, y, Math.max(0, r), 0, 7);
  G2.fill();
  G2.globalAlpha = 1;
}

/* buttons: drawn on the canvas, but each has a real, invisible button on top for taps, Tab and screen readers */
const BTN = new Map();
let hover = null;
const held = {},
  tapped = new Set();
let fired = 0; // tapped remembers a press that came and went between two frames
function button(id, label, x, y, w, h, fn, o = {}) {
  let b = BTN.get(id);
  if (!b) {
    const el = document.createElement('button');
    b = { el };
    el.type = 'button';
    el.id = 'b-' + id;
    const fire = () => {
      SND.start();
      if (b.fn && !b.o.off && !wipeTo) {
        if (!b.o.quiet) SND.tap();
        b.fn();
      }
    };
    // fingers: a browser sends no click when the finger slid a little, or when another finger is on the glass. So a finger lifted over the button is the press
    el.addEventListener(
      'touchend',
      e => {
        if (e.cancelable) e.preventDefault();
        const t = e.changedTouches[0],
          q = el.getBoundingClientRect();
        if (b.vis && t.clientX > q.left - 12 && t.clientX < q.right + 12 && t.clientY > q.top - 12 && t.clientY < q.bottom + 12) {
          fired = Date.now();
          fire();
        }
      },
      { passive: false }
    );
    el.addEventListener('click', e => {
      e.stopPropagation();
      if (e.detail && Date.now() - fired < 600) return;
      if (e.detail) {
        el.blur();
        const q = el.getBoundingClientRect();
        if (e.clientX < q.left - 12 || e.clientX > q.right + 12 || e.clientY < q.top - 12 || e.clientY > q.bottom + 12) return;
      }
      fire();
    });
    el.addEventListener('pointerenter', () => {
      hover = id;
    });
    el.addEventListener('pointerleave', () => {
      if (hover === id) hover = null;
    });
    el.addEventListener('pointerdown', e => {
      held[id] = true;
      tapped.add(id);
      SND.start();
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}
    });
    for (const k of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'])
      el.addEventListener(k, () => {
        held[id] = false;
      });
    el.addEventListener('keydown', e => {
      if (e.key === ' ' || e.key === 'Enter') held[id] = true;
    });
    el.addEventListener('keyup', () => {
      held[id] = false;
    });
    el.addEventListener('contextmenu', e => e.preventDefault());
    pool.appendChild(el);
    BTN.set(id, b);
  }
  b.fn = fn;
  b.o = o;
  b.seen = NOW;
  b.at = [x, y, w, h];
  const key = [x | 0, y | 0, w | 0, h | 0, label, !!o.off, Z].join(),
    px = clamp((40 / Z - w) / 2, 0, 4),
    py = clamp((40 / Z - h) / 2, 0, id === 'sound' || id === 'skip' ? 20 : 4);
  if (b.key !== key) {
    b.key = key;
    b.el.style.cssText = `left:${x - px}px;top:${y - py}px;width:${w + px * 2}px;height:${h + py * 2}px`;
    b.el.setAttribute('aria-label', o.aria || label);
    b.el.disabled = !!o.off;
  }
  const a = o.a ?? 1,
    hot = hover === id && !o.off,
    dn = held[id];
  if (o.draw === false) return;
  const sz = o.size || Math.min(22, h * 0.42),
    kind = o.kind || 'line';
  G2.globalAlpha = a * (o.off ? 0.4 : 1);
  cut(x, y + (dn ? 2 : 0), w, h, Math.min(12, h * 0.25));
  if (kind === 'red') {
    G2.fillStyle = hot ? '#ff5a4c' : RED;
    G2.fill();
    const p = (NOW * 0.45) % 1.6;
    if (o.shine && p < 1) {
      G2.save();
      G2.clip();
      G2.fillStyle = 'rgba(255,255,255,.28)';
      const sx = x - 40 + (w + 80) * p;
      G2.beginPath();
      G2.moveTo(sx, y);
      G2.lineTo(sx + 24, y);
      G2.lineTo(sx + 2, y + h);
      G2.lineTo(sx - 22, y + h);
      G2.fill();
      G2.restore();
    }
  } else if (kind === 'white') {
    G2.fillStyle = hot ? '#e4f0ff' : '#fff';
    G2.fill();
  } else {
    G2.fillStyle = hot ? 'rgba(43,123,224,.95)' : 'rgba(10,42,112,.82)';
    G2.fill();
    G2.strokeStyle = o.on ? '#fff' : 'rgba(207,230,255,.7)';
    G2.lineWidth = o.on ? 2 : 1.2;
    G2.stroke();
  }
  if (o.pulse) {
    G2.strokeStyle = '#fff';
    G2.lineWidth = 3;
    G2.globalAlpha = a * (0.5 + 0.5 * Math.sin(NOW * 7));
    G2.stroke();
  }
  G2.globalAlpha = 1;
  const col = kind === 'white' ? NAVY : '#fff';
  if (o.icon) {
    G2.save();
    G2.translate(x + (label && !o.iconOnly ? Math.max(20, h * 0.45) : w / 2), y + h / 2 + (dn ? 2 : 0));
    G2.globalAlpha = a * (o.off ? 0.5 : 1);
    ICON[o.icon](h * 0.2, col);
    G2.restore();
  }
  if (!o.iconOnly)
    text(label, x + w / 2 + (o.icon ? h * 0.22 : 0), y + h / 2 + sz * 0.34 + (dn ? 2 : 0), sz, {
      al: 'center',
      w: kind === 'line' ? 500 : 700,
      c: col,
      a: a * (o.off ? 0.6 : 1),
      max: w - 14 - (o.icon ? h * 0.5 : 0)
    });
}
const stroke = (c, w = 2) => {
  G2.strokeStyle = c;
  G2.lineWidth = w;
  G2.lineJoin = G2.lineCap = 'round';
  G2.stroke();
};
const ICON = {
  turn(r, c) {
    G2.beginPath();
    G2.arc(0, 0, r, -2.4, 1.9);
    stroke(c, 2.5);
    G2.beginPath();
    const x = Math.cos(-2.4) * r,
      y = Math.sin(-2.4) * r;
    G2.moveTo(x - 1, y - r * 0.75);
    G2.lineTo(x - r * 0.1, y + r * 0.1);
    G2.lineTo(x + r * 0.8, y - r * 0.15);
    stroke(c, 2.5);
  },
  left(r, c) {
    G2.beginPath();
    G2.moveTo(r * 0.5, -r);
    G2.lineTo(-r * 0.5, 0);
    G2.lineTo(r * 0.5, r);
    stroke(c, 3);
  },
  right(r, c) {
    G2.beginPath();
    G2.moveTo(-r * 0.5, -r);
    G2.lineTo(r * 0.5, 0);
    G2.lineTo(-r * 0.5, r);
    stroke(c, 3);
  },
  sound(r, c) {
    G2.beginPath();
    G2.moveTo(-r, -r * 0.4);
    G2.lineTo(-r * 0.4, -r * 0.4);
    G2.lineTo(r * 0.2, -r);
    G2.lineTo(r * 0.2, r);
    G2.lineTo(-r * 0.4, r * 0.4);
    G2.lineTo(-r, r * 0.4);
    G2.closePath();
    G2.fillStyle = c;
    G2.fill();
    if (SND.on) {
      G2.beginPath();
      G2.arc(r * 0.3, 0, r * 0.8, -0.8, 0.8);
      stroke(c, 2);
    } else {
      G2.beginPath();
      G2.moveTo(r * 0.6, -r * 0.5);
      G2.lineTo(r * 1.4, r * 0.5);
      G2.moveTo(r * 1.4, -r * 0.5);
      G2.lineTo(r * 0.6, r * 0.5);
      stroke(c, 2);
    }
  },
  wand(r, c) {
    G2.beginPath();
    G2.moveTo(-r, r);
    G2.lineTo(r * 0.3, -r * 0.3);
    stroke(c, 3);
    G2.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.2;
      G2.moveTo(r * 0.6 + Math.cos(a) * r * 0.35, -r * 0.6 + Math.sin(a) * r * 0.35);
      G2.lineTo(r * 0.6 + Math.cos(a) * r * 0.8, -r * 0.6 + Math.sin(a) * r * 0.8);
    }
    stroke(c, 2);
  },
  close(r, c) {
    G2.beginPath();
    G2.moveTo(-r * 0.7, -r * 0.7);
    G2.lineTo(r * 0.7, r * 0.7);
    G2.moveTo(r * 0.7, -r * 0.7);
    G2.lineTo(-r * 0.7, r * 0.7);
    stroke(c, 3);
  },
  book(r, c) {
    G2.beginPath();
    G2.rect(-r * 1.1, -r * 0.8, r * 1.1, r * 1.6);
    G2.rect(0, -r * 0.8, r * 1.1, r * 1.6);
    stroke(c, 2);
  },
  flake(r, c) {
    G2.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3,
        X = Math.cos(a),
        Y = Math.sin(a);
      G2.moveTo(0, 0);
      G2.lineTo(X * r, Y * r);
      for (const s of [-1, 1]) {
        G2.moveTo(X * r * 0.6, Y * r * 0.6);
        G2.lineTo(X * r * 0.6 + Math.cos(a + s * 0.9) * r * 0.35, Y * r * 0.6 + Math.sin(a + s * 0.9) * r * 0.35);
      }
    }
    stroke(c, Math.max(1.6, r * 0.055));
  }
};
function sweepButtons() {
  for (const [id, b] of BTN) {
    const on = b.seen === NOW;
    if (b.vis !== on) {
      b.vis = on;
      b.el.hidden = !on;
      if (!on) {
        held[id] = false;
        if (hover === id) hover = null;
      }
    }
  }
}
let lastSay = '';
const say = s => {
  if (s !== lastSay) {
    lastSay = s;
    live.textContent = s;
  }
};

/* sparks */
let SP = [];
function sparks(x, y, n = 16, cols = ['#fff', GOLD, RED], v = 190) {
  if (RM) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28,
      s = v * (0.3 + Math.random());
    SP.push({
      x,
      y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s - 60,
      t: 0,
      d: 0.4 + Math.random() * 0.5,
      c: cols[i % cols.length],
      r: 1.5 + Math.random() * 2.5
    });
  }
}
function drawSparks() {
  SP = SP.filter(p => (p.t += DT) < p.d);
  for (const p of SP) {
    p.vy += 380 * DT;
    p.x += p.vx * DT;
    p.y += p.vy * DT;
    rect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2, p.c, 1 - p.t / p.d);
  }
}
/* snow drifting over everything outdoors */
const FL = Array.from({ length: 70 }, () => [rnd(), rnd(), 0.4 + rnd(), rnd() * 6]);
function snow(a = 0.8, up = 0) {
  const n = LOW ? 24 : 70;
  for (let i = 0; i < n; i++) {
    const f = FL[i],
      y = (f[1] + NOW * (0.03 + up) * f[2]) % 1,
      x = (f[0] + Math.sin(NOW * 0.4 + f[3]) * 0.02 + 1) % 1;
    dot(x * W, y * H, f[2] * 1.7, '#fff', a * 0.55 * f[2]);
  }
}

/* the wordmark: candy-cane pipes, set out like an engineer would */
const LET = {
  E: [
    3,
    [
      [0, 0, 1, 5],
      [0, 0, 3, 1],
      [0, 2, 2.5, 1],
      [0, 4, 3, 1]
    ]
  ],
  L: [
    3.9,
    [
      [0, 0, 1, 5],
      [0, 4, 2.6, 1]
    ],
    1
  ],
  F: [
    3,
    [
      [0, 0, 1, 5],
      [0, 0, 3, 1],
      [0, 2, 2.5, 1]
    ]
  ],
  T: [
    3,
    [
      [0, 0, 3, 1],
      [1, 0, 1, 5]
    ]
  ],
  C: [
    3,
    [
      [0, 0, 1, 5],
      [0, 0, 3, 1],
      [0, 4, 3, 1]
    ]
  ],
  H: [
    3,
    [
      [0, 0, 1, 5],
      [2, 0, 1, 5],
      [0, 2, 3, 1]
    ]
  ]
};
const wordW = s => [...s].reduce((a, c) => a + LET[c][0] + 0.55, -0.55);
function word(s, x, y, u, k = 1, t = NOW) {
  // k: 0 to 1, how far it has been "printed"
  G2.save();
  const w = wordW(s) * u,
    h = 5 * u,
    top = y + h * (1 - k);
  for (const gy of [0, 1, 2, 3, 4, 5]) ln(x - u * 0.8 * k, y + gy * u, x + w + u * 0.8 * k, y + gy * u, ICE, 0.22);
  G2.beginPath();
  G2.rect(x - u, top, w + 2 * u, h - (top - y) + u);
  G2.clip();
  G2.beginPath();
  let X = x;
  const bells = [];
  for (const c of s) {
    for (const [a, b, p, q] of LET[c][1]) G2.rect(X + a * u, y + b * u, p * u, q * u);
    if (LET[c][2]) bells.push(X);
    X += (LET[c][0] + 0.55) * u;
  }
  for (const b of bells) {
    G2.moveTo(b + 2.5 * u, y + 4 * u);
    G2.quadraticCurveTo(b + 2.75 * u, y + 4 * u, b + 2.9 * u, y + 3.25 * u);
    G2.lineTo(b + 3.85 * u, y + 3.25 * u);
    G2.quadraticCurveTo(b + 3.8 * u, y + 5 * u, b + 2.5 * u, y + 5 * u);
    G2.closePath();
  }
  G2.fillStyle = '#fff';
  G2.fill('nonzero');
  G2.clip('nonzero');
  G2.fillStyle = RED;
  const st = u * 1.9,
    of = RM ? 0 : (t * u * 0.7) % st;
  for (let i = -8; i < w / st + 4; i++) {
    const a = x + i * st + of;
    G2.beginPath();
    G2.moveTo(a, y + h);
    G2.lineTo(a + st * 0.42, y + h);
    G2.lineTo(a + st * 0.42 + h * 0.8, y);
    G2.lineTo(a + h * 0.8, y);
    G2.fill();
  }
  G2.restore();
  if (k > 0.9)
    for (const b of bells) {
      dot(b + 3.38 * u, y + 2.85 * u, u * 0.5, GOLD);
      dot(b + 3.38 * u, y + 2.98 * u, u * 0.13, NAVY);
    }
  if (k > 0 && k < 1) {
    ln(x - u, top, x + w + u, top, '#fff', 1, 2);
    dot(x + w * (0.5 + 0.5 * Math.sin(t * 9)), top, 4, GOLD);
  }
}
