// Props of 始める: the instruments, bows and baton (lengths in the player's own units), the wooden stage, podium and ribbons of sound.
import * as THREE from 'three';
import { still, ball, tube, lathe, ring, V3 } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const cyl = (r0, r1, a, b, seg = 10) => {                        // a rod from a to b
  const A = V3(...a), d = V3(...b).sub(A), g = new THREE.CylinderGeometry(r1, r0, d.length(), seg, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()));
  return g.translate(A.x + d.x / 2, A.y + d.y / 2, A.z + d.z / 2);
};
// a violin-family body: length along +x from 0, width in y, its belly facing +z
function body(len, wide, deep) {
  const half = [[0, 0.02], [0.03, 0.34], [0.16, 0.49], [0.32, 0.45], [0.43, 0.29], [0.56, 0.28], [0.67, 0.39], [0.82, 0.4], [0.95, 0.27], [1, 0.02]];
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.splineThru(half.map(([x, y]) => new THREE.Vector2(x * len, y * wide)));
  s.splineThru(half.slice().reverse().map(([x, y]) => new THREE.Vector2(x * len, -y * wide)));
  return new THREE.ExtrudeGeometry(s, { depth: deep, bevelEnabled: true, bevelThickness: deep * 0.22, bevelSize: deep * 0.18, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -deep / 2);
}
// len: body length. Origin at the tail, neck toward +x, strings on +z
export function fiddle(s, len, wide, deep, name) {
  const z = deep * 0.72, end = len * 1.62, list = [[body(len, wide, deep), 0xc2641f], [body(len * 0.9, wide * 0.86, 0.004).translate(len * 0.05, 0, z - 0.004), 0xd9812f]];
  list.push([cyl(len * 0.05, len * 0.04, [len * 0.96, 0, z * 0.6], [end, 0, z * 0.6], 12), 0x6a3416]);
  list.push([cyl(len * 0.04, len * 0.045, [len * 0.62, 0, z + 0.006], [end - len * 0.08, 0, z + 0.004]), 0x17110f]);
  list.push([new THREE.TorusGeometry(len * 0.055, len * 0.028, 10, 24, Math.PI * 1.7).translate(end + len * 0.04, 0, z * 0.6), 0x8a4318]);
  for (const x of [end - len * 0.09, end - len * 0.19]) list.push([cyl(len * 0.018, len * 0.018, [x, -len * 0.1, z * 0.6], [x, len * 0.1, z * 0.6]), 0x17110f]);
  list.push([rbox(len * 0.04, wide * 0.34, deep * 0.5, deep * 0.1).translate(len * 0.36, 0, z + deep * 0.12), 0xf0d9a8]);
  list.push([rbox(len * 0.2, wide * 0.18, deep * 0.2, deep * 0.05).translate(len * 0.15, 0, z + 0.002), 0x17110f]);
  for (const y of [-0.04, -0.013, 0.013, 0.04]) list.push([cyl(len * 0.006, len * 0.006, [len * 0.2, y * wide, z + deep * 0.3], [end - len * 0.05, y * wide * 0.4, z + 0.012], 5), 0xf4f0e0]);
  for (const k of [-1, 1]) list.push([tube([[len * 0.3, k * wide * 0.2, z + 0.004], [len * 0.38, k * wide * 0.27, z + 0.005], [len * 0.48, k * wide * 0.17, z + 0.004]], len * 0.012, 14), 0x2a1508]);
  return still(s, list, name, { glow: 0.28, roughness: 0.35 });
}
// origin at the frog (in the hand), stick toward +x
export const bow = (s, len) => still(s, [
  [tube([[-0.01, 0.014, 0], [len * 0.5, 0.026, 0], [len, 0.018, 0]], 0.0075, 20), 0x9a5528],
  [cyl(0.0055, 0.0055, [0.01, -0.004, 0], [len, 0, 0], 6), 0xfbf6e8],
  [rbox(0.035, 0.026, 0.014, 0.004).translate(0.008, 0.004, 0), 0x17110f],
], 'bow', { glow: 0.45 });
// along +x, mouth end at 0
export function flute(s) {
  const list = [[cyl(0.011, 0.011, [-0.03, 0, 0], [0.3, 0, 0], 14), 0xdfe6ee]];
  for (let i = 0; i < 7; i++) list.push([ball(0.0075, 0.09 + i * 0.027, 0.002, 0.01, 1, 1, 0.7), 0xffffff]);
  for (const x of [-0.03, 0.07, 0.3]) list.push([cyl(0.0135, 0.0135, [x - 0.006, 0, 0], [x + 0.006, 0, 0], 14), 0xd8b45a]);
  return still(s, list, 'flute', { glow: 0.4, roughness: 0.3 });
}
// a kettledrum: rim at y = h, on three legs
export function kettle(s, h = 0.4, r = 0.15) {
  const list = [[lathe([[0.001, h - 0.17], [r * 0.45, h - 0.165], [r * 0.78, h - 0.13], [r * 0.95, h - 0.075], [r, h - 0.006]]), 0xc87a34],
    [ring(r, 0.011, 0, h, 0), 0xe6e2d8], [ring(r * 0.96, 0.006, 0, h - 0.03, 0), 0xe0b860], [new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2 + 0.3).translate(0, h + 0.002, 0), 0xf6e8c8]];
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; list.push([cyl(0.006, 0.006, [Math.sin(a) * r * 1.02, h, Math.cos(a) * r * 1.02], [Math.sin(a) * r * 1.02, h - 0.05, Math.cos(a) * r * 1.02]), 0xe0b860]); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 1, x = Math.sin(a), z = Math.cos(a); list.push([cyl(0.011, 0.009, [x * r * 0.7, h - 0.13, z * r * 0.7], [x * r * 0.95, 0.008, z * r * 0.95]), 0x9a9488], [ball(0.016, x * r * 0.95, 0.012, z * r * 0.95), 0x55504a]); }
  return still(s, list, 'kettledrum', { glow: 0.25, roughness: 0.35 });
}
export const mallet = (s) => still(s, [[cyl(0.0055, 0.005, [-0.02, 0, 0], [0.13, 0, 0]), 0xd9b47c], [ball(0.026, 0.14, 0, 0), 0xfbf3e0]], 'mallet', { glow: 0.45 });
export const baton = (u) => still(u, [[ball(0.017, 0, 0, 0, 1.3, 1, 1), 0xc99a5a], [cyl(0.011, 0.006, [0.012, 0, 0], [0.25, 0, 0], 12), 0xffffff]], 'baton', { glow: 0.95 });
// swallow tails and a bow tie for the conductor
export function tails(s) {
  const t = new THREE.Shape(); t.moveTo(-0.04, 0); t.lineTo(0.04, 0); t.quadraticCurveTo(0.045, -0.12, 0.025, -0.21); t.quadraticCurveTo(-0.01, -0.13, -0.04, 0);
  const list = [];
  for (const k of [-1, 1]) list.push([new THREE.ExtrudeGeometry(t, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004 }).scale(k, 1, 1).rotateY(k * 0.25).translate(k * 0.05, 0.36, -0.085), 0x24242e]);
  for (const k of [-1, 1]) list.push([ball(0.019, k * 0.019, 0.545, 0.088, 1.2, 0.75, 0.5), 0xffffff]);
  return still(s, list, 'tails', { glow: 0.3 });
}
// floor height (plan units): leaning toward the viewer
export const floorY = (z) => -z * 0.14;
// the stage, built in plan units; uniforms R (how far the light has run) and A (how strong)
export function stageFloor(u, centre) {
  const U = { R: { value: 0 }, A: { value: 0 } };
  const mat = (color) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.55, emissive: color, emissiveIntensity: 0.16 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uU: { value: 1 / u } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position * uU;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float R, A;')
        .replace('#include <color_fragment>', `#include <color_fragment>\nfloat plank = floor(vAt.z * 22.); diffuseColor.rgb *= .86 + .22 * fract(sin(plank * 37.1) * 91.7); diffuseColor.rgb *= smoothstep(.0, .09, fract(vAt.z * 22.)) * .3 + .7;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat d = length((vAt.xz - vec2(${centre[0].toFixed(3)}, ${centre[1].toFixed(3)})) * vec2(1., 1.25));
          float front = exp(-pow((d - R) / .045, 2.)) * step(.001, R), fill = 1. - smoothstep(R - .06, R, d);
          totalEmissiveRadiance += vec3(1., .55, .16) * A * (front * .9 + fill * .2) * (.6 + .4 * diffuseColor.r * 4.);`);
    };
    m.customProgramCacheKey = () => 'baton-floor'; return m;
  };
  const slab = (w, d, th, x, y, z, r) => rbox(w, th, d, r).rotateX(Math.atan(0.14)).translate(x, y + floorY(z) - th / 2, z).scale(u, u, u);
  const front = new THREE.Mesh(slab(1.24, 0.52, 0.07, 0.83, 0, 0.11, 0.025), mat(0x5a3018));
  const back = new THREE.Mesh(slab(1.14, 0.28, 0.11, 0.83, 0.055, -0.24, 0.02), mat(0x452414));
  front.name = 'stage-front'; back.name = 'stage-back';
  return { group: new THREE.Group().add(front, back), U };
}
export function podium(u) {
  const list = [[rbox(0.34, 0.14, 0.2, 0.018).translate(0, 0.07, 0), 0xa81f22], [rbox(0.36, 0.022, 0.22, 0.008).translate(0, 0.145, 0), 0xc8302c], [rbox(0.355, 0.012, 0.215, 0.005).translate(0, 0.015, 0), 0xe0b050]];
  return still(u, list, 'podium', { glow: 0.3, roughness: 0.5 });
}
// a ribbon of sound from a to c by way of b (plan units); set(k grown, phase 0..1, strength)
export function ribbon(u, a, b, c, seed) {
  const U = { a: { value: V3(...a) }, b: { value: V3(...b) }, c: { value: V3(...c) }, g: { value: 0 }, ph: { value: 0 }, k: { value: 0 }, s: { value: seed } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 64, 2), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 a, b, c; uniform float ph, s; varying vec2 q; const float T = 6.2831853;
      void main(){ q = uv; float t = uv.x; vec3 p = mix(mix(a, b, t), mix(b, c, t), t); vec2 d = normalize(2. * mix(b - a, c - b, t).xy + 1e-4), n = vec2(-d.y, d.x);
      float wave = sin(t * 15. - ph * T * 7. + s) * .032 * smoothstep(0., .25, t); float w = .034 * sin(3.14159 * clamp(t * .92 + .04, 0., 1.)) * (.55 + .45 * abs(cos(t * 9. - ph * T * 4. + s)));
      p.xy += n * (wave + (uv.y - .5) * w * 2.); gl_Position = projectionMatrix * modelViewMatrix * vec4(p * ${u.toFixed(5)}, 1.); }`,
    fragmentShader: `uniform float g, k, ph; varying vec2 q; void main(){ float edge = 1. - abs(q.y * 2. - 1.); float al = k * (1. - smoothstep(g - .12, g, q.x)) * (1. - smoothstep(.7, 1., q.x)) * smoothstep(0., .06, q.x) * (.45 + .55 * edge) * (.8 + .2 * sin(q.x * 30. - ph * 6.2831853 * 10.));
      gl_FragColor = vec4(mix(vec3(1., .66, .14), vec3(1., .93, .6), pow(edge, 3.)), al);\n#include <colorspace_fragment>\n }` }));
  m.name = 'ribbon'; m.renderOrder = 5; m.frustumCulled = false; m.userData.flies = true;
  m.set = (g, k, ph) => { U.g.value = g; U.k.value = k; U.ph.value = ph; m.visible = k > 0.003 && g > 0.003; };
  return m;
}
