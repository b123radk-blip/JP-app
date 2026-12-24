// Props of 高校生: the grassy embankment, the river, the sunset sun, the railway bridge and train, school things and bicycle.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, tube, ball, ring, lathe, sheet, lerp } from './toy-people-kit.js';
import { AGES, profile, radiusAt, DEPTH } from './toy-people-body.js';
import { rbox } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';

const GROUND = [[-0.24, 0.05], [-0.17, 0.13], [-0.08, 0.165], [0.0, 0.14], [0.1, 0.105], [0.22, 0.05], [0.33, 0.012], [0.38, 0]];
export function yAt(z) {
  if (z <= GROUND[0][0]) return GROUND[0][1];
  for (let i = 1; i < GROUND.length; i++) if (z <= GROUND[i][0]) { const [a, b] = GROUND[i - 1], [c, d] = GROUND[i]; return lerp(b, d, (z - a) / (c - a)); }
  return 0;
}
export function bank(u) {
  const g = sheet(60, 36, (s, t) => {
    const x = lerp(0.13, 1.56, s), z = lerp(-0.24, 0.38, t), end = Math.min(1, Math.min(s, 1 - s) / 0.07);
    const bumpy = 0.006 * Math.sin(x * 31 + z * 17) * Math.sin(z * 41 - x * 9);
    return [x, Math.max(0, yAt(z) * Math.sqrt(end * (2 - end)) + bumpy * end), z];
  });
  const p = g.attributes.position, col = [], a = new THREE.Color(0x56702a), b = new THREE.Color(0x9a9436), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    c.copy(a).lerp(b, 0.5 + 0.3 * Math.sin(x * 19 + z * 7) + 0.2 * Math.sin(x * 7 - z * 29));
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.scale(u, u, u); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide })); m.name = 'bank';
  return m;
}
export function grass(u, N = 260) {
  const blade = new THREE.ConeGeometry(0.0045, 0.045, 5, 3).translate(0, 0.0225, 0).scale(u, u, u);
  const d = many([[blade, 0xb8a844]], N, 0.35); d.name = 'grass';
  return d;
}

const VERT = 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
function flat(w, h, frag, name, order) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, transparent: true, depthWrite: false,
    fragmentShader: `uniform float ph; varying vec2 q; const float T = 6.2831853; void main(){ ${frag}\n#include <colorspace_fragment>\n}` }));
  m.name = name; m.renderOrder = order; m.userData.phase = U.ph;
  return m;
}
// the river: gold water, slow glitter, the sun's road on it (sx: where, 0..1 across)
export const river = (u, sx) => flat(1.4 * u, 0.34 * u, `
  float y = q.y, far = y;
  vec3 c = mix(vec3(.16,.14,.22), vec3(.95,.55,.2), smoothstep(0.,1.,far));
  float w = sin(q.y * 95. + sin(q.x * 17. + ph * T) * 2.) * sin(q.x * 41. - ph * T * 2. + q.y * 30.);
  c += vec3(.16,.09,.03) * w;
  float road = exp(-pow((q.x - ${sx.toFixed(3)}) / (.05 + .1 * (1. - y)), 2.));
  float g = smoothstep(.15, .9, sin(q.y * 150. + sin(q.x * 60. + ph * T * 3.) * 1.6) * .5 + .5 * sin(q.x * 90. + q.y * 40. - ph * T * 2.));
  c = mix(c, vec3(1.,.85,.45), road * (.35 + .65 * g));
  float a = smoothstep(0., .09, q.x) * smoothstep(1., .93, q.x);
  gl_FragColor = vec4(c, a);`, 'river', -3);
export const sun = (u, r) => flat(r * 5 * u, r * 5 * u, `
  float d = length(q - .5) * 5.;
  float disc = smoothstep(1.02, .98, d);
  vec3 c = mix(vec3(1.,.42,.1), vec3(1.,.82,.36), smoothstep(1., -.6, (q.y - .5) * 5. * -1. + d * .2));
  float halo = .55 * pow(max(0., 1. - (d - 1.) / 1.5), 2.);
  gl_FragColor = vec4(mix(vec3(1.,.5,.18), c, disc), max(disc, halo * (1. - disc)));`, 'sun', -5);

export function farBank(u) {
  const list = [];
  for (let i = 0; i < 26; i++) {
    const x = 0.27 + i * 0.049, r = 0.024 + 0.014 * Math.abs(Math.sin(i * 2.3));
    list.push([ball(r, x, 0.362 + 0.004 * Math.sin(i * 1.7), 0, 1.5, 0.8, 0.4, 12), 0x4a2c3c]);
  }
  return still(u, list, 'far-bank', { glow: 0.25 });
}
export function bridge(u) {
  const col = 0x3a2230, list = [[rbox(1.25, 0.022, 0.03, 0.004).translate(0.87, 0.455, 0), col], [rbox(1.25, 0.008, 0.02, 0.004).translate(0.87, 0.432, 0), col]];
  for (let x = 0.3; x < 1.5; x += 0.19) list.push([rbox(0.028, 0.12, 0.028, 0.004).translate(x, 0.385, 0), col]);
  for (let x = 0.3; x < 1.4; x += 0.19) list.push([tube([[x, 0.405, 0], [x + 0.095, 0.438, 0], [x + 0.19, 0.405, 0]], 0.0055, 8), col]);
  return still(u, list, 'bridge', { glow: 0.2 });
}
export function train(u) {
  const list = [];
  for (let i = 0; i < 3; i++) {
    const x = i * 0.122 - 0.122;
    list.push([rbox(0.116, 0.062, 0.035, 0.012).translate(x, 0.5, 0), 0x2f7a5a], [rbox(0.118, 0.014, 0.037, 0.005).translate(x, 0.533, 0), 0x1c3a2e]);
    for (let j = -2; j <= 2; j++) list.push([rbox(0.015, 0.022, 0.004, 0.0015).translate(x + j * 0.02, 0.508, 0.018), 0xffd878]);
    for (const s of [-0.038, 0.038]) list.push([ball(0.01, x + s, 0.47, 0.012, 1, 1, 0.6, 8), 0x1c1018]);
  }
  return still(u, list, 'train', { glow: 0.45 });
}

// a loosened navy tie and an open collar, for the torso of an adult toy (space: from the hips)
export function collarTie(u, skin) {
  const A = AGES.adult, P = profile(A), L = A.neck - A.hip, zf = (y) => radiusAt(P, y) * DEPTH + 0.006;
  const g = new THREE.Group(); g.name = 'tie';
  const flaps = [];
  for (const s of [-1, 1]) flaps.push([tube([[s * 0.008, L - 0.04, zf(L - 0.04) + 0.002], [s * 0.036, L - 0.028, zf(L - 0.028)], [s * 0.045, L + 0.004, zf(L - 0.02) - 0.006]], 0.0085, 14), 0xc8ccda]);
  flaps.push([tube([[0, L - 0.04, zf(L - 0.04)], [0, L * 0.5, zf(L * 0.5) - 0.002], [0, 0.03, zf(0.03) - 0.002]], 0.0022, 14), 0xb4b8c6]);
  g.add(still(u, flaps, 'collar'));
  const pivot = new THREE.Group(); pivot.name = 'tie-pivot'; pivot.position.set(0, (L - 0.048) * u, (zf(L - 0.048) + 0.007) * u);
  pivot.add(still(u, [[ball(0.017, 0, 0, 0, 1.05, 0.85, 0.6, 14), 0x1d2a66], [pillow(0.031, 0.125, 0.009, 0.55).translate(0, -0.07, 0.002), 0x253680],
    [ball(0.017, 0, -0.13, 0.002, 0.9, 1.1, 0.3, 14), 0x253680], [pillow(0.032, 0.008, 0.011, 0.4).translate(0, -0.075, 0.002), 0x8a94c8]], 'tie-blade'));
  g.add(pivot);
  return { group: g, pivot };
}

export function bag(u) {
  const c = 0x1c2444;
  return still(u, [[rbox(0.17, 0.11, 0.06, 0.0140).translate(0, 0.055, 0), c], [rbox(0.172, 0.05, 0.064, 0.0140).translate(0, 0.085, 0), 0x2a3560],
    [tube([[-0.04, 0.1, 0], [-0.035, 0.14, 0], [0.035, 0.14, 0], [0.04, 0.1, 0]], 0.0075, 20), 0x10152c],
    [ball(0.01, 0, 0.066, 0.033, 1, 1, 0.5), 0xd8b25a], [rbox(0.11, 0.006, 0.066, 0.0024).translate(0, 0.038, 0), 0x3b4878]], 'school-bag');
}
export function bat(u) {
  return still(u, [[lathe([[0, 0], [0.016, 0.002], [0.016, 0.012], [0.008, 0.022], [0.0085, 0.13], [0.016, 0.22], [0.022, 0.32], [0.022, 0.355], [0.015, 0.368], [0, 0.37]], 1, 20), 0xd9a860],
    [G.cyl(0.0095, 0.0095, 0.08, 0, 0.062, 0), 0x2a2430]], 'bat', { glow: 0.25 });
}
export function guitarCase(u) {
  const s = new THREE.Shape();
  s.moveTo(0, 0); s.bezierCurveTo(0.1, 0, 0.11, 0.12, 0.065, 0.165); s.bezierCurveTo(0.045, 0.19, 0.075, 0.21, 0.07, 0.25);
  s.bezierCurveTo(0.064, 0.29, 0.028, 0.29, 0.027, 0.31); s.lineTo(0.026, 0.44); s.bezierCurveTo(0.026, 0.475, -0.026, 0.475, -0.026, 0.44);
  s.lineTo(-0.027, 0.31); s.bezierCurveTo(-0.028, 0.29, -0.064, 0.29, -0.07, 0.25); s.bezierCurveTo(-0.075, 0.21, -0.045, 0.19, -0.065, 0.165); s.bezierCurveTo(-0.11, 0.12, -0.1, 0, 0, 0);
  return still(u, [[G.slab(s, 0.05, 0.012), 0x1c161c], [pillow(0.02, 0.06, 0.02, 0.4).translate(0.0, 0.22, 0.045), 0x6a4632],
    [ball(0.009, 0.05, 0.13, 0.042, 1, 1, 0.5), 0xd8b25a], [ball(0.009, -0.05, 0.13, 0.042, 1, 1, 0.5), 0xd8b25a], [ball(0.008, 0, 0.4, 0.042, 1, 1, 0.5), 0xd8b25a]], 'guitar-case', { glow: 0.3 });
}
export function books(u) {
  const list = [];
  [[0x8c2f2a, 0, 0], [0x2d6a62, 0.008, 0.12], [0xc58a2c, -0.004, -0.1], [0x2c3e74, 0.004, 0.06]].forEach(([c, x, r], i) => {
    const y = 0.014 + i * 0.027;
    list.push([rbox(0.13, 0.025, 0.095, 0.002).rotateY(r).translate(x, y, 0), c], [rbox(0.122, 0.017, 0.099, 0.002).rotateY(r).translate(x + 0.006, y, 0), 0xf2e8d0]);
    list.push([rbox(0.13, 0.005, 0.101, 0.002).rotateY(r).translate(x, y + 0.011, 0), c]);
  });
  list.push([G.cyl(0.024, 0.024, 0.072, 0.11, 0.04, 0.03), 0xd8483a], [G.cyl(0.0245, 0.0245, 0.02, 0.11, 0.042, 0.03), 0xf4efe4], [G.cyl(0.02, 0.024, 0.006, 0.11, 0.079, 0.03), 0xc9ccd0], [G.cyl(0.024, 0.02, 0.006, 0.11, 0.003, 0.03), 0xc9ccd0]);
  return still(u, list, 'books-and-can');
}
export function bicycle(u) {
  const R = 0.095, m = 0x2a2a36, f = 0x9a2f34, list = [], seg = (a, b, r = 0.0075, c = f) => list.push([tube([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], b], r, 8), c]);
  for (const x of [-0.14, 0.14]) {
    list.push([new THREE.TorusGeometry(R, 0.01, 10, 40).translate(x, R, 0), 0x1c1a20], [new THREE.TorusGeometry(R - 0.014, 0.003, 8, 40).translate(x, R, 0), 0xc8ccd4], [ball(0.012, x, R, 0), 0xc8ccd4]);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; seg([x, R, 0], [x + Math.cos(a) * (R - 0.015), R + Math.sin(a) * (R - 0.015), 0], 0.0016, 0xa8acb8); }
  }
  seg([-0.14, R, 0], [-0.01, 0.085, 0]); seg([-0.01, 0.085, 0], [-0.05, 0.215, 0]); seg([-0.14, R, 0], [-0.05, 0.2, 0]); seg([-0.05, 0.19, 0], [0.09, 0.2, 0]);
  seg([-0.01, 0.085, 0], [0.095, 0.19, 0]); seg([0.14, R, 0], [0.085, 0.245, 0]);
  list.push([pillow(0.07, 0.02, 0.028, 0.6).translate(-0.055, 0.228, 0), m], [tube([[0.11, 0.245, -0.04], [0.085, 0.262, -0.01], [0.085, 0.262, 0.01], [0.055, 0.252, 0.045]], 0.008, 24), m]);
  list.push([pillow(0.075, 0.055, 0.06, 0.25).translate(0.155, 0.22, 0), 0x6c6a72], [new THREE.TorusGeometry(0.028, 0.004, 8, 24).translate(-0.01, 0.085, 0.012), m]);
  list.push([pillow(0.035, 0.36, 0.035, 0.3).translate(-0.02, 0.17, -0.06), 0x6a4630], [ball(0.022, -0.02, 0.35, -0.06), 0x6a4630]);
  return still(u, list, 'bicycle', { glow: 0.3 });
}
