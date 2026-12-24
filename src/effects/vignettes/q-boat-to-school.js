// 通う to go to and from (w1432850): a little bay like a stage model: a wooden school with a clock tower on the left shore,
// one house on an island at the right. An old blue-and-white ferry carries a girl (yellow hat, satchel) there and back,
// eight times, each crossing quicker, while only light and season change; the same wake line wears into the water.
// Loop 10 s: 0 morning over (held mid-bay 0.9-3.0, the key picture), 3.6 dusk back, lantern lit, 4.8 spring over, 5.9 back,
// 6.9 summer over under towering clouds, 7.8 warm evening back, 8.6 snow over in a red scarf, 9.35 back under stars.
import * as THREE from 'three';
import { acts, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { glow } from './scene-kit.js';
import * as P from './q-boat-to-school-parts.js';

const LOOP = 10, TAU = Math.PI * 2, ZB = 0.07, HOME = 1.085, SCHOOL = 0.57;
const DUR = [3.6, 1.2, 1.1, 1.0, 0.9, 0.8, 0.75, 0.65], AT = DUR.reduce((a, d) => [...a, a[a.length - 1] + d], [0]);
//        sky top, sky low, water, water light, mountains, leaves,   night petals snow cloud
const PH = [
  [0x79b8e8, 0xffe6c4, 0x2f86a8, 0xa8dcea, 0x5c86a0, 0x6c9c48, 0, 0, 0, 0],
  [0x54508c, 0xffa463, 0x3c5288, 0xf0a878, 0x54487a, 0x566c40, 0.75, 0, 0, 0],
  [0x8cc8f0, 0xfbe4ee, 0x3f98b4, 0xc8ecf0, 0x7898a8, 0xf6a8c4, 0, 1, 0, 0],
  [0x8cc8f0, 0xf6e8e8, 0x3f98b4, 0xc8ecf0, 0x7898a8, 0xf6a8c4, 0, 0.7, 0, 0],
  [0x2f7ed0, 0xc8e8fa, 0x14789c, 0x90e0e0, 0x3c7c66, 0x3c8c34, 0, 0, 0, 1],
  [0x7872b0, 0xffbe72, 0x40648c, 0xf8c488, 0x5c5a70, 0x4c7a34, 0.35, 0, 0, 0.6],
  [0x8898b0, 0xdce4ee, 0x44708a, 0xc0d4e0, 0x8494ac, 0xe8eef6, 0.15, 0, 1, 0],
  [0x141c4c, 0x3c5490, 0x1c3864, 0x6c8cc0, 0x344470, 0x8898c0, 1, 0, 0, 0],
];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const std = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, emissive: color, emissiveIntensity: 0.22, ...extra });
  const sky = P.skyPanel(u); put(sky.mesh, 0.84, 0.54, -0.47);
  const mm = std(0xffffff), lm = std(0xffffff), sm = std(0xf4f8ff, { transparent: true }), cm = std(0xfdfaf4), wm = std(0x584838, { emissive: 0xffc060 }), lam = std(0xf0d8a0, { emissive: 0xffb040 });
  const world = put(new THREE.Group(), 0, 0, 0);
  const mts = P.mountains(u, mm), caps = P.snowCaps(u, sm); mts.position.z = caps.position.z = -0.39 * u;
  const water = P.water(u, ZB);
  world.add(mts, caps, water.mesh, P.rim(u), P.land(u), P.trees(u, lm), P.windows(u, wm), P.jetties(u, ZB));
  const sc = P.school(u); put(sc, 0.33, P.yW(-0.17) + 0.02, -0.17);
  const hs = P.house(u); put(hs, 1.32, P.yW(-0.17) + 0.02, -0.17);
  const cloud = P.clouds(u, cm); put(cloud, 1.02, 0.66, -0.43);

  const boat = put(new THREE.Group(), HOME, P.yW(ZB), ZB); boat.add(P.ferry(u));
  const lamp = P.lantern(u, lam); boat.add(lamp);
  const lampGlow = glow(u, { color: 0xffb04c, w: 0.17 }); lampGlow.position.set(-0.185 * u, 0.21 * u, 0.02 * u); boat.add(lampGlow);
  const girl = toy(u, { age: 'child', hair: 'bob', hairColor: 'black', outfit: 'sweater', top: 0x26386c, bottom: 0x26386c, skirt: true, bag: true, shoes: 0x3a2620 });
  girl.group.scale.setScalar(0.53); girl.group.position.set(0.125 * u, 0.07 * u, 0); boat.add(girl.group);
  const hat = P.hat(u, AGES.child); hat.position.y = girl.dims.headY + AGES.child.R * 0.55 * u; hat.rotation.x = -0.18; girl.head.add(hat);
  const sf = P.scarf(u); sf.position.y = 0.012 * u; girl.head.add(sf);
  const man = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', top: 0x3a4a54, bottom: 0x2c3038, mustache: 0xf4f4f0, cap: 0x23344c });
  man.group.scale.setScalar(0.41); man.group.position.set(-0.115 * u, 0.07 * u, -0.012 * u); boat.add(man.group);

  const petals = many([[G.sphere(0.011 * u, 0, 0, 0, 1.25, 0.5, 1), 0xffb4cc]], 40, 0.6); petals.userData.flies = true;
  const snow = many([[new THREE.SphereGeometry(0.007 * u, 8, 6), 0xffffff]], 70, 0.9); snow.userData.flies = true;
  const stars = many([[new THREE.SphereGeometry(0.0045 * u, 6, 4), 0xfff4c8]], 24, 1); stars.userData.flies = true;
  petals.name = 'petals'; snow.name = 'snow'; stars.name = 'stars'; group.add(petals, snow, stars);
  const o = L(0, 0, 0), ca = new THREE.Color(), cb = new THREE.Color();

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    let i = 0; while (i < 7 && v >= AT[i + 1]) i++;
    // light and season: a soft change that starts just before each crossing
    let a = i, b = i, k = 0;
    const d = v - AT[i], left = AT[i + 1] - v;
    if (left < 0.25) { b = (i + 1) % 8; k = EASE.smooth(0.5 - left * 2); } else if (d < 0.25) { a = (i + 7) % 8; k = EASE.smooth(0.5 + d * 2); }
    const col = (n, out) => out.setHex(PH[a][n]).lerp(cb.setHex(PH[b][n]), k), num = (n) => lerp(PH[a][n], PH[b][n], k);
    col(0, sky.U.top.value); col(1, sky.U.low.value); col(2, water.U.col.value); col(3, water.U.hi.value);
    col(4, mm.color); mm.emissive.copy(mm.color); col(5, lm.color); lm.emissive.copy(lm.color);
    const night = num(6), pet = num(7), win = num(8), cl = num(9);
    sm.opacity = 0.15 + 0.85 * win; caps.visible = true;
    wm.emissiveIntensity = 0.1 + 0.9 * night; lam.emissiveIntensity = 0.15 + 1.1 * night; lampGlow.set(night * 0.9);

    // the crossing: home -> school on even legs, back on odd ones
    const from = i % 2 ? SCHOOL : HOME, to = i % 2 ? HOME : SCHOOL;
    let s;
    if (i === 0) s = v < 1.1 ? 0.44 * EASE.smooth(between(v, 0.15, 1.1)) : v < 2.9 ? 0.44 + 0.12 * between(v, 1.1, 2.9) : 0.56 + 0.44 * EASE.smooth(between(v, 2.9, 3.55));
    else s = EASE.smooth(between(d, 0.08, DUR[i] - 0.03));
    const x = lerp(from, to, s), bob = 0.004 * Math.sin(TAU * ph * 12);
    boat.position.copy(L(x, P.yW(ZB) + 0.004 + bob, ZB));
    const turn = EASE.smooth(between(d, 0, Math.min(0.3, DUR[i] * 0.4)));       // round by way of the viewer
    const face = i % 2 ? turn : 1 - turn;                                        // 1 = bow to the right
    const yaw = Math.PI * (1 + face);
    boat.rotation.set(0, yaw, 0.012 * Math.sin(TAU * ph * 9));
    water.U.ph.value = ph; water.U.bx.value = x; water.U.dir.value = i % 2 ? 1 : -1;
    water.U.wk.value = Math.min(1, Math.abs(Math.sin(Math.PI * Math.min(1, between(d, 0.1, DUR[i])))) * 2 + (i === 0 ? between(v, 0.4, 1) * (1 - between(v, 3.2, 3.6)) : 0));
    // the path: a trace that wears deeper with every crossing and fades in the new morning
    water.U.path.value = lerp(0.62, 0.16, EASE.smooth(between(v, 0, 1.2))) + (v > 1.2 ? 0.46 * between(v, 3, 8.6) : 0);

    girl.reset(); girl.idle(time, LOOP); girl.face('smile', 0.7); girl.blink(Math.max(0, 1 - Math.abs(v - 1.5) * 9) + Math.max(0, 1 - Math.abs(v - 5.3) * 9));
    girl.group.rotation.y = lerp(-0.45, 0.45, face) - yaw;
    const wave = between(v, 1.3, 1.7) * (1 - between(v, 2.5, 2.9));
    girl.arm('L', [(0.27 + 0.03 * Math.sin(TAU * v * 2)) * u, 0.42 * u, 0.06 * u], EASE.smooth(wave));
    man.reset(); man.idle(time + 2, LOOP); man.face('neutral', 1);
    man.group.rotation.y = lerp(-0.7, 0.7, face) - yaw;
    man.arm('L', [0.06 * u, 0.3 * u, 0.16 * u], 1); man.arm('R', [-0.06 * u, 0.3 * u, 0.16 * u], 1);
    sf.visible = win > 0.05; sf.scale.setScalar(Math.max(0.01, EASE.smooth(Math.min(1, win * 1.3))));

    cloud.scale.setScalar(Math.max(0.001, cl)); cloud.visible = cl > 0.02; cloud.position.copy(L(1.04 - 0.05 * between(v, 6.6, 8.6), 0.64, -0.43));
    for (let j = 0; j < 40; j++) {
      const fall = (rand(j, 1) + ph * 10) % 1, onSea = j < 26, z = -0.12 + rand(j, 3) * 0.38, px = 0.3 + ((rand(j, 2) + ph * 2) % 1) * 1.05;
      const y = onSea ? P.yW(z) + 0.006 : lerp(0.7, P.yW(z), fall);
      petals.set(j, o.x + px * u, o.y + y * u, o.z + z * u, pet * (onSea ? 1 : Math.sin(Math.PI * fall)), rand(j, 4) * 3);
    }
    for (let j = 0; j < 70; j++) {
      const fall = (rand(j, 6) + ph * 8) % 1, z = -0.3 + rand(j, 7) * 0.55;
      snow.set(j, o.x + (0.25 + rand(j, 8) * 1.15 + 0.02 * Math.sin(fall * 9 + j)) * u, o.y + lerp(0.85, P.yW(z), fall) * u, o.z + z * u, win * Math.sin(Math.PI * fall), 0);
    }
    const star = between(night, 0.75, 1);
    for (let j = 0; j < 24; j++) stars.set(j, o.x + (0.3 + rand(j, 10) * 1.1) * u, o.y + (0.62 + rand(j, 11) * 0.27) * u, o.z - 0.44 * u, star * (0.6 + 0.8 * rand(j, 12)), 0);
    petals.commit(); snow.commit(); stars.commit();
    petals.visible = pet > 0.02; snow.visible = win > 0.02; stars.visible = star > 0.02;
  } };
}
export const SCENES = { 'q-boat-to-school': make };
