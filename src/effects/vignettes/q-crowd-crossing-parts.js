// Props of the big crossing, all in unit space (the model group is scaled by u). Plate coords: x across, z toward the viewer.
import * as THREE from 'three';
import { still, ball, lathe } from './toy-people-kit.js';
import { mergeColored } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

// a rounded box like the kit's pillow, with only as many segments as its size needs
function pillow(w, h, d, e) {
  const big = Math.max(w, h, d), g = big > 0.5 ? new THREE.SphereGeometry(1, 32, 20) : big > 0.08 ? new THREE.SphereGeometry(1, 16, 12) : new THREE.SphereGeometry(1, 8, 4);
  const p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}

export const W = 1.26, D = 0.96, CX = 0.42, CZ = 0.29;        // plate size; half the middle square
export const LAMPS = [[-0.5, -0.33], [0.5, -0.33], [-0.53, 0.34], [0.53, 0.34]];
export const SIGNALS = [[-0.445, -0.305], [0.445, -0.305], [-0.445, 0.305], [0.445, 0.305]];

// the wet asphalt with its zebra crossings, painted once: stripes, stop lines, then the lights lying on the wet road
export function ground() {
  const c = document.createElement('canvas'), S = 800; c.width = Math.round(W * S); c.height = Math.round(D * S);
  const g = c.getContext('2d'), X = (x) => (x + W / 2) * S, Z = (z) => (z + D / 2) * S;
  g.fillStyle = '#252a35'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 9000; i++) { g.fillStyle = rand(i, 1) > 0.5 ? '#ffffff0c' : '#00000024'; g.fillRect(rand(i, 2) * c.width, rand(i, 3) * c.height, 2 + rand(i, 4) * 3, 2); }
  g.fillStyle = '#c3c7cc';
  const bar = (x, z, w, d, a = 0) => { g.save(); g.translate(X(x), Z(z)); g.rotate(a); g.beginPath(); g.roundRect(-w * S / 2, -d * S / 2, w * S, d * S, 3); g.fill(); g.restore(); };
  for (let x = -0.3; x <= 0.301; x += 0.05) for (const z of [-0.235, 0.235]) bar(x, z, 0.026, 0.1);
  for (let z = -0.16; z <= 0.161; z += 0.05) for (const x of [-0.36, 0.36]) bar(x, z, 0.1, 0.026);
  const len = Math.hypot(0.56, 0.34), a = Math.atan2(0.34, 0.56);
  for (let k = -len / 2; k <= len / 2; k += 0.048) bar(k * Math.cos(a), k * Math.sin(a), 0.024, 0.09, a);
  g.globalAlpha = 0.7;
  for (const s of [-1, 1]) { bar(s * 0.43, -s * 0.09, 0.012, 0.17); bar(-s * 0.15, s * 0.31, 0.26, 0.012); }
  for (let k = 0; k < 3; k++) for (const s of [-1, 1]) { bar(s * (0.47 + k * 0.06), 0, 0.035, 0.008); bar(0, s * (0.34 + k * 0.05), 0.008, 0.028); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'lighter';
  const smear = (x, z, rx, rz, col, k) => { g.save(); g.translate(X(x), Z(z)); g.scale(rx * S, rz * S); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(${col},${k})`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  for (const [x, z] of LAMPS) { smear(x * 0.9, z * 0.85, 0.2, 0.16, '255,170,80', 0.5); smear(x * 0.9, z * 0.7, 0.022, 0.2, '255,200,120', 0.6); }
  for (let i = 0; i < 14; i++) smear((i % 2 ? 1 : -1) * (0.43 + rand(i, 5) * 0.18), -0.23 + rand(i, 6) * 0.1, 0.012, 0.1 + rand(i, 7) * 0.08, ['255,190,110', '120,200,255', '255,120,150'][i % 3], 0.5);
  for (let i = 0; i < 12; i++) smear(-0.4 + rand(i, 8) * 0.8, -0.3 + rand(i, 9) * 0.65, 0.02 + rand(i, 10) * 0.03, 0.12, '110,150,230', 0.22);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.012, D - 0.012).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0x888888, roughness: 0.32, metalness: 0.2 }));
  m.name = 'ground'; return m;
}

// plinth, corner pavements with kerbs, two shop houses at the back, lamp posts, signal posts, stopped cars, the island
export function city() {
  const L = [[pillow(W, 0.07, D, 0.12).translate(0, -0.037, 0), 0x171a22]], lit = [];
  const pave = (w, d) => { const s = new THREE.Shape(), r = 0.06; s.moveTo(-w / 2, -d / 2); s.lineTo(w / 2 - r, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); s.lineTo(w / 2, d / 2); s.lineTo(-w / 2, d / 2); s.closePath(); return s; };
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const w = W / 2 - 0.44, d = D / 2 - 0.3, flat = G.extrude(pave(w, d), 1).rotateX(-Math.PI / 2);
    flat.computeBoundingBox(); const b = flat.boundingBox; flat.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2).scale(1, 0.012 / (b.max.y - b.min.y), 1);
    // the rounded corner of the shape is at (+x, +z): mirror so it looks at the crossing
    flat.scale(-sx, 1, -sz); if (sx * sz < 0) { const ix = flat.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } else for (const at of Object.values(flat.attributes)) for (let i = 0; i < at.count; i += 3) for (let k = 0; k < at.itemSize; k++) { const a = at.array[i * at.itemSize + k]; at.array[i * at.itemSize + k] = at.array[(i + 1) * at.itemSize + k]; at.array[(i + 1) * at.itemSize + k] = a; } }
    flat.computeVertexNormals(); L.push([flat.translate(sx * (0.44 + w / 2), 0, sz * (0.3 + d / 2)), 0x555a66]);
    for (let k = 1; k < 4; k++) L.push([G.box(0.002, 0.001, d - 0.02, sx * (0.44 + k * w / 4), 0.0128, sz * (0.3 + d / 2)), 0x424652]);
  }
  const box = (w, h, d, x, y, z, col, e = 0.08) => L.push([pillow(w, h, d, e).translate(x, y, z), col]);
  const glass = (w, h, x, y, z, col) => { lit.push([pillow(w, h, 0.006, 0.15).translate(x, y, z), col]); for (let k = -1; k <= 1; k++) box(0.004, h, 0.004, x + k * w / 3.4, y, z + 0.003, 0x20222a); };
  const house = (x, w, h, col, shop, awn, seed) => {
    const z = -0.428, f = z + 0.05;
    box(w, h, 0.1, x, h / 2, z, col); box(w + 0.012, 0.014, 0.112, x, h, z, 0x2a2c36, 0.2);
    glass(w * 0.86, 0.07, x, 0.052, f, shop); box(w * 0.92, 0.012, 0.035, x, 0.1, f + 0.012, awn, 0.3);
    for (let y = 0.145; y < h - 0.03; y += 0.066) for (let k = 0; k < 4; k++) { const wx = x + (k - 1.5) * w / 4.3, on = rand(k + seed, y * 90) > 0.35; lit.push([pillow(w / 6.4, 0.038, 0.006, 0.2).translate(wx, y, f), on ? 0xffd590 : 0x2b3552]); box(w / 5.6, 0.006, 0.012, wx, y - 0.024, f, 0x22242e); }
    box(0.05, 0.022, 0.05, x - w * 0.2, h + 0.018, z, 0x60646e, 0.2); box(0.03, 0.03, 0.03, x + w * 0.22, h + 0.022, z, 0x50545e, 0.3);
  };
  house(-0.525, 0.19, 0.29, 0x4a4552, 0xffcf80, 0x8a3c44, 3); house(0.525, 0.19, 0.23, 0x3c4a58, 0xa8dcff, 0x2f6a68, 11);
  house(-0.32, 0.17, 0.2, 0x55443e, 0xffe0a8, 0x35527a, 23); house(0.3, 0.2, 0.33, 0x474c5c, 0xffc8a0, 0x8a6a30, 37);
  for (const [x, z] of LAMPS) { const s = -Math.sign(x); L.push([G.cyl(0.0045, 0.006, 0.2, x, 0.1, z), 0x1c1e26], [G.tube([[x, 0.19, z], [x + s * 0.012, 0.215, z], [x + s * 0.045, 0.212, z]], 0.0035), 0x1c1e26], [pillow(0.035, 0.012, 0.022, 0.6).translate(x + s * 0.05, 0.212, z), 0x1c1e26]); lit.push([ball(0.009, x + s * 0.05, 0.205, z, 1.3, 0.7, 1), 0xffd9a0]); }
  for (const [x, z] of SIGNALS) { L.push([G.cyl(0.0035, 0.0045, 0.11, x, 0.055, z), 0x2a2d36]); box(0.022, 0.044, 0.016, x, 0.128, z, 0x14161c, 0.25); }
  const car = (x, z, ry, col) => {
    const put = (geo, c, list = L) => list.push([geo.rotateY(ry).translate(x, 0, z), c]);
    put(pillow(0.085, 0.036, 0.17, 0.3).translate(0, 0.033, 0), col); put(pillow(0.074, 0.036, 0.09, 0.45).translate(0, 0.059, -0.012), col); put(pillow(0.076, 0.02, 0.074, 0.3).translate(0, 0.062, -0.012), 0x1a2030); put(pillow(0.064, 0.022, 0.092, 0.35).translate(0, 0.061, -0.012), 0x2a344a);
    for (const a of [-1, 1]) { for (const b of [-0.052, 0.052]) put(G.cyl(0.017, 0.017, 0.016, a * 0.038, 0.017, b, 0, 0, Math.PI / 2, 14), 0x0c0d10); put(ball(0.007, a * 0.027, 0.036, 0.083, 1.3, 0.7, 0.6), 0xfff2cc, lit); put(ball(0.006, a * 0.028, 0.038, -0.083, 1.3, 0.7, 0.6), 0xff3030, lit); }
  };
  // planters with clipped shrubs at the outer front corners, a bench and bollards
  for (const s of [-1, 1]) {
    box(0.1, 0.022, 0.04, s * 0.555, 0.022, 0.445, 0x7a6a5c, 0.2);
    for (let k = -1; k <= 1; k++) L.push([ball(0.019, s * 0.555 + k * 0.03, 0.043, 0.445, 1, 0.85, 1), k ? 0x3f6a48 : 0x4c7a50]);
    box(0.07, 0.006, 0.022, s * 0.47, 0.027, 0.455, 0x9a6a42, 0.2); box(0.006, 0.016, 0.018, s * 0.445, 0.017, 0.455, 0x1c1e26); box(0.006, 0.016, 0.018, s * 0.495, 0.017, 0.455, 0x1c1e26);
    for (let k = 0; k < 4; k++) L.push([G.capsule(0.004, 0.018, s * 0.447, 0.022, 0.33 + k * 0.03), 0xb8bcc6]);
  }
  car(-0.535, 0.085, Math.PI / 2, 0x6b7f99); car(0.535, -0.085, -Math.PI / 2, 0x9a3f44); car(-0.075, -0.385, 0, 0xc9cbd2);
  L.push([G.cyl(0.045, 0.05, 0.012, 0, 0.006, 0, 0, 0, 0, 32), 0x8a8f99]);
  const solid = still(1, L, 'city', { glow: 0.22, roughness: 0.6 });
  const glow = new THREE.Mesh(mergeColored(lit), new THREE.MeshBasicMaterial({ vertexColors: true })); glow.name = 'windows';
  return [solid, glow];
}

// soft round glows round the lamp heads (and the one with the umbrella)
export function halos(list, name) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(0.35, '#fff6'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: 0xffb45a, size: 0.09, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  p.name = name; return p;
}

// the one to find: yellow coat, yellow umbrella with ribs
export function yellowOne() {
  const Y = 0xffd414, L = [];
  L.push([lathe([[0, 0.025], [0.0185, 0.027], [0.0135, 0.05], [0.0145, 0.061], [0.006, 0.067], [0, 0.067]], 0.8, 14), Y], [ball(0.0105, 0, 0.077, 0), 0xf0c4a0], [ball(0.0112, 0, 0.081, -0.003, 1, 0.85, 1), 0x2a1c18]);
  for (const s of [-1, 1]) L.push([G.capsule(0.0045, 0.024, s * 0.007, 0.016, 0), 0x2a3040], [ball(0.006, s * 0.007, 0.004, 0.003, 1, 0.7, 1.5), 0x14161c]);
  L.push([G.tube([[-0.016, 0.06, 0], [-0.02, 0.047, 0.004], [-0.012, 0.045, 0.014]], 0.0045), Y], [G.tube([[0.014, 0.06, 0], [0.02, 0.055, 0.01], [0.012, 0.064, 0.014]], 0.0045), Y]);
  L.push([G.cyl(0.0014, 0.0014, 0.078, 0.012, 0.096, 0.012), 0x2a2620]);
  const dome = new THREE.LatheGeometry([[0.05, 0], [0.043, 0.012], [0.028, 0.022], [0.012, 0.027], [0.0005, 0.028]].map(([r, y]) => new THREE.Vector2(r, y)), 32);
  L.push([dome.translate(0.006, 0.112, 0.006), Y], [G.cyl(0.0015, 0.002, 0.012, 0.006, 0.144, 0.006), 0x2a2620]);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, p = (r, y) => [0.006 + Math.cos(a) * r, y, 0.006 + Math.sin(a) * r]; L.push([G.tube([p(0.0505, 0.112), p(0.043, 0.1245), p(0.028, 0.1345), p(0.002, 0.141)], 0.0009), 0x9a7400]); }
  const m = still(1, L, 'yellow-one', { glow: 0.6, roughness: 0.5 }); m.material.side = THREE.DoubleSide; return m;
}
