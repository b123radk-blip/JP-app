// 止める to stop (w1310670): a dog keeps goal. The player runs up and kicks, the ball flies with a bright trail to the
// top corner, the dog dives, and between its two gloves the ball is dead still before the line. Loop 10 s: run-up
// 0.4-1.5, flight 1.5-2.5 (slowing), dive 1.75-2.5, HELD 2.5-5.6, the dog lands 5.6-6.4 and puts a paw on the ball,
// the player droops, the dog carries the ball back to the spot 7.4-8.9, wags, and both go to their places 9.1-10.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy, toyDog } from './toy-people.js';
import { pitch, goal, football, glove, band, legs, ground, R } from './q-dog-goalie-parts.js';

const LOOP = 10, SPOT = [0.52, ground(0.2) + R, 0.2], CATCH = [1.31, 0.66, 0.14], LAND = [1.2, ground(0.14) + R, 0.14];
const STAND = [0.99, ground(-0.08), -0.08], AIR = [1.0, 0.45, 0.0], DOWN = [0.99, ground(-0.02), -0.02], AT_SPOT = [0.76, ground(0.12), 0.12];
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const s01 = (v, a, b) => EASE.smooth(between(v, a, b));

function along(k) {                                              // the way of the kick, k 0..1 along it
  const p = mix(SPOT, CATCH, k); p[1] += 0.21 * Math.sin(Math.PI * k);
  return p;
}
const eased = (x) => 1 - (1 - x) ** 2.2;                         // fast off the boot, then slower and slower
function ballAt(v) {
  if (v < 1.5) return SPOT;
  if (v < 2.5) return along(eased(between(v, 1.5, 2.5)));
  if (v < 5.6) return [CATCH[0], CATCH[1] + 0.006 * Math.sin((v - 2.5) * 2) * bump(v, 2.5, 3.1) + 0.012 * wobble(v, 2.5, 0.35, 7), CATCH[2]];
  const carried = [AT_SPOT[0] - 0.14, AT_SPOT[1] + 0.2, 0.22];
  if (v < 7.45) return mix(CATCH, LAND, s01(v, 5.6, 6.35));
  if (v < 8.6) { const w = s01(v, 7.9, 8.6), from = [DOWN[0] - 0.1, DOWN[1] + 0.21, 0.17]; return v < 7.9 ? mix(LAND, from, s01(v, 7.45, 7.9)) : mix(from, carried, w); }
  return mix(carried, SPOT, s01(v, 8.6, 9.0));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o) => { o.position.copy(L(0, 0, 0)); group.add(o); return o; };
  put(pitch(u)); put(goal(u));
  const orange = football(u); group.add(orange);

  const du = u * 1.3, dog = toyDog(du, { collar: 0x2a62c9 }), holder = new THREE.Group(); holder.name = 'dive';
  holder.add(dog.group); group.add(holder);
  dog.group.getObjectByName('dog-legs').visible = false;
  dog.head.add(band(du));
  const limbs = legs(u); group.add(limbs.group);
  const gloves = [glove(u), glove(u)]; group.add(...gloves);

  const man = toy(u * 0.8, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'tee', top: 0xd92b32, bottom: 0xf4f4f0, shorts: true, shoes: 0x23252c });
  group.add(man.group);
  const trail = many([[G.sphere(R * u), 0xfff3a8]], 16, 0.9); trail.userData.flies = true; group.add(trail);
  const dust = many([[G.sphere(0.022 * u), 0xf3e6c8]], 14, 0.6); dust.userData.flies = true; group.add(dust);

  const V = () => new THREE.Vector3(), P = (a) => L(a[0], a[1], a[2]).clone();
  const Z = new THREE.Vector3(0, 0, 1), X = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion();
  const onDog = (x, y, z) => V().set(x * du, y * du, z * du).applyMatrix4(dog.group.matrix).applyMatrix4(holder.matrix);

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const dive = s01(v, 1.75, 2.5), fall = s01(v, 5.6, 6.35), air = dive * (1 - fall);
    const go = s01(v, 7.9, 8.6), home = s01(v, 9.15, 9.9);

    // the ball and its trail
    const bp = ballAt(v), at = P(bp);
    orange.position.copy(at); orange.rotation.set(0.4 + 2 * Math.PI * s01(v, 1.5, 2.6), 0.3, -4 * Math.PI * s01(v, 1.5, 2.6));
    const shown = between(v, 1.5, 1.55) * (1 - s01(v, 5.4, 5.9));
    for (let i = 0; i < 16; i++) {
      const x = eased(between(v, 1.5, 2.5)) - 0.1 - i * 0.057, p = P(along(Math.max(0, x)));
      trail.set(i, p.x, p.y, p.z - lerp(0.02, 0.19, s01(v, 1.95, 2.5)) * u, x > 0 ? shown * lerp(0.72, 0.46, s01(v, 2.6, 3.2)) * (1 - i / 17) : 0.001, 0);
    }
    trail.commit();
    const puff = between(v, 2.45, 3.5);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + rand(i, 1), d = (0.08 + 0.09 * EASE.out(puff) * (0.6 + rand(i, 2))) * u, c = P(CATCH);
      dust.set(i, c.x + Math.cos(a) * d, c.y + Math.sin(a) * d, c.z - 0.03 * u, puff > 0 && puff < 1 ? Math.max(0.001, Math.sin(Math.PI * Math.min(1, puff * 1.2)) * (0.5 + rand(i, 3))) : 0.001, 0);
    }
    dust.commit();

    // the dog: keeper's crouch, the dive, back down, walking the ball over
    let base = mix(mix(STAND, DOWN, s01(v, 5.6, 6.3)), AT_SPOT, go); base = mix(base, STAND, home);
    const walking = bump(v, 7.9, 0.7) + bump(v, 9.15, 0.75), step = v * 2.6;
    const ready = bump(v, 0.8, 0.9);
    const centre = mix([base[0], base[1] + 0.21 - 0.03 * ready + 0.012 * Math.abs(Math.sin(step * Math.PI * 2)) * walking, base[2]], AIR, air);
    centre[1] += 0.06 * Math.sin(Math.PI * dive) * (1 - fall);
    dog.reset(); dog.idle(time, LOOP);
    dog.sit(lerp(0.75, 0.1, air));
    dog.group.position.set(0, -0.17 * du, -0.01 * du); dog.group.rotation.y = lerp(-0.35, -0.15, air) - 0.55 * (go - home);
    holder.position.copy(P(centre)); holder.rotation.z = -1.08 * air;
    dog.group.updateMatrix(); holder.updateMatrix();
    dog.look(0.25 * between(v, 1.5, 2) * (1 - air) * (1 - go), 0.1 * air, 0); dog.head.rotation.z = 0.75 * air;
    dog.face(v > 8.85 && v < 9.8 ? 'happy' : 'neutral', 1);
    dog.wag(v * 3, inOut(v, 8.85, 0.2, 9.6, 0.3)); dog.blink(bump(v, 0.6, 0.18) + bump(v, 4.6, 0.18) + bump(v, 7, 0.18));

    // hind legs: planted apart, or trailing behind the leap
    for (const [i, s] of [[2, -1], [3, 1]]) {
      const hip = onDog(s * 0.055, 0.085, -0.055);
      const lift = 0.04 * Math.max(0, s * Math.sin(step * Math.PI * 2)) * walking;
      const stand = P([base[0] + s * 0.11, base[1] + 0.035 + lift, base[2] + 0.06]);
      const flying = P([centre[0] - 0.24 - 0.02 * s, centre[1] - 0.14 + 0.05 * s, centre[2] - 0.02]);
      limbs.set(i, hip, stand.lerp(flying, air), 0.05);
    }
    // the front legs and gloves: ready, both sides of the ball, a paw on it, carrying it
    const ballOff = (dx, dy, dz) => P([bp[0] + dx, bp[1] + dy, bp[2] + dz]);
    const paw = s01(v, 5.75, 6.4) * (1 - s01(v, 7.4, 7.75)), carry = s01(v, 7.45, 7.85) * (1 - s01(v, 9.0, 9.35));
    const catching = s01(v, 1.95, 2.45) * (1 - s01(v, 5.75, 6.4));
    for (const [i, s] of [[0, -1], [1, 1]]) {
      const g = gloves[i], sh = onDog(s * 0.06, 0.15, 0.09);
      const rest = P([base[0] + s * 0.19, base[1] + 0.2 - 0.03 * ready, base[2] + 0.17]);
      // in the air one glove above the ball and one below it, palms to the ball
      const open = lerp(1.25, 1, catching), aim = mix([centre[0] + 0.24, centre[1] + 0.18, centre[2] + 0.06], bp, catching);
      const lead = P([aim[0] + s * 0.052 * open, aim[1] - s * (R + 0.034) * open, aim[2] + 0.02]);
      const pos = rest.lerp(lead, air);
      const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.25, s * 0.25, 0));
      const fingers = V().set(0.83, 0.55, 0).normalize(), back = V().set(-0.4 * s, 0.62 * s, 0.68).normalize();
      back.addScaledVector(fingers, -back.dot(fingers)).normalize();
      q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(back, fingers), back, fingers)); tilt.slerp(q, air);
      if (paw > 0) { if (s > 0) { pos.lerp(ballOff(0, R + 0.022, 0.03), paw); tilt.slerp(q.setFromAxisAngle(X, 0.3), paw); } }
      if (carry > 0) { pos.lerp(ballOff(s * (R + 0.022), -0.005, 0), carry); tilt.slerp(q.setFromAxisAngle(Z, s * Math.PI / 2), carry); }
      g.position.copy(pos); g.quaternion.copy(tilt);
      limbs.set(i, sh, pos, 0.044);
    }
    limbs.commit();

    // the player
    man.reset(); man.idle(time + 1, LOOP);
    const run = s01(v, 0.5, 1.45), back = s01(v, 9.1, 9.9), k = run - back;
    const mx = lerp(0.23, 0.38, k), mz = lerp(0.31, 0.24, k);
    man.group.position.copy(L(mx, ground(mz), mz)); man.group.rotation.y = 1.05;
    const kick = inOut(v, 1.3, 0.2, 1.75, 0.3);
    if (kick > 0.01) man.legs(0.1, kick); else man.legs(v * 2.2, bump(v, 0.45, 0.95) + bump(v, 9.1, 0.8));
    const windup = inOut(v, 1.0, 0.3, 1.8, 0.4), sorry = inOut(v, 3.0, 0.6, 8.6, 0.6);
    man.lean(-0.18 * kick + 0.45 * sorry, 0);
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      if (windup > 0.01) man.arm(side, [s * 0.22 * u, 0.33 * u, -0.03 * u * s], windup);
      if (sorry > 0.01) man.arm(side, [s * 0.075 * u, 0.2 * u, 0.12 * u], sorry);
    }
    man.face(sorry > 0.4 ? 'thinking' : 'neutral', 1); man.look(0, -0.3 * sorry - 0.2 * inOut(v, 0.3, 0.3, 1.4, 0.3), 0); man.blink(bump(v, 3.6, 0.2));
  } };
}
export const SCENES = { 'q-dog-goalie': make };
