// 若い young (w1324300): "Young people climb stairs fast." A sunny stone stairway in a park. An old man and a young man in
// a yellow hoodie start together. The old one takes one slow step and leans on his stick (0.5-1.6 s); the young one bounds
// up two at a time to the terrace (0.6-2.2), turns, hops down three at a time (2.7-3.4), offers his arm (3.5-4.3), goes one
// step beside him (4.3-5.0), cannot help it and springs up again (5.4-6.4). He stands on top, arms wide, bouncing, while
// the old man smiles up from the third step (6.4-9.3). A soft fade, and they are at the bottom again.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { X0, RUN, RISE, floorAt, stairs, ground, tree, bench, hat, headphones, locks, hood, stick } from './q-young-steps-parts.js';

const LOOP = 10, CX = 0.8;
const stepX = (i) => X0 + (i - 0.5) * RUN;
// [start, length, to x, to step, arc]
const YOUNG = [[0.6, 0.25, stepX(2), 2, 0.07], [0.86, 0.25, stepX(4), 4, 0.07], [1.12, 0.25, stepX(6), 6, 0.07], [1.38, 0.25, stepX(8), 8, 0.07], [1.64, 0.25, stepX(10), 10, 0.07], [1.9, 0.32, 1.12, 12, 0.11],
  [2.75, 0.27, stepX(9), 9, 0.09], [3.04, 0.27, stepX(6), 6, 0.09], [3.33, 0.3, stepX(3) + 0.055, 3, 0.09],
  [4.45, 0.45, stepX(4) + 0.055, 4, 0.04], [5.4, 0.25, stepX(6), 6, 0.08], [5.66, 0.25, stepX(8), 8, 0.08], [5.92, 0.25, stepX(10), 10, 0.08], [6.18, 0.38, 1.11, 12, 0.14]];
const OLD = [[0.7, 0.85, stepX(1), 1, 0.012], [4.4, 0.75, stepX(2), 2, 0.012], [6.5, 0.85, stepX(3), 3, 0.012]];

function hops(list, x0, v) {
  let x = x0, y = 0, air = 0, land = 0, going = 0, count = 0;
  for (const [at, len, tx, step, arc] of list) {
    if (v < at) { land += -0.6 * bump(v, at - 0.13, 0.15); break; }
    const k = Math.min(1, (v - at) / len), s = EASE.smooth(k);
    going = k < 1 ? k : 0; air = k < 1 ? Math.sin(Math.PI * k) : 0;
    x = lerp(x, tx, k * 0.5 + s * 0.5); y = lerp(y, step * RISE, k * 0.4 + s * 0.6) + arc * air;
    land += bump(v, at + len, 0.14) * -1;
    count++;
    if (k < 1) break;
  }
  return { x, y, air, land: Math.max(-1, land), going, count };
}

function make(ctx, spec, stage) {
  const u = stage.u, us = 0.7 * u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(CX, 0.015, 0)); set.rotation.set(0.13, 0.22, 0); group.add(set);
  const park = new THREE.Group(); park.name = 'park'; park.position.x = -CX * u; set.add(park);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); return o; };
  const sun = glow(u, { color: 0xffd45a, w: 0.6 }); sun.position.copy(L(0.45, 1.02, -0.35)); group.add(sun);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.055 * u, 40), new THREE.MeshBasicMaterial({ color: 0xffe680 })); disc.name = 'sun-disc'; disc.position.copy(L(0.45, 1.02, -0.36)); disc.userData.flies = true; group.add(disc);
  park.add(ground(u), stairs(u), at(tree(u), 1.33, 12 * RISE, -0.13), at(bench(u), 1.29, 12 * RISE, -0.06));

  const young = toy(us, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'sweater', top: 0xffd000, bottom: 0x2e4f86, shoes: 0xffffff });
  const old = toy(us, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', mustache: true, glasses: true, outfit: 'sweater', top: 0x6b6f86, bottom: 0x5a4a3c, shoes: 0x3a2a20 });
  park.add(young.group, old.group);
  const phones = headphones(us, young.dims.headR); phones.position.y = young.dims.headY; young.head.add(phones);
  const tuft = locks(us, young.dims.headR, 0x6a3f22); tuft.position.set(0, young.dims.headY + young.dims.headR * 0.86, young.dims.headR * 0.2); young.head.add(tuft);
  young.group.children.find((c) => c.name === 'torso').add(hood(us, (young.dims.neck - young.dims.hip) / us - 0.05));
  const cap = hat(us, old.dims.headR); cap.position.set(0, old.dims.headY + old.dims.headR * 0.62, -old.dims.headR * 0.08); cap.rotation.x = -0.14; old.head.add(cap);
  const cane = stick(u); park.add(cane);
  const shades = [shadow(u, { w: 0.15, d: 0.11 }), shadow(u, { w: 0.15, d: 0.11 })]; shades.forEach((s) => park.add(s));
  const fadeY = fader(young.group), fadeO = fader(old.group), fadeC = fader(cane);
  const leaves = many([[G.sphere(0.011 * u, 0, 0, 0, 1, 0.3, 0.65), 0xb9d84a]], 9, 0.5); leaves.userData.flies = true; park.add(leaves);

  const up = new THREE.Vector3(0, 1, 0), inv = new THREE.Matrix4();
  const toSet = (t, p) => { t.group.updateMatrix(); return p.applyMatrix4(t.group.matrix); };
  const toOwn = (t, p) => { t.group.updateMatrix(); return p.clone().applyMatrix4(inv.copy(t.group.matrix).invert()); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const see = between(v, 0, 0.45) * (1 - between(v, 9.35, 9.95)), w = v > 9.96 ? 0 : v;
    const Y = hops(YOUNG, 0.21, w), O = hops(OLD, 0.36, w);

    old.reset(); old.idle(t, LOOP);
    const lift = O.going > 0 ? Math.sin(Math.PI * O.going) : 0, watch = between(w, 1.6, 2.1) * (1 - between(w, 3.0, 3.5)) + between(w, 6.6, 7.2);
    at(old.group, O.x, O.y, -0.04); old.group.rotation.y = 1.0;
    old.legs(O.going, Math.min(1, lift * 1.6));
    old.lean(0.14 + 0.08 * lift + 0.035 * inOut(w, 1.6, 0.5, 2.9, 0.5) - 0.1 * between(w, 6.9, 7.5), 0);
    old.face('smile', 1); old.blink(Math.max(bump(v, 2.2, 0.2), bump(v, 7.9, 0.2)));
    old.look(-0.6 * watch - 0.15 * between(w, 3.4, 3.8), 0.45 * watch - 0.08 * (1 - watch));

    young.reset(); young.idle(t, LOOP);
    const top = between(w, 6.6, 6.95), toe = Math.abs(Math.sin((w - 6.6) * Math.PI * 1.7)) * top * (1 - between(w, 9.2, 9.6));
    const eager = Math.abs(Math.sin((w - 0.1) * Math.PI * 4)) * (inOut(w, 0.1, 0.15, 0.4, 0.1) + inOut(w, 5.0, 0.12, 5.2, 0.12));
    at(young.group, Y.x, Y.y + 0.022 * toe + 0.015 * eager, lerp(0.09, 0.03, top));
    // turned the way he goes: up, round to come down, to the old man, up again, at last to us
    const turn = [[0, 1.05], [2.3, -0.85], [4.3, 1.0], [6.55, 0.12]];
    let yaw = 1.05; for (let i = 1; i < turn.length; i++) yaw = lerp(yaw, turn[i][1], EASE.smooth(between(w, turn[i][0], turn[i][0] + 0.35)));
    young.group.rotation.y = yaw;
    const climbing = Y.air;
    young.legs(Y.count * 0.5 + Y.going * 0.5, Math.min(1, climbing * 1.3));
    young.hop(0.035 * Y.land * u);
    young.lean(0.2 * climbing * (1 - between(w, 6.1, 6.4)) - 0.06 * top, 0);
    young.face(top > 0.5 || (w > 3.4 && w < 4.6) ? 'happy' : 'smile', 1); young.blink(bump(v, 4.0, 0.2));
    young.look(0.25 * inOut(w, 3.6, 0.3, 4.2, 0.3) - 0.3 * top, lerp(-0.05 - 0.2 * inOut(w, 2.3, 0.4, 4.2, 0.4), -0.06, top));
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      // pumping while he bounds, then wide in the sun
      young.arm(side, [s * 0.24 * us, (0.45 + 0.12 * climbing) * us, 0.1 * s * Math.sin(Y.count * Math.PI + 1.2) * us], Math.min(1, climbing * 1.2) * (1 - top));
      if (top > 0) young.arm(side, [s * 0.34 * us, (0.72 + 0.035 * toe) * us, 0.04 * us], top);
    }
    // the offered arm: their near hands meet between them
    const help = inOut(w, 3.65, 0.35, 4.95, 0.3);
    if (help > 0) {
      const mid = new THREE.Vector3((O.x + Y.x) / 2 * u, lerp(O.y, Y.y, 0.25) * u + 0.39 * us, 0.04 * u);
      young.arm('L', toOwn(young, mid), help);
      old.arm('L', toOwn(old, mid), help);
    }
    old.arm('R', [-0.15 * us, (0.37 + 0.02 * lift) * us, 0.15 * us], 1);
    // the stick: from his hand to the step just ahead
    const hand = toSet(old, old.handPos('R')), tipX = hand.x / u + 0.025, tip = new THREE.Vector3(tipX * u, (floorAt(tipX) + 0.05 * lift) * u, hand.z + 0.015 * u);
    const dir = hand.sub(tip), len = dir.length();
    cane.position.copy(tip); cane.quaternion.setFromUnitVectors(up, dir.normalize()); cane.scale.set(1, (len + 0.012 * u) / u, 1);

    tuft.rotation.set(0, 0, 0.55 * climbing + 0.3 * Math.sin(w * Math.PI * 3.4) * toe - 0.3 * Y.land);
    fadeY(see); fadeO(see); fadeC(see);
    [[shades[0], Y], [shades[1], O]].forEach(([s, P], i) => { at(s, P.x, floorAt(P.x) + 0.004, i ? -0.04 : lerp(0.09, 0.03, top)); s.set(see * (1 - 0.5 * P.air)); });

    const ph = v / LOOP;
    for (let i = 0; i < 9; i++) { const f = (ph * (1 + (i % 2)) + rand(i, 1)) % 1; leaves.set(i, (0.5 + 0.9 * rand(i, 2) - 0.12 * f + 0.03 * Math.sin(f * 18 + i)) * u, (1.0 - f * (0.75 - 0.4 * rand(i, 3))) * u, (-0.2 + 0.05 * rand(i, 4)) * u, Math.sin(Math.PI * f), f * 9 + i); }
    leaves.commit();
    sun.set(0.45 + 0.2 * top * (1 - between(w, 9.2, 9.8)));
  } };
}
export const SCENES = { 'q-young-steps': make };
