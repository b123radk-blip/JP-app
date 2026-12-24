// 大事 important (w1413940): 大事な卵を雨から守ります. Blue dusk in an old apple tree. A thrush counts its three glowing
// eggs (0.4..1.7), turns one (1.8..2.4), tucks down against it (2.4..3.0); wind and rain come (2.8); it opens both wings
// over the nest like a roof and presses down (3.2..4.0) and holds there while the water runs off it, blinking, the eggs
// dry and golden beneath (4.0..7.4). The rain thins, a sunbeam (7.6), it folds its wings (8.0), shakes (8.4..9.0) and
// looks at all three again (9.0..9.9).
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow, beam, mist } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';
import { tree, nest, egg, thrushBody, thrushHead, wing, arch, blade, down } from './q-nest-in-rain-parts.js';

const LOOP = 10, CX = 0.77, NY = 0.36, DROPS = 340, BEADS = 26, K = 1.3;
const EGGS = [[CX - 0.105, 0.392, 0.07, 0.3], [CX + 0.004, 0.388, 0.115, -0.08], [CX + 0.11, 0.395, 0.068, -0.32]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const sway = new THREE.Group(); sway.name = 'sway'; sway.position.copy(L(CX, 0, -0.08)); group.add(sway);
  const Q = (x, y, z) => new THREE.Vector3((x - CX) * u, y * u, (z + 0.08) * u);              // in the swaying tree
  const wood = tree(u); wood.position.copy(Q(0, 0, 0)); sway.add(wood);
  const close = new THREE.Group(); close.name = 'nest-and-bird'; close.scale.setScalar(K); close.position.copy(Q(CX, NY, 0)).multiplyScalar(1 - K); sway.add(close);   // larger than life, about the nest
  const home = nest(u); home.position.copy(Q(CX, NY, 0.035)); home.rotation.x = 0.2; close.add(home);
  const eggs = EGGS.map(([x, y, z, rz], i) => { const e = egg(u, i); e.position.copy(Q(x, y, z)); e.rotation.z = rz; e.scale.setScalar(1.08); close.add(e); return e; });
  const bird = new THREE.Group(); bird.name = 'thrush'; close.add(bird);
  const body = thrushBody(u); bird.add(body);
  const head = thrushHead(u); bird.add(head);
  const wings = [-1, 1].map((s) => { const w = wing(u, s); bird.add(w); return w; });
  const tuft = down(u); close.add(tuft);
  const warm = glow(u, { color: 0xffb13c, w: 0.7, h: 0.42, power: 1.2 }); warm.position.copy(Q(CX, 0.4, 0.03)); close.add(warm);
  const cool = glow(u, { color: 0x55fff0, w: 0.44, h: 0.24 }); cool.position.copy(Q(CX, 0.38, 0.17)); close.add(cool);
  const rain = many([[new THREE.CapsuleGeometry(0.0026 * u, 0.07 * u, 2, 5), 0xa9c8ee]], DROPS, 0.55); rain.userData.flies = true; group.add(rain);
  const beads = many([[G.sphere(0.0085 * u), 0xd4ecff]], BEADS + 18, 0.7); beads.userData.flies = true; bird.add(beads);
  const flying = many(blade(u), 16, 0.25); flying.material.side = THREE.DoubleSide; flying.userData.flies = true; group.add(flying);
  [[0.75, 0.66, 1.25, 0x49658a, 0.42], [1.05, 0.95, 0.8, 0x6a86a8, 0.3], [0.62, 0.2, 0.9, 0x3b5474, 0.35]].forEach(([x, y, w, color, k]) => { const g = glow(u, { color, w, h: w * 0.8, power: 1.3 }); g.position.copy(L(x, y, -0.34)); g.set(k); group.add(g); });
  const fog = mist(u, { color: 0x7f9ab8, w: 1.3, h: 0.5 }); fog.position.copy(L(0.85, 0.3, -0.33)); group.add(fog);
  const sun = beam(u, { len: 1.05, r0: 0.04, r1: 0.3, color: 0xffc050 }); sun.position.copy(L(1.35, 1.12, -0.24)); sun.rotation.z = Math.PI + 0.9; group.add(sun);

  // the head looks down at egg i from the nest's far side
  const REST = [CX, 0.645, -0.04], PRESS = [CX, 0.592, -0.005];
  const at = (i) => [EGGS[i][0] + (CX - EGGS[i][0]) * 0.15, 0.5, 0.075];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const storm = between(v, 2.7, 3.7) * (1 - between(v, 7.1, 8.1));
    const spread = EASE.smooth(between(v, 3.15, 3.95)) * (1 - EASE.smooth(between(v, 7.9, 8.55)));
    const shake = wobble(v, 8.5, 0.6, 7);
    sway.rotation.z = storm * (0.022 * Math.sin(ph * 6.283 * 7) + 0.01 * Math.sin(ph * 6.283 * 17));
    // counting: the head dips to one egg after another; turning one; pushing down against it; and again at the end
    const dips = [[inOut(v, 0.35, 0.22, 0.6, 0.2), 0], [inOut(v, 0.85, 0.2, 1.08, 0.18), 1], [inOut(v, 1.3, 0.2, 1.52, 0.2), 2],
      [inOut(v, 1.8, 0.25, 2.25, 0.2), 2], [inOut(v, 2.45, 0.25, 2.9, 0.25), 0], [inOut(v, 8.95, 0.18, 9.12, 0.15), 0], [inOut(v, 9.28, 0.16, 9.45, 0.15), 1], [inOut(v, 9.6, 0.16, 9.77, 0.18), 2]];
    const up = REST.map((c, i) => lerp(c, PRESS[i], spread)), pos = up.slice();
    let low = 0, yaw = 0;
    for (const [k, i] of dips) if (k > 0) { low += k; yaw += (EGGS[i][0] - CX) * k * 5; const e = at(i); pos.forEach((c, j) => { pos[j] = c + (e[j] - up[j]) * k; }); }
    low = Math.min(1, low);
    const nudge = inOut(v, 1.95, 0.15, 2.2, 0.15);
    head.position.set((pos[0] - CX) * u + nudge * 0.018 * Math.sin((v - 2) * 22) * u, pos[1] * u, (pos[2] + 0.08) * u);
    head.rotation.set(0.62 * low + 0.14 * spread, yaw + (0.45 - 0.45 * low) * (1 - 0.35 * spread) + 0.35 * shake, -0.1 * low + 0.3 * shake);
    head.scale.setScalar(1.08);
    // the body leans after it, settles lower when the wings are out
    const bx = (pos[0] - CX) * 0.12, by = lerp(0.505, 0.47, spread) - 0.05 * low, bz = -0.105 + 0.05 * low;
    body.position.set(bx * u, by * u, (bz + 0.08) * u); body.rotation.set(0.3 * low, 0.12 * shake, -bx * 2 + 0.16 * shake);
    body.scale.set(1 + 0.08 * spread + 0.06 * Math.abs(shake) + 0.1 * low, 1 - 0.04 * spread - 0.2 * low, 1);
    wings.forEach((w, i) => {
      const s = i ? 1 : -1;
      w.position.set(bx * u, by * u, (bz + 0.08) * u); w.rotation.z = s * (0.25 * Math.abs(shake) + 0.06 * bump(v, 3.0, 0.4)) - bx * 2;
      w.morphTargetInfluences[0] = Math.min(1, spread + 0.3 * Math.abs(shake));
    });
    head.userData.eyes.children[0].scale.y = 1 - 0.9 * Math.min(1, bump(v, 4.9, 0.25) + bump(v, 6.3, 0.25) + bump(v, 2.6, 0.16));
    // the eggs: one is turned over, and back while it shakes itself
    const turn = EASE.smooth(between(v, 1.95, 2.3)) * (1 - EASE.smooth(between(v, 8.5, 9.0)));
    eggs[2].rotation.set(0, turn * 2.4, EGGS[2][3] + 0.45 * turn);
    eggs.forEach((e, i) => { e.material.emissiveIntensity = 0.55 + 0.12 * Math.sin(ph * 6.283 * 3 + i * 2) + 0.12 * spread; });
    const push = EASE.smooth(between(v, 2.55, 2.85)) * (1 - EASE.smooth(between(v, 8.5, 9.0)));
    tuft.position.copy(Q(lerp(CX - 0.235, CX - 0.165, push), lerp(0.41, 0.36, push), lerp(0.13, 0.085, push)));
    warm.set(0.1 + 0.75 * spread, ph); cool.set(0.2 + 0.08 * spread, ph);
    // rain: none where the wings keep it off
    for (let i = 0; i < DROPS; i++) {
      const f = (ph * (11 + (i % 4)) + rand(i, 2)) % 1, z = -0.24 + rand(i, 3) * 0.46;
      const x = 0.2 + rand(i, 1) * 1.28 - 0.2 * f, y = 1.18 - 1.18 * f, dx = Math.abs(x - CX) / K, roof = NY + K * (0.33 - 1.9 * dx * dx);
      const dry = spread > 0.5 && dx < 0.39 && y < roof;
      const q = L(x, y, z), on = i < DROPS * storm && !dry && x > 0.16;
      rain.set(i, q.x, q.y, q.z, on ? 1 : 0, -0.17);
    }
    rain.commit();
    // beads running out along the wings and dropping from their tips; a few splashes on the head
    const wet = spread * between(v, 3.6, 4.4) * (1 - between(v, 7.5, 7.95));
    for (let i = 0; i < BEADS; i++) {
      const s = i % 2 ? 1 : -1, f = (ph * 9 + rand(i, 5)) % 1, run = Math.min(1, f / 0.72), fall = Math.max(0, f - 0.72) / 0.28, a = arch(s, run * (0.75 + 0.25 * rand(i, 6)));
      beads.set(i, (bx + a[0] + s * 0.02 * fall) * u, (by + a[1] + 0.028 - 0.3 * fall * fall) * u, (bz + 0.08 + a[2] + 0.03) * u, wet * (0.55 + 0.6 * rand(i, 7)) * (fall > 0 ? 1 - 0.5 * fall : Math.min(1, f * 6)));
    }
    for (let i = 0; i < 18; i++) {
      const f = (ph * 17 + rand(i, 8)) % 1, s = (rand(i, 9) - 0.5) * 2, a = arch(Math.sign(s), Math.abs(s));
      beads.set(BEADS + i, (bx + a[0] + 0.03 * f * s) * u, (by + a[1] + 0.035 + 0.14 * f * (1 - f)) * u, (bz + 0.1 + a[2]) * u, wet * 0.6 * (1 - f));
    }
    beads.commit();
    for (let i = 0; i < 16; i++) {
      const f = (ph * (3 + (i % 3)) + rand(i, 12)) % 1, q = L(1.45 - 1.25 * f, 0.25 + rand(i, 13) * 0.75 - 0.25 * f + 0.07 * Math.sin(f * 14 + i), i % 2 ? -0.24 : 0.2 * rand(i, 14) - 0.24);
      flying.set(i, q.x, q.y, q.z, i < 16 * between(v, 2.6, 3.4) * (1 - between(v, 6.8, 7.8)) ? Math.sin(Math.PI * f) * 1.3 : 0, f * 17 + i, f * 11, f * 7);
    }
    flying.commit();
    fog.set(0.22 + 0.3 * storm, ph);
    sun.set(1.4 * inOut(v, 7.5, 0.7, 9.2, 0.8), ph);
  } };
}
export const SCENES = { 'q-nest-in-rain': make };
