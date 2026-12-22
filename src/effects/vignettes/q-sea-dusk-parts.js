// Props of 海 q-sea-dusk: the swelling water (a still grid, moved by its vertex shader), the horizon glow, the lighthouse on its rock,
// the beam and the far ship. All lengths in u, plan points (the scene scales the whole group).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';

// travelling swells: wavelength, sideways slant, height, whole periods per loop, phase
export const WAVES = [[0.44, 0.12, 0.038, 3, 0.4], [0.29, -0.3, 0.014, 4, 2.1], [0.18, 0.55, 0.006, 5, 4.4], [0.72, -0.1, 0.022, 2, 1.3], [0.12, -0.75, 0.0032, 7, 5.2]]
  .map(([len, slant, a, n, p]) => { const k = 2 * Math.PI / len; return { kx: k * slant, kd: k, a, n, p }; });
export const yBase = (s) => 0.07 + 0.65 * s;
export const zAt = (s) => 0.35 - 0.7 * s;
const X0 = 0.15, X1 = 1.5, NX = 112, NS = 104, LIP = 6;
const dist = (s) => -Math.log(1 - 0.8 * s) / 0.8;                        // far rows cover more sea: the swells shrink away
export const seaX = (x, s) => (x - 0.7) * (1 + 1.8 * s * s);
export const seaD = dist;

const NOISE = `float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }`;
const TOTAL = WAVES.reduce((t, w) => t + w.a, 0), num = (x) => x.toFixed(6);
// the swells: sharp crests, wide troughs; slopes from the same formula. All of it on the graphics chip
const VERT = `attribute vec3 aStat; attribute float aA; attribute float aAmp; uniform float uPh;
varying vec3 vN, vP, vStat; varying float vH, vA;
void main(){
  float y = 0.0, hx = 0.0, hd = 0.0, f, b, d;
${WAVES.map((w) => `  f = ${num(w.kx)} * aStat.x + ${num(w.kd)} * aStat.y + ${num(w.n)} * uPh + ${num(w.p)}; b = 0.5 * (sin(f) + 1.0); d = ${num(2 * w.a)} * b * cos(f);
  y += ${num(w.a)} * (2.0 * b * b - 0.75); hx += d * ${num(w.kx)}; hd += d * ${num(w.kd)};`).join('\n')}
  vN = normalize(vec3(-hx * aAmp, 1.0, hd * aAmp)); vH = y / ${num(TOTAL * 0.8)}; vStat = aStat; vA = aA;
  vP = position + vec3(0.0, y * aAmp, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 1.0); }`;
const FRAG = `uniform float uPh, uHit, uBeamK; uniform vec2 uLamp, uDir, uRock;
varying vec3 vN, vP, vStat; varying float vH, vA;
${NOISE}
void main(){
  float X = vStat.x, D = vStat.y, s = vStat.z, fine = 1.0 - 0.75 * s;
  // small ripples on top of the swells, whole periods per loop
  float a = 61.0*D + 23.0*X + 9.0*uPh + 2.0*sin(17.0*X), b = 47.0*D - 71.0*X + 11.0*uPh + 2.0*sin(13.0*D), c = 113.0*D + 39.0*X + 14.0*uPh;
  vec2 g = vec2(0.09*cos(a) - 0.14*cos(b) + 0.05*cos(c), 0.16*cos(a) + 0.09*cos(b) + 0.1*cos(c)) * fine;
  vec3 N = normalize(vN + vec3(-g.x, 0.0, g.y));
  float th = mix(0.62, 0.09, pow(s, 0.7));
  vec3 V = vec3(0.0, sin(th), cos(th)), R = reflect(-V, N);
  float F = 0.03 + 0.97 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
  float up = clamp(R.y * 1.8, 0.0, 1.0);
  vec3 sky = mix(vec3(0.95,0.50,0.30), vec3(0.34,0.30,0.55), smoothstep(0.0, 0.22, up));
  sky = mix(sky, vec3(0.06,0.14,0.34), smoothstep(0.2, 0.8, up));
  float crest = smoothstep(-0.45, 0.95, vH);
  vec3 body = mix(vec3(0.001,0.022,0.06), vec3(0.012,0.23,0.235), pow(crest, 1.4));
  body += vec3(0.0,0.07,0.06) * clamp(N.z, 0.0, 1.0);
  vec3 col = mix(body, sky, clamp(F * 1.15, 0.0, 0.85));
  col += vec3(0.28,0.55,0.52) * pow(crest, 4.0) * 0.45;
  col *= 1.0 - 0.38 * smoothstep(0.1, -0.55, vH);                          // dark troughs draw the swell lines
  // the broken path of the last light, narrow far out, wider and sparser nearer
  float w = mix(0.2, 0.05, s), gx = (vP.x - 0.62) / w, path = exp(-gx*gx);
  float fleck = smoothstep(0.45, 0.95, noise(vec2(X*38.0 + sin(uPh*3.0 + D*20.0), D*105.0 + 2.0*sin(uPh*4.0 + X*9.0))));
  float spec = pow(max(dot(R, normalize(vec3(0.0, 0.16, -1.0))), 0.0), 30.0);
  col += vec3(1.0,0.56,0.18) * path * (spec * 1.3 + fleck * (0.25 + 0.9*crest)) * (0.55 + 0.6*s);
  // the lamp's beam on the water
  vec2 r = vP.xz - uLamp; float rl = length(r);
  float beam = smoothstep(0.93, 0.995, dot(r / max(rl, 1e-3), uDir)) * smoothstep(1.15, 0.35, rl) * smoothstep(0.06, 0.18, rl) * uBeamK;
  col += vec3(1.0,0.86,0.55) * beam * (0.04 + 0.8 * pow(crest, 2.5));
  // foam: lace round the rock, a few pale caps
  float lace = noise(vec2(X*55.0, D*75.0 + 1.5*sin(uPh*3.0))) * 0.65 + noise(vec2(X*130.0 + sin(uPh*5.0), D*170.0)) * 0.35;
  vec2 q = (vP.xz - uRock) * vec2(0.82, 1.55);
  float rd = length(q) + (lace - 0.5) * 0.09;
  float foam = smoothstep(0.16 + 0.07*uHit, 0.09, rd) * smoothstep(0.5 - 0.16*uHit, 0.68 - 0.14*uHit, lace);
  foam = max(foam, smoothstep(0.11 + 0.02*uHit, 0.075, rd) * (0.45 + 0.55*smoothstep(0.3, 0.6, lace)));
  foam = max(foam, smoothstep(0.66, 1.05, vH) * smoothstep(0.48, 0.75, lace) * 0.8 * fine);
  col = mix(col, vec3(0.66,0.74,0.82), foam);
  col = mix(col, vec3(0.23,0.15,0.27), smoothstep(0.72, 1.0, s) * 0.75);   // evening haze far out
  col += vec3(0.8,0.34,0.14) * smoothstep(0.93, 1.0, s) * (0.25 + 0.6*path);
  gl_FragColor = vec4(col, vA);
  #include <colorspace_fragment>
}`;

export function water() {
  const rows = NS + LIP, n = NX * rows, pos = new Float32Array(n * 3), stat = new Float32Array(n * 3);
  const al = new Float32Array(n), amp = new Float32Array(n), idx = [];
  for (let j = 0, i = 0; j < rows; j++) for (let c = 0; c < NX; c++, i++) {
    const s = Math.max(0, (j - LIP) / (NS - 1)), lip = j < LIP ? (LIP - j) / LIP : 0, x = X0 + (X1 - X0) * c / (NX - 1);
    const edge = Math.min(1, (x - X0) / 0.16, (X1 - x) / 0.16), side = edge * edge * (3 - 2 * edge);
    pos.set([x, yBase(s) - 0.065 * (1 - Math.cos(lip * 1.57)) - 0.035 * (1 - side), zAt(s) + 0.04 * Math.sin(lip * 1.57)], i * 3);
    stat.set([seaX(x, s), seaD(s) - 0.12 * lip, s], i * 3);
    amp[i] = (1 - 0.7 * s) * (0.35 + 0.65 * side) * (1 - 0.8 * lip);
    al[i] = side * (1 - lip * lip);
    if (j && c) { const a = i - NX - 1; idx.push(a, a + 1, i, a, i, i - 1); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aAmp', new THREE.BufferAttribute(amp, 1));
  geo.setAttribute('aStat', new THREE.BufferAttribute(stat, 3)); geo.setAttribute('aA', new THREE.BufferAttribute(al, 1)); geo.setIndex(idx);
  const uniforms = { uPh: { value: 0 }, uHit: { value: 0 }, uBeamK: { value: 1 }, uLamp: { value: new THREE.Vector2() }, uDir: { value: new THREE.Vector2(1, 0) }, uRock: { value: new THREE.Vector2() } };
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, side: THREE.DoubleSide }));
  mesh.name = 'sea'; mesh.frustumCulled = false; mesh.renderOrder = 1;
  const update = (p) => { uniforms.uPh.value = p; };                      // p: loop phase 0..2pi
  return { mesh, uniforms, update };
}

const flat = (w, h, frag, uniforms, blending = THREE.NormalBlending) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
  uniforms, transparent: true, depthWrite: false, blending,
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform float uPh; varying vec2 vUv; ${NOISE} void main(){ ${frag} \n#include <colorspace_fragment>\n}` }));

// the band of last light standing on the horizon, with dark cloud streaks in it
export function horizon() {
  const m = flat(1.55, 0.5, `float y = vUv.y - 0.2, x = vUv.x;
    float side = smoothstep(0.0, 0.25, x) * smoothstep(1.0, 0.75, x);
    float sun = exp(-pow((x - 0.37) / 0.16, 2.0));
    float a = y > 0.0 ? min(1.0, 1.5 * exp(-y * 4.6)) : exp(y * 26.0);
    vec3 c = mix(vec3(0.42,0.08,0.22), vec3(0.95,0.2,0.1), exp(-max(y, 0.0) * 5.0));
    c = mix(c, vec3(1.0,0.5,0.08), exp(-max(y, 0.0) * 9.0));
    c = mix(c, vec3(1.0,0.82,0.36), sun * exp(-max(y, 0.0) * 8.0));
    c = mix(c, vec3(1.0,0.93,0.66), smoothstep(0.075, 0.062, length(vec2((x - 0.37) * 1.55, y * 0.5))) * step(0.0, y));
    float cl = smoothstep(0.52, 0.78, noise(vec2(x * 7.0 + 0.12 * sin(uPh), y * 38.0)) * 0.75 + noise(vec2(x * 17.0, y * 80.0)) * 0.25) * smoothstep(0.03, 0.12, y);
    c = mix(c, vec3(0.13,0.05,0.14), cl * 0.85);
    gl_FragColor = vec4(c, min(1.0, a * (1.0 + 0.3 * sun)) * side);`, { uPh: { value: 0 } });
  m.position.set(0.82, 0.855, -0.37); m.name = 'horizon'; m.renderOrder = 0;
  return m;
}

// a dark sea rock: a ball pushed in and out by smooth bumps
function boulder(r, x, y, z, sx, sy, sz, seed) {
  const g = new THREE.SphereGeometry(r, 40, 28), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const n = v.clone().normalize();
    const k = 1 + 0.16 * Math.sin(5 * n.x + seed) * Math.sin(4 * n.y + 2 * seed) * Math.sin(5 * n.z + 1) + 0.08 * Math.sin(11 * n.x + 3 * n.y + seed) * Math.sin(9 * n.z - 7 * n.y);
    p.setXYZ(i, v.x * k * sx, v.y * k * sy, v.z * k * sz);
  }
  g.computeVertexNormals(); return g.translate(x, y, z);
}

export function lighthouse() {
  const g = new THREE.Group(); g.name = 'lighthouse';
  g.add(still(1, [[boulder(0.095, 0, 0.015, 0, 1.2, 0.75, 0.9, 1), 0x2b2a38], [boulder(0.055, -0.085, -0.01, 0.035, 1.1, 0.8, 0.9, 4), 0x23232f],
    [boulder(0.05, 0.095, -0.005, 0.03, 1, 0.75, 0.9, 7), 0x343140],
    [boulder(0.036, -0.035, -0.05, 0.085, 1.3, 0.8, 0.9, 2), 0x262531], [boulder(0.03, 0.045, -0.052, 0.09, 1.2, 0.8, 0.9, 9), 0x2f2d3a], [boulder(0.018, -0.14, -0.038, 0.08, 1.2, 0.8, 1, 5), 0x262531]], 'rock', { glow: 0.12, roughness: 0.55 }));
  const seg = 40, cyl = (rt, rb, h, y) => G.cyl(rt, rb, h, 0, y, 0, 0, 0, 0, seg);
  const win = (y, r) => G.sphere(0.0085, 0, y, r, 1, 1.5, 0.5);
  g.add(still(1, [[cyl(0.052, 0.058, 0.025, 0.085), 0x6d6672], [cyl(0.043, 0.048, 0.055, 0.12), 0xf2e6da], [cyl(0.039, 0.043, 0.048, 0.1715), 0xc8403a],
    [cyl(0.033, 0.039, 0.075, 0.233), 0xf2e6da], [cyl(0.049, 0.044, 0.012, 0.276), 0x2a2c3a], [G.torus(0.045, 0.0035, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.299, 0), 0x2a2c3a],
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => [G.cyl(0.0025, 0.0025, 0.02, Math.cos(i * 0.785) * 0.045, 0.29, Math.sin(i * 0.785) * 0.045), 0x2a2c3a]),
    [cyl(0.034, 0.034, 0.006, 0.34), 0x2a2c3a], [G.dome(0.039, 0.034, 0, 0.342, 0), 0xa8322f], [G.sphere(0.008, 0, 0.381, 0), 0x2a2c3a]], 'tower', { glow: 0.22 }));
  g.add(still(1, [[win(0.12, 0.046), 0xffc565], [win(0.232, 0.036), 0xffc565]], 'windows', { glow: 0.9 }));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.056, seg), new THREE.MeshBasicMaterial({ color: 0xffe7a8 })); lamp.position.y = 0.309; lamp.name = 'lamp';
  const posts = still(1, [0, 1, 2, 3, 4, 5].map((i) => [G.cyl(0.0028, 0.0028, 0.058, Math.cos(i * 1.047 + 0.5) * 0.029, 0.309, Math.sin(i * 1.047 + 0.5) * 0.029), 0x2a2c3a]), 'posts', { glow: 0.1 });
  const halo = flat(0.24, 0.24, `float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(1.0, 0.72, 0.34, (exp(-d * d * 14.0) * 0.8 + exp(-d * 4.0) * 0.25) * smoothstep(1.0, 0.6, d));`, { uPh: { value: 0 } }, THREE.AdditiveBlending);
  halo.position.set(0, 0.309, 0.04); halo.name = 'halo'; halo.renderOrder = 4;
  g.add(lamp, posts, halo);
  return { group: g, halo, lampY: 0.309 };
}

// the soft cone of light: apex at the origin, one unit long along +x
export function beam() {
  const geo = new THREE.CylinderGeometry(0.11, 0.012, 1, 40, 1, true).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying float vT, vF; void main(){ vT = position.x; vec4 p = modelViewMatrix * vec4(position, 1.0); vF = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz))); gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float uK; varying float vT, vF; void main(){ gl_FragColor = vec4(1.0, 0.82, 0.5, uK * 0.3 * pow(vF, 2.0) * smoothstep(1.0, 0.25, vT));\n#include <colorspace_fragment>\n}' }));
  m.name = 'beam'; m.renderOrder = 3; m.frustumCulled = false;
  return m;
}

// spray: soft round drops, one mesh of little squares facing the learner
export function mist(count) {
  const pos = new Float32Array(count * 12), uv = new Float32Array(count * 8), idx = [], C = [-1, -1, 1, -1, 1, 1, -1, 1];
  for (let i = 0; i < count; i++) { uv.set(C, i * 8); const a = i * 4; idx.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vUv; void main(){ float a = smoothstep(1.0, 0.15, length(vUv)); gl_FragColor = vec4(0.76, 0.82, 0.9, a * 0.85);\n#include <colorspace_fragment>\n}' }));
  mesh.name = 'spray'; mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.userData.flies = true;
  const set = (i, x, y, z, r) => { for (let c = 0; c < 4; c++) { const o = i * 12 + c * 3; pos[o] = x + C[c * 2] * r; pos[o + 1] = y + C[c * 2 + 1] * r * 1.2; pos[o + 2] = z; } };
  return { mesh, set, commit() { geo.attributes.position.needsUpdate = true; } };
}

// a very small ship far out: dark hull, one warm light
export function ship() {
  const g = new THREE.Group(); g.name = 'ship';
  g.add(still(1, [[G.capsule(0.008, 0.05, 0, 0, 0, Math.PI / 2), 0x14121f], [G.capsule(0.006, 0.012, 0.012, 0.011, 0), 0x14121f], [G.cyl(0.0022, 0.0022, 0.03, -0.012, 0.018, 0), 0x14121f]], 'hull', { glow: 0 }));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff0b0 })); lamp.position.set(-0.012, 0.035, 0); lamp.name = 'shiplamp';
  const halo = flat(0.07, 0.07, `float d = length(vUv - 0.5) * 2.0; gl_FragColor = vec4(1.0, 0.8, 0.4, exp(-d * d * 7.0) * 0.8 * smoothstep(1.0, 0.6, d));`, { uPh: { value: 0 } }, THREE.AdditiveBlending);
  halo.position.set(-0.012, 0.035, 0.005); halo.renderOrder = 4; halo.name = 'shiphalo';
  g.add(lamp, halo);
  return g;
}
