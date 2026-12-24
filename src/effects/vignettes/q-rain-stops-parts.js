// Props for q-rain-stops: cobbles, the mirror puddle (a shader: upside-down house fronts, sky, sun, rain rings), house
// fronts with shutters, a cafe chair, a lamp post, umbrellas hurrying past, rain threads and drops. Unit space.
import * as THREE from 'three';
import { still, ball, ring, lathe, pillow, tube } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const GROUND = { z0: 0.35, z1: -0.27, y0: 0.005, tilt: 0.56 };
export const gy = (z) => GROUND.y0 + (GROUND.z0 - z) * GROUND.tilt;
export const PUDDLE = { x: 0.92, z: 0.085, rx: 0.48, rz: 0.26 };
const box = (w, h, d, x, y, z, e = 0.12) => {                    // a soft-edged box with few triangles
  const g = new THREE.SphereGeometry(1, 16, 10), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, x + f(p.getX(i)) * w / 2, y + f(p.getY(i)) * h / 2, z + f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
};
const cyl = (r0, r1, h, x, y, z, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
export const HOUSES = /* left, width, height, wall, roof */ [[0.36, 0.22, 0.34, 0xc98a52, 0x7a3b30], [0.58, 0.2, 0.42, 0xd9c9a4, 0x49525e], [0.78, 0.23, 0.31, 0x6f9c96, 0x6a3a34], [1.01, 0.2, 0.39, 0xb8604c, 0x3f4650], [1.21, 0.22, 0.33, 0xd6a94e, 0x6f3a2e]];
export function houses(u) {
  const list = [], Y = gy(GROUND.z1) - 0.012, Z = GROUND.z1 - 0.04;
  for (const [x, w, h, wall, roof] of HOUSES) {
    const cx = x + w / 2;
    list.push([box(w - 0.008, h, 0.07, cx, Y + h / 2, Z), wall], [box(w + 0.006, 0.03, 0.095, cx, Y + h + 0.01, Z), roof], [box(w * 0.8, 0.05, 0.07, cx, Y + h + 0.035, Z - 0.005, 0.4), roof],
      [box(0.03, 0.075, 0.03, cx + w * 0.24, Y + h + 0.075, Z), 0x8a5a48], [box(w - 0.004, 0.012, 0.085, cx, Y + h * 0.5, Z), 0xefe6d4]);
    for (const dx of [-0.24, 0.24]) {                              // upper windows with sills
      const wx = cx + dx * w;
      list.push([box(0.062, 0.1, 0.012, wx, Y + h * 0.72, Z + 0.035), 0xf4ecda], [box(0.048, 0.086, 0.012, wx, Y + h * 0.72, Z + 0.039), 0x33465c], [box(0.004, 0.086, 0.006, wx, Y + h * 0.72, Z + 0.047), 0xf4ecda],
        [box(0.074, 0.012, 0.025, wx, Y + h * 0.72 - 0.056, Z + 0.042), 0xefe6d4]);
    }
    const sw = w * 0.72, sh = h * 0.36;                            // the closed shutter: slats in a frame
    list.push([box(sw + 0.016, sh + 0.016, 0.012, cx, Y + sh / 2 + 0.008, Z + 0.034), 0x3a3230]);
    for (let i = 0; i < 9; i++) list.push([box(sw, sh / 9 * 0.82, 0.014, cx, Y + 0.012 + (i + 0.5) * sh / 9, Z + 0.04, 0.3), roof === 0x49525e || roof === 0x3f4650 ? 0x5d7a68 : 0x7b8794]);
    list.push([box(sw + 0.03, 0.028, 0.05, cx, Y + sh + 0.028, Z + 0.05, 0.3), roof]);
  }
  return still(u, list, 'houses', { glow: 0.3, roughness: 0.6 });
}
export function cobbles(u) {
  const list = [[box(1.14, 0.01, 0.68, 0.87, 0, 0.04), 0x2c313a]], tones = [0x6d7582, 0x808894, 0x5d6572, 0x777680];
  const stone = new THREE.SphereGeometry(1, 10, 6);
  let n = 0;
  for (let r = 0; r < 12; r++) for (let c = 0; c < 18; c++) {
    const x = 0.335 + (c + (r % 2) * 0.5) * 0.062, z = -0.26 + r * 0.053;
    if (((x - PUDDLE.x) / (PUDDLE.rx + 0.005)) ** 2 + ((z - PUDDLE.z) / (PUDDLE.rz + 0.005)) ** 2 < 0.86) continue;
    n++;
    list.push([stone.clone().scale(0.028 + 0.004 * rand(n, 1), 0.012 + 0.004 * rand(n, 2), 0.023).translate(x, 0.004, z), tones[n % 4]]);
  }
  const m = still(u, list, 'cobbles', { glow: 0.2, roughness: 0.3 });
  const p = m.geometry.attributes.position;                        // lay the flat street on the sloping ground
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + gy(p.getZ(i) / u) * u);
  m.geometry.computeBoundingSphere();
  return m;
}
export function puddle(u) {
  const N = 72, pos = [0, 0, 0], q = [0, 0], idx = [];
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2, k = 1 + 0.07 * Math.sin(a * 3 + 1) + 0.045 * Math.sin(a * 5 + 2.3);
    pos.push(Math.cos(a) * k, 0, Math.sin(a) * k); q.push(Math.cos(a), Math.sin(a));
    if (i < N) idx.push(0, i + 2, i + 1);
  }
  for (let i = 0; i < pos.length; i += 3) {
    const x = PUDDLE.x + pos[i] * PUDDLE.rx, z = PUDDLE.z + pos[i + 2] * PUDDLE.rz;
    pos[i] = x * u; pos[i + 1] = (gy(z) + 0.012) * u; pos[i + 2] = z * u;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 2)); g.setIndex(idx);
  const col = (h) => new THREE.Color(h);
  const uni = { uU: { value: u }, uPh: { value: 0 }, uRain: { value: 1 }, uClear: { value: 0 }, uRing: { value: -1 }, uDrop: { value: new THREE.Vector2(0.62, 0.15) },
    uW: { value: HOUSES.map((h) => col(h[3])) }, uR: { value: HOUSES.map((h) => col(h[4])) }, uH: { value: HOUSES.map((h) => h[2]) }, uX: { value: HOUSES.map((h) => h[0]) } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.DoubleSide,
    vertexShader: 'attribute vec2 q; uniform float uU; varying vec2 p; varying vec2 e; void main(){ p = position.xz / uU; e = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uPh, uRain, uClear, uRing; uniform vec2 uDrop; uniform vec3 uW[5], uR[5]; uniform float uH[5], uX[5]; varying vec2 p; varying vec2 e;
      float hash(float n){ return fract(sin(n*91.7)*4758.5); }
      float noise(vec2 v){ vec2 i = floor(v), f = fract(v); f = f*f*(3.0-2.0*f); float n = i.x + i.y*57.0;
        return mix(mix(hash(n), hash(n+1.0), f.x), mix(hash(n+57.0), hash(n+58.0), f.x), f.y); }
      void main(){
        vec2 bend = vec2(0.0); float shine = 0.0;
        for (int i = 0; i < 46; i++) {
          float fi = float(i); if (hash(fi + 3.0) > uRain) continue;
          float life = fract(uPh * (9.0 + mod(fi, 4.0)) + hash(fi + 7.0));
          vec2 c = vec2(0.92, 0.085) + (vec2(hash(fi), hash(fi + 19.0)) - 0.5) * vec2(0.84, 0.45);
          vec2 d = (p - c) * vec2(1.0, 1.35); float r = length(d), w = smoothstep(0.011, 0.0, abs(r - 0.008 - life*0.062)) * (1.0 - life);
          shine += w; bend += d / max(r, 0.001) * w * 0.02;
        }
        float one = 0.0;
        if (uRing >= 0.0) {
          vec2 d = (p - uDrop) * vec2(1.0, 1.5); float r = length(d), R = 0.012 + uRing * 0.62, fade = 1.0 - smoothstep(0.65, 1.0, uRing);
          one = (smoothstep(0.02, 0.002, abs(r - R)) + 0.6*smoothstep(0.014, 0.002, abs(r - R*0.62))) * fade;
          bend += d / max(r, 0.001) * one * 0.025;
        }
        vec2 s = p + bend + uRain * 0.008 * vec2(sin(p.y*120.0 + uPh*188.5), sin(p.x*90.0 - uPh*157.1));
        float far = (0.345 - s.y) / 0.52;                               // 0 at the near edge .. 1 by the far one
        vec3 grey = mix(vec3(0.20,0.25,0.32), vec3(0.34,0.40,0.48), noise(s*vec2(9.0,16.0)));
        vec3 blue = mix(vec3(0.02,0.16,0.55), vec3(0.16,0.45,0.85), smoothstep(-0.05,0.6,far));
        blue = mix(blue, vec3(0.92,0.95,1.0), smoothstep(0.62,0.82, noise(s*vec2(7.0,19.0)+3.0)) * 0.6 * smoothstep(0.1, 0.22, length(s - vec2(0.9,0.2))));
        vec2 sd = (s - vec2(0.9, 0.2)) * vec2(1.0, 1.15); float sr = length(sd);
        blue += vec3(0.9,0.6,0.1) * smoothstep(0.14, 0.06, sr) * 0.6;
        blue = mix(blue, vec3(1.0,0.83,0.22), smoothstep(0.066, 0.058, sr));
        float tear = smoothstep(-0.07, 0.07, uClear*1.35 - length((s - vec2(0.9,0.17))*vec2(1.0,1.6)) - (noise(s*14.0) - 0.5)*0.22 - 0.05);
        vec3 c = mix(grey, blue, tear);
        for (int i = 0; i < 5; i++) {
          float w = i == 0 ? 0.22 : i == 1 ? 0.2 : i == 2 ? 0.23 : i == 3 ? 0.2 : 0.22;
          float lx = (s.x - uX[i]) / w; if (lx < 0.02 || lx > 0.98) continue;
          float h = (1.0 - far) ; float top = 1.0 - uH[i] * 1.3;
          if (far < top) continue;
          float up = (1.0 - far) / (1.0 - top);                       // 0 at the foot of the house .. 1 at its roof
          vec3 wall = up > 0.88 ? uR[i] : uW[i];
          float win = step(0.13, abs(lx - 0.5)) * step(abs(lx - 0.5), 0.36) * step(0.56, up) * step(up, 0.78);
          wall = mix(wall, vec3(0.03,0.07,0.13), win);
          float sh = step(abs(lx - 0.5), 0.36) * step(up, 0.36);
          wall = mix(wall, vec3(0.16,0.2,0.24) * (0.8 + 0.4*step(0.5, fract(up*25.0))), sh);
          float l = dot(wall, vec3(0.3,0.55,0.15));
          c = mix(c, mix(vec3(l) * vec3(0.55,0.68,0.85), wall * 1.05, tear), 0.55 + 0.4*tear);
        }
        float rim = smoothstep(0.86, 1.0, length(e));
        c = mix(c, c*0.45, rim);
        c += vec3(0.55,0.65,0.75) * min(shine, 1.0) * 0.8 + vec3(0.9,0.97,1.0) * min(one, 1.0);
        c += vec3(0.5,0.6,0.7) * smoothstep(0.03, 0.0, abs(length(e) - 0.985)) * (0.25 + 0.3*uClear);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'puddle'; mesh.frustumCulled = false; mesh.userData.uni = uni;
  return mesh;
}
// rain threads: quads that fall; a thread shows while its number is under uRain
export function rain(u, n = 260) {
  const pos = [], seed = [], idx = [];
  for (let i = 0; i < n; i++) {
    for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(a, b, 0); seed.push(rand(i, 1), rand(i, 2), rand(i, 3), rand(i, 4)); }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 4)); g.setIndex(idx);
  const uni = { uU: { value: u }, uPh: { value: 0 }, uRain: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute vec4 seed; uniform float uU, uPh, uRain; varying float a; varying float b;
      void main(){
        float f = fract(seed.y + uPh * (14.0 + floor(seed.w*4.0)));
        vec3 c = vec3(0.3 + seed.x*1.15, 1.12 - f*1.05, -0.2 + seed.z*0.55);
        c.x -= f * 0.07;
        float len = 0.07 + 0.05*seed.w;
        vec3 q = c + vec3(position.x*0.0034 + position.y*len*0.07, position.y*len, 0.0);
        a = step(seed.w, uRain) * smoothstep(0.0, 0.1, f) * (0.45 + 0.5*seed.z); b = position.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(q*uU, 1.0);
      }`,
    fragmentShader: `varying float a; varying float b; void main(){ if (a <= 0.0) discard; gl_FragColor = vec4(0.80,0.89,1.0, min(1.0, a*1.3) * (1.0 - b*0.6));
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'rain'; mesh.frustumCulled = false; mesh.userData = { uni, flies: true };
  return mesh;
}
// a bistro chair: round seat, curved back with a scroll, bent legs; feet on y = 0
export function chair(u) {
  const G = 0xe9e2cc, list = [[cyl(0.092, 0.092, 0.016, 0, 0.18, 0, 36), G], [ring(0.092, 0.008, 0, 0.18, 0), 0xc8bfa4]];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) list.push([tube([[sx * 0.058, 0.178, sz * 0.055], [sx * 0.066, 0.09, sz * 0.062], [sx * 0.09, 0.004, sz * 0.085]], 0.009, 20), G]);
  list.push([ring(0.074, 0.004, 0, 0.07, 0), G]);
  list.push([tube([[-0.074, 0.18, -0.05], [-0.088, 0.31, -0.085], [-0.055, 0.39, -0.1], [0, 0.41, -0.104], [0.055, 0.39, -0.1], [0.088, 0.31, -0.085], [0.074, 0.18, -0.05]], 0.0095, 60), G]);
  for (const s of [-1, 1]) list.push([tube([[0, 0.19, -0.083], [s * 0.012, 0.29, -0.095], [s * 0.05, 0.34, -0.1], [s * 0.025, 0.37, -0.102], [0, 0.33, -0.1]], 0.0055, 40), G]);
  for (const [x, y, z, r] of [[-0.082, 0.33, -0.078, 0.01], [-0.04, 0.405, -0.09, 0.009], [0.03, 0.417, -0.093, 0.011], [0.082, 0.33, -0.076, 0.009], [-0.045, 0.194, 0.04, 0.009], [0.02, 0.193, -0.01, 0.007], [-0.07, 0.25, -0.064, 0.008]])
    list.push([ball(r, x, y, z, 1, 0.85, 1, 12), 0x7fc4f0]);
  return still(u, list, 'chair', { glow: 0.3, roughness: 0.2 });
}
export function lamp(u) {
  const I = 0x20252e, list = [[lathe([[0.045, 0], [0.042, 0.02], [0.024, 0.05], [0.016, 0.1], [0.012, 0.3], [0.01, 0.6], [0.017, 0.62], [0, 0.625]]), I], [ring(0.015, 0.006, 0, 0.12, 0), I],
    [cyl(0.038, 0.027, 0.075, 0, 0.665, 0, 6), 0xffd58a], [lathe([[0.056, 0.702], [0.05, 0.712], [0.018, 0.742], [0, 0.755]]), I], [ball(0.01, 0, 0.762, 0), I], [cyl(0.03, 0.02, 0.014, 0, 0.622, 0, 20), I]];
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5; list.push([tube([[0.029 * Math.cos(a), 0.626, 0.029 * Math.sin(a)], [0.04 * Math.cos(a), 0.703, 0.04 * Math.sin(a)]], 0.0035, 6), I]); }
  return still(u, list, 'lamp', { glow: 0.3, roughness: 0.35 });
}
// gutter: a drain pipe down a house front, ending in a spout; and the water that shoots from it
export function gutter(u) {
  const c = 0x8894a2;
  const pipe = still(u, [[tube([[0, 0.5, 0], [0, 0.3, 0], [0, 0.13, 0], [0.008, 0.095, 0.015], [0.035, 0.085, 0.045]], 0.016, 40), c], [ring(0.018, 0.005, 0, 0.42, 0), c], [ring(0.018, 0.005, 0, 0.22, 0), c], [lathe([[0.016, 0.49], [0.034, 0.53], [0.028, 0.535], [0, 0.535]]), c]], 'pipe', { glow: 0.3, roughness: 0.3 });
  const water = still(u, [[tube([[0, 0, 0], [0.03, -0.006, 0.022], [0.055, -0.035, 0.04], [0.068, -0.085, 0.05]], 0.011, 30), 0xcfe8ff], ...[-1, 0, 1].map((i) => [ball(0.013, 0.07 + i * 0.022, -0.086, 0.052, 1.2, 0.5, 1, 10), 0xe4f4ff])], 'spout', { glow: 0.6, roughness: 0.15 });
  return { pipe, water };
}
// a hurrying figure under an umbrella; legs are separate so that they can swing
export function walker(u, canopy, coat) {
  const group = new THREE.Group(); group.name = 'walker';
  const dome = new THREE.SphereGeometry(0.13, 32, 10, 0, Math.PI * 2, 0, Math.PI * 0.36).translate(0, 0.355, 0);
  const list = [[dome, canopy], [cyl(0.0045, 0.0045, 0.2, 0, 0.385, 0.03), 0x1a1c22], [ball(0.008, 0, 0.49, 0.03), 0x1a1c22],
    [lathe([[0.055, 0.1], [0.05, 0.17], [0.043, 0.25], [0.03, 0.295], [0, 0.305]]), coat], [ball(0.038, 0.008, 0.34, 0), 0xb98a70], [ball(0.041, -0.002, 0.352, -0.004), 0x241c1a],
    [tube([[-0.03, 0.27, 0.02], [-0.03, 0.22, 0.05], [0, 0.29, 0.035]], 0.012, 20), coat]];
  for (let i = 0; i < 8; i++) { const a = i * 0.7854; list.push([ball(0.007, 0.118 * Math.cos(a), 0.41, 0.118 * Math.sin(a), 1, 1, 1, 8), 0x1a1c22]); }
  group.add(still(u, list, 'walker-body', { glow: 0.18, roughness: 0.4 }));
  const legs = [-1, 1].map((s) => {
    const l = still(u, [[cyl(0.014, 0.011, 0.11, 0, -0.055, 0), 0x23262e], [ball(0.016, -0.008, -0.108, 0, 1.6, 0.8, 1, 12), 0x14161a]], 'walker-leg');
    l.position.set(s * 0.02 * u, 0.115 * u, 0); group.add(l); return l;
  });
  return { group, legs };
}
export function awning(u) {
  const list = [];
  for (let i = 0; i < 7; i++) {
    const x = i * 0.052, c = i % 2 ? 0xf0e6d0 : 0x9c2f36;
    const g = new THREE.CylinderGeometry(0.11, 0.11, 0.052, 16, 1, true, 0, Math.PI / 2).rotateZ(Math.PI / 2).scale(1, 0.75, 1.2);
    list.push([g.translate(x, 0, 0), c], [ball(0.027, x, -0.004, 0.13, 0.96, 1, 0.2, 16), c]);
  }
  list.push([tube([[-0.03, 0.0, 0.132], [0.34, 0, 0.132]], 0.006, 8), 0x2a2e36]);
  for (let i = 0; i < 6; i++) list.push([pillow(0.075, 0.105, 0.07, 0.14).translate(0.355, -0.66 + i * 0.108, -0.02), i % 2 ? 0x8a6a5c : 0x9a7866]);
  list.push([pillow(0.1, 0.035, 0.1, 0.2).translate(0.355, -0.03, -0.02), 0xd9cdb8]);
  return still(u, list, 'awning', { glow: 0.3 });
}
export const drop = (u, name) => still(u, [[lathe([[0, -0.017], [0.012, -0.012], [0.015, 0], [0.01, 0.014], [0.003, 0.028], [0, 0.031]]), 0xd8efff], [ball(0.004, -0.005, -0.002, 0.013), 0xffffff]], name, { glow: 0.7, roughness: 0.1 });