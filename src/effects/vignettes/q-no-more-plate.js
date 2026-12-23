// いいえ no (w1583250): いいえ、もうお腹がいっぱいです, with dry humour. A very full guest sits behind the table, napkin at his
// neck, six emptied plates beside him. Grandmother comes in from the left with a mountain of food (0.3 to 1.6 s). He smiles,
// shakes his head and waves his flat hand in front of him (1.6 to 3.4), bows a little. She draws the plate back, tips her
// head, the heap grows (3.5 to 4.3), she pushes it at him again (4.3 to 5.0). Both palms wave, the head shakes, the plate
// stops in mid-air before his hand (5.0 to 8.1, the key picture). She shrugs and carries it off (8.2 to 9.8). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { topY, floorY, makeTable, makeChair, makeTower, makeHeap, makeWaistcoat, makeApron, makeHand, makeRoom } from './q-no-more-plate-parts.js';

const LOOP = 10, K = 1.16, GX = 1.06, GZ = -0.17, TAU = Math.PI * 2;

function make(ctx, spec, stage) {
  const u = stage.u, U = u * K, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'dinner-root'; root.position.copy(L(0, 0, 0)); group.add(root);
  const room = makeRoom(u); root.add(room.group, makeTable(u), makeChair(u, GX, -0.29));
  const tower = makeTower(u); tower.position.set(1.325 * u, topY(0.1) * u, 0.1 * u); tower.rotation.x = 0.2; root.add(tower);
  const guest = toy(U, { age: 'adult', hair: 'sidepart', hairColor: 'black', skin: 'light', outfit: 'sweater', top: 0xf4f1ea, bottom: 0x3a3440, mustache: true });
  root.add(guest.group);
  const coat = makeWaistcoat(U); guest.group.add(coat);
  const gran = toy(U, { age: 'elder', hair: 'bun', outfit: 'dress', top: 0x4f8a6a, glasses: false }); root.add(gran.group);
  gran.group.add(makeApron(U));
  const hands = [makeHand(U, 0xf6c7a4, 1), makeHand(U, 0xf6c7a4, -1)]; root.add(...hands);
  const heap = makeHeap(u); root.add(heap.group);
  const P = new THREE.Vector3(), T = new THREE.Vector3(), H = [new THREE.Vector3(), new THREE.Vector3()];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const e = (a, d, k = 'smooth') => EASE[k](between(v, a, a + d));
    guest.reset(); guest.idle(t, LOOP); gran.reset(); gran.idle(t, LOOP);

    // grandmother: in, offering, drawing back, pushing again, off
    const come = e(0.3, 1.2), back = e(3.45, 0.55) - e(4.35, 0.6), off = e(8.6, 1.25);
    const gx = lerp(0.27, 0.44, come - off) - 0.05 * back;
    const walk = inOut(v, 0.3, 0.2, 1.3, 0.25) + inOut(v, 8.6, 0.25, 9.6, 0.25);
    gran.group.position.set(gx * u, floorY(0.04) * u, 0.04 * u);
    gran.group.rotation.y = 0.72;
    gran.legs(v < 5 ? come * 0.9 : off * 0.9, walk);
    const offer = e(0.8, 0.9) * (1 - e(8.55, 0.7));
    gran.lean(0.16 * offer - 0.1 * back, 0);
    const shrug = bump(v, 8.1, 0.65);
    gran.face('smile', 1); gran.blink(bump(v, 2.6, 0.18) + bump(v, 7.1, 0.18));
    gran.look(-0.2 - 0.15 * inOut(v, 3.5, 0.4, 4.3, 0.4), -0.04, 0.26 * inOut(v, 3.5, 0.4, 4.5, 0.4) + 0.2 * shrug);
    // the plate, in the scene's own units
    P.set(lerp(0.47, 0.705, offer) - 0.13 * back, lerp(0.47, 0.475, offer) + 0.03 * shrug, lerp(0.14, 0.11, offer));
    heap.group.position.copy(P).multiplyScalar(u);
    heap.group.rotation.x = 0.2; heap.group.scale.setScalar(1.12);
    const grow = EASE.back(between(v, 3.75, 4.35)) * (1 - e(8.9, 0.8));
    heap.more.visible = grow > 0.02; heap.more.scale.set(Math.min(1, 0.4 + 0.6 * grow), Math.max(0.01, grow), Math.min(1, 0.4 + 0.6 * grow));
    heap.st.set(0.8, (v / LOOP * 4) % 1);
    // her two hands at the near rim of the plate
    const c = Math.cos(gran.group.rotation.y), s = Math.sin(gran.group.rotation.y);
    for (const [side, sg] of [['L', 1], ['R', -1]]) {
      const wx = (P.x - 0.12) * u - gran.group.position.x, wz = (P.z + (sg < 0 ? 0.09 : -0.07)) * u - gran.group.position.z;
      T.set(wx * c - wz * s, (P.y - 0.005) * u - gran.group.position.y, wx * s + wz * c);
      gran.arm(side, T, 1);
    }

    // the guest: looks at the plate, shakes his head, waves it off, bows
    const no1 = inOut(v, 1.65, 0.4, 3.15, 0.35), no2 = inOut(v, 4.75, 0.4, 8.0, 0.45);
    const bow = bump(v, 3.25, 0.75) + bump(v, 8.35, 0.8);
    guest.group.position.set(GX * u, floorY(GZ) * u, GZ * u);
    const seat = (0.2 - floorY(GZ) / K) * U;
    guest.sit(1, seat); guest.lean(0.2 * bow, 0);
    const shake = no1 * Math.sin(TAU * 1.25 * (v - 1.65)) + no2 * Math.sin(TAU * 1.25 * (v - 4.75));
    const see = inOut(v, 0.8, 0.5, 8.6, 0.5);
    guest.look(-0.2 * see + 0.44 * shake, -0.06 - 0.3 * bow, 0);
    guest.face('smile', 1); guest.blink(bump(v, 1.2, 0.18) + bump(v, 3.55, 0.3) + bump(v, 9.3, 0.18));
    const hipY = guest.dims.hip > 0 ? (seat / U + 0.043) : 0.24;
    coat.position.y = hipY * U; coat.rotation.x = 0.2 * bow;
    // his hands: resting on the round front; up, flat, and waving when it is no
    const waves = [no1 + no2 > 1 ? 1 : no1 + no2, no2];                    // [his right (screen left), his left]
    const pat = bump(v, 9.0, 0.3) + bump(v, 9.35, 0.3) + bump(v, 0.25, 0.3);
    [['R', -1], ['L', 1]].forEach(([side, sg], i) => {
      const k = waves[i], w = Math.sin(TAU * 1.9 * v + i * Math.PI);
      const rest = [sg * 0.085 * u * K, (hipY + 0.085 + 0.012 * pat * (i ? 0 : 1)) * U, 0.125 * U];
      const up = [(sg * 0.15 + 0.05 * w - (i ? 0 : 0.02)) * u, 0.482 * u - guest.group.position.y, (i ? 0.2 : 0.25) * u];
      guest.arm(side, rest.map((r, a) => lerp(r, up[a], EASE.smooth(k))), 1);
      const h = hands[i];
      guest.handPos(side, H[i]);
      const show = EASE.smooth(between(k, 0.1, 0.9));                     // at rest they lie flat on his front
      h.scale.setScalar(0.82 + 0.33 * show);
      h.position.set(guest.group.position.x + H[i].x, guest.group.position.y + H[i].y + 0.012 * u * show, guest.group.position.z + H[i].z + 0.035 * u);
      h.rotation.z = lerp(sg * 1.35, -0.42 * w - sg * 0.08, show);
    });
    room.lampGlow.set(0.55);
  } };
}
export const SCENES = { 'q-no-more-plate': make };
