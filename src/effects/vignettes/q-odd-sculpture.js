// 意見 opinion; view (w1156530): a bright gallery, one bronze lump turning on its plinth, three adults who see three
// things in it. 0.4 the old man tilts his head and lifts a hand: a bubble with a swan; 1.7 the woman: a teapot; 3.0 the
// cleaner: a boot. 4.3 they look at each other's bubbles and shake their heads, 5.1 each points at the lump again and the
// bubbles grow and press together; 5.6..8.8 the key picture, one thing and three views; 8.9 the bubbles pop, all three
// step round to look from a new side and step back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow } from './scene-kit.js';
import { sculpture, plinth, bubble, gallery, beard, specs, cane, mop } from './q-odd-sculpture-parts.js';

const LOOP = 10, SX = 0.8, BY = 1.0;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = gallery(u); room.position.copy(L(0, 0, 0)); group.add(room);
  const pool = glow(u, { color: 0xfff2cc, w: 0.85, h: 0.95 }); pool.position.copy(L(SX, 0.42, -0.35)); group.add(pool);
  const base = plinth(u); base.position.copy(L(SX, 0, 0.06)); group.add(base);
  const art = sculpture(u); art.position.copy(L(SX, 0.285, 0.06)); group.add(art);

  const man = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'suit', top: 0x4a3550, bottom: 0x2e2a38, tie: 0xc8a040, mustache: 0xdfe3ea });
  const woman = toy(u, { age: 'adult', hair: 'bun', hairColor: 'auburn', outfit: 'suit', top: 0xf2b416, trim: 0xf2b416, bottom: 0x3a3440, shoes: 0x2a2024 });
  const cleaner = toy(u, { age: 'adult', hair: 'curly', hairColor: 'black', skin: 'brown', outfit: 'sweater', top: 0x2668b0, bottom: 0x2668b0, trim: 0x8fc0f0, shoes: 0x23232a });
  const who = [
    { p: man, x: 0.35, z: 0.06, s: 0.9, face: 0.6, at: 0.4, bx: 0.4, hand: 'L', stick: 'R', kind: 'swan' },
    { p: woman, x: SX, z: -0.2, s: 0.86, face: 0.02, at: 1.7, bx: 0.8, hand: 'R', stick: null, kind: 'teapot' },
    { p: cleaner, x: 1.25, z: 0.06, s: 0.88, face: -0.6, at: 3.0, bx: 1.2, hand: 'R', stick: 'L', kind: 'boot' },
  ];
  for (const w of who) {
    w.p.group.scale.setScalar(w.s); group.add(w.p.group);
    w.b = bubble(u, w.kind); group.add(w.b.group);
    w.sh = shadow(u, { w: 0.24, d: 0.15 }); group.add(w.sh); w.sh.set(0.5);
  }
  man.head.add(beard(u, man.dims.headR / u, man.dims.headY / u));
  woman.head.add(specs(u, woman.dims.headR / u, woman.dims.headY / u));
  const stick = cane(u, 0.29), broom = mop(u, 0.34); man.group.add(stick); cleaner.group.add(broom);
  const ps = shadow(u, { w: 0.45, d: 0.28 }); ps.position.copy(L(SX, 0.003, 0.08)); group.add(ps); ps.set(0.6);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    art.rotation.y = 0.6 * Math.sin((2 * Math.PI * (v - 7.2)) / LOOP); pool.set(0.6, v / LOOP);
    const press = EASE.smooth(between(v, 5.1, 5.6)), pop = EASE.in(between(v, 8.85, 9.2));
    const roundK = inOut(v, 9.0, 0.45, 9.5, 0.45), walking = Math.max(inOut(v, 9.0, 0.1, 9.35, 0.1), inOut(v, 9.5, 0.1, 9.85, 0.1));

    who.forEach((w, i) => {
      const { p } = w, side = w.hand === 'L' ? 1 : -1;
      const speak = inOut(v, w.at, 0.45, w.at + 1.15, 0.35), point = inOut(v, 5.0 + i * 0.12, 0.35, 8.7, 0.35);
      const tilt = inOut(v, w.at - 0.25, 0.4, w.at + 1.0, 0.35), others = inOut(v, 4.25, 0.3, 5.0, 0.3);
      const shake = inOut(v, 4.55, 0.15, 5.0, 0.15) * Math.sin((v - 4.55) * 11);
      p.reset(); p.idle(t + i * 2.5, LOOP);
      const step = roundK * [0.06, 0.09, -0.06][i];
      p.group.position.copy(L(w.x + step, 0, w.z + (i === 1 ? 0 : 0.05 * roundK))); p.group.rotation.y = w.face + 0.25 * roundK * (i === 1 ? 1 : -Math.sign(w.face));
      p.legs(v * 2, walking);
      p.face(point > 0.5 || speak > 0.4 ? 'smile' : tilt > 0.3 || others > 0.3 ? 'thinking' : 'neutral', 1);
      p.blink(bump(v, 2.6 + i * 1.3, 0.2) + bump(v, 7.3 + i * 0.35, 0.2));
      // at the sculpture (inward and down), up at the bubbles, or out to the viewer while speaking
      const inward = [0.35, 0, -0.35][i];
      const glance = [0.55, 0.45 * Math.sin((v - 4.25) * 4), -0.55][i];
      p.look(lerp(inward, -w.face * 0.6, speak) + others * (glance - inward) + 0.3 * shake, lerp(-0.14, 0.05, speak) + 0.34 * others, 0.24 * tilt * side);
      const reach = [[0.24, 0.48, 0.14], [-0.21, 0.5, 0.2], [-0.24, 0.48, 0.14]][i], show = [[0.24, 0.53, 0.13], [-0.23, 0.53, 0.14], [-0.24, 0.53, 0.13]][i];
      const k = Math.max(speak, point);
      p.arm(w.hand, show.map((c, j) => lerp(c, reach[j], point) * u), k);
      if (w.stick) p.arm(w.stick, [(w.stick === 'L' ? 0.19 : -0.19) * u, (i === 0 ? 0.29 : 0.34) * u, 0.09 * u], 1);

      const born = EASE.back(between(v, w.at + 0.3, w.at + 0.75));
      const size = born * (1 + 0.1 * press) * (1 - pop) * (1 + 0.1 * bump(v, 8.75, 0.25));
      const g = w.b.group; g.visible = size > 0.02; g.scale.set(Math.max(0.001, size * (1 - 0.03 * press * bump(v, 5.45, 0.6))), Math.max(0.001, size), Math.max(0.001, size));
      g.position.copy(L(w.bx + (w.bx - 0.8) * 0.015 * press, lerp(0.78, BY, born) + 0.006 * Math.sin((2 * Math.PI * 3 * v) / LOOP + i * 2) * (1 - press), 0.02));
      w.b.thing.rotation.y = 0.35 * Math.sin((2 * Math.PI * 2 * v) / LOOP + i);
      w.sh.position.copy(L(w.x + step, 0.004, w.z));
    });
    stick.position.copy(man.handPos('R')); broom.position.copy(cleaner.handPos('L'));
  } };
}
export const SCENES = { 'q-odd-sculpture': make };
