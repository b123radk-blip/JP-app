// Props for q-tossed-salad: the olive-wood bowl, the leaves and vegetables (one instanced mesh per kind), table, servers, oil, lemon, mill. Unit space x u.
import * as THREE from 'three';
import { G, merge } from '../pieces/shape-kit.js';
import { still, ball, ring, tube, lathe } from './toy-people-kit.js';
import { solid, rbox, mat } from './scene-kit.js';

const C = (h) => new THREE.Color(h);
function paint(rough = 0.35, lift = 0.26) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `totalEmissiveRadiance = diffuseColor.rgb * ${lift.toFixed(2)};`); };
  m.customProgramCacheKey = () => `salad-${lift}`; return m;
}
// a surface f(a, b) -> [x, y, z, colour], a and b in 0..1
function sheet(na, nb, f) {
  const pos = [], col = [], idx = [];
  for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) { const [x, y, z, c] = f(i / na, j / nb); pos.push(x, y, z); col.push(c.r, c.g, c.b); }
  for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const a = i * (nb + 1) + j, b = a + nb + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const colored = (g, hex) => { const c = C(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
function join(list) {
  const pos = [], col = [], nor = [], idx = []; let base = 0;
  for (const g of list) { const a = g.attributes; pos.push(...a.position.array); col.push(...a.color.array); nor.push(...a.normal.array); const ix = g.index ? g.index.array : [...Array(a.position.count).keys()]; for (const i of ix) idx.push(i + base); base += a.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
function leaf(len, wid, { frill = 0, lobes = 0, cup = 0.02, mid, edge, rib }) {
  const M = C(mid), E = C(edge), R = C(rib);
  return sheet(14, 8, (a, b) => {
    const v = b * 2 - 1, shape = Math.sin(Math.PI * (0.06 + 0.9 * a)) ** 0.7 * (1 - lobes * Math.max(0, Math.sin(a * Math.PI * 7)) * Math.abs(v));
    const wave = frill * Math.sin(a * 24 + v * 4) * Math.abs(v) ** 1.5, c = M.clone().lerp(E, Math.abs(v) ** 1.6);
    if (Math.abs(v) < 0.1 || (Math.abs((a * 7 - Math.abs(v) * 2) % 1) < 0.14 && Math.abs(v) < 0.6)) c.lerp(R, 0.75);
    return [(a - 0.5) * len, cup * v * v + wave + 0.015 * Math.sin(a * Math.PI), v * wid * shape * (1 + wave * 6), c];
  });
}
const disc = (r, h, rings) => {                               // a slice with coloured rings on its faces
  const pos = [[0, 1], ...rings].map(([s]) => s), col = [rings[0][1], ...rings.map((x) => x[1])], N = 28;
  const face = (y) => sheet(pos.length - 1, N, (a, b) => { const i = Math.round(a * (pos.length - 1)), s = i ? rings[i - 1][0] : 0, th = b * Math.PI * 2; return [Math.cos(th) * s * r, y, Math.sin(th) * s * r, C(col[i])]; });
  const rim = sheet(1, N, (a, b) => [Math.cos(b * Math.PI * 2) * r, (a - 0.5) * h, Math.sin(b * Math.PI * 2) * r, C(rings.at(-1)[1])]);
  return join([face(h / 2), face(-h / 2), rim]);
};
const seeds = (list, hex, r, sy, y) => list.map(([x, z]) => colored(new THREE.SphereGeometry(r, 6, 4).scale(1, sy, 1.5).rotateY(-Math.atan2(z, x)).translate(x, y, z), hex));
const around = (n, r, o = 0) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2 + o) * r, Math.sin(i / n * Math.PI * 2 + o) * r]);
export function kinds(u) {
  const G2 = {
    lettuce: leaf(0.21, 0.095, { frill: 0.014, cup: 0.035, mid: 0x86c23a, edge: 0xc4e86a, rib: 0xdff0a8 }),
    rocket: leaf(0.2, 0.045, { lobes: 0.75, cup: 0.012, mid: 0x2e6a22, edge: 0x1f4e1a, rib: 0x8ab860 }),
    radicchio: leaf(0.15, 0.085, { frill: 0.006, cup: 0.045, mid: 0x8a1442, edge: 0x6a0a34, rib: 0xf2e4e8 }),
    tomato: join([colored(new THREE.SphereGeometry(0.052, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), 0xd8200e), disc(0.052, 0.002, [[0.3, 0xf2a070], [0.62, 0xc81808], [0.84, 0xe8543a], [1, 0xc81a0a]]),
      ...seeds([...around(5, 0.028), ...around(5, 0.022, 0.4)], 0xffe088, 0.0045, 0.7, 0.003)]),
    cucumber: join([disc(0.056, 0.018, [[0.35, 0xdcedb0], [0.8, 0xc4e290], [0.88, 0xa8d070], [1, 0x2a6420]]), ...seeds(around(9, 0.026), 0xf4f4cc, 0.0038, 0.5, 0.0095), ...seeds(around(9, 0.026), 0xf4f4cc, 0.0038, 0.5, -0.0095)]),
    carrot: sheet(30, 3, (a, b) => { const c = C(b > 0.2 && b < 0.8 ? 0xff8410 : 0xffa838); return [(a - 0.5) * 0.19 + 0.012 * Math.sin(a * 12), 0.022 * Math.sin(a * 15), (b - 0.5) * 0.044 + 0.022 * Math.sin(a * 8), c]; }),
    radish: disc(0.043, 0.012, [[0.45, 0xfdf8f4], [0.8, 0xfff0ee], [0.86, 0xf2a0b0], [1, 0xc81850]]),
    pepper: sheet(14, 5, (a, b) => { const th = (a - 0.5) * 2.4; return [Math.sin(th) * 0.075, Math.cos(th) * 0.075 - 0.055 + Math.sin(b * Math.PI) * 0.01, (b - 0.5) * 0.038 * (1 - 0.6 * (2 * a - 1) ** 4), C(b === 0 || b === 1 ? 0xfff0a0 : 0xffc80a)]; }),
    olive: join([colored(new THREE.SphereGeometry(0.031, 16, 12).scale(1.3, 1, 1), 0x33182e), colored(new THREE.TorusGeometry(0.009, 0.004, 6, 12).rotateY(Math.PI / 2).translate(0.039, 0, 0), 0x8a5a6a)]),
    cheese: colored(new THREE.IcosahedronGeometry(0.021, 1).scale(1.1, 0.75, 0.9), 0xfffaec),
  };
  const out = {};
  for (const [k, g] of Object.entries(G2)) out[k] = g.scale(u, u, u);
  return { geos: out, leafMat: paint(0.5), wetMat: paint(0.18) };
}
export function bowl(u) {
  const g = lathe([[0, 0], [0.2, 0], [0.3, 0.03], [0.4, 0.11], [0.46, 0.22], [0.452, 0.238], [0.43, 0.232], [0.38, 0.14], [0.29, 0.07], [0.18, 0.045], [0, 0.04]]);
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vAt;
      float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 p = vAt; float w = n3(p * vec3(3., 9., 5.)) * 5. + n3(p * 14.) * 1.6;
        float r = sin(p.y * 75. + p.x * 9. + w * 2.6), dark = smoothstep(.45, .95, r) * .85 + smoothstep(.62, .75, n3(p * vec3(6., 24., 8.))) * .6;
        vec3 col = mix(vec3(.62, .34, .09), vec3(.4, .2, .05), n3(p * 8.));
        diffuseColor.rgb = mix(col, vec3(.075, .03, .008), clamp(dark, 0., 1.)); }`)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = diffuseColor.rgb * .22;');
  };
  m.customProgramCacheKey = () => 'olive-bowl';
  return solid(u, m, 'bowl', g.scale(1, 1, 0.76));
}
export function table(u) {
  return solid(u, mat.wood(u, 0x6e5a44), 'garden-table', ...[-2, -1, 0, 1, 2].map((i) => rbox(1.22, 0.04, 0.118, 0.012).translate(0, -0.02, i * 0.126)), rbox(1.1, 0.04, 0.03, 0.01).translate(0, -0.07, 0.27));
}
export function server(u, fork) {                                  // the scoop at the origin, the handle along +x
  const s = new THREE.Shape(); s.moveTo(0.09, 0.022);
  if (fork) { s.quadraticCurveTo(0, 0.075, -0.09, 0.055); s.lineTo(-0.09, 0.033); s.lineTo(-0.02, 0.022); s.lineTo(-0.095, 0.012); s.lineTo(-0.095, -0.012); s.lineTo(-0.02, -0.022); s.lineTo(-0.09, -0.033); s.lineTo(-0.09, -0.055); s.quadraticCurveTo(0, -0.075, 0.09, -0.022); }
  else { s.quadraticCurveTo(0, 0.085, -0.075, 0.055); s.quadraticCurveTo(-0.11, 0, -0.075, -0.055); s.quadraticCurveTo(0, -0.085, 0.09, -0.022); }
  s.closePath();
  return solid(u, mat.wood(u, 0xc89858), 'server', G.slab(s, 0.012, 0.006).rotateX(-Math.PI / 2), new THREE.CapsuleGeometry(0.017, 0.34, 4, 12).rotateZ(Math.PI / 2).translate(0.24, 0, 0));
}
export function cruet(u) {                                          // the spout's tip at the origin, the neck along +x
  const g = new THREE.Group(); g.name = 'cruet';
  const body = lathe([[0, 0], [0.05, 0.004], [0.062, 0.035], [0.055, 0.1], [0.022, 0.14], [0.016, 0.2], [0.022, 0.215]]).rotateZ(Math.PI / 2).translate(0.215, 0, 0);
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0xffc41a, emissive: 0x8a5a00, roughness: 0.12, transparent: true, opacity: 0.9 }), 'oil-bottle', body));
  return g;
}
export function lemon(u) {                                          // half a lemon, cut face down, middle at the origin
  const half = new THREE.SphereGeometry(0.068, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.15, 1);
  return still(u, [[half, 0xffd814], [ball(0.012, 0, 0.078, 0, 1, 1.2, 1), 0xf0c810], [new THREE.CircleGeometry(0.066, 28).rotateX(Math.PI / 2), 0xfff4b0],
    ...[0, 1, 2, 3].map((i) => [new THREE.BoxGeometry(0.12, 0.002, 0.004).rotateY(i * Math.PI / 4).translate(0, -0.001, 0), 0xf6d840]), [ring(0.064, 0.005, 0, 0, 0), 0xfff8dc]], 'lemon', { glow: 0.3 });
}
export function mill(u) {                                           // the middle of the body at the origin, standing
  return solid(u, mat.wood(u, 0x5a2e18, { along: 'y' }), 'pepper-mill', lathe([[0, -0.11], [0.048, -0.11], [0.05, -0.085], [0.03, -0.02], [0.038, 0.04], [0.046, 0.07], [0.028, 0.085], [0.042, 0.105], [0.035, 0.13], [0.008, 0.14], [0.012, 0.155], [0, 0.16]]));
}
