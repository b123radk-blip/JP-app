// The family tree of q-aunt-tree: living portrait frames, the old tree and its garden, the light that runs along the
// branches, and the cut that keeps each toy person inside its frame. Unit space unless said, all lengths x u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, ball, V3 } from './toy-people-kit.js';
import { mat, solid, glow } from './scene-kit.js';

// discard everything of a person below the world height in `cut`
export function cutBelow(obj, cut) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, prev = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (s, r) => {
      prev.call(m, s, r); s.uniforms.uCut = cut;
      s.vertexShader = 'varying float vCutY;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvCutY = (modelMatrix * vec4(transformed, 1.0)).y;');
      s.fragmentShader = 'uniform float uCut; varying float vCutY;\n' + s.fragmentShader.replace('void main() {', 'void main() {\nif (vCutY < uCut) discard;');
    };
    m.customProgramCacheKey = () => key + 'cut';
  });
}

function rounded(path, w, h, r) {
  const x = -w / 2, y = -h / 2;
  path.moveTo(x + r, y); path.lineTo(x + w - r, y); path.quadraticCurveTo(x + w, y, x + w, y + r); path.lineTo(x + w, y + h - r);
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h); path.lineTo(x + r, y + h); path.quadraticCurveTo(x, y + h, x, y + h - r); path.lineTo(x, y + r); path.quadraticCurveTo(x, y, x + r, y);
  return path;
}

// a shadow-box frame, inner w x h, its middle at the origin: .lit(k) wakes the picture and its halo
export function portrait(u, w, h, { rim = 0x8a5a2a, gold = 0xe0ac48, back = 0x3a4a5a, border = 0.028, mats = new Map(), statics } = {}) {
  const g = new THREE.Group(); g.name = 'portrait';
  const ring = (ow, iw, depth, bevel) => { const s = rounded(new THREE.Shape(), w + ow * 2, h + ow * 2, 0.04); s.holes.push(rounded(new THREE.Path(), w + iw * 2, h + iw * 2, 0.025)); return G.slab(s, depth, bevel); };
  const shared = (key, make) => mats.get(key) ?? mats.set(key, make()).get(key), still_ = new THREE.Group();
  still_.add(solid(u, shared('rim' + rim, () => new THREE.MeshStandardMaterial({ color: rim, roughness: 0.5 })), 'frame-box', ring(border, 0, 0.1, 0.006).translate(0, 0, -0.045)));
  const beads = [];
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) beads.push(G.sphere(border * 0.62, x * (w / 2 + border * 0.45), y * (h / 2 + border * 0.45), 0.018));
  still_.add(solid(u, shared('gold' + gold, () => new THREE.MeshStandardMaterial({ color: gold, roughness: 0.3, metalness: 0.5, emissive: 0x3a2408 })), 'frame-gold', ring(border * 0.95, border * 0.45, 0.016, 0.005).translate(0, 0, 0.012), ring(0.008, 0, 0.012, 0.003).translate(0, 0, 0.01), ...beads));
  (statics ?? g).add(still_);
  const bm = new THREE.MeshStandardMaterial({ color: back, roughness: 0.9, emissive: 0x000000 });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry((w + 0.02) * u, (h + 0.02) * u), bm); panel.name = 'canvas'; panel.position.z = -0.09 * u; g.add(panel);
  const halo = glow(u, { color: 0xffd060, w: w * 2.1, h: h * 2.0, power: 1.6 }); halo.position.z = -0.1 * u; g.add(halo);
  const base = new THREE.Color(back), warm = new THREE.Color(0xffc45a);
  return { group: g, still: still_, lit(k) { bm.color.copy(base).multiplyScalar(0.55 + 0.45 * k).lerp(warm, 0.3 * k); bm.emissive.copy(bm.color).multiplyScalar(0.55 * k); halo.set(k); halo.visible = k > 0.01 && !g.userData.noHalo; } };
}

const curve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)));
// a branch thinning from r0 to r1
function limb(pts, r0, r1, seg = 24) {
  const c = curve(pts), g = new THREE.TubeGeometry(c, seg, r0, 10), p = g.attributes.position;
  for (let i = 0; i <= seg; i++) {
    const m = c.getPointAt(i / seg), k = 1 + (r1 / r0 - 1) * (i / seg);
    for (let j = 0; j <= 10; j++) { const n = i * 11 + j; p.setXYZ(n, m.x + (p.getX(n) - m.x) * k, m.y + (p.getY(n) - m.y) * k, m.z + (p.getZ(n) - m.z) * k); }
  }
  g.computeVertexNormals(); return g;
}

// points are plan units from the word's edge and the ground
export function tree(u) {
  const z = -0.17, wood = [
    limb([[0.8, -0.01, z], [0.77, 0.2, z], [0.8, 0.45, z], [0.77, 0.66, z], [0.79, 0.82, z]], 0.082, 0.042, 40),
    limb([[0.77, 0.72, z], [0.66, 0.83, z], [0.55, 0.85, z], [0.46, 0.8, z], [0.43, 0.7, z]], 0.034, 0.016, 32),
    limb([[0.79, 0.72, z], [0.92, 0.83, z], [1.03, 0.855, z], [1.13, 0.81, z], [1.16, 0.7, z]], 0.034, 0.016, 32),
    limb([[0.43, 0.42, z], [0.39, 0.35, z], [0.42, 0.27, z]], 0.018, 0.012, 12),
    limb([[0.79, 0.78, z], [0.82, 0.96, z], [0.79, 1.12, z]], 0.036, 0.012, 16),
    limb([[0.8, 0.5, z], [0.66, 0.56, z], [0.55, 0.54, z - 0.02]], 0.028, 0.012, 16),
    limb([[0.79, 0.4, z], [0.96, 0.48, z], [1.1, 0.53, z - 0.02]], 0.03, 0.012, 16),
    ...[-1, 1].map((s) => limb([[0.8, 0.1, z], [0.8 + s * 0.09, 0.025, z + 0.03], [0.8 + s * 0.19, -0.005, z + 0.07]], 0.045, 0.008, 14)),
  ];
  return solid(u, mat.wood(u, 0x5a3a26, { along: 'y' }), 'tree', ...wood);
}

export function leaves(u, L, n = 460) {
  const s = new THREE.Shape(); s.moveTo(-0.032, 0); s.bezierCurveTo(-0.022, 0.028, 0.014, 0.024, 0.034, 0); s.bezierCurveTo(0.014, -0.024, -0.022, -0.028, -0.032, 0);
  const d = [0x5d7a2e, 0x8a9a34, 0xc09a2e].map((c, i) => { const m = many([[new THREE.ShapeGeometry(s, 8).scale(u, u, u), c]], Math.ceil(n / 3), 0.55); m.name = 'leaves-' + i; return m; });
  const clumps = [[0.5, 0.95, 0.2], [0.8, 1.02, 0.22], [1.1, 0.95, 0.2], [0.33, 0.78, 0.13], [1.28, 0.78, 0.13], [0.62, 0.83, 0.15], [0.98, 0.83, 0.15]];
  const at = [];
  for (let i = 0; i < n; i++) {
    const [x, y, r] = clumps[i % clumps.length], a = i * 2.399, q = Math.sqrt((((Math.sin(i * 91.7) * 4375.85) % 1) + 1) % 1) * r;
    at.push([L(x + Math.cos(a) * q * 1.15, Math.min(1.15, y + Math.sin(a) * q * 0.75), -0.25 + 0.04 * Math.sin(i * 5.1)), a * 3.1]);
  }
  const step = (p) => { at.forEach(([q, a], i) => d[i % 3].set(Math.floor(i / 3), q.x, q.y + 0.003 * u * Math.sin(6.2832 * 2 * p + i), q.z, 1, a + 0.14 * Math.sin(6.2832 * 3 * p + i * 1.7))); d.forEach((m) => m.commit()); };
  return { meshes: d, step };
}

export function lawn(u) {
  const list = [[ball(1, 0.8, -0.02, -0.1, 0.62, 0.06, 0.24, 36), 0x4c6428]];
  for (let i = 0; i < 46; i++) {
    const x = 0.27 + ((i * 0.618) % 1) * 1.06, z = -0.04 + 0.11 * Math.sin(i * 3.7);
    list.push([G.lathe([[0.008, 0], [0.004, 0.028], [0.0006, 0.05 + 0.015 * Math.sin(i)]], x, 0.012, z), i % 2 ? 0x6a8a30 : 0x87993a]);
    if (i % 4 === 0) list.push([ball(0.012, x + 0.02, 0.05, z + 0.05, 1, 0.8, 1, 8), i % 8 ? 0xf6eecf : 0xe8865a]);
  }
  return still(u, list, 'lawn', { glow: 0.2 });
}

// the light along the family's way: .set(head 0..1, strength, behind) - bright at the head, a faint trail behind it
export function sap(u, L, pts, marks) {
  const c = curve(pts.map(([x, y]) => { const q = L(x, y, -0.055); return [q.x, q.y, q.z]; }));
  const uni = { uH: { value: 0 }, uK: { value: 0 } };
  const m = new THREE.Mesh(new THREE.TubeGeometry(c, 140, 0.02 * u, 8), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying float q; void main(){ q = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uH, uK; varying float q; void main(){ float d = uH - q; float a = (d > 0. ? 0.75 : 0.) + exp(-d*d*260.) * 0.8; gl_FragColor = vec4(1.0, 0.8, 0.3, clamp(a * uK, 0., 1.));\n#include <colorspace_fragment>\n}' }));
  m.name = 'sap-light'; m.renderOrder = 2;
  const bead = glow(u, { color: 0xffe08a, w: 0.24 });
  return { meshes: [m, bead], set(h, k) { uni.uH.value = h; uni.uK.value = k; bead.position.copy(c.getPointAt(Math.min(1, Math.max(0, h)))); bead.position.z += 0.03 * u; bead.set(k * Math.sin(Math.PI * Math.min(1, Math.max(0, h)))); } };
}
