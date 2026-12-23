// 奥さん (someone's) wife (w1179330): 彼の奥さんは医者です. Morning at a house door; the wedding picture of the same two
// hangs by it. The husband (apron, wooden spoon) stands on the step. 0-1.4 his wife, a doctor, comes out, 1.4-2.2 he
// straightens her collar, 2.3-3.3 hands her a lunch box, 3.4-6.8 HOLD: hand on his chest, the other presenting her
// with an open palm; her ring hand on his arm. 6.8-9 she gets on her bicycle and rides off, he waves the spoon.
// 9-10 all runs back (she fades in at the door again, her bicycle returns). Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, fader } from './scene-kit.js';
import { person, armTo, handAt, openHand, ball, still, G } from './q-little-sister-parts.js';
import { house, picture, bicycle, apron, coat, spoon, lunchBox, bag } from './q-his-wife-parts.js';

const LOOP = 10, STEP = 0.055;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const home = house(u); home.position.copy(L(0, 0, 0)); group.add(home);
  const pic = picture(u); pic.position.copy(L(0.74, 0.91, -0.255)); group.add(pic);
  const him = person(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', glasses: true, outfit: 'sweater', top: 0x4f7fa8, bottom: 0x4a4440, shoes: 0x6a4a34 }, 1.04);
  const her = person(u, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'suit', top: 0xfbfbf7, bottom: 0x2e3a55, tie: 0x86c5cf, shoes: 0x5a2a2a }, 1.04);
  him.group.getObjectByName('torso').add(apron(u)); her.group.getObjectByName('torso').add(coat(u));
  group.add(him.group, her.group);
  const sp = spoon(u), box = lunchBox(u), bg = bag(u);
  const ring = still(u, [[G.torus(0.015, 0.0055, Math.PI * 2, 0, 0, 0, 0), 0xffc93c], [ball(0.008, 0, 0.017, 0.003), 0xffffff]], 'ring', { glow: 0.8 });
  const spark = glow(u, { color: 0xfff3c0, w: 0.1, power: 2.4 });
  const palm = openHand(u);
  group.add(sp, box, bg, ring, spark, palm);
  const hers = bicycle(u, 0xc8343c, 'her-bicycle'), his = bicycle(u, 0x3d7a52, 'his-bicycle', true);
  his.position.copy(L(0.29, 0, 0.19)); his.scale.setScalar(0.76); group.add(hers, his);
  const light = glow(u, { color: 0xfff0c0, w: 0.62, h: 1.0, power: 1.7 }); light.position.copy(L(1.04, 0.45, -0.18)); group.add(light);
  const shade = [shadow(u, { w: 0.3 }), shadow(u, { w: 0.4, d: 0.12 })]; group.add(...shade);
  const fadeHer = fader(her.group), fadeBike = fader(hers), fadeBag = fader(bg), fadeBox = fader(box), fadeRing = fader(ring);

  // her way: [time, x, z]
  const WAY = [[0, 1.15, -0.2], [0.3, 1.15, -0.2], [1.35, 0.86, 0.08], [3.1, 0.86, 0.08], [3.6, 0.99, 0.07], [6.6, 0.99, 0.07], [7.3, 1.17, 0.16], [7.7, 1.17, 0.19], [9.1, 1.72, 0.19]];
  const at = (v) => {
    let i = 0; while (i < WAY.length - 2 && v > WAY[i + 1][0]) i++;
    const a = WAY[i], b = WAY[i + 1], k = between(v, a[0], b[0]), e = i === 7 ? k * k : k * k * (3 - 2 * k);
    return { x: lerp(a[1], b[1], e), z: lerp(a[2], b[2], e), dx: b[1] - a[1], dz: b[2] - a[2], moving: Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.02 ? Math.sin(Math.PI * k) : 0, e };
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, {
      collar: [1.35, 0.4], collarOff: [2.05, 0.3], pick: [2.2, 0.35], give: [2.6, 0.4], stow: [3.15, 0.35],
      show: [3.4, 0.55], unshow: [6.5, 0.4], mount: [7.3, 0.4], wave: [7.4, 0.4], unwave: [9.2, 0.6], back: [9.3, 0.6],
    });
    const present = T.show - T.unshow, collar = T.collar - T.collarOff, wave = T.wave - T.unwave;
    him.reset(); him.idle(t, LOOP); her.reset(); her.idle(t + 1.1, LOOP);

    // him: on the step
    him.group.position.copy(L(0.48, STEP, 0.0));
    him.group.rotation.y = lerp(0.4, -0.08, present) + 0.3 * wave;
    him.face('smile', 1); him.blink(bump(v, 2.5, 0.2) + bump(v, 5.3, 0.2));
    const toHer = 1 - present;
    him.look(0.4 * toHer + 0.1 * wave, -0.04, 0.05 * present);
    if (collar > 0) him.lean(0.1 * collar, 0);

    // her
    const P = at(v), m = T.mount;
    const gone = between(v, 8.2, 9.0), back = T.back;
    her.group.position.copy(L(P.x, 0, P.z));
    const walkYaw = Math.atan2(P.dx, P.dz);
    let yaw = lerp(walkYaw, -0.75, inOut(v, 1.05, 0.35, 3.1, 0.25));
    if (v >= 3.1) yaw = lerp(-0.75, -0.16, between(v, 3.1, 3.7));
    if (v >= 6.6) yaw = lerp(-0.16, Math.PI / 2, between(v, 6.6, 6.95));
    her.group.rotation.y = yaw;
    if (v < 7.3) her.legs(v * 1.7, P.moving);
    her.sit(m, 0.22 * u);
    her.face('smile', 1); her.blink(bump(v, 1.9, 0.2) + bump(v, 4.9, 0.2));
    her.look(0.12 * present, v < 3 ? -0.05 : 0, -0.08 * present);
    fadeHer(v < 5 ? between(v, 0.0, 0.45) : 1 - gone);

    // bicycles
    const ride = v > 7.7 && v < 9.2;
    hers.position.copy(L(v < 7.7 || v >= 9.2 ? 1.19 : P.x + 0.02, 0, 0.19));
    for (const w of hers.userData.wheels) w.rotation.z = ride ? -(P.x - 1.17) / 0.11 : 0;
    fadeBike(v > 9.2 ? back : 1 - gone);
    if (m > 0) for (const [side, s] of [['L', 1], ['R', -1]]) armTo(her, side, L(P.x + 0.1, 0.33, P.z - s * 0.04), m);

    // his hands: collar, lunch box, chest and presenting, spoon wave
    const neck = L(0.8, STEP + 0.46, 0.17), boxHome = L(0.69, 0.283, 0.19), handOver = L(0.73, 0.42, 0.2);
    armTo(him, 'R', L(0.3, 0.46, 0.14), 1);
    if (collar > 0) armTo(him, 'L', neck.clone().add(new THREE.Vector3(0, 0.012 * u * Math.sin(v * 16), 0)), collar);
    const reachBox = T.pick - T.stow;
    if (reachBox > 0) armTo(him, 'L', boxHome.clone().lerp(handOver, T.give), reachBox);
    if (present > 0) {
      armTo(him, 'R', L(0.52, 0.49, 0.25), present);
      armTo(him, 'L', L(0.8, 0.31, 0.24), present);
    }
    if (wave > 0) armTo(him, 'R', L(0.24 + 0.04 * Math.sin((v - 7.4) * 9), 0.68, 0.08), wave);

    // her hands: takes the box, ring hand on his arm
    const take = inOut(v, 2.5, 0.4, 3.15, 0.3);
    if (take > 0) armTo(her, 'R', handOver.clone().add(new THREE.Vector3(0.05 * u, 0, 0)), take);
    if (present > 0) armTo(her, 'R', L(0.7, 0.45, 0.22), present);

    // the presenting hand: open, palm up and toward us
    palm.set(handAt(him, 'L').add(new THREE.Vector3(0.02 * u, 0, 0.035 * u)), [1, -0.25, 0.2], [0.15, 0.7, 0.7], between(present, 0.4, 0.9), 1.3);

    // held things
    const hh = handAt(him, 'R');
    // the spoon waits in the apron pocket while both his hands are wanted
    const away = inOut(v, 3.3, 0.35, 6.7, 0.35);
    sp.position.copy(hh).add(new THREE.Vector3(0, -0.02 * u, 0.04 * u)).lerp(L(0.45, 0.3, 0.13), away);
    sp.rotation.z = lerp(lerp(0.25, -0.35, away), 0.3 * Math.sin((v - 7.4) * 9), wave);
    const hl = handAt(her, 'L');
    bg.position.copy(hl).add(new THREE.Vector3(0, -0.005 * u, 0.025 * u));
    fadeBag(v > 7.2 ? 0 : between(v, 0.0, 0.45)); if (v > 7.2) bg.position.copy(hers.position).add(new THREE.Vector3(0.15 * u, 0.28 * u, 0));
    const inHis = handAt(him, 'L').add(new THREE.Vector3(0, 0.02 * u, 0.04 * u)), inHers = handAt(her, 'R').add(new THREE.Vector3(0, 0.02 * u, 0.04 * u));
    const got = between(v, 2.55, 2.75), pass = between(v, 2.95, 3.1);
    box.position.copy(boxHome).lerp(inHis, got).lerp(inHers, pass).lerp(bg.position.clone().add(new THREE.Vector3(0, -0.04 * u, 0)), T.stow);
    if (v > 9) box.position.copy(boxHome);
    fadeBox(v > 9 ? back : 1 - between(v, 3.3, 3.5));

    ring.position.copy(handAt(her, 'R')).add(new THREE.Vector3(-0.005 * u, 0.012 * u, 0.045 * u));
    fadeRing(v < 5 ? between(v, 0.0, 0.45) : 1 - gone);
    spark.position.copy(ring.position).add(new THREE.Vector3(0, 0.022 * u, 0.02 * u));
    spark.set(present * (0.35 + 0.45 * bump(v, 4.3, 0.9) + 0.45 * bump(v, 5.6, 0.9)));

    light.set(0.75 * present, A.v / LOOP);
    shade[0].position.copy(L(P.x, 0.006, P.z)); shade[0].set((v < 5 ? between(v, 0, 0.45) : 1 - gone) * (1 - m));
    shade[1].position.copy(hers.position).add(new THREE.Vector3(0, 0.008 * u, 0)); shade[1].set(v > 9.2 ? back : 1 - gone);
  } };
}
export const SCENES = { 'q-his-wife': make };
