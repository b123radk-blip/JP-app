// Props of 火事 "fire": the wooden house, the dark neighbour, the street, the fire engine and ladder, flames, smoke, water.
// Built in unit space (u = 1); the engine faces -x.
import * as THREE from 'three';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

const at = (g, x, y, z, rz = 0) => { if (rz) g.rotateZ(rz); return g.translate(x, y, z); };
const box = (w, h, d, x, y, z, rz = 0, r = 0.006) => at(rbox(w, h, d, r, 1), x, y, z, rz);
function tri(w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d);
}
// gable roof seen from the front: two thick slopes with rows of tiles and a ridge cap
function roof(list, w, y, h, d, tile, ridge) {
  const half = w / 2, len = Math.hypot(half, h), a = Math.atan2(h, half);
  for (const s of [-1, 1]) {
    list.push([box(len + 0.035, 0.032, d, s * half / 2, y + h / 2 + 0.01, -d / 2 + 0.05, -s * a), tile]);
    for (let i = 0; i < 9; i++) { const k = (i + 0.3) / 9; list.push([at(G.cyl(0.009, 0.009, 0.03, 0, 0, 0, 0, 0, 0, 10).rotateX(Math.PI / 2), s * (half + 0.012) * (1 - k), y + h * k + 0.022, 0.045), ridge]); }
  }
  list.push([at(G.cyl(0.022, 0.022, d + 0.02, 0, 0, 0, 0, 0, 0, 16).rotateX(Math.PI / 2), 0, y + h + 0.025, -d / 2 + 0.05), ridge]);
}
export const WIN = { x: 0.135, y: 0.43, w: 0.15, h: 0.14 };
export function house(u) {
  const g = new THREE.Group(), W = 0.56, H = 0.56, L = [], wood = 0x8a5a36, dark = 0x4a2e1e, trim = 0x6e4428;
  L.push([box(W, H, 0.2, 0, H / 2, -0.1), wood], [at(tri(W, 0.24, 0.2), 0, H, 0), wood]);
  for (let i = 1; i < 16; i++) L.push([box(W, 0.006, 0.008, 0, i * 0.035, 0.001, 0, 0.002), dark]);
  for (let i = 1; i < 5; i++) L.push([box(W * (1 - i * 0.2) - 0.02, 0.006, 0.008, 0, H + i * 0.046, 0.001, 0, 0.002), dark]);
  for (const x of [-W / 2, W / 2]) L.push([box(0.035, H, 0.035, x, H / 2, -0.004), trim]);
  L.push([box(W + 0.03, 0.028, 0.03, 0, H, 0), trim], [box(W + 0.02, 0.035, 0.23, 0, 0.018, -0.09), 0x55555c]);
  // the small roof between the storeys
  L.push([at(rbox(W + 0.09, 0.022, 0.11, 0.008).rotateX(0.5), 0, 0.29, 0.04), 0x3c4250]);
  for (let i = 0; i < 17; i++) L.push([at(G.cyl(0.008, 0.008, 0.11, 0, 0, 0, 0, 0, 0, 10).rotateX(Math.PI / 2 + 0.5), -0.3 + i * 0.0375, 0.302, 0.04), 0x4a5262]);
  roof(L, W + 0.08, H - 0.02, 0.28, 0.28, 0x3c4250, 0x525a6c);
  // the round vent in the gable
  L.push([at(G.torus(0.04, 0.009, Math.PI * 2), 0, 0.66, 0.008), trim], [at(G.cyl(0.036, 0.036, 0.006, 0, 0, 0, Math.PI / 2), 0, 0.66, 0.002), 0x1a100c]);
  // door and lower window
  L.push([box(0.13, 0.22, 0.012, -0.13, 0.145, 0.004), 0x3a2418], [box(0.008, 0.2, 0.008, -0.13, 0.145, 0.012), trim], [ball(0.008, -0.095, 0.14, 0.016), 0xb89a50]);
  const frames = L, panes = [[-WIN.x, WIN.y, WIN.w, WIN.h], [WIN.x, WIN.y, WIN.w, WIN.h], [0.12, 0.155, 0.17, 0.13]];
  for (const [x, y, w, h] of panes) {
    for (const s of [-1, 1]) frames.push([box(0.018, h + 0.03, 0.028, x + s * w / 2, y, 0.008), 0x2e1c12], [box(w + 0.03, 0.018, 0.028, x, y + s * h / 2, 0.008), 0x2e1c12]);
    frames.push([box(0.007, h, 0.012, x, y, 0.01), 0x241610], [box(w, 0.007, 0.012, x, y, 0.01), 0x241610], [box(w + 0.05, 0.016, 0.045, x, y - h / 2 - 0.012, 0.016), trim]);
  }
  g.add(still(u, L, 'house', { glow: 0.2 }));
  const glass = new THREE.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
  const geo = panes.map(([x, y, w, h]) => new THREE.PlaneGeometry(w, h).translate(x, y, 0.006));
  const pane = new THREE.Mesh(merged(geo), glass); pane.geometry.scale(u, u, u); pane.name = 'house-panes'; g.add(pane);
  g.userData.glass = glass; return g;
}
function merged(geos) {
  const pos = [], idx = []; let base = 0;
  for (const g of geos) { pos.push(...g.attributes.position.array); for (const i of g.index.array) idx.push(i + base); base += g.attributes.position.count; }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setIndex(idx); return out;
}
function neighbour() {
  const L = [], c = 0x2a2c3c, d = 0x1a1c28;
  L.push([box(0.27, 0.36, 0.14, 0, 0.18, -0.07), c], [at(tri(0.27, 0.13, 0.14), 0, 0.36, 0), c]);
  for (let i = 1; i < 10; i++) L.push([box(0.27, 0.005, 0.006, 0, i * 0.036, 0.001, 0, 0.002), d]);
  roof(L, 0.32, 0.34, 0.16, 0.16, 0x161824, 0x222636);
  for (const [x, y] of [[-0.065, 0.25], [0.065, 0.25], [0.05, 0.09]]) L.push([box(0.075, 0.075, 0.014, x, y, 0.004), 0x0c1020], [box(0.006, 0.075, 0.008, x, y, 0.014), 0x383c4c], [box(0.09, 0.012, 0.028, x, y - 0.045, 0.01), 0x383c4c]);
  return L;
}
// the street and the dark neighbour are one mesh; n: where the neighbour stands from the street's middle, ks: its size
export function street(u, n, ks, tilt) {
  const L = [[box(1.32, 0.03, 0.8, 0, -0.015, 0, 0, 0.012), 0x2c2e36]];
  for (let i = 0; i < 70; i++) { const r = (k) => (Math.sin(i * 12.9898 + k * 78.233) * 43758.5453 % 1 + 1) % 1; L.push([ball(0.005 + 0.006 * r(1), -0.63 + 1.26 * r(2), -0.001, -0.37 + 0.74 * r(3), 1.6, 0.35, 1, 6), r(4) > 0.5 ? 0x3c3e48 : 0x202228]); }
  L.push([box(1.3, 0.016, 0.03, 0, 0.006, -0.06), 0x55565e]);
  // the neighbour stands upright on the leaning street
  for (const [g, col] of neighbour()) L.push([g.scale(ks, ks, ks).translate(...n).translate(0, -0.042, 0).rotateX(-tilt), col]);
  return still(u, L, 'street', { glow: 0.2 });
}
export function engine(u) {
  const g = new THREE.Group(), red = 0xc4201a, steel = 0xaab0b8, L = [];
  L.push([at(pillow(0.17, 0.17, 0.17, 0.3), -0.135, 0.15, 0), red], [at(rbox(0.27, 0.12, 0.17, 0.018), 0.085, 0.13, 0), red]);
  L.push([box(0.46, 0.03, 0.15, 0, 0.065, 0), 0x25262c], [box(0.03, 0.035, 0.18, -0.225, 0.07, 0), steel]);
  L.push([box(0.075, 0.062, 0.004, -0.145, 0.19, 0.086), 0x16222e], [box(0.004, 0.062, 0.12, -0.222, 0.19, 0), 0x16222e], [box(0.006, 0.13, 0.006, -0.095, 0.145, 0.086), 0x70100c]);
  for (let i = 0; i < 3; i++) { const x = 0.0 + i * 0.085; L.push([box(0.072, 0.072, 0.006, x, 0.135, 0.086), steel], [box(0.04, 0.007, 0.008, x, 0.158, 0.09), 0x30323a]); }
  L.push([box(0.45, 0.012, 0.006, 0, 0.09, 0.087), 0xf0ead8], [ball(0.014, -0.222, 0.11, 0.06), 0xfff0c0], [ball(0.012, 0.222, 0.11, 0.07), 0xd83020]);
  for (const x of [-0.14, 0.06, 0.155]) for (const z of [-0.075, 0.085]) {
    L.push([at(G.torus(0.04, 0.018, Math.PI * 2), x, 0.058, z), 0x101014], [at(G.cyl(0.03, 0.03, 0.022, 0, 0, 0, Math.PI / 2), x, 0.058, z), steel], [ball(0.01, x, 0.058, z + Math.sign(z) * 0.014), 0x55585f]);
  }
  L.push([at(G.cyl(0.04, 0.046, 0.022), 0.11, 0.2, 0), 0x3a3d45], [box(0.09, 0.008, 0.05, -0.135, 0.238, 0), steel]);
  g.add(still(u, L, 'engine', { glow: 0.3, roughness: 0.4 }));
  const lamp = new THREE.MeshBasicMaterial({ color: 0xff2010, toneMapped: false });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.027 * u, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), lamp); b.position.set(-0.135 * u, 0.242 * u, 0); b.name = 'beacon'; g.add(b);
  g.userData.lamp = lamp; return g;
}
// one ladder section of length len along +x
export function ladder(u, len, z, name) {
  const L = [];
  for (const s of [-1, 1]) L.push([box(len, 0.016, 0.012, len / 2, 0, s * z, 0, 0.004), 0xc8ced6]);
  for (let x = 0.015; x < len; x += 0.035) L.push([at(G.cyl(0.0045, 0.0045, z * 2, 0, 0, 0, 0, 0, 0, 8).rotateX(Math.PI / 2), x, 0, 0), 0xaab0b8]);
  return still(u, L, name, { glow: 0.35, roughness: 0.4 });
}
export function helmet(u, R) {
  const s = 0xdfe6ee;
  return still(u, [[at(lathe([[R * 1.14, -R * 0.02], [R * 1.12, R * 0.5], [R * 0.8, R * 0.98], [0, R * 1.18]]), 0, R * 0.1, 0), s],
    [at(G.torus(R * 1.16, R * 0.09, Math.PI * 2).rotateX(Math.PI / 2), 0, R * 0.14, -R * 0.02), 0xaab2bc],
    [box(R * 1.5, R * 0.9, R * 0.16, 0, -R * 0.2, -R * 1.02, 0, R * 0.08), 0x8a92a0], [box(R * 0.14, R * 0.2, R * 1.4, 0, R * 1.22, 0, 0, R * 0.06), 0xaab2bc]], 'helmet', { glow: 0.4, roughness: 0.3 });
}
export function cat(u) {
  const f = 0xe8964a, w = 0xf6ead8, L = [[ball(0.062, 0, 0, 0, 1.35, 0.9, 0.95), f], [ball(0.055, 0.085, 0.055, 0.02), f], [ball(0.026, 0.092, 0.04, 0.063, 1.2, 0.8, 0.8), w]];
  for (const s of [-1, 1]) L.push([at(G.cyl(0.001, 0.022, 0.042, 0, 0, 0, 0, 0, 0, 12), 0.085 + s * 0.034, 0.11, 0.015, -s * 0.3), f], [ball(0.008, 0.087 + s * 0.022, 0.066, 0.068), 0x1c1a14], [ball(0.02, 0.03 + s * 0.035, -0.052, 0.045), w]);
  L.push([tube([[-0.07, 0, 0.01], [-0.11, -0.05, 0.03], [-0.09, -0.11, 0.05], [-0.05, -0.12, 0.06]], 0.017), f]);
  return still(u, L, 'cat', { glow: 0.35 });
}
// a blanket round the shoulders, open at the front
export function blanket(u, neck, color, stripe) {
  const pts = [[0.155, 0.13], [0.16, 0.16], [0.15, 0.3], [0.163, neck - 0.11], [0.15, neck - 0.055], [0.085, neck - 0.005], [0.072, neck + 0.02]];
  const shell = (p) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 32, 0.75, Math.PI * 2 - 1.5).scale(1.12, 1, 0.82);
  const m = still(u, [[shell(pts), color], [shell([[0.162, 0.17], [0.164, 0.2]]), stripe], [shell([[0.16, 0.22], [0.16, 0.235]]), stripe]], 'blanket', { glow: 0.3, roughness: 0.95 });
  m.material = m.material.clone(); m.material.side = THREE.DoubleSide; return m;
}

// ---- fire, smoke, water ----
const NOISE = `float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float nz(vec2 p, float P){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float a = mod(i.y, P), b = mod(i.y + 1., P);
    return mix(mix(h(vec2(i.x, a)), h(vec2(i.x + 1., a)), f.x), mix(h(vec2(i.x, b)), h(vec2(i.x + 1., b)), f.x), f.y); }`;
const V = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
function shader(geo, name, frag, order, add = false) {
  const U = { ph: { value: 0 }, k: { value: 1 }, w: { value: 0 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: V, fragmentShader: `uniform float ph, k, w; varying vec2 q; ${NOISE} void main(){ ${frag}\n#include <colorspace_fragment>\n}` }));
  m.name = name; m.renderOrder = order; m.userData.flies = true; m.U = U; return m;
}
// n: how many tongues side by side
export function flame(u, w, h, seed, n = 1) {
  return shader(new THREE.PlaneGeometry(w * u, h * u).translate(0, h / 2 * u, 0), 'flame', `float s = ${seed.toFixed(1)}, y = q.y;
    float n = nz(vec2(q.x * 5. + s, y * 4. - ph * 24.), 24.), m = nz(vec2(q.x * 11. - s, y * 8. - ph * 56.), 56.);
    float N = ${n.toFixed(1)}, x = q.x - .5 + (n - .5) * .5 * y + (m - .5) * .18, wd = .46 * pow(max(0., 1. - y), .55) + .02, d = abs(x) / wd;
    if (N > 1.5) { float top = .62 + .38 * pow(abs(sin(q.x * 3.14159 * 3.)), 1.) * (.5 + n); d = abs(x) / .46 + pow(y / top, 3.) * .8; }
    float a = smoothstep(1., .62, d) * smoothstep(0., .07, y) * smoothstep(.02, .22, (n * .6 + m * .4) + (1. - y) * .85 - y * .75) * smoothstep(1., .85, y);
    float t = (1. - y) * (1. - d * .55) + (m - .5) * .55;
    vec3 c = mix(vec3(.62, .03, .0), vec3(1., .28, .0), smoothstep(.02, .3, t)); c = mix(c, vec3(1., .68, .04), smoothstep(.3, .56, t)); c = mix(c, vec3(1., .95, .5), smoothstep(.58, .86, t));
    gl_FragColor = vec4(c, clamp(a * k, 0., .96));`, 5);
}
// k: thickness, w: 0 dark smoke lit from below, 1 white steam
export function smoke(u, wd, h) {
  return shader(new THREE.PlaneGeometry(wd * u, h * u).translate(0, h / 2 * u, 0), 'smoke', `float y = q.y, x = q.x - .5 - .2 * y * y;
    float n = nz(vec2(q.x * 7., y * 5. - ph * 10.), 10.), m = nz(vec2(q.x * 15., y * 11. - ph * 22.), 22.);
    float wdt = .14 + .3 * y, d = abs(x + (n - .5) * .22) / wdt;
    float a = smoothstep(1.15, .2, d) * smoothstep(0., .2, y) * smoothstep(1., .55, y) * smoothstep(.12, .75, n * .65 + m * .5);
    vec3 c = mix(vec3(.62, .26, .1), vec3(.23, .2, .24), smoothstep(.05, .55, y)) + (m - .5) * .12;
    c = mix(c, vec3(.62, .68, .8) + (m - .5) * .2, w);
    gl_FragColor = vec4(c, clamp(a * k * 1.5, 0., .94));`, 2);
}
// two geometries of the same kind -> one (one draw call)
export function both(a, b) {
  const out = new THREE.BufferGeometry(), n = a.attributes.position.count;
  for (const k of ['position', 'uv']) out.setAttribute(k, new THREE.Float32BufferAttribute([...a.attributes[k].array, ...b.attributes[k].array], a.attributes[k].itemSize));
  out.setIndex([...a.index.array, ...[...b.index.array].map((i) => i + n)]); return out;
}
// an arc of water from a to c over b; k: how far the head has got (0..1), w: how far the tail has gone
export function jet(u, a, b, c) {
  const curve = new THREE.QuadraticBezierCurve3(a, b, c), seg = 48, sides = 10, g = new THREE.TubeGeometry(curve, seg, 1, sides), p = g.attributes.position;
  for (let i = 0; i <= seg; i++) { const s = i / seg, o = curve.getPointAt(s), r = (0.01 + 0.026 * s * s) * u;
    for (let j = 0; j <= sides; j++) { const n = i * (sides + 1) + j; p.setXYZ(n, o.x + (p.getX(n) - o.x) * r, o.y + (p.getY(n) - o.y) * r, o.z + (p.getZ(n) - o.z) * r); } }
  return shader(g, 'jet', `float f = nz(vec2(q.y * 9., q.x * 16. - ph * 160.), 160.);
    float g = nz(vec2(q.y * 5. + 3., q.x * 34. - ph * 240.), 240.); float a = step(q.x, k) * step(w, q.x) * (.45 + .5 * f) * (1. - .7 * q.x * smoothstep(.35, .7, 1. - g)) * (1. - .4 * smoothstep(.85, 1., q.x));
    if (a < .01) discard; gl_FragColor = vec4(mix(vec3(.55, .74, .95), vec3(.96, .99, 1.), f), a);`, 6);
}
