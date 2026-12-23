// Props of q-quick-waiter: cafe tables and chairs, awning, pavement, plate of pasta, fork, tray, and what long waiting leaves behind.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, ball, pillow, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const TOP = 0.31, TILT = 0.26;
const rnd = (i, k = 0) => { const s = Math.sin(i * 91.7 + k * 37.3) * 43758.5453; return s - Math.floor(s); };
const IRON = 0x2a3438, WOOD = 0x8a5a30;

export function table(u) {
  const g = still(u, [[lathe([[0.001, 0], [0.11, 0.002], [0.1, 0.018], [0.03, 0.03], [0.018, 0.06], [0.018, TOP - 0.05], [0.045, TOP - 0.028], [0.001, TOP - 0.026]]), IRON]], 'table-foot');
  const top = new THREE.Group(); top.position.y = TOP * u; top.rotation.x = TILT;
  top.add(still(u, [[G.cyl(0.175, 0.175, 0.022, 0, -0.011, 0, 0, 0, 0, 48), 0xf2eee4], [G.torus(0.175, 0.011, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, -0.011, 0), 0xc39a52]], 'table-top', { glow: 0.1 }));
  g.add(top);
  return { g, top };
}

export function chair(u) {
  return still(u, [
    [G.cyl(0.11, 0.11, 0.028, 0, 0.19, 0, 0, 0, 0, 32), WOOD],
    ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => [tube([[a * 0.075, 0.19, b * 0.07], [a * 0.095, 0.095, b * 0.085], [a * 0.105, 0.005, b * 0.095]], 0.011), WOOD]),
    [tube([[-0.1, 0.19, -0.08], [-0.15, 0.4, -0.11], [-0.11, 0.52, -0.12], [0, 0.55, -0.12], [0.11, 0.52, -0.12], [0.15, 0.4, -0.11], [0.1, 0.19, -0.08]], 0.014), WOOD],
    [tube([[-0.14, 0.36, -0.11], [0, 0.39, -0.12], [0.14, 0.36, -0.11]], 0.009), WOOD]], 'chair', { glow: 0.14 });
}

export function ground(u) {
  const slabs = [[], []];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const s = rbox(0.158, 0.03, 0.158, 0.006, 2); s.translate(-0.56 + i * 0.16, -0.015, -0.24 + j * 0.16); slabs[(i + j) % 2].push(s); }
  const g = new THREE.Group(); g.position.set(0.83 * u, 0.006 * u, -0.05 * u); g.rotation.x = 0.18;
  g.add(solid(u, mat.stone(u, 0xbca58a), 'paving', ...slabs[0]), solid(u, mat.stone(u, 0xa68c72), 'paving-b', ...slabs[1]));
  return g;
}

export function awning(u) {
  const red = [], cream = [];
  for (let i = 0; i < 9; i++) {
    const x = 0.34 + i * 0.125, list = i % 2 ? cream : red;
    const s = rbox(0.124, 0.018, 0.17, 0.006, 2); s.rotateX(0.5); s.translate(x, 1.13, -0.34); list.push(s);
    const flap = new THREE.Shape(); flap.moveTo(-0.062, 0.035); flap.lineTo(0.062, 0.035); flap.lineTo(0.062, 0); flap.absarc(0, 0, 0.062, 0, Math.PI, true); flap.lineTo(-0.062, 0.035);
    const f = new THREE.ExtrudeGeometry(flap, { depth: 0.008, bevelEnabled: false, curveSegments: 14 }); f.scale(1, 0.75, 1); f.translate(x, 1.055, -0.268); list.push(f);
  }
  return still(u, [...red.map((s) => [s, 0xb8433a]), ...cream.map((s) => [s, 0xf1e6cc]),
    [G.cyl(0.011, 0.011, 1.14, 0.84, 1.175, -0.41, 0, 0, Math.PI / 2), IRON], ...[0.29, 1.39].flatMap((x) => [[G.cyl(0.013, 0.013, 1.18, x, 0.585, -0.41), IRON], [G.cyl(0.03, 0.036, 0.03, x, 0.015, -0.41), IRON], [G.cyl(0.008, 0.008, 0.2, x, 1.1, -0.34, 0.8), IRON]])], 'awning', { glow: 0.18 });
}

export function plate(u, food = true) {
  const list = [[lathe([[0.001, 0.004], [0.062, 0.005], [0.098, 0.02], [0.094, 0.024], [0.062, 0.012], [0.001, 0.012]]), 0xfbfaf6],
    [G.torus(0.082, 0.0025, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.0185, 0), 0x3d6fa8]];
  if (food) {
    for (let i = 0; i < 26; i++) { const r = 0.048 * Math.sqrt(rnd(i, 1)), a = rnd(i, 2) * 6.28;
      list.push([G.torus(0.02 + 0.012 * rnd(i, 3), 0.0048, Math.PI * (1.2 + rnd(i, 4)), 0, 0, 0).rotateX(Math.PI / 2 + (rnd(i, 5) - 0.5) * 0.7).rotateY(a * 2).translate(Math.cos(a) * r * 0.8, 0.02 + (0.05 - r) * 0.6 * rnd(i, 6), Math.sin(a) * r * 0.8), i % 2 ? 0xf2c24a : 0xe9b23c]); }
    list.push([ball(0.033, 0, 0.052, 0, 1.15, 0.45, 1), 0xc4331f], [ball(0.016, -0.022, 0.064, 0.012), 0x7a3a1e], [ball(0.015, 0.026, 0.06, -0.004), 0x7a3a1e],
      [ball(0.017, 0.006, 0.072, 0.008, 1.3, 0.25, 0.7), 0x3f8a32], [ball(0.013, -0.01, 0.07, -0.012, 0.8, 0.25, 1.3), 0x4a9a3a]);
  }
  return still(u, list, 'plate', { glow: 0.16 });
}

export function fork(u) {   // lies along z, tines toward -z; origin at the grip
  return still(u, [[G.capsule(0.007, 0.07, 0, 0, 0.012, 0).applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, -0.012)).rotateX(Math.PI / 2).translate(0, 0, 0.012), 0xc9d0d6],
    [pillow(0.032, 0.008, 0.022, 0.8).translate(0, 0, -0.038), 0xc9d0d6], ...[-0.011, 0, 0.011].map((x) => [tube([[x, 0, -0.045], [x, 0.002, -0.06], [x, 0.006, -0.072]], 0.0035), 0xd8dee3])], 'fork', { glow: 0.2 });
}

export const tray = (u) => still(u, [[lathe([[0.001, 0], [0.12, 0], [0.13, 0.016], [0.122, 0.018], [0.115, 0.008], [0.001, 0.008]]), 0xc3ccd2]], 'tray', { glow: 0.18 });

export const finger = (u) => still(u, [[G.capsule(0.0135, 0.042, 0, 0.045, 0, 0), 0xf0bd97]], 'finger', { glow: 0.14 });

export const apron = (u) => still(u, [[pillow(0.155, 0.2, 0.03, 0.35).translate(0, 0.235, 0.082), 0xf7f5ee], [pillow(0.17, 0.026, 0.04, 0.4).translate(0, 0.345, 0.072), 0xd9d5ca]], 'apron', { glow: 0.14 });

// a fedora for a head of radius 0.128 (origin at the neck), grey with the dust of hours
export function hat(u) {
  const list = [[lathe([[0.001, 0.222], [0.14, 0.222], [0.172, 0.232], [0.165, 0.24], [0.118, 0.236], [0.104, 0.3], [0.07, 0.322], [0.001, 0.31]]), 0x6a5444],
    [G.torus(0.116, 0.012, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.246, 0), 0x2e2420]];
  for (let i = 0; i < 70; i++) { const a = rnd(i, 1) * 6.28, brim = i % 2, r = brim ? 0.128 + 0.035 * rnd(i, 2) : 0.08 * Math.sqrt(rnd(i, 2));
    list.push([ball(0.008 + 0.008 * rnd(i, 3), Math.cos(a) * r, brim ? 0.239 : 0.316 - r * r * 0.5, Math.sin(a) * r, 1.3, 0.3, 1), i % 3 ? 0xd4cec2 : 0xbdb6a8]); }
  return still(u, list, 'hat', { glow: 0.12 });
}

// cobwebs between points (world, unit space): each web = two anchors lines, rungs between them
export function webs(u, sets) {
  const geos = [], P = (a) => new THREE.Vector3(...a);
  const strand = (a, b, sag) => { const m = a.clone().lerp(b, 0.5); m.y -= sag; geos.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 8, 0.0019, 3, false)); };
  for (const [a0, a1, b0, b1, n] of sets) {
    const spokes = Array.from({ length: n }, (_, i) => [P(a0).lerp(P(a1), i / (n - 1)), P(b0).lerp(P(b1), i / (n - 1))]);
    for (const [a, b] of spokes) strand(a, b, 0.012);
    for (let i = 0; i < n - 1; i++) for (let j = 1; j < 6; j++) strand(spokes[i][0].clone().lerp(spokes[i][1], j / 6), spokes[i + 1][0].clone().lerp(spokes[i + 1][1], j / 6), 0.015);
  }
  return solid(u, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false }), 'cobwebs', ...geos);
}

export function snail(u) {   // crawls toward +x
  const shell = [[ball(0.03, -0.008, 0.04, 0, 1, 1, 0.75), 0xb06a34]];
  for (const s of [1, -1]) shell.push([G.torus(0.019, 0.004, Math.PI * 1.7, -0.008, 0.04, s * 0.022), 0x6e3c1c], [G.torus(0.008, 0.0035, Math.PI * 1.7, -0.006, 0.038, s * 0.023), 0x6e3c1c]);
  return still(u, [...shell, [tube([[-0.045, 0.008, 0], [0.01, 0.012, 0], [0.038, 0.018, 0], [0.047, 0.036, 0]], 0.0115), 0xc9b98c],
    ...[1, -1].flatMap((s) => [[tube([[0.045, 0.038, s * 0.006], [0.055, 0.062, s * 0.012]], 0.0032), 0xc9b98c], [ball(0.0065, 0.055, 0.064, s * 0.012), 0x3a2c20]])], 'snail', { glow: 0.18 });
}

// a vine that has had time to climb the chair
export function vine(u) {
  const list = [], pts = [];
  for (let i = 0; i <= 24; i++) { const f = i / 24, y = 0.02 + f * 0.62; pts.push([0.135 + 0.028 * Math.sin(f * 17) + 0.02 * f, y, -0.09 + 0.03 * Math.cos(f * 17)]); }
  list.push([tube(pts, 0.0065), 0x3d6b2a]);
  for (let i = 2; i <= 24; i += 2) { const [x, y, z] = pts[i], s = i % 4 ? 1 : -1;
    list.push([ball(0.028, 0, 0, 0, 1.25, 0.65, 0.25).rotateZ(s * 0.55).translate(x + s * 0.034, y + 0.012, z + 0.012), i % 4 ? 0x5aa83c : 0x478c30]); }
  const [x, y, z] = pts[24];
  for (let i = 0; i < 5; i++) list.push([ball(0.015, x + Math.cos(i * 1.256) * 0.017, y + 0.012 + Math.sin(i * 1.256) * 0.017, z + 0.015, 1, 1, 0.5), 0xf2a7c4]);
  list.push([ball(0.01, x, y + 0.012, z + 0.026), 0xf5cf40]);
  list.push([lathe([[0.001, 0], [0.04, 0], [0.052, 0.06], [0.04, 0.062], [0.001, 0.055]]).translate(0.135, 0, -0.09), 0xb5603a]);
  return still(u, list, 'vine', { glow: 0.2 });
}

// soft speed lines trailing to +x from the origin
export function streaks(u) {
  const uni = { uK: { value: 0 } };
  const pos = [], uv = [], idx = [];
  [[0.0, 0.96, 0.7, 0.022], [0.1, 0.89, 0.55, 0.014], [0.05, 0.76, 0.8, 0.028], [0.02, 0.52, 0.75, 0.03], [0.08, 0.36, 0.55, 0.018], [0.04, 0.18, 0.45, 0.018]].forEach(([x, y, w, h], i) => {
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { pos.push((x + a * w) * u, (y + (b - 0.5) * h) * u, 0); uv.push(a, b); }
    const n = i * 4; idx.push(n, n + 1, n + 2, n + 2, n + 1, n + 3);
  });
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uK; varying vec2 vUv; void main(){ float a = sin(3.14159 * vUv.y) * pow(1.0 - vUv.x, 0.8) * smoothstep(0.0, 0.08, vUv.x); gl_FragColor = vec4(1.0, 1.0, 1.0, min(1.0, a * 1.2) * uK); }' }));
  m.name = 'streaks';
  m.renderOrder = 5; m.frustumCulled = false;
  return { mesh: m, uni };
}
