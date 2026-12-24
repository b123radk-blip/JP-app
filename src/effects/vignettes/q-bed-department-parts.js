// Props of the bed department: made-up display beds with price tags, counter with cash desk, escalator end,
// hanging lamps, a floor lamp, shopping bags, the show blanket and the shiny tiled floor. Units of u.
import * as THREE from 'three';
import { still, lathe, tube } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';
// a cheap rounded box: e = how round its edges are
const pillow = (w, h, d, e) => rbox(w, h, d, Math.min(w, h, d) * 0.55 * Math.min(1, e + 0.25), 2);
const WOOD = 0x9a6a3c, STEEL = 0xaab2bc, WHITE = 0xf4f2ee;

export function priceTag(u, s = 1) {          // origin at the string's end; hangs down
  const sh = new THREE.Shape();
  sh.moveTo(0, -0.03); sh.lineTo(0.042, -0.065); sh.lineTo(0.042, -0.15); sh.lineTo(-0.042, -0.15); sh.lineTo(-0.042, -0.065); sh.closePath();
  const g = still(u, [
    [new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.002, bevelSegments: 1 }), 0xffd93a],
    [new THREE.TorusGeometry(0.008, 0.0028, 5, 14).translate(0, -0.06, 0.01), 0x6a5a20],
    [pillow(0.055, 0.02, 0.004, 0.5).translate(0, -0.108, 0.01), 0xd2202c],
    [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.012, -0.03, 0.008], [0, -0.057, 0.012]].map((p) => new THREE.Vector3(...p))), 8, 0.0025, 5), 0x8a2020],
  ], 'price-tag', { glow: 0.45, roughness: 0.8 });
  g.scale.setScalar(s); return g;
}
export function bed(u, w, colour, deep = 0.2) {   // long side toward the viewer, head at -x; mattress top at 0.17
  const g = new THREE.Group(), h = w / 2;
  const list = [
    [pillow(w, 0.05, deep, 0.2).translate(0, 0.075, 0), WOOD],
    [pillow(w - 0.01, 0.07, deep - 0.01, 0.3).translate(0, 0.133, 0), WHITE],
    [pillow(0.035, 0.21, deep + 0.015, 0.3).translate(-h - 0.008, 0.115, 0), WOOD],
    [pillow(w * 0.66, 0.035, deep + 0.012, 0.35).translate(h - w * 0.33, 0.168, 0), colour],
    [pillow(w * 0.66, 0.08, 0.012, 0.3).translate(h - w * 0.33, 0.135, deep / 2 + 0.002), colour],
    [pillow(0.04, 0.042, deep + 0.02, 0.6).translate(h - w * 0.66, 0.172, 0), WHITE],
    [pillow(0.11, 0.05, deep * 0.75, 0.75).translate(-h + 0.085, 0.188, 0), 0xffffff],
  ];
  for (const x of [-h + 0.025, h - 0.025]) for (const z of [-deep / 2 + 0.025, deep / 2 - 0.025]) list.push([G.cyl(0.014, 0.01, 0.055, x, 0.027, z, 0, 0, 0, 10), 0x4a3020]);
  g.add(still(u, list, 'bed', { glow: 0.22 }));
  return g;
}
export const plinth = (u) => still(u, [[pillow(0.36, 0.13, 0.2, 0.15).translate(0, 0.065, 0), 0x8f8578], [pillow(0.37, 0.016, 0.21, 0.5).translate(0, 0.128, 0), 0xf4f0e8]], 'plinth', { glow: 0.2 });
export function counter(u) {
  return still(u, [
    [pillow(0.34, 0.24, 0.14, 0.18).translate(0, 0.12, 0), 0x2e5a70], [pillow(0.37, 0.03, 0.17, 0.3).translate(0, 0.252, 0), WOOD],
    [pillow(0.3, 0.012, 0.006, 0.5).translate(0, 0.2, 0.072), 0xe8c25a],
    [pillow(0.11, 0.055, 0.09, 0.3).translate(-0.05, 0.294, 0), 0x3a3e46], [pillow(0.09, 0.075, 0.015, 0.3).translate(-0.05, 0.362, -0.02), 0x3a3e46],
    [pillow(0.074, 0.055, 0.004, 0.2).translate(-0.05, 0.364, -0.01), 0x9ff0d0], [pillow(0.07, 0.006, 0.05, 0.4).translate(-0.05, 0.324, 0.018), 0xc8ccd4],
    [G.cyl(0.006, 0.006, 0.06, 0.09, 0.29, 0, 0, 0, 0, 8), STEEL], [pillow(0.06, 0.05, 0.014, 0.4).translate(0.09, 0.335, 0), 0x22262e],
  ], 'counter', { glow: 0.22, roughness: 0.6 });
}
export function escalator(u) {          // the foot of it; climbs to the right. steps: a group to slide along (0.07, 0.045)
  const g = new THREE.Group(), A = Math.atan2(0.045, 0.07), n = 8;
  const list = [];
  for (const z of [-0.085, 0.085]) {
    list.push([new THREE.BoxGeometry(0.66, 0.09, 0.012).rotateZ(A).translate(0.26, 0.19, z), 0xc4ccd6]);
    list.push([tube([[-0.14, 0.03, z], [-0.08, 0.12, z], [0.02, 0.19, z], [0.54, 0.525, z], [0.6, 0.54, z]], 0.017), 0x16181e]);
  }
  list.push([pillow(0.16, 0.025, 0.17, 0.2).translate(-0.08, 0.012, 0), STEEL]);
  g.add(still(u, list, 'escalator', { glow: 0.2, roughness: 0.35 }));
  const sl = [];
  for (let i = 0; i < n; i++) sl.push([pillow(0.072, 0.045, 0.155, 0.18).translate(i * 0.07, 0.035 + i * 0.045, 0), 0x6c7480], [new THREE.BoxGeometry(0.068, 0.006, 0.006).translate(i * 0.07, 0.058 + i * 0.045, 0.078), 0xffd24a]);
  const steps = still(u, sl, 'steps', { glow: 0.2, roughness: 0.4 }); g.add(steps); g.userData.steps = steps;
  return g;
}
export const pendant = (u) => still(u, [
  [G.cyl(0.0035, 0.0035, 0.3, 0, 0.19, 0, 0, 0, 0, 6), 0x44484e],
  [lathe([[0.012, 0.06], [0.03, 0.052], [0.065, 0.02], [0.078, -0.008], [0.072, -0.008], [0.058, 0.016], [0.012, 0.045]], 1, 32), 0x2f4a5c],
], 'pendant', { glow: 0.25, roughness: 0.4 });
export const bulb = (u) => new THREE.Mesh(new THREE.SphereGeometry(0.03 * u, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff2c4 }));
export function floorLamp(u) {
  const g = new THREE.Group();
  g.add(still(u, [[G.cyl(0.05, 0.055, 0.015, 0, 0.008, 0, 0, 0, 0, 24), 0x8a6a30], [G.cyl(0.007, 0.007, 0.34, 0, 0.18, 0, 0, 0, 0, 10), 0xc9a24a]], 'lamp-stand', { glow: 0.25, roughness: 0.3 }));
  const shade = new THREE.Mesh(lathe([[0.075, 0], [0.072, 0.008], [0.048, 0.092], [0.044, 0.095], [0.069, 0.004]], 1, 32).scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0xffe9b8, emissive: 0xffc870, emissiveIntensity: 0.8, side: THREE.DoubleSide, roughness: 0.9 }));
  shade.position.y = 0.335 * u; shade.name = 'shade'; g.add(shade); g.userData.shade = shade;
  return g;
}
export const bag = (u, colour) => still(u, [
  [pillow(0.085, 0.095, 0.045, 0.18).translate(0, -0.085, 0), colour], [pillow(0.087, 0.014, 0.047, 0.3).translate(0, -0.066, 0), 0xf6f0e4],
  [tube([[-0.024, -0.04, 0], [-0.012, -0.004, 0], [0.012, -0.004, 0], [0.024, -0.04, 0]], 0.004), 0x55402a],
], 'bag', { glow: 0.3 });
export function wall(u) {             // the store's far side: a pale wall with pillars and a lit band
  const l = [[pillow(1.12, 0.86, 0.02, 0.2).translate(0, 0.43, -0.02), 0xcfc2ae], [pillow(1.12, 0.07, 0.03, 0.3).translate(0, 0.9, -0.01), 0x2e5a70], [pillow(1.1, 0.014, 0.01, 0.5).translate(0, 0.855, 0.01), 0xf2c04a]];
  for (const x of [-0.53, 0.02, 0.53]) l.push([G.cyl(0.035, 0.035, 0.86, x, 0.43, 0, 0, 0, 0, 20), 0xeee6d8]);
  return still(u, l, 'store-wall', { glow: 0.2, roughness: 0.9 });
}
export function blanket(u) {          // the show blanket over a lying sleeper: origin mid-body on the mattress
  const l = [[pillow(0.3, 0.13, 0.22, 0.6).translate(0, 0.062, 0), 0x0f8f86], [pillow(0.04, 0.136, 0.226, 0.6).translate(-0.135, 0.063, 0), 0xf6f0e4]];
  for (const x of [-0.04, 0.05]) l.push([pillow(0.028, 0.133, 0.224, 0.6).translate(x, 0.063, 0), 0xf2b63a]);
  return still(u, l, 'blanket', { glow: 0.25, roughness: 1 });
}
export function floor(u) {
  const l = [[pillow(1.34, 0.03, 0.78, 0.12).translate(0, -0.017, 0), 0xd9d2c4]];
  for (let i = -3; i <= 3; i++) l.push([new THREE.BoxGeometry(0.004, 0.002, 0.76).translate(i * 0.19, -0.001, 0), 0xb4ab9a]);
  for (let j = -2; j <= 2; j++) l.push([new THREE.BoxGeometry(1.32, 0.002, 0.004).translate(0, -0.001, j * 0.15), 0xb4ab9a]);
  return still(u, l, 'floor', { glow: 0.2, roughness: 0.3 });
}
