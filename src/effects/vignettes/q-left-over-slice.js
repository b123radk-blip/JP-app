// 余り leftover (w1584930): after the party seven of the eight slices go, one is left; a man comes for it in the night.
// Loop 11 s. 0-0.4 the whole cake; 0.4-3.3 seven guests' hands take a plate with a slice each, in all directions;
// 3.3-5.4 ONE slice alone on the big stand under the lamp, chairs pushed in; 4.8 the lamp goes out, blue night;
// 5.2-6.5 a man in pyjamas tiptoes in with a candle, 6.5-7.3 looks left, right, 7.3-8.0 sits down, ties a napkin,
// 8.2-10.2 eats it with closed eyes, two bites; 10.3-11 he fades, the lamp comes on, a new cake.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { R, slices, plates, guestHands, stand, tableCloth, chair, garland, lamp, candle, flame, fork, napkin } from './q-left-over-slice-parts.js';

const LOOP = 11, TX = 0.67, TY = 0.27, TZ = -0.02, SY = 0.09, Q = Math.PI / 4;
const OFF = -1.25;
const SLEEVES = [0x3f7fd0, 0xe0574a, 0x5aa85a, 0xe8a33c, 0x8a62c0, 0xd86a9a, 0x3aa6a0];
const ORDER = [3, 1, 5, 2, 6, 4, 7];                                  // which wedge goes when; wedge 0 (pointing right) stays

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.name = 'root'; group.add(root);
  const at = (m, x, y, z) => { m.position.set(x * u, y * u, z * u); return m; };
  const top = at(new THREE.Group(), TX, TY, TZ); top.rotation.x = 0.31; top.name = 'table-top'; root.add(top);
  top.add(tableCloth(u, 0.43, 0.24), stand(u));
  const cake = slices(u), dish = plates(u), { hand, arm } = guestHands(u); top.add(cake, dish, hand, arm);
  const col = new THREE.Color(); SLEEVES.forEach((c, i) => arm.setColorAt(i, col.set(c)));
  const chairs = [-1, 1].map((s) => chair(u, s)); root.add(...chairs);
  root.add(garland(u));
  const lp = lamp(u); at(lp.shade, TX, 0.82, 0); at(lp.bulb, TX, 0.82, 0); root.add(lp.shade, lp.bulb);
  const floor = shadow(u, { w: 1.0, d: 0.45 }); at(floor, TX, 0.003, 0); root.add(floor); floor.set(0.6, 0);

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'pyjamas', top: 0x7896d8, bottom: 0x5874b8, trim: 0xf2f2f2, shoes: 0xb8503c, mustache: true });
  root.add(man.group);
  const wax = candle(u), fire = flame(u), fk = fork(u), bib = napkin(u); root.add(wax, fire, fk.group, bib);
  const fadeMan = fader(man.group), fadeHeld = [fader(wax), fader(fire), fader(fk.group), fader(bib)];

  const soft = (color, w, h, x, y, z) => { const g = glow(u, { color, w, h }); at(g, x, y, z); root.add(g); return g; };
  const warm = soft(0xffb860, 1.5, 1.25, TX, 0.55, -0.45), pool = soft(0xffd890, 0.6, 0.5, TX, 0.55, -0.12), halo = soft(0xfff0c0, 0.22, 0.22, TX, 0.805, 0.04);
  const moon = soft(0x4a6ad0, 1.3, 1.1, TX + 0.1, 0.55, -0.48), flare = soft(0xffa840, 0.45, 0.45, 0, 0, 0);

  // every solid material, to turn the whole room to blue night and back
  const mats = new Map(); root.traverse((o) => { const m = o.material; if (m && m.color && !m.uniforms && o !== fire && o !== lp.bulb) mats.set(m, m.color.clone()); });
  const DAY = new THREE.Color(1, 0.97, 0.92), NIGHT = new THREE.Color(0.3, 0.4, 0.72), tint = new THREE.Color();
  const P = new THREE.Vector3(), W = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), M = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { chairs: [3.5, 0.9, 'smooth'], dark: [4.7, 0.5], walk: [5.3, 1.4, 'smooth'], seat: [7.3, 0.6, 'smooth'], back: [10.35, 0.6] });
    const night = T.dark * (1 - T.back), here = between(v, 5.2, 5.6) * (1 - between(v, 10.2, 10.55));
    const eaten = 0.22 * between(v, 8.6, 8.75) + 0.22 * between(v, 9.55, 9.7);
    const take = between(v, 7.95, 8.35);                               // he draws the last slice to himself

    // the cake and the seven guests
    const fresh = EASE.smooth(between(v, 10.55, 10.95));
    ORDER.forEach((w, i) => {
      const a = w * Q + OFF, c = Math.cos(a), s = Math.sin(a), start = 0.4 + i * 0.37;
      const come = EASE.out(between(v, start, start + 0.32)), hop = EASE.smooth(between(v, start + 0.3, start + 0.48)), go = EASE.in(between(v, start + 0.48, start + 0.98));
      const reach = lerp(0.62, 0.31, come) + 0.34 * go, size = v > 10.5 ? 0 : Math.min(1, come * 3) * (1 - between(go, 0.6, 1));
      const px = c * reach, pz = s * reach, py = 0.085 + 0.05 * Math.sin(Math.PI * come) + 0.06 * go;
      dish.set(i, px * u, py * u, pz * u, size);
      hand.set(i, (px + c * 0.098) * u, py * u, (pz + s * 0.098) * u, size, 0, -a);
      arm.set(i, (px + c * 0.098) * u, py * u, (pz + s * 0.098) * u, size, 0, -a);
      const sx = lerp(0, px - c * R * 0.5, hop), sz = lerp(0, pz - s * R * 0.5, hop), sy = lerp(SY, py + 0.012, hop) + 0.09 * Math.sin(Math.PI * hop);
      if (v < 10.5) cake.set(w, sx * u, sy * u, sz * u, hop < 1 ? 1 : size * lerp(0.75, 0.55, go), 0, -a);
      else cake.set(w, 0, SY * u, 0, fresh, 0, -a);
    });
    const bites = v < 10.5 ? 1 - eaten : fresh;
    const mine = v < 10.5 ? take : 0, lone = v < 10.5 ? EASE.smooth(between(v, 3.2, 3.6)) : 0;
    cake.set(0, (-0.03 * lone + 0.07 * mine) * u, SY * u, (0.1 * lone - 0.14 * mine) * u, v > 10.2 && v < 10.5 ? bites * (1 - between(v, 10.2, 10.5)) : bites, 0, -OFF);
    cake.commit(); dish.commit(); hand.commit(); arm.commit();

    const push = T.chairs * (1 - T.back);
    at(chairs[0], lerp(0.25, 0.31, push), 0, lerp(0.19, 0.04, push)); at(chairs[1], lerp(1.33, 1.24, push), 0, lerp(-0.1, -0.3, push));

    // the man
    const k = T.walk, sit = T.seat;
    man.reset(); man.idle(t, LOOP);
    const g = man.group;
    g.position.set(lerp(lerp(1.4, 1.18, k), 1.03, sit) * u, 0.022 * Math.abs(Math.sin(k * Math.PI * 5)) * inOut(v, 5.3, 0.2, 6.5, 0.2) * u, lerp(0.16, -0.24, sit) * u);
    g.rotation.y = v < 6.6 ? lerp(-1.25, -0.25, between(v, 6.3, 6.6)) : lerp(-0.25, -0.5, sit);
    man.legs(k * 2.6 + sit * 1.5, Math.max(inOut(v, 5.3, 0.2, 6.5, 0.2), inOut(v, 7.3, 0.15, 7.7, 0.15)));
    man.sit(sit, 0.25 * u);
    const look = inOut(v, 6.55, 0.2, 6.9, 0.25) - inOut(v, 7.0, 0.2, 7.2, 0.15);
    const chew = inOut(v, 8.75, 0.2, 9.15, 0.15) + inOut(v, 9.72, 0.2, 10.25, 0.15);
    man.look(0.95 * look + lerp(0, -0.5, between(v, 7.6, 8.0)) * (1 - chew), -0.35 * between(v, 7.9, 8.3) * (1 - chew) + 0.05 * chew, 0.1 * chew);
    man.lean(0.1 * inOut(v, 5.3, 0.3, 6.6, 0.3) + 0.14 * sit * (1 - chew), 0);
    const shut = between(v, 8.6, 8.75) * (1 - between(v, 10.2, 10.3));
    man.face(shut > 0.5 ? 'smile' : 'neutral', 1); man.blink(Math.max(shut, bump(v, 6.95, 0.18)));
    // candle: in his left hand while he comes, then on the table
    const H = man.dims, down = EASE.smooth(between(v, 7.35, 7.9)), tie = inOut(v, 7.85, 0.2, 8.1, 0.2);
    man.arm('L', [lerp(0.13, 0.2, down) * u, lerp(H.hip / u + 0.16, 0.37, down) * u, 0.16 * u], 1 - tie);
    if (tie > 0) man.arm('L', [0.06 * u, (H.neck / u - 0.02) * u, 0.12 * u], tie);
    // fork: ready in his right hand; dips to the slice and goes to the mouth
    g.updateMatrix(); top.updateMatrix();
    P.set(0.04 + R * 0.25, SY + 0.14, -0.11).multiplyScalar(u).applyMatrix4(top.matrix);   // the top of the slice
    M.set(0, H.neck / u + 0.052, 0.17).multiplyScalar(u);                                  // by the mouth, in his frame
    const dip = inOut(v, 8.15, 0.35, 8.6, 0.2) + inOut(v, 9.15, 0.3, 9.55, 0.2), up = Math.max(between(v, 8.6, 8.85) * (1 - between(v, 9.1, 9.35)), between(v, 9.55, 9.85));
    W.set(-0.17, H.hip / u + 0.13, 0.15).multiplyScalar(u);
    if (dip > 0) W.lerp(X.copy(P).sub(g.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -g.rotation.y), dip * 0.7);
    W.lerp(X.set(M.x - 0.11 * u, M.y - 0.04 * u, M.z), up);
    man.arm('R', W.clone(), 1);
    man.group.updateWorldMatrix(true, true);
    const hr = man.handPos('R').applyMatrix4(g.matrix), hl = man.handPos('L').applyMatrix4(g.matrix);
    fk.group.position.copy(hr); fk.group.position.z += 0.035 * u; fk.group.position.y += 0.01 * u;
    const mouth = X.copy(M).applyMatrix4(g.matrix);
    W.copy(P).sub(fk.group.position).normalize(); P.set(0.2, 1, 0.3).normalize().lerp(W, dip).normalize();
    P.lerp(W.copy(mouth).sub(fk.group.position).normalize(), up).normalize();
    fk.group.quaternion.setFromUnitVectors(X.set(1, 0, 0), P);
    fk.bite.visible = (v > 8.55 && v < 8.95) || v > 9.5;
    wax.position.copy(hl); wax.position.y += 0.015 * u; wax.position.z += 0.04 * u;
    wax.position.lerp(X.set(1.0 * u, (TY + 0.01) * u, 0.12 * u), down);
    fire.position.copy(wax.position); fire.position.y += 0.115 * u;
    const lick = 1 + 0.12 * Math.sin(t / LOOP * 6.283 * 17) + 0.07 * Math.sin(t / LOOP * 6.283 * 29);
    fire.scale.set(1, lick, 1);
    V_neck(bib, man, g); bib.scale.setScalar(1.4 * Math.max(0.01, EASE.back(between(v, 7.9, 8.25))));

    fadeMan(here); fadeHeld[0](here); fadeHeld[1](here); fadeHeld[2](here); fadeHeld[3](here * (v > 7.9 ? 1 : 0));
    tint.copy(DAY).lerp(NIGHT, night);
    for (const [m, c] of mats) m.color.copy(c).multiply(tint);
    const lit = 1 - night;
    lp.bulb.visible = lit > 0.5; halo.set(0.8 * lit, 0); warm.set(0.55 * lit, 0); pool.set(0.35 * lit, 0); moon.set(0.45 * night, 0);
    flare.position.copy(fire.position); flare.position.z += 0.01 * u; flare.set(0.75 * here * (0.85 + 0.15 * lick), 0);
  } };
}
// the napkin under his chin, wherever he is
const N = new THREE.Vector3();
function V_neck(bib, man, g) {
  N.set(0, 0, man.dims.headR * 0.55); man.head.localToWorld(N); man.group.worldToLocal(N); N.y -= 0.012 * man.dims.headR / 0.15;
  bib.position.copy(N.applyMatrix4(g.matrix)); bib.rotation.y = g.rotation.y; bib.position.z += 0.3 * man.dims.headR; bib.position.y -= 0.1 * man.dims.headR;
}
export const SCENES = { 'q-left-over-slice': make };
