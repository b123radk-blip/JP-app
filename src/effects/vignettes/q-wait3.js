// 待つ (to wait): a woman waits at a bus stop while the road is empty, then the thing she waited for comes. Loop 8 s:
// 0-0.9 she stands at the sign looking up the empty road; 0.9-2.3 her right hand goes up to her watch, head tipped down;
// 2.8-4.4 the red bus drives in from off-frame at the picture's right edge along the road (x 2.4 -> 1.85 -> 1.3 -> 1.05,
// easing out, a small overshoot at the stop); 4.5-6.4 it stands at the sign while she turns her body to it (18 -> 42 degrees, 4.6-5.2),
// brings both hands up beside her face (4.8-6.3) and tips her head toward it; 6.5-7.15 the bus drives on out to the right and she turns back;
// 7.1-8 the road is empty again — the loop closes where it began.
//   待つ: a woman waits at a bus stop and the bus comes
import * as THREE from 'three';
import { acts, timeline, inOut, lerp } from './timeline.js';
import { person } from './q-common.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;

function wait3(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);   // group-local, from the kanji's right edge
  const who = person('gal2', u);                                                    // ADULT 0.9u
  const road = solidProp([[G.box(1.2 * u, 0.06 * u, 0.3 * u), 0x474d57]], 0.3);     // its top at 0.06: the wheels rest on it
  road.name = 'road'; road.position.copy(L(1.1, 0.03, 0.28));
  const post = solidProp([[G.cyl(0.02 * u, 0.02 * u, 0.46 * u, 0, 0.23 * u, 0), 0x8b95a1]], 0.3);
  post.position.copy(L(0.62, 0, -0.12));
  const sign = solidProp([[G.box(0.18 * u, 0.11 * u, 0.025 * u, 0, 0.055 * u, 0), 0x2f6fb5]], 0.3);   // pivot: bottom middle
  sign.position.copy(L(0.62, 0.46, -0.12)); sign.rotation.x = 20 * D;               // on top of the post, tilted to the learner
  const bus = OBJECTS['bus2'](u * 0.72);                                            // 0.55u long, resting on its origin, nose +x
  bus.name = 'bus'; bus.rotation.y = Math.PI;                                       // its nose leads it left, toward the stop
  bus.traverse((m) => { if (m.isMesh) { if (!m.name) m.name = 'bus'; m.userData.flies = true; } }); bus.userData.flies = true;   // it flies in and out of frame
  group.add(who.group, road, post, sign, bus);
  const watch = L(0.26, 0.45, 0.17), hiR = L(0.16, 0.75, 0.08), hiL = L(0.44, 0.78, -0.26);
  const roadAt = L(1.1, 0.03, 0.28), busAt = new THREE.Vector3(), w = new THREE.Vector3();
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { creep: [2.8, 0.6, 'in'], enter: [3.4, 0.6, 'out'], stop: [4.0, 0.4, 'back'], away: [6.5, 0.65, 'in'],
        turnTo: [4.6, 0.5], turnBack: [6.4, 0.7] });
      // the bus: in from the right, a small overshoot as it stops at the sign, then on out to the right
      const bx = lerp(lerp(lerp(2.4, 1.85, T.creep), 1.3, T.enter), 1.05, T.stop) + 1.1 * T.away, bz = 0.28 - 0.04 * T.away;
      bus.position.set(B.maxX + bx * u, floor + 0.06 * u, bz * u);
      bus.visible = v > 2.79 && v < 7.2;   // parked off-frame until 2.8: it drives in at the picture's edge instead of popping over the road
      // she never goes anywhere: still at the stop, turned a little toward the road, more toward the bus at the payoff
      who.pose('Idle', t);
      who.group.position.set(B.maxX + 0.28 * u, floor, -0.08 * u);
      who.group.rotation.y = (18 + 24 * (T.turnTo - T.turnBack)) * D;
      const kRoad = inOut(v, 0.4, 0.4, 3.0, 0.4), kBus = inOut(v, 3.9, 0.4, 6.0, 0.4);
      who.alive(v, { loop, seed: 1, glanceK: 1 - Math.max(kRoad, kBus) });
      if (kBus > 0) who.lookAt(group.localToWorld(busAt.set(B.maxX + bx * u, floor + 0.18 * u, bz * u)), kBus);
      else if (kRoad > 0) who.lookAt(group.localToWorld(w.copy(roadAt)), kRoad);
      // the glance at her wrist, then the head tipped toward the bus (never the kit's sine gestures)
      who.turn('Head', 0.3 * inOut(v, 1.3, 0.4, 1.9, 0.4) - 0.2 * inOut(v, 4.9, 0.5, 6.0, 0.3));
      who.handTo('R', group.localToWorld(w.copy(watch)), inOut(v, 0.9, 0.4, 2.3, 0.3), { out: 0.4, down: 0.6 });
      who.handTo('R', group.localToWorld(w.copy(hiR)), inOut(v, 4.8, 0.4, 6.3, 0.4), { out: 0.4, down: 0.6 });
      who.handTo('L', group.localToWorld(w.copy(hiL)), inOut(v, 5.0, 0.4, 6.2, 0.4), { out: 0.4, down: 0.6 });
    },
  };
}

export const SCENES = { 'q-wait3': wait3 };