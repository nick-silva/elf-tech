/* ===== what stands around a set. Without an area of its own a set stands on Juniper's workbench, as it always did =====
   AREA[set id] = {
     floor(L)           the ground: L.land(...) or L.g with any shape. Everything here stays put
     things(L)          what stands on it: L.put(x, z, g => ...) for each thing, drawn round 0,0 with its foot at the ground
     sky, fog           [top, bottom, northern lights, grid] and the color far away
     bench: { sky, mat, shadow } the same for building: [top, bottom, grid], the mat the bag is tipped out on, the shadow under the set
     cogs, clues        eight cogs out here, in the same order for good (saves count them), and how to get at the hard ones
     hills: true        there is ground higher than the bench that the creature may walk on } */
const AREA = {};
const AREAS = {
  id: null,
  home: bench.g,
  o: null,
  low: [],
  get a() {
    return AREA[SET.id] || null;
  },
  // swaps the ground under everybody's feet for the one that belongs to this set
  load() {
    if (this.id === SET.id) return;
    this.id = SET.id;
    const a = this.a,
      g = a ? this.build(a) : this.home;
    if (bench.g === g) return;
    bench.g = g;
    bench.hills = !!(a && a.hills);
    if (this.o) {
      main3.remove(this.o);
      this.o.free();
      this.o = null;
    }
  },
  floor() {
    this.load();
    const a = this.a;
    if (!this.o)
      this.o = thing(bench.g, {
        uLA: (a && a.lines) || 0.55,
        uFog: V3(...hex((a && a.fog) || '#1450b8')),
        uFogN: 70,
        uFogF: 170
      });
    this.pose(null);
    return this.o;
  },
  cogs() {
    return (this.a && this.a.cogs) || BENCHCOGS;
  },
  clues() {
    return this.a ? this.a.clues || {} : BENCHCLUES;
  },
  sky() {
    return (this.a && this.a.sky) || SET.sky || ['#0a2a70', '#1450b8', 0.7];
  },
  // how far up the picture the edge of the world is, so that the color of the evening sits on it
  horizon() {
    if (!this.a) return -9;
    const d = cam.getWorldDirection(PV),
      f = Math.hypot(d.x, d.z) || 0.01,
      e = -d.y / f,
      t = Math.tan((cam.fov * Math.PI) / 360);
    return clamp(0.5 + e / t / 2, -0.6, 1.6);
  },
  mat() {
    return (this.a && this.a.bench && this.a.bench.mat) || '#b4cff2';
  },
  /* ---- while he builds, the same place is laid out under the set. Whatever would stand between him and the model lies down until he has turned past it ---- */
  SECT: 12,
  sector(x, z) {
    const m = SET.view.mid;
    return 1 + (((Math.round((Math.atan2(x - m[0], z - m[2]) / 6.2832) * 12) % 12) + 12) % 12);
  },
  pose(az) {
    const o = this.o;
    if (!o) return;
    const G = o.u.uG.value;
    for (let i = 1; i <= 12; i++) {
      let k = 1;
      if (az != null) {
        const c = Math.cos(((i - 1) / 12) * 6.2832 - az),
          to = c > 0.12 ? 0 : 1,
          was = this.low[i] ?? to;
        k = this.low[i] = RM ? to : clamp(was + clamp(to - was, -DT * 2.6, DT * 2.6));
        k = ease(k);
      }
      if (k > 0.999) G[i].identity();
      else if (k < 0.02) G[i].makeScale(0, 0, 0);
      else G[i].makeScale(1, k, 1);
    }
  },
  on() {
    const a = this.a;
    if (a) main3.add(this.floor());
    this.low = [];
    this.tint();
  },
  off() {
    if (this.o) main3.remove(this.o);
  },
  tint() {
    const s = shadow.material.uniforms.c,
      c = this.a && this.a.bench && this.a.bench.shadow;
    s.value.set(...(c || [0.02, 0.08, 0.26]));
  },
  behind(az, dist, fin) {
    const a = this.a,
      b = (a && a.bench) || {};
    if (a && this.o) {
      this.pose(az);
      const u = this.o.u;
      u.uFogN.value = dist * 1.05;
      u.uFogF.value = dist * 2.3;
      u.uFog.value.set(...hex(b.fog || a.fog));
    }
    const [c1, c2, grid] = b.sky || ['#0f3f9e', '#2b7be0', 0.35];
    sky(c1, c2, fin, grid);
  },
  front() {
    const a = this.a;
    this.pose(null);
    if (a && this.o) {
      const u = this.o.u;
      u.uFogN.value = a.near || 70;
      u.uFogF.value = a.far || 170;
      u.uFog.value.set(...hex(a.fog));
    }
  },
  /* ---- the kit for laying out a place ---- */
  build(a) {
    const g = new Geo(),
      R = bench.R,
      A = this;
    g.at();
    g.noEdge = false;
    let H = () => -0.1;
    const L = {
      g,
      R,
      h: (x, z) => H(x, z),
      // rolling ground: hills are given by height(x, z), color(x, z, height, slope). Flat where height gives 0. The rim is a wooden tray, so there is always a proper edge to fall off
      land(height, color, o = {}) {
        const n = o.n || 28,
          s = (R * 2) / n,
          P = [];
        for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) P.push(height(-R + i * s, -R + j * s) - 0.1);
        const at = (i, j) => [-R + i * s, P[i * (n + 1) + j], -R + j * s];
        H = (x, z) => {
          const u = clamp((x + R) / s, 0, n - 0.001),
            v = clamp((z + R) / s, 0, n - 0.001),
            i = Math.floor(u),
            j = Math.floor(v),
            p = u - i,
            q = v - j,
            y = (a, b) => P[(i + a) * (n + 1) + j + b];
          return (i + j) % 2
            ? p + q < 1
              ? y(0, 0) + (y(1, 0) - y(0, 0)) * p + (y(0, 1) - y(0, 0)) * q
              : y(1, 1) + (y(0, 1) - y(1, 1)) * (1 - p) + (y(1, 0) - y(1, 1)) * (1 - q)
            : p > q
              ? y(0, 0) + (y(1, 0) - y(0, 0)) * p + (y(1, 1) - y(1, 0)) * q
              : y(0, 0) + (y(1, 1) - y(0, 1)) * p + (y(0, 1) - y(0, 0)) * q;
        };
        const e = g.noEdge;
        g.noEdge = true;
        const tri = (a, b, c) => {
          const m = V3(...b)
              .sub(V3(...a))
              .cross(V3(...c).sub(V3(...a)))
              .normalize()
              .toArray(),
            x = (a[0] + b[0] + c[0]) / 3,
            z = (a[2] + b[2] + c[2]) / 3;
          g.color(color(x, z, (a[1] + b[1] + c[1]) / 3 + 0.1, 1 - m[1]));
          g._v(a, m);
          g._v(b, m);
          g._v(c, m);
        };
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            const a = at(i, j),
              b = at(i + 1, j),
              c = at(i + 1, j + 1),
              d = at(i, j + 1);
            if ((i + j) % 2) {
              tri(a, d, b);
              tri(b, d, c);
            } else {
              tri(a, c, b);
              tri(a, d, c);
            }
          }
        g.noEdge = e;
        g.color(o.tray || '#8a5a33').box(0, -4.6, 0, R * 2 + 1.6, 4.3, R * 2 + 1.6);
        for (const k of [-1, 1])
          g.box(k * (R + 0.1), -0.4, 0, 1.4, o.rim ?? 1.9, R * 2 + 1.6).box(
            0,
            -0.4,
            k * (R + 0.1),
            R * 2 + 1.6,
            o.rim ?? 1.9,
            1.4
          );
        return L;
      },
      // one thing out here. It lies down by itself when it would be in the way while building
      put(x, z, f, o = {}) {
        g.grp = A.sector(x, z);
        g.at(x, o.y ?? H(x, z), z, o.r || 0);
        f(g);
        g.at();
        g.grp = 0;
        g.edge = null;
        g.noEdge = false;
        return L;
      }
    };
    a.floor(L);
    a.things && a.things(L);
    g.at();
    return g;
  }
};
{
  const on = B.enter,
    off = B.leave;
  B.enter = function (a) {
    const r = on.call(this, a);
    AREAS.on();
    return r;
  };
  B.leave = function () {
    AREAS.off();
    return off.call(this);
  };
}
