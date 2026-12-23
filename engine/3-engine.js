/* ===== 3D: one geometry builder and one shader draw everything ===== */
const RM = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => { k = clamp(k); return k * k * (3 - 2 * k); };
const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => { k = clamp(k) - 1; return 1 + 2.7 * k * k * k + 1.7 * k * k; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

const NAVY = '#0a2a70', MID = '#1450b8', SKY = '#2b7be0', ICE = '#cfe6ff', RED = '#f23c30', GOLD = '#ffc94a';

class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.a = []; this.o = []; this.x = [];
    this.lp = []; this.lc = []; this.la = []; this.lo = []; this.lx = [];
    this.m = new THREE.Matrix4(); this.anim = [0, 0, 0, 0]; this.off = [0, 0, 0]; this.grp = 0; this.ord = 0; this.col = [1, 1, 1]; this.edge = null; this.noEdge = false; }
  at(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    this.m.compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V3(s, s, s)); return this; }
  color(h) { this.col = hex(COL[h] || h); return this; }
  _v(P, N) { const v = V3(...P).applyMatrix4(this.m), n = V3(...N).transformDirection(this.m);
    this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(...this.col); this.a.push(...this.anim); this.o.push(...this.off); this.x.push(this.grp, this.ord); }
  line(A, B) { if (this.noEdge) return; for (const P of [A, B]) { const v = V3(...P).applyMatrix4(this.m);
    this.lp.push(v.x, v.y, v.z); this.lc.push(...(this.edge || this.col)); this.la.push(...this.anim); this.lo.push(...this.off); this.lx.push(this.grp, this.ord); } }
  // faces: lists of vertex numbers, anticlockwise from outside; edges drawn once
  solid(V, F) { const seen = new Set();
    for (const f of F) { const [a, b, c] = f.map(i => V3(...V[i])); const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize().toArray();
      for (let i = 1; i < f.length - 1; i++) for (const k of [0, i, i + 1]) this._v(V[f[k]], n);
      f.forEach((i, k) => { const j = f[(k + 1) % f.length], key = Math.min(i, j) + '_' + Math.max(i, j); if (!seen.has(key)) { seen.add(key); this.line(V[i], V[j]); } }); }
    return this; }
  box(x, y, z, w, h, d) { const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h;
    return this.solid([[a, y, c], [b, y, c], [b, y, e], [a, y, e], [a, t, c], [b, t, c], [b, t, e], [a, t, e]],
      [[0, 1, 2, 3], [7, 6, 5, 4], [3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4]]); }
  cyl(x, y, z, r1, r2, h, seg = 12, cap = true) { const A = i => { const t = i / seg * Math.PI * 2; return [Math.cos(t), Math.sin(t)]; }, ny = (r1 - r2) / h;
    for (let i = 0; i < seg; i++) { const [c, s] = A(i), [C, S] = A(i + 1), b0 = [x + c * r1, y, z + s * r1], b1 = [x + C * r1, y, z + S * r1], t0 = [x + c * r2, y + h, z + s * r2], t1 = [x + C * r2, y + h, z + S * r2];
      const n0 = [c, ny, s], n1 = [C, ny, S];
      this._v(b0, n0); this._v(t0, n0); this._v(b1, n1);
      if (r2 > .001) { this._v(b1, n1); this._v(t0, n0); this._v(t1, n1); if (cap) { this._v([x, y + h, z], [0, 1, 0]); this._v(t1, [0, 1, 0]); this._v(t0, [0, 1, 0]); } this.line(t0, t1); }
      if (cap) { this._v([x, y, z], [0, -1, 0]); this._v(b0, [0, -1, 0]); this._v(b1, [0, -1, 0]); }
      this.line(b0, b1); }
    return this; }
  ball(x, y, z, r, seg = 10, sy = 1) { const P = (i, j) => { const u = i / seg * Math.PI * 2, v = j / (seg / 2) * Math.PI; return [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)]; };
    const put = n => this._v([x + n[0] * r, y + n[1] * r * sy, z + n[2] * r], n);
    for (let i = 0; i < seg; i++) for (let j = 0; j < seg / 2; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); [a, b, c, a, c, d].forEach(put); }
    return this; }
  studs(w, d, y, skip) { const e = this.edge; for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { const X = i - (w - 1) / 2, Z = j - (d - 1) / 2; if (!skip || !skip(X, Z)) this.stud(X, y, Z); } this.edge = e; return this; }
  stud(x, y, z) { const S = 8, r = .3, h = .2; let c = 1, s = 0; for (let i = 0; i < S; i++) { const t = (i + 1) / S * Math.PI * 2, C = Math.cos(t), Q = Math.sin(t), a = [x + c * r, y, z + s * r], b = [x + C * r, y, z + Q * r], d = [a[0], y + h, a[2]], e = [b[0], y + h, b[2]], n = [c, 0, s], m = [C, 0, Q]; this._v(a, n); this._v(d, n); this._v(b, m); this._v(b, m); this._v(d, n); this._v(e, m); this._v([x, y + h, z], [0, 1, 0]); this._v(e, [0, 1, 0]); this._v(d, [0, 1, 0]); this.line(d, e); c = C; s = Q; } }
  mesh() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    f('position', this.p, 3); f('normal', this.n, 3); f('aC', this.c, 3); f('aA', this.a, 4); f('aO', this.o, 3); f('aX', this.x, 2); return g; }
  lines() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n));
    f('position', this.lp, 3); f('aC', this.lc, 3); f('aA', this.la, 4); f('aO', this.lo, 3); f('aX', this.lx, 2); return g; }
}

const VERT_COMMON = `
attribute vec3 aC; attribute vec4 aA; attribute vec3 aO; attribute vec2 aX;
uniform float uT,uEx,uBuild; uniform mat4 uG[8];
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
const VERT = VERT_COMMON + `
varying vec3 vN;
void main(){ vC=aC; vX=aX; vec3 p=place(anim(position)); mat4 g=uG[int(aX.x+.5)];
  vec4 w=modelMatrix*(g*vec4(p,1.)); vec3 n0=mat3(g)*normal;
#ifdef INST
  vS=iS; w=vec4(spin(position*iP.w)+iP.xyz,1.); n0=spin(normal);
#endif
  vP=w.xyz; vN=normalize(mat3(modelMatrix)*n0);
  gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = `
precision highp float;
varying vec3 vC,vP,vN; varying vec2 vX; varying float vCl,vIn;
uniform float uT,uMode,uAlpha,uClip,uFogN,uFogF,uGlow; uniform vec3 uFog,uTint,uL,uGA; uniform vec2 uHi;
#ifdef INST
varying vec2 vS;
#endif
void main(){ float al=abs(uAlpha);
  if(vIn<.02) discard;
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
  float f=smoothstep(uFogN,uFogF,distance(cameraPosition,vP)); c=mix(c,uFog,f);
#ifdef INST
  c=mix(c+vC*vS.y,uFog,vS.x);
#endif
  gl_FragColor=vec4(c,al*vIn);
}`;
const LVERT = VERT_COMMON + `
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
void main(){ float la=uLA;
#ifdef INST
  la*=1.-vS.x;
#endif
  if(uMode>3.5){ if(vX.y<.5) discard; la=min(1.,(vX.y>2.5?uGA.z:vX.y>1.5?uGA.y:uGA.x)*2.6); } if(vIn<.02) discard; float lim=uClip; if(vCl>0.) lim=vCl; if(vP.y>lim) discard;
  float f=smoothstep(uFogN,uFogF,distance(cameraPosition,vP));
  gl_FragColor=vec4(mix(vC*.45,uLine,uLMix),la*(1.-f)*vIn); }`;

const LIGHT = V3(.45, .8, .55).normalize();
function uniforms(o = {}) {
  const u = { uT: 0, uEx: 0, uBuild: 999, uClip: 9999, uMode: 0, uAlpha: 1, uGlow: 0, uFogN: 400, uFogF: 900, uLA: .5, uLMix: 0,
    uFog: V3(...hex(NAVY)), uTint: V3(1, 1, 1), uGA: V3(.2, .2, .2), uL: LIGHT, uLine: V3(1, 1, 1), uHi: new THREE.Vector2(-1, -1), uG: Array.from({ length: 8 }, () => new THREE.Matrix4()), ...o };
  const r = {}; for (const k in u) r[k] = { value: u[k] }; return r;
}
// a solid and its drawn edges, sharing one set of uniforms
function thing(geo, o = {}, opt = {}) {
  const u = uniforms(o), g = new THREE.Group();
  const D = opt.inst ? { INST: 1 } : {}; const M = new THREE.ShaderMaterial({ defines: D, uniforms: u, vertexShader: VERT, fragmentShader: FRAG, side: opt.front ? THREE.FrontSide : THREE.DoubleSide, transparent: !!opt.clear, depthWrite: !opt.clear,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const L = new THREE.ShaderMaterial({ defines: { ...D }, uniforms: u, vertexShader: LVERT, fragmentShader: LFRAG, transparent: true, depthWrite: false });
  g.solid = new THREE.Mesh(geo.mesh ? geo.mesh() : geo[0], M); g.lines = new THREE.LineSegments(geo.lines ? geo.lines() : geo[1], L);
  g.solid.frustumCulled = g.lines.frustumCulled = false; g.add(g.solid, g.lines); g.u = u;
  g.free = () => { g.solid.geometry.dispose(); g.lines.geometry.dispose(); M.dispose(); L.dispose(); };
  return g;
}

/* ---- the kit's piece shapes, each centred on its own spot with its foot at y=0 ---- */
const dark = c => c.map(v => v * .5);
const SIX = [[0, 1, 2, 3], [7, 6, 5, 4], [3, 2, 6, 7], [1, 0, 4, 5], [2, 1, 5, 6], [0, 3, 7, 4]], flip = F => F.map(f => f.slice().reverse());
const T3 = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z), RX = a => new THREE.Matrix4().makeRotationX(a), RY = a => new THREE.Matrix4().makeRotationY(a), RZ = a => new THREE.Matrix4().makeRotationZ(a);
const inside = (g, ms, f) => { const k = g.m.clone(); for (const m of ms) g.m.multiply(m); f(); g.m.copy(k); };
const SHAPE = {
  base(g, w, d) { g.box(0, 0, 0, w, .4, d); g.studs(w, d, .4); },
  brick(g, w, d) { g.box(0, 0, 0, w, 1.2, d === 2 ? 1.98 : d); g.studs(w, d, 1.2); },
  flat(g, w, d) { g.box(0, 0, 0, w, .4, d); g.studs(w, d, .4); },
  tile(g, w, d) { g.box(0, 0, 0, w, .4, d); g.edge = dark(g.col); const y = .415, a = w / 2 - .3, b = d / 2 - .3; g.line([-a, y, -b], [a, y, -b]); g.line([a, y, -b], [a, y, b]); g.line([a, y, b], [-a, y, b]); g.line([-a, y, b], [-a, y, -b]); if (w === d) { g.line([-a, y, 0], [0, y, -b]); g.line([0, y, -b], [a, y, 0]); g.line([a, y, 0], [0, y, b]); g.line([0, y, b], [-a, y, 0]); } g.edge = null; },
  slope(g, w) { const l = .28, a = w / 2; g.solid([[-a, 0, -1], [a, 0, -1], [a, 0, 1], [-a, 0, 1], [-a, l, 1], [a, l, 1], [a, 2.4, -1], [-a, 2.4, -1]], [[0, 1, 2, 3], [3, 2, 5, 4], [4, 5, 6, 7], [1, 0, 7, 6], [2, 1, 6, 5], [0, 3, 4, 7]]);
    g.edge = dark(g.col); const at = k => [l + (2.4 - l) * k, 1 - 2 * k], e = .015, k = .5, [y, z] = at(k); g.line([-a, y + e, z + e], [a, y + e, z + e]); for (let x = -a + 1; x < a; x += 2) { const [Y, Z] = at(1); g.line([x, y + e, z + e], [x, Y + e, Z + e]); } g.edge = null; },
  corner(g) { const l = .28; g.solid([[-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1], [1, l, -1], [1, l, 1], [-1, l, 1], [-1, 2.4, -1]], [[0, 1, 2, 3], [3, 2, 5, 6], [2, 1, 4, 5], [6, 5, 7], [5, 4, 7], [0, 3, 6, 7], [1, 0, 7, 4]]); },
  cap(g) { const c = g.col; g.box(0, 0, 0, 4, .4, 4); g.solid([[-1.9, .4, -1.9], [1.9, .4, -1.9], [1.9, .4, 1.9], [-1.9, .4, 1.9], [0, 3.2, 0]], [[0, 1, 2, 3], [3, 2, 4], [2, 1, 4], [1, 0, 4], [0, 3, 4]]); g.color('red'); for (const [x, z] of [[0, 1.3], [0, -1.3], [1.3, 0], [-1.3, 0]]) g.ball(x, 1.35, z, .34, 8); g.col = c; },
  bowl(g) { g.cyl(0, 0, 0, .6, .3, .9, 10); g.cyl(0, .9, 0, .35, .95, .7, 10); },
  flame(g) { g.noEdge = true; g.cyl(0, -.1, 0, .65, 0, 1.6, 8); g.color('#ffe27a'); g.cyl(.12, -.05, .2, .36, 0, 1, 8); g.noEdge = false; },
  trunk(g, i) { const r = .75 - i * .1; g.cyl(0, 0, 0, r, r * .78, .85, 8); g.cyl(.05, .85, 0, r * .95, r * .72, .85, 8); },
  leaves(g) { g.cyl(0, 0, 0, .6, .45, .45, 8); for (let i = 0; i < 7; i++) inside(g, [RY(i * Math.PI * 2 / 7)], () => g.solid([[.2, .3, -.25], [.2, .3, .25], [2, .9, -.7], [2, .9, .7], [3.7, -.5, 0], [1.9, .6, 0]], [[0, 1, 3, 2], [2, 3, 4], [1, 0, 5], [3, 1, 5], [0, 2, 5], [5, 2, 4], [3, 5, 4]])); g.color('brown').ball(.4, -.15, .35, .24, 6).ball(-.4, -.15, .2, .24, 6); },
  rock(g) { g.solid([[-1.1, 0, -.9], [.9, 0, -1.1], [1.2, 0, .7], [-.8, 0, 1.1], [-.6, 1.1, -.5], [.5, 1.4, -.5], [.6, .9, .4], [-.5, .8, .5]], SIX); },
  tentpole(g) { for (const z of [-2, 2]) for (const s of [-1, 1]) inside(g, [T3(s * 2, 0, z), RZ(s * .62)], () => g.cyl(0, 0, 0, .13, .13, 3.6, 6)); inside(g, [T3(0, 2.85, 0), RX(Math.PI / 2)], () => g.cyl(0, -2.4, 0, .13, .13, 4.8, 6)); },
  tent(g) { const c = g.col; for (const s of [-1, 1]) { const V = [[s * 2.25, .1, -2.2], [s * 2.25, .1, 2.2], [0, 3.15, 2.2], [0, 3.15, -2.2], [s * 2.1, .05, -2.2], [s * 2.1, .05, 2.2], [0, 2.95, 2.2], [0, 2.95, -2.2]]; const F = [[0, 1, 2, 3], [5, 4, 7, 6], [1, 5, 6, 2], [4, 0, 3, 7], [4, 5, 1, 0]]; g.solid(V, s > 0 ? flip(F) : F); g.color('red'); for (const z of [-1.1, 1.1]) g.solid(V.map((v, i) => [v[0] + s * .03, v[1] + .03, (i % 4 === 0 || i % 4 === 3 ? -.25 : .25) + z]), s > 0 ? flip(F) : F); g.col = c; } },
  fire(g) { for (let i = 0; i < 3; i++) inside(g, [RY(i * 1.05), T3(0, .2, 0), RX(Math.PI / 2)], () => g.cyl(0, -.8, 0, .18, .18, 1.6, 6)); g.noEdge = true; g.color('glow').cyl(0, .25, 0, .5, 0, 1.3, 8); g.color('#ffe27a').cyl(.08, .25, .14, .28, 0, .85, 8); g.noEdge = false; },
  crate(g) { g.box(0, 0, 0, 1.5, 1.3, 1.3); g.edge = dark(g.col); for (const z of [.66, -.66]) { g.line([-.7, .1, z], [.7, 1.2, z]); g.line([-.7, 1.2, z], [.7, .1, z]); } g.edge = null; },
  pond(g) { const c = g.col; g.box(0, 0, 0, 5, .35, 3.1); g.color('white'); g.edge = [.8, .95, 1]; for (const [x, z] of [[-1, -.6], [.9, .5]]) for (let i = 0; i < 10; i++) { const a = i * .628, b = a + .628; g.line([x + Math.cos(a) * .7, .37, z + Math.sin(a) * .4], [x + Math.cos(b) * .7, .37, z + Math.sin(b) * .4]); } g.edge = null; g.col = c; },
  reed(g) { for (const [x, z, h, t] of [[0, 0, 2.1, .06], [.35, .2, 1.7, -.16], [-.3, .25, 1.8, .2], [.1, -.35, 1.5, -.1]]) inside(g, [T3(x, 0, z), RZ(t)], () => { g.color('green').cyl(0, 0, 0, .09, .07, h, 6); g.color('brown').cyl(0, h, 0, .15, .13, .55, 6); }); },
  colbase(g) { g.box(0, 0, 0, 1.8, .4, 1.8); }, drum(g) { g.cyl(0, 0, 0, .62, .62, 1.4, 12); g.edge = dark(g.col); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.line([Math.cos(a) * .63, .1, Math.sin(a) * .63], [Math.cos(a) * .63, 1.3, Math.sin(a) * .63]); } g.edge = null; }, capital(g) { g.cyl(0, 0, 0, .6, 1, .6, 12); g.box(0, .6, 0, 1.9, .3, 1.9); },
  tomb(g) { const c = g.col; g.box(0, 0, 0, 3, .3, 6); g.box(0, .3, 0, 2.6, 1.2, 5.6); g.color('blue'); for (const z of [-2, -.7, .7, 2]) for (const s of [-1, 1]) g.box(s * 1.32, .55, z, .12, .65, .8); g.col = c; },
  lid(g) { const c = g.col; g.box(0, 0, 0, 2.6, .4, 5.6); g.color('blue'); for (let i = 0; i < 5; i++) g.box(0, .4, .5 - i * .72, 1.9 - i * .16, .18, .36); g.color('red').box(0, .4, 2.5, 1.2, .16, .3); g.col = c; },
  mask(g) { const c = g.col; g.cyl(0, 0, 0, .95, .75, .42, 14); g.color('blue').box(-.85, 0, -.6, .3, .3, 1.2).box(.85, 0, -.6, .3, .3, 1.2); g.color('skin2').cyl(0, .38, 0, .52, .42, .2, 14); g.color('black').ball(-.18, .6, .05, .07, 6).ball(.18, .6, .05, .07, 6); g.col = c; },
  panel(g) { const c = g.col; g.box(0, 0, 0, 2.4, 3.6, .7); g.color('gold'); g.box(0, 2.5, .36, .9, .12, .1).box(0, 1.9, .36, .3, 1, .1).box(-.55, .7, .36, .3, .8, .1).box(.1, .7, .36, .3, .5, .1).box(.65, .7, .36, .3, 1, .1); g.color('red').box(0, 3, .36, .3, .3, .1); g.col = c; },
  seal(g) { const c = g.col; g.box(0, 0, 0, 2.8, 3.6, .7); g.color('gold'); g.box(0, .5, .38, .6, 1.3, .12); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) g.box(s * .62, .55 + i * .4, .38, .6, .14, .1); g.box(s * .7, 1.85, .38, .22, .6, .1); g.box(s * .85, 2.35, .38, .5, .18, .1); } g.box(0, 1.8, .38, .2, .7, .1); g.col = c; },
  gem(g) { g.cyl(0, -.42, 0, .001, .42, .42, 8); g.cyl(0, 0, 0, .42, 0, .42, 8); },
  chest(g) { const c = g.col; g.box(0, 0, 0, 2, .9, 1.3); inside(g, [T3(0, .9, 0)], () => { g.color('gold').box(0, 0, 0, 1.7, .22, 1); for (const [x, z] of [[-.5, .1], [0, -.2], [.45, .2], [.1, .25]]) g.ball(x, .25, z, .24, 6); g.color('red').ball(-.2, .35, 0, .2, 6); g.col = c; g.solid([[-1, .1, -.65], [1, .1, -.65], [1, .95, -1.1], [-1, .95, -1.1], [-1, .2, -.8], [1, .2, -.8]], [[0, 1, 2, 3], [1, 0, 3, 2]]); }); g.col = c; },
  pile(g) { for (const [x, y, z, r] of [[0, .1, 0, .5], [-.5, .05, .3, .35], [.5, .05, .25, .38], [.1, .05, -.5, .36], [0, .5, .05, .3]]) g.cyl(x, y, z, r, r * .9, .28, 8); },
  jar(g) { const c = g.col; g.cyl(0, 0, 0, .4, .7, .7, 10); g.cyl(0, .7, 0, .7, .42, .7, 10); g.color('black').cyl(0, .66, 0, .72, .72, .14, 10); g.color('gold').cyl(0, 1.4, 0, .5, .3, .3, 10).ball(0, 1.8, 0, .2, 6); g.col = c; },
  post(g) { const c = g.col; g.box(0, 0, 0, 1, 2.4, 1.8); g.color('blue'); for (let i = 0; i < 3; i++) g.box(0, .35 + i * .7, .9, .6, .4, .1); g.col = c; },
  door(g) { const c = g.col; g.box(0, 0, 0, 2.96, 2.36, .6); g.color('gold').box(0, .3, .3, 2.4, .18, .1).box(0, 1.9, .3, 2.4, .18, .1).ball(0, 1.2, .32, .36, 10); g.col = c; },
  sun(g) { inside(g, [T3(0, 1, 0), RX(Math.PI / 2)], () => { g.cyl(0, 0, 0, .95, .9, .4, 18); g.color('gold').cyl(0, .4, 0, .6, .55, .12, 18); }); },
  feather(g, s, i) { const h = 1.5 - i * .3; const F = SIX; g.solid([[-.72, .3 + i * .12, 0], [.72, .3 + i * .12, 0], [.72, .3 + i * .12, .3], [-.72, .3 + i * .12, .3], [-.72, .3 + i * .12 + h, 0], [.72, .3 + i * .12 + h, 0], [.72, .3 + i * .12 + h, .3], [-.72, .3 + i * .12 + h, .3]], F); g.edge = dark(g.col); for (const x of [-.36, 0, .36]) g.line([x, .35 + i * .12, .315], [x, .25 + i * .12 + h, .315]); g.edge = null; },
  pole(g) { g.cyl(0, 0, 0, .2, .16, 8.4, 8); const c = g.col; g.color('gold').ball(0, 8.5, 0, .3, 8); g.col = c; },
  flag(g) { const c = g.col; g.box(0, 2.9, .2, 1.5, .16, .16); g.solid([[-.65, .4, .16], [.65, .4, .16], [.65, .4, .24], [-.65, .4, .24], [-.65, 2.9, .16], [.65, 2.9, .16], [.65, 2.9, .24], [-.65, 2.9, .24]], SIX); g.color('gold').box(0, 1.3, .24, .5, .9, .06); g.col = c; },
  plinth(g) { g.box(0, 0, 0, 2, 1.2, 2); },
  shaft(g, i) { const a = .82 - i * .1, b = a - .1, c = g.col; g.solid([[-a, 0, -a], [a, 0, -a], [a, 0, a], [-a, 0, a], [-b, 2.2, -b], [b, 2.2, -b], [b, 2.2, b], [-b, 2.2, b]], SIX); g.color('blue').box(0, .4, a - .06, .7 - i * .1, .4, .08).box(0, 1.3, b + .01, .4, .5, .06); g.col = c; },
  tip(g) { g.solid([[-.55, 0, -.55], [.55, 0, -.55], [.55, 0, .55], [-.55, 0, .55], [0, 1.3, 0]], [[0, 1, 2, 3], [3, 2, 4], [2, 1, 4], [1, 0, 4], [0, 3, 4]]); },
  cat(g) { const c = g.col; g.solid([[-.6, 0, -.9], [.6, 0, -.9], [.6, 0, .5], [-.6, 0, .5], [-.4, 1.8, -.1], [.4, 1.8, -.1], [.4, 1.8, .6], [-.4, 1.8, .6]], SIX); g.box(-.32, 0, .7, .34, .28, .6).box(.32, 0, .7, .34, .28, .6); g.color('gold').cyl(0, 1.5, .25, .52, .46, .2, 12); g.col = c; },
  cathead(g) { const c = g.col; g.ball(0, .45, 0, .56, 12); for (const s of [-1, 1]) g.cyl(s * .33, .75, -.05, .2, .02, .6, 6); g.box(0, .22, .45, .34, .24, .25); g.color('gold').ball(-.22, .55, .48, .1, 6).ball(.22, .55, .48, .1, 6); g.col = c; },
  belly(g, w) { const a = w / 2; g.solid([[-a * .85, 0, -1.4], [a * .85, 0, -1.4], [a * .85, 0, 1.4], [-a * .85, 0, 1.4], [-a, .9, -1.4], [a, .9, -1.4], [a, .9, 1.4], [-a, .9, 1.4]], SIX); },
  shell(g, w) { const a = w / 2; g.solid([[-a, 0, -.98], [a, 0, -.98], [a, 0, .9], [-a, 0, .9], [-a * .55, 1.15, -.98], [a * .55, 1.15, -.98], [a * .55, .85, .8], [-a * .55, .85, .8]], SIX); const c = g.col; g.color('black').box(0, 1.0, -.1, .4, .2, 1.2); g.col = c; },
  thigh(g, q) { g.solid([[0, 0, -.3], [q * 2.5, .75, -.24], [q * 2.5, .75, .24], [0, 0, .3], [0, .6, -.3], [q * 2.5, 1.25, -.24], [q * 2.5, 1.25, .24], [0, .6, .3]], q > 0 ? SIX : flip(SIX)); g.ball(q * 2.45, 1, 0, .34, 8); },
  shin(g, q) { const c = g.col; g.solid([[q * .95, .3, -.12], [q * 1.25, .3, -.12], [q * 1.25, .3, .12], [q * .95, .3, .12], [q * -.05, 2.8, -.24], [q * .4, 2.95, -.24], [q * .4, 2.95, .24], [q * -.05, 2.8, .24]], q > 0 ? SIX : flip(SIX)); g.color('gold').cyl(q * 1.12, 0, 0, .28, .16, .42, 8); g.col = c; },
  head(g) { g.solid([[-1.7, 0, -.9], [1.7, 0, -.9], [1.25, 0, 1.1], [-1.25, 0, 1.1], [-1.4, 1.2, -.9], [1.4, 1.2, -.9], [.95, .85, 1.1], [-.95, .85, 1.1]], SIX); }, eye(g) { const c = g.col; g.color('black').cyl(0, -.3, 0, .42, .4, .3, 10); g.col = c; g.ball(0, .12, 0, .38, 10); },
  jaw(g, s) { g.solid([[-.25, 0, 0], [.25, 0, 0], [-s * .3 + .1, .05, 1.3], [-s * .3 - .1, .05, 1.3], [-.22, .55, 0], [.22, .55, 0], [-s * .3 + .08, .35, 1.3], [-s * .3 - .08, .35, 1.3]], flip(SIX)); },
  armu(g, q) { g.ball(0, .4, 0, .55, 8); g.solid([[0, .1, -.4], [q * 2.6, .1, .8], [q * 2.6, .1, 1.7], [0, .1, .5], [0, .75, -.4], [q * 2.6, .75, .8], [q * 2.6, .75, 1.7], [0, .75, .5]], q > 0 ? SIX : flip(SIX)); },
  arml(g, q) { g.ball(0, .4, 0, .62, 10); g.solid([[-.45, .05, .2], [.45, .05, .2], [.6, 0, 2.3], [-.6, 0, 2.3], [-.4, .8, .2], [.4, .8, .2], [.55, .9, 2.3], [-.55, .9, 2.3]], SIX); },
  palm(g) { const c = g.col; g.solid([[-.7, 0, -.6], [.7, 0, -.6], [1.15, 0, .7], [-1.15, 0, .7], [-.6, 1, -.6], [.6, 1, -.6], [1, 1.15, .7], [-1, 1.15, .7]], SIX); g.color('red').cyl(0, 1, .1, .32, .28, .2, 10); g.col = c; },
  claw(g, s, big) { const L = big ? 2.9 : 2.2, w = big ? .55 : .42, t = big ? -s * .55 : s * .35; g.solid([[-w, .1, 0], [w, .1, 0], [t + .16, .15, L], [t - .16, .15, L], [-w, .95, 0], [w, .95, 0], [t + .12, .6, L], [t - .12, .6, L]], flip(SIX).map(f => f)); for (let i = 0; i < 2; i++) { const z = .8 + i * .7, k = z / L; g.ball((t * k) + (big ? -s : s) * (w * (1 - k) + .1), .45, z, .16, 6); } },
  link(g, k, i) { inside(g, [RX([-.12, .04, .25, .6, .95, 1.3][i])], () => { g.cyl(0, 0, 0, .62 * k, .92 * k, .62, 12); g.cyl(0, .62, 0, .92 * k, .6 * k, .62, 12); }); },
  bulb(g) { g.ball(0, .2, 0, .78, 12); }, sting(g) { inside(g, [RX(2.1)], () => g.cyl(0, 0, 0, .46, 0, 2.2, 10)); },
  // the little people: our own bell-shaped folk, not anybody's figure. L and R are the arm groups when they can be posed
  figbody(g, who, L = 0, R = 0, LB = 0, RB = 0) { const c = g.col, G = g.grp, m = g.m.clone(), boots = { pip: 'dark', dot: 'brown', quill: 'dark', rivet: 'grey', mummy: 'white', king: 'gold', jack: 'gold' }[who] || FOLK[who].boots;
    g.color(boots); if (LB) { g.grp = LB; g.box(-.32, 0, .1, .5, .3, .85).cyl(-.32, .2, 0, .17, .17, .5, 8); g.grp = RB; g.box(.32, 0, .1, .5, .3, .85).cyl(.32, .2, 0, .17, .17, .5, 8); g.grp = G; } else g.box(-.32, 0, .1, .5, .3, .85).box(.32, 0, .1, .5, .3, .85); g.col = c; g.cyl(0, .3, 0, .74, .42, 1.3, 14); const belt = (h, k) => { g.color(h).cyl(0, .8, 0, .63, .6, .2, 14); g.color(k).box(0, .78, .55, .3, .24, .14); };
    if (who === 'pip') { g.color('white').cyl(0, .3, 0, .79, .77, .16, 14); belt('dark', 'gold'); }
    if (who === 'dot') { belt('brown', 'gold'); g.color('gold').box(.45, .4, .5, .4, .4, .2); }
    if (who === 'quill') { g.color('white').cyl(0, 1.12, .06, .52, .46, .45, 12); g.color('red').box(0, 1.2, .5, .34, .16, .1); belt('dark', 'gold'); }
    if (who === 'rivet') { g.color('blue').cyl(0, .3, 0, .76, .56, .7, 14).box(0, .95, .42, .6, .5, .16); g.color('gold').ball(-.22, 1.38, .5, .07, 6).ball(.22, 1.38, .5, .07, 6); }
    if (who === 'mummy') { g.edge = [.55, .6, .7]; for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, b = (k + 1) / 14 * 6.283; for (let i = 0; i < 3; i++) { const q = t => { const y = .55 + i * .36 + Math.sin(t) * .1, r = .745 - (y - .3) / 1.3 * .32; return [Math.cos(t) * r, y, Math.sin(t) * r]; }; g.line(q(a), q(b)); } } g.edge = null; }
    if (who === 'king') { g.color('gold').cyl(0, 1.1, 0, .64, .5, .45, 14); g.color('red').ball(0, 1.05, .52, .14, 6); g.color('gold').box(0, .3, .56, .34, .7, .2); }
    if (who === 'jack') { g.color('gold').cyl(0, 1.2, 0, .6, .5, .34, 14); g.color('white').cyl(0, .3, 0, .78, .66, .5, 14); belt('gold', 'red'); }
    if (FOLK[who] && FOLK[who].body) { FOLK[who].body(g, belt); g.col = c; }
    const hand = { mummy: 'white', dot: 'skin2', king: 'skin2', jack: 'skin2', rivet: 'grey' }[who] || (FOLK[who] || {}).hand || 'skin';
    for (const s of [-1, 1]) { if (L) g.grp = s < 0 ? L : R; g.m.copy(m).multiply(T3(s * .45, 1.38, 0)).multiply(RZ(-s * 2.55)); g.col = c; g.cyl(0, 0, 0, .2, .16, .75, 8); g.color(hand).ball(0, .86, 0, .19, 8); }
    g.m.copy(m); g.grp = G; g.col = c; },
  fighead(g, who) { const c = g.col; g.ball(0, .5, 0, .58, 14); g.color('black'); if (who === 'mummy') { g.color('#c9d2de').box(0, .66, .3, 1.0, .1, .66).box(0, .24, .3, .9, .1, .62); g.color('black').box(0, .42, .42, .72, .19, .36); g.color('glow').ball(-.18, .52, .6, .08, 6).ball(.18, .52, .6, .08, 6); g.col = c; return; }
    g.ball(-.2, .56, .5, .085, 6).ball(.2, .56, .5, .085, 6); g.color(who === 'jack' ? 'dark' : 'red').box(0, .27, .5, .22, .05, .08); g.col = c; if (FOLK[who] && FOLK[who].head) { FOLK[who].head(g); g.col = c; }
    if (['pip', 'dot', 'quill', 'rivet'].includes(who) || (FOLK[who] || {}).ears) for (const s of [-1, 1]) g.solid([[s * .5, .42, -.1], [s * .5, .7, 0], [s * .5, .42, .1], [s * 1.0, .85, 0]], s < 0 ? [[0, 2, 1], [0, 1, 3], [1, 2, 3], [2, 0, 3]] : flip([[0, 2, 1], [0, 1, 3], [1, 2, 3], [2, 0, 3]]));
    if (who === 'quill') { g.color('white').cyl(0, -.42, .3, .1, .4, .7, 10).ball(-.14, .36, .54, .13, 6).ball(.14, .36, .54, .13, 6); g.color('gold').box(-.2, .5, .57, .28, .05, .05).box(.2, .5, .57, .28, .05, .05); } if (who === 'rivet') g.color('dark').box(.2, .3, .5, .16, .1, .06); if (who === 'dot') g.color('dark').ball(0, .62, -.16, .6, 12).cyl(-.55, -.25, -.1, .12, .2, .7, 8).cyl(.55, -.25, -.1, .12, .2, .7, 8);
    if (who === 'king') g.color('dark').box(0, .72, .48, .6, .06, .1); g.col = c; },
  hat(g, who) { const c = g.col; if (FOLK[who]) { FOLK[who].hat(g); g.col = c; return; }
    if (who === 'pip') { g.color('white').cyl(0, .78, 0, .64, .6, .24, 14); g.col = c; g.cyl(0, 1.0, 0, .55, .08, 1.3, 14); g.color('gold').ball(0, 2.35, 0, .19, 8); }
    if (who === 'dot') { g.cyl(0, .78, 0, 1.05, 1, .1, 16); g.cyl(0, .88, 0, .64, .4, .45, 14); g.color('red').cyl(0, .88, 0, .67, .63, .13, 14); }
    if (who === 'quill') { g.cyl(0, .74, .05, .86, .8, .12, 16); g.ball(0, .84, 0, .62, 14, .8); g.color('brown').cyl(0, .86, 0, .66, .64, .12, 14); }
    if (who === 'rivet') { g.cyl(0, .72, 0, .64, .6, .3, 14); g.ball(0, 1, 0, .58, 14, .6); g.color('dark').box(0, .72, .1, 1.3, .14, 1.05); g.color('teal'); for (const s of [-1, 1]) inside(g, [T3(s * .24, .92, .5), RX(1.35)], () => { g.color('gold').cyl(0, 0, 0, .23, .21, .2, 10); g.color('teal').cyl(0, .2, 0, .15, .13, .05, 10); }); }
    if (who === 'mummy') { g.cyl(0, .8, 0, .62, .62, .3, 14); g.box(0, .78, .5, .8, .08, .5); g.color('gold').box(0, .88, .6, .2, .2, .06); }
    if (who === 'king') { g.cyl(0, .74, 0, .65, .61, .3, 14); g.color('blue'); for (const s of [-1, 1]) g.box(s * .6, -.15, -.05, .22, 1.15, .7); g.box(0, -.1, -.52, 1.25, 1.15, .2); g.cyl(0, 1.02, 0, .61, .36, .32, 14); g.color('red').ball(0, .95, .62, .14, 6); g.color('gold').cyl(0, 1.02, .58, .07, .02, .5, 6); }
    if (who === 'jack') { g.ball(0, .6, -.04, .68, 14, .9); g.solid([[-.26, .2, .5], [.26, .2, .5], [.16, .24, 1.25], [-.16, .24, 1.25], [-.26, .62, .5], [.26, .62, .5], [.14, .46, 1.25], [-.14, .46, 1.25]], flip(SIX)); for (const s of [-1, 1]) { g.color('black').cyl(s * .32, 1.05, -.05, .22, .02, .95, 6); g.color('gold').ball(s * .27, .78, .56, .1, 6); } g.color('gold').cyl(0, .02, 0, .66, .62, .16, 14); }
    g.col = c; },
  gear(g, who) { const c = g.col, X = .93, Y = .68; if (FOLK[who]) { FOLK[who].gear(g, X, Y); g.col = c; return; } // in the right hand
    if (who === 'pip') { g.color('dark').cyl(X, Y - .75, .1, .22, .22, .1, 8).cyl(X, Y - .15, .1, .24, .08, .2, 8); g.color('#ffe27a').cyl(X, Y - .65, .1, .18, .18, .5, 8); g.color('gold').cyl(X, Y + .05, .1, .05, .05, .2, 6); }
    if (who === 'dot') inside(g, [T3(X, Y, .25), RX(Math.PI / 2)], () => { g.color('white').cyl(0, -.55, 0, .17, .17, 1.1, 8); g.color('red').cyl(0, -.1, 0, .19, .19, .2, 8); });
    if (who === 'quill') { g.color('red').box(X, Y - .2, .3, .2, .8, .62); g.color('white').box(X + .04, Y - .15, .34, .14, .7, .6); }
    if (who === 'rivet') { g.color('grey').box(X, Y - .3, .1, .2, 1.3, .14).box(X - .18, Y + 1, .1, .14, .42, .14).box(X + .18, Y + 1, .1, .14, .42, .14).box(X, Y + .9, .1, .5, .18, .14); }
    if (who === 'mummy') { inside(g, [T3(X, Y - .3, .15), RX(Math.PI / 2)], () => g.color('gold').cyl(0, -.05, 0, .3, .3, .1, 12)); g.color('grey').box(X - .12, Y - 1, .15, .12, .6, .06).box(X + .12, Y - .9, .15, .12, .5, .06).box(X + .2, Y - .9, .15, .14, .1, .06); }
    if (who === 'king') { g.color('gold').cyl(X, .05, .1, .08, .08, 2.3, 8); g.color('blue'); for (const y of [.5, 1.2, 1.9]) g.cyl(X, y, .1, .1, .1, .16, 8); g.color('gold').box(X - .2, 2.3, .1, .5, .14, .14).box(X - .42, 2, .1, .14, .36, .14); }
    if (who === 'jack') { g.color('brown').cyl(X, 0, .1, .07, .07, 2.9, 8); g.color('gold').cyl(X, 2.9, .1, .22, 0, .7, 4); g.color('red').cyl(X, 2.6, .1, .13, .13, .2, 8); }
    g.col = c; },
};
const TURN = { brick: 2, flat: 2, base: 2, slope: 4, corner: 4, chest: 4 };   // the rest look the same from every side, or have one way round
let SET, FIGS, BAGS, KIT, STEPS, PIECES, WHOLE; // the set on the bench. useSet swaps all of them together
const okTurn = (p, r) => ((r - p.r) % p.turn + p.turn) % p.turn === 0;

function drawPiece(g, p, ...x) { g.color(p.c); g.edge = null; g.noEdge = false; SHAPE[p.t](g, ...p.a, ...x); }
const LOCAL = {}; // one drawing per kind of piece, with its foot at 0 and no turn
function local(p) { let L = LOCAL[p.key]; if (L) return L; const g = new Geo(); g.at(); drawPiece(g, p); L = LOCAL[p.key] = { g };
  const b = L.box = new THREE.Box3(); for (let i = 0; i < g.p.length; i += 3) b.expandByPoint(V3(g.p[i], g.p[i + 1], g.p[i + 2])); return L; }
const arr = (a, n) => new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n);
function pieceThing(p, o, opt) { const L = local(p); return thing([L.g.mesh(), L.g.lines()], o, opt); }
// the whole kit in one mesh, pieces in building order. "How much is built" is one number, uBuild
const wholeKit = () => { const ends = [[0, 0]]; let nv = 0, nl = 0; for (const p of KIT) { const g = local(p).g; nv += g.p.length / 3; nl += g.lp.length / 3; ends.push([nv, nl]); }
  const make = (n, pos, col, nor) => { const P = new Float32Array(n * 3), N = nor && new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n * 4), O = new Float32Array(n * 3), X = new Float32Array(n * 2); let k = 0;
    for (const p of KIT) { const g = local(p).g, a = p.r * Math.PI / 2, c = Math.round(Math.cos(a)), s = Math.round(Math.sin(a)), o = SET.fly(p), m = g[pos].length / 3;
      for (let i = 0; i < m; i++, k++) { const x = g[pos][i * 3], y = g[pos][i * 3 + 1], z = g[pos][i * 3 + 2]; P[k * 3] = x * c + z * s + p.x; P[k * 3 + 1] = y + p.y; P[k * 3 + 2] = z * c - x * s + p.z;
        if (nor) { const u = g.n[i * 3], w = g.n[i * 3 + 2]; N[k * 3] = u * c + w * s; N[k * 3 + 1] = g.n[i * 3 + 1]; N[k * 3 + 2] = w * c - u * s; }
        C.set(g[col].slice(i * 3, i * 3 + 3), k * 3); O.set(o, k * 3); X[k * 2] = p.g; X[k * 2 + 1] = p.i; } }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', arr(P, 3)); if (nor) b.setAttribute('normal', arr(N, 3)); b.setAttribute('aC', arr(C, 3)); b.setAttribute('aA', arr(A, 4)); b.setAttribute('aO', arr(O, 3)); b.setAttribute('aX', arr(X, 2)); return b; };
  return { geo: [make(nv, 'p', 'c', true), make(nl, 'lp', 'lc')], ends }; };
// n pieces built. Fractions are pieces in flight
const KITS = []; const ownOrd = t => { for (const m of [t.solid, t.lines]) { const g = m.geometry, n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, k === 'aX' ? g.attributes[k].clone() : g.attributes[k]); m.geometry = n; } };
const kitThing = (o, opt = {}) => { const t = thing(WHOLE.geo, o, opt); if (opt.own) ownOrd(t); t.own = opt.own; t.built = n => { t.u.uBuild.value = n - .5; }; KITS.push(t); return t; };
const ORDER = () => Object.keys(SETS), onSet = [], beforeSet = [];
const setParts = id => { const s = SETS[id]; if (!s.made) { s.made = s.bags(); s.count = s.made.reduce((n, b) => n + b.steps.reduce((m, q) => m + q.parts.length, 0), 0); s.steps = s.made.reduce((n, b) => n + b.steps.length, 0); } return s; };
function useSet(id) { if (!SETS[id]) id = ORDER()[0]; if (SET && SET.id === id) return; beforeSet.forEach(f => f()); SET = setParts(id); FIGS = SET.figs; BAGS = SET.made; KIT = []; STEPS = [];
  BAGS.forEach((b, bi) => b.steps.forEach((s, si) => { const from = KIT.length;
    s.parts.forEach(([t, a, c, x, y, z, r, g]) => KIT.push({ t, a, c, x, y, z, r: r || 0, g: g || 0, bag: bi, step: STEPS.length, turn: (t === 'flat' && a[0] === a[1]) ? 1 : TURN[t] || 1, key: t + a.join('x') + c, i: KIT.length }));
    STEPS.push({ bag: bi, n: si, of: b.steps.length, say: s.say, from, to: KIT.length }); })); PIECES = KIT.length;
  const old = WHOLE; WHOLE = wholeKit(); for (const t of KITS) { const was = [t.solid.geometry, t.lines.geometry]; t.solid.geometry = WHOLE.geo[0]; t.lines.geometry = WHOLE.geo[1]; if (t.own) { ownOrd(t); was.forEach(g => g.dispose()); } } if (old) old.geo.forEach(g => g.dispose()); onSet.forEach(f => f()); }

// many copies of one piece in a single draw: used for everything lying on the mat
class Batch { constructor(p, n, o) { const L = local(p), P = this.P = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), Q = this.Q = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), S = this.S = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); for (const a of [P, Q, S]) a.setUsage(THREE.DynamicDrawUsage);
    const inst = g => { const b = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) b.setAttribute(k, g.attributes[k]); b.setAttribute('iP', P); b.setAttribute('iQ', Q); b.setAttribute('iS', S); b.instanceCount = n; return b; }; L.m = L.m || [L.g.mesh(), L.g.lines()]; this.o = thing(L.m.map(inst), o, { inst: true }); this.n = 0; }
  begin() { this.n = 0; } add(x, y, z, k, q, dim, glow) { const i = this.n++; this.P.setXYZW(i, x, y, z, k); this.Q.setXYZW(i, q.x, q.y, q.z, q.w); this.S.setXY(i, dim, glow); }
  end() { this.o.visible = this.n > 0; this.o.solid.geometry.instanceCount = this.o.lines.geometry.instanceCount = this.n; this.P.needsUpdate = this.Q.needsUpdate = this.S.needsUpdate = true; } free() { this.o.free(); } }
