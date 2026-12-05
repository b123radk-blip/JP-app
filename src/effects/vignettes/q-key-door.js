// 鍵 (plan 022, card w1260490): a man at his locked front door at night. Loop 8 s, nothing moves while the strokes draw:
//   0-1.0   Idle, the door shut: he holds his golden key up in front of him at (0.72, 0.45, 0.12), its blade pointing at
//           the door, and it glints once (a small white star at 0.5);
//   1.0-1.45 he brings the key to the lock, lined up with it a little in front of the door;
//   1.45-1.85 the blade slides straight in along the door's back direction (the last 0.1u), its tip 0.01 inside the face;
//   1.85-2.3 he turns it a quarter turn about its blade, his hand turning with it (the grip on the bow every frame);
//   2.3    click: a small yellow star flash at the lock;
//   2.3-2.6 he draws the key straight back out 0.1u along the blade, the door still shut;
//   2.6-3.6 the door swings open 75° about its right-edge hinge, away from the learner, while he lowers his hand to
//           (0.70, 0.40, 0.12) and the key turns back; the warm room light shows through the doorway and only there;
//   3.6-5.4 he looks at the open door and nods, the key in his hand;
//   5.4-6.4 the door swings shut;
//   6.4-7.2 the key goes back up in front of him; 7.2-8.0 Idle, so the loop ends where it started.
// The key is one prop whose origin is its blade's tip, so it is placed by its tip and turned about the blade axis; the
// hand pinches the bow by its top (grip on the bow's tube, palm against the ring's flat side, never through the ring),
// so the fist stays outside the key and turns with it.
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { burst } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { ADULT, pop } from './q-common.js';

const A = -Math.PI / 4, OPEN = 75 * Math.PI / 180;                      // the door's turn, and the swing (away from the learner)
const DX = new THREE.Vector3(Math.cos(A), 0, -Math.sin(A));              // the door's local +x in the scene: right and toward the learner
const DZ = new THREE.Vector3(Math.sin(A), 0, Math.cos(A));               // its front: left and toward the learner
const INTO = DZ.clone().negate(), UPV = new THREE.Vector3(0, 1, 0);
const N = new THREE.Vector3(), RG = new THREE.Vector3(), TW = new THREE.Vector3(), TIP = new THREE.Vector3(), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), QT = new THREE.Quaternion();

function keyDoor(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const hx = 0.95 + 0.21 * DX.x, hz = -0.1 + 0.21 * DX.z;               // the hinge: the door's middle plus 0.21 along its +x
  // (the hinge group goes into the scene first: the door is then the first thing whose name says "door", so the goals'
  // "door" is the leaf that swings, not the frame that stays)
  const stat = new THREE.Group(), hinge = new THREE.Group();
  for (const g of [hinge, stat]) { g.position.set(B.maxX + hx * u, floor, hz * u); g.rotation.y = A; group.add(g); }
  // the wall with a hole exactly the opening (0.08 clear of the man on the left, 0.45 to the right, up to 1.15), the
  // frame round it, and the warm room light 0.06 behind the wall: seen only through the doorway, only when it opens.
  // (the wall sits behind the door's plane and the frame proud of it: each one's own middle then stands clear of the
  // leaf, so neither reads as sunk into the door that swings between them)
  const wall = solidProp([
    [G.box(0.08 * u, 1.15 * u, 0.04 * u, -0.46 * u, 0.575 * u, -0.04 * u), 0x262a35],
    [G.box(0.62 * u, 1.15 * u, 0.04 * u, 0.31 * u, 0.575 * u, -0.04 * u), 0x262a35],
    [G.box(0.42 * u, 0.3 * u, 0.04 * u, -0.21 * u, 1.0 * u, -0.04 * u), 0x262a35],
  ], 0.15);
  wall.name = 'wall';
  const frame = solidProp([
    [G.box(0.05 * u, 0.9 * u, 0.12 * u, -0.445 * u, 0.45 * u, 0.04 * u), 0x4a2e1a],
    [G.box(0.05 * u, 0.9 * u, 0.12 * u, 0.025 * u, 0.45 * u, 0.04 * u), 0x4a2e1a],
    [G.box(0.52 * u, 0.07 * u, 0.12 * u, -0.21 * u, 0.885 * u, 0.04 * u), 0x4a2e1a],
  ], 0.2);
  frame.name = 'door frame';
  const light = solidProp([[G.box(0.42 * u, 0.85 * u, 0.01 * u, -0.21 * u, 0.425 * u, -0.08 * u), 0xffd27a]], 1);
  light.name = 'room light';
  stat.add(wall, frame, light);
  // the leaf: the door (its origin: its middle) with its knob, and the lock on its front face. Both swing together about
  // the hinge; the lock is its own piece so the goals can measure it against the key's blade
  const leaf = new THREE.Group();
  const door = solidProp([
    [G.box(0.42 * u, 0.85 * u, 0.04 * u), 0x7a4a2a],
    [G.sphere(0.022 * u, -0.15 * u, 0.075 * u, 0.03 * u), 0xe0b030],
  ], 0.35);
  door.name = 'door'; door.position.set(-0.21 * u, 0.425 * u, 0);
  const lock = solidProp([[G.cyl(0.022 * u, 0.022 * u, 0.014 * u, 0, 0, 0, Math.PI / 2), 0x101010]], 0.1);
  lock.name = 'lock'; lock.position.set(-0.36 * u, 0.44 * u, 0.027 * u);
  leaf.add(door, lock); hinge.add(leaf);
  // the key: origin at the blade's tip, the bow's ring centre 0.155 behind it, the blade 0.12 with two teeth under it
  const key = solidProp([
    [G.torus(0.045 * u, 0.012 * u, Math.PI * 2, -0.155 * u), 0xe0b030],
    [G.box(0.12 * u, 0.02 * u, 0.01 * u, -0.06 * u), 0xe0b030],
    [G.box(0.016 * u, 0.018 * u, 0.01 * u, -0.028 * u, -0.017 * u), 0xe0b030],
    [G.box(0.014 * u, 0.013 * u, 0.01 * u, -0.062 * u, -0.015 * u), 0xe0b030],
  ], 0.6);
  key.name = 'gold key';
  const glint = burst(u, { s: 0.06, n: 4, color: 0xffffff }), click = burst(u, { s: 0.09, n: 6, color: 0xffe060 });
  const who = actor('guy3', ADULT * u);
  group.add(who.group, key, glint, click);
  // where the bow's centre goes: up in front of him -> in front of the lock -> in it -> out again -> lowered -> up
  const H = new THREE.Vector3(B.maxX + hx * u, floor, hz * u);
  const clock = H.clone().addScaledVector(DX, -0.36 * u).addScaledVector(DZ, 0.165 * u).setY(floor + 0.44 * u);
  const lined = clock.clone().addScaledVector(DZ, 0.1 * u);
  const held = new THREE.Vector3(B.maxX + 0.72 * u, floor + 0.45 * u, 0.12 * u), low = new THREE.Vector3(B.maxX + 0.7 * u, floor + 0.4 * u, 0.12 * u);
  const lockAt = H.clone().addScaledVector(DX, -0.36 * u).setY(floor + 0.44 * u);
  const loop = 8;
  return {
    group,
    step(t) {
      const Act = acts(ctx, t, loop), pre = Act.u < 0, v = pre ? 0 : Act.v;
      const T = timeline(v, { align: [1.0, 0.45], insert: [1.45, 0.4], turn: [1.85, 0.45], pull: [2.3, 0.3], lower: [2.6, 1.0], raise: [6.4, 0.8] });
      const th = -Math.PI / 2 * (T.turn - T.lower);                     // the quarter turn, back again while he lowers his hand
      who.pose('Idle', t);
      who.group.position.set(B.maxX + 0.36 * u, floor, 0.02 * u); who.group.rotation.y = 0.6;
      const C = TIP.copy(held).lerp(lined, T.align).lerp(clock, T.insert).addScaledVector(DZ, 0.1 * u * T.pull).lerp(low, T.lower).lerp(held, T.raise);
      // the key: its tip 0.155 in front of the bow, its blade along the door's back direction, turned about that blade
      key.position.copy(C).addScaledVector(INTO, 0.155 * u);
      M4.makeBasis(INTO, UPV, DX); Q.setFromRotationMatrix(M4); QT.setFromAxisAngle(INTO, th);
      key.quaternion.copy(Q).premultiply(QT);
      // the hand pinches the bow's top, its palm on the ring's flat side (the ring's normal, turned with the key)
      N.set(Math.cos(th) * DX.x, -Math.sin(th), Math.cos(th) * DX.z);
      RG.copy(C).addScaledVector(UPV, 0.045 * u * Math.cos(th)).addScaledVector(DX, 0.045 * u * Math.sin(th));
      who.grip('L', group.localToWorld(RG.clone()), TW.copy(N).negate(), 0.012 * u, 1, { out: 0.6, down: 0.6 });
      // the click and the glint
      pop(glint, pre ? 0 : bump(v, 0.4, 0.45), RG.x + N.x * 0.03 * u, RG.y + 0.03 * u, RG.z + N.z * 0.03 * u);
      pop(click, pre ? 0 : bump(v, 2.3, 0.4), lockAt.x + DZ.x * 0.05 * u, lockAt.y + 0.02 * u, lockAt.z + DZ.z * 0.05 * u);
      // the door swings inward, away from the learner, and shuts again
      leaf.rotation.y = -OPEN * inOut(v, 2.6, 1.0, 5.4, 1.0);
      // he looks at the open door and nods, pleased
      const look = between(v, 3.6, 3.9) * (1 - between(v, 5.1, 5.4));
      who.nod(look, t); who.turn('Head', 0, 0.35 * look, 0);
    },
  };
}

export const SCENES = { 'q-key-door': keyDoor };