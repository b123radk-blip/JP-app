// Props of 遅れる: the garden lawn with its petal carpet, the arch of white flowers, garden chairs, burnt-down candles, the
// registrar's book and robe, the drooping bouquet, the mother's hat, the groom's shoe, sock, bicycle clip and leaves.
import * as THREE from 'three';
import { still, ball, lathe, tube, sheet } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const floor = (z) => 0.02 + (0.32 - z) * 0.24;

export function lawn(u) {
  const geo = sheet(50, 26, (s, t) => { const x = 0.13 + 1.53 * s, z = -0.32 + 0.66 * t; return [x * u, floor(z) * u, z * u]; });
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uU: { value: 1 / u } },
    vertexShader: 'uniform float uU; varying vec3 p; void main(){ p = position * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; float h2(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){
      vec3 c = vec3(.40, .62, .25) + .05 * sin(p.x * 23. + p.z * 31.) + .09 * (h2(floor(p.xz * 160.)) - .5);
      c = mix(c, vec3(.93, .82, .78), .55 * (1. - smoothstep(.09, .15, abs(p.z - .02) + .02 * sin(p.x * 27.))) * smoothstep(.45, .6, p.x));
      float a = smoothstep(.13, .28, p.x) * smoothstep(1.66, 1.52, p.x) * smoothstep(.34, .27, p.z + .012 * sin(p.x * 17.));
      gl_FragColor = vec4(c, a);
      #include <colorspace_fragment>
    }` }));
  m.name = 'lawn'; m.renderOrder = -1;
  const petals = [];
  for (let i = 0; i < 90; i++) {
    const x = 0.52 + ((i * 0.7549) % 1) * 0.72, z = -0.1 + ((i * 0.5698) % 1) * 0.29;
    petals.push([ball(0.014, 0, 0, 0, 1, 0.22, 0.65, 6).rotateY(rand(i, 3) * 3).translate(x, floor(z) + 0.004, z), [0xfff4ee, 0xf7a9bc, 0xffd3da, 0xe98098][i % 4]]);
  }
  return [m, still(u, petals, 'petals', { glow: 0.34 })];
}

export function arch(u, x0, z, r, h) {
  const y = floor(z), list = [], path = [];
  for (const s of [-1, 1]) list.push([G.cyl(0.012, 0.014, h, x0 + s * r, y + h / 2, z), 0xf2eee4], [G.cyl(0.035, 0.042, 0.03, x0 + s * r, y + 0.015, z), 0xd8d0c0]);
  for (let i = 0; i <= 24; i++) { const a = Math.PI * i / 24; path.push([x0 - r * Math.cos(a), y + h + r * 0.75 * Math.sin(a), z]); }
  list.push([tube(path, 0.012, 48), 0x4f7a3a]);
  const spots = [...path, ...Array.from({ length: 16 }, (_, i) => [x0 + (i % 2 ? r : -r), y + h - 0.025 * Math.floor(i / 2) * (1 + 0.5 * rand(i, 4)), z])];
  spots.forEach(([px, py, pz], i) => {
    const ox = (rand(i, 1) - 0.5) * 0.04, oy = (rand(i, 2) - 0.5) * 0.04, fz = pz + 0.02;
    list.push([ball(0.03, px - ox, py - oy, pz, 1.2, 0.65, 0.5, 6), i % 3 ? 0x5d8c3c : 0x426e2e]);
    for (let j = 0; j < 5; j++) { const q = j * 1.2566 + i; list.push([ball(0.015, px + ox + 0.014 * Math.cos(q), py + oy + 0.014 * Math.sin(q), fz, 1, 1, 0.6, 6), i % 7 === 3 ? 0xffc2d0 : 0xffffff]); }
    list.push([ball(0.008, px + ox, py + oy, fz + 0.01, 1, 1, 1, 6), 0xf2c23a]);
  });
  return still(u, list, 'arch', { glow: 0.36 });
}

export function chair(u, seat) {
  const list = [], W = 0xf4efe6, w = 0.075;
  for (const x of [-w, w]) list.push([G.cyl(0.009, 0.009, seat, x, seat / 2, 0.06), W], [tube([[x, 0, -0.07], [x, seat, -0.06], [x, seat + 0.18, -0.085]], 0.009, 12), W]);
  list.push([rbox(0.18, 0.02, 0.16, 0.008).translate(0, seat - 0.008, 0), W], [rbox(0.18, 0.035, 0.014, 0.006).translate(0, seat + 0.17, -0.084), W], [rbox(0.16, 0.022, 0.012, 0.005).translate(0, seat + 0.1, -0.073), W]);
  return still(u, list, 'garden-chair', { glow: 0.32 });
}

export function candles(u, at) {
  const g = new THREE.Group(); g.name = 'candles';
  const list = [], flames = [];
  at.forEach(([x, z, h], n) => {
    const y = floor(z);
    list.push([lathe([[0.04, 0], [0.038, 0.008], [0.012, 0.025], [0.008, h * 0.5], [0.014, h * 0.55], [0.008, h * 0.6], [0.008, h - 0.02], [0.034, h - 0.008], [0.034, h]], 1, 24).translate(x, y, z), 0xc9a24a]);
    list.push([G.cyl(0.02, 0.022, 0.022, x, y + h + 0.01, z), 0xfbf2dc]);
    for (let i = 0; i < 6; i++) { const a = i * 1.1 + n, len = 0.012 + 0.03 * rand(i, n); list.push([ball(0.007, x + 0.028 * Math.cos(a), y + h - len / 2, z + 0.028 * Math.sin(a), 1, len / 0.014, 1, 8), 0xfbf2dc]); }
    list.push([ball(0.03, x, y + h, z, 1, 0.2, 1, 12), 0xf6ead0]);
    const f = new THREE.Mesh(ball(0.008, 0, 0.008, 0, 1, 1.6, 1).scale(u, u, u), new THREE.MeshBasicMaterial({ color: 0xffb640 })); f.name = 'flame'; f.position.set(x * u, (y + h + 0.022) * u, z * u); flames.push(f); g.add(f);
  });
  g.add(still(u, list, 'candle-stands', { glow: 0.3, roughness: 0.45 }));
  return { group: g, flames };
}

// in the registrar's own size
export function book(u) {
  return still(u, [[rbox(0.075, 0.105, 0.012, 0.004).translate(-0.04, 0, 0).rotateY(0.25), 0x8a1f28], [rbox(0.075, 0.105, 0.012, 0.004).translate(0.04, 0, 0).rotateY(-0.25), 0x8a1f28],
    [rbox(0.068, 0.095, 0.012, 0.003).translate(-0.038, 0, -0.01).rotateY(0.25), 0xfbf4e0], [rbox(0.068, 0.095, 0.012, 0.003).translate(0.038, 0, -0.01).rotateY(-0.25), 0xfbf4e0],
    [rbox(0.026, 0.034, 0.005, 0.002).translate(0.042, 0.01, 0.016).rotateY(-0.25), 0xe0b64a]], 'book', { glow: 0.3 });
}
export function robe(u) {
  return still(u, [[lathe([[0.135, 0.012], [0.12, 0.1], [0.1, 0.22], [0.093, 0.3], [0.001, 0.31]], 0.84, 32), 0x2b2333], [rbox(0.03, 0.26, 0.012, 0.005).rotateX(-0.14).translate(0, 0.18, 0.096), 0xd9b25a]], 'robe', { glow: 0.3 });
}

export function bouquet(u) {
  const list = [[rbox(0.026, 0.05, 0.026, 0.008), 0xe8d8ea]];
  [[-0.05, -0.005, 0.02], [0.045, -0.02, 0.025], [-0.015, -0.045, 0.035], [0.015, 0.012, 0.035], [0.05, 0.028, 0.008]].forEach(([x, y, z], i) => {
    list.push([tube([[0, 0.01, 0], [x * 0.6, 0.045 + y * 0.3, z * 0.6], [x, y, z]], 0.005, 10), 0x5d7a34]);
    list.push([ball(0.022, x, y - 0.012, z, 1, 0.8, 1, 12), i % 2 ? 0xf4b8c4 : 0xfff4e8], [ball(0.012, x, y, z, 1, 0.6, 1, 8), 0x6f8c3a]);
  });
  return still(u, list, 'bouquet', { glow: 0.3 });
}
export function hat(u, r, y) {
  const list = [[G.cyl(r * 1.5, r * 1.58, 0.014, 0, y, 0, 0, 0, 0, 40), 0x6d3f86], [lathe([[r * 0.92, 0], [r * 0.86, r * 0.38], [r * 0.55, r * 0.6], [0.001, r * 0.66]], 1, 32).translate(0, y, 0), 0x7d4b97], [G.torus(r * 0.9, 0.012, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, y + 0.02, 0), 0xf2c6d8]];
  for (let j = 0; j < 5; j++) list.push([ball(0.018, r * 0.75 + 0.015 * Math.cos(j * 1.26), y + 0.035 + 0.015 * Math.sin(j * 1.26), r * 0.55, 1, 1, 0.6, 8), 0xfbd3e0]);
  return still(u, list, 'hat', { glow: 0.3 });
}
export function shoe(u, c = 0x191820) {
  return still(u, [[ball(0.047, 0, 0, 0, 1, 0.66, 1.5), c], [G.torus(0.024, 0.008, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.028, -0.018), 0x5a5868], [ball(0.045, 0, -0.026, 0.003, 1.05, 0.22, 1.55), 0x8a6a4a]], 'held-shoe', { glow: 0.3, roughness: 0.35 });
}
// the gentleman's shoe in his hand: toe at +z, heel block, dark opening, three laces
export function dressShoe(u, c = 0xa8581e) {
  const sole = 0x4a2f1c, list = [[ball(0.04, 0, 0.0, 0.046, 0.92, 0.66, 1.35, 24), c], [ball(0.038, 0, 0.012, 0.004, 0.88, 0.95, 1.2, 24), c], [ball(0.036, 0, 0.016, -0.045, 0.9, 1.15, 1.0, 24), c],
    [ball(0.027, 0, 0.049, -0.042, 0.85, 0.42, 1.25, 20), 0x2a1a12], [G.torus(0.026, 0.0045, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).scale(0.85, 1, 1.3).translate(0, 0.05, -0.042), 0xc9793a],
    [ball(0.04, 0, -0.024, 0.044, 0.98, 0.2, 1.42, 24), sole], [ball(0.036, 0, -0.022, -0.02, 0.8, 0.2, 1.5, 24), sole], [rbox(0.058, 0.026, 0.044, 0.008).translate(0, -0.034, -0.052), sole]];
  for (let i = 0; i < 3; i++) list.push([G.cyl(0.0034, 0.0034, 0.036, 0, 0.046 - i * 0.0075, 0.004 + i * 0.015, 0, 0, Math.PI / 2, 8), 0xf2e6d0]);
  return still(u, list, 'held-shoe', { glow: 0.3, roughness: 0.35 });
}
export function sock(u) {
  return still(u, [[ball(0.052, 0, -0.009, 0.02, 1, 0.7, 1.45), 0xe8413a], [ball(0.05, 0, 0.018, 0, 1, 0.8, 1), 0xf4f0ea], [G.torus(0.04, 0.009, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.042, 0), 0xe8413a]], 'sock', { glow: 0.34 });
}
export function clip(u) {
  return still(u, [[G.torus(0.046, 0.011, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2), 0xc6f22a]], 'bicycle-clip', { glow: 0.55 });
}
export function leaf(u, c) {
  return still(u, [[ball(0.034, 0, 0, 0, 1, 0.55, 0.22, 16), c], [tube([[-0.045, -0.008, 0.008], [0, 0, 0.01], [0.028, 0.004, 0.008]], 0.0028, 8), 0x6a5020]], 'leaf', { glow: 0.45 });
}

// the guests' heads are small on the picture: fewer triangles (vertices closer than cell are made one)
export function lighten(mesh, cell) {
  const g = mesh.geometry, p = g.attributes.position, seen = new Map(), to = new Uint32Array(p.count), index = [];
  for (let i = 0; i < p.count; i++) {
    const key = `${Math.round(p.getX(i) / cell)},${Math.round(p.getY(i) / cell)},${Math.round(p.getZ(i) / cell)}`;
    if (!seen.has(key)) seen.set(key, i);
    to[i] = seen.get(key);
  }
  const src = g.index ? g.index.array : [...Array(p.count).keys()];
  for (let i = 0; i < src.length; i += 3) { const a = to[src[i]], b = to[src[i + 1]], c = to[src[i + 2]]; if (a !== b && b !== c && a !== c) index.push(a, b, c); }
  g.setIndex(index);
}
export const dais = (u, x, z, h) => still(u, [[G.cyl(0.11, 0.12, h, x, floor(z) + h / 2, z, 0, 0, 0, 36), 0xf2ece0], [G.torus(0.11, 0.008, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(x, floor(z) + h, z), 0xd8c8a8]], 'step', { glow: 0.3 });
