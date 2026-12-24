// アナウンサー announcer; presenter (w1017330): a television announcer reports from a sea wall in a gale, calmly, to the
// camera. 0-1.6 s upright, speaking. 1.6-2.3 s a gust. 2.3-3.2 s her feet leave the ground, she catches the lamp post.
// 3.2-6.6 s she lies flat in the air and goes on speaking. 6.6-7.5 s lands. 7.5-8.2 s smooths her hair. 8.3-9.3 s bows.
// Loop 9.5 s.
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { mist } from './scene-kit.js';
import { toy, HAIR_COLORS } from './toy-people.js';
import { quay, wave, lampPost, bollard, palm, camera, mic, bow, streamer, rope } from './q-announcer-in-storm-parts.js';

const LOOP = 9.5, TAU = Math.PI * 2, S = 0.84, SC = 0.74;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  at(quay(u), 0, 0, 0);
  const seas = [at(wave(u, { h: 0.37, color: 0x35584f, amp: 0.035, speed: 2 }), 0.82, 0, -0.36), at(wave(u, { h: 0.27, color: 0x4f8272, amp: 0.04, k: 1.33, speed: 3 }), 0.82, 0, -0.28)];
  const clouds = [[0.62, 0.95, 0x3a4650, 1], [1.05, 0.82, 0x59666c, 2], [0.85, 1.08, 0x2e3840, 3]].map(([x, y, c, s]) => at(mist(u, { color: c, w: 0.9, h: 0.28, seed: s }), x, y, -0.42));
  const spray = [0.62, 1.02, 1.28].map((x, i) => at(mist(u, { color: 0xe8f4f4, w: 0.34, h: 0.4, seed: i + 5 }), x, 0.34, -0.25));
  at(lampPost(u), 0.69, 0, -0.07);
  const tree = at(palm(u), 1.27, 0.02, -0.16);

  const her = toy(u, { age: 'adult', hair: 'bob', hairColor: 'chestnut', outfit: 'sweater', top: 0xffc412, bottom: 0x2b3a5c, shoes: 0x2a3038 });
  group.add(her.group);
  const D = her.dims;
  const tie = bow(u); tie.position.set(0, D.neck - 0.028 * u, 0.098 * u); her.group.add(tie);
  her.group.updateMatrixWorld(true); her.group.getObjectByName('torso').attach(tie);
  her.group.scale.setScalar(S);
  const voice = mic(u); her.group.add(voice);
  const earpiece = new THREE.Mesh(new THREE.TorusGeometry(0.02 * u, 0.006 * u, 8, 20), new THREE.MeshStandardMaterial({ color: 0x14161a, roughness: 0.4 })); earpiece.name = 'ear-piece';
  earpiece.position.set(D.headR * 0.98, D.headY - 0.025 * u, D.headR * 0.28); earpiece.rotation.y = 1.25; her.head.add(earpiece);
  const hair = streamer(u, HAIR_COLORS.chestnut); group.add(hair);

  const him = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x2e5270, bottom: 0x2a2c30, cap: 0x1c2228 });
  at(him.group, 0.3, 0.0, 0.18); him.group.scale.setScalar(SC); him.group.rotation.y = 2.25;
  const cam = camera(u); him.group.add(cam);
  at(bollard(u), 0.15, 0, 0.1);
  at(rope(u, [[0.16, 0.1, 0.1], [0.21, 0.14, 0.14], [0.29, 0.215, 0.19], [0.32, 0.22, 0.23], [0.345, 0.215, 0.18], [0.3, 0.21, 0.13]]), 0, 0, 0);

  const DN = 120, drops = many([[new THREE.SphereGeometry(0.011 * u, 6, 4), 0xf0fafa]], DN, 0.8);
  const WN = 24, streak = many([[new THREE.SphereGeometry(0.5, 8, 4).scale(0.11 * u, 0.005 * u, 0.003 * u), 0xc8dce0]], WN, 0.8);
  const FN = 14, leaves = many([[new THREE.SphereGeometry(0.5, 8, 6).scale(0.038 * u, 0.018 * u, 0.005 * u), 0x8a9a3a]], FN, 0.45);
  for (const m of [drops, streak, leaves]) { m.userData.flies = true; group.add(m); }
  const P = L(0.7, 0.66, -0.005), stand = L(0.93, -0.005, 0.02), h = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, p = v / LOOP;
    const T = timeline(v, { gust: [1.4, 0.9], calm: [7.0, 1.0], up: [2.3, 0.95], down: [6.6, 0.95] });
    const G1 = T.gust * (1 - T.calm), F = T.up * (1 - T.down), wind = 0.35 + 0.65 * G1;
    const flap = Math.sin(v * TAU * 1.6) * F;

    seas.forEach((s, i) => s.userData.set(p + i * 0.3));
    clouds.forEach((c, i) => { c.set(1.5, p); c.position.x = L(0.62 + i * 0.2 + 0.07 * Math.sin(p * TAU + i * 2), 0, 0).x; });
    spray.forEach((s, i) => { const q = (p * 4 + i * 0.33) % 1, k = Math.sin(Math.PI * q) ** 2; s.set(k * (0.6 + 0.8 * G1), p); s.scale.set(0.8 + q * 0.5, 0.4 + 0.8 * Math.sin(Math.PI * q), 1); });
    for (let i = 0; i < DN; i++) {
      const b = i % 3, q = (p * 4 + b * 0.33 + 0.08 * rand(i, 1)) % 1, x = [0.62, 1.02, 1.28][b] + (rand(i, 2) - 0.5) * 0.16 + q * (0.04 + 0.14 * rand(i, 3));
      const y = 0.2 + q * (1.4 + 1.1 * rand(i, 4)) - q * q * 1.9, on = y > 0.18 ? Math.sin(Math.PI * Math.min(1, q * 1.4)) : 0;
      const d = L(Math.min(1.42, x), y, -0.25); drops.set(i, d.x, d.y, d.z, Math.max(0, on) * (0.4 + 0.9 * rand(i, 5)), 0);
    }
    drops.commit();
    for (let i = 0; i < WN; i++) {
      const q = (p * (5 + (i % 3)) + rand(i, 6)) % 1, d = L(0.25 + q * 1.15, 0.12 + rand(i, 7) * 0.9 + 0.03 * Math.sin(q * 7 + i), -0.12 + 0.2 * (i % 2) - 0.02);
      streak.set(i, d.x, d.y, d.z, Math.sin(Math.PI * q) * (0.15 + 0.6 * G1) * (i % 2 ? 0.6 : 1), -0.04);
    }
    streak.commit();
    for (let i = 0; i < FN; i++) {
      const q = (p * (3 + (i % 2)) + rand(i, 8)) % 1, d = L(0.22 + q * 1.18, 0.1 + rand(i, 9) * 0.8 + 0.08 * Math.sin(q * 9 + i), -0.15 + 0.12 * rand(i, 10));
      leaves.set(i, d.x, d.y, d.z, Math.min(1, Math.sin(Math.PI * q) * 3) * (0.3 + 0.7 * G1), q * 19 + i, q * 13, q * 7);
    }
    leaves.commit();
    tree.userData.fronds.forEach((f, i) => { const a = f.userData.a; f.rotation.z = lerp(a, a * 0.35 - 0.08, wind) + 0.09 * wind * Math.sin(p * TAU * (13 + i) + i * 2); });

    // the announcer
    her.reset(); her.idle(t, LOOP);
    const smooth = inOut(v, 7.55, 0.3, 8.05, 0.3), bend = inOut(v, 8.35, 0.4, 8.85, 0.45), talk = (1 - bend) * (1 - smooth);
    const mouth = Math.max(0, Math.sin(v * TAU * 2.2)) * (0.6 + 0.4 * Math.sin(v * TAU * 0.7)) * talk;
    her.face('smile', 1); if (mouth > 0.01) her.face('happy', mouth * 0.75);
    her.blink(inOut(v, 4.6, 0.1, 4.75, 0.1) + inOut(v, 7.7, 0.15, 8.0, 0.15));
    her.lean(0.62 * bend, (0.07 * G1) * (1 - F) * (1 - bend) + 0.1 * flap);
    her.look(0.05 * Math.sin(p * TAU * 3) * talk, 0.03 * mouth - 0.05 * bend, -0.95 * F + 0.05 * flap);
    her.legs(v * 2.4, 0.55 * F);
    const hold = new THREE.Vector3(-0.085 * u, D.neck - 0.085 * u, 0.17 * u), lowMic = new THREE.Vector3(-0.1 * u, D.hip + 0.07 * u, 0.13 * u);
    her.arm('R', hold.lerp(lowMic, bend), 1);
    const restL = new THREE.Vector3(0.14 * u, D.hip + 0.01 * u, 0.04 * u), grip = new THREE.Vector3(0.21 * u, D.neck + 0.17 * u, 0.0);
    const comb = new THREE.Vector3(D.headR * 1.12, D.neck + D.headY + (0.05 - 0.06 * Math.sin(Math.PI * Math.max(0, Math.min(1, (v - 7.75) / 0.45)))) * u, 0.09 * u);
    const grab = inOut(v, 2.05, 0.6, 6.95, 0.7);
    her.arm('L', restL.lerp(grip, grab).lerp(comb, smooth), 1);
    const rz = F * (Math.PI / 2 + 0.07 * Math.sin(v * TAU * 0.8));
    her.group.rotation.set(0, -0.75 * bend, rz);
    h.copy(her.handPos('L')).multiplyScalar(S).applyAxisAngle(Z, rz);
    her.group.position.copy(P).sub(h).lerp(stand, 1 - F);
    voice.position.copy(her.handPos('R')); voice.position.z += D.handR * 1.1; voice.rotation.set(-0.15, 0, -0.55 * (1 - bend));

    const head = new THREE.Vector3(0, D.neck + D.headY, 0).multiplyScalar(S).applyAxisAngle(Z, rz).add(her.group.position);
    hair.position.set(head.x + 0.07 * u, head.y + (0.035 + 0.05 * F) * u, head.z - 0.06 * u);
    hair.rotation.z = lerp(lerp(-0.45, 0.06, G1), 0.38, F) + 0.05 * Math.sin(p * TAU * 7);
    const out = Math.max(0.01, G1 * (1 - 0.6 * smooth) + 0.12 * (1 - T.gust));
    hair.scale.set((0.25 + 0.95 * out) * (1 + 0.05 * F), 0.55 + 0.45 * out + 0.15 * F, 0.7); hair.visible = out > 0.14;
    hair.userData.set(0.4 + G1, p * 24);

    // the cameraman holds on and keeps filming
    him.reset(); him.idle(t, LOOP); him.lean(0.06 + 0.1 * G1, 0.03 * Math.sin(p * TAU * 9) * G1); him.look(0, 0.02 + 0.1 * F, 0); him.face('neutral', 1);
    cam.position.set(-0.13 * u, him.dims.neck + 0.012 * u, 0.02 * u); cam.rotation.set(-0.12 - 0.12 * F, 0.02, 0);
    him.arm('R', [-0.2 * u, him.dims.neck + 0.05 * u, 0.1 * u], 1);
    him.arm('L', [-0.04 * u, him.dims.neck + 0.03 * u, 0.17 * u], 1);
  } };
}
export const SCENES = { 'q-announcer-in-storm': make };
