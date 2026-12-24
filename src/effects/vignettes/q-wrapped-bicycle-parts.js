// The props of q-wrapped-bicycle: paper, the bicycle in it, ribbon bows, the other parcels and the living room.
import * as THREE from 'three';
import { mat, rbox, solid, joined } from './scene-kit.js';
import { still } from './toy-people-kit.js';
const V = (a) => new THREE.Vector3(...a);
export const FY = (z) => -0.18 * z;                                  // the floor leans toward the viewer

// gift paper with white dots (the dots come from the place on the thing, no texture)
export function paper(u, color, { gap = 0.052, r = 0.013, dot = 0xfff6ee } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.16, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const c = new THREE.Color(dot);
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; float dotK = 0.;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n{ vec2 g = vec2(vAt.x + vAt.z * .55, vAt.y + vAt.z * .35) / ${gap.toFixed(4)}; g.x += .5 * step(1., mod(g.y, 2.)); float d = length(fract(g) - .5) * ${gap.toFixed(4)}; dotK = 1. - smoothstep(${(r - 0.0015).toFixed(4)}, ${(r + 0.0015).toFixed(4)}, d); }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)}), dotK);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = mix(totalEmissiveRadiance, vec3(.16), dotK);');
  };
  m.customProgramCacheKey = () => `gift-${gap}-${r}-${dot}`; return m;
}
export function bar(a, b, r, seg = 14) {
  const A = V(a), d = V(b).sub(A), g = new THREE.CapsuleGeometry(r, d.length(), 5, seg);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), d.clone().normalize()));
  return g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2);
}
const curve = (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), n, r, 12, false);
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 24, 18).scale(sx, sy, sz).translate(x, y, z);

export const REAR = [0.47, 0.25], FRONT = [1.07, 0.25], R = 0.205;
export function bicycle(u) {
  const g = new THREE.Group(); g.name = 'bicycle';
  const red = paper(u, 0xd5202e), fold = paper(u, 0xf05058), inner = paper(u, 0xb91a2a);
  const tyres = [], webs = [], folds = [], frame = [];
  for (const [cx, cy] of [REAR, FRONT]) {
    tyres.push(new THREE.TorusGeometry(R, 0.033, 16, 64).translate(cx, cy, 0));
    webs.push(new THREE.CylinderGeometry(R, R, 0.012, 48).rotateX(Math.PI / 2).translate(cx, cy, -0.008));
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2, c = Math.cos(a), s = Math.sin(a); folds.push(bar([cx + c * 0.02, cy + s * 0.02, 0.008], [cx + c * 0.18, cy + s * 0.18, 0.0], 0.0055, 8)); }
    folds.push(ball(0.032, cx, cy, 0.015, 1, 1, 0.8));
  }
  const BB = [0.74, 0.235, 0.03], ST = [0.665, 0.52, 0.03], HT = [0.95, 0.54, 0.03], HB = [0.975, 0.45, 0.03];
  const hubR = [...REAR, 0.035], hubF = [...FRONT, 0.035];
  for (const [a, b, r] of [[hubR, BB, 0.024], [hubR, ST, 0.022], [BB, ST, 0.031], [ST, HT, 0.031], [BB, HB, 0.033], [HB, HT, 0.038], [HB, hubF, 0.027]]) frame.push(bar(a, b, r));
  frame.push(bar(ST, [0.625, 0.625, 0.03], 0.02), ball(0.05, 0.6, 0.65, 0.035, 1.8, 0.62, 1));                 // saddle
  frame.push(bar(HT, [0.945, 0.69, 0.03], 0.023), curve([[0.855, 0.685, 0.11], [0.89, 0.73, 0.08], [0.945, 0.7, 0.03], [1.04, 0.735, 0], [1.11, 0.705, 0.02], [1.12, 0.64, 0.05]], 0.024));
  frame.push(ball(0.033, 0.855, 0.685, 0.11), ball(0.033, 1.12, 0.64, 0.05));
  frame.push(new THREE.TorusGeometry(0.052, 0.018, 12, 32).translate(BB[0], BB[1], 0.06), bar([0.74, 0.235, 0.07], [0.8, 0.15, 0.08], 0.017), rbox(0.085, 0.032, 0.05, 0.012).translate(0.81, 0.142, 0.085));
  for (const [x, y, rz, r] of [[0.71, 0.36, 0.2, 0.033], [0.8, 0.53, 1.57, 0.033], [0.86, 0.34, -0.85, 0.035]]) folds.push(new THREE.TorusGeometry(r, 0.004, 6, 24).rotateX(Math.PI / 2).rotateZ(rz).translate(x, y, 0.03));
  g.add(solid(u, red, 'bike-paper', ...tyres, ...frame), solid(u, inner, 'bike-webs', ...webs), solid(u, fold, 'bike-folds', ...folds));
  return g;
}
export function wrappedBell(u) {
  const g = new THREE.Group(), red = paper(u, 0xff5a4a, { gap: 0.04, r: 0.008 }); g.name = 'bell';
  g.add(solid(u, red, 'bell-paper', ball(0.047, 0, 0.012, 0, 1, 0.92, 1), new THREE.CylinderGeometry(0.02, 0.03, 0.035, 20).translate(0, -0.03, 0),
    new THREE.ConeGeometry(0.02, 0.028, 9, 1, true).rotateX(Math.PI).translate(0, 0.062, 0)));
  return g;
}
export const silver = () => new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x9fb0cc, emissiveIntensity: 0.4, metalness: 0.58, roughness: 0.2, side: THREE.DoubleSide });
export const ivory = () => new THREE.MeshStandardMaterial({ color: 0xfdf8ee, emissive: 0xfdf8ee, emissiveIntensity: 0.22, roughness: 0.35, side: THREE.DoubleSide });
// a flat ribbon along a path (width along z unless `across` says otherwise)
export function ribbon(pts, w, { closed = false, n = 44, notch = false } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(V), closed), pos = [], idx = [], Z = V([0, 0, 1]);
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = c.getPoint(t), d = c.getTangent(t), side = new THREE.Vector3().crossVectors(d, Z).normalize().multiplyScalar(0.82).addScaledVector(Z, 0.57).normalize();
    const k = closed ? 0.45 + 0.55 * Math.sin(Math.PI * t) ** 0.6 : 1;
    for (const s of [-1, 0, 1]) { const q = p.clone().addScaledVector(side, s * w / 2 * k); if (notch && i === n && s === 0) q.addScaledVector(d, -w * 0.45); q.z += s === 0 ? 0.006 : 0; pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
const loop = (s, X, Y, w) => ribbon([[0, 0.012, 0], [s * X * 0.4, Y * 0.95, 0.02], [s * X * 0.95, Y * 1.05, 0.02], [s * X, Y * 0.45, 0.02], [s * X * 0.55, 0.02, 0.01], [0, -0.012, 0]], w);
export function bow(u, material, { X = 0.175, Y = 0.135, w = 0.085, tails = true } = {}) {
  const g = new THREE.Group(); g.name = 'bow';
  const left = [loop(-1, X, Y, w), loop(-1, X * 0.7, Y * 0.55, w * 0.7).translate(0, -0.005, 0.02)];
  if (tails) for (const s of [-1, 1]) left.push(ribbon([[0, 0, 0.01], [s * X * 0.28, -Y * 0.5, 0.06], [s * X * 0.3, -Y * 1.05, 0.05], [s * X * 0.55, -Y * 1.5, 0.07]], w * 0.75, { notch: true }));
  const right = solid(u, material, 'bow-loop', loop(1, X, Y, w), loop(1, X * 0.7, Y * 0.55, w * 0.7).translate(0, -0.005, 0.02));
  g.add(solid(u, material, 'bow-left', ...left, ball(w * 0.34, 0, 0, 0.022, 1.1, 1, 0.85)), right);
  g.userData.loop = right; return g;
}
export function parcels(u) {
  const g = new THREE.Group(); g.name = 'parcels';
  const at = (geo, x, z) => geo.translate(x, FY(z), z);
  const blue = paper(u, 0x1f63c4, { gap: 0.06, r: 0.006, dot: 0x9fc4ff }), gold = mat.metal(0xe0ac38), white = ivory();
  g.add(solid(u, blue, 'blue-box', at(rbox(0.17, 0.165, 0.15, 0.012).translate(0, 0.0825, 0), 0.27, 0.19)));
  g.add(solid(u, gold, 'gold-box', at(new THREE.CylinderGeometry(0.09, 0.09, 0.13, 48).translate(0, 0.065, 0), 1.31, 0.14), at(new THREE.CylinderGeometry(0.098, 0.098, 0.045, 48).translate(0, 0.142, 0), 1.31, 0.14)));
  g.add(solid(u, white, 'ribbons', at(rbox(0.034, 0.17, 0.156, 0.003).translate(0, 0.0835, 0), 0.27, 0.19), at(rbox(0.176, 0.034, 0.156, 0.003).translate(0, 0.083, 0), 0.27, 0.19),
    at(new THREE.CylinderGeometry(0.1, 0.1, 0.014, 48, 1, true).translate(0, 0.142, 0), 1.31, 0.14)));
  for (const [x, y, z] of [[0.27, 0.175, 0.21], [1.31, 0.175, 0.15]]) { const b = bow(u, white, { X: 0.06, Y: 0.05, w: 0.032, tails: false }); b.position.set(x * u, (y + FY(z)) * u, z * u); b.name = 'small-bow'; g.add(b); }
  joined(g);
  return g;
}
export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  const boards = [], seams = [];
  for (let i = 0; i < 7; i++) boards.push(rbox(1.34, 0.035, 0.108, 0.006).translate(0.79, -0.0175, -0.34 + i * 0.112));
  const floor = solid(u, mat.wood(u, 0xa0683a, { gloss: 0.5 }), 'floor', ...boards); floor.rotation.x = 0.18; g.add(floor);
  g.add(solid(u, mat.plaster(u, 0x8d6650, { light: 0.2 }), 'wall', rbox(1.16, 1.22, 0.03, 0.01).translate(0.93, 0.66, -0.42)));
  g.add(solid(u, mat.wood(u, 0x5a3520), 'shelf', rbox(1.0, 0.028, 0.11, 0.008).translate(0.92, 0.86, -0.35), rbox(0.03, 0.08, 0.07, 0.006).translate(0.5, 0.81, -0.37), rbox(0.03, 0.08, 0.07, 0.006).translate(1.34, 0.81, -0.37), rbox(1.16, 0.06, 0.02, 0.006).translate(0.93, 0.095, -0.4)));
  const books = [[0x2f5d62, 0.5, 0.15, 0], [0x8a2f34, 0.54, 0.17, 0], [0xc8a86a, 0.578, 0.135, 0], [0x364a7a, 0.63, 0.15, 0.25]];
  g.add(still(u, books.map(([c, x, h, rz]) => [rbox(0.033, h, 0.085, 0.006).rotateZ(rz).translate(x, 0.874 + h / 2, -0.35), c]), 'books', { glow: 0.25 }));
  g.add(solid(u, mat.china(0xcfd9cf), 'vase', new THREE.LatheGeometry([[0.001, 0], [0.035, 0], [0.055, 0.045], [0.04, 0.095], [0.022, 0.115], [0.028, 0.14]].map(([r, y]) => new THREE.Vector2(r, y)), 32).translate(0.82, 0.874, -0.35)));
  g.add(solid(u, mat.metal(0x8a6a30), 'lamp-foot', ball(0.04, 1.2, 0.905, -0.34, 1.2, 0.8, 1.2), bar([1.2, 0.9, -0.34], [1.2, 0.99, -0.34], 0.008)));
  const shade = new THREE.MeshStandardMaterial({ color: 0xffd79a, emissive: 0xffb45a, emissiveIntensity: 0.85, side: THREE.DoubleSide });
  g.add(solid(u, shade, 'lamp-shade', new THREE.CylinderGeometry(0.05, 0.095, 0.11, 40, 1, true).translate(1.2, 1.035, -0.34)));
  return g;
}
