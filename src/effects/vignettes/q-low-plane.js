// 低い low (w1434180): two identical small planes over the open sea, flying right while the sea streams by. Loop 9 s:
// 0-0.8 side by side at middle height; 0.8-3.4 the near one sinks to the water and the far one climbs into the clouds;
// 3.4-7.2 hold: the low one skims (two lines of spray, its shadow right under its belly, the waves flat under it), the
// high one small and calm; 7.2-9 both come back to the middle. All of it is a function of the time.
import * as THREE from 'three';
import { acts, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { plane, sea, coast, cloud, level, WHEEL } from './q-low-plane-parts.js';

const LOOP = 9, TAU = Math.PI * 2, DOWN = [0.8, 3.4], UP = [7.3, 9];
const LOW_Y = level(0.05) - WHEEL.y + 0.004, MID_Y = 0.6, HIGH_Y = 1.0, N = 140;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), o = L(0, 0, 0);
  const low = plane(u), high = plane(u); group.add(low.group, high.group);
  high.group.scale.setScalar(0.74);
  const water = sea(u); water.mesh.position.copy(o); group.add(water.mesh);
  const land = coast(u); land.position.copy(o); group.add(land);
  const clouds = [[0.36, 0.95, -0.36, 0.46, 0.2, 1.7], [1.2, 1.05, -0.38, 0.52, 0.23, 8.2], [0.93, 0.76, -0.42, 0.3, 0.12, 4.1]].map(([x, y, z, w, h, s], i) => {
    const c = cloud(u, w, h, s, i === 2 ? 0.75 : 0.95); c.userData.home = [x, y, z]; group.add(c); return c; });
  const spray = many([[G.sphere(0.0038 * u, 0, 0, 0, 2.6, 0.8, 1), 0xf4fbff]], N, 0.75); spray.userData.flies = true; group.add(spray);
  const p = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // how far down (0 = middle, 1 = skimming); the sink settles gently, never a dive
    const s = EASE.smooth(between(v, ...DOWN)) - EASE.smooth(between(v, ...UP));
    const lowness = EASE.smooth(between(s, 0.82, 1));
    const bob = Math.sin(TAU * 4 * v / LOOP);
    // low plane
    const lx = lerp(0.96, 0.82, s) + 0.012 * Math.sin(TAU * v / LOOP), ly = lerp(MID_Y, LOW_Y, s) + lerp(0.008, 0.006, s) * bob;
    const slope = (vy) => vy * 0.34;                                        // nose follows the climb, a little
    const ds = (EASE.smooth(between(v + 0.05, ...DOWN)) - EASE.smooth(between(v + 0.05, ...UP)) - s) / 0.05;
    low.group.position.copy(L(lx, ly, 0.1));
    low.group.rotation.set(0.07, -0.36, slope(-ds) + 0.018 * Math.cos(TAU * 4 * v / LOOP), 'YZX');
    low.spin(TAU * 41 * v / LOOP);
    // high plane: farther, so smaller
    const hx = lerp(0.42, 0.56, s) - 0.012 * Math.sin(TAU * v / LOOP), hy = lerp(MID_Y + 0.08, HIGH_Y, s) + 0.007 * Math.sin(TAU * 3 * v / LOOP + 2);
    high.group.position.copy(L(hx, hy, -0.2));
    high.group.rotation.set(0.07, -0.36, slope(ds) * 0.8, 'YZX');
    high.spin(TAU * 41 * v / LOOP + 1);

    // sea: three pattern lengths stream past in a loop
    const un = water.un;
    un.uPh.value = 3 * v / LOOP;
    low.group.updateMatrix();
    const at = (x, y, z) => p.set(x * u, y * u, z * u).applyMatrix4(low.group.matrix).sub(o).divideScalar(u);
    at(0.01, -0.02, 0);
    un.uFlat.value.set(p.x, p.z); un.uFlatK.value = lowness;
    const h = Math.max(0, ly - LOW_Y) / (MID_Y - LOW_Y);
    un.uSh.value.set(p.x - 0.1 * h, p.z, lerp(0.88, 0.2, Math.sqrt(h)), lerp(0.22, 0.34, h));
    const wl = at(WHEEL.x, WHEEL.y, WHEEL.z).clone(), wr = at(WHEEL.x, WHEEL.y, -WHEEL.z).clone();
    un.uWake.value = lowness; un.uWheel.value.set((wl.x + wr.x) / 2, wl.z, wr.z);
    // spray: droplets thrown up and back from both wheels
    for (let i = 0; i < N; i++) {
      const side = i % 2 ? wl : wr, f = (v * 18 / LOOP + (i >> 1) / (N / 2) + 0.02 * rand(i, 1)) % 1, r = rand(i, 2);
      const x = side.x - 0.015 - f * (0.26 + 0.1 * r), y = level(side.z) + 0.004 + (0.014 + 0.042 * r * r) * Math.sin(Math.PI * f) * (1 - 0.35 * f);
      const z = side.z + (i % 2 ? 1 : -1) * f * 0.045 + (rand(i, 3) - 0.5) * 0.01 * f;
      spray.set(i, o.x + x * u, o.y + y * u, o.z + z * u, lowness * (0.45 + 0.9 * rand(i, 4)) * (1 - f * 0.85));
    }
    spray.commit();
    clouds.forEach((c, i) => { const [x, y, z] = c.userData.home; c.position.copy(L(x - 0.03 * Math.sin(TAU * v / LOOP + i), y, z)); });
  } };
}
export const SCENES = { 'q-low-plane': make };
