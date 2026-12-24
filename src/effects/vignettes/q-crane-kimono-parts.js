// Props of 着物: the silk kimono (painted by a shader), the lacquer stand, the tatami, the cranes and the feather.
import * as THREE from 'three';
import { mergeColored, kitMaterial } from '../pieces/kit-rig.js';
import { still, tube, ball, lerp } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const TOP = 0.92, SB = 0.355, HW = 0.56;                              // shoulder height, sleeve bottom, half width
const half = (y) => 0.245 + 0.03 * Math.max(0, 1 - y / 0.6);               // half width of the body
// the folds of the hanging silk: z at (x, y)
export function fold(x, y) {
  const ax = Math.abs(x);
  if (ax > 0.255) { const low = Math.max(0, Math.min(1, (TOP - y) / (TOP - SB))); return 0.022 * Math.sin((ax - 0.255) * 38 + 0.4) * low + 0.006 * Math.sin(y * 17 + x * 7); }
  const low = Math.max(0, 1 - y / TOP);
  return 0.022 * Math.sin(x * 36) * Math.pow(low, 1.2) + 0.004 * Math.sin(x * 11 + y * 6) - 0.012 * Math.exp(-(((ax - 0.248) / 0.012) ** 2));
}
// lower edge of a sleeve at |x|: the outer corner is round
const sleeveLow = (ax) => { const r = 0.11, d = ax - (HW - r); return d <= 0 ? SB : SB + r - Math.sqrt(Math.max(0, r * r - d * d)); };

function patch(nu, nv, fn) {
  const pos = [], idx = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [x, y] = fn(i / nu, j / nv); pos.push(x, y, fold(x, y)); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const FRAG = `uniform float ph, wake, sweep, gilt; varying vec3 p; varying vec3 n;
float h(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
vec3 srgb(float r, float g, float b){ return pow(vec3(r, g, b), vec3(2.2)); }
void main(){
  vec3 indigo = srgb(.10,.13,.36), blue = srgb(.19,.30,.55), mist = srgb(.83,.87,.88), sea = srgb(.14,.52,.50), deep = srgb(.05,.30,.36), gold = srgb(.90,.70,.30), white = srgb(.96,.96,.93);
  float y = p.y, x = p.x;
  float yy = y + .025 * sin(x * 13. + 1.) + .012 * sin(x * 31.);
  vec3 c = mix(blue, indigo, smoothstep(.52, .76, yy));
  c = mix(mist, c, smoothstep(.34, .54, yy));
  // drifting gold haze
  for (int i = 0; i < 4; i++) { float fi = float(i); vec2 m = vec2(-.36 + .25 * fi, .50 + .13 * mod(fi * 2.3, 2.)); vec2 d = (vec2(x, y) - m) / vec2(.15, .016); float b = 1. - smoothstep(.6, 1., length(d)); d = (vec2(x, y) - m - vec2(.06, -.026)) / vec2(.11, .012); b = max(b, 1. - smoothstep(.6, 1., length(d))); c = mix(c, gold, b * .42 * (.5 + .5 * h(floor(vec2(x, y) * 260.)))); }
  // the waves: overlapping scales, rolling
  float edge = .285 + .028 * sin(x * 19. - ph * 2.) + .014 * sin(x * 43. + ph * 3.);
  if (y < edge) {
    float R = .068; vec2 q = vec2(x - .136 * ph / 6.2831853 * 3., y + wake * .016 * sin(x * 15. - ph * 4.));
    vec3 w = deep; float row0 = floor(q.y / (R * .5));
    for (int k = 2; k >= -2; k--) { float row = row0 + float(k); float off = mod(row, 2.) * R; float cx = floor((q.x - off) / (2. * R) + .5) * 2. * R + off; float d = length(q - vec2(cx, row * R * .5)) / R;
      if (d < 1.) { float ring = fract(d * 3.2 - wake * sin(ph * 4. + row) * .18); w = mix(sea, deep, step(.55, d) * .35); w = mix(w, white, smoothstep(.62, .70, ring) * (1. - smoothstep(.92, 1., ring))); if (d > .93) w = gold; break; } }
    c = mix(w, mist, smoothstep(edge - .09, edge - .02, y) * .35);
    c = mix(c, white, smoothstep(edge - .022, edge - .012, y));
  }
  c = mix(c, gold, (1. - smoothstep(.002, .005, abs(y - edge))) * .9);
  // gold leaf flecks and the seams
  vec2 cell = floor(vec2(x, y) * 85.); float f = step(.965, h(cell)) * smoothstep(.5, .25, length(fract(vec2(x, y) * 85.) - .5)) * step(edge, y);
  c = mix(c, gold, f * .8);
  c *= 1. - .35 * (1. - smoothstep(.0015, .004, abs(x))) - .35 * (1. - smoothstep(.0015, .004, abs(abs(x) - .252)));
  c *= .965 + .035 * sin(y * 900.);
  vec3 nn = normalize(n), L = normalize(vec3(-.75, .35, .55));
  float dif = max(dot(nn, L), 0.), side = mix(1.14, .78, smoothstep(-.55, .55, x));
  vec3 col = c * (.38 + .95 * dif) * side + pow(max(dot(nn, normalize(L + vec3(0., 0., 1.))), 0.), 18.) * .10;
  float band = exp(-pow((x + .35 * (y - .6) - sweep) / .075, 2.));
  col += band * (c * .75 + .05 + gold * f * 1.2);
  if (gilt > .5) { float a = abs(fract((x + y) * 38.) - .5), b = abs(fract((x - y) * 38.) - .5); col = mix(srgb(.72,.52,.18), srgb(1.,.86,.50), step(.34, max(a, b))) * (.55 + .7 * dif) + band * .3; }
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;
const VERT = 'varying vec3 p; varying vec3 n; void main(){ p = position; n = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';

export function kimono(u) {
  const U = { ph: { value: 0 }, wake: { value: 0 }, sweep: { value: -2 } };
  const silk = (gilt) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...U, gilt: { value: gilt } } });
  const g = new THREE.Group(); g.name = 'kimono';
  const add = (geo, m, name) => { const x = new THREE.Mesh(geo, m); x.name = name; g.add(x); return x; };
  const cloth = [patch(48, 70, (s, t) => { const y = t * TOP; return [lerp(-half(y), half(y), s), y]; })];
  for (const side of [-1, 1]) cloth.push(patch(44, 36, (s, t) => { const ax = lerp(0.256, HW, side > 0 ? s : 1 - s), lo = sleeveLow(ax); return [side * ax, lerp(lo, TOP, t)]; }));
  const all = mergePlain(cloth); add(all, silk(0), 'silk');
  // the brocade collar at the neck, and its band running down the two sides of the back
  const collar = patch(30, 4, (s, t) => { const x = lerp(-0.105, 0.105, s), k = 1 - (x / 0.105) ** 2; return [x, TOP - 0.07 + 0.026 * (1 - k) + t * 0.062]; }).translate(0, 0, 0.012);
  add(collar, silk(1), 'collar');
  // rolled edges give the cloth its thickness: red lining at the hem and the cuffs, gold thread elsewhere
  const line = (pts, r, col) => [tube(pts.map(([x, y, dz = 0]) => [x, y, fold(x, y) + dz]), r, 60), col];
  const run = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n));
  const edges = [line(run(40, (s) => [lerp(-half(0), half(0), s), 0.006]), 0.013, 0xa9202a),
    line(run(20, (s) => [lerp(-0.105, 0.105, s), TOP - 0.01 + 0.028 * ((s - 0.5) * 2) ** 2, 0.014]), 0.006, 0xf4eee0)];
  for (const k of [-1, 1]) {
    edges.push(line(run(20, (s) => [k * half(s * SB), s * SB]), 0.0055, 0x1d5a5e));
    edges.push(line(run(24, (s) => { const ax = lerp(0.256, HW, s); return [k * ax, sleeveLow(ax)]; }), 0.007, 0xc9a14a));
    edges.push(line(run(24, (s) => [k * HW, lerp(sleeveLow(HW), TOP, s)]), 0.009, 0xa9202a));
    edges.push(line(run(24, (s) => [k * lerp(0.1, HW, s), TOP]), 0.006, 0x2a2f6a));
  }
  g.add(still(1, edges, 'edges', { glow: 0.22, roughness: 0.55 }));
  g.scale.setScalar(u);
  return { group: g, U };
}
function mergePlain(list) {
  const pos = [], nor = [], idx = []; let n = 0;
  for (const g of list) { pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); idx.push(...Array.from(g.index.array, (i) => i + n)); n += g.attributes.position.count; g.dispose(); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setIndex(idx); return o;
}

// the lacquer stand (iko): two posts, a top bar the sleeves hang on, two feet; gold fittings
export function stand(u) {
  const g = new THREE.Group(); g.name = 'stand';
  const X = 0.595, parts = [], gold = [];
  for (const k of [-1, 1]) {
    parts.push(G.cyl(0.014, 0.014, 1.0, k * X, 0.5, -0.03, 0, 0, 0, 16), rbox(0.07, 0.045, 0.24, 0.012).translate(k * X, 0.022, -0.02));
    gold.push(G.cyl(0.018, 0.018, 0.035, k * X, 0.06, -0.03, 0, 0, 0, 16), G.sphere(0.022, k * X, 1.005, -0.03), G.cyl(0.0185, 0.0185, 0.04, k * (X + 0.028), TOP + 0.012, -0.036, 0, 0, Math.PI / 2, 16));
  }
  parts.push(G.cyl(0.014, 0.014, 2 * X + 0.09, 0, TOP + 0.012, -0.036, 0, 0, Math.PI / 2, 16), G.cyl(0.01, 0.01, 2 * X, 0, 0.11, -0.05, 0, 0, Math.PI / 2, 12));
  g.add(solid(u, mat.lacquer(0x120c0c), 'lacquer', ...parts), solid(u, mat.metal(0xc29a48), 'fittings', ...gold));
  return g;
}
// two tatami mats with their cloth borders, and the boards under them
export function tatami(u) {
  const g = new THREE.Group(); g.name = 'tatami';
  g.add(solid(u, mat.cloth(u, 0x6e6a3e), 'straw', rbox(0.625, 0.03, 0.62, 0.006).translate(-0.3175, -0.015, 0), rbox(0.625, 0.03, 0.62, 0.006).translate(0.3175, -0.015, 0)));
  const heri = [], weave = [];
  for (const z of [-0.29, 0.29]) heri.push(rbox(1.26, 0.008, 0.042, 0.003).translate(0, 0.001, z));
  for (let i = 0; i < 44; i++) for (const z of [-0.29, 0.29]) weave.push(G.sphere(0.006, -0.62 + i * 0.0288, 0.0055, z, 1.4, 0.2, 1));
  g.add(solid(u, mat.cloth(u, 0x17222a), 'heri', ...heri, G.tube([[0, 0.002, -0.3], [0, 0.002, 0.3]], 0.0025)), solid(u, mat.metal(0x8a7238), 'weave', ...weave));
  return g;
}

// ---- cranes, facing +x, flat on the cloth ----
const shape = (pts) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p); return s; };
const slab = (s, d = 0.004, z = 0) => G.slab(s, d, 0.0015).translate(0, 0, z);
const WHITE = 0xf8f6ee, INK = 0x14121a, GOLD = 0xd8a832, RED = 0xd62020;
function wingGeo() {                                                        // the left wing: root at the origin, spreading to +y
  const s = shape([[0.035, 0], [0.05, 0.05, 0.022, 0.092], [0.006, 0.122, -0.012, 0.142], [-0.012, 0.12, -0.014, 0.108], [-0.028, 0.128], [-0.028, 0.098], [-0.046, 0.108], [-0.042, 0.08], [-0.062, 0.084], [-0.052, 0.058], [-0.07, 0.05], [-0.04, 0.02, -0.03, 0]]);
  const list = [[slab(s), WHITE]];
  const quill = (a, b, c, col, r = 0.0028) => list.push([tube([[...a, 0.006], [...b, 0.006], [...c, 0.006]], r, 12), col]);
  quill([0.024, 0.004], [0.03, 0.056], [0.0, 0.11], GOLD, 0.0034);
  quill([0.004, 0.022], [-0.004, 0.07], [-0.02, 0.108], INK); quill([-0.008, 0.018], [-0.02, 0.056], [-0.038, 0.094], INK); quill([-0.018, 0.012], [-0.034, 0.042], [-0.054, 0.072], INK); quill([-0.024, 0.006], [-0.04, 0.026], [-0.062, 0.048], GOLD);
  list.push([slab(shape([[0.004, 0.11], [-0.006, 0.128, -0.012, 0.14], [-0.013, 0.12, -0.016, 0.106]]), 0.003, 0.005), INK]);
  return mergeColored(list);
}
function bodyGeo() {
  const list = [[ball(1, 0, 0, 0.004, 0.056, 0.027, 0.012), WHITE]];
  for (const [y, a] of [[0.016, 0.3], [0, 0], [-0.016, -0.3]]) list.push([slab(shape([[-0.04, 0.008], [-0.075, 0.016, -0.1, 0], [-0.075, -0.016, -0.04, -0.008]])).rotateZ(-a * 0.8).translate(0, y * 0.4, 0.002), INK]);
  for (const k of [-1, 1]) list.push([tube([[-0.04, k * 0.006, 0.006], [-0.1, k * 0.012, 0.006], [-0.15, k * 0.02, 0.006]], 0.0026, 10), GOLD]);
  return mergeColored(list);
}
function neckGeo() { return mergeColored([[tube([[0, 0, 0], [0.5, 0.022, 0], [1, 0, 0]], 0.0095, 20), WHITE]]); }   // length 1: scaled along x
function headGeo() {
  return mergeColored([[ball(1, 0.004, 0, 0, 0.019, 0.015, 0.012), WHITE], [ball(1, 0.003, 0.01, 0.007, 0.01, 0.0075, 0.007), RED], [ball(0.0032, 0.011, 0.001, 0.012), INK],
    [G.cyl(0.0004, 0.006, 0.042, 0.04, -0.002, 0, 0, 0, -Math.PI / 2, 10), GOLD]]);
}
export function flock(u, n) {
  const g = new THREE.Group(); g.name = 'cranes';
  const inst = (geo, count, name) => { const m = new THREE.InstancedMesh(geo.scale(u, u, u), kitMaterial(0.42, { roughness: 0.55 }), count); m.material.side = THREE.DoubleSide; m.name = name; m.frustumCulled = false; m.userData.flies = true; g.add(m); return m; };
  const body = inst(bodyGeo(), n, 'bodies'), wing = inst(wingGeo(), 2 * n, 'wings'), neck = inst(mergeColored([[neckGeo(), WHITE]]).scale(1 / u, 1, 1), n, 'necks'), head = inst(headGeo(), n, 'heads');
  const M = new THREE.Matrix4(), C = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const local = (x, y, z, sx, sy, rz = 0, rx = 0) => C.compose(new THREE.Vector3(x * u, y * u, z * u), q.setFromEuler(e.set(rx, 0, rz)), new THREE.Vector3(sx, sy, 1));
  return { group: g,
    // c: { at: Vector3 (units of the parent), a: heading, size, beat -1..1, reach 0..1, dip: neck angle }
    set(i, c) {
      const W = new THREE.Matrix4().compose(c.at, q.setFromEuler(e.set(0, 0, c.a)), new THREE.Vector3(c.size, c.size, c.size));
      body.setMatrixAt(i, W);
      for (const [j, k] of [[0, 1], [1, -1]]) wing.setMatrixAt(2 * i + j, M.multiplyMatrices(W, local(0.004, k * 0.012, 0.006 + j * 0.001, 1, k * (0.76 + 0.3 * c.beat), k * (0.1 - 0.22 * c.beat))));
      const len = 0.07 + 0.075 * c.reach, a = c.dip, nx = 0.04, ex = nx + Math.cos(a) * len, ey = Math.sin(a) * len;
      neck.setMatrixAt(i, M.multiplyMatrices(W, local(nx, 0, 0.006, len * u, 1, a)));
      head.setMatrixAt(i, M.multiplyMatrices(W, local(ex, ey, 0.008, 1, 1, a * 0.6)));
      for (const m of [body, wing, neck, head]) m.instanceMatrix.needsUpdate = true;
    } };
}
export function feather(u) {
  const vane = slab(shape([[-0.05, 0], [-0.02, 0.026, 0.02, 0.018], [0.045, 0.012, 0.056, 0], [0.03, -0.016, 0, -0.017], [-0.03, -0.012, -0.05, 0]]), 0.003);
  return still(u, [[vane, 0xfffdf4], [tube([[-0.07, -0.004, 0.005], [0, 0.002, 0.006], [0.05, 0, 0.005]], 0.0022, 12), 0xc9a860]], 'feather', { glow: 0.55 });
}
