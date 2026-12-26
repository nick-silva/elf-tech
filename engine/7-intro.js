/* ===== scenes, part one: from the QR code to the workshop floor ===== */
const SC = {};
let scene = '',
  ST = 0,
  wipeT = -1,
  wipeTo = null;
function go(name, arg, quick) {
  if (wipeTo) return;
  if (name === 'shelf' && scene !== 'news' && NEWS.due()) name = 'news';
  wipeTo = [name, arg];
  wipeT = quick ? 0.45 : 0;
  SND.swoosh();
}
function setScene(name, arg) {
  const o = SC[scene];
  o && o.leave && o.leave();
  scene = name;
  ST = 0;
  BTN.forEach(b => {
    b.seen = -1;
  });
  SND.motor(0);
  SC[name].enter && SC[name].enter(arg);
}
function wipe() {
  if (wipeT < 0) return;
  wipeT += DT;
  const T = 0.45;
  if (wipeT >= T && wipeTo) {
    const [n, a] = wipeTo;
    wipeTo = null;
    setScene(n, a);
  }
  const k = wipeT < T ? wipeT / T : 1 - (wipeT - T) / T,
    c = 7,
    r = Math.ceil((c * H) / W),
    s = W / c;
  if (wipeT > 2 * T) {
    wipeT = -1;
    return;
  }
  for (let i = 0; i < c; i++)
    for (let j = 0; j < r + 1; j++) {
      const d = ((wipeT < T ? i + j : i + j) / (c + r)) * 0.6,
        q = clamp((k - (wipeT < T ? d : 0.6 - d)) / 0.4);
      if (q > 0) {
        const z = s * ease(q) + 1;
        rect(
          i * s + (s - z) / 2,
          j * s + (s - z) / 2,
          z,
          z,
          (i * 3 + j * 5) % 11 === 0 ? RED : (i + j) % 5 === 0 ? '#2b7be0' : '#1450b8'
        );
      }
    }
}

const PAD = () => Math.max(16, W * 0.045);
const topRight = () =>
  button('sound', SND.on ? 'Sound off' : 'Sound on', W - PAD() - 44, 12, 44, 44, () => SND.toggle(), {
    icon: 'sound',
    iconOnly: true,
    quiet: true
  });
const shelfBtn = () =>
  button('shelfgo', 'Kit shelf', W - PAD() - 44 - 8 - 88, 12, 88, 44, () => go('shelf', { box: SET.id }), { size: 18 });
const skip = (to, l = 'Skip') => button('skip', l, W - PAD() - 118, 12, 66, 44, () => go(...[].concat(to)), { size: 16 });

/* ---- 1. the front door ---- */
function drawGlobe(px, r, spin, tilt, pw = 0) {
  sky('#071f5c', '#1c62cc', 1, 0);
  const G = globe;
  G.s.rotation.set(tilt, spin, 0);
  G.arc.u.uS.value = G.land.u.uS.value = ((H * DPR * (1 / Math.tan((cam.fov * Math.PI) / 360))) / 2) * 1.25;
  G.arc.u.uP.value = pw;
  G.arc.u.uT.value = NOW;
  const wv = (NOW * 0.7) % 1;
  G.home.wave.scale.setScalar(0.25 + wv * 0.8);
  G.home.wave.u.uLA.value = 1 - wv;
  R3.render(G.s, cam);
}
SC.gate = {
  enter(a) {
    place(a);
    if (!(a && a.set) && !begun()) place({ set: FIRST() });
    this.code = false;
    this.warp = 0;
    SND.hum(0);
  },
  draw() {
    const y = wide ? 0 : 0;
    cam.clearViewOffset();
    frame(
      V3(0, 0, 0),
      0,
      0.1,
      10.4,
      wide ? [W * 0.44, H * 0.22, W * 0.62, Math.max(H * 1.25, W * 0.5)] : [-W * 0.3, H * 0.6, W * 1.6, W * 1.6],
      30
    );
    drawGlobe(0, 0, 1.62 + NOW * 0.03, 0.42, 0);
  },
  hud() {
    if (!wide) {
      G2.fillStyle = grad(0, H, 0, H * 0.72, NAVY, 0.92, 0);
      G2.fillRect(0, H * 0.72, W, H * 0.28);
    }
    snow(0.9);
    const t = ST,
      p = PAD(),
      done = SAVE.step > 0 || SAVE.done || SAVE.placed.length > 0 || Object.values(ME.sets).some(s => s.step > 0 || s.done);
    const maxW = wide ? W * 0.44 : W - p * 2 - 6,
      u1 = Math.min(maxW / (wordW('ELF') + 0.4), (H * (wide ? 0.26 : 0.2)) / 5),
      u2 = (u1 * wordW('ELF')) / wordW('TECH'),
      x = wide ? p * 1.6 : (W - wordW('ELF') * u1) / 2,
      y = wide ? Math.max(56, H * 0.46 - (u1 + u2) * 3.9) : Math.max(74, H * 0.1);
    word('ELF', x, y, u1, RM ? 1 : easeOut((t - 0.3) / 1.5));
    word('TECH', x, y + u1 * 5.9, u2, RM ? 1 : easeOut((t - 0.9) / 1.5));
    const by = y + u1 * 5.9 + u2 * 5 + 34,
      a = RM ? 1 : ease((t - 2) / 0.6);
    text('North Pole fabrication division', x, by, wide ? 24 : 21, { a, max: maxW });
    const bw = Math.min(330, W - p * 2),
      bx = wide ? x : (W - bw) / 2,
      bh = 66;
    let yy = wide ? by + 28 : Math.min(H - 190, Math.max(by + 40, H * 0.66));
    if (this.code) return this.codeBox(bx, yy, bw);
    if (a > 0.1) {
      if (done) {
        button(
          'resume',
          SAVE.done ? 'Back to my ' + SET.short : 'Keep building',
          bx,
          yy,
          bw,
          bh,
          () => {
            begin();
            SAVE.done && NEWS.due() ? go('news', { back: 1 }) : go('build', { resume: 1 });
          },
          { kind: 'red', size: 28, shine: 1, a }
        );
        const q = (bw - 16) / 3;
        button(
          'shelfgo',
          'Kit shelf',
          bx,
          yy + bh + 12,
          q,
          50,
          () => {
            begin();
            go('shelf');
          },
          { size: 18, a }
        );
        button('connect', 'Reconnect', bx + q + 8, yy + bh + 12, q, 50, () => this.connect(), { size: 18, a });
        button(
          'code',
          'Use a code',
          bx + 2 * (q + 8),
          yy + bh + 12,
          q,
          50,
          () => {
            this.code = true;
          },
          { size: 18, a }
        );
      } else {
        button('connect', 'Connect', bx, yy, bw, bh, () => this.connect(), { kind: 'red', size: 30, shine: 1, a });
        button(
          'code',
          'I have a workshop code',
          bx,
          yy + bh + 12,
          bw,
          48,
          () => {
            this.code = true;
          },
          { size: 19, a }
        );
      }
      const up = done && NEWS.due() ? 'There is a message for you at the kit shelf.' : 'Sound up. The machines have opinions.';
      if (!wide) {
        const q = width(up, 17) + 24;
        rect((W - q) / 2, yy + bh + 67, q, 28, NAVY, 0.75 * a);
        text(up, W / 2, yy + bh + 87, 17, { al: 'center', a });
      } else text(up, bx, yy + bh + 90, 17, { a: a * 0.85, c: ICE });
    }
    topRight();
  },
  connect() {
    begin();
    SND.start();
    SND.modem();
    SND.hum(0.05);
    this.goT = NOW;
    go('link');
  },
  codeBox(x, y, w) {
    plate(x - 8, y - 46, w + 16, 190);
    text('Type the code from your other screen', x + 6, y - 16, 19);
    const f = field();
    f.style.cssText = `left:${x + 6}px;top:${y}px;width:${w - 12}px;height:52px`;
    f.hidden = false;
    text(
      this.bad ? 'That one is not in the log. Check the spelling.' : 'Two words and a number, like cocoa mitten 42',
      x + 6,
      y + 74,
      16,
      { c: this.bad ? '#ffd9a0' : ICE, max: w - 12 }
    );
    button(
      'codego',
      'Load my build',
      x + 6,
      y + 88,
      w * 0.62 - 9,
      46,
      () => {
        const n = readCode(f.value);
        if (n == null) {
          this.bad = true;
          SND.nope();
          return;
        }
        f.hidden = true;
        f.blur();
        SND.link();
        begin();
        go('build', n);
      },
      { kind: 'red', size: 20 }
    );
    button(
      'codeno',
      'Back',
      x + w * 0.62 + 3,
      y + 88,
      w * 0.38 - 9,
      46,
      () => {
        this.code = this.bad = false;
        f.hidden = true;
      },
      { size: 20 }
    );
    topRight();
  },
  leave() {
    field().hidden = true;
    this.code = false;
  }
};
let FIELD;
const field = () => {
  if (!FIELD) {
    FIELD = document.createElement('input');
    FIELD.id = 'code-field';
    FIELD.autocomplete = 'off';
    FIELD.autocapitalize = 'none';
    FIELD.spellcheck = false;
    FIELD.setAttribute('aria-label', 'Workshop code');
    FIELD.hidden = true;
    FIELD.addEventListener('keydown', e => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        const b = BTN.get('codego');
        b && b.fn();
      }
    });
    pool.appendChild(FIELD);
  }
  return FIELD;
};

/* ---- 2. the signal climbs to the Pole ---- */
const RELAYS = ['Timberline relay', 'Birch Hollow relay', 'Lantern Bay relay', 'Aurora Point relay', 'North Pole mast'];
SC.link = {
  len: 13.5,
  enter() {
    this.hit = -1;
    this.end = false;
    this.at = '';
    say('Connecting to the North Pole');
  },
  draw() {
    const t = ST,
      k = clamp((t - 1) / 9.6);
    this.k = k;
    const zoom = ease(clamp((t - 9.2) / 3.6));
    const seg = Math.min(3, Math.floor(k * 4));
    this.lat = lerp(globe.stops[seg][0], globe.stops[seg + 1][0], k * 4 - seg);
    const tilt = lerp(0.55, 1.12, ease(k)),
      box = wide ? [W * 0.3, 0, W * 0.7, H] : [0, H * 0.1, W, H * 0.62];
    frame(
      V3(0, lerp(1.5, 10.4 * Math.cos(tilt), zoom), lerp(3, 10.4 * Math.sin(tilt), zoom)),
      lerp(0, 0.5, zoom),
      lerp(0, 0.75, zoom),
      lerp(9.6, 1.7, zoom),
      box,
      34
    );
    drawGlobe(0, 0, 1.66 + CONFIG.turn + t * 0.004, tilt, k);
  },
  hud() {
    const t = ST,
      p = PAD(),
      k = this.k;
    G2.fillStyle = grad(0, 0, 0, 290, '#071f5c', 0.85 * clamp((k - 0.6) * 4), 0);
    G2.fillRect(0, 0, W, 290);
    snow(1, 0.1 * k);
    const n = Math.floor(k * 4 + 0.02);
    if (n > this.hit && t > 1) {
      this.hit = n;
      SND.relay(n);
      buzz(15);
    }
    const x = p,
      big = wide ? 120 : Math.min(104, W * 0.25);
    const la = Math.abs(this.lat).toFixed(1);
    text(la + '°', x, 66 + big * 0.72, big, { w: 700 });
    text(this.lat < 0 ? 'south' : 'north', x + width(la + '°', big, 700) + 8, 66 + big * 0.72, big * 0.34, { c: ICE });
    const temp = Math.round(lerp(63, -31, k));
    text(`${temp}°F ${k < 0.04 ? 'outside' : 'and falling'}`, x, 66 + big * 0.72 + 32, 20, { c: ICE });
    // signal bars
    const bx = x,
      by = 66 + big * 0.72 + 52;
    for (let i = 0; i < 12; i++) {
      const on = i < k * 12.2,
        h = 8 + i * 2.2;
      rect(bx + i * 13, by + 34 - h, 9, h, on ? (i > 9 ? RED : '#fff') : ICE, on ? 1 : 0.25);
    }
    // the log
    const lines = [];
    RELAYS.forEach((r, i) => {
      if (this.hit >= i) lines.push([r, i < 4 ? 'handshake ok' : 'listening']);
    });
    if (t > 10.4) lines.push(['Carrier', 'peppermint band, locked']);
    if (t > 11.3) lines.push(['Encryption', 'three knocks and a password']);
    const ly = H - 34 - lines.length * 25;
    const lw = wide ? Math.min(460, W * 0.4) : W - p * 2;
    rect(0, ly - 34, wide ? lw + p * 2 : W, H - ly + 34, NAVY, 0.72);
    lines.forEach((l, i) => {
      mono(l[0], p, ly + i * 25, 14, { max: lw * 0.5 });
      mono(l[1], p + lw, ly + i * 25, 14, { al: 'right', c: ICE, max: lw * 0.5 });
    });
    if (t > 12.2) {
      const a = ease((t - 12.2) / 0.3);
      rect(0, 0, W, H, '#fff', a * (t > 13 ? 1 : 0.0));
      text('Connected', wide ? W * 0.65 : W / 2, H * 0.5, wide ? 96 : 72, { al: 'center', w: 700, a });
      if (!this.snd) {
        this.snd = 1;
        SND.link();
        buzz([20, 60, 20]);
      }
    } else this.snd = 0;
    if (t > this.len && !this.end) {
      this.end = true;
      go('badge');
    }
    topRight();
    skip('badge');
  }
};

/* ---- 3. badge check ---- */
SC.badge = {
  enter() {
    this.p = 0;
    this.read = 0;
    this.ok = 0;
    say('Hold the snowflake to scan your badge');
  },
  draw() {
    sky('#0a2a70', '#1450b8', 0, 0.8);
  },
  hud() {
    const cx = W / 2,
      cy = H * (wide ? 0.37 : 0.4),
      r = Math.min(W * 0.27, H * (wide ? 0.135 : 0.17), 120),
      on = held.scan && !this.read;
    const p0 = this.p;
    if (!this.read) this.p = clamp(this.p + (on ? DT / 2.4 : NOW - (this.tapAt ?? -9) < 1.5 ? 0 : -DT * 0.6));
    if (on && Math.floor(this.p * 24) !== Math.floor(p0 * 24)) {
      SND.scan(this.p);
      buzz(8);
    }
    if (this.p >= 1 && !this.read) {
      this.read = NOW;
      SND.link();
      buzz(30);
    }
    const LS = WHO.list,
      s = this.read ? NOW - this.read : 0,
      gt = LS ? 3.4 : 0.8,
      bad = LS && s > 0.7 && s < gt,
      good = s >= gt,
      gn = LS ? LS.goodNote : WHO.welcome;
    if (bad && !this.w) {
      this.w = 1;
      SND.nope();
      say(LS.ask + ' ' + LS.bad);
    }
    if (good && !this.ok) {
      this.ok = NOW;
      SND.fanfare();
      buzz([30, 40, 60]);
      sparks(cx, cy, 44, ['#fff', RED, GOLD], 340);
      say(gn + ' ' + sayName('Welcome, {name}'));
    }
    text(good ? sayName('Welcome, {name}') : bad ? 'One moment' : 'Badge check', cx, Math.max(100, cy - r - 82), wide ? 56 : 48, {
      al: 'center',
      w: 700,
      max: W - 40
    });
    wrap(
      good ? gn : bad ? LS.badNote : on ? 'Hold still. Reading.' : 'Press and hold the snowflake',
      Math.min(520, W - 44),
      20
    ).forEach((l, k) => text(l, cx, Math.max(132, cy - r - 50) + k * 23, 20, { al: 'center', c: good ? '#fff' : ICE }));
    const y0 = cy + 14;
    dot(cx, y0, r, NAVY, 0.9);
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 6.283 - Math.PI / 2,
        lit = i / 60 < this.p,
        q = r + 9;
      G2.globalAlpha = lit ? 1 : 0.35;
      G2.strokeStyle = lit ? (bad ? GOLD : RED) : ICE;
      G2.lineWidth = lit ? 5 : 2;
      G2.beginPath();
      G2.moveTo(cx + Math.cos(a) * q, y0 + Math.sin(a) * q);
      G2.lineTo(cx + Math.cos(a) * (q + (lit ? 15 : 9)), y0 + Math.sin(a) * (q + (lit ? 15 : 9)));
      G2.stroke();
    }
    G2.globalAlpha = 1;
    G2.save();
    G2.translate(cx, y0);
    G2.rotate(RM ? 0 : NOW * 0.15 + this.p * 3);
    ICON.flake(r * (0.74 + 0.03 * Math.sin(NOW * 3)), good ? GOLD : '#fff');
    G2.restore();
    if (on) {
      G2.save();
      G2.beginPath();
      G2.arc(cx, y0, r, 0, 7);
      G2.clip();
      const sy = y0 + Math.sin(NOW * 5) * r;
      rect(cx - r, sy - 14, r * 2, 28, RED, 0.25);
      rect(cx - r, sy - 1, r * 2, 2, '#fff');
      G2.restore();
    }
    if (!this.read)
      button(
        'scan',
        'Hold to scan',
        cx - r,
        y0 - r,
        r * 2,
        r * 2,
        () => {
          this.p = Math.min(1, this.p + 0.2);
          this.tapAt = NOW;
        },
        { draw: false, quiet: true }
      );
    const w = Math.min(430, W - PAD() * 2),
      yy = y0 + r + 58,
      row = (a, v, k, i, c) => {
        if (k <= 0) return;
        const y = yy + i * 30;
        mono(typed(a, k, 26), cx - w / 2, y, 14.5, { max: w * 0.52 });
        if (k > 0.7) mono(v, cx + w / 2, y, 14.5, { al: 'right', c: c || ICE, max: w * 0.47 });
      };
    WHO.scan.forEach((c, i) => row(c[0], c[1], this.read ? 1 : clamp(this.p * 4 - i), i));
    if (LS && s > 0.5) row(LS.ask, good ? LS.good : (NOW * 3) % 1 < 0.7 ? LS.bad : '', 1, 3, good ? '#fff' : GOLD);
    if (good) row(...(WHO.last || ['Nice list', 'confirmed']), clamp((s - gt - 0.2) * 2), LS ? 4 : 3, '#fff');
    if (good && s > gt + 1)
      button('down', 'Take the lift down', cx - 150, Math.min(H - 76, yy + 142), 300, 58, () => go('shaft'), {
        kind: 'red',
        size: 23,
        shine: 1
      });
    topRight();
  }
};

/* ---- 4. going down ---- */
SC.shaft = {
  enter() {
    this.lv = -1;
    this.end = false;
    SND.hum(0.14);
    say('Going down to the print floor');
  },
  draw() {
    const t = ST,
      k = clamp(t / 10);
    const D = shaft.D * LEVELS.length - 9.4;
    const q = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const y = (this.y = 1 - q * D),
      sh = RM ? 0 : Math.sin(t * 31) * 0.02 * Math.sin(k * Math.PI);
    const dn = Math.sin(clamp(k * 1.05) * Math.PI);
    sky('#0a2a70', '#0c3488');
    shaft.t.u.uT.value = NOW;
    look(sh, y + 2.2, 4.6, 0, y + 2.2 - dn * 9, -6, 60);
    R3.render(shaft.s, cam);
  },
  hud() {
    const t = ST,
      p = PAD(),
      i = Math.floor((-this.y + 5) / shaft.D);
    if (i > this.lv && i < 5) {
      this.lv = i;
      SND.relay(i);
    }
    G2.fillStyle = grad(0, 0, 0, 200, NAVY, 0.9, 0);
    G2.fillRect(0, 0, W, 200);
    const depth = Math.round(-this.y * 18.4 + 18);
    text(depth.toLocaleString('en-US') + ' ft', p, 116, wide ? 84 : 66, { w: 700 });
    text('below the ice', p, 144, 20, { c: ICE });
    const x = wide ? W - p - 250 : p,
      y0 = wide ? H * 0.3 : H - 190,
      step = 32;
    rect(x - 12, y0 - 26, wide ? 270 : W - p * 2 + 24, step * 5 + 14, NAVY, 0.78);
    LEVELS.forEach((n, j) => {
      const now = j === this.lv,
        past = j < this.lv;
      dot(x + 8, y0 - 6 + j * step, now ? 7 : 4, now ? RED : past ? '#fff' : ICE, now || past ? 1 : 0.5);
      text(n, x + 26, y0 + j * step, now ? 24 : 19, { w: now ? 700 : 500, a: now ? 1 : past ? 0.8 : 0.6 });
    });
    if (t > 10.2) {
      const k = ease((t - 10.2) / 0.7);
      for (const s of [-1, 1]) {
        const w = (W / 2) * k;
        rect(s < 0 ? 0 : W - w, 0, w, H, '#1450b8');
        rect(s < 0 ? w - 6 : W - w, 0, 6, H, s < 0 ? '#fff' : RED);
      }
      if (!this.d) {
        this.d = 1;
        SND.thud();
      }
    } else this.d = 0;
    if (t > 11.2 && !this.end) {
      this.end = true;
      setScene('floor');
    }
    topRight();
    if (t < 10) skip('floor');
  }
};

/* ---- 5. the print floor, and a word from Santa ---- */
const CAMS = [
  ['Floor', [-1.5, 4.6, 15, 1, 3.2, -20]],
  ['Belt', [0, 2.6, 6, 0, 1.6, -10]],
  ['Roof', [10, 14.5, 12, -2, 1, -16]]
];
SC.floor = {
  enter() {
    this.pg = -1;
    this.pt = 0;
    this.cam = 0;
    this.c = null;
    this.dx = 0;
    SND.hum(0.16);
    say('The Elf Tech print floor');
  },
  draw() {
    const t = ST,
      k = ease(t / 7),
      P = CAMS[this.cam][1];
    let c;
    if (t < 7 && this.cam === 0) {
      const a = [0, 12.5, 17, 0, 6, -30],
        b = [-3.4, 3, -8, 1, 3, -34];
      c = t < 3.5 ? a.map((v, i) => lerp(v, b[i], ease(t / 3.5))) : b.map((v, i) => lerp(v, P[i], ease((t - 3.5) / 3.5)));
      if (RM) c = P;
    } else c = P;
    this.c = this.c ? this.c.map((v, i) => lerp(v, c[i], 1 - Math.exp(-DT * (t < 7 ? 14 : 3)))) : c.slice();
    const q = this.c,
      s = RM ? 0 : 1;
    sky('#0d358c', '#1c62cc');
    hall.t.u.uT.value = NOW;
    look(q[0] + Math.sin(NOW * 0.3) * 0.5 * s, q[1], q[2], q[3] + this.dx + Math.sin(NOW * 0.21) * s, q[4], q[5]);
    R3.render(hall.s, cam);
  },
  drag(dx) {
    this.dx = clamp(this.dx - dx * 0.05, -16, 16);
  },
  hud() {
    const t = ST,
      p = PAD(),
      pages = [...WHO.santa.map(s => ['Santa', s]), ...CONFIG.guideHello.map(s => [CONFIG.guide, s])];
    G2.fillStyle = grad(0, 0, 0, 170, NAVY, 0.85, 0);
    G2.fillRect(0, 0, W, 170);
    text('Elf Tech print floor', p, 62, wide ? 44 : 35, { w: 700, max: W - p * 2 - (this.pg < 0 ? 126 : 60) });
    const n = 48213907 + Math.floor(NOW * 3.4);
    mono(n.toLocaleString('en-US') + ' toys printed', p, 88, 14.5);
    mono(`24 of 24 printers running, cocoa at ${71 + Math.round(Math.sin(NOW * 0.4) * 2)}%`, p, 110, 14.5, {
      c: ICE,
      max: W - p * 2
    });
    if (this.pg < 0) {
      if (t > 6.2) {
        this.pg = 0;
        this.pt = NOW;
        SND.link();
      }
    } else {
      const [who, raw] = pages[this.pg],
        s = sayName(raw),
        w = Math.min(640, W - p * 2),
        sz = wide ? 23 : 21,
        L = wrap(s, w - 40, sz),
        h = Math.max(150, L.length * (sz + 6) + 88),
        x = (W - w) / 2,
        y = H - h - 84,
        tt = NOW - this.pt;
      say(who + ': ' + s);
      plate(x, y, w, h, '#0b2f7e', 0.95, 16);
      text(who, x + 20, y + 36, 24, { w: 700, c: who === 'Santa' ? '#fff' : '#fff' });
      if (who !== 'Santa')
        text(CONFIG.guideJob, x + 28 + width(who, 24, 700), y + 36, 16, { c: ICE, max: w - 60 - width(who, 24, 700) });
      const full = tt * 46 > s.length;
      for (let i = 0; i < 26; i++) {
        const v = full ? 0.08 : 0.25 + 0.75 * Math.abs(Math.sin(NOW * (6 + (i % 5)) + i * 1.9));
        const bh = 26 * v;
        if (who === 'Santa' || 28 + width(who, 24, 700) + width(CONFIG.guideJob, 16) < w - 160)
          rect(x + w - 20 - (26 - i) * 4.4, y + 28 - bh / 2, 2.6, bh, i % 4 ? '#fff' : RED);
      }
      if (!full && Math.floor(tt * 46) % 3 === 0 && this.lt !== Math.floor(tt * 46)) {
        this.lt = Math.floor(tt * 46);
        SND.type();
      }
      let c = Math.floor(tt * 46);
      L.forEach((l, i) => {
        text(l.slice(0, Math.max(0, c)), x + 20, y + 70 + i * (sz + 6), sz);
        c -= l.length + 1;
      });
      const last = this.pg === pages.length - 1;
      button(
        'next',
        !full ? 'Go on' : last ? 'Open the blueprints' : 'Go on',
        x,
        y + h + 10,
        w,
        56,
        () => {
          if (!full) {
            this.pt = -999;
            return;
          }
          if (last) go('plans', { set: FIRST() });
          else {
            this.pg++;
            this.pt = NOW;
          }
        },
        { kind: last && full ? 'red' : 'white', size: 23, shine: last }
      );
    }
    if (t > 7) {
      const cw = 64,
        yy = 124;
      CAMS.forEach((c, i) =>
        button(
          'cam' + i,
          c[0],
          p + i * (cw + 8),
          yy,
          cw,
          44,
          () => {
            this.cam = i;
            this.dx = 0;
          },
          { on: this.cam === i, size: 17 }
        )
      );
    }
    topRight();
    if (this.pg < 0) skip(['plans', { set: FIRST() }]);
  }
};
function grad(x0, y0, x1, y1, c, a, b) {
  const g = G2.createLinearGradient(x0, y0, x1, y1),
    [r, q, s] = hex(c).map(v => (v * 255) | 0);
  g.addColorStop(0, `rgba(${r},${q},${s},${a})`);
  g.addColorStop(1, `rgba(${r},${q},${s},${b})`);
  return g;
}

/* ---- 6. the blueprint ---- */
const VW = () => SET.view,
  NUM = n =>
    [
      'No',
      'One',
      'Two',
      'Three',
      'Four',
      'Five',
      'Six',
      'Seven',
      'Eight',
      'Nine',
      'Ten',
      'Eleven',
      'Twelve',
      'Thirteen',
      'Fourteen',
      'Fifteen',
      'Sixteen'
    ][n] || n;
const sized = t => {
  const f = () => t.scale.setScalar(SET.view.ks);
  f();
  onSet.push(f);
}; // the kit is shown smaller outside the building bench
const plan = (() => {
  const s = new THREE.Scene(),
    k = kitThing({ uMode: 1, uLMix: 1, uLA: 0.8, uLine: V3(...hex('#e6f1ff')) });
  sized(k);
  s.add(k);
  return { s, k };
})();
SC.plans = {
  enter(a) {
    place(a);
    this.back = a && a.back;
    this.az = -0.7;
    this.el = 0.42;
    this.v = 0;
    this.ex = 0;
    this.want = 0;
    this.sel = -1;
    this.idle = 0;
    SND.relay(4);
    say('Blueprint of the ' + SET.name);
    this.exS = 0;
    this.bs = 0;
  },
  drag(dx, dy) {
    this.az -= dx * 0.008;
    this.el = clamp(this.el + dy * 0.006, -0.05, 1.35);
    this.idle = 0;
  },
  box() {
    return wide ? [W * 0.04, 60, W * 0.6, H - 120] : [0, 120, W, H - 350];
  },
  draw() {
    sky('#0f3f9e', '#1450b8', 0, 1);
    this.idle += DT;
    if (!RM && this.idle > 2.5) this.az += DT * 0.16;
    const u = plan.k.u;
    this.bs = clamp(ST / 5.2);
    const n = ease(this.bs) * (PIECES + 1);
    plan.k.built(this.bs >= 1 ? PIECES + 5 : n);
    if (this.bs < 1 && Math.floor(n / 12) !== this.lastN) {
      this.lastN = Math.floor(n / 12);
      SND.type();
    }
    this.ex = lerp(this.ex, this.want, 1 - Math.exp(-DT * 5));
    u.uEx.value = this.ex;
    if (this.sel >= 0) {
      const b = KIT.filter(p => p.bag === this.sel);
      u.uHi.value.set(b[0].i, b[b.length - 1].i + 1);
    } else u.uHi.value.set(-1, -1);
    this.r = lerp(VW().planR, VW().planX, this.ex);
    frame(V3(...VW().plan), this.az, this.el, this.r, this.box(), 26);
    R3.render(plan.s, cam);
  },
  hud() {
    const p = PAD(),
      t = ST; // drawing frame
    ln(8, 8, W - 8, 8);
    ln(8, H - 8, W - 8, H - 8);
    ln(8, 8, 8, H - 8);
    ln(W - 8, 8, W - 8, H - 8);
    for (let i = 1; i < 8; i++) {
      ln((W * i) / 8, 8, (W * i) / 8, 14);
      ln((W * i) / 8, H - 8, (W * i) / 8, H - 14);
      ln(8, (H * i) / 8, 14, (H * i) / 8);
      ln(W - 8, (H * i) / 8, W - 14, (H * i) / 8);
    }
    text(typed(SET.name, t, 30), p + 4, 58, wide ? 44 : 32, { w: 700, max: W - p * 2 - 64 });
    mono(SET.sheet, p + 4, 82, 14, { c: ICE });
    mono(`${PIECES} parts, ${BAGS.length} sections`, p + 4, 103, 14, { c: ICE });
    // dimension lines that follow the model
    if (this.ex < 0.2 && this.bs >= 1) {
      const v = VW(),
        KS = v.ks,
        a = project((-v.w / 2) * KS, 0, v.front * KS),
        b = project((v.w / 2) * KS, 0, v.front * KS);
      if (a[0] < b[0]) {
        ln(a[0], a[1] + 8, b[0], b[1] + 8, '#fff', 0.8);
        for (const q of [a, b]) ln(q[0], q[1] + 2, q[0], q[1] + 15, '#fff', 0.8);
        mono(v.w + ' studs', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 27, 13, { al: 'center' });
      }
      const [hx, hz] = v.highAt,
        d = project(hx * KS, v.high * KS, hz * KS);
      ln(d[0], d[1], d[0] + 34, d[1] - 12, '#fff', 0.8);
      mono(v.tall, d[0] + 38, d[1] - 10, 13);
    }
    const px = wide ? W * 0.67 : p,
      pw = wide ? W * 0.33 - p - 12 : W - p * 2,
      ph = 118,
      py = wide ? H * 0.3 : H - 232;
    const i = this.sel;
    plate(px, py, pw, ph, '#0b2f7e', 0.94);
    text(i < 0 ? NUM(BAGS.length) + ' sections' : BAGS[i].name[0].toUpperCase() + BAGS[i].name.slice(1), px + 60, py + 32, 23, {
      w: 700,
      max: pw - 120
    });
    wrap(
      i < 0 ? 'Drag to turn it. Use the arrows to inspect each section, or pull the whole thing apart.' : SET.notes[i],
      pw - 124,
      16.5
    )
      .slice(0, 4)
      .forEach((l, k) => text(l, px + 60, py + 54 + k * 19, 16.5, { c: ICE }));
    button(
      'pv',
      'Previous section',
      px + 4,
      py + 34,
      48,
      52,
      () => {
        this.sel = this.sel < 0 ? BAGS.length - 1 : this.sel - 1;
      },
      { icon: 'left', iconOnly: true }
    );
    button(
      'nx',
      'Next section',
      px + pw - 52,
      py + 34,
      48,
      52,
      () => {
        this.sel = this.sel >= BAGS.length - 1 ? -1 : this.sel + 1;
      },
      { icon: 'right', iconOnly: true }
    );
    const by = wide ? py + ph + 14 : H - 104,
      bw = (pw - 10) / 2;
    button(
      'ex',
      this.want ? 'Put together' : 'Pull apart',
      px,
      by,
      wide ? pw : bw,
      58,
      () => {
        this.want = this.want ? 0 : 1;
        SND.swoosh();
      },
      { size: 21 }
    );
    button(
      'pr',
      'Print the kit',
      wide ? px : px + bw + 10,
      wide ? by + 70 : by,
      wide ? pw : bw,
      58,
      () => go('print', { set: SET.id }),
      { kind: 'red', size: 22, shine: 1 }
    );
    if (!wide) mono('Drawn by J. Volt. Checked by S. Claus.', W / 2, H - 22, 13, { al: 'center', c: ICE, max: W - 40 });
    topRight();
    if (this.back)
      button('shelfgo', 'Back to the box', W - p - 124, 64, 124, 44, () => go('shelf', { box: SET.id }), {
        icon: 'left',
        size: 17
      });
  }
};

/* ---- 7. the printer runs ---- */
const rig = (() => {
  const s = new THREE.Scene(),
    k = kitThing({ uLA: 0.35 });
  sized(k);
  k.position.z = -1;
  s.add(k);
  const g = new Geo();
  g.at(0, -1.2, 1);
  g.color('#1f66cf').box(0, 0, 0, 31, 1.18, 35);
  g.at();
  g.color('#8dbcf5');
  for (const [a, b] of [
    [-15.6, -16.6],
    [15.6, -16.6],
    [-15.6, 18.6],
    [15.6, 18.6]
  ])
    g.box(a, -0.4, b, 0.7, 19, 0.7);
  g.color('#1f66cf').box(-15.6, 18.6, 1, 0.9, 0.9, 36).box(15.6, 18.6, 1, 0.9, 0.9, 36).box(0, 18.6, -16.6, 31, 0.9, 0.9);
  const f = thing(g, { uLMix: 0.8, uLA: 0.7, uLine: V3(...hex(ICE)) });
  s.add(f);
  const b = new Geo();
  b.color('#e4f0ff').box(-15.6, 0, 1, 0.5, 0.5, 35).box(15.6, 0, 1, 0.5, 0.5, 35);
  const rails = thing(b, { uLA: 0.6 });
  s.add(rails);
  const c = new Geo();
  c.color('#e4f0ff').box(0, 0.1, 0, 31, 0.35, 0.35).box(0, 0.1, 0.9, 31, 0.35, 0.35);
  const beam = thing(c, { uLA: 0.6 });
  s.add(beam);
  const h = new Geo();
  h.color(RED).box(0, 0.3, 0.45, 2, 1.8, 2);
  h.color('#ffffff').box(0, 0.9, 1.5, 1.2, 0.8, 0.1);
  h.color(GOLD).cyl(0, -0.4, 0.45, 0.08, 0.5, 0.7, 10);
  const head = thing(h, { uLA: 0.6 });
  s.add(head);
  return { s, k, f, rails, beam, head };
})();
SC.print = {
  enter(a) {
    place(a);
    this.p = 0;
    this.az = 0.5;
    this.done = 0;
    say('Printing the kit');
  },
  drag(dx) {
    this.az -= dx * 0.008;
  },
  leave() {
    SND.motor(0);
  },
  draw() {
    sky('#0a2a70', '#1c62cc', 0, 0.5);
    const turbo = held.turbo ? 4 : 1;
    if (ST > 1) this.p = clamp(this.p + (DT / 26) * turbo);
    this.turbo = turbo;
    if (!RM) this.az += DT * 0.11;
    const k = this.p,
      top = VW().printTop,
      y = this.done ? 99 : k * top,
      u = rig.k.u;
    u.uClip.value = y;
    rig.k.built(PIECES + 5);
    const sp = 6 * (turbo > 1 ? 2.2 : 1),
      hx = Math.sin(NOW * sp) * lerp(11, 1.5, k),
      hz = 1 + Math.sin(NOW * sp * 0.23) * lerp(12, 1.5, k) - 5 * k,
      up = this.done ? ease((NOW - this.done) / 1.2) * 5 : 0,
      Y = Math.min(k * top, 13) + 0.42 + up;
    rig.rails.position.y = rig.beam.position.y = Y;
    rig.beam.position.z = hz - 0.45;
    rig.head.position.set(hx, Y, hz - 0.45);
    if (!this.done) SND.motor(ST > 1 ? 0.035 : 0, 150 + Math.cos(NOW * sp) * 70 * (turbo > 1 ? 1.8 : 1));
    frame(
      V3(0, lerp(4, 6.5, k), 1),
      this.az,
      lerp(0.72, 0.34, k),
      19,
      wide ? [0, 40, W * 0.72, H - 60] : [0, 150, W, H - 330],
      30
    );
    R3.render(rig.s, cam);
    const q = project(hx, Y - 0.4, hz);
    this.q = q;
    if (!this.done && Math.random() < 0.5) sparks(q[0], q[1], 1, [GOLD, '#fff'], 90);
  },
  hud() {
    const p = PAD(),
      k = this.p,
      L = 412,
      x = wide ? W * 0.72 : p,
      w = wide ? W * 0.28 - p : W - p * 2;
    text(this.done ? 'Pattern approved' : 'Printing', p, 62, wide ? 48 : 40, { w: 700 });
    mono(`Layer ${Math.min(L, Math.floor(k * L))} of ${L}`, p, 90, 15);
    mono(
      this.done
        ? 'Nozzle cooling'
        : `Nozzle ${214 + Math.round(Math.sin(NOW * 3))}°C, filament: ${SET.print.stuff[Math.min(2, Math.floor(k * 3))]}`,
      p,
      113,
      14,
      { c: ICE, max: W - p * 2 }
    );
    const by = wide ? H * 0.42 : H - 168;
    rect(x, by, w, 14, ICE, 0.25);
    rect(x, by, w * k, 14, RED);
    for (let i = 1; i < 10; i++) rect(x + (w * i) / 10, by, 1, 14, NAVY);
    const note = this.done
      ? 'Now sort, bag and box. That part I do by hand.'
      : this.turbo > 1
        ? 'Elf speed. The warranty just ended.'
        : k < 0.3
          ? 'Every layer is a quarter of a millimetre. Patience is a tool.'
          : k < 0.7
            ? 'That hatching is infill. Strong walls, light middle.'
            : SET.print.top;
    wrap(note, w, 19).forEach((l, i) => text(l, x, by + 42 + i * 22, 19));
    if (k >= 1 && !this.done) {
      this.done = NOW;
      SND.motor(0);
      SND.fanfare();
      buzz([40, 60, 40]);
      sparks(W * 0.4, H * 0.4, 50, ['#fff', RED, GOLD], 420);
    }
    const yy = wide ? by + 100 : H - 82;
    if (this.done)
      button('shelf', 'Go to the kit shelf', x, yy, w, 60, () => go('shelf', { box: SET.id }), {
        kind: 'red',
        size: 23,
        shine: 1
      });
    else button('turbo', 'Hold for elf speed', x, yy, w, 60, () => {}, { size: 22, quiet: true });
    topRight();
    if (!this.done)
      button(
        'skip',
        'Skip',
        W - PAD() - 118,
        12,
        66,
        44,
        () => {
          this.p = 1;
        },
        { size: 16 }
      );
  }
};
