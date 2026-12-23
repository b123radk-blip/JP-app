// Props of q-tomorrow-suit: the room of tonight and of tomorrow, the suit on its stand, bag, shoes, stool, chair, blanket.
import * as THREE from 'three';
import { still, pillow, tube, ball, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

const box = (w, h, d, x, y, z, e = 0.15) => pillow(w, h, d, e).translate(x, y, z);

// the suit: origin at the top of its hanger's hook, hangs down 0.62
export function suit(u) {
  const navy = 0x1f3370, lapel = 0x34509c;
  const sh = new THREE.Shape();
  sh.moveTo(-0.055, 0); sh.lineTo(-0.125, -0.038); sh.lineTo(-0.135, -0.09); sh.lineTo(-0.1, -0.11); sh.lineTo(-0.085, -0.29);
  sh.lineTo(0.085, -0.29); sh.lineTo(0.1, -0.11); sh.lineTo(0.135, -0.09); sh.lineTo(0.125, -0.038); sh.lineTo(0.055, 0); sh.lineTo(0, -0.11); sh.closePath();
  const jacket = G.slab(sh, 0.045, 0.014).translate(0, -0.07, -0.02);
  const sleeve = (s) => tube([[s * 0.112, -0.1, 0], [s * 0.138, -0.2, 0.004], [s * 0.132, -0.34, 0.01]], 0.026);
  const flap = (s) => tube([[s * 0.05, -0.078, 0.033], [s * 0.048, -0.13, 0.036], [s * 0.006, -0.2, 0.036]], 0.013);
  const leg = (s) => box(0.066, 0.27, 0.04, s * 0.036, -0.475, -0.004, 0.25);
  return still(u, [
    [tube([[0, -0.035, 0], [0, -0.012, 0], [0.017, 0.002, 0], [0.004, 0.015, 0], [-0.014, 0.004, 0]], 0.0045), 0xd9dde4],
    [tube([[-0.11, -0.084, -0.004], [0, -0.035, -0.004], [0.11, -0.084, -0.004]], 0.008), 0xb78a55],
    [jacket, navy], [sleeve(-1), navy], [sleeve(1), navy],
    [box(0.072, 0.13, 0.012, 0, -0.13, 0.006), 0xf4f4f0], [box(0.017, 0.1, 0.008, 0, -0.14, 0.016), 0xc0392f],
    [flap(-1), lapel], [flap(1), lapel], [ball(0.008, 0, -0.235, 0.04), 0xe8c46a], [ball(0.008, 0, -0.285, 0.04), 0xe8c46a],
    [box(0.045, 0.012, 0.008, 0.055, -0.16, 0.032), 0xf4f4f0], [leg(-1), navy], [leg(1), navy],
  ], 'suit', { glow: 0.42 });
}
// coat stand, its arm's end at (0, 0.66, 0) where the hanger goes
export const stand = (u) => still(u, [
  [G.cyl(0.013, 0.013, 0.7, -0.0, 0.35, -0.07, 0, 0, 0, 16), 0x8a5a34], [tube([[0, 0.67, -0.07], [0, 0.668, -0.02], [0, 0.66, 0.008]], 0.009), 0x8a5a34],
  [ball(0.02, 0, 0.705, -0.07), 0x8a5a34], [box(0.2, 0.02, 0.05, 0, 0.012, -0.07), 0x6e4526], [box(0.05, 0.022, 0.17, 0, 0.012, -0.05), 0x6e4526],
], 'stand', { glow: 0.3 });
// satchel: origin at the top of its handle, bottom at -0.15
export const bag = (u) => still(u, [
  [box(0.15, 0.1, 0.055, 0, -0.1, 0, 0.2), 0xa4622f], [box(0.155, 0.055, 0.062, 0, -0.075, 0, 0.22), 0x8a4c22],
  [tube([[-0.035, -0.052, 0], [-0.03, -0.012, 0], [0, -0.002, 0], [0.03, -0.012, 0], [0.035, -0.052, 0]], 0.008), 0x6c3a1a],
  [box(0.022, 0.026, 0.01, 0, -0.09, 0.033), 0xe8c46a],
], 'bag', { glow: 0.35 });
export const shoes = (u) => still(u, [-0.04, 0.04].flatMap((x) => [
  [box(0.055, 0.04, 0.115, x, 0.024, 0, 0.55), 0x17130f], [box(0.058, 0.012, 0.12, x, 0.006, 0, 0.3), 0x6b4a30],
  [ring(0.017, 0.005, x, 0.044, -0.022), 0x3a2e26], [ball(0.008, x + 0.008, 0.043, 0.035, 1.3, 0.5, 1.3), 0xd8e2f4],
]), 'shoes', { glow: 0.3, roughness: 0.3 });
export const stool = (u) => still(u, [
  [G.cyl(0.1, 0.095, 0.022, 0, 0.115, 0, 0, 0, 0, 32), 0x9a6a40],
  ...[[-0.06, -0.05], [0.06, -0.05], [-0.06, 0.05], [0.06, 0.05]].map(([x, z]) => [G.cyl(0.01, 0.012, 0.11, x, 0.055, z, 0, 0, 0, 10), 0x6e4526]),
], 'stool', { glow: 0.3 });
export const chair = (u) => still(u, [
  [box(0.34, 0.1, 0.27, 0, 0.14, -0.01, 0.3), 0x8c3f55], [box(0.34, 0.34, 0.09, 0, 0.34, -0.15, 0.45), 0x7c344a],
  [box(0.07, 0.15, 0.27, -0.19, 0.21, -0.01, 0.45), 0x9a4a60], [box(0.07, 0.15, 0.27, 0.19, 0.21, -0.01, 0.45), 0x9a4a60],
  ...[-0.17, 0.17].flatMap((x) => [-0.11, 0.09].map((z) => [G.cyl(0.016, 0.011, 0.09, x, 0.045, z, 0, 0, 0, 10), 0x4a2c18])),
], 'chair', { glow: 0.3, roughness: 0.95 });
// blanket over someone sitting on the chair: chest, lap, hanging front
// one cloth from the chin down over the lap and the front of the seat: rows of [y, z, width] from top to bottom
function drape() {
  const rows = [[0.47, 0.07, 0.25], [0.45, 0.115, 0.29], [0.36, 0.135, 0.32], [0.29, 0.15, 0.37], [0.272, 0.215, 0.42], [0.24, 0.255, 0.43], [0.16, 0.262, 0.44], [0.07, 0.268, 0.45]];
  const g = new THREE.PlaneGeometry(1, 1, 36, rows.length - 1), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const j = Math.floor(i / 37), s = p.getX(i), [y, z, w] = rows[j], fold = Math.sin(s * 34 + 1) * 0.011 * (j / 7);
    p.setXYZ(i, s * w, y + (j === 7 ? 0.014 * Math.sin(s * 25) : 0) - 0.03 * (j < 2 ? 0 : (2 * s) ** 4), z + fold - 0.07 * (2 * s) ** 4);
  }
  g.computeVertexNormals(); return g;
}
export const blanket = (u) => still(u, [
  [drape(), 0x48a9a2], [tube([[-0.125, 0.47, 0.04], [-0.06, 0.474, 0.072], [0.06, 0.474, 0.072], [0.125, 0.47, 0.04]], 0.018), 0xf2ead8],
  [tube([[-0.22, 0.09, 0.2], [-0.11, 0.075, 0.272], [0, 0.07, 0.268], [0.11, 0.075, 0.272], [0.22, 0.09, 0.2]], 0.01), 0xf2ead8],
], 'blanket', { glow: 0.3, roughness: 0.95 });

// a wall panel with soft light on it: night = lamp pool, day = warm sun
export function wall(u, x0, x1, base, pool, px, py) {
  const g = new THREE.PlaneGeometry((x1 - x0) * u, 1.1 * u);
  const U = { uB: { value: new THREE.Color(base) }, uL: { value: new THREE.Color(pool) }, uK: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vP; uniform float uK; void main(){ vP = vec2(mix(' + x0.toFixed(3) + ', ' + x1.toFixed(3) + ', uv.x), uv.y * 1.1); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform vec3 uB, uL; uniform float uK;
      void main(){ float d = length((vP - vec2(${px.toFixed(3)}, ${py.toFixed(3)})) * vec2(1.35, 1.0));
        vec3 c = uB * (0.75 + 0.3 * vP.y) + uL * exp(-d * d * 7.0) * uK;
        c *= 1.0 - 0.3 * exp(-vP.y * 30.0);
        gl_FragColor = vec4(c, 1.0); #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include').replace('<colorspace_fragment>', '<colorspace_fragment>\n') });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'wall'; mesh.position.set((x0 + x1) / 2 * u, 0.55 * u, 0); mesh.U = U; return mesh;
}
// the open street seen through the door: morning sky, sun, houses, pavement
export function street(u, w, h) {
  const g = new THREE.PlaneGeometry(w * u, h * u);
  const U = { uP: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vU; uniform float uP;
      void main(){
        vec2 p = vec2(vU.x * ${w.toFixed(3)}, vU.y * ${h.toFixed(3)});
        vec3 c = mix(vec3(1.0, 0.75, 0.36), vec3(0.42, 0.66, 0.95), smoothstep(0.3, 0.85, vU.y));
        float d = length(p - vec2(${(w * 0.68).toFixed(3)}, ${(h * 0.66).toFixed(3)}));
        c = mix(c, vec3(1.0, 0.95, 0.7), 1.0 - smoothstep(0.055, 0.066, d));
        c += vec3(0.35, 0.22, 0.05) * exp(-d * d * 40.0) * (0.85 + 0.15 * sin(uP * 6.2832));
        float k = floor(p.x / 0.075), top = 0.3 + 0.17 * fract(sin(k * 41.3 + 2.0) * 91.7);
        if (p.y < top) { c = mix(vec3(0.78, 0.43, 0.22), vec3(0.9, 0.62, 0.3), fract(sin(k * 7.1) * 33.0));
          vec2 q = fract(vec2(p.x / 0.025, p.y / 0.045)); if (q.x > 0.3 && q.x < 0.75 && q.y > 0.3 && q.y < 0.75 && p.y < top - 0.03) c = vec3(1.0, 0.87, 0.55); }
        if (p.y < 0.17) c = mix(vec3(0.62, 0.45, 0.3), vec3(0.93, 0.72, 0.45), p.y / 0.17);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'street'; mesh.U = U; return mesh;
}
// the soft edge between tonight and tomorrow
export function veil(u) {
  const g = new THREE.PlaneGeometry(0.16 * u, 1.1 * u);
  const U = { uP: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vU; uniform float uP;
      void main(){ float y = vU.y, s = uP * 6.2832;
        float x = vU.x - 0.5 - 0.09 * sin(y * 11.0 + s) - 0.05 * sin(y * 27.0 - s * 2.0);
        float a = exp(-x * x * 55.0) * (0.45 + 0.2 * sin(y * 19.0 - s * 3.0)) * smoothstep(0.0, 0.08, y) * (1.0 - smoothstep(0.85, 1.0, y));
        gl_FragColor = vec4(vec3(1.0, 0.8, 0.45) * a, 1.0);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'veil'; mesh.U = U; mesh.renderOrder = 4; return mesh;
}
export const doorFrame = (u, w, h) => still(u, [
  [box(0.035, h + 0.02, 0.04, -w / 2 - 0.012, h / 2, 0), 0xfff1d0], [box(0.035, h + 0.02, 0.04, w / 2 + 0.012, h / 2, 0), 0xfff1d0],
  [box(w + 0.075, 0.04, 0.045, 0, h + 0.012, 0), 0xfff1d0], [box(w + 0.09, 0.035, 0.14, 0, 0.012, 0.05), 0xc9a478],
], 'doorframe', { glow: 0.45 });
// the door leaf, hinge at x 0, swung open into the room
export const doorLeaf = (u, w, h) => still(u, [
  [box(w, h - 0.02, 0.03, w / 2, h / 2, 0), 0x2f7f74], [box(w * 0.68, h * 0.3, 0.012, w / 2, h * 0.7, 0.017), 0x3c968a],
  [box(w * 0.68, h * 0.34, 0.012, w / 2, h * 0.28, 0.017), 0x3c968a], [ball(0.018, w * 0.85, h * 0.47, 0.03), 0xf0c860],
], 'door', { glow: 0.35 });
export const lamp = (u) => still(u, [
  [G.cyl(0.004, 0.004, 0.14, 0, 0.075, 0, 0, 0, 0, 8), 0x222a40], [G.lathe([[0.012, 0.02], [0.045, 0.008], [0.08, -0.045], [0.074, -0.046], [0.04, -0.004], [0.008, 0.008]]), 0x6fa0e8],
  [ball(0.025, 0, -0.035, 0), 0xe8f2ff],
], 'lamp', { glow: 0.55 });
export const slab = (u, w, color) => still(u, [[box(w, 0.035, 0.6, 0, -0.018, 0, 0.08), color]], 'floor', { glow: 0.22 });
