// はい: the ship's deck things. Sea and sail move in their shaders (uniform = loop phase).
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { G } from '../pieces/shape-kit.js';
import { still, ball, lathe, tube, sheet } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';

// moving vertices: `code` changes `transformed`, with T = loop phase in radians
function moving(material, u, code, key) {
  const U = { uPh: { value: 0 }, uK: { value: 1 / u }, uS: { value: u } };
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uPh, uK, uS;').replace('#include <begin_vertex>', `#include <begin_vertex>\n{ vec3 p = position * uK; float T = uPh * 6.2831853; ${code} }`);
  };
  material.customProgramCacheKey = () => key; return (phase) => { U.uPh.value = phase; };
}
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.18, roughness: 0.7, ...o });

export function sea(u) {
  const g = new THREE.Group(); g.name = 'sea';
  const geos = [[0x1e6f9e, 0.42, 0, 0], [0x3390b8, 0.29, 0.03, 2.1], [0x55aecb, 0.16, 0.06, 4]].map(([c, h, z, off]) => {
    const geo = sheet(90, 2, (a, b) => [(a - 0.5) * 1.16 * u, (-0.02 + b * (h + 0.02)) * u, z * u]), col = new THREE.Color(c), n = geo.attributes.position.count;
    geo.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [col.r, col.g, col.b]).flat(), 3));
    geo.setAttribute('wave', new THREE.Float32BufferAttribute(Array.from({ length: n }, (_, i) => [b2(i), off]).flat(), 2));
    return geo;
  });
  function b2(i) { return (i % 3) / 2; }
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x1c5a78, emissiveIntensity: 0.3, side: THREE.DoubleSide });
  const set = moving(m, u, 'transformed.y += uS * wave.x * (.022 * sin(p.x * 21. + T * 2. + wave.y) + .012 * sin(p.x * 47. - T * 3. + wave.y));', 'sea');
  const compile = m.onBeforeCompile;
  m.onBeforeCompile = (s) => { compile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 wave;'); };
  const mesh = new THREE.Mesh(mergeGeometries(geos), m); mesh.name = 'waves'; g.add(mesh);
  g.set = set;
  return g;
}
export function rail(u, w) {
  const wood = mat.wood(u, 0x8a5a34), geos = [rbox(w, 0.04, 0.05, 0.012).translate(0, 0.3, 0), rbox(w, 0.02, 0.025, 0.006).translate(0, 0.09, 0)];
  const n = 9;
  for (let i = 0; i < n; i++) geos.push(G.lathe([[0.012, 0], [0.012, 0.04], [0.022, 0.09], [0.012, 0.2], [0.016, 0.28]], -w / 2 + 0.03 + (i * (w - 0.06)) / (n - 1), 0, 0));
  return solid(u, wood, 'rail', ...geos);
}
export function mast(u) {
  const g = new THREE.Group(); g.name = 'mast';
  g.add(solid(u, mat.wood(u, 0x9a6a3c, { along: 'y' }), 'pole', G.cyl(0.022, 0.03, 1.22, 0, 0.61, 0, 0, 0, 0, 16), G.cyl(0.014, 0.014, 0.86, 0, 1.17, 0.02, 0, 0, Math.PI / 2, 12), ball(0.028, 0, 1.23, 0),
    tube([[0.0, 1.2, 0], [0.2, 0.7, 0], [0.42, 0.3, -0.02]], 0.004), tube([[0, 1.2, 0], [-0.22, 0.7, 0], [-0.46, 0.3, -0.02]], 0.004)));
  const sail = sheet(30, 20, (a, b) => { const x = (a - 0.5) * 0.8 * (1 - 0.06 * (1 - b)); return [x * u, (0.89 + b * 0.27 + 0.05 * Math.sin(a * Math.PI) * (1 - b)) * u, 0.035 * u]; });
  const m = std(0xf3ead2, { side: THREE.DoubleSide, emissiveIntensity: 0.3 });
  const set = moving(m, u, 'float belly = sin(clamp((p.x + .4) / .8, 0., 1.) * 3.14159) * sin(clamp((1.17 - p.y) / .3, 0., 1.) * 1.9); transformed.z += uS * belly * (.09 + .018 * sin(T * 3. + p.x * 9.));', 'sail');
  const s = new THREE.Mesh(sail, m); s.name = 'sail'; g.add(s);
  const flag = sheet(20, 4, (a, b) => [(0.02 + a * 0.2) * u, (1.25 + (b - 0.5) * 0.08 * (1 - a * 0.8)) * u, 0]);
  const fm = std(0xd93a30, { side: THREE.DoubleSide });
  const fset = moving(fm, u, 'transformed.z += uS * .03 * sin(p.x * 30. - T * 8.) * p.x * 5.; transformed.y += uS * .012 * sin(p.x * 22. - T * 8.) * p.x * 5.;', 'pennant');
  const f = new THREE.Mesh(flag, fm); f.name = 'pennant'; g.add(f);
  
  g.set = (ph) => { set(ph); fset(ph); };
  return g;
}
export function barrel(u) {
  const g = new THREE.Group(); g.name = 'barrel';
  g.add(solid(u, mat.wood(u, 0xa8692f, { along: 'y' }), 'staves', G.lathe([[0.001, 0], [0.09, 0], [0.108, 0.07], [0.118, 0.17], [0.108, 0.27], [0.092, 0.335], [0.08, 0.34], [0.078, 0.322], [0.001, 0.322]], 0, 0, 0)));
  g.add(solid(u, mat.metal(0x4a4a50), 'hoops', ...[[0.098, 0.035], [0.116, 0.11], [0.116, 0.23], [0.098, 0.308]].map(([r, y]) => new THREE.TorusGeometry(r, 0.007, 8, 40).rotateX(Math.PI / 2).translate(0, y, 0))));
  return g;
}
export function capCaptain(u, t) {
  const R = t.dims.headR / u, y = t.dims.headY / u + R * 0.62;
  const m = still(u, [[G.lathe([[0.001, 0.075], [R * 0.92, 0.07], [R * 1.08, 0.055], [R * 0.9, 0.035], [R * 0.86, 0]], 0, y, 0), 0xf6f3ec], [new THREE.CylinderGeometry(R * 0.87, R * 0.88, 0.03, 36, 1, true).translate(0, y + 0.012, 0), 0x14203f],
    [new THREE.CylinderGeometry(R * 1.02, R * 1.14, 0.012, 24, 1, false, -0.95, 1.9).rotateX(0.16).translate(0, y - 0.006, 0.012), 0x15131a], [ball(0.018, 0, y + 0.024, R * 0.9, 1, 1.1, 0.5), 0xe8b840]], 'cap-captain');
  m.rotation.x = -0.08; return m;
}
export function capSailor(u, t) {
  const R = t.dims.headR / u, y = t.dims.headY / u + R * 0.82;
  return still(u, [[G.lathe([[0.001, 0.05], [R * 0.55, 0.045], [R * 0.72, 0.025], [R * 0.66, 0]], 0, y, -0.008), 0xfbfaf4], [new THREE.TorusGeometry(R * 0.67, 0.011, 8, 40).rotateX(Math.PI / 2).translate(0, y + 0.004, -0.008), 0x1d3a72], [ball(0.018, 0, y + 0.058, -0.008), 0xd93a30]], 'cap-sailor');
}
export function beard(u, t) {
  const R = t.dims.headR / u, y = t.dims.headY / u, list = [];
  for (let i = 0; i <= 14; i++) {
    const a = -1.45 + (2.9 * i) / 14, s = Math.sin(a), c = Math.cos(a), r = 0.026 + 0.012 * c;
    list.push([ball(r, s * R * 0.84, y - R * 0.5 - 0.055 * c * c, c * R * 0.7), 0xd9d6d0]);
  }
  list.push([ball(0.03, 0, y - R * 0.86, R * 0.55, 1.5, 1, 1), 0xd9d6d0]);
  return still(u, list, 'beard');
}
// the roll on its board: three rows, each gets a green tick (k 0..1)
export function board(u) {
  const g = new THREE.Group(); g.name = 'roll';
  const list = [[rbox(0.14, 0.18, 0.016, 0.01), 0x8a5a2e], [rbox(0.118, 0.152, 0.006, 0.003).translate(0, -0.006, 0.01), 0xf8f2de], [rbox(0.05, 0.022, 0.016, 0.006).translate(0, 0.083, 0.01), 0x9aa0a8]];
  for (let i = 0; i < 3; i++) list.push([rbox(0.062, 0.009, 0.004, 0.002).translate(-0.018, 0.038 - i * 0.044, 0.015), 0x6a625c]);
  g.add(still(u, list, 'board'));
  const ticks = many([[G.sphere(0.016 * u, 0, 0, 0, 1, 1, 0.4), 0x1f9a4a]], 3, 0.6); ticks.name = 'ticks'; g.add(ticks);
  return { group: g, set(ks) { ks.forEach((k, i) => ticks.set(i, 0.037 * u, (0.038 - i * 0.044) * u, 0.016 * u, k, 0)); ticks.commit(); } };
}
