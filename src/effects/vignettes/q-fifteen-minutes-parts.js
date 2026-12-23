// Props of q-fifteen-minutes: the model country (ground, river, the white path that turns gold), house, school and bell,
// cows, trees, bridge, and the faint clock in the sky with its golden slice.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, pillow } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const clamp = (x) => Math.min(1, Math.max(0, x));
const gauss = (dx, dz, r) => Math.exp(-(dx * dx + dz * dz) / (r * r));
export const base = (x, z) => 0.05 + 0.47 * clamp((0.36 - z) / 0.74) + 0.12 * gauss(x - 1.2, z + 0.2, 0.19) + 0.07 * gauss(x - 0.3, z + 0.3, 0.14) + 0.012 * Math.sin(x * 17) * Math.sin(z * 19 + 1);
export const riverX = (z) => 0.56 + 0.035 * Math.sin(z * 12 + 1);
const valley = (x, z) => 0.034 * Math.pow(clamp(1 - Math.abs(x - riverX(z)) / 0.065), 0.6);
export const bridgeLift = (x, z) => z > 0.1 ? 0.028 * Math.max(0, 1 - ((x - riverX(z)) / 0.085) ** 2) : 0;

function mesh(P, C, I, material, name) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, material); m.name = name; return m;
}
export function ground(u) {
  const P = [], C = [], I = [], NX = 96, NZ = 60, col = new THREE.Color();
  const at = (i, j) => { const a = i / NX * 2 - 1, b = j / NZ * 2 - 1; const x = 0.79 + a * 0.65 * (1 - 0.09 * b ** 8), z = -0.01 + b * 0.37 * (1 - 0.06 * a ** 8); return [x, base(x, z) - valley(x, z), z]; };
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const [x, y, z] = at(i, j); P.push(x * u, y * u, z * u);
    col.set(0x6da33c);
    if (x > 0.72 && x < 1.12 && z > 0.06 && z < 0.21) col.set(0x8fbd45);
    if (((x - 0.33) / 0.15) ** 2 + ((z + 0.08) / 0.09) ** 2 < 1) col.set(Math.sin(x * 150 + z * 60) > 0 ? 0xd9b64a : 0xc6a23c);
    if (((x - 0.95) / 0.13) ** 2 + ((z + 0.3) / 0.06) ** 2 < 1) col.set(Math.sin(x * 130 - z * 80) > 0 ? 0x9a8a3c : 0x86a83c);
    if (valley(x, z) > 0.008) col.set(0x6b6a3c);
    col.multiplyScalar(0.9 + 0.12 * Math.sin(x * 31 + z * 13) * Math.sin(z * 43 - x * 7) + 0.06 * rand(i * 7 + j, 1));
    C.push(col.r, col.g, col.b);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  // the cut sides of the model: turf lip, then earth down to the floor
  const edge = [];
  for (let i = 0; i <= NX; i++) edge.push(at(i, NZ));
  for (let j = NZ - 1; j >= 0; j--) edge.push(at(NX, j));
  for (let i = NX - 1; i >= 0; i--) edge.push(at(i, 0));
  for (let j = 1; j <= NZ; j++) edge.push(at(0, j));
  for (const [c0, c1, f0, f1] of [[0x517c2c, 0x517c2c, 0, 1], [0x8a5c34, 0x4c2e1a, 1, 2]]) {
    const s = P.length / 3;
    for (const [x, y, z] of edge) for (const [c, f] of [[c0, f0], [c1, f1]]) { col.set(c); P.push(x * u, (f === 0 ? y : f === 1 ? y - 0.016 : -0.02) * u, z * u); C.push(col.r, col.g, col.b); }
    for (let k = 0; k < edge.length - 1; k++) { const a = s + k * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  return mesh(P, C, I, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), 'country');
}

// a ribbon along a list of [x, y, z]; aS 0..1 along it, aE -1..1 across it
function ribbon(u, pts, w, material, name) {
  const P = [], S = [], E = [], I = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, W = w * (0.75 + 0.6 * Math.abs(dx) / l);
    for (const e of [-1, 0, 1]) { P.push((p[0] - dz / l * e * W) * u, p[1] * u, (p[2] + dx / l * e * W) * u); S.push(i / (pts.length - 1)); E.push(e); }
    if (i) { const k = i * 3; I.push(k - 3, k - 2, k, k, k - 2, k + 1, k - 2, k - 1, k + 1, k + 1, k - 1, k + 2); }
  });
  const m = mesh(P, null, I, material, name); m.geometry.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1)); m.geometry.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1)); return m;
}
const shader = (U, body, extra = {}) => new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, ...extra,
  vertexShader: 'attribute float aS, aE; varying float s, e; void main(){ s = aS; e = aE; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform float prog, gold, ph; varying float s, e; void main(){ ${body}\n#include <colorspace_fragment>\n}` });
export function path(u, pts) {
  const U = { prog: { value: 0 }, gold: { value: 1 }, ph: { value: 0 } }, g = new THREE.Group(); g.name = 'path'; g.userData.u = U;
  const way = ribbon(u, pts, 0.027, shader(U, `vec3 c = vec3(.86,.83,.74); float on = step(s, prog) * gold; c = mix(c, vec3(1., .29, .0), on); c *= 1. - .22 * smoothstep(.6, 1., abs(e)); gl_FragColor = vec4(c, 1.);`), 'way');
  const halo = ribbon(u, pts.map(([x, y, z]) => [x, y + 0.003, z]), 0.066, shader(U, `float a = step(s, prog) * gold * pow(1. - abs(e), 1.6) * .6; gl_FragColor = vec4(1., .22, .0, a);`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 'way-glow');
  g.add(way, halo); return g;
}
export function river(u) {
  const U = { prog: { value: 0 }, gold: { value: 0 }, ph: { value: 0 } };
  const pts = Array.from({ length: 80 }, (_, i) => { const z = -0.36 + i / 79 * 0.715; return [riverX(z), base(riverX(z), z) - 0.017, z]; });
  const m = ribbon(u, pts, 0.044, shader(U, `vec3 c = vec3(.07,.28,.48); float w = sin(s * 130. - ph * 6.2831853 * 14. + e * 3.) * sin(s * 47. - ph * 6.2831853 * 8. - e * 5.); c += vec3(.35,.45,.5) * smoothstep(.55, 1., w); gl_FragColor = vec4(c, 1.);`), 'river');
  m.userData.u = U; return m;
}
export function bridge(u, x, z, turn) {
  const parts = [], y = (dx) => 0.028 * (1 - (dx / 0.085) ** 2);
  for (let i = -6; i <= 6; i++) { const dx = i * 0.0135; parts.push([rbox(0.0135, 0.014, 0.062, 0.003).translate(dx, y(dx) - 0.008, 0), i % 2 ? 0x9a6a3c : 0x86592f]); }
  for (const s of [-1, 1]) {
    parts.push([tube([-0.082, -0.04, 0, 0.04, 0.082].map((dx) => [dx, y(dx) + 0.032, s * 0.032]), 0.0048), 0xc8452c]);
    for (const dx of [-0.08, -0.04, 0, 0.04, 0.08]) parts.push([G.cyl(0.0045, 0.0045, 0.04, dx, y(dx) + 0.012, s * 0.032), 0xc8452c]);
  }
  const m = still(u, parts, 'bridge', { glow: 0.15 }); m.position.set(x * u, base(x, z) * u, z * u); m.rotation.y = turn; return m;
}

const gable = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); return G.extrude(s, d).center().translate(0, h / 2, 0); };
const slope = (w, h, d, y, x = 0) => [-1, 1].map((s) => rbox(Math.hypot(w / 2, h) + 0.012, 0.014, d, 0.005).rotateZ(-s * Math.atan2(h, w / 2)).translate(x + s * w / 4, y + h / 2 + 0.006, 0));
const window_ = (x, y, z, w = 0.026, h = 0.032) => [[rbox(w + 0.008, h + 0.008, 0.006, 0.002).translate(x, y, z), 0xfdf6e8], [rbox(w, h, 0.006, 0.001).translate(x, y, z + 0.002), 0x3d6a8c], [rbox(0.003, h, 0.006, 0.001).translate(x, y, z + 0.004), 0xfdf6e8]];
export function house(u) {
  const parts = [[rbox(0.17, 0.15, 0.11, 0.008).translate(0, 0.075, 0), 0xf3e2c0], [gable(0.17, 0.075, 0.11), 0xf3e2c0]];
  parts[1][0].translate(0, 0.147, 0);
  parts.push(...slope(0.19, 0.084, 0.135, 0.142).map((g) => [g, 0xb5452e]), [rbox(0.05, 0.11, 0.01, 0.003).translate(-0.012, 0.055, 0.055), 0x6b3f22], [ball(0.005, 0.004, 0.055, 0.062), 0xe8b93a],
    ...window_(0.05, 0.085, 0.055), [rbox(0.028, 0.07, 0.028, 0.004).translate(0.045, 0.21, -0.02), 0x8a4a38], [rbox(0.08, 0.012, 0.04, 0.003).translate(-0.012, 0.004, 0.072), 0x9a9488]);
  return still(u, parts, 'house', { glow: 0.16 });
}
export function school(u) {
  const g = new THREE.Group(); g.name = 'school';
  const parts = [[rbox(0.29, 0.14, 0.11, 0.007).translate(0, 0.07, 0), 0xf7efdc], [rbox(0.31, 0.12, 0.13, 0.008).translate(0, -0.055, 0), 0x9a9488],
    [rbox(0.32, 0.018, 0.135, 0.006).translate(0, 0.145, 0), 0x3f5872], [rbox(0.29, 0.03, 0.095, 0.012).translate(0, 0.162, 0), 0x4a6785],
    [rbox(0.094, 0.215, 0.115, 0.007).translate(0, 0.108, 0.006), 0xf7efdc], [rbox(0.11, 0.012, 0.13, 0.004).translate(0, 0.218, 0.006), 0xfdf6e8],
    [rbox(0.056, 0.098, 0.008, 0.003).translate(0, 0.049, 0.063), 0x6b3f22], [rbox(0.003, 0.098, 0.008, 0.001).translate(0, 0.049, 0.066), 0x3a2010],
    [G.torus(0.028, 0.006, Math.PI, 0, 0.098, 0.065), 0x3f5872], [rbox(0.09, 0.012, 0.03, 0.003).translate(0, 0.004, 0.075), 0x9a9488]];
  for (const x of [-0.115, -0.072, 0.072, 0.115]) parts.push(...window_(x, 0.085, 0.056));
  parts.push(...window_(0, 0.165, 0.065, 0.03, 0.03));
  for (const x of [-0.04, 0.04]) for (const z of [-0.03, 0.042]) parts.push([rbox(0.014, 0.09, 0.014, 0.003).translate(x, 0.269, z), 0xf7efdc]);
  parts.push([rbox(0.11, 0.012, 0.11, 0.004).translate(0, 0.318, 0.006), 0xfdf6e8], [new THREE.ConeGeometry(0.084, 0.075, 4, 1).rotateY(Math.PI / 4).translate(0, 0.361, 0.006), 0x3f5872], [ball(0.01, 0, 0.405, 0.006), 0xe8b93a]);
  g.add(still(u, parts, 'school-house', { glow: 0.16 }));
  const bell = new THREE.Group(); bell.name = 'bell'; bell.position.set(0, 0.31 * u, 0.03 * u);
  bell.add(still(u, [[G.lathe([[0, 0], [0.012, -0.002], [0.018, -0.016], [0.022, -0.036], [0.031, -0.048], [0.027, -0.05], [0, -0.046]], 0, 0, 0), 0xf2b428], [ball(0.008, 0, -0.053, 0), 0x6a4a18]], 'bell-metal', { glow: 0.35 }));
  g.add(bell); g.userData.bell = bell; return g;
}
export function cow(u, grazing) {
  const W = 0xf6f1e8, B = 0x35241c, PINK = 0xe79a92;
  const parts = [[pillow(0.12, 0.072, 0.066, 0.75).translate(0, 0.074, 0), W]];
  for (const [x, y, z, sx, sy] of [[-0.025, 0.096, 0.02, 1.2, 0.8], [0.032, 0.072, 0.027, 0.8, 1], [0.02, 0.104, -0.008, 1, 0.55]]) parts.push([ball(0.022, x, y, z, sx, sy, 0.65), B]);
  for (const x of [-0.04, 0.04]) for (const z of [-0.02, 0.02]) parts.push([G.cyl(0.011, 0.009, 0.05, x, 0.028, z), W], [G.cyl(0.0095, 0.0095, 0.012, x, 0.005, z), B]);
  parts.push([tube([[0.058, 0.095, 0], [0.074, 0.07, 0], [0.072, 0.035, 0]], 0.004), W], [ball(0.008, 0.072, 0.03, 0), B]);
  const hy = grazing ? 0.048 : 0.112, hx = grazing ? -0.082 : -0.073;
  parts.push([tube([[-0.045, 0.085, 0], [hx + 0.012, hy, 0]], 0.022), W], [ball(0.031, hx, hy, 0, 1, 0.95, 0.95), W], [ball(0.022, hx - 0.022, hy - 0.014, 0, 0.9, 0.75, 1.05), PINK], [ball(0.016, hx + 0.004, hy + 0.012, 0.018, 1, 0.9, 0.8), B]);
  for (const s of [-1, 1]) parts.push([ball(0.013, hx + 0.008, hy + 0.012, s * 0.036, 0.7, 0.55, 1.2), s > 0 ? B : W], [tube([[hx + 0.004, hy + 0.025, s * 0.012], [hx, hy + 0.046, s * 0.022]], 0.0045), 0xd9c79a],
    [ball(0.005, hx - 0.022, hy + 0.008, s * 0.019), 0x140c06], [ball(0.0035, hx - 0.042, hy - 0.012, s * 0.009), 0x7a3f3a]);
  return still(u, parts, 'cow', { glow: 0.15 });
}
export function trees(u, list) {   // [x, z, size, kind] kind 0 round, 1 fir
  const parts = [];
  list.forEach(([x, z, k, fir], i) => {
    const y = base(x, z) - valley(x, z), green = [0x2f6b2c, 0x3f8232, 0x24583a][i % 3];
    parts.push([G.cyl(0.008 * k, 0.011 * k, 0.05 * k, x, y + 0.02 * k, z), 0x6b4526]);
    if (fir) parts.push([G.lathe([[0, 0], [0.042, 0.004], [0.018, 0.045], [0.033, 0.047], [0.012, 0.086], [0.022, 0.089], [0.004, 0.13], [0, 0.132]].map(([r, h]) => [r * k, h * k]), x, y + 0.028 * k, z), green]);
    else for (const [dx, dy, r] of [[0, 0.085, 0.038], [-0.025, 0.065, 0.028], [0.026, 0.068, 0.027]]) parts.push([ball(r * k, x + dx * k, y + dy * k, z + rand(i, dx * 99 | 0) * 0.008), green]);
  });
  return still(u, parts, 'trees', { glow: 0.14 });
}

// the clock in the sky: pale face, rim, sixty marks, a golden slice from twelve, one hand
export function clock(u, R = 0.2) {
  const g = new THREE.Group(); g.name = 'clock';
  const U = { ang: { value: 0 }, gold: { value: 1 } };
  const face = new THREE.Mesh(new THREE.CircleGeometry(R * u, 72), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ang, gold; varying vec2 q; void main(){ float r = length(q), a = atan(q.x, q.y); if (a < 0.) a += 6.2831853;
      vec4 c = vec4(vec3(.93,.95,1.), .62);
      if (a < ang && r < .97) c = mix(c, vec4(1., .50, .012, .97), gold);
      gl_FragColor = c;\n#include <colorspace_fragment>\n}` }));
  face.name = 'clock-face'; g.add(face);
  const parts = [[G.torus(R, 0.01, Math.PI * 2, 0, 0, 0), 0xf8f4ea]];
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big = i % 5 === 0, q = i % 15 === 0, l = q ? 0.04 : big ? 0.028 : 0.009, r = R - 0.02 - l / 2;
    parts.push([rbox(q ? 0.011 : big ? 0.007 : 0.003, l, 0.004, 0.0015, 1).rotateZ(-a).translate(Math.sin(a) * r, Math.cos(a) * r, 0.004), 0x2c3a58]); }
  g.add(still(u, parts, 'clock-marks', { glow: 0.45 }));
  const hand = new THREE.Group(); hand.name = 'clock-hand';
  hand.add(still(u, [[rbox(0.013, R * 0.86, 0.006, 0.003).translate(0, R * 0.38, 0.014), 0x1d2842]], 'minute-hand', { glow: 0.3 }));
  g.add(hand, still(u, [[ball(0.017, 0, 0, 0.018), 0x1d2842]], 'clock-pin', { glow: 0.3 }));
  g.userData = { u: U, hand }; return g;
}
