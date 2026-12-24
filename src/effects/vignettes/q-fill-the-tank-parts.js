// Props for q-fill-the-tank: a small rounded car of the fifties cut open at tank and engine, a red petrol can, a desert road.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

const MINT = 0x86d2b4, WHITE = 0xf4f1e6, CHROME = 0xdfe4ea, DARK = 0x1b1d22, AMBER = 0xffac14;
export const WHEELS = [0.38, 0.92];
const path = (pts) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p); return s; };
const round = (x0, y0, x1, y1, r, P = new THREE.Path()) => { P.moveTo(x0 + r, y0); P.lineTo(x1 - r, y0); P.quadraticCurveTo(x1, y0, x1, y0 + r); P.lineTo(x1, y1 - r); P.quadraticCurveTo(x1, y1, x1 - r, y1); P.lineTo(x0 + r, y1); P.quadraticCurveTo(x0, y1, x0, y1 - r); P.lineTo(x0, y0 + r); P.quadraticCurveTo(x0, y0, x0 + r, y0); return P; };
const TANK = [0.8, 0.228, 1.085, 0.392], ENG = [0.245, 0.222, 0.475, 0.372];
function profile() {
  const s = path([[0.23, 0.13], [0.195, 0.14, 0.198, 0.25], [0.2, 0.39, 0.3, 0.405], [0.42, 0.425, 0.53, 0.44], [0.86, 0.45], [1.02, 0.455, 1.08, 0.435], [1.15, 0.41, 1.145, 0.28], [1.14, 0.16, 1.11, 0.14]]);
  for (const x of [...WHEELS].reverse()) { s.lineTo(x + 0.125, 0.12); s.absarc(x, 0.105, 0.125, 0.12, Math.PI - 0.12, false); }
  s.lineTo(0.23, 0.13); return s;
}
const strip = (pts, r, c) => [tube(pts.map(([x, y, z = 0.064]) => [x, y, z]), r), c];
export function car(u) {
  const g = new THREE.Group(); g.name = 'car';
  const paint = mat.lacquer(MINT), white = mat.lacquer(WHITE);
  const back = G.slab(profile(), 0.16, 0.16, { curveSegments: 20, bevelSegments: 3 }).translate(0, 0, -0.09);
  const front = profile(); front.holes.push(round(...TANK, 0.035), round(...ENG, 0.035));
  g.add(solid(u, paint, 'car-body', back, G.slab(front, 0.072, 0.14, { curveSegments: 20 }).translate(0, 0, 0.026)));
  const cab = path([[0.5, 0.435], [0.56, 0.6], [0.59, 0.665, 0.69, 0.668], [0.76, 0.668], [0.89, 0.66, 0.92, 0.44]]);
  g.add(solid(u, white, 'car-roof', G.slab(cab, 0.18, 0.2, { curveSegments: 20, bevelSegments: 3 }).translate(0, 0, -0.06)));
  const pane = (pts) => G.slab(path(pts), 0.012, 0.3, { curveSegments: 16 }).translate(0, 0, 0.033);
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x35586a, roughness: 0.08, clearcoat: 1, metalness: 0.3, emissive: 0x20303a });
  g.add(solid(u, glass, 'windows', pane([[0.54, 0.462], [0.585, 0.585], [0.6, 0.63, 0.66, 0.635], [0.69, 0.636], [0.69, 0.462]]), pane([[0.715, 0.462], [0.715, 0.636], [0.77, 0.636], [0.85, 0.62, 0.875, 0.462]])));
  const sheen = [[[0.57, 0.48, 0.042], [0.62, 0.6, 0.042]], [[0.74, 0.48, 0.042], [0.79, 0.6, 0.042]]].map((p) => [tube(p, 0.004), 0x9cc4d4]);
  const trim = (r) => [r[0], r[1], r[2], r[3]];
  const rimOf = (b) => { const pts = round(...trim(b), 0.035).getSpacedPoints(48).map((p) => [p.x, p.y, 0.064]); return [G.tube(pts, 0.007, true), 0xc8402c]; };
  g.add(still(u, [...sheen, rimOf(TANK), rimOf(ENG),
    strip([[0.53, 0.447], [0.7, 0.448], [0.89, 0.45]], 0.006, CHROME), strip([[0.5, 0.2], [0.65, 0.196], [0.8, 0.2]], 0.007, CHROME),
    strip([[0.53, 0.44], [0.53, 0.28], [0.545, 0.215]], 0.0028, 0x3c7a66), strip([[0.77, 0.45], [0.77, 0.28], [0.755, 0.215]], 0.0028, 0x3c7a66),
    [G.capsule(0.007, 0.035, 0.735, 0.4, 0.068, Math.PI / 2), CHROME],
    ...WHEELS.map((x) => [tube(Array.from({ length: 13 }, (_, i) => [x + Math.cos(0.1 + i / 12 * 2.94) * 0.128, 0.105 + Math.sin(0.1 + i / 12 * 2.94) * 0.128, 0.058]), 0.014), MINT]),
    [G.capsule(0.022, 0.05, 0.208, 0.158, 0.0, 0), CHROME], [rbox(0.035, 0.035, 0.24, 0.015).translate(0.21, 0.165, -0.05), CHROME], [rbox(0.035, 0.035, 0.24, 0.015).translate(1.14, 0.165, -0.05), CHROME],
    [G.cyl(0.011, 0.011, 0.09, 1.13, 0.115, -0.02, 0, 0, Math.PI / 2), 0x8a8e94], [G.sphere(0.017, 1.14, 0.3, 0.05, 0.7, 1.5, 0.8), 0xd8301c],
    [rbox(0.62, 0.07, 0.16, 0.02).translate(0.66, 0.15, -0.1), DARK],
  ], 'car-trim', { glow: 0.28, roughness: 0.35 }));
  // the headlamp: a chrome bowl on the nose, its lens looking forward
  g.add(still(u, [[lathe([[0, 0.05], [0.032, 0.04], [0.045, 0.01], [0.046, -0.012]]).rotateZ(-Math.PI / 2).translate(0.232, 0.345, 0.045), CHROME]], 'lamp-shell', { glow: 0.3, roughness: 0.25 }));
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.04 * u, 24, 16), new THREE.MeshStandardMaterial({ color: 0x8c8a80, roughness: 0.15, emissive: 0xffe6a0, emissiveIntensity: 0 }));
  lens.scale.set(0.45, 1, 1); lens.position.set(0.2 * u, 0.345 * u, 0.045 * u); lens.name = 'lens'; g.add(lens);
  // behind the cuts: dark walls, engine
  g.add(still(u, [[rbox(0.29, 0.17, 0.012, 0.005).translate(0.9425, 0.31, -0.004), DARK], [rbox(0.235, 0.155, 0.012, 0.005).translate(0.36, 0.297, -0.004), DARK]], 'bays', { glow: 0.2 }));
  const eng = [[rbox(0.13, 0.07, 0.05, 0.012).translate(0.33, 0.262, 0.025), 0x7d8288], [rbox(0.11, 0.026, 0.055, 0.01).translate(0.33, 0.344, 0.025), 0xc8402c]];
  for (let i = 0; i < 4; i++) eng.push([rbox(0.12, 0.007, 0.06, 0.003).translate(0.33, 0.302 + i * 0.0095, 0.025), 0xb9bec4]);
  for (let i = 0; i < 3; i++) eng.push([G.cyl(0.006, 0.006, 0.02, 0.295 + i * 0.035, 0.362, 0.03), 0xf0ead8], [G.sphere(0.022, 0.29 + i * 0.04, 0.262, 0.052, 1, 1, 0.35), 0x565a60]);
  eng.push([tube([[0.4, 0.3, 0.05], [0.43, 0.31, 0.05], [0.438, 0.29, 0.05]], 0.008), CHROME]);
  g.add(still(u, eng, 'engine', { glow: 0.3, roughness: 0.4 }));
  return { g, lens };
}
export function wheels(u) {
  const list = [];
  for (const x of WHEELS) for (const z of [0.062, -0.17]) {
    list.push([G.cyl(0.082, 0.082, 0.05, x, 0.105, z, Math.PI / 2, 0, 0, 36), 0x17181b], [G.torus(0.079, 0.026, Math.PI * 2, x, 0.105, z), 0x1d1e22]);
    if (z > 0) list.push([G.torus(0.063, 0.011, Math.PI * 2, x, 0.105, z + 0.022), WHITE], [G.sphere(0.047, x, 0.105, z + 0.02, 1, 1, 0.45), CHROME], [G.sphere(0.013, x, 0.105, z + 0.043), CHROME]);
  }
  return still(u, list, 'wheels', { glow: 0.25, roughness: 0.4 });
}
// the petrol, in the tank: a body of amber with small waves on top (moved in the shader)
export function liquid(u, w, h, d, name) {
  const U = { ph: { value: 0 }, amp: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: AMBER, roughness: 0.15, emissive: 0xd87800, emissiveIntensity: 0.55 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float ph, amp; varying float vTop;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvTop = position.y / ${(h * u).toFixed(5)}; if (vTop > 0.99) transformed.y += amp * (sin(position.x * ${(75 / u).toFixed(3)} + ph * 25.1327) + .6 * sin(position.x * ${(140 / u).toFixed(3)} - ph * 37.699));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTop;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= .65 + .55 * smoothstep(0., 1., vTop); totalEmissiveRadiance += vec3(.5, .35, .08) * smoothstep(.93, .995, vTop);');
  };
  const geo = new THREE.BoxGeometry(w * u, h * u, d * u, 40, 8, 1).translate(0, h / 2 * u, 0);
  geo.computeBoundingBox(); const mesh = new THREE.Mesh(geo, m); mesh.name = name; mesh.userData.U = U; return mesh;
}
// a thin tube that fills from its first point to its last
export function flow(u, pts, r, name, mtl) {
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p).multiplyScalar(u)), false, 'catmullrom', 0.15), 64, r * u, 10, false);
  const m = new THREE.Mesh(geo, mtl); m.name = name;
  m.fill = (a, b = 0) => { const n = 64, i0 = Math.round(b * n), i1 = Math.round(a * n); m.visible = i1 > i0; geo.setDrawRange(i0 * 60, Math.max(0, i1 - i0) * 60); };
  return m;
}
export function amber(u, U = { value: 0 }) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffb31c, roughness: 0.12, emissive: 0xe08000, emissiveIntensity: 0.75 });
  m.onBeforeCompile = (s) => {                                   // the shimmer: soft bright bands running down the liquid
    s.uniforms.ph = U;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAm = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float ph; varying vec3 vAm;').replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>\ntotalEmissiveRadiance *= .85 + .4 * pow(.5 + .5 * sin((vAm.y - vAm.x) * ${(150 / u).toFixed(3)} + ph * 188.4956), 3.);`);
  };
  m.customProgramCacheKey = () => 'amber-run'; return m;
}
export function can(u) {
  const g = new THREE.Group(); g.name = 'can';
  const red = mat.lacquer(0xc02818);
  g.add(solid(u, red, 'can-body', rbox(0.15, 0.23, 0.09, 0.025).translate(0, 0.115, 0), G.cyl(0.02, 0.026, 0.028, -0.045, 0.242, 0),
    G.tube([[-0.045, 0.245, 0], [-0.07, 0.285, 0], [-0.12, 0.29, 0]], 0.014), G.tube([[0.025, 0.22, 0], [0.035, 0.272, 0], [0.01, 0.275, 0]], 0.009)));
  const rib = (pts) => [tube(pts.map(([x, y]) => [x, y, 0.047]), 0.006), 0xe0503a];
  g.add(still(u, [rib([[-0.05, 0.04], [0, 0.11], [0.05, 0.18]]), rib([[0.05, 0.04], [0, 0.11], [-0.05, 0.18]]),
    [G.capsule(0.01, 0.06, 0.008, 0.275, 0).rotateX(0), 0x2a2c30], [G.cyl(0.017, 0.017, 0.014, -0.125, 0.29, 0, 0, 0, Math.PI / 2), CHROME]], 'can-trim', { glow: 0.3, roughness: 0.4 }));
  g.children[1].geometry.computeBoundingBox();
  return g;
}
export function cap(u) {
  const list = [[G.cyl(0.026, 0.028, 0.022, 0, 0, 0, 0, 0, 0, 28), CHROME], [G.sphere(0.023, 0, 0.01, 0, 1, 0.45, 1), CHROME]];
  for (let i = 0; i < 12; i++) list.push([G.capsule(0.0035, 0.016, Math.cos(i / 12 * 6.2832) * 0.027, 0, Math.sin(i / 12 * 6.2832) * 0.027), 0x9aa0a8]);
  return still(u, list, 'cap', { glow: 0.35, roughness: 0.25 });
}
export function gauge(u, x, y) {
  const g = new THREE.Group(); g.name = 'gauge'; g.position.set(x * u, y * u, 0.068 * u);
  const list = [[G.cyl(0.075, 0.075, 0.016, 0, 0, 0, Math.PI / 2, 0, 0, 40), 0xf6f0dc], [G.torus(0.077, 0.009, Math.PI * 2, 0, 0, 0.008), CHROME]];
  for (let i = 0; i <= 6; i++) { const a = 2.2 - i / 6 * 3.3, end = i === 6 || i === 0; list.push([rbox(0.006, end ? 0.022 : 0.013, 0.004, 0.002).translate(0, 0.056, 0).rotateZ(a).translate(0, 0, 0.01), i === 6 ? 0xe09000 : i === 0 ? 0xc02818 : DARK]); }
  list.push([G.sphere(0.011, -0.012, -0.032, 0.011, 1, 1, 0.4), AMBER], [new THREE.ConeGeometry(0.0095, 0.018, 16).translate(-0.012, -0.018, 0.011), AMBER]);
  g.add(still(u, list, 'dial', { glow: 0.4, roughness: 0.4 }));
  const needle = still(u, [[rbox(0.008, 0.066, 0.004, 0.0018).translate(0, 0.024, 0), 0xc02010], [G.sphere(0.01, 0, 0, 0, 1, 1, 0.6), DARK]], 'needle', { glow: 0.3 });
  needle.position.z = 0.017 * u; g.add(needle);
  return { g, needle };
}
export function land(u) {
  const g = new THREE.Group(); g.name = 'land';
  const floor = new THREE.Group(); floor.rotation.x = 0.17; floor.position.y = 0.012 * u;
  const grit = []; for (let i = 0; i < 46; i++) { const x = 0.16 + (i * 0.7549) % 1 * 1.4, z = -0.36 + (i * 0.5698) % 1 * 0.68; grit.push([G.sphere(0.006 + (i % 4) * 0.002, x, -0.002, z, 1.4, 0.6, 1), i % 3 ? 0x8a5a3a : 0xc89060]); }
  floor.add(still(u, [[rbox(1.5, 0.03, 0.75, 0.012).translate(0.89, -0.02, -0.03), 0xb0744a], [rbox(1.5, 0.008, 0.36, 0.003).translate(0.89, -0.005, 0.02), 0x4a4146],
    ...[0.27, 0.6, 0.93, 1.26].map((x) => [rbox(0.16, 0.004, 0.022, 0.0015).translate(x, 0, 0.17), 0xe8c060]), ...grit], 'road', { glow: 0.28 }));
  g.add(floor);
  const mesa = (x, w, h, z, c) => [G.slab(path([[x, 0], [x + w * 0.14, h * 0.45, x + w * 0.2, h * 0.9], [x + w * 0.23, h, x + w * 0.32, h], [x + w * 0.7, h * 0.97], [x + w * 0.76, h * 0.95, x + w * 0.8, h * 0.6], [x + w * 0.86, h * 0.2, x + w, 0]]), 0.02, 0.3).translate(0, 0, z), c];
  g.add(still(u, [mesa(0.38, 0.42, 0.34, -0.44, 0xb05a58), mesa(1.02, 0.55, 0.45, -0.43, 0x8a4660), mesa(0.68, 0.55, 0.2, -0.4, 0xd07c58),
    [G.cyl(0.008, 0.012, 0.7, 0.52, 0.34, -0.36), 0x3a2028], [rbox(0.11, 0.012, 0.012, 0.004).translate(0.52, 0.65, -0.36), 0x3a2028], [G.tube([[0.52, 0.66, -0.36], [1.0, 0.6, -0.36], [1.55, 0.66, -0.36]], 0.0022), 0x3a2028]], 'mesas', { glow: 0.45 }));
  return g;
}
