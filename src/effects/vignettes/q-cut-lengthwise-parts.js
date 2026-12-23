// Props of q-cut-lengthwise (all in u = 1): a cucumber that comes apart across or along, its wet cut faces, the knife and the board.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { pillow } from './toy-people-kit.js';

export const CUKE = { len: 0.64, r: 0.074 };
export const radius = (y) => { const s = Math.min(1, Math.abs((2 * y) / CUKE.len)); return CUKE.r * Math.max(0.06, Math.pow(1 - s ** 7, 0.5)) * (1 + 0.035 * Math.sin(y * 17 + 1) + (y > 0 ? -0.05 * s : 0.02 * s)); };

const paint = (w, h, draw) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};
const dot = (g, c, x, y, rx, ry = rx, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
const seed = (g, x, y, a, k = 1) => { dot(g, 'rgba(150,170,80,0.5)', x, y, 8 * k, 13 * k, a); dot(g, '#f4eecb', x, y, 5 * k, 9.5 * k, a); dot(g, '#d9cf98', x, y + 2 * k, 2.4 * k, 4.5 * k, a); };

const cross = () => paint(256, 256, (g) => {   // a round slice: skin, pale flesh, three seed chambers
  dot(g, '#1f5a1c', 128, 128, 128); dot(g, '#9ccb5a', 128, 128, 116); dot(g, '#e2f1bd', 128, 128, 104); dot(g, '#cfe79a', 128, 128, 76);
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3;
    dot(g, '#b9da78', 128 + Math.cos(a) * 36, 128 + Math.sin(a) * 36, 44, 27, a);
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, d = 20 + Math.floor(i / 2) * 17; seed(g, 128 + Math.cos(a) * d - Math.sin(a) * s * 13, 128 + Math.sin(a) * d + Math.cos(a) * s * 13, a + Math.PI / 2, 0.8); }
    g.strokeStyle = '#eef8d4'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a + 1.05) * 92, 128 + Math.sin(a + 1.05) * 92); g.stroke();
  }
});
const long = () => paint(128, 1024, (g, w, h) => {   // the face of a half: the seed channel runs the whole length
  g.fillStyle = '#e4f2bf'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1f5a1c'; g.fillRect(0, 0, 7, h); g.fillRect(w - 7, 0, 7, h);
  g.fillStyle = '#9ccb5a'; g.fillRect(7, 0, 8, h); g.fillRect(w - 15, 0, 8, h);
  dot(g, '#c3e084', 64, h / 2, 34, h * 0.45);
  dot(g, '#b0d468', 64, h / 2, 20, h * 0.42);
  for (let i = 0; i < 70; i++) { const side = i % 2 ? 1 : -1, y = 90 + Math.floor(i / 2) * 25; seed(g, 64 + side * (13 + rand(i, 1) * 5), y + rand(i, 2) * 8, side * -0.35); }
  g.strokeStyle = '#f2fadc'; g.lineWidth = 3; g.beginPath(); g.moveTo(64, 50); g.lineTo(64, h - 50); g.stroke();
  for (let i = 0; i < 160; i++) dot(g, 'rgba(255,255,255,0.55)', 18 + rand(i, 3) * 92, rand(i, 4) * h, 1.8);
});

const std = (o) => new THREE.MeshStandardMaterial(o);
export function materials() {
  const wet = (map) => new THREE.MeshPhysicalMaterial({ map, color: 0xe6e6e6, roughness: 0.75, clearcoat: 0.08, clearcoatRoughness: 0.6, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.18, side: THREE.DoubleSide });
  return { skin: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.45, clearcoatRoughness: 0.3, emissive: 0x0c2a08, emissiveIntensity: 0.6 }), round: wet(cross()), face: wet(long()) };
}

// The skin from y0 to y1, round the angles a0..a1 (x = cos a, z = sin a).
export function skinGeo(y0, y1, a0 = 0, a1 = Math.PI * 2) {
  const na = a1 - a0 > 4 ? 48 : 28, ny = Math.max(6, Math.round(((y1 - y0) / CUKE.len) * 100)), pos = [], col = [], idx = [];
  const dark = new THREE.Color(0x1d5c1a), mid = new THREE.Color(0x3f8f26), pale = new THREE.Color(0xa9cf55), c = new THREE.Color();
  for (let j = 0; j <= ny; j++) {
    const y = y0 + ((y1 - y0) * j) / ny, s = (2 * y) / CUKE.len;
    for (let i = 0; i <= na; i++) {
      const a = a0 + ((a1 - a0) * i) / na, m = Math.round((((a / (Math.PI * 2)) % 1) + 1) * 48) % 48, row = Math.round((y + 1) * 156);
      const wart = rand(m * 977 + row, 5) > 0.94 ? 1 : 0, r = radius(y) * (1 + 0.012 * Math.cos(a * 9) + wart * 0.05);
      pos.push(Math.cos(a) * r, y, Math.sin(a) * r);
      c.copy(dark).lerp(mid, 0.5 + 0.5 * Math.sin(a * 11 + Math.sin(y * 23)) * Math.sin(y * 9 + a * 2)).lerp(pale, Math.max(0, -s - 0.72) * 2.6 * (0.6 + 0.4 * Math.cos(a * 14)) + wart * 0.55);
      col.push(c.r, c.g, c.b);
      if (i < na && j < ny) { const p = j * (na + 1) + i; idx.push(p, p + na + 1, p + 1, p + 1, p + na + 1, p + na + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function faceGeo() {   // in the plane x = 0, as wide as the cucumber at every height
  const g = new THREE.PlaneGeometry(1, CUKE.len * 0.998, 2, 90), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i) * 2 * radius(y); p.setXYZ(i, 0, y, -x); }
  g.computeVertexNormals(); return g;
}

// The knife: its origin is the middle of the cutting edge, tip toward +y, spine toward +x, flat in the xy plane.
export function knife() {
  const g = new THREE.Group(); g.name = 'knife';
  const s = new THREE.Shape(); s.moveTo(0, -0.14); s.lineTo(0, 0.06); s.quadraticCurveTo(0.008, 0.14, 0.09, 0.185); s.quadraticCurveTo(0.134, 0.13, 0.138, 0.05); s.lineTo(0.138, -0.14); s.lineTo(0, -0.14);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 24 }).translate(0, 0, -0.002),
    std({ color: 0xb4bec8, metalness: 0.5, roughness: 0.55, emissive: 0x39424c, emissiveIntensity: 0.8 })); blade.name = 'blade';
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.2, 0.011).translate(0.007, -0.04, 0), std({ color: 0xffffff, roughness: 0.15, emissive: 0x9aa6b0 })); edge.name = 'edge';
  const handle = new THREE.Mesh(pillow(0.062, 0.17, 0.036, 0.55).translate(0.09, -0.232, 0), std({ color: 0x3a2116, roughness: 0.4, emissive: 0x1a0d07 })); handle.name = 'handle';
  // bolster and both rivets: one mesh in the blade's steel
  const bits = [pillow(0.07, 0.022, 0.028, 0.4).translate(0.09, -0.145, 0), ...[-0.2, -0.264].map((y) => new THREE.CylinderGeometry(0.008, 0.008, 0.042, 12).rotateX(Math.PI / 2).translate(0.09, y, 0))];
  const steel = new THREE.Mesh(mergeGeometries(bits.map((q) => { const n = q.index ? q.toNonIndexed() : q; n.deleteAttribute('uv'); return n; })), blade.material); steel.name = 'bolster';
  g.add(blade, edge, handle, steel); return g;
}

export function board(w, h) {
  const map = paint(1024, 900, (g, W, H) => {
    const planks = ['#c08a50', '#b47c44', '#c89458', '#ad743f', '#bd864d', '#c59057'];
    planks.forEach((c, i) => { g.fillStyle = c; g.fillRect((i * W) / 6, 0, W / 6 + 1, H); });
    for (let i = 0; i < 520; i++) { g.strokeStyle = i % 3 ? 'rgba(95,52,20,0.28)' : 'rgba(255,220,170,0.22)'; g.lineWidth = 1 + rand(i, 1) * 3; const x = rand(i, 2) * W, y = rand(i, 3) * H, l = 60 + rand(i, 4) * 300; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rand(i, 5) - 0.5) * 24, y + l / 2, x + (rand(i, 6) - 0.5) * 14, y + l); g.stroke(); }
    for (let i = 1; i < 6; i++) { g.fillStyle = 'rgba(70,38,14,0.55)'; g.fillRect((i * W) / 6 - 1.5, 0, 3, H); }
    for (let i = 0; i < 90; i++) { g.strokeStyle = 'rgba(255,232,196,0.3)'; g.lineWidth = 1.2; const x = rand(i, 7) * W, y = rand(i, 8) * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rand(i, 9) - 0.5) * 90, y + (rand(i, 10) - 0.5) * 30); g.stroke(); }
    const q = g.createRadialGradient(W * 0.5, H * 0.34, 80, W * 0.5, H * 0.45, W * 0.72); q.addColorStop(0, 'rgba(255,230,180,0.16)'); q.addColorStop(1, 'rgba(30,12,0,0.5)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  });
  const s = new THREE.Shape(), r = 0.07, x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, -0.074);
  const uv = geo.attributes.uv, p = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = new THREE.Mesh(geo, std({ map, roughness: 0.6, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.08 })); m.name = 'board'; return m;
}
