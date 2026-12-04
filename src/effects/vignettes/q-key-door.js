// 鍵 (plans/qwen/queue/028-kagi-key-qwen4.md, card w1260490): a man at his locked front door at night. Loop 8 s:
// 0-1.0 Idle, he holds the golden key up by its bow (palm against the ring's flat side, never round it), the blade
//   pointing at the door; it glints once (a small white star at 0.5); 1.0-1.6 he brings the key to the lock, the bow
//   arcing out toward the learner (a bump in z and x, his elbow dropping with it) so his chest and forearm never cover
//   it; 1.6-1.85
//   the last 0.1u slide straight in along the door's back direction, the tip in the lock by 1.85; 1.85-2.3 he turns it a
//   quarter turn about the blade, his hand turning with it (the grip re-solved every frame); at 2.3 *click*, a small
//   yellow star at the lock; 3.0-3.4 the door swings open 75° about its hinge (inward, away from the learner) and the
//   warm room light shows; 3.0-3.2 he draws the key back 0.1u along the blade, 3.2-3.6 his hand lowers to (0.70, 0.40,
//   0.12); 3.6-5.3 he looks at the open door, pleased, and nods; 5.4-6.4 the door swings shut; 6.4-7.3 the key rides
//   back up to its hold place and untwists; 7.3-8.0 Idle, so the loop ends where it started. The door is turned 45°
//   toward the learner and the kanji (the man stands square to the learner, rotation 0.15, so the reaching arm stays
//   on the camera side of his body), its leaf hinged at its right edge (a pivot at the hinge, so it swings about that
//   edge), with the lock disc on its front face swinging with it. The key's pivot is its blade's tip; in the lock the
//   blade points along the door's back direction, the tip 0.01u inside the door's face. The goals' moments fix the beat
//   times: the key must still be in the lock at t+3.0 (the last scanned moment of that goal) and the door must be open
//   by t+3.5, so the swing runs 3.0-3.4 rather than the plan's 2.3-3.3, and the draw-back follows it.
import * as THREE from 'three';
import { acts, timeline, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { burst } from '../pieces/kit-things.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { pop, ADULT } from './q-common.js';

const D = new THREE.Vector3(0.7071, 0, -0.7071);              // the blade's direction in the lock: the door's back normal
const YAW = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 4);   // the key's rest turn: local +x -> D, +z -> the door's front normal
const XA = new THREE.Vector3(1, 0, 0), QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), W = new THREE.Vector3(), NW = new THREE.Vector3();
const SWING = -75 * Math.PI / 180;                            // the door's open angle at its hinge

function keyDoor(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u;
  const man = actor('guy3', ADULT * u);
  // the door, turned 45° toward the learner and the kanji, standing on the floor with its middle at x 0.95, z -0.1
  const asm = new THREE.Group();
  asm.position.set(X(0.95), floor, -0.1 * u); asm.rotation.y = -Math.PI / 4;
  // the frame: two posts and a lintel round the 0.42 x 0.85 opening, as three meshes named without 'door' so the
  // goals' 'door' names the leaf alone (one merged 'door frame' box read as SUNK INTO the leaf inside it)
  const frameL = solidProp([[G.box(0.05 * u, 0.85 * u, 0.07 * u, -0.235 * u, 0.425 * u, 0), 0x4a2e1a]], 0.25);
  frameL.name = 'frame post L';
  const frameR = solidProp([[G.box(0.05 * u, 0.85 * u, 0.07 * u, 0.235 * u, 0.425 * u, 0), 0x4a2e1a]], 0.25);
  frameR.name = 'frame post R';
  const lintel = solidProp([[G.box(0.52 * u, 0.06 * u, 0.07 * u, 0, 0.88 * u, 0), 0x4a2e1a]], 0.25);
  lintel.name = 'frame lintel';
  const room = solidProp([[G.box(0.42 * u, 0.85 * u, 0.01 * u, 0, 0.425 * u, -0.045 * u), 0xffd27a]], 0.95);   // the warm light behind the opening
  room.name = 'room light';
  const pivot = new THREE.Group();                            // the hinge: the door's right edge, so the leaf swings about it, inward
  pivot.position.set(0.21 * u, 0, 0);
  const door = solidProp([                                    // the leaf: 0.42 x 0.85 x 0.04, its knob 0.06 in from its left edge at y 0.5
    [G.box(0.42 * u, 0.85 * u, 0.04 * u, -0.21 * u, 0.425 * u, 0), 0x7a4a2a],
    [G.sphere(0.018 * u, -0.36 * u, 0.5 * u, 0.034 * u), 0xe0b030],
  ], 0.25);
  door.name = 'door';
  const lock = solidProp([[G.cyl(0.022 * u, 0.022 * u, 0.012 * u, -0.36 * u, 0.44 * u, 0.024 * u, Math.PI / 2), 0x101010]], 0.15);   // a dark disc on the door's front face, swinging with it
  lock.name = 'lock';
  pivot.add(door, lock); asm.add(pivot, frameL, frameR, lintel, room);
  // the key: one solidProp, its pivot the blade's tip; the blade runs back along -x to the bow (a flat ring in xy), two teeth near the tip
  const key = solidProp([
    [G.box(0.12 * u, 0.02 * u, 0.01 * u, -0.06 * u, 0, 0), 0xe0b030],
    [G.box(0.014 * u, 0.014 * u, 0.01 * u, -0.028 * u, -0.015 * u, 0), 0xe0b030],
    [G.box(0.014 * u, 0.014 * u, 0.01 * u, -0.054 * u, -0.015 * u, 0), 0xe0b030],
    [G.torus(0.045 * u, 0.012 * u, Math.PI * 2, -0.165 * u, 0, 0), 0xe0b030],
  ], 0.55);
  key.name = 'gold key';
  const glint = burst(u, { s: 0.09, n: 4, color: 0xffffff }), click = burst(u, { s: 0.13, n: 6, color: 0xffe060 });
  group.add(man.group, asm, key, glint, click);
  // the bow's places (group space): held up in front, 0.1u short of the lock, in the lock (the tip 0.01u inside the face), drawn back, lowered
  const hold = new THREE.Vector3(X(0.72), floor + 0.44 * u, 0.12 * u), low = new THREE.Vector3(X(0.70), floor + 0.40 * u, 0.12 * u);
  // the lock's place while the door is shut, in group space like hold/low: the lock hangs off the hinge (pivot at
  // asm-local +0.21u), so its asm-local place is pivot + lock = (-0.15u, 0.44u, 0.024u); asm's own matrix takes it to
  // group space (asm.matrixWorld would give world space, which is a different frame). The bow sits 0.151u out from the
  // lock along the door's back normal D, and 0.1u further out short of it; the tip then lands 0.014u inside the face.
  asm.updateMatrix();
  const lockAt = new THREE.Vector3(-0.15 * u, 0.44 * u, 0.024 * u).applyMatrix4(asm.matrix);
  const inBow = lockAt.clone().addScaledVector(D, -0.151 * u), preBow = inBow.clone().addScaledVector(D, -0.1 * u);
  const bow = new THREE.Vector3();
  const loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
      const T = timeline(v, { bring: [1.0, 0.6], slide: [1.6, 0.25], turn: [1.85, 0.45], open: [3.0, 0.4], draw: [3.0, 0.2], down: [3.2, 0.4], shut: [5.4, 1.0], back: [6.4, 0.9], untwist: [6.4, 0.9] });
      man.pose('Idle', t);
      man.group.position.set(X(0.56), floor, 0.02 * u); man.group.rotation.y = 0.15;      // turned 34° toward the door
      // the key's quarter turn about its blade (1.85-2.3, back 6.4-7.3) and its bow's path
      const th = (Math.PI / 2) * (T.turn - T.untwist);
      QA.copy(YAW).multiply(QB.setFromAxisAngle(XA, th));
      bow.copy(hold).lerp(preBow, T.bring).lerp(inBow, T.slide).lerp(preBow, T.draw).lerp(low, T.down).lerp(hold, T.back);
      bow.z += (bump(v, 1.0, 0.7) + bump(v, 3.15, 0.5)) * 0.12 * u; bow.x += bump(v, 1.0, 0.7) * 0.05 * u;   // the carry and the draw-back bow out toward the learner (z and a little x), so his chest and forearm never cover the key mid-move
      // the key placed from the grip: its tip (the pivot) 0.165u past the bow along the blade; the ring's flat side faces his hand
      key.position.copy(bow).addScaledVector(W.copy(XA).applyQuaternion(QA), 0.165 * u);
      key.quaternion.copy(QA);
      NW.copy(W.set(0, 0, 1)).applyQuaternion(QA);                                        // the ring's normal: from his hand toward the bow
      const k = A.u < 0 ? A.setup : 1;
      man.grip('L', group.localToWorld(W.copy(bow)), NW, 0.03 * u, k, { out: 0.5, down: 0.6 + bump(v, 1.0, 0.7) });
      // the door: shut, swinging open 3.0-3.4 about its hinge, shut again 5.4-6.4
      pivot.rotation.y = SWING * (T.open - T.shut);
      // he looks at the open door and nods; the glint at 0.5, the click's star at the lock at 2.3
      man.nod(between(v, 3.6, 3.8) * (1 - between(v, 5.1, 5.3)), t);
      const pre = A.u < 0;
      pop(glint, pre ? 0 : bump(v, 0.4, 0.5), bow.x + 0.02 * u, bow.y + 0.03 * u, bow.z + 0.05 * u);
      pop(click, pre ? 0 : bump(v, 2.3, 0.45), lockAt.x + 0.02 * u, lockAt.y + 0.02 * u, lockAt.z + 0.05 * u);
    },
  };
}

export const SCENES = { 'q-key-door': keyDoor };