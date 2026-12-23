// Review sheet of scene-kit.js and hand-moves.js (hand-lineup, page 6): a hand picks up a cup, tilts it, puts it down, taps a
// box, pushes it, moves a coin; round it a table and a wall of every material.
import * as THREE from 'three';
import { acts } from './timeline.js';
import { places } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import { glow, shadow, mist, steam, beam, mat, solid, rbox, table, room } from './scene-kit.js';
import { lathe } from './toy-people-kit.js';
export const LOOP = 12;

export function kitLineup(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), put = (o, ...p) => { o.position.copy(L(...p)); group.add(o); return o; };
  put(room(u, { w: 1.5, h: 1.1, d: 0.7 }), 0.75, 0, -0.1); put(table(u, { w: 1.2, d: 0.5, h: 0.3 }), 0.75, 0, 0.05);
  [mat.wood(u), mat.plaster(u), mat.cloth(u), mat.stone(u), mat.metal(), mat.china(), mat.lacquer(), mat.glass()].forEach((m, i) => put(solid(u, m, `ball-${i}`, new THREE.SphereGeometry(0.055, 32, 24)), 0.12 + 0.17 * i, 0.98, -0.3));
  const cup = put(solid(u, mat.china(0xe8efe8), 'cup', lathe([[0, 0], [0.035, 0], [0.04, 0.01], [0.048, 0.12], [0.044, 0.12], [0.036, 0.015], [0, 0.012]], 1, 40)), 0.45, 0.3, 0.1);
  const box = put(solid(u, mat.lacquer(0x2f5a4a), 'box', rbox(0.12, 0.08, 0.12, 0.01).translate(0, 0.04, 0)), 0.72, 0.3, 0.12);
  const coin = put(solid(u, mat.metal(0xd8a83a), 'coin', new THREE.CylinderGeometry(0.03, 0.03, 0.012, 40).translate(0, 0.006, 0)), 1.0, 0.3, 0.2);
  const st = put(steam(u), 0.45, 0.42, 0.1), gl = put(glow(u, { w: 0.5 }), 0.3, 0.8, -0.3), ms = put(mist(u), 0.75, 0.15, 0.4), bm = put(beam(u), 0.9, 0.85, -0.2), sh = put(shadow(u, { w: 0.18 }), 0.45, 0.302, 0.1); bm.rotation.z = -0.4;
  const h = realHand(u, { size: 0.3, skin: 'warm', sleeve: 0x4a6a8a, cuff: 0xf2f2ee }); group.add(h.group);
  const play = handPlay(h, { u, L, rest: [1.25, 0.36, 0.3], restPose: 'rest', fingers: [-0.9, 0, -0.35], palm: [-0.3, -0.1, -1], moves: [
    { t: 1, do: 'pick', what: cup, at: [0.45, 0.36, 0.1], r: 0.045, fingers: [-0.45, 0, -0.9], palm: [-0.9, 0, 0.45] }, { t: 1.8, do: 'carry', to: [0.6, 0.5, 0.15] }, { t: 2, do: 'tilt', angle: 0.8, axis: [0, 0, 1], until: 3 }, { t: 4.3, do: 'put', to: [0.4, 0.3, 0.05] },
    { t: 5.6, do: 'tap', at: [0.72, 0.38, 0.12], n: 2, fingers: [-0.6, -0.7, -0.2], palm: [-0.5, -0.5, -0.2] },
    { t: 7, do: 'push', what: box, at: [0.78, 0.34, 0.12], to: [0.6, 0.3, 0.12], fingers: [-0.1, 0.3, -1], palm: [-1, 0, 0] },
    { t: 9, do: 'pick', what: coin, at: [1.0, 0.31, 0.2], gap: 0.06, fingers: [-0.6, -0.75, -0.2], palm: [-0.6, -0.3, -0.7] }, { t: 10, do: 'put', to: [0.8, 0.3, 0.25] }] });
  return { group, step(t) { const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v; play(v); for (const s of [st, ms]) s.set(1, v / LOOP); gl.set(0.8); bm.set(1); sh.set(v > 1 && v < 4.3 ? 0.4 : 1); } };
}
