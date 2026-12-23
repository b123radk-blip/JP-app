// シャワー shower (w1061820): a dark-green tiled bathroom wall. The mixer lever goes to red (0.5-1.1 s), the pipe
// shivers, first drops (1.5 s), then the full rain shower falls from the big head (2.4-7.4 s, the key picture):
// splashes, a swirl to the drain, warm steam, fog on tiles and glass with drops drawing clear lines; the duck slides
// and sits calm under it. Lever back to blue (7.3 s), the last water falls, the fog clears. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow } from './scene-kit.js';
import { bathroom, lever, duck, streams, fogPane, glassFrame, billows, HEAD, NOZZLES, floorY } from './q-hot-shower-parts.js';

const LOOP = 10, DROPS = 130;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.position.copy(L(0, 0, 0)); group.add(set);
  const room = bathroom(u); set.add(room.g);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); set.add(o); return o; };
  const mix = lever(u); at(mix.g, 1.07, 0.62, -0.3);
  const toy = duck(u); at(toy, 0.96, 0.336, -0.03);
  const water = streams(u); set.add(water.mesh);
  const warm = glow(u, { color: 0xffc47a, w: 0.9, h: 0.9 }); at(warm, 0.8, 0.82, -0.31);
  const tileFog = fogPane(u, 1.16, 1.12, 0.26, 3.1); at(tileFog.mesh, 0.83, 0.57, -0.311);
  set.add(glassFrame(u, 0.2, 0.52, 0.98, 0.17));
  const paneFog = fogPane(u, 0.3, 0.97, 0.5, 1.7); at(paneFog.mesh, 0.36, 0.485 + floorY(0.17), 0.172);
  const drops = many([[new THREE.SphereGeometry(0.0065 * u, 8, 6), 0xf2fbff]], DROPS, 0.85); drops.userData.flies = true; set.add(drops);
  const rings = many([[G.torus(0.02 * u, 0.0022 * u, Math.PI * 2).rotateX(Math.PI / 2), 0xdff2f8]], 28, 0.8); rings.userData.flies = true; set.add(rings);
  const vapour = billows(u, 34); set.add(vapour.mesh);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const red = inOut(v, 0.5, 0.6, 7.3, 0.6);
    mix.arm.rotation.z = lerp(-0.85, 0.85, EASE.smooth(red));
    room.pipe.position.x = wobble(v, 1.1, 0.7, 11) * 0.008 * u;
    const front = between(v, 1.45, 2.05), tail = between(v, 7.75, 8.35), full = between(v, 1.9, 2.6) * (1 - between(v, 7.6, 8.0));
    water.uni.uT.value = v; water.uni.uFront.value = front; water.uni.uTail.value = tail; water.uni.uFull.value = full;
    water.mesh.visible = front > 0 && tail < 1;
    const wet = between(v, 1.9, 2.7) * (1 - between(v, 8.0, 8.6));
    const fog = EASE.smooth(between(v, 2.2, 5.2)) * (1 - EASE.smooth(between(v, 8.2, 9.8)));
    for (const f of [tileFog, paneFog]) { f.uni.uFog.value = fog; f.uni.uRun.value = v; }
    warm.set(0.25 + 0.3 * wet, v / LOOP);
    const heat = between(v, 2.3, 4.0) * (1 - between(v, 7.9, 9.5));
    vapour.uni.uT.value = v / LOOP; vapour.uni.uK.value = heat; vapour.mesh.visible = heat > 0.01;
    // bursting drops on the floor, and a few on the duck
    for (let i = 0; i < DROPS; i++) {
      const [nx, nz] = NOZZLES[i % NOZZLES.length], onDuck = i >= 114;
      const p = (v * 3 + rand(i, 1)) % 1, a = rand(i, 2) * Math.PI * 2, far = 0.02 + 0.05 * rand(i, 3);
      const x = onDuck ? toy.position.x / u - 0.025 : HEAD.x + nx * 1.3, z = onDuck ? -0.03 : HEAD.z + nz * 1.25, y = onDuck ? 0.49 : floorY(z);
      drops.set(i, (x + Math.cos(a) * far * p) * u, (y + (0.03 + 0.05 * rand(i, 4)) * 4 * p * (1 - p)) * u, (z + Math.sin(a) * far * p) * u, wet * (1 - p * 0.6));
    }
    // rings spiralling in to the drain
    for (let i = 0; i < 28; i++) {
      const p = (v * 0.8 + i / 28) % 1, a = i * 2.4 + p * 4, r = 0.24 * (1 - p) + 0.03, z = HEAD.z + Math.sin(a) * r * 0.8;
      rings.set(i, (HEAD.x + Math.cos(a) * r) * u, (floorY(z) + 0.006) * u, z * u, wet * Math.sin(Math.PI * p) * (1.3 - p * 0.6));
    }
    drops.commit(); rings.commit(); drops.visible = rings.visible = wet > 0.01;
    const slide = EASE.smooth(between(v, 2.6, 3.6)) - EASE.smooth(between(v, 8.4, 9.4));
    toy.position.x = (0.985 - 0.075 * slide) * u;
    toy.rotation.z = -0.16 + wobble(v, 2.6, 1.4, 2.5) * 0.12 - bump(v, 8.4, 1) * 0.08;
  } };
}
export const SCENES = { 'q-hot-shower': make };
