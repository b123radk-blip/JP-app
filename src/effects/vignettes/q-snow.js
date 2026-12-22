// 雪 (plan 207, card w1386500): a girl holds a shallow tray out flat in front of her and white flakes fall
// into it. 0-0.4: Idle, tray held out, hands ease in. 0.4-5.5: both grips on the tray rims, flakes fall, the
// snow heap grows 0 -> 1.3. 5.5-6.0: payoff, the tray heaped high with white. 6.0-7.6: the heap shrinks back
// while she still holds the tray; 7.6-8.0 hands ease back to her sides so the loop closes. The tray never moves.
import * as THREE from 'three';
import { acts, inOut, rand } from './timeline.js';
import { actor } from './model-kit.js';
import { many, flies } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { ADULT } from './q-common.js';
import { between, places } from './helpers.js';

const PITCH = 40 * Math.PI / 180;

function snow(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W } = places(stage, group);
  const who = actor('gal2', ADULT * u);
  const tray = new THREE.Group(); tray.name = 'tray';
  tray.add(OBJECTS['snow-tray'](u * 1.3));
  const hg = G.sphere(0.045 * u, 0, 0.028 * u, 0); hg.scale(1.35, 0.85, 1.0);
  const heap = solidProp([[hg, 0xffffff]], 0.9); heap.name = 'snow-heap';
  const flakes = flies(many([[G.box(0.026 * u, 0.005 * u, 0.005 * u, 0, 0, 0), 0xffffff], [G.box(0.026 * u, 0.005 * u, 0.005 * u, 0, 0, 0).rotateZ(Math.PI / 3), 0xffffff], [G.box(0.026 * u, 0.005 * u, 0.005 * u, 0, 0, 0).rotateZ(2 * Math.PI / 3), 0xffffff]], 28, 0.9)); flakes.name = 'flakes';
  group.add(who.group, tray, heap, flakes);
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
    const grow = pre ? 0 : between(v, 0.4, 5.5) * (1 - between(v, 6.0, 7.6));
    const k = pre ? 0 : between(v, 0, 0.4) * (1 - between(v, 7.6, 8.0));
    who.pose('Idle', t);
    who.group.position.copy(L(0.604, 0, 0.142));
    who.alive(v, { loop: 8, look: W(0.7, 0.6, 0.26), lookK: pre ? 0 : between(v, 0.4, 1.2) * (1 - between(v, 6.4, 7.4)) });
    who.grip('L', W(0.59, 0.54, 0.27), new THREE.Vector3(1, 0.2, 0.3).normalize(), 0.015 * u, k);
    who.grip('R', W(0.81, 0.54, 0.27), new THREE.Vector3(-1, 0.2, 0.3).normalize(), 0.015 * u, k);
    tray.position.copy(L(0.7, 0.535, 0.26)); tray.rotation.set(PITCH, 0, 0);
    heap.position.copy(L(0.7, 0.548 + 0.045 * grow, 0.26)); heap.rotation.set(PITCH, 0, 0);
    const hs = Math.max(1e-3, 1.3 * grow); heap.scale.set(hs, Math.max(1e-3, 1.05 * grow), Math.max(1e-3, 1.55 * grow));
    const top = 0.55 + 0.09 * grow;
    flakes.position.copy(L(0.73, 0, 0.26));
    for (let i = 0; i < 28; i++) {
      const f = (((v / 2.4 + rand(i, 9)) % 1) + 1) % 1;
      const x = (rand(i, 1) - 0.5) * 0.18 * u + Math.sin(f * 6 + i) * 0.012 * u;
      const z = (rand(i, 3) - 0.5) * 0.12 * u + Math.cos(f * 5 + i * 2) * 0.01 * u;
      flakes.set(i, x, (1.12 - f * (1.12 - top)) * u, z, 1, f * 4 + i, i * 1.7, f * 3 + i * 0.6);
    }
    flakes.commit();
  } };
}
export const SCENES = { 'q-snow': snow };
