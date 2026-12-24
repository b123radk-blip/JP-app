// Props of 会話: the grass bank and the river at the golden hour, the speech bubbles, the old leather gloves and the hat.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, emissive: color, emissiveIntensity: 0.18, ...extra });

// a soft-edged strip of land from x0 to x1: its top follows fn(x), from the depth z0 (back) to z1 (front)
function land(x0, x1, z0, z1, fn, thick = 0.05) {
  const s = new THREE.Shape(); s.moveTo(x0, -thick);
  for (let i = 0; i <= 40; i++) { const x = x0 + (x1 - x0) * i / 40; s.lineTo(x, fn(x, i / 40)); }
  s.lineTo(x1, -thick); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 8 }).translate(0, 0, z0);
}

export function scenery(u) {
  const g = new THREE.Group(); g.name = 'bank';
  g.add(solid(u, M(0x6f8f34), 'near-bank', land(0.14, 1.46, -0.13, 0.3, () => 0)));
  const water = new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 } },
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float k; varying vec3 p;
      void main(){ float x = p.x / ${u.toFixed(5)}, z = p.z / ${u.toFixed(5)}, a = k * 6.28318;
        float w = sin(x * 38.0 + z * 90.0 + a * 3.0) * sin(x * 17.0 - z * 140.0 - a * 2.0);
        float far = clamp((-z - 0.14) / 0.24, 0.0, 1.0);
        vec3 c = mix(vec3(0.16,0.34,0.48), vec3(0.95,0.66,0.42), far * 0.75);
        c += vec3(1.0,0.86,0.55) * smoothstep(0.55, 0.95, w) * 0.55;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  g.add(solid(u, water, 'river', new THREE.PlaneGeometry(1.12, 0.29, 1, 1).rotateX(-Math.PI / 2 + 0.34).translate(0.88, 0.036, -0.265)));
  g.add(solid(u, M(0x7c8a3a), 'far-bank', land(0.34, 1.46, -0.43, -0.38, (x, k) => 0.11 + 0.02 * Math.sin(k * 9) + 0.02 * Math.sin(Math.PI * k))));
  g.add(solid(u, M(0x8a7a8e, { emissiveIntensity: 0.35 }), 'hills', land(0.38, 1.46, -0.52, -0.5, (x, k) => 0.14 + 0.2 * Math.sin(Math.PI * Math.min(1, k * 1.5)) ** 2 * (k < 0.67 ? 1 : 0) + 0.3 * Math.max(0, Math.sin(Math.PI * (k - 0.45) / 0.55)) ** 1.5)));
  // round trees on the far bank
  const crowns = [], trunks = [];
  [[0.45, 1], [0.53, 0.7], [1.02, 0.8], [1.3, 1.15], [1.39, 0.8]].forEach(([x, s], i) => {
    trunks.push(G.cyl(0.006 * s, 0.01 * s, 0.09 * s, x, 0.14, -0.405));
    for (let j = 0; j < 5; j++) crowns.push(ball(0.035 * s, x + (rand(i, j) - 0.5) * 0.07 * s, 0.13 * s + 0.09 + rand(i, j + 9) * 0.05 * s, -0.405 + (rand(i, j + 20) - 0.5) * 0.02, 1, 0.9, 0.6, 14));
  });
  g.add(solid(u, M(0x4e6a2e), 'crowns', ...crowns), solid(u, M(0x4a3426), 'trunks', ...trunks));
  // grass tufts and small flowers on the near bank, pebbles at the water's edge
  const blades = [], heads = [], stones = [];
  for (let i = 0; i < 46; i++) {
    const x = 0.17 + rand(i, 1) * 1.26, z = i % 3 ? -0.11 + rand(i, 2) * 0.05 : 0.18 + rand(i, 2) * 0.11;
    for (let j = 0; j < 4; j++) blades.push(G.cyl(0.0004, 0.0035, 0.045 + rand(i, j + 4) * 0.03, 0, 0.028, 0, 0, 0, (j - 1.5) * 0.35, 5).translate(x + j * 0.004, 0, z));
  }
  for (let i = 0; i < 22; i++) heads.push(ball(0.008, 0.18 + rand(i, 6) * 1.24, 0.012, (i % 2 ? 0.16 + rand(i, 7) * 0.13 : -0.1 + rand(i, 7) * 0.08), 1, 0.7, 1, 8));
  for (let i = 0; i < 24; i++) stones.push(ball(0.012 + rand(i, 8) * 0.012, 0.18 + i * 0.053 + rand(i, 9) * 0.02, -0.004, -0.135, 1.3, 0.65, 1, 10));
  g.add(solid(u, M(0x8aa63c), 'grass', ...blades), solid(u, M(0xf6e2a0), 'flowers', ...heads), solid(u, M(0xa89478), 'pebbles', ...stones));
  return g;
}

// a speech bubble with its little tail; `tail` is turned towards the one who said it
export function bubble(u, color, side) {
  const g = new THREE.Group(); g.name = 'speech';
  const skin = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.72, roughness: 0.35 });
  g.add(solid(u, skin, 'speech-body', new THREE.SphereGeometry(1, 40, 28).scale(0.11, 0.083, 0.07)));
  const t = new THREE.Shape(); t.moveTo(side * 0.035, -0.06); t.quadraticCurveTo(side * 0.085, -0.095, side * 0.13, -0.122); t.quadraticCurveTo(side * 0.11, -0.075, side * 0.09, -0.035); t.closePath();
  g.add(solid(u, skin, 'speech-tail', G.slab(t, 0.022, 0.009)));
  return g;
}

// a worn fielder's glove, palm towards +z, fingers up, the middle of the palm at the origin
export function glove(u, thumbSide) {
  const hide = mat.cloth(u, 0x9a5a28), dark = M(0x5a2e14), lace = M(0xe2c08a);
  const g = new THREE.Group(); g.name = 'glove';
  const body = [pillow(0.105, 0.095, 0.042, 0.65).translate(0, -0.006, -0.006)];
  [-0.039, -0.013, 0.013, 0.039].forEach((x, i) => body.push(new THREE.CapsuleGeometry(0.0135, i === 1 || i === 2 ? 0.066 : 0.05, 6, 14).rotateZ(-x * 4.5).translate(x * 1.18 * thumbSide, 0.052 - (i === 0 || i === 3 ? 0.008 : 0), 0)));
  body.push(new THREE.CapsuleGeometry(0.018, 0.052, 6, 14).rotateZ(-thumbSide * 0.85).translate(thumbSide * 0.067, 0.012, 0.004));
  g.add(solid(u, hide, 'glove-hide', ...body));
  g.add(solid(u, dark, 'glove-pocket', ball(0.037, thumbSide * 0.008, -0.002, 0.012, 1, 1.05, 0.28), G.torus(0.04, 0.009, Math.PI, 0, 0, 0).rotateZ(Math.PI).translate(0, -0.028, 0.008), rbox(0.09, 0.022, 0.05, 0.01).translate(0, -0.058, -0.006)));
  const web = [];
  for (let i = 0; i < 4; i++) web.push(tube([[thumbSide * 0.078, 0.03 + i * 0.012, 0.01], [thumbSide * 0.048, 0.04 + i * 0.012, 0.012]], 0.0028, 4));
  for (const x of [-0.026, 0, 0.026]) web.push(tube([[x - 0.01, 0.036, 0.017], [x + 0.01, 0.03, 0.017]], 0.0028, 4));
  g.add(solid(u, lace, 'glove-lace', ...web));
  return g;
}

// the man's brown felt hat, its brim at the origin; r = the head's radius (units of u)
export function hat(u, r) {
  return still(u, [[lathe([[0.001, -0.004], [r * 1.38, -0.006], [r * 1.42, 0.004], [r * 0.96, 0.008], [r * 0.9, 0.012], [r * 0.82, 0.056], [r * 0.7, 0.073], [r * 0.4, 0.067], [0.001, 0.06]]), 0x7a5232],
    [G.cyl(r * 0.9, r * 0.95, 0.02, 0, 0.018, 0, 0, 0, 0, 40), 0x3e2616]], 'hat', { glow: 0.25 });
}

// coat and cardigan buttons, on the front of a torso
export function buttons(u, color, ys, z) { return still(u, ys.map((y) => [ball(0.011, 0, y, z, 1, 1, 0.5), color]), 'buttons', { glow: 0.3 }); }
