// 椅子 chair (w1157070): a tired woman trudges along an evening pavement with two full bags; an oak chair trots up behind
// her on its own four legs, nudges her behind the knees, she smiles round, sets the bags down and sinks onto it.
// Loop 10 s: 0-2 she walks, the chair trots (0-2.4); 2.4 nudge; 2.6 looks round; 3.3-4.2 bags down; 4.2-5 sits;
// 5-7.3 sits comfortably (the key picture); 7.3-8 up; 8-8.7 pats the back; 8.7-9.3 bags; 9.3-10 walks on, fade.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { smooth } from '../pieces/util.js';
import { chair, bag, shadow, pavement, SEAT, BAG } from './q-chair-trots-parts.js';

const LOOP = 10, K = 1.25, CS = 1.14, SIT = SEAT * CS / K;             // she is drawn K times; SIT: the seat in her own units
const YAW = -1.14, BACK = 0.144 * K;                   // her heading; how far her hips go back to sit

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const floor = pavement(u); floor.position.copy(L(0, 0, 0)); group.add(floor);
  const her = toy(u, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'sweater', top: 0x2f6f7a, trim: 0x255a64, bottom: 0x39323e, shoes: 0x6a3426 });
  her.group.scale.setScalar(K); group.add(her.group);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.05 * u, 0.022 * u, 12, 32).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xd9a23a, roughness: 0.9, emissive: 0x3a2808 }));
  scarf.name = 'scarf'; scarf.position.y = 0.006 * u; her.head.add(scarf);
  const seat = chair(u); seat.group.scale.setScalar(CS); group.add(seat.group);
  const bags = [bag(u, 0), bag(u, 1)]; group.add(...bags);
  const shade = { her: shadow(u, 0.48, 0.3, 0.65), chair: shadow(u, 0.8, 0.34, 0.75), a: shadow(u, 0.22, 0.16), b: shadow(u, 0.22, 0.16) };
  group.add(...Object.values(shade));

  const f = new THREE.Vector3(Math.sin(YAW), 0, Math.cos(YAW));
  const S = L(0.54, 0, 0.07), P0 = S.clone().addScaledVector(f, -0.24 * u), P1 = S.clone().addScaledVector(f, 0.2 * u);
  const C = S.clone().addScaledVector(f, -BACK * u), C0 = C.clone().addScaledVector(f, -0.6 * u);
  const herToGroup = (p, pos, yaw) => p.multiplyScalar(K).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(pos);
  // where the bags stand (handle tops), in her units at S: [left (toward the viewer), right]
  const drop = [[0.1, 0.2], [-0.15, 0.2]].map(([x, z]) => herToGroup(new THREE.Vector3(x * u, 0, z * u), S, YAW).setY(L(0, BAG, 0).y));
  const aim = drop.map((d) => d.clone().sub(S).applyAxisAngle(new THREE.Vector3(0, 1, 0), -YAW).multiplyScalar(1 / K));
  const backTop = new THREE.Vector3(0.05 * u * CS, 0.6 * u * CS, -0.108 * u * CS).applyAxisAngle(new THREE.Vector3(0, 1, 0), YAW).add(C);

  // everything that moves can fade for the loop's reset
  const mats = [];
  for (const o of [her.group, seat.group, ...bags]) o.traverse((m) => { if (m.material) { m.material = m.material.clone(); m.material.transparent = true; mats.push(m.material); } });

  const v3 = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const fade = Math.min(smooth(between(v, 0, 0.45)), 1 - smooth(between(v, 9.55, 10)));
    const show = A.u < 0 ? 1 : fade;
    for (const m of mats) { m.opacity = show; m.depthWrite = show > 0.5; }

    // --- the woman
    const come = between(v, 0, 2.1), go = between(v, 9.2, 10);
    const sit = inOut(v, 4.2, 0.85, 7.3, 0.7);
    const low = inOut(v, 3.3, 0.55, 3.9, 0.4), lift = inOut(v, 8.65, 0.4, 9.05, 0.35);     // bending to the bags
    const down = smooth(between(v, 3.35, 3.85)) * (1 - smooth(between(v, 9.05, 9.4)));     // 1 = bags on the ground
    const turn = inOut(v, 7.85, 0.4, 8.45, 0.4);
    const nudge = bump(v, 2.4, 0.55);
    const pos = v < 5 ? P0.clone().lerp(S, come * (2 - come) * 0.4 + come * 0.6) : S.clone().lerp(P1, go * go * (2 - go));
    pos.addScaledVector(f, -BACK * u * smooth(sit) + 0.015 * u * nudge);
    const yaw = lerp(YAW, 1.15, turn);
    her.reset(); her.idle(t, LOOP);
    her.group.position.copy(pos); her.group.rotation.y = yaw;
    const walking = Math.max(inOut(v, 0, 0.01, 1.7, 0.4), smooth(between(v, 9.2, 9.5)), bump(v, 7.85, 0.5), bump(v, 8.42, 0.5));
    her.legs(v < 5 ? come * 1.15 : v < 9.2 ? (v - 7.85) * 1.6 : (v - 9.2) * 1.3, walking);
    her.sit(sit, SIT * u);
    const tired = 1 - smooth(between(v, 2.5, 3.2)) + smooth(between(v, 9.2, 9.7));
    const rest = inOut(v, 5.0, 0.6, 6.9, 0.45);                                            // the long breath out
    const bend = Math.max(low, lift);
    her.lean(0.2 * tired * (1 - sit) + 0.5 * bend + 0.14 * nudge - 0.09 * sit + 0.3 * bump(v, 4.2, 0.85) + 0.3 * bump(v, 7.3, 0.7), 0);
    if (bend > 0) her.hop(-0.05 * u * bend);
    const look = inOut(v, 2.65, 0.45, 3.2, 0.35);
    her.look(look * 1.15 + rest * 0.32 + turn * 0.2, -0.22 * tired + rest * 0.12 - 0.2 * bend - 0.25 * turn - 0.15 * look, 0.08 * rest);
    her.face(v > 2.8 && v < 9.3 ? 'smile' : 'neutral', 1);
    her.blink(Math.max(inOut(v, 5.3, 0.3, 6.3, 0.3), bump(v, 1.1, 0.25), bump(v, 7.0, 0.2), 0.3 * tired));
    // arms: carrying (a little out, the bags hang clear), reaching down, on the lap, patting
    const free = smooth(between(v, 3.9, 4.25)) * (1 - smooth(between(v, 8.65, 9.0)));
    for (const [i, side, s] of [[0, 'L', 1], [1, 'R', -1]]) {
      const hold = new THREE.Vector3(s * 0.2 * u, 0.3 * u, 0.03 * u);
      const tgt = hold.lerp(aim[i], bend);
      const lap = new THREE.Vector3(s * 0.045 * u, 0.235 * u, 0.095 * u);
      tgt.lerp(lap, sit);
      if (i === 0) {
        const pat = backTop.clone().sub(pos).applyAxisAngle(v3.set(0, 1, 0), -yaw).multiplyScalar(1 / K);
        pat.y += (0.03 - 0.035 * (bump(v, 8.22, 0.22) + bump(v, 8.46, 0.22))) * u;
        tgt.lerp(pat, inOut(v, 7.9, 0.35, 8.55, 0.3));
      }
      her.arm(side, tgt, Math.max(1 - free, sit, i === 0 ? inOut(v, 7.9, 0.35, 8.55, 0.3) : 0));
    }

    // --- the bags: in the hands, or standing where she left them
    bags.forEach((b, i) => {
      const held = herToGroup(her.handPos(i ? 'R' : 'L'), pos, yaw);
      b.position.lerpVectors(held, drop[i], down);
      b.rotation.set(0, lerp(yaw, YAW, down), (i ? 0.06 : -0.06) * wobble(v, 3.85, 0.5, 3) + (1 - down) * 0.07 * Math.sin(come * 14 + i * 2) * walking);
      const sh = i ? shade.b : shade.a;
      sh.position.set(b.position.x, L(0, 0.004, 0).y, b.position.z); sh.material.uniforms.fade.value = down * show;
    });

    // --- the chair: a quick trot in diagonal pairs, a nudge, then it plants its legs and takes her weight
    const run = between(v, 0.55, 2.45), e = 1 - Math.pow(1 - run, 1.35);
    const trot = smooth(between(v, 0.5, 0.75)) * (1 - smooth(between(v, 2.1, 2.45))), ph = e * 5;
    const hop = Math.abs(Math.sin(ph * Math.PI * 2)) * trot;
    const sink = sit * (0.007 + 0.006 * wobble(v, 4.85, 0.6, 3));
    seat.group.position.copy(C0).lerp(C, e).addScaledVector(f, 0.02 * u * nudge);
    seat.group.position.y += (0.016 * hop - sink) * u;
    seat.group.rotation.set(0.04 * Math.sin(ph * Math.PI * 4) * trot - 0.09 * nudge, YAW, 0.03 * Math.sin(ph * Math.PI * 2) * trot, 'YXZ');
    seat.legs.forEach((leg, i) => {
      const pair = i === 0 || i === 3 ? 0 : 0.5, w = 2 * Math.PI * (ph + pair);
      const up = Math.max(0, Math.cos(w)) * trot;
      leg.rotation.set(-0.55 * Math.sin(w) * trot + (i > 1 ? 0.07 * sit : -0.05 * sit), 0, (i % 2 ? -0.06 : 0.06) * sit);
      leg.position.y = (0.135 + 0.028 * up + sink - 0.016 * hop * (1 - up)) * u;
    });

    const ground = L(0, 0.002, 0).y;
    for (const m of Object.values(shade)) m.visible = show > 0.02;
    shade.chair.position.set(seat.group.position.x + 0.09 * u, ground, seat.group.position.z - 0.06 * u); shade.chair.rotation.y = 0.45;
    shade.her.position.set(pos.x + (0.04 + 0.1 * sit) * u, ground + 0.001 * u, pos.z - 0.03 * u);
    shade.chair.material.uniforms.fade.value = shade.her.material.uniforms.fade.value = show;
  } };
}
export const SCENES = { 'q-chair-trots': make };
