// Props of 台風 "typhoon": the island with its village, lighthouse, palms, harbour and boats, the sea, the cloud spiral,
// the rain. Built in unit space (u = 1) about the middle of the island's foot.
import * as THREE from 'three';
import { still, ball, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

export const TOP = 0.105;
const at = (g, x, y, z) => g.translate(x, y, z);
const box = (w, h, d, x, y, z, r = 0.004) => at(rbox(w, h, d, r, 1), x, y, z);
const edge = (a) => 1 + 0.08 * Math.sin(3 * a + 1) + 0.05 * Math.sin(7 * a) + 0.03 * Math.sin(13 * a + 2);
// a round-cliffed island: rock sides with strata, a grass top
function land(cx, cz, rx, rz, h, seed) {
  const n = 96, rings = [[1.1, -0.01, 0x4a4038], [1.04, 0.03, 0x8a7862], [1.02, 0.045, 0x6a5a4a], [0.995, 0.07, 0x9a8a70], [0.975, h - 0.014, 0x7a6a54], [0.96, h, 0x4f8a3a], [0.6, h + 0.012, 0x5c9a40], [0, h + 0.015, 0x62a044]];
  const pos = [], col = [], idx = [], c = new THREE.Color();
  rings.forEach(([s, y, hex], j) => { for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, rough = j > 0 && j < 5 ? (rand(i, j + seed) - 0.5) * 0.05 : 0, k = (edge(a + seed) + rough) * s;
    pos.push(cx + Math.cos(a) * rx * k, y, cz + Math.sin(a) * rz * k); c.setHex(hex).multiplyScalar(0.88 + 0.24 * rand(i, j * 7)); col.push(c.r, c.g, c.b);
  } });
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function gable(w, h, d) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }).translate(0, 0, -d / 2);
}
export const HOUSES = [[-0.17, -0.06, 1], [-0.06, -0.1, 0.9], [0.06, -0.06, 1.1], [0.18, -0.1, 0.95], [0.29, -0.04, 0.85], [-0.12, 0.045, 1.05], [0.02, 0.05, 0.95], [0.15, 0.035, 1]];
export function island(u) {
  const g = new THREE.Group(), geo = land(0, -0.03, 0.4, 0.19, TOP, 0); geo.scale(u, u, u);
  const m = still(u, [[new THREE.BoxGeometry(0.001, 0.001, 0.001), 0]], 'island', { glow: 0.22, roughness: 0.95 });
  m.geometry = geo; g.add(m);
  const L = [], walls = [0xf2e8d6, 0xe8d0b0, 0xdfe6e8, 0xf0dcc0], roofs = [0xc0503a, 0x3c5c8a, 0x8a3a30, 0x50606c];
  HOUSES.forEach(([x, z, s], i) => {
    const w = 0.078 * s, h = 0.055 * s, y = TOP + 0.01;
    L.push([box(w, h, 0.055, x, y + h / 2, z), walls[i % 4]], [at(gable(w + 0.018, 0.038 * s, 0.062), x, y + h - 0.002, z), roofs[(i * 3 + 1) % 4]]);
    L.push([box(0.016, 0.028, 0.004, x - w * 0.2, y + 0.014, z + 0.029, 0.001), 0x4a3020], [box(0.018, 0.018, 0.004, x + w * 0.22, y + h * 0.55, z + 0.029, 0.001), 0xffd070], [box(0.012, 0.028, 0.012, x + w * 0.28, y + h + 0.026 * s, z - 0.01, 0.002), 0x6a5a50]);
  });
  // harbour wall curving out into the sea, with a quay
  const pts = [[-0.34, 0.11], [-0.32, 0.22], [-0.22, 0.285], [-0.08, 0.295], [0.0, 0.265]];
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0.02, z)));
  for (let i = 0; i <= 26; i++) { const p = curve.getPointAt(i / 26); L.push([box(0.034, 0.036 + 0.006 * (i % 2), 0.034, p.x, p.y - 0.008, p.z, 0.008), i % 3 ? 0x8a8a90 : 0x77777e]); }
  L.push([box(0.2, 0.02, 0.05, -0.12, 0.028, 0.14), 0x8a6a48]);
  // the washing line
  for (const x of [0.2, 0.34]) L.push([at(G.cyl(0.004, 0.004, 0.09, 0, 0, 0, 0, 0, 0, 8), x, TOP + 0.052, 0.07), 0x6a5040]);
  L.push([tube([[0.2, TOP + 0.093, 0.07], [0.27, TOP + 0.085, 0.07], [0.34, TOP + 0.093, 0.07]], 0.0018), 0xe0e0e0]);
  // the lighthouse on its own rock
  const lx = -0.31, lz = -0.03;
  L.push([at(lathe([[0.046, 0], [0.04, 0.07], [0.033, 0.075], [0.03, 0.14], [0.027, 0.19], [0, 0.19]]), lx, TOP, lz), 0xf6f2ea]);
  L.push([at(lathe([[0.038, 0.07], [0.034, 0.11]]), lx, TOP, lz), 0xc8352a], [at(G.cyl(0.042, 0.036, 0.012, 0, 0, 0, 0, 0, 0, 24), lx, TOP + 0.195, lz), 0x30343c]);
  L.push([at(G.cyl(0.02, 0.02, 0.034, 0, 0, 0, 0, 0, 0, 16), lx, TOP + 0.218, lz), 0xfff0a0], [at(G.dome(0.03, 0.03), lx, TOP + 0.235, lz), 0xc8352a], [ball(0.006, lx, TOP + 0.268, lz), 0x30343c], [box(0.016, 0.03, 0.004, lx, TOP + 0.02, lz + 0.046), 0x4a3020]);
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.2 + 0.18 * rand(i, 3); L.push([ball(0.012 + 0.01 * rand(i, 4), Math.cos(a) * r * 1.5, TOP + 0.01, -0.09 + Math.sin(a) * r * 0.35, 1, 0.8, 1), rand(i, 5) > 0.5 ? 0x3c7a34 : 0x2f6a30]); }
  g.add(still(u, L, 'village', { glow: 0.28 }));
  return g;
}
// five palms in one mesh; the vertex shader lays them over (bend, radians; + = to the right)
export const PALMS = [[-0.02, 0.12], [0.07, 0.135], [0.16, 0.125], [0.25, 0.11], [0.34, 0.07]];
export function palms(u) {
  const list = [], bases = [];
  PALMS.forEach(([x, z], i) => {
    const h = 0.17 + 0.03 * rand(i, 1), y0 = TOP + 0.005, lean = (rand(i, 2) - 0.5) * 0.04, L = [];
    L.push([tube([[x, y0, z], [x + lean * 0.4, y0 + h * 0.5, z], [x + lean, y0 + h, z]], 0.009), 0x8a6a44]);
    for (let k = 1; k < 7; k++) L.push([G.torus(0.01, 0.0025, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(x + lean * k / 7, y0 + h * k / 7, z), 0x6a4e30]);
    for (let k = 0; k < 7; k++) {
      const a = k / 7 * Math.PI * 2 + i, dx = Math.cos(a), dz = Math.sin(a), tx = x + lean, ty = y0 + h;
      const f = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0], [0.035, 0.03], [0.072, 0.012], [0.098, -0.028]].map(([r, y]) => new THREE.Vector3(tx + dx * r, ty + y, z + dz * r))), 12, 0.012, 6);
      const p = f.attributes.position;
      for (let s = 0; s <= 12; s++) for (let j = 0; j <= 6; j++) { const n = s * 7 + j, c = f.parameters.path.getPointAt(s / 12), w = Math.sin(Math.PI * (0.08 + 0.9 * s / 12)); p.setXYZ(n, c.x + (p.getX(n) - c.x) * w, c.y + (p.getY(n) - c.y) * w * 0.45, c.z + (p.getZ(n) - c.z) * w); }
      L.push([f, k % 2 ? 0x2f8a3c : 0x46a04a]);
    }
    for (const [g] of L) bases.push([x, y0, z, g.attributes.position.count]);
    list.push(...L);
  });
  const m = still(u, list, 'palms', { glow: 0.32 });
  const base = []; for (const [x, y, z, n] of bases) for (let i = 0; i < n; i++) base.push(x * u, y * u, z * u);
  m.geometry.setAttribute('aBase', new THREE.Float32BufferAttribute(base, 3));
  const U = { bend: { value: 0 }, flut: { value: 0 }, H: { value: 0.2 * u } }, mat = m.material.clone(), prev = m.material.onBeforeCompile;
  mat.onBeforeCompile = (s, r) => { prev(s, r); Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aBase; uniform float bend, flut, H;').replace('#include <begin_vertex>', `vec3 d = position - aBase; float hk = clamp(length(d.xy) / H, 0., 1.3);
      float an = bend * (.35 + .65 * min(hk, 1.)) + flut * sin(position.x * 190. / H * .2 + position.z * 90.) * .12 * hk * hk;
      vec3 transformed = aBase + vec3(d.x * cos(an) + d.y * sin(an), -d.x * sin(an) + d.y * cos(an), d.z);`); };
  mat.customProgramCacheKey = () => 'typhoon-palms'; m.material = mat; m.userData.U = U; m.frustumCulled = false; return m;
}
export function boat(u, color, name) {
  const hull = lathe([[0, -0.022], [0.016, -0.018], [0.024, -0.004], [0.026, 0.01], [0.02, 0.012]]).scale(1.9, 1, 0.8);
  return still(u, [[hull, color], [at(G.torus(0.025, 0.003, Math.PI * 2).rotateX(Math.PI / 2).scale(1.9, 1, 0.8), 0, 0.011, 0), 0xf0e8d8], [box(0.03, 0.018, 0.024, -0.008, 0.018, 0), 0xf4f0e6], [at(G.cyl(0.0025, 0.0025, 0.07, 0, 0, 0, 0, 0, 0, 8), 0.012, 0.04, 0), 0x6a5040]], name, { glow: 0.35 });
}
const NOISE = `float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }`;
export function sea(u) {
  const U = { ph: { value: 0 }, amp: { value: 0 }, dir: { value: 1 } };
  const geo = new THREE.RingGeometry(0.001, 1, 96, 34).rotateX(-Math.PI / 2).scale(0.53 * u, 1, 0.35 * u);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true,
    vertexShader: `uniform float ph, amp, dir; varying vec3 p; varying float wy; void main(){ p = position / ${u.toFixed(5)}; float T = 6.28318 * ph;
      float w = sin(p.x * 31. - dir * T * 9. + p.z * 12.) * .55 + sin(p.x * 17. + p.z * 37. - T * 13.) * .3 + sin(p.z * 53. - p.x * 11. - T * 17.) * .15;
      wy = w * amp; vec3 q = position; q.y += (w * (.004 + .03 * amp) + .012 * amp) * ${u.toFixed(5)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform float ph, amp; varying vec3 p; varying float wy; ${NOISE} void main(){ float r = length(p.xz / vec2(.53, .35)), T = 6.28318 * ph;
      float g = nz(p.xz * vec2(34., 80.) + vec2(sin(T), cos(T)) * 2.), c = nz(p.xz * 17. - vec2(cos(T * 2.), sin(T * 2.)) * 1.5);
      vec3 col = mix(vec3(.02, .12, .22), vec3(.05, .28, .4), c * .7 + (1. - r) * .3);
      col += vec3(1., .66, .35) * smoothstep(.7, .95, g) * (1. - amp) * .55 * smoothstep(-.1, .45, p.x);
      col = mix(col, vec3(.86, .93, .97), smoothstep(.42, .85, wy + (g - .5) * .5) * .95);
      vec2 e = vec2(p.x, p.z + .03) / vec2(.43, .205); float coast = smoothstep(.2, .02, abs(length(e) - 1.05));
      col = mix(col, vec3(.9, .96, 1.), coast * smoothstep(.45, .7, c + .25 * amp) * (.3 + .7 * amp));
      gl_FragColor = vec4(col, smoothstep(1., .9, r));\n#include <colorspace_fragment>\n}` }));
  m.name = 'sea'; m.userData.U = U; m.userData.flies = true; m.renderOrder = -1; return m;
}
// the spiral: soft lit puffs on a disk (x, y in the disk, h toward the viewer), turning by rot (+ = anticlockwise)
export function spiral(u) {
  const P = [], R = (i, k) => rand(i, k + 20);
  for (let i = 0; i < 200; i++) { const a = R(i, 1) * 6.283, r = 0.112 + 0.05 * R(i, 2) ** 1.4; P.push([a, r, 0.058 + 0.028 * R(i, 3), 0.05 + 0.06 * R(i, 4) * (1.3 - (r - 0.11) * 8), 0.95]); }
  for (let i = 0; i < 240; i++) { const r = 0.16 + 0.085 * R(i, 6); P.push([R(i, 5) * 6.283, r, 0.06 + 0.035 * R(i, 7), 0.02 + 0.035 * R(i, 8), 0.82 + 0.2 * Math.sin(R(i, 5) * 6.283 * 3 - 30 * r)]); }
  for (let i = 0; i < 780; i++) {
    const k = R(i, 9) ** 0.85, r = 0.19 + 0.29 * k, arm = i % 3, j = (R(i, 10) - 0.5) * (0.85 - 0.4 * k);
    P.push([arm * 2.0944 - 2.5 * Math.log(r / 0.19) + j, r + (R(i, 11) - 0.5) * 0.02, (0.068 - 0.044 * k) * (0.7 + 0.6 * R(i, 12)), 0.04 * (1 - k) * R(i, 13), 1 - 0.5 * Math.abs(j)]);
  }
  P.sort((a, b) => a[3] - b[3]);
  const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const off = [], info = [];
  P.forEach(([a, r, s, z, sh], i) => { off.push(Math.cos(a) * r, Math.sin(a) * r, z); info.push(s * 1.12, sh, rand(i, 50) * 40, r); });
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(new Float32Array(off), 3)); g.setAttribute('aInfo', new THREE.InstancedBufferAttribute(new Float32Array(info), 4)); g.instanceCount = P.length;
  const U = { rot: { value: 0 }, k: { value: 1 }, size: { value: 1 }, flash: { value: 0 }, unit: { value: u } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 aOff; attribute vec4 aInfo; uniform float rot, size, unit; varying vec2 q; varying vec3 v;
      void main(){ q = uv * 2. - 1.; v = vec3(aInfo.y, aInfo.z, aInfo.w); float c = cos(rot), s = sin(rot); vec2 p = vec2(c * aOff.x - s * aOff.y, s * aOff.x + c * aOff.y);
        vec3 at = vec3(p.x, p.y * .88 + aOff.z * .47, -p.y * .47 + aOff.z * .88) * size * unit; vec4 mv = modelViewMatrix * vec4(at, 1.);
        mv.xy += position.xy * aInfo.x * size * unit * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float k, flash; varying vec2 q; varying vec3 v; ${NOISE} void main(){ float n = nz(q * 2.6 + v.y), d = length(q) + (n - .5) * .55;
      float a = smoothstep(1., .5, d); if (a < .02) discard; vec3 N = vec3(q, sqrt(max(0., 1. - dot(q, q))));
      float lit = clamp(dot(N, normalize(vec3(.5, .65, .55))) * .75 + .3 + (n - .5) * .35, 0., 1.);
      vec3 col = mix(vec3(.24, .31, .48), vec3(1., .98, .95), smoothstep(.12, .95, lit)) * (.55 + .45 * v.x) * mix(.62, 1., smoothstep(.11, .16, v.z));
      col += vec3(.5, .6, 1.) * flash * smoothstep(.22, .0, abs(v.z - .25));
      gl_FragColor = vec4(col, a * k * .96);\n#include <colorspace_fragment>\n}` }));
  m.name = 'spiral'; m.userData.U = U; m.userData.flies = true; m.frustumCulled = false; m.renderOrder = 3; return m;
}
export function rain(u, n = 150) {
  const q = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const a = []; for (let i = 0; i < n; i++) a.push(rand(i, 71), rand(i, 72), rand(i, 73), Math.floor(rand(i, 74) * 3));
  g.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); g.instanceCount = n;
  const U = { ph: { value: 0 }, k: { value: 0 }, dir: { value: 1 }, unit: { value: u } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 aR; uniform float ph, dir, unit; varying vec2 q; varying float hi; void main(){ q = uv; float f = fract(aR.y + ph * (14. + aR.w * 2.));
      vec2 s = normalize(vec2(dir * .85, -.55)); vec3 c = vec3((aR.x - .5) * 1.05 + s.x * (f - .5) * .3, .4 * (1. - f), (aR.z - .5) * .55);
      c.xy += s * position.y * .085 + vec2(-s.y, s.x) * position.x * .006; hi = c.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(c * unit, 1.); }`,
    fragmentShader: `uniform float k; varying vec2 q; varying float hi; void main(){ gl_FragColor = vec4(.7, .82, 1., .75 * k * smoothstep(0., .4, q.y) * smoothstep(1., .6, q.y) * smoothstep(.4, .26, hi));\n#include <colorspace_fragment>\n}` }));
  m.name = 'rain'; m.userData.U = U; m.userData.flies = true; m.frustumCulled = false; m.renderOrder = 5; return m;
}
