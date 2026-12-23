// Props of q-cat-on-head: a bald reader's bust, his newspaper, the armchair, the lamp and a soft tabby cat.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, pillow, tube, lathe, V3 } from './toy-people-kit.js';
import { solid, mat } from './scene-kit.js';
import { rand } from './timeline.js';

// the head: the cat stands on it, so its shape is shared (all in u)
export const H = { x: 0.74, y: 0.53, rx: 0.195, ry: 0.235, rz: 0.185 };
export const headTop = (x, z) => { const q = 1 - ((x - H.x) / H.rx) ** 2 - (z / H.rz) ** 2; return q > 0 ? H.y + H.ry * Math.sqrt(q) : -9; };
export const chairTop = (x) => 0.55 + 0.085 * Math.max(0, 1 - ((x - 0.74) / 0.49) ** 2);
export const CHAIR_Z = -0.2;
const SKIN = 0xd9a184, GREY = 0x9d9a96;
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, ...o });

export function man(u) {
  const g = new THREE.Group(); g.name = 'man';
  const head = new THREE.Group(); head.name = 'head'; head.position.set(H.x * u, H.y * u, 0); g.add(head);
  const at = (x, y, out = 0) => (H.rz + out) * Math.sqrt(Math.max(0.05, 1 - (x / H.rx) ** 2 - (y / H.ry) ** 2));   // the face's surface
  head.add(solid(u, phys(SKIN), 'skull', new THREE.SphereGeometry(1, 56, 40).scale(H.rx, H.ry, H.rz)));
  head.add(solid(u, phys(SKIN, { clearcoat: 0 }), 'ears-nose', ball(0.04, -H.rx - 0.004, -0.04, 0, 0.55, 1.2, 0.8), ball(0.04, H.rx + 0.004, -0.04, 0, 0.55, 1.2, 0.8),
    ball(0.03, 0, -0.062, at(0, -0.062) + 0.012, 0.95, 1.15, 1.1)));
  // the grey rim: tufts round the sides and back, none on top or in front
  const tufts = [];
  for (let i = 0; i < 150; i++) {
    const a = 0.33 * Math.PI + (i % 50) / 49 * 1.34 * Math.PI, row = Math.floor(i / 50), y = -0.085 + row * 0.045 + (rand(i, 1) - 0.5) * 0.02 - 0.02 * Math.max(0, Math.cos(a));
    const k = Math.sqrt(1 - (y / H.ry) ** 2);
    tufts.push([ball(0.027 + rand(i, 2) * 0.008, Math.sin(a) * H.rx * k * 0.99, y, Math.cos(a) * H.rz * k * 0.99, 1, 0.85, 1, 10), i % 3 ? GREY : 0xb6b2ac]);
  }
  head.add(still(u, tufts, 'rim', { glow: 0.12, roughness: 0.9 }));
  const face = [];
  for (const s of [-1, 1]) {
    face.push([tube([[s * 0.035, 0.052, at(0.035, 0.052, 0.005)], [s * 0.072, 0.066, at(0.072, 0.066, 0.008)], [s * 0.112, 0.05, at(0.112, 0.05, 0.004)]], 0.01), GREY]);
    face.push([ball(0.027, s * 0.07, 0.008, at(0.07, 0.008) - 0.012, 1.15, 0.9, 0.6), 0xf4efe8]);
    face.push([tube([[s * 0.006, -0.094, at(0, -0.094, 0.016)], [s * 0.045, -0.1, at(0.045, -0.1, 0.02)], [s * 0.085, -0.122, at(0.085, -0.122, 0.008)]], 0.018), 0xa8a39c]);
    face.push([ball(0.019, s * 0.022, -0.1, at(0.022, -0.1, 0.014), 1.5, 0.85, 0.9), 0xa8a39c]);
  }
  face.push([tube([[-0.035, -0.143, at(0.035, -0.143, 0.001)], [0, -0.148, at(0, -0.148, 0.001)], [0.035, -0.143, at(0.035, -0.143, 0.001)]], 0.0055), 0x8a4a40]);
  head.add(still(u, face, 'face', { glow: 0.15 }));
  const pupils = still(u, [-1, 1].flatMap((s) => [[ball(0.0135, s * 0.07, 0.008, at(0.07, 0.008) + 0.004, 1, 1, 0.6), 0x2a1c16], [ball(0.004, s * 0.07 + 0.004, 0.013, at(0.07, 0.008) + 0.013), 0xffffff]]), 'pupils', { glow: 0.1 }); head.add(pupils);
  const lids = still(u, [-1, 1].map((s) => [ball(0.03, 0, 0, 0, 1.15, 1, 0.55).translate(s * 0.07, 0, at(0.07, 0.008) - 0.001), SKIN]), 'lids', { glow: 0.15 }); head.add(lids);
  const z = H.rz + 0.022;
  head.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x5a4426, roughness: 0.3, metalness: 0.55 }), 'glasses',
    ...[-1, 1].flatMap((s) => [new THREE.TorusGeometry(0.051, 0.0058, 10, 40).translate(s * 0.072, 0.006, z), tube([[s * 0.122, 0.014, z - 0.004], [s * 0.18, 0.014, 0.11], [s * (H.rx + 0.012), -0.005, 0.02]], 0.0055)]),
    tube([[-0.022, 0.018, z], [0, 0.032, z + 0.006], [0.022, 0.018, z]], 0.0055)));
  // shoulders and cardigan
  const GREEN = 0x3f6b48, DARK = 0x2f5238;
  g.add(still(u, [
    [lathe([[0.001, 0], [0.27, 0], [0.305, 0.05], [0.31, 0.15], [0.27, 0.25], [0.19, 0.31], [0.1, 0.34], [0.001, 0.345]], 0.5).translate(H.x, 0, -0.04), GREEN], [G.cyl(0.085, 0.1, 0.1, H.x, 0.33, -0.01, 0, 0, 0, 32), SKIN],
    [tube([[H.x - 0.11, 0.335, 0.02], [H.x - 0.05, 0.29, 0.11], [H.x, 0.19, 0.135]], 0.022), DARK], [tube([[H.x + 0.11, 0.335, 0.02], [H.x + 0.05, 0.29, 0.11], [H.x, 0.19, 0.135]], 0.022), DARK],
    [tube([[H.x - 0.075, 0.33, 0.055], [H.x - 0.03, 0.295, 0.1], [H.x, 0.27, 0.11]], 0.02), 0xf0e8d8], [tube([[H.x + 0.075, 0.33, 0.055], [H.x + 0.03, 0.295, 0.1], [H.x, 0.27, 0.11]], 0.02), 0xf0e8d8],
    [ball(0.09, H.x, 0.25, 0.04, 0.8, 1, 0.7), 0xe8dfcc], ...[0.15, 0.08].map((y) => [ball(0.014, H.x, y, 0.118, 1, 1, 0.6), 0x8a6a40]),
  ], 'torso', { glow: 0.16, roughness: 0.95 }));
  const arms = [];
  for (const s of [-1, 1]) {
    arms.push([tube([[H.x + s * 0.24, 0.24, -0.02], [H.x + s * 0.34, 0.1, 0.08], [H.x + s * 0.27, 0.11, 0.21]], 0.052), GREEN]);
    arms.push([ball(0.046, H.x + s * 0.25, 0.125, 0.235, 0.85, 1.15, 0.8), SKIN], [G.capsule(0.015, 0.04, H.x + s * 0.228, 0.16, 0.27, s * 0.8), SKIN], [ball(0.05, H.x + s * 0.27, 0.11, 0.21), DARK]);
  }
  g.add(still(u, arms, 'arms', { glow: 0.16 }));
  return { g, pupils, lids };
}

function print(seed) {
  if (typeof document === 'undefined') return new THREE.DataTexture(new Uint8Array([220, 214, 200, 255]), 1, 1);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#ddd6c4'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#4c4a46'; g.fillRect(18, 16, 220, 14);
  g.fillStyle = '#8b877e'; g.fillRect(seed ? 134 : 18, 46, 104, 70);
  g.fillStyle = '#77736c';
  for (let col = 0; col < 2; col++) for (let i = 0; i < 17; i++) { const x = 18 + col * 116, y = 46 + i * 11.5; if (col === seed && y < 122) continue; g.fillRect(x, y, 100 - (rand(i, col + seed * 3) > 0.8 ? 40 : 4), 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function paper(u) {
  const g = new THREE.Group(); g.name = 'paper'; g.position.set(H.x * u, 0.145 * u, 0.245 * u); g.rotation.x = -0.12;
  const sheetGeo = (s) => { const geo = new THREE.PlaneGeometry(0.25 * u, 0.25 * u, 12, 1).translate(s * 0.125 * u, 0, 0), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (Math.abs(p.getX(i)) / u) * 0.16 * u - Math.sin(Math.abs(p.getX(i)) / (0.25 * u) * Math.PI) * 0.012 * u); geo.computeVertexNormals(); return geo; };
  const m = [0, 1].map((k) => new THREE.MeshStandardMaterial({ map: print(k), roughness: 0.95, side: THREE.DoubleSide, emissive: 0x222018 }));
  const l = new THREE.Mesh(sheetGeo(-1), m[0]), r = new THREE.Mesh(sheetGeo(1), m[1]); l.name = 'page-l'; r.name = 'page-r';
  const turn = new THREE.Mesh(sheetGeo(1), m[1]); turn.name = 'page-turn'; turn.position.z = 0.004 * u; g.add(l, r, turn);
  return { g, turn };
}

export function chair(u) {
  const g = new THREE.Group(); g.name = 'chair';
  const s = new THREE.Shape(), x0 = 0.28, x1 = 1.2;
  s.moveTo(x0, 0); s.lineTo(x1, 0); s.lineTo(x1, chairTop(x1) - 0.03);
  for (let i = 0; i <= 20; i++) { const x = x1 - (x1 - x0) * i / 20; s.lineTo(x, chairTop(x) - 0.03); }
  s.lineTo(x0, 0);
  const leather = phys(0x6e2a26, { roughness: 0.5, clearcoat: 0.2 });
  g.add(solid(u, leather, 'back', new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelThickness: 0.03, bevelSize: 0.028, bevelSegments: 5, curveSegments: 8 }).translate(0, 0, CHAIR_Z - 0.04),
    tube(Array.from({ length: 11 }, (_, i) => { const x = x0 + (x1 - x0) * i / 10; return [x, chairTop(x) - 0.028, CHAIR_Z]; }), 0.03, 60),
    G.capsule(0.075, 0.13, x0 + 0.02, 0.14, 0.02, 0), G.capsule(0.075, 0.13, x1 - 0.02, 0.14, 0.02, 0), G.sphere(0.085, x0 + 0.02, 0.215, 0.06, 1, 0.9, 1.4), G.sphere(0.085, x1 - 0.02, 0.215, 0.06, 1, 0.9, 1.4)));
  const studs = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = 0.37 + i * 0.058 + j * 0.028; studs.push(G.sphere(0.009, x, 0.44 - j * 0.11, CHAIR_Z + 0.062), G.sphere(0.009, 1.48 - x, 0.44 - j * 0.11, CHAIR_Z + 0.062)); }
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xa98a50, roughness: 0.35, metalness: 0.55 }), 'studs', ...studs));
  return g;
}

export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x8a6c3c, roughness: 0.35, metalness: 0.55 }), 'pole', G.cyl(0.011, 0.011, 0.96, 0.25, 0.48, -0.3), tube([[0.25, 0.95, -0.3], [0.26, 1.08, -0.27], [0.34, 1.07, -0.2]], 0.01)));
  const shade = solid(u, new THREE.MeshStandardMaterial({ color: 0xe8b868, emissive: 0x9a6a28, roughness: 0.8, side: THREE.DoubleSide }), 'shade', lathe([[0.045, 0.085], [0.07, 0.065], [0.115, -0.025], [0.122, -0.035]]).translate(0.34, 1.005, -0.2)); g.add(shade);
  g.add(solid(u, new THREE.MeshBasicMaterial({ color: 0xfff0c4 }), 'bulb', G.sphere(0.032, 0.34, 0.978, -0.2)));
  return g;
}

// a soft limb or body along a few points: the same skin reshaped every frame; its colours (the stripes) stay put
export function sausage(u, name, material, n, segs, sides, radius, colour) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((segs + 1) * sides * 3), col = new Float32Array(pos.length), idx = [], c = new THREE.Color();
  for (let i = 0; i <= segs; i++) for (let j = 0; j < sides; j++) {
    c.set(colour(i / segs, j / sides * Math.PI * 2)); col.set([c.r, c.g, c.b], (i * sides + j) * 3);
    if (i < segs) { const a = i * sides + j, b = i * sides + (j + 1) % sides; idx.push(a, b, a + sides, b, b + sides, a + sides); }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, material); mesh.name = name; mesh.frustumCulled = false;
  const pts = Array.from({ length: n }, () => new THREE.Vector3()), curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const p = V3(), t = V3(), a = V3(), b = V3(), up = V3(0, 1, 0);
  const set = (points) => {
    points.forEach((q, i) => pts[i].copy(q));
    a.set(0, 1, 0);
    for (let i = 0; i <= segs; i++) {
      const s = (1 - Math.cos(Math.PI * i / segs)) / 2, k = s * 0.6 + (i / segs) * 0.4;
      curve.getPoint(k, p); curve.getTangent(k, t);
      a.addScaledVector(t, -a.dot(t)); if (a.lengthSq() < 1e-6) a.copy(up).addScaledVector(t, -up.dot(t)).add(V3(1e-3, 0, 0)); a.normalize(); b.crossVectors(t, a);
      const end = Math.min(1, Math.min(i, segs - i) / (segs * 0.14)), r = radius(k) * Math.sqrt(Math.max(0, end * (2 - end))) * u;
      for (let j = 0; j < sides; j++) { const an = j / sides * Math.PI * 2, x = Math.cos(an) * r, y = Math.sin(an) * r, o = (i * sides + j) * 3; pos[o] = p.x * u + a.x * x + b.x * y; pos[o + 1] = p.y * u + a.y * x + b.y * y; pos[o + 2] = p.z * u + a.z * x + b.z * y; }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };
  return { mesh, set };
}

const FUR = 0x9c7650, STRIPE = 0x3f2a1c, CREAM = 0xeaddc4;
export function cat(u) {
  const g = new THREE.Group(); g.name = 'cat';
  const fur = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, emissive: 0x140d08, side: THREE.DoubleSide });
  const body = sausage(u, 'cat-body', fur, 6, 44, 24, (k) => 0.062 + 0.016 * Math.sin(Math.PI * Math.min(1, k * 1.1)) - 0.012 * Math.max(0, k - 0.75) * 4,
    (s, a) => (Math.cos(a) < -0.55 ? CREAM : Math.sin(s * 44 + Math.sin(a * 3) * 1.3) > 0.45 ? STRIPE : FUR));
  const tail = sausage(u, 'cat-tail', fur, 6, 36, 12, (k) => 0.027 - 0.006 * k, (s) => (s > 0.86 || Math.sin(s * 34) > 0.35 ? STRIPE : FUR));
  const legs = [0, 1, 2, 3].map((i) => sausage(u, `cat-leg-${i}`, fur, 3, 14, 12, (k) => 0.033 - 0.012 * Math.min(1, k * 1.4) + 0.004 * Math.max(0, k - 0.75) * 4,
    (s) => (s > 0.74 ? CREAM : Math.sin(s * 22) > 0.55 ? STRIPE : FUR)));
  g.add(body.mesh, tail.mesh, ...legs.map((l) => l.mesh));
  // the head
  const head = new THREE.Group(); head.name = 'cat-head'; g.add(head);
  const skull = new THREE.SphereGeometry(1, 40, 28).scale(0.072, 0.061, 0.062), p = skull.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const stripe = (y > 0.022 && Math.abs(Math.sin(x * 150 + 1.57)) > 0.83 && Math.abs(x) < 0.045) || (Math.abs(x) > 0.045 && Math.sin(y * 210) > 0.6);
    c.set(z > 0.025 && y < -0.012 ? CREAM : stripe ? STRIPE : FUR); col.push(c.r, c.g, c.b);
  }
  skull.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  head.add(solid(u, fur, 'cat-skull', skull));
  const bits = [];
  for (const s of [-1, 1]) {
    bits.push([new THREE.ConeGeometry(0.029, 0.058, 20).scale(1, 1, 0.55).rotateZ(-s * 0.4).translate(s * 0.047, 0.064, -0.004), FUR]);
    bits.push([new THREE.ConeGeometry(0.017, 0.038, 16).scale(1, 1, 0.35).rotateZ(-s * 0.4).translate(s * 0.046, 0.06, 0.011), 0xd8958a]);
    bits.push([ball(0.022, s * 0.017, -0.022, 0.052, 1.1, 0.85, 0.8), CREAM]);
    for (let i = 0; i < 3; i++) bits.push([tube([[s * 0.026, -0.018 - i * 0.006, 0.068], [s * 0.065, -0.012 - i * 0.012, 0.064], [s * 0.105, -0.016 - i * 0.018, 0.048]], 0.0011, 8), 0xf4eee2]);
  }
  bits.push([ball(0.0085, 0, -0.008, 0.069, 1.3, 0.85, 0.8), 0xc4706a]);
  head.add(still(u, bits, 'cat-face', { glow: 0.14, roughness: 0.9 }));
  const open = still(u, [-1, 1].flatMap((s) => [[ball(0.015, s * 0.028, 0.008, 0.052, 1.05, 0.95, 0.6), 0xc9c04a], [ball(0.0055, s * 0.028, 0.008, 0.0615, 0.8, 1.9, 0.5), 0x17100a]]), 'cat-eyes', { glow: 0.3 });
  const shut = still(u, [-1, 1].map((s) => [tube([[s * 0.012, 0.01, 0.059], [s * 0.028, 0.001, 0.063], [s * 0.046, 0.01, 0.056]], 0.0028, 12), 0x241810]), 'cat-shut', { glow: 0.1 });
  head.add(open, shut);
  return { g, body, tail, legs, head, open, shut };
}
