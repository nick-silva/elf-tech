/* ===== 3D: one geometry builder and one shader draw everything ===== */
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => {
  k = clamp(k);
  return k * k * (3 - 2 * k);
};
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => {
  k = clamp(k) - 1;
  return 1 + 2.7 * k * k * k + 1.7 * k * k;
};
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

const NAVY = '#0a2a70',
  MID = '#1450b8',
  SKY = '#2b7be0',
  ICE = '#cfe6ff',
  RED = '#f23c30',
  GOLD = '#ffc94a';

class Geo {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.a = [];
    this.o = [];
    this.x = [];
    this.lp = [];
    this.lc = [];
    this.la = [];
    this.lo = [];
    this.lx = [];
    this.m = new THREE.Matrix4();
    this.anim = [0, 0, 0, 0];
    this.off = [0, 0, 0];
    this.grp = 0;
    this.ord = 0;
    this.col = [1, 1, 1];
    this.edge = null;
    this.noEdge = false;
  }
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    this.m.compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V3(s, s, s));
    return this;
  }
  color(h) {
    this.col = hex(COL[h] || h);
    return this;
  }
  _v(P, N) {
    const v = V3(...P).applyMatrix4(this.m),
      n = V3(...N).transformDirection(this.m);
    this.p.push(v.x, v.y, v.z);
    this.n.push(n.x, n.y, n.z);
    this.c.push(...this.col);
    this.a.push(...this.anim);
    this.o.push(...this.off);
    this.x.push(this.grp, this.ord);
  }
  line(A, B) {
    if (this.noEdge) return;
    for (const P of [A, B]) {
      const v = V3(...P).applyMatrix4(this.m);
      this.lp.push(v.x, v.y, v.z);
      this.lc.push(...(this.edge || this.col));
      this.la.push(...this.anim);
      this.lo.push(...this.off);
      this.lx.push(this.grp, this.ord);
    }
  }
  // faces: lists of vertex numbers, anticlockwise from outside; edges drawn once
  solid(V, F) {
    const seen = new Set();
    for (const f of F) {
      const [a, b, c] = f.map(i => V3(...V[i]));
      const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize().toArray();
      for (let i = 1; i < f.length - 1; i++) for (const k of [0, i, i + 1]) this._v(V[f[k]], n);
      f.forEach((i, k) => {
        const j = f[(k + 1) % f.length],
          key = Math.min(i, j) + '_' + Math.max(i, j);
        if (!seen.has(key)) {
          seen.add(key);
          this.line(V[i], V[j]);
        }
      });
    }
    return this;
  }
  box(x, y, z, w, h, d) {
    const a = x - w / 2,
      b = x + w / 2,
      c = z - d / 2,
      e = z + d / 2,
      t = y + h;
    return this.solid(
      [
        [a, y, c],
        [b, y, c],
        [b, y, e],
        [a, y, e],
        [a, t, c],
        [b, t, c],
        [b, t, e],
        [a, t, e]
      ],
      [
        [0, 1, 2, 3],
        [7, 6, 5, 4],
        [3, 2, 6, 7],
        [1, 0, 4, 5],
        [2, 1, 5, 6],
        [0, 3, 7, 4]
      ]
    );
  }
  cyl(x, y, z, r1, r2, h, seg = 12, cap = true) {
    const A = i => {
        const t = (i / seg) * Math.PI * 2;
        return [Math.cos(t), Math.sin(t)];
      },
      ny = (r1 - r2) / h;
    for (let i = 0; i < seg; i++) {
      const [c, s] = A(i),
        [C, S] = A(i + 1),
        b0 = [x + c * r1, y, z + s * r1],
        b1 = [x + C * r1, y, z + S * r1],
        t0 = [x + c * r2, y + h, z + s * r2],
        t1 = [x + C * r2, y + h, z + S * r2];
      const n0 = [c, ny, s],
        n1 = [C, ny, S];
      this._v(b0, n0);
      this._v(t0, n0);
      this._v(b1, n1);
      if (r2 > 0.001) {
        this._v(b1, n1);
        this._v(t0, n0);
        this._v(t1, n1);
        if (cap) {
          this._v([x, y + h, z], [0, 1, 0]);
          this._v(t1, [0, 1, 0]);
          this._v(t0, [0, 1, 0]);
        }
        this.line(t0, t1);
      }
      if (cap) {
        this._v([x, y, z], [0, -1, 0]);
        this._v(b0, [0, -1, 0]);
        this._v(b1, [0, -1, 0]);
      }
      this.line(b0, b1);
    }
    return this;
  }
  ball(x, y, z, r, seg = 10, sy = 1) {
    const P = (i, j) => {
      const u = (i / seg) * Math.PI * 2,
        v = (j / (seg / 2)) * Math.PI;
      return [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
    };
    const put = n => this._v([x + n[0] * r, y + n[1] * r * sy, z + n[2] * r], n);
    for (let i = 0; i < seg; i++)
      for (let j = 0; j < seg / 2; j++) {
        const a = P(i, j),
          b = P(i + 1, j),
          c = P(i + 1, j + 1),
          d = P(i, j + 1);
        [a, b, c, a, c, d].forEach(put);
      }
    return this;
  }
  studs(w, d, y, skip) {
    const e = this.edge;
    for (let i = 0; i < w; i++)
      for (let j = 0; j < d; j++) {
        const X = i - (w - 1) / 2,
          Z = j - (d - 1) / 2;
        if (!skip || !skip(X, Z)) this.stud(X, y, Z);
      }
    this.edge = e;
    return this;
  }
  stud(x, y, z) {
    const S = 8,
      r = 0.3,
      h = 0.2;
    let c = 1,
      s = 0;
    for (let i = 0; i < S; i++) {
      const t = ((i + 1) / S) * Math.PI * 2,
        C = Math.cos(t),
        Q = Math.sin(t),
        a = [x + c * r, y, z + s * r],
        b = [x + C * r, y, z + Q * r],
        d = [a[0], y + h, a[2]],
        e = [b[0], y + h, b[2]],
        n = [c, 0, s],
        m = [C, 0, Q];
      this._v(a, n);
      this._v(d, n);
      this._v(b, m);
      this._v(b, m);
      this._v(d, n);
      this._v(e, m);
      this._v([x, y + h, z], [0, 1, 0]);
      this._v(e, [0, 1, 0]);
      this._v(d, [0, 1, 0]);
      this.line(d, e);
      c = C;
      s = Q;
    }
  }
  mesh() {
    const g = new THREE.BufferGeometry(),
      f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    f('position', this.p, 3);
    f('normal', this.n, 3);
    f('aC', this.c, 3);
    f('aA', this.a, 4);
    f('aO', this.o, 3);
    f('aX', this.x, 2);
    return g;
  }
  lines() {
    const g = new THREE.BufferGeometry(),
      f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    f('position', this.lp, 3);
    f('aC', this.lc, 3);
    f('aA', this.la, 4);
    f('aO', this.lo, 3);
    f('aX', this.lx, 2);
    return g;
  }
}

const VERT_COMMON = `
attribute vec3 aC; attribute vec4 aA; attribute vec3 aO; attribute vec2 aX;
uniform float uT,uEx,uBuild; uniform mat4 uG[16];
varying vec3 vC; varying vec3 vP; varying vec2 vX; varying float vCl; varying float vIn;
vec3 anim(vec3 p){
  float k=aA.x; vCl=0.;
  if(k<.5) return p;
  if(k<1.5){ p.x+=sin(uT*aA.z+aA.y)*aA.w; return p; }                                   // slide
  if(k<2.5){ float c=min(fract(uT*aA.z+aA.y)*1.15,1.); p.y+=c*aA.w; return p; }          // gantry climbs
  if(k<3.5){ float c=min(fract(uT*aA.z+aA.y)*1.15,1.); p.y+=c*aA.w; p.x+=sin(uT*5.+aA.y*9.)*1.1; p.z+=sin(uT*1.7+aA.y*5.)*.9; return p; } // print head
  if(k<4.5){ vCl=1.2+min(fract(uT*aA.z+aA.y)*1.15,1.)*aA.w; return p; }                  // toy growing
  if(k<5.5){ p.z+=mod(aA.y+uT*aA.z,aA.w)-aA.y; return p; }                                // belt
  if(k<6.5){ p.y+=abs(sin(uT*aA.z+aA.y))*aA.w; return p; }                                // bob
  if(k<7.5){ p.z+=mod(aA.y+uT*aA.z,aA.w)-aA.y; p.y+=abs(sin(uT*7.+aA.y))*.18; return p; } // walk
  float a=uT*aA.z+aA.y,c=cos(a),s=sin(a); vec3 q=p-aO; return aO+vec3(q.x*c-q.y*s,q.x*s+q.y*c,q.z); // gear
}
#ifdef INST
attribute vec4 iP,iQ; attribute vec2 iS; varying vec2 vS;
vec3 spin(vec3 v){ return v+2.*cross(iQ.xyz,cross(iQ.xyz,v)+iQ.w*v); }
#endif
vec3 place(vec3 p){
  vIn=clamp((uBuild-aX.y)*3.,0.,1.); float e=1.-vIn; e=e*e;
  if(aA.x<.5) p+=aO*(uEx+e*2.5);
  return p;
}`;
const VERT =
  VERT_COMMON +
  `
varying vec3 vN;
void main(){ vC=aC; vX=aX; vec3 p=place(anim(position)); mat4 g=uG[int(aX.x+.5)];
  vec4 w=modelMatrix*(g*vec4(p,1.)); vec3 n0=mat3(g)*normal;
#ifdef INST
  vS=iS; w=vec4(spin(position*iP.w)+iP.xyz,1.); n0=spin(normal);
#endif
  vP=w.xyz; vN=normalize(mat3(modelMatrix)*n0);
  gl_Position=projectionMatrix*viewMatrix*w; }`;
// what stands between the camera and whoever is running around: a round window through it, or, with a wall in his back, everything on this side of him. Nothing at or under his feet, apart from the insides of what was cut there. k: on, how wide, his feet, how far in front of him it stops
const CUTS = `
uniform vec3 uCutA; uniform vec4 uCutK,uCutH; uniform float uCutW,uCutD;
void cut(vec3 P,bool in_){ if(uCutK.x<.5||(P.y<uCutK.z&&!in_)) return; vec3 e=P-cameraPosition; float t=dot(e,uCutA), l=dot(e,e); bool lens=l<1.21, mid=t>0.&&(dot(P.xz,uCutH.xy)-uCutH.z<-uCutK.w||t<uCutD-uCutK.w-1.2); if(!lens&&!mid) return; float k=0.;
  if(mid){ float y=cameraPosition.y+e.y*uCutH.w/max(dot(e.xz,uCutH.xy),.01)-uCutK.z; /* only what would hide him: a slope that ends below his feet stays whole */ k=(1.-smoothstep(uCutK.y*.8,uCutK.y*1.08,length(e-uCutA*t)*uCutD/max(t,.01)))*mix(smoothstep(-.5,.1,y),1.,max(uCutW,step(1.,uCutK.w))); }
  if(lens) k=max(k,1.-smoothstep(.5,1.1,sqrt(l)));
  if(k>.98||k>.02&&k>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))) discard; }
`;
const CUT = {
    own: { value: new THREE.Vector4(0, 2, 0, 0) },
    /* for the train he sits in */ at: { value: V3() },
    a: { value: V3(0, 0, 1) },
    h: { value: new THREE.Vector4() },
    d: { value: 1 },
    /* where he is; the way from the lens to him, the same along the ground, and how far */ k: {
      value: new THREE.Vector4(0, 2, 0, 0)
    },
    w: { value: 0 }
  },
  NOCUT = { value: new THREE.Vector4(0, 2, 0, 0) };
const FRAG = `
precision highp float;
varying vec3 vC,vP,vN; varying vec2 vX; varying float vCl,vIn;
uniform float uT,uMode,uAlpha,uClip,uFogN,uFogF,uGlow; uniform vec3 uFog,uTint,uL,uGA; uniform vec2 uHi;
#ifdef INST
varying vec2 vS;
#endif
#ifdef CUT
${CUTS}
#endif
void main(){
#ifdef CUT
  cut(vP,!gl_FrontFacing);
#endif
  float al=abs(uAlpha);
  if(vIn<.02) discard; if(vC.b>1.2){ vec2 q=mod(floor(gl_FragCoord.xy),2.); if(q.x+q.y>.5) discard; } // glass: one dot in four
  float lim=uClip; if(vCl>0.) lim=vCl;
  if(vP.y>lim) discard;
  vec3 n=normalize(vN), v=normalize(cameraPosition-vP); bool bk=!gl_FrontFacing; if(bk) n=-n;
  float d=max(dot(n,uL),0.), h=n.y*.5+.5; vec3 c;
  if(uMode<.5){
    c=vC*(.42+.30*h+.46*d);
    float s=pow(max(dot(reflect(-uL,n),v),0.),28.); c+=s*.22;
    c+=pow(1.-max(dot(n,v),0.),3.)*vec3(.10,.16,.28);
    c+=uGlow*vC*.35;
  } else if(uMode<1.5){
    c=mix(vec3(.05,.19,.50),vec3(.16,.42,.86),h*.55+d*.45);
    if(vX.y>=uHi.x&&vX.y<uHi.y) c=mix(c,vC,.92)*(.75+.35*d);
  } else c=uTint*(.75+.25*h);
  if(uMode>3.5){ if(vX.y<.5) discard; bool t=vX.y>2.5; al=t?uGA.z:vX.y>1.5?uGA.y:uGA.x; c=(t?uTint:vec3(1.))*(.75+.25*h); }
  if(lim<9000.){
    if(bk){ vec3 q=cameraPosition+(vP-cameraPosition)*((lim-cameraPosition.y)/(vP.y-cameraPosition.y));
      float g=max(step(.82,fract((q.x+q.z)*1.6)),step(.82,fract((q.x-q.z)*1.6))); c=mix(vC*.45,vC*1.05,g); }
    c=mix(c,vec3(1.,.93,.80),smoothstep(lim-.22,lim,vP.y)*.85);
  }
  if(uMode>2.5&&uMode<3.5) c=(vX.y>=uHi.x&&vX.y<uHi.y)?vC*(.62+.2*h+.35*d):mix(vC*(.62+.2*h+.35*d),vec3(1.),.62);
#ifdef CUT
  if(bk&&uCutK.x>.5) c=mix(c,vC*.6,uCutW); // a brick cut open is one plain color, not a hollow box
#endif
  float f=smoothstep(uFogN,uFogF,distance(cameraPosition,vP)); c=mix(c,uFog,f);
#ifdef INST
  c=mix(c+vC*vS.y,uFog,vS.x);
#endif
  gl_FragColor=vec4(c,al*vIn);
}`;
const LVERT =
  VERT_COMMON +
  `
void main(){ vC=aC; vX=aX; vec3 p=place(anim(position)); mat4 g=uG[int(aX.x+.5)];
  vec4 w=modelMatrix*(g*vec4(p,1.));
#ifdef INST
  vS=iS; w=vec4(spin(position*iP.w)+iP.xyz,1.);
#endif
  vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const LFRAG = `
precision highp float; varying vec3 vC,vP; varying vec2 vX; varying float vCl,vIn;
uniform float uClip,uLA,uFogN,uFogF,uLMix,uMode; uniform vec3 uLine,uFog,uGA;
#ifdef INST
varying vec2 vS;
#endif
#ifdef CUT
${CUTS}
#endif
void main(){
#ifdef CUT
  cut(vP,false);
#endif
  float la=uLA;
#ifdef INST
  la*=1.-vS.x;
#endif
  if(uMode>3.5){ if(vX.y<.5) discard; la=min(1.,(vX.y>2.5?uGA.z:vX.y>1.5?uGA.y:uGA.x)*2.6); } if(vIn<.02) discard; float lim=uClip; if(vCl>0.) lim=vCl; if(vP.y>lim) discard;
  float f=smoothstep(uFogN,uFogF,distance(cameraPosition,vP));
  gl_FragColor=vec4(mix(vC*.45,uLine,uLMix),la*(1.-f)*vIn); }`;

const LIGHT = V3(0.45, 0.8, 0.55).normalize();
function uniforms(o = {}) {
  const u = {
    uT: 0,
    uEx: 0,
    uBuild: 999,
    uClip: 9999,
    uMode: 0,
    uAlpha: 1,
    uGlow: 0,
    uFogN: 400,
    uFogF: 900,
    uLA: 0.5,
    uLMix: 0,
    uFog: V3(...hex(NAVY)),
    uTint: V3(1, 1, 1),
    uGA: V3(0.2, 0.2, 0.2),
    uL: LIGHT,
    uLine: V3(1, 1, 1),
    uHi: new THREE.Vector2(-1, -1),
    uG: Array.from({ length: 16 }, () => new THREE.Matrix4()),
    ...o
  };
  const r = {};
  for (const k in u) r[k] = { value: u[k] };
  r.uCutA = CUT.a;
  r.uCutH = CUT.h;
  r.uCutD = CUT.d;
  r.uCutK = CUT.k;
  r.uCutW = CUT.w;
  return r;
}
// a solid and its drawn edges, sharing one set of uniforms
function thing(geo, o = {}, opt = {}) {
  const u = uniforms(o),
    g = new THREE.Group();
  const D = opt.inst ? { INST: 1 } : {},
    mats = {}; // two ways to draw each thing: plain, and with the cut. The second costs a little on every pixel, so it is only used while something stands in the way
  const mat = on =>
    (mats[on] = mats[on] || [
      new THREE.ShaderMaterial({
        defines: { ...D, ...(on && { CUT: 1 }) },
        uniforms: u,
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: opt.front ? THREE.FrontSide : THREE.DoubleSide,
        transparent: !!opt.clear,
        depthWrite: !opt.clear,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1
      }),
      new THREE.ShaderMaterial({
        defines: { ...D, ...(on && { CUT: 1 }) },
        uniforms: u,
        vertexShader: LVERT,
        fragmentShader: LFRAG,
        transparent: true,
        depthWrite: false
      })
    ]);
  g.cutOn = 0;
  g.cut = on => {
    on = on ? 1 : 0;
    if (on === g.cutOn) return;
    g.cutOn = on;
    const [m, l] = mat(on);
    l.depthTest = g.lines.material.depthTest;
    g.solid.material = m;
    g.lines.material = l;
  };
  const [M, L] = mat(0);
  g.solid = new THREE.Mesh(geo.mesh ? geo.mesh() : geo[0], M);
  g.lines = new THREE.LineSegments(geo.lines ? geo.lines() : geo[1], L);
  g.solid.frustumCulled = g.lines.frustumCulled = false;
  g.add(g.solid, g.lines);
  g.u = u;
  g.free = () => {
    g.solid.geometry.dispose();
    g.lines.geometry.dispose();
    for (const k in mats) mats[k].forEach(m => m.dispose());
  };
  return g;
}

/* ---- the kit's piece shapes, each centred on its own spot with its foot at y=0 ---- */
const dark = c => c.map(v => v * 0.5);
const SIX = [
    [0, 1, 2, 3],
    [7, 6, 5, 4],
    [3, 2, 6, 7],
    [1, 0, 4, 5],
    [2, 1, 5, 6],
    [0, 3, 7, 4]
  ],
  flip = F => F.map(f => f.slice().reverse());
const T3 = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z),
  RX = a => new THREE.Matrix4().makeRotationX(a),
  RY = a => new THREE.Matrix4().makeRotationY(a),
  RZ = a => new THREE.Matrix4().makeRotationZ(a);
const inside = (g, ms, f) => {
  const k = g.m.clone();
  for (const m of ms) g.m.multiply(m);
  f();
  g.m.copy(k);
};
const SHAPE = {
  base(g, w, d) {
    g.box(0, 0, 0, w, 0.4, d);
    g.studs(w, d, 0.4);
  },
  brick(g, w, d) {
    g.box(0, 0, 0, w, 1.2, d === 2 ? 1.98 : d);
    g.studs(w, d, 1.2);
  },
  flat(g, w, d) {
    g.box(0, 0, 0, w, 0.4, d);
    g.studs(w, d, 0.4);
  },
  tile(g, w, d) {
    g.box(0, 0, 0, w, 0.4, d);
    g.edge = dark(g.col);
    const y = 0.415,
      a = w / 2 - 0.3,
      b = d / 2 - 0.3;
    g.line([-a, y, -b], [a, y, -b]);
    g.line([a, y, -b], [a, y, b]);
    g.line([a, y, b], [-a, y, b]);
    g.line([-a, y, b], [-a, y, -b]);
    if (w === d) {
      g.line([-a, y, 0], [0, y, -b]);
      g.line([0, y, -b], [a, y, 0]);
      g.line([a, y, 0], [0, y, b]);
      g.line([0, y, b], [-a, y, 0]);
    }
    g.edge = null;
  },
  slope(g, w) {
    const l = 0.28,
      a = w / 2;
    g.solid(
      [
        [-a, 0, -1],
        [a, 0, -1],
        [a, 0, 1],
        [-a, 0, 1],
        [-a, l, 1],
        [a, l, 1],
        [a, 2.4, -1],
        [-a, 2.4, -1]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 5, 4],
        [4, 5, 6, 7],
        [1, 0, 7, 6],
        [2, 1, 6, 5],
        [0, 3, 4, 7]
      ]
    );
    g.edge = dark(g.col);
    const at = k => [l + (2.4 - l) * k, 1 - 2 * k],
      e = 0.015,
      k = 0.5,
      [y, z] = at(k);
    g.line([-a, y + e, z + e], [a, y + e, z + e]);
    for (let x = -a + 1; x < a; x += 2) {
      const [Y, Z] = at(1);
      g.line([x, y + e, z + e], [x, Y + e, Z + e]);
    }
    g.edge = null;
  },
  corner(g) {
    const l = 0.28;
    g.solid(
      [
        [-1, 0, -1],
        [1, 0, -1],
        [1, 0, 1],
        [-1, 0, 1],
        [1, l, -1],
        [1, l, 1],
        [-1, l, 1],
        [-1, 2.4, -1]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 5, 6],
        [2, 1, 4, 5],
        [6, 5, 7],
        [5, 4, 7],
        [0, 3, 6, 7],
        [1, 0, 7, 4]
      ]
    );
  },
  cap(g) {
    const c = g.col;
    g.box(0, 0, 0, 4, 0.4, 4);
    g.solid(
      [
        [-1.9, 0.4, -1.9],
        [1.9, 0.4, -1.9],
        [1.9, 0.4, 1.9],
        [-1.9, 0.4, 1.9],
        [0, 3.2, 0]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 4],
        [2, 1, 4],
        [1, 0, 4],
        [0, 3, 4]
      ]
    );
    g.color('red');
    for (const [x, z] of [
      [0, 1.3],
      [0, -1.3],
      [1.3, 0],
      [-1.3, 0]
    ])
      g.ball(x, 1.35, z, 0.34, 8);
    g.col = c;
  },
  bowl(g) {
    g.cyl(0, 0, 0, 0.6, 0.3, 0.9, 10);
    g.cyl(0, 0.9, 0, 0.35, 0.95, 0.7, 10);
  },
  flame(g) {
    g.noEdge = true;
    g.cyl(0, -0.1, 0, 0.65, 0, 1.6, 8);
    g.color('#ffe27a');
    g.cyl(0.12, -0.05, 0.2, 0.36, 0, 1, 8);
    g.noEdge = false;
  },
  trunk(g, i) {
    const r = 0.75 - i * 0.1;
    g.cyl(0, 0, 0, r, r * 0.78, 0.85, 8);
    g.cyl(0.05, 0.85, 0, r * 0.95, r * 0.72, 0.85, 8);
  },
  leaves(g) {
    g.cyl(0, 0, 0, 0.6, 0.45, 0.45, 8);
    for (let i = 0; i < 7; i++)
      inside(g, [RY((i * Math.PI * 2) / 7)], () =>
        g.solid(
          [
            [0.2, 0.3, -0.25],
            [0.2, 0.3, 0.25],
            [2, 0.9, -0.7],
            [2, 0.9, 0.7],
            [3.7, -0.5, 0],
            [1.9, 0.6, 0]
          ],
          [
            [0, 1, 3, 2],
            [2, 3, 4],
            [1, 0, 5],
            [3, 1, 5],
            [0, 2, 5],
            [5, 2, 4],
            [3, 5, 4]
          ]
        )
      );
    g.color('brown').ball(0.4, -0.15, 0.35, 0.24, 6).ball(-0.4, -0.15, 0.2, 0.24, 6);
  },
  rock(g) {
    g.solid(
      [
        [-1.1, 0, -0.9],
        [0.9, 0, -1.1],
        [1.2, 0, 0.7],
        [-0.8, 0, 1.1],
        [-0.6, 1.1, -0.5],
        [0.5, 1.4, -0.5],
        [0.6, 0.9, 0.4],
        [-0.5, 0.8, 0.5]
      ],
      SIX
    );
  },
  tentpole(g) {
    for (const z of [-2, 2])
      for (const s of [-1, 1]) inside(g, [T3(s * 2, 0, z), RZ(s * 0.62)], () => g.cyl(0, 0, 0, 0.13, 0.13, 3.6, 6));
    inside(g, [T3(0, 2.85, 0), RX(Math.PI / 2)], () => g.cyl(0, -2.4, 0, 0.13, 0.13, 4.8, 6));
  },
  tent(g) {
    const c = g.col;
    for (const s of [-1, 1]) {
      const V = [
        [s * 2.25, 0.1, -2.2],
        [s * 2.25, 0.1, 2.2],
        [0, 3.15, 2.2],
        [0, 3.15, -2.2],
        [s * 2.1, 0.05, -2.2],
        [s * 2.1, 0.05, 2.2],
        [0, 2.95, 2.2],
        [0, 2.95, -2.2]
      ];
      const F = [
        [0, 1, 2, 3],
        [5, 4, 7, 6],
        [1, 5, 6, 2],
        [4, 0, 3, 7],
        [4, 5, 1, 0]
      ];
      g.solid(V, s > 0 ? flip(F) : F);
      g.color('red');
      for (const z of [-1.1, 1.1])
        g.solid(
          V.map((v, i) => [v[0] + s * 0.03, v[1] + 0.03, (i % 4 === 0 || i % 4 === 3 ? -0.25 : 0.25) + z]),
          s > 0 ? flip(F) : F
        );
      g.col = c;
    }
  },
  fire(g) {
    for (let i = 0; i < 3; i++)
      inside(g, [RY(i * 1.05), T3(0, 0.2, 0), RX(Math.PI / 2)], () => g.cyl(0, -0.8, 0, 0.18, 0.18, 1.6, 6));
    g.noEdge = true;
    g.color('glow').cyl(0, 0.25, 0, 0.5, 0, 1.3, 8);
    g.color('#ffe27a').cyl(0.08, 0.25, 0.14, 0.28, 0, 0.85, 8);
    g.noEdge = false;
  },
  crate(g) {
    g.box(0, 0, 0, 1.5, 1.3, 1.3);
    g.edge = dark(g.col);
    for (const z of [0.66, -0.66]) {
      g.line([-0.7, 0.1, z], [0.7, 1.2, z]);
      g.line([-0.7, 1.2, z], [0.7, 0.1, z]);
    }
    g.edge = null;
  },
  pond(g) {
    const c = g.col;
    g.box(0, 0, 0, 5, 0.35, 3.1);
    g.color('white');
    g.edge = [0.8, 0.95, 1];
    for (const [x, z] of [
      [-1, -0.6],
      [0.9, 0.5]
    ])
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628,
          b = a + 0.628;
        g.line([x + Math.cos(a) * 0.7, 0.37, z + Math.sin(a) * 0.4], [x + Math.cos(b) * 0.7, 0.37, z + Math.sin(b) * 0.4]);
      }
    g.edge = null;
    g.col = c;
  },
  reed(g) {
    for (const [x, z, h, t] of [
      [0, 0, 2.1, 0.06],
      [0.35, 0.2, 1.7, -0.16],
      [-0.3, 0.25, 1.8, 0.2],
      [0.1, -0.35, 1.5, -0.1]
    ])
      inside(g, [T3(x, 0, z), RZ(t)], () => {
        g.color('green').cyl(0, 0, 0, 0.09, 0.07, h, 6);
        g.color('brown').cyl(0, h, 0, 0.15, 0.13, 0.55, 6);
      });
  },
  colbase(g) {
    g.box(0, 0, 0, 1.8, 0.4, 1.8);
  },
  drum(g) {
    g.cyl(0, 0, 0, 0.62, 0.62, 1.4, 12);
    g.edge = dark(g.col);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      g.line([Math.cos(a) * 0.63, 0.1, Math.sin(a) * 0.63], [Math.cos(a) * 0.63, 1.3, Math.sin(a) * 0.63]);
    }
    g.edge = null;
  },
  capital(g) {
    g.cyl(0, 0, 0, 0.6, 1, 0.6, 12);
    g.box(0, 0.6, 0, 1.9, 0.3, 1.9);
  },
  tomb(g) {
    const c = g.col;
    g.box(0, 0, 0, 3, 0.3, 6);
    g.box(0, 0.3, 0, 2.6, 1.2, 5.6);
    g.color('blue');
    for (const z of [-2, -0.7, 0.7, 2]) for (const s of [-1, 1]) g.box(s * 1.32, 0.55, z, 0.12, 0.65, 0.8);
    g.col = c;
  },
  lid(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.6, 0.4, 5.6);
    g.color('blue');
    for (let i = 0; i < 5; i++) g.box(0, 0.4, 0.5 - i * 0.72, 1.9 - i * 0.16, 0.18, 0.36);
    g.color('red').box(0, 0.4, 2.5, 1.2, 0.16, 0.3);
    g.col = c;
  },
  mask(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.95, 0.75, 0.42, 14);
    g.color('blue').box(-0.85, 0, -0.6, 0.3, 0.3, 1.2).box(0.85, 0, -0.6, 0.3, 0.3, 1.2);
    g.color('skin2').cyl(0, 0.38, 0, 0.52, 0.42, 0.2, 14);
    g.color('black').ball(-0.18, 0.6, 0.05, 0.07, 6).ball(0.18, 0.6, 0.05, 0.07, 6);
    g.col = c;
  },
  panel(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.4, 3.6, 0.7);
    g.color('gold');
    g.box(0, 2.5, 0.36, 0.9, 0.12, 0.1)
      .box(0, 1.9, 0.36, 0.3, 1, 0.1)
      .box(-0.55, 0.7, 0.36, 0.3, 0.8, 0.1)
      .box(0.1, 0.7, 0.36, 0.3, 0.5, 0.1)
      .box(0.65, 0.7, 0.36, 0.3, 1, 0.1);
    g.color('red').box(0, 3, 0.36, 0.3, 0.3, 0.1);
    g.col = c;
  },
  seal(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.8, 3.6, 0.7);
    g.color('gold');
    g.box(0, 0.5, 0.38, 0.6, 1.3, 0.12);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) g.box(s * 0.62, 0.55 + i * 0.4, 0.38, 0.6, 0.14, 0.1);
      g.box(s * 0.7, 1.85, 0.38, 0.22, 0.6, 0.1);
      g.box(s * 0.85, 2.35, 0.38, 0.5, 0.18, 0.1);
    }
    g.box(0, 1.8, 0.38, 0.2, 0.7, 0.1);
    g.col = c;
  },
  gem(g) {
    g.cyl(0, -0.42, 0, 0.001, 0.42, 0.42, 8);
    g.cyl(0, 0, 0, 0.42, 0, 0.42, 8);
  },
  chest(g) {
    const c = g.col;
    g.box(0, 0, 0, 2, 0.9, 1.3);
    inside(g, [T3(0, 0.9, 0)], () => {
      g.color('gold').box(0, 0, 0, 1.7, 0.22, 1);
      for (const [x, z] of [
        [-0.5, 0.1],
        [0, -0.2],
        [0.45, 0.2],
        [0.1, 0.25]
      ])
        g.ball(x, 0.25, z, 0.24, 6);
      g.color('red').ball(-0.2, 0.35, 0, 0.2, 6);
      g.col = c;
      g.solid(
        [
          [-1, 0.1, -0.65],
          [1, 0.1, -0.65],
          [1, 0.95, -1.1],
          [-1, 0.95, -1.1],
          [-1, 0.2, -0.8],
          [1, 0.2, -0.8]
        ],
        [
          [0, 1, 2, 3],
          [1, 0, 3, 2]
        ]
      );
    });
    g.col = c;
  },
  pile(g) {
    for (const [x, y, z, r] of [
      [0, 0.1, 0, 0.5],
      [-0.5, 0.05, 0.3, 0.35],
      [0.5, 0.05, 0.25, 0.38],
      [0.1, 0.05, -0.5, 0.36],
      [0, 0.5, 0.05, 0.3]
    ])
      g.cyl(x, y, z, r, r * 0.9, 0.28, 8);
  },
  jar(g) {
    const c = g.col;
    g.cyl(0, 0, 0, 0.4, 0.7, 0.7, 10);
    g.cyl(0, 0.7, 0, 0.7, 0.42, 0.7, 10);
    g.color('black').cyl(0, 0.66, 0, 0.72, 0.72, 0.14, 10);
    g.color('gold').cyl(0, 1.4, 0, 0.5, 0.3, 0.3, 10).ball(0, 1.8, 0, 0.2, 6);
    g.col = c;
  },
  post(g) {
    const c = g.col;
    g.box(0, 0, 0, 1, 2.4, 1.8);
    g.color('blue');
    for (let i = 0; i < 3; i++) g.box(0, 0.35 + i * 0.7, 0.9, 0.6, 0.4, 0.1);
    g.col = c;
  },
  door(g) {
    const c = g.col;
    g.box(0, 0, 0, 2.96, 2.36, 0.6);
    g.color('gold').box(0, 0.3, 0.3, 2.4, 0.18, 0.1).box(0, 1.9, 0.3, 2.4, 0.18, 0.1).ball(0, 1.2, 0.32, 0.36, 10);
    g.col = c;
  },
  sun(g) {
    inside(g, [T3(0, 1, 0), RX(Math.PI / 2)], () => {
      g.cyl(0, 0, 0, 0.95, 0.9, 0.4, 18);
      g.color('gold').cyl(0, 0.4, 0, 0.6, 0.55, 0.12, 18);
    });
  },
  feather(g, s, i) {
    const h = 1.5 - i * 0.3;
    const F = SIX;
    g.solid(
      [
        [-0.72, 0.3 + i * 0.12, 0],
        [0.72, 0.3 + i * 0.12, 0],
        [0.72, 0.3 + i * 0.12, 0.3],
        [-0.72, 0.3 + i * 0.12, 0.3],
        [-0.72, 0.3 + i * 0.12 + h, 0],
        [0.72, 0.3 + i * 0.12 + h, 0],
        [0.72, 0.3 + i * 0.12 + h, 0.3],
        [-0.72, 0.3 + i * 0.12 + h, 0.3]
      ],
      F
    );
    g.edge = dark(g.col);
    for (const x of [-0.36, 0, 0.36]) g.line([x, 0.35 + i * 0.12, 0.315], [x, 0.25 + i * 0.12 + h, 0.315]);
    g.edge = null;
  },
  pole(g) {
    g.cyl(0, 0, 0, 0.2, 0.16, 8.4, 8);
    const c = g.col;
    g.color('gold').ball(0, 8.5, 0, 0.3, 8);
    g.col = c;
  },
  flag(g) {
    const c = g.col;
    g.box(0, 2.9, 0.2, 1.5, 0.16, 0.16);
    g.solid(
      [
        [-0.65, 0.4, 0.16],
        [0.65, 0.4, 0.16],
        [0.65, 0.4, 0.24],
        [-0.65, 0.4, 0.24],
        [-0.65, 2.9, 0.16],
        [0.65, 2.9, 0.16],
        [0.65, 2.9, 0.24],
        [-0.65, 2.9, 0.24]
      ],
      SIX
    );
    g.color('gold').box(0, 1.3, 0.24, 0.5, 0.9, 0.06);
    g.col = c;
  },
  plinth(g) {
    g.box(0, 0, 0, 2, 1.2, 2);
  },
  shaft(g, i) {
    const a = 0.82 - i * 0.1,
      b = a - 0.1,
      c = g.col;
    g.solid(
      [
        [-a, 0, -a],
        [a, 0, -a],
        [a, 0, a],
        [-a, 0, a],
        [-b, 2.2, -b],
        [b, 2.2, -b],
        [b, 2.2, b],
        [-b, 2.2, b]
      ],
      SIX
    );
    g.color('blue')
      .box(0, 0.4, a - 0.06, 0.7 - i * 0.1, 0.4, 0.08)
      .box(0, 1.3, b + 0.01, 0.4, 0.5, 0.06);
    g.col = c;
  },
  tip(g) {
    g.solid(
      [
        [-0.55, 0, -0.55],
        [0.55, 0, -0.55],
        [0.55, 0, 0.55],
        [-0.55, 0, 0.55],
        [0, 1.3, 0]
      ],
      [
        [0, 1, 2, 3],
        [3, 2, 4],
        [2, 1, 4],
        [1, 0, 4],
        [0, 3, 4]
      ]
    );
  },
  cat(g) {
    const c = g.col;
    g.solid(
      [
        [-0.6, 0, -0.9],
        [0.6, 0, -0.9],
        [0.6, 0, 0.5],
        [-0.6, 0, 0.5],
        [-0.4, 1.8, -0.1],
        [0.4, 1.8, -0.1],
        [0.4, 1.8, 0.6],
        [-0.4, 1.8, 0.6]
      ],
      SIX
    );
    g.box(-0.32, 0, 0.7, 0.34, 0.28, 0.6).box(0.32, 0, 0.7, 0.34, 0.28, 0.6);
    g.color('gold').cyl(0, 1.5, 0.25, 0.52, 0.46, 0.2, 12);
    g.col = c;
  },
  cathead(g) {
    const c = g.col;
    g.ball(0, 0.45, 0, 0.56, 12);
    for (const s of [-1, 1]) g.cyl(s * 0.33, 0.75, -0.05, 0.2, 0.02, 0.6, 6);
    g.box(0, 0.22, 0.45, 0.34, 0.24, 0.25);
    g.color('gold').ball(-0.22, 0.55, 0.48, 0.1, 6).ball(0.22, 0.55, 0.48, 0.1, 6);
    g.col = c;
  },
  belly(g, w) {
    const a = w / 2;
    g.solid(
      [
        [-a * 0.85, 0, -1.4],
        [a * 0.85, 0, -1.4],
        [a * 0.85, 0, 1.4],
        [-a * 0.85, 0, 1.4],
        [-a, 0.9, -1.4],
        [a, 0.9, -1.4],
        [a, 0.9, 1.4],
        [-a, 0.9, 1.4]
      ],
      SIX
    );
  },
  shell(g, w) {
    const a = w / 2;
    g.solid(
      [
        [-a, 0, -0.98],
        [a, 0, -0.98],
        [a, 0, 0.9],
        [-a, 0, 0.9],
        [-a * 0.55, 1.15, -0.98],
        [a * 0.55, 1.15, -0.98],
        [a * 0.55, 0.85, 0.8],
        [-a * 0.55, 0.85, 0.8]
      ],
      SIX
    );
    const c = g.col;
    g.color('black').box(0, 1.0, -0.1, 0.4, 0.2, 1.2);
    g.col = c;
  },
  thigh(g, q) {
    g.solid(
      [
        [0, 0, -0.3],
        [q * 2.5, 0.75, -0.24],
        [q * 2.5, 0.75, 0.24],
        [0, 0, 0.3],
        [0, 0.6, -0.3],
        [q * 2.5, 1.25, -0.24],
        [q * 2.5, 1.25, 0.24],
        [0, 0.6, 0.3]
      ],
      q > 0 ? SIX : flip(SIX)
    );
    g.ball(q * 2.45, 1, 0, 0.34, 8);
  },
  shin(g, q) {
    const c = g.col;
    g.solid(
      [
        [q * 0.95, 0.3, -0.12],
        [q * 1.25, 0.3, -0.12],
        [q * 1.25, 0.3, 0.12],
        [q * 0.95, 0.3, 0.12],
        [q * -0.05, 2.8, -0.24],
        [q * 0.4, 2.95, -0.24],
        [q * 0.4, 2.95, 0.24],
        [q * -0.05, 2.8, 0.24]
      ],
      q > 0 ? SIX : flip(SIX)
    );
    g.color('gold').cyl(q * 1.12, 0, 0, 0.28, 0.16, 0.42, 8);
    g.col = c;
  },
  head(g) {
    g.solid(
      [
        [-1.7, 0, -0.9],
        [1.7, 0, -0.9],
        [1.25, 0, 1.1],
        [-1.25, 0, 1.1],
        [-1.4, 1.2, -0.9],
        [1.4, 1.2, -0.9],
        [0.95, 0.85, 1.1],
        [-0.95, 0.85, 1.1]
      ],
      SIX
    );
  },
  eye(g) {
    const c = g.col;
    g.color('black').cyl(0, -0.3, 0, 0.42, 0.4, 0.3, 10);
    g.col = c;
    g.ball(0, 0.12, 0, 0.38, 10);
  },
  jaw(g, s) {
    g.solid(
      [
        [-0.25, 0, 0],
        [0.25, 0, 0],
        [-s * 0.3 + 0.1, 0.05, 1.3],
        [-s * 0.3 - 0.1, 0.05, 1.3],
        [-0.22, 0.55, 0],
        [0.22, 0.55, 0],
        [-s * 0.3 + 0.08, 0.35, 1.3],
        [-s * 0.3 - 0.08, 0.35, 1.3]
      ],
      flip(SIX)
    );
  },
  armu(g, q) {
    g.ball(0, 0.4, 0, 0.55, 8);
    g.solid(
      [
        [0, 0.1, -0.4],
        [q * 2.6, 0.1, 0.8],
        [q * 2.6, 0.1, 1.7],
        [0, 0.1, 0.5],
        [0, 0.75, -0.4],
        [q * 2.6, 0.75, 0.8],
        [q * 2.6, 0.75, 1.7],
        [0, 0.75, 0.5]
      ],
      q > 0 ? SIX : flip(SIX)
    );
  },
  arml(g, q) {
    g.ball(0, 0.4, 0, 0.62, 10);
    g.solid(
      [
        [-0.45, 0.05, 0.2],
        [0.45, 0.05, 0.2],
        [0.6, 0, 2.3],
        [-0.6, 0, 2.3],
        [-0.4, 0.8, 0.2],
        [0.4, 0.8, 0.2],
        [0.55, 0.9, 2.3],
        [-0.55, 0.9, 2.3]
      ],
      SIX
    );
  },
  palm(g) {
    const c = g.col;
    g.solid(
      [
        [-0.7, 0, -0.6],
        [0.7, 0, -0.6],
        [1.15, 0, 0.7],
        [-1.15, 0, 0.7],
        [-0.6, 1, -0.6],
        [0.6, 1, -0.6],
        [1, 1.15, 0.7],
        [-1, 1.15, 0.7]
      ],
      SIX
    );
    g.color('red').cyl(0, 1, 0.1, 0.32, 0.28, 0.2, 10);
    g.col = c;
  },
  claw(g, s, big) {
    const L = big ? 2.9 : 2.2,
      w = big ? 0.55 : 0.42,
      t = big ? -s * 0.55 : s * 0.35;
    g.solid(
      [
        [-w, 0.1, 0],
        [w, 0.1, 0],
        [t + 0.16, 0.15, L],
        [t - 0.16, 0.15, L],
        [-w, 0.95, 0],
        [w, 0.95, 0],
        [t + 0.12, 0.6, L],
        [t - 0.12, 0.6, L]
      ],
      flip(SIX).map(f => f)
    );
    for (let i = 0; i < 2; i++) {
      const z = 0.8 + i * 0.7,
        k = z / L;
      g.ball(t * k + (big ? -s : s) * (w * (1 - k) + 0.1), 0.45, z, 0.16, 6);
    }
  },
  link(g, k, i) {
    inside(g, [RX([-0.12, 0.04, 0.25, 0.6, 0.95, 1.3][i])], () => {
      g.cyl(0, 0, 0, 0.62 * k, 0.92 * k, 0.62, 12);
      g.cyl(0, 0.62, 0, 0.92 * k, 0.6 * k, 0.62, 12);
    });
  },
  bulb(g) {
    g.ball(0, 0.2, 0, 0.78, 12);
  },
  sting(g) {
    inside(g, [RX(2.1)], () => g.cyl(0, 0, 0, 0.46, 0, 2.2, 10));
  },
  // the little people: our own bell-shaped folk, not anybody's figure. L and R are the arm groups when they can be posed
  figbody(g, who, L = 0, R = 0, LB = 0, RB = 0) {
    const c = g.col,
      G = g.grp,
      m = g.m.clone(),
      boots =
        { pip: 'dark', dot: 'brown', quill: 'dark', rivet: 'grey', mummy: 'white', king: 'gold', jack: 'gold' }[who] ||
        FOLK[who].boots;
    g.color(boots);
    if (LB) {
      g.grp = LB;
      g.box(-0.32, 0, 0.1, 0.5, 0.3, 0.85).cyl(-0.32, 0.2, 0, 0.17, 0.17, 0.5, 8);
      g.grp = RB;
      g.box(0.32, 0, 0.1, 0.5, 0.3, 0.85).cyl(0.32, 0.2, 0, 0.17, 0.17, 0.5, 8);
      g.grp = G;
    } else g.box(-0.32, 0, 0.1, 0.5, 0.3, 0.85).box(0.32, 0, 0.1, 0.5, 0.3, 0.85);
    g.col = c;
    g.cyl(0, 0.3, 0, 0.74, 0.42, 1.3, 14);
    const belt = (h, k) => {
      g.color(h).cyl(0, 0.8, 0, 0.63, 0.6, 0.2, 14);
      g.color(k).box(0, 0.78, 0.55, 0.3, 0.24, 0.14);
    };
    if (who === 'pip') {
      g.color('white').cyl(0, 0.3, 0, 0.79, 0.77, 0.16, 14);
      belt('dark', 'gold');
    }
    if (who === 'dot') {
      belt('brown', 'gold');
      g.color('gold').box(0.45, 0.4, 0.5, 0.4, 0.4, 0.2);
    }
    if (who === 'quill') {
      g.color('white').cyl(0, 1.12, 0.06, 0.52, 0.46, 0.45, 12);
      g.color('red').box(0, 1.2, 0.5, 0.34, 0.16, 0.1);
      belt('dark', 'gold');
    }
    if (who === 'rivet') {
      g.color('blue').cyl(0, 0.3, 0, 0.76, 0.56, 0.7, 14).box(0, 0.95, 0.42, 0.6, 0.5, 0.16);
      g.color('gold').ball(-0.22, 1.38, 0.5, 0.07, 6).ball(0.22, 1.38, 0.5, 0.07, 6);
    }
    if (who === 'mummy') {
      g.edge = [0.55, 0.6, 0.7];
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * 6.283,
          b = ((k + 1) / 14) * 6.283;
        for (let i = 0; i < 3; i++) {
          const q = t => {
            const y = 0.55 + i * 0.36 + Math.sin(t) * 0.1,
              r = 0.745 - ((y - 0.3) / 1.3) * 0.32;
            return [Math.cos(t) * r, y, Math.sin(t) * r];
          };
          g.line(q(a), q(b));
        }
      }
      g.edge = null;
    }
    if (who === 'king') {
      g.color('gold').cyl(0, 1.1, 0, 0.64, 0.5, 0.45, 14);
      g.color('red').ball(0, 1.05, 0.52, 0.14, 6);
      g.color('gold').box(0, 0.3, 0.56, 0.34, 0.7, 0.2);
    }
    if (who === 'jack') {
      g.color('gold').cyl(0, 1.2, 0, 0.6, 0.5, 0.34, 14);
      g.color('white').cyl(0, 0.3, 0, 0.78, 0.66, 0.5, 14);
      belt('gold', 'red');
    }
    if (FOLK[who] && FOLK[who].body) {
      FOLK[who].body(g, belt);
      g.col = c;
    }
    const hand =
      { mummy: 'white', dot: 'skin2', king: 'skin2', jack: 'skin2', rivet: 'grey' }[who] || (FOLK[who] || {}).hand || 'skin';
    for (const s of [-1, 1]) {
      if (L) g.grp = s < 0 ? L : R;
      g.m
        .copy(m)
        .multiply(T3(s * 0.45, 1.38, 0))
        .multiply(RZ(-s * 2.55));
      g.col = c;
      g.cyl(0, 0, 0, 0.2, 0.16, 0.75, 8);
      g.color(hand).ball(0, 0.86, 0, 0.19, 8);
    }
    g.m.copy(m);
    g.grp = G;
    g.col = c;
  },
  fighead(g, who) {
    const c = g.col;
    g.ball(0, 0.5, 0, 0.58, 14);
    g.color('black');
    if (who === 'mummy') {
      g.color('#c9d2de').box(0, 0.66, 0.3, 1.0, 0.1, 0.66).box(0, 0.24, 0.3, 0.9, 0.1, 0.62);
      g.color('black').box(0, 0.42, 0.42, 0.72, 0.19, 0.36);
      g.color('glow').ball(-0.18, 0.52, 0.6, 0.08, 6).ball(0.18, 0.52, 0.6, 0.08, 6);
      g.col = c;
      return;
    }
    g.ball(-0.2, 0.56, 0.5, 0.085, 6).ball(0.2, 0.56, 0.5, 0.085, 6);
    g.color(who === 'jack' ? 'dark' : 'red').box(0, 0.27, 0.5, 0.22, 0.05, 0.08);
    g.col = c;
    if (FOLK[who] && FOLK[who].head) {
      FOLK[who].head(g);
      g.col = c;
    }
    if (['pip', 'dot', 'quill', 'rivet'].includes(who) || (FOLK[who] || {}).ears)
      for (const s of [-1, 1])
        g.solid(
          [
            [s * 0.5, 0.42, -0.1],
            [s * 0.5, 0.7, 0],
            [s * 0.5, 0.42, 0.1],
            [s * 1.0, 0.85, 0]
          ],
          s < 0
            ? [
                [0, 2, 1],
                [0, 1, 3],
                [1, 2, 3],
                [2, 0, 3]
              ]
            : flip([
                [0, 2, 1],
                [0, 1, 3],
                [1, 2, 3],
                [2, 0, 3]
              ])
        );
    if (who === 'quill') {
      g.color('white').cyl(0, -0.42, 0.3, 0.1, 0.4, 0.7, 10).ball(-0.14, 0.36, 0.54, 0.13, 6).ball(0.14, 0.36, 0.54, 0.13, 6);
      g.color('gold').box(-0.2, 0.5, 0.57, 0.28, 0.05, 0.05).box(0.2, 0.5, 0.57, 0.28, 0.05, 0.05);
    }
    if (who === 'rivet') g.color('dark').box(0.2, 0.3, 0.5, 0.16, 0.1, 0.06);
    if (who === 'dot')
      g.color('dark')
        .ball(0, 0.62, -0.16, 0.6, 12)
        .cyl(-0.55, -0.25, -0.1, 0.12, 0.2, 0.7, 8)
        .cyl(0.55, -0.25, -0.1, 0.12, 0.2, 0.7, 8);
    if (who === 'king') g.color('dark').box(0, 0.72, 0.48, 0.6, 0.06, 0.1);
    g.col = c;
  },
  hat(g, who) {
    const c = g.col;
    if (FOLK[who]) {
      FOLK[who].hat(g);
      g.col = c;
      return;
    }
    if (who === 'pip') {
      g.color('white').cyl(0, 0.78, 0, 0.64, 0.6, 0.24, 14);
      g.col = c;
      g.cyl(0, 1.0, 0, 0.55, 0.08, 1.3, 14);
      g.color('gold').ball(0, 2.35, 0, 0.19, 8);
    }
    if (who === 'dot') {
      g.cyl(0, 0.78, 0, 1.05, 1, 0.1, 16);
      g.cyl(0, 0.88, 0, 0.64, 0.4, 0.45, 14);
      g.color('red').cyl(0, 0.88, 0, 0.67, 0.63, 0.13, 14);
    }
    if (who === 'quill') {
      g.cyl(0, 0.74, 0.05, 0.86, 0.8, 0.12, 16);
      g.ball(0, 0.84, 0, 0.62, 14, 0.8);
      g.color('brown').cyl(0, 0.86, 0, 0.66, 0.64, 0.12, 14);
    }
    if (who === 'rivet') {
      g.cyl(0, 0.72, 0, 0.64, 0.6, 0.3, 14);
      g.ball(0, 1, 0, 0.58, 14, 0.6);
      g.color('dark').box(0, 0.72, 0.1, 1.3, 0.14, 1.05);
      g.color('teal');
      for (const s of [-1, 1])
        inside(g, [T3(s * 0.24, 0.92, 0.5), RX(1.35)], () => {
          g.color('gold').cyl(0, 0, 0, 0.23, 0.21, 0.2, 10);
          g.color('teal').cyl(0, 0.2, 0, 0.15, 0.13, 0.05, 10);
        });
    }
    if (who === 'mummy') {
      g.cyl(0, 0.8, 0, 0.62, 0.62, 0.3, 14);
      g.box(0, 0.78, 0.5, 0.8, 0.08, 0.5);
      g.color('gold').box(0, 0.88, 0.6, 0.2, 0.2, 0.06);
    }
    if (who === 'king') {
      g.cyl(0, 0.74, 0, 0.65, 0.61, 0.3, 14);
      g.color('blue');
      for (const s of [-1, 1]) g.box(s * 0.6, -0.15, -0.05, 0.22, 1.15, 0.7);
      g.box(0, -0.1, -0.52, 1.25, 1.15, 0.2);
      g.cyl(0, 1.02, 0, 0.61, 0.36, 0.32, 14);
      g.color('red').ball(0, 0.95, 0.62, 0.14, 6);
      g.color('gold').cyl(0, 1.02, 0.58, 0.07, 0.02, 0.5, 6);
    }
    if (who === 'jack') {
      g.ball(0, 0.6, -0.04, 0.68, 14, 0.9);
      g.solid(
        [
          [-0.26, 0.2, 0.5],
          [0.26, 0.2, 0.5],
          [0.16, 0.24, 1.25],
          [-0.16, 0.24, 1.25],
          [-0.26, 0.62, 0.5],
          [0.26, 0.62, 0.5],
          [0.14, 0.46, 1.25],
          [-0.14, 0.46, 1.25]
        ],
        flip(SIX)
      );
      for (const s of [-1, 1]) {
        g.color('black').cyl(s * 0.32, 1.05, -0.05, 0.22, 0.02, 0.95, 6);
        g.color('gold').ball(s * 0.27, 0.78, 0.56, 0.1, 6);
      }
      g.color('gold').cyl(0, 0.02, 0, 0.66, 0.62, 0.16, 14);
    }
    g.col = c;
  },
  gear(g, who) {
    const c = g.col,
      X = 0.93,
      Y = 0.68;
    if (FOLK[who]) {
      FOLK[who].gear(g, X, Y);
      g.col = c;
      return;
    } // in the right hand
    if (who === 'pip') {
      g.color('dark')
        .cyl(X, Y - 0.75, 0.1, 0.22, 0.22, 0.1, 8)
        .cyl(X, Y - 0.15, 0.1, 0.24, 0.08, 0.2, 8);
      g.color('#ffe27a').cyl(X, Y - 0.65, 0.1, 0.18, 0.18, 0.5, 8);
      g.color('gold').cyl(X, Y + 0.05, 0.1, 0.05, 0.05, 0.2, 6);
    }
    if (who === 'dot')
      inside(g, [T3(X, Y, 0.25), RX(Math.PI / 2)], () => {
        g.color('white').cyl(0, -0.55, 0, 0.17, 0.17, 1.1, 8);
        g.color('red').cyl(0, -0.1, 0, 0.19, 0.19, 0.2, 8);
      });
    if (who === 'quill') {
      g.color('red').box(X, Y - 0.2, 0.3, 0.2, 0.8, 0.62);
      g.color('white').box(X + 0.04, Y - 0.15, 0.34, 0.14, 0.7, 0.6);
    }
    if (who === 'rivet') {
      g.color('grey')
        .box(X, Y - 0.3, 0.1, 0.2, 1.3, 0.14)
        .box(X - 0.18, Y + 1, 0.1, 0.14, 0.42, 0.14)
        .box(X + 0.18, Y + 1, 0.1, 0.14, 0.42, 0.14)
        .box(X, Y + 0.9, 0.1, 0.5, 0.18, 0.14);
    }
    if (who === 'mummy') {
      inside(g, [T3(X, Y - 0.3, 0.15), RX(Math.PI / 2)], () => g.color('gold').cyl(0, -0.05, 0, 0.3, 0.3, 0.1, 12));
      g.color('grey')
        .box(X - 0.12, Y - 1, 0.15, 0.12, 0.6, 0.06)
        .box(X + 0.12, Y - 0.9, 0.15, 0.12, 0.5, 0.06)
        .box(X + 0.2, Y - 0.9, 0.15, 0.14, 0.1, 0.06);
    }
    if (who === 'king') {
      g.color('gold').cyl(X, 0.05, 0.1, 0.08, 0.08, 2.3, 8);
      g.color('blue');
      for (const y of [0.5, 1.2, 1.9]) g.cyl(X, y, 0.1, 0.1, 0.1, 0.16, 8);
      g.color('gold')
        .box(X - 0.2, 2.3, 0.1, 0.5, 0.14, 0.14)
        .box(X - 0.42, 2, 0.1, 0.14, 0.36, 0.14);
    }
    if (who === 'jack') {
      g.color('brown').cyl(X, 0, 0.1, 0.07, 0.07, 2.9, 8);
      g.color('gold').cyl(X, 2.9, 0.1, 0.22, 0, 0.7, 4);
      g.color('red').cyl(X, 2.6, 0.1, 0.13, 0.13, 0.2, 8);
    }
    g.col = c;
  }
};
const TURN = { brick: 2, flat: 2, base: 2, slope: 4, corner: 4, chest: 4 }; // the rest look the same from every side, or have one way round
let SET, FIGS, BAGS, KIT, STEPS, PIECES, WHOLE; // the set on the bench. useSet swaps all of them together
const okTurn = (p, r) => (((r - p.r) % p.turn) + p.turn) % p.turn === 0;

function drawPiece(g, p, ...x) {
  g.color(p.c);
  g.edge = null;
  g.noEdge = false;
  SHAPE[p.t](g, ...p.a, ...x);
}
const LOCAL = {}; // one drawing per kind of piece, with its foot at 0 and no turn
function local(p) {
  let L = LOCAL[p.key];
  if (L) return L;
  const g = new Geo();
  g.at();
  drawPiece(g, p);
  L = LOCAL[p.key] = { g };
  const b = (L.box = new THREE.Box3());
  for (let i = 0; i < g.p.length; i += 3) b.expandByPoint(V3(g.p[i], g.p[i + 1], g.p[i + 2]));
  return L;
}
const arr = (a, n) => new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n);
function pieceThing(p, o, opt) {
  const L = local(p);
  return thing([L.g.mesh(), L.g.lines()], o, opt);
}
// the whole kit in one mesh, pieces in building order. "How much is built" is one number, uBuild
const wholeKit = () => {
  const ends = [[0, 0]];
  let nv = 0,
    nl = 0;
  for (const p of KIT) {
    const g = local(p).g;
    nv += g.p.length / 3;
    nl += g.lp.length / 3;
    ends.push([nv, nl]);
  }
  const make = (n, pos, col, nor) => {
    const P = new Float32Array(n * 3),
      N = nor && new Float32Array(n * 3),
      C = new Float32Array(n * 3),
      A = new Float32Array(n * 4),
      O = new Float32Array(n * 3),
      X = new Float32Array(n * 2);
    let k = 0;
    for (const p of KIT) {
      const g = local(p).g,
        a = (p.r * Math.PI) / 2,
        c = Math.round(Math.cos(a)),
        s = Math.round(Math.sin(a)),
        o = SET.fly(p),
        m = g[pos].length / 3;
      for (let i = 0; i < m; i++, k++) {
        const x = g[pos][i * 3],
          y = g[pos][i * 3 + 1],
          z = g[pos][i * 3 + 2];
        P[k * 3] = x * c + z * s + p.x;
        P[k * 3 + 1] = y + p.y;
        P[k * 3 + 2] = z * c - x * s + p.z;
        if (nor) {
          const u = g.n[i * 3],
            w = g.n[i * 3 + 2];
          N[k * 3] = u * c + w * s;
          N[k * 3 + 1] = g.n[i * 3 + 1];
          N[k * 3 + 2] = w * c - u * s;
        }
        C.set(g[col].slice(i * 3, i * 3 + 3), k * 3);
        O.set(o, k * 3);
        X[k * 2] = p.g;
        X[k * 2 + 1] = p.i;
      }
    }
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', arr(P, 3));
    if (nor) b.setAttribute('normal', arr(N, 3));
    b.setAttribute('aC', arr(C, 3));
    b.setAttribute('aA', arr(A, 4));
    b.setAttribute('aO', arr(O, 3));
    b.setAttribute('aX', arr(X, 2));
    return b;
  };
  return { geo: [make(nv, 'p', 'c', true), make(nl, 'lp', 'lc')], ends };
};
// n pieces built. Fractions are pieces in flight
const KITS = [];
const ownOrd = t => {
  for (const m of [t.solid, t.lines]) {
    const g = m.geometry,
      n = new THREE.BufferGeometry();
    for (const k in g.attributes) n.setAttribute(k, k === 'aX' ? g.attributes[k].clone() : g.attributes[k]);
    m.geometry = n;
  }
};
const kitThing = (o, opt = {}) => {
  const t = thing(WHOLE.geo, o, opt);
  if (opt.own) ownOrd(t);
  t.own = opt.own;
  t.built = n => {
    t.u.uBuild.value = n - 0.5;
  };
  KITS.push(t);
  return t;
};
const ORDER = () => Object.keys(SETS),
  onSet = [],
  beforeSet = [];
const setParts = id => {
  const s = SETS[id];
  if (!s.made) {
    s.made = s.bags();
    s.count = s.made.reduce((n, b) => n + b.steps.reduce((m, q) => m + q.parts.length, 0), 0);
    s.steps = s.made.reduce((n, b) => n + b.steps.length, 0);
  }
  return s;
};
function useSet(id) {
  if (!SETS[id]) id = ORDER()[0];
  if (SET && SET.id === id) return;
  beforeSet.forEach(f => f());
  for (const k in LOCAL) delete LOCAL[k];
  SET = setParts(id);
  FIGS = SET.figs;
  BAGS = SET.made;
  KIT = [];
  STEPS = [];
  BAGS.forEach((b, bi) =>
    b.steps.forEach((s, si) => {
      const from = KIT.length;
      s.parts.forEach(([t, a, c, x, y, z, r, g]) =>
        KIT.push({
          t,
          a,
          c,
          x,
          y,
          z,
          r: r || 0,
          g: g || 0,
          bag: bi,
          step: STEPS.length,
          turn: t === 'flat' && a[0] === a[1] ? 1 : TURN[t] || 1,
          key: t + a.join('x') + c,
          i: KIT.length
        })
      );
      STEPS.push({ bag: bi, n: si, of: b.steps.length, say: s.say, from, to: KIT.length });
    })
  );
  PIECES = KIT.length;
  const old = WHOLE;
  WHOLE = wholeKit();
  for (const t of KITS) {
    const was = [t.solid.geometry, t.lines.geometry];
    t.solid.geometry = WHOLE.geo[0];
    t.lines.geometry = WHOLE.geo[1];
    if (t.own) {
      ownOrd(t);
      was.forEach(g => g.dispose());
    }
  }
  if (old) old.geo.forEach(g => g.dispose());
  onSet.forEach(f => f());
}

// many copies of one piece in a single draw: used for everything lying on the mat
class Batch {
  constructor(p, n, o) {
    const L = local(p),
      P = (this.P = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)),
      Q = (this.Q = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4)),
      S = (this.S = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2));
    for (const a of [P, Q, S]) a.setUsage(THREE.DynamicDrawUsage);
    const inst = g => {
      const b = new THREE.InstancedBufferGeometry();
      for (const k in g.attributes) b.setAttribute(k, g.attributes[k]);
      b.setAttribute('iP', P);
      b.setAttribute('iQ', Q);
      b.setAttribute('iS', S);
      b.instanceCount = n;
      return b;
    };
    L.m = L.m || [L.g.mesh(), L.g.lines()];
    this.o = thing(L.m.map(inst), o, { inst: true });
    this.n = 0;
  }
  begin() {
    this.n = 0;
  }
  add(x, y, z, k, q, dim, glow) {
    const i = this.n++;
    this.P.setXYZW(i, x, y, z, k);
    this.Q.setXYZW(i, q.x, q.y, q.z, q.w);
    this.S.setXY(i, dim, glow);
  }
  end() {
    this.o.visible = this.n > 0;
    this.o.solid.geometry.instanceCount = this.o.lines.geometry.instanceCount = this.n;
    this.P.needsUpdate = this.Q.needsUpdate = this.S.needsUpdate = true;
  }
  free() {
    this.o.free();
  }
}
