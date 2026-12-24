/* ===== sound: made on the spot, nothing to download ===== */
const SND = (() => {
  let ac,
    out,
    hum,
    mot,
    mus = 0,
    on = true,
    REC = {};
  const load = () => {
    const REC_ = (REC = {}),
      AC = ac;
    for (const k in RECORDINGS)
      RECORDINGS[k].forEach(u => {
        const put = b =>
          AC.decodeAudioData(
            b,
            a => (REC_[k] = REC_[k] || []).push(a),
            () => {}
          );
        try {
          if (u.startsWith('data:')) {
            const s = atob(u.split(',')[1]),
              b = new Uint8Array(s.length);
            for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
            put(b.buffer);
          } else
            fetch(u)
              .then(r => r.ok && r.arrayBuffer())
              .then(b => b && put(b))
              .catch(() => {});
        } catch (e) {}
      });
  };
  const rec = (k, v = 1) => {
    const l = REC[k];
    if (!l || !l.length || !ok()) return false;
    const s = ac.createBufferSource(),
      g = ac.createGain();
    s.buffer = l[Math.floor(Math.random() * l.length)];
    s.playbackRate.value = 0.94 + Math.random() * 0.12;
    g.gain.value = v;
    s.connect(g);
    g.connect(out);
    s.start();
    return true;
  };
  /* Keeping the sound alive. A tablet can take the sound away at any time (a call, the lock, another app, Siri) and give it back dead: stopped, or "running" with nothing to hear. So:
     - whatever was cut off is asked back at once, every second, and at every real tap or key
     - if the page was away or cut off, if the sound's clock stands still, or if the hum can't be found in what comes out, the next tap or key builds a new sound machine, hum and motor included
     - while the sound stands still nothing is queued up, so it doesn't all come at once later, and a number that is no number never gets in */
  let ear,
    tune = 0,
    drive = [0, 200],
    sent = [0, 200],
    driveT = -1,
    asleep = false,
    stale = false,
    born = 0,
    asked = 0,
    built = -1e9,
    gap = 2000,
    mark = null,
    stall = 0,
    quiet = 0,
    seen = 0,
    humT = 0,
    ends = [],
    timer = 0;
  const fin = (...a) => a.every(v => v === undefined || Number.isFinite(v)),
    hush = p => {
      if (p && p.catch) p.catch(() => {});
    };
  const live = () => ac && (!ac.state || ac.state === 'running' || Date.now() - born < 1500);
  const ok = () => on && !asleep && live();
  let bus = null,
    last = null; // a tune goes through a door of its own, so that the next one can close it
  const room = d => {
    const t = ac.currentTime;
    if (ends.length > 700) ends = ends.filter(e => e > t);
    if (ends.length > 700) return false;
    ends.push(t + d);
    return true;
  };
  const wake = () => {
    if (ac && !asleep && ac.state !== 'running' && ac.resume)
      try {
        hush(ac.resume());
      } catch (e) {}
  };
  const open = () => {
    const C = self.AudioContext || self.webkitAudioContext;
    if (!C) return false;
    let c, o, e;
    try {
      c = new C();
      o = c.createGain();
      o.gain.value = on ? 0.8 : 0;
      const k = c.createDynamicsCompressor();
      o.connect(k);
      e = c.createAnalyser ? c.createAnalyser() : null;
      if (e) {
        e.fftSize = 2048;
        k.connect(e);
        e.connect(c.destination);
      } else k.connect(c.destination);
    } catch (x) {
      try {
        if (c) hush(c.close());
      } catch (y) {}
      return false;
    }
    const old = ac;
    if (old) {
      old.onstatechange = null;
      try {
        out.disconnect();
      } catch (x) {}
      try {
        hush(old.close());
      } catch (x) {}
    }
    ac = c;
    out = o;
    ear = e;
    hum = mot = nb = bus = last = null;
    ends = [];
    stale = false;
    mark = null;
    stall = quiet = 0;
    built = born = Date.now();
    driveT = -1;
    c.onstatechange = () => {
      if (c !== ac) return;
      if (c.state === 'running') settle();
      else {
        if (c.state === 'interrupted') stale = true;
        if (!asleep) setTimeout(wake, 300);
      }
    };
    wake();
    if (!old || Object.keys(RECORDINGS).some(k => RECORDINGS[k].length > (REC[k] || []).length)) load();
    if (old) settle();
    if (!timer) timer = setInterval(watch, 1000);
    return true;
  };
  const settle = () => {
    if (tune || hum) SND.hum(tune);
    if (drive[0] || mot) {
      driveT = -1;
      SND.motor(...drive);
    }
  };
  const watch = () => {
    if (!ac) return;
    const now = Date.now();
    if (now - seen < 800) return;
    seen = now;
    if (typeof document !== 'undefined' && document.hidden) {
      mark = null;
      stall = quiet = 0;
      return;
    }
    asleep = false;
    if (ac.state && ac.state !== 'running') {
      mark = null;
      stall = quiet = 0;
      wake();
      return;
    }
    const t = ac.currentTime,
      first = mark === null;
    stall = t === mark ? stall + 1 : 0;
    mark = t;
    if (stall === 2) {
      stale = true;
      try {
        const c = ac,
          p = c.suspend();
        p && p.then ? p.then(wake, () => {}) : wake();
      } catch (e) {}
    }
    if (stall || first) return;
    asked = 0;
    if (ear && ear.getFloatTimeDomainData && on && hum && tune >= 0.02 && now - humT > 3000) {
      const a = new Float32Array(ear.fftSize);
      ear.getFloatTimeDomainData(a);
      if (!a.every(Number.isFinite)) stale = true;
      else quiet = a.some(v => v !== 0) ? 0 : quiet + 1;
      if (quiet > 2) stale = true;
    }
    if (!quiet && !stale) gap = 2000;
  };
  // a real tap or key: the only moment at which a tablet surely lets a page start its sound
  const touch = () => {
    if (!ac) return;
    const now = Date.now(),
      cut = ac.state && ac.state !== 'running';
    asleep = false;
    if ((stale || (cut && asked && now - asked > 700)) && now - built > gap && open()) {
      gap = Math.min(gap * 2, 60000);
      asked = now;
      return;
    }
    if (cut) {
      asked = asked || now;
      born = now;
      wake();
    }
  };
  const tone = (f, d = 0.12, type = 'sine', v = 0.2, when = 0, to) => {
    if (!ok() || !fin(f, d, v, when, to) || f < 16 || d <= 0 || v <= 0 || !room(when + d)) return;
    when = Math.max(0, when);
    f = Math.min(f, ac.sampleRate * 0.45);
    if (to) to = clamp(to, 1, ac.sampleRate * 0.45);
    try {
      const t = ac.currentTime + when,
        o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      g.connect(bus || out);
      o.start(t);
      o.stop(t + d + 0.05);
    } catch (e) {}
  };
  let nb;
  const hiss = (d = 0.2, f = 2000, q = 1, v = 0.2, when = 0, to) => {
    if (!ok() || !fin(d, f, q, v, when, to) || f < 16 || d <= 0 || v <= 0 || !room(when + d)) return;
    when = Math.max(0, when);
    f = Math.min(f, ac.sampleRate * 0.45);
    if (to) to = clamp(to, 1, ac.sampleRate * 0.45);
    try {
      if (!nb) {
        nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const a = nb.getChannelData(0);
        for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
      }
      const t = ac.currentTime + when,
        s = ac.createBufferSource(),
        b = ac.createBiquadFilter(),
        g = ac.createGain();
      s.buffer = nb;
      s.loop = true;
      b.type = 'bandpass';
      b.frequency.setValueAtTime(f, t);
      if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
      b.Q.value = q;
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(b);
      b.connect(g);
      g.connect(bus || out);
      s.start(t, Math.random() * 0.5);
      s.stop(t + d + 0.05);
    } catch (e) {}
  };
  const bell = (f, v = 0.12, when = 0, d = 1.1) => {
    tone(f, d, 'sine', v, when);
    tone(f * 2.76, d * 0.5, 'sine', v * 0.35, when);
    tone(f * 5.4, d * 0.22, 'sine', v * 0.18, when);
  };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  return {
    tone,
    noise: hiss,
    get ready() {
      return !!ac;
    },
    alone(f) {
      if (!ok()) return;
      if (last) last.gain.setTargetAtTime(0, ac.currentTime, 0.05);
      last = bus = ac.createGain();
      bus.connect(out);
      try {
        f();
      } finally {
        bus = null;
      }
    },
    sleep(v) {
      asleep = !!v;
      if (!ac) return;
      mark = null;
      if (!v) {
        stale = true;
        wake();
      } else
        try {
          hush(ac.suspend());
        } catch (e) {}
    },
    start() {
      asleep = false;
      if (ac) wake();
      else open();
    },
    touch,
    wake,
    watch,
    get on() {
      return on;
    },
    toggle() {
      on = !on;
      if (out) out.gain.value = on ? 0.8 : 0;
      return on;
    },
    hum(v) {
      if (!fin(v)) return;
      if (v !== tune) humT = Date.now();
      tune = v;
      if (!live()) return;
      if (!hum) {
        humT = Date.now();
        hum = ac.createGain();
        hum.gain.value = 0;
        for (const [f, g] of [
          [55, 0.5],
          [82.4, 0.3],
          [110.6, 0.16]
        ]) {
          const o = ac.createOscillator(),
            a = ac.createGain();
          o.frequency.value = f;
          o.type = 'triangle';
          a.gain.value = g;
          o.connect(a);
          a.connect(hum);
          o.start();
        }
        hum.connect(out);
      }
      hum.gain.setTargetAtTime(v, ac.currentTime, 0.6);
    },
    motor(v, f = 200) {
      if (!fin(v, f)) return;
      const [v0, f0] = sent;
      drive = [v, f];
      if (!live() || (!v && !mot)) return;
      const now = ac.currentTime;
      if (
        (mot && driveT >= 0 && v0 === v && f0 === f) ||
        (mot && v && now - driveT < 0.025 && Math.abs(v - v0) < 0.01 && Math.abs(f - f0) < 30)
      )
        return;
      driveT = now;
      sent = [v, f];
      if (!mot) {
        const o = ac.createOscillator(),
          g = ac.createGain(),
          b = ac.createBiquadFilter();
        o.type = 'sawtooth';
        b.type = 'lowpass';
        b.frequency.value = 900;
        g.gain.value = 0;
        o.connect(b);
        b.connect(g);
        g.connect(out);
        o.start();
        mot = { o, g };
      }
      mot.g.gain.setTargetAtTime(v, ac.currentTime, 0.05);
      mot.o.frequency.setTargetAtTime(f, ac.currentTime, 0.03);
    },
    tap() {
      tone(520, 0.07, 'triangle', 0.16);
    },
    type() {
      tone(1500 + Math.random() * 500, 0.02, 'square', 0.018);
    },
    modem() {
      [1200, 2400, 1800, 2100, 1300].forEach((f, i) => tone(f, 0.16, 'square', 0.035, i * 0.15));
      hiss(0.9, 1800, 2, 0.06, 0.8, 3400);
    },
    relay(i) {
      bell(N(72 + [0, 4, 7, 9, 12][i % 5]), 0.14);
      hiss(0.18, 3000, 3, 0.05);
    },
    link() {
      [72, 76, 79, 84].forEach((n, i) => bell(N(n), 0.13, i * 0.09));
    },
    swoosh() {
      hiss(0.55, 400, 1.2, 0.22, 0, 2600);
    },
    thud() {
      tone(90, 0.35, 'sine', 0.5, 0, 40);
      hiss(0.15, 300, 1, 0.25);
    },
    scan(k) {
      tone(300 + k * 700, 0.05, 'triangle', 0.06);
    },
    // bricks. Each one is a short bright tick, a hollow plastic body and a tiny second contact, all nudged a little every time
    brick(v = 1, size = 1, when = 0) {
      const j = () => 0.9 + Math.random() * 0.22,
        f = (1150 / Math.sqrt(size)) * j();
      hiss(0.012, 5200 * j(), 0.7, 0.5 * v, when);
      hiss(0.035, f * 2.1, 5, 0.5 * v, when);
      tone(f, 0.045, 'triangle', 0.16 * v, when, f * 0.82);
      tone(f * 1.63, 0.028, 'sine', 0.08 * v, when);
    },
    click(i = 0, size = 1) {
      if (rec('snap')) return;
      const j = 0.94 + Math.random() * 0.12;
      this.brick(0.75, size);
      hiss(0.018, 3800 * j, 1.2, 0.75, 0.028);
      tone((300 * j) / Math.sqrt(size), 0.07, 'triangle', 0.36, 0.028, 170 * j);
      tone(1900 * j, 0.016, 'square', 0.05, 0.028);
    },
    unclick(size = 1) {
      if (rec('unsnap')) return;
      const j = 0.92 + Math.random() * 0.16;
      hiss(0.05, 1500 * j, 2.5, 0.26, 0, 3600 * j);
      tone(210 * j, 0.05, 'triangle', 0.2, 0.03, 430 * j);
      hiss(0.014, 5200 * j, 1, 0.5, 0.055);
      this.brick(0.25, size, 0.075);
    },
    clack(v = 1, size = 1) {
      if (rec('clatter', v)) return;
      this.brick(v, size);
      if (Math.random() < 0.6) this.brick(v * 0.45, size, 0.03 + Math.random() * 0.05);
    },
    lift() {
      hiss(0.03, 2600, 2, 0.22);
      tone(520, 0.06, 'sine', 0.07, 0, 700);
    },
    nope() {
      tone(190, 0.12, 'triangle', 0.2);
      tone(150, 0.16, 'triangle', 0.2, 0.1);
    },
    turn() {
      hiss(0.05, 1500, 3, 0.22);
      this.brick(0.25);
    },
    rip() {
      hiss(0.3, 1400, 0.7, 0.5, 0, 6000);
      for (let i = 0; i < 7; i++) hiss(0.03, 3000 + i * 500, 1, 0.3, 0.03 + i * 0.035);
    },
    knoll() {
      for (let i = 0; i < 9; i++) this.brick(0.16, 1, i * 0.05 + Math.random() * 0.02);
    },
    // the desert: notes from the double harmonic scale, a reed voice, and one scorpion
    reed(ns, v = 0.12, d = 0.22) {
      ns.forEach((n, i) => {
        const f = N(n);
        tone(f, d * 1.25, 'sawtooth', v * 0.28, i * d, f * 1.004);
        tone(f, d * 1.3, 'triangle', v, i * d);
        hiss(d, f * 2, 9, v * 0.5, i * d);
      });
    },
    hiss() {
      hiss(0.9, 5200, 0.8, 0.38, 0, 7600);
      hiss(0.6, 3000, 2, 0.2, 0.05, 5200);
      this.rattle(9, 0.1);
    },
    rattle(n = 12, w = 0) {
      for (let i = 0; i < n; i++) hiss(0.018, 3400 + (i % 3) * 700, 6, 0.5, w + i * 0.042 + Math.random() * 0.008);
    },
    snip() {
      for (const w of [0, 0.11]) {
        hiss(0.02, 4200, 2, 0.6, w);
        tone(880, 0.03, 'square', 0.06, w, 500);
      }
    },
    who(k) {
      const f = FOLK[k];
      if (f) {
        f.v.forEach((n, i) => {
          const w = i * 0.1;
          if (n > 66) bell(N(n), 0.12, w);
          else {
            tone(N(n), 0.24, 'triangle', 0.3, w);
            tone(N(n + 12), 0.16, 'square', 0.035, w);
          }
        });
        if (f.v[0] < 48) hiss(0.5, 260, 2, 0.3);
        return;
      }
      if (k === 'pip') {
        bell(N(84), 0.1);
        bell(N(88), 0.1, 0.07);
        bell(N(91), 0.1, 0.14);
      } else if (k === 'dot') {
        this.reed([74, 78, 79], 0.1, 0.11);
        hiss(0.12, 2600, 1, 0.2, 0.3, 900);
      } else if (k === 'mummy') {
        [0, 0.32].forEach((w, i) => {
          tone(118 - i * 14, 0.5, 'sawtooth', 0.09, w, 78);
          tone(236 - i * 28, 0.45, 'triangle', 0.1, w, 150);
          hiss(0.45, 420, 3, 0.28, w, 260);
        });
      } else {
        this.reed([62, 63, 66, 67], 0.11, 0.13);
        tone(N(38), 0.9, 'triangle', 0.3);
        hiss(0.8, 5200, 5, 0.1);
      }
    },
    scorp() {
      this.hiss();
      setTimeout(() => this.snip(), 260);
    },
    sand() {
      hiss(1.2, 900, 0.6, 0.16, 0, 2400);
    },
    stone() {
      tone(46, 1.9, 'sawtooth', 0.16, 0, 36);
      hiss(1.9, 170, 0.8, 0.55);
      for (let i = 0; i < 9; i++) hiss(0.05, 240 + Math.random() * 200, 2, 0.4, i * 0.2 + Math.random() * 0.08);
    },
    jet() {
      hiss(1.6, 500, 0.8, 0.5, 0, 5200);
      tone(90, 1.5, 'sawtooth', 0.09, 0, 330);
      tone(136, 1.5, 'sawtooth', 0.06, 0.05, 495);
    },
    roar() {
      for (const [f, w] of [
        [92, 0],
        [70, 0.05],
        [139, 0.1]
      ])
        tone(f, 1.1, 'sawtooth', 0.12, w, f * 0.55);
      hiss(1.2, 700, 0.7, 0.55, 0, 240);
      hiss(0.7, 2600, 1, 0.22, 0.5, 5200);
    },
    gong() {
      [98, 147.3, 211, 294.6, 402].forEach((f, i) => tone(f, 2.6 - i * 0.35, 'sine', 0.2 / (1 + i * 0.6)));
      hiss(0.6, 1200, 1, 0.1);
    },
    rip() {
      hiss(0.35, 900, 0.8, 0.5, 0, 5000);
      hiss(0.12, 2500, 1, 0.3, 0.05);
    },
    spill(n = 18) {
      for (let i = 0; i < n; i++) {
        hiss(0.025, 2200 + Math.random() * 2400, 3, 0.28, 0.08 + Math.random() * 0.8);
      }
    },
    knoll() {
      for (let i = 0; i < 8; i++) tone(500 + i * 60, 0.04, 'triangle', 0.06, i * 0.06);
    }
  };
})();
for (const e of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(e, SND.touch, true);
addEventListener(
  'pointerdown',
  e => {
    if (e.pointerType !== 'touch') SND.touch();
  },
  true
);
addEventListener('focus', SND.wake);
addEventListener('pageshow', e => {
  if (e.persisted) SND.sleep(false);
});
const buzz = p => {
  try {
    navigator.vibrate && navigator.vibrate(p);
  } catch (e) {}
};
