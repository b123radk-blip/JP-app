// Props of q-calendar-window: the four painted calendar sheets and window views, and the kitchen they hang in.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';
import { rand } from './timeline.js';
import { mat, rbox, solid } from './scene-kit.js';

const paint = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const fill = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.fill(); };
const dot = (g, c, x, y, r, ry = r, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, a, 0, 7); g.fill(); };
const grad = (g, y0, y1, ...cs) => { const q = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q; };
const leaf = (g, c, x, y, r, a) => {   // a maple leaf
  g.save(); g.translate(x, y); g.rotate(a); const pts = [];
  [1, 0.42, 0.85, 0.38, 0.62, 0.2, 0.62, 0.38, 0.85, 0.42].forEach((k, i) => { const th = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([Math.cos(th) * r * k, Math.sin(th) * r * k]); });
  fill(g, c, pts); g.fillStyle = c; g.fillRect(-r * 0.05, 0, r * 0.1, r * 0.8); g.restore();
};

// The pictures, drawn into a w x h area (season 0 winter, 1 spring, 2 summer, 3 autumn).
function picture(g, s, w, h) {
  g.fillStyle = grad(g, 0, h, ...[['#3f6fb4', '#cfe4f6'], ['#8fc4ee', '#fbe9f0'], ['#1f8fe0', '#bfe9fb'], ['#e9a860', '#fbe3b8']][s]); g.fillRect(0, 0, w, h);
  if (s === 0) {
    for (const [x, top, half, c, sh] of [[0.26, 0.24, 0.36, '#6c86b4', '#49618f'], [0.78, 0.3, 0.34, '#7c95c0', '#566d9a'], [0.53, 0.1, 0.42, '#5a74a6', '#3d5484']]) {
      fill(g, c, [[w * (x - half), h], [w * x, h * top], [w * (x + half), h]]);
      fill(g, sh, [[w * x, h * top], [w * (x + half), h], [w * (x + 0.08), h]]);
      const cap = (k, col, x2) => fill(g, col, [[w * x, h * top], [w * (x + half * k), h * (top + (1 - top) * k)], [w * (x + half * k * 0.45), h * (top + (1 - top) * k * 0.78)], [w * (x + x2), h * (top + (1 - top) * k * 1.05)], [w * (x - half * k * 0.35), h * (top + (1 - top) * k * 0.8)], [w * (x - half * k), h * (top + (1 - top) * k)]]);
      cap(0.46, '#ffffff', 0.01);
    }
    fill(g, '#eef5fc', [[0, h], [0, h * 0.8], [w * 0.3, h * 0.73], [w * 0.62, h * 0.86], [w, h * 0.76], [w, h]]);
    for (const x of [0.07, 0.13, 0.9]) for (let k = 0; k < 3; k++) fill(g, '#2e5a58', [[w * x, h * (0.56 + k * 0.08)], [w * (x + 0.045), h * (0.72 + k * 0.08)], [w * (x - 0.045), h * (0.72 + k * 0.08)]]);
  } else if (s === 1) {
    fill(g, '#9cc56a', [[0, h], [0, h * 0.74], [w * 0.4, h * 0.66], [w, h * 0.78], [w, h]]);
    for (const [x, y, r] of [[0.24, 0.42, 0.24], [0.74, 0.38, 0.27]]) {
      fill(g, '#6b4232', [[w * (x - 0.025), h * 0.9], [w * (x - 0.008), h * y], [w * (x + 0.012), h * y], [w * (x + 0.03), h * 0.9]]);
      for (let i = 0; i < 150; i++) { const a = rand(i, 1) * 7, d = Math.sqrt(rand(i, 2)); dot(g, ['#f08fb4', '#f7b4cc', '#fbd3e1', '#e9739f'][i % 4], w * x + Math.cos(a) * d * w * r, h * y + Math.sin(a) * d * h * r * 1.05, w * 0.036); }
    }
    for (let i = 0; i < 40; i++) dot(g, '#f6a8c4', rand(i, 3) * w, h * (0.6 + rand(i, 4) * 0.4), w * 0.014, w * 0.009, rand(i, 5) * 3);
  } else if (s === 2) {
    dot(g, '#fff3b0', w * 0.14, h * 0.2, w * 0.07);
    g.fillStyle = grad(g, h * 0.5, h * 0.74, '#0b6fb8', '#27b4c8'); g.fillRect(0, h * 0.5, w, h * 0.25);
    fill(g, '#f4d79a', [[0, h], [0, h * 0.72], [w * 0.5, h * 0.67], [w, h * 0.76], [w, h]]);
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h * 0.72); g.quadraticCurveTo(w * 0.3, h * 0.66, w * 0.5, h * 0.67); g.quadraticCurveTo(w * 0.8, h * 0.71, w, h * 0.76); g.stroke();
    g.strokeStyle = '#f2ece0'; g.lineWidth = 9; g.beginPath(); g.moveTo(w * 0.6, h * 0.34); g.lineTo(w * 0.55, h * 0.9); g.stroke();
    const cx = w * 0.6, cy = h * 0.43, R = w * 0.27;
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e23b33'; g.beginPath(); g.moveTo(cx + 6, cy - R * 0.62); g.lineTo(cx - R + (i * R) / 3, cy); g.quadraticCurveTo(cx - R + ((i + 0.5) * R) / 3, cy - R * 0.12, cx - R + ((i + 1) * R) / 3, cy); g.fill(); }
    fill(g, '#2f86d6', [[w * 0.16, h * 0.86], [w * 0.42, h * 0.83], [w * 0.46, h * 0.93], [w * 0.2, h * 0.96]]);
  } else {
    fill(g, '#b8562e', [[0, h], [0, h * 0.55], [w * 0.28, h * 0.42], [w * 0.55, h * 0.66], [w * 0.8, h * 0.46], [w, h * 0.56], [w, h]]);
    fill(g, '#8c3a26', [[0, h], [0, h * 0.78], [w * 0.4, h * 0.68], [w * 0.7, h * 0.84], [w, h * 0.72], [w, h]]);
    for (let i = 0; i < 70; i++) { const right = i % 2, x = right ? 1 - rand(i, 6) * rand(i, 8) * 0.6 : rand(i, 6) * rand(i, 8) * 0.6; leaf(g, ['#c81e1e', '#e0452a', '#a5121c', '#ee7a22'][i % 4], w * x, h * rand(i, 7) * (right ? 0.5 : 0.42), w * (0.04 + rand(i, 9) * 0.035), rand(i, 10) * 6); }
    leaf(g, '#c4181c', w * 0.52, h * 0.55, w * 0.2, 0.25);
  }
}

// One whole sheet: the picture above, the month grid below with a dot in each box and one box ringed in red.
export const RINGS = [[2, 1], [5, 2], [1, 3], [4, 2]];
export const page = (s) => paint(512, 648, (g, w, h) => {
  g.fillStyle = '#fdfbf4'; g.fillRect(0, 0, w, h);
  g.save(); g.translate(20, 36); g.beginPath(); g.rect(0, 0, w - 40, 300); g.clip(); picture(g, s, w - 40, 300); g.restore();
  const x0 = 22, y0 = 356, cw = (w - 44) / 7, ch = 49;
  g.fillStyle = ['#3d5f9e', '#d9678f', '#1f8fae', '#b8482a'][s]; g.fillRect(x0, y0, cw * 7, 24);
  for (let c = 0; c < 7; c++) dot(g, '#ffffff', x0 + (c + 0.5) * cw, y0 + 12, 5);
  for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) dot(g, c === 0 ? '#c8605a' : c === 6 ? '#5b7fc0' : '#8d8a84', x0 + (c + 0.5) * cw, y0 + 24 + (r + 0.5) * ch, 6.5);
  g.strokeStyle = '#57544e'; g.lineWidth = 3.5;
  for (let c = 0; c <= 7; c++) { g.beginPath(); g.moveTo(x0 + c * cw, y0 + 24); g.lineTo(x0 + c * cw, y0 + 24 + 5 * ch); g.stroke(); }
  for (let r = 0; r <= 5; r++) { g.beginPath(); g.moveTo(x0, y0 + 24 + r * ch); g.lineTo(x0 + cw * 7, y0 + 24 + r * ch); g.stroke(); }
  const [c, r] = RINGS[s];
  g.strokeStyle = '#e0141c'; g.lineWidth = 9; g.beginPath(); g.ellipse(x0 + (c + 0.5) * cw, y0 + 24 + (r + 0.5) * ch, cw * 0.42, ch * 0.42, -0.15, 0, 7); g.stroke();
});

// What the window shows in each season.
export const view = (s) => paint(256, 352, (g, w, h) => {
  g.fillStyle = grad(g, 0, h, ...[['#7d93ad', '#cdd9e6'], ['#8ecdf2', '#e6f4fb'], ['#1787e6', '#aee2fb'], ['#8fb0c8', '#f4dcb6']][s]); g.fillRect(0, 0, w, h);
  const ground = ['#f2f7fc', '#9ecb6c', '#79b64a', '#b98a4c'][s];
  const trunk = () => { fill(g, '#5a3b2c', [[w * 0.36, h], [w * 0.45, h * 0.5], [w * 0.52, h * 0.5], [w * 0.6, h]]); g.strokeStyle = '#5a3b2c'; g.lineWidth = 7; for (const [x, y] of [[0.18, 0.34], [0.5, 0.2], [0.8, 0.36]]) { g.beginPath(); g.moveTo(w * 0.48, h * 0.62); g.lineTo(w * x, h * y); g.stroke(); } };
  const crown = (cols, n, r) => { for (let i = 0; i < n; i++) { const a = rand(i, 11) * 7, d = Math.sqrt(rand(i, 12)); dot(g, cols[i % cols.length], w * 0.5 + Math.cos(a) * d * w * 0.4, h * 0.36 + Math.sin(a) * d * h * 0.24, w * r); } };
  trunk();
  if (s === 0) { for (const [x, y] of [[0.18, 0.34], [0.5, 0.2], [0.8, 0.36]]) dot(g, '#ffffff', w * x, h * y, 24, 7); dot(g, '#ffffff', w * 0.48, h * 0.5, 30, 8); }
  if (s === 1) crown(['#f59ac0', '#fbc4d9', '#ee7fab'], 170, 0.055);
  if (s === 2) { crown(['#2f8c34', '#43a83f', '#66bd44', '#257a30'], 190, 0.075); const q = g.createRadialGradient(w * 0.83, h * 0.1, 8, w * 0.83, h * 0.1, 66); q.addColorStop(0, '#ffffe0'); q.addColorStop(0.35, '#ffe458'); q.addColorStop(1, 'rgba(255,228,90,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }
  if (s === 3) crown(['#d0301f', '#e8641f', '#a81c1c'], 110, 0.055);
  fill(g, ground, [[0, h], [0, h * 0.84], [w * 0.4, h * 0.8], [w, h * 0.87], [w, h]]);
});

export const printed = (map, glow = 0.3) => new THREE.MeshStandardMaterial({ map, roughness: 0.92, metalness: 0, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow });

// The wall, the counter under it and a kettle: all in plan units (u = 1) round the word's right edge.
export function kitchen(u, win) {
  const g = new THREE.Group(); g.name = 'kitchen';
  const wall = solid(u, mat.plaster(u, 0xf1eadb), 'wall', rbox(1.3, 1.13, 0.04, 0.015).translate(0.82, 0.545, -0.12)); g.add(wall);
  g.add(solid(u, mat.wood(u, 0x9a6b40, { along: 'x' }), 'counter', rbox(1.32, 0.05, 0.2, 0.012).translate(0.82, 0.005, -0.04)));
  const { x, y, w, h } = win, t = 0.035;
  g.add(still(u, [
    [pillow(w + t * 2, t, 0.05, 0.25).translate(x, y + h / 2 + t / 2, -0.085), 0xfaf8f2], [pillow(w + t * 2, t, 0.05, 0.25).translate(x, y - h / 2 - t / 2, -0.085), 0xfaf8f2],
    [pillow(t, h, 0.05, 0.25).translate(x - w / 2 - t / 2, y, -0.085), 0xfaf8f2], [pillow(t, h, 0.05, 0.25).translate(x + w / 2 + t / 2, y, -0.085), 0xfaf8f2],
    [pillow(0.014, h, 0.02, 0.25).translate(x, y, -0.072), 0xfaf8f2], [pillow(w, 0.014, 0.02, 0.25).translate(x, y + 0.06, -0.072), 0xfaf8f2],
    [pillow(w + 0.11, 0.03, 0.09, 0.3).translate(x, y - h / 2 - t - 0.008, -0.065), 0xe9e2d2],
  ], 'window-frame'));
  const k = 1.16, ky = 0.03;   // a small enamel kettle under the window
  g.add(still(u, [
    [ball(0.082, k, ky + 0.07, 0, 1, 0.86, 1), 0x2f6f73], [G.cyl(0.062, 0.07, 0.02, k, ky + 0.01, 0), 0x25585c],
    [G.cyl(0.04, 0.048, 0.016, k, ky + 0.142, 0), 0x3b8288], [ball(0.015, k, ky + 0.164, 0), 0x1e1c1a],
    [tube([[k - 0.06, ky + 0.07, 0], [k - 0.11, ky + 0.09, 0], [k - 0.135, ky + 0.145, 0]], 0.016), 0x2f6f73],
    [tube([[k - 0.05, ky + 0.14, 0], [k - 0.04, ky + 0.215, 0], [k + 0.04, ky + 0.215, 0], [k + 0.055, ky + 0.14, 0]], 0.009), 0x1e1c1a],
  ], 'kettle'));
  return g;
}

// The spiral binding, the backing card with the pad's edges, the hanger and the nail.
export function binding(u, { x, top, w, h }) {
  const g = new THREE.Group(), coil = []; g.name = 'binding';
  for (let i = 0; i < 17; i++) { const cx = x - w / 2 + 0.025 + (i * (w - 0.05)) / 16; coil.push([G.torus(0.018, 0.0034, 6.283, 0, 0, 0, 0).rotateY(Math.PI / 2 - 0.3).translate(cx, top + 0.004, 0.006), 0x3c3f44]); }
  g.add(still(u, [
    ...coil,
    [tube([[x - 0.09, top + 0.016, 0], [x, top + 0.09, -0.012], [x + 0.09, top + 0.016, 0]], 0.0035), 0x3c3f44],
    [G.cyl(0.011, 0.011, 0.04, x, top + 0.09, -0.02, Math.PI / 2), 0x8a8478], [ball(0.018, x, top + 0.092, 0.002, 1, 1, 0.5), 0xa59f92],
  ], 'spiral'));
  g.add(still(u, [
    [pillow(w + 0.012, h + 0.012, 0.012, 0.15).translate(x, top - h / 2 - 0.004, -0.022), 0xbdb6a6],
    [pillow(w + 0.004, h, 0.006, 0.12).translate(x + 0.004, top - h - 0.003 + h / 2, -0.012), 0xe8e3d6],
  ], 'backing'));
  return g;
}
