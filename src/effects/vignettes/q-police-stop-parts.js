// Props of q-police-stop: the two cars, the officer's cap, gloves, belt and baton, the shopping bag and the wet street.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

// many soft round lights in ONE draw call: [x, y, z, w, h, colour, strength, flat]
export function lights(u, list, name = 'lights') {
  const pos = [], uv = [], col = [], idx = [], c = new THREE.Color();
  list.forEach(([x, y, z, w, h, color, a, flat, power = 1.6], i) => {
    c.set(color);
    for (const [s, t] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const dx = (s - 0.5) * w, dy = (t - 0.5) * h;
      pos.push((x + dx) * u, (y + (flat ? 0 : dy)) * u, (z - (flat ? dy : 0)) * u); uv.push(s, t); col.push(c.r, c.g, c.b, a * 1, power);
    }
    const n = i * 4; idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
  });
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const all = new Float32Array(col), inter = new THREE.InterleavedBuffer(all, 5);
  g.setAttribute('tint', new THREE.InterleavedBufferAttribute(inter, 4, 0)); g.setAttribute('pw', new THREE.InterleavedBufferAttribute(inter, 1, 4));
  const U = { k: { value: 1 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: U,
    vertexShader: 'attribute vec4 tint; attribute float pw; varying vec2 q; varying vec4 t; varying float p; void main(){ q = uv; t = tint; p = pw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k; varying vec2 q; varying vec4 t; varying float p; void main(){ float a = pow(max(0., 1. - length(q - .5) * 2.), p); gl_FragColor = vec4(t.rgb, clamp(a * t.a * k, 0., 1.));\n#include <colorspace_fragment>\n}' }));
  m.name = name; m.renderOrder = 3; m.userData.flies = true;
  m.set = (k) => { U.k.value = k; m.visible = k > 0.003; return m; };
  return m;
}
// side profile [z forward, y] -> a rounded solid `w` wide (across x)
function side(pts, w, b = 0.018) {
  const s = new THREE.Shape(); s.moveTo(...pts[0]);
  for (const p of pts.slice(1)) p.length === 4 ? s.quadraticCurveTo(...p) : s.lineTo(...p);
  const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 16 });
  return g.translate(0, 0, -(w / 2 - b)).rotateY(-Math.PI / 2);
}
const wheelGeo = (x, z, r) => [
  [new THREE.TorusGeometry(r * 0.7, r * 0.32, 14, 36).rotateY(Math.PI / 2).translate(x, r, z), 0x17171c],
  [new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.04, 30).rotateZ(Math.PI / 2).translate(x, r, z), 0xb9c0cc],
  [new THREE.CylinderGeometry(r * 0.18, r * 0.18, 0.052, 16).rotateZ(Math.PI / 2).translate(x, r, z), 0x5a6070],
];

// faces +z, stands on y = 0; 0.56 long, 0.28 wide
export function car(u, { paint, lower, police = false }) {
  const g = new THREE.Group(); g.name = police ? 'patrol-car' : 'blue-car';
  const W = 0.28, GL = 0x1a2a40, list = [];
  list.push([side([[-0.27, 0.06], [0.265, 0.06], [0.285, 0.07, 0.28, 0.12], [0.275, 0.165, 0.22, 0.175], [0.12, 0.19], [-0.24, 0.2], [-0.285, 0.19, -0.28, 0.13], [-0.28, 0.07, -0.27, 0.06]], W), paint]);
  if (lower) list.push([side([[-0.276, 0.058], [0.272, 0.058], [0.288, 0.07, 0.283, 0.135], [-0.283, 0.135], [-0.284, 0.07, -0.276, 0.058]], W + 0.006, 0.01), lower]);
  list.push([side([[-0.22, 0.17], [0.13, 0.17], [0.07, 0.28], [0.045, 0.31, -0.01, 0.312], [-0.13, 0.312], [-0.17, 0.31, -0.19, 0.27]], W - 0.035, 0.022), paint]);
  // glass: two side windows each side, windscreen and rear window
  list.push([side([[-0.005, 0.195], [0.1, 0.195], [0.052, 0.277], [0.04, 0.286, -0.005, 0.287]], W - 0.029, 0.004), GL]);
  list.push([side([[-0.175, 0.195], [-0.025, 0.195], [-0.025, 0.287], [-0.13, 0.287], [-0.15, 0.285, -0.16, 0.26]], W - 0.029, 0.004), GL]);
  list.push([pillow(W - 0.075, 0.105, 0.008, 0.3).rotateX(-0.5).translate(0, 0.238, 0.103), GL]);
  list.push([pillow(W - 0.085, 0.09, 0.008, 0.3).rotateX(0.36).translate(0, 0.242, -0.201), GL]);
  for (const x of [-1, 1]) {
    for (const z of [-0.175, 0.175]) { list.push(...wheelGeo(x * 0.135, z, 0.062)); list.push([new THREE.TorusGeometry(0.068, 0.008, 8, 32, Math.PI).rotateY(Math.PI / 2).translate(x * 0.139, 0.062, z), 0x23252c]); }
    list.push([ball(0.024, x * 0.137, 0.205, 0.095, 0.8, 0.75, 0.6), paint], [ball(0.013, x * 0.096, 0.13, -0.281, 1.4, 1, 0.5), 0xd8303a]);
    list.push([ball(0.027, x * 0.092, 0.128, 0.277, 1.2, 0.85, 0.5), 0xfff6d8]);
  }
  list.push([pillow(0.105, 0.036, 0.016, 0.3).translate(0, 0.115, 0.282), 0x22242c], [pillow(W + 0.004, 0.03, 0.035, 0.6).translate(0, 0.072, 0.268), 0x70747e], [pillow(W + 0.004, 0.03, 0.035, 0.6).translate(0, 0.072, -0.268), 0x70747e]);
  if (police) list.push([pillow(0.2, 0.022, 0.06, 0.4).translate(0, 0.325, -0.06), 0x2a2d36]);
  g.add(still(u, list, 'body', { glow: 0.28, roughness: 0.35 }));
  const lamps = lights(u, [-1, 1].map((x) => [x * 0.092, 0.128, 0.3, 0.17, 0.17, 0xfff0c0, 1]), 'lamps'); g.add(lamps);
  let roof = null, red = null;
  if (police) {
    roof = still(u, [[pillow(0.15, 0.05, 0.055, 0.7), 0xff3b30]], 'roof-light', { glow: 0.9 }); roof.position.set(0, 0.355 * u, -0.06 * u); g.add(roof);
    red = lights(u, [[0, 0, 0, 0.36, 0.23, 0xff3020, 1]], 'red'); red.position.set(0, 0.36 * u, -0.01 * u); g.add(red);
  }
  return { group: g, lamps, red };
}

// the officer's peaked cap, for the head group (R head radius, hc head middle, u units)
export function cap(u, R, hc) {
  const NAVY = 0x1b2748, GOLD = 0xffc940;
  const list = [
    [lathe([[1.04 * R, 0.5 * R], [1.07 * R, 0.76 * R], [1.27 * R, 1.0 * R], [1.25 * R, 1.1 * R], [0.9 * R, 1.22 * R], [0.01, 1.27 * R]]), NAVY],
    [ring(1.065 * R, 0.07 * R, 0, 0.64 * R, 0), 0x10121c],
    [ball(0.8 * R, 0, 0.5 * R, 0.84 * R, 1, 0.09, 0.62), 0x0c0e16],
    [ball(0.17 * R, 0, 0.82 * R, 1.13 * R, 1, 1.1, 0.45), GOLD], [ball(0.08 * R, 0, 0.82 * R, 1.21 * R, 1, 1, 0.5), 0xfff0b0],
    ...[-1, 1].map((s) => [tube([[s * 0.1 * R, 0.78 * R, 1.14 * R], [s * 0.34 * R, 0.76 * R, 1.08 * R], [s * 0.48 * R, 0.88 * R, 1.06 * R]], 0.04 * R), GOLD]),
  ];
  const m = still(u, list, 'police-cap', { glow: 0.35 }); m.position.y = hc * u; m.rotation.x = -0.1; return m;
}

// reflective sash, waist belt, shirt V with tie, shoulder radio: for the torso group (origin at the hips)
export function gear(u) {
  const Z = 0.086;
  return still(u, [
    [tube([[0.072, 0.232, 0.05], [0.045, 0.2, Z - 0.004], [0, 0.145, Z + 0.006], [-0.05, 0.085, Z - 0.002], [-0.082, 0.05, 0.052]], 0.012), 0xf4f8e0],
    [ring(0.095, 0.014, 0, 0.045, 0, 0.86), 0xf4f8e0],
    [pillow(0.034, 0.03, 0.012, 0.3).translate(0, 0.045, 0.092), 0xffc940],
    [ball(0.028, 0, 0.233, 0.066, 0.85, 1.25, 0.35), 0x9fd0f0], [ball(0.008, 0, 0.228, 0.078, 1, 2.6, 0.5), 0x121a36],
    [pillow(0.032, 0.05, 0.026, 0.3).translate(0.076, 0.2, 0.066), 0x14161c], [G.capsule(0.0045, 0.04, 0.085, 0.244, 0.066), 0x14161c],
  ], 'gear', { glow: 0.45 });
}

// white gloves: a mitten, and a flat open hand (fingers up, palm to +z) for "stop"
export const mitten = (u) => still(u, [[ball(0.042, 0, 0, 0, 0.95, 1.1, 0.95), 0xffffff], [ring(0.026, 0.01, 0, -0.04, 0), 0xe4e8f0]], 'glove', { glow: 0.45 });
export function flatHand(u) {
  const W = 0xffffff, list = [[pillow(0.08, 0.078, 0.06, 0.7), W], [ring(0.03, 0.012, 0, -0.04, 0), 0xdfe4ee]];
  [-1.5, -0.5, 0.5, 1.5].forEach((i) => list.push([G.capsule(0.0105, i === -1.5 ? 0.032 : 0.046, i * 0.02, i === -1.5 ? 0.047 : 0.056, 0), W]));
  list.push([G.capsule(0.012, 0.035, -0.045, 0.006, 0, 0.75), W]);
  return still(u, list, 'glove-flat', { glow: 0.45 });
}
export function baton(u) {
  const g = new THREE.Group(); g.name = 'baton';
  g.add(still(u, [[G.capsule(0.017, 0.13, 0, 0.075, 0), 0xff4030]], 'tube', { glow: 1 }), still(u, [[G.cyl(0.016, 0.016, 0.055, 0, -0.022, 0), 0x202228]], 'grip'));
  const lit = lights(u, [[0, 0, 0, 0.13, 0.26, 0xff3020, 1]], 'baton-light'); lit.position.set(0, 0.08 * u, 0.02 * u); g.add(lit);
  return { group: g, lit };
}
export function shoppingBag(u) {
  return still(u, [
    [pillow(0.11, 0.11, 0.065, 0.25).translate(0, -0.085, 0), 0xd9b27a],
    [tube([[-0.028, -0.032, 0], [-0.015, 0.002, 0], [0.015, 0.002, 0], [0.028, -0.032, 0]], 0.005), 0x8a6a40],
    [tube([[0.025, -0.05, 0], [0.04, -0.005, 0.005], [0.058, 0.04, 0.005]], 0.012), 0xf2f4e0], [ball(0.022, 0.066, 0.055, 0.005, 0.8, 1.6, 0.6), 0x57a84a],
    [ball(0.024, -0.025, -0.028, 0.006), 0xe0503a],
  ], 'bag');
}

// wet road with a kerb, zebra stripes and the lights lying in it
export function street(u) {
  const g = new THREE.Group(); g.name = 'street';
  const list = [[pillow(1.34, 0.05, 0.86, 0.12).translate(0.08, -0.027, 0), 0x232b3d]];
  for (let i = 0; i < 6; i++) list.push([pillow(0.19, 0.006, 0.045, 0.3).translate(0.11, 0, -0.34 + i * 0.13), 0xaab4c4]);
  g.add(still(u, list, 'road', { glow: 0.2, roughness: 0.25 }));
  g.add(lights(u, [[-0.3, 0.008, 0.1, 0.1, 0.45, 0xff4838, 0.6, true], [0.45, 0.008, 0.16, 0.15, 0.45, 0xfff0c8, 0.45, true], [0.65, 0.008, 0.12, 0.1, 0.38, 0xffe8b0, 0.45, true],
    [-0.12, 0.008, 0.2, 0.26, 0.32, 0x50a0ff, 0.4, true], [0.26, 0.008, -0.12, 0.18, 0.42, 0x60c0ff, 0.4, true]], 'wet'));
  return g;
}
