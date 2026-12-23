// あちら that way over there (w1483185): a huge quiet museum hall, columns running into the dark, a skeleton, and far
// off one small bright doorway with daylight and trees. A visitor with a rucksack and a plan asks (0.3-1.5); the guard
// turns and points with a long open hand into the depth (1.6-2.4) while a path of light runs all the way there (2-3.4).
// Hold 2.4-5.4. The visitor bows (4.9) and walks off along the light, smaller and smaller (5.7-9.0). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { fy, openHand, showHand, localOf, lightPath, ground } from './q-way-here-parts.js';
import { hall, skeleton, rucksack, plan, guardCap, RISE, DEEP, DOOR } from './q-way-over-there-parts.js';
const LOOP = 10, SG = 0.82, SV = 0.76;
const G0 = [0.66, 0.1], V0 = [0.34, 0.24];
const WAY = [[0.34, 0.24], [0.6, 0.27], [0.86, 0.14], [0.94, -0.1], [0.995, -0.33]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0, 0, 0)); group.add(set);
  set.add(hall(u), ground(u, new THREE.MeshStandardMaterial({ color: 0x343c56, roughness: 0.22, metalness: 0.35, emissive: 0x070a12 }), { back: DEEP - 0.02, rise: RISE }));
  const bones = skeleton(u); bones.position.set(1.2 * u, fy(-0.13, RISE) * u, -0.13 * u); bones.scale.setScalar(0.82); bones.rotation.y = -0.25; set.add(bones);
  const day = glow(u, { color: 0xdff0ff, w: 0.46, h: 0.55 }); day.position.set(DOOR.x * u, (fy(DEEP, RISE) + 0.14) * u, (DEEP + 0.02) * u); set.add(day);
  const lamp = glow(u, { color: 0x9fb6ff, w: 0.55, h: 0.6 }); lamp.position.set(1.2 * u, 0.6 * u, -0.22 * u); set.add(lamp);
  const onFloor = ([x, z]) => L(x, fy(z, RISE) + 0.003, z);
  const path = lightPath(u, WAY.map(onFloor), { width: 0.19, taper: 0.55, pulses: 9, cycles: 10, color: 0xffe0a0 });
  group.add(path.mesh);

  const guard = toy(u, { age: 'adult', hair: 'short', hairColor: 'grey', outfit: 'suit', top: 0x25407a, bottom: 0x1c2a52, shoes: 0x0c0c12, tie: 0x14183a, mustache: 0x77747a });
  guard.group.scale.setScalar(SG); group.add(guard.group);
  const cap = guardCap(u); cap.position.y = guard.dims.headY + guard.dims.headR * 0.55; cap.rotation.x = -0.1; guard.head.add(cap);
  const hand = openHand(u, 0xf3c9a8, 1, 1.5); guard.group.add(hand);
  const guest = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'sweater', top: 0xd9573c, bottom: 0x6b5a46, shoes: 0x3a2618 });
  guest.group.scale.setScalar(SV); group.add(guest.group);
  const pack = rucksack(u); pack.position.set(0, 0.16 * u, -0.12 * u); guest.group.getObjectByName('torso').add(pack);
  const map = plan(u); guest.group.add(map);
  const fade = fader(guest.group), way = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const shades = [shadow(u, { w: 0.24, d: 0.14 }), shadow(u, { w: 0.22, d: 0.13 })]; set.add(...shades);
  const lay = (s, x, z, k) => { s.position.set(x * u, (fy(z, RISE) + 0.005) * u, z * u); s.rotation.x = Math.atan(RISE); s.set(k); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the guard: faces the visitor, then turns to the far door with his whole arm
    const point = EASE.smooth(between(v, 1.5, 2.4)) - EASE.smooth(between(v, 8.6, 9.5));
    guard.reset(); guard.idle(t, LOOP);
    guard.group.position.copy(L(G0[0], fy(G0[1], RISE), G0[1])); guard.group.rotation.y = lerp(-0.75, 0.6, point);
    guard.face('smile', 1); guard.blink(inOut(v, 0.9, 0.08, 0.98, 0.08) + inOut(v, 4.2, 0.08, 4.28, 0.08) + inOut(v, 7.7, 0.08, 7.78, 0.08));
    const answer = inOut(v, 3.6, 0.5, 4.9, 0.5);                       // he looks back at her once, arm still out
    guard.look(0.2 * point - 0.85 * answer - 0.75 * inOut(v, 4.9, 0.3, 5.6, 0.5), 0.1 * point * (1 - answer) - 0.22 * inOut(v, 5.0, 0.3, 5.3, 0.3), 0);
    if (point > 0) guard.arm('L', localOf(guard.group, L(G0[0] + 0.32, fy(G0[1], RISE) + 0.52, G0[1] - 0.09)), point);
    showHand(guard, 'L', hand, localOf(guard.group, L(G0[0] + 0.3, fy(G0[1], RISE) + 0.07, G0[1] - 0.06)).sub(localOf(guard.group, L(G0[0], fy(G0[1], RISE), G0[1]))).toArray(), point, 1.0);

    // the visitor: asks, watches, bows, and goes
    const home = v > 9.3, w = home ? 0 : v;
    const s = EASE.smooth(between(w, 5.8, 9.2)) * 0.5 + between(w, 5.8, 9.2) * 0.5;
    const p = way.getPointAt(s), d = way.getTangentAt(s), turn = between(w, 5.5, 6.0);
    const x = s > 0 ? p.x : V0[0], z = s > 0 ? p.z : V0[1], size = SV * lerp(1, 0.3, EASE.out(s));
    guest.reset(); guest.idle(t + 2.1, LOOP);
    guest.group.scale.setScalar(size);
    guest.group.position.copy(L(x, fy(z, RISE), z));
    let yaw = Math.atan2(d.x, d.z); if (yaw < 0) yaw += Math.PI * 2;
    guest.group.rotation.y = lerp(1.0, yaw, turn);
    guest.legs((s * 1.35) / (0.3 * 0.7), between(w, 5.7, 6.1));
    guest.lean(0.65 * inOut(w, 4.6, 0.45, 5.2, 0.45), 0);
    const ask = inOut(w, 0.3, 0.4, 1.4, 0.5);
    guest.face('smile', 1); guest.blink(inOut(w, 2.9, 0.08, 2.98, 0.08));
    guest.look(-0.25 * ask + 0.35 * between(w, 2.2, 2.7) * (1 - turn), -0.2 * ask - 0.25 * inOut(w, 4.6, 0.45, 5.2, 0.45), 0.14 * ask);
    guest.arm('R', [-0.04 * u, (0.45 + 0.05 * ask) * u, 0.19 * u], 1);
    guest.arm('L', [0.12 * u, 0.5 * u, 0.2 * u], ask);
    guest.handPos('R', map.position); map.position.x += 0.035 * u; map.position.z += 0.035 * u; map.position.y += 0.02 * u; map.rotation.set(-0.25, -0.6 * (1 - turn), 0);
    const o = home ? between(v, 9.4, 9.9) : 1 - between(v, 8.8, 9.25);
    fade(o); map.visible = pack.visible = o > 0.5;
    lay(shades[0], G0[0], G0[1], 0.6); lay(shades[1], x, z, 0.55 * o);
    const lit = EASE.smooth(between(v, 1.9, 2.4)) * (1 - between(v, 9.0, 9.7));
    path.set(lit, between(v, 1.9, 3.4), v / LOOP);
    day.set(0.5 + 0.15 * lit, v / LOOP); lamp.set(0.16, v / LOOP);
  } };
}
export const SCENES = { 'q-way-over-there': make };
