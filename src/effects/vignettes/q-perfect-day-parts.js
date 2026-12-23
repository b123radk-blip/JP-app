// Props of q-perfect-day: the hill, the lake with its far shore, clouds, tree, kite, picnic things, sails, butterflies.
import * as THREE from 'three';
import { still, sheet, ball, tube, pillow, lathe, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { rand } from './timeline.js';

export const SLOPE = 0.3;                                        // the meadow rises toward the back
export const ground = (z) => 0.14 + (0.3 - z) * 0.3;

const wavy = (x) => 0.012 * Math.sin(x * 9) + 0.008 * Math.sin(x * 17 + 2);
const ends = (s, a = 0.1) => Math.sqrt(Math.max(0, Math.min(1, Math.min(s, 1 - s) / a)));
const roll = (x) => { const s = Math.max(0, Math.min(1, (x - 0.14) / 1.34)); const d = Math.min(1, Math.min(s, 1 - s) / 0.3); return Math.sin(d * Math.PI / 2) * (0.82 + 0.18 * d); };

export function meadow(u) {
  const X = (s) => 0.14 + s * 1.34;
  const top = sheet(64, 16, (s, t) => {
    const x = X(s), z = 0.3 - t * 0.53 * Math.min(1, roll(x) * 1.6);
    return [x, Math.max(0.002, (ground(z) + wavy(x) * t) * roll(x)), z];
  });
  const face = sheet(64, 10, (s, t) => { const a = t * Math.PI / 2, k = roll(X(s)); return [X(s), ground(0.3) * k * Math.sin(a), 0.3 + 0.1 * Math.cos(a) * Math.min(1, k * 2)]; });
  const list = [[top, 0x6ab83c], [face, 0x58a434]];
  for (let i = 0; i < 110; i++) {                                 // tufts and a few flowers down the flank
    const x = 0.24 + rand(i, 11) * 1.14, a = 0.25 + rand(i, 12) * 1.2, k = roll(x), y = ground(0.3) * k * Math.sin(a), z = 0.3 + 0.1 * Math.cos(a) * Math.min(1, k * 2) + 0.003;
    list.push(i % 7 ? [new THREE.ConeGeometry(0.005, 0.018, 4).translate(x, y + 0.006, z), i % 2 ? 0x74c042 : 0x479028] : [ball(0.007, x, y, z, 1, 1, 0.6, 8), 0xffffff]);
  }
  for (let i = 0; i < 300; i++) {                                 // tufts of grass
    const x = 0.2 + rand(i, 1) * 1.22, z = -0.2 + rand(i, 2) * 0.51, h = 0.014 + rand(i, 3) * 0.016;
    list.push([new THREE.ConeGeometry(0.004, h, 4).translate(x, ground(z) * roll(x) + h * 0.4, z), i % 3 ? 0x7cc846 : 0x4f9a2e]);
  }
  for (let i = 0; i < 46; i++) {                                  // daisies and buttercups
    const x = 0.22 + rand(i, 4) * 1.18, z = -0.18 + rand(i, 5) * 0.48, y = ground(z) * roll(x) + 0.018;
    list.push([ball(0.0095, x, y, z, 1, 0.55, 1, 8), i % 3 ? 0xffffff : 0xffd93a], [ball(0.004, x, y + 0.004, z + 0.004, 1, 1, 1, 6), 0xf2a21c]);
  }
  return still(u, list, 'meadow', { glow: 0.28, roughness: 0.95 });
}

// the lake: a band behind the meadow, slow glints on it
export function lake(u) {
  const g = sheet(40, 10, (s, t) => [(0.36 + s * 1.1) * u, (0.12 + t * (0.43 - 0.04 * (1 - ends(s, 0.14)))) * u, -0.34 * u]);
  const uv = []; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 10; j++) uv.push(i / 40, j / 10);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.ShaderMaterial({ uniforms: { ph: { value: 0 } },
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 q; uniform float ph;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){ float T = 6.28318;
        vec3 c = mix(vec3(.05,.30,.62), vec3(.42,.74,.90), pow(q.y, 1.4));
        c += .05 * sin(q.y * 90. + sin(q.x * 14. + ph * T) * 1.5);
        vec2 p = q * vec2(46., 20.), id = floor(p), f = fract(p) - .5;
        float tw = pow(.5 + .5 * sin(ph * T * 3. + h(id) * T), 6.);
        float sun = .35 + .65 * exp(-pow((q.x - .35) * 3., 2.));
        c += vec3(1., .97, .85) * step(.72, h(id + 7.)) * tw * sun * smoothstep(.5, .05, length(f * vec2(.7, 2.4)));
        float a = smoothstep(0., .05, q.x) * smoothstep(1., .97, q.x);
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }`, transparent: true });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'lake';
  return { mesh, set(ph) { m.uniforms.ph.value = ph; } };
}

export function farShore(u) {
  const ridge = (x0, x1, y0, h, z, k) => sheet(48, 4, (s, t) => {
    const x = x0 + s * (x1 - x0), top = y0 + h * ends(s, 0.3) * (0.65 + 0.25 * Math.sin(s * 8 + k) + 0.1 * Math.sin(s * 19 + k));
    return [x, y0 + (top - y0) * Math.sin(t * Math.PI / 2), z - 0.03 * t * t];
  });
  const list = [[ridge(0.4, 1.46, 0.52, 0.19, -0.38, 1), 0x6d9fc4], [ridge(0.55, 1.46, 0.515, 0.11, -0.355, 4), 0x4f9268]];
  for (let i = 0; i < 40; i++) { const x = 0.62 + rand(i, 8) * 0.78; list.push([ball(0.012, x, 0.522, -0.35, 1, 1.4, 1, 8), 0x2f6e48]); }
  return still(u, list, 'far-shore', { glow: 0.42, roughness: 1 });
}

export function clouds(u, at) {                                    // at: [x, y, size]
  const list = [], P = [[-0.085, 0, 0.038], [-0.042, 0.022, 0.05], [0.012, 0.036, 0.062], [0.062, 0.016, 0.047], [0.098, -0.002, 0.032], [0.02, -0.004, 0.05], [-0.04, -0.006, 0.042]];
  at.forEach(([cx, cy, k], i) => { for (const [x, y, r] of P) list.push([ball(r * k, cx + x * k * (i % 2 ? -1 : 1), cy + y * k, 0, 1.1, y < 0 ? 0.62 : 0.9, 0.7, 16), 0xffffff]); });
  return still(u, list, 'clouds', { glow: 0.62, roughness: 1 });
}

export function tree(u) {                                         // origin at its foot
  const list = [[tube([[0.02, -0.02, 0], [0, 0.12, 0], [-0.012, 0.27, 0], [0.004, 0.4, 0]], 0.028), 0x7a5232],
    [tube([[-0.005, 0.25, 0], [-0.07, 0.36, 0.01], [-0.13, 0.44, 0.02]], 0.014), 0x7a5232], [tube([[-0.005, 0.3, 0], [0.06, 0.42, 0], [0.09, 0.5, 0]], 0.013), 0x7a5232]];
  const C = [[-0.14, 0.52, 0.1], [-0.02, 0.58, 0.13], [0.09, 0.53, 0.09], [-0.07, 0.66, 0.095], [0.05, 0.66, 0.085], [-0.17, 0.45, 0.065], [0.08, 0.45, 0.07]];
  C.forEach(([x, y, r], i) => list.push([ball(r * 0.86, x, y, -0.01, 1, 0.9, 0.7, 24), i % 2 ? 0x3f8a32 : 0x4a9a36]));
  for (let i = 0; i < 300; i++) {                                 // leaves over the crown
    const [x, y, r] = C[i % C.length], a = rand(i, 1) * 6.28, d = Math.sqrt(rand(i, 2)) * r;
    const leaf = ball(0.02, 0, 0, 0, 1, 0.55, 0.3, 7).rotateZ(rand(i, 3) * 3).translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, 0.7 * Math.sqrt(Math.max(0, r * r - d * d)) - 0.012);
    list.push([leaf, [0x6cbc40, 0x57a834, 0x84cc48][i % 3]]);
  }
  return still(u, list, 'tree', { glow: 0.3 });
}

export function kite(u) {
  const s = new THREE.Shape(); s.moveTo(0, 0.085); s.lineTo(0.058, 0.012); s.lineTo(0, -0.075); s.lineTo(-0.058, 0.012); s.closePath();
  const list = [[G.slab(s, 0.008, 0.003), 0xf0483a], [tube([[0, 0.083, 0.008], [0, -0.073, 0.008]], 0.0035), 0xfff0d0],
    [tube([[-0.056, 0.012, 0.008], [0.056, 0.012, 0.008]], 0.0035), 0xfff0d0],
    [tube([[0, -0.075, 0], [0.04, -0.12, 0], [0.025, -0.16, 0], [0.075, -0.2, 0], [0.1, -0.245, 0]], 0.0025), 0xfff0d0]];
  [[0.038, -0.118], [0.027, -0.163], [0.078, -0.202]].forEach(([x, y], i) => list.push([ball(0.014, x, y, 0, 1.3, 0.6, 0.4, 10), i % 2 ? 0xf0483a : 0xffd23a]));
  return still(u, list, 'kite', { glow: 0.45 });
}
export const kiteString = (u, a, b) => still(u, [[tube([a, [(a[0] + b[0]) / 2 - 0.015, (a[1] + b[1]) / 2 - 0.06, (a[2] + b[2]) / 2], b], 0.0018), 0xf4f4f4]], 'kite-string', { glow: 0.5 });

export function blanket(u, w = 0.74, d = 0.34) {                  // flat in x / z, checked
  const list = [], nx = 14, nz = 7, cw = w / nx, cd = d / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const c = (i % 2) && (j % 2) ? 0xc8303a : (i % 2) || (j % 2) ? 0xe8787a : 0xfaf0e4;
    list.push([sheet(1, 1, (s, t) => [-w / 2 + (i + s) * cw, 0.006, d / 2 - (j + t) * cd]), c]);
  }
  return still(u, list, 'blanket', { glow: 0.28, roughness: 0.95 });
}

export function basket(u) {                                       // with cherries on a little plate beside it
  const list = [[lathe([[0, 0], [0.058, 0.002], [0.07, 0.04], [0.074, 0.075]], 0.75), 0xb8823e], [pillow(0.158, 0.022, 0.12, 0.3).translate(0, 0.078, 0), 0xd09a50],
    [tube([[-0.065, 0.08, 0], [-0.045, 0.14, 0], [0, 0.16, 0], [0.045, 0.14, 0], [0.065, 0.08, 0]], 0.008), 0x9a6a30]];
  for (let k = 1; k < 4; k++) list.push([ring(0.058 + k * 0.004, 0.004, 0, k * 0.019, 0, 0.75), 0x8a5c28]);
  const C = [[-0.155, 0.018], [-0.128, 0.018], [-0.1, 0.018], [-0.142, 0.038], [-0.114, 0.038]];
  list.push([lathe([[0, 0], [0.05, 0.002], [0.062, 0.012]], 0.7).translate(-0.128, 0, 0.02), 0xfaf4ea]);
  C.forEach(([x, y], i) => list.push([ball(0.017, x, y + 0.002, 0.03 + (i % 2) * 0.008), 0xc4102c],
    [tube([[x, y + 0.016, 0.032], [x + 0.008, y + 0.04, 0.03], [x + 0.022, y + 0.046, 0.025]], 0.0022), 0x4a7a28]));
  return still(u, list, 'basket', { glow: 0.3, roughness: 0.6 });
}

export function sails(u, n) {
  const s = new THREE.Shape(); s.moveTo(0, 0.008); s.quadraticCurveTo(0.055, 0.05, 0.002, 0.118); s.lineTo(0, 0.008);
  const j = new THREE.Shape(); j.moveTo(-0.007, 0.012); j.quadraticCurveTo(-0.012, 0.05, -0.004, 0.095); j.lineTo(-0.042, 0.014); j.closePath();
  const hull = lathe([[0, -0.012], [0.02, -0.008], [0.03, 0.006]], 0.45).scale(1.6, 1, 1);
  const list = [[G.slab(s, 0.004, 0.002), 0xffffff], [G.slab(j, 0.004, 0.002), 0xf2f6ff], [hull, 0x7a3a2a]];
  return many(list.map(([g, c]) => [g.scale(u, u, u), c]), n, 0.6);
}

export function butterfly(u, color) {
  const g = new THREE.Group(); g.name = 'butterfly';
  const wings = [1, -1].map((s) => {
    const w = still(u, [[ball(0.02, s * 0.019, 0.007, 0, 1, 0.85, 0.14, 12), color], [ball(0.013, s * 0.013, -0.012, 0, 1, 0.9, 0.14, 10), color], [ball(0.005, s * 0.024, 0.01, 0.003, 1, 1, 0.4, 6), 0xffffff],
      [ball(0.004, 0, 0, 0, 1, 3.2, 1, 6), 0x2a2020]], 'wing', { glow: 0.55 });
    g.add(w); return w;
  });
  return { g, flap(a) { wings[0].rotation.y = -a; wings[1].rotation.y = a; } };
}

export const shoe = (u) => still(u, [[pillow(0.05, 0.034, 0.084, 0.7), 0xd8343a], [ball(0.017, 0, 0.014, -0.014, 1, 0.35, 1.2), 0x701820], [pillow(0.052, 0.01, 0.086, 0.5).translate(0, -0.016, 0), 0xf4ead8]], 'shoe');

export const strawHat = (u) => still(u, [[lathe([[0, 0.085], [0.07, 0.08], [0.085, 0.05], [0.092, 0.008], [0.165, -0.004], [0.17, -0.012], [0, -0.006]]), 0xe8c46a],
  [ring(0.092, 0.012, 0, 0.022, 0), 0x2a5a9a]], 'straw-hat', { glow: 0.3 });
