// Props of q-fireworks-just (間に合う): hill with steps, bench, river, barge and tubes, fuse, burst, sandals, cool box, fan.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, pillow, tube, sheet, lerp } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const TOP = 0.22, FOOT = 0.42, HEAD = 0.86, STEPS = 6;
// the ground under a runner: level, the six steps, the top
export const ground = (x) => (x <= FOOT ? 0 : x >= HEAD ? TOP : TOP * (x - FOOT) / (HEAD - FOOT));

export function hill(u) {
  const g = new THREE.Group(); g.name = 'hill';
  const s = new THREE.Shape(); const w = (HEAD - FOOT) / STEPS, h = TOP / STEPS;
  s.moveTo(FOOT - 0.03, -0.05); s.lineTo(FOOT - 0.03, 0);
  for (let i = 0; i < STEPS; i++) { s.lineTo(FOOT + i * w, i * h); s.lineTo(FOOT + i * w, (i + 1) * h - 0.008); }
  s.lineTo(HEAD, TOP - 0.008); s.lineTo(1.42, TOP - 0.008); s.quadraticCurveTo(1.47, TOP - 0.02, 1.46, -0.05); s.closePath();
  const body = [[G.slab(s, 0.3, 0.012).translate(0, 0, 0), 0x17301f]];
  body[0][0].computeBoundingBox(); const bz = body[0][0].boundingBox; body[0][0].translate(0, 0, 0.07 - (bz.max.z + bz.min.z) / 2);
  const wood = [];
  for (let i = 0; i < STEPS; i++) wood.push([rbox(w + 0.014, 0.018, 0.39, 0.006).translate(FOOT + i * w + w / 2 - 0.004, (i + 1) * h - 0.008, 0.092), i % 2 ? 0xc89058 : 0xb47c48],
    [rbox(w, (i + 1) * h, 0.02, 0.004).translate(FOOT + i * w + w / 2, (i + 1) * h / 2 - 0.014, 0.265), 0x5a3c24]);
  const grass = [];
  for (let i = 0; i < 170; i++) {
    const r = (k) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5; return v - Math.floor(v); };
    const x = lerp(0.46, 1.43, r(1)), y = i < 40 ? TOP - 0.01 : Math.max(0.004, Math.min(ground(x) - 0.03, TOP - 0.02) * r(2)), z = i < 40 ? 0.16 + r(3) * 0.06 : 0.232;
    if (x < HEAD + 0.01) continue;
    for (let j = -1; j <= 1; j++) grass.push([tube([[x + j * 0.004, y, z], [x + j * 0.009, y + 0.016, z + 0.004], [x + j * 0.018, y + 0.028 + r(4 + j) * 0.012, z + 0.006]], 0.0022, 4), r(5) > 0.5 ? 0x3c6b3a : 0x2c5030]);
  }
  const front = [[rbox(1.3, 0.05, 0.3, 0.02).translate(0.8, -0.027, 0.22), 0x12241a]];
  g.add(still(u, [...body, ...front], 'hill-earth', { glow: 0.25 }), still(u, wood, 'hill-steps', { glow: 0.28 }), still(u, grass, 'hill-grass', { glow: 0.4 }));
  return g;
}
export function bench(u) {
  const w = 0.5, list = [], h = 0.144;
  for (let i = 0; i < 3; i++) list.push([rbox(w, 0.016, 0.045, 0.006).translate(0, h - 0.008, -0.04 + i * 0.05), 0x9a6c40]);
  for (let i = 0; i < 2; i++) list.push([rbox(w, 0.04, 0.014, 0.006).translate(0, h + 0.055 + i * 0.058, -0.082 - i * 0.012), 0x9a6c40]);
  for (const s of [-1, 1]) {
    list.push([rbox(0.022, h, 0.022, 0.007).translate(s * (w / 2 - 0.02), h / 2, 0.055), 0x2a2a30], [rbox(0.022, h + 0.14, 0.022, 0.007).rotateX(-0.09).translate(s * (w / 2 - 0.02), (h + 0.14) / 2, -0.07), 0x2a2a30],
      [rbox(0.024, 0.018, 0.14, 0.007).translate(s * (w / 2 - 0.02), h - 0.028, -0.005), 0x2a2a30]);
  }
  return still(u, list, 'bench', { glow: 0.3 });
}
export function barge(u) {
  const list = [[pillow(0.3, 0.065, 0.12, 0.3).translate(0, 0.02, 0), 0x4a3426], [rbox(0.27, 0.014, 0.1, 0.005).translate(0, 0.055, 0), 0x8a6a48]];
  [-0.072, 0, 0.072].forEach((x, i) => {
    const h = [0.1, 0.13, 0.11][i];
    list.push([G.cyl(0.024, 0.024, h, x, 0.06 + h / 2, 0, 0, 0, 0, 24), 0x8c8a92], [G.torus(0.024, 0.005, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(x, 0.06 + h, 0), 0xc8c4cc],
      [G.cyl(0.026, 0.026, 0.022, x, 0.075, 0, 0, 0, 0, 24), 0xb03a2c], [ball(0.02, x, 0.06 + h - 0.008, 0, 1, 0.2, 1), 0x0a0a0c]);
  });
  return still(u, list, 'barge', { glow: 0.45 });
}
export function farBank(u) {
  const list = [], lamps = [];
  for (let i = 0; i < 34; i++) {
    const r = (k) => { const v = Math.sin(i * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); };
    const x = 0.22 + i * 0.036 + r(1) * 0.02;
    list.push([ball(0.028 + r(2) * 0.02, x, 0.4 + r(3) * 0.012, -0.41, 1.3, 0.9 + r(4) * 0.5, 0.5, 14), 0x0c1420]);
    if (i % 3 === 1) lamps.push([ball(0.006, x + 0.01, 0.405, -0.385, 1, 1, 1, 8), 0xffb860]);
  }
  const g = new THREE.Group(); g.name = 'far-bank';
  g.add(still(u, [...list, ...lamps, ...lamps.map(([geo, c]) => [geo.clone().translate(0, 0, 0.003), c])], 'far-trees', { glow: 0.55 }));
  return g;
}
const COMMON = 'varying vec2 q; varying vec3 p; uniform float uU; void main(){ q = uv; p = position * uU; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
// the river, leaning back to the far bank, with three broken columns of reflected light
export function river(u) {
  const geo = sheet(20, 20, (s, t) => [lerp(0.16, 1.44, s), lerp(0.0, 0.4, t), lerp(-0.1, -0.4, t)]);
  const uv = []; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) uv.push(i / 20, j / 20);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.scale(u, u, u);
  const U = { uU: { value: 1 / u }, ph: { value: 0 }, at: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, col: { value: [0, 1, 2, 3].map(() => new THREE.Color()) } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, vertexShader: COMMON,
    fragmentShader: `uniform float ph; uniform vec4 at[4]; uniform vec3 col[4]; varying vec2 q; varying vec3 p; const float T = 6.2831853;
    void main(){ float a = T * ph, w = sin(q.y * 130. + sin(q.x * 31. + a * 3.) * 2.2 - a * 7.) * .5 + .5, w2 = sin(q.y * 61. - q.x * 17. + a * 5.) * .5 + .5;
      vec3 c = mix(vec3(.012, .03, .065), vec3(.05, .1, .19), q.y) + vec3(.05, .08, .13) * w * w2;
      for (int i = 0; i < 4; i++) { float d = (p.x - at[i].x + .022 * sin(q.y * 75. + a * 9. + float(i))) / (.05 + .09 * (1. - q.y)); c += col[i] * at[i].y * exp(-d * d) * (.3 + 1.5 * w * w) * (.55 + .45 * q.y); }
      gl_FragColor = vec4(c, smoothstep(0., .14, q.x) * smoothstep(1., .93, q.x));
      #include <colorspace_fragment>
    }` }));
  m.name = 'river'; m.userData.set = (ph) => { U.ph.value = ph; }; m.userData.U = U;
  return m;
}
export function fuse(u) {
  const curve = new THREE.CatmullRomCurve3([[1.38, 0.045, 0.34], [1.18, 0.02, 0.36], [0.98, 0.05, 0.35], [0.76, 0.018, 0.36], [0.54, 0.05, 0.34], [0.34, 0.025, 0.32], [0.22, 0.05, 0.2], [0.2, 0.11, 0.02], [0.24, 0.17, -0.14], [0.308, 0.23, -0.2], [0.38, 0.265, -0.2]].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const U = { at: { value: 0 } };
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.0075, 10).scale(u, u, u), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float at; varying vec2 q; void main(){ float b = step(q.x, at), tw = .82 + .18 * sin(q.x * 520. + q.y * 12.566);
      vec3 c = mix(vec3(.62, .5, .32) * tw, vec3(.07, .05, .05), b) + b * vec3(1., .35, .05) * exp(-(at - q.x) * 28.);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` }));
  m.name = 'fuse'; return { mesh: m, curve, set: (k) => { U.at.value = k; } };
}
// a chrysanthemum: thin streaks from one middle, all moved in the shader; set(age in seconds, fade)
export function burst(u, { color, tip = 0xffffff, R = 0.3, n = 150, seed = 1 }) {
  const N = 14, pos = [], dir = [], par = [], idx = [];
  for (let r = 0; r < n; r++) {
    const rnd = (k) => { const v = Math.sin((r + seed * 31) * 12.99 + k * 78.23) * 43758.5; return v - Math.floor(v); };
    const inner = r % 3 === 0, a = r * 2.39996 + rnd(1) * 0.3, z = (rnd(2) - 0.5) * 0.7, rad = (inner ? 0.55 : 0.93) + rnd(3) * 0.1;
    const base = pos.length / 3;
    for (let i = 0; i <= N; i++) for (const s of [-1, 1]) { pos.push(0, 0, 0); dir.push(Math.cos(a) * rad, Math.sin(a) * rad, z * rad); par.push(i / N, s, rnd(4), inner ? 1 : 0); }
    for (let i = 0; i < N; i++) { const b = base + i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('d', new THREE.Float32BufferAttribute(dir, 3)); geo.setAttribute('pr', new THREE.Float32BufferAttribute(par, 4)); geo.setIndex(idx);
  const U = { age: { value: 0 }, k: { value: 0 }, R: { value: R * u }, c: { value: new THREE.Color(color) }, c2: { value: new THREE.Color(tip) }, w: { value: 0.0065 * u } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 d; attribute vec4 pr; uniform float age, R, w; varying vec4 v; varying float h;
      vec3 at(float t){ float e = 1. - exp(-t * 3.2); return d * R * e + vec3(0., -R * .09 * t * t, 0.); }
      void main(){ float head = age, tail = max(0., age - .75 - age * .25), t = mix(tail, head, pr.x); vec3 a = at(t), b = at(t + .03);
        vec2 n = normalize(vec2(-(b.y - a.y), b.x - a.x) + vec2(1e-6)); a.xy += n * pr.y * w * (.15 + .85 * pow(pr.x, 3.));
        v = pr; h = pr.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(a, 1.); }`,
    fragmentShader: `uniform vec3 c, c2; uniform float k, age; varying vec4 v; varying float h; void main(){
      vec3 col = mix(c, c2, max(v.w * .7, smoothstep(.86, 1., h)));
      float tw = 1. - smoothstep(1.2, 2.6, age) * (.5 + .5 * sin(age * 9. + v.z * 40.)) * .6;
      gl_FragColor = vec4(col, k * (.18 + .82 * h * h) * (1. - abs(v.y) * .5) * tw);
      #include <colorspace_fragment>
    }` }));
  m.name = 'firework'; m.frustumCulled = false; m.userData.flies = true; m.renderOrder = 3;
  m.userData.set = (age, k) => { U.age.value = Math.max(0, age); U.k.value = k; m.visible = k > 0.005 && age > 0; };
  return m;
}
export function sandal(u) {
  return still(u, [[pillow(0.07, 0.016, 0.11, 0.55).translate(0, 0.008, 0.015), 0xd8a868], [tube([[-0.028, 0.016, 0.01], [-0.012, 0.035, 0.035], [0, 0.028, 0.055]], 0.006, 12), 0xc83838], [tube([[0.028, 0.016, 0.01], [0.012, 0.035, 0.035], [0, 0.028, 0.055]], 0.006, 12), 0xc83838]], 'sandal', { glow: 0.45 });
}
export function coolBox(u) {
  return still(u, [[rbox(0.14, 0.095, 0.09, 0.018).translate(0, -0.105, 0), 0x2f8fc0], [rbox(0.148, 0.03, 0.098, 0.013).translate(0, -0.05, 0), 0xf0f2f4],
    [tube([[-0.062, -0.045, 0], [-0.04, 0.002, 0], [0.04, 0.002, 0], [0.062, -0.045, 0]], 0.008, 24), 0xf0f2f4]], 'cool-box', { glow: 0.3 });
}
export function fan(u) {
  const list = [[G.cyl(0.075, 0.075, 0.008, 0, 0.11, 0, Math.PI / 2, 0, 0, 36), 0xf4ead4], [G.torus(0.075, 0.006, Math.PI * 2, 0, 0.11, 0, 0), 0x8a5a30], [G.cyl(0.008, 0.009, 0.09, 0, 0.0, 0, 0, 0, 0, 10), 0x8a5a30],
    [ball(0.022, 0.015, 0.12, 0.003, 1, 1, 0.3, 14), 0xd83c3c], [ball(0.014, -0.028, 0.09, 0.003, 1, 1, 0.3, 12), 0x3878c0]];
  for (let i = -3; i <= 3; i++) list.push([tube([[0, 0.035, 0.006], [i * 0.022, 0.155, 0.006]], 0.0016, 2), 0xc8a878]);
  return still(u, list, 'fan', { glow: 0.45 });
}
