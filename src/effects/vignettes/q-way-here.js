// こちら this way (w1004500): the hall of a fine old house, dark wood and red curtains. An usher in a tailcoat and white
// gloves bows to us (0.5-1.7), opens the tall double door right beside himself (1.9-3.1): golden light and a set table;
// steps aside (2.9-3.8) and shows with his open palm into it, bowing again, while a path of light runs from our feet to
// him (3.6-4.6). Hold 4.4-7.9. He draws the door shut and is back at 9.4. Loop 9.5 s.
import * as THREE from 'three';
import { acts, timeline, inOut, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ball } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { fy, openHand, showHand, localOf, lightPath, ground } from './q-way-here-parts.js';
import { hall, doorLeaf, dining, tailcoat, DOOR, RISE } from './q-way-here-set.js';
const LOOP = 9.5;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0, 0, 0)); group.add(set);
  set.add(hall(u), dining(u), ground(u, new THREE.MeshStandardMaterial({ color: 0x5a3020, roughness: 0.4, metalness: 0.1, emissive: 0x160a06 }), { back: -0.3, rise: RISE }));
  const leaves = [1, -1].map((s) => { const d = doorLeaf(u, s); d.position.set((DOOR.x - s * DOOR.w / 2) * u, fy(-0.3, RISE) * u, -0.3 * u); set.add(d); return d; });
  const spill = glow(u, { color: 0xffc56a, w: 0.75, h: 1.0 }); spill.position.set(DOOR.x * u, 0.62 * u, -0.25 * u); set.add(spill);
  const path = lightPath(u, [L(0.52, fy(0.48, RISE), 0.48), L(0.72, fy(0.3, RISE), 0.3), L(0.95, fy(0.1, RISE), 0.1), L(1.14, fy(-0.11, RISE), -0.11)], { width: 0.34, taper: 0.45, color: 0xffc24a, pulses: 5 });
  group.add(path.mesh);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'suit', top: 0x1b1d2a, bottom: 0x15161f, shoes: 0x0c0c10, tie: 0x8a1420, mustache: 0x8d8a88 });
  man.group.scale.setScalar(0.93); group.add(man.group); tailcoat(u, man);
  const hand = openHand(u, 0xf7f4ee, 1, 1.4); man.group.add(hand);
  const gloves = ['R', 'L'].map(() => { const m = still(u, [[ball(0.043, 0, 0, 0, 0.85, 1.05, 1), 0xf7f4ee]], 'glove', { glow: 0.4 }); man.group.add(m); return m; });
  const sh = shadow(u, { w: 0.26, d: 0.16 }); set.add(sh);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [2.0, 1.2], aside: [2.9, 0.9], show: [3.6, 0.7], shut: [8.2, 1.0], home: [8.0, 1.0], light: [3.5, 1.3, 'smooth'] });
    const open = T.open * (1 - T.shut), aside = T.aside - T.home, show = T.show - between(v, 7.9, 8.5);
    const x = lerp(0.97, 1.16, aside), z = lerp(-0.17, -0.12, aside);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(x, fy(z, RISE), z)); man.group.rotation.y = lerp(-0.12, -0.3, aside);
    const walking = Math.max(inOut(v, 2.9, 0.2, 3.6, 0.25), inOut(v, 8.0, 0.2, 8.75, 0.25));
    man.legs((x - 0.97) / 0.19, walking);
    const bow1 = inOut(v, 0.5, 0.5, 1.3, 0.5), bow2 = inOut(v, 4.2, 0.6, 5.3, 0.7), held = inOut(v, 5.3, 0.7, 7.6, 0.4);
    man.lean(0.8 * bow1 + 0.34 * bow2 + 0.08 * held, 0);
    man.face('smile', 1); man.blink(Math.max(inOut(v, 0.8, 0.2, 1.2, 0.2), inOut(v, 6.6, 0.1, 6.7, 0.1)));
    const toDoor = inOut(v, 1.9, 0.3, 2.9, 0.3) + inOut(v, 8.0, 0.3, 8.9, 0.3);
    man.look(-0.5 * toDoor, -0.25 * bow1 - 0.12 * bow2, 0.06 * show);
    // reaching to the handle (opening and shutting), then the open palm into the doorway
    const reachK = Math.min(1, toDoor);
    if (reachK > 0) man.arm('R', localOf(man.group, L(0.85, fy(-0.3, RISE) + 0.4, -0.24)), reachK);
    if (show > 0) { man.arm('R', localOf(man.group, L(x - 0.34, fy(z, RISE) + 0.52, z + 0.02)), show); }
    man.arm('L', [0.06 * u, 0.34 * u, 0.11 * u], Math.max(bow1, show));
    showHand(man, 'R', hand, [-1, 0.1, 0.22], show, 1.8);
    man.handPos('R', gloves[0].position); man.handPos('L', gloves[1].position); gloves[0].visible = !hand.visible;
    leaves[0].rotation.y = 1.6 * open; leaves[1].rotation.y = -1.6 * open;
    spill.set(0.28 * open, v / LOOP);
    sh.position.set(x * u, (fy(z, RISE) + 0.004) * u, z * u); sh.rotation.x = Math.atan(RISE); sh.set(0.6);
    const lit = T.light * (1 - between(v, 7.9, 8.8));
    path.set(lit, T.light, v / LOOP);
  } };
}
export const SCENES = { 'q-way-here': make };
