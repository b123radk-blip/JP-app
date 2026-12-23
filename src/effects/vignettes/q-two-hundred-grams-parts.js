// Props of the butcher's counter: marble slab, the fine brass balance, hung pans, brass weights and their velvet case,
// marbled meat on waxed paper and a china tray, the tongs, the opal-glass lamp.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, lathe, tube, ring } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const BRASS = 0xd0a04a, BRASS2 = 0xf0cc78, STEEL = 0xc6d0da;
const shine = { glow: 0.2, roughness: 0.26 };

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function veins(x, w, h, n, color, width, seed, step = 14) {
  x.strokeStyle = color; x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    let px = rand(i, seed) * w, py = rand(i, seed + 1) * h, a = rand(i, seed + 2) * 6.28;
    for (let k = 0; k < 7; k++) { x.lineWidth = width * (1 - k / 8) * (0.5 + rand(i * 7 + k, seed + 3)); x.beginPath(); x.moveTo(px, py); a += (rand(i * 11 + k, seed + 4) - 0.5) * 1.7; px += Math.cos(a) * step; py += Math.sin(a) * step; x.lineTo(px, py); x.stroke(); }
  }
}
export function marble(u) {
  const map = canvasTex(1024, 256, (x, w, h) => { x.fillStyle = '#d9dcdf'; x.fillRect(0, 0, w, h); veins(x, w, h, 34, 'rgba(100,112,126,.38)', 3.5, 3, 34); veins(x, w, h, 70, 'rgba(130,140,150,.3)', 1.5, 11, 18); });
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.22, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.1 });
  const g = new THREE.Group(); g.name = 'counter';
  g.add(solid(u, m, 'marble-top', rbox(1.34, 0.055, 0.5, 0.012).translate(0, -0.0275, 0)));
  g.add(solid(u, mat.wood(u, 0x2c3440), 'counter-front', rbox(1.28, 0.08, 0.44, 0.008).translate(0, -0.093, -0.015)));
  return g;
}
// base, turned column and the little ivory arc the needle reads against
export function column(u, py) {
  const arc = new THREE.Shape(); arc.absarc(0, 0, 0.24, Math.PI / 2 - 0.45, Math.PI / 2 + 0.45, false); arc.absarc(0, 0, 0.17, Math.PI / 2 + 0.45, Math.PI / 2 - 0.45, true);
  const ticks = [-3, -2, -1, 0, 1, 2, 3].map((i) => [rbox(i ? 0.0035 : 0.007, i ? 0.028 : 0.056, 0.004, 0.001).translate(0, i ? 0.217 : 0.205, 0).rotateZ(i * 0.12).translate(0, py, -0.014), 0x33261a]);
  return still(u, [
    [lathe([[0.001, 0], [0.11, 0], [0.11, 0.012], [0.09, 0.02], [0.07, 0.024], [0.03, 0.04], [0.018, 0.07], [0.014, 0.2], [0.022, 0.22], [0.012, 0.24], [0.011, py - 0.04], [0.02, py - 0.02], [0.008, py], [0.001, py]]), BRASS],
    [G.slab(arc, 0.008, 0.002).translate(0, py, -0.022), 0xf2ecd8], ...ticks,
    [tube([[-0.095, py + 0.17, -0.024], [-0.035, py + 0.07, -0.024], [0, py, -0.02]], 0.005), BRASS], [tube([[0.095, py + 0.17, -0.024], [0.035, py + 0.07, -0.024], [0, py, -0.02]], 0.005), BRASS],
  ], 'column', shine);
}
export function beamBar(u, arm) {
  return still(u, [
    [tube([[-arm, 0, 0], [-arm * 0.55, 0.012, 0], [0, 0.017, 0], [arm * 0.55, 0.012, 0], [arm, 0, 0]], 0.0085), BRASS2],
    [ball(0.022, 0, 0.008, 0.008), BRASS], [ball(0.008, 0, 0.008, 0.03), BRASS2],
    ...[-1, 1].flatMap((s) => [[ball(0.013, s * arm, 0, 0), BRASS2], [ring(0.012, 0.004, s * arm, -0.018, 0).rotateX(0), BRASS]]),
    [G.cyl(0.002, 0.007, 0.22, 0, 0.12, 0.004), 0x7a5210], [ball(0.012, 0, 0.19, 0.004, 0.8, 1.3, 0.6), 0x7a5210],
  ], 'beam', shine);
}
// a shallow dish on three fine chains; origin where the chains meet, the dish floor `drop` below
export function hungPan(u, r, drop) {
  const chains = [Math.PI / 6, Math.PI * 5 / 6, Math.PI * 1.5].map((a) => [tube([[0, -0.02, 0], [Math.cos(a) * r * 0.93, -drop + 0.02, -Math.sin(a) * r * 0.6]], 0.0032, 4), BRASS2]);
  return still(u, [
    [lathe([[0.001, -0.012], [r * 0.6, -0.014], [r - 0.008, -0.002], [r, 0.02], [r - 0.006, 0.02], [r - 0.016, 0.004], [r * 0.5, 0], [0.001, 0]], 0.66).translate(0, -drop, 0), BRASS],
    [ring(r - 0.003, 0.0045, 0, -drop + 0.02, 0, 0.66), BRASS2], ...chains, [ball(0.012, 0, -0.016, 0, 0.8, 1.3, 0.8), BRASS2],
  ], 'hung-pan', shine);
}
const knob = (s) => lathe([[0.001, 0], [0.03 * s, 0], [0.032 * s, 0.005 * s], [0.03 * s, 0.045 * s], [0.024 * s, 0.052 * s], [0.008 * s, 0.056 * s], [0.008 * s, 0.064 * s], [0.015 * s, 0.072 * s], [0.012 * s, 0.082 * s], [0.001, 0.085 * s]]);
export const brassWeight = (u, s = 1) => still(u, [[knob(s), BRASS2], [ring(0.031 * s, 0.0025 * s, 0, 0.03 * s, 0), 0xb07f2c]], 'brass-weight', shine);
export function weightCase(u) {
  const g = new THREE.Group(); g.name = 'case';
  const wood = 0x6a3a1c, velvet = 0x1f3a6e;
  g.add(still(u, [
    [rbox(0.28, 0.045, 0.14, 0.01).translate(0, 0.022, 0), wood], [rbox(0.252, 0.01, 0.112, 0.003).translate(0, 0.047, 0), velvet],
    [rbox(0.28, 0.15, 0.022, 0.008).translate(0, 0.075, 0).rotateX(-0.18).translate(0, 0.043, -0.072), wood],
    [rbox(0.25, 0.122, 0.006, 0.002).translate(0, 0.075, 0.012).rotateX(-0.18).translate(0, 0.043, -0.072), velvet],
    [ball(0.008, 0, 0.022, 0.071, 1.4, 1, 0.5), BRASS2],
  ], 'case-box', { glow: 0.2, roughness: 0.6 }));
  g.add(still(u, [
    ...[[-0.085, 1], [-0.022, 0.8], [0.03, 0.62]].map(([x, s]) => [knob(s).translate(x, 0.05, -0.012), BRASS2]),
    [G.cyl(0.011, 0.012, 0.008, 0.074, 0.056, 0.01), BRASS], [G.cyl(0.009, 0.01, 0.006, 0.103, 0.055, 0.012), BRASS],
    ...[0, 1, 2].map((i) => [rbox(0.026 - i * 0.004, 0.004, 0.026 - i * 0.004, 0.001).rotateX(0.5).translate(0.045 + i * 0.033, 0.062, 0.038), BRASS2]),
  ], 'case-weights', shine));
  return g;
}
// one marbled slice, rippled; w across, d deep
function sliceGeo(w, d, seed) {
  const s = new THREE.Shape(), pts = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), k = 0.9 + 0.2 * rand(i, seed); pts.push(new THREE.Vector2(Math.sign(c) * Math.abs(c) ** 0.7 * w / 2 * k, Math.sign(n) * Math.abs(n) ** 0.7 * d / 2 * k)); }
  s.moveTo(pts[0].x, pts[0].y); s.splineThru([...pts.slice(1), pts[0]]);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.007, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 4 });
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, x / w + 0.5, y / d + 0.5); p.setZ(i, p.getZ(i) + 0.006 * Math.sin(x / w * 9 + seed) * Math.cos(y / d * 4)); }
  g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
}
export function meat(u) {
  const map = canvasTex(256, 192, (x, w, h) => {
    x.fillStyle = '#b21f2b'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { x.fillStyle = i % 2 ? 'rgba(130,8,24,.3)' : 'rgba(215,60,62,.3)'; x.beginPath(); x.ellipse(rand(i, 1) * w, rand(i, 2) * h, 8 + rand(i, 3) * 18, 5 + rand(i, 4) * 9, rand(i, 5) * 3, 0, 7); x.fill(); }
    veins(x, w, h, 26, '#f4cfc4', 5, 21, 13); veins(x, w, h, 50, 'rgba(250,225,215,.8)', 2.2, 31, 8);
    x.strokeStyle = '#f6e6d6'; x.lineWidth = 20; x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(w * 0.3, 2, w * 0.7, 34, w, 14); x.stroke();
  });
  const m = new THREE.MeshPhysicalMaterial({ map, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.14 });
  return (w, d, seed) => { const x = new THREE.Mesh(sliceGeo(w, d, seed), m); x.geometry.scale(u, u, u); x.name = 'meat'; return x; };
}
export const paper = (u) => still(u, [[rbox(0.29, 0.004, 0.2, 0.001).rotateY(0.14), 0xf4ead2], [rbox(0.075, 0.004, 0.14, 0.001).rotateZ(-0.6).translate(-0.168, 0.022, 0.0), 0xfbf4e2], [rbox(0.075, 0.004, 0.14, 0.001).rotateZ(0.6).translate(0.168, 0.022, 0.0), 0xfbf4e2]], 'paper', { glow: 0.2, roughness: 0.6 });
export const tray = (u) => still(u, [[pillow(0.23, 0.03, 0.17, 0.3).translate(0, 0.012, 0), 0xf6f6f2], [rbox(0.2, 0.006, 0.14, 0.002).translate(0, 0.028, 0), 0xdfe4e8], [rbox(0.235, 0.007, 0.175, 0.003).translate(0, 0.008, 0), 0x34589a]], 'tray', { glow: 0.2, roughness: 0.2 });
// tongs: two sprung arms, origin between the tips, running up +y to the joint; arm(k) 1 = open
export function tongs(u, len) {
  const g = new THREE.Group(); g.name = 'tongs';
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.name = 'tong-arm'; a.position.y = len * u;
    a.add(still(u, [[tube([[0, 0, 0], [s * 0.018, -len * 0.3, 0], [s * 0.018, -len * 0.68, 0], [s * 0.005, -len, 0]], 0.0048), STEEL], [ball(0.008, s * 0.005, -len, 0, 0.6, 1.4, 1.3), STEEL]], 'tong', shine));
    g.add(a); return a;
  });
  g.add(still(u, [[ball(0.012, 0, len, 0, 1.3, 1, 1), STEEL]], 'tong-joint', shine));
  g.open = (k) => arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * 0.075 * k; });
  return g;
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [
    [lathe([[0.001, 0], [0.075, 0], [0.07, 0.015], [0.02, 0.035], [0.001, 0.04]]), BRASS],
    [tube([[0, 0.02, 0], [0.02, 0.4, 0], [0.01, 0.72, 0], [-0.08, 0.83, 0.02], [-0.17, 0.8, 0.04]], 0.009), BRASS], [ball(0.022, -0.17, 0.79, 0.04), BRASS2],
  ], 'lamp-stem', shine));
  g.add(still(u, [[lathe([[0.125, 0], [0.12, 0.03], [0.09, 0.075], [0.04, 0.1], [0.001, 0.104]]).translate(-0.17, 0.685, 0.04), 0xd8f0ea]], 'lamp-shade', { glow: 0.62, roughness: 0.15 }));
  g.add(still(u, [[ring(0.123, 0.006, -0.17, 0.687, 0.04), BRASS2], [ball(0.032, -0.17, 0.69, 0.04), 0xfff6dc]], 'lamp-rim', { glow: 0.8 }));
  return g;
}
