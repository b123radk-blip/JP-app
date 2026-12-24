// 別れる to part; to part from (w1606590): a wet station platform at night. A young woman in a beret at the open window of
// a green carriage holds hands with her friend under an umbrella. Loop 10 s: 0-1.4 hands held, the guard lifts his green
// lamp; 1.4-3.8 the train rolls, the friend walks along, the arms stretch; 3.8 only the fingers touch and part; 3.8-6.0
// the widening gap, both arms still out (the long beat); 6.0-8.2 the carriage goes away, both wave; 8.2-9.0 the friend
// alone, arm raised; 9.0-10 soft fade back to the start.
import * as THREE from 'three';
import { acts, lerp, bump, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, fader, shadow } from './scene-kit.js';
import { ground, platform, fixtures, lamps, carriage, umbrella, beret, coat, guard } from './q-night-train-goodbye-parts.js';
const LOOP = 10, UP = new THREE.Vector3(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'station'; set.position.copy(L(0, 0, 0)); group.add(set);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const floor = platform(u); set.add(floor.mesh, fixtures(u), lamps(u));

  const train = new THREE.Group(); train.name = 'train'; set.add(train);
  const car = carriage(u); train.add(car.group);
  const s = 0.93 * u;                                       // the people's own unit
  const her = toy(s, { age: 'adult', hair: 'long', hairColor: 'chestnut', outfit: 'suit', top: 0x9a5a34, bottom: 0x5a3824, trim: 0xf0e2c8, tie: 0xf0e2c8 });
  her.group.add(beret(s, her)); her.head.add(her.group.getObjectByName('beret'));
  train.add(her.group);
  const friend = toy(s, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x9aa0ac, bottom: 0x3a3f4c, trim: 0xdfe2e8, tie: 0x6a7080, shoes: 0x1c1c22 });
  friend.group.add(coat(s, 0x9aa0ac)); set.add(friend.group);
  const brolly = umbrella(u); set.add(brolly.group);
  const under = shadow(u, { w: 0.3, d: 0.14 }); set.add(under);
  const man = guard(u); man.group.scale.setScalar(0.9); man.group.position.copy(P(1.34, ground(0.02), 0.02)); man.group.rotation.y = -0.35; set.add(man.group);

  const tail = new THREE.Group(); tail.name = 'tail-light'; set.add(tail);
  const red = new THREE.Mesh(new THREE.SphereGeometry(0.026 * u, 20, 14), new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true })); red.name = 'tail-bulb';
  const redGlow = glow(u, { color: 0xff2a18, w: 0.22 }); tail.add(red, redGlow);

  const R = 110, rain = many([[G.capsule(0.0016 * u, 0.04 * u), 0x9fb8d8]], R, 0.8); rain.userData.flies = true; set.add(rain);
  const trainFade = fader(car.group), herFade = fader(her.group), friendFade = fader(friend.group), brollyFade = fader(brolly.group);

  const VP = [1.36, 0.74, -0.32];
  const toLocal = (p, who) => p.sub(who.position).applyAxisAngle(UP, -who.rotation.y);
  const inSet = (v, who) => v.applyAxisAngle(UP, who.rotation.y).add(who.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const fresh = v >= 9.45;                                 // after the fade everything is at the start again
    const w = fresh ? 0 : v;
    const roll = between(w, 1.4, 3.8);
    const d = 0.35 * roll * roll * (1.6 - 0.6 * roll) + 0.14 * between(w, 3.8, 6.0) + 0.08 * EASE.in(between(w, 6.0, 8.2));
    const far = EASE.smooth(between(w, 5.9, 8.3));
    const sc = lerp(1 - 0.05 * between(w, 3.8, 5.9), 0.2, far);
    train.scale.setScalar(sc);
    train.position.set((VP[0] * (1 - sc) + d * sc) * u, VP[1] * (1 - sc) * u, VP[2] * (1 - sc) * u);
    const walk = between(w, 1.7, 3.9), fx = 0.39 + 0.12 * EASE.smooth(walk) + 0.03 * EASE.smooth(between(w, 6.2, 7.4));
    const trainK = w > 8.6 ? 0 : 1 - between(w, 7.7, 8.4), appear = between(v, 9.45, 10), inK = fresh ? appear : v > 9.3 ? 0 : trainK;
    const friendK = fresh ? appear : 1 - between(v, 9.0, 9.45);

    her.reset(); her.idle(t, LOOP); friend.reset(); friend.idle(t, LOOP);
    her.group.position.copy(P(0.81, 0.205, -0.24)); her.group.rotation.y = -0.3;
    friend.group.position.copy(P(fx, ground(0.055), 0.055)); friend.group.rotation.y = 0.42;
    friend.legs(walk * 2 + between(w, 6.2, 7.4), Math.min(1, walk * 5, (1 - walk) * 4) * 0.9);
    const wave = EASE.smooth(between(w, 6.1, 6.9)), sway = Math.sin(w * Math.PI * 2 * 1.3);
    her.lean(0.46 + 0.02 * wave, -0.25 - 0.04 * wave);
    friend.lean(0.06 * bump(w, 2.4, 2.4), 0.07 * (1 - wave) * between(w, 2.4, 3.6));
    her.face('smile', 0.6); friend.face('smile', 0.35);
    her.look(-0.42, -0.08, -0.05); friend.look(0.4, 0.08 + 0.05 * wave, 0);
    her.blink(bump(v, 0.9, 0.18) + bump(v, 5.2, 0.18)); friend.blink(bump(v, 2.3, 0.18) + bump(v, 7.7, 0.18));

    // the two hands reach for the point between the shoulders: together while near, stretched and apart when far
    const toTrain = (p) => p.multiplyScalar(sc).add(train.position);
    const Sh = toTrain(inSet(P(-0.09, 0.47, 0.07), her.group)), Sf = inSet(P(0.09, 0.47, 0.03), friend.group);
    const mid = Sh.clone().add(Sf).multiplyScalar(0.5); mid.y -= 0.01 * u; mid.z = -0.02 * u;
    const hTarget = toLocal(mid.clone().sub(train.position).divideScalar(sc), her.group); hTarget.z += 0.04 * u;
    hTarget.lerp(P(-0.25 - 0.035 * sway, 0.68 + 0.04 * sway, 0.14), wave);
    her.arm('R', hTarget, 1);
    her.arm('L', P(0.1, 0.36, 0.14), 1);
    const fTarget = toLocal(mid.clone(), friend.group);
    fTarget.lerp(P(0.25 + 0.014 * sway, 0.8 + 0.012 * sway, 0.05), wave);
    friend.arm('L', fTarget, 1);
    friend.arm('R', P(-0.13, 0.43, 0.11), 1);

    const hand = inSet(friend.handPos('R'), friend.group);
    const top = P(fx - 0.075, friend.group.position.y / u + 0.96, 0.06);
    brolly.group.position.copy(top); brolly.group.rotation.z = 0.13;
    const rod = hand.clone().sub(top).applyAxisAngle(new THREE.Vector3(0, 0, 1), -0.13);
    brolly.stick.quaternion.setFromUnitVectors(UP, rod.clone().normalize()); brolly.stick.scale.y = (rod.length() + 0.03 * u) / u;
    brolly.stick.geometry.boundingSphere = null;
    under.position.set(fx * u, (friend.group.position.y / u + 0.006) * u, 0.09 * u); under.rotation.x = 0.33; under.set(friendK);

    herFade(inK); trainFade(inK); friendFade(friendK); brollyFade(friendK);
    car.inside.material.uniforms.op.value = inK; car.spill.set(0.16 * inK);

    // the guard lifts his lamp, then lowers it
    const lift = EASE.smooth(between(v, 0.4, 1.2)) * (1 - EASE.smooth(between(v, 2.8, 3.8)));
    man.arm.rotation.z = -1.5 * lift; man.lamp.rotation.z = 1.5 * lift; man.halo.set(0.45 + 0.4 * lift);

    // the red tail light stays visible when the carriage has faded, and goes round the bend
    const bend = EASE.smooth(between(w, 8.0, 9.0));
    const tp = toTrain(P(0.515, 0.45, -0.135));
    const gone = between(v, 9.0, 9.45);                     // unseen, it goes back to its place
    const end = new THREE.Vector3(tp.x + 0.07 * bend * u, tp.y, tp.z), home = P(0.515, 0.45, -0.135);
    tail.position.copy(fresh ? home : end.lerp(home, gone)); tail.scale.setScalar(fresh ? 1 : lerp(Math.max(0.6, sc) * (1 - 0.6 * bend), 1, gone));
    const tk = fresh ? appear : v > 9.0 ? 0 : 1 - between(v, 8.75, 9.0);
    red.material.opacity = tk; red.visible = tk > 0.01; redGlow.set(0.8 * tk);

    floor.uni.ph.value = v / LOOP; floor.uni.win.value = (0.84 + d) * sc + VP[0] * (1 - sc); floor.uni.wk.value = inK * sc;
    for (let i = 0; i < R; i++) {
      const k = (rand(i, 1) + (v / LOOP) * (9 + (i % 4))) % 1, z = -0.05 + rand(i, 3) * 0.34, y = lerp(1.18, ground(z), k);
      rain.set(i, (0.18 + rand(i, 2) * 1.22 - 0.05 * k) * u, y * u, z * u, Math.min(1, k * 8, (1 - k) * 12), -0.06);
    }
    rain.commit();
  } };
}
export const SCENES = { 'q-night-train-goodbye': make };
