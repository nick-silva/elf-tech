/* ===== word from Juniper, once, for a player who has built here before this version came: a shipment of new boxes, and the matter of the missing trophies.
   ME.news is 0 or missing: not told yet. 1: a new player, for whom nothing here is news. 2: told, and the new boxes carry a sign until they are opened ===== */
const NEWS = {
  boxes: ['pinball', 'plumbers'], // what came in with the shipment
  pages: [
    'Good timing, {name}. {guide} here, with two things to report.',
    'One: a new shipment has arrived. Two new boxes are on the shelf. One of them has flippers. The other one is mostly pipes.',
    'Two: I have been through the archive, and every set on that shelf has a secret in it. I drew none of them. Each one comes with a trophy, and every single trophy is missing. Look for the empty stands.'
  ],
  played: (m = ME) =>
    Object.values(obj(m.sets)).some(s => s && (s.done || s.step > 0 || (s.placed || []).length > 0 || (s.cogs || []).length > 0)),
  due() {
    return !ME.news && this.played();
  },
  told() {
    if (!ME.news) {
      ME.news = 2;
      store();
    }
  },
  // on the shelf: still in its wrapping
  isNew(id) {
    return ME.news === 2 && this.boxes.includes(id) && !ME.sets[id] && !!SETS[id];
  }
};
SC.news = {
  // back: he was on his way to a finished set, and can still go there
  enter(a) {
    this.back = a && a.back;
    this.pg = -1;
    this.pt = 0;
    this.lt = 0;
    this.dx = 0;
    SND.hum(0.12);
  },
  leave() {
    NEWS.told();
  },
  drag(dx) {
    this.dx = clamp(this.dx - dx * 0.05, -16, 16);
  },
  key(k) {
    if (k === 'Escape') this.shelf();
  },
  shelf() {
    go('shelf', { news: 1 });
  },
  draw() {
    const s = RM ? 0 : 1;
    sky('#0d358c', '#1c62cc');
    hall.t.u.uT.value = NOW;
    const k = RM ? 1 : easeOut(clamp(ST / 2.6));
    look(lerp(5, 1.5, k) + Math.sin(NOW * 0.3) * 0.5 * s, lerp(9, 4.2, k), 13, 1 + this.dx, 3.6, -20);
    R3.render(hall.s, cam);
  },
  hud() {
    const p = PAD(),
      pages = NEWS.pages;
    G2.fillStyle = grad(0, 0, 0, 170, NAVY, 0.85, 0);
    G2.fillRect(0, 0, W, 170);
    text('Message from the archive', p, 62, wide ? 44 : 32, { w: 700, max: W - p * 2 - 126 });
    mono('sender: ' + CONFIG.guide, p, 88, 14.5);
    mono(this.pg < 0 ? 'connecting' : 'line open, some cocoa on it', p, 110, 14.5, { c: ICE, max: W - p * 2 });
    if (this.pg < 0) {
      if (ST > 0.9) {
        this.pg = 0;
        this.pt = NOW;
        SND.link();
        buzz(20);
      }
    } else {
      const s = sayName(pages[this.pg]),
        w = Math.min(640, W - p * 2),
        sz = wide ? 23 : 21,
        L = wrap(s, w - 40, sz),
        h = Math.max(150, L.length * (sz + 6) + 88),
        low = this.back ? 142 : 84,
        x = (W - w) / 2,
        y = H - h - low,
        tt = NOW - this.pt,
        q = 28 + width(CONFIG.guide, 24, 700),
        full = tt * 46 > s.length;
      say(CONFIG.guide + ': ' + s);
      plate(x, y, w, h, '#0b2f7e', 0.95, 16);
      text(CONFIG.guide, x + 20, y + 36, 24, { w: 700 });
      text(CONFIG.guideJob, x + q, y + 36, 16, { c: ICE, max: w - 32 - q });
      if (q + width(CONFIG.guideJob, 16) < w - 160)
        for (let i = 0; i < 26; i++) {
          const v = full ? 0.08 : 0.25 + 0.75 * Math.abs(Math.sin(NOW * (6 + (i % 5)) + i * 1.9)),
            bh = 26 * v;
          rect(x + w - 20 - (26 - i) * 4.4, y + 28 - bh / 2, 2.6, bh, i % 4 ? '#fff' : RED);
        }
      let c = Math.floor(tt * 46);
      if (!full && c % 3 === 0 && this.lt !== c) {
        this.lt = c;
        SND.type();
      }
      L.forEach((l, i) => {
        text(l.slice(0, Math.max(0, c)), x + 20, y + 70 + i * (sz + 6), sz);
        c -= l.length + 1;
      });
      const last = this.pg === pages.length - 1;
      button(
        'next',
        full && last ? 'To the kit shelf' : 'Go on',
        x,
        y + h + 10,
        w,
        56,
        () => {
          if (!full) this.pt = -999;
          else if (last) this.shelf();
          else {
            this.pg++;
            this.pt = NOW;
          }
        },
        { kind: last && full ? 'red' : 'white', size: 23, shine: last }
      );
      if (this.back)
        button('back', 'Back to my ' + SET.short, x, y + h + 74, w, 46, () => go('build', { resume: 1 }), { size: 18 });
    }
    topRight();
    button('skip', 'Skip', W - p - 118, 12, 66, 44, () => this.shelf(), { size: 16 });
  }
};
// the sign on a new box, and stands that catch the light when he comes straight from Juniper
NEWS.sign = (x, y, w, u) => {
  const s = clamp(w * 0.15, 15, 26),
    q = width('New', s, 700) + s * 0.9,
    h = s * 1.45,
    k = RM ? 1 : 1 + 0.05 * Math.sin(NOW * 4 + u);
  G2.save();
  G2.translate(x + q * 0.5 - 3, y + h * 0.5 + 5);
  G2.rotate(-0.12);
  G2.scale(k, k);
  rect(-q / 2, -h / 2, q, h, GOLD);
  rect(-q / 2 + 2, -h / 2 + 2, q - 4, h - 4, RED);
  text('New', 0, s * 0.35, s, { al: 'center', w: 700 });
  G2.restore();
};
