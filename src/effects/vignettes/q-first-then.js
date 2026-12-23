// それから (w1006980): "I wash my hands, AND THEN I eat." Left, a raccoon washes its paws in a brook: 0-1.7 rubbing,
// 1.7-2.5 shaking off drops, 2.5-3.5 holding them up to the light and checking. 3.1-4.2 a spot of light steps over to the
// stump on the right, 3.7-5.0 the raccoon follows, leaving wet prints. 5.0-6.8 sits, ties on a leaf, takes the red apple,
// 6.8 bites; held to 9.6 (looks back at the brook, then at the next apple). 9.6-10 fades and starts again at the brook.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, ring, lathe, V3 } from './toy-people-kit.js';
import { glow, shadow, fader } from './scene-kit.js';
import { raccoon, leafNapkin, apple, gy, slabFlat, TILT } from './q-first-then-parts.js';
const LOOP = 10;
const S = EASE.smooth;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);   // plan units from here
  const P = (x, y, z) => V3(x * u, y * u, z * u);
  // ground and brook
  const ground = still(u, [[slabFlat([[0.14, -0.33], [0.8, -0.36], [1.46, -0.3], [1.48, 0.23], [0.8, 0.26], [0.14, 0.24]], 0.02, 0.008).translate(0, 0.062, 0), 0x6f9a3e]], 'ground', { glow: 0.22 });
  set.add(ground);
  const water = still(u, [[slabFlat([[0.13, -0.3], [0.27, -0.29], [0.26, -0.06], [0.4, 0.04], [0.68, 0.06], [0.7, 0.22], [0.42, 0.27], [0.14, 0.24], [0.13, 0.05]], 0.006, 0.002).translate(0, 0.085, 0), 0x3fb2e0]], 'water', { glow: 0.55, roughness: 0.15 });
  set.add(water);
  const stones = [];
  [[0.29, -0.26], [0.3, -0.17], [0.29, -0.08], [0.34, -0.005], [0.45, 0.04], [0.56, 0.04], [0.66, 0.055], [0.715, 0.11], [0.72, 0.19], [0.62, 0.245], [0.16, 0.245], [0.14, -0.31], [0.2, -0.3]].forEach(([x, z], i) =>
    stones.push([ball(0.032 + 0.012 * rand(i, 1), x, gy(z) + 0.006, z, 1.25, 0.65, 0.9), [0x9b978c, 0x827e76, 0xaaa294][i % 3]]));
  // grass tufts, reeds, bushes behind
  for (let i = 0; i < 46; i++) { const x = 0.34 + rand(i, 2) * 1.08, z = -0.31 + rand(i, 3) * 0.5; if (x < 0.74 && z > -0.03) continue; const y = gy(z), h = 0.025 + 0.03 * rand(i, 4);
    for (const k of [-1, 0, 1]) stones.push([tube([[x + k * 0.008, y, z], [x + k * 0.017, y + h * 0.7, z], [x + k * 0.032, y + h * (1 - 0.2 * Math.abs(k)), z]], 0.0038, 6), k ? 0x86b344 : 0x5f8c30]); }
  for (let i = 0; i < 9; i++) { const x = 0.15 + i * 0.016 + rand(i, 5) * 0.012, z = -0.32 + 0.02 * (i % 3), h = 0.2 + 0.18 * rand(i, 6), l = (rand(i, 7) - 0.5) * 0.07;
    stones.push([tube([[x, gy(z), z], [x + l * 0.3, gy(z) + h * 0.6, z], [x + l, gy(z) + h, z]], 0.005, 10), 0x4f7a2c]); if (i % 3 === 1) stones.push([ball(0.014, x + l * 0.9, gy(z) + h - 0.025, z, 1, 3, 1), 0x6b4224]); }
  for (const [cx, cz, r, n] of [[0.66, -0.31, 0.1, 90], [0.82, -0.33, 0.13, 130], [1.34, -0.29, 0.14, 150]]) {
    stones.push([ball(r * 0.82, cx, gy(cz) + r * 0.45, cz, 1.2, 0.9, 0.6), 0x2f5a27]);
    for (let i = 0; i < n; i++) { const a = rand(i, cx) * 6.283, b = rand(i, cz + 9) * 1.45, x = cx + Math.cos(a) * Math.cos(b) * r * 1.15, y = gy(cz) + r * 0.4 + Math.sin(b) * r * 0.85, z = cz + Math.abs(Math.sin(a)) * Math.cos(b) * r * 0.65;
      stones.push([ball(0.022, 0, 0, 0, 1, 0.6, 0.35, 8).rotateZ(a * 2).translate(x, y, z), [0x4c8534, 0x63a03c, 0x3d722e][i % 3]]); }
  }
  set.add(still(u, stones, 'scenery', { glow: 0.24 }));
  // the stump table
  const SX = 1.14, SZ = 0.11, top = gy(SZ) + 0.17;
  const bark = lathe([[0.001, -0.02], [0.2, -0.015], [0.165, 0.02], [0.145, 0.07], [0.14, 0.14], [0.15, 0.163], [0.13, 0.17], [0.001, 0.17]], 0.9, 48);
  { const p = bark.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = p.getY(i) < 0.165 ? 1 + 0.045 * Math.sin(a * 17) + 0.025 * Math.sin(a * 29 + 1) : 1; p.setXYZ(i, p.getX(i) * f, p.getY(i), p.getZ(i) * f); } bark.computeVertexNormals(); }
  const stump = still(u, [[bark, 0x6e4a2a], [ball(0.132, 0, 0.168, 0, 1, 0.04, 0.9, 40), 0xd4ab72], ...[0.035, 0.065, 0.097].map((r) => [ring(r, 0.0028, 0.008, 0.174, 0, 0.9), 0xa87c4a])], 'stump', { glow: 0.24 });
  stump.position.copy(P(SX, gy(SZ), SZ)); set.add(stump);
  const rac = raccoon(u); set.add(rac.group); rac.group.scale.setScalar(1.2);
  stump.scale.set(1.1, 1, 1.1);
  // stepping stones from the brook to the table, tipped up so their wet prints show
  const STEPS = [0.66, 0.755, 0.85, 0.945], TIP = 0.85, stepY = (i) => gy(0.17) + 0.045;
  set.add(still(u, STEPS.map((x, i) => [ball(0.052, 0, 0, 0, 0.95, 0.3, 1.15).rotateX(TIP).translate(x, stepY(i), 0.17), [0xeae4d0, 0xddd6c2][i % 2]]), 'steps', { glow: 0.3 }));
  // a little fall feeding the brook
  const rocks = []; [[0.185, 0.25, 0.06], [0.33, 0.23, 0.055], [0.18, 0.13, 0.08], [0.34, 0.11, 0.075], [0.26, 0.3, 0.045]].forEach(([x, y, r], i) => rocks.push([ball(r, x, y, -0.25, 1.1, 0.9, 0.8), i % 2 ? 0x827e76 : 0x9b978c]));
  rocks.push([tube([[0.255, 0.27, -0.21], [0.257, 0.235, -0.17], [0.262, 0.14, -0.16], [0.268, 0.07, -0.14]], 0.036, 20), 0xa8e4fa]);
  set.add(still(u, rocks, 'fall', { glow: 0.28 }));
  const foam = many([[G.sphere(0.012 * u), 0xf4fdff]], 18, 0.9); set.add(foam);
  const nap = leafNapkin(u); rac.torso.add(nap);
  const whole = apple(u, false), bitten = apple(u, true), next = apple(u, false); set.add(whole, bitten, next); next.scale.setScalar(0.9);
  // water: glints, rings round the paws, drops; wet prints; the stepping light
  const glints = many([[G.sphere(0.016 * u, 0, 0, 0, 1.6, 0.12, 0.3), 0xe8fbff]], 14, 1); set.add(glints);
  const rings = [0, 1, 2].map((i) => { const m = still(u, [[ring(0.05, 0.0028), 0xdff6ff]], 'ripple' + i, { glow: 0.8 }); set.add(m); return m; });
  const drops = many([[G.sphere(0.011 * u, 0, 0, 0, 0.9, 1.25, 0.9), 0xbfe9ff]], 16, 1); drops.userData.flies = true; set.add(drops);
  const INK = 0x24586e, print = [[ball(0.022, -0.006, 0, 0, 1, 0.12, 1.05), INK]];
  for (let k = 0; k < 4; k++) print.push([ball(0.01, 0.028 - Math.abs(k - 1.5) * 0.006, 0, (k - 1.5) * 0.02, 1.5, 0.2, 0.85), INK]);
  const prints = [0, 1, 2, 3].map((i) => { const m = still(u, print.map(([g, c]) => [g.clone().translate(0, 0.019, 0).rotateX(TIP), c]), 'print' + i, { glow: 0.2, roughness: 0.08 }); m.position.copy(P(STEPS[i], stepY(i), 0.17)); set.add(m); return m; });
  const shine = many([[G.sphere(0.007 * u), 0xffffff]], 4, 1); set.add(shine);
  const lamp = glow(u, { color: 0xffd860, w: 0.46, h: 0.46, power: 1.5 }); set.add(lamp);
  const sh = shadow(u, { w: 0.34, d: 0.2 }); set.add(sh);
  const fadeR = fader(rac.group), fadeA = [whole, bitten].map(fader), fadeP = prints.map(fader);
  const tmp = V3(), a0 = V3(), a1 = V3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const go = between(v, 3.75, 5.05), g = lerp(go, S(go), 0.5), walk = inOut(v, 3.6, 0.25, 4.9, 0.25), sit = S(between(v, 5.0, 5.4));
    const fresh = v < 0.4 ? v / 0.4 : 1 - between(v, 9.55, 9.93), back = v > 9.96;
    const gg = back ? 0 : g, x = lerp(0.43, SX, gg), z = lerp(-0.02, -0.07, gg), phase = g * 4.5;
    const wash = back ? 1 : 1 - S(between(v, 1.6, 1.95)), shake = inOut(v, 1.8, 0.2, 2.4, 0.2), check = inOut(v, 2.45, 0.35, 3.5, 0.3);
    const tie = inOut(v, 5.15, 0.3, 5.75, 0.25), reach = S(between(v, 5.9, 6.3)), lift = S(between(v, 6.35, 6.75)), ate = back ? 0 : between(v, 6.95, 6.96);
    const chew = inOut(v, 7.1, 0.3, 8.3, 0.3), brookLook = inOut(v, 7.9, 0.45, 8.7, 0.4), nextLook = inOut(v, 8.8, 0.35, 9.5, 0.3);
    rac.group.position.copy(P(x, gy(z) + 0.012 * Math.abs(Math.sin(phase * Math.PI * 2)) * walk, z));
    rac.group.rotation.y = back ? -0.15 : lerp(lerp(-0.15, 0.85, S(between(v, 3.5, 3.9))), -0.12, S(between(v, 4.85, 5.3)));
    rac.group.rotation.z = 0.05 * Math.sin(phase * Math.PI * 2) * walk;
    const feet = [-1, 1].map((s) => { const f = phase + (s > 0 ? 0.5 : 0); return [s * 0.075, 0.075 * 0 + 0.045 * Math.max(0, Math.sin(f * 6.283)) * walk, 0.02 + 0.04 * Math.cos(f * 6.283) * walk + 0.05 * sit * (back ? 0 : 1)]; });
    // paws
    const rub = Math.sin(v * 13), rub2 = Math.cos(v * 13);
    const hand = (s) => {
      const h = [s * 0.14, 0.14, 0.07];                                                                     // at rest by the sides
      const mix = (to, k) => { for (let i = 0; i < 3; i++) h[i] = lerp(h[i], to[i], k); };
      mix([s * 0.03 + rub * 0.017, 0.055 + s * rub2 * 0.022, 0.16 + s * rub * 0.008], wash);
      mix([s * 0.105 + Math.sin(v * 38) * 0.018 * s, 0.2 + Math.sin(v * 38 + s) * 0.022, 0.17], shake);
      mix([s * 0.175, 0.36 + 0.012 * Math.sin(v * 3 + s), 0.15], check);
      h[1] += 0.02 * Math.sin(phase * 6.283) * s * walk;
      mix([s * 0.06, 0.29, 0.15], tie);
      if (!back) { mix([s * 0.075 - 0.045, lerp(0.21, 0.238, lift), lerp(0.18, 0.19, lift)], reach); mix([s * 0.075 - 0.02, 0.235, 0.19], Math.max(brookLook, nextLook) * 0.7); }
      return h;
    };
    const Lh = hand(-1), Rh = hand(1);
    rac.pose({ crouch: Math.max(wash, 0.8 * shake, back ? 0 : 0.3 * sit), L: Lh, R: Rh, feet, wag: 0.25 * Math.sin(v * 1.26) + 0.3 * Math.sin(phase * 6.283) * walk,
      headX: 0.34 * wash + 0.1 * check + 0.2 * reach * (1 - lift) + 0.06 * Math.sin(v * 16) * chew + 0.3 * nextLook,
      headY: -0.45 * check * Math.sin((v - 2.45) * 5) - 0.75 * brookLook + 0.5 * nextLook, headZ: 0.12 * check * Math.sin((v - 2.45) * 5) + 0.05 * Math.sin(v * 8) * chew,
      blink: Math.max(bump(v, 1.1, 0.2), bump(v, 3.2, 0.2), bump(v, 6.95, 0.5), bump(v, 8.75, 0.2)), rot: [-1.5 * check - 0.5 * tie - 0.9 * reach, 0.5 * check + 1.0 * reach] });
    const on = back ? 0 : S(between(v, 5.45, 5.7));
    nap.scale.setScalar(Math.max(1e-3, on)); nap.visible = on > 0.01; nap.position.set(0, 0.272 * u, 0.135 * u); nap.rotation.x = -0.12;
    // the apple: on the stump, then between the paws
    rac.group.updateMatrix();
    a0.copy(P(SX - 0.04, top + 0.062, SZ + 0.02));
    a1.set((Lh[0] + Rh[0]) / 2 * u, ((Lh[1] + Rh[1]) / 2 + 0.008) * u, ((Lh[2] + Rh[2]) / 2 + 0.012) * u).applyMatrix4(rac.group.matrix);
    const held = back ? 0 : S(between(v, 6.3, 6.4));
    for (const m of [whole, bitten]) { m.position.lerpVectors(a0, a1, held); m.rotation.set(0.1, 0, 0.12 * held); }
    fadeA.forEach((f) => f(fresh)); whole.visible = whole.visible && !ate; bitten.visible = bitten.visible && ate > 0;
    next.position.copy(P(SX + 0.095, top + 0.055, SZ)); next.rotation.y = 0.4;
    fadeR(fresh); sh.position.copy(P(x, gy(z) + 0.014, z + 0.01)); sh.rotation.x = TILT; sh.set(fresh);
    // water
    for (let i = 0; i < 14; i++) { const f = (rand(i, 11) + (v / LOOP) * 2) % 1, gz = -0.01 + 0.24 * rand(i, 12) , gx = 0.16 + f * 0.5; const zz = i < 4 ? -0.28 + 0.24 * f : Math.max(0.09, gz);
      glints.set(i, (i < 4 ? 0.19 + 0.04 * rand(i, 13) : gx) * u, (gy(zz) + 0.012) * u, zz * u, Math.sin(Math.PI * f)); }
    glints.commit();
    rings.forEach((m, i) => { const f = (v * 1.1 + i / 3) % 1, k = wash * (back ? 0 : 1) + (back ? fresh : 0); m.position.copy(P(0.43, gy(0.15) + 0.016, 0.16)); m.rotation.x = TILT; m.scale.setScalar(0.5 + f * 2); m.visible = k * (1 - f) > 0.15; });
    for (let i = 0; i < 16; i++) { const f = between(v, 1.92 + rand(i, 1) * 0.35, 2.45 + rand(i, 2) * 0.35), s = i % 2 ? 1 : -1, vx = s * (0.04 + 0.16 * rand(i, 3)), y0 = gy(0) + 0.16;
      drops.set(i, (0.43 + s * 0.12 + vx * f) * u, (y0 + (0.12 + 0.2 * rand(i, 4)) * f - 0.42 * f * f) * u, 0.16 * u, f > 0 && f < 1 ? 1.15 - 0.4 * f : 0); }
    drops.commit();
    for (let i = 0; i < 18; i++) { const f = (v * (0.8 + 0.5 * rand(i, 21)) + rand(i, 22)) % 1, k = back ? 0 : wash * (v < 0.4 ? v / 0.4 : 1);
      foam.set(i, (0.43 + (rand(i, 23) - 0.5) * (0.17 + 0.08 * f)) * u, (gy(0.19) + 0.025 + 0.13 * f) * u, (0.2 + 0.02 * rand(i, 24)) * u, k * Math.sin(Math.PI * f) * (0.5 + 0.9 * rand(i, 25))); }
    foam.commit();
    // prints appear as the raccoon passes, and keep shining
    prints.forEach((m, i) => { const born = between(v, 4.15 + i * 0.2, 4.35 + i * 0.2); fadeP[i](born * (1 - between(v, 9.55, 9.93))); });
    for (let i = 0; i < 4; i++) { const p = prints[i].position, k = Math.max(0, Math.sin(v * 3.77 * 1 + i * 1.3)) * between(v, 5.0, 5.4) * (1 - between(v, 9.4, 9.6)); shine.set(i, p.x - 0.008 * u, p.y + 0.03 * u, p.z + 0.02 * u, k); }
    shine.commit();
    const li = back ? 0 : S(between(v, 3.15, 4.35)), lx = lerp(0.43, SX, li);
    lamp.position.copy(P(lx, 0.2 + 0.14 * Math.abs(Math.sin(li * Math.PI * 3)), -0.14)); lamp.set(0.85 * fresh);
  } };
}
export const SCENES = { 'q-first-then': make };
