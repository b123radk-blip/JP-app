// Props of 気持ち (q-monkey-bath): macaques with faces that change, the hot spring, rocks, snow, the stone lantern, a yuzu.
// Built in units of u (the scene scales its root by u). A monkey is built with a head of radius 1.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { still, ball, tube, lathe } from './toy-people-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(1, 1, 1), C = new THREE.Color();
const PINK = 0xdd8478, DEEP = 0xb96058, INK = 0x2a1410, FUR = 0x978a74;
function tuft(at, dir, len, wide, k) {
  Q.setFromUnitVectors(UP, dir); S.set(wide, len, wide);
  const g = new THREE.LatheGeometry([[0, 0], [0.24, 0.14], [0.2, 0.52], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y)), 5).applyMatrix4(M.compose(at, Q, S));
  return [g, C.set(k > 0.72 ? 0xb9a67e : k > 0.3 ? FUR : 0x7d7364).offsetHSL(0, 0, (rand(k * 997 | 0, 2) - 0.5) * 0.08).getHex()];
}
const sph = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 16, b = 12) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
const line = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 16, r, 6);

function snowCap() {
  const g = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 0.62 * (1 + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 11)); p.setXYZ(i, x * k, 1.0 + y * 0.34 - (1 - y) * 0.09, z * k - 0.12); }
  g.computeVertexNormals(); return g;
}
// kind: 'happy' (eyes shut, smiling) and 'calm' (eyes open) never change; 'big' goes calm -> happy; 'cold' goes tense -> happy
export function makeMonkey(seed, kind) {
  const group = new THREE.Group(); group.name = 'macaque';
  const head = new THREE.Group(); head.name = 'monkey head'; group.add(head);
  const skull = [[sph(1, 0, 0, 0, 1.02, 0.98, 0.95, 28, 20), FUR], [sph(0.36, -0.25, 0.1, 0.82, 1, 0.98, 0.55), PINK], [sph(0.36, 0.25, 0.1, 0.82, 1, 0.98, 0.55), PINK],
    [sph(0.44, 0, -0.3, 0.8, 1.04, 0.82, 0.86, 22, 14), PINK], [sph(0.2, 0, -0.04, 0.95, 0.7, 1.4, 0.8), PINK],
    [sph(0.3, -1.0, 0.16, 0.0, 0.5, 1, 0.8), FUR], [sph(0.3, 1.0, 0.16, 0.0, 0.5, 1, 0.8), FUR], [sph(0.19, -1.08, 0.16, 0.14, 0.45, 1, 0.6), PINK], [sph(0.19, 1.08, 0.16, 0.14, 0.45, 1, 0.6), PINK],
    [sph(0.04, -0.09, -0.19, 1.17, 1, 0.8, 0.5, 8, 6), INK], [sph(0.04, 0.09, -0.19, 1.17, 1, 0.8, 0.5, 8, 6), INK], [snowCap(), 0xf4f8ff]];
  const N = kind === 'happy' || kind === 'calm' ? 220 : 300;
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = V(Math.sin(a) * r, y, Math.cos(a) * r);
    if (d.z > 0.5 && y < 0.62 && y > -0.85) continue;
    const side = Math.abs(d.x) > 0.55 && y < 0.1 ? 1.55 : 1;
    skull.push(tuft(V(d.x * 0.94, d.y * 0.9, d.z * 0.88), V(d.x * 0.6, d.y > 0.55 ? 0.1 : -0.55, d.z * 0.5 - 0.55).normalize(), 0.42 * side, 0.34, rand(i, seed + 1)));
  }
  const both = (f) => [-1, 1].flatMap(f);
  const open = both((s) => [[sph(0.115, s * 0.25, 0.12, 1.0, 1.15, 0.85, 0.55), 0x6a3a18], [sph(0.062, s * 0.24, 0.12, 1.07, 1, 1, 0.5), INK], [sph(0.022, s * 0.24 - 0.03, 0.15, 1.105, 1, 1, 0.5, 8, 6), 0xffffff], [line([[s * 0.11, 0.17, 1.05], [s * 0.25, 0.235, 1.085], [s * 0.4, 0.17, 1.02]], 0.03), DEEP]]);
  const bliss = both((s) => [[line([[s * 0.11, 0.09, 1.07], [s * 0.18, 0.165, 1.095], [s * 0.26, 0.19, 1.1], [s * 0.34, 0.165, 1.08], [s * 0.41, 0.09, 1.02]], 0.04), INK], [sph(0.12, s * 0.43, -0.16, 0.93, 1, 0.65, 0.4), 0xd85a5c]]);
  const tense = both((s) => [[line([[s * 0.4, 0.22, 1.02], [s * 0.15, 0.11, 1.095], [s * 0.4, 0.02, 1.02]], 0.04), INK], [line([[s * 0.1, 0.38, 1.03], [s * 0.27, 0.3, 1.06], [s * 0.44, 0.25, 0.98]], 0.042), 0x4a3426]]);
  const calm = [line([[-0.17, -0.43, 1.12], [0, -0.45, 1.15], [0.17, -0.43, 1.12]], 0.028), INK];
  const smile = [line([[-0.26, -0.36, 1.09], [-0.13, -0.47, 1.135], [0, -0.5, 1.14], [0.13, -0.47, 1.135], [0.26, -0.36, 1.09]], 0.036), INK];
  const grit = [line([[-0.22, -0.48, 1.09], [-0.11, -0.4, 1.13], [0, -0.47, 1.15], [0.11, -0.4, 1.13], [0.22, -0.48, 1.09]], 0.034), INK];
  if (kind === 'happy') skull.push(...bliss, smile);
  if (kind === 'calm') skull.push(...open, calm);
  head.add(still(1, skull, 'monkey skull', { glow: 0.2, roughness: 0.95 }));
  const faces = {};
  const face = (name, list) => { faces[name] = still(1, list, 'face ' + name, { glow: 0.16 }); head.add(faces[name]); };
  if (kind === 'big') { face('open', [...open, calm]); face('bliss', [...bliss, smile]); }
  if (kind === 'cold') { face('tense', [...tense, grit]); face('bliss', [...bliss, smile]); }
  // shoulders and chest
  const body = [[sph(1, 0, -1.45, -0.2, 1.12, 0.9, 0.85, 22, 16), FUR]];
  const n = N > 250 ? 210 : 150;
  for (let i = 0; i < n; i++) {
    const y = 1 - 1.5 * (i + 0.5) / n, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = V(Math.sin(a) * r, y, Math.cos(a) * r);
    body.push(tuft(V(d.x * 1.08, -1.45 + d.y * 0.86, -0.2 + d.z * 0.8), V(d.x * 0.35, -1, d.z * 0.35).normalize(), 0.45, 0.36, rand(i, seed + 7) * (d.z > 0.6 ? 1.4 : 1)));
  }
  const torso = still(1, body, 'monkey body', { glow: 0.18, roughness: 0.95 }); group.add(torso);
  const show = (name) => { for (const [k, m] of Object.entries(faces)) m.visible = k === name; };
  return { group, head, torso, show };
}
// an arm or leg: a furry bar along -y from the joint, with a pink hand or foot at its end
export function makeLimb(len, r, name, fingers = true) {
  const g = new THREE.Group(); g.name = name;
  const list = [[lathe([[0, -len - r * 0.3], [r * 0.6, -len], [r * 0.95, -len * 0.45], [r, 0], [0, r]]), FUR]];
  for (let i = 0; i < 22; i++) { const k = (i + 0.5) / 25, a = i * 2.4; list.push(tuft(V(Math.sin(a) * r * 0.8, -k * len + r * 0.3, Math.cos(a) * r * 0.8), V(Math.sin(a) * 0.3, -1, Math.cos(a) * 0.3).normalize(), r * 2, r * 1.6, rand(i, 9))); }
  list.push([sph(r * 0.8, 0, -len - r * 0.35, 0, 1.1, 1, 0.7, 12, 8), PINK]);
  if (fingers) for (let k = -1.5; k <= 1.5; k++) list.push([line([[k * r * 0.36, -len - r * 0.6, 0], [k * r * 0.5, -len - r * 1.45, r * 0.15], [k * r * 0.52, -len - r * 1.9, r * 0.45]], r * 0.19), PINK]);
  g.add(still(1, list, name, { glow: 0.16, roughness: 0.9 }));
  return g;
}

// ---- the place ----
export const WY = 0.228, SLOPE = 0.46, PX = 0.82, PZ = -0.015, RX = 0.55, RZ = 0.24;
export const waterY = (z) => WY - SLOPE * (z - PZ);
export function makeWater() {
  const g = new THREE.CircleGeometry(1, 72), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), z = PZ - b * RZ; p.setXYZ(i, PX + a * RX, waterY(z), z); }
  const U = { ph: { value: 0 }, at: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector4(0, 0, 0.1, 0)) } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec2 q, e; void main(){ e = uv * 2. - 1.; q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph, k; uniform vec4 at[5]; uniform float uU; varying vec2 q, e; void main(){ float T = 6.2831853; vec2 p = q * uU;
      float w = sin(p.x * 38. + sin(p.y * 29. + ph * T) * 2. + ph * T * 2.) * sin(p.y * 51. - ph * T * 3. + sin(p.x * 17.));
      vec3 c = mix(vec3(.28, .66, .68), vec3(.62, .88, .84), .5 + .35 * w); c = mix(c, vec3(.2, .42, .55), smoothstep(.55, 1., length(e)));
      for (int i = 0; i < 5; i++) { vec4 r = at[i]; float d = length((p - r.xy) * vec2(1., 1.5)) / r.z; c += r.w * .35 * smoothstep(.55, 1., sin(d * 14. - ph * T * 8.)) * smoothstep(1.9, 1., d) * smoothstep(.7, 1., d); }
      gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  U.uU = { value: 1 }; mesh.name = 'milky water';
  return { mesh, set: (ph) => { U.ph.value = ph; }, ring: (i, x, z, r, k) => U.at.value[i].set(x, z, r, k), U };
}
function rockGeo(x, y, z, sx, sy, sz, seed) {
  const g = new THREE.SphereGeometry(1, 20, 14), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.09 * Math.sin(a * 4 + seed) * Math.sin(b * 5 + seed * 2) + 0.05 * Math.sin(c * 9 + a * 7 + seed); p.setXYZ(i, x + a * k * sx, y + b * k * sy, z + c * k * sz); }
  g.computeVertexNormals(); return g;
}
export function makePlace() {
  const g = new THREE.Group(); g.name = 'spring';
  const rocks = [], snow = [];
  const rock = (x, y, z, sx, sy, sz, seed, cap = true) => {
    rocks.push([rockGeo(x, y, z, sx, sy, sz, seed), [0x343a44, 0x444a55, 0x2a2f39][seed % 3]]);
    if (cap) snow.push([rockGeo(x, y + sy * 0.64, z - sz * 0.05, sx * 0.76, sy * 0.46, sz * 0.74, seed + 3), 0xe9f1ff]);
  };
  for (let i = 0; i < 13; i++) { const a = Math.PI * (0.02 + 0.96 * i / 12), x = PX - Math.cos(a) * (RX + 0.035), z = PZ - Math.sin(a) * (RZ + 0.035), s = 0.062 + rand(i, 1) * 0.038; rock(x, waterY(z) - 0.02 + rand(i, 2) * 0.02, z, s * 1.15, s, s * 0.8, i); }
  for (let i = 0; i < 11; i++) { const a = Math.PI * (0.04 + 0.92 * i / 10), x = PX - Math.cos(a) * (RX + 0.01), z = PZ + Math.sin(a) * (RZ + 0.025), top = waterY(z) + 0.004, sy = 0.038 + rand(i, 3) * 0.01; rock(x, top - sy, z, 0.064 + rand(i, 4) * 0.018, sy, 0.04, i + 20, i % 2 === 0); }
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + 0.84 * i / 8), x = PX - Math.cos(a) * RX, z = PZ + Math.sin(a) * RZ; rock(x, 0.022, z + 0.012, 0.085, 0.034 + rand(i, 8) * 0.014, 0.04, i + 40, false); }
  // the wall of the basin: nothing shows below the water
  const wall = new THREE.CylinderGeometry(1, 1, 1, 60, 1, true), w = wall.attributes.position;
  for (let i = 0; i < w.count; i++) { const x = PX + w.getX(i) * RX, z = PZ + w.getZ(i) * RZ; w.setXYZ(i, x, w.getY(i) > 0 ? waterY(z) - 0.004 : -0.03, z); }
  wall.computeVertexNormals(); rocks.push([wall, 0x2c313b]);
  g.add(still(1, rocks, 'rocks', { glow: 0.2, roughness: 0.7 }));
  // deep snow around, a bank behind, dark snowy firs beyond
  const bed = new THREE.RingGeometry(0.001, 1, 64, 18), p = bed.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), x = 0.85 + a * 0.72, z = -0.08 - b * 0.34, r = Math.hypot(a, b); p.setXYZ(i, x, -0.012 - 0.1 * z + 0.003 * Math.sin(x * 14) * Math.cos(z * 17) - r ** 8 * 0.02, z); }
  bed.computeVertexNormals(); snow.push([bed, 0xc4d4f0]);
  for (const [x, y, z, sx, sy] of [[0.34, 0.02, -0.34, 0.16, 0.14], [0.66, 0.04, -0.38, 0.2, 0.17], [1.02, 0.03, -0.37, 0.22, 0.15], [1.38, 0.03, -0.3, 0.17, 0.17], [1.48, 0.0, 0.05, 0.12, 0.1], [1.45, 0.02, 0.1, 0.19, 0.12]]) snow.push([rockGeo(x, y * 0 + sy * 0.8, z, sx, sy, 0.08, 5), 0xb6c8ea]);
  const firs = snow;
  for (const [x, h, z] of [[0.42, 0.62, -0.46], [0.56, 0.46, -0.44], [0.98, 0.5, -0.47], [1.14, 0.76, -0.45], [1.3, 0.56, -0.43]]) {
    for (let i = 0; i < 5; i++) { const y = 0.1 + i * h * 0.16, r = h * 0.2 * (1 - i * 0.16), k = (q) => new THREE.LatheGeometry(q.map(([a, b]) => new THREE.Vector2(a, b)), 14).scale(1, 1, 0.3).translate(x, y, z);
      firs.push([k([[0, y * 0], [r, 0], [r * 0.55, h * 0.07], [0, h * 0.26]]), 0x22344a], [k([[0, h * 0.09], [r * 0.5, h * 0.075], [r * 0.22, h * 0.15], [0, h * 0.262]]), 0x8ea4cc]); }
  }
  g.add(still(1, firs, 'snow and firs', { glow: 0.32, roughness: 0.9 }));
  return g;
}
export function makeLantern() {
  const g = new THREE.Group(); g.name = 'stone lantern'; const ST = 0x6a7080, st2 = 0x555b68;
  const lat = (pts, n = 6) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n);
  const posts = [0, 1, 2, 3, 4, 5].map((i) => { const a = (i + 0.5) * Math.PI / 3; return [new THREE.CylinderGeometry(0.009, 0.009, 0.1, 8).translate(Math.sin(a) * 0.052, 0.325, Math.cos(a) * 0.052), ST]; });
  g.add(still(1, [[lat([[0, 0], [0.09, 0], [0.09, 0.025], [0.06, 0.045], [0, 0.045]]), st2], [lat([[0.038, 0.04], [0.028, 0.14], [0.036, 0.23], [0, 0.23]], 20), ST], [lat([[0, 0.23], [0.04, 0.23], [0.075, 0.262], [0.075, 0.278], [0, 0.278]]), st2], ...posts,
    [lat([[0, 0.37], [0.125, 0.372], [0.128, 0.388], [0.075, 0.42], [0.03, 0.45], [0, 0.452]]), st2], [sph(0.022, 0, 0.485, 0, 1, 1.15, 1), ST],
    [lat([[0.105, 0.39], [0.062, 0.438], [0.025, 0.468], [0, 0.47]], 18), 0xe9f1ff], [sph(0.014, 0, 0.51, 0, 1, 0.7, 1), 0xe9f1ff]], 'lantern stone', { glow: 0.18, roughness: 0.9 }));
  const fire = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.092, 6).translate(0, 0.324, 0), new THREE.MeshBasicMaterial({ color: 0xffb65a })); fire.name = 'lantern fire'; g.add(fire);
  return g;
}
export function makeYuzu() {
  const g = new THREE.SphereGeometry(0.04, 32, 22), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.035 * Math.sin(x * 260) * Math.sin(y * 250) * Math.sin(z * 270) - 0.08 * Math.exp(-((y - 0.04) ** 2) * 3000); p.setXYZ(i, x * k, y * k * 0.9, z * k); }
  g.computeVertexNormals();
  return still(1, [[g, 0xffd21c], [sph(0.009, 0, 0.033, 0, 1, 0.6, 1, 10, 8), 0x55702a], [sph(0.02, 0.018, 0.038, 0, 1, 0.16, 0.55, 12, 8), 0x4f8a2e]], 'yuzu', { glow: 0.4, roughness: 0.5 });
}
