// 帰り return (w1221250): a father and daughter ride a sledge from their house at the top of a snow hill down to the bakery
// stall at its foot in a second and a half; going back takes all the rest. Winter dusk, loop 10 s: 0.8-2.3 whoosh down,
// spray and scarves; 2.4-3.1 the round loaf into her arms; 3.1-3.9 they turn, he takes the rope; 3.9-5.8 he hauls her up in
// zigzags; 5.8-7.9 half way, hardly moving (the key picture: the long track behind, stars out, the lit house above, she
// points at it); 7.9-9.0 the last stretch, the door opens with warm light; 9.0-10 the loaf goes in, the sledge is turned
// and he sits down again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader, steam } from './scene-kit.js';
import { X0, X1, ridge, depth, hill, pine, house, stall, sledge, loaf, woolHat, scarf, DOOR } from './q-sled-way-back-parts.js';

const LOOP = 10, HX = 1.29, LEAD = 0.28, PRINTS = 96, SPRAY = 36;
// the way down is straight; the way back zigzags (s: 0 at the foot, 1 at the top)
const downY = (x) => ridge(x) - 0.06;
const tri = (a) => Math.abs((((a % 2) + 2) % 2) - 1) * 2 - 1;
const upX = (s) => lerp(X0, X1, s);
const upY = (s) => { const x = upX(s), k = Math.min(1, Math.max(0, Math.min(s, 1 - s)) * 5); return downY(x) - 0.06 * k - 0.105 * k * tri(s * 6 + 0.5); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), tu = 0.47 * u;
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(hill(u), 0, 0, 0);
  for (const [x, h] of [[0.17, 0.2], [0.62, 0.15], [0.7, 0.2], [1.45, 0.25]]) add(pine(u, h), x, ridge(x) - 0.02, depth(ridge(x)) - 0.04);
  const home = house(u); add(home.group, HX, ridge(HX) - 0.012, depth(ridge(HX)) - 0.01);
  const shop = stall(u); add(shop, 0.28, 0.07, depth(0.07) + 0.02);
  const smoke = steam(u, { w: 0.09, h: 0.2, color: 0xcfd6ee }); add(smoke, HX + 0.072, ridge(HX) + 0.29, depth(ridge(HX)) - 0.02);
  const warm = glow(u, { color: 0xffb044, w: 0.46, h: 0.36 }); add(warm, HX - 0.02, ridge(HX) + 0.09, depth(ridge(HX)) + 0.06);
  const spill = glow(u, { color: 0xffca6a, w: 0.26, h: 0.2 }); add(spill, HX + DOOR.x, ridge(HX) + 0.03, depth(ridge(HX)) + 0.09);
  const lamp = glow(u, { color: 0xffb050, w: 0.34 }); add(lamp, 0.36, 0.23, depth(0.07) + 0.09);

  const sled = new THREE.Group(), turn = new THREE.Group(); sled.name = 'sled'; turn.name = 'sled-turn'; group.add(sled); sled.add(turn); turn.add(sledge(u));
  const dad = toy(tu, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0x1f5a8a, bottom: 0x3a2c34, mustache: true });
  const girl = toy(tu, { age: 'child', hair: 'bob', hairColor: 'chestnut', outfit: 'sweater', top: 0xd8403a, bottom: 0x2a3a60 });
  group.add(dad.group); turn.add(girl.group);
  const scarves = [[dad, 1, 0xe8a020, 0xc83830], [girl, 0.92, 0x2aa870, 0xf0c030]].map(([p, s, col, cap]) => {
    const h = woolHat(u, p.dims.headR, cap, 0xfff0d8); h.position.y = p.dims.headY; p.head.add(h);
    const sc = scarf(u, s, col); p.head.add(sc.group); return sc;
  });
  const bread = loaf(u); bread.userData.flies = true; bread.scale.setScalar(1.25); group.add(bread); const breadFade = fader(bread);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.0045 * u, 0.0045 * u, 1, 8), new THREE.MeshStandardMaterial({ color: 0xc89050, emissive: 0x6a4020 })); rope.name = 'rope'; rope.userData.flies = true; group.add(rope);
  const prints = many([[new THREE.SphereGeometry(0.012 * u, 8, 6).scale(1.3, 0.8, 0.3), 0x5a72b0]], PRINTS, 0.3); prints.name = 'track'; group.add(prints);
  const spray = many([[new THREE.SphereGeometry(0.016 * u, 8, 6), 0xffffff]], SPRAY, 0.75); spray.name = 'spray'; spray.userData.flies = true; group.add(spray);
  const stars = many([[new THREE.SphereGeometry(0.0065 * u, 8, 6), 0xfff6d0]], 22, 1); stars.name = 'stars'; stars.userData.flies = true; group.add(stars);
  const snow = many([[new THREE.SphereGeometry(0.0055 * u, 8, 6), 0xf4f8ff]], 30, 0.8); snow.name = 'snow'; snow.userData.flies = true; group.add(snow);
  const shade = shadow(u, { w: 0.24, d: 0.07, color: 0x30406a }); group.add(shade);

  const Q = new THREE.Quaternion(), Qy = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
  const seat = new THREE.Vector3(), walk = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, P = v / LOOP * Math.PI * 2;
    const q = between(v, 0.8, 2.3);                                    // the ride: eases in, stops short
    const slide = q < 0.75 ? (q / 0.75) ** 2 * 0.72 : 0.72 + 0.28 * (1 - (1 - (q - 0.75) / 0.25) ** 2);
    // how far the sledge has been hauled back up
    const s = v < 5.8 ? 0.39 * EASE.smooth(between(v, 3.9, 5.8)) : v < 7.9 ? 0.39 + 0.07 * between(v, 5.8, 7.9) : 0.46 + 0.54 * EASE.smooth(between(v, 7.9, 9.05));
    const climbing = v >= 3.5 && v < 9.6, goingUp = EASE.smooth(between(v, 3.1, 3.7)) * (1 - EASE.smooth(between(v, 9.25, 9.8)));
    let x = climbing ? upX(s) : v < 3.5 ? lerp(X1, X0, slide) : X1;
    const y = climbing ? upY(s) : downY(x);
    const slope = Math.atan((downY(x + 0.02) - downY(x - 0.02)) / 0.04);
    sled.position.copy(L(x, y, depth(y) + 0.05)); sled.rotation.z = slope * lerp(lerp(1, 0.5, Math.max(1 - between(v, 0.8, 1.3), between(v, 9.0, 9.8))), 0.6, goingUp);
    turn.rotation.y = lerp(-1.15, 1.15, goingUp);
    sled.updateMatrix(); turn.updateMatrix();
    shade.position.copy(sled.position); shade.position.z += 0.005 * u; shade.rotation.set(Math.PI / 2 - 0.42, 0, sled.rotation.z); shade.set(1);

    // the father: seated behind her on the way down; on his own legs, rope in hand, on the way back
    const w = EASE.smooth(between(v, 3.0, 3.8)) * (1 - EASE.smooth(between(v, 9.05, 9.75)));
    seat.set(0, 0, -0.092 * u).applyMatrix4(turn.matrix).applyMatrix4(sled.matrix);
    const sf = s + LEAD, fx = upX(sf), fy = sf < 1 ? upY(sf) : downY(fx);
    walk.copy(L(fx, fy, depth(fy) + 0.055));
    dad.reset(); dad.idle(t, LOOP);
    dad.group.position.lerpVectors(seat, walk, w); dad.group.position.y += Math.sin(Math.PI * w) * 0.035 * u;
    Q.setFromAxisAngle(Z, sled.rotation.z).multiply(Qy.setFromAxisAngle(Y, turn.rotation.y)); dad.group.quaternion.copy(Q).slerp(Qy.setFromAxisAngle(Y, 1.1), w);
    dad.sit(1 - w, 0.05 * u);
    const moving = Math.max(inOut(v, 3.05, 0.25, 3.6, 0.25), inOut(v, 3.9, 0.3, 9.0, 0.25), inOut(v, 9.05, 0.2, 9.6, 0.2));
    dad.legs(s * 9 + (v > 9 ? (v - 9) * 2 : v < 3.9 ? v * 2 : 0), moving);
    const haul = w * between(v, 3.6, 3.95) * (1 - between(v, 9.0, 9.2)), heave = haul * Math.sin(s * 9 * Math.PI * 4);
    dad.lean(0.42 * haul + 0.05 * heave, 0); dad.face(q > 0 && v < 3 ? 'smile' : haul > 0.5 ? 'neutral' : 'smile', 1); dad.blink(bump(v, 0.3, 0.2) + bump(v, 4.6, 0.18) + bump(v, 7.0, 0.3));
    dad.look(0, 0.2 * haul - 0.12 * haul * inOut(v, 6.2, 0.4, 7.4, 0.4), 0);
    const hand = [-0.09 * tu, dad.dims.neck - 0.24 * tu, -0.1 * tu];
    if (haul > 0.01) { dad.arm('R', hand, haul); dad.arm('L', [0.13 * tu, dad.dims.neck - 0.23 * tu, 0.04 * tu + 0.05 * tu * heave], haul); }
    // the rope from his hand to the front of the sledge
    dad.group.updateMatrix();
    a.copy(dad.handPos('R')).applyMatrix4(dad.group.matrix); b.set(0, 0.04 * u, 0.135 * u).applyMatrix4(turn.matrix).applyMatrix4(sled.matrix);
    d.subVectors(a, b); const len = d.length(); rope.visible = haul > 0.05;
    rope.position.addVectors(a, b).multiplyScalar(0.5); rope.scale.set(haul, Math.max(1e-4, len), haul); rope.quaternion.setFromUnitVectors(Y, d.normalize());

    // the daughter: in front on the way down, the loaf in her arms on the way back, pointing the way home
    const has = EASE.smooth(between(v, 2.45, 3.1)) * (1 - EASE.smooth(between(v, 9.1, 9.5)));
    girl.reset(); girl.idle(t + 2, LOOP); girl.group.position.set(0, 0, lerp(0.04, -0.01, goingUp) * u); girl.sit(1, 0.05 * u);
    girl.face('smile', 1); girl.blink(bump(v, 0.5, 0.18) + bump(v, 5.2, 0.18) + bump(v, 8.2, 0.18));
    const point = Math.max(inOut(v, 4.3, 0.35, 5.3, 0.3), inOut(v, 5.8, 0.35, 8.1, 0.4)), n = girl.dims.neck;
    girl.lean(0.25 * goingUp, 0); girl.look(lerp(-0.45 * goingUp, 0.2, point), 0.15 * point, 0);
    const lap = new THREE.Vector3(0.015 * tu, n - 0.17 * tu, 0.17 * tu);
    if (has > 0.01) { girl.arm('L', [lap.x + 0.11 * tu, lap.y, lap.z], has * (1 - point)); girl.arm('R', [lap.x - 0.11 * tu, lap.y, lap.z], has); }
    if (point > 0.01) girl.arm('L', [0.5 * tu, n + (0.07 + 0.05 * Math.sin(v * 7)) * tu, 0.1 * tu], point); girl.group.rotation.y = -1.0 * point * goingUp;
    const ride = q * (1 - between(v, 2.8, 3.2));
    if (ride > 0 && has < 0.01) { girl.arm('L', [0.2 * tu, n + 0.1 * tu, 0.05 * tu], inOut(v, 1.1, 0.25, 2.0, 0.3)); girl.arm('R', [-0.2 * tu, n + 0.1 * tu, 0.05 * tu], inOut(v, 1.1, 0.25, 2.0, 0.3)); }

    // the loaf: from the counter into her arms, and at home through the door
    turn.updateMatrix(); girl.group.updateMatrix();
    a.copy(lap).applyMatrix4(girl.group.matrix).applyMatrix4(turn.matrix).applyMatrix4(sled.matrix); a.z += 0.02 * u;
    const buy = EASE.smooth(between(v, 2.45, 3.1)), give = EASE.smooth(between(v, 9.1, 9.55));
    bread.position.copy(L(0.34, 0.2, depth(0.07) + 0.06)).lerp(a, buy);
    b.copy(L(HX + DOOR.x, ridge(HX) + 0.045, depth(ridge(HX)) + 0.05)); bread.position.lerp(b, give);
    bread.position.y += (Math.sin(Math.PI * buy) + 0.6 * Math.sin(Math.PI * give)) * 0.11 * u;
    breadFade(EASE.smooth(between(v, 2.3, 2.55)) * (1 - between(v, 9.4, 9.6)));

    // scarves: hanging when still, streaming out behind on the way down
    const wind = inOut(v, 0.9, 0.4, 2.1, 0.5);
    scarves.forEach((sc, i) => { sc.tail.rotation.set(lerp(-1.35, 0.25, wind) + 0.2 * wind * Math.sin(v * 17 + i * 2), (i ? 0.35 : -0.35) * (1 - wind) + 0.15 * wind * Math.sin(v * 13 + i), 0); });
    // spray of snow off the runners
    const fast = inOut(v, 1.0, 0.3, 2.25, 0.35);
    for (let i = 0; i < SPRAY; i++) {
      const f = (v * 2.6 + rand(i, 1)) % 1, p = L(x + 0.02 + f * (0.08 + 0.16 * rand(i, 2)), y + 0.01 + f * (0.06 + 0.1 * rand(i, 3)) + Math.sin(f * Math.PI) * 0.04 * rand(i, 4), depth(y) + 0.02 + 0.1 * rand(i, 5));
      spray.set(i, p.x, p.y, p.z, fast * Math.sin(Math.PI * Math.min(1, f * 1.1)) * (0.5 + rand(i, 6)), 0);
    }
    spray.commit();
    // the track home: footprints and the two grooves, all behind them; it snows over before the next run
    const fade = 1 - between(v, 9.2, 9.9), upTo = climbing ? s : 0;
    for (let i = 0; i < PRINTS; i++) {
      const k = i % 2, z = (i >> 1) / (PRINTS / 2 - 1), ss = z * 0.99, px = upX(ss) + (k ? 0.006 : -0.006), py = upY(ss) + (k ? 0.012 : -0.008), p = L(px, py, depth(py) + 0.012);
      prints.set(i, p.x, p.y, p.z, ss < upTo - 0.015 ? fade : 0, Math.atan((upY(ss + 0.01) - upY(ss - 0.01)) / (upX(ss + 0.01) - upX(ss - 0.01))));
    }
    prints.commit();
    const night = between(v, 3.6, 6.2) * (1 - between(v, 9.1, 9.9));
    for (let i = 0; i < 22; i++) { const p = L(0.3 + 1.15 * ((i * 0.618) % 1), 0.66 + 0.48 * rand(i, 7), -0.45); if (p.y < L(0, ridge(0.3 + 1.15 * ((i * 0.618) % 1)) + 0.33, 0).y) p.y += 0.3 * u; stars.set(i, p.x, p.y, p.z, EASE.out(Math.max(0, Math.min(1, night * 2.2 - rand(i, 8)))) * (0.8 + 0.6 * rand(i, 9) + 0.15 * Math.sin(P * 5 + i)), 0); }
    stars.commit();
    for (let i = 0; i < 30; i++) { const f = (v / LOOP * (1 + (i % 2)) + rand(i, 11)) % 1, p = L(0.2 + 1.25 * rand(i, 12) + 0.03 * Math.sin(P * 3 + i), 1.1 - 1.05 * f, -0.1 + 0.3 * rand(i, 13)); snow.set(i, p.x, p.y, p.z, Math.sin(Math.PI * f), 0); }
    snow.commit();
    // home: the windows grow warmer as they come nearer, the door opens
    const near = Math.max(1 - between(v, 1, 2.2), s * between(v, 3.9, 4.5)), open = inOut(v, 8.5, 0.5, 9.55, 0.35);
    home.door.rotation.y = -1.9 * open;
    warm.set(0.3 + 0.35 * near + 0.05 * Math.sin(P * 4)); spill.set(open * 0.9); lamp.set(0.55 + 0.06 * Math.sin(P * 7)); smoke.set(0.9, v / LOOP * 4 % 1);
  } };
}
export const SCENES = { 'q-sled-way-back': make };
