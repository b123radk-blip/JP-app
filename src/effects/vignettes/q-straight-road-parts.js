// Props for q-straight-road: a leaning model landscape. Map coordinates: x (from the word) and s (distance up the slope).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

export const Y0 = 0.04, Z0 = 0.28, CY = 0.85, CZ = 0.527, SHORE = 0.76, HORIZON = 0.89;
export const NORMAL = new THREE.Vector3(0, CZ, CY);
export const at = (x, s, lift = 0) => new THREE.Vector3(x, Y0 + s * CY + lift * CZ, Z0 - s * CZ + lift * CY);
export const persp = (s) => 1 - 0.68 * Math.min(1, s / SHORE);      // how small things are at distance s
const left = (s) => 0.17 + 0.14 * s / HORIZON, right = (s) => 1.43 - 0.04 * s / HORIZON;
export const STRAIGHT = 0.87;                                       // x of the straight road
export const winding = new THREE.CatmullRomCurve3([[0.87, 0.06], [0.83, 0.15], [0.68, 0.2], [0.48, 0.2], [0.31, 0.25], [0.37, 0.33], [0.62, 0.35], [0.74, 0.41], [0.66, 0.47], [0.43, 0.46], [0.32, 0.52], [0.43, 0.59], [0.68, 0.59], [0.72, 0.65], [0.55, 0.69], [0.41, 0.69]].map(([x, s]) => new THREE.Vector3(x, s, 0)), false, 'centripetal');

const NOISE = 'float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }';
function surface(u, s0, s1, nx, ns, name, frag, U) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ns; j++) for (let i = 0; i <= nx; i++) {
    const s = s0 + (s1 - s0) * j / ns, x = left(s) + (right(s) - left(s)) * i / nx, p = at(x, s).multiplyScalar(u);
    pos.push(p.x, p.y, p.z); uv.push(x, s);
    if (i < nx && j < ns) { const a = j * (nx + 1) + i, b = a + nx + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; const float T = 6.2831853; ${NOISE} void main(){ vec3 c; ${frag} gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n}` }));
  m.name = name; return m;
}
const rgb = (h) => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
export function land(u, U) {
  return surface(u, 0, SHORE + 0.005, 40, 24, 'fields', `
    vec2 w = q + vec2(.025 * sin(q.y * 13.), .02 * sin(q.x * 9.));
    vec2 g = w * vec2(5.6, 9.); g.x += .5 * h2(vec2(floor(g.y), 3.)); vec2 id = floor(g), f = fract(g); float h = h2(id);
    c = h < .22 ? ${rgb(0x4f8f2e)} : h < .44 ? ${rgb(0x6faa35)} : h < .6 ? ${rgb(0x9cbc3c)} : h < .74 ? ${rgb(0xd9bd45)} : h < .86 ? ${rgb(0x3f7d34)} : ${rgb(0x86b544)};
    float dir = h2(id + 7.) < .5 ? f.x : f.y; c *= 1. + .09 * sin(dir * 44.) + .16 * (n2(q * 90.) - .5);
    float edge = min(min(f.x, 1. - f.x) / 5.6, min(f.y, 1. - f.y) / 9.); c = mix(${rgb(0x2d5a24)}, c, smoothstep(.001, .006, edge));
    for (int i = 0; i < 3; i++) { float k = float(i); vec2 m = vec2(mod(ph + k / 3., 1.) * 2. - .2, .18 + .23 * k); vec2 d = (q - m) * vec2(1., 1.9);
      c *= 1. - .3 * (1. - smoothstep(.07, .2, length(d) + .09 * (n2(q * 11. + k) - .5))); }
    c = mix(c, ${rgb(0xa9cbd6)}, .5 * smoothstep(.35, ${SHORE.toFixed(2)}, q.y));
    c = mix(c, ${rgb(0xead9a6)}, smoothstep(${(SHORE - 0.03).toFixed(3)}, ${(SHORE - 0.018).toFixed(3)}, q.y + .008 * sin(q.x * 31.)));`, U);
}
export function sea(u, U) {
  return surface(u, SHORE, HORIZON, 30, 6, 'sea', `
    float k = (q.y - ${SHORE.toFixed(2)}) / ${(HORIZON - SHORE).toFixed(2)};
    c = mix(${rgb(0x1668b4)}, ${rgb(0x0f4c94)}, k); c += .05 * sin(q.y * 420. + sin(q.x * 40.) * 2. + T * ph * 3.);
    float path = exp(-pow((q.x - 1.0) / (.07 + .06 * (1. - k)), 2.));
    vec2 g = q * vec2(70., 130.); float h = h2(floor(g)); float tw = .5 + .5 * sin(T * ph * floor(4. + h * 5.) + h * 40.);
    float dot = 1. - smoothstep(.15, .5, length((fract(g) - .5) * vec2(.8, 1.4)));
    c += vec3(1., .98, .9) * (dot * tw * (path * step(.35, h) + .12 * step(.9, h)) + .16 * path * k);
    c = mix(vec3(.9, .95, .95), c, smoothstep(0., .1, k + .025 * sin(q.x * 60. + T * ph * 2.)));`, U);
}
// a ribbon along points [x, s]; width(s), a lift above the fields
function ribbon(pts, width, lift, color, list, off = 0) {
  const pos = [], idx = [];
  pts.forEach(([x, s], i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b[0] - a[0], ts = b[1] - a[1], l = Math.hypot(tx, ts) || 1, w = width(s) / 2;
    for (const k of [off - 1, off + 1]) { const p = at(x - ts / l * w * k, s + tx / l * w * k, lift); pos.push(p.x, p.y, p.z); }
    if (i) { const n = i * 2; idx.push(n - 2, n - 1, n, n, n - 1, n + 1); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  list.push([g, color]);
}
export function roads(u) {
  const list = [], line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  const wind = winding.getSpacedPoints(260).map((p) => [p.x, p.y]), ww = (s) => 0.058 * persp(s) + 0.01;
  ribbon(wind, (s) => ww(s) + 0.01, 0.003, 0x5b4425, list); ribbon(wind, ww, 0.0045, 0xd2a868, list);
  const sw = (s) => 0.185 * persp(s), main = line([STRAIGHT, 0], [STRAIGHT, SHORE - 0.015], 40);
  ribbon(main, (s) => sw(s) + 0.016, 0.006, 0x25303a, list);
  ribbon(main, sw, 0.0075, 0xd9d8cf, list);
  ribbon(main, (s) => sw(s) * 0.82, 0.0085, 0x9aa0aa, list);
  ribbon(main, (s) => sw(s) * 0.14, 0.0095, 0xffffff, list);
  return still(u, list, 'roads', { glow: 0.42 });
}
// round trees and tiny farmhouses, all one mesh each
const SPOTS = [[1.09, 0.1], [1.32, 0.19], [1.16, 0.31], [1.34, 0.42], [1.03, 0.42], [1.24, 0.53], [1.07, 0.61], [1.32, 0.65], [1.02, 0.7], [0.23, 0.11], [0.54, 0.075], [0.22, 0.42], [0.79, 0.55], [0.24, 0.66], [0.76, 0.71]];
export function trees(u) {
  const list = [];
  SPOTS.forEach(([x, s], i) => {
    for (let k = 0; k < (i % 3 === 0 ? 3 : 1 + (i % 2)); k++) {
      const p = at(x + k * 0.038 * persp(s), s + (k === 1 ? 0.025 : 0)), r = (0.036 - k * 0.006) * (0.45 + 0.55 * persp(s)) * (0.85 + 0.3 * rand(i, k)), green = [0x2f6b2a, 0x3d7d2c, 0x275c2e][(i + k) % 3];
      const ball = (dx, dy, dz, q, c) => list.push([new THREE.SphereGeometry(r * q, 14, 10).translate(p.x + dx * r, p.y + dy * r, p.z + dz * r), c]);
      list.push([G.cyl(r * 0.13, r * 0.17, r, p.x, p.y + r * 0.4, p.z, 0, 0, 0, 7), 0x5a3a20]);
      ball(0, 1.45, 0, 1, green); ball(-0.55, 1.15, 0.25, 0.7, green); ball(0.55, 1.2, 0.2, 0.72, green); ball(0.1, 1.95, 0.25, 0.62, 0x5a9a38);
    }
  });
  return still(u, list, 'trees', { glow: 0.2 });
}
export function houses(u) {
  const list = [];
  [[1.21, 0.13, -0.4], [1.13, 0.46, 0.5], [1.26, 0.71, -0.3], [0.33, 0.1, 0.5], [0.23, 0.565, 0.3]].forEach(([x, s, a], i) => {
    const k = 0.4 + 0.6 * persp(s), p = at(x, s), roof = new THREE.Shape();
    roof.moveTo(-0.031, 0); roof.lineTo(0, 0.03); roof.lineTo(0.031, 0); roof.closePath();
    const put = (g, c) => list.push([g.scale(k * 1.25, k * 1.25, k * 1.25).rotateY(a).translate(p.x, p.y + 0.004, p.z), c]);
    put(rbox(0.084, 0.044, 0.05, 0.006, 2).translate(0, 0.022, 0), 0xf4eee0);
    put(new THREE.ExtrudeGeometry(roof, { depth: 0.092, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }).translate(0, 0, -0.046).rotateY(Math.PI / 2).translate(0, 0.043, 0), [0xb9472f, 0x8f3a2c, 0x4a5a70][i % 3]);
    put(rbox(0.01, 0.026, 0.01, 0.0012, 1).translate(0.022, 0.068, 0), 0x9a6a50);
    for (const wx of [-0.024, 0.024]) put(rbox(0.012, 0.014, 0.003, 0.0012, 1).translate(wx, 0.026, 0.026), 0x34465a);
    put(rbox(0.013, 0.026, 0.003, 0.0012, 1).translate(0, 0.013, 0.026), 0x6a4426);
  });
  list.push([rbox(right(0) - left(0), 0.042, 0.016, 0.006, 2).translate((left(0) + right(0)) / 2, 0.021, Z0), 0x7a5330]);   // the model's front edge
  return still(u, list, 'houses', { glow: 0.25 });
}
export function lighthouse(u) {
  const list = [], h = 0.2, r = (y) => 0.034 - 0.015 * y / h;
  list.push([new THREE.SphereGeometry(0.05, 20, 10).scale(1.25, 0.4, 0.8), 0x7a7468]);
  [[0, 0.04, 0xf6f1e6], [0.04, 0.075, 0xc53a2c], [0.075, 0.11, 0xf6f1e6], [0.11, 0.145, 0xc53a2c], [0.145, 0.165, 0xf6f1e6]].forEach(([a, b, c]) => list.push([G.cyl(r(b), r(a), b - a, 0, (a + b) / 2 + 0.01, 0, 0, 0, 0, 28), c]));
  list.push([G.cyl(0.03, 0.026, 0.008, 0, 0.179, 0, 0, 0, 0, 28), 0x2a3038], [G.torus(0.028, 0.002, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.197, 0), 0x2a3038]);
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.2; list.push([G.cyl(0.0022, 0.0022, 0.034, Math.cos(a) * 0.017, 0.2, Math.sin(a) * 0.017, 0, 0, 0, 6), 0x2a3038]); }
  list.push([G.dome(0.025, 0.022, 0, 0.216, 0), 0xb33226], [G.sphere(0.006, 0, 0.243, 0), 0x2a3038]);
  const g = still(u, list, 'lighthouse', { glow: 0.3 });
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * u, 0.014 * u, 0.028 * u, 16), new THREE.MeshBasicMaterial({ color: 0x8a96a0 })); lamp.name = 'lamp'; lamp.position.y = 0.2 * u; g.add(lamp);
  g.userData.lamp = lamp.material; return g;
}
// a small rounded car, nose toward +x, standing on y = 0
export function car(u, color) {
  const list = [[pillow(0.15, 0.042, 0.082, 0.45).translate(0, 0.036, 0), color], [pillow(0.082, 0.04, 0.074, 0.55).translate(-0.014, 0.07, 0), color],
    [pillow(0.052, 0.024, 0.077, 0.35).translate(-0.016, 0.072, 0), 0x22344a], [pillow(0.086, 0.022, 0.058, 0.35).translate(-0.014, 0.072, 0), 0x22344a]];
  for (const z of [-0.04, 0.04]) for (const x of [-0.046, 0.048]) list.push([G.cyl(0.021, 0.021, 0.018, x, 0.021, z, Math.PI / 2, 0, 0, 18), 0x17191e], [G.cyl(0.009, 0.009, 0.02, x, 0.021, z, Math.PI / 2, 0, 0, 12), 0xd8dce0]);
  for (const z of [-0.026, 0.026]) list.push([G.sphere(0.008, 0.074, 0.04, z, 0.5, 1, 1), 0xfff3c0], [G.sphere(0.008, -0.074, 0.04, z, 0.5, 1, 1), 0xff5040]);
  return still(u, list, 'car', { glow: 0.32, roughness: 0.4 });
}
