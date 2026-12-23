// どこ where (w1577140), 猫はどこにいますか: the two hunt for the cat (he lifts the chair cushion, peers under the chair
// and into a vase; she opens the cupboard and looks behind the curtain), then stand back to back, hands out, looking
// round, while only we see it lying on top of the bookcase, its tail swinging between their heads. Loop 10 s: 0.3-2 his
// cushion and her cupboard, 2.2-3.4 under the chair, 3.6-4.8 vase and curtain, 4.6-5.8 she comes to the middle,
// 5.8-8.8 the hold, 8.8-10 back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { makeRoom, armchair, woman, man, local, makeCat, floorY } from './q-cat-there-parts.js';
import { bookcase, cupboard, vase } from './q-cat-where-parts.js';

const LOOP = 10, S = 0.82, H = 0.86;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = makeRoom(u, L, group, { wall: 0x8d8652, floor: 0x6a3c22, rug: 0x7a2c28, drapes: 0x2e6a66, moon: null, roof: 0x231a3a, win: [0.44, 0.68, 0.42, 1.06], rugAt: [0.86, 0.06, 0.66, 0.4] });
  const onFloor = (o, x, z) => { o.position.copy(L(x, floorY(z), z)); group.add(o); return o; };
  onFloor(bookcase(u, { h: H }), 0.9, -0.28);
  const cab = cupboard(u); onFloor(cab.group, 0.33, -0.06); cab.group.rotation.y = 0.35;
  const chair = armchair(u, 0x2f5668, { cushion: false }); onFloor(chair, 1.29, -0.12); chair.rotation.y = -0.45;
  const pad = armchair(u, 0x2f5668).getObjectByName('chair-cushion'); group.add(pad);
  const pot = onFloor(vase(u), 1.3, 0.17);
  const her = woman(u), him = man(u); for (const p of [her, him]) { p.group.scale.setScalar(S); group.add(p.group); }
  const cat = makeCat(u, { rim: 0xffd8a0, rimK: 1.9 }); cat.group.scale.setScalar(1.15); onFloor(cat.group, 0.82, -0.24); cat.group.position.y = L(0, floorY(-0.28) + H, 0).y; cat.group.rotation.y = -Math.PI / 2 + 0.15;
  const halo = glow(u, { color: 0xffd080, w: 0.56, h: 0.34, power: 1.5 }); group.add(halo); halo.position.copy(L(0.84, floorY(-0.28) + H + 0.08, -0.33));
  const shades = [[0.33, -0.04, 0.3], [0.9, -0.26, 0.45], [1.28, -0.1, 0.45], [1.3, 0.17, 0.18]].map(([x, z, w]) => { const s = shadow(u, { w, d: w * 0.6 }); s.rotation.x = 0.19; s.position.copy(L(x, floorY(z) + 0.012, z)); group.add(s); return s; });
  const padHome = L(1.29, floorY(-0.12) + 0.175, -0.13), curtain = room.curtains[0], cx = curtain.position.x, hand = new THREE.Vector3();
  const inScene = (p, side) => p.handPos(side, hand).multiplyScalar(S).applyQuaternion(p.group.quaternion).add(p.group.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { back: [4.5, 0.5], come: [4.9, 0.9], up: [5.6, 0.6], down: [8.6, 0.5], home: [8.9, 1], toVase: [3.4, 0.5], mid: [4.8, 0.6] });
    const ask = T.up - T.down, sweep = Math.sin((v - 5.8) * 2.1) * ask;
    for (const s of shades) s.set(0.8);
    // she: cupboard, curtain, the middle, and home
    const toC = timeline(v, { a: [2.3, 0.7] }).a, x = lerp(lerp(0.58, 0.58, toC), 0.69, T.come) + (0.58 - 0.69) * T.home, z = lerp(lerp(0.09, -0.2, toC), 0.08, T.come) + 0.01 * T.home;
    const rot = v < 4.9 ? lerp(-1.95, -2.55, toC) : lerp(lerp(-2.55, 1.0, between(v, 4.9, 5.2)), -0.7, T.up) + (-1.25 + 0.0) * T.home;
    const walk = Math.min(1, inOut(v, 2.3, 0.2, 2.8, 0.2) + inOut(v, 4.9, 0.2, 5.6, 0.2) + inOut(v, 8.9, 0.2, 9.7, 0.2));
    her.reset(); her.idle(t, LOOP); her.group.position.copy(L(x, floorY(z), z)); her.group.rotation.y = rot;
    her.legs((toC + T.come + T.home) * 1.3, walk);
    const open = inOut(v, 0.6, 0.6, 1.8, 0.45), bend = inOut(v, 0.3, 0.6, 1.9, 0.5), peek = inOut(v, 3.2, 0.6, 4.2, 0.6);
    cab.door.rotation.y = -1.9 * open;
    her.hop(-0.07 * u * bend); her.lean(0.62 * bend + 0.18 * peek, 0.14 * peek);
    her.look(0.35 * peek + 0.8 * sweep, -0.4 * bend + 0.12 * ask * Math.sin(v * 3), -0.35 * peek + 0.1 * ask);
    her.face(v > 5.5 && v < 8.9 ? 'thinking' : 'neutral', 0.7); her.blink(bump(v, 2.6, 0.2) + bump(v, 7.3, 0.2));
    her.arm('L', [0.08 * u, 0.3 * u, 0.24 * u], bend); her.arm('R', [-0.04 * u, 0.55 * u, 0.25 * u], peek);
    curtain.scale.x = 1 - 0.45 * peek; curtain.position.x = cx - 0.02 * u * peek;
    // he: cushion, under the chair, the vase, then turns his back to hers
    const lift = inOut(v, 0.8, 0.6, 1.9, 0.5), reach = inOut(v, 0.25, 0.55, 2.1, 0.4), under = inOut(v, 2.3, 0.55, 3.2, 0.45), jar = inOut(v, 3.6, 0.6, 4.5, 0.5);
    const face = lerp(lerp(2.25, 0.95, T.toVase), 0.75, T.mid) + (2.25 - 0.75) * T.home;
    him.reset(); him.idle(t, LOOP); him.group.position.copy(L(1.13, floorY(0.04), 0.04)); him.group.rotation.y = face;
    him.legs(v * 1.6, Math.min(1, inOut(v, 3.4, 0.15, 3.75, 0.15) + inOut(v, 8.9, 0.2, 9.7, 0.2)));
    him.hop(-0.15 * u * under - 0.03 * u * reach); him.lean(0.55 * reach + 0.95 * under + 0.62 * jar, 0);
    him.look(-0.85 * sweep, -0.3 * reach - 0.1 * under - 0.35 * jar + 0.12 * ask * Math.cos(v * 2.6), -0.55 * under - 0.1 * ask);
    him.face(v > 5.5 && v < 8.9 ? 'thinking' : 'neutral', 0.7); him.blink(bump(v, 1.4, 0.2) + bump(v, 6.6, 0.2));
    him.arm('L', [0.07 * u, (0.34 + 0.16 * lift - 0.24 * under) * u, 0.27 * u], Math.max(reach, under));
    him.arm('R', [-0.08 * u, (0.34 + 0.16 * lift) * u, 0.27 * u], Math.max(reach, jar * 0.9));
    for (const p of [her, him]) if (ask > 0) { p.arm('L', [0.21 * u, 0.45 * u, 0.17 * u], ask); p.arm('R', [-0.21 * u, 0.45 * u, 0.17 * u], ask); p.hop(0.008 * u * bump(v, 5.7, 0.6)); }
    // the cushion goes up with his hands and back
    const held = inScene(him, 'L').clone().add(inScene(him, 'R')).multiplyScalar(0.5); held.y += 0.015 * u;
    pad.position.copy(padHome).lerp(held, lift); pad.position.y -= 0.175 * u;
    pad.rotation.set(-0.5 * lift, -0.45, 0);
    pad.position.sub(new THREE.Vector3(0, 0.175 * u, -0.015 * u).applyEuler(pad.rotation)).add(new THREE.Vector3(0, 0.175 * u, 0));
    // the cat, at ease above them all
    const swing = Math.sin((v / LOOP) * Math.PI * 2 * 6);
    cat.pose({ lie: 1, yaw: 1.2, pitch: 0.04, roll: 0.12, blink: inOut(v, 2, 0.5, 4.5, 0.5) * 0.85 + bump(v, 7.2, 0.6),
      tail: [[0, 0.045, -0.09], [0.08, 0.035, -0.11], [0.12, -0.035, -0.11], [0.12, -0.15, -0.12 + 0.04 * swing], [0.12, -0.28 + 0.02 * swing * swing, -0.12 + 0.12 * swing]] });
    halo.set(0.5);
  } };
}
export const SCENES = { 'q-cat-where': make };
