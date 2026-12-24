// もらう to receive (w1535910): a fishmonger's stall by a harbour. A big spotted seal sits where a customer would and looks
// at the man until he gives in. Loop 10 s: 0-1.6 he tidies his fish; 1.6 sees it, looks away, wipes (2-3); it shuffles
// closer (2.4-3); 3.2 sigh, glance left and right; 4.3 takes the best fish by the tail and holds it out (5.2); the seal
// raises both flippers and takes it (5.3-5.8); HOLD 5.8-7.6; he lets go, it bows, shuffles off into the water (8-9.1);
// he turns back to his fish, the next seal comes up and settles (9-10).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { seal, fish, counter, awning, water, quay, apron } from './q-seal-gets-fish-parts.js';

const LOOP = 10, V = (x, y, z) => new THREE.Vector3(x, y, z);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const Q = quay(u); add(Q.stones, 0, 0, 0); add(Q.steps, 0, 0, 0); Q.stones.rotation.x = 0.17;
  const sea = water(u, 1.3, 0.34); add(sea, 0.8, 0.18, -0.31);
  add(awning(u), 1.14, 0, -0.04);
  const C = counter(u); add(C.group, 1.14, 0, -0.04);
  // the other fish on the ice
  [[-0.06, 0.06, -0.075, 0.1, 0xb9c6d4], [0.1, 0.062, -0.02, -0.08, 0xc9b9b0], [0.04, 0.064, 0.085, 0.06, 0xa9bccd], [-0.13, 0.06, 0.02, 1.3, 0xc4c9ce]].forEach(([x, y, z, a, c]) => {
    const f = fish(u, 0.21, c); f.rotation.set(-1.25, 0, 0); f.rotateOnWorldAxis(V(0, 1, 0), a); f.position.set(x * u, (y - 0.01) * u, z * u); C.top.add(f); });
  const best = fish(u, 0.36, 0xdde8f2); group.add(best);
  const fadeBest = fader(best);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', skin: 'warm', outfit: 'tee', top: 0xe8e2d2, trim: 0x8fa9b8, bottom: 0x3c4658, shoes: 0x2a2a30, mustache: true });
  man.head.parent.add(apron(u)); group.add(man.group);
  const rag = new THREE.Mesh(new THREE.SphereGeometry(0.036 * u, 16, 10).scale(1.2, 0.35, 1), new THREE.MeshStandardMaterial({ color: 0xf0e2b8, roughness: 0.9 })); rag.name = 'rag'; group.add(rag);
  const S = seal(u); group.add(S.group);
  const fadeSeal = fader(S.group);
  const shade = shadow(u, { w: 0.46, d: 0.2 }); group.add(shade);
  const splash = [0, 1].map(() => { const g = glow(u, { color: 0xdff6ff, w: 0.3, h: 0.09 }); group.add(g); return g; });
  const gleam = glow(u, { color: 0xfff4cc, w: 0.5, h: 0.3 }); gleam.material.depthWrite = false; add(gleam, 0.57, 0.4, -0.12);

  const MAN = [0.91, 0, 0.0], WAIT = [0.45, 0.05], BIG = 1.16;
  const toLocal = (p) => p.clone().sub(man.group.position).applyAxisAngle(V(0, 1, 0), -man.group.rotation.y);
  const fromLocal = (p) => p.clone().applyAxisAngle(V(0, 1, 0), man.group.rotation.y).add(man.group.position);
  const onIce = L(1.1, 0.375, 0.035), GIVE = L(0.575, 0.365, 0.255);
  const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.0, 0, 0.0)), qH = new THREE.Quaternion();
  const qa = new THREE.Quaternion(), down = V(0, -1, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { see: [1.5, 0.4], away: [1.95, 0.4], near: [2.4, 0.7], glance: [3.2, 0.3], pick: [4.15, 0.45], offer: [4.6, 0.65], take: [5.25, 0.55], let: [7.55, 0.4], bow: [7.75, 0.3], leave: [8.1, 0.75], dive: [8.75, 0.4], stareBack: [9.4, 0.55], turnBack: [8.1, 0.9], up: [9.0, 0.45], settle: [9.35, 0.6] });

    // ---- the man ----
    man.reset(); man.idle(t, LOOP); man.blink(bump(v, 1.8, 0.2) + bump(v, 6.6, 0.2));
    const facing = lerp(lerp(lerp(0.75, -0.55, T.see), 0.7, T.away), -0.5, T.glance);
    const step = inOut(v, 4.55, 0.6, 7.6, 0.6);                        // a step up to the seal
    man.group.position.copy(L(MAN[0] - 0.015 * step, MAN[1], MAN[2] + 0.1 * step));
    if (step > 0 && step < 1) man.legs(step, Math.sin(Math.PI * step) * 0.7); man.group.rotation.y = lerp(facing, 0.75, T.turnBack);
    const sigh = inOut(v, 3.15, 0.35, 3.55, 0.35);
    man.lean(0.1 * sigh + 0.14 * inOut(v, 4.5, 0.5, 7.4, 0.5) + 0.08 * inOut(v, 0.2, 0.3, 1.1, 0.3));
    man.face(v > 5.8 && v < 8.6 ? 'smile' : v > 2 && v < 3.2 ? 'thinking' : 'neutral', 1);
    const gl = inOut(v, 3.55, 0.2, 3.8, 0.2), gr = inOut(v, 3.85, 0.2, 4.05, 0.2);
    man.look(lerp(0.15, lerp(-0.35, 0.35, T.away), T.see * (1 - T.turnBack)) + 0.9 * gl - 0.8 * gr - 0.2 * T.glance * (1 - T.turnBack), -0.2 + 0.25 * T.see * (1 - T.away) + 0.12 * sigh - 0.1 * inOut(v, 4.2, 0.4, 7.6, 0.4), -0.08 * sigh);
    // tidying the fish, then wiping
    const tidy = inOut(v, 0.15, 0.3, 1.2, 0.35), wipe = inOut(v, 2.0, 0.25, 2.95, 0.3);
    if (tidy > 0) man.arm('L', toLocal(L(1.04 + 0.04 * Math.sin(v * 9), 0.395 + 0.02 * Math.abs(Math.sin(v * 9)), 0.02)), tidy);
    const rub = L(1.04 + 0.05 * Math.sin((v - 2) * 10), 0.385, 0.06 + 0.03 * Math.cos((v - 2) * 10));
    if (wipe > 0) man.arm('L', toLocal(rub), wipe);
    rag.visible = wipe > 0.5; if (rag.visible) rag.position.copy(fromLocal(man.handPos('L'))).y -= 0.028 * u;
    // the best fish: tail in his right hand
    const tailIce = V(onIce.x - 0.16 * u, onIce.y, onIce.z), tailGive = V(GIVE.x + 0.16 * u, GIVE.y + 0.005 * u, GIVE.z + 0.012 * u);
    const hand = tailIce.clone().lerp(tailGive, T.offer); hand.y += 0.06 * u * Math.sin(Math.PI * T.offer);
    const hold = Math.min(T.pick, 1 - T.let);
    if (hold > 0) man.arm('R', toLocal(hand), hold);

    // ---- the seal ----
    const near = T.near, hopn = v < 8 ? Math.abs(Math.sin(near * Math.PI * 2)) * 0.03 : 0;
    let x = lerp(WAIT[0] - 0.08, WAIT[0], near), z = WAIT[1], y = hopn, ry = 0.55, op = 1, rock = 0.07 * Math.sin(near * Math.PI * 4);
    if (v >= 8.1 && v < 9.0) {                       // off down to the water with the fish
      x = lerp(WAIT[0], 0.4, T.leave); z = lerp(WAIT[1], -0.2, T.leave); ry = lerp(0.55, -2.5, Math.min(1, T.leave * 1.25));
      y = Math.abs(Math.sin(T.leave * Math.PI * 3)) * 0.035 + 0.11 * T.leave; rock = 0.12 * Math.sin(T.leave * Math.PI * 6);
      z = lerp(z, -0.4, T.dive); y += 0.08 * Math.sin(Math.PI * T.dive) - 0.3 * T.dive * T.dive; op = 1 - between(v, 8.82, 9.0);
    } else if (v >= 9.0) {                           // the next one
      x = lerp(0.3, WAIT[0] - 0.08, T.settle); z = lerp(lerp(-0.4, -0.2, T.up), WAIT[1], T.settle); ry = lerp(0.1, 0.55, T.settle);
      y = lerp(-0.22, 0.11, T.up) * (1 - T.settle) + Math.abs(Math.sin(T.settle * Math.PI * 2)) * 0.035; op = between(v, 9.0, 9.3); rock = 0.09 * Math.sin(T.settle * Math.PI * 4);
    }
    S.group.position.copy(L(x, y, z)); S.group.rotation.set(0, ry, rock);
    fadeSeal(op);
    const breathe = 0.012 * Math.sin((v / LOOP) * Math.PI * 8);
    S.group.scale.set(1 + breathe, 1 - breathe * 0.6, 1 + breathe).multiplyScalar(BIG);
    shade.position.copy(L(x, 0.012, z)); shade.set(op * (v > 8.6 && v < 9.4 ? 0.3 : 1));
    // head: stares at the man, lowers to the fish, bows
    const stare = v < 8.1 ? 1 - T.take : T.stareBack;
    const bow = inOut(v, 7.75, 0.3, 8.1, 0.25);
    S.head.rotation.set(-0.05 - 0.05 * stare + 0.18 * T.take * (1 - between(v, 8.0, 8.3)) + 0.45 * bow, 0.3 * stare - 0.25 * T.take * (1 - between(v, 8.0, 8.3)) + 0.12 * stare * inOut(v, 3.6, 0.3, 4.1, 0.3), 0.1 * inOut(v, 0.6, 0.3, 1.4, 0.3));
    const blink = bump(v, 1.1, 0.22) + bump(v, 3.0, 0.22) + bump(v, 6.3, 0.3) + bump(v, 6.75, 0.22);
    for (const e of S.eyes) e.scale.y = 1 - 0.85 * Math.min(1, blink);

    // ---- the fish ----
    S.group.updateMatrix();
    const inArms = V(0.0, 0.29 * u, 0.2 * u).applyMatrix4(S.group.matrix);
    qH.setFromEuler(new THREE.Euler(0, 0, 0));
    let k = Math.min(T.take, 1);
    best.visible = true;
    if (v < 8.1) {
      const q = T.pick < 1 ? 0 : T.offer;
      best.position.copy(onIce).lerp(GIVE, q); best.position.y += 0.06 * u * Math.sin(Math.PI * q);
      best.quaternion.copy(q0).slerp(qH, q);
      if (T.let > 0) best.position.lerp(inArms, T.let);
      fadeBest(1);
    } else if (v < 9.0) {
      best.position.copy(inArms); qa.setFromEuler(new THREE.Euler(0, ry - 0.55, rock)); best.quaternion.copy(qa); fadeBest(op);
    } else { best.position.copy(onIce); best.quaternion.copy(q0); fadeBest(between(v, 9.1, 9.7)); }

    // ---- flippers: rest at the sides; raised under the fish ----
    k = v < 9.0 ? T.take : 0;
    for (const { f, s } of S.flips) {
      const rest = V(s * 0.66, -1, 0.34).normalize();
      const up = V(s * -0.06, -0.04, 1).normalize();
      f.quaternion.setFromUnitVectors(down, rest).slerp(qa.setFromUnitVectors(down, up), k);
    }
    splash.forEach((g, i) => { const f = between(v, 8.8 + i * 0.12, 9.5 + i * 0.12); g.position.copy(L(0.32, 0.17 + 0.03 * i, -0.29)); g.scale.setScalar(0.4 + f); g.set(f > 0 && f < 1 ? Math.sin(Math.PI * f) * 0.8 : 0); });
    gleam.set(0.3 * inOut(v, 5.6, 0.5, 7.4, 0.5));
    sea.userData.set(v / LOOP);
  } };
}
export const SCENES = { 'q-seal-gets-fish': make };
