// 鍵 (plans/qwen/queue/049-kagi-qplan.md, a plan Qwen wrote itself): a man stands at a locked door at night with a big
// golden key. Loop 8 s, nothing moves while the strokes draw: 0-0.9 idle, he holds the key up in his right hand (the bow
// up, the shaft hanging down); 0.9-1.8 he puts the key into the lock and leans in (a bow of 0.15 from 1.2 to 3.2);
// 1.8-2.6 the key turns a quarter turn about its own shaft (click) and nothing else moves; 2.6-3.2 he pulls it out again
// (the turn comes back with it, so the key looks as it started); 3.2-3.8 he holds it up to show it and straightens;
// 3.6-4.6 the door swings open on its own hinge onto the warm light; 4.6-5.6 everything holds; 5.6-6.6 the door swings
// shut again; 5.6-6.4 his hand brings the key back down; 6.4-8 idle, so the last frame is the first.
import * as THREE from 'three';
import { acts, timeline } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { ADULT } from './q-common.js';

const Y_AXIS = new THREE.Vector3(0, 1, 0), X_AXIS = new THREE.Vector3(1, 0, 0);
const W = new THREE.Vector3(), BOW = new THREE.Vector3(), TOWARD = new THREE.Vector3(), GRIP = new THREE.Vector3();
const Q1 = new THREE.Quaternion(), Q2 = new THREE.Quaternion();

function keyDoor(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, R = B.maxX;
  const who = actor('guy3', ADULT * u);
  const frame = solidProp([                                       // the wall either side of the door and the piece over it
    [G.box(0.20 * u, 1.26 * u, 0.06 * u, R + 0.36 * u, floor + 0.63 * u, -0.06 * u), 0x5b6470],
    [G.box(0.24 * u, 1.26 * u, 0.06 * u, R + 0.98 * u, floor + 0.63 * u, -0.06 * u), 0x5b6470],
    [G.box(0.40 * u, 0.14 * u, 0.06 * u, R + 0.66 * u, floor + 1.19 * u, -0.06 * u), 0x5b6470],
  ], 0.12);
  const doorway = solidProp([[G.box(0.40 * u, 1.12 * u, 0.02 * u, R + 0.66 * u, floor + 0.56 * u, -0.10 * u), 0xffcf7a]], 0.95);
  const hinge = new THREE.Group();                                // the door's hinge, its free edge toward the learner
  hinge.position.set(R + 0.46 * u, floor, 0);
  hinge.userData.moves = 'its hinge swings it open and back';
  const door = solidProp([[G.box(0.40 * u, 1.12 * u, 0.05 * u, 0.20 * u, 0.56 * u, 0), 0x8a5a30]], 0.15);
  const lock = solidProp([[G.box(0.06 * u, 0.10 * u, 0.02 * u, 0.35 * u, 0.55 * u, 0.035 * u), 0x1a1208]], 0.05);
  const knob = solidProp([[G.sphere(0.028 * u, 0.36 * u, 0.475 * u, 0.05 * u), 0xc9a227]], 0.3);   // under the lock plate, so the two touch
  const key = solidProp([                                         // 0.42 long, its own middle at its origin: the ring's bow
    [G.torus(0.053 * u, 0.022 * u, Math.PI * 2, 0, 0.135 * u, 0), 0xe8b32a],   // above, the shaft below, two teeth at the tip
    [G.box(0.036 * u, 0.27 * u, 0.03 * u, 0, -0.075 * u, 0), 0xe8b32a],
    [G.box(0.045 * u, 0.04 * u, 0.035 * u, 0.043 * u, -0.145 * u, 0), 0xe8b32a],
    [G.box(0.045 * u, 0.04 * u, 0.035 * u, 0.043 * u, -0.2 * u, 0), 0xe8b32a],
  ], 0.6);
  frame.name = 'frame'; doorway.name = 'doorway'; door.name = 'door'; lock.name = 'lock'; knob.name = 'knob'; key.name = 'key';
  hinge.add(door, lock, knob);
  group.add(who.group, frame, doorway, hinge, key);
  const loop = 8, r = 0.03 * u;                                   // the fist stands r off the shaft: its palm faces the shaft's side
  const up = new THREE.Vector3(R + 0.86 * u, floor + 0.70 * u, 0.34 * u);        // held up, the fist just below the bow
  const inLock = new THREE.Vector3(R + 0.81 * u, floor + 0.55 * u, 0.25 * u);    // the shaft in the lock, the bow to the learner
  const out = new THREE.Vector3(R + 0.88 * u, floor + 0.55 * u, 0.34 * u);       // pulled back out of the lock
  const shown = new THREE.Vector3(R + 0.86 * u, floor + 0.68 * u, 0.34 * u);     // held up for the learner to see
  who.group.position.set(R + 1.16 * u, floor, 0.18 * u); who.group.rotation.y = -20 * Math.PI / 180;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      const T = timeline(v, { insert: [0.9, 0.9], turn: [1.8, 0.8], pull: [2.6, 0.6], show: [3.2, 0.6], open: [3.6, 1.0, 'out'], bring: [5.6, 0.8], shut: [5.6, 1.0, 'out'] });
      who.pose('Idle', t);
      who.group.position.set(R + 1.16 * u, floor, 0.18 * u); who.group.rotation.y = -20 * Math.PI / 180;
      who.bow(0.15 * Math.min(1, Math.max(0, (v - 1.2) / 0.6)) * (1 - Math.min(1, Math.max(0, (v - 3.2) / 0.2))));
      // where the key's middle is: up -> into the lock -> out -> shown -> back down (each beat starts where the last one ended)
      const mid = W.copy(up).lerp(inLock, T.insert).lerp(out, T.pull).lerp(shown, T.show).lerp(up, T.bring);
      // its turn: flat with the shaft along -z, and a quarter turn about its own shaft while it is in the lock
      const flat = T.insert * (1 - T.show), turn = -Math.PI / 2 * T.turn * (1 - T.pull);
      Q2.setFromAxisAngle(Y_AXIS, turn);
      key.quaternion.copy(Q1.setFromAxisAngle(X_AXIS, flat * Math.PI / 2)).multiply(Q2);
      // the fist closes on the shaft a little below the key's middle (clear of the bow's ring), on the door's side of the
      // shaft (-x): the man reaches past the key, so its palm faces +x, back at the shaft, and no skin point is in the key
      BOW.set(0, Math.cos(flat * Math.PI / 2), Math.sin(flat * Math.PI / 2));
      key.position.copy(mid);
      GRIP.copy(mid).addScaledVector(BOW, -0.04 * u);          // the fist on the shaft 0.04u below the key's middle
      TOWARD.set(1, 0, 0).transformDirection(group.matrixWorld);
      who.grip('R', group.localToWorld(GRIP.clone()), TOWARD, r, 1);
      hinge.rotation.y = -70 * (T.open - T.shut) * Math.PI / 180;
    },
  };
}

export const SCENES = { 'q-key-door-qp': keyDoor };