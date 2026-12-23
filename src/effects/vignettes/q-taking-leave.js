// それでは well, I will be going now (w1406050): a tatami room in the evening. The guest sets down his cup (0-1), lays his hands
// on his thighs and nods (1.0-2.0), rises with his case and bows (2.0-3.7), walks backward to the paper door and slides it open
// (3.7-5.0). 5.0-7.4 the long hold: he bows deep in the open door, the old host bows by the table. He steps out, bows smaller,
// slides the door shut (7.4-8.9); his shadow bows on the paper (8.8-9.5), and he fades back to his cushion. Loop 10 s.
import * as THREE from 'three';
import { acts, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { still, pillow } from './toy-people-kit.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { floorY, sm, track, place, reachTo, bag } from './q-come-on-parts.js';
import { DOOR, washitsu, shoji, shadowMan, furniture, teacup } from './q-taking-leave-parts.js';
const LOOP = 10;
const SIT = { x: 0.93, z: 0.03 }, HOST = { x: 0.34, z: 0.02 }, TABLE = { x: 0.63, z: 0.05, top: floorY(0.05) + 0.14 };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(washitsu(u, L), furniture(u, L, SIT, HOST, TABLE));
  const w = DOOR.mid - DOOR.x0, mid = DOOR.x0 + w / 2;
  const fixed = shoji(u, 'door-fixed'); fixed.position.copy(L(mid + w, floorY(DOOR.z), DOOR.z - 0.012)); group.add(fixed);
  const door = shoji(u, 'door-sliding'); group.add(door);
  const sh = shadowMan(u); sh.g.position.set(0.045 * u, 0.06 * u, 0.018 * u); sh.g.scale.setScalar(0.82); door.add(sh.g);

  const host = toy(u, { age: 'elder', hair: 'bald-with-sides', mustache: true, outfit: 'dress', top: 0x56654a, bottom: 0x3b4636 });
  host.head.parent.add(still(u, [[pillow(0.165, 0.045, 0.14, 0.7).translate(0, 0.045, 0), 0xc9a45a],
    ...[-1, 1].map((s) => [pillow(0.022, 0.14, 0.018, 0.5).rotateZ(s * 0.42).translate(s * 0.026, 0.13, 0.064), 0xece2c8])], 'kimono'));
  const guest = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', glasses: true, outfit: 'suit', top: 0x262c48, bottom: 0x20253c, tie: 0xb8303a });
  const box = new THREE.Group(); box.add(guest.group); group.add(host.group, box);
  const cup = teacup(u); guest.group.add(cup);
  const fade = fader(box);
  const mine = teacup(u); mine.position.copy(L(TABLE.x - 0.07, TABLE.top, TABLE.z + 0.03)); group.add(mine);
  const bcase = bag(u, 0x6a3a1c, 0.18, 0.125); group.add(bcase);
  const gs = shadow(u, { w: 0.28, d: 0.18 }); group.add(gs);
  const sun = glow(u, { color: 0xffa84a, w: 0.7, h: 0.8 }); sun.position.copy(L(1.2, 0.6, DOOR.z + 0.04)); group.add(sun);
  const Y = new THREE.Vector3(0, 1, 0), V = () => new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = v >= 9.48;                                        // unseen at 9.48, he is on his cushion again
    const open = sm(4.6, 5.05, v) - sm(7.95, 8.5, v);
    const dx = mid + w * 0.94 * open;
    door.position.copy(L(dx, floorY(DOOR.z), DOOR.z + 0.016));

    // the host stays on his cushion and bows with the guest
    host.reset(); host.idle(t + 1, LOOP); place(host, u, L, { ...HOST, ry: 1.0 }); host.sit(1, 0.06 * u);
    const hb = 0.45 * (sm(3.0, 3.4, v) - sm(3.7, 4.1, v)) + 0.55 * (sm(5.05, 5.7, v) - sm(7.4, 8.1, v)) + 0.1 * bump(v, 1.7, 0.5);
    host.lean(hb, 0); host.look(0.3 * (sm(3.8, 4.4, v) - sm(5.0, 5.4, v)), -0.4 * hb);
    host.face('smile', 0.6); host.blink(bump(v, 0.6, 0.18) + sm(5.4, 5.8, v) - sm(7.2, 7.5, v));
    for (const [s, side] of [[1, 'L'], [-1, 'R']]) host.arm(side, [s * 0.07 * u, 0.15 * u, 0.13 * u], 1);

    // the guest
    const P = back ? { ...SIT, ry: -1.0, d: 0, m: 0 } : track(v, [[0, SIT.x, SIT.z, -1.0], [2.0, SIT.x, SIT.z, -1.0], [2.6, 0.98, 0.02, -1.0], [3.75, 0.98, 0.02, -1.0],
      [4.55, 1.13, -0.19, -0.95], [7.4, 1.13, -0.19, -0.95], [7.8, 1.13, -0.455, -0.4], [9.48, 1.13, -0.455, -0.4]]);
    const sit = back ? 1 : 1 - sm(2.0, 2.55, v);
    guest.reset(); guest.idle(t, LOOP); place(guest, u, L, P); guest.sit(sit, 0.065 * u);
    guest.legs(P.d / 0.3, P.m);
    const nod = back ? 0 : bump(v, 1.45, 0.55);
    const bow = back ? 0 : 0.72 * (sm(2.95, 3.35, v) - sm(3.6, 3.95, v)) + 0.85 * (sm(5.0, 5.55, v) - sm(7.0, 7.4, v)) + 0.45 * bump(v, 7.7, 0.45);
    guest.lean(bow + 0.15 * nod + 0.1 * bump(v, 2.05, 0.6) + 0.22 * bump(v, 2.45, 0.6), 0);
    guest.look(0, -0.3 * bow - 0.42 * nod);
    guest.face('smile', 0.4); guest.blink(bump(v, 0.5, 0.18) + nod + (back ? 0 : sm(5.3, 5.7, v) - sm(6.9, 7.2, v)));

    // the cup: in his hand, set on the table, and in his hand again when he is back
    const set = back ? 0 : sm(0.25, 0.85, v), leave = back ? 0 : sm(0.95, 1.3, v);
    const tablePos = L(TABLE.x + 0.075, TABLE.top + 0.022, TABLE.z + 0.02), up = L(SIT.x - 0.12, floorY(SIT.z) + 0.3, SIT.z + 0.12);
    reachTo(guest, 'R', V().lerpVectors(up, tablePos, set), 1 - leave);
    // hands on the thighs
    const thighs = back ? 0 : sm(0.95, 1.35, v) - sm(1.95, 2.3, v);
    if (thighs > 0.001) for (const [s, side] of [[1, 'L'], [-1, 'R']]) if (side === 'L' || leave > 0.99) guest.arm(side, [s * 0.065 * u, 0.15 * u, 0.13 * u], thighs);
    if (set < 0.999) { cup.position.copy(guest.handPos('R')); cup.position.y -= 0.02 * u; cup.position.z += 0.03 * u; } else {
      cup.position.copy(tablePos).sub(guest.group.position).applyAxisAngle(Y, -P.ry); cup.position.y -= 0.022 * u;
    }
    // the case: waits beside the cushion, then goes with him
    const held = back ? 0 : sm(2.45, 3.1, v);
    const rest = L(1.05, floorY(0.1) + 0.162, 0.1);
    const carry = V().set(0.12 * u, (0.29 - 0.03 * bow) * u, (0.04 + 0.12 * bow) * u);
    const grab = rest.clone().sub(guest.group.position).applyAxisAngle(Y, -P.ry);
    if (held > 0.001) guest.arm('L', grab.lerp(carry, sm(0.5, 1, held)), sm(0, 0.5, held));
    const inHand = guest.handPos('L').applyAxisAngle(Y, P.ry).add(guest.group.position);
    bcase.position.lerpVectors(rest, inHand, sm(0.38, 0.8, held));
    bcase.rotation.y = lerp(0, -0.15, held);
    // his other hand on the door
    const push = sm(4.45, 4.65, v) - sm(5.05, 5.3, v) + sm(7.8, 7.98, v) - sm(8.45, 8.65, v);
    if (push > 0.001) reachTo(guest, 'R', L(dx - w / 2 + 0.015, floorY(DOOR.z) + 0.45, DOOR.z + 0.03), push);

    // gone behind the shut door; back on the cushion by the end of the loop
    const seen = A.u < 0 ? 1 : (back ? sm(9.5, 9.98, v) : 1 - sm(8.4, 8.65, v));
    fade(seen); bcase.visible = true;
    if (back) bcase.position.copy(rest);
    gs.position.copy(L(P.x, floorY(P.z) + 0.006, P.z)); gs.set(P.z > DOOR.z ? 0.45 * seen : 0, 0);
    // the case leaves with him and is by the cushion again when he is
    bcase.scale.setScalar(Math.max(0.001, back ? sm(9.5, 9.98, v) : 1 - sm(8.4, 8.65, v)));
    const shade = sm(8.3, 8.6, v) - sm(9.25, 9.5, v);
    sh.mat.opacity = 0.62 * shade; sh.g.visible = shade > 0.001;
    sh.top.rotation.z = 0.5 * (sm(8.55, 8.9, v) - sm(9.05, 9.35, v));
    sun.set(0.22 + 0.2 * open, t / LOOP);
  } };
}
export const SCENES = { 'q-taking-leave': make };
