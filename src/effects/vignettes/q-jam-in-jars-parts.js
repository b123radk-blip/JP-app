// Props of the jam scene (unit space, u = 1): window, stove, copper pan, strawberries, jars, cloth lids, spoon, ladle.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe, tube, sheet } from './toy-people-kit.js';
import { rbox, solid, mat } from './scene-kit.js';
import { rand } from './timeline.js';

const cyl = (rt, rb, h, x = 0, y = 0, z = 0, seg = 24) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
export const WIN = { x0: 0.66, x1: 1.38, y0: 0.45, y1: 1.13 };

// one strawberry, middle at the origin, tip down, about 0.085 high
export function berry() {
  const l = [[lathe([[0, -0.044], [0.014, -0.037], [0.029, -0.014], [0.037, 0.008], [0.033, 0.024], [0.018, 0.033], [0, 0.034]], 1, 16), 0xc4121c]];
  for (let k = 0; k < 6; k++) l.push([ball(0.017, 0, 0, 0, 1.25, 0.2, 0.5, 6).translate(0.017, 0.035, 0).rotateY(k * 1.047), 0x3f8a22]);
  l.push([cyl(0.0035, 0.0045, 0.018, 0, 0.044, 0, 6), 0x5c9a2c]);
  for (let i = 0; i < 14; i++) { const h = (i * 0.5698) % 1, a = i * 4.74, y = -0.028 + 0.048 * h, r = y < 0.008 ? 0.019 + (y + 0.014) * 0.82 : 0.036 - (y - 0.008) * 0.25; l.push([ball(0.0032, Math.sin(a) * Math.max(0.013, r), y, Math.cos(a) * Math.max(0.013, r), 1, 1, 1, 5), 0xf2cf5a]); }
  return l;
}
const place = (list, x, y, z, rz = 0, rx = 0, s = 1) => list.map(([g, c]) => [g.scale(s, s, s).rotateX(rx).rotateZ(rz).translate(x, y, z), c]);

// basket of berries, sugar bowl, cold plate and a slice of bread, one mesh
export function props() {
  const l = [];
  const b = [0.88, 0.075, -0.1];
  l.push([lathe([[0, 0], [0.1, 0], [0.13, 0.1], [0.12, 0.1], [0.095, 0.02], [0, 0.02]], 0.75, 32).translate(...b), 0x8a5a26]);
  for (let k = 0; k < 4; k++) l.push([new THREE.TorusGeometry(0.104 + k * 0.008, 0.007, 6, 40).rotateX(Math.PI / 2).scale(1, 1, 0.75).translate(b[0], b[1] + 0.014 + k * 0.028, b[2]), k % 2 ? 0xb98440 : 0x9c6a2e]);
  l.push([tube([[-0.125, 0.1, 0], [-0.08, 0.215, -0.02], [0, 0.245, -0.03], [0.08, 0.215, -0.02], [0.125, 0.1, 0]], 0.009).translate(...b), 0x8a5a26]);
  for (let i = 0; i < 13; i++) l.push(...place(berry(), b[0] - 0.085 + 0.17 * ((i * 0.7549) % 1), b[1] + 0.1 + (i % 3) * 0.016, b[2] - 0.045 + 0.09 * ((i * 0.5698) % 1), (rand(i, 4) - 0.5) * 1.6, rand(i, 6) * 0.8 - 0.2));
  l.push([lathe([[0, 0], [0.05, 0], [0.09, 0.05], [0.095, 0.085], [0.084, 0.085], [0.078, 0.05], [0, 0.02]]).translate(1.18, 0.07, -0.05), 0xf2ece0], [ring(0.092, 0.006, 1.18, 0.156, -0.05), 0x2f5f9e], [ball(0.08, 1.18, 0.14, -0.05, 1, 0.55, 1), 0xfffdf6]);
  l.push(...place([[lathe([[0, 0], [0.12, 0], [0.15, 0.018], [0.142, 0.022], [0.11, 0.008], [0, 0.008]], 0.8, 40), 0xf4efe6], [ring(0.146, 0.004, 0, 0.022, 0, 0.8), 0x2f5f9e]], 0.98, 0.075, 0.2, 0, 0.3, 1.15));
  // bread, tipped so that its top shows
  l.push(...place([[pillow(0.19, 0.04, 0.17, 0.35), 0x9c5a1e], [pillow(0.165, 0.044, 0.145, 0.35), 0xf6e2b4], ...Array.from({ length: 9 }, (_, i) => [ball(0.005, -0.065 + 0.13 * ((i * 0.7549) % 1), 0.022, -0.055 + 0.11 * ((i * 0.5698) % 1), 1.4, 0.2, 1, 8), 0xd9b878])], 1.24, 0.118, 0.21, 0, 0.62, 1.22));
  return still(1, l, 'props', { glow: 0.2, roughness: 0.55 });
}
export function counter(u) {
  const g = new THREE.Group(); g.name = 'counter';
  g.add(solid(u, mat.wood(u, 0x6e4220, { along: 'x' }), 'top', rbox(1.34, 0.07, 0.62, 0.014).translate(0.82, 0.02, -0.02)));
  return g;
}
export const stove = (u) => still(u, [
  [rbox(0.54, 0.13, 0.36, 0.02).translate(0.49, 0.115, -0.06), 0x25232a], [rbox(0.58, 0.025, 0.4, 0.01).translate(0.49, 0.185, -0.06), 0x3a3840],
  [rbox(0.17, 0.075, 0.012, 0.004).translate(0.49, 0.11, 0.124), 0x17151a], [rbox(0.12, 0.014, 0.008, 0.003).translate(0.49, 0.122, 0.131), 0xff8a2a], [rbox(0.12, 0.014, 0.008, 0.003).translate(0.49, 0.096, 0.131), 0xff6a1a],
  [tube([[0.24, 0.155, 0.135], [0.49, 0.155, 0.15], [0.74, 0.155, 0.135]], 0.008), 0xb0a89a],
], 'stove', { glow: 0.16, roughness: 0.45 });

// wide copper pan, origin in the middle of its floor: radius 0.17 below, 0.235 at the rim, 0.11 high
export function pan(u) {
  const g = new THREE.Group(); g.name = 'pan';
  const copper = new THREE.MeshStandardMaterial({ color: 0xd8773c, metalness: 0.55, roughness: 0.32, emissive: 0x3a1406, side: THREE.DoubleSide });
  const geos = [lathe([[0, 0], [0.17, 0], [0.2, 0.025], [0.228, 0.108], [0.24, 0.112], [0.236, 0.12], [0.22, 0.112], [0.19, 0.03], [0.16, 0.014], [0, 0.014]], 1, 48)];
  for (const s of [-1, 1]) geos.push(tube([[s * 0.222, 0.092, -0.05], [s * 0.285, 0.1, -0.03], [s * 0.285, 0.1, 0.03], [s * 0.222, 0.092, 0.05]], 0.012));
  for (let i = 0; i < 70; i++) { const a = -1.5 + 3 * ((i * 0.7549) % 1), h = (i * 0.5698) % 1, r = 0.2 + 0.027 * h; geos.push(ball(0.012, 0, 0, 0, 1, 1, 0.22, 8).translate(0, 0, r).rotateY(a).translate(0, 0.03 + 0.07 * h, 0)); }
  g.add(solid(u, copper, 'copper', ...geos));
  return g;
}
export const glossy = (color, emissive, rough = 0.12) => new THREE.MeshStandardMaterial({ color, emissive, roughness: rough, metalness: 0.15 });

// window: evening sky, sun, hills, wooden frame and bars, plaster wall round it
export function windowWall(u) {
  const g = new THREE.Group(); g.name = 'window';
  const { x0, x1, y0, y1 } = WIN, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2;
  const sky = new THREE.PlaneGeometry(w, h, 8, 16).translate(cx, (y0 + y1) / 2, -0.012), p = sky.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) { const k = (p.getY(i) - y0) / h, c = new THREE.Color(0xf7a548).lerp(new THREE.Color(k < 0.5 ? 0xf7a548 : 0x9a6a86), Math.max(0, k - 0.5) * 2); if (k < 0.45) c.lerp(new THREE.Color(0xffd27a), 1 - k / 0.45); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const view = new THREE.Mesh(sky.scale(u, u, u), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); view.name = 'sky'; g.add(view);
  const l = [[new THREE.CircleGeometry(0.07, 32).translate(1.12, 0.73, -0.008), 0xffe9a8]];
  for (const [x, y, sx, c] of [[0.8, 0.5, 0.2, 0x8a4a42], [1.22, 0.47, 0.24, 0x7a3c3c], [1.0, 0.43, 0.3, 0x5c2c30]]) l.push([new THREE.CircleGeometry(1, 40, 0, Math.PI).scale(sx, 0.16, 1).translate(x, Math.max(y, y0), -0.006 + y0 * 0.002), c]);
  g.add(still(u, l, 'view', { glow: 0.75 }));
  const wood = [rbox(w + 0.08, 0.045, 0.06, 0.012).translate(cx, y1 + 0.015, 0), rbox(0.045, h, 0.06, 0.012).translate(x0 - 0.015, (y0 + y1) / 2, 0), rbox(0.045, h, 0.06, 0.012).translate(x1 + 0.015, (y0 + y1) / 2, 0),
    rbox(0.018, h, 0.025, 0.006).translate(cx - 0.11, (y0 + y1) / 2, 0), rbox(w, 0.018, 0.025, 0.006).translate(cx, y0 + h * 0.68, 0)];
  g.add(solid(u, mat.wood(u, 0x8a5c34, { along: 'y' }), 'frame', ...wood));
  g.add(solid(u, mat.plaster(u, 0x6a4a36), 'plaster', rbox(x0 - 0.36, 1.25, 0.02, 0.006).translate((x0 + 0.36) / 2, 0.62, -0.02), rbox(w, y0, 0.02, 0.006).translate(cx, y0 / 2, -0.02), rbox(w, 1.25 - y1, 0.02, 0.006).translate(cx, (1.25 + y1) / 2, -0.02), rbox(0.2, 1.25, 0.02, 0.006).translate(x1 + 0.1, 0.62, -0.02)));
  return g;
}
export const sill = (u) => solid(u, mat.wood(u, 0xc08a52, { along: 'x' }), 'sill', rbox(0.8, 0.035, 0.2, 0.012));

export const JAR = { r: 0.088, K: 1.22 };
const jarShape = (r) => [[0, 0], [r * 0.9, 0], [r, 0.02], [r, 0.145], [r * 0.78, 0.175], [r * 0.78, 0.2]];
export function glass(u, xs) {
  const geos = [], rims = [];
  for (const x of xs) { geos.push(lathe(jarShape(JAR.r), 1, 40).scale(JAR.K, JAR.K, JAR.K).translate(x, 0, 0)); rims.push(...[[ring(JAR.r * 0.79, 0.0055, 0, 0.2, 0), 0xf4f0e6], [ring(JAR.r * 0.93, 0.004, 0, 0.003, 0), 0xe8e4da]].map(([g, c]) => [g.scale(JAR.K, JAR.K, JAR.K).translate(x, 0, 0), c]));
    for (const [dx, hh] of [[-0.06, 0.11], [0.066, 0.05]]) rims.push([pillow(0.008, hh, 0.004, 0.7).translate(dx, 0.085, Math.sqrt(JAR.r ** 2 - dx ** 2) + 0.002).scale(JAR.K, JAR.K, JAR.K).translate(x, 0, 0), 0xffffff]); }
  const g = new THREE.Group(); g.name = 'glass';
  const m = solid(u, new THREE.MeshStandardMaterial({ color: 0xfff2e0, transparent: true, opacity: 0.17, roughness: 0.05, depthWrite: false }), 'walls', ...geos); m.renderOrder = 3; g.add(m);
  g.add(still(u, rims, 'rims', { glow: 0.45, roughness: 0.1 }));
  return g;
}
// the jam in one jar, origin on the floor of the jar (scaled in y as it is filled): fruit pieces and seeds show
export function jarJam(u, i, material) {
  const r = JAR.r * 0.93, g = new THREE.Group(); g.name = `jam${i}`;
  g.add(solid(u, material, 'body', lathe([[0, 0.006], [r * 0.9, 0.006], [r, 0.025], [r, 0.142], [r * 0.82, 0.163], [0, 0.166]], 1, 36).scale(JAR.K, JAR.K, JAR.K)));
  const l = [];
  for (let k = 0; k < 9; k++) { const a = -1.2 + 2.4 * ((k * 0.7549 + i * 0.3) % 1), y = 0.028 + 0.11 * ((k * 0.5698 + i * 0.2) % 1); l.push([ball(0.016, 0, 0, 0, 1, 0.8, 0.4, 10).rotateZ(k * 1.7).translate(0, y, r - 0.001).rotateY(a), k % 3 ? 0x6e0410 : 0xd0202c]); }
  for (let k = 0; k < 24; k++) { const a = -1.25 + 2.5 * ((k * 0.5698 + i * 0.17) % 1), y = 0.02 + 0.128 * ((k * 0.7549) % 1); l.push([ball(0.0036, 0, 0, 0, 1, 1.3, 0.6, 6).translate(0, y, r + 0.005).rotateY(a), 0xffd97a]); }
  g.add(still(u, l.map(([q, c]) => [q.scale(JAR.K, JAR.K, JAR.K), c]), 'fruit', { glow: 0.16, roughness: 0.2 }));
  return g;
}
// checked cloth over each jar, tied with string; origin at the jars' floor
export function lids(u, xs) {
  const l = [], R = JAR.r * 1.12;
  const prof = (s, a) => { const r = s * R, w = Math.max(0, s - 0.66) / 0.34; return [Math.sin(a) * r * (1 + 0.09 * w * Math.sin(a * 9)), 0.226 - 0.012 * s * s - 0.055 * w * w, Math.cos(a) * r * (1 + 0.09 * w * Math.sin(a * 9))]; };
  for (const x of xs) {
    const from = l.length;
    for (let i = 0; i < 20; i++) for (let j = 0; j < 6; j++) l.push([sheet(2, 2, (s, t) => { const p = prof((j + t) / 6, ((i + s) / 20) * Math.PI * 2); return p; }), (i % 2) && (j % 2) ? 0xc0182a : (i % 2) || (j % 2) ? 0xe8767c : 0xfff4ea]);
    l.push([ring(JAR.r * 0.84, 0.006, 0, 0.197, 0), 0xd9b070]);
    for (const s of [-1, 1]) l.push([tube([[0, 0.197, JAR.r * 0.86], [s * 0.035, 0.21, JAR.r * 0.98], [s * 0.034, 0.188, JAR.r], [0.003 * s, 0.194, JAR.r * 0.9], [s * 0.02, 0.155, JAR.r * 1.03]], 0.004), 0xd9b070]);
    for (let i = from; i < l.length; i++) l[i][0].scale(JAR.K, JAR.K, JAR.K).translate(x, 0, 0);
  }
  return still(u, l, 'lids', { glow: 0.3 });
}
// wooden spoon: bowl at the origin, handle up and to the right
export const SPOON = [0.19, 0.2, 0.03];
export const spoon = (u) => still(u, [
  [ball(0.04, 0, 0, 0, 1.15, 0.45, 0.85).rotateZ(0.8), 0xc89456], [tube([[0.02, 0.022, 0], [0.1, 0.105, 0.015], SPOON], 0.011), 0xc89456],
], 'spoon', { glow: 0.22, roughness: 0.6 });
// steel ladle: bowl at the origin, long handle up
export const LADLE = [0.11, 0.26, 0.02];
export const ladle = (u) => still(u, [
  [lathe([[0, -0.045], [0.03, -0.04], [0.05, -0.018], [0.056, 0.008], [0.05, 0.008], [0.04, -0.022], [0, -0.034]]), 0xb8bcc4], [ball(0.047, 0, -0.008, 0, 1, 0.3, 1), 0xb8081c],
  [tube([[0.052, 0.006, 0], [0.072, 0.09, 0.006], LADLE], 0.009), 0x9aa0aa],
], 'ladle', { glow: 0.2, roughness: 0.22 });
