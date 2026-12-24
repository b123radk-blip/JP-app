// Props of q-kite-rises: the crane kite, ribbons (string and tails), dry grass, mountains and river, the bare tree, crow, reel, cloud.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, tube, ball } from './toy-people-kit.js';
import { mat, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const KW = 0.37, KH = 0.41;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// the crane painted on the paper
function painting() {
  const c = document.createElement('canvas'); c.width = 448; c.height = 512; const g = c.getContext('2d');
  const path = (pts, fill) => { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length > 2) g.quadraticCurveTo(...p); else g.lineTo(...p); } g.closePath(); g.fillStyle = fill; g.fill(); };
  const disc = (x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); };
  g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, 448, 512);
  disc(224, 222, 168, '#cf2a1c');
  for (const s of [1, -1]) {                                                    // the two wings, raised, black flight feathers
    const X = (x) => 224 + s * x;
    path([[X(8), 270], [X(60), 190, X(104), 168], [X(160), 132, X(196), 52], [X(208), 150, X(178), 214], [X(130), 300, X(22), 322]], '#fffdf6');
    for (let i = 0; i < 5; i++) path([[X(196 - i * 8), 58 + i * 42], [X(214 - i * 16), 150 + i * 34, X(158 - i * 22), 232 + i * 22], [X(160 - i * 20), 180 + i * 34, X(196 - i * 8), 58 + i * 42]], '#141214');
  }
  path([[224, 250], [272, 296, 252, 356], [224, 384], [196, 356], [176, 296, 224, 250]], '#fffdf6');
  path([[196, 356], [224, 344, 252, 356], [262, 420], [224, 392], [186, 420]], '#141214');
  g.strokeStyle = '#141214'; g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(224, 268); g.bezierCurveTo(200, 210, 262, 180, 226, 122); g.stroke();
  disc(224, 114, 27, '#fffdf6'); disc(224, 98, 17, '#cf2a1c'); disc(212, 114, 5, '#141214');
  path([[240, 104], [318, 122], [240, 130]], '#141214');
  g.lineWidth = 8; for (const x of [208, 240]) { g.beginPath(); g.moveTo(x, 380); g.lineTo(x + (x - 224) * 0.6, 470); g.stroke(); }
  g.strokeStyle = '#141214'; g.lineWidth = 36; g.strokeRect(18, 18, 412, 476);
  g.strokeStyle = '#cf2a1c'; g.lineWidth = 10; g.strokeRect(46, 46, 356, 420);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function kite(u) {
  const g = new THREE.Group(); g.name = 'kite';
  const bulge = (k) => { const p = new THREE.PlaneGeometry(KW * u, KH * u, 20, 22), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i) / (KW * u) + 0.5, y = a.getY(i) / (KH * u) + 0.5; a.setZ(i, -k * u * Math.sin(Math.PI * x) * Math.sin(Math.PI * y)); } p.computeVertexNormals(); return p; };
  const flat = bulge(0.004), full = bulge(0.045);
  flat.morphAttributes.position = [full.attributes.position]; flat.morphAttributes.normal = [full.attributes.normal];
  const map = painting();
  const paper = new THREE.Mesh(flat, new THREE.MeshStandardMaterial({ map, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.35, roughness: 0.85, side: THREE.DoubleSide })); paper.name = 'kite-paper';
  const w = KW / 2 + 0.006, h = KH / 2 + 0.006, edge = [[-w, -h], [w, -h], [w, h], [-w, h]];
  const bones = edge.map((p, i) => { const q = edge[(i + 1) % 4]; return tube([[p[0], p[1], 0], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 0], [q[0], q[1], 0]], 0.0065, 8); });
  for (const [x, y] of edge) bones.push(ball(0.011, x, y, 0));
  const bridle = [[-KW * 0.42, KH * 0.42], [KW * 0.42, KH * 0.42], [0, -KH * 0.3]].map(([x, y]) => tube([[x, y, 0.004], [x / 2, (y + 0.02) / 2, 0.05], [0, 0.02, 0.09]], 0.0022, 10));
  g.add(paper, solid(u, mat.wood(u, 0xc9a35c), 'bamboo', ...bones), solid(u, new THREE.MeshStandardMaterial({ color: 0xf4f0e4, emissive: 0x666258 }), 'bridle', ...bridle));
  return { group: g, paper };
}

// a flat ribbon along fn(s) -> Vector3 (scene units), s in 0..1: string and tails
export function ribbon(u, n, width, color, name) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 6), idx = [];
  for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })); m.name = name; m.frustumCulled = false; m.userData.flies = true;
  const P = Array.from({ length: n + 1 }, () => V(0, 0, 0));
  m.set = (fn) => {
    for (let i = 0; i <= n; i++) P[i].copy(fn(i / n));
    for (let i = 0; i <= n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, w = width * u / 2, nx = -dy / l * w, ny = dx / l * w, p = P[i];
      pos.set([p.x + nx, p.y + ny, p.z, p.x - nx, p.y - ny, p.z], i * 6);
    }
    geo.attributes.position.needsUpdate = true; geo.computeBoundingBox(); geo.computeBoundingSphere();
  };
  return m;
}

export const gy = (z) => -0.16 * z;
export function grass(u) {
  const pos = [], col = [], h = [], idx = [], c = new THREE.Color(), tones = [0xd9ae52, 0xc59440, 0xe8c672, 0xa97c34];
  let n = 0;
  for (let i = 0; i < 1500; i++) {
    const x = 0.14 + rand(i, 1) * 1.34, z = -0.27 + rand(i, 2) * 0.56, len = (0.03 + rand(i, 3) * 0.055) * (z > 0.12 ? 0.6 : 1), lean = (rand(i, 4) - 0.5) * 0.04, w = 0.0045;
    c.set(tones[Math.floor(rand(i, 5) * 4)]);
    for (let j = 0; j <= 3; j++) {
      const s = j / 3, hw = w * (1 - s * 0.85);
      for (const side of [-1, 1]) { pos.push((x + lean * s * s + side * hw) * u, (gy(z) - 0.004 + len * s) * u, z * u); col.push(c.r * (0.65 + 0.5 * s), c.g * (0.65 + 0.5 * s), c.b * (0.65 + 0.5 * s)); h.push(s * len / 0.08); }
      if (j < 3) { const a = n + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    n += 8;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('hh', new THREE.Float32BufferAttribute(h, 1)); geo.setIndex(idx); geo.computeVertexNormals();
  const U = { uW: { value: 0 }, uP: { value: 0 }, uU: { value: u } };
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float hh; uniform float uW, uP, uU;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float x = position.x / uU, k = hh * hh, b = uW * (0.75 + 0.25 * sin(uP * 37.6991 + x * 14.));
        transformed.x -= uU * k * (0.06 * b + 0.006 * sin(uP * 18.8496 + x * 9. + position.z / uU * 20.)); transformed.y -= uU * k * 0.022 * b; }`);
  };
  m.customProgramCacheKey = () => 'kite-grass';
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'grass'; return { mesh, U };
}

export function land(u) {
  const g = new THREE.Group(); g.name = 'land';
  const bank = new THREE.Shape(); bank.moveTo(0.12, -0.3); bank.lineTo(1.5, -0.3); bank.lineTo(1.5, 0.3); bank.quadraticCurveTo(0.8, 0.34, 0.12, 0.28); bank.lineTo(0.12, -0.3);
  const ground = new THREE.ExtrudeGeometry(bank, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 16 }).rotateX(Math.PI / 2).translate(0, -0.012, 0).rotateX(0.16);
  g.add(still(u, [[ground, 0xb58a3e]], 'bank', { glow: 0.25, roughness: 1 }));
  const range = (pts, z, color, name) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], -0.02); for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (i === 0) s.lineTo(...p); else s.quadraticCurveTo((pts[i - 1][0] + p[0]) / 2 + 0.02, (pts[i - 1][1] + p[1]) / 2 - 0.012, p[0], p[1]); } s.lineTo(pts.at(-1)[0], -0.02); return [new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, z), color]; };
  const cap = (x, y, w, z) => { const s = new THREE.Shape(); s.moveTo(x, y); s.lineTo(x + w, y - w * 0.62); s.quadraticCurveTo(x + w * 0.5, y - w * 0.4, x + w * 0.25, y - w * 0.66); s.quadraticCurveTo(x, y - w * 0.35, x - w * 0.3, y - w * 0.62); s.quadraticCurveTo(x - w * 0.6, y - w * 0.4, x - w, y - w * 0.62); s.lineTo(x, y); return [new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: false }).translate(0, 0, z), 0xeef4fb]; };
  const hills = still(u, [
    range([[0.4, 0.02], [0.56, 0.2], [0.7, 0.32], [0.84, 0.19], [0.98, 0.23], [1.14, 0.38], [1.3, 0.24], [1.5, 0.2]], -0.45, 0x6f8cb8),
    cap(0.7, 0.32, 0.075, -0.437), cap(1.14, 0.38, 0.09, -0.437),
    range([[0.36, 0.01], [0.55, 0.1], [0.72, 0.09], [0.9, 0.15], [1.08, 0.08], [1.3, 0.13], [1.5, 0.09]], -0.41, 0x425d7c),
  ], 'mountains', { glow: 0.55, roughness: 1 }); hills.scale.y = 1.3; g.add(hills);
  const water = [[G.cyl(0.001, 0.001, 0.001, 0.8, -0.01, -0.36), 0x6fb8e8], [new THREE.BoxGeometry(1.16, 0.075, 0.01).translate(0.92, 0.08, -0.37), 0x5aa4da]];
  for (let i = 0; i < 26; i++) water.push([ball(0.012, 0.38 + rand(i, 1) * 1.06, 0.06 + rand(i, 2) * 0.045, -0.362, 2 + rand(i, 3) * 2, 0.16, 0.3, 8), 0xdff2ff]);
  g.add(still(u, water, 'river', { glow: 0.5 }));
  return g;
}

// a bare winter tree; its origin is the foot of the trunk
export function tree(u) {
  const geos = [], up = V(0, 1, 0);
  const branch = (a, dir, len, r, depth, k) => {
    const b = a.clone().addScaledVector(dir, len), s = new THREE.CylinderGeometry(r * 0.66, r, len, depth > 2 ? 12 : 7, 1, true);
    s.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir)).translate(...a.clone().add(b).multiplyScalar(0.5).toArray()); geos.push(s, new THREE.SphereGeometry(r * 0.66, 8, 6).translate(b.x, b.y, b.z));
    if (depth <= 0) return;
    for (let i = 0; i < (depth > 2 ? 3 : 2); i++) {
      const d = dir.clone().add(V((rand(k * 7 + i, 1) - 0.5) * 1.7 + (i - 0.8) * 0.4, rand(k * 7 + i, 2) * 0.5, (rand(k * 7 + i, 3) - 0.5) * 0.7)).normalize();
      branch(i === 2 ? a.clone().lerp(b, 0.6) : b, d, len * (0.66 + rand(k + i, 4) * 0.14), r * 0.6, depth - 1, k * 3 + i + 1);
    }
  };
  branch(V(0, 0, 0), V(-0.05, 1, 0).normalize(), 0.23, 0.038, 4, 1);
  geos.push(tube([[-0.01, 0.2, 0], [-0.07, 0.36, 0.02], [-0.13, 0.475, 0.03], [-0.2, 0.5, 0.03]], 0.011, 16));
  return solid(u, mat.wood(u, 0x55392a, { along: 'y' }), 'tree', ...geos);
}

// a carrion crow, its feet at the origin, looking toward -x
export function crow(u) {
  const g = new THREE.Group(); g.name = 'crow';
  g.add(still(u, [[ball(0.045, 0.005, 0.055, 0, 1.35, 0.95, 0.9), 0x1a1c28], [tube([[0.04, 0.055, 0], [0.085, 0.035, 0], [0.12, 0.022, 0]], 0.014, 8), 0x141620], [G.cyl(0.004, 0.004, 0.035, -0.008, 0.016, 0.012), 0x4a4650], [G.cyl(0.004, 0.004, 0.035, -0.008, 0.016, -0.012), 0x4a4650]], 'crow-body', { glow: 0.2, roughness: 0.45 }));
  const head = new THREE.Group(); head.name = 'crow-head'; head.position.set(-0.043 * u, 0.083 * u, 0);
  head.add(still(u, [[ball(0.031, -0.006, 0.012, 0), 0x1a1c28], [G.cyl(0.0015, 0.013, 0.048, -0.055, 0.01, 0, 0, 0, Math.PI / 2, 12), 0x35323c], [ball(0.0095, -0.016, 0.021, 0.027), 0xffffff], [ball(0.0048, -0.019, 0.021, 0.035), 0x050505]], 'crow-face', { glow: 0.25, roughness: 0.45 }));
  g.add(head);
  const wings = [1, -1].map((s) => { const w = new THREE.Group(); w.name = 'wing'; w.position.set(0, 0.068 * u, s * 0.035 * u);
    w.add(still(u, [[ball(0.03, 0.035, -0.008, 0, 1.9, 0.65, 0.25), 0x252a3c]], 'wing-feathers', { glow: 0.2, roughness: 0.4 })); g.add(w); return w; });
  return { group: g, head, wings };
}

// a wooden kite reel on two pegs; the drum turns
export function reel(u) {
  const g = new THREE.Group(); g.name = 'reel';
  const wood = () => mat.wood(u, 0x9a5c2a), drum = new THREE.Group(); drum.name = 'drum'; drum.position.y = 0.1 * u;
  const bars = [G.cyl(0.014, 0.014, 0.13, 0, 0, 0, Math.PI / 2, 0, 0, 14)];
  for (const z of [-0.04, 0.04]) { bars.push(G.torus(0.068, 0.01, Math.PI * 2, 0, 0, z)); for (let i = 0; i < 3; i++) bars.push(G.capsule(0.007, 0.12, 0, 0, z, i * Math.PI / 3)); }
  bars.push(G.capsule(0.009, 0.04, 0.045, 0.0, 0.07, 0).rotateX(0));
  drum.add(solid(u, wood(), 'drum-wood', ...bars), solid(u, new THREE.MeshStandardMaterial({ color: 0xf4efe0, emissive: 0x55524a }), 'thread', G.torus(0.04, 0.012, Math.PI * 2, 0, 0, 0.012), G.torus(0.04, 0.012, Math.PI * 2, 0, 0, -0.012)));
  g.add(drum, solid(u, wood(), 'pegs', ...[-0.062, 0.062].map((z) => tube([[0.02, -0.01, z], [0, 0.1, z]], 0.012, 4))));
  return { group: g, drum };
}

export function cloud(u) {
  const list = [[0, 0, 0.065], [-0.075, -0.012, 0.045], [0.072, -0.01, 0.05], [0.125, -0.026, 0.03], [-0.125, -0.028, 0.028], [0.025, 0.035, 0.045], [-0.04, 0.02, 0.045]].map(([x, y, r]) => [ball(r, x, y, 0, 1, 0.82, 0.55), 0xf6f9ff]);
  list.push([ball(0.05, 0, -0.028, 0, 3, 0.55, 0.6), 0xeaf1fc]);
  return still(u, list, 'cloud', { glow: 0.6, roughness: 1 });
}
