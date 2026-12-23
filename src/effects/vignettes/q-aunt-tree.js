// おばさん aunt (w2261500): an old tree at golden hour bears the family as living portraits: grandmother at the top, under
// her the mother (left) and the mother's younger sister (right), under the mother her schoolboy. 10 s: a light climbs like
// sap from the child (1.0) to the mother (2.2), the grandmother (3.3) and down the other side to the aunt (4.7); her frame
// blazes, she laughs, leans out and waves across the tree; the boy waves back; held until the loop starts again.
import * as THREE from 'three';
import { acts, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { solid, glow, joined } from './scene-kit.js';
import { portrait, cutBelow, tree, leaves, lawn, sap } from './q-aunt-tree-parts.js';

const LOOP = 10;
const smooth = (k) => k * k * (3 - 2 * k);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, toWorld } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(tree(u), 0, 0, 0); put(lawn(u), 0, 0, 0);
  const crown = leaves(u, L); group.add(...crown.meshes);

  const statics = new THREE.Group(), mats = new Map();
  // [x, y of the middle, inner w, h], the toy, its scale, and where its own chest is cut
  const make1 = (box, opts, scale, cutAt, look) => {
    const [x, y, w, h] = box, f = portrait(u, w, h, { ...look, mats, statics }); put(f.group, x, y, 0); f.still.position.copy(L(x, y, 0));
    const t = toy(u, opts); t.group.scale.setScalar(scale); group.add(t.group);
    const cut = { value: -1e9 }; cutBelow(t.group, cut);
    return { f, t, x, y, h, w, scale, cutAt, cut, home: L(x, y - h / 2 - cutAt * scale, -0.02), edge: L(x, y - h / 2 - 0.004, 0) };
  };
  const gran = make1([0.79, 0.965, 0.27, 0.3], { age: 'elder', hair: 'bun', hairColor: 'white', glasses: 0x6a4a2c, outfit: 'sweater', top: 0x74486e }, 0.8, 0.41, { back: 0x8a7a9a });
  const mum = make1([0.43, 0.54, 0.28, 0.32], { age: 'adult', hair: 'bob', hairColor: 'brown', outfit: 'dress', top: 0x2f8a52, bottom: 0x2f8a52 }, 0.8, 0.455, { back: 0x9ab0b8 });
  const aunt = make1([1.165, 0.535, 0.33, 0.37], { age: 'adult', hair: 'curly', hairColor: 'chestnut', outfit: 'dress', top: 0xffc41f, bottom: 0xffc41f, trim: 0xffffff }, 0.9, 0.455, { back: 0x2c8c94, gold: 0xf6c24e, border: 0.034 });
  const boy = make1([0.42, 0.15, 0.25, 0.26], { age: 'child', hair: 'short', hairColor: 'black', outfit: 'uniform' }, 0.74, 0.272, { back: 0xa8c4cc });
  const all = [gran, mum, aunt, boy];
  group.add(joined(statics)); aunt.f.group.userData.noHalo = true;
  // the cords they hang by
  put(solid(u, new THREE.MeshStandardMaterial({ color: 0xc8a064, roughness: 0.8 }), 'cords', ...[gran, mum, aunt, boy].flatMap((p) => [-1, 1].map((s) =>
    G.tube([[p.x + s * p.w * 0.32, p.y + p.h / 2 + 0.02, -0.02], [p.x + s * 0.01, p === gran ? 1.14 : p.y + p.h / 2 + 0.065, -0.14]], 0.004)))), 0, 0, 0);
  const r = aunt.t.dims.headR / u;                                     // her big gold hoops
  const ears = solid(u, new THREE.MeshStandardMaterial({ color: 0xffc43a, roughness: 0.25, metalness: 0.5, emissive: 0x5a3a00 }), 'earrings',
    ...[-1, 1].flatMap((s) => [G.torus(0.033, 0.008, Math.PI * 2, s * r * 1.13, -0.035, 0, 0), G.sphere(0.012, s * r * 1.13, 0, 0)]));
  ears.position.set(0, aunt.t.dims.headY - r * 0.3 * u, r * 0.3 * u); aunt.t.head.add(ears);

  const blaze = glow(u, { color: 0xffc444, w: 0.85, h: 0.9, power: 1.6 }); put(blaze, aunt.x, aunt.y, -0.105);
  const way = sap(u, L, [[0.42, 0.26], [0.4, 0.35], [0.43, 0.42], [0.43, 0.7], [0.46, 0.8], [0.55, 0.85], [0.66, 0.83], [0.79, 0.76], [0.92, 0.83], [1.03, 0.855], [1.13, 0.81], [1.165, 0.7]]);
  group.add(...way.meshes);
  const motes = many([[new THREE.SphereGeometry(0.006 * u, 7, 5), 0xffe6a0]], 26, 1.4); motes.userData.flies = true; motes.name = 'motes'; group.add(motes);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, p = v / LOOP;
    const rest = 1 - smooth(between(v, 0.15, 1.1));                     // the last loop's glow dying away
    const on = (a, b) => Math.max(smooth(between(v, a, b)), rest);
    const k = { boy: on(1.0, 1.5), mum: on(2.1, 2.55), gran: on(3.15, 3.65), aunt: on(4.55, 5.0) };
    const fade = (k0) => (v < 4.6 ? k0 : lerp(k0, 0.3, smooth(between(v, 5.0, 6.0))));
    const lean = on(4.95, 5.55), wave = on(5.15, 5.65), back = on(6.0, 6.45);
    crown.step(p);
    const head = v < 1.2 ? 0 : v < 2.3 ? lerp(0, 0.34, smooth(between(v, 1.3, 2.3))) : v < 3.4 ? lerp(0.34, 0.64, smooth(between(v, 2.4, 3.4))) : lerp(0.64, 1.0, smooth(between(v, 3.6, 4.65)));
    way.set(rest > 0 ? 1 : head, rest > 0 ? rest * 0.55 : smooth(between(v, 1.1, 1.4)) * lerp(1, 0.6, smooth(between(v, 5.0, 6.0))));

    gran.f.lit(fade(k.gran) + (v < 4.6 ? 0 : 0)); mum.f.lit(fade(k.mum)); boy.f.lit(Math.max(fade(k.boy), 0.75 * back)); aunt.f.lit(k.aunt * (0.92 + 0.08 * Math.sin(6.2832 * 6 * p)));
    blaze.set(k.aunt * (1 + 0.1 * Math.sin(6.2832 * 6 * p))); blaze.visible = k.aunt > 0.01;
    for (const q of all) { q.t.reset(); q.t.idle(t + q.x * 3, LOOP); q.t.group.position.copy(q.home); q.t.group.rotation.y = 0; q.cut.value = toWorld(q.edge).y; }

    gran.t.face('smile', 0.6 + 0.3 * k.gran); gran.t.blink(Math.max(bump(v, 2.2, 0.22), bump(v, 8.1, 0.22)));
    gran.t.look(0.28 * lean, -0.2 * lean - 0.2 * bump(v, 3.5, 0.35) - 0.16 * bump(v, 3.9, 0.3), 0.05 * Math.sin(6.2832 * p));
    mum.t.face('smile', 0.5 + 0.4 * k.mum); mum.t.blink(Math.max(bump(v, 1.7, 0.22), bump(v, 7.3, 0.22)));
    mum.t.look(0.35 * lean * (1 - 0.2 * back) - 0.1 * bump(v, 2.5, 1.0), -0.28 * bump(v, 2.45, 1.0) - 0.05, 0.04);
    boy.t.face('smile', 0.6 + 0.4 * back); boy.t.blink(Math.max(bump(v, 0.8, 0.22), bump(v, 8.6, 0.22)));
    boy.t.look(0.15 * k.boy + 0.3 * lean, 0.3 * bump(v, 1.1, 2.4) + 0.2 * lean, 0.07 * back);
    boy.t.arm('L', [0.19 * u + 0.04 * u * Math.sin(6.2832 * 17 * p), 0.52 * u, 0.12 * u], back);

    // the aunt: never quite still, then half out of her frame
    const a = aunt.t;
    a.group.position.x -= 0.045 * u * lean; a.group.position.z += 0.1 * u * lean; a.group.position.y += 0.012 * u * lean * Math.abs(Math.sin(6.2832 * 11 * p));
    a.lean(0.08 * lean, -0.13 * lean); a.face(lean > 0.5 ? 'happy' : 'smile', lean > 0.5 ? 2 * lean - 1 : 0.8); a.blink(Math.max(bump(v, 1.4, 0.2), bump(v, 3.0, 0.2), bump(v, 3.3, 0.2)));
    a.look(0.22 * Math.sin(6.2832 * 3 * p) * (1 - lean) - 0.3 * lean, -0.14 * lean, 0.13 * Math.sin(6.2832 * 4 * p) * (1 - lean) + 0.09 * lean * Math.sin(6.2832 * 8 * p));
    a.arm('R', [(-0.245 - 0.045 * Math.sin(6.2832 * 15 * p)) * u, (0.7 + 0.012 * Math.cos(6.2832 * 30 * p)) * u, 0.11 * u], wave);
    ears.rotation.z = 0.09 * Math.sin(6.2832 * 13 * p) * (0.4 + 0.6 * lean);

    for (let i = 0; i < 26; i++) {
      const f = (p * 2 + i * 0.618) % 1, q = L(0.3 + ((i * 0.381) % 1) * 1.05 + 0.02 * Math.sin(f * 7 + i), 0.05 + f * 0.85 * ((i * 0.77) % 1 + 0.3), 0.08 * Math.sin(i * 4.1));
      motes.set(i, q.x, q.y, q.z, Math.sin(Math.PI * f) * 0.9, 0);
    }
    motes.commit();
  } };
}
export const SCENES = { 'q-aunt-tree': make };
