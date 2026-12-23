// Props for いつも: the round music-box stage in four season quarters, four trees, the green park bench and the red cup.
import * as THREE from 'three';
import { still, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const R = 0.59;
/** Quarter q sits at angle q * 90 deg from the front: spring 0, winter 1, autumn 2, summer 3. */
export const SEASONS = [
  { name: 'spring', ground: 0x9ccc62, leaf: [0xffa9cb, 0xffc3da, 0xff8fbb], fleck: 0xffe6f0 },
  { name: 'winter', ground: 0xeef3fb, leaf: [], fleck: 0xffffff },
  { name: 'autumn', ground: 0xb9772f, leaf: [0xd9431e, 0xee8a1c, 0xf2b526], fleck: 0xf0a020 },
  { name: 'summer', ground: 0x3f9a3a, leaf: [0x2f8f32, 0x43a93a, 0x1f7430], fleck: 0x6cc84a },
];
const at = (q, r, side = 0) => { const a = q * Math.PI / 2; return [Math.sin(a) * r + Math.cos(a) * side, Math.cos(a) * r - Math.sin(a) * side]; };

export function stageBase(u) {
  const parts = [];
  SEASONS.forEach((s, q) => {
    parts.push([new THREE.CylinderGeometry(R, R, 0.05, 30, 1, false, q * Math.PI / 2 - Math.PI / 4, Math.PI / 2).translate(0, -0.025, 0), s.ground]);
    const a = q * Math.PI / 2 + Math.PI / 4;
    parts.push([rbox(0.014, 0.012, R, 0.005).translate(0, 0.002, R / 2).rotateY(a), 0xd9ab48]);
  });
  const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  parts.push([lathe([[0.54, -0.16], [0.585, -0.15], [0.565, -0.135], [0.565, -0.075], [0.6, -0.062], [0.612, -0.035], [0.6, -0.012], [R, -0.006]]), 0x6e2f22]);
  parts.push([G.torus(0.605, 0.013, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, -0.03, 0), 0xe2b450]);
  parts.push([G.torus(0.57, 0.01, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, -0.14, 0), 0xe2b450]);
  for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2; parts.push([new THREE.SphereGeometry(0.014, 8, 6).translate(Math.sin(a) * 0.572, -0.105, Math.cos(a) * 0.572), 0xf1c866]); }
  parts.push([G.cyl(0.025, 0.04, 0.1, 0, 0.05, 0, 0, 0, 0, 20), 0xd9ab48]);
  return still(u, parts, 'stage', { glow: 0.22 });
}

/** The four trees (and what lies under them) as one mesh: all of it turns with the stage. */
export function trees(u) {
  const parts = [], bark = 0x6b4632;
  const put = (g, c) => parts.push([g, c]);
  SEASONS.forEach((s, q) => {
    const [bx, bz] = at(q, 0.1), [cx, cz] = at(q, 0.19), H = 0.77;
    const wood = q === 1 ? 0xd9d3cf : bark;
    put(tube([[bx, 0, bz], [bx * 1.1, 0.3, bz * 1.1], [bx * 1.35, 0.55, bz * 1.35], [cx, 0.72, cz]], 0.019, 14), wood);
    const n = q === 1 ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const [ex, ez] = at(q, 0.2 + (rand(i, q + 3) - 0.5) * 0.12, (i / (n - 1) - 0.5) * 0.27), ey = H - 0.04 + rand(i, q + 9) * 0.16;
      const from = [bx * 1.3, 0.5 + (i % 3) * 0.05, bz * 1.3], mid = [(from[0] + ex) / 2, (from[1] + ey) / 2 + 0.02, (from[2] + ez) / 2];
      put(tube([from, mid, [ex, ey, ez]], 0.009, 7), wood);
      if (q === 1) for (let j = 0; j < 3; j++) {
        const [tx, tz] = at(q, 0.2 + (rand(i, j + 20) - 0.5) * 0.14, (i / (n - 1) - 0.5) * 0.27 + (j - 1) * 0.05);
        const k = 0.35 + j * 0.25, from2 = mid.map((m, c) => m + ([ex, ey, ez][c] - m) * k);
        put(tube([from2, [tx, from2[1] + 0.06 + rand(i, j) * 0.03, tz]], 0.0042, 3), 0xf6f8ff);
      }
    }
    if (s.leaf.length) {
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4, rr = Math.sqrt((i + 0.5) / 13), [x, z] = at(q, 0.2 + Math.cos(a) * rr * 0.085, Math.sin(a) * rr * 0.13);
        const y = H + (1 - rr) * 0.07 + (rand(i, q) - 0.5) * 0.08;
        put(new THREE.SphereGeometry(0.068, 10, 7).translate(x, y, z), s.leaf[i % 3]);
        for (let j = 0; j < 11; j++) {   // small leaves / blossoms break up the clump's outline
          const th = rand(i * 20 + j, 1) * Math.PI * 2, ph = Math.acos(2 * rand(i * 20 + j, 2) - 1);
          put(new THREE.SphereGeometry(0.019, 6, 4).scale(1, 0.75, 1).translate(x + 0.07 * Math.sin(ph) * Math.cos(th), y + 0.07 * Math.cos(ph), z + 0.07 * Math.sin(ph) * Math.sin(th)),
            q === 0 && j % 3 === 0 ? s.fleck : s.leaf[(i + j) % 3]);
        }
      }
    }
    // the ground of the quarter
    for (let i = 0; i < 46; i++) {
      const a = q * Math.PI / 2 + (rand(i, q + 30) - 0.5) * 1.4, r = 0.14 + rand(i, q + 40) * 0.42, x = Math.sin(a) * r, z = Math.cos(a) * r;
      const clear = Math.abs(a - q * Math.PI / 2) > 0.42 || r < 0.27 || r > 0.53;
      if (q === 3 && clear) for (let j = 0; j < 3; j++) put(new THREE.ConeGeometry(0.007, 0.07 + rand(i, j) * 0.05, 6).translate(0, 0.045, 0).rotateZ((j - 1) * 0.35).translate(x, 0, z), j === 1 ? 0x8fd34f : 0x5cb541);
      else if (q === 2) put(new THREE.SphereGeometry(0.02, 8, 5).scale(1.3, 0.2, 0.8).rotateY(i * 2).translate(x, 0.005, z), s.leaf[i % 3]);
      else if (q === 0 && i < 26) put(new THREE.SphereGeometry(0.009, 6, 4).translate(x, 0.008, z), i % 3 ? 0xffc3da : 0xffffff);
      else if (q === 1 && clear && i < 24) put(new THREE.SphereGeometry(0.045, 10, 7).scale(1.2, 0.45, 1).translate(x, 0, z), 0xffffff);
    }
  });
  return still(u, parts, 'trees', { glow: 0.3 });
}

/** The same green park bench, four times. Seat top at `seat`, hips at z = 0. */
export function bench(u, seat) {
  const green = 0x1d7a4c, iron = 0x23272b, parts = [];
  for (const z of [-0.055, 0, 0.055]) parts.push([rbox(0.34, 0.018, 0.046, 0.007, 1).translate(0, seat - 0.009, z), green]);
  for (const y of [0.075, 0.135]) parts.push([rbox(0.34, 0.046, 0.016, 0.007, 1).translate(0, seat + y, -0.098 - y * 0.12), green]);
  for (const x of [-0.162, 0.162]) {
    parts.push([tube([[x, 0, -0.1], [x, seat - 0.02, -0.078], [x, seat + 0.165, -0.122]], 0.011, 8), iron]);
    parts.push([tube([[x, 0, 0.082], [x, seat - 0.02, 0.066], [x, seat + 0.055, 0.07], [x, seat + 0.07, 0.04], [x, seat + 0.062, -0.095]], 0.01, 14), iron]);
  }
  return still(u, parts, 'bench', { glow: 0.2 });
}

/** His red cup, middle at the origin. */
export function cup(u) {
  const pts = [[0, -0.038], [0.028, -0.038], [0.033, -0.032], [0.039, 0.038], [0.035, 0.04], [0.031, 0.036], [0.027, -0.026], [0, -0.026]].map(([r, y]) => new THREE.Vector2(r, y));
  return still(u, [[new THREE.LatheGeometry(pts, 24), 0xe0231c], [G.torus(0.022, 0.0075, Math.PI * 2, 0, 0, 0).translate(0.045, 0, 0), 0xe0231c],
    [new THREE.CircleGeometry(0.031, 20).rotateX(-Math.PI / 2).translate(0, 0.02, 0), 0x3a1d10]], 'cup', { glow: 0.3 });
}
