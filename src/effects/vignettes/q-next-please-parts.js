// Props of q-next-please: the barber's shop (wall, tiled floor, mirror, open door frame), the red leather barber's chair,
// plain waiting chairs, the turning striped pole, the cutting cloth and the customers' wild hair.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const flat = (map, w, h, emis = 0.3) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, roughness: 0.85, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: emis }));

export function shop(u) {
  const g = new THREE.Group(); g.name = 'shop';
  g.add(solid(u, mat.plaster(u, 0x4f8f8a), 'wall', rbox(1.22, 0.9, 0.02, 0.006).translate(0.9, 0.45, -0.36)));
  g.add(solid(u, mat.wood(u, 0x7a4a2c, { along: 'y' }), 'trim', rbox(1.22, 0.24, 0.02, 0.006).translate(0.9, 0.12, -0.34), rbox(1.24, 0.025, 0.04, 0.008).translate(0.9, 0.25, -0.33),
    rbox(0.05, 0.93, 0.07, 0.012).translate(0.27, 0.465, -0.3), rbox(1.3, 0.07, 0.09, 0.014).translate(0.89, 0.92, -0.3), rbox(1.27, 0.022, 0.05, 0.006).translate(0.89, -0.084, 0.055)));
  const tiles = canvas(512, 64, (c) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#2b2a2e' : '#e6ddca'; c.fillRect(i * 32, j * 32, 32, 32); } });
  const floor = flat(tiles, 1.26 * u, 0.14 * u, 0.2); floor.rotation.x = -Math.PI / 2 + 0.55; floor.position.set(0.89 * u, -0.036 * u, 0.0); floor.name = 'floor'; g.add(floor);
  return g;
}
export function mirror(u) {
  const g = new THREE.Group(); g.name = 'mirror';
  const glass = canvas(128, 160, (c) => { const gr = c.createLinearGradient(0, 0, 128, 160); gr.addColorStop(0, '#dcecef'); gr.addColorStop(1, '#8fb0bb'); c.fillStyle = gr; c.fillRect(0, 0, 128, 160);
    c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 12; c.beginPath(); c.moveTo(14, 90); c.lineTo(74, 14); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(30, 100); c.lineTo(92, 24); c.stroke(); });
  const face = flat(glass, 0.24 * u, 0.32 * u); face.name = 'glass'; g.add(face);
  g.add(solid(u, mat.metal(0xc49a48), 'frame', rbox(0.27, 0.022, 0.03, 0.008).translate(0, 0.17, 0), rbox(0.27, 0.022, 0.03, 0.008).translate(0, -0.17, 0), rbox(0.022, 0.35, 0.03, 0.008).translate(0.128, 0, 0), rbox(0.022, 0.35, 0.03, 0.008).translate(-0.128, 0, 0)));
  return g;
}
// seat = the height of the sitting surface (u)
export function barberChair(u, seat) {
  const red = 0xb3232a, steel = 0xaab0b8;
  const leather = still(u, [[pillow(0.22, 0.05, 0.16, 0.45).translate(0, seat - 0.027, 0), red], [pillow(0.19, 0.24, 0.06, 0.55).translate(0, seat + 0.13, -0.085), red],
    [pillow(0.11, 0.065, 0.055, 0.7).translate(0, seat + 0.29, -0.09), red], [pillow(0.045, 0.035, 0.17, 0.6).translate(-0.12, seat + 0.07, 0), red], [pillow(0.045, 0.035, 0.17, 0.6).translate(0.12, seat + 0.07, 0), red]], 'leather', { glow: 0.22, roughness: 0.35 });
  const chrome = still(u, [[lathe([[0.001, 0], [0.105, 0], [0.1, 0.018], [0.04, 0.035], [0.028, seat - 0.06], [0.06, seat - 0.045], [0.001, seat - 0.045]]), steel],
    [G.cyl(0.008, 0.008, 0.1, -0.12, seat + 0.02, 0.04), steel], [G.cyl(0.008, 0.008, 0.1, 0.12, seat + 0.02, 0.04), steel],
    [tube([[-0.04, seat - 0.06, 0.02], [-0.05, 0.075, 0.1], [-0.07, 0.045, 0.13]], 0.008), steel], [tube([[0.04, seat - 0.06, 0.02], [0.05, 0.075, 0.1], [0.07, 0.045, 0.13]], 0.008), steel],
    [pillow(0.17, 0.02, 0.06, 0.4).translate(0, 0.036, 0.135), steel], [ring(0.04, 0.006, 0, seat - 0.085, 0), steel]], 'chrome', { glow: 0.2, roughness: 0.3 });
  const g = new THREE.Group(); g.name = 'barber-chair'; g.add(leather, chrome); return g;
}
export function waitingChairs(u, seat, xs) {
  const wood = 0xc08a4e, dark = 0x8a5a30, list = [];
  for (const x of xs) {
    list.push([pillow(0.16, 0.03, 0.13, 0.35).translate(x, seat - 0.016, 0), wood]);
    for (const [a, b] of [[-0.065, 0.048], [0.065, 0.048], [-0.065, -0.052], [0.065, -0.052]]) list.push([G.cyl(0.01, 0.008, seat - 0.02, x + a, (seat - 0.02) / 2, b), dark]);
    for (const a of [-0.068, 0.068]) list.push([G.cyl(0.01, 0.01, 0.2, x + a, seat + 0.09, -0.065), dark]);
    list.push([pillow(0.165, 0.06, 0.022, 0.4).translate(x, seat + 0.17, -0.066), wood]);
  }
  const m = still(u, list, 'waiting-chairs', { glow: 0.25, roughness: 0.55 }); return m;
}
export function pole(u) {
  const g = new THREE.Group(); g.name = 'pole';
  const stripes = canvas(128, 256, (c) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, 128, 256); for (let k = -3; k < 7; k++) for (const [col, o] of [['#c8252d', 0], ['#1f4fa8', 43]]) { c.fillStyle = col; const y = k * 85.33 + o; c.beginPath(); c.moveTo(0, y); c.lineTo(128, y - 85.33); c.lineTo(128, y - 85.33 + 24); c.lineTo(0, y + 24); c.fill(); } });
  stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping;
  const tube_ = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * u, 0.038 * u, 0.3 * u, 32, 1, true), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.2, emissive: 0xffffff, emissiveMap: stripes, emissiveIntensity: 0.45 }));
  tube_.name = 'stripes'; g.add(tube_);
  g.add(solid(u, mat.metal(0xc8ccd2), 'caps', G.cyl(0.046, 0.05, 0.035, 0, 0.165, 0), G.cyl(0.05, 0.046, 0.035, 0, -0.165, 0), new THREE.SphereGeometry(0.036, 24, 16).translate(0, 0.205, 0), new THREE.SphereGeometry(0.02, 16, 12).translate(0, -0.195, 0), G.cyl(0.008, 0.008, 0.06, 0.05, -0.165, -0.02, 0, 0, Math.PI / 2)));
  g.userData.map = stripes; return g;
}
// the cutting cloth: origin at the neck, hangs `len` down
export function cape(u, len) {
  const geo = new THREE.LatheGeometry([[0.028, 0], [0.06, -0.018], [0.095, -0.06], [0.11, -len * 0.55], [0.14, -len]].map(([r, y]) => new THREE.Vector2(r, y)), 48);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(x, z), d = -p.getY(i) / len, f = 1 + 0.09 * d * Math.sin(a * 9); p.setX(i, x * f); p.setZ(i, z * f * (z > 0 ? 1 + 0.35 * d : 0.8)); }
  geo.computeVertexNormals(); geo.scale(u, u, u);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe8eef6, emissive: 0xe8eef6, emissiveIntensity: 0.18, roughness: 0.7, side: THREE.DoubleSide }));
  m.name = 'cape'; return m;
}
// extra hair on a toy's head: R its radius, hc the height of its middle (both in scene units)
export function wildHair(u, toyOne, kind, color) {
  const R = toyOne.dims.headR / u, hc = toyOne.dims.headY / u, list = [];
  const at = (yaw, up, out, r, sy = 1) => list.push([ball(r, Math.sin(yaw) * Math.cos(up) * R * out, hc + Math.sin(up) * R * out, Math.cos(yaw) * Math.cos(up) * R * out, 1, sy, 1, 10), color]);
  if (kind === 'shaggy') for (let i = 0; i < 26; i++) { const yaw = 0.7 + rand(i, 1) * 4.9, up = -0.1 + rand(i, 2) * 1.3; at(yaw, up, 1.16, R * (0.24 + 0.12 * rand(i, 3)), 1.5); }
  if (kind === 'shaggy') for (let i = 0; i < 6; i++) at(-0.7 + i * 0.28, 0.85, 1.14, R * 0.24, 1.6);
  if (kind === 'long') { for (let i = 0; i < 11; i++) for (const s of [-1, 1]) at(s * (1.35 + 0.12 * (i % 3)), 0.55 - i * 0.2, 1.06 + i * 0.055, R * (0.36 - i * 0.006), 1.4); for (let i = 0; i < 8; i++) at(Math.PI + (i - 3.5) * 0.25, -0.6 - (i % 2) * 0.35, 1.15, R * 0.36, 1.5); }
  if (kind === 'bushy') for (let i = 0; i < 56; i++) { const k = (i + 0.5) / 56, y = 1 - k * 1.45, a = i * 2.39996, rr = Math.sqrt(Math.max(0, 1 - y * y)); const x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (z > 0.55 && y < 0.62) continue; if (z > 0.2 && y < -0.05) continue; list.push([ball(R * (0.4 + 0.1 * rand(i, 4)), x * R * 1.22, hc + y * R * 1.2 + R * 0.12, z * R * 1.1 - R * 0.08, 1, 1, 1, 10), color]); }
  const m = still(u, list, `hair-${kind}`, { glow: 0.3 }); toyOne.head.add(m); return m;
}
