// Props of q-sweets-box (all in u = 1, standing on y = 0): the nine sweets, the lacquer box with its lid, the silk cloth.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, ring, tube } from './toy-people-kit.js';
import { rand } from './timeline.js';
import { solid, rbox } from './scene-kit.js';

const std = (o) => new THREE.MeshStandardMaterial(o);
const phys = (o) => new THREE.MeshPhysicalMaterial(o);
const mesh = (g, m, name) => { const o = new THREE.Mesh(g, m); o.name = name; return o; };
const group = (name, ...kids) => { const g = new THREE.Group(); g.name = name; if (kids.length) g.add(...kids); return g; };
// move every vertex: f(v) changes it in place
const bend = (geo, f) => { const p = geo.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); } geo.computeVertexNormals(); return geo; };
const sweet = (bits, name, glow = 0.16) => still(1, bits, name, { glow });
const paint = (s, draw) => { const c = document.createElement('canvas'); c.width = c.height = s; draw(c.getContext('2d'), s); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

function sakura() {   // bean paste shaped as a blossom: five notched petals, creased, deeper pink to the middle
  const geo = new THREE.SphereGeometry(1, 90, 30, 0, Math.PI * 2, 0, Math.PI / 2), col = [], p = geo.attributes.position, c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), flat = Math.hypot(x, z);
    const lobe = Math.abs(Math.cos((a * 5) / 2)), notch = Math.exp(-(((1 - lobe) / 0.012) ** 2));
    const seam = Math.exp(-((lobe / 0.16) ** 2)), R = 0.122 * (0.74 + 0.26 * Math.pow(lobe, 0.45) - 0.13 * notch);
    const h = 0.085 * Math.pow(y, 0.7) * (1 - 0.34 * seam * flat) - 0.03 * Math.exp(-((flat / 0.35) ** 2));
    p.setXYZ(i, Math.cos(a) * flat * R, h, Math.sin(a) * flat * R);
    c.set(0xffc9da).lerp(new THREE.Color(0xf2437f), Math.max(seam * 0.55, 1 - flat * 1.15)); col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); geo.computeVertexNormals();
  const petals = mesh(geo, std({ vertexColors: true, roughness: 0.7, emissive: 0x8a1c48, emissiveIntensity: 0.55 }), 'petals');
  const pollen = sweet([[ball(0.016, 0, 0.058, 0, 1, 0.7, 1), 0xffd23c], ...[0, 1, 2, 3, 4].map((k) => [ball(0.008, Math.cos(k * 1.257) * 0.03, 0.062, Math.sin(k * 1.257) * 0.03), 0xffe473])], 'pollen', 0.3);
  return group('sakura', petals, pollen);
}
const dango = () => {   // three dumplings on a bamboo skewer, lying across the compartment
  const g = sweet([
    [G.cyl(0.009, 0.009, 0.28, -0.012, 0.05, 0, 0, 0, Math.PI / 2, 10), 0xd9b77a],
    [ball(0.047, -0.07, 0.05, 0, 1, 0.95, 1), 0x8fbf4e], [ball(0.047, 0.015, 0.05, 0), 0xfbf4e6], [ball(0.047, 0.1, 0.05, 0), 0xf79ab8],
  ], 'dango', 0.2);
  g.rotation.y = 0.65; g.scale.setScalar(1.1); return group('dango-on-stick', g);
};
function roll() {   // a slice of green tea roll: the cream spiral faces up
  const map = paint(256, (g) => {
    g.fillStyle = '#6f9a35'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#a9c95c'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill();
    g.strokeStyle = '#fff6dc'; g.lineCap = 'round'; g.lineWidth = 24; g.beginPath();
    for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 4.2, r = 6 + a * 6.6; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.stroke();
    for (let i = 0; i < 260; i++) { g.fillStyle = 'rgba(70,100,20,0.3)'; g.fillRect(rand(i, 1) * 256, rand(i, 2) * 256, 3, 3); }
  });
  const side = std({ color: 0x6b8f2e, roughness: 0.85, emissive: 0x1d2a0a }), face = std({ map, roughness: 0.8, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.18 });
  const m = mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.085, 48), [side, face, side], 'slice'); m.position.y = 0.045; return group('roll', m);
}
function choco() {   // two glossy bonbons with torn gold leaf
  const shell = phys({ color: 0x3a1a0c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.12, emissive: 0x1c0a04 });
  const bits = mergeGeo([pillow(0.19, 0.085, 0.19, 0.45).translate(0, 0.043, 0), tube([[-0.07, 0.087, 0.05], [-0.02, 0.096, -0.02], [0.02, 0.094, 0.04], [0.07, 0.087, -0.05]], 0.008)]);
  const leaf = [0, 1, 2, 3, 4, 5, 6].map((i) => new THREE.CircleGeometry(0.014 + rand(i, 3) * 0.018, 5).rotateX(-Math.PI / 2).rotateY(i * 2).translate((rand(i, 4) - 0.5) * 0.07 + 0.01, 0.0975 + i * 0.0004, (rand(i, 5) - 0.5) * 0.07 - 0.01));
  return group('chocolate', mesh(bits, shell, 'bonbon'), mesh(mergeGeo(leaf), std({ color: 0xffc94a, metalness: 0.55, roughness: 0.3, emissive: 0x8a5a08, side: THREE.DoubleSide }), 'gold-leaf'));
}
function mergeGeo(list) {
  const pos = [], nor = [];
  for (const g of list) { const n = g.index ? g.toNonIndexed() : g; pos.push(...n.attributes.position.array); nor.push(...n.attributes.normal.array); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return o;
}
const macaron = () => {
  const shell = (up) => bend(new THREE.SphereGeometry(0.108, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), (v) => { v.y = Math.pow(v.y / 0.108, 0.6) * 0.043; if (!up) v.y *= -1; }).translate(0, up ? 0.078 : 0.048, 0);
  const lower = shell(false); if (lower.index) { const i = lower.index.array; for (let k = 0; k < i.length; k += 3) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]]; lower.computeVertexNormals(); }
  const foot = (y) => Array.from({ length: 40 }, (_, k) => [ball(0.0095 + rand(k, 6) * 0.004, Math.cos(k / 6.366) * 0.101, y, Math.sin(k / 6.366) * 0.101, 1, 0.8, 1), 0xf0bc2a]);
  const g = sweet([[shell(true), 0xffd645], [lower, 0xffd645], ...foot(0.079), ...foot(0.047), [G.cyl(0.096, 0.096, 0.03, 0, 0.063, 0, 0, 0, 0, 40), 0xfff2cf]], 'macaron', 0.2);
  g.rotation.x = 0.22; g.position.y = 0.012; return group('macaron-tilted', g);
};
function jelly() {   // a clear fruit jelly like a jewel, a slice of fruit inside
  const clear = phys({ color: 0xaef0ff, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.45, emissive: 0x3cb4dc, emissiveIntensity: 0.75, depthWrite: false });
  const body = bend(pillow(0.19, 0.11, 0.19, 0.5), (v) => { const k = 1 - 0.22 * Math.max(0, v.y / 0.055); v.x *= k; v.z *= k; }).translate(0, 0.058, 0);
  const fruit = sweet([[ball(0.05, 0, 0.04, 0, 1, 0.42, 1), 0xffb02e], [ball(0.022, 0.026, 0.056, 0.018, 1, 0.6, 1), 0xd6123c], [ball(0.018, -0.028, 0.056, -0.012, 1, 0.6, 1), 0x6fbf3a]], 'fruit', 0.75);
  const glints = sweet([[ball(0.011, -0.043, 0.112, -0.03, 1.6, 0.3, 0.8), 0xffffff], [ball(0.006, -0.012, 0.113, -0.046), 0xffffff]], 'glint', 0.8);
  const m = mesh(body, clear, 'jelly'); m.renderOrder = 4; return group('fruit-jelly', fruit, m, glints);
}
function puff() {   // a cream puff: cracked choux, cream in the split, powdered sugar on the crown
  const lumpy = (r) => (v) => { const k = 1 + 0.07 * Math.sin((v.x * 90) / r / 11 + 1) * Math.sin((v.z * 80) / r / 11) + 0.05 * Math.sin(v.y * 110 + v.x * 70); v.multiplyScalar(k); };
  const crown = bend(new THREE.SphereGeometry(0.106, 40, 28), lumpy(1)).scale(1, 0.62, 1).translate(0, 0.118, 0);
  const base = bend(new THREE.SphereGeometry(0.108, 40, 28), lumpy(1)).scale(1, 0.4, 1).translate(0, 0.043, 0);
  const cream = Array.from({ length: 18 }, (_, k) => [ball(0.026, Math.cos(k * 0.349) * 0.085, 0.078 + Math.sin(k * 1.4) * 0.004, Math.sin(k * 0.349) * 0.085, 1, 0.75, 1), 0xfff3c4]);
  const sugar = Array.from({ length: 110 }, (_, i) => { const a = rand(i, 7) * 6.283, d = Math.sqrt(rand(i, 8)) * 0.066; return [ball(0.0045 + rand(i, 9) * 0.003, Math.cos(a) * d, 0.122 + 0.064 * Math.sqrt(Math.max(0, 1 - (d / 0.108) ** 2)), Math.sin(a) * d), 0xffffff]; });
  return sweet([[crown, 0xd8923f], [base, 0xc47c30], ...cream, ...sugar], 'cream-puff', 0.2);
}
const konpeito = () => {   // little star sugars with their soft points
  const star = (r) => bend(new THREE.IcosahedronGeometry(r, 3), (v) => { const n = v.clone().normalize(), k = Math.pow(Math.abs(Math.sin(n.x * 6) * Math.sin(n.y * 6 + 1) * Math.sin(n.z * 6 + 2)), 0.5); v.multiplyScalar(0.82 + 0.5 * k); });
  const cols = [0xff8fb4, 0xffffff, 0xffe45c, 0x7fd0f5, 0x9fe07a];
  return sweet(Array.from({ length: 15 }, (_, i) => {
    const high = i >= 10, a = high ? (i - 10) * 1.257 + 0.5 : i * 0.7, d = high ? 0.048 : i < 7 ? 0.092 : 0.03;
    return [star(0.031).rotateY(i * 2).translate(Math.cos(a) * d, high ? 0.075 : 0.032, Math.sin(a) * d), cols[(i * 3) % 5]];
  }), 'konpeito', 0.3);
};
function taiyaki() {   // a golden waffle fish: moulded scales, gill and tail rays
  const s = new THREE.Shape(); s.moveTo(-0.13, 0); s.bezierCurveTo(-0.125, 0.075, -0.02, 0.105, 0.045, 0.045); s.quadraticCurveTo(0.065, 0.028, 0.075, 0.035); s.lineTo(0.128, 0.08); s.quadraticCurveTo(0.116, 0.02, 0.114, 0); s.quadraticCurveTo(0.116, -0.02, 0.128, -0.08);
  s.lineTo(0.075, -0.035); s.quadraticCurveTo(0.065, -0.028, 0.045, -0.045); s.bezierCurveTo(-0.02, -0.105, -0.125, -0.075, -0.13, 0);
  const body = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 4, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, 0.022, 0);
  const arc = (cx, cz, r, a0, a1, th = 0.0055) => [tube(Array.from({ length: 7 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 6; return [cx + Math.cos(a) * r, 0.077, cz + Math.sin(a) * r]; }), th), 0x9a5416];
  const scales = [];
  for (let c = 0; c < 3; c++) for (let r = -1; r <= 1; r++) if (!(c === 2 && r)) scales.push(arc(-0.047 + c * 0.031, r * 0.029 + (c % 2) * 0.006, 0.019, -1.3, 1.3));
  const g = sweet([[body, 0xe59a35], arc(-0.11, 0, 0.042, -1.05, 1.05, 0.007), ...scales,
    ...[-0.045, 0, 0.045].map((z) => [tube([[0.077, 0.077, z * 0.35], [0.114, 0.077, z]], 0.005), 0x9a5416]), [ring(0.01, 0.0045, -0.096, 0.077, -0.02), 0x9a5416]], 'taiyaki', 0.18);
  g.rotation.y = 0.5; return group('waffle-fish', g);
}
// back row, middle row, front row (left to right); the blossom sits in the middle
export const SWEETS = [dango, taiyaki, jelly, choco, sakura, puff, roll, konpeito, macaron];

export const SIZE = 0.9, CELL = 0.29;
const black = () => phys({ color: 0x0e0b0c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1 });
const gold = () => std({ color: 0xe8b954, metalness: 0.55, roughness: 0.3, emissive: 0x5c3d0a });
export function box() {
  const s = SIZE, h = 0.11, t = 0.028, g = group('box');
  const walls = [-1, 1].flatMap((k) => [rbox(s, h, t, 0.008).translate(0, h / 2, k * (s - t) / 2), rbox(t, h, s, 0.008).translate(k * (s - t) / 2, h / 2, 0)]);
  g.add(solid(1, black(), 'lacquer-walls', ...walls, rbox(s, 0.03, s, 0.008).translate(0, -0.012, 0)));
  const red = phys({ color: 0xb01318, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.2, emissive: 0x3a0204 });
  g.add(solid(1, red, 'red-inside', new THREE.BoxGeometry(s - t * 2, 0.008, s - t * 2).translate(0, 0.006, 0),
    ...[-1, 1].flatMap((k) => [rbox(s - t, h * 0.82, 0.016, 0.006).translate(0, h * 0.41, (k * CELL) / 2), rbox(0.016, h * 0.82, s - t, 0.006).translate((k * CELL) / 2, h * 0.41, 0)])));
  g.add(solid(1, gold(), 'gold-rim', ...[-1, 1].flatMap((k) => [rbox(s - 0.006, 0.006, 0.009, 0.003).translate(0, h + 0.001, k * (s / 2 - 0.007)), rbox(0.009, 0.006, s - 0.006, 0.003).translate(k * (s / 2 - 0.007), h + 0.001, 0)])));
  return g;
}
export function lid() {
  const s = SIZE + 0.035, g = group('lid');
  // a deep cap lid, so it closes over the tallest sweet
  g.add(solid(1, black(), 'lid-lacquer', rbox(s, 0.05, s, 0.02), ...[-1, 1].flatMap((k) => [rbox(s, 0.14, 0.022, 0.008).translate(0, -0.065, (k * (s - 0.022)) / 2), rbox(0.022, 0.14, s, 0.008).translate((k * (s - 0.022)) / 2, -0.065, 0)])));
  const flower = [0, 1, 2, 3, 4].map((k) => ring(0.052, 0.0065, Math.sin(k * 1.257) * 0.07, 0.028, -Math.cos(k * 1.257) * 0.07));
  g.add(solid(1, gold(), 'lid-gold', ring(0.16, 0.007, 0, 0.028, 0), ring(0.025, 0.009, 0, 0.028, 0), ...flower, ...[-1, 1].flatMap((k) => [rbox(s - 0.1, 0.005, 0.008, 0.002).translate(0, 0.026, k * (s / 2 - 0.05)), rbox(0.008, 0.005, s - 0.1, 0.002).translate(k * (s / 2 - 0.05), 0.026, 0)])));
  return g;
}
export function silk() {   // a square of silk with soft folds, lying under the box
  const geo = bend(new THREE.PlaneGeometry(1.13, 1.08, 60, 60).rotateX(-Math.PI / 2), (v) => {
    const out = Math.max(0, Math.max(Math.abs(v.x) / 0.565, Math.abs(v.z) / 0.54) - 0.8) * 5;
    v.y = -0.034 + out * (0.018 * Math.sin(v.x * 17 + v.z * 9) + 0.012 * Math.sin(v.z * 26)) - out * out * 0.02;
    v.x *= 1 + 0.02 * Math.sin(v.z * 11); v.z *= 1 + 0.02 * Math.sin(v.x * 13);
  });
  return mesh(geo, phys({ color: 0x3f7a86, roughness: 0.42, sheen: 1, sheenColor: 0xbfe8ea, sheenRoughness: 0.35, emissive: 0x0b2328, side: THREE.DoubleSide }), 'silk');
}
