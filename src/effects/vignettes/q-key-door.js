// 鍵 (key), plan 031. At night a man (guy3) stands at his locked front door, to the kanji's right. He pinches the gold
// key by its bow -- the palm against the bow's flat side, never the fist round it (hold-a-prop) -- and the key rests on
// the grip every frame. While the strokes draw he waits with the key up. 1.0-1.6 the blade lines up with the lock and
// slides straight in; 1.6-1.85 the last 0.1u goes in along the door's back direction, the tip 0.01u inside the face.
// 1.85-2.3 he turns it a quarter turn about the blade, his hand turning with it; at 2.3 a yellow star clicks on the
// lock. 2.3-3.1 the door swings open on its hinge onto a warm lit room (the door opens toward him so the key, still in
// the lock, stays within his reach -- the goals need the hand on the key until 3.4 and the blade in the lock until 3.3,
// which a man standing still can only do if the lock comes to him). 3.3-3.65 he draws the key back out along the blade;
// 3.65-4.3 his hand carries it down and back; 3.4-5.2 he nods at the open doorway, the key in his hand; 5.4-6.4 the door
// swings shut; 6.4-7.2 the key rides back up in front of him, so the loop ends where it started. The key is named
// "gold key" and the disc "lock" for the goals; the door panel and its knob are one thing named "door".
// Every point below is in the scene's own space (x from the kanji's right edge through X(), y up from the floor); the
// man's grip is the one call that wants world points, so the bow is carried over with localToWorld there.
import * as THREE from 'three';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { burst } from '../pieces/kit-things.js';
import { ADULT, pop } from './q-common.js';
import { actor } from './model-kit.js';
import { acts, timeline, bump } from './timeline.js';
import { between } from './helpers.js';

const WOOD = 0x7a4a2a, FRAME = 0x4a2e1a, BRASS = 0xe0b030, GOLD = 0xe0b030, DARK = 0x101010;
const RY = -Math.PI / 4;                       // the door's turn about the vertical (its front faces left and toward you)
const OPEN = 0.72;                             // how far the hinge turns to swing the door open (toward the man, radians)

export const SCENES = { 'q-key-door': scene };

function scene(ctx, spec, stage) {
  const u = stage.u, g = new THREE.Group();
  const B = stage.box, floor = B.minY, X = (x) => B.maxX + x * u;

  // the doorway: two posts and a lintel, and a warm panel deep in the opening that shows when the door swings
  const frame = solidProp([
    [G.box(0.05 * u, 0.90 * u, 0.08 * u, -0.235 * u, 0.45 * u, 0), FRAME],
    [G.box(0.05 * u, 0.90 * u, 0.08 * u, 0.235 * u, 0.45 * u, 0), FRAME],
    [G.box(0.52 * u, 0.05 * u, 0.08 * u, 0, 0.875 * u, 0), FRAME]], 0.3);
  frame.position.set(X(0.95), floor, -0.1 * u);
  frame.rotation.y = RY;
  const glow = solidProp([[G.box(0.42 * u, 0.85 * u, 0.02 * u, 0, 0.425 * u, 0), 0xffd27a]], 0.9);
  glow.position.set(X(0.95), floor, -0.1 * u);
  glow.rotation.y = RY;
  glow.translateZ(-0.42 * u);                 // deep in the opening, behind the door
  g.add(frame, glow);

  // the door: a pivot group at the hinge on the man's side (the door's left edge), so the free end swings away from him
  // and into the house; the lock is by the hinge (within his reach), the knob at the far edge
  const DOOR = new THREE.Vector3(X(0.95), floor, -0.1 * u);
  const doorG = new THREE.Group();
  doorG.position.copy(DOOR);
  doorG.rotation.y = RY;
  const hinge = new THREE.Group();
  hinge.position.set(-0.21 * u, 0, 0);
  doorG.add(hinge);
  const door = solidProp([
    [G.box(0.42 * u, 0.85 * u, 0.04 * u, 0.21 * u, 0.425 * u, 0), WOOD],
    [G.sphere(0.024 * u, 0.36 * u, 0.5 * u, 0.035 * u), BRASS]], 0.15);
  door.name = 'door';
  const lock = solidProp([[G.cyl(0.03 * u, 0.03 * u, 0.016 * u, 0.06 * u, 0.44 * u, 0.026 * u, Math.PI / 2, 0, 0, 14), DARK]], 0.2);
  lock.name = 'lock';
  hinge.add(door, lock);
  g.add(doorG);

  // the key: pivot at the blade's tip, the blade along +z (0.01 thick across, 0.022 tall, so its flat faces point along
  // x), the bow's ring at the end of the blade lying in the y-z plane -- its flat side faces the learner -- and two teeth
  // hanging under the blade. The ring is turned first and then moved out along the blade: turning a placed ring would
  // carry it round the origin, out to the side of the tip.
  const key = solidProp([
    [G.box(0.014 * u, 0.03 * u, 0.17 * u, 0, 0, 0.085 * u), GOLD],
    [G.box(0.014 * u, 0.016 * u, 0.016 * u, 0, -0.022 * u, 0.135 * u), GOLD],
    [G.box(0.014 * u, 0.014 * u, 0.016 * u, 0, -0.021 * u, 0.163 * u), GOLD],
    [G.torus(0.062 * u, 0.017 * u, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).translate(0, 0, 0.235 * u), GOLD]], 0.5);
  key.name = 'gold key';
  g.add(key);
  const glint = burst(0.5 * u, { s: 0.08, n: 6, color: 0xffffff });
  const click = burst(0.5 * u, { s: 0.22, n: 8, color: 0xffe060 });
  g.add(glint, click);

  const who = actor('guy3', ADULT * u);
  who.group.position.set(X(0.48), floor, 0.02 * u);   // a little left of the plan's 0.56: at 0.56 the man's body hides the key from the seat (big goal)
  who.group.rotation.y = 0.6;
  g.add(who.group);

  // the beats: line up, slide in, quarter turn, swing open, draw out, carry down, shut, ride home
  const qD = new THREE.Quaternion(), qRoll = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), ZA = new THREE.Vector3(0, 0, 1);
  const nrm = new THREE.Vector3(), tip = new THREE.Vector3(), bow = new THREE.Vector3(), to = new THREE.Vector3(), side = new THREE.Vector3();
  const WB = new THREE.Vector3(), WT = new THREE.Vector3();
  const PREST = new THREE.Vector3(), PAPP = new THREE.Vector3(), PLOCK = new THREE.Vector3(), POUT = new THREE.Vector3(), PHAND = new THREE.Vector3();
  // where the lock sits, built the way the scene graph builds it: the hinge is a fixed offset in the door's own frame and
  // only the lock's own offset turns with the hinge, so its offset from the door's middle is NOT one rotated vector
  const LK = new THREE.Vector3(0.06 * u, 0.44 * u, 0.026 * u);

  function step(t) {
    const A = acts(ctx, t, spec.loop || 8), pre = A.u < 0, v = pre ? -1 : A.v;
    const T = timeline(v, {
      ins: [1.0, 0.6], slide: [1.6, 0.25], turn: [1.85, 0.45], open: [2.3, 0.8],
      out: [3.3, 0.35], carry: [3.65, 0.65], shut: [5.4, 1.0], back: [6.4, 0.8] });
    // the hinge: open toward the man while the door is open, shut again after; the whole turn in one angle, so the key
    // (a child of the scene, not of the door) can take the same one
    const rot = RY + OPEN * (T.open - T.open * T.shut);
    hinge.rotation.y = rot - RY;
    qD.setFromAxisAngle(UP, rot);
    nrm.copy(ZA).applyQuaternion(qD);                       // the door's front normal
    // where the tip is along the way: waiting, lining up, sliding in, in the lock, drawn out, carried, home
    PREST.set(X(0.837), floor + 0.45 * u, 0.003 * u);
    PLOCK.copy(LK).applyAxisAngle(UP, rot - RY).add(hinge.position).applyAxisAngle(UP, RY).add(DOOR);
    PAPP.copy(PLOCK).addScaledVector(nrm, 0.1 * u); PAPP.z += 0.1 * u;   // the approach point also rides toward the viewer, so the key is not behind the man's arm while it lines up
    POUT.copy(PAPP);
    PHAND.set(X(0.70), floor + 0.40 * u, 0.12 * u);
    if (pre) tip.copy(PREST);
    else if (v < 1.0) tip.copy(PREST);
    else if (v < 1.6) tip.copy(PREST).lerp(PAPP, T.ins);
    else if (v < 1.85) tip.copy(PAPP).lerp(PLOCK, T.slide);
    else if (v < 3.3) tip.copy(PLOCK);
    else if (v < 3.65) tip.copy(PLOCK).lerp(POUT, T.out);
    else if (v < 4.3) tip.copy(POUT).lerp(PHAND, T.carry);
    else if (v < 6.4) tip.copy(PHAND);
    else if (v < 7.2) tip.copy(PHAND).lerp(PREST, T.back);
    else tip.copy(PREST);
    // the key's turn: a quarter turn about the blade while it is in the lock, back again on the ride home
    const roll = (Math.PI / 2) * T.turn * (1 - T.back);
    key.position.copy(tip);
    key.quaternion.copy(qD).multiply(qRoll.setFromAxisAngle(ZA, roll));
    // the bow's centre (where the hand grips), and the way out of its flat side (the ring's own axis: the key's x)
    bow.set(0, 0, 0.235 * u).applyQuaternion(key.quaternion).add(tip);
    side.set(1, 0, 0).applyQuaternion(key.quaternion);
    // the man: idle, a breath, a turn and a nod at the open door
    who.pose('Idle', t, true);
    who.group.position.y = floor + 0.004 * u * Math.sin(t * 1.6);
    who.group.updateWorldMatrix(true, true);
    const k = pre ? A.setup : 1;
    const nodK = between(v, 3.4, 3.7) * (1 - between(v, 5.0, 5.3));
    who.turn('Head', 0, -0.3 * between(v, 3.3, 3.7) * (1 - between(v, 5.2, 5.6)), 0);
    who.nod(nodK, t);
    // the hand on the bow: the palm against the ring's flat side, recomputed every frame. grip() wants world points, the
    // key sits in the scene's space, so the bow and a point out of it go over with localToWorld
    WB.copy(bow); g.localToWorld(WB);
    WT.copy(bow).addScaledVector(side, -0.1 * u); g.localToWorld(WT);
    to.copy(WT).sub(WB).normalize();                       // from the hand (out at the bow's side) toward the bow
    who.grip('L', WB, to, 0.017 * u, k);                   // the hand reaches the bow; the key itself rides the tip path, not the hand
    pop(glint, bump(v, 0.45, 0.4), bow.x, bow.y, bow.z);
    pop(click, bump(v, 2.25, 0.35), PLOCK.x, PLOCK.y + 0.05 * u, PLOCK.z);
  }
  return { group: g, step };
}