// Props for q-mouse-banquet: mouse parts (instanced), nine dishes, the plank table, candles, the armchair. Unit space x u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, ring, tube, lathe } from './toy-people-kit.js';
import { solid, rbox, mat } from './scene-kit.js';

const FUR = 0xa8917e, BELLY = 0xe8d8c4, PINK = 0xf09a9a;
const S = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 14, b = 10) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
const L2 = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
export function mouseParts(u) {
  const body = still(u, [[L2([[0, 0.004], [0.045, 0.01], [0.058, 0.045], [0.05, 0.095], [0.032, 0.132], [0, 0.145]]).scale(1, 1, 0.92), FUR], [S(0.042, 0, 0.062, 0.024, 0.9, 1.3, 0.8), BELLY],
    [S(0.019, -0.028, 0.01, 0.048, 1, 0.55, 1.6, 8, 6), PINK], [S(0.019, 0.028, 0.01, 0.048, 1, 0.55, 1.6, 8, 6), PINK], [tube([[0, 0.02, -0.04], [0.05, 0.008, -0.075], [0.1, 0.01, -0.04], [0.115, 0.03, 0.01]], 0.0065), PINK]], 'mouse-body', { glow: 0.16 });
  const head = [[S(0.052, 0, 0.036, 0, 1, 0.98, 0.95, 20, 14), FUR], [S(0.033, 0, 0.022, 0.042, 0.95, 0.85, 1.25), BELLY], [S(0.0105, 0, 0.031, 0.083, 1, 1, 1, 10, 8), 0xe86a7a]];
  for (const s of [-1, 1]) head.push([S(0.0095, s * 0.022, 0.05, 0.044, 1, 1.1, 1, 10, 8), 0x0c0806], [S(0.0028, s * 0.019, 0.054, 0.052, 1, 1, 1, 6, 4), 0xffffff],
    [S(0.036, s * 0.047, 0.088, -0.006, 1, 1, 0.22, 18, 12).rotateY(s * 0.25), FUR], [S(0.025, s * 0.047, 0.087, 0.0, 1, 1, 0.22).rotateY(s * 0.25), PINK],
    ...[0.012, -0.004, -0.02].map((d) => [tube([[s * 0.015, 0.022, 0.07], [s * 0.05, 0.024 + d * 0.5, 0.072], [s * 0.085, 0.02 + d, 0.06]], 0.0011), 0xfff4e4]));
  const arm = still(u, [[tube([[0, 0, 0], [0, -0.028, 0.004], [0, -0.052, 0.012]], 0.0125), FUR], [S(0.014, 0, -0.058, 0.015, 1, 1, 1.1, 8, 6), PINK]], 'mouse-arm', { glow: 0.16 });
  const apron = still(u, [[new THREE.CylinderGeometry(0.052, 0.064, 0.072, 20, 1, true, -1.25, 2.5).translate(0, 0.05, 0.002), 0xfffaf0], [ring(0.052, 0.005, 0, 0.087, 0), 0xe8e0d4], [G.sphere(0.008, 0, 0.087, 0.053), 0xc03a34]], 'apron', { glow: 0.3 });
  apron.material.side = THREE.DoubleSide;
  return { body, head: still(u, head, 'mouse-head', { glow: 0.18 }), arm, apron };
}
export function hostThings(u) {                                  // bow tie and white moustache, in the head's frame
  const w = [];
  for (const s of [-1, 1]) w.push([tube([[0, 0.016, 0.082], [s * 0.026, 0.014, 0.084], [s * 0.052, -0.006, 0.07]], 0.0075), 0xfffef6], [tube([[s * 0.012, 0.068, 0.047], [s * 0.034, 0.066, 0.042]], 0.005), 0xfffef6],
    [G.sphere(0.018, s * 0.022, -0.012, 0.05, 1.2, 0.85, 0.5), 0xc4202a]);
  w.push([G.sphere(0.009, 0, -0.012, 0.056), 0x8a1018]);
  return still(u, w, 'bow-and-moustache', { glow: 0.3 });
}
export function hazelCup(u) {
  return still(u, [[lathe([[0, 0], [0.018, 0.006], [0.03, 0.026], [0.033, 0.046], [0.028, 0.046], [0.022, 0.03], [0, 0.02]]), 0xc07c34], [ring(0.031, 0.0045, 0, 0.046, 0), 0xf0c878], [G.cyl(0.026, 0.026, 0.004, 0, 0.041, 0), 0x9a1830]], 'hazelnut-cup', { glow: 0.4 });
}
export function dishes(u) {
  const D = [], add = (name, list, g = 0.3) => D.push(still(u, list, name, { glow: g }));
  { const a0 = 0.55, len = Math.PI * 2 - 0.9, face = (a) => new THREE.PlaneGeometry(0.125, 0.11).translate(0.0625, 0.055, 0).rotateY(a - Math.PI / 2);   // 0 cheese wheel, a wedge cut out
    add('cheese', [[new THREE.CylinderGeometry(0.128, 0.128, 0.11, 40, 1, true, a0, len).translate(0, 0.055, 0), 0xf0a018], [new THREE.CircleGeometry(0.128, 40, a0 - Math.PI / 2, len).rotateX(-Math.PI / 2).translate(0, 0.11, 0), 0xffc838],
      [face(a0), 0xffdc6a], [face(a0 + len), 0xffd050], ...[[0.05, 0.075, 0.6], [0.09, 0.035, 0.55], [0.1, 0.085, 0.45]].map(([r, y, o]) => [S(0.014, Math.sin(a0 + o * 0) * r, y, Math.cos(a0) * r, 0.4, 1, 1), 0xd09018]),
      [ring(0.128, 0.008, 0, 0.11, 0), 0xe08810]], 0.3); }
  add('chestnut', [[lathe([[0, 0], [0.05, 0.002], [0.095, 0.02], [0.098, 0.026], [0.08, 0.022], [0, 0.014]]), 0xeef2ff], [ring(0.092, 0.004, 0, 0.022, 0), 0x3a5ac0],
    [lathe([[0, 0.016], [0.045, 0.02], [0.074, 0.048], [0.068, 0.08], [0.04, 0.104], [0.012, 0.118], [0, 0.128]]).scale(1, 1, 0.85), 0x7a3410], [S(0.055, 0, 0.038, 0, 1.15, 0.45, 1), 0xd8a868]], 0.28);
  { const btn = [[G.cyl(0.092, 0.095, 0.018, 0, 0.009, 0), 0xd4dae4], [ring(0.082, 0.008, 0, 0.018, 0), 0xf4f8ff]], berry = [[0, 0.02], [0.028, 0.03], [0.058, 0.062], [0.072, 0.1], [0.064, 0.13], [0.035, 0.145], [0, 0.14]];
    const seed = []; for (let i = 0; i < 34; i++) { const y = 0.042 + 0.09 * ((i * 0.5698) % 1), a = ((i * 0.7549) % 1) * 6.283, r = y < 0.1 ? 0.038 + (y - 0.042) * 0.6 : 0.072; seed.push([S(0.0045, Math.sin(a) * r, y, Math.cos(a) * r, 1, 1.3, 1, 6, 4), 0xffe070]); }
    add('strawberry', [...btn, [L2(berry, 32), 0xe01a1a], ...seed, ...[0, 1, 2, 3, 4, 5].map((i) => [S(0.036, 0.034, 0, 0, 1, 0.16, 0.36).rotateZ(0.2).rotateY(i * 1.047).translate(0, 0.146, 0), 0x3a9a2a]), [tube([[0, 0.14, 0], [0.008, 0.175, 0]], 0.006), 0x3a7a20]], 0.3); }
  { const peas = [[lathe([[0, 0], [0.09, 0.004], [0.1, 0.02], [0.085, 0.016], [0, 0.012]]), 0xf4ece0]];
    [[9, 0.062, 0.04], [6, 0.042, 0.078], [4, 0.024, 0.116], [1, 0, 0.154]].forEach(([n, r, y], k) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k; peas.push([S(0.026, Math.cos(a) * r, y, Math.sin(a) * r), (i + k) % 2 ? 0x7ac828 : 0x94dc3a]); } });
    add('peas', peas, 0.28); }
  { const pie = [[lathe([[0, 0], [0.085, 0.002], [0.115, 0.06], [0.125, 0.066], [0.11, 0.07], [0, 0.064]]), 0xc8802c], [S(0.105, 0, 0.062, 0, 1, 0.34, 1, 32, 10), 0x9a1420]];
    for (let i = -2; i <= 2; i++) { const x = i * 0.04, w = Math.sqrt(0.0121 - x * x); for (const t of [0, 1]) pie.push([tube([[x, 0.084, -w], [x, 0.104 - i * i * 0.003, 0], [x, 0.084, w]], 0.0085).rotateY(t * Math.PI / 2), 0xf0b858]); }
    for (let i = 0; i < 26; i++) pie.push([S(0.017, Math.cos(i / 26 * 6.283) * 0.117, 0.07, Math.sin(i / 26 * 6.283) * 0.117, 1, 0.8, 1, 8, 6), 0xe0a044]);
    add('pie', pie, 0.25); }
  { const puff = [[lathe([[0, 0], [0.06, 0.003], [0.02, 0.012], [0.016, 0.045], [0.095, 0.056], [0, 0.056]]), 0xd8dee8], [S(0.085, 0, 0.078, 0, 1, 0.4, 1, 28, 12), 0xd89038], [S(0.062, 0, 0.17, 0, 1, 0.66, 1, 28, 14), 0xe8a444]];
    for (let i = 0; i < 7; i++) puff.push([S(0.03, Math.cos(i * 0.9) * 0.042, 0.177 + 0.006 * (i % 3), Math.sin(i * 0.9) * 0.042, 1, 0.75, 1), i % 2 ? 0xe09a3c : 0xf0b050]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; puff.push([lathe([[0, 0], [0.023, 0.006], [0.02, 0.025], [0.008, 0.038], [0.011, 0.045], [0, 0.058]]).translate(Math.cos(a) * 0.065, 0.092, Math.sin(a) * 0.065), 0xfffaea]); }
    puff.push([S(0.045, 0, 0.12, 0, 1, 0.8, 1), 0xfff4d8]);
    add('cream-puff', puff, 0.28); }
  { const ham = [[lathe([[0, 0], [0.09, 0.003], [0.098, 0.018], [0, 0.012]]), 0x4a8ab0]];
    for (const [x, y, z] of [[-0.04, 0.045, 0], [0.04, 0.045, 0], [0, 0.103, -0.01]]) { ham.push([G.cyl(0.036, 0.036, 0.12, x, y, z, Math.PI / 2, 0, 0, 24), 0xe8686e]);
      const sp = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * 14, r = 0.003 + 0.031 * i / 40; sp.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z + 0.061]); } ham.push([tube(sp, 0.0036), 0xfff0e8]); }
    add('ham', ham, 0.28); }
  { const gr = [[tube([[0, 0.12, 0], [0.01, 0.16, 0], [0.035, 0.17, 0]], 0.007), 0x6a5a24], [S(0.045, -0.04, 0.14, 0.01, 1, 0.14, 0.7).rotateZ(0.0), 0x4a9a30]];
    [[7, 0.064, 0.032], [6, 0.052, 0.068], [4, 0.032, 0.102], [1, 0, 0.128]].forEach(([n, r, y], k) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + k * 0.7; gr.push([S(0.033, Math.cos(a) * r, y, Math.sin(a) * r * 0.8), (i + k) % 2 ? 0x6a2a8a : 0x8a3aa8]); } });
    add('grapes', gr, 0.28); }
  { const half = () => new THREE.SphereGeometry(0.082, 28, 14, 0, 6.2832, Math.PI / 2, Math.PI / 2).scale(1, 0.8, 0.85);
    const nut = [[half().translate(0, 0.066, 0), 0xb87a38], [half().rotateX(Math.PI * 0.62).translate(0, 0.105, -0.072), 0xc88a44], [ring(0.082, 0.007, 0, 0.066, 0).scale(1, 1, 0.85), 0xe8b878]];
    for (let i = 0; i < 16; i++) { const a = i * 2.39996, r = 0.06 * Math.sqrt((i + 0.5) / 16); nut.push([S(0.022, Math.cos(a) * r, 0.072 + 0.022 * (1 - r / 0.06), Math.sin(a) * r * 0.8, 1, 1, 1, 10, 8), [0xd81a3a, 0xffb818, 0xe81a50, 0x4a3ac0][i % 4]]); }
    add('walnut-chest', nut, 0.3); }
  return D;                       // cheese, chestnut, strawberry, peas, pie, cream puff, ham, grapes, walnut
}
export function table(u) {
  const g = new THREE.Group(); g.name = 'mouse-table';
  g.add(solid(u, mat.wood(u, 0x8a5a2e), 'plank', rbox(1.04, 0.035, 0.34, 0.01).translate(0, 0.122, 0)));
  const reels = [];
  for (const x of [-0.4, 0.4]) for (const [geo, c] of [[G.cyl(0.075, 0.075, 0.018, x, 0.009, 0.06), 0xc89a60], [G.cyl(0.075, 0.075, 0.018, x, 0.096, 0.06), 0xc89a60], [G.cyl(0.055, 0.055, 0.074, x, 0.052, 0.06), x < 0 ? 0x2a6ab0 : 0x2a8a5a]]) reels.push([geo, c]);
  for (const x of [-0.42, -0.22, 0.04, 0.3]) reels.push([G.cyl(0.035, 0.05, 0.21, x, 0.105, -0.25), 0x8a6a48], [ring(0.035, 0.009, x, 0.21, -0.25), 0xb08a60]);   // the guests' stools
  g.add(still(u, reels, 'cotton-reels', { glow: 0.14 }));
  const cloth = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, side: THREE.DoubleSide });
  cloth.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { float a = step(.5, fract(vAt.x * 11.)), b = step(.5, fract((vAt.z - min(0., vAt.y - .14)) * 11.));
        diffuseColor.rgb = mix(vec3(.82, .76, .66), vec3(.45, .03, .03), (a + b) * .5); }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * .16;');
  };
  cloth.customProgramCacheKey = () => 'mouse-cloth';
  const drape = new THREE.PlaneGeometry(0.94, 0.07, 48, 2), p = drape.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 0.5 - p.getY(i) / 0.07; p.setXYZ(i, x, 0.142 - k * (0.055 + 0.012 * Math.sin(x * 34)), 0.174 + k * 0.012 * Math.sin(x * 55)); }
  drape.computeVertexNormals(); drape.deleteAttribute('uv');
  const top = rbox(0.94, 0.006, 0.346, 0.002).translate(0, 0.142, 0); top.deleteAttribute('uv');
  g.add(solid(u, cloth, 'cloth', top, drape));
  return g;
}
export const CANDLES = [[-0.5, 0.14, 0.13], [0.43, 0.14, -0.15], [0.13, 0.14, -0.14]];
export function candles(u) {
  const parts = [];
  CANDLES.forEach(([x, y, z], i) => { const h = 0.17 + (i === 2 ? 0.1 : 0);
    parts.push([lathe([[0.034, 0], [0.033, 0.008], [0.028, 0.012], [0.024, 0.055], [0.018, 0.064], [0, 0.064]]).translate(x, y, z), 0xb8c0cc], [G.cyl(0.011, 0.011, h, x, y + 0.05 + h / 2, z), [0xff8ab0, 0x70c0ff, 0xffe080][i]],
      [tube([[x, y + 0.05 + h, z], [x, y + 0.072 + h, z]], 0.0025), 0x1a100a]);
    for (let k = 0; k < 4; k++) parts.push([G.torus(0.0113, 0.0025, 6.29, x, y + 0.07 + k * h / 4.5, z, 0).rotateX(0), 0xfff8f0]); });
  return still(u, parts, 'candle-stumps', { glow: 0.3 });
}
export function flameGeo(u) { return lathe([[0, 0], [0.012, 0.008], [0.015, 0.022], [0.009, 0.042], [0, 0.066]]).scale(u, u, u); }
export function armchair(u) {
  const g = new THREE.Group(); g.name = 'armchair';
  const leg = [[0, 0], [0.035, 0.005], [0.045, 0.035], [0.028, 0.07], [0.038, 0.12], [0.05, 0.28], [0.068, 0.48], [0.05, 0.54], [0.075, 0.6], [0.075, 0.7], [0, 0.7]];
  g.add(solid(u, mat.wood(u, 0x4a2412, { along: 'y' }), 'chair-legs', L2(leg, 24).translate(-0.5, 0, -0.3), L2(leg, 24).translate(0.54, 0, -0.3)));
  const fringe = [];
  for (let i = 0; i < 50; i++) { const x = -0.55 + i * 0.0226; fringe.push(G.cyl(0.006, 0.009, 0.075 + 0.012 * Math.sin(i * 2.1), x, 0.645, -0.235, 0, 0, 0, 8)); }
  g.add(solid(u, mat.cloth(u, 0x2c5a48), 'seat', rbox(1.2, 0.24, 0.16, 0.07).translate(0.02, 0.8, -0.3)), solid(u, mat.cloth(u, 0xb8903e), 'fringe', ...fringe, rbox(1.16, 0.022, 0.02, 0.01).translate(0.02, 0.69, -0.225)));
  return g;
}
export function floor(u) {
  return solid(u, mat.wood(u, 0x4a2c18), 'floor', ...[-2, -1, 0, 1].map((i) => rbox(1.22, 0.03, 0.155, 0.005).translate(0, -0.015, i * 0.158 + 0.04)));
}
