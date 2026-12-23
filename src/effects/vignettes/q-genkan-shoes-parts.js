// Props of the 玄関 scene: the cutaway entrance (tiles, raised wooden floor, walls), the door, outside light, shoe
// cupboard, umbrella stand, mirror, lamp, shoes, slippers and the woman's bag. All built in unit space (x u).
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

export const TILE = 0.025, FLOOR = 0.175, EDGE = 0.085, LEFT = 0.66;   // tile top, wood top, the step's front face z, its left side x
const box = (w, h, d, x, y, z, e = 0.12) => pillow(w, h, d, e).translate(x, y, z);

export function room(u) {
  const list = [], wood = [0xb47a3e, 0xbd8446, 0xaa7036, 0xb98044];
  // grout bed and stone tiles
  list.push([box(1.26, 0.03, 0.8, 0.77, 0, -0.03, 0.06), 0x23252a]);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) {
    const x = 0.14 + 0.1575 * (i + 0.5), z = -0.43 + 0.16 * (j + 0.5);
    if (x > LEFT && z < EDGE - 0.08) continue;
    list.push([box(0.15, 0.016, 0.152, x, TILE - 0.008, z), rand(i, j) > 0.5 ? 0x626874 : 0x555b66]);
  }
  // the raised floor: a dark riser, planks running to the back, a rounded nosing (the agari-kamachi)
  const w = 1.4 - LEFT, d = EDGE + 0.43;
  list.push([box(w - 0.02, FLOOR - 0.03, d - 0.03, LEFT + w / 2 + 0.01, (FLOOR - 0.03) / 2, EDGE - d / 2 - 0.015), 0x4d2f1c]);
  for (let i = 0; i < 9; i++) list.push([box(w / 9 - 0.003, 0.03, d - 0.045, LEFT + (w / 9) * (i + 0.5), FLOOR - 0.015, EDGE - d / 2 - 0.022), wood[(i * 3) % 4]]);
  list.push([box(w + 0.015, 0.05, 0.055, LEFT + w / 2, FLOOR - 0.022, EDGE - 0.022, 0.25), 0xe8b468]);
  list.push([box(0.045, 0.05, d, LEFT + 0.016, FLOOR - 0.022, EDGE - d / 2, 0.25), 0xc88d4a]);
  // back wall: plaster, a wooden dado, a skirting board and a top beam
  list.push([box(0.86, 0.9, 0.04, 0.97, 0.49, -0.45, 0.05), 0xc9ab85]);
  list.push([box(0.86, 0.035, 0.05, 0.97, 0.94, -0.44, 0.2), 0x6a4426]);
  list.push([box(0.86, 0.04, 0.05, 0.97, FLOOR + 0.02, -0.43, 0.2), 0x7a5030]);
  list.push([box(0.035, 0.94, 0.06, 0.55, 0.48, -0.44, 0.2), 0x6a4426]);
  return still(u, list, 'genkan-room', { glow: 0.22 });
}

// the door in its own frame (x across, faces +z): { frame, leaf } , leaf turns about its right edge
export function door(u) {
  const f = [];
  for (const x of [-0.212, 0.212]) f.push([box(0.04, 0.99, 0.075, x, 0.495, 0, 0.2), 0x6a4426]);
  f.push([box(0.47, 0.05, 0.085, 0, 0.99, 0, 0.2), 0x6a4426], [box(0.46, 0.025, 0.09, 0, 0.012, 0, 0.3), 0x8a8e94]);
  const frame = still(u, f, 'genkan-frame');
  const leaf = new THREE.Group(); leaf.name = 'genkan-leaf'; leaf.position.x = 0.19 * u;
  const l = [[box(0.38, 0.945, 0.032, -0.19, 0.495, 0, 0.08), 0x8d4f2c]];
  for (const x of [-0.1, -0.06]) l.push([box(0.008, 0.82, 0.006, x + 0.04, 0.5, 0.018), 0x6d3a20]);
  l.push([box(0.108, 0.76, 0.012, -0.235, 0.52, 0.015), 0x3c2416]);
  l.push([box(0.016, 0.17, 0.016, -0.33, 0.5, 0.045, 0.4), 0xd8d4c8]);
  for (const y of [0.43, 0.57]) l.push([box(0.014, 0.014, 0.035, -0.33, y, 0.028), 0xb8b4a8]);
  leaf.add(still(u, l, 'genkan-door'));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.084 * u, 0.73 * u), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 v; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9,78.2)))*43758.5); }
      void main(){ vec3 c = mix(vec3(0.36,0.5,0.66), vec3(0.66,0.78,0.9), v.y);
      c += 0.05*h(floor(v*vec2(14.,120.))) + 0.12*smoothstep(0.2,0.0,abs(v.x-0.3)); gl_FragColor = vec4(c,1.); }` }));
  glass.name = 'genkan-glass'; glass.position.set(-0.235 * u, 0.52 * u, 0.0225 * u); leaf.add(glass);
  // outside: the blue evening behind the doorway
  const out = new THREE.Mesh(new THREE.PlaneGeometry(0.39 * u, 0.95 * u), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 v; void main(){ vec3 c = mix(vec3(0.24,0.36,0.62), vec3(0.07,0.11,0.27), smoothstep(0.25,1.,v.y));
      float roof = step(v.y, 0.3 + 0.08*max(0., 1.-abs(v.x-0.3)*4.) ); c = mix(c, vec3(0.05,0.07,0.14), roof);
      c += vec3(1.,0.72,0.35)*smoothstep(0.07,0.0,length((v-vec2(0.7,0.55))*vec2(1.,2.4)));
      gl_FragColor = vec4(c,1.); }` }));
  out.name = 'genkan-outside'; out.position.set(0, 0.495 * u, -0.03 * u);
  return { frame, leaf, out };
}

// a soft patch of light (additive), fading to its edges
export function glow(u, w, h, color) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({
    uniforms: { k: { value: 0 }, c: { value: new THREE.Color(color) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'uniform float k; uniform vec3 c; varying vec2 v; void main(){ float d = length(v-0.5)*2.; gl_FragColor = vec4(c, k*pow(max(0.,1.-d),1.4)); }' }));
  m.name = 'genkan-glow'; m.renderOrder = 5;
  return m;
}

export function furniture(u) {
  const list = [], y = FLOOR;
  // shoe cupboard with two doors, knobs, legs and a top board
  list.push([box(0.29, 0.25, 0.14, 1.25, y + 0.15, -0.34), 0x9a6436]);
  for (const x of [1.182, 1.318]) list.push([box(0.128, 0.215, 0.012, x, y + 0.148, -0.268), 0xb57c46]);
  for (const x of [1.232, 1.268]) list.push([ball(0.011, x, y + 0.16, -0.255), 0x3a2414]);
  for (const x of [1.13, 1.37]) list.push([box(0.025, 0.04, 0.12, x, y + 0.017, -0.34), 0x5a3a20]);
  list.push([box(0.32, 0.025, 0.165, 1.25, y + 0.285, -0.335, 0.2), 0x6a4426]);
  // vase with a camellia sprig
  const t = y + 0.297;
  list.push([lathe([[0, 0], [0.028, 0], [0.043, 0.035], [0.036, 0.07], [0.017, 0.09], [0.022, 0.105]]).translate(1.17, t, -0.33), 0x3f7f86]);
  list.push([tube([[1.17, t + 0.09, -0.33], [1.165, t + 0.15, -0.325], [1.135, t + 0.2, -0.32]], 0.004), 0x4a3420]);
  for (const [x, yy] of [[1.15, 0.17], [1.19, 0.14], [1.125, 0.15]]) list.push([ball(0.028, x, t + yy, -0.318, 1, 0.45, 0.6), 0x3f7a3a]);
  list.push([ball(0.028, 1.135, t + 0.205, -0.305), 0xd9445a], [ball(0.01, 1.135, t + 0.208, -0.28), 0xf4cc4a]);
  // key dish with keys
  list.push([lathe([[0, 0], [0.04, 0], [0.062, 0.022], [0.052, 0.022], [0.036, 0.008], [0, 0.008]]).translate(1.31, t, -0.31), 0xe8e0d0]);
  list.push([ring(0.017, 0.004, 1.3, t + 0.02, -0.31), 0xd8b450], [box(0.045, 0.008, 0.012, 1.33, t + 0.022, -0.305), 0xd8b450]);
  // round mirror
  list.push([G.torus(0.105, 0.015, Math.PI * 2, 1.27, 0.68, -0.415), 0x6a4426], [G.cyl(0.103, 0.103, 0.008, 1.27, 0.68, -0.425, Math.PI / 2, 0, 0, 40), 0x9fb4c4]);
  list.push([tube([[1.22, 0.68, -0.415], [1.24, 0.72, -0.415], [1.27, 0.74, -0.415]], 0.005), 0xf4f8ff]);
  // umbrella stand: a glazed pot with two furled umbrellas
  list.push([lathe([[0, 0], [0.06, 0], [0.066, 0.02], [0.062, 0.2], [0.072, 0.215], [0.06, 0.222], [0.052, 0.2]]).translate(0.59, TILE, -0.33), 0x2f4a6a]);
  [[0.57, -0.07, 0xc9483c], [0.62, 0.09, 0xe0b040]].forEach(([x, lean, col]) => {
    const u1 = [lathe([[0.004, 0], [0.03, 0.2], [0.033, 0.27], [0.006, 0.33], [0.004, 0.36]], 1, 16), tube([[0, 0.35, 0], [0, 0.41, 0], [0.012, 0.435, 0], [0.035, 0.428, 0], [0.04, 0.405, 0]], 0.008)];
    u1.forEach((g, i) => list.push([g.rotateZ(-lean).translate(x, TILE + 0.09, -0.33), i ? 0x3a2414 : col]));
  });
  return still(u, list, 'genkan-furniture', { glow: 0.28 });
}

export function lamp(u) {
  const g = new THREE.Group(); g.name = 'genkan-lamp';
  g.add(still(u, [[G.cyl(0.003, 0.003, 0.12, 0, 0.1, 0), 0x2a1c10], [lathe([[0.11, 0], [0.1, 0.03], [0.06, 0.065], [0.02, 0.078], [0.012, 0.09]]), 0xe9b56a]], 'genkan-shade', { glow: 0.55 }));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.038 * u, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe6b0 }));
  bulb.name = 'genkan-bulb'; bulb.position.y = 0.008 * u; g.add(bulb);
  return g;
}

// outline of a sole, toe toward +z
function sole(len, wid, th, y) {
  const s = new THREE.Shape(), L = len / 2, W = wid / 2;
  s.moveTo(0, -L);
  s.bezierCurveTo(W * 1.05, -L, W * 0.8, -L * 0.15, W, L * 0.35);
  s.bezierCurveTo(W * 1.12, L * 1.02, -W * 1.12, L * 1.02, -W, L * 0.35);
  s.bezierCurveTo(-W * 0.8, -L * 0.15, -W * 1.05, -L, 0, -L);
  return G.slab(s, th, 0.3, { curveSegments: 10 }).rotateX(Math.PI / 2).translate(0, y, 0);
}

// a red leather shoe: origin under its middle, toe +z
export function shoe(u) {
  return still(u, [
    [sole(0.145, 0.08, 0.018, 0.009), 0x3a2620],
    [box(0.072, 0.042, 0.1, 0, 0.034, 0.018, 0.75), 0xd8343c],
    [box(0.07, 0.05, 0.055, 0, 0.038, -0.035, 0.6), 0xd8343c],
    [ball(0.027, 0, 0.0605, -0.028, 1, 0.12, 1.25), 0x3a1418],
    [ring(0.03, 0.005, 0, 0.063, -0.028, 1.25), 0xf6d8c0],
    [box(0.074, 0.01, 0.017, 0, 0.0555, 0.008, 0.4), 0xa82430], [ball(0.007, 0.022, 0.061, 0.008), 0xf4cc4a],
  ], 'genkan-shoe', { glow: 0.38, roughness: 0.4 });
}

export function slipper(u) {
  const vamp = new THREE.SphereGeometry(0.043, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1.5).translate(0, 0.014, 0.022);
  return still(u, [
    [sole(0.15, 0.086, 0.018, 0.009), 0xf2ead8], [vamp, 0x2fb0a8],
    [tube([[-0.043, 0.018, 0.022], [-0.025, 0.05, -0.002], [0, 0.058, -0.01], [0.025, 0.05, -0.002], [0.043, 0.018, 0.022]], 0.006), 0xf6f0dc],
    [ball(0.028, 0, 0.018, -0.038, 1.1, 0.1, 1.2), 0xd8cbb0],
  ], 'genkan-slipper', { glow: 0.38 });
}

// shoulder bag: origin at the shoulder, hanging down
export function bag(u) {
  return still(u, [
    [tube([[0.004, -0.15, 0.04], [-0.008, -0.01, 0.022], [-0.012, 0.012, 0], [-0.008, -0.01, -0.022], [0.004, -0.15, -0.04]], 0.007), 0x4a2c1c],
    [box(0.075, 0.135, 0.145, 0.018, -0.205, 0, 0.3), 0x4f7d52], [box(0.082, 0.05, 0.15, 0.019, -0.158, 0, 0.35), 0x3a6240], [ball(0.01, 0.062, -0.172, 0), 0xf4cc4a],
  ], 'genkan-bag');
}
