/* ===== renderer, sky, cameras ===== */
let LOW = false,
  QUAL = 2;
const R3 =
  typeof makeRenderer === 'function'
    ? makeRenderer()
    : (() => {
        try {
          return new THREE.WebGLRenderer({ canvas: glc, antialias: true, powerPreference: 'high-performance' });
        } catch (e) {
          return null;
        }
      })();
if (R3) {
  R3.autoClear = false;
  THREE.ColorManagement.enabled = false;
  R3.outputColorSpace = THREE.LinearSRGBColorSpace;
}
const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 1200);
const skyScene = new THREE.Scene(),
  skyCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const skyU = {
  a: { value: V3(...hex(NAVY)) },
  b: { value: V3(...hex(MID)) },
  uT: { value: 0 },
  uAur: { value: 0 },
  uGrid: { value: 0 },
  uR: { value: new THREE.Vector2(390, 780) },
  uO: { value: new THREE.Vector2() },
  uH: { value: -9 }
};
skyScene.add(
  new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      uniforms: skyU,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `precision highp float; varying vec2 q; uniform vec3 a,b; uniform float uT,uAur,uGrid,uH; uniform vec2 uR,uO;
  void main(){ vec3 c=mix(b,a,uH>-5.?smoothstep(uH,uH+.55,q.y):smoothstep(0.,1.,q.y));
   if(uAur>.01){ float x=q.x*uR.x/600.; for(int i=0;i<3;i++){ float k=float(i); float w=.62+.09*k+.07*sin(x*(1.7+k)+uT*(.22+.07*k)+k*2.)+.03*sin(x*6.+uT*.6);
     float d=q.y-w; float s=smoothstep(-.015,.01,d)*exp(-d*(6.+k*2.)); s*=.55+.45*sin(x*(22.+k*9.)+uT*(.9+k*.4)+sin(x*5.)*2.); c+=s*uAur*mix(vec3(.20,.85,.80),vec3(.45,.60,1.),k*.5)*.55; } }
   if(uGrid>.01){ vec2 p=q*uR+uO; vec2 g=abs(fract(p/22.)-.5); float m=step(.477,max(g.x,g.y)); vec2 G=abs(fract(p/110.)-.5); float n=step(.4955,max(G.x,G.y)); c+=vec3(.55,.75,1.)*uGrid*(m*.10+n*.20); }
   gl_FragColor=vec4(c,1.); }`
    })
  )
);
function sky(top = NAVY, bot = MID, aur = 0, grid = 0, hor = -9) {
  skyU.uH.value = hor;
  skyU.a.value.set(...hex(top));
  skyU.b.value.set(...hex(bot));
  skyU.uAur.value = aur;
  skyU.uGrid.value = grid;
  R3.render(skyScene, skyCam);
}

function resize() {
  const w = self.innerWidth || 390,
    h = self.innerHeight || 780;
  wide = w > h * 1.05;
  Z = Math.min(1, wide ? h / 640 : w / 350);
  W = w / Z;
  H = h / Z;
  DPR = Math.min(self.devicePixelRatio || 1, QUAL) * Z;
  pool.style.transform = Z < 1 ? `scale(${Z})` : ''; // small screens get the same layout, shrunk to fit

  hud.width = Math.round(W * DPR);
  hud.height = Math.round(H * DPR);
  if (R3) {
    R3.setPixelRatio(DPR);
    R3.setSize(W, H, false);
  }
  skyU.uR.value.set(W, H);
  const s = SC[scene];
  s && s.size && s.size();
}
// aim so that a ball of radius r around `at` fills the rectangle on screen
function frame(at, az, el, r, box = [0, 0, W, H], fov = 34) {
  const [x, y, w, h] = box;
  cam.fov = fov;
  cam.aspect = W / H;
  const pp = Math.tan((fov * Math.PI) / 360) / (H / 2),
    dist = r / ((Math.min(w, h) / 2) * pp);
  cam.position.set(
    at.x + Math.sin(az) * Math.cos(el) * dist,
    at.y + Math.sin(el) * dist,
    at.z + Math.cos(az) * Math.cos(el) * dist
  );
  cam.up.set(0, 1, 0);
  cam.lookAt(at);
  cam.near = Math.max(0.1, dist / 60);
  cam.far = dist * 6 + 400;
  cam.setViewOffset(W, H, W / 2 - (x + w / 2), H / 2 - (y + h / 2), W, H);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return dist;
}
function look(px, py, pz, lx, ly, lz, fov = 55) {
  cam.clearViewOffset();
  cam.fov = wide ? fov : Math.min(86, fov * 1.32);
  cam.aspect = W / H;
  cam.near = 0.1;
  cam.far = 900;
  cam.position.set(px, py, pz);
  cam.up.set(0, 1, 0);
  cam.lookAt(lx, ly, lz);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
}
const PV = V3();
const project = (x, y, z, c = cam) => {
  PV.set(x, y, z).project(c);
  return [((PV.x + 1) / 2) * W, ((1 - PV.y) / 2) * H, PV.z];
};
const RC = new THREE.Raycaster();
const rayAt = (x, y, c = cam) => {
  RC.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, c);
  return RC.ray;
};
// take a picture of a scene to use on paper, on the box or in the booklet
function photo(scn, w, h, setup) {
  const keepW = W,
    keepH = H,
    k = Math.min(1, W / w, H / h);
  W = w;
  H = h;
  R3.setScissorTest(false);
  R3.setViewport(0, 0, w * k, h * k);
  R3.setClearColor(0x000000, 0);
  setup();
  R3.clear();
  R3.render(scn, cam);
  const out = document.createElement('canvas');
  out.width = Math.round(w * k * DPR);
  out.height = Math.round(h * k * DPR);
  const c = out.getContext('2d');
  grab(c, out.width, out.height, Math.round(keepH * DPR));
  W = keepW;
  H = keepH;
  R3.setViewport(0, 0, W, H);
  R3.clear();
  return out;
}
const grab =
  self.testGrab ||
  ((c, w, h, full) => {
    c.drawImage(R3.domElement, 0, full - h, w, h, 0, 0, w, h);
  });
const canvasTex =
  self.testTex ||
  (c => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.NoColorSpace;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
    return t;
  });

/* ---- the globe, dotted from real coastlines (Natural Earth, public domain) ---- */
const LAND = '@@LAND@@';
const globe = (() => {
  const s = new THREE.Scene(),
    g = new Geo();
  const P = (la, lo, r = 10) => {
    const a = (la * Math.PI) / 180,
      o = (lo * Math.PI) / 180;
    return [r * Math.cos(a) * Math.sin(o), r * Math.sin(a), r * Math.cos(a) * Math.cos(o)];
  };
  g.color('#1a57bd');
  g.ball(0, 0, 0, 9.9, 48);
  g.edge = hex('#7fb2f2');
  for (let la = -60; la <= 75; la += 15) for (let i = 0; i < 72; i++) g.line(P(la, i * 5), P(la, i * 5 + 5));
  for (let lo = 0; lo < 360; lo += 15) for (let i = -15; i < 15; i++) g.line(P(i * 5, lo), P(i * 5 + 5, lo));
  const ball = thing(g, { uLMix: 0, uLA: 0.3, uFogN: 60, uFogF: 120 }, { front: true });
  ball.lines.material.uniforms.uLine.value.set(...hex('#7fb2f2'));
  ball.lines.material.uniforms.uLMix.value = 1;
  s.add(ball);
  const bits = atob(LAND),
    pos = [];
  for (let j = 0; j < 72; j++)
    for (let i = 0; i < 144; i++) {
      const k = j * 144 + i;
      if ((bits.charCodeAt(k >> 3) >> (k & 7)) & 1) {
        const la = 90 - (j + 0.5) * 2.5,
          lo = -180 + (i + 0.5) * 2.5;
        if (
          Math.cos((la * Math.PI) / 180) > 0.12 &&
          i % Math.max(1, Math.round((1 / Math.cos((la * Math.PI) / 180)) * 0.6)) === 0
        )
          pos.push(...P(la, lo, 10.03));
      }
    }
  const mk = (pos, vs, fs, extra = {}) => {
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', arr(pos, 3));
    for (const k in extra) b.setAttribute(k, arr(extra[k], 1));
    const u = { uT: { value: 0 }, uP: { value: 0 }, uS: { value: 1 } };
    const m = new THREE.Points(
      b,
      new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: fs })
    );
    m.u = u;
    m.frustumCulled = false;
    return m;
  };
  const land = mk(
    pos,
    'uniform float uS; varying float f; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*position); f=smoothstep(.0,.35,n.z); gl_Position=projectionMatrix*p; gl_PointSize=max(1.5,uS*.17/-p.z); }',
    'precision mediump float; varying float f; void main(){ if(length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(.86,.94,1.,f*.95); }'
  );
  s.add(land);
  // the signal path: five relays, from the child's part of the world up to the Pole
  const stops = CONFIG.stops,
    path = [],
    at = [];
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 60; k++) {
      const t = k / 60,
        a = V3(...P(...stops[i])),
        b = V3(...P(...stops[i + 1])),
        q = a
          .lerp(b, t)
          .normalize()
          .multiplyScalar(10.05 + Math.sin(t * Math.PI) * 1.1);
      path.push(q.x, q.y, q.z);
      at.push((i + t) / 4);
    }
  const arc = mk(
    path,
    'uniform float uS,uP,uT; attribute float at; varying float v,h; void main(){ v=step(at,uP); h=smoothstep(.05,0.,abs(at-uP))+.4*step(.86,fract(at*9.-uT*1.4)); vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=uS*(.10+.16*h)/-p.z*1.5; }',
    'precision mediump float; varying float v,h; void main(){ if(v<.5||length(gl_PointCoord-.5)>.5) discard; gl_FragColor=vec4(mix(vec3(1.,.30,.24),vec3(1.),min(1.,h)),1.); }',
    { at }
  );
  s.add(arc);
  // the workshop's mast and striped pole
  const m = new Geo();
  m.at(0, 9.9, 0);
  for (let i = 0; i < 6; i++) m.color(i % 2 ? '#ffffff' : RED).cyl(0, i * 0.17, 0, 0.1, 0.1, 0.17, 10);
  m.color(GOLD).ball(0, 1.12, 0, 0.16, 10);
  m.color('#ffffff');
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9;
    m.color(i % 2 ? '#e8f2ff' : '#b9d6fb').box(Math.cos(a) * 0.5, -0.05, Math.sin(a) * 0.5, 0.22, 0.2, 0.22);
    m.color(RED).cyl(Math.cos(a) * 0.5, 0.15, Math.sin(a) * 0.5, 0.19, 0, 0.16, 4);
  }
  const mast = thing(m, { uLA: 0.7 });
  s.add(mast);
  // where the signal leaves from: a red dot with a ring that keeps spreading
  const h = new Geo();
  h.color(RED).cyl(0, 0, 0, 0.2, 0.2, 0.06, 20);
  h.color('#ffffff').cyl(0, 0.06, 0, 0.09, 0.09, 0.03, 12);
  const home = thing(h, { uLA: 0 });
  const rg = new Geo();
  rg.edge = [1, 1, 1];
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 6.2832,
      b = ((i + 1) / 40) * 6.2832;
    rg.line([Math.cos(a), 0, Math.sin(a)], [Math.cos(b), 0, Math.sin(b)]);
  }
  const wave = thing(rg, { uLA: 1 });
  home.position.set(...P(...stops[0], 10.02));
  home.quaternion.setFromUnitVectors(V3(0, 1, 0), home.position.clone().normalize());
  wave.position.set(0, 0.05, 0);
  home.add(wave);
  home.wave = wave;
  s.add(home);
  return { s, ball, land, arc, mast, stops, P, home };
})();

/* ---- the lift shaft ---- */
const LEVELS = ['Sleigh garage', 'Reindeer gym', 'Wrapping hall', 'Cocoa reactor', 'Elf Tech print floor'];
const shaft = (() => {
  const s = new THREE.Scene(),
    g = new Geo();
  const D = 34;
  // the lit boxes the elves wave from: high enough for a hat with a hop in it, and nothing of the shaft runs through them
  const TALL = 5,
    boxes = LEVELS.map((n, i) => -D * (i + 1) + 6),
    inBox = (a, b) => boxes.some(y => b > y && a < y + TALL + 0.6);
  for (let i = 0; i < 48; i++) {
    const y = -i * 4;
    g.color('#2f7ad8');
    g.box(-6, y, -6, 0.5, 4, 0.5).box(6, y, -6, 0.5, 4, 0.5).box(-6, y, 6, 0.5, 4, 0.5).box(6, y, 6, 0.5, 4, 0.5);
    g.color('#1d5cbe');
    if (inBox(y, y + 0.4)) g.box(-5.12, y, -6, 1.76, 0.4, 0.4).box(5.12, y, -6, 1.76, 0.4, 0.4);
    else g.box(0, y, -6, 12, 0.4, 0.4);
    g.box(-6, y, 0, 0.4, 0.4, 12).box(6, y, 0, 0.4, 0.4, 12).box(0, y, 6, 12, 0.4, 0.4);
    for (let k = 0; k < 3; k++)
      if (rnd() < 0.55) {
        const w = 1.5 + rnd() * 3,
          side = Math.floor(rnd() * 3),
          u = (rnd() - 0.5) * 7;
        g.color(rnd() < 0.12 ? RED : rnd() < 0.5 ? '#174fae' : '#2566c8');
        if (side === 0) {
          if (!inBox(y + 0.6, y + 3.2) || Math.abs(u) - w / 2 > 4.24) g.box(u, y + 0.6, -6.6, w, 2.6, 0.8);
        } else g.box(side === 1 ? -6.6 : 6.6, y + 0.6, u, 0.8, 2.6, w);
      }
  }
  for (const [x, z, c] of [
    [-4.6, -5.6, RED],
    [-4, -5.6, '#ffffff'],
    [4.6, -5.6, GOLD],
    [5.6, 3.8, RED]
  ])
    g.color(c).cyl(x, -192, z, 0.16, 0.16, 200, 6);
  for (let i = 0; i < 14; i++) {
    const x = (rnd() - 0.5) * 7,
      y0 = -8 - i * 12,
      z = -5.7,
      r = 0.9 + rnd() * 0.8,
      e = r * 1.27,
      hit = boxes.find(b => y0 + e > b && y0 - e < b + TALL + 0.6),
      y = hit === undefined ? y0 : y0 > hit + 2.8 ? hit + TALL + 0.7 + e : hit - 0.1 - e;
    g.anim = [8, rnd() * 6, (i % 2 ? 1 : -1) * 1.4, 0];
    g.off = [x, y, z];
    g.color(i % 3 ? '#cfe2fb' : GOLD);
    for (let k = 0; k < 8; k++) {
      g.at(x, y, z, 0, 0, (k * Math.PI) / 4);
      g.box(0, r * 0.75, 0, r * 0.35, r * 0.5, 0.3);
    }
    g.at(x, y, z, 0, Math.PI / 2);
    g.cyl(0, -0.15, 0, r, r, 0.3, 16);
    g.at();
  }
  g.anim = [0, 0, 0, 0];
  g.off = [0, 0, 0];
  LEVELS.forEach((n, i) => {
    const y = -D * (i + 1) + 6;
    g.color('#ffffff').box(0, y, -6.1, 8.4, 0.3, 1);
    g.color('#ffe7a8').box(0, y + 0.3, -6.9, 8, TALL, 0.2);
    g.color('#ffffff')
      .box(-4.1, y, -6.2, 0.3, TALL + 0.6, 1)
      .box(4.1, y, -6.2, 0.3, TALL + 0.6, 1)
      .box(0, y + TALL + 0.3, -6.2, 8.4, 0.3, 1);
    for (let k = 0; k < 3; k++) {
      g.anim = [6, k * 1.7, 5, 0.35];
      g.at(-2.4 + k * 2.3, y + 0.3, -5.9);
      g.color(k % 2 ? 'teal' : 'red');
      SHAPE.figbody(g, 'pip');
      g.at(-2.4 + k * 2.3, y + 1.9, -5.9);
      g.color('skin');
      SHAPE.fighead(g, 'pip');
      g.color(k % 2 ? 'gold' : 'red');
      SHAPE.hat(g, 'pip');
      g.anim = [0, 0, 0, 0];
    }
    g.at();
  });
  const t = thing(g, { uFogN: 14, uFogF: 78, uLA: 0.55, uLMix: 0.85, uLine: V3(...hex('#bcd9ff')) });
  s.add(t);
  return { s, t, D };
})();

/* ---- the print floor ---- */
const hall = (() => {
  const s = new THREE.Scene(),
    g = new Geo();
  const L = 84;
  g.color('#154aa6').box(0, -0.4, -26, 60, 0.4, 90);
  g.edge = hex('#4d8fe6');
  for (let i = -30; i <= 30; i += 3) g.line([i, 0.01, 19], [i, 0.01, -71]);
  for (let i = -71; i <= 19; i += 3) g.line([-30, 0.01, i], [30, 0.01, i]);
  g.edge = null;
  const toys = [
    // small, simple toys, all drawn here
    () => {
      g.color('#c98b4e')
        .ball(0, 0.7, 0, 0.62, 8)
        .ball(0, 1.6, 0, 0.48, 8)
        .ball(-0.35, 2, 0, 0.18, 6)
        .ball(0.35, 2, 0, 0.18, 6)
        .ball(0, 1.5, 0.4, 0.2, 6);
      g.color(RED).box(0, 1.1, 0.45, 0.6, 0.22, 0.2);
    },
    () => {
      g.color(RED).box(0, 0.35, 0, 0.9, 0.8, 1.9);
      g.color(GOLD).cyl(0, 1.15, 0.5, 0.22, 0.3, 0.6, 8);
      g.color('#ffffff').box(0, 1.15, -0.5, 0.9, 0.8, 0.8);
      g.color('#23262e').box(0, 0, 0, 1.2, 0.35, 2);
    },
    () => {
      g.color('#ffffff').cyl(0, 0.3, 0, 0.5, 0.45, 1.6, 10);
      g.color(RED).cyl(0, 1.9, 0, 0.45, 0, 0.9, 10);
      for (let i = 0; i < 3; i++) g.box(Math.cos(i * 2.1) * 0.6, 0, Math.sin(i * 2.1) * 0.6, 0.3, 0.8, 0.3);
    },
    () => {
      g.color(GOLD).box(-0.4, 0, 0, 0.8, 0.8, 0.8);
      g.color(RED).box(0.45, 0, 0.1, 0.8, 0.8, 0.8);
      g.color('#19a3a3').box(0, 0.8, 0, 0.8, 0.8, 0.8);
    },
    () => {
      g.color('#19a3a3').box(0, 0.5, 0, 1.1, 1.1, 0.8);
      g.color('#ffffff').box(0, 1.65, 0, 0.8, 0.6, 0.7);
      g.color(RED).box(-0.35, 0, 0, 0.3, 0.5, 0.5).box(0.35, 0, 0, 0.3, 0.5, 0.5);
      g.color('#23262e').ball(-0.18, 1.95, 0.38, 0.09, 6).ball(0.18, 1.95, 0.38, 0.09, 6);
    }
  ];
  let n = 0;
  const printer = (x, z, ry) => {
    const ph = rnd() * 9,
      sp = 0.05 + rnd() * 0.05,
      A = (t, w = 2.5) => {
        g.anim = [t, ph, sp, w];
      };
    const put = () => g.at(x, 0, z, ry);
    put();
    g.anim = [0, 0, 0, 0];
    g.color('#1f66cf').box(0, 0, 0, 4, 1, 3.6);
    g.color('#ffffff').box(0, 1, 0, 3, 0.18, 2.8);
    g.color(n % 3 ? '#8dbcf5' : RED);
    for (const [a, b] of [
      [-1.85, -1.6],
      [1.85, -1.6],
      [-1.85, 1.6],
      [1.85, 1.6]
    ])
      g.box(a, 1, b, 0.2, 4.2, 0.2);
    g.color('#1f66cf').box(0, 5.2, 0, 4, 0.35, 3.6);
    g.color(GOLD).box(-1.4, 0.35, 1.82, 0.5, 0.3, 0.08);
    g.color('#ffffff').box(0.5, 0.3, 1.82, 1.5, 0.4, 0.06);
    A(2);
    g.color('#e4f0ff').box(0, 1.65, 0, 3.7, 0.16, 0.16);
    A(3);
    g.color(RED).box(0, 1.5, 0, 0.5, 0.55, 0.5);
    g.color(GOLD).cyl(0, 1.2, 0, 0.02, 0.2, 0.3, 6);
    A(4, 2.6);
    g.at(x, 1.2, z, ry);
    toys[n++ % 5]();
    g.anim = [0, 0, 0, 0];
    g.at();
  };
  for (let i = 0; i < 8; i++) {
    printer(-8, 6 - i * 7.5, 0.35);
    printer(8, 6 - i * 7.5, -0.35);
    if (i % 2 === 0) {
      printer(-16, 3 - i * 7.5, 0.5);
      printer(16, 3 - i * 7.5, -0.5);
    }
  }
  g.color('#0f3f98').box(0, 0, -26, 3.2, 1, L);
  g.color('#ffffff').box(-1.6, 1, -26, 0.14, 0.2, L).box(1.6, 1, -26, 0.14, 0.2, L);
  for (let i = 0; i < 42; i++) {
    g.anim = [5, i * 2, 2.6, L];
    g.color('#3f88e3').box(0, 1, -68 + i * 2, 2.9, 0.06, 0.3);
  }
  for (let i = 0; i < 14; i++) {
    const z = -67 + i * 6;
    g.anim = [5, i * 6, 2.6, L];
    g.at(0, 1.05, z, rnd() * 0.8 - 0.4);
    if (i % 2) toys[i % 5]();
    else {
      const c = [RED, '#ffffff', GOLD][(i / 2) % 3];
      g.color(c).box(0, 0, 0, 1.6, 1.3, 1.6);
      g.color(c === RED ? '#ffffff' : RED)
        .box(0, 0, 0, 0.3, 1.34, 1.64)
        .box(0, 0, 0, 1.64, 1.34, 0.3)
        .ball(-0.25, 1.5, 0, 0.22, 6)
        .ball(0.25, 1.5, 0, 0.22, 6);
    }
    g.at();
  }
  const elf = (x, z, ry, c, an) => {
    g.anim = an;
    g.at(x, 0, z, ry, 0, 0, 1.05);
    g.color(c);
    SHAPE.figbody(g, 'pip');
    g.at(x, 1.68, z, ry, 0, 0, 1.05);
    g.color('skin');
    SHAPE.fighead(g, 'pip');
    g.color(c);
    SHAPE.hat(g, 'pip');
    g.at();
    g.anim = [0, 0, 0, 0];
  };
  for (let i = 0; i < 6; i++) {
    elf(-3.6, -68 + i * 14, 0, i % 2 ? 'red' : 'teal', [7, i * 14, 3.4, L]);
    elf(3.8, -61 + i * 14, 0, i % 3 ? 'red' : 'gold', [7, i * 14 + 7, 2.9, L]);
  }
  for (let i = 0; i < 7; i++)
    elf(i % 2 ? 5.3 : -5.3, 4 - i * 7.5, i % 2 ? 1.6 : -1.6, i % 2 ? 'gold' : 'red', [6, i * 2, 4 + (i % 3), 0.22]);
  for (let i = 0; i < 9; i++) {
    const z = 12 - i * 9;
    g.color('#2a70d2');
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI,
        b = ((k + 1) / 12) * Math.PI,
        m = (a + b) / 2;
      g.at(-Math.cos(m) * 22, Math.sin(m) * 17, z, 0, 0, -(m - Math.PI / 2) * 0.86);
      g.box(0, 0, 0, 5.6, 0.6, 0.6);
    }
    g.at();
    g.color('#8dbcf5').box(-8, 10, z, 0.06, 4.5, 0.06).box(8, 10, z, 0.06, 4.5, 0.06);
    g.color('#fff3cf').cyl(-8, 9.3, z, 1.1, 0.3, 0.8, 10).cyl(8, 9.3, z, 1.1, 0.3, 0.8, 10);
  }
  g.color('#ffffff');
  g.at(-3, 12, -26, 0, Math.PI / 2);
  g.cyl(0, -42, 0, 0.1, 0.1, 84, 6);
  g.at(3, 12, -26, 0, Math.PI / 2);
  g.cyl(0, -42, 0, 0.1, 0.1, 84, 6);
  g.at();
  for (let i = 0; i < 12; i++) {
    g.anim = [5, i * 7, i % 2 ? 11 : 9, L];
    g.color([RED, GOLD, '#ffffff'][i % 3]).box(i % 2 ? 3 : -3, 10.6, -68 + i * 7, 1, 1, 1);
  }
  g.anim = [0, 0, 0, 0];
  g.color('#1c5fc4').box(0, 0, -70, 60, 26, 1);
  g.color('#ffffff');
  g.at(0, 12, -69.2, 0, Math.PI / 2);
  g.cyl(0, -0.2, 0, 7.4, 7.4, 0.4, 40);
  g.color(NAVY).cyl(0, 0.1, 0, 6.8, 6.8, 0.4, 40);
  g.at();
  const gear = (x, y, r, sp, c) => {
    g.anim = [8, 0, sp, 0];
    g.off = [x, y, -68.4];
    g.color(c);
    for (let k = 0; k < 10; k++) {
      g.at(x, y, -68.4, 0, 0, (k * Math.PI) / 5);
      g.box(0, r * 0.8, 0, r * 0.3, r * 0.42, 0.5);
    }
    g.at(x, y, -68.4, 0, Math.PI / 2);
    g.cyl(0, -0.25, 0, r, r, 0.5, 24);
    g.color(NAVY).cyl(0, 0.3, 0, r * 0.35, r * 0.35, 0.1, 16);
    g.at();
    g.anim = [0, 0, 0, 0];
    g.off = [0, 0, 0];
  };
  gear(0, 12, 4.4, 0.5, RED);
  gear(-12, 8, 4, -0.55, GOLD);
  gear(12.5, 9, 4.6, -0.48, '#ffffff');
  gear(19, 15, 3, 0.7, RED);
  gear(-18.5, 14, 3.4, 0.62, '#ffffff');
  const t = thing(g, { uFog: V3(...hex('#1450b8')), uFogN: 34, uFogF: 92, uLA: 0.5, uLMix: 0.75, uLine: V3(...hex('#cfe6ff')) });
  s.add(t);
  return { s, t };
})();
