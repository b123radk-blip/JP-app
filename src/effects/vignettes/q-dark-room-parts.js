// Props of 暗い (q-dark-room.js): one small cutaway room with its furniture, drawn with a material that is lit only by its own
// lamp (value k), so one twin can be made truly dark while the other stays warm. Everything is in units (u = 1), room-local:
// x = 0 the room's middle, y = 0 the ground, z toward the viewer.
import * as THREE from 'three';
import { mergeColored } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

export const HALF = 0.28, TOP = 0.75, FRONT = 0.06, BACK = -0.28;
// the floor rises a little toward the back, so the rug shows from a low seat; everything standing on it rises with it
export const rise = (z) => 0.2 * (FRONT - z);
const CX = -0.018;                                                   // the armchair's middle
export const CHAIR_X = CX;
export const LAMP = [0.183, 0.345 + rise(-0.09), -0.09];
const lift = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + rise(p.getZ(i))); return g; };

// a box with rounded edges of radius r, centred on (x, y, z)
export function rbox(w, h, d, x, y, z, r = 0.012) {
  const g = new THREE.BoxGeometry(2, 2, 2, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal;
  r = Math.min(r, w / 2, h / 2, d / 2);
  const map = (v, half) => Math.sign(v) * (Math.abs(v) > 0.9 ? half : Math.abs(v) > 0.5 ? half - 0.29 * r : half - r);
  const q = new THREE.Vector3(), c = new THREE.Vector3(), H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < p.count; i++) {
    q.set(map(p.getX(i), H[0]), map(p.getY(i), H[1]), map(p.getZ(i), H[2]));
    c.set(...['x', 'y', 'z'].map((a, j) => Math.max(r - H[j], Math.min(H[j] - r, q[a]))));
    q.sub(c).normalize(); n.setXYZ(i, q.x, q.y, q.z);
    q.multiplyScalar(r).add(c); p.setXYZ(i, q.x + x, q.y + y, q.z + z);
  }
  return g;
}
const lathe = (pts, x, y, z) => new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 40).translate(x, y, z);
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 24, 16).scale(sx, sy, sz).translate(x, y, z);
const shape = (pts) => new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));

function roomParts() {
  const WALL = 0xe6b774, SIDE = 0xd9a562, FLOOR = 0x9a5c34, CHAIR = 0x2b8079, CHAIR2 = 0x3b9a90, WOOD = 0x5c3522, RED = 0xb9493a, CREAM = 0xf0dcae, LEAF = 0x5f9a4a, LEAF2 = 0x477f3c, POT = 0xc4653f;
  const depth = FRONT - BACK, mz = (FRONT + BACK) / 2, T = 0.026, L = [];
  L.push([rbox(HALF * 2, TOP, T, 0, TOP / 2, BACK + T / 2), WALL]);
  for (const s of [-1, 1]) L.push([rbox(T, TOP, depth, s * (HALF - T / 2), TOP / 2, mz), SIDE]);
  L.push([rbox(HALF * 2, T, depth, 0, TOP - T / 2, mz), SIDE]);
  L.push([rbox(HALF * 2, 0.03, depth, 0, 0.015, mz), FLOOR]);
  for (const x of [-0.17, -0.057, 0.057, 0.17]) L.push([rbox(0.004, 0.002, depth - 0.02, x, 0.0305, mz, 0.001), 0x744223]);
  L.push([rbox(HALF * 2 - 0.05, 0.028, 0.012, 0, 0.044, BACK + T + 0.004, 0.004), CREAM]);                      // skirting
  const standing = L.length - 6;                                     // from the floor boards on, things follow the floor
  // rug
  L.push([new THREE.CylinderGeometry(1, 1, 0.006, 48).scale(0.215, 1, 0.11).translate(-0.01, 0.033, -0.07), RED]);
  L.push([new THREE.TorusGeometry(1, 0.035, 6, 56).rotateX(Math.PI / 2).scale(0.175, 0.1, 0.085).translate(-0.01, 0.036, -0.07), CREAM]);
  // armchair
  const cx = CX, cz = -0.145;
  for (const s of [-1, 1]) for (const f of [-1, 1]) L.push([new THREE.CylinderGeometry(0.011, 0.007, 0.04, 16).translate(cx + s * 0.095, 0.05, cz + f * 0.055), WOOD]);
  L.push([rbox(0.22, 0.065, 0.155, cx, 0.098, cz, 0.022), CHAIR]);
  L.push([rbox(0.17, 0.042, 0.14, cx, 0.142, cz + 0.014, 0.019), CHAIR2]);
  L.push([rbox(0.2, 0.22, 0.056, cx, 0.22, cz - 0.062, 0.028), CHAIR]);
  L.push([rbox(0.158, 0.135, 0.034, cx, 0.235, cz - 0.034, 0.017), CHAIR2]);
  for (const s of [-1, 1]) L.push([rbox(0.048, 0.125, 0.165, cx + s * 0.106, 0.128, cz + 0.002, 0.024), CHAIR]);
  // side table
  const tx = LAMP[0], tz = LAMP[2];
  L.push([lathe([[0, 0], [0.042, 0], [0.04, 0.01], [0.012, 0.022], [0.009, 0.13], [0.02, 0.143], [0, 0.143]], tx, 0.03, tz), WOOD]);
  L.push([lathe([[0, 0], [0.06, 0], [0.065, 0.007], [0.06, 0.015], [0, 0.015]], tx, 0.17, tz), WOOD]);
  // lamp foot and stem (the shade is its own mesh)
  L.push([lathe([[0, 0], [0.028, 0], [0.033, 0.014], [0.03, 0.04], [0.012, 0.062], [0.006, 0.07], [0.006, 0.13], [0, 0.13]], tx, 0.185, tz), RED]);
  for (let i = standing; i < L.length; i++) lift(L[i][0]);
  // picture on the wall
  const px = -0.045, py = 0.515, pz = BACK + T;
  L.push([rbox(0.22, 0.165, 0.016, px, py, pz + 0.006, 0.007), WOOD]);
  L.push([rbox(0.19, 0.135, 0.006, px, py, pz + 0.013, 0.002), CREAM]);
  L.push([rbox(0.168, 0.113, 0.004, px, py, pz + 0.016, 0.001), 0x8cc0cf]);
  L.push([new THREE.CircleGeometry(0.018, 32).translate(px + 0.038, py + 0.022, pz + 0.0187), 0xf2a63c]);
  const hill = (pts, c, z) => L.push([new THREE.ShapeGeometry(shape(pts), 16).translate(px, py, pz + z), c]);
  hill([[-0.084, -0.0565], [-0.084, -0.005], [-0.04, 0.025], [0.01, -0.02], [0.045, -0.056]], 0x4d8a63, 0.0192);
  hill([[-0.04, -0.0565], [0.02, -0.01], [0.055, 0.0], [0.084, -0.018], [0.084, -0.0565]], 0x2f6a58, 0.0197);
  // plant
  const gx = -0.183, gz = -0.17, first = L.length;
  L.push([lathe([[0, 0], [0.028, 0], [0.04, 0.066], [0.045, 0.068], [0.045, 0.082], [0.036, 0.082], [0, 0.072]], gx, 0.03, gz), POT]);
  const leaf = (a, len, y, c, dz) => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.038, len * 0.25, 0.028, len * 0.75, 0, len); s.bezierCurveTo(-0.028, len * 0.75, -0.038, len * 0.25, 0, 0);
    L.push([G.slab(s, 0.006, 0.3, { curveSegments: 16 }).rotateZ(a).translate(gx, y, gz + dz), c]);
  };
  [[0.02, 0.27, LEAF2, -0.014], [0.55, 0.2, LEAF, 0], [-0.5, 0.21, LEAF, 0.004], [0.95, 0.12, LEAF2, 0.012], [-0.95, 0.12, LEAF2, 0.014], [0.2, 0.17, LEAF, 0.016], [-0.2, 0.2, LEAF, 0.01]]
    .forEach(([a, len, c, dz]) => leaf(a * 0.55, len, 0.095, c, dz));
  for (let i = first; i < L.length; i++) lift(L[i][0]);
  return L;
}

const VERT = `varying vec3 vP; varying vec3 vN; varying vec3 vC; attribute vec3 color; uniform float uU;
void main() { vP = position / uU; vN = normal; vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = `varying vec3 vP; varying vec3 vN; varying vec3 vC; uniform float uK; uniform vec3 uLamp;
float blot(vec2 c, vec2 r) { vec2 d = (vP.xz - c) / r; return exp(-dot(d, d)); }
void main() {
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
  vec3 L = uLamp - vP; float dist = length(L * vec3(1.0, 0.85, 0.6));
  float form = max(dot(n, normalize(vec3(-0.25, 0.55, 0.8))), 0.0);
  float reach = 0.16 + 0.2 * uK;                                    // the pool of light shrinks as the lamp fails
  float pool = exp(-dist * dist / (reach * reach)) * (0.35 + 0.65 * max(dot(n, normalize(L)), 0.0));
  float floorK = step(0.9, n.y) * step(vP.y, 0.11);
  float ao = 1.0 - floorK * (0.45 * blot(vec2(-0.018, -0.14), vec2(0.13, 0.09)) + 0.35 * blot(vec2(0.183, -0.09), vec2(0.06, 0.05)));
  ao *= 1.0 - 0.22 * smoothstep(0.17, 0.26, abs(vP.x)) * step(abs(n.x), 0.5);
  vec3 lit = vC * (0.3 + 0.36 * form + pool * vec3(0.95, 0.72, 0.42)) * ao;
  float grey = dot(vC, vec3(0.3, 0.55, 0.15));
  lit = mix(vec3(dot(lit, vec3(0.3, 0.55, 0.15))), lit, smoothstep(0.0, 0.85, uK));   // colour drains
  vec3 night = vec3(0.16, 0.25, 0.55) * (0.008 + grey * 0.012 + form * 0.006);
  gl_FragColor = vec4(mix(night, lit, pow(uK, 1.35)), 1.0);
  #include <colorspace_fragment>
}`;

export function room(u, geo, name) {
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { uK: { value: 1 }, uU: { value: u }, uLamp: { value: new THREE.Vector3(...LAMP) } } });
  const m = new THREE.Mesh(geo, mat); m.name = name; m.frustumCulled = false; return m;
}
export const roomGeometry = (u) => { const g = mergeColored(roomParts()).scale(u, u, u); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };

const flat = (u, geos, color, name, extra = {}) => {
  const g = mergeColored(geos.map((q) => [q, 0xffffff])).scale(u, u, u); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, ...extra })); m.name = name; return m;
};
// the box's front edges: a thin lighter rim, the same on both
export function rim(u) {
  const t = 0.017, z = FRONT;
  return flat(u, [rbox(HALF * 2 + 0.006, t, t, 0, TOP - t / 2, z, 0.008), rbox(HALF * 2 + 0.006, t, t, 0, t / 2, z, 0.008),
    ...[-1, 1].map((s) => rbox(t, TOP, t, s * (HALF - t / 2 + 0.003), TOP / 2, z, 0.008))], 0x7d87b3, 'room-rim');
}
// the lamp shade (self lit: its colour is set by the scene) and its glow
export function shade(u) {
  const [x, , z] = LAMP, y0 = 0.29 + rise(z);
  const s = flat(u, [lathe([[0.07, 0], [0.068, 0.006], [0.046, 0.108], [0.044, 0.112], [0, 0.112]], x, y0, z)], 0xffffff, 'lamp-shade', { vertexColors: true });
  const c = s.geometry.attributes.color, p = s.geometry.attributes.position;
  for (let i = 0; i < c.count; i++) { const h = (p.getY(i) / u - y0) / 0.112, a = (p.getX(i) / u - x) / 0.07, f = 1 - 0.3 * a * a - 0.16 * h; c.setXYZ(i, f, f * (1 - 0.1 * h), f * (1 - 0.22 * h)); }
  return s;
}
export function halo(u, r, strength, name) {
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 1 }, uS: { value: strength } },
    vertexShader: 'varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vU; uniform float uK; uniform float uS; void main() { float a = max(0.0, 1.0 - length(vU)); gl_FragColor = vec4(1.0, 0.7, 0.32, a * a * uS * uK); }' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r * u, 2 * r * u), mat); m.name = name; return m;
}
// the faint cold edges that are all that is left of the chair, the lamp and its table in the dark
export function coldEdges(u) {
  const tube = (pts, r = 0.0033) => lift(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.2), 48, r, 6, false));
  const cx = CX, [x, , z] = LAMP, L = [];
  L.push(tube([[cx - 0.1, 0.2, -0.178], [cx - 0.098, 0.3, -0.178], [cx - 0.075, 0.328, -0.178], [cx, 0.332, -0.178], [cx + 0.075, 0.328, -0.178], [cx + 0.098, 0.3, -0.178], [cx + 0.1, 0.2, -0.178]]));
  for (const s of [-1, 1]) L.push(tube([[cx + s * 0.13, 0.072, -0.06], [cx + s * 0.13, 0.166, -0.06], [cx + s * 0.118, 0.188, -0.06], [cx + s * 0.094, 0.188, -0.06], [cx + s * 0.082, 0.165, -0.06]]));
  L.push(tube([[cx - 0.08, 0.158, -0.047], [cx, 0.162, -0.045], [cx + 0.08, 0.158, -0.047]], 0.0028));
  L.push(tube([[x - 0.07, 0.292, z + 0.02], [x - 0.046, 0.4, z + 0.01], [x, 0.404, z + 0.01], [x + 0.046, 0.4, z + 0.01], [x + 0.07, 0.292, z + 0.02], [x, 0.288, z + 0.072], [x - 0.07, 0.292, z + 0.02]]));
  L.push(tube([[x - 0.008, 0.285, z + 0.012], [x - 0.008, 0.255, z + 0.012], [x - 0.033, 0.215, z + 0.026], [x - 0.028, 0.19, z + 0.03]], 0.0026));
  L.push(tube([[x - 0.064, 0.181, z + 0.02], [x, 0.181, z + 0.068], [x + 0.064, 0.181, z + 0.02]], 0.0028));
  return flat(u, L, 0x4f78d8, 'cold-edges', { transparent: true, depthWrite: false });
}
// two cat's eyes: { group, lids: [..] (scale y = how open), pupils: [..] }
export function catEyes(u) {
  const group = new THREE.Group(); group.name = 'cat-eyes';
  const almond = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(0, h * 2, w, 0); s.quadraticCurveTo(0, -h * 1.7, -w, 0); return new THREE.ShapeGeometry(s, 20); };
  const lids = [], pupils = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Group(); eye.name = 'eye'; eye.position.set(s * 0.036 * u, 0, 0);
    const iris = flat(u, [almond(0.026, 0.018).rotateZ(s * 0.16)], 0xd8f25c, 'iris');
    const pupil = flat(u, [new THREE.CircleGeometry(1, 24).scale(0.0055, 0.0145, 1)], 0x0a0d18, 'pupil'); pupil.position.z = 0.002 * u;
    const glint = flat(u, [new THREE.CircleGeometry(0.0032, 12).translate(0.004, 0.006, 0)], 0xffffff, 'glint'); glint.position.z = 0.003 * u;
    eye.add(iris, pupil, glint); group.add(eye); lids.push(eye); pupils.push(pupil);
  }
  return { group, lids, pupils };
}
