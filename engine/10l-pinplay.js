/* ===== the pinball machine switched on. In play mode somebody can stand in front of it and play three balls, for points =====
   PIN is the machine: the balls, the flippers and the rules, all in numbers, in steps of a thousandth of a second. Underneath it is the part that draws and listens.
   Everything here wraps the shared engine and steps aside when another set is on the bench. All new names start with pin */
for (const t of [
  'pinwire',
  'pinprop',
  'pinflag',
  'pinspin',
  'pinspinb',
  'pingate',
  'pinstud',
  'pinstand',
  'pinlamp',
  'pinmark',
  'pinloom',
  'pinball',
  'pintile',
  'pinhorn',
  'pinpush',
  'pinslab',
  'pindrop',
  'pinhole'
])
  DECOR.add(t);
const pinHere = () => SET.id === 'pinball',
  pinHook = (o, k, f) => {
    const was = o[k];
    o[k] = function (...a) {
      return pinHere() ? f.call(this, (...b) => was.apply(this, b), ...a) : was.apply(this, a);
    };
  };
Object.assign(SND, {
  pinhello() {
    [60, 64, 67, 72].forEach((n, i) => this.pinchime(n, 0.1, i * 0.09));
  }, // a chime is a struck metal bar: a low hum and a bright ring that is gone sooner
  pinchime(n, v = 0.1, when = 0) {
    if (!this.tone) return;
    const f = 440 * Math.pow(2, (n - 69) / 12);
    this.tone(f, 0.7, 'sine', v, when);
    this.tone(f * 2.76, 0.3, 'sine', v * 0.4, when);
    this.tone(f * 5.4, 0.08, 'triangle', v * 0.25, when);
  },
  pinthump(v = 0.3) {
    if (!this.tone) return this.thud();
    this.tone(150, 0.09, 'square', v * 0.4, 0, 60);
    this.tone(95, 0.13, 'sine', v, 0, 45);
    this.noise && this.noise(0.03, 1800, 1, v * 0.8);
  },
  pinclack(up) {
    if (!this.tone) return this.clack(0.4);
    this.tone(up ? 210 : 150, 0.05, 'square', up ? 0.09 : 0.04, 0, up ? 90 : 80);
    this.noise && this.noise(0.025, up ? 2600 : 1500, 1.5, up ? 0.34 : 0.16);
  },
  pintick(v) {
    this.noise ? this.noise(0.014, 3600, 2.5, v) : this.tap();
  },
  pinspring(k) {
    if (!this.tone) return this.lift();
    this.tone(90 + k * 60, 0.22, 'sawtooth', 0.07, 0, 320 + k * 260);
    this.noise && this.noise(0.06, 900, 1, 0.4);
    this.pinthump(0.2 + k * 0.25);
  },
  pindown() {
    [67, 64, 60, 55].forEach((n, i) => this.pinchime(n, 0.09, i * 0.16));
  },
  pinroar() {
    if (!this.tone) return this.roar();
    [
      [130, 0],
      [98, 0.08],
      [165, 0.16]
    ].forEach(([f, w]) => this.tone(f, 0.5, 'sawtooth', 0.07, w, f * 1.5));
    this.noise && this.noise(0.6, 500, 0.8, 0.3, 0, 900);
  },
  pinwin() {
    [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => this.pinchime(n, 0.11, i * 0.085));
  }
});

/* ---- the machine ---- */
const pinSay = (n, one, more) => (n === 1 ? one : more.replace('#', n)),
  pinDots = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const PIN = {
  H: 1 / 960,
  G: 32,
  TOP: 78,
  on: false,
  st: 'off',
  balls: [],
  f: [
    { a: 0, w: 0, hold: false },
    { a: 0, w: 0, hold: false }
  ],
  pull: 0,
  spun: 0,
  spinV: 0,
  sunk: [0, 0, 0, 0],
  joy: 0,
  best: 0,
  hits: {},
  heard: {},
  swing: PINW.flip.rest - PINW.flip.up,
  ang(i) {
    return this.f[i].a;
  },
  // things the outside may listen to: a hit with its place, a line for the display
  sound() {},
  spark() {},
  line() {},
  shake() {},
  tell(s, t = 2.6, big) {
    this.msg = { s, t, big, at: this.t };
    this.line(s);
  },
  walls: Object.values(PINW.walls),
  stand1: PINW.stands.map(([x, z]) => [x - 0.1, z - 0.68, x - 0.1, z + 0.68, 0.12, 0.55]),
  slingW: PINW.slings.flatMap(([a, b, c], i) => [
    [...a, ...b, 0.16, 0.55, null],
    [...b, ...c, 0.16, 0.3, null],
    [...c, ...a, 0.16, 0.5, i]
  ]),
  // each letter leans on the rail behind it, at forty-five degrees
  dropW: PINW.drops.map(([x, z]) => [x - 0.41, z + 0.41, x + 0.41, z - 0.41, 0.16, 0.35]),
  reset() {
    this.t = 0;
    this.score = 0;
    this.shown = 0;
    this.no = 1;
    this.mult = 1;
    this.bonus = 0;
    this.guard = [true, true];
    this.down = this.fresh();
    this.elf = [false, false, false];
    this.still = [false, false, false];
    this.caveOn = false;
    this.multi = false;
    this.extra = false;
    this.gaveExtra = false;
    this.warn = 0;
    this.warnT = -99;
    this.tilt = false;
    this.runs = 0;
    this.runT = -99;
    this.skill = 1;
    this.shotT = -99;
    this.save = -1;
    this.used = false;
    this.queue = [];
    this.balls = [];
    this.pull = 0;
    this.pulling = false;
    this.trees = 0;
    this.stats = { lift: 0, nudge: 0, lost: 0, ramp: 0, cave: 0, orbit: 0, drops: 0, multi: 0, guard: 0 };
  },
  begin() {
    this.reset();
    this.on = true;
    this.st = 'play';
    this.serve();
    this.tell(`Ball 1 of 3. Hold ${this.keys && this.keys() ? 'Space' : 'Launch'}, then let go.`, 5);
  },
  add(n) {
    if (this.tilt) return;
    const was = this.score;
    this.score += n * this.mult;
    if (was < 75000 && this.score >= 75000 && !this.gaveExtra) {
      this.gaveExtra = this.extra = true;
      this.sound('win');
      this.tell('Extra ball! Penny paid for it. She wants you to know that.', 3.4, true);
    }
  },
  ball(x, z, vx = 0, vz = 0) {
    const b = { x, z, vx, vz, m: 'field', s: 0, vs: 0, y: PINW.y(z) + PINW.R, still: 0, sx: x, sz: z, tries: 0, q: [0, 0, 0, 1] };
    this.balls.push(b);
    return b;
  },
  serve(auto) {
    const b = this.ball(PINW.rest[0], PINW.rest[1]);
    b.lane = true;
    b.auto = auto ? 0.7 : 0;
    b.gold = !!this.owed && !this.balls.some(q => q.gold);
    this.skill = Math.floor(Math.random() * 3);
    this.pull = 0;
    this.pulling = false;
    return b;
  },
  inLane(b) {
    return b.m === 'field' && b.x > 10.2 && b.z > -9;
  },
  waiting() {
    return this.balls.find(
      b => this.inLane(b) && b.z > 17.3 && (Math.abs(b.vz) < 5 || b.z > PINW.tip + this.pull * 1.5 - PINW.R - 0.5)
    );
  },
  // the plunger. Hold it to pull, let go to shoot
  hold(on) {
    if (this.st !== 'play') return;
    if (on) {
      if (!this.pulling) {
        this.pulling = true;
      }
    } else if (this.pulling) {
      this.pulling = false;
      this.fire(this.pull);
    }
  },
  fire(k) {
    this.pull = 0;
    const b = this.waiting();
    if (!b) {
      this.sound('clack', PINW.rest, 0.3);
      return;
    }
    b.vz = -(31 + 43 * Math.pow(clamp(k), 0.85));
    b.vx = 0;
    b.z = Math.min(b.z, PINW.rest[1]);
    this.shotT = this.t;
    this.sound('spring', PINW.rest, k);
  },
  flip(i, on) {
    const f = this.f[i];
    on = on && !this.tilt && this.st === 'play';
    if (on === f.hold) return;
    f.hold = on;
    this.sound(on ? 'flip' : 'unflip', PINW.flip.at[i], 1);
    if (on) {
      const L = this.elf;
      this.elf = i ? [L[2], L[0], L[1]] : [L[1], L[2], L[0]];
    }
  },
  nudge() {
    if (this.st !== 'play' || this.tilt) return;
    if (this.t - this.warnT > 6) this.warn = 0;
    this.warn++;
    this.warnT = this.t;
    this.shake();
    const s = Math.random() < 0.5 ? -1 : 1;
    for (const b of this.balls)
      if (b.m === 'field' && !this.inLane(b)) {
        b.vx += s * (6 + Math.random() * 4);
        b.vz -= 7 + Math.random() * 4;
      }
    this.stats.nudge++;
    this.sound('nudge', [0, 0], 1);
    if (this.warn > 3) {
      this.tilt = true;
      this.f.forEach((f, i) => {
        f.hold = false;
      });
      this.save = -1;
      this.sound('down');
      this.tell('TILT. Tilda has switched the flippers off until the next ball.', 4, true);
    } else if (this.warn > 1) this.tell(this.warn > 2 ? 'Tilda: last warning.' : 'Tilda: gently, please.', 1.8);
  },
  /* ---- one frame, in small steps, however long the frame took ---- */
  frame(dt) {
    this.left = (this.left || 0) + dt;
    const n = Math.floor(this.left / this.H);
    this.left -= n * this.H;
    for (let i = 0; i < n; i++) this.step(this.H);
    this.slow(dt);
    for (const b of this.balls) this.roll(b);
    this.shown +=
      Math.sign(this.score - this.shown) *
      Math.min(Math.abs(this.score - this.shown), Math.max(10, Math.abs(this.score - this.shown) * dt * 9));
    if (this.score - this.shown < 1) this.shown = this.score;
  },
  // what doesn't need a thousand looks a second
  slow(dt) {
    if (this.pulling) this.pull = Math.min(1, this.pull + dt / 0.95);
    this.spun += this.spinV * dt;
    this.spinV *= Math.exp(-dt * 1.3);
    if (Math.abs(this.spinV) < 0.4) this.spinV = 0;
    this.joy = Math.max(0, this.joy - dt * 0.8);
    this.down.forEach((d, i) => {
      this.sunk[i] += ((d ? 1 : 0) - this.sunk[i]) * (1 - Math.exp(-dt * 16));
    });
    {
      const k = Math.floor(this.spun / Math.PI);
      if (k !== this.halves) {
        if (this.halves != null && this.spinV) {
          this.add(50);
          this.sound('tick', PINW.spin, 0.5);
        }
        this.halves = k;
      }
    }
    if (this.st !== 'play') return;
    if (this.msg && this.t - this.msg.at > this.msg.t) this.msg = null;
    if (this.runs && this.t - this.runT > 9) this.runs = 0;
    for (const b of this.balls) {
      if (b.auto && this.waiting() === b && (b.auto -= dt) <= 0) {
        b.auto = 0;
        this.fire(0.75 + Math.random() * 0.2);
      }
      this.watch(b, dt);
    }
    this.queue = this.queue.filter(q => (q.t -= dt) > 0 || (q.f(), false));
    if (!this.balls.length && !this.queue.length) this.lost();
  },
  step(h) {
    this.t += h;
    const F = PINW.flip;
    for (let i = 0; i < 2; i++) {
      const f = this.f[i],
        to = f.hold ? this.swing : 0,
        was = f.a,
        sp = f.hold ? 15.5 : 11;
      f.was = was;
      f.a = f.a < to ? Math.min(to, f.a + sp * h) : Math.max(to, f.a - sp * h);
      f.w = (f.a - was) / h;
    }
    for (const b of this.balls) {
      if (b.m === 'field') this.move(b, h);
      else if (b.m === 'ramp') this.ride(b, h);
      else if (b.m === 'cave') {
        if (this.t > b.out) this.kick(b);
      }
    }
    for (let i = 0; i < this.balls.length; i++)
      for (let j = 0; j < i; j++) {
        const a = this.balls[i],
          b = this.balls[j];
        if (a.m !== 'field' || b.m !== 'field') continue;
        const x = a.x - b.x,
          z = a.z - b.z,
          d = Math.hypot(x, z),
          R = PINW.R * 2;
        if (d >= R || d < 1e-6) continue;
        const nx = x / d,
          nz = z / d,
          k = (R - d) / 2,
          v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
        a.x += nx * k;
        a.z += nz * k;
        b.x -= nx * k;
        b.z -= nz * k;
        if (v < 0) {
          const q = v * 0.95;
          a.vx -= q * nx;
          a.vz -= q * nz;
          b.vx += q * nx;
          b.vz += q * nz;
          if (v < -4) this.sound('tick', [a.x, a.z], 0.6);
        }
      }
    this.balls = this.balls.filter(b => !b.gone);
  },
  // the ball meets something. n: which way it is pushed, deep: how far, e: how bouncy, u, w: how fast the thing itself moves there
  meet(b, nx, nz, deep, e, u = 0, w = 0) {
    b.x += nx * deep;
    b.z += nz * deep;
    const v = (b.vx - u) * nx + (b.vz - w) * nz;
    if (v >= 0) return 0;
    const k = v > -1.6 ? 1 : 1 + e;
    b.vx -= k * v * nx;
    b.vz -= k * v * nz;
    return -v;
  },
  // a wall: the nearest point on it. Answers how hard the ball came in, or -1 if they don't touch
  wall(b, x, z, u, v, r, e) {
    const R = r + PINW.R;
    if (b.x < Math.min(x, u) - R || b.x > Math.max(x, u) + R || b.z < Math.min(z, v) - R || b.z > Math.max(z, v) + R) return -1;
    const X = u - x,
      Z = v - z,
      t = clamp(((b.x - x) * X + (b.z - z) * Z) / (X * X + Z * Z)),
      dx = b.x - x - X * t,
      dz = b.z - z - Z * t,
      d = Math.hypot(dx, dz);
    if (d >= R) return -1;
    if (d < 1e-6) return this.meet(b, 0, 1, R, e);
    return this.meet(b, dx / d, dz / d, R - d, e);
  },
  // the walls within reach of each square of the field, worked out once
  near(x, z) {
    const k = Math.floor(clamp(x, -13, 12.9)) * 100 + Math.floor(clamp(z, -23, 23)),
      M = (this.map = this.map || new Map());
    let q = M.get(k);
    if (!q) {
      const X = Math.floor(clamp(x, -13, 12.9)),
        Z = Math.floor(clamp(z, -23, 23)),
        hit = w => {
          const r = w[4] + PINW.R + 0.02;
          for (let i = 0; i <= 40; i++) {
            const u = w[0] + ((w[2] - w[0]) * i) / 40,
              v = w[1] + ((w[3] - w[1]) * i) / 40,
              l = Math.hypot(w[2] - w[0], w[3] - w[1]) / 80;
            if (Math.hypot(Math.max(X - u, 0, u - X - 1), Math.max(Z - v, 0, v - Z - 1)) < r + l) return true;
          }
          return false;
        };
      M.set(k, (q = { walls: this.walls.filter(hit), sling: this.slingW.filter(hit) }));
    }
    return q;
  },
  move(b, h) {
    const R = PINW.R,
      z0 = b.z,
      x0 = b.x;
    b.vz += this.G * h;
    const drag = 1 - 0.045 * h,
      sp = Math.hypot(b.vx, b.vz),
      k = sp > this.TOP ? this.TOP / sp : drag;
    b.vx *= k;
    b.vz *= k;
    b.x += b.vx * h;
    b.z += b.vz * h;
    const [ax, az, AR] = PINW.arch;
    if (b.z < az) {
      const dx = b.x - ax,
        dz = b.z - az,
        d = Math.hypot(dx, dz);
      if (d > AR - R) {
        const v = this.meet(b, -dx / d, -dz / d, d - (AR - R), 0.25);
        if (v > 9) this.sound('wall', [b.x, b.z], v / 50);
      }
    }
    if (b.z > 16 && b.x > 10.2) {
      const y = PINW.tip + this.pull * 1.5 - R;
      if (b.z > y) {
        const v = this.meet(b, 0, -1, b.z - y, 0.22);
        if (v > 6) this.sound('wall', [b.x, b.z], v / 60);
      }
    }
    let jam = 0,
      touch = false;
    const near = this.near(b.x, b.z);
    for (const w of near.walls) {
      const v = this.wall(b, w[0], w[1], w[2], w[3], w[4], w[5]);
      if (v >= 0) jam++;
      if (v > 7) this.sound('wall', [b.x, b.z], v / 60);
    }
    for (const p of PINW.posts) this.peg(b, p[0], p[1], p[2], 0.6);
    this.peg(b, PINW.prop[0], PINW.prop[1], 0.18, 0.3);
    for (const g of PINW.gates) {
      const d = (b.x - g.a[0]) * g.n[0] + (b.z - g.a[1]) * g.n[1],
        t =
          ((b.x - g.a[0]) * (g.b[0] - g.a[0]) + (b.z - g.a[1]) * (g.b[1] - g.a[1])) /
          ((g.b[0] - g.a[0]) ** 2 + (g.b[1] - g.a[1]) ** 2);
      if (t < -0.05 || t > 1.05 || d < -0.05 || d > R || b.vx * g.n[0] + b.vz * g.n[1] > 0) continue;
      const v = this.meet(b, g.n[0], g.n[1], R - d, 0.3);
      if (v > 5) this.sound('wall', [b.x, b.z], v / 60);
    }
    if (b.z < -2 && b.z > -12)
      PINW.bumps.forEach(([x, z], i) => {
        const dx = b.x - x,
          dz = b.z - z,
          d = Math.hypot(dx, dz),
          q = PINW.bumpR + R;
        if (d >= q) return;
        const nx = dx / (d || 1),
          nz = dz / (d || 1);
        this.meet(b, nx, nz, q - d, 0.5);
        if (this.tilt) return;
        const v = b.vx * nx + b.vz * nz,
          want = 27 + Math.random() * 7;
        if (v < want) {
          b.vx += (want - v) * nx;
          b.vz += (want - v) * nz;
        }
        this.hits['b' + i] = this.t;
        this.trees++;
        this.bonus += 20;
        this.add(this.rich ? 200 : 100);
        this.sound('bump', [x, z], i);
      });
    for (const w of near.sling) {
      const v = this.wall(b, w[0], w[1], w[2], w[3], w[4], w[5]);
      if (v < 0) continue;
      if (w[6] == null || v < 5 || this.tilt) continue;
      const l = Math.hypot(w[2] - w[0], w[3] - w[1]),
        s = w[6] ? -1 : 1,
        nx = (s * Math.abs(w[3] - w[1])) / l,
        nz = -Math.abs(w[2] - w[0]) / l,
        q = b.vx * nx + b.vz * nz,
        want = 25 + Math.random() * 6;
      if (q < want) {
        b.vx += (want - q) * nx;
        b.vz += (want - q) * nz;
      }
      this.hits['s' + w[6]] = this.t;
      this.add(10);
      this.sound('sling', [b.x, b.z], 1);
    }
    if (b.x < -4.5 && b.z > -6 && b.z < 2)
      this.dropW.forEach((w, i) => {
        if (this.down[i]) return;
        const v = this.wall(b, ...w);
        if (v > 5) this.letter(i, b);
      });
    if (b.x > 8 && b.x < 10.3)
      this.stand1.forEach((w, i) => {
        const v = this.wall(b, ...w);
        if (v > 4) this.target(i, b);
      });
    if (b.z > 12.5)
      for (let i = 0; i < 2; i++)
        if (this.bat(b, i)) {
          touch = true;
          if (jam) {
            for (const w of this.walls) {
              const [x, z, u, v, r] = w;
              if (b.z > 12 && this.sunkIn(b, x, z, u, v, r) > 0.06) {
                this.f[i].a = this.f[i].was;
                this.wall(b, x, z, u, v, r, 0.1);
              }
            }
          }
        }
    b.held = touch && (this.f[0].hold || this.f[1].hold);
    this.sense(b, x0, z0);
  },
  sunkIn(b, x, z, u, v, r) {
    const X = u - x,
      Z = v - z,
      t = clamp(((b.x - x) * X + (b.z - z) * Z) / (X * X + Z * Z));
    return r + PINW.R - Math.hypot(b.x - x - X * t, b.z - z - Z * t);
  },
  peg(b, x, z, r, e) {
    const dx = b.x - x,
      dz = b.z - z,
      d = Math.hypot(dx, dz),
      R = r + PINW.R;
    if (d >= R) return;
    const v = this.meet(b, dx / (d || 1), dz / (d || 1), R - d, e);
    if (v > 7) this.sound('wall', [x, z], v / 70);
  },
  // a flipper: thick at the pivot, thin at the tip, and moving
  bat(b, i) {
    const F = PINW.flip,
      f = this.f[i],
      [px, pz] = F.at[i],
      a = F.rest - f.a,
      k = i ? -1 : 1,
      dx = k * Math.cos(a),
      dz = Math.sin(a),
      X = b.x - px,
      Z = b.z - pz,
      t = clamp((X * dx + Z * dz) / F.L),
      r = F.r1 + (F.r2 - F.r1) * t,
      ex = X - dx * F.L * t,
      ez = Z - dz * F.L * t,
      d = Math.hypot(ex, ez),
      R = r + PINW.R;
    if (d >= R || d < 1e-6) return false;
    const nx = ex / d,
      nz = ez / d,
      cx = dx * F.L * t + nx * r,
      cz = dz * F.L * t + nz * r,
      w = -f.w * k;
    const v = this.meet(b, nx, nz, R - d, Math.abs(f.w) > 1 ? 0.22 : 0.32, -w * cz, w * cx);
    if (v > 12) this.sound('bat', [b.x, b.z], Math.min(1, v / 60));
    return true;
  },
  /* ---- where the ball goes past ---- */
  sense(b, x0, z0) {
    const x = b.x,
      z = b.z,
      up = z < z0,
      over = q => z0 > q !== z > q;
    if (!isFinite(x + z + b.vx + b.vz) || Math.abs(x) > 12.4 || z < -22.4 || (z > 23 && x > 10)) return this.home(b);
    if (b.lane && x < 10) {
      b.lane = false;
      b.skill = this.t;
      if (!this.used || this.save > 0) {
        this.used = true;
        this.save = Math.max(this.save, this.t + 11);
      }
    }
    if (over(-14.4) && !up)
      PINW.lanes.forEach((q, i) => {
        if (Math.abs(x - q) < 1.1) this.gap(i, b);
      });
    if (over(-3.4) && x < -10) {
      const v = Math.abs(b.vz);
      this.spinV = Math.max(this.spinV, v * 0.9);
    }
    if (up && z < -9.6 && z0 >= -9.6 && x < -9.9) {
      this.stats.orbit++;
      this.bonus += 100;
      this.add(1000);
      this.sound('orbit', [x, z], 1);
      this.tell('Round the mountain!', 1.4);
    }
    if (z < 0.5 && z > -7 && x > 2.7 && x < 5.7) {
      b.m = 'ramp';
      b.s = this.foot;
      b.vs = Math.max(0, -b.vz);
      b.vx = 0;
      b.top = false;
      if (b.vs > 15) this.sound('slide', [x, z], b.vs / 60);
      return;
    }
    if (Math.hypot(x - PINW.cave[0], z - PINW.cave[1]) < 0.95 && Math.hypot(b.vx, b.vz) < 66) return this.den(b);
    for (const i of [0, 1])
      if (this.guard[i] && !this.tilt && b.vz > 0 && z > 15.6 && (i ? x > 8.25 && x < 10 : x < -10.2)) {
        this.guard[i] = false;
        this.stats.guard++;
        b.vz = i ? -44 : -57;
        b.vx = i ? -2 : 0;
        this.sound('spring', [x, z], 0.8);
        this.tell(i ? 'Flap’s guard threw it back. Used up now.' : 'Flip’s guard threw it back. Used up now.', 2.2);
      }
    if (z > PINW.drain && x < 10.2) {
      b.gone = true;
      this.sound('drain', [x, z], 1);
      if (this.multi && this.balls.filter(q => !q.gone).length < 2 && !this.queue.length) {
        this.multi = false;
        this.tell('One ball left. Normal service.', 2);
      }
    }
  },
  /* ---- the ski run is a train ride: the ball only knows how far along it is, and how fast ---- */
  foot: 1.05,
  ride(b, h) {
    const W = pinPath(),
      end = W[W.length - 1].s,
      i = Math.min(W.length - 2, Math.max(0, Math.floor(b.s / 0.25))),
      p = W[i],
      q = W[i + 1],
      ds = q.s - p.s || 0.25;
    b.vs += ((this.G * (q.z - p.z) - 17 * (q.h - p.h)) / ds) * h;
    b.vs *= 1 - 0.03 * h;
    b.s += b.vs * h;
    if (!b.top && b.s > 11.5) {
      b.top = true;
      this.run(b);
    }
    if (b.s < this.foot - 0.02 && b.vs < 0) {
      b.m = 'field';
      b.x = 4.2;
      b.z = 0.75;
      b.vx = (Math.random() - 0.5) * 3;
      b.vz = Math.max(4, -b.vs * 0.8);
      return;
    }
    if (b.top) b.vs = Math.max(b.vs, 5);
    if (b.s >= end) {
      b.m = 'field';
      b.x = q.x;
      b.z = q.z;
      b.vx = 0;
      b.vz = Math.min(b.vs * 0.6, 10);
      this.sound('wall', [b.x, b.z], 0.4);
      return;
    }
    const c = pinPt(b.s);
    b.x = c.x;
    b.z = c.z;
  },
  run(b) {
    this.stats.ramp++;
    this.bonus += 150;
    this.runs++;
    this.runT = this.t;
    if (b.gold) {
      this.owed = b.gold = false;
      this.got = true;
      this.stats.gold = (this.stats.gold || 0) + 1;
      this.add(25000);
      this.joy = 1;
      this.sound('roar');
      this.golden && this.golden();
      this.tell('THE GOLDEN SNOWBALL! ' + pinDots(25000 * this.mult), 4.6, true);
    } else if (this.multi) {
      this.add(10000);
      this.joy = 1;
      this.sound('win');
      this.tell('JACKPOT! ' + pinDots(10000 * this.mult), 2.4, true);
    } else {
      const n = 1500 * Math.min(8, 2 ** (this.runs - 1));
      this.add(n);
      this.sound('ramp', [b.x, b.z], this.runs);
      this.tell(
        this.runs > 1
          ? `Ski run number ${this.runs} in a row! ${pinDots(n * this.mult)}`
          : 'Ski run! Do it again while it counts double.',
        2.6,
        this.runs > 1
      );
    }
  },
  /* ---- rules ---- */
  gap(i, b) {
    this.bonus += 30;
    const first = b.skill && this.t - b.skill < 4;
    b.skill = 0;
    if (first && i === this.skill) {
      this.add(5000);
      this.sound('win');
      this.tell('Skill shot! ' + pinDots(5000 * this.mult), 2.4, true);
    } else {
      this.add(300);
      this.sound('gap', [b.x, b.z], i);
    }
    if (!this.elf[i]) {
      this.elf[i] = true;
      if (this.elf.every(Boolean)) {
        this.elf = [false, false, false];
        if (this.mult < 5) this.mult++;
        this.add(1000);
        this.sound('win');
        this.tell(`E, L, F! Everything counts times ${this.mult}.`, 2.8, true);
      }
    }
  },
  letter(i, b) {
    this.down[i] = true;
    this.stats.drops++;
    this.bonus += 50;
    this.add(500);
    this.sound('drop', [b.x, b.z], i);
    if (this.down.every(Boolean)) {
      this.add(2500);
      if (!this.caveOn) {
        this.caveOn = true;
        this.tell('S, N, O, W! Kevin is awake. Shoot the cave.', 4, true);
        this.joy = 0.6;
        this.sound('roar');
      }
      this.queue.push({ t: this.multi ? 2 : 1.2, f: () => this.raise() });
    }
  },
  // once Kevin is awake he knocks two of the letters over himself, until his golden snowball has been found
  fresh() {
    return this.awake && !this.got && !this.owed ? [true, false, true, false] : [false, false, false, false];
  },
  raise() {
    if (this.caveOn) return;
    this.down = this.fresh();
    this.sound('reset');
  },
  target(i, b) {
    if (this.t - (this.hits['t' + i] ?? -9) < 0.15) return;
    this.hits['t' + i] = this.t;
    this.bonus += 30;
    this.add(200);
    this.sound('target', [b.x, b.z], i);
    if (!this.still[i]) {
      this.still[i] = true;
      if (this.still.every(Boolean)) {
        this.still = [false, false, false];
        this.add(2000);
        const had = this.guard.every(Boolean);
        this.guard = [true, true];
        this.sound('win');
        this.tell(
          had ? 'All three targets. The guards were already on duty.' : 'All three targets. The outside lanes are guarded again.',
          2.6
        );
      }
    }
  },
  den(b) {
    b.m = 'cave';
    b.x = PINW.cave[0];
    b.z = PINW.cave[1];
    b.vx = b.vz = 0;
    b.out = this.t + 1.3;
    this.stats.cave++;
    this.bonus += 100;
    this.joy = 1;
    if (this.caveOn && !this.multi) {
      this.multi = true;
      this.stats.multi++;
      this.caveOn = false;
      this.add(5000);
      b.out = this.t + 2.2;
      b.gold = this.owed = !!this.awake;
      /* it stays golden, ball after ball, until it has been up the ski run */ if (b.gold && this.secret) this.secret.thrown();
      this.save = Math.max(this.save, this.t + 14);
      this.sound('roar');
      this.tell(
        b.gold
          ? 'KEVIN FOUND HIS GOLDEN SNOWBALL! Get it up the ski run.'
          : 'SNOWBALL FIGHT! Three balls. The ski run is the jackpot.',
        4.4,
        true
      );
      for (const d of [3.1, 4])
        this.queue.push({
          t: d,
          f: () => {
            const q = this.ball(...PINW.cave);
            q.m = 'cave';
            q.out = 0;
          }
        });
      this.queue.push({ t: 2, f: () => this.raise() });
      return;
    }
    this.sound('cave');
    const G = [
        ['Kevin gives you his lunch money.', 2000],
        ['Kevin found this down the back of the cave.', 1000],
        ['Kevin says hello. Loudly.', 1500],
        ['Kevin was asleep. He forgives you.', 500],
        ['Kevin likes your hat.', 3000]
      ],
      [s, n] = G[Math.floor(Math.random() * G.length)];
    this.add(n);
    this.tell(`${s} ${pinDots(n * this.mult)}`, 2.6);
  },
  kick(b) {
    b.m = 'field';
    b.x = PINW.cave[0];
    b.z = PINW.cave[1] + 1;
    const a = -0.42 + (Math.random() - 0.5) * 0.16,
      v = 19 + Math.random() * 3;
    b.vx = Math.sin(a) * v;
    b.vz = Math.cos(a) * v;
    b.sx = b.x;
    b.sz = b.z;
    this.sound('kick', PINW.cave, 1);
  },
  // no ball left. Was it too soon? Then it comes back
  lost() {
    if (this.save > this.t && !this.tilt) {
      this.save = -1;
      this.serve(true);
      this.tell('Too quick to count. Have it back.', 2.6, true);
      this.sound('orbit');
      return;
    }
    this.stats.lost++;
    const n = this.tilt ? 0 : this.bonus * this.mult;
    this.st = 'count';
    this.count = { n, t: 0 };
    this.f.forEach(f => {
      f.hold = false;
    });
    this.pulling = false;
    this.pull = 0;
    this.sound('down');
    this.tell(
      this.tilt
        ? 'No bonus after a tilt. Tilda has written it down.'
        : `Bonus ${pinDots(this.bonus)}${this.mult > 1 ? ` times ${this.mult}` : ''}`,
      3,
      true
    );
    this.score += n;
  },
  next() {
    this.bonus = 0;
    this.mult = 1;
    this.tilt = false;
    this.warn = 0;
    this.elf = [false, false, false];
    this.guard = [true, true];
    this.multi = false;
    this.used = false;
    this.save = -1;
    this.runs = 0;
    this.queue = [];
    this.balls = [];
    this.st = 'play';
    if (!this.caveOn) this.raise();
    if (this.extra) {
      this.extra = false;
      this.serve();
      this.tell('Same ball again. That was the extra one.', 3.4);
      return;
    }
    if (this.no >= 3) {
      this.st = 'over';
      this.msg = null;
      this.record = this.score > this.best;
      if (this.record) this.best = this.score;
      this.sound(this.record ? 'win' : 'down');
      this.done && this.done();
      return;
    }
    this.no++;
    this.serve();
    this.tell(this.no > 2 ? 'Ball 3 of 3. No pressure.' : 'Ball 2 of 3.', 3);
  },
  /* ---- never stuck. A ball that has stopped somewhere gets a push, and after three of those a lift ---- */
  watch(b, dt) {
    if (b.m !== 'field' || b.gone) {
      b.still = 0;
      return;
    }
    if ((this.inLane(b) && b.z > 17) || b.held) {
      b.still = 0;
      b.sx = b.x;
      b.sz = b.z;
      return;
    }
    if (Math.hypot(b.x - b.sx, b.z - b.sz) > 1.1) {
      b.sx = b.x;
      b.sz = b.z;
      b.still = 0;
      b.calm = (b.calm || 0) + 1;
      if (b.calm > 6) b.tries = 0;
      return;
    }
    b.still += dt;
    if (b.still < 1.6) return;
    b.still = 0;
    b.calm = 0;
    b.tries++;
    this.stats.lift++;
    if (b.tries > 3) return this.home(b);
    b.vx += (Math.random() - 0.5) * 26;
    b.vz -= 10 + b.tries * 8;
    this.sound('nudge', [b.x, b.z], 0.5);
  },
  home(b) {
    b.gone = true;
    this.balls = this.balls.filter(q => q !== b);
    this.serve(true);
    this.tell('That ball took the scenic route. Have another go.', 2.4);
  },
  // the ball rolls: turn it about the axis across its way
  roll(b) {
    const y = b.m === 'ramp' ? pinPt(b.s).y + PINW.R + 0.06 : b.m === 'cave' ? PINW.y(b.z) + PINW.R - 0.55 : PINW.y(b.z) + PINW.R;
    b.y = b.y + (y - b.y) * (b.m === 'field' ? 0.45 : 1);
    const x = b.x - (b.px ?? b.x),
      z = b.z - (b.pz ?? b.z),
      d = Math.hypot(x, z);
    b.px = b.x;
    b.pz = b.z;
    if (d < 1e-5 || d > 9) return;
    const a = d / PINW.R / 2,
      s = Math.sin(a),
      ax = (z / d) * s,
      az = (-x / d) * s,
      w = Math.cos(a),
      [X, Y, Z, U] = b.q;
    b.q = [w * X + ax * U - az * Y, w * Y + az * X - ax * Z, w * Z + ax * Y + az * U, w * U - ax * X - az * Z];
    const l = Math.hypot(...b.q) || 1;
    b.q = b.q.map(v => v / l);
  },
  // what to aim at next, in one line
  goal() {
    if (this.balls.some(b => b.gold)) return 'Golden snowball: up the ski run!';
    if (this.multi) return 'Ski run: jackpot';
    if (this.caveOn) return 'Shoot the cave';
    const n = this.down.filter(d => !d).length;
    if (this.runs) return 'Ski run again: counts double';
    return n < 4 ? `${pinSay(n, 'One letter', '# letters')} of S N O W to go` : 'Knock down S N O W';
  }
};

/* ---- what it looks like ---- */
const pinQ = new THREE.Quaternion(),
  PINHUES = { red: '#ff4a3a', pinlit: '#fff08a', pinpine: '#3df08f', white: '#ffffff', gold: '#ffc531' };
Object.assign(RUN, {
  // lamps, digits and balls live only while this set is out in play mode
  pinOut() {
    this.pinIn();
    const S = (this.pinStuff = {}),
      add = (k, t, a, c, n, o = {}) => {
        const b = (S[k] = new Batch({ key: k + t, t, a, c }, n, { uLA: 0, ...o }));
        b.o.u.uCutK = NOCUT;
        main3.add(b.o);
        return b;
      };
    add('ball', 'pinball', [], 'pinsteel', 5, { uLA: 0 });
    add('gold', 'pinball', [], 'gold', 3, { uLA: 0 });
    add('shade', 'pinshade', [], '#07303c', 5);
    for (const k in PINHUES) add('lamp' + k, 'pinglow', [], PINHUES[k], 24);
    add('arrow', 'pinlamp', ['arrow'], '#ffffff', 3);
    ['E', 'L', 'F'].forEach((k, i) => add('elf' + i, 'pinmark', [k], PINHUES.pinlit, 1));
    add('segH', 'pinseg', [1.05, 0.2], '#ff9a3d', 24);
    add('segV', 'pinseg', [0.2, 1.05], '#ff9a3d', 32);
    PIN.best = Math.max(0, +(SAVE.pin && SAVE.pin.best) || 0);
    PIN.st = 'off';
    PIN.on = false;
    PIN.balls = [];
    PIN.sunk = [0, 0, 0, 0];
    PIN.f.forEach(f => {
      f.a = 0;
      f.hold = false;
    });
    PIN.pull = PIN.joy = 0;
    this.pinEye = null;
  },
  pinIn() {
    if (PIN.on) this.pinStop(true);
    for (const k in this.pinStuff || {}) {
      main3.remove(this.pinStuff[k].o);
      this.pinStuff[k].free();
    }
    this.pinStuff = null;
    hidePieceBall(false);
  },
  pinStart() {
    if (!this.pinStuff || this.lift) return;
    this.pinBack = { p: this.p.clone(), h: this.h, yaw: this.yaw, pit: this.pit };
    this.p.set(...PINW.spot);
    this.v.set(0, 0, 0);
    this.sp = this.air = this.jumps = 0;
    this.stick = null;
    this.looks.clear();
    this.keys.clear();
    this.h = Math.PI;
    this.pickWho = false;
    this.bub = this.msg = null;
    this.pinT = new Map();
    this.pinFly = 0;
    this.pinSnd = {};
    this.cutAll(0);
    CUT.k.value.x = CUT.own.value.x = 0;
    CUT.w.value = 0;
    for (const k of ['jump', 'act', 'liftdown']) held[k] = false;
    this.away = true;
    hidePieceBall(true);
    PIN.awake = PIN.secret ? PIN.secret.awake() : !!this.pinq().awake;
    PIN.got = PIN.secret ? PIN.secret.won() || PIN.secret.scoredYet() : !!this.pinq().won;
    PIN.rich = this.spots.every((_, i) => SAVE.cogs.includes(i));
    PIN.begin();
    SND.music(false);
    SND.pinhello();
    this.pinLoop = 0;
  },
  pinStop(quiet) {
    this.away = false;
    PIN.on = false;
    PIN.st = 'off';
    PIN.balls = [];
    PIN.f.forEach(f => {
      f.hold = false;
      f.a = 0;
    });
    PIN.pull = 0;
    PIN.sunk = [0, 0, 0, 0];
    hidePieceBall(false);
    const b = this.pinBack;
    this.pinBack = null;
    this.keys.clear();
    if (this.pinT) this.pinT.clear();
    if (b) {
      this.p.set(PINW.spot[0], PINW.spot[1] + 0.02, PINW.spot[2]);
      if (this.w && !this.room(this.p.x, this.p.y, this.p.z)) this.p.copy(b.p);
      this.yaw = 0;
      this.pit = 0.34;
      this.h = Math.PI;
    }
    this.camS = null;
    this.stuck = this.hook = this.pen = null;
    this.safe.copy(this.p);
    this.tip = Math.min(this.tip, NOW - 30);
    if (!quiet) {
      SND.music(true);
      SND.tap();
    }
  },
  /* ---- one picture of the running machine ---- */
  pinDraw() {
    tapped.clear();
    const K = this.keys,
      T = this.pinT;
    if (!pts.size) T.clear();
    const side = i => [...T.values()].includes(i),
      L = side(0) || K.has('arrowleft') || K.has('a') || K.has('z'),
      R = side(1) || K.has('arrowright') || K.has('d') || K.has('/') || K.has('l');
    PIN.flip(0, L);
    PIN.flip(1, R);
    const pull = !!held.pinpull || K.has(' ') || K.has('arrowdown') || K.has('s') || K.has('enter');
    if (pull && !this.pinHeld && PIN.waiting()) {
      this.pinHeld = true;
      PIN.hold(true);
    }
    if (!pull && this.pinHeld) {
      this.pinHeld = false;
      PIN.hold(false);
    }
    if (PIN.st === 'count') {
      PIN.count.t += DT;
      PIN.slow(DT);
      PIN.t += DT;
      PIN.shown += (PIN.score - PIN.shown) * (1 - Math.exp(-DT * 5));
      if (PIN.count.t > 2.1) {
        PIN.shown = PIN.score;
        PIN.next();
      }
    } else if (PIN.st === 'over') PIN.slow(DT);
    else PIN.frame(DT);
    const u = this.o.u.uG.value;
    for (let i = 0; i < 7; i++) u[i].identity();
    u[2].copy(pivot(0.45, 1.38, 0, -0.9, 0, 0.2));
    u[1].copy(pivot(-0.45, 1.38, 0, -0.9, 0, -0.2));
    u[6].copy(u[2]);
    this.o.matrix.makeRotationY(Math.PI).setPosition(this.p.x, this.p.y, this.p.z);
    this.o.matrixWorldNeedsUpdate = true;
    this.o.visible = true;
    this.cogs.begin();
    this.cogs.end();
    const m = B.mv;
    m.wake = 1;
    m.hit = 0;
    moves(kit.u, { ...m, open: ease(this.swung), pin: PIN, hit: 0 }, B.beast && B.beastMat(true));
    B.freeDraw();
    if (this.lever)
      this.lever.u.uG.value[1].copy(
        pivot(SET.lever.at[0], SET.lever.at[1] + 1.35, SET.lever.at[2], lerp(-0.6, 0.6, ease(this.swung)), 0, 0)
      );
    this.doors.forEach(d => {
      d.o.matrix.makeRotationY((d.p.r * Math.PI) / 2).setPosition(d.p.x, d.p.y, d.p.z);
      if (d.p.g) d.o.matrix.premultiply(this.halves(this.swung)[d.p.g]);
      d.o.matrixWorldNeedsUpdate = true;
      d.o.visible = true;
    });
    this.pinShow(true);
    this.pinLook();
    if (PIN.secret) PIN.secret.look();
    const [c1, c2, au] = SET.sky;
    sky(c1, c2, au, 0.1);
    R3.render(main3, cam);
  },
  // the lamps, the score on the backbox, the balls and their shadows
  pinShow(on) {
    const S = this.pinStuff;
    if (!S) return;
    const P = PIN,
      Y = PINW.y,
      lamps = {};
    for (const k in PINHUES) lamps[k] = S['lamp' + k].begin();
    QT.identity();
    const blink = (r = 6) => Math.sin(NOW * r) > 0,
      lit = i => {
        const [x, z, t] = PINLAMPS[i],
          c = ['red', 'red', 'pinlit', 'pinlit', 'pinlit', 'pinlit', 'white', 'pinpine', 'gold', 'red', 'gold', 'red'][i];
        if (t === 'arrow') return;
        S['lamp' + c].add(x, Y(z) + 0.05, z, t === 'big' ? 1.2 : 0.52, QT, 0, 0.25);
      };
    if (on) {
      const run = P.st === 'play';
      if (P.guard[0]) lit(0);
      if (P.guard[1]) lit(1);
      if ((run && P.save > P.t && (P.save - P.t > 4 || blink(9))) || (P.extra && blink())) lit(2);
      for (let i = 0; i < 3; i++) if (P.mult > i + 1 || (P.mult > 4 && blink())) lit(3 + i);
      if (P.down.some(d => !d) && !P.caveOn && !P.multi) lit(9);
      if (P.still.some(Boolean) ? blink(4) : !P.guard.every(Boolean)) lit(10);
      if (P.t - (P.hits.b0 ?? -9) < 0.2 || P.t - (P.hits.b1 ?? -9) < 0.2 || P.t - (P.hits.b2 ?? -9) < 0.2) lit(11);
      PINW.stands.forEach(([x, z], i) => {
        if (P.still[i]) S.lamppinlit.add(x - 1.1, Y(z) + 0.05, z, 0.34, QT, 0, 0.3);
      });
      PINW.bumps.forEach(([x, z], i) => {
        const q = P.t - (P.hits['b' + i] ?? -9);
        if (q < 0.16) S.lampwhite.add(x, Y(z) + 1.84, z, 1.45, QT, 0, 0.4);
      });
      [
        [-6.9, 12.1],
        [4.9, 12.1]
      ].forEach(([x, z], i) => {
        if (P.t - (P.hits['s' + i] ?? -9) < 0.12) S.lampwhite.add(x, Y(z) + 1.36, z, 0.6, QT, 0, 0.4);
      });
    } else {
      const n = Math.floor(NOW * 5) % 12;
      for (let i = 0; i < 12; i++) if ((i + n) % 4 === 0) lit(i);
      if (this.pinHi && NOW - this.pinHi < 3) for (let i = 0; i < 12; i++) if (blink(12)) lit(i);
    }
    S.arrow.begin();
    if (on ? P.multi || P.runs : blink(3)) (!on || blink(8)) && S.arrow.add(4.2, Y(3) + 0.05, 3, 1.02, QT, 0, 0.3);
    if (on ? P.caveOn && !P.multi : !blink(3)) (!on || blink(8)) && S.arrow.add(8, Y(1) + 0.05, 1, 1.02, QT, 0, 0.3);
    if (on ? P.spinV > 2 : blink(2)) S.arrow.add(-10.9, Y(3.4) + 0.05, 3.4, 1.02, QT, 0, 0.3);
    S.arrow.end();
    for (let i = 0; i < 3; i++) {
      const b = S['elf' + i].begin(),
        skill = on && P.balls.some(q => q.lane || q.skill) && P.skill === i;
      if (on ? P.elf[i] || (skill && blink(8)) : Math.floor(NOW * 2) % 3 === i)
        S['elf' + i].add(PINW.lanes[i], Y(-14.4) + 0.05, -14.4, 1, QT, 0, 0.3);
      S['elf' + i].end();
    }
    for (const k in PINHUES) S['lamp' + k].end();
    // seven digits of seven segments, right to left
    {
      const v = Math.min(9999999, Math.round(on ? P.shown : P.best)),
        s = String(v),
        H = S.segH,
        V = S.segV;
      H.begin();
      V.begin();
      const SEG = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
      [...s].forEach((c, i) => {
        const x = 6.9 - (s.length - 1 - i) * 2.3,
          q = SEG[+c],
          z = -23.36;
        [
          [0, 0, 1.15, 1],
          [1, -0.6, 0.6],
          [2, 0.6, 0.6],
          [3, 0, 0, 1],
          [4, -0.6, -0.6],
          [5, 0.6, -0.6],
          [6, 0, -1.15, 1]
        ].forEach(([k, dx, dy, flat]) => {
          if (q[k] === '1') (flat ? H : V).add(x + dx, 11.3 + dy, z, 1, QT, 0, 0.2);
        });
      });
      H.end();
      V.end();
    }
    S.ball.begin();
    S.gold.begin();
    S.shade.begin();
    if (PIN.secret ? PIN.secret.won() : obj(SAVE.pinq).won) {
      QT.identity();
      S.gold.add(...PINTOP, 0, 0.25);
    }
    if (on)
      for (const b of P.balls) {
        pinQ.set(...b.q);
        (b.gold ? S.gold : S.ball).add(b.x, b.y, b.z, 1, pinQ, 0, b.gold ? 0.2 + 0.15 * Math.sin(NOW * 9) : 0.1);
        if (b.m === 'field') {
          QT.identity();
          S.shade.add(b.x + 0.18, Y(b.z) + 0.035, b.z + 0.12, PINW.R * 1.12, QT, 0, 0);
        }
      }
    QT.identity();
    S.ball.end();
    S.gold.end();
    S.shade.end();
  },
  // the whole table in one picture, whatever the screen: from the front and above, moved back until every corner is in
  pinLook() {
    const box = wide ? [W * 0.2, 6, W * 0.6, H - 12] : [2, 96, W - 4, H - 96 - 12],
      key = [W, H, wide].join();
    if (this.pinEye && this.pinEye.key === key) {
      this.pinAim(this.pinEye);
      return;
    }
    const el = wide ? 0.98 : 1.02,
      pt = [
        [-13.6, 6.1, 23],
        [13.6, 6.1, 23],
        [-13.2, 3.2, 23.1],
        [13.2, 3.2, 23.1],
        [11.2, 2.6, 25.4],
        [-13.6, 21.2, -25],
        [13.6, 21.2, -25],
        [-13.6, 21.2, -26.6],
        [13.6, 21.2, -26.6],
        [-13.6, 9.8, -24],
        [13.6, 9.8, -24]
      ],
      at = V3(0, 7, -1),
      E = { key, el, at, box, d: 60, dx: 0, dy: 0 };
    let lo = 20,
      hi = 260;
    for (let i = 0; i < 24; i++) {
      E.d = (lo + hi) / 2;
      E.dx = E.dy = 0;
      this.pinAim(E);
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        d = -1e9;
      for (const p of pt) {
        const q = project(...p);
        a = Math.min(a, q[0]);
        b = Math.min(b, q[1]);
        c = Math.max(c, q[0]);
        d = Math.max(d, q[1]);
      }
      if (c - a > box[2] || d - b > box[3]) lo = E.d;
      else {
        hi = E.d;
        E.fit = [a, b, c, d];
        E.best = E.d;
      }
    }
    E.d = E.best;
    E.dx = box[0] + box[2] / 2 - (E.fit[0] + E.fit[2]) / 2;
    E.dy = box[1] + box[3] / 2 - (E.fit[1] + E.fit[3]) / 2;
    this.pinEye = E;
    this.pinAim(E);
  },
  pinAim(E) {
    const j =
      this.pinShook && NOW - this.pinShook < 0.25 && !RM
        ? Math.sin((NOW - this.pinShook) * 50) * (0.25 - NOW + this.pinShook) * 26
        : 0;
    cam.clearViewOffset();
    cam.fov = 30;
    cam.aspect = W / H;
    cam.near = 5;
    cam.far = 700;
    cam.position.set(E.at.x, E.at.y + Math.sin(E.el) * E.d, E.at.z + Math.cos(E.el) * E.d);
    cam.up.set(0, 1, 0);
    cam.lookAt(E.at);
    cam.setViewOffset(W, H, -E.dx + j, -E.dy, W, H);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  },
  /* ---- words and buttons ---- */
  pinHud() {
    const P = PIN,
      over = P.st === 'over',
      x = 14;
    topRight();
    button('pinquit', over ? 'Done' : 'Stop', W - PAD() - 44 - 92, wide ? 12 : 10, 84, 44, () => this.pinStop(), { size: 19 });
    const s = pinDots(P.shown),
      msg = P.msg,
      m = msg
        ? msg.s
        : P.waiting()
          ? wide && !this.touch
            ? 'Hold Space to pull the plunger. Let go to shoot.'
            : 'Hold Launch to pull the plunger. Let go to shoot.'
          : P.goal();
    if (wide) {
      const w = Math.min(250, W * 0.2 - 6);
      plate(x, 14, w, 172, '#0b1a4a', 0.9, 12);
      mono('SCORE', x + 14, 40, 13, { c: ICE });
      text(s, x + 14, 82, 44, { w: 700, max: w - 28, c: '#ffb15e' });
      text(over ? 'Game over' : `Ball ${Math.min(3, P.no)} of 3${P.extra ? ' + 1' : ''}`, x + 14, 114, 20);
      text(`Counts times ${P.mult}`, x + 14, 138, 18, { c: P.mult > 1 ? GOLD : ICE });
      text(P.best ? `Best ${pinDots(P.best)}` : 'No best score yet', x + 14, 164, 18, { c: ICE, max: w - 28 });
      if (!over) {
        const L = wrap(m, w - 28, msg && msg.big ? 23 : 19, msg && msg.big ? 700 : 500),
          h = L.length * 25 + 22;
        plate(x, 198, w, h, msg && msg.big ? '#a92d25' : '#0b2f7e', 0.92, 10);
        L.forEach((l, i) => text(l, x + 14, 225 + i * 25, msg && msg.big ? 23 : 19, { w: msg && msg.big ? 700 : 500 }));
      }
      if (!this.touch && !over) {
        const k = [
            ['Left flipper', '← or A'],
            ['Right flipper', '→ or D'],
            ['Plunger', 'Space'],
            ['Nudge', '↑ or W'],
            ['Stop', 'Esc']
          ],
          y = H - 16 - k.length * 24;
        plate(x, y - 8, 212, k.length * 24 + 14, '#0b1a4a', 0.82, 10);
        k.forEach(([a, b], i) => {
          text(a, x + 12, y + 16 + i * 24, 17, { c: ICE });
          text(b, x + 130, y + 16 + i * 24, 17, { w: 700 });
        });
      }
    } else {
      plate(8, 8, W - 160, 48, '#0b1a4a', 0.92, 10);
      text(s, 18, 42, 32, { w: 700, max: W - 270, c: '#ffb15e' });
      text(over ? 'Game over' : `Ball ${Math.min(3, P.no)} of 3`, W - 162, 28, 15, { al: 'right', c: '#fff' });
      text(P.mult > 1 ? `times ${P.mult}` : P.best ? `best ${pinDots(P.best)}` : 'first game', W - 162, 47, 14, {
        al: 'right',
        c: P.mult > 1 ? GOLD : ICE,
        max: 96
      });
      if (!over) {
        const big = msg && msg.big,
          z = big ? 20 : 17,
          L = wrap(m, W - 40, z, big ? 700 : 500).slice(0, 2),
          h = L.length * 21 + 10;
        rect(8, 62, W - 16, h, big ? '#a92d25' : '#0b2f7e', 0.92);
        L.forEach((l, i) => text(l, W / 2, 81 + i * 21, z, { al: 'center', w: big ? 700 : 500, max: W - 30 }));
      }
    }
    if (msg) say(msg.s);
    if (over) return this.pinOver();
    const touch = this.touch || !wide,
      w8 = P.waiting(),
      round = (id, label, x, y, d, on, fn) => {
        dot(x + d / 2, y + d / 2, d / 2, on ? RED : NAVY, 0.85);
        ring(x + d / 2, y + d / 2, d / 2, '#fff', 2, 0, 6.3, 0.9);
        text(label, x + d / 2, y + d / 2 + 6, 19, { al: 'center', w: 700, max: d - 12 });
        button(id, label, x, y, d, d, fn || (() => {}), { draw: false, quiet: true });
      };
    if (w8 || this.pinHeld) {
      const d = touch ? 96 : 84,
        X = wide ? W * 0.8 + 20 : W - d - 8,
        Y = H - d - 14;
      if (!P.pulling && Math.sin(NOW * 6) > 0) ring(X + d / 2, Y + d / 2, d / 2 + 5, GOLD, 4, 0, 6.3, 0.9);
      round('pinpull', P.pulling ? 'Let go' : 'Launch', X, Y, d, P.pulling);
      if (P.pulling) ring(X + d / 2, Y + d / 2, d / 2 - 5, GOLD, 7, -Math.PI / 2, -Math.PI / 2 + P.pull * 6.283);
    }
    {
      const d = 58;
      round('pinnudge', 'Nudge', wide ? W * 0.8 + (touch ? 128 : 124) : W / 2 - d / 2, H - d - 12, d, P.t - P.warnT < 0.2, () =>
        P.nudge()
      );
    }
    // where the thumbs go, until they have been found
    if (touch && P.t < 14 && this.pinFly < 4) {
      const a = 0.5 + 0.25 * Math.sin(NOW * 4),
        Y = wide ? H * 0.62 : H - 170;
      [
        ['Left flipper', wide ? W * 0.1 : W * 0.2, 0],
        ['Right flipper', wide ? W * 0.9 : W * 0.8, 1]
      ].forEach(([t, X]) => {
        ring(X, Y, 34, '#fff', 3, 0, 6.3, a);
        text(t, X, Y + 54, 17, { al: 'center', w: 700 });
      });
    }
  },
  pinOver() {
    const P = PIN,
      w = Math.min(420, W - 24),
      x = (W - w) / 2,
      L = wrap(
        P.record
          ? 'That is the best this machine has seen. I have written it on the wall.'
          : P.score > 60000
            ? 'A proper score. The coils are still warm.'
            : P.score > 20000
              ? 'Respectable. The mountain has seen worse, and so have I.'
              : 'Short game. It happens to everybody, usually while somebody is watching.',
        w - 40,
        19
      ),
      h = 212 + L.length * 24,
      y = Math.max(70, (H - h) / 2);
    plate(x, y, w, h, '#0b2f7e', 0.96, 16);
    text(P.record ? 'New best score' : 'Game over', x + 20, y + 40, 28, { w: 700 });
    text(pinDots(P.score), x + 20, y + 92, 50, { w: 700, c: '#ffb15e', max: w - 40 });
    text(`Best ${pinDots(P.best)}`, x + 20, y + 120, 18, { c: ICE });
    L.forEach((l, i) => text(l, x + 20, y + 150 + i * 24, 19));
    const by = y + h - 72,
      bw = (w - 36) / 2;
    button(
      'pinagain',
      'Play again',
      x + 14,
      by,
      bw,
      58,
      () => {
        this.pinT.clear();
        this.keys.clear();
        PIN.begin();
        SND.pinhello();
      },
      { kind: 'red', size: 23, shine: 1 }
    );
    button('pindone', 'Done', x + 22 + bw, by, bw, 58, () => this.pinStop(), { size: 22 });
  }
});
const hidePieceBall = off => {
  if (SET.id !== 'pinball') return;
  const p = KIT.find(q => q.t === 'pinball');
  if (p && !B.loose.some(l => l.pieces.includes(p))) hidePiece(p.i, off);
};

/* ---- the machine's voice. Not more than one of a kind every twentieth of a second ---- */
PIN.sound = function (k, at, v = 1) {
  const R = RUN,
    L = (R.pinSnd = R.pinSnd || {}),
    t = Date.now();
  if (t - (L[k] || 0) < (k === 'wall' ? 70 : 45)) return;
  L[k] = t;
  const p = at && project(at[0], PINW.y(at[1]) + 1, at[1]),
    sp = (n, c, s) => p && sparks(p[0], p[1], n, c, s);
  switch (k) {
    case 'flip':
      SND.pinclack(1);
      buzz(8);
      R.pinFly = (R.pinFly || 0) + 1;
      break;
    case 'unflip':
      SND.pinclack(0);
      break;
    case 'bat':
      SND.pinthump(0.12 * v);
      break;
    case 'wall':
      SND.pintick(0.05 + 0.3 * Math.min(1, v));
      break;
    case 'tick':
      SND.pintick(0.3);
      break;
    case 'bump':
      SND.pinthump(0.34);
      SND.pinchime([60, 64, 67][v], 0.08);
      buzz(10);
      sp(8, ['#fff', RED, GOLD], 150);
      break;
    case 'sling':
      SND.pinthump(0.22);
      break;
    case 'spring':
      SND.pinspring(v);
      buzz(15);
      break;
    case 'gap':
      SND.pinchime(72 + [0, 4, 7][v], 0.09);
      break;
    case 'orbit':
      SND.pinchime(79, 0.09);
      SND.swoosh();
      break;
    case 'drop':
      SND.unclick(1.6);
      SND.pinchime([64, 67, 71, 74][v], 0.1);
      sp(10, ['#fff', GOLD], 130);
      buzz(12);
      break;
    case 'target':
      SND.pinchime([72, 76, 79][v], 0.1);
      sp(8, ['#fff', GOLD], 120);
      break;
    case 'reset':
      SND.clack(0.7, 2);
      break;
    case 'slide':
      SND.swoosh();
      break;
    case 'ramp':
      SND.pinchime(76, 0.1);
      SND.pinchime(83, 0.1, 0.1);
      buzz([10, 20, 10]);
      sp(18, ['#fff', ICE, GOLD], 200);
      break;
    case 'cave':
      SND.pinroar();
      buzz(30);
      break;
    case 'roar':
      SND.pinroar();
      SND.pinwin();
      buzz([30, 30, 80]);
      sparks(W / 2, H * 0.4, 50, ['#fff', RED, GOLD], 360);
      break;
    case 'kick':
      SND.pinthump(0.3);
      break;
    case 'win':
      SND.pinwin();
      buzz([15, 25, 15]);
      sparks(W / 2, H * 0.3, 34, ['#fff', RED, GOLD], 320);
      break;
    case 'nudge':
      SND.clack(0.6, 3);
      buzz(20);
      break;
    case 'drain':
      SND.pintick(0.3);
      break;
    case 'down':
      SND.pindown();
      break;
    case 'clack':
      SND.clack(0.4);
  }
};
PIN.keys = () => wide && !RUN.touch; // does he play with keys? Then the words are about keys
PIN.shake = () => {
  RUN.pinShook = NOW;
};
PIN.done = () => {
  const q = obj(SAVE.pin);
  SAVE.pin = { best: Math.max(+q.best || 0, PIN.best), games: (q.games | 0) + 1 };
  store();
};

/* ---- Kevin's golden snowball, the secret in this set. His lullaby on the three chimes, a visit to the top of his ski run, and then he throws it in a game.
   Kept in the set's own record as pinq: { tune, awake, won }. With the shared secrets on board, q-pinball.js sets PIN.secret and does all of this the way the other sets do ---- */
const PINTOP = [0, 22.5, -25, 2.65],
  PINTUNE = [2, 0, 1];
let pinHeard = []; // short, long, middle
Object.assign(RUN, {
  pinq() {
    return (SAVE.pinq = obj(SAVE.pinq));
  },
  pinRing(i) {
    const q = this.pinq();
    SND.pinchime([60, 64, 67][i], 0.14);
    buzz(12);
    const c = project(-3.4 + i * 1.7, 3, -21.6);
    sparks(c[0], c[1], 8, ['#fff', GOLD], 120);
    pinHeard.push(i);
    pinHeard = pinHeard.slice(-3);
    if (q.tune || pinHeard.join() !== PINTUNE.join()) {
      if (!q.tune && pinHeard.length === 3 && !this.pinSnore) {
        this.pinSnore = 1;
        this.tell('From up on the table comes a loud snore. Not that tune, then.');
      }
      return;
    }
    q.tune = 1;
    store();
    SND.pinwin();
    this.tell(
      'That is the tune! Up on the table, somebody has stopped snoring. Go and look him in the eye from the top of his ski run.'
    );
  },
  pinVisit() {
    if (PIN.secret) return;
    const q = this.pinq(),
      p = this.p;
    if (q.awake || !q.tune || this.lift || p.y < 8.6 || p.x < 2.4 || p.x > 6 || p.z < -8 || p.z > -4) {
      this.pinStare = 0;
      return;
    }
    this.pinStare = (this.pinStare || 0) + DT;
    if (this.pinStare < 0.7) return;
    q.awake = 1;
    store();
    this.pinHi = NOW;
    this.stung = NOW;
    B.mv.hit = 1;
    SND.pinroar();
    buzz([20, 20, 60]);
    this.tell(
      'Kevin is wide awake, and he has remembered where he put his golden snowball. Play pinball: S, N, O, W, then the cave.'
    );
  }
});
PIN.golden = () => {
  if (PIN.secret) {
    PIN.secret.scored();
    SND.fanfare();
    return;
  }
  const q = RUN.pinq(),
    first = !q.won;
  q.won = 1;
  store();
  SND.fanfare();
  if (first && RUN.pinWon) RUN.pinWon();
};
/* ---- play mode asks here first, while this set is on the bench ---- */
pinHook(RUN, 'solid', function (was) {
  was();
  this.pinOut();
});
{
  const was = RUN.strip;
  RUN.strip = function () {
    if (this.pinStuff) this.pinIn();
    return was.call(this);
  };
}
pinHook(RUN, 'draw', function (was) {
  if (PIN.on) return this.pinDraw();
  this.pinVisit();
  this.pinShow(false);
  if (!this.pinTold && NOW - this.t0 > 1) {
    this.pinTold = 1;
  }
  was();
});
pinHook(RUN, 'hud', function (was) {
  if (PIN.on) return this.pinHud();
  was();
  if (this.pickWho || this.lift) return;
  const w = wide ? 176 : 150;
  button('pingo', 'Play pinball', 14, wide && !this.touch ? H - 66 : H - 216, w, 50, () => this.pinStart(), {
    kind: 'red',
    size: 21,
    shine: 1
  });
});
pinHook(RUN, 'around', function (was) {
  const p = this.p;
  if (!this.lift && !PIN.on && Math.hypot(p.x - PINW.spot[0], p.z - PINW.spot[2]) < 2.7 && p.y < 3)
    return { label: 'Play', fn: () => this.pinStart() };
  if (!PIN.secret && !this.lift && !PIN.on && p.z < -17 && p.z > -23.4 && Math.abs(p.x) < 6.4 && p.y < 3.2) {
    const i = clamp(Math.round((p.x + 3.4) / 1.7), 0, 2);
    if (Math.hypot(p.x + 3.4 - i * 1.7, p.z + 21.6) < 2.6)
      return { label: ['Ring long', 'Ring middle', 'Ring short'][i], fn: () => this.pinRing(i) };
  }
  return was();
});
pinHook(RUN, 'raw', function (was, type, id, x, y, touch) {
  if (!PIN.on) return was(type, id, x, y, touch);
  if (type === 'down') {
    if (touch) this.touch = true;
    this.pinT.set(id, x < W / 2 ? 0 : 1);
  } else if (type === 'up') this.pinT.delete(id);
});
pinHook(RUN, 'key', function (was, k) {
  if (!PIN.on) return was(k);
  const l = k.toLowerCase();
  if (l === 'escape') return this.pinStop();
  if (PIN.st === 'over') {
    if (l === 'enter' || l === ' ') {
      this.keys.clear();
      PIN.begin();
      SND.pinhello();
    }
    return;
  }
  if (l === 'arrowup' || l === 'w' || l === 'n') {
    if (!this.keys.has('nudge')) PIN.nudge();
    this.keys.add('nudge');
    return;
  }
  this.touch = false;
  this.keys.add(l);
});
pinHook(RUN, 'keyUp', function (was, k) {
  if (/^(arrowup|w|n)$/i.test(k)) this.keys.delete('nudge');
  was(k);
});
pinHook(RUN, 'be', function (was, k) {
  if (PIN.on) this.pinStop(true);
  was(k);
});
pinHook(RUN, 'settle', function (was) {
  if (PIN.on && this.pinBack) this.p.set(...PINW.spot);
  was();
});
// Kevin waves. He doesn't throw anybody
pinHook(RUN, 'sting', function () {
  const b = B.beast,
    p = this.p;
  if (NOW - this.stung < 1.2) return;
  this.stung = NOW;
  this.pinHi = NOW;
  B.mv.hit = 1;
  SND.pinroar();
  buzz([20, 20, 60]);
  this.tell(SET.beast.bite);
});
pinHook(RUN, 'pinch', function (was, k) {
  if (!PIN.on) was(k);
});
