// Props for q-piano-stairs: the scrolling stair and houses, the upright piano, the cat, the straps.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, pillow, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

// one period of the stair: 5 treads, then a flat landing
export const P = 1.76, H = 0.40, RUN = 0.16, RISE = 0.08, BQ = 0.5;
export const tread = (x) => { const m = Math.floor(x / P), r = x - m * P; return m * H + (r < 5 * RUN ? (Math.floor(r / RUN) + 1) * RISE : H); };
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r, 1).translate(x, y, z);

// a still mesh that only shows inside x in [x0, x1], above y = 0 (all in root units)
function windowed(u, list, name, x0, x1) {
  const m = still(u, list, name), off = { value: new THREE.Vector2() };
  m.material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  m.material.onBeforeCompile = (s) => {
    s.uniforms.uOff = off;
    s.vertexShader = 'uniform vec2 uOff; varying vec2 vCl;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvCl = (transformed.xy + uOff) / ${u.toFixed(6)};`);
    s.fragmentShader = 'varying vec2 vCl;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `if (vCl.x < ${x0.toFixed(3)} || vCl.x > ${x1.toFixed(3)} || vCl.y < 0.0) discard;`);
  };
  m.frustumCulled = false;
  return { mesh: m, at(x, y) { m.position.set(x * u, y * u, 0); off.value.set(x * u, y * u); } };
}

const shear = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 0.3 * p.getZ(i)); g.computeVertexNormals(); return g; };

export function stairs(u) {
  const list = [], body = [0x8f877c, 0x988f83, 0x878076];
  for (let k = -1; k <= 1; k++) {
    for (let i = 0; i < 6; i++) {
      const x0 = k * P + i * RUN, w = i < 5 ? RUN : P - 5 * RUN, h = k * H + Math.min(i + 1, 5) * RISE;
      const n = i < 5 ? 1 : 4;
      for (let j = 0; j < n; j++) {
        const xa = x0 + (w / n) * j, c = xa + w / n / 2;
        list.push([shear(box(w / n + 0.004, 1.2, 0.34, c, h - 0.64, 0, 0.006)), body[(i + j + k + 3) % 3]]);
        list.push([shear(box(w / n - 0.004, 0.035, 0.38, c - 0.008, h - 0.0175, 0.012, 0.01)), 0xd3cab8]);
        for (let r = 1; r < 3; r++) list.push([shear(box(w / n - 0.012, 0.008, 0.012, c, h - 0.04 - r * 0.085, 0.17, 0.003)), 0x6f675e]);
      }
    }
  }
  return windowed(u, list, 'stairs', 0.17, 1.48);
}

// garden wall with a gatepost (the cat's seat) and two old houses behind, scrolling at half pace
export function houses(u) {
  const list = [], p = P * BQ, h = H * BQ, flat = (w, hh, d, x, y, z) => new THREE.BoxGeometry(w, hh, d).translate(x, y, z);
  for (let k = -1; k <= 2; k++) {
    for (let j = 0; j < 2; j++) {
      const x = 0.6 + k * p + j * p / 2, top = 0.52 + k * h + j * h / 2;
      list.push([flat(p / 2 + 0.004, 1.3, 0.05, x + p / 4, top - 0.68, -0.34), j ? 0xa4947e : 0xab9c85]);
      list.push([box(p / 2 + 0.012, 0.04, 0.085, x + p / 4, top - 0.01, -0.33, 0.015), 0x6e6a70]);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) list.push([flat(0.12, 0.052, 0.01, x + 0.08 + c * 0.14 - (r % 2) * 0.04, top - 0.09 - r * 0.085, -0.313), (r + c) % 2 ? 0x988872 : 0xbcae96]);
    }
    const post = 0.79 + 0.29 + k * p, pt = POST + k * h;
    list.push([box(0.14, 1.3, 0.08, post, pt - 0.67, -0.32, 0.015), 0x9c8c76]);
    list.push([box(0.18, 0.045, 0.12, post, pt - 0.022, -0.31, 0.018), 0x6e6a70]);
    const hx = 0.5 + k * p, by = k * h, wall = k % 2 ? 0x8fb0a4 : 0xe6b47c, ht = 0.9;
    list.push([flat(0.56, 2.0, 0.04, hx + 0.28, by + ht - 1.0, -0.46), wall]);
    for (let t = 0; t < 3; t++) list.push([box(0.66 - t * 0.04, 0.04, 0.09, hx + 0.28, by + ht + t * 0.034, -0.43 - t * 0.022, 0.014), t % 2 ? 0x5c5a66 : 0x46444f]);
    for (let t = 0; t < 11; t++) list.push([G.capsule(0.014, 0.06, hx + 0.015 + t * 0.053, by + ht + 0.02, -0.39, 0), 0x383640]);
    for (const wx of [0.14, 0.41]) {
      const y = by + ht - 0.15;
      list.push([box(0.15, 0.17, 0.02, hx + wx, y, -0.437), 0x5a3a28]);
      list.push([flat(0.12, 0.14, 0.02, hx + wx, y, -0.428), 0x9fc2d8]);
      list.push([flat(0.01, 0.14, 0.012, hx + wx, y, -0.415), 0x5a3a28]);
      list.push([flat(0.12, 0.01, 0.012, hx + wx, y, -0.415), 0x5a3a28]);
      list.push([box(0.18, 0.022, 0.05, hx + wx, y - 0.09, -0.42), 0x7a5238]);
    }
  }
  return windowed(u, list, 'houses', 0.3, 1.48);
}

export const POST = 0.86;
export const PW = 0.5, PH = 0.38;
// upright piano; origin at the middle of its underside, keys toward +z
export function piano(u) {
  const g = new THREE.Group(); g.name = 'piano';
  const black = [], gold = 0xd9a84a;
  const b = (w, h, d, x, y, z, c = 0x17151c, r = 0.012) => black.push([box(w, h, d, x, y, z, r), c]);
  b(PW - 0.02, PH - 0.05, 0.14, 0, PH / 2 - 0.005, -0.01);
  for (const s of [-1, 1]) { b(0.045, PH - 0.02, 0.17, s * (PW / 2 - 0.022), PH / 2 - 0.01, -0.005, 0x221f29); b(0.045, 0.035, 0.18, s * (PW / 2 - 0.022), 0.22, 0.07, 0x221f29); b(0.035, 0.19, 0.035, s * (PW / 2 - 0.03), 0.11, 0.125, 0x221f29); black.push([ball(0.02, s * (PW / 2 - 0.03), 0.014, 0.125), 0x2b2833]); }
  b(PW + 0.01, 0.04, 0.17, 0, 0.012, -0.005, 0x25222d);
  b(PW - 0.06, 0.03, 0.12, 0, 0.202, 0.095);
  b(0.36, 0.085, 0.012, 0, 0.318, 0.062, 0x26232f, 0.004);
  for (const y of [0.358, 0.278]) b(0.37, 0.006, 0.012, 0, y, 0.066, gold, 0.002);
  for (const x of [-0.185, 0.185]) b(0.006, 0.085, 0.012, x, 0.318, 0.066, gold, 0.002);
  b(0.3, 0.1, 0.012, 0, 0.105, 0.064, 0x26232f, 0.004);
  for (const x of [-0.035, 0, 0.035]) black.push([pillow(0.016, 0.01, 0.045, 0.6).translate(x, 0.045, 0.085), gold]);
  const n = 14, kw = (PW - 0.09) / n, X = (i) => -(PW - 0.09) / 2 + (i + 0.5) * kw;
  const KEY = 9;
  for (let i = 0; i < n; i++) if (i !== KEY) b(kw - 0.004, 0.022, 0.085, X(i), 0.228, 0.112, 0xf6f1e4, 0.003);
  b(PW - 0.08, 0.006, 0.08, 0, 0.214, 0.11, 0x6a1f28, 0.002);
  for (let i = 0; i < n - 1; i++) if (![2, 6, 9].includes(i)) b(kw * 0.55, 0.022, 0.05, X(i) + kw / 2, 0.244, 0.092, 0x0c0b10, 0.003);
  const body = still(u, black, 'piano-body', { glow: 0.12, roughness: 0.28 }); g.add(body);
  const key = still(u, [[box(kw - 0.004, 0.022, 0.085, 0, 0, 0, 0.003), 0xf6f1e4]], 'piano-key', { glow: 0.3 });
  key.position.set(X(KEY) * u, 0.228 * u, 0.112 * u); g.add(key);
  const lid = new THREE.Group(); lid.name = 'lid'; lid.position.set(0, (PH - 0.018) * u, -0.09 * u); g.add(lid);
  lid.add(still(u, [[box(PW + 0.015, 0.03, 0.18, 0, 0.012, 0.09), 0x1d1a23], [box(PW + 0.017, 0.006, 0.006, 0, 0.012, 0.18, 0.002), gold]], 'piano-lid', { glow: 0.12, roughness: 0.28 }));
  return { g, key, lid, keyX: X(KEY) };
}

export function cat(u) {
  const fur = 0xe2933f, pale = 0xf7e3c4, list = [
    [ball(0.05, 0, 0.05, -0.012, 0.95, 1.05, 1.1), fur], [ball(0.038, 0, 0.058, 0.026, 0.85, 1.1, 0.7), pale],
    [ball(0.046, 0, 0.128, 0.018, 1.08, 0.95, 0.92), fur], [ball(0.022, 0, 0.114, 0.053, 1.25, 0.75, 0.7), pale], [ball(0.006, 0, 0.123, 0.07), 0x8a3a3a],
    [tube([[0.02, 0.012, -0.05], [0.07, 0.014, -0.02], [0.072, 0.014, 0.035], [0.04, 0.016, 0.062]], 0.012), fur],
  ];
  for (const s of [-1, 1]) {
    list.push([lathe([[0.018, 0], [0.012, 0.022], [0.001, 0.038]]).rotateZ(-s * 0.35).translate(s * 0.028, 0.155, 0.014), fur]);
    list.push([ball(0.0075, s * 0.018, 0.136, 0.058, 1, 1.15, 0.6), 0x2a3018]);
    list.push([pillow(0.024, 0.022, 0.035, 0.7).translate(s * 0.022, 0.01, 0.04), pale]);
    for (const y of [0.075, 0.05]) list.push([tube([[s * 0.026, y + 0.012, -0.05], [s * 0.048, y, -0.015], [s * 0.04, y - 0.01, 0.016]], 0.005, 12), 0xb8692a]);
  }
  const m = still(u, list, 'cat'); return m;
}

// a leather strap: a unit bar stretched between two points
export function strap(u) {
  const m = still(u, [[rbox(1, 1, 1, 0.08), 0xa8622e]], 'strap'), Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  m.geometry.scale(1 / u, 1 / u, 1 / u);
  return { mesh: m, set(a, b) { d.subVectors(b, a); const len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(Y, d.normalize()); m.scale.set(0.022 * u, len, 0.014 * u); } };
}
