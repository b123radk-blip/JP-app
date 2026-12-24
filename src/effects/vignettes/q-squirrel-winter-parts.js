// Props of q-squirrel-winter: the old oak cut open (main room and larder), its door, furniture, stores and the red squirrel.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, tube, ball, pillow } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const FLOOR = 0.085, LARDER = 0.625, DOOR = [0.94, 0.27, 0.098];

function outline() {
  const s = new THREE.Shape(); s.moveTo(0.19, 0); s.quadraticCurveTo(0.33, 0.04, 0.33, 0.2); s.quadraticCurveTo(0.36, 0.5, 0.33, 0.82); s.quadraticCurveTo(0.31, 0.96, 0.18, 1.05);
  s.quadraticCurveTo(0.21, 1.11, 0.27, 1.1); s.quadraticCurveTo(0.37, 0.99, 0.5, 1.02); s.quadraticCurveTo(0.53, 1.08, 0.53, 1.17); s.quadraticCurveTo(0.6, 1.2, 0.65, 1.16); s.quadraticCurveTo(0.65, 1.03, 0.76, 1.0);
  s.quadraticCurveTo(0.98, 0.98, 1.12, 1.15); s.quadraticCurveTo(1.19, 1.15, 1.2, 1.09); s.quadraticCurveTo(1.08, 0.98, 1.1, 0.8); s.quadraticCurveTo(1.07, 0.55, 1.12, 0.3); s.quadraticCurveTo(1.12, 0.05, 1.33, 0);
  s.lineTo(0.19, 0); return s;
}
// a room: rounded walls, a flat floor
function hollow(cx, x, floor, top, g = 0) {
  const p = new THREE.Path(), a = cx - x - g, b = cx + x + g, f = floor - g, t = top + g, h = t - f;
  p.moveTo(a + 0.06, f); p.lineTo(b - 0.06, f); p.quadraticCurveTo(b, f, b, f + 0.07); p.bezierCurveTo(b + 0.02, f + h * 0.8, cx + x * 0.6, t, cx, t);
  p.bezierCurveTo(cx - x * 0.6, t, a - 0.02, f + h * 0.8, a, f + 0.07); p.quadraticCurveTo(a, f, a + 0.06, f); return p;
}
const rooms = (g) => [hollow(0.72, 0.335, 0.06, 0.55, g), hollow(0.72, 0.3, 0.6, 0.95, g)];

export function oak(u) {
  const g = new THREE.Group(); g.name = 'oak';
  const slab = (holes, depth, z, bevel) => { const s = outline(); s.holes = holes; return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, z); };
  g.add(still(u, [[slab(rooms(0), 0.17, -0.1, 0.008), 0xc08a50]], 'oak-wood', { glow: 0.22, roughness: 0.9 }));
  const bark = [[slab(rooms(0.028), 0.015, 0.078, 0.006), 0x4d3423]];
  const ridge = (pts, r, c = 0x35221a) => bark.push([tube(pts.map(([x, y]) => [x, y, 0.098]), r, 20), c]);
  ridge([[0.25, 0.02], [0.35, 0.09], [0.36, 0.14]], 0.012); ridge([[0.36, 0.53], [0.37, 0.57], [0.355, 0.8], [0.33, 0.93], [0.25, 1.05]], 0.009); ridge([[1.07, 0.55], [1.08, 0.75], [1.06, 0.95], [1.15, 1.11]], 0.01);
  ridge([[1.09, 0.14], [1.14, 0.05], [1.25, 0.02]], 0.012); ridge([[0.56, 1.14], [0.6, 1.05], [0.56, 0.99]], 0.008); ridge([[0.78, 0.975], [0.9, 0.99], [1.0, 1.0]], 0.007, 0x6a4a30);
  ridge([[0.39, 0.555], [0.55, 0.578], [0.72, 0.565], [0.9, 0.582], [1.06, 0.558]], 0.006, 0x6a4a30);
  for (const [x, y] of [[0.19, 1.06], [0.2, 1.12], [0.27, 1.15], [0.57, 1.2], [0.65, 1.19], [1.17, 1.16], [1.23, 1.09], [1.11, 1.17]]) bark.push([ball(0.028, x, y, 0.03, 1.3, 0.75, 0.3), [0xc8651f, 0xa84a1c, 0xd99a2e][Math.floor(rand(x * 9, y * 7) * 3)]]);
  g.add(still(u, bark, 'oak-bark', { glow: 0.18, roughness: 1 }));
  const back = new THREE.Shape(); back.moveTo(0.36, 0.04); back.lineTo(1.08, 0.04); back.lineTo(1.08, 0.98); back.lineTo(0.36, 0.98);
  const list = [[new THREE.ShapeGeometry(back).translate(0, 0, -0.092), 0x8a5530]];
  for (let i = 0; i < 22; i++) { const x = 0.4 + rand(i, 1) * 0.64, y = 0.09 + rand(i, 2) * 0.82; list.push([tube([[x, y, -0.09], [x + 0.012, y + 0.04, -0.09], [x, y + 0.08 + rand(i, 3) * 0.04, -0.09]], 0.0035, 8), 0x6e4022]); }
  list.push([rbox(0.66, 0.035, 0.17, 0.01).translate(0.72, FLOOR - 0.022, -0.01), 0xa06c38], [rbox(0.6, 0.03, 0.17, 0.01).translate(0.72, LARDER - 0.016, -0.01), 0xa06c38],
    [rbox(0.4, 0.014, 0.09, 0.005).translate(0.8, 0.722, -0.045), 0xc59050], [rbox(0.36, 0.014, 0.09, 0.005).translate(0.79, 0.818, -0.045), 0xc59050],
    [tube([[0.4, 0.475, -0.02], [0.53, 0.445, 0.0], [0.67, 0.485, -0.02]], 0.0035, 16), 0xe6d8b0]);
  // the bed: a twig frame, a moss mattress and a pillow
  list.push([rbox(0.27, 0.035, 0.13, 0.012).translate(0.88, FLOOR + 0.014, 0.01), 0x6b4424], [pillow(0.25, 0.035, 0.11, 0.4).translate(0.88, FLOOR + 0.04, 0.012), 0x6f8a3a], [pillow(0.07, 0.04, 0.09, 0.7).translate(0.985, FLOOR + 0.07, 0.012), 0xf0e4c8],
    [G.capsule(0.012, 0.09, 1.015, FLOOR + 0.06, 0.07, 0), 0x6b4424], [G.capsule(0.012, 0.04, 0.748, FLOOR + 0.035, 0.07, 0), 0x6b4424]);
  g.add(still(u, list, 'room', { glow: 0.3, roughness: 0.95 }));
  return g;
}

export function door(u) {
  const [x, y, r] = DOOR, ringG = still(u, [[new THREE.TorusGeometry(r + 0.008, 0.013, 10, 48), 0x4d3423]], 'door-frame'); ringG.position.set(x * u, y * u, -0.082 * u);
  const view = new THREE.Mesh(new THREE.CircleGeometry(r * u, 48), new THREE.MeshBasicMaterial({ color: 0xd98a4a })); view.name = 'door-view'; view.position.set(x * u, y * u, -0.088 * u);
  const hinge = new THREE.Group(); hinge.name = 'door-hinge'; hinge.position.set((x - r) * u, y * u, -0.07 * u);
  const list = [[G.cyl(r, r, 0.018, r, 0, 0, Math.PI / 2, 0, 0, 48), 0xa9672f]];
  for (const dx of [-0.045, 0, 0.045]) list.push([rbox(0.004, 2 * Math.sqrt(r * r - dx * dx) - 0.015, 0.004, 0.001).translate(r + dx + 0.022, 0, 0.01), 0x6b3c1c]);
  list.push([new THREE.TorusGeometry(r - 0.006, 0.007, 8, 48).translate(r, 0, 0.008), 0x7a4a24], [rbox(0.07, 0.014, 0.008, 0.003).translate(0.04, 0.045, 0.012), 0x3a3a40], [rbox(0.07, 0.014, 0.008, 0.003).translate(0.04, -0.045, 0.012), 0x3a3a40], [ball(0.012, r * 1.7, 0, 0.018), 0xd9b24a]);
  hinge.add(still(u, list, 'door-leaf', { glow: 0.3 }));
  return { frame: ringG, view, hinge };
}

export const blanket = (u) => { const g = still(u, [[pillow(0.215, 0.115, 0.115, 0.55), 0x8a4a22]], 'blanket', { glow: 0.3 }); return g; };
// the first snow lying round the foot of the oak (its own y scale lets it grow)
export function snowBank(u) {
  const s = new THREE.Shape(); s.moveTo(0.13, 0); s.quadraticCurveTo(0.14, 0.06, 0.24, 0.058); s.quadraticCurveTo(0.33, 0.085, 0.4, 0.048); s.quadraticCurveTo(0.55, 0.035, 0.72, 0.042); s.quadraticCurveTo(0.92, 0.028, 1.06, 0.046); s.quadraticCurveTo(1.18, 0.09, 1.28, 0.05); s.quadraticCurveTo(1.42, 0.055, 1.43, 0); s.lineTo(0.13, 0);
  return still(u, [[new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 14 }).translate(0, 0, 0.09), 0xeef4ff]], 'drift', { glow: 0.55 });
}

export function lantern(u) {
  const g = still(u, [[G.cyl(0.0022, 0.0022, 0.06, 0, 0.055, 0), 0x2a2420], [G.cyl(0.012, 0.028, 0.016, 0, 0.026, 0, 0, 0, 0, 20), 0x3a302a], [ball(0.024, 0, 0, 0, 1, 1.1, 1), 0xffd060], [G.cyl(0.022, 0.018, 0.012, 0, -0.028, 0, 0, 0, 0, 20), 0x3a302a],
    ...[-1, 1].map((s) => [tube([[s * 0.02, 0.022, 0.012], [s * 0.029, 0, 0.012], [s * 0.018, -0.024, 0.012]], 0.0025, 8), 0x3a302a])], 'lantern', { glow: 0.9 });
  return g;
}

export const acornGeos = (u) => [
  [new THREE.LatheGeometry([[0.001, -0.032], [0.012, -0.027], [0.022, -0.01], [0.022, 0.008], [0.001, 0.01]].map(([r, y]) => new THREE.Vector2(r * u, y * u)), 16), 0xd99a48],
  [new THREE.LatheGeometry([[0.001, 0.005], [0.026, 0.005], [0.025, 0.015], [0.015, 0.024], [0.001, 0.027]].map(([r, y]) => new THREE.Vector2(r * u, y * u)), 16), 0x7a4a26],
  [new THREE.CylinderGeometry(0.003 * u, 0.004 * u, 0.014 * u, 8).translate(0, 0.032 * u, 0), 0x5a3418],
];
export const mushroomGeos = (u) => [
  [new THREE.SphereGeometry(0.028 * u, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.8, 0.8).translate(0, -0.032 * u, 0), 0xb06a3a],
  [new THREE.CylinderGeometry(0.026 * u, 0.008 * u, 0.008 * u, 20).translate(0, -0.035 * u, 0), 0xf0ddb6],
  [new THREE.CylinderGeometry(0.009 * u, 0.008 * u, 0.028 * u, 12).translate(0, -0.05 * u, 0), 0xf0ddb6],
  [new THREE.CylinderGeometry(0.0015 * u, 0.0015 * u, 0.03 * u, 5).translate(0, -0.004 * u, 0), 0xe6d8b0],
];
export function logGeos(u) {
  const end = (r, z, c) => [new THREE.CircleGeometry(r * u, 24).translate(0, 0, z * u), c];
  return [[new THREE.CylinderGeometry(0.031 * u, 0.031 * u, 0.12 * u, 20).rotateX(Math.PI / 2), 0x5e3c22], end(0.026, 0.061, 0xe0b374), end(0.016, 0.0614, 0xa87440), end(0.011, 0.0618, 0xe0b374), end(0.004, 0.0622, 0x8a5a2c)];
}
export const leafGeo = (u, k = 1) => { const s = new THREE.Shape(); s.moveTo(-0.034 * k, 0); s.quadraticCurveTo(-0.008 * k, 0.03 * k, 0.036 * k, 0); s.quadraticCurveTo(-0.008 * k, -0.03 * k, -0.034 * k, 0);
  return new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 8 }).scale(u, u, u); };

// the red squirrel, facing +x, its feet at the origin, about 0.3 tall
const RED = 0xc4521c, LIGHT = 0xe07a30, CREAM = 0xf6e3c4, DARK = 0x8a3410;
function brush() {
  const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(-0.065, 0.015, 0), V(-0.1, 0.095, 0), V(-0.075, 0.19, 0), V(-0.085, 0.265, 0), V(-0.135, 0.29, 0)]);
  const rad = (s) => 0.012 + 0.058 * Math.sin(Math.PI * Math.min(1, s * 0.92 + 0.02)) ** 0.8;
  const g = new THREE.TubeGeometry(curve, 40, 1, 20), p = g.attributes.position;
  for (let i = 0; i <= 40; i++) for (let j = 0; j <= 20; j++) { const n = i * 21 + j, c = curve.getPointAt(i / 40), d = V(p.getX(n), p.getY(n), p.getZ(n)).sub(c).normalize(), r = rad(i / 40) * (1 + 0.1 * Math.sin(j % 20 * 4.4 + i * 2.1)); c.addScaledVector(d, r); p.setXYZ(n, c.x, c.y, c.z); }
  g.computeVertexNormals();
  const list = [[g, RED]], up = V(0, 1, 0), q = new THREE.Quaternion();
  for (let i = 0; i < 420; i++) {
    const s = 0.04 + 0.96 * rand(i, 1), c = curve.getPointAt(s), t = curve.getTangentAt(s), a = rand(i, 2) * Math.PI * 2, n = V(-t.y, t.x, 0).normalize(), out = n.multiplyScalar(Math.cos(a)).add(V(0, 0, Math.sin(a)));
    const dir = out.clone().add(t.clone().multiplyScalar(0.9)).normalize(), at = c.addScaledVector(out, rad(s) * 0.85);
    const cone = new THREE.ConeGeometry(0.0055, 0.036, 4, 1, true).applyQuaternion(q.setFromUnitVectors(up, dir)).translate(...at.addScaledVector(dir, 0.012).toArray());
    list.push([cone, i % 3 ? RED : LIGHT]);
  }
  return list;
}
export function squirrel(u) {
  const g = new THREE.Group(); g.name = 'squirrel';
  const body = [[pillow(0.12, 0.17, 0.11, 1).rotateZ(-0.3).translate(0, 0.102, 0), RED], [pillow(0.075, 0.135, 0.09, 1).rotateZ(-0.3).translate(0.027, 0.095, 0.014), CREAM]];
  for (const z of [-0.047, 0.047]) body.push([ball(0.046, -0.022, 0.058, z, 1.1, 1.05, 0.6), RED], [ball(0.022, 0.022, 0.013, z, 1.9, 0.6, 0.85), DARK]);
  g.add(still(u, body, 'sq-body', { glow: 0.36 }));
  const tail = new THREE.Group(); tail.name = 'sq-tail-joint'; tail.position.set(-0.045 * u, 0.04 * u, -0.01 * u); tail.add(still(u, brush(), 'sq-tail', { glow: 0.36, roughness: 0.95 })); g.add(tail);
  const head = new THREE.Group(); head.name = 'sq-head'; head.position.set(0.035 * u, 0.205 * u, 0);
  const h = [[ball(0.062, 0, 0, 0, 1.02, 0.95, 0.95), RED], [ball(0.037, 0.043, -0.017, 0, 1.1, 0.85, 1), LIGHT], [ball(0.025, 0.052, -0.029, 0, 1, 0.75, 1.15), CREAM], [ball(0.0095, 0.085, -0.012, 0), 0x3a1808]];
  for (const z of [-1, 1]) {
    h.push([ball(0.0155, 0.037, 0.014, z * 0.047), 0x120a08], [ball(0.0048, 0.044, 0.02, z * 0.06), 0xffffff], [ball(0.022, 0.037, 0.012, z * 0.04, 1, 1.05, 0.7), CREAM]);
    const ear = new THREE.LatheGeometry([[0.001, 0], [0.021, 0.004], [0.02, 0.03], [0.001, 0.062]].map(([r, y]) => new THREE.Vector2(r, y)), 16).scale(1, 1, 0.6).rotateZ(0.2).translate(-0.012, 0.047, z * 0.033);
    h.push([ear, RED]);
    for (const k of [-1, 0, 1]) h.push([tube([[-0.022, 0.098, z * 0.033], [-0.026 + k * 0.008, 0.118, z * 0.033], [-0.03 + k * 0.018, 0.134, z * 0.033]], 0.0028, 6), DARK]);
  }
  head.add(still(u, h, 'sq-face', { glow: 0.36 }));
  const cheek = still(u, [[ball(0.031, 0, 0, 0.038), LIGHT], [ball(0.031, 0, 0, -0.038), LIGHT]], 'sq-cheek', { glow: 0.36 }); cheek.position.set(0.022 * u, -0.022 * u, 0); head.add(cheek); g.add(head);
  const arms = [1, -1].map((s) => { const a = new THREE.Group(); a.name = 'sq-arm'; a.position.set(0.038 * u, 0.142 * u, s * 0.05 * u);
    a.add(still(u, [[tube([[0, 0, 0], [0.024, -0.035, s * 0.004], [0.058, -0.046, -s * 0.004]], 0.0145, 10), RED], [ball(0.019, 0, 0, 0), RED], [ball(0.017, 0.064, -0.047, -s * 0.006, 1.2, 0.8, 1), DARK]], 'sq-limb', { glow: 0.36 })); g.add(a); return a; });
  return { group: g, head, tail, arms, cheek };
}
