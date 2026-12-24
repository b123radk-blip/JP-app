// 両方 props: two giant cones (strawberry, chocolate), the shelf and its rings, the pastel cart with a striped parasol,
// a gull, a briefcase, the promenade, the white railing and the sea behind. Unit space (u = 1).
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe, sheet, V3 } from './toy-people-kit.js';
import { rand } from './timeline.js';
import { rbox } from './scene-kit.js';

export const PINK = 0xe8487c, CHOC = 0x4a2316;

// a giant cone, origin at its tip; about 0.27 tall
export function cone(u, color, chip, seed) {
  const list = [[lathe([[0.001, 0], [0.012, 0.008], [0.047, 0.145], [0.052, 0.148], [0.053, 0.16], [0.046, 0.163]], 1, 40), 0xd99a4a]];
  for (let k = 0; k < 8; k++) for (const s of [1, -1]) {
    const pts = []; for (let i = 0; i <= 10; i++) { const f = i / 10, y = 0.01 + 0.132 * f, r = 0.012 + 0.035 * Math.max(0, (y - 0.008) / 0.137) + 0.0006, a = k * Math.PI / 4 + s * f * 1.9; pts.push([r * Math.sin(a), y, r * Math.cos(a)]); }
    list.push([tube(pts, 0.0022, 14), 0xa9702e]);
  }
  // the scoop: a ball with soft lumps, sitting in a ruffled foot
  const sc = new THREE.SphereGeometry(0.064, 48, 32), p = sc.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.035 * Math.sin(x * 130 + seed) * Math.sin(y * 115 + seed * 2) * Math.sin(z * 125);
    p.setXYZ(i, x * k, y * k * 0.98, z * k);
  }
  sc.computeVertexNormals(); list.push([sc.translate(0, 0.21, 0), color]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; list.push([ball(0.0165 + 0.004 * rand(i, seed), 0.049 * Math.sin(a), 0.168 + 0.005 * rand(i, seed + 1), 0.049 * Math.cos(a), 1, 0.85, 1, 12), color]); }
  for (let i = 0; i < 34; i++) {
    const a = rand(i, seed + 2) * Math.PI * 2, b = rand(i, seed + 3) * 1.6 - 0.35, r = 0.0645;
    list.push([new THREE.SphereGeometry(1, 8, 6).scale(0.0058, 0.0046, 0.0045).rotateY(a).translate(r * Math.cos(b) * Math.sin(a), 0.21 + r * Math.sin(b), r * Math.cos(b) * Math.cos(a)), chip]);
  }
  return still(u, list, 'cone', { roughness: 0.4, glow: 0.3 });
}

// the serving shelf in front of the buyer, with two chrome rings the cones stand in (at x = xa, xb), top at y
export function shelf(u, x0, x1, y, z, xa, xb) {
  const list = [[rbox(x1 - x0, 0.026, 0.13, 0.01).translate((x0 + x1) / 2, y - 0.013, z), 0xfff1dd], [rbox(x1 - x0 + 0.008, 0.012, 0.136, 0.005).translate((x0 + x1) / 2, y - 0.03, z), 0x6cc4b4]];
  for (const x of [xa, xb]) {
    list.push([ring(0.037, 0.006, x, y + 0.07, z), 0xc9d2da]);
    for (const s of [1, -1]) list.push([tube([[x + s * 0.04, y, z - 0.01], [x + s * 0.043, y + 0.045, z - 0.01], [x + s * 0.037, y + 0.07, z]], 0.005, 12), 0xc9d2da]);
  }
  list.push([tube([[x0 + 0.04, y - 0.03, z], [x0 + 0.02, y * 0.5, z - 0.03], [x0 + 0.02, 0.005, z - 0.03]], 0.012), 0xc9d2da], [pillow(0.09, 0.016, 0.09, 0.6).translate(x0 + 0.02, 0.008, z - 0.03), 0xa9b4be]);
  return still(u, list, 'shelf', { roughness: 0.35 });
}

// the cart: origin on the ground at its middle; counter top at 0.33
export function cart(u) {
  const list = [[pillow(0.4, 0.23, 0.2, 0.18).translate(0, 0.19, 0), 0x8fd6c6], [rbox(0.43, 0.028, 0.23, 0.012).translate(0, 0.318, 0), 0xfff1dd], [rbox(0.4, 0.02, 0.21, 0.008).translate(0, 0.085, 0), 0xf29cb2]];
  for (let i = 0; i < 5; i++) list.push([rbox(0.036, 0.17, 0.01, 0.004).translate(-0.14 + i * 0.07, 0.19, 0.101), i % 2 ? 0xfff1dd : 0xf6b7c6]);
  for (const x of [-0.12, 0.13]) {
    const R = 0.075, z = 0.125;
    list.push([new THREE.TorusGeometry(R - 0.01, 0.012, 10, 36).translate(x, R, z), 0x3c4a58], [new THREE.TorusGeometry(R - 0.024, 0.005, 8, 36).translate(x, R, z), 0xfff1dd], [ball(0.018, x, R, z + 0.006), 0xf29cb2]);
    for (let i = 0; i < 8; i++) list.push([rbox(0.007, (R - 0.02) * 2, 0.007, 0.002).rotateZ(i * Math.PI / 8).translate(x, R, z), 0xd7dde4]);
  }
  list.push([tube([[0.19, 0.27, 0.05], [0.25, 0.3, 0.05], [0.265, 0.33, 0.05]], 0.009), 0xc9d2da], [ball(0.016, 0.265, 0.335, 0.05), 0xf29cb2]);
  return still(u, list, 'cart', { roughness: 0.4 });
}

// parasol: pole from y0, canopy rim at yr, top at yr + h
export function parasol(u, y0, yr, h, R) {
  const list = [[tube([[0, y0, 0], [0, yr + h, 0]], 0.009), 0xfff1dd], [ball(0.018, 0, yr + h + 0.008, 0), 0xf29cb2]];
  const n = 12;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? 0xfff4e6 : 0xf48aa6, a0 = (i / n) * Math.PI * 2, da = Math.PI * 2 / n;
    list.push([sheet(8, 10, (s, t) => { const a = a0 + s * da, r = R * Math.sin(t * Math.PI / 2) * (1 - 0.03 * t * Math.sin(Math.PI * s)); return [r * Math.sin(a), yr + h * Math.cos(t * Math.PI / 2) - 0.01 * Math.sin(Math.PI * s) * t, r * Math.cos(a)]; }), c]);
    list.push([sheet(8, 3, (s, t) => { const a = a0 + s * da, r = R * (1 - 0.03 * Math.sin(Math.PI * s)); return [r * Math.sin(a), yr - t * (0.012 + 0.022 * Math.sin(Math.PI * s)), r * Math.cos(a)]; }), c]);
  }
  const m = still(u, list, 'parasol', { glow: 0.32 }); m.material.side = THREE.DoubleSide;
  return m;
}

// a gull: origin at its feet; the head turns
export function gull(u) {
  const g = new THREE.Group(); g.name = 'gull';
  g.add(still(u, [[ball(0.045, 0, 0.056, 0, 1.35, 0.9, 0.95, 28), 0xf8f8f4], [pillow(0.085, 0.038, 0.012, 0.9).rotateZ(0.2).translate(0.018, 0.062, 0.042), 0x8c9aac], [pillow(0.085, 0.038, 0.012, 0.9).rotateZ(0.2).translate(0.018, 0.062, -0.042), 0x8c9aac],
    [pillow(0.06, 0.013, 0.03, 0.8).rotateZ(0.3).translate(0.072, 0.07, 0), 0x30343c], [tube([[-0.012, 0.025, 0.012], [-0.012, 0.002, 0.014]], 0.0035, 4), 0xf0a030], [tube([[0.012, 0.025, -0.012], [0.012, 0.002, -0.014]], 0.0035, 4), 0xf0a030]], 'gull-body'));
  const head = new THREE.Group(); head.name = 'gull-head'; head.position.set(-0.038 * u, 0.09 * u, 0);
  const list = [[ball(0.029, 0, 0.012, 0, 1, 1, 1, 24), 0xfbfbf8], [new THREE.ConeGeometry(0.0095, 0.038, 12).rotateX(Math.PI / 2).translate(0, 0.008, 0.043), 0xf5b422], [ball(0.004, 0, 0.004, 0.052), 0xd8432c]];
  for (const s of [1, -1]) list.push([ball(0.0055, s * 0.018, 0.019, 0.02), 0x15151c]);
  head.add(still(u, list, 'gull-face')); g.add(head);
  return { group: g, head };
}

// a leather briefcase, origin at its handle
export function briefcase(u) {
  const list = [[pillow(0.125, 0.09, 0.035, 0.22).translate(0, -0.066, 0), 0x6a3a1e], [tube([[-0.025, -0.022, 0], [-0.018, 0.002, 0], [0.018, 0.002, 0], [0.025, -0.022, 0]], 0.0065, 16), 0x3a2012], [rbox(0.127, 0.012, 0.038, 0.004).translate(0, -0.052, 0), 0x4e2a14]];
  for (const x of [-0.033, 0.033]) list.push([rbox(0.015, 0.02, 0.008, 0.003).translate(x, -0.056, 0.02), 0xd9b35a]);
  return still(u, list, 'briefcase', { roughness: 0.4 });
}

export function promenade(u) {
  const list = [[rbox(1.2, 0.03, 0.56, 0.012).translate(0.8, -0.019, 0), 0xc9a57e]];
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const x = 0.26 + i * 0.13 + (r % 2) * 0.05; if (x < 1.36) list.push([rbox(0.122, 0.01, 0.1, 0.004).translate(x, -0.005, -0.215 + r * 0.108), [0xe8cfa8, 0xdcc099, 0xf0dab6][(i + r * 2) % 3]]); }
  return still(u, list, 'promenade', { glow: 0.24 });
}
export function railing(u, x0, x1) {
  const list = [[tube([[x0, 0.3, 0], [x1, 0.3, 0]], 0.014), 0xffffff], [tube([[x0, 0.17, 0], [x1, 0.17, 0]], 0.007), 0xf2f4f6]];
  for (let x = x0 + 0.02; x < x1; x += 0.19) list.push([tube([[x, 0, 0], [x, 0.3, 0]], 0.012, 4), 0xffffff], [ball(0.02, x, 0.318, 0), 0xffffff]);
  return still(u, list, 'railing', { glow: 0.4 });
}
export function sea(u, w, h) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ uniforms: U, transparent: true,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){ float T = 6.2831853, y = q.y;
      vec3 c = mix(vec3(.02,.42,.52), vec3(.14,.55,.75), y);
      float a = sin(q.x * 52. + sin(y * 26.) * 2. + T * ph * 2.) * sin(y * 66. - T * ph * 3. + sin(q.x * 11.) * 2.);
      c += smoothstep(.62, .95, a) * vec3(.4,.42,.4) * (1. - y * .5);
      c = mix(c, vec3(.85,.95,.97), smoothstep(.97, 1., y));
      gl_FragColor = vec4(c, smoothstep(0., .08, q.x) * smoothstep(1., .92, q.x));\n#include <colorspace_fragment>\n}` }));
  m.name = 'sea'; m.userData.set = (p) => { U.ph.value = p; };
  return m;
}
