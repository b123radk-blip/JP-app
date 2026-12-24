// Props of 通う: the bay (a stage model), sky, mountains, the school shore and the house island, jetties, the old ferry.
import * as THREE from 'three';
import { still, pillow, tube, ball, ring, lathe, sheet, lerp } from './toy-people-kit.js';
import { rbox, solid } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

export const yW = (z) => 0.02 + (0.3 - z) * 0.36;                 // the water leans toward the viewer
const X0 = 0.16, X1 = 1.5, Z0 = -0.4, Z1 = 0.31;
const VERT = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const shader = (geo, name, U, frag, order) => {
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, transparent: true, depthWrite: order > -3, side: THREE.DoubleSide,
    fragmentShader: `varying vec2 q; const float T = 6.2831853; ${frag}` }));
  m.name = name; m.renderOrder = order;
  return m;
};
// water: q = (x, z) across the bay; a worn pale path between the two jetties (path: how worn), a wake behind the boat
export function water(u, zPath) {
  const g = sheet(48, 30, (s, t) => {
    const x = lerp(X0, X1, s), end = Math.abs(s - 0.5) * 2, round = Math.sqrt(Math.max(0, 1 - end ** 6));
    const z = lerp(-0.06, lerp(Z0, Z1, t), 0.45 + 0.55 * round);
    return [x * u, yW(z) * u, z * u];
  });
  const uv = [], p = g.attributes.position;
  for (let i = 0; i < p.count; i++) uv.push(p.getX(i) / u, p.getZ(i) / u);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const U = { col: { value: new THREE.Color() }, hi: { value: new THREE.Color() }, ph: { value: 0 }, path: { value: 0 }, bx: { value: 1 }, dir: { value: -1 }, wk: { value: 0 } };
  const m = shader(g, 'water', U, `uniform vec3 col, hi; uniform float ph, path, bx, dir, wk;
    void main(){ vec2 p = q;
      float w = sin(p.y * 150. + sin(p.x * 23. + ph * T * 3.) * 1.7) * sin(p.x * 37. - ph * T * 4. + p.y * 40.);
      vec3 c = mix(col, hi, .18 * smoothstep(.2, 1., w) + .3 * smoothstep(-.05, -.38, p.y));
      float dz = p.y - ${zPath.toFixed(3)} - .006 * sin(p.x * 21.);
      float in_ = smoothstep(.27, .34, p.x) * smoothstep(1.37, 1.3, p.x);
      float line = (exp(-pow((abs(dz) - .095) / .018, 2.)) + .4 * exp(-pow(dz / .07, 2.))) * in_;
      c = mix(c, vec3(.93, .98, 1.), line * path);
      float behind = (bx - p.x) * dir - .12;
      float spread = .06 + max(behind, 0.) * .3;
      float wake = smoothstep(0., .03, behind) * exp(-behind * 6.) * (exp(-pow((abs(dz) - spread) / .022, 2.)) + .7 * exp(-pow(dz / .06, 2.)) * (.6 + .4 * sin(behind * 130. - ph * T * 12.)));
      c = mix(c, vec3(1.), clamp(wake * wk, 0., .9));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }`, -1);
  return { mesh: m, U };
}
export function rim(u) {                                          // the model's wooden base under the front of the water
  const list = [], pts = [];
  for (let i = 0; i <= 30; i++) {
    const s = i / 30, end = Math.abs(s - 0.5) * 2, round = Math.sqrt(Math.max(0, 1 - end ** 6)), z = lerp(-0.06, Z1, 0.45 + 0.55 * round);
    pts.push([lerp(X0, X1, s), yW(z) - 0.012, z]);
  }
  list.push([tube(pts, 0.017, 80), 0x8a5a34]);
  return still(u, list, 'rim', { glow: 0.2 });
}
export function skyPanel(u) {
  const U = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const m = shader(new THREE.PlaneGeometry(1.5 * u, 0.9 * u), 'sky', U, `uniform vec3 top, low;
    void main(){ vec3 c = mix(low, top, smoothstep(.05, .8, q.y));
      float a = 1. - smoothstep(.72, 1., length((q - vec2(.5, .28)) * vec2(2., 1.45)));
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }`, -6);
  return { mesh: m, U };
}
const peak = (x, h, w, z) => lathe([[w, 0], [w * 0.74, h * 0.25], [w * 0.42, h * 0.62], [w * 0.16, h * 0.9], [0.001, h]], 0.35, 30).translate(x, 0.2, z);
export const mountains = (u, material) => solid(u, material, 'mountains', peak(0.56, 0.3, 0.25, -0.02), peak(0.86, 0.4, 0.3, -0.05), peak(1.16, 0.27, 0.24, 0));
const cap = (x, h, w, z) => lathe([[w * 0.435, h * 0.615], [w * 0.29, h * 0.74], [w * 0.17, h * 0.91], [0.001, h * 1.015]], 0.37, 30).translate(x, 0.2, z);
export const snowCaps = (u, material) => solid(u, material, 'snow-caps', cap(0.56, 0.3, 0.25, -0.02), cap(0.86, 0.4, 0.3, -0.05), cap(1.16, 0.27, 0.24, 0));

export const land = (u) => still(u, [
  [ball(1, 0.33, yW(-0.2) - 0.015, -0.2, 0.185, 0.055, 0.14, 32), 0x8c9a58], [ball(1, 0.33, yW(-0.2) - 0.03, -0.195, 0.2, 0.052, 0.155, 32), 0xc8b488],
  [ball(1, 1.32, yW(-0.2) - 0.015, -0.2, 0.17, 0.055, 0.13, 32), 0x8c9a58], [ball(1, 1.32, yW(-0.2) - 0.03, -0.195, 0.185, 0.052, 0.145, 32), 0xc8b488],
], 'land', { glow: 0.25 });
export const trees = (u, material) => {
  const geos = [];
  for (const [x, y, z, r] of [[0.21, 0.2, -0.2, 0.05], [0.5, 0.19, -0.23, 0.042], [1.21, 0.2, -0.23, 0.046], [1.45, 0.19, -0.18, 0.04]]) {
    for (const [dx, dy, k] of [[0, 0.035, 1], [-0.7, 0, 0.75], [0.7, 0.005, 0.72], [0.1, 0.85, 0.66]]) geos.push(ball(r * k, x + dx * r, y + dy * r + 0.01, z, 1, 0.95, 0.9, 14));
    geos.push(G.cyl(0.008, 0.012, 0.07, x, y - 0.035, z, 0, 0, 0, 8));
  }
  return solid(u, material, 'trees', ...geos);
};
const roof = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.lineTo(-w / 2, 0); return G.slab(s, d, 0.006).translate(0, 0, -d / 2); };
export function school(u) {
  const wood = 0x9a6438, dark = 0x5c3a26, tile = 0x7a3430, W = 0xf4ecd8;
  const list = [[rbox(0.27, 0.13, 0.09, 0.006).translate(0, 0.065, 0), wood], [roof(0.3, 0.06, 0.11).translate(0, 0.128, 0), tile],
    [rbox(0.085, 0.17, 0.085, 0.006).translate(0, 0.185, 0.012), 0xaa7444], [roof(0.11, 0.065, 0.1).translate(0, 0.268, 0.012), tile],
    [ball(0.006, 0, 0.345, 0.012), 0xd8b050], [rbox(0.038, 0.06, 0.008, 0.002).translate(0, 0.03, 0.047), dark],
    [G.cyl(0.031, 0.031, 0.008, 0, 0.226, 0.058, Math.PI / 2), W], [new THREE.TorusGeometry(0.031, 0.004, 8, 28).translate(0, 0.226, 0.062), dark],
    [rbox(0.004, 0.022, 0.003, 0.001).translate(0, 0.235, 0.064), 0x20181a], [rbox(0.018, 0.004, 0.003, 0.001).translate(0.007, 0.226, 0.064), 0x20181a],
    [rbox(0.28, 0.012, 0.11, 0.003).translate(0, 0.006, 0), dark]];
  for (let i = -6; i <= 6; i++) list.push([rbox(0.003, 0.12, 0.003, 0.001).translate(i * 0.02, 0.065, 0.046), 0x85542e]);
  return still(u, list, 'school', { glow: 0.28 });
}
export function house(u) {
  const list = [[rbox(0.17, 0.11, 0.09, 0.006).translate(0, 0.055, 0), 0xf0e2c4], [roof(0.215, 0.075, 0.115).translate(0, 0.108, 0), 0x3f5c74],
    [rbox(0.024, 0.06, 0.024, 0.003).translate(0.05, 0.16, 0), 0x8a4a3a], [rbox(0.036, 0.065, 0.008, 0.002).translate(-0.04, 0.033, 0.047), 0x6a4028]];
  return still(u, list, 'house', { glow: 0.28 });
}
export function windows(u, material) {
  const geos = [];
  for (const x of [-0.1, -0.055, 0.055, 0.1]) geos.push(rbox(0.028, 0.04, 0.006, 0.002).translate(0.33 + x, yW(-0.17) + 0.028 + 0.075, -0.17 + 0.048));
  geos.push(rbox(0.042, 0.038, 0.006, 0.002).translate(1.32 + 0.035, yW(-0.17) + 0.025 + 0.062, -0.17 + 0.048));
  return solid(u, material, 'windows', ...geos);
}
export function jetties(u, z) {
  const list = [];
  for (const [a, b] of [[0.19, 0.34], [1.31, 1.45]]) {
    const y = yW(z) + 0.04;
    for (let x = a; x < b; x += 0.03) list.push([rbox(0.027, 0.012, 0.09, 0.003).translate(x + 0.014, y, z - 0.07), 0xb08454]);
    for (const x of [a + 0.01, b - 0.01]) for (const dz of [-0.03, -0.11]) list.push([G.cyl(0.009, 0.009, 0.075, x, y - 0.022, z + dz, 0, 0, 0, 10), 0x6a4a30], [ball(0.012, x, y + 0.02, z + dz, 1, 0.7, 1), 0x6a4a30]);
  }
  return still(u, list, 'jetties', { glow: 0.25 });
}
// the ferry, bow toward +x, waterline at y = 0: blue hull, white boards, an open deck with a rail
export function ferry(u) {
  const hull = (w, h, y, c, len) => {
    const s = new THREE.Shape(), a = len / 2;
    s.moveTo(-a, -w / 2); s.lineTo(a * 0.35, -w / 2); s.quadraticCurveTo(a * 0.85, -w * 0.4, a, 0); s.quadraticCurveTo(a * 0.85, w * 0.4, a * 0.35, w / 2);
    s.lineTo(-a, w / 2); s.quadraticCurveTo(-a * 1.1, 0, -a, -w / 2);
    return [G.slab(s, h, 0.008).rotateX(-Math.PI / 2).translate(0, y, 0), c];
  };
  const list = [hull(0.13, 0.045, -0.008, 0x23588c, 0.39), hull(0.15, 0.016, 0.038, 0xf6f2e8, 0.42), hull(0.145, 0.006, 0.058, 0x23588c, 0.415), hull(0.132, 0.008, 0.063, 0xb8844c, 0.39)];
  for (const s of [-1, 1]) {
    for (const x of [-0.19, -0.13, -0.07, -0.01, 0.05, 0.11]) list.push([G.cyl(0.004, 0.004, 0.05, x, 0.095, s * 0.067, 0, 0, 0, 8), 0xf6f2e8]);
    list.push([tube([[-0.19, 0.12, s * 0.067], [-0.04, 0.12, s * 0.067], [0.11, 0.12, s * 0.067], [0.165, 0.12, s * 0.035], [0.19, 0.12, 0]], 0.0055, 30), 0xf6f2e8]);
    list.push([new THREE.TorusGeometry(0.022, 0.008, 8, 24).translate(-0.09, 0.025, s * 0.083), 0xd84a3a]);
  }
  list.push([G.cyl(0.004, 0.004, 0.17, -0.185, 0.155, 0, 0, 0, 0, 8), 0x40302a], [ball(0.008, -0.185, 0.245, 0), 0xd8b050]);
  list.push([G.cyl(0.007, 0.007, 0.07, -0.055, 0.105, 0, 0, 0, 0, 8), 0x6a4028], [new THREE.TorusGeometry(0.033, 0.005, 8, 28).rotateY(Math.PI / 2).translate(-0.055, 0.152, 0), 0x6a4028]);
  for (let i = 0; i < 4; i++) list.push([G.cyl(0.003, 0.003, 0.08, -0.055, 0.152, 0, i * Math.PI / 4, 0, 0, 6), 0x6a4028]);
  return still(u, list, 'ferry', { glow: 0.3 });
}
export const lantern = (u, material) => solid(u, material, 'lantern', ball(0.022, -0.185, 0.21, 0.0, 1, 1.25, 1));
export const hat = (u, A) => still(u, [[lathe([[A.R * 1.5, -0.004], [A.R * 1.45, 0.008], [A.R * 1.02, 0.018], [A.R * 0.94, 0.072], [A.R * 0.6, 0.1], [0.001, 0.108]], 1, 36), 0xf6c62c],
  [ring(A.R * 0.985, 0.008, 0, 0.028, 0), 0x8a5a20]], 'hat', { glow: 0.35 });
export const scarf = (u) => still(u, [[ring(0.056, 0.024, 0, 0, 0), 0xd8302c], [pillow(0.045, 0.12, 0.022, 0.5).translate(0.035, -0.055, 0.075), 0xd8302c]], 'scarf', { glow: 0.4 });
export const clouds = (u, material) => {
  const geos = [];
  for (const [x, y, r] of [[0, 0, 0.075], [-0.085, -0.02, 0.05], [0.085, -0.02, 0.055], [0.015, 0.075, 0.062], [-0.04, 0.045, 0.048], [0.03, 0.13, 0.038], [0.15, -0.035, 0.035]])
    geos.push(ball(r, x, y, 0, 1, 1, 0.35, 20));
  return solid(u, material, 'clouds', ...geos);
};
