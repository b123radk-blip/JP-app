// Props of 急ぐ: the washing line's clothes, the basket and its pile, the porch with its open door, the garden and the rain.
import * as THREE from 'three';
import { still, ball, tube, ring, pillow, V3 } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const cyl = (r0, r1, h, x, y, z, seg = 14) => new THREE.CylinderGeometry(r1, r0, h, seg).translate(x, y, z);
const flat = (pts, d = 0.014) => {                                // a soft cloth outline [[x, y]...], hanging from y = 0
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.007, bevelThickness: 0.006, bevelSegments: 3 }).translate(0, 0, -d / 2);
};
const peg = (x) => [rbox(0.016, 0.042, 0.03, 0.005).translate(x, 0.004, 0), 0xd9a45a];
function cloth(u, kind) {
  const L = [];
  if (kind === 'sheet') {
    L.push([flat([[-0.105, 0], [0.105, 0], [0.112, -0.31], [0.05, -0.33], [-0.02, -0.305], [-0.11, -0.325]]), 0xffffff]);
    for (const x of [-0.055, 0.02, 0.075]) L.push([tube([[x, -0.02, 0.008], [x + 0.008, -0.16, 0.014], [x - 0.004, -0.295, 0.008]], 0.006, 16), 0xe4ebf4]);
    L.push(peg(-0.08), peg(0.08));
  } else if (kind === 'towel') {
    L.push([flat([[-0.065, 0], [0.065, 0], [0.067, -0.23], [-0.067, -0.23]]), 0xf0776a]);
    for (const y of [-0.17, -0.2]) L.push([rbox(0.136, 0.014, 0.03, 0.004).translate(0, y, 0), 0xfff2e4]);
    L.push(peg(-0.045), peg(0.045));
  } else if (kind === 'shirt') {
    L.push([flat([[-0.028, 0], [-0.085, -0.02], [-0.12, -0.1], [-0.085, -0.12], [-0.062, -0.075], [-0.064, -0.22], [0.064, -0.22], [0.062, -0.075], [0.085, -0.12], [0.12, -0.1], [0.085, -0.02], [0.028, 0], [0, -0.032]]), 0x3f8fdc]);
    for (let i = 0; i < 4; i++) L.push([ball(0.007, 0, -0.06 - i * 0.04, 0.014), 0xffffff]);
    L.push(peg(-0.06), peg(0.06));
  } else {                                                       // a striped sock
    const bands = [0xe8b53a, 0x8a3ea8, 0xe8b53a, 0x8a3ea8];
    bands.forEach((c, i) => L.push([cyl(0.029, 0.031, 0.034, 0, -0.017 - i * 0.033, 0), c]));
    L.push([ball(0.033, 0, -0.14, 0, 1, 1, 0.9), 0xe8b53a], [new THREE.CapsuleGeometry(0.029, 0.04, 6, 14).rotateZ(Math.PI / 2).translate(0.03, -0.148, 0), 0x8a3ea8], peg(0));
  }
  return still(u, L, kind, { glow: 0.3 });
}
export const clothes = cloth;
export function basket(u) {
  const list = [[new THREE.CylinderGeometry(0.125, 0.09, 0.09, 32, 1, true).translate(0, 0.045, 0), 0xb07a3c], [cyl(0.09, 0.09, 0.012, 0, 0.006, 0, 32), 0x8a5a2a], [ring(0.126, 0.012, 0, 0.09, 0), 0xc99452]];
  for (const [r, y] of [[0.103, 0.025], [0.115, 0.057]]) list.push([ring(r, 0.006, 0, y, 0), 0x8a5a2a]);
  const m = still(u, list, 'basket', { glow: 0.28 }); m.material.side = THREE.DoubleSide; return m;
}
// one heap of washing in the basket
export function lump(u, color, w, h, stripe, name) {
  const list = [[pillow(w, h, w * 0.75, 0.75), color], [tube([[-w * 0.35, h * 0.3, w * 0.3], [0, h * 0.12, w * 0.4], [w * 0.36, h * 0.36, w * 0.28]], h * 0.11, 16), stripe]];
  return still(u, list, name, { glow: 0.3 });
}
// the line between two posts, sagging a little
export function washLine(u, x0, x1, y, z) {
  const list = [[tube([[x0, y + 0.02, z], [(x0 + x1) / 2, y - 0.008, z], [x1, y + 0.02, z]], 0.0045, 40), 0xf4efe4]];
  for (const x of [x1]) list.push([cyl(0.022, 0.018, y + 0.06, x, (y + 0.06) / 2, z), 0x8a5c34], [ball(0.024, x, y + 0.07, z), 0x8a5c34]);
  return still(u, list, 'wash-line', { glow: 0.3 });
}
// the house corner with its open door; the doorway's middle is at x = 0
export function porch(u) {
  const W = 0xf1e2c4, T = 0x8a4a2c, list = [];
  for (const [x, w] of [[-0.151, 0.05], [0.151, 0.05]]) list.push([rbox(w, 0.84, 0.07, 0.008).translate(x, 0.42, -0.02), W]);
  list.push([rbox(0.3, 0.07, 0.07, 0.008).translate(0, 0.835, -0.02), W]);
  list.push([rbox(0.26, 0.8, 0.01, 0.004).translate(0, 0.4, -0.085), 0x3a2416]);
  for (const x of [-0.128, 0.128]) list.push([rbox(0.022, 0.8, 0.09, 0.006).translate(x, 0.4, -0.02), T]);
  list.push([rbox(0.28, 0.024, 0.09, 0.006).translate(0, 0.804, -0.02), T]);
  for (const k of [-1, 1]) list.push([rbox(0.27, 0.035, 0.2, 0.01).rotateZ(-k * 0.42).translate(k * 0.115, 0.93, 0.01), 0xb4523a]);
  list.push([rbox(0.05, 0.05, 0.21, 0.012).translate(0, 0.985, 0.01), 0x93402e]);
  list.push([new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-0.17, 0), new THREE.Vector2(0.17, 0), new THREE.Vector2(0, 0.13)]), { depth: 0.05, bevelEnabled: false }).translate(0, 0.86, -0.055), W]);
  list.push([rbox(0.34, 0.022, 0.13, 0.008).translate(0, 0.008, 0.02), 0x9a9288]);
  return still(u, list, 'porch', { glow: 0.3 });
}
export const doorGlow = 0xffc46a;
export function hills(u) {
  const list = [];
  for (const [x, y, z, rx, ry, c] of [[0.72, -0.02, -0.46, 0.3, 0.3, 0x6fae58], [1.16, -0.02, -0.5, 0.36, 0.4, 0x5c9c60], [1.42, -0.02, -0.42, 0.2, 0.2, 0x7aba55]]) list.push([new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(rx, ry, 0.08).translate(x, -0.03, z), c]);
  for (const [x, y] of [[0.62, 0.3], [1.3, 0.35]]) list.push([cyl(0.012, 0.01, 0.08, x, y - 0.05, -0.4), 0x6a4426], [ball(0.055, x, y + 0.03, -0.4, 1, 1.1, 0.8), 0x3f8044], [ball(0.04, x + 0.035, y, -0.39), 0x4a9048]);
  return still(u, list, 'hills', { glow: 0.3 });
}
// the garden, built in plan units; uniform E: the rain's edge (everything right of it is wet and dark)
export function garden(u, E) {
  const m = new THREE.MeshStandardMaterial({ color: 0x79b84a, roughness: 0.85, emissive: 0x79b84a, emissiveIntensity: 0.22 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { E, uU: { value: 1 / u } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float E; float wet;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat g = sin(vAt.x * 61. + sin(vAt.z * 47.) * 2.) * sin(vAt.z * 83. + vAt.x * 19.); diffuseColor.rgb *= .94 + .08 * g; wet = smoothstep(E - .012, E + .012, vAt.x); diffuseColor.rgb *= mix(vec3(1.), vec3(.1, .17, .34), wet);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= mix(vec3(1.), vec3(.06, .12, .3), wet);');
  };
  m.customProgramCacheKey = () => 'rain-lawn';
  const mesh = new THREE.Mesh(rbox(1.36, 0.07, 0.68, 0.028).translate(0.85, -0.035, -0.07).scale(u, u, u), m); mesh.name = 'lawn'; return mesh;
}
// a sheet of rain from the edge to the right. front: only the falling streaks; else the dark grey-blue wall with its cloud top
export function rain(u, E, front) {
  const U = { E, ph: { value: 0 }, k: { value: 1 } };
  const geo = new THREE.PlaneGeometry(1.6, 1.16).translate(1.02, 0.56, 0).scale(u, u, u);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vAt; void main(){ vAt = position * ${(1 / u).toFixed(5)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float E, ph, k; varying vec3 vAt; float h(float n){ return fract(sin(n * 91.3) * 437.5); }
      void main(){ float x = vAt.x, y = vAt.y; float edge = E + .008 * sin(y * 23. + ph * 62.83) + ${front ? '.0' : '.012 * sin(y * 9. - ph * 31.4)'};
        float inside = smoothstep(edge - .006, edge + .01, x) * (1. - smoothstep(1.4, 1.62, x)) * smoothstep(0., .03, y);
        float top = ${front ? '.9' : '.92'} + .075 * abs(sin(x * 15.)) + .035 * abs(sin(x * 34. + 2.));
        inside *= 1. - smoothstep(top - .05, top + .03, y);
        float u2 = (x + y * .12) * 46., col = floor(u2), f = fract(y * (2.2 + h(col)) + ph * (19. + floor(h(col + 3.) * 6.)) + h(col + 7.));
        float streak = smoothstep(.16, .0, abs(fract(u2) - .5)) * smoothstep(.55, .9, f);
        float lip = exp(-pow((x - edge - .012) / .014, 2.)) * (1. - smoothstep(top - .08, top, y));
        ${front ? 'vec3 c = vec3(.82, .9, 1.); float a = inside * streak * .7 + lip * .3 * smoothstep(0., .03, y);'
    : `float cloud = smoothstep(top - .2, top - .04, y); vec3 c = mix(vec3(.022, .042, .09), vec3(.075, .095, .15), cloud); c = mix(c, vec3(.28, .4, .65), streak * .6 + lip * .7); float a = inside * (.9 + .08 * cloud);`}
        gl_FragColor = vec4(c, a * k);\n#include <colorspace_fragment>\n }` }));
  m.name = front ? 'rain-front' : 'rain-wall'; m.renderOrder = front ? 6 : 1; m.userData.flies = true; m.frustumCulled = false;
  m.U = U; return m;
}
