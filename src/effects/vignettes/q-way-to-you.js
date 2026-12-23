// そちら that way, where you are (w1006780): two houses on two hills in the blue evening, a road over a bridge between.
// A man on the telephone nods (0.6), looks across and holds his open palm toward her lit house (1.2-2.8), hangs up (3),
// puts on his hat (3.5), takes a pie (4) and walks her way with a lantern (4.3-8.8) while the road lights ahead of him;
// on the bridge 5.7-8.3; she waves at her window. He fades and is home again. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, fader } from './scene-kit.js';
import { openHand, showHand, localOf, lightPath } from './q-way-here-parts.js';
import { land, houses, height, ROAD, wallPhone, handset, hat, pie, lantern } from './q-way-to-you-parts.js';
const LOOP = 10, S = 0.76, HOME = [0.51, 0.2];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0, 0, 0)); group.add(set);
  const L_ = land(u); set.add(L_.group, ...houses(u), wallPhone(u));
  const herGlow = glow(u, { color: 0xffc766, w: 0.75, h: 0.7 }); herGlow.position.set(1.18 * u, 0.67 * u, -0.24 * u); set.add(herGlow);
  const hisGlow = glow(u, { color: 0xffa24a, w: 0.45, h: 0.3 }); hisGlow.position.set(0.5 * u, 0.2 * u, 0.1 * u); set.add(hisGlow);
  const path = lightPath(u, L_.road.filter((p, i) => i % 3 === 0).map(([x, y, z]) => L(x, y + 0.004, z)), { width: 0.085, taper: 0.2, pulses: 7, cycles: 10, color: 0xffd25a });
  group.add(path.mesh);

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0xd98a2e, bottom: 0x39405c, shoes: 0x2a1c18, mustache: true });
  man.group.scale.setScalar(S); group.add(man.group);
  const woman = toy(u, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'sweater', top: 0x2f9a8c });
  woman.group.scale.setScalar(0.57); group.add(woman.group);
  const hand = openHand(u, 0xf3c9a8, 1, 1.45); man.group.add(hand);
  const his = handset(u), hers = handset(u, 0x4a3440), tart = pie(u), lamp = lantern(u), cap = hat(u);
  group.add(his, hers, tart, lamp, cap);
  const cord = many([[G.sphere(0.0065 * u), 0xf2e6cf]], 18, 0.5); group.add(cord);
  const fade = fader(man.group), road = new THREE.CatmullRomCurve3(ROAD.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), R = new THREE.Vector3();
  const inMan = (x, y, z) => localOf(man.group, L(x, y, z));
  const world = (v) => v.applyAxisAngle(new THREE.Vector3(0, 1, 0), man.group.rotation.y).multiply(man.group.scale).add(man.group.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gone = between(v, 8.8, 9.25), back = between(v, 9.3, 9.8), home = v > 9.27;
    const w = home ? 0 : v;                                                    // the man's own clock: at home again after the fade
    // how far along the road: off, a brisk stretch to the bridge, a slow crossing, a brisk climb
    const s = w < 4.3 ? 0 : w < 5.6 ? lerp(0, 0.23, EASE.smooth(between(w, 4.3, 5.6))) : w < 8.3 ? lerp(0.23, 0.42, between(w, 5.6, 8.3)) : lerp(0.42, 0.52, between(w, 8.3, 9.3));
    const p = road.getPointAt(s), d = road.getTangentAt(s), go = between(w, 4.0, 4.5);
    const x = s > 0 ? p.x : HOME[0], z = s > 0 ? p.z : HOME[1], scale = S * lerp(1, 0.8, between(s, 0.1, 0.7));
    man.reset(); man.idle(t, LOOP);
    man.group.scale.setScalar(scale);
    man.group.position.copy(L(x, height(x, z) + 0.008, z));
    man.group.rotation.y = lerp(0.18, Math.max(0.55, Math.min(1.1, Math.atan2(d.x, d.z))), go);
    man.legs((s * 1.25) / 0.13, go);
    const nod = inOut(v, 0.55, 0.2, 0.75, 0.2) + inOut(v, 0.95, 0.2, 1.1, 0.2);
    const show = inOut(w, 1.2, 0.55, 2.7, 0.4), hung = EASE.smooth(between(w, 2.85, 3.12));
    const capK = EASE.smooth(between(w, 3.3, 3.85)), take = EASE.smooth(between(w, 3.95, 4.35));
    man.face('smile', 1); man.blink(inOut(v, 2.2, 0.08, 2.28, 0.08) + inOut(v, 6.8, 0.08, 6.88, 0.08));
    man.look(0.62 * show + 0.2 * between(w, 5.6, 6.0), 0.3 * show + 0.12 * go - 0.2 * Math.min(1, nod), 0);
    if (show > 0) man.arm('L', inMan(x + 0.3, 0.68, z + 0.02), show);
    // his right hand in one unbroken way: ear, wall phone, hat brim, pie
    const ear = [-0.15, 0.66, 0.07], wall = inMan(0.33, 0.62, 0.12).divideScalar(u).toArray(), brim = [-0.14, 0.74, 0.06], under = [-0.08, 0.4, 0.2];
    const keys = [[0, ear], [2.75, ear], [3.1, wall], [3.2, wall], [3.5, brim], [3.65, brim], [4.0, under], [LOOP, under]];
    const i1 = keys.findIndex((k) => k[0] > w), [ta, a] = keys[i1 - 1], [tb, b] = keys[i1], f = EASE.smooth(between(w, ta, tb));
    man.arm('R', a.map((c, i) => lerp(c, b[i], f) * u), 1);
    if (take > 0) man.arm('L', [0.17 * u, 0.46 * u, 0.17 * u], take);
    showHand(man, 'L', hand, [1, 0.3, 0.2], show, 1.6);
    // handset: at his ear, then back on the wall phone
    man.handPos('R', P); world(P.add(Q.set(0.025 * u, 0.012 * u, 0.02 * u)));
    his.position.copy(P).lerp(L(0.305, 0.66, 0.11), hung); his.scale.setScalar(0.85);
    his.rotation.set(0, 0, hung * Math.PI / 2);
    for (let i = 0; i < 18; i++) {
      const f = (i + 0.5) / 18; R.copy(L(0.305, 0.52, 0.1)).lerp(Q.copy(his.position).add({ x: 0, y: -0.05 * u, z: 0 }), f);
      cord.set(i, R.x, R.y - 0.09 * u * Math.sin(Math.PI * f), R.z, 1, 0);
    }
    cord.commit();
    // hat: from its peg by the door onto his head
    man.group.updateMatrixWorld(true);
    P.set(0, man.dims.headY + man.dims.headR * 0.5, -man.dims.headR * 0.05).applyQuaternion(man.head.quaternion).add(Q.set(0, man.group.getObjectByName('head').position.y + man.group.getObjectByName('torso').position.y, 0)); world(P);
    cap.position.copy(L(0.3, 0.8, 0.09)).lerp(P, capK); cap.position.y += 0.1 * u * Math.sin(Math.PI * capK);
    cap.scale.setScalar(lerp(0.75, scale * 1.02, capK)); cap.rotation.set(lerp(1.3, -0.12, capK), man.group.rotation.y * capK, 0);
    // pie from the step, lantern from beside the door
    man.handPos('R', P); P.z += 0.045 * u; world(P); tart.position.copy(L(0.33, height(0.33, 0.2), 0.2)).lerp(P, take); tart.scale.setScalar(lerp(0.8, scale * 1.15, take));
    man.handPos('L', P); world(P); lamp.position.copy(L(0.645, 0.3, 0.11)).lerp(P, take); lamp.scale.setScalar(lerp(0.85, scale * 1.2, take));
    const o = v < 9.27 ? 1 - gone : back;
    fade(o); for (const m of [cap, tart, lamp, his]) { m.visible = o > 0.5; } cord.visible = o > 0.5;

    // her, at the lit window
    woman.reset(); woman.idle(t + 1.3, LOOP);
    woman.group.position.copy(L(1.18, 0.33, -0.215)); woman.group.rotation.y = -0.3;
    const wave = inOut(v, 5.6, 0.5, 8.6, 0.5), hang = 1 - inOut(v, 5.0, 0.5, 9.0, 0.6);
    woman.face('smile', 1); woman.blink(inOut(v, 3.4, 0.08, 3.48, 0.08) + inOut(v, 7.3, 0.08, 7.38, 0.08));
    woman.look(-0.3, -0.15 * wave - 0.18 * inOut(v, 2.2, 0.25, 2.5, 0.25), 0.08 * wave);
    woman.arm('R', [-0.15 * u, 0.66 * u, 0.08 * u], hang);
    woman.arm('L', [(0.24 + 0.06 * Math.sin(2 * Math.PI * 1.6 * v)) * u, 0.7 * u, 0.12 * u], wave);
    woman.handPos('R', P).add(Q.set(0.025 * u, 0.012 * u, 0.02 * u)).applyAxisAngle(R.set(0, 1, 0), -0.3).multiplyScalar(0.57).add(woman.group.position);
    hers.position.copy(P); hers.scale.setScalar(0.6); hers.visible = hang > 0.4;
    herGlow.set(0.4 + 0.12 * wave, v / LOOP); hisGlow.set(0.3, v / LOOP);
    const lit = between(v, 4.1, 4.5) * (1 - between(v, 8.8, 9.4));
    path.set(lit, between(v, 4.1, 5.5), v / LOOP);
  } };
}
export const SCENES = { 'q-way-to-you': make };
