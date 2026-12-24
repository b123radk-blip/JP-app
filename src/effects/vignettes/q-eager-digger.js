// 熱心 zealous (w1467910): in a neat front garden with four holes already, a muddy dog digs the fifth. 10 s: paws going
// like a machine and earth arcing behind it; 1.2 a butterfly lands on its nose (unnoticed); 2.6 the gardener holds out a
// bone, one sniff and on it goes; 4.3 rain, it digs on; 3.6-7 the key picture; 7 the gardener sets a potted tree in
// the finished hole (it fits), the dog looks at it, very satisfied; 9 the tree is lifted and the dog is at it again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy, toyDog } from './toy-people.js';
import { fader } from './scene-kit.js';
import { gy, lawn, garden, hole, heap, earth, dogLegs, mud, bone, wateringCan, sapling, butterfly, cloud } from './q-eager-digger-parts.js';

const LOOP = 10, S = 1.45, N = 46, FLY = 0.75;
const HOLE = [0.76, 0.15];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(lawn(u), 0, 0, 0); add(garden(u), 0, gy(-0.4), -0.4);
  const done = [];
  for (const [x, z, hx, hz] of [[0.37, 0.21, 0.23, 0.2], [0.65, 0.23, 0.52, 0.22], [1.02, 0.21, 1.15, 0.2], [1.3, -0.22, 1.42, -0.17]]) { hole(u, done, x, z, 0.75); heap(u, done, hx, hz, 0.95); }
  hole(u, done, HOLE[0], HOLE[1], 1.1); heap(u, done, 0.24, 0.0, 1.2);
  add(earth(u, done, 'holes-heaps'), 0, 0, 0);

  const dog = toyDog(u, { coat: 0xd9872f }); group.add(dog.group);
  dog.group.scale.setScalar(S); dog.group.rotation.order = 'YXZ';
  dog.group.getObjectByName('dog-legs').visible = false;
  const legs = dogLegs(u, 0xd9872f, 0x74492a); dog.group.add(...legs.meshes);
  dog.head.add(mud(u));
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0x3d78b8, bottom: 0x5a6a48, shoes: 0x4a2e22, mustache: true });
  group.add(man.group);
  const hat = new THREE.Group(); hat.position.y = man.dims.headY; man.head.add(hat);
  { const R = 0.128, list = [[G.lathe([[0, R * 1.5], [R * 0.6, R * 1.46], [R * 0.88, R * 1.2], [R * 0.98, R * 0.72], [R * 1.75, R * 0.62], [R * 1.78, R * 0.69], [R * 1.0, R * 0.8]].map(([r, y]) => [r * u, y * u]), 0, 0, 0), null]];
    const straw = new THREE.MeshStandardMaterial({ color: 0xe8c46a, emissive: 0xe8c46a, emissiveIntensity: 0.2, roughness: 0.9, side: THREE.DoubleSide });
    const band = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.96 * u, R * 1.0 * u, R * 0.17 * u, 32, 1, true).translate(0, R * 0.86 * u, 0), new THREE.MeshStandardMaterial({ color: 0x8a2f2a, side: THREE.DoubleSide }));
    hat.add(new THREE.Mesh(list[0][0], straw), band); hat.rotation.x = -0.14; }
  const treat = bone(u); treat.scale.setScalar(1.3); man.group.add(treat);
  add(wateringCan(u), 1.34, gy(-0.08), -0.08);
  const tree = sapling(u); group.add(tree);
  const fly = butterfly(u); fly.g.scale.setScalar(0.85); group.add(fly.g);
  const clods = many([[new THREE.SphereGeometry(0.017 * u, 8, 6), 0x7a4c2a]], N, 0.35); clods.userData.flies = true; group.add(clods);
  const rain = many([[new THREE.CapsuleGeometry(0.0035 * u, 0.04 * u, 2, 6), 0xd8ecff]], 44, 0.9); rain.userData.flies = true; group.add(rain);
  const sky = cloud(u), skyFade = fader(sky); add(sky, 0.66, 1.03, -0.15);

  const digAt = (v) => { const w = ((v % LOOP) + LOOP) % LOOP; return (1 - between(w, 6.95, 7.25) + between(w, 9.45, 9.8)) * (1 - 0.92 * inOut(w, 3.5, 0.2, 4.0, 0.2)); };
  const V = new THREE.Vector3(), W = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { offer: [2.8, 0.6], away: [6.6, 0.5], go: [6.9, 0.55], down: [7.45, 0.45], home: [8.55, 0.3], lift: [8.85, 0.45], ret: [9.25, 0.6], back: [7.0, 0.55], fwd: [9.1, 0.6] });
    const dig = digAt(v), sniff = inOut(v, 3.5, 0.2, 4.0, 0.2), proud = inOut(v, 7.85, 0.35, 8.9, 0.3);
    dog.reset(); man.reset(); man.idle(t, LOOP);

    // the dog: nose down over the hole, hips up
    const away = T.back - T.fwd, x = lerp(0.5, 0.4, away), z = lerp(0.04, 0.02, away);
    dog.group.position.copy(L(x, gy(z) + 0.004 * dig * Math.abs(Math.sin(v * Math.PI * 5)), z));
    dog.group.rotation.set(0.26 * dig, 1.13, 0);
    dog.wag(v * 3.5, 1);
    dog.look(lerp(-0.35, 0.05, sniff), -0.5 * dig + 0.25 * sniff * (1 + Math.sin(v * 30) * 0.4) + 0.1 * proud, 0.14 * proud);
    dog.face(proud > 0.4 ? 'happy' : 'neutral', 1);
    const step = inOut(v, 7.0, 0.15, 7.5, 0.15) + inOut(v, 9.1, 0.15, 9.6, 0.15);
    for (let i = 0; i < 4; i++) {
      const front = i < 2, sx = i % 2 ? -1 : 1, ph = v * 4 + (i % 2) * 0.5;
      const c = Math.cos(ph * Math.PI * 2), s = Math.sin(ph * Math.PI * 2), trot = v * 3 + (i === 0 || i === 3 ? 0 : 0.5);
      const hip = front ? [sx * 0.05, 0.13, 0.055] : [sx * 0.058, 0.13, -0.075];
      const rest = front ? [sx * 0.056, 0.024, 0.07] : [sx * 0.07, 0.024 + 0.014 * dig, -0.085];
      if (front) { rest[1] = lerp(rest[1], 0.066 + 0.05 * s, dig); rest[2] = lerp(rest[2], 0.155 + 0.052 * c, dig); }
      rest[1] += step * 0.03 * Math.max(0, Math.sin(trot * Math.PI * 2)); rest[2] += step * 0.03 * Math.cos(trot * Math.PI * 2);
      legs.set(i, hip, rest);
    }

    // earth: born at the paws while it digs, over its back onto the heap
    for (let i = 0; i < N; i++) {
      const f = (((v / FLY + i / N) % 1) + 1) % 1, on = digAt(v - f * FLY) > 0.5, side = rand(i, 1) - 0.5;
      const px = lerp(HOLE[0], 0.25 + side * 0.12, f), pz = lerp(HOLE[1] - 0.03, 0.02 + side * 0.08, f), py = lerp(gy(HOLE[1]), 0.05, f) + (0.54 + 0.14 * rand(i, 2)) * 4 * f * (1 - f);
      V.copy(L(px, py, pz)); clods.set(i, V.x, V.y, V.z, on ? (0.6 + 0.7 * rand(i, 3)) * Math.min(1, f * 8) : 0, 0);
    }
    clods.commit();

    // rain for a moment, out of a passing cloud
    const wet = inOut(v, 4.4, 0.5, 5.8, 0.5);
    skyFade(wet); sky.position.copy(L(0.56 + 0.1 * between(v, 4.1, 6.1), 1.02, -0.15));
    for (let i = 0; i < 44; i++) {
      const f = (((v * 1.5 + rand(i, 4)) % 1) + 1) % 1;
      V.copy(L(0.3 + ((i * 0.7549) % 1) * 0.85, lerp(0.98, 0.02, f), -0.25 + ((i * 0.5698) % 1) * 0.4)); rain.set(i, V.x, V.y, V.z, wet * Math.min(1, 6 * f, 6 * (1 - f)), 0.08);
    }
    rain.commit();

    // the gardener: bone out, then the tree into the hole, then it comes back
    const offer = T.offer - T.away, carry = T.go - T.ret;
    const mx = lerp(1.18, 1.02, carry), mz = lerp(-0.02, 0.1, carry);
    man.group.position.copy(L(mx, gy(mz), mz)); man.group.rotation.y = -1.12;
    const walking = inOut(v, 6.9, 0.15, 7.3, 0.15) + inOut(v, 9.25, 0.15, 9.7, 0.15);
    if (walking > 0) man.legs(v * 1.7, Math.min(1, walking) * 0.8);
    const stoop = inOut(v, 7.35, 0.45, 8.0, 0.45) + inOut(v, 8.65, 0.3, 9.15, 0.3);
    man.lean(0.1 * offer + 0.46 * stoop, 0); man.hop(-0.035 * u * stoop);
    man.face('neutral', 1); man.look(0.1, -0.3 + 0.28 * stoop + 0.15 * proud, 0.06 * inOut(v, 3.8, 0.4, 5.0, 0.4)); man.blink(bump(v, 3.7, 0.25));

    // the tree: beside him, carried to the hole, set in, lifted out again
    const set = T.down - T.lift;
    a.copy(L(1.36, gy(0.17), 0.17)); b.copy(L(HOLE[0], gy(HOLE[1]) - 0.04, HOLE[1]));
    tree.position.lerpVectors(a, b, carry); tree.position.y += 0.12 * u * carry * (1 - set);
    const hold = inOut(v, 6.6, 0.35, 8.0, 0.35) + inOut(v, 8.6, 0.3, 9.8, 0.2);
    group.updateWorldMatrix(true, false); man.group.updateWorldMatrix(false, false);
    V.copy(tree.position); V.y += 0.2 * u; group.localToWorld(V); man.group.worldToLocal(V);
    if (hold > 0.01) man.arm('R', V, Math.min(1, hold));
    man.arm('L', [0.1 * u, lerp(0.43, 0.44, offer) * u, lerp(0.13, 0.27, offer) * u], 1);
    man.handPos('L', treat.position); treat.position.z += 0.035 * u; treat.rotation.set(0, lerp(-0.5, -Math.PI / 2 + 0.12, offer), lerp(0.5, -0.16 + 0.05 * Math.sin(v * 7) * (1 - sniff), offer));

    // the butterfly: down onto the nose, sits, leaves
    const on = between(v, 0.7, 1.4), off = between(v, 2.6, 3.4);
    dog.head.updateWorldMatrix(true, false);
    W.set(0, 0.092 * u, 0.158 * u); dog.head.localToWorld(W); group.worldToLocal(W);
    a.copy(L(1.25, 0.9, 0.2)); b.copy(L(0.3, 1.0, 0.2));
    fly.g.visible = v > 0.7 && v < 3.4;
    fly.g.position.lerpVectors(a, W, on * on * (3 - 2 * on)).lerp(b, off * off);
    fly.g.position.y += 0.06 * u * (Math.sin(on * Math.PI * 3) * (1 - on) + Math.sin(off * Math.PI * 2) * 0.6);
    const flying = on < 1 || off > 0;
    fly.flap(flying ? 0.2 + 0.9 * Math.abs(Math.sin(v * 13)) : 0.35 + 0.3 * Math.sin(v * 3));
  } };
}
export const SCENES = { 'q-eager-digger': make };
