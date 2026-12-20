// 吸う: 0-0.9 rest; 0.9-1.6 hands rise to chest; 1.2-2.9 air streaks stream into his face;
// 2.9-3.9 he holds the breath still; 3.9-5.5 he settles; 5.5-7.0 rest again. Loop 7 s.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { between } from './helpers.js';
import { smooth } from '../pieces/util.js';
import { actor } from './model-kit.js';
import { G, mesh, solid } from '../pieces/shape-kit.js';
import { ADULT } from './q-common.js';

function myScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const who = actor('guy', ADULT * u);
  group.add(who.group);
  const air = new THREE.Group();
  air.name = 'air'; air.userData.flies = true;
  air.position.set(B.maxX + 0.86 * u, floor + 0.65 * u, 0.15 * u);
  const geo = G.box(0.14 * u, 0.045 * u, 0.045 * u, 0, 0, 0), mat = solid(0xe4f4ff);
  const bars = [], starts = [];
  for (let i = 0; i < 6; i++) {
    const m = mesh(geo, mat); m.name = 'air'; m.rotation.z = 0.22; m.userData.flies = true;
    const s = new THREE.Vector3(B.maxX + (0.74 + 0.05 * i) * u, floor + (0.78 - 0.05 * i) * u, (0.13 + 0.025 * (i % 3)) * u);
    starts.push(s);
    m.position.copy(s).sub(air.position);
    bars.push(m); air.add(m);
  }
  group.add(air);
  const loop = 7, D = Math.PI / 180;
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
    who.pose('Idle', t);
    who.group.position.set(B.maxX + 0.40 * u, floor, 0.14 * u);
    who.group.rotation.y = 22 * D;
    const kHands = inOut(v, 0.9, 0.7, 5.0, 0.4);
    const kHead = inOut(v, 0.9, 0.3, 2.9, 0.5);
    const kTorso = inOut(v, 1.3, 0.1, 2.6, 0.5);
    const kSlide = inOut(v, 1.2, 1.7, 4.4, 2.6);
    air.position.x = B.maxX + (0.86 - 0.13 * kSlide) * u;
    air.visible = !pre && v >= 1.2 && v <= 4.4;
    group.updateMatrixWorld(true);
    const airMid = group.localToWorld(air.position.clone());
    who.alive(v, { loop: 7, look: airMid, lookK: inOut(v, 1.4, 0.3, 2.9, 0.1) });
    who.turn('Head', -0.06 * kHead);
    who.turn('Torso', -0.07 * kTorso);
    who.handTo('R', group.localToWorld(P(0.50, 0.52, 0.24)), kHands);
    who.handTo('L', group.localToWorld(P(0.32, 0.50, 0.22)), kHands);
    const F = group.worldToLocal(who.at('mouth', new THREE.Vector3()));
    for (let i = 0; i < 6; i++) {
      const kI = smooth(between(v, 1.2 + 0.1 * i, 3.2));
      const dir = starts[i].clone().sub(F); dir.setLength(0.10 * u);
      const end = F.clone().add(dir);
      bars[i].position.copy(starts[i].clone().lerp(end, kI).sub(air.position));
      bars[i].scale.setScalar(Math.max((1 - 0.35 * kI) * (1 - smooth(between(v, 2.9, 3.05))), 1e-3));
    }
  } };
}
export const SCENES = { 'q-inhale': myScene };
