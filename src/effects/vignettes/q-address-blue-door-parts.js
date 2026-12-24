// Props of 住所: a paper model. The same mountain, bridge and blue door serve as the places and as the three pictures on the
// envelope, so that they match at first sight. Unit space, each piece standing on y = 0.
import * as THREE from 'three';
import { still, ball } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
const box = (w, h, d, x, y, z, r = 0.004) => rbox(w, h, d, r).translate(x, y, z);
const group = (name, ...kids) => { const g = new THREE.Group(); g.name = name; g.add(...kids); return g; };
const paper = (u, list, name, glow = 0.36) => still(u, list, name, { glow, roughness: 0.95 });
// a flat shape of card with softly rounded edges, standing, middle plane at z
function card(pts, d, z = 0) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]);
  for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p);
  s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, z - d / 2);
}

export const mountain = (u) => paper(u, [
  [card([[-0.19, 0], [-0.08, 0.09, -0.04, 0.02], [0, 0.27], [0.06, 0.16], [0.09, 0.19], [0.19, 0]], 0.026), 0x6f6ca8],
  [card([[-0.05, 0.17], [0, 0.27], [0.052, 0.174], [0.028, 0.188], [0.01, 0.16], [-0.012, 0.186], [-0.03, 0.16]], 0.008, 0.02), 0xfbf8f2],
  [card([[0.03, 0], [0.09, 0.1, 0.06, 0.02], [0.12, 0.12], [0.19, 0]], 0.012, 0.024), 0x8d86c4]], 'mountain');

export function bridge(u) {
  const red = 0xd8362a, arch = [[-0.13, 0], [-0.07, 0.085, 0, 0.085], [0.07, 0.085, 0.13, 0], [0.095, 0], [0.05, 0.05, 0, 0.05], [-0.05, 0.05, -0.095, 0]];
  const list = [[box(0.26, 0.008, 0.075, 0, 0.004, 0), 0x3f8fd8]];
  for (const z of [-0.026, 0.026]) {
    list.push([card(arch, 0.012, z), red]);
    for (let i = -3; i <= 3; i++) { const x = i * 0.032, y = 0.085 * (1 - (x / 0.13) ** 2); list.push([box(0.007, 0.032, 0.007, x, y + 0.012, z, 0.002), red]); }
    list.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-0.112, 0.055, z), new THREE.Vector3(0, 0.17, z), new THREE.Vector3(0.112, 0.055, z)), 30, 0.0058, 8), red]);
  }
  return paper(u, list, 'bridge');
}

export const DOORS = [0xd8362a, 0x3a9a55, 0x1f62e0, 0xf2bc1e, 0xfbfaf6];
// a narrow house: all five alike but for the door
export function house(u, door, wall = 0xf1e6d2) {
  const list = [[box(0.104, 0.215, 0.07, 0, 0.108, -0.035, 0.006), wall],
    [card([[-0.062, 0.212], [0, 0.29], [0.062, 0.212]], 0.082, -0.035), 0x55506a],
    [box(0.066, 0.11, 0.008, 0, 0.056, 0.002, 0.003), 0x8a7a68], [box(0.054, 0.1, 0.009, 0, 0.052, 0.006, 0.003), door],
    [box(0.026, 0.007, 0.004, 0, 0.058, 0.012, 0.001), 0x2a1c10], [ball(0.005, 0.016, 0.04, 0.012), 0xd8a83a],
    [box(0.058, 0.056, 0.007, 0, 0.158, 0.002, 0.002), 0xfbf8f2], [box(0.046, 0.044, 0.007, 0, 0.158, 0.005, 0.001), 0x4a5a7a]];
  return paper(u, list, 'house');
}
export function lamp(u) { // the lit window
  const m = paper(u, [[box(0.046, 0.044, 0.004, 0, 0.158, 0.01, 0.001), 0xffdf80], [box(0.004, 0.044, 0.003, 0, 0.158, 0.013, 0.001), 0xfbf8f2], [box(0.046, 0.004, 0.003, 0, 0.158, 0.013, 0.001), 0xfbf8f2]], 'litwindow', 0.9);
  return m;
}
// only the door and its frame: the third picture on the envelope
export const doorPic = (u) => paper(u, [[card([[-0.05, 0], [-0.05, 0.12], [-0.05, 0.175, 0, 0.175], [0.05, 0.175, 0.05, 0.12], [0.05, 0]], 0.014), 0x8a7a68],
  [card([[-0.038, 0], [-0.038, 0.118], [-0.038, 0.16, 0, 0.16], [0.038, 0.16, 0.038, 0.118], [0.038, 0]], 0.008, 0.012), DOORS[2]],
  [box(0.03, 0.01, 0.004, 0, 0.082, 0.02, 0.001), 0x2a1c10], [ball(0.008, 0.02, 0.062, 0.02), 0xe8b83a]], 'doorpic');

export const base = (u) => paper(u, [[box(0.8, 0.034, 0.4, 0, -0.019, -0.02, 0.012), 0xd9cfbc], [box(0.82, 0.014, 0.42, 0, -0.042, -0.02, 0.006), 0x8d8098]], 'base', 0.3);
export function desert(u) {
  const cactus = (x, z, k) => [[new THREE.CapsuleGeometry(0.013 * k, 0.09 * k, 6, 12).translate(x, 0.06 * k, z), 0x3a8a58], [new THREE.CapsuleGeometry(0.008 * k, 0.03 * k, 4, 10).translate(x + 0.028 * k, 0.078 * k, z), 0x3a8a58], [box(0.026 * k, 0.012 * k, 0.012 * k, x + 0.015 * k, 0.06 * k, z), 0x3a8a58]];
  return paper(u, [[box(0.24, 0.008, 0.3, 0, 0.002, 0), 0xf0c868], [card([[-0.11, 0], [-0.04, 0.1, 0.03, 0.02], [0.05, 0]], 0.02, -0.06), 0xe8b450], [card([[-0.02, 0], [0.06, 0.075, 0.11, 0]], 0.02, 0.01), 0xf6d884], ...cactus(-0.055, 0.06, 1), ...cactus(0.075, -0.07, 0.8)], 'desert');
}
export function forest(u) {
  const list = [[box(0.24, 0.008, 0.3, 0, 0.002, 0), 0x86b868]];
  [[-0.07, -0.08, 1.15], [0.04, -0.1, 0.95], [0.085, -0.02, 0.8], [-0.02, -0.01, 1], [-0.085, 0.06, 0.7], [0.05, 0.08, 0.85]].forEach(([x, z, k], i) => list.push([box(0.012, 0.05 * k, 0.012, x, 0.025 * k, z), 0x8a5a38],
    [card([[-0.045 * k, 0.04 * k], [-0.04 * k, 0.11 * k, 0, 0.17 * k], [0.04 * k, 0.11 * k, 0.045 * k, 0.04 * k]], 0.022, z).translate(x, 0, 0), i % 2 ? 0x2f7a48 : 0x3f9055]));
  return paper(u, list, 'forest');
}
export const hills = (u) => paper(u, [[box(0.24, 0.008, 0.3, 0, 0.002, 0), 0xb6aed8]], 'mountainfoot');
// the town: little houses along two streets and a river; each row is its own piece so that it can unfold
export function town(u) {
  const roofs = [0xc86a50, 0x6a7ab0, 0xc89a48, 0x5a8a80];
  const little = (x, z, i) => [[box(0.062, 0.052, 0.04, x, 0.026, z), 0xf6efe0], [card([[x - 0.039, 0.05], [x, 0.09], [x + 0.039, 0.05]], 0.048, z), roofs[i % 4]], [box(0.014, 0.022, 0.003, x, 0.013, z + 0.021, 0.001), 0x6a5a4a]];
  const rows = [[-0.09, [-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]], [0.01, [-0.33, -0.23, -0.12, 0.13, 0.24, 0.33]], [0.11, [-0.29, -0.18, 0.22, 0.32]]].map(([z, xs], r) => paper(u, xs.flatMap((x, i) => little(x, z, i + r * 2)), 'row' + r));
  const streets = paper(u, [[box(0.74, 0.006, 0.028, 0, 0.003, -0.04), 0xa89ca8], [box(0.74, 0.006, 0.028, 0, 0.003, 0.06), 0xa89ca8], [box(0.028, 0.007, 0.3, -0.06, 0.003, 0), 0xa89ca8]], 'streets');
  return { rows, streets };
}

export const W = 0.29, H = 0.64;
// a tall envelope, its bottom at y = 0, with three round places for the pictures
export function envelope(u) {
  const list = [[box(W, H, 0.022, 0, H / 2, 0, 0.008), 0xfbf8f0], [card([[-W / 2 + 0.006, H - 0.004], [0, H - 0.085], [W / 2 - 0.006, H - 0.004]], 0.004, 0.013), 0xe4dccb],
    [box(W * 0.7, 0.014, 0.08, 0, 0.004, -0.02), 0x8d8098]];
  return paper(u, list, 'envelope', 0.4);
}
// a disk behind a picture: its own material so that it can turn gold
export function disk(u) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.082 * u, 0.082 * u, 0.008 * u, 48).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc9c4cc, roughness: 0.9, emissive: 0xc9c4cc, emissiveIntensity: 0.3 }));
  m.name = 'disk'; return m;
}
export function smallEnvelope(u) {
  return group('mail', paper(u, [[box(0.07, 0.1, 0.008, 0, 0, 0, 0.003), 0xfffdf6], [card([[-0.032, 0.048], [0, 0.018], [0.032, 0.048]], 0.002, 0.006), 0xe4dccb], [ball(0.011, 0, -0.006, 0.005, 1, 1, 0.4), 0xf2bc1e]], 'mailpaper', 0.5));
}
