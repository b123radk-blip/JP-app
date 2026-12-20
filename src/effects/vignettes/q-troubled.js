// 困る (komaru): a man steps up to a house door and pulls its knob three times; the door never moves. A "?" pops
// up, he scratches his head and shrugs. Loop 8 s: 0-1.0 rest, 1.0-1.3 step in, 1.4-1.9 / 2.0-2.5 / 2.6-3.1 three pulls,
// 3.1-4.4 let go and step back, 3.2-6.6 "?" up, 4.4-5.6 head scratch, 5.6-6.8 shrug, 6.8-8.0 back to rest.
import * as THREE from 'three';
import { acts, timeline, bump, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { pop, lerp } from './q-common.js';

function troubled(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const who = actor('guy2', 0.88 * u);
  const door = OBJECTS['door'](u, { open: 0 });
  door.name = 'door';
  const qmark = solidProp([[G.box(0.12 * u, 0.12 * u, 0.02 * u, 0, 0, 0), 0xffd94d]], 0.5);
  qmark.name = 'question'; qmark.userData.flies = true;
  qmark.traverse((m) => { if (m.isMesh) m.userData.flies = true; });
  const W = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const WW = (x, y, z) => group.localToWorld(W(x, y, z));   // handTo / alive look aim in world space
  group.add(who.group, door, qmark);
  const loop = 8;
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
    const step = inOut(v, 1.0, 0.3, 3.4, 1.0);                 // 1.0-1.3 step in, 3.4-4.4 step back
    const knobK = inOut(v, 1.0, 0.4, 3.3, 0.4);                // left hand out to the knob, back by 3.5
    const scratchK = inOut(v, 4.4, 0.4, 5.6, 0.4);
    const shrugK = inOut(v, 5.6, 0.4, 6.8, 0.4);
    const pull = pre ? 0 : Math.max(bump(v, 1.4, 0.5), bump(v, 2.0, 0.5), bump(v, 2.6, 0.5));
    who.pose('Idle', t);
    who.group.position.set(B.maxX + lerp(1.15, 1.28, step) * u, floor, 0.20 * u);
    who.group.rotation.y = 15 * Math.PI / 180;
    const knob = W(1.6075, 0.55, -0.06);
    who.alive(v, { loop, look: WW(1.6075, 0.55, -0.06), lookK: 0.7 * (1 - inOut(v, 3.4, 0.4, 6.4, 1.6)) });
    door.position.set(B.maxX + 1.47 * u, floor, -0.08 * u); door.rotation.y = 0;
    // left hand: to the knob, pulled 0.07u toward his chest (back and toward him) on each pull
    const hand = WW(1.6075, 0.55, -0.015).add(new THREE.Vector3(-1, 0, 0).multiplyScalar(0.01 * u * pull));
    if (knobK > 0.01) who.handTo('L', hand, knobK);
    if (pull > 0.01) who.turn('Torso', 0.12 * pull);
    if (scratchK > 0.01) who.handTo('R', WW(1.09, 0.72, 0.18), scratchK);
    if (shrugK > 0.01) { who.handTo('L', WW(1.31, 0.40, 0.06), shrugK); who.handTo('R', WW(0.85, 0.40, 0.24), shrugK); }
    pop(qmark, pre ? 0 : inOut(v, 3.2, 0.4, 6.2, 0.4), B.maxX + 1.26 * u, floor + 1.08 * u, 0.06 * u);
  } };
}
export const SCENES = { 'q-troubled': troubled };
