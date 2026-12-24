/* ===== the moon base in play mode: weak gravity, a rover on wheels, and glass a camera can see through ===== */
{
  const step = RUN.step,
    legs = RUN.legsDraw,
    on = RUN.legsOn,
    swing = RUN.swing,
    add = World.prototype.add;
  // the engine pulls down by 30 a second. A set with its own number gets the difference back
  RUN.step = function (dt) {
    if (SET.fall && !this.lift && !this.ride) this.v.y += (30 - SET.fall) * dt;
    const t = NOW - this.tip;
    if (this.legs && SET.beast.tip && t > 21 && t < 27) {
      this.tip = NOW - 30;
      this.tell(SET.beast.tip);
    }
    return step.call(this, dt);
  };
  // wheels roll with the ground, and the front pair turns into the bend
  RUN.legsDraw = function () {
    if (!SET.beast.wheels) return legs.call(this);
    const L = this.legs,
      b = B.beast,
      G3 = kit.u.uG.value[3],
      u = L.o.u.uG.value,
      R = SET.beast.at;
    L.roll = (L.roll || 0) + ((b.sp < 0 ? -1 : 1) * (L.ph - (L.was ?? L.ph))) / 1.15;
    L.was = L.ph;
    const d = wrapA(b.hd - (L.hd ?? b.hd)) / Math.max(DT, 0.004);
    L.hd = b.hd;
    L.bend = lerp(L.bend || 0, clamp(d * 0.4, -0.5, 0.5), 1 - Math.exp(-DT * 8));
    L.zs.forEach((z, i) =>
      [-1, 1].forEach((s, j) => {
        const x = R[0] + s * 2.1,
          y = R[1] + 1;
        u[i * 2 + j]
          .copy(G3)
          .multiply(pivot(x, y, z, 0, (i - 1) * L.bend, 0))
          .multiply(pivot(x, y, z, L.roll, 0, 0));
      })
    );
  };
  // two maps of what is in the way: one with the dome shut, one with everywhere the front can swing. Shut, the rover may use the ground in front of the dome
  RUN.legsOn = function () {
    on.call(this);
    if (!this.legs || !SET.beast.wheels) return;
    const R = bench.R,
      N = R * 4,
      H = new Float32Array(N * N).fill(-1);
    for (const h of this.w.parts) {
      const T = h.w.tri;
      for (let i = 0; i < T.length; i += 9) {
        const y = Math.max(T[i + 1], T[i + 4], T[i + 7]);
        if (y < 1.35) continue;
        const x0 = Math.max(0, Math.floor((Math.min(T[i], T[i + 3], T[i + 6]) + R) * 2)),
          x1 = Math.min(N - 1, Math.floor((Math.max(T[i], T[i + 3], T[i + 6]) + R) * 2)),
          z0 = Math.max(0, Math.floor((Math.min(T[i + 2], T[i + 5], T[i + 8]) + R) * 2)),
          z1 = Math.min(N - 1, Math.floor((Math.max(T[i + 2], T[i + 5], T[i + 8]) + R) * 2));
        for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) H[z * N + x] = Math.max(H[z * N + x], y);
      }
    }
    this.maps = { all: this.high, shut: H };
  };
  // the front never swings into the rover
  RUN.swing = function (dt) {
    const m = this.legs && SET.beast.wheels && this.maps;
    if (m) {
      this.high = this.open || this.swung ? m.all : m.shut;
      const b = B.beast;
      if (this.open && !this.swung && this.clash(b.x, b.z, b.hd)) {
        if (!(NOW - this.parked < 6)) {
          this.parked = NOW;
          this.tell('The rover is parked where the dome swings. Move it and the front will open.');
        }
        if (!this.ride && NOW > b.wait && Math.abs(b.goal[1] - 34) > 1) b.goal = [0, 34];
        return;
      }
    }
    return swing.call(this, dt);
  };
  World.prototype.add = function (p, m, flag) {
    return add.call(this, p, m, p.moonclear ? flag & ~1 : flag);
  };
}
FILL.moonbell = [[0, -0.8, 0, 2.5, 2.4, 2.5]]; // solid under the rocket: nobody walks up the engine into the hollow hull
DECOR.add('moonplot').add('mooncrop').add('moonglow'); // leaves and stems give way. Solid, they penned him in on the edge of the planter, against the glass
SND.moonhorn = () => {
  SND.reed([67, 67, 71], 0.15, 0.13);
};
SND.moonair = () => {
  SND.swoosh();
  SND.thud();
  SND.relay(3);
};
// corners too narrow for a person: solid for whoever runs around, never drawn, filled and not hollow, and only while the parts round them stand where they belong. SET.plugs: [x, y, z, w, h, d, the parts]
{
  const solid = RUN.solid,
    seal = World.prototype.seal;
  let todo = null;
  RUN.solid = function () {
    const L = B.loose.filter(l => !l.fig && !l.item).flatMap(l => l.pieces.map(p => p.t));
    todo = (SET.plugs || []).filter(q => !L.some(t => q[6].includes(t)));
    return solid.call(this);
  };
  World.prototype.seal = function () {
    const q = todo;
    todo = null;
    if (q)
      for (const [x, y, z, w, h, d] of q) {
        const g = new Geo();
        g.at();
        for (let k = 0; Math.min(w, d) - k > 0.05; k += 0.6) g.box(x, y, z, w - k, h, d - k);
        this.add(g.p, M4(), 0);
      }
    return seal.call(this);
  };
}
