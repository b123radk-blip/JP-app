// すっかり completely (w1006110): a garden on a winter evening, full of colour (0-0.8 s). Snow comes down softly: first a dust
// the colours show through, then thing after thing goes white and round (lawn, bench, barrow, can as a white bird, house,
// fence, bush, dwarf, table). The apple is the last red thing but the tip of the dwarf's cap; both go by 6.9 s. The all-white
// garden holds to 9 s, then the snow draws back and the colours return. Loop 10 s.
import * as THREE from 'three';
import { acts, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { glow } from './scene-kit.js';
import { gy, ground, fence, house, birdhouse, bush, bench, barrow, can, dwarf, capTip, table, apple } from './q-all-white-garden-parts.js';
const LOOP = 10, smooth = (x) => x * x * (3 - 2 * x);
// each thing and the seconds in which it goes under
const WHEN = [[ground, 0.9, 3.8], [bench, 1.4, 3.5], [barrow, 1.7, 4.0], [house, 1.7, 4.5], [fence, 2.0, 4.0], [can, 2.3, 4.3], [birdhouse, 2.4, 4.5], [bush, 2.6, 4.7], [table, 2.6, 4.3], [dwarf, 2.9, 5.0], [apple, 4.6, 6.2], [capTip, 5.9, 6.9]];
// the helpers and the fruit are a little larger than life: the last red points must read
const BIG = new Map([[dwarf, [1.25, 0.33, 0.17]], [capTip, [1.6, 0.33, 0.17, 0.264, 0.066]], [table, [1.2, 0.64, 0.18]], [apple, [1.5, 0.64, 0.18, 0.148, 0.033]]]);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const yard = new THREE.Group(); yard.name = 'garden'; yard.position.copy(L(0, 0, 0)); group.add(yard);
  const things = WHEN.map(([build, a, b]) => { const m = build(u); yard.add(m); const big = BIG.get(build); if (big) { const [k, x, z, py = 0, rise = 0] = big; m.scale.setScalar(k); m.position.set(x, gy(z) + py, z).multiplyScalar(u * (1 - k)); m.position.y += rise * u; } return { m, a, b }; });
  const warm = glow(u, { color: 0xffb040, w: 0.26 }); warm.position.copy(L(1.045, gy(-0.31) + 0.16, -0.235)); group.add(warm);
  const N = 150, flakes = many([[new THREE.SphereGeometry(0.0065 * u, 8, 6), 0xdfe8ff]], N, 0.8); flakes.userData.flies = true; flakes.name = 'snowfall'; group.add(flakes);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, melt = smooth(between(v, 9.1, 9.98));
    const dust = smooth(between(v, 0.7, 1.9)) * (1 - melt);
    for (const { m, a, b } of things) { m.material.uniforms.uK.value = smooth(between(v, a, b)) * (1 - melt); m.material.uniforms.uDust.value = dust; }
    warm.set(0.55 * (1 - smooth(between(v, 2.6, 4.5)) * (1 - melt)));
    const falling = smooth(between(v, 0.35, 1.7)) * (1 - 0.75 * smooth(between(v, 6.6, 8.1))) * (1 - melt);
    const low = L(0, 0, 0);
    for (let i = 0; i < N; i++) {
      const x = 0.18 + rand(i, 1) * 1.24, z = -0.36 + rand(i, 2) * 0.68, floor = gy(z), h = 1.12 - floor, turns = 2 + (i % 2), f = (rand(i, 3) + turns * v / LOOP) % 1;
      const s = falling * (0.6 + rand(i, 4) * 0.8) * Math.min(1, f * 8, (1 - f) * 8) * (i / N < 0.3 + 0.7 * falling ? 1 : 0);
      const px = x + 0.02 * Math.sin(v / LOOP * Math.PI * 6 + i);
      flakes.set(i, low.x + px * u, low.y + (floor + h * (1 - f)) * u, low.z + z * u, s);
    }
    flakes.commit();
  } };
}
export const SCENES = { 'q-all-white-garden': make };
