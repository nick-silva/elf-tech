/* ===== hands and heartbeat ===== */
let ptr = null,
  dragging = false,
  press = null;
const pts = new Map();
let pinch0 = 0;
// A thumb that lies still on the glass while it holds the phone is not half of a pinch: the other finger works as if it was alone. When the thumb moves, it counts again
let rest = null;
const calm = new Map();
const stir = (id, x, y) => {
  const c = calm.get(id);
  if (!c || Math.hypot(x - c.x, y - c.y) < 10) return false;
  Object.assign(c, { x, y, t: Date.now(), moved: true });
  return true;
};
const asleep = id => {
  const c = calm.get(id);
  return !!c && Date.now() - c.t > 250 && !(c.moved && press && press.took);
};
stage.addEventListener('pointerdown', e => {
  SND.start();
  FPS.tap(e.clientX / Z, e.clientY / Z);
  pts.set(e.pointerId, [e.clientX / Z, e.clientY / Z]);
  calm.set(e.pointerId, { x: e.clientX / Z, y: e.clientY / Z, t: Date.now() });
  try {
    stage.setPointerCapture(e.pointerId);
  } catch (_) {}
  const s = SC[scene];
  if (s.raw) {
    s.raw('down', e.pointerId, e.clientX / Z, e.clientY / Z, e.pointerType === 'touch');
    return;
  }
  const o = [...pts.keys()][0];
  if (pts.size === 2 && e.pointerType === 'touch' && asleep(o)) {
    rest = o;
    s.grab = s.moving = null;
    s.pressHeld = 0;
    dragging = false;
  } else if (pts.size === 2) {
    const [a, b] = [...pts.values()];
    pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (press && press.took && ptr && s.up) {
      s.grab = null;
      s.pressHeld = 0;
      s.up(ptr.x, ptr.y);
    }
    press = null;
    dragging = false;
    return;
  }
  if (s === B && B.book && B.ticks) {
    const [x, y, w, h, u] = B.ticks;
    if (e.clientY / Z > y && e.clientY / Z < y + h && e.clientX / Z > x && e.clientX / Z < x + w) {
      B.scrub = true;
      B.book.n = clamp(Math.floor((e.clientX / Z - x) / u), 0, STEPS.length - 1);
      SND.tap();
    }
    return;
  }
  ptr = { x: e.clientX / Z, y: e.clientY / Z, touch: e.pointerType === 'touch' };
  const took = s.down && s.down(e.clientX / Z, e.clientY / Z);
  press = { x: e.clientX / Z, y: e.clientY / Z, t: NOW, took };
});
stage.addEventListener('pointermove', e => {
  const s = SC[scene];
  if (pts.has(e.pointerId)) {
    if (s.raw) {
      s.raw('move', e.pointerId, e.clientX / Z, e.clientY / Z);
      return;
    }
    const o = pts.get(e.pointerId),
      up = stir(e.pointerId, e.clientX / Z, e.clientY / Z);
    if (rest === e.pointerId) {
      pts.set(e.pointerId, [e.clientX / Z, e.clientY / Z]);
      if (!up || (pts.size > 1 && press && press.took)) return;
      rest = null;
      pinch0 = 0;
      dragging = false;
      press = pts.size > 1 ? null : { x: e.clientX / Z, y: e.clientY / Z, t: NOW };
      if (press) ptr = { x: press.x, y: press.y, touch: true };
      return;
    }
    if (pts.size === 2 && rest === null) {
      pts.set(e.pointerId, [e.clientX / Z, e.clientY / Z]);
      const [a, b] = [...pts.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (pinch0 && s.pinch) s.pinch(pinch0 / d);
      pinch0 = d;
      return;
    }
    pts.set(e.pointerId, [e.clientX / Z, e.clientY / Z]);
    if (B.scrub) {
      const [x, , , , u] = B.ticks;
      const n = clamp(Math.floor((e.clientX / Z - x) / u), 0, STEPS.length - 1);
      if (B.book && n !== B.book.n) {
        B.book.n = n;
        SND.type();
      }
      return;
    }
    if (!press) return;
    if (ptr) {
      ptr.x = e.clientX / Z;
      ptr.y = e.clientY / Z;
    }
    if (press.took) {
      s.move && s.move(e.clientX / Z, e.clientY / Z);
      return;
    }
    if (dragging || Math.hypot(e.clientX / Z - press.x, e.clientY / Z - press.y) > 7) {
      dragging = true;
      s.drag && s.drag(e.clientX / Z - o[0], e.clientY / Z - o[1]);
    }
  }
});
const lift = e => {
  if (!pts.has(e.pointerId)) return;
  pts.delete(e.pointerId);
  calm.delete(e.pointerId);
  const s = SC[scene];
  if (rest === e.pointerId) {
    rest = null;
    return;
  }
  if (s.raw) {
    s.raw('up', e.pointerId);
    press = null;
    dragging = false;
    ptr = null;
    return;
  }
  if (B.scrub) {
    B.scrub = false;
    return;
  }
  if (press) {
    if (press.took) s.up && s.up(e.clientX / Z, e.clientY / Z);
    else if (
      e.type === 'pointerup' &&
      s.tap &&
      (!dragging || (NOW - press.t < 0.6 && Math.hypot(e.clientX / Z - press.x, e.clientY / Z - press.y) < 20))
    )
      s.tap(e.clientX / Z, e.clientY / Z);
  }
  press = null;
  dragging = false;
  ptr = null;
};
stage.addEventListener('pointerup', lift);
stage.addEventListener('pointercancel', lift);
stage.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    const s = SC[scene];
    s.pinch && s.pinch(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0012)));
  },
  { passive: false }
);
stage.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => {
  if (!askEl.hidden) {
    if (e.key === 'Escape') closeAsk();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.shiftKey && e.key === 'F') return FPS.flip();
  const on = document.activeElement && document.activeElement.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ');
  if (on) return;
  if (e.repeat && scene === 'play' && !/^(Arrow.*|[wasd])$/i.test(e.key)) {
    e.preventDefault();
    return;
  }
  const s = SC[scene];
  if (s.key) {
    if (/^Arrow| /.test(e.key)) e.preventDefault();
    SND.start();
    s.key(e.key);
  }
});
addEventListener('keyup', e => RUN.keyUp(e.key));
addEventListener('blur', () => {
  RUN.keys.clear();
  RUN.stick = null;
});
// the build on the bench moved on in another window. Start this scene again from there
function caughtUp() {
  const n = scene,
    done = FRESH.done;
  if (n === 'build' || (n === 'play' && done)) setScene(n, {});
  else if (n === 'play') setScene('build', {});
  else place({});
  if (n === 'build' || n === 'play') tell('This build moved on in another window. All caught up.');
}
addEventListener('storage', e => {
  if (!e.key || e.key === KEY) sync();
});
addEventListener('focus', sync);
addEventListener('pageshow', sync);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sync();
});
addEventListener('resize', () => resize());
addEventListener('hashchange', () => {
  const h = location.hash.slice(1).toLowerCase();
  if (CONFIG.players[h] && h !== DATA.who) go('gate', { who: h });
});

// slow machine? fewer pixels first, then less snow. The 3D stays
let slow = 0,
  seen = 0;
function watch(dt) {
  if (document.hidden || ST < 1) return;
  seen++;
  slow += dt > 0.034 ? 1 : dt < 0.024 ? -0.6 : 0;
  slow = Math.max(0, slow);
  if (slow > 40) {
    slow = 0;
    if (QUAL > 1.5) QUAL = 1.5;
    else if (QUAL > 1) {
      QUAL = 1;
      LOW = true;
    } else if (QUAL > 0.7) QUAL = 0.7;
    else return;
    resize();
  }
}

// hidden speed read-out: five quick taps in the top left corner, or Shift+F on a keyboard
const FPS = {
  on: false,
  taps: [],
  win: [],
  n: 0,
  t: 0,
  now: 0,
  tap(x, y) {
    if (x > 90 || y > 90) return;
    const t = Date.now();
    this.taps = this.taps.filter(v => t - v < 2500);
    this.taps.push(t);
    if (this.taps.length >= 5) {
      this.taps = [];
      this.flip();
    }
  },
  flip() {
    this.on = !this.on;
    this.win = [];
    buzz(30);
  },
  add(dt) {
    this.n++;
    this.t += dt;
    if (this.t >= 0.25) {
      this.now = this.n / this.t;
      this.win.push(this.now);
      if (this.win.length > 40) this.win.shift();
      this.n = this.t = 0;
    }
  },
  pieces() {
    if (scene === 'build')
      return (
        Math.round(B.shown) +
        B.put.length +
        B.fly.length +
        (B.held ? 1 : 0) +
        (B.mode === 'build' || (B.mode === 'bag' && B.burst) ? B.items.filter(q => !q.gone).length : 0)
      );
    if (scene === 'play') return PIECES;
    return scene === 'plans' || scene === 'print' ? PIECES : 0;
  },
  draw() {
    if (!this.on) return;
    const y = Math.round(H * 0.4),
      low = this.win.length ? Math.min(...this.win) : this.now;
    rect(0, y, 158, 82, '#000', 0.78);
    text(`${Math.round(this.now)} fps`, 10, y + 32, 30, {
      w: 700,
      c: this.now > 45 ? '#8dffb0' : this.now > 28 ? GOLD : '#ff9a90'
    });
    mono(`lowest ${Math.round(low)} in 10 s`, 10, y + 52, 13);
    mono(`${this.pieces()} pieces, ${(DPR / Z).toFixed(1)}x`, 10, y + 71, 13);
  }
};

function tick(dt) {
  DT = Math.min(0.05, dt);
  NOW += DT;
  ST += DT;
  if (FRESH && !wipeTo && wipeT < 0) caughtUp();
  const s = SC[scene];
  G2.setTransform(DPR, 0, 0, DPR, 0, 0);
  G2.clearRect(0, 0, W, H);
  if (R3) {
    R3.setViewport(0, 0, W, H);
    R3.clear();
    skyU.uT.value = NOW;
    s.draw();
  }
  if (SC[scene] !== s) return;
  s.hud();
  noticeHud();
  drawSparks();
  wipe();
  FPS.draw();
  sweepButtons();
  if (R3 === null)
    text('This browser has 3D switched off, and the workshop needs it. Try Chrome.', W / 2, H - 24, 16, {
      al: 'center',
      max: W - 20
    });
}
let lastT = 0;
function loop(t) {
  requestAnimationFrame(loop);
  const dt = (t - lastT) / 1000 || 0.016;
  lastT = t;
  if (document.hidden) return;
  FPS.add(dt);
  watch(dt);
  try {
    tick(dt);
    bad = 0;
  } catch (e) {
    console.error(e);
    if (++bad > 30) {
      bad = 0;
      again();
    }
  }
}
// Back, or a swipe from the edge of the phone: close what is open, else go to the front door. Back at the front door leaves
const hash0 = location.hash,
  stay = () => {
    try {
      if (scene !== 'gate' && !history.state) history.pushState({ elf: 1 }, '');
    } catch (e) {}
  };
addEventListener('pointerup', stay);
addEventListener('keyup', stay);
addEventListener('popstate', () => {
  if (location.hash !== hash0 || history.state) return;
  if (!askEl.hidden) closeAsk();
  else if (scene === 'build' && B.book) B.book = null;
  else if (scene === 'play' && !(NOW - backT < 5)) {
    backT = NOW;
    stay2();
    RUN.tell('Go back once more to leave play mode.');
  } else if (scene === 'play') {
    stay2();
    go('build', {});
  } else if (scene !== 'gate') go('gate', {});
});
let backT = -9;
const stay2 = () => {
  try {
    history.pushState({ elf: 1 }, '');
  } catch (e) {}
}; // a thumb that slips over the edge of a phone is a Back. It never throws anybody out of play mode by itself
let bad = 0;
function again() {
  try {
    const k = KEY + '-again',
      t = Date.now();
    if (t - (self.sessionStorage.getItem(k) | 0) * 1000 < 60000) return;
    self.sessionStorage.setItem(k, Math.floor(t / 1000));
    if (scene === 'play' || scene === 'build' || scene === 'shelf') self.sessionStorage.setItem(KEY + '-was', scene);
    location.reload();
  } catch (e) {}
}
// after a restart like that he is put back where he was, not at the front door
function whereWas() {
  try {
    const k = KEY + '-was',
      w = self.sessionStorage.getItem(k);
    self.sessionStorage.removeItem(k);
    return ['play', 'build', 'shelf'].includes(w) && DATA.started && (w !== 'play' || SAVE.done) ? w : null;
  } catch (e) {
    return null;
  }
}
function boot() {
  resize();
  setScene(whereWas() || 'gate');
  sendAsks();
  setInterval(sendAsks, 60000);
  helloLoop();
  addEventListener('visibilitychange', () => {
    SND.sleep(document.hidden);
    if (!document.hidden) hello();
    else SND.motor(0);
  });
  requestAnimationFrame(loop);
}
if (!self.TEST) {
  const f = document.fonts;
  const w =
    f && f.load
      ? Promise.race([
          Promise.all(
            ['500 20px "Saira Condensed"', '700 20px "Saira Condensed"', '400 14px "JetBrains Mono"'].map(s => f.load(s))
          ),
          new Promise(r => setTimeout(r, 1500))
        ])
      : Promise.resolve();
  w.then(boot, boot);
}
