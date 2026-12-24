/* ===== the trophies: one for every set, next to its box on the kit shelf. Until it is earned there is a plinth with a question mark, so everybody can see that there is something to find ===== */
const TROPHY = {
  made: {},
  won(id) {
    const s = ME.sets[id],
      q = s && obj(s.quest);
    return !!q && (q.won | 0) > 0;
  },
  plinth(g, on) {
    g.color(on ? '#ffffff' : '#8dbcf5').cyl(0, 0, 0, 1.15, 1.05, 0.3, 20);
    g.color(on ? RED : '#2566c8').cyl(0, 0.3, 0, 0.95, 0.95, 0.35, 20);
    g.color(on ? GOLD : '#8dbcf5').cyl(0, 0.65, 0, 1.02, 0.98, 0.12, 20);
  },
  // trophies are drawn to stand on a round foot two studs across, up to three high
  get(id) {
    const on = this.won(id) && QUESTS[id],
      k = id + (on ? 1 : 0);
    let t = this.made[id];
    if (t && t.k === k) return t.o;
    if (t) {
      shelf.s.remove(t.o);
      t.o.free();
    }
    const g = new Geo();
    g.at();
    this.plinth(g, on);
    if (on) {
      g.at(0, 0.77, 0);
      g.off3 = true;
      QUESTS[id].trophy(g);
    } else this.ask(g);
    g.at();
    const o = thing(g, { uLA: 0.7, uLMix: on ? 0 : 0.8, uLine: V3(1, 1, 1) });
    shelf.s.add(o);
    this.made[id] = { k, o };
    return o;
  },
  // a question mark out of bricks
  ask(g) {
    const c = on => g.color(on),
      b = (x, y, w, h) => g.box(x, 0.95 + y, 0, w, h, 0.34);
    c('#cfe6ff');
    b(0, 0, 0.34, 0.34);
    b(0, 0.55, 0.34, 0.42);
    b(0.24, 0.95, 0.5, 0.32);
    b(0.46, 1.27, 0.34, 0.4);
    b(0, 1.6, 0.9, 0.32);
    b(-0.42, 1.36, 0.32, 0.3);
  },
  // beside the box, a little in front of it
  place(i, b, z, sel, st) {
    const id = SC.shelf.ids[i],
      o = this.get(id),
      me = i === sel;
    o.visible = b.visible && !(me && st === 2);
    if (!o.visible) return;
    const k = me ? z : 0;
    o.position.set(
      b.position.x + lerp(5.15, wide ? 6 : 5, k),
      b.position.y - (me ? z * (Math.sin(NOW * 1.3) * 0.12 + 0.15) : 0),
      lerp(0.3, 2.6, k)
    );
    o.scale.setScalar(lerp(0.95, wide ? 1.35 : 1, k));
    o.rotation.y = this.won(id) ? NOW * (me ? 0.9 : 0.5) + i : Math.sin(NOW * 0.8 + i) * 0.35;
  },
  line(id) {
    const q = QUESTS[id];
    return !q ? '' : this.won(id) ? `Trophy: ${q.name}.` : q.lock || 'There is a secret in this one. Play mode knows.';
  }
};
