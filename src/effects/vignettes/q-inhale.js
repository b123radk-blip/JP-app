// 吸う: a man breathes in — pale air streaks stream in from the right and vanish at his face while his hands
// rise to his chest, his shoulders lift and he tips back, then he holds the breath still, then settles.
// 0.0-0.9 rest; 0.9-1.6 hands rise to chest; 1.2-2.9 air streams in and vanishes at his face; 2.9-3.9 holds it;
// 3.9-5.5 settles back down; 5.5-7.0 rest again. Nothing ever leaves his face.
import * as THREE from 'three';
import { acts, inOut } from './timeline.js';
import { between } from './helpers.js';
import { smooth } from '../pieces/util.js';
import { actor } from './model-kit.js';
import { G, mesh, solid } from '../pieces/shape-kit.js';
import { ADULT } from './q-common.js';

const D = Math.PI / 180;

function inhale(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const W = (x, y, z) => group.localToWorld(P(x, y, z));   // handTo aims in WORLD space: the effect group sits at the kanji's height
  const who = actor('guy', ADULT * u);
  who.group.position.copy(P(0.40, 0, 0.14));
  who.group.rotation.y = 22 * D;
  group.add(who.group);
  const air = new THREE.Group();
  air.name = 'air'; air.userData.flies = true;
  air.position.copy(P(0.86, 0.65, 0.15));
  const geo = G.box(0.16 * u, 0.06 * u, 0.06 * u, 0, 0, 0), mat = solid(0xe4f4ff);
  const bars = [];
  for (let i = 0; i < 6; i++) {
    const m = mesh(geo, mat); m.name = 'air'; m.userData.flies = true; m.rotation.z = 0.22;
    m.position.set((0.74 + 0.05 * i - 0.86) * u, (0.78 - 0.05 * i - 0.65) * u, (0.13 + 0.025 * (i % 3) - 0.15) * u);
    bars.push(m); air.add(m);
  }
  group.add(air);
  const loop = 7;
  const starts = bars.map((_, i) => P(0.74 + 0.05 * i, 0.78 - 0.05 * i, 0.13 + 0.025 * (i % 3)));
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
    who.pose('Idle', t);
    group.updateWorldMatrix(true, false);
    const airMid = air.getWorldPosition(new THREE.Vector3());
    const kLook = inOut(v, 1.4, 0.3, 2.8, 0.2);
    who.alive(v, { loop: 7, look: airMid, lookK: kLook });
    const k1 = inOut(v, 0.9, 0.4, 5.0, 0.4);
    who.handTo('R', W(0.50, 0.52, 0.24), k1);
    who.handTo('L', W(0.32, 0.50, 0.22), k1);
    who.turn('Head', -0.06 * inOut(v, 0.9, 0.3, 3.9, 0.7));
    who.turn('Torso', -0.07 * inOut(v, 1.3, 0.4, 3.9, 0.7));
    const kSlide = inOut(v, 1.2, 1.7, 4.4, 2.6);
    air.position.x = B.maxX + (0.86 - 0.13 * kSlide) * u;
    air.visible = v >= 1.2 && v <= 4.4;
    if (air.visible) {
      const F = who.at('mouth', new THREE.Vector3());
      bars.forEach((m, i) => {
        const kI = smooth(between(v, 1.2 + 0.1 * i, 3.1));
        const S = group.localToWorld(starts[i].clone());
        const end = F.clone().addScaledVector(S.clone().sub(F).normalize(), 0.10 * u);
        const place = group.worldToLocal(S.lerp(end, kI));
        m.position.copy(place).sub(air.position);
        m.scale.setScalar(Math.max(1 - kI, 0.6)); m.visible = kI < 0.999;
      });
    }
  } };
}

export const SCENES = { 'q-inhale': inhale };
