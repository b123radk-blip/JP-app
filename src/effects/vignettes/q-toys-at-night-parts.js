// おもちゃ props: a tin robot with rivets and a wind-up key, a wooden duck on wheels, a striped spinning top, a tin
// steam engine on a ring of rails, a stuffed bear with a button eye, and the night room (wall, window, shelf, books).
// Unit space (u = 1); every toy stands on y = 0.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe, V3 } from './toy-people-kit.js';
import { rand } from './timeline.js';
import { rbox } from './scene-kit.js';
import { mergeGeometries as merge } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';

const S = (list, name, o) => (u) => still(u, list, name, o);
const grp = (name, u, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x * u, y * u, z * u); return g; };
const cyl = (r0, r1, h, x, y, z, seg = 24) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const tinLook = { roughness: 0.32, glow: 0.2 };

export function robot(u) {
  const g = grp('robot', u), TIN = 0x8fa6b4, DARK = 0x4a5a68, RED = 0xb63c30;
  const body = grp('robot-body', u); g.add(body);
  const list = [[pillow(0.17, 0.165, 0.11, 0.22).translate(0, 0.195, 0), TIN], [rbox(0.11, 0.09, 0.012, 0.004).translate(0, 0.2, 0.056), 0xd8c9a0], [ring(0.022, 0.004, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.022, 0.215, 0.064), DARK],
    [rbox(0.004, 0.024, 0.004, 0.001).rotateZ(-0.6).translate(-0.017, 0.222, 0.066), RED], [ball(0.008, 0.028, 0.225, 0.064), RED], [ball(0.008, 0.028, 0.198, 0.064), 0xd8a030], [rbox(0.07, 0.008, 0.006, 0.002).translate(0, 0.17, 0.064), DARK],
    [cyl(0.028, 0.028, 0.02, 0, 0.283, 0), DARK], [pillow(0.135, 0.095, 0.1, 0.25).translate(0, 0.338, 0), TIN], [rbox(0.07, 0.014, 0.008, 0.002).translate(0, 0.313, 0.049), DARK],
    [cyl(0.004, 0.004, 0.035, 0, 0.402, 0, 8), DARK], [ball(0.012, 0, 0.424, 0), RED]];
  for (const x of [-0.07, 0.07]) for (const y of [0.13, 0.165, 0.225, 0.26]) list.push([ball(0.0052, x, y, 0.052), 0xdfe6ea]);
  for (const s of [1, -1]) list.push([cyl(0.019, 0.019, 0.016, 0, 0, 0).rotateZ(Math.PI / 2).translate(s * 0.074, 0.338, 0), RED], [ring(0.022, 0.0045, 0, 0, 0).rotateX(Math.PI / 2).translate(s * 0.033, 0.345, 0.05), 0xd8c9a0], [ball(0.018, s * 0.033, 0.345, 0.043, 1, 1, 0.5), 0x20262e]);
  body.add(S(list, 'robot-tin', tinLook)(u));
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.019 * u, 20, 12).scale(1, 1, 0.55), new THREE.MeshBasicMaterial({ color: 0x20262e })); eye.name = 'robot-eye'; eye.position.set(0.033 * u, 0.345 * u, 0.052 * u); body.add(eye);
  const key = grp('robot-key', u, -0.06, 0.2, -0.035); key.rotation.order = 'YXZ'; key.rotation.y = 0.95; body.add(key);
  key.add(S([[cyl(0.009, 0.009, 0.09, 0, 0, 0, 10).rotateX(Math.PI / 2).translate(0, 0, -0.045), 0xc8a048], [new THREE.TorusGeometry(0.028, 0.009, 10, 24).translate(0.033, 0, -0.096), 0xd8ae50], [new THREE.TorusGeometry(0.028, 0.009, 10, 24).translate(-0.033, 0, -0.096), 0xd8ae50]], 'robot-key-tin', tinLook)(u));
  const limb = (s) => {
    const leg = grp('robot-leg', u, s * 0.043, 0.115, 0); g.add(leg);
    leg.add(S([[pillow(0.048, 0.092, 0.052, 0.3).translate(0, -0.05, 0), DARK], [pillow(0.066, 0.034, 0.1, 0.4).translate(0, -0.099, 0.018), RED], [ball(0.008, s * 0.026, -0.045, 0.02), 0xdfe6ea]], 'robot-leg-tin', tinLook)(u));
    const arm = grp('robot-arm', u, s * 0.103, 0.245, 0); body.add(arm);
    arm.add(S([[ball(0.022, 0, 0, 0), DARK], [pillow(0.034, 0.105, 0.04, 0.35).translate(s * 0.008, -0.06, 0), TIN], [new THREE.TorusGeometry(0.018, 0.008, 8, 20, Math.PI * 1.5).rotateZ(-Math.PI * 0.25).translate(s * 0.008, -0.127, 0), RED]], 'robot-arm-tin', tinLook)(u));
    return { leg, arm, s };
  };
  return { group: g, body, eye, key, limbs: [limb(-1), limb(1)] };
}

export function duck(u) {
  const g = grp('duck', u), WOOD = 0xe2b23c, RED = 0xb8432c;
  const list = [[rbox(0.19, 0.024, 0.1, 0.008).translate(0, 0.045, 0), 0x9a6232], [ball(0.072, 0.008, 0.11, 0, 1.3, 0.82, 0.8, 32), WOOD], [new THREE.ConeGeometry(0.036, 0.075, 20).rotateZ(-1.0).translate(0.095, 0.14, 0), WOOD],
    [pillow(0.09, 0.05, 0.018, 0.9).rotateZ(0.18).translate(0.015, 0.117, 0.056), 0xc98d28], [ring(0.036, 0.007, -0.042, 0.155, 0), 0x3d6e8a]];
  list.push([tube([[-0.095, 0.045, 0.02], [-0.125, 0.008, 0.06], [-0.105, 0.005, 0.11], [-0.07, 0.005, 0.12]], 0.0032, 32), 0xd8c8a0], [ball(0.012, -0.066, 0.012, 0.12), RED]);
  g.add(S(list, 'duck-body', { roughness: 0.5, glow: 0.2 })(u));
  const head = grp('duck-head', u, -0.045, 0.155, 0); g.add(head);
  const hl = [[ball(0.047, -0.008, 0.045, 0, 1, 1, 0.95, 28), WOOD], [pillow(0.055, 0.022, 0.048, 0.8).translate(-0.062, 0.035, 0), RED], [pillow(0.045, 0.012, 0.038, 0.8).translate(-0.056, 0.022, 0), 0x983424]];
  for (const s of [1, -1]) hl.push([ball(0.009, -0.028, 0.058, s * 0.04), 0x181418], [ball(0.003, -0.032, 0.062, s * 0.048), 0xffffff]);
  head.add(S(hl, 'duck-face', { roughness: 0.5, glow: 0.2 })(u));
  const wheels = [-0.062, 0.062].map((x) => {                             // an axle with its two wheels
    const w = grp('duck-axle', u, x, 0.033, 0), list = []; g.add(w);
    for (const z of [-0.063, 0.063]) list.push([new THREE.CylinderGeometry(0.033, 0.033, 0.018, 24).rotateX(Math.PI / 2).translate(0, 0, z), RED], [ball(0.01, 0, 0, z + Math.sign(z) * 0.01), 0xe8d8b0], [rbox(0.052, 0.008, 0.002, 0.001).translate(0, 0, z + Math.sign(z) * 0.0095), 0xe8d8b0]);
    w.add(S(list, 'duck-axle-wood', { glow: 0.2 })(u)); return w;
  });
  return { group: g, head, wheels };
}

export function top(u) {
  const g = grp('top', u), pts = [[0.001, 0], [0.01, 0.018], [0.045, 0.048], [0.084, 0.078], [0.09, 0.096], [0.08, 0.116], [0.045, 0.136], [0.014, 0.146], [0.012, 0.178], [0.017, 0.186], [0.001, 0.192]];
  const geo = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(...p)), 48).toNonIndexed();
  const col = [], p = geo.attributes.position, c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) {
    const y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const swirl = Math.sin(3 * Math.atan2(x, z) + y * 60) > 0;
    c.set(y > 0.146 || y < 0.02 ? 0xb8894a : y > 0.118 ? (swirl ? 0xc82c28 : 0xf2bc2c) : y > 0.104 ? 0xf2bc2c : y > 0.082 ? 0xc82c28 : y > 0.064 ? 0xf2bc2c : 0xc82c28);
    for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3)); geo.computeVertexNormals(); geo.scale(u, u, u);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.15, emissive: 0x401408, emissiveIntensity: 0.5 })); m.name = 'top-body';
  const spin = grp('top-spin', u); spin.add(m); g.add(spin);
  return { group: g, spin };
}

export function engine(u) {
  const g = grp('engine', u), BLK = 0x2a3038, GRN = 0x2f7a52, RED = 0xb63c30, GOLD = 0xd8ae50;
  // built along +x (front at +x)
  const list = [[rbox(0.16, 0.018, 0.07, 0.005).translate(0, 0.04, 0), RED], [cyl(0.033, 0.033, 0.1, 0, 0, 0).rotateZ(Math.PI / 2).translate(0.022, 0.08, 0), GRN], [ball(0.033, 0.072, 0.08, 0, 0.35, 1, 1), BLK],
    [pillow(0.062, 0.085, 0.072, 0.2).translate(-0.047, 0.09, 0), GRN], [rbox(0.078, 0.012, 0.084, 0.005).translate(-0.047, 0.138, 0), RED], [cyl(0.02, 0.011, 0.045, 0.055, 0.132, 0), BLK], [ring(0.02, 0.004, 0.055, 0.155, 0), GOLD],
    [ball(0.016, 0.012, 0.11, 0), GOLD], [ball(0.015, 0.086, 0.085, 0), 0xffd680], [new THREE.ConeGeometry(0.036, 0.04, 12).rotateZ(-Math.PI / 2).scale(1, 0.6, 1).translate(0.095, 0.03, 0), BLK]];
  for (const x of [0.007, 0.047]) list.push([new THREE.TorusGeometry(0.033, 0.0035, 8, 24).rotateY(Math.PI / 2).translate(x, 0.08, 0), GOLD]);
  for (const s of [1, -1]) {
    list.push([rbox(0.028, 0.03, 0.004, 0.001).translate(-0.047, 0.104, s * 0.037), 0xf6d070]);
    for (const [x, r] of [[-0.048, 0.03], [0.012, 0.022], [0.062, 0.022]]) list.push([cyl(r, r, 0.012, 0, 0, 0, 20).rotateX(Math.PI / 2).translate(x, r, s * 0.04), BLK], [new THREE.TorusGeometry(r * 0.7, 0.003, 8, 20).translate(x, r, s * 0.047), RED]);
    list.push([rbox(0.07, 0.006, 0.004, 0.001).translate(0.026, 0.024, s * 0.05), GOLD]);
  }
  g.add(S(list, 'engine-tin', tinLook)(u));
  return { group: g };
}

export function rails(u, rx, rz) {
  const list = [];
  for (const d of [-0.032, 0.032]) list.push([tube(Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2; return [(rx + d) * Math.cos(a), 0.01, (rz + d) * Math.sin(a)]; }), 0.0058, 120, true), 0xd8e2ea]);
  for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2; list.push([rbox(0.09, 0.008, 0.018, 0.002).rotateY(-Math.atan2(rz * Math.sin(a) * 1, rx * Math.cos(a) * 1)).translate(rx * Math.cos(a), 0.004, rz * Math.sin(a)), 0xa0703e]); }
  return still(u, list, 'rails', { glow: 0.18, roughness: 0.5 });
}

export function bear(u) {
  const g = grp('bear', u), FUR = 0x9c6a3a, PALE = 0xd6ae78;
  const fur = { roughness: 0.95, glow: 0.2 };
  const list = [[ball(0.098, 0, 0.105, -0.01, 1, 1.1, 0.85, 32), FUR], [ball(0.06, 0, 0.098, 0.055, 1, 1.15, 0.45), PALE], [rbox(0.042, 0.036, 0.008, 0.003).rotateZ(0.3).translate(0.046, 0.14, 0.064), 0x46708a]];
  for (const s of [1, -1]) list.push([pillow(0.074, 0.066, 0.12, 0.8).rotateY(s * 0.35).translate(s * 0.085, 0.036, 0.065), FUR], [ball(0.029, s * 0.104, 0.038, 0.12, 1, 1.05, 0.35), PALE]);
  g.add(S(list, 'bear-body', fur)(u));
  const head = grp('bear-head', u, 0, 0.2, 0); g.add(head);
  const hl = [[ball(0.082, 0, 0.065, 0, 1.06, 0.95, 0.95, 32), FUR], [ball(0.038, 0, 0.042, 0.066, 1.1, 0.85, 0.75), PALE], [ball(0.015, 0, 0.056, 0.097, 1.2, 0.85, 0.7), 0x2a1a14], [tube([[-0.018, 0.028, 0.09], [0, 0.021, 0.096], [0.018, 0.028, 0.09]], 0.003, 10), 0x2a1a14],
    [ball(0.012, 0.033, 0.082, 0.071), 0x14100e], [ball(0.0035, 0.036, 0.086, 0.082), 0xffffff],
    // the button eye: a disc with a rim, four holes and crossed thread
    [cyl(0.021, 0.021, 0.008, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.033, 0.082, 0.077), 0x3f6d9c], [new THREE.TorusGeometry(0.018, 0.0035, 8, 24).translate(-0.033, 0.082, 0.082), 0x6f9cc4], [rbox(0.018, 0.0032, 0.002, 0.001).rotateZ(0.78).translate(-0.033, 0.082, 0.0835), 0xf0e0c0], [rbox(0.018, 0.0032, 0.002, 0.001).rotateZ(-0.78).translate(-0.033, 0.082, 0.0835), 0xf0e0c0]];
  for (const s of [1, -1]) hl.push([ball(0.033, s * 0.068, 0.128, -0.005, 1, 1, 0.6), FUR], [ball(0.018, s * 0.068, 0.128, 0.012, 1, 1, 0.45), PALE]);
  head.add(S(hl, 'bear-face', fur)(u));
  const arms = [-1, 1].map((s) => { const a = grp('bear-arm', u, s * 0.078, 0.16, 0.012); g.add(a); a.add(S([[pillow(0.052, 0.125, 0.056, 0.85).translate(s * 0.006, -0.048, 0), FUR], [ball(0.022, s * 0.006, -0.092, 0.019, 1, 1, 0.5), PALE]], 'bear-arm-fur', fur)(u)); return a; });
  return { group: g, head, arms };
}

// the room at night: wall, floor, a window with moon and stars, a low shelf unit with books. Shelf top at y = h
export function room(u, h) {
  const g = new THREE.Group(); g.name = 'night-room';
  const wall = [[rbox(1.24, 1.14, 0.02, 0.006).translate(0.81, 0.57, -0.25), 0x1c2850]];
  for (let i = 0; i < 40; i++) wall.push([ball(0.007, 0.24 + (i % 8) * 0.16 + (Math.floor(i / 8) % 2) * 0.08, 0.14 + Math.floor(i / 8) * 0.2, -0.241, 1, 1, 0.2), 0x35457a]);
  wall.push([rbox(1.24, 0.03, 0.5, 0.006).translate(0.81, -0.016, -0.02), 0x2a2230]);
  g.add(still(u, wall, 'wall', { glow: 0.22, roughness: 0.95 }));
  const paint = (geo, color) => { const x = geo.toNonIndexed(), c = new THREE.Color(color), n = x.attributes.position.count; x.setAttribute('color', new THREE.BufferAttribute(new Float32Array(Array.from({ length: n * 3 }, (_, i) => [c.r, c.g, c.b][i % 3])), 3)); return x; };
  const night = [paint(new THREE.PlaneGeometry(0.46, 0.46).translate(0.72, 0.82, -0.237), 0x3a62a8), paint(new THREE.CircleGeometry(0.062, 40).translate(0.63, 0.91, -0.235), 0xe8f0ff)];
  for (let i = 0; i < 9; i++) night.push(paint(new THREE.SphereGeometry(0.0045 + 0.003 * rand(i, 1), 8, 6).scale(1, 1, 0.3).translate(0.74 + 0.19 * rand(i, 2), 0.63 + 0.39 * rand(i, 3), -0.235), 0xdfe8ff));
  const view = new THREE.Mesh(merge(night).scale(u, u, u), new THREE.MeshBasicMaterial({ vertexColors: true })); view.name = 'window-view'; g.add(view);
  const frame = [];
  for (const [w, hh, x, y] of [[0.52, 0.034, 0.72, 1.055], [0.56, 0.04, 0.72, 0.58], [0.034, 0.5, 0.48, 0.82], [0.034, 0.5, 0.96, 0.82], [0.016, 0.47, 0.72, 0.82], [0.47, 0.016, 0.72, 0.82]]) frame.push([rbox(w, hh, 0.03, 0.007).translate(x, y, -0.228), 0x8a94b4]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) frame.push([pillow(0.05, 0.56, 0.035, 0.6).translate(0.72 + s * (0.285 + i * 0.032), 0.83 - 0.004 * i, -0.222 + 0.006 * (i % 2)), i % 2 ? 0x41346a : 0x52407e]);
  frame.push([tube([[0.36, 1.115, -0.21], [1.08, 1.115, -0.21]], 0.01, 4), 0x8a6a40]);
  g.add(still(u, frame, 'window-frame', { glow: 0.16 }));
  const wood = [], W = 0x70482c;
  for (const x of [0.2, 0.72, 1.42]) wood.push([rbox(0.03, h - 0.03, 0.2, 0.006).translate(x, (h - 0.03) / 2, -0.1), W]);
  wood.push([rbox(1.25, 0.028, 0.2, 0.006).translate(0.81, 0.014, -0.1), W]);
  for (let i = 0; i < 24; i++) { const x = (i < 12 ? 0.25 : 0.93) + (i % 12) * 0.033, hh = h * (0.5 + 0.24 * rand(i, 5)); wood.push([rbox(0.027, hh, 0.13, 0.005).rotateZ(i % 12 === 11 ? 0.2 : 0).translate(x, 0.028 + hh / 2, -0.09), [0x7a3038, 0x2f5a60, 0x8a7440, 0x3a4474, 0x5a6a48][i % 5]]); }
  g.add(still(u, wood, 'shelf-unit', { glow: 0.14, roughness: 0.8 }));
  return g;
}
// the board the toys stand on: top at y = 0 (the scene leans it toward the viewer)
export function board(u) {
  const list = [[rbox(1.28, 0.032, 0.36, 0.01).translate(0.81, -0.016, 0), 0x8c5a32], [rbox(1.28, 0.012, 0.012, 0.004).translate(0.81, -0.03, 0.18), 0xa56c3e]];
  for (let i = 0; i < 26; i++) list.push([rbox(0.05 + 0.1 * rand(i, 1), 0.002, 0.004, 0.001).translate(0.25 + 1.1 * rand(i, 2), 0.001, (rand(i, 3) - 0.5) * 0.32), 0x70442a]);
  return still(u, list, 'board', { glow: 0.16, roughness: 0.6 });
}
