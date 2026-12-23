// かたかな katakana (w1511600): on a dark workshop wall, straight bars of brushed steel spin in one by one and snap
// into place with a spark, stroke by stroke: カ タ カ ナ. Loop 10 s: 0.2-5.0 the nine strokes land; 5.0-8.9 the four
// steel letters stand while a light crosses their edges (twice); 8.9-10 the bars lift off again.
import * as THREE from 'three';
import { acts, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow } from './scene-kit.js';
import { strokes, steelMaterial, wall, CX, CY } from './q-kana-steel-parts.js';

const LOOP = 10, FLY = 0.55, N = 7;              // N sparks per bar end

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  root.add(wall());
  const sweep = { value: -1 }, bars = strokes(steelMaterial(sweep));
  bars.forEach((b) => root.add(b.mesh));
  const sparks = many([[G.capsule(0.0032, 0.022), 0xffb54a]], bars.length * 2 * N, 1);
  sparks.userData.flies = true; root.add(sparks);
  const flashes = bars.map(() => { const g = glow(1, { color: 0xffa640, w: 0.13, h: 0.13 }); root.add(g.mesh || g); return g; });
  const lamp = glow(1, { color: 0x5f86c8, w: 1.25, h: 0.75 }); (lamp.mesh || lamp).position.set(0.8, 0.6, -0.095); root.add(lamp.mesh || lamp);
  const warm = [0.5, 1.1].map((x) => { const g = glow(1, { color: 0xffb968, w: 0.5, h: 0.34 }); (g.mesh || g).position.set(x, 0.8, -0.094); root.add(g.mesh || g); return g; });
  const start = bars.map((b, i) => 0.2 + i * 0.45 + b.letter * 0.18);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    sweep.value = v > 5.2 && v < 6.6 ? lerp(0.2, 1.9, between(v, 5.2, 6.6)) : v > 7.3 && v < 8.7 ? lerp(0.2, 1.9, between(v, 7.3, 8.7)) : -1;
    lamp.set(0.35, v / LOOP); warm.forEach((g) => g.set(0.42, v / LOOP));
    bars.forEach((b, i) => {
      const inK = between(v, start[i], start[i] + FLY), outK = between(v, 8.95 + (8 - i) * 0.04, 9.6 + (8 - i) * 0.04);
      const k = inK * (1 - outK), e = k * k * (3 - 2 * k) * 0.35 + k * k * k * 0.65, away = 1 - e;
      const land = start[i] + FLY, hit = bump(v, land, 0.18);
      const ox = 0.04 + rand(i, 1) * 0.2, oy = (rand(i, 2) > 0.35 ? 1 : -0.6) * (0.2 + rand(i, 3) * 0.2);
      b.mesh.position.set(b.x + ox * away, Math.max(0.12, b.y + oy * away), 0.3 * away - 0.066);
      b.mesh.rotation.set(0, away * 1.3 * (i % 2 ? 1 : -1), away * 7.85 * (i % 2 ? -1 : 1));
      const sc = Math.min(1, k * 3.5); b.mesh.visible = sc > 0.001;
      b.mesh.scale.set(sc * (1 + 0.07 * hit), sc * (1 + 0.07 * hit), sc);
      const age = v - land, glowK = age >= 0 && age < 0.4 ? (1 - age / 0.4) : 0;
      b.ends.forEach(([ex, ey], j) => {
        for (let s = 0; s < N; s++) {
          const id = (i * 2 + j) * N + s, a = rand(id, 4) * Math.PI * 2, sp = 0.12 + rand(id, 5) * 0.22;
          const d = sp * Math.max(0, age) * (1 - Math.max(0, age) * 0.8);
          const vx = Math.cos(a), vy = Math.sin(a);
          sparks.set(id, ex + vx * d, ey + vy * d - 0.35 * age * age * glowK, 0.0, glowK > 0 ? glowK * (0.6 + rand(id, 6) * 0.6) : 0, Math.atan2(vy, vx) - Math.PI / 2);
        }
      });
      const f = flashes[i];
      (f.mesh || f).position.set(b.ends[1][0], b.ends[1][1], -0.02); (f.mesh || f).visible = glowK > 0;
      f.set(glowK * 0.8, 0);
    });
    sparks.commit();
  } };
}
export const SCENES = { 'q-kana-steel': make };
