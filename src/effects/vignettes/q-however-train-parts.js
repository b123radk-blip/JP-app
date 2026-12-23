// Props of しかし: the green train (cars along x, sliding doors), the platform, the land behind it with rails running
// into the distance, a station clock, the man's hat, briefcase and flying coat tail.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const FLOOR = 0.1, DOOR = 0.99, TRAINZ = -0.17;
const GREEN = 0x2f7d52, DEEP = 0x1c4c34, CREAM = 0xf0e2b8, DARK = 0x1c1a20;
const box = (w, h, d, x, y, z, r = 0.008) => rbox(w, h, d, r).translate(x, y, z);

export function train(u) {
  const g = new THREE.Group(); g.name = 'train';
  const body = [], warm = [];
  const x0 = 0.2, x1 = 1.4, d0 = DOOR - 0.135, d1 = DOOR + 0.135;
  for (const [a, b] of [[x0, d0], [d1, x1]]) {
    const w = b - a, c = (a + b) / 2;
    body.push([box(w, 0.4, 0.1, c, 0.34, -0.05), GREEN], [box(w, 0.075, 0.1, c, 0.91, -0.05), GREEN], [box(w, 0.035, 0.104, c, 0.5, -0.05, 0.004), CREAM], [box(w, 0.022, 0.104, c, 0.45, -0.05, 0.004), CREAM]);
  }
  // window pillars and frames
  const WIN = [0.34, 0.52, 0.7, 1.26];
  for (const [x, w] of [[0.23, 0.06], [0.43, 0.04], [0.61, 0.04], [0.82, 0.08], [1.15, 0.06], [1.37, 0.07]]) body.push([box(w, 0.36, 0.1, x, 0.71, -0.05), GREEN]);
  for (const x of WIN) {
    for (const [w, h, dx, dy] of [[0.145, 0.014, 0, 0.155], [0.145, 0.014, 0, -0.155], [0.014, 0.31, 0.066, 0], [0.014, 0.31, -0.066, 0]]) body.push([box(w, h, 0.02, x + dx, 0.705 + dy, 0.004, 0.004), CREAM]);
    body.push([box(0.135, 0.01, 0.012, x, 0.775, 0.002, 0.003), CREAM]);
    warm.push([new THREE.PlaneGeometry(0.15, 0.34).translate(x, 0.705, -0.03), 0xffc766]);
    warm.push([ball(0.028, x + 0.015, 0.66, -0.027, 1, 1.1, 0.1), 0x9a6a40], [ball(0.05, x + 0.015, 0.585, -0.027, 1, 0.9, 0.1), 0x9a6a40]);      // someone inside
  }
  body.push([box(x1 - x0 + 0.02, 0.07, 0.12, (x0 + x1) / 2, 0.965, -0.055, 0.032), 0x8b9096], [box(x1 - x0, 0.05, 0.08, (x0 + x1) / 2, 0.125, -0.06), DARK]);
  body.push([box(0.035, 0.84, 0.12, x0, 0.54, -0.05, 0.016), DEEP]);                                                      // the tail end
  body.push([box(0.02, 0.78, 0.03, d0 + 0.005, 0.53, 0), CREAM], [box(0.02, 0.78, 0.03, d1 - 0.005, 0.53, 0), CREAM], [box(0.29, 0.03, 0.03, DOOR, 0.915, 0), CREAM]);
  for (const x of [0.32, 0.56, 0.96, 1.22]) for (const k of [-0.055, 0.055]) body.push([new THREE.CylinderGeometry(0.047, 0.047, 0.03, 24).rotateX(Math.PI / 2).translate(x + k, 0.085, -0.03), DARK], [ball(0.016, x + k, 0.085, -0.01, 1, 1, 0.5), 0x70747c]);
  g.add(still(u, body, 'carriage', { glow: 0.3, roughness: 0.35 }));
  // the warm inside, seen through the door
  warm.push([new THREE.PlaneGeometry(0.27, 0.78).translate(DOOR, 0.52, -0.085), 0xffeab8], [box(0.012, 0.74, 0.012, DOOR, 0.52, -0.07, 0.003), 0xc89a50], [box(0.27, 0.05, 0.03, DOOR, 0.145, -0.05), 0x8a6434]);
  g.add(still(u, warm, 'warm', { glow: 0.95 }));
  const lamps = still(u, [[ball(0.026, x0 - 0.012, 0.3, 0.012, 1, 1, 0.7), 0xff1c14], [ball(0.018, x0 - 0.012, 0.93, 0.012, 1, 1, 0.7), 0xff1c14]], 'lamps', { glow: 1 }); g.add(lamps);
  const doors = [-1, 1].map((s) => {
    const d = new THREE.Group(); d.name = 'door' + s;
    d.add(still(u, [[box(0.135, 0.46, 0.022, 0, 0.37, 0), 0x3a9462], [box(0.135, 0.14, 0.022, 0, 0.828, 0), 0x3a9462], [box(0.036, 0.18, 0.022, -0.05, 0.68, 0), 0x3a9462], [box(0.036, 0.18, 0.022, 0.05, 0.68, 0), 0x3a9462],
      [box(0.012, 0.75, 0.028, -s * 0.063, 0.52, 0, 0.004), DARK], [box(0.135, 0.022, 0.026, 0, 0.45, 0, 0.004), CREAM]], 'leaf' + s, { glow: 0.3, roughness: 0.35 }));
    d.add(still(u, [[new THREE.PlaneGeometry(0.068, 0.18).translate(0, 0.68, 0), 0xffd489]], 'pane' + s, { glow: 0.85 }));
    d.position.z = 0.014 * u; g.add(d); return { d, s };
  });
  return { group: g, doors };
}

export function station(u, vp) {
  const g = new THREE.Group(); g.name = 'station';
  const tilt = 0.17, deck = [[box(1.34, 0.05, 0.36, 0.8, -0.025, 0.02, 0.008), 0x8a7a72], [box(1.34, 0.012, 0.028, 0.8, 0.003, -0.11, 0.004), 0xf2c23a], [box(1.34, 0.075, 0.02, 0.8, -0.065, 0.19, 0.006), 0x4a3c3c]];
  for (let i = 0; i < 8; i++) deck.push([box(0.004, 0.003, 0.27, 0.22 + i * 0.17, 0.002, 0.05, 0.001), 0x665852]);
  g.add(still(u, deck.map(([geo, c]) => [geo.rotateX(tilt).translate(0, FLOOR, 0), c]), 'platform', { glow: 0.24 }));
  // the land behind: dark hills, two rails meeting far off
  const hill = new THREE.Shape(); hill.moveTo(0.26, 0.09); hill.bezierCurveTo(0.45, 0.14, 0.52, vp.y + 0.09, 0.82, vp.y - 0.06, 1.0, vp.y - 0.005);
  hill.lineTo(1.18, vp.y); hill.bezierCurveTo(1.3, vp.y + 0.005, 1.4, vp.y + 0.1, 1.5, vp.y + 0.07); hill.bezierCurveTo(1.56, 0.3, 1.55, 0.15, 1.56, 0.08); hill.closePath();
  const land = [[new THREE.ShapeGeometry(hill, 24).translate(0, 0, vp.z - 0.02), 0x3c2438]];
  const rail = (x, y) => tube([[x, y, -0.2], [(x + vp.x) / 2, (y + vp.y) / 2, (vp.z - 0.2) / 2], [vp.x, vp.y, vp.z]], 0.006, 8);
  land.push([rail(0.42, 0.09), 0xffb070], [rail(0.82, 0.09), 0xffb070]);
  for (let i = 1; i < 9; i++) { const f = 1 - Math.pow(0.77, i), x = 0.62 + (vp.x - 0.62) * f, w = 0.5 * (1 - f); land.push([box(w, 0.012 * (1 - f) + 0.002, 0.006, x, 0.09 + (vp.y - 0.09) * f, -0.2 + (vp.z + 0.2) * f, 0.001), 0x1e121c]); }
  g.add(still(u, land, 'land', { glow: 0.45 }));
  const post = [[new THREE.CylinderGeometry(0.012, 0.016, 1.04, 12).translate(1.44, 0.6, -0.05), 0x2a2430], [tube([[1.44, 1.08, -0.05], [1.36, 1.12, -0.05], [1.3, 1.1, -0.05]], 0.009, 16), 0x2a2430],
    [new THREE.CylinderGeometry(0.075, 0.075, 0.035, 36).rotateX(Math.PI / 2).translate(1.29, 1.02, -0.05), 0x2a2430], [new THREE.CircleGeometry(0.062, 36).translate(1.29, 1.02, -0.031), 0xfff2d0],
    [box(0.008, 0.042, 0.004, 1.29, 1.037, -0.028, 0.001), 0x1a1418], [box(0.032, 0.008, 0.004, 1.303, 1.02, -0.028, 0.001), 0x1a1418]];
  g.add(still(u, post, 'clockpost', { glow: 0.4 }));
  return g;
}
export function hat(u) {
  const g = new THREE.Group(); g.name = 'hat';
  g.add(still(u, [[lathe([[0.001, -0.004], [0.165, -0.004], [0.172, 0.006], [0.16, 0.014], [0.105, 0.012], [0.098, 0.075], [0.075, 0.108], [0.04, 0.1], [0.001, 0.094]], 0.95, 40), 0x6b4a30], [lathe([[0.108, 0.013], [0.102, 0.042]], 0.95, 40), 0x24181a]], 'felt', { glow: 0.3 }));
  return g;
}
export function briefcase(u) {
  const g = new THREE.Group(); g.name = 'case';
  g.add(still(u, [[box(0.16, 0.11, 0.05, 0, -0.085, 0, 0.018), 0x9a5526], [box(0.162, 0.014, 0.052, 0, -0.06, 0, 0.004), 0x5a2e14], [tube([[-0.035, -0.03, 0], [-0.025, 0.004, 0], [0.025, 0.004, 0], [0.035, -0.03, 0]], 0.009, 16), 0x3a1e0e],
    [ball(0.011, -0.035, -0.067, 0.028, 1, 1, 0.6), 0xe8c060], [ball(0.011, 0.035, -0.067, 0.028, 1, 1, 0.6), 0xe8c060]], 'leather', { glow: 0.3, roughness: 0.4 }));
  return g;
}
// a strip of cloth from its root toward -z (behind the runner), waved in the vertex shader
export function flap(u, color, len, w0, w1, name) {
  const U = { ph: { value: 0 }, amp: { value: 0 } };
  const geo = new THREE.PlaneGeometry(1, 1, 4, 14), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = 0.5 - p.getY(i); p.setXYZ(i, p.getX(i) * (w0 + (w1 - w0) * f) * u, 0, -f * len * u); }
  geo.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.3, roughness: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = 'uniform float ph, amp;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat f = -position.z * ${(1 / (len * u)).toFixed(5)}; transformed.y += f * amp * ${(0.028 * u).toFixed(5)} * sin(f * 7. - ph);`); };
  m.customProgramCacheKey = () => 'flap-' + name;
  const mesh = new THREE.Mesh(geo, m); mesh.name = name; mesh.frustumCulled = false;
  return { mesh, U };
}
