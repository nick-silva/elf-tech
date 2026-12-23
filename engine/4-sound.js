/* ===== sound: made on the spot, nothing to download ===== */
const SND = (() => {
  let ac, out, hum, mot, mus = 0, on = true; const REC = {};
  const load = () => { for (const k in RECORDINGS) RECORDINGS[k].forEach(u => { const put = b => ac.decodeAudioData(b, a => (REC[k] = REC[k] || []).push(a), () => {}); try { if (u.startsWith('data:')) { const s = atob(u.split(',')[1]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); put(b.buffer); } else fetch(u).then(r => r.ok && r.arrayBuffer()).then(b => b && put(b)).catch(() => {}); } catch (e) {} }); };
  const rec = (k, v = 1) => { const l = REC[k]; if (!l || !l.length || !ok()) return false; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = l[Math.floor(Math.random() * l.length)]; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = v; s.connect(g); g.connect(out); s.start(); return true; };
  const ok = () => ac && on;
  const tone = (f, d = .12, type = 'sine', v = .2, when = 0, to) => { if (!ok()) return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); };
  let nb; const hiss = (d = .2, f = 2000, q = 1, v = .2, when = 0, to) => { if (!ok()) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
    const t = ac.currentTime + when, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + d + .05); };
  const bell = (f, v = .12, when = 0, d = 1.1) => { tone(f, d, 'sine', v, when); tone(f * 2.76, d * .5, 'sine', v * .35, when); tone(f * 5.4, d * .22, 'sine', v * .18, when); };
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  return {
    start() { if (ac) { ac.resume && ac.resume(); return; } const C = self.AudioContext || self.webkitAudioContext; if (!C) return; try { ac = new C(); out = ac.createGain(); out.gain.value = .8; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); ac.resume(); load(); } catch (e) { ac = null; } },
    get on() { return on; }, toggle() { on = !on; if (out) out.gain.value = on ? .8 : 0; return on; },
    hum(v) { if (!ac) return; if (!hum) { hum = ac.createGain(); hum.gain.value = 0; for (const [f, g] of [[55, .5], [82.4, .3], [110.6, .16]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f; o.type = 'triangle'; a.gain.value = g; o.connect(a); a.connect(hum); o.start(); } hum.connect(out); } hum.gain.setTargetAtTime(v, ac.currentTime, .6); },
    motor(v, f = 200) { if (!ac) return; if (!mot) { const o = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; b.type = 'lowpass'; b.frequency.value = 900; g.gain.value = 0; o.connect(b); b.connect(g); g.connect(out); o.start(); mot = { o, g }; } mot.g.gain.setTargetAtTime(v, ac.currentTime, .05); mot.o.frequency.setTargetAtTime(f, ac.currentTime, .03); },
    tap() { tone(520, .07, 'triangle', .16); }, type() { tone(1500 + Math.random() * 500, .02, 'square', .018); },
    modem() { [1200, 2400, 1800, 2100, 1300].forEach((f, i) => tone(f, .16, 'square', .035, i * .15)); hiss(.9, 1800, 2, .06, .8, 3400); },
    relay(i) { bell(N(72 + [0, 4, 7, 9, 12][i % 5]), .14); hiss(.18, 3000, 3, .05); },
    link() { [72, 76, 79, 84].forEach((n, i) => bell(N(n), .13, i * .09)); }, swoosh() { hiss(.55, 400, 1.2, .22, 0, 2600); }, thud() { tone(90, .35, 'sine', .5, 0, 40); hiss(.15, 300, 1, .25); },
    scan(k) { tone(300 + k * 700, .05, 'triangle', .06); },
    // bricks. Each one is a short bright tick, a hollow plastic body and a tiny second contact, all nudged a little every time
    brick(v = 1, size = 1, when = 0) { const j = () => .9 + Math.random() * .22, f = 1150 / Math.sqrt(size) * j(); hiss(.012, 5200 * j(), .7, .5 * v, when); hiss(.035, f * 2.1, 5, .5 * v, when); tone(f, .045, 'triangle', .16 * v, when, f * .82); tone(f * 1.63, .028, 'sine', .08 * v, when); },
    click(i = 0, size = 1) { if (rec('snap')) return; const j = .94 + Math.random() * .12; this.brick(.75, size); hiss(.018, 3800 * j, 1.2, .75, .028); tone(300 * j / Math.sqrt(size), .07, 'triangle', .36, .028, 170 * j); tone(1900 * j, .016, 'square', .05, .028); },
    unclick(size = 1) { if (rec('unsnap')) return; const j = .92 + Math.random() * .16; hiss(.05, 1500 * j, 2.5, .26, 0, 3600 * j); tone(210 * j, .05, 'triangle', .2, .03, 430 * j); hiss(.014, 5200 * j, 1, .5, .055); this.brick(.25, size, .075); },
    clack(v = 1, size = 1) { if (rec('clatter', v)) return; this.brick(v, size); if (Math.random() < .6) this.brick(v * .45, size, .03 + Math.random() * .05); },
    lift() { hiss(.03, 2600, 2, .22); tone(520, .06, 'sine', .07, 0, 700); }, nope() { tone(190, .12, 'triangle', .2); tone(150, .16, 'triangle', .2, .1); }, turn() { hiss(.05, 1500, 3, .22); this.brick(.25); },
    rip() { hiss(.3, 1400, .7, .5, 0, 6000); for (let i = 0; i < 7; i++) hiss(.03, 3000 + i * 500, 1, .3, .03 + i * .035); }, knoll() { for (let i = 0; i < 9; i++) this.brick(.16, 1, i * .05 + Math.random() * .02); },
    // the desert: notes from the double harmonic scale, a reed voice, and one scorpion
    reed(ns, v = .12, d = .22) { ns.forEach((n, i) => { const f = N(n); tone(f, d * 1.25, 'sawtooth', v * .28, i * d, f * 1.004); tone(f, d * 1.3, 'triangle', v, i * d); hiss(d, f * 2, 9, v * .5, i * d); }); },
    hiss() { hiss(.9, 5200, .8, .38, 0, 7600); hiss(.6, 3000, 2, .2, .05, 5200); this.rattle(9, .1); }, rattle(n = 12, w = 0) { for (let i = 0; i < n; i++) hiss(.018, 3400 + (i % 3) * 700, 6, .5, w + i * .042 + Math.random() * .008); },
    snip() { for (const w of [0, .11]) { hiss(.02, 4200, 2, .6, w); tone(880, .03, 'square', .06, w, 500); } },
    who(k) { if (k === 'pip') { bell(N(84), .1); bell(N(88), .1, .07); bell(N(91), .1, .14); } else if (k === 'dot') { this.reed([74, 78, 79], .1, .11); hiss(.12, 2600, 1, .2, .3, 900); } else if (k === 'mummy') { [0, .32].forEach((w, i) => { tone(118 - i * 14, .5, 'sawtooth', .09, w, 78); tone(236 - i * 28, .45, 'triangle', .1, w, 150); hiss(.45, 420, 3, .28, w, 260); }); } else { this.reed([62, 63, 66, 67], .11, .13); tone(N(38), .9, 'triangle', .3); hiss(.8, 5200, 5, .1); } },
    scorp() { this.hiss(); setTimeout(() => this.snip(), 260); }, sand() { hiss(1.2, 900, .6, .16, 0, 2400); }, stone() { tone(46, 1.9, 'sawtooth', .16, 0, 36); hiss(1.9, 170, .8, .55); for (let i = 0; i < 9; i++) hiss(.05, 240 + Math.random() * 200, 2, .4, i * .2 + Math.random() * .08); },
    gong() { [98, 147.3, 211, 294.6, 402].forEach((f, i) => tone(f, 2.6 - i * .35, 'sine', .2 / (1 + i * .6))); hiss(.6, 1200, 1, .1); },
    // quiet music for building: a slow plucked line that never quite repeats
    music(on) { if (mus) { clearInterval(mus); mus = 0; } if (!on || !ac) return; const S = [50, 57, 62, 63, 66, 67, 69, 70, 73, 74]; let i = 0, at = 5; mus = setInterval(() => { if (!ok() || (typeof document !== 'undefined' && document.hidden)) return; const bar = i % 16; if (bar === 0) { tone(N(38), 3.2, 'triangle', .07); tone(N(45), 3.2, 'sine', .05); } if (bar === 0 || bar === 6 || bar === 10) hiss(.09, 180, 2, .1); if (bar === 4 || bar === 12) hiss(.05, 900, 3, .045); if ([0, 3, 4, 6, 8, 11, 12, 14].includes(bar) && Math.random() < .72) { at = clamp(at + Math.round((Math.random() - .5) * 4), 1, 9); const f = N(S[at]); tone(f, .9, 'triangle', .055); tone(f * 2, .35, 'sine', .022); } i++; }, 210); },
    step(i) { const s = [0, 2, 4, 7, 9][i % 5] + 12 * Math.floor((i % 10) / 5); bell(N(72 + s), .14); bell(N(76 + s), .1, .08); },
    rip() { hiss(.35, 900, .8, .5, 0, 5000); hiss(.12, 2500, 1, .3, .05); }, spill(n = 18) { for (let i = 0; i < n; i++) { hiss(.025, 2200 + Math.random() * 2400, 3, .28, .08 + Math.random() * .8); } }, knoll() { for (let i = 0; i < 8; i++) tone(500 + i * 60, .04, 'triangle', .06, i * .06); },
    fanfare() { [67, 72, 76, 79, 76, 79, 84].forEach((n, i) => bell(N(n), .15, [0, .12, .24, .36, .54, .66, .8][i])); },
    // the chorus of Jingle Bells (1857), as a music box
    jingle() { const m = [[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, .5], [76, 4], [77, 1], [77, 1], [77, 1.5], [77, .5], [77, 1], [76, 1], [76, 1], [76, .5], [76, .5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]]; let t = .2; for (const [n, d] of m) { bell(N(n + 12), .13, t, 1); if (d >= 1) tone(N(n - 24 + (d > 1 ? 0 : 7)), .2, 'triangle', .1, t); hiss(.05, 7000, 4, .06, t); t += d * .24; } },
  };
})();
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
