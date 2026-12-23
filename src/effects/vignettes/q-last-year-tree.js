// 去年 last year (w1231690): one garden twice, two leaves of an open album. Left, an old brown photograph with a white
// border: a man in a straw hat digs (0.3-2.2), sets in a tiny sapling (2.2-3.2), treads the earth (3.3-4.2), waters it
// (4.3-5.6). Right, now, in colour: the same wall, fence and bench, a blossoming tree on the same spot, the same man on
// the bench looking over at the photo. A wind goes left to right (5.7) and the tree rustles; he looks up. Held to 9.5. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { pillow, still, ball } from './toy-people-kit.js';
import { glow, fader } from './scene-kit.js';
import { garden, leaf, sepia, blossomTree, sapling, strawHat, spade, wateringCan } from './q-last-year-tree-parts.js';

const LOOP = 10, S = 0.62, HOLE = [-0.005, 0.045], WAIT = [0.085, 0.085];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const tableTop = still(u, [[pillow(1.31, 0.05, 0.42, 0.14).translate(0.782, -0.012, 0.01), 0x7a4a2c], [pillow(0.03, 0.89, 0.02, 0.6).translate(0.782, 0.48, -0.15), 0x1f332d]], 'table', { glow: 0.25 });
  tableTop.position.copy(L(0, 0, 0)); group.add(tableTop);
  const page = (x, yaw, old) => { const g = new THREE.Group(); g.position.copy(L(x, 0.075, 0)); g.rotation.set(0.07, yaw, 0); group.add(g); g.add(leaf(u, old), garden(u)); return g; };
  const then = page(0.475, 0.05, true), now = page(1.09, -0.08, false);

  const person = () => {
    const m = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x3f74c0, bottom: 0x55483c, shoes: 0x4a2e22, mustache: true });
    m.group.scale.setScalar(S); m.head.add(strawHat(u, m.dims.headR / u, m.dims.headY / u)); return m;
  };
  const man = person(), me = person(); then.add(man.group); now.add(me.group);
  const tool = spade(u), can = wateringCan(u); man.group.add(tool, can);
  const tree = sapling(u); tree.scale.setScalar(0.88); then.add(tree);
  const soil = still(u, [[ball(0.05, 0, 0, 0, 1.15, 0.36, 0.8), 0x4a3020]], 'hole'); soil.position.copy(P(HOLE[0], 0, HOLE[1])); then.add(soil);
  const heap = still(u, [[ball(0.038, 0, 0, 0, 1.2, 0.7, 1), 0x7a5434], [ball(0.02, 0.028, 0.006, 0.018), 0x6a4428]], 'heap'); heap.position.copy(P(HOLE[0] - 0.035, 0, 0.13)); then.add(heap);
  const clods = many([[G.sphere(0.012 * u), 0x6a4428]], 6, 0.3); clods.userData.flies = true; then.add(clods);
  const drops = many([[G.sphere(0.006 * u, 0, 0, 0, 1, 1.8, 1), 0xe8f6ff]], 16, 0.9); drops.userData.flies = true; then.add(drops);
  sepia(then);
  const fades = [man.group, tree, heap, soil].map(fader);

  const big = blossomTree(u, rand); big.group.position.copy(P(-0.02, 0, 0.012)); now.add(big.group);
  const sun = glow(u, { color: 0xfff0b0, w: 0.28, power: 1.2 }); sun.position.copy(P(0.2, 0.775, -0.11)); now.add(sun);
  const petalGeo = G.sphere(0.012 * u, 0, 0, 0, 1.2, 0.75, 0.3);
  const petals = many([[petalGeo, 0xffc4d8]], 26, 0.6); petals.userData.flies = true; now.add(petals);
  const breeze = many([[petalGeo.clone(), 0xffd8e6]], 9, 0.7); breeze.userData.flies = true; group.add(breeze);

  // a point of the picture -> the man's own frame
  const own = (m, p) => m.group.worldToLocal(m.group.parent.localToWorld(p.clone()));
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const here = between(v, 0, 0.45) * (1 - between(v, 9.55, 9.98));
    const wind = inOut(v, 5.75, 0.6, 7.6, 1.2);

    // ---- last year ----
    const dig = inOut(v, 0.15, 0.3, 2.0, 0.25), plant = inOut(v, 2.2, 0.35, 3.0, 0.3), tread = inOut(v, 3.35, 0.3, 4.1, 0.3), pour = inOut(v, 4.35, 0.45, 5.35, 0.45);
    const near = inOut(v, 3.25, 0.35, 4.1, 0.35);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(P(lerp(-0.155, -0.082, near), 0, 0.048)); man.group.rotation.y = lerp(1.25, 0.25, between(v, 5.6, 6.2) * (1 - between(v, 9.5, 10)));
    man.legs(v * 2.4, Math.max(bump(v, 3.2, 0.5), bump(v, 4.05, 0.5), tread));
    man.hop(0.028 * u * tread * Math.abs(Math.sin((v - 3.35) * 8.5)));
    man.lean(0.3 * dig + 0.55 * plant + 0.12 * pour, 0);
    man.face(v > 5.5 ? 'smile' : 'neutral', 1); man.blink(Math.max(bump(v, 1.4, 0.18), bump(v, 6.6, 0.2)));
    man.look(0, -0.3 * Math.max(dig, plant, pour, tread) + 0.05, 0);
    then.updateWorldMatrix(true, false); man.group.updateWorldMatrix(true, false);

    // the sapling goes from beside the hole into it
    const k = EASE.smooth(between(v, 2.45, 3.05));
    tree.position.set(lerp(WAIT[0], HOLE[0], k) * u, (0.012 + 0.09 * Math.sin(Math.PI * k)) * u, lerp(WAIT[1], HOLE[1], k) * u);
    tree.rotation.z = -0.3 * wind * (1 + 0.4 * Math.sin(v * 7));

    // digging: the blade bites, lifts and throws to the heap
    const c = ((v - 0.35) / 0.55) % 1, lift = v > 0.35 && v < 2.0 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * c) : 0;
    const grip = new THREE.Vector3(0, (0.38 + 0.05 * lift) * u, 0.15 * u);
    if (dig > 0) { man.arm('R', [grip.x - 0.035 * u, grip.y, grip.z], dig); man.arm('L', [0.045 * u, grip.y - 0.07 * u, grip.z + 0.025 * u], dig); }
    if (plant > 0) { const h = own(man, tree.position.clone().add(P(0, 0.045, 0))); man.arm('R', [h.x - 0.035 * u, h.y, h.z], plant); man.arm('L', [h.x + 0.035 * u, h.y, h.z], plant); }
    if (pour > 0) man.arm('R', [-0.04 * u, 0.42 * u, 0.2 * u], pour);
    tool.visible = v < 2.15 || v > 9.3;
    const held = man.handPos('R').add(new THREE.Vector3(0.03 * u, 0, 0.012 * u));
    tool.position.copy(held); tool.rotation.set(lerp(-0.05, -0.75, lift), 0, 0);
    can.visible = pour > 0.05; can.position.copy(man.handPos('R')); can.position.z += 0.015 * u; can.rotation.set(0.6 * between(v, 4.7, 5.0) * (1 - between(v, 5.35, 5.6)), 0, 0);
    for (let i = 0; i < 6; i++) {
      const q = c - 0.45 - i * 0.02, f = v > 0.35 && v < 2.0 && q > 0 && q < 0.4 ? q / 0.4 : -1;
      clods.set(i, (lerp(HOLE[0], HOLE[0] - 0.035, f) + 0.012 * (rand(i, 2) - 0.5)) * u, (0.02 + Math.sin(Math.PI * f) * (0.09 + 0.03 * rand(i, 1))) * u, lerp(HOLE[1], 0.13, f) * u, f < 0 ? 0 : 1, 0);
    }
    clods.commit();
    heap.scale.setScalar(Math.max(0.001, between(v, 0.6, 1.9) * (1 - 0.85 * between(v, 3.35, 4.1))));
    soil.scale.setScalar(0.3 + 0.7 * between(v, 0.4, 1.6));
    // water from the rose onto the sapling
    can.updateMatrix(); man.group.updateMatrix();
    const rose = P(0, -0.035, 0.19).applyMatrix4(can.matrix).applyMatrix4(man.group.matrix);
    for (let i = 0; i < 16; i++) {
      const f = (v * 2.2 + i / 16) % 1, on = v > 4.9 && v - f / 2.2 < 5.4 && v < 5.75 ? 1 : 0;
      drops.set(i, lerp(rose.x, HOLE[0] * u + (rand(i, 1) - 0.5) * 0.05 * u, f), lerp(rose.y, 0.015 * u, f * f), lerp(rose.z, HOLE[1] * u + (rand(i, 2) - 0.5) * 0.04 * u, f), on, 0.2);
    }
    drops.commit();
    fades.forEach((f) => f(here)); tool.visible &&= here > 0.01; can.visible &&= here > 0.01;

    // ---- now ----
    const up = inOut(v, 6.0, 0.8, 9.3, 0.6), over = inOut(v, 0.4, 0.7, 5.7, 0.6);
    me.reset(); me.idle(t, LOOP); me.sit(1, 0.115 / S * u);
    me.group.position.copy(P(0.155, 0, -0.012)); me.group.rotation.y = -0.22;
    me.face('smile', 1); me.blink(Math.max(bump(v, 2.6, 0.2), bump(v, 7.8, 0.45)));
    me.look(-0.6 * over - 0.1 * up, -0.06 * over + 0.36 * up, 0.08 * up);
    big.rustle(0.08 + 0.92 * wind, v);
    sun.set(0.85, ph);
    for (let i = 0; i < 26; i++) {
      const f = (ph * (i % 3 ? 1 : 2) + rand(i, 1)) % 1, extra = i < 9 ? 1 : 0.35 + 0.65 * wind;
      const x = -0.21 + 0.24 * rand(i, 2) + 0.08 * f + 0.02 * Math.sin(f * 14 + i), y = lerp(0.52 + 0.17 * rand(i, 3), 0.012, Math.min(1, f * 1.15));
      petals.set(i, x * u, y * u, (0.02 + 0.1 * rand(i, 4)) * u, extra * Math.min(1, 8 * f, 6 * (1 - f)), f * 9 + i);
    }
    petals.commit();
    // the wind crosses from the old picture to the new one
    for (let i = 0; i < 9; i++) {
      const f = between(v, 5.6 + i * 0.09, 6.7 + i * 0.09), p = L(lerp(0.3, 1.02, f), 0.45 + 0.28 * rand(i, 1) + 0.06 * Math.sin(f * 8 + i), 0.19);
      breeze.set(i, p.x, p.y, p.z, f > 0 && f < 1 ? Math.min(1, 6 * f, 6 * (1 - f)) : 0, f * 12 + i);
    }
    breeze.commit();
  } };
}
export const SCENES = { 'q-last-year-tree': make };
