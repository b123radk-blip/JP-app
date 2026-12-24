// Props for 新聞社: the cut-open stone building, the printing press and its paper web, newspapers, desks, the van.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r, 1).translate(x, y, z);
const flat = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const low = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 10, 7).scale(sx, sy, sz).translate(x, y, z);
const disc = (r, h, x, y, z, seg = 24) => new THREE.CylinderGeometry(r, r, h, seg).rotateX(Math.PI / 2).translate(x, y, z);

export function building(u) {
  const g = new THREE.Group(); g.name = 'building';
  const stone = 0x8b8279, trim = 0xb0a595, inside = 0xc89458;
  const shell = [[box(0.83, 0.47, 0.02, 0.665, 0.755, -0.24), inside], [box(0.83, 0.52, 0.02, 0.665, 0.26, -0.24), 0x584438],
    [box(0.85, 0.035, 0.27, 0.665, 0.505, -0.12), trim], [box(0.87, 0.025, 0.3, 0.665, 0.012, -0.1), 0x4a4440],
    [box(0.9, 0.04, 0.3, 0.665, 1.0, -0.11, 0.01), trim], [box(0.85, 0.09, 0.22, 0.665, 1.06, -0.14), stone], [box(0.9, 0.025, 0.26, 0.665, 1.115, -0.13, 0.008), trim]];
  for (const x of [0.245, 1.085]) {
    shell.push([box(0.06, 0.98, 0.26, x, 0.49, -0.12), stone]);
    for (let i = 0; i < 12; i++) shell.push([box(0.074, 0.05, 0.02, x, 0.05 + i * 0.082, 0.014, 0.008), i % 2 ? trim : 0x9a9086]);
  }
  for (let i = 0; i < 12; i++) shell.push([box(0.028, 0.025, 0.04, 0.29 + i * 0.068, 0.968, 0.02), trim]);
  g.add(still(u, [...shell, ...neighbours(), ...street(), ...frameIron()], 'house-shell', { glow: 0.28, roughness: 0.55 }));
  const win = [], frame = [];
  for (let i = 0; i < 7; i++) { const x = 0.33 + i * 0.112; win.push([box(0.05, 0.052, 0.01, x, 1.058, -0.025), 0xffd680]); frame.push([box(0.006, 0.056, 0.012, x, 1.058, -0.019, 0.002), 0x4a3a30], [box(0.064, 0.009, 0.02, x, 1.028, -0.022, 0.003), trim]); }
  for (const x of [0.42, 0.665, 0.91]) { win.push([box(0.14, 0.2, 0.008, x, 0.8, -0.228), 0xffdf9a]); for (const d of [-0.072, 0, 0.072]) frame.push([box(0.009, 0.21, 0.012, x + d, 0.8, -0.221, 0.003), 0x5a3c28]); for (const d of [-0.102, 0.03, 0.102]) frame.push([box(0.152, 0.009, 0.012, x, 0.8 + d, -0.22, 0.003), 0x5a3c28]); }
  g.add(still(u, win, 'house-windows', { glow: 1.0 }), still(u, frame, 'house-frames', { glow: 0.25 }));
  return g;
}

function neighbours() {
  const L = [];
  [[1.21, 0.6, 0.17], [1.37, 0.82, 0.14], [1.13, 0.9, 0.1]].forEach(([x, h, w], j) => {
    L.push([box(w, h, 0.08, x, h / 2, -0.4 - j * 0.01), j % 2 ? 0x1a1d30 : 0x232638], [box(w + 0.015, 0.022, 0.1, x, h, -0.4 - j * 0.01), 0x343850]);
    for (let r = 0; r < Math.floor(h / 0.14); r++) for (const d of [-0.035, 0.035]) if (w > 0.11 || d < 0) L.push([box(0.036, 0.056, 0.006, x + d, 0.1 + r * 0.14, -0.353), 0x0c0e1a]);
  });
  return L;
}

const street = () => [[box(1.22, 0.04, 0.55, 0.82, -0.025, 0.07).translate(0, 0, 0), 0x222838], [box(1.22, 0.022, 0.025, 0.82, -0.008, 0.33), 0x555c70]];

// the press frame: two iron side walls behind the cylinders, a gantry, the paper roll's cradle
function frameIron() {
  const c = 0x2f6a5c, L = [[box(0.6, 0.05, 0.14, 0.58, 0.045, -0.12), c], [box(0.54, 0.035, 0.03, 0.6, 0.455, -0.12), c], [box(0.54, 0.008, 0.008, 0.6, 0.48, -0.06, 0.002), 0xd8b050]];
  for (const x of [0.33, 0.52, 0.72, 0.87]) L.push([box(0.035, 0.42, 0.05, x, 0.26, -0.13, 0.01), c], [low(0.012, x, 0.455, -0.1), 0xd8b050], [low(0.01, x, 0.075, -0.045), 0xd8b050]);
  return L;
}
export function cylinder(u, r, color = 0xaab4c4) {
  const L = [[disc(r, 0.08, 0, 0, 0), color], [new THREE.TorusGeometry(r * 0.8, 0.005, 5, 28).translate(0, 0, 0.041), 0x5a6478], [disc(r * 0.24, 0.1, 0, 0, 0, 16), 0xd8b050]];
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; L.push([disc(r * 0.17, 0.006, Math.cos(a) * r * 0.53, Math.sin(a) * r * 0.53, 0.04, 10), 0x3a4254]); }
  return still(u, L, 'press-cylinder', { glow: 0.3, roughness: 0.25 });
}

const PRINT = `float print(vec2 q){ float c = fract(q.x), col = fract(q.y * 3.); float ink = 0.;
  float pic = step(.08, c) * step(c, .42) * step(.18, q.y) * step(q.y, .82);
  float lines = step(.5, c) * step(c, .92) * step(.5, fract(q.y * 6.)) * step(.1, q.y) * step(q.y, .9);
  return max(pic * .62, lines * .45); }`;
// a band of paper along pts, facing the viewer, its print running along it
export function web(u, pts, width = 0.05) {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'), n = 160, pos = [], uv = [], idx = [], len = c.getLength();
  for (let i = 0; i <= n; i++) {
    const p = c.getPointAt(i / n), t = c.getTangentAt(i / n);
    for (const s of [-1, 1]) { pos.push((p.x - t.y * s * width / 2) * u, (p.y + t.x * s * width / 2) * u, i * 0.00004 * u); uv.push(i / n * len / 0.11, (s + 1) / 2); }
    if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; ${PRINT} void main(){ vec3 c = vec3(.93, .91, .86) * (1. - print(vec2(q.x - ph, q.y))); c *= .82 + .18 * sin(q.y * 3.1416); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = 'paper-web'; m.userData.set = (p) => { U.ph.value = p; };
  return m;
}

// a front page: masthead band, a big picture (hill and sun), columns of grey lines; middle at the origin, faces +z
export function paperList(w, h, rows = 4, d = 0.006) {
  const L = [[flat(w, h, d, 0, 0, 0), 0xf4f0e4], [flat(w * 0.86, h * 0.11, 0.003, 0, h * 0.37, d / 2), 0x26262c],
    [flat(w * 0.86, h * 0.36, 0.003, 0, h * 0.08, d / 2), 0x7c8894], [low(h * 0.06, w * 0.22, h * 0.16, d / 2 + 0.001, 1, 1, 0.15), 0xe8e4d8],
    [low(h * 0.17, -w * 0.14, -h * 0.09, d / 2 + 0.001, 1.6, 0.8, 0.08), 0x3c4650]];
  for (let c = 0; c < 3; c++) for (let r = 0; r < rows; r++) L.push([flat(w * 0.25, h * 0.028 * (rows < 4 ? 2 : 1), 0.003, (c - 1) * w * 0.3, -h * (0.17 + r * 0.34 / rows), d / 2), 0x80807c]);
  return L;
}
export const page = (u, w, h, name = 'newspaper', rows = 4) => still(u, paperList(w, h, rows), name, { glow: 0.4 });
// n of one still, as a single draw call: set(i, position, rz, scale, rx) then commit()
export function copiesOf(mesh, n) {
  const m = new THREE.InstancedMesh(mesh.geometry, mesh.material, n), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3();
  m.name = mesh.name; m.frustumCulled = false;
  m.set = (i, p, rz = 0, k = 1) => m.setMatrixAt(i, M.compose(p, q.setFromEuler(e.set(0, 0, rz)), s.setScalar(Math.max(1e-4, k))));
  m.commit = () => { m.instanceMatrix.needsUpdate = true; };
  return m;
}

export function bundle(u) {
  const L = [];
  for (let i = 0; i < 5; i++) L.push([box(0.11 - (i % 2) * 0.006, 0.014, 0.07, (i % 2) * 0.004, i * 0.016, 0, 0.004), 0xeeeade]);
  L.push([box(0.012, 0.082, 0.075, 0, 0.032, 0, 0.003), 0xa87838], [box(0.114, 0.012, 0.074, 0, 0.032, 0, 0.003), 0xa87838], [low(0.01, 0, 0.076, 0), 0xa87838]);
  return still(u, L, 'bundle', { glow: 0.35 });
}

export function desks(u, xs, y, z) {
  const one = () => [[box(0.17, 0.018, 0.09, 0, 0.14, 0, 0.005), 0x6a3e22], [box(0.16, 0.12, 0.012, 0, 0.075, 0.035), 0x54301c], [box(0.012, 0.13, 0.08, -0.075, 0.065, 0), 0x54301c], [box(0.012, 0.13, 0.08, 0.075, 0.065, 0), 0x54301c],
    [G.cyl(0.004, 0.004, 0.07, -0.055, 0.183, 0), 0xd8b050], [G.cyl(0.018, 0.038, 0.032, -0.055, 0.225, 0), 0x2a8a58], [low(0.012, -0.055, 0.212, 0), 0xfff0b0],
    [box(0.046, 0.022, 0.034, 0.045, 0.16, 0.012, 0.008), 0x14141a], [tube([[0.022, 0.178, 0.012], [0.032, 0.19, 0.012], [0.058, 0.19, 0.012], [0.068, 0.178, 0.012]], 0.007, 10), 0x14141a],
    [box(0.04, 0.026, 0.045, -0.005, 0.162, 0, 0.003), 0xeeeade]];
  return still(u, xs.flatMap((x) => one().map(([g, c]) => [g.translate(x, y, z), c])), 'desks', { glow: 0.3 });
}
// a wet print on a line: white border, a little landscape
export const photo = (u) => still(u, [[box(0.066, 0.08, 0.004, 0, -0.046, 0, 0.001), 0xf4f0e4], [box(0.054, 0.056, 0.003, 0, -0.04, 0.003, 0.001), 0x56606c], [low(0.02, -0.006, -0.062, 0.004, 1.3, 0.8, 0.1), 0x2a323c], [low(0.008, 0.012, -0.026, 0.004, 1, 1, 0.2), 0xd8d8d0], [box(0.01, 0.016, 0.01, 0, -0.004, 0.002, 0.002), 0xc87838]], 'photo', { glow: 0.3 });

export function van(u) {
  const g = new THREE.Group(); g.name = 'van';
  const red = 0xa82c28;
  g.add(still(u, [[box(0.15, 0.09, 0.11, -0.03, 0.085, 0, 0.014), red], [box(0.014, 0.075, 0.1, -0.1, 0.092, 0.004, 0.004), 0x3a1614],
    [box(0.09, 0.075, 0.11, 0.075, 0.078, 0, 0.03), red], [box(0.05, 0.038, 0.114, 0.082, 0.098, 0, 0.012), 0xbfe0ee], [box(0.24, 0.02, 0.114, -0.003, 0.043, 0, 0.008), 0x20181c],
    [low(0.012, 0.121, 0.062, 0.04), 0xfff2b0], [low(0.009, -0.108, 0.058, 0.045), 0xff5040], [box(0.1, 0.01, 0.114, -0.03, 0.09, 0.001, 0.003), 0xe8dcc0]], 'van-body', { glow: 0.35, roughness: 0.35 }));
  const wheels = [-0.07, 0.072].map((x) => { const w = still(u, [[disc(0.033, 0.13, 0, 0, 0, 24), 0x0e0e12], [disc(0.015, 0.136, 0, 0, 0, 16), 0xb8bcc8], [box(0.026, 0.006, 0.14, 0, 0, 0, 0.002), 0x5a606c]], 'van-wheel', { glow: 0.3 }); w.position.set(x * u, 0.033 * u, 0); g.add(w); return w; });
  g.userData.wheels = wheels;
  return g;
}
