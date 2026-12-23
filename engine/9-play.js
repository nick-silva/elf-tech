/* ===== free building: everything comes loose, and the little people are ready to move ===== */
const POSES = ['Standing', 'Arms up', 'Waving', 'Mummy walk', 'Asleep'];
// an arm raised up and out from the shoulder. s: -1 or 1 for the side, k: 0 hanging down, 1 straight out and up. The free hand (side -1) does the waving, so gear stays put
const raise = (s, k, sway = 0) => [s * k * (1.62 + sway), 0, -s * k * 0.3],
  waving = t => raise(-1, 1, Math.sin(t * 8) * 0.24),
  HAND = [0.93, 0.67, 0];
Object.assign(B, {
  free() {
    this.clear();
    this.mode = 'free';
    this.t0 = NOW;
    this.pick = null;
    this.shown = PIECES;
    {
      const [open, cap, wake] = SET.words.start;
      this.want = { open, cap, wake };
    }
    this.focT = V3(...SET.view.free);
    this.zT = SET.view.freeR;
    this.parts = false;
    this.elT = 0.5;
    this.azT = Math.round(this.azT / 6.283) * 6.283 + 0.4;
    this.loose = [];
    this.msg = null;
    if (SET.beast) {
      const b = SET.beast.at,
        v = SAVE.free.beast || [...b, 0, 0];
      this.beast = {
        id: 'beast',
        beast: true,
        pieces: [],
        x: +v[0],
        y: +v[1],
        z: +v[2],
        r: v[3] | 0,
        pose: 0,
        rv: v[3] | 0,
        yv: +v[1]
      };
    }
    Object.keys(FIGS).forEach(k => {
      const L = KIT.filter(p => p.a[0] === k && /^fig/.test(p.t)),
        b = L.find(p => p.t === 'figbody'),
        v = SAVE.free['fig-' + k] || [b.x, b.y, b.z, 0, 0];
      this.makeLoose('fig-' + k, L, v);
    });
    Object.keys(FIGS).forEach(k =>
      ['hat', 'gear'].forEach(t => {
        const id = t + '-' + k,
          v = SAVE.free[id] || [0, 0, 0, 0, 0, k];
        this.makeLoose(
          id,
          KIT.filter(p => p.t === t && p.a[0] === k),
          v
        );
      })
    );
    for (const id in SAVE.free)
      if (/^\d+$/.test(id) && KIT[id] && !(typeof KIT[id].a[0] === 'string')) this.makeLoose(id, [KIT[id]], SAVE.free[id]);
    this.note('Everything is loose now. Start with the little people. Drag one, or tap one for hats, gear and poses.');
  },
  unfree() {
    this.beast = null;
    if (!this.loose.length) return;
    this.loose.forEach(l => {
      l.pieces.forEach(p => hidePiece(p.i, false));
      main3.remove(l.o);
      l.o.free();
    });
    this.loose = [];
    this.pick = null;
  },
  makeLoose(id, pieces, v) {
    const [kind, who] = id.split('-'),
      fig = kind === 'fig',
      item = kind === 'hat' || kind === 'gear' ? kind : null,
      g = new Geo();
    if (fig) {
      const [b, h] = [pieces.find(p => p.t === 'figbody'), pieces.find(p => p.t === 'fighead')];
      g.at();
      drawPiece(g, b, 1, 2);
      g.at(0, 1.6, 0);
      drawPiece(g, h);
    } else {
      g.at();
      drawPiece(g, pieces[0]);
    }
    pieces.forEach(p => hidePiece(p.i, true));
    const o = thing(g, { uLA: 0.6 }),
      box = new THREE.Box3();
    for (let i = 0; i < g.p.length; i += 3) box.expandByPoint(PV.set(g.p[i], g.p[i + 1], g.p[i + 2]));
    o.matrixAutoUpdate = false;
    main3.add(o);
    const on = item && typeof v[5] === 'string' && FIGS[v[5]] ? v[5] : null;
    const l = {
      id,
      pieces,
      o,
      item,
      who,
      on,
      fig: fig ? who : null,
      tri: g.p,
      box: box.clone(),
      x: +v[0],
      y: +v[1],
      z: +v[2],
      r: v[3] | 0,
      pose: v[4] | 0,
      rv: v[3] | 0,
      yv: +v[1]
    };
    this.loose.push(l);
    this.keepLoose(l);
    return l;
  },
  keepLoose(l) {
    SAVE.free[l.id] = [l.x, l.y, l.z, l.r, l.pose].map(v => Math.round(v * 100) / 100);
    if (l.on) SAVE.free[l.id].push(l.on);
    store();
  },
  figOf(k) {
    return this.loose.find(l => l.fig === k);
  },
  worn(k, t) {
    return this.loose.find(l => l.item === t && l.on === k);
  },
  // the big creature moves in one piece. Its bricks stay in the kit, and this turns and shifts all of them
  beastMat(live) {
    const l = this.beast,
      b = SET.beast.at;
    return M4()
      .makeRotationY(((live ? l.rv : l.r) * Math.PI) / 4)
      .setPosition(l.x, live ? l.yv : l.y, l.z)
      .multiply(M4().makeTranslation(-b[0], -b[1], -b[2]));
  },
  isBeast(p) {
    return !!(this.beast && p && p.g && SET.beast.groups.includes(p.g));
  },
  floorAt(x, z, skip, from = 60) {
    const h = this.hit(new THREE.Ray(V3(x, from, z), V3(0, -1, 0)), skip);
    return h ? h.at.y : 0;
  },
  // where a loose thing stands. A hat follows the head, gear follows the hand
  matOf(l, live) {
    if (l.on) {
      const f = this.figOf(l.on),
        G = f.o.u.uG.value;
      return this.matOf(f, live).multiply(
        l.item === 'hat'
          ? G[0].clone().multiply(M4().makeTranslation(0, 1.6, 0))
          : f.pa
            ? G[2].clone().multiply(pivot(...HAND, 0, 0, -f.pa[3]))
            : G[2]
      );
    }
    const m = M4()
      .makeRotationY(((live ? l.rv : l.r) * Math.PI) / 4)
      .setPosition(l.x, live ? l.yv : l.y, l.z);
    if (l.item) {
      const c = l.box;
      m.multiply(M4().makeTranslation(-(c.min.x + c.max.x) / 2, -c.min.y, -(c.min.z + c.max.z) / 2));
    }
    return m;
  },
  // what is under the finger? tests real surfaces, so things can stand on slopes and in the tomb
  hit(ray, skip) {
    let best = null,
      bd = 1e9;
    const inv = M4(),
      r = new THREE.Ray(),
      a = V3(),
      b = V3(),
      c = V3(),
      at = V3();
    const test = (m, box, tri, from, n, ref) => {
      inv.copy(m).invert();
      r.copy(ray).applyMatrix4(inv);
      if (!r.intersectBox(box, at)) return;
      for (let i = from; i < from + n; i += 9) {
        a.fromArray(tri, i);
        b.fromArray(tri, i + 3);
        c.fromArray(tri, i + 6);
        if (r.intersectTriangle(a, b, c, false, at)) {
          const w = at.clone().applyMatrix4(m),
            d = w.distanceTo(ray.origin);
          if (d < bd) {
            bd = d;
            const nn = b.clone().sub(a).cross(c.clone().sub(a)).transformDirection(m);
            if (nn.dot(ray.direction) > 0) nn.negate();
            best = { at: w, n: nn, ref };
          }
        }
      }
    };
    const gone = new Set();
    this.loose.forEach(l => l.pieces.forEach(p => gone.add(p.i)));
    const G = kit.u.uG.value;
    const rider = skip && skip.beast;
    for (const p of KIT)
      if (!gone.has(p.i) && !(rider && this.isBeast(p))) {
        const L = local(p),
          m = G[p.g].clone().multiply(
            M4()
              .makeRotationY((p.r * Math.PI) / 2)
              .setPosition(p.x, p.y, p.z)
          );
        test(m, L.box, L.g.p, 0, L.g.p.length, p);
      }
    for (const l of this.loose)
      if (l !== skip && !(skip && l.on && l.on === skip.fig)) {
        const m = this.matOf(l);
        test(l.fig ? m.multiply(l.o.u.uG.value[0]) : m, l.box, l.tri, 0, l.tri.length, l);
      }
    const t = -ray.origin.y / ray.direction.y;
    if (t > 0 && t < bd) {
      const w = ray.origin.clone().addScaledVector(ray.direction, t);
      if (Math.abs(w.x) < 40 && Math.abs(w.z) < 44) best = { at: w, n: V3(0, 1, 0), ref: null };
    }
    return best;
  },
  freeDown(x, y) {
    const h = this.hit(rayAt(x, y));
    this.fx = x;
    this.fy = y;
    this.dragged = false;
    const P = this.pick;
    let near = h && h.ref && h.ref.id ? h.ref : null;
    if (!near || !(near.fig || near.item)) {
      let m = h && h.ref && !['base', 'tile', 'flat', 'pond'].includes(h.ref.t) ? 9 : 24;
      for (const q of this.loose)
        if (q.fig || (q.item && !q.on)) {
          const s = project(q.x, q.y + (q.fig ? 1.3 : 0.4), q.z),
            d = Math.hypot(s[0] - x, s[1] - y);
          if (d < m) {
            m = d;
            near = q;
          }
        }
    }
    if (near && near.on) near = this.figOf(near.on); // always the whole person. Hats and gear come off with their own buttons
    if (!near && h && h.ref && !h.ref.id && this.isBeast(h.ref) && !this.parts) {
      near = this.beast;
      this.grabAt = [h.at.x - near.x, h.at.y, h.at.z - near.z];
    }
    if (near && (near.fig || near.item || near.beast || near === P)) {
      this.pickUp(near);
      this.moving = near;
      return true;
    }
    this.tapped = h;
    return false;
  },
  freeDrag() {
    return !!this.moving;
  },
  pickUp(l) {
    this.msg = null;
    if (this.pick !== l) {
      this.pick = l;
      this.parts = false;
      l.fig ? SND.who(l.fig) : l.beast ? SND[SET.words.beastSnd]() : SND.unclick(l.item ? 0.7 : 1.4);
      buzz(10);
      say(this.nameOf(l));
    }
  },
  nameOf(l) {
    if (l.fig) return FIGS[l.fig];
    if (l.beast) return SET.beast.name;
    if (l.item) return SET.items[l.item][l.who];
    return (
      {
        base: 'Base slab',
        brick: 'Brick',
        flat: 'Plate',
        tile: 'Paving tile',
        slope: 'Slope',
        corner: 'Corner slope',
        cap: 'Capstone',
        bowl: 'Fire bowl',
        flame: 'Flame',
        trunk: 'Palm trunk',
        leaves: 'Palm leaves',
        rock: 'Rock',
        tentpole: 'Tent frame',
        tent: 'Canvas',
        fire: 'Campfire',
        crate: 'Crate',
        pond: 'Water',
        reed: 'Reeds',
        colbase: 'Column base',
        drum: 'Column drum',
        capital: 'Capital',
        tomb: 'Sarcophagus',
        lid: 'Sarcophagus lid',
        mask: 'Gold mask',
        chest: 'Treasure chest',
        pile: 'Coins',
        jar: 'Jar',
        panel: 'Wall panel',
        seal: 'Scorpion seal',
        gem: 'Ruby',
        post: 'Gatepost',
        door: 'Stone door',
        sun: 'Sun disc',
        feather: 'Feather',
        pole: 'Banner pole',
        flag: 'Banner',
        plinth: 'Plinth',
        shaft: 'Obelisk section',
        tip: 'Obelisk tip',
        cat: 'Stone cat',
        cathead: 'Cat head',
        belly: 'Scorpion chassis',
        shell: 'Scorpion armour',
        head: 'Scorpion head',
        eye: 'Optical sensor',
        jaw: 'Mandible',
        thigh: 'Upper leg',
        shin: 'Lower leg',
        armu: 'Upper arm',
        arml: 'Forearm',
        palm: 'Claw housing',
        claw: 'Claw',
        link: 'Tail link',
        bulb: 'Venom bulb',
        sting: 'Sting',
        ...(SET.pieceNames || {})
      }[l.pieces[0].t] || 'Piece'
    );
  },
  freeMove(x, y) {
    const l = this.moving;
    if (!l) return;
    if (Math.hypot(x - this.fx, y - this.fy) > 6) this.dragged = true;
    if (!this.dragged) return;
    if (l.beast) {
      const ray = rayAt(x, y),
        t = (this.grabAt[1] - ray.origin.y) / ray.direction.y;
      if (!(t > 0)) return;
      const q = ray.origin.clone().addScaledVector(ray.direction, t),
        [ax, z0, z1] = SET.view.reach;
      l.x = clamp(Math.round((q.x - this.grabAt[0]) * 2) / 2, -ax, ax);
      l.z = clamp(Math.round((q.z - this.grabAt[2]) * 2) / 2, z0, z1);
      l.air = NOW;
      if (!(this.fallT > NOW - 0.1)) {
        this.fallT = NOW;
        this.restBeast();
      }
      return;
    }
    if (l.on) {
      l.on = null;
      l.r = 0;
      SND.unclick(0.6);
    }
    const lift = ptr && ptr.touch ? 40 : 0;
    const h = this.hit(rayAt(x, y - lift), l);
    if (!h) return;
    let { at, n } = h;
    if (n.y < 0.25) {
      const q = at.clone().addScaledVector(n, 0.9);
      const d = this.hit(new THREE.Ray(V3(q.x, at.y + 0.2, q.z), V3(0, -1, 0)), l);
      if (d) at = d.at;
    }
    const g = l.fig || l.item ? 0.25 : 0.5;
    const [ax, z0, z1] = SET.view.reach;
    l.x = clamp(Math.round(at.x / g) * g, -ax, ax);
    l.z = clamp(Math.round(at.z / g) * g, z0, z1);
    l.y = Math.max(0, at.y);
    l.air = NOW;
  },
  // set the creature down on the highest thing under its feet
  restBeast() {
    const l = this.beast,
      a = (l.r * Math.PI) / 4,
      F = SET.beast.feet || [
        [0, 0],
        [-3.4, -3],
        [3.4, -3],
        [-3.4, 3],
        [3.4, 3]
      ];
    l.y = Math.max(
      ...F.map(([x, z]) => this.floorAt(l.x + x * Math.cos(a) + z * Math.sin(a), l.z - x * Math.sin(a) + z * Math.cos(a), l))
    );
  },
  // put a hat or some gear on whoever is closest to the finger
  wear(l, k) {
    const o = this.worn(k, l.item);
    if (o && o !== l) this.takeOff(o);
    l.on = k;
    this.keepLoose(l);
    SND.click(4, 0.6);
    SND.who(k);
  },
  takeOff(l) {
    const f = this.figOf(l.on),
      a = (f.r * Math.PI) / 4,
      s = l.item === 'hat' ? -1.5 : 1.5;
    l.on = null;
    l.x = f.x + Math.cos(a) * s;
    l.z = f.z - Math.sin(a) * s;
    l.r = f.r;
    const h = this.hit(new THREE.Ray(V3(l.x, f.y + 3, l.z), V3(0, -1, 0)), l);
    l.y = h ? h.at.y : f.y;
    l.yv = l.y + 1;
    this.keepLoose(l);
    SND.unclick(0.6);
  },
  freeUp(x, y) {
    const l = this.moving;
    this.moving = null;
    if (l && l.item && this.dragged) {
      l.air = 0;
      const up = ptr && ptr.touch ? 40 : 0;
      let b = null,
        m = 46;
      for (const f of this.loose)
        if (f.fig) {
          const s = project(f.x, f.y + (l.item === 'hat' ? 2.3 : 1), f.z),
            d = Math.hypot(s[0] - x, s[1] - (y - up));
          if (d < m) {
            m = d;
            b = f;
          }
        }
      if (b) {
        this.wear(l, b.fig);
        this.dragged = false;
        const s = project(b.x, b.y + 2, b.z);
        sparks(s[0], s[1], 12, ['#fff', GOLD], 140);
        return;
      }
    }
    if (l && l.beast) {
      l.air = 0;
      if (this.dragged) {
        this.restBeast();
        this.keepLoose(l);
        SND.thud();
        buzz(20);
      }
      return;
    }
    if (l && this.dragged) {
      l.air = 0;
      l.pieces.length > 1 ? SND.click(3, 1.2) : SND.click(1, 2);
      buzz(12);
      if (!l.fig) this.voice(l.pieces[0], true);
      this.keepLoose(l);
      const s = project(l.x, l.y, l.z);
      sparks(s[0], s[1], 10, ['#fff'], 130);
    }
  },
  freeTap() {
    const h = this.tapped;
    this.tapped = null;
    if (!h || !h.ref) {
      this.pick = null;
      return;
    }
    if (h.ref.id) return this.pickUp(h.ref);
    const p = h.ref;
    if (p.t === 'base') {
      this.pick = null;
      return;
    }
    const w = V3(p.x, p.y, p.z).applyMatrix4(kit.u.uG.value[p.g]);
    const keep = this.parts,
      b = this.isBeast(p);
    this.pickUp(this.makeLoose(String(p.i), [p], [w.x, w.y, w.z, p.r * 2 + (b ? this.beast.r : 0), 0]));
    if (keep) {
      this.parts = true;
      this.note(`Off it comes. Drag it anywhere, or tap another part of ${SET.beast.part}.`);
    }
  },
  freeKey(k) {
    const l = this.pick;
    if (k === 'Tab') return;
    if (!l) {
      if (k === 'ArrowLeft') this.azT -= 0.3;
      if (k === 'ArrowRight') this.azT += 0.3;
      return;
    }
    const d = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, -0.5], ArrowDown: [0, 0.5] }[k];
    if (d) {
      const a = this.az,
        X = l.x + d[0] * Math.cos(a) + d[1] * Math.sin(a),
        Z = l.z - d[0] * Math.sin(a) + d[1] * Math.cos(a);
      l.x = X;
      l.z = Z;
      if (l.beast) this.restBeast();
      else {
        const h = this.hit(new THREE.Ray(V3(X, l.y + 3, Z), V3(0, -1, 0)), l);
        if (h) l.y = h.at.y;
      }
      this.keepLoose(l);
      SND.brick(0.3);
    }
    if (k === 'r' || k === 't') this.freeTurn();
    if (k === 'p') this.freePose();
    if (k === 'Escape') this.pick = null;
  },
  freeTurn() {
    const l = this.pick;
    if (!l) return;
    l.r = l.r + (l.fig || l.beast ? 1 : 2);
    if (l.beast) this.restBeast();
    SND.turn();
    this.keepLoose(l);
  },
  freePose() {
    const l = this.pick;
    if (!l || !l.fig) return;
    l.pose = (l.pose + 1) % POSES.length;
    SND.who(l.fig);
    this.keepLoose(l);
  },
  freeHome() {
    const l = this.pick;
    if (!l) return;
    const p = l.pieces[0];
    delete SAVE.free[l.id];
    if (l.beast) {
      [l.x, l.y, l.z] = SET.beast.at;
      l.r = 0;
      store();
      SND.click(2, 2);
      return;
    }
    if (l.item) {
      this.wear(l, l.who);
      return;
    }
    if (l.fig) {
      const b = l.pieces.find(q => q.t === 'figbody');
      l.x = b.x;
      l.y = b.y;
      l.z = b.z;
      l.r = 0;
      l.pose = 0;
      this.keepLoose(l);
    } else {
      hidePiece(p.i, false);
      main3.remove(l.o);
      l.o.free();
      this.loose.splice(this.loose.indexOf(l), 1);
      this.pick = null;
      store();
    }
    SND.click(2, 1);
  },
  freeDraw() {
    const K = 1 - Math.exp(-DT * 14),
      PK = this.pick;
    if (this.beast) {
      const l = this.beast;
      l.rv = lerp(l.rv, l.r, K);
      l.yv = lerp(l.yv, l.y + (l.air ? 0.8 : 0), K);
    }
    for (const pass of [0, 1])
      for (const l of this.loose) {
        if (!!l.on !== !!pass) continue;
        const o = l.o,
          me = l === PK || (PK && l.on && PK.fig === l.on);
        l.rv = lerp(l.rv, l.r, K);
        l.yv = lerp(l.yv, l.y + (l.air ? 0.5 : 0), K);
        o.u.uLMix.value = l === PK ? 1 : 0;
        o.u.uLA.value = me ? 1 : 0.6;
        o.u.uGlow.value = me ? 0.15 + 0.1 * Math.sin(NOW * 5) : 0;
        if (l.fig) {
          const G = o.u.uG.value,
            t = NOW,
            P = l.pose,
            A =
              P === 1
                ? [...raise(-1, 1, Math.sin(t * 2.5) * 0.06), ...raise(1, 1, Math.sin(t * 2.5) * 0.06)]
                : P === 2
                  ? [...waving(t), 0, 0, 0]
                  : P === 3
                    ? [0, -1.5 + Math.sin(t * 3) * 0.12, 0, 0, -1.5 + Math.cos(t * 3) * 0.12, 0]
                    : [0, 0, 0, 0, 0, 0];
          l.pa = l.pa ? l.pa.map((v, i) => lerp(v, A[i], K)) : A.slice();
          const Q = l.pa; // each arm: out, forward, round. They glide from pose to pose
          G[0].identity();
          if (P === 4) G[0].copy(M4().makeTranslation(0, 0.6, 1)).multiply(M4().makeRotationX(-Math.PI / 2));
          else if (P === 3) G[0].copy(M4().makeRotationZ(Math.sin(t * 3) * 0.1));
          else if (l === PK && !l.air) G[0].copy(M4().makeTranslation(0, Math.abs(Math.sin(t * 5)) * 0.12, 0));
          G[1].copy(G[0]).multiply(pivot(-0.45, 1.38, 0, Q[1], Q[2], Q[0]));
          G[2].copy(G[0]).multiply(pivot(0.45, 1.38, 0, Q[4], Q[5], Q[3]));
        }
        o.matrix.copy(this.matOf(l, true));
        o.matrixWorldNeedsUpdate = true;
      }
  },
  face(k) {
    this.faces = this.faces || {};
    if (this.faces[k]) return this.faces[k];
    const g = new Geo();
    for (const p of KIT)
      if (p.a[0] === k && p.t !== 'gear') {
        g.at(0, p.t === 'figbody' ? 0 : 1.6, 0);
        drawPiece(g, p);
      }
    const o = thing(g, { uLA: 0.6 });
    one3.add(o);
    const pic = photo(one3, 96, 96, () =>
      frame(V3(0, k === 'jack' || k === 'pip' ? 2.45 : 2.25, 0), 0.35, 0.15, 1.35, [0, 0, 96, 96], 24)
    );
    one3.remove(o);
    o.free();
    return (this.faces[k] = pic);
  },
  // a ring on the ground shows what is picked up when it is too big to light up
  ringHud() {
    const l = this.pick;
    if (!l || !l.beast) return;
    G2.strokeStyle = '#fff';
    G2.lineWidth = 3;
    G2.setLineDash([10, 8]);
    G2.lineDashOffset = -NOW * 20;
    G2.beginPath();
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * 6.2832,
        q = project(l.x + Math.cos(a) * SET.beast.r, l.yv + 0.3, l.z + Math.sin(a) * SET.beast.r);
      i ? G2.lineTo(q[0], q[1]) : G2.moveTo(q[0], q[1]);
    }
    G2.stroke();
    G2.setLineDash([]);
  },
  freeHud() {
    this.ringHud();
    const p = 14,
      w = wide ? Math.min(W - 28, 560) : W - 28;
    G2.fillStyle = grad(0, 0, 0, 130, NAVY, 0.9, 0);
    G2.fillRect(0, 0, W, 130);
    topRight();
    text('Free building', p, 42, 32, { w: 700 });
    const l = this.pick;
    const line =
      this.msg && NOW - this.msgT < 6
        ? this.msg
        : l
          ? l.fig
            ? `${FIGS[l.fig]}: ${POSES[l.pose].toLowerCase()}. Drag to move.`
            : this.parts
              ? `Tap the part of ${SET.beast.part} you want to take off.`
              : `${this.nameOf(l)}. Drag it anywhere.`
          : 'Tap a piece to loosen it, then drag it. Drag the sky to look around.';
    wrap(line, wide ? 540 : W - 100, 17.5)
      .slice(0, 3)
      .forEach((s, i) => text(s, p, 66 + i * 20, 17.5, { c: ICE }));
    const H2 = 48,
      y1 = H - 8 - H2,
      y0 = y1 - H2 - 8,
      F = Object.keys(FIGS),
      bw = Math.min(64, (w - (F.length - 1) * 6) / F.length),
      y00 = y0 - bw - 10; // people
    F.forEach((k, i) => {
      const q = this.figOf(k),
        X = p + i * (bw + 6);
      button(
        'fig' + k,
        FIGS[k],
        X,
        y00,
        bw,
        bw,
        () => {
          this.pickUp(q);
          this.focT = V3(q.x, q.y + 2, q.z).lerp(V3(0, 5, 2), 0.2);
          this.zT = 11.5;
          this.elT = 0.55;
          this.azT = Math.round(this.azT / 6.283) * 6.283 + (q.x > 6 ? 0.45 : q.x < -6 ? -0.45 : 0.2);
        },
        { on: l === q, size: 1, quiet: true, iconOnly: true }
      );
      G2.drawImage(this.face(k), X + 3, y00 + 3, bw - 6, bw - 6);
    });
    const m = (w - 24) / 4,
      B4 = (i, id, label, y, fn, o = {}) => button(id, label, p + i * (m + 8), y, m, H2, fn, { size: 18, quiet: true, ...o });
    if (l) {
      const who = l.fig,
        hat = who && this.worn(who, 'hat'),
        gear = who && this.worn(who, 'gear');
      B4(0, 'fturn', 'Turn', y0, () => this.freeTurn(), { icon: 'turn' });
      if (who) {
        B4(1, 'fpose', 'Pose', y0, () => this.freePose());
        B4(2, 'fhat', hat ? 'Hat off' : 'Hat on', y0, () => {
          hat
            ? this.takeOff(hat)
            : this.wear(
                this.loose.find(q => q.id === 'hat-' + who),
                who
              );
        });
        B4(3, 'fgear', gear ? 'Gear off' : 'Gear on', y0, () => {
          gear
            ? this.takeOff(gear)
            : this.wear(
                this.loose.find(q => q.id === 'gear-' + who),
                who
              );
        });
      }
      if (l.beast) {
        B4(1, 'fpoke', 'Poke it', y0, () => {
          this.mv.hit = 1;
          this.want.wake = 1;
          SND[SET.words.beastSnd]();
          buzz([30, 30, 90]);
        });
        button(
          'fpart',
          this.parts ? 'Leave it whole' : 'Take a part off',
          p + 2 * (m + 8),
          y0,
          m * 2 + 8,
          H2,
          () => {
            this.parts = !this.parts;
            this.msg = null;
            SND.tap();
          },
          { size: 18, quiet: true, on: this.parts }
        );
      }
      B4(0, 'fhome', 'Put back', y1, () => this.freeHome());
      B4(1, 'fdone', 'Let go', y1, () => {
        this.pick = null;
        this.parts = false;
        this.focT = V3(...SET.view.free);
        this.zT = SET.view.freeR;
      });
      if (l.fig && SC.play)
        button('fplay', `Play as ${FIGS[l.fig]}`, p + 2 * (m + 8), y1, m * 2 + 8, H2, () => go('play', { fig: l.fig }), {
          kind: 'red',
          size: 18
        });
    } else {
      const Q = SET.words;
      B4(0, 'fopen', Q.open[this.want.open], y0, () => {
        this.want.open = 1 - this.want.open;
        SND[Q.openSnd]();
      });
      B4(1, 'fcap', Q.cap[this.want.cap], y0, () => {
        this.want.cap = 1 - this.want.cap;
        SND.reed(this.want.cap ? [62, 66, 69, 74] : [74, 69, 66, 62], 0.1, 0.12);
      });
      B4(2, 'fscorp', Q.beast, y0, () => {
        this.mv.hit = 1;
        this.want.wake = 1;
        SND[Q.beastSnd]();
        buzz([30, 30, 90]);
      });
      B4(3, 'fsnow', 'Fireworks', y0, () => {
        for (let i = 0; i < 4; i++)
          setTimeout(() => {
            sparks(W * (0.2 + Math.random() * 0.6), H * (0.12 + Math.random() * 0.25), 50, ['#fff', RED, GOLD], 380);
            SND.clack(1, 0.6);
            SND.tap();
          }, i * 260);
      });
      B4(0, 'fbook', 'Booklet', y1, () => {
        this.pick = null;
        this.book = { n: STEPS.length - 1 };
      });
      B4(1, 'ftidy', 'Tidy up', y1, () => {
        const n = Object.keys(SAVE.free).length;
        SAVE.free = {};
        store();
        this.unfree();
        this.free();
        for (let i = 0; i < Math.min(8, n); i++) setTimeout(() => SND.click(i, 1), i * 70);
        this.note('All back where the drawing says.');
      });
      B4(2, 'fask', 'Ask for more', y1, () => openAsk(), { size: 17 });
      B4(3, 'shelfgo', 'Kit shelf', y1, () => go('shelf'));
      if (SC.play)
        button('run', 'Play mode', p, y00 - 58, wide ? 170 : 150, 50, () => go('play', {}), { kind: 'red', size: 21, shine: 1 });
    }
  }
});

/* ===== the request desk ===== */
const askEl = document.getElementById('ask');
const $ = i => document.getElementById(i);
function openAsk() {
  askEl.hidden = false;
  $('ask-done').hidden = true;
  $('ask-form').hidden = false;
  count();
  listAsks();
  SND.relay(2);
  if (matchMedia && matchMedia('(hover:hover)').matches) $('ask-set').focus();
}
function closeAsk() {
  askEl.hidden = true;
}
function listAsks() {
  const L = $('ask-list');
  L.textContent = '';
  ME.asks
    .slice(-4)
    .reverse()
    .forEach(a => {
      const li = document.createElement('li');
      const b = document.createElement('b');
      b.textContent = a.set;
      const s = document.createElement('span');
      s.textContent = a.sent ? 'delivered to the drawing office' : a.refused ? 'came back up the tube' : 'in the outbox';
      li.append(b, s);
      L.appendChild(li);
    });
  $('ask-old').hidden = !ME.asks.length;
}
$('ask-form').addEventListener('submit', async e => {
  e.preventDefault();
  const set = $('ask-set').value.trim(),
    note = $('ask-note').value.trim().slice(0, room());
  if (!set) {
    $('ask-set').focus();
    return;
  }
  const a = { from: WHO.name, set, note, at: new Date().toISOString(), sent: false };
  ME.asks.push(a);
  store();
  $('ask-set').value = $('ask-note').value = '';
  $('ask-form').hidden = true;
  $('ask-done').hidden = false;
  $('ask-word').textContent = 'Sending it down the tube.';
  SND.swoosh();
  SND.modem();
  const go2 = Date.now();
  await sendAsks();
  await new Promise(r => setTimeout(r, Math.max(0, 900 - (Date.now() - go2))));
  $('ask-word').textContent = a.sent
    ? 'Delivered. The drawing office has it, and they will consider it. They read every one.'
    : a.refused
      ? 'The tube sent that one straight back. Try it in fewer words, with plain letters and numbers.'
      : 'The line to the drawing office is quiet, so I put this in the outbox. It goes out by itself the next time the line is open.';
  a.sent ? SND.link() : SND.tap();
  listAsks();
});
const room = () =>
  Math.max(0, CONFIG.server.limit - CONFIG.server.body({ from: WHO.name, set: $('ask-set').value.trim(), note: ' ' }).length + 1);
const count = () => {
  const n = room();
  $('ask-note').maxLength = n;
  if ($('ask-note').value.length > n) $('ask-note').value = $('ask-note').value.slice(0, n);
  $('ask-left').textContent = `${n - $('ask-note').value.length} letters left. The tube is narrow.`;
};
for (const i of ['ask-set', 'ask-note']) $(i).addEventListener('input', count);
$('ask-more').addEventListener('click', () => {
  SND.tap();
  $('ask-done').hidden = true;
  $('ask-form').hidden = false;
  count();
});
for (const i of ['ask-x', 'ask-back'])
  $(i).addEventListener('click', () => {
    SND.tap();
    closeAsk();
  });
$('ask-who').textContent = CONFIG.guide;
onSet.push(() => {
  $('ask-back').textContent = 'Back to my ' + SET.short;
});
