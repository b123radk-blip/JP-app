// Forest floor for 緑: moss, wet stones, a mossy log, fern fronds that uncurl in the vertex shader, broad leaves, clover
// and one drop. Every mesh is built in plan units (x from the word, y up, z to the viewer) and placed with scale u.
import * as THREE from 'three';
import { rand } from './timeline.js';

export const LOOPT = 10;
export const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// value noise for shapes
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j);
  return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b;
}
export const ground = (x, z) => {
  const r = Math.hypot((x - 0.79) / 0.66, (z + 0.03) / 0.37), dome = Math.max(0, 1 - r * r);
  return dome ** 0.6 * (0.1 + 0.07 * noise(x * 6, z * 6) + 0.035 * noise(x * 15, z * 15)) + 0.008 * noise(x * 45, z * 45) * dome ** 0.2;
};

// shared light: dim and nearly colourless at uLight 0; dappled glow from the upper left
const COMMON = `
uniform float uLight, uMoss, uPh;
varying vec3 vP, vN;
float hh(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x), mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x), f.y),
             mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x), mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x), f.y), f.z); }
const vec3 LD = vec3(-0.55, 0.68, 0.48);
float dapple(vec3 p){
  vec2 q = vec2(p.x + p.z*0.3, p.y - p.z*0.2);
  float w = 0.02*sin(uPh), v = 0.015*cos(uPh);
  float d = smoothstep(0.34, 0.02, distance(q, vec2(0.52+w, 0.68+v)));
  d = max(d, 0.8*smoothstep(0.24, 0.0, distance(q, vec2(0.92-v, 0.42+w))));
  d = max(d, 0.55*smoothstep(0.2, 0.0, distance(q, vec2(1.15+w, 0.66))));
  d = max(d, 0.6*smoothstep(0.22, 0.0, distance(q, vec2(0.42, 0.18+v))));
  return d * (0.7 + 0.45*vn(p*14. + vec3(sin(uPh)*0.35, cos(uPh)*0.35, 0.)));
}
vec3 finish(vec3 c){
  float g = dot(c, vec3(0.3,0.55,0.15));
  return mix(vec3(g*0.8, g*0.9, g)*0.45, c, uLight);
}
`;
export const mat = (uniforms, vert, frag, extra = {}) => new THREE.ShaderMaterial({ uniforms, side: THREE.DoubleSide, vertexShader: COMMON + vert,
  fragmentShader: COMMON + frag.replace(/\}\s*$/, '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'), ...extra });
export function build(attrs, index) {
  const g = new THREE.BufferGeometry();
  for (const [k, [a, n]] of Object.entries(attrs)) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
  g.setIndex(index);
  return g;
}
export const grid = (index, off, nu, nv) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = off + i * (nv + 1) + j, b = a + nv + 1; index.push(a, b, a + 1, b, b + 1, a + 1); } };

// --- ferns: base, heading, length, start angle, droop, leaflet pairs ---
export const FRONDS = [
  { base: [0.91, 0.035, 0.13], yaw: 3.05, len: 1.12, a0: 1.78, droop: 2.3, n: 22 },   // the main one
  { base: [0.86, 0.035, -0.08], yaw: 0.2, len: 0.86, a0: 1.62, droop: 1.9, n: 19 },
  { base: [0.72, 0.035, -0.12], yaw: 2.85, len: 0.82, a0: 1.62, droop: 1.6, n: 18 },
  { base: [0.95, 0.035, -0.22], yaw: 0.0, len: 0.7, a0: 1.95, droop: 1.3, n: 16 },
  { base: [0.62, 0.035, -0.24], yaw: 3.14, len: 0.74, a0: 1.3, droop: 1.5, n: 16 },
  { base: [1.08, 0.035, 0.02], yaw: -0.15, len: 0.54, a0: 1.25, droop: 1.7, n: 15 },
  { base: [0.56, 0.035, 0.0], yaw: 3.25, len: 0.52, a0: 1.3, droop: 1.9, n: 15 },
  { base: [0.82, 0.035, -0.28], yaw: 1.2, len: 0.88, a0: 1.62, droop: 0.9, n: 18 },
];
const dd = (d) => { const w = 0.08; return d <= -w ? 0 : d >= w ? d : (d + w) ** 2 / (4 * w); };
// the midrib point at s, the same sum as the shader (for the drop)
export function midrib(f, s, open, sway) {
  const g = 0.22 + 0.94 * open, L = f.len * (0.86 + 0.14 * open);
  let x = 0, y = 0;
  for (let i = 0; i < 24; i++) {
    const q = s * (i + 0.5) / 24, d = dd(q - g), th = f.a0 + sway - f.droop * q ** 1.7 - 7 * d - 11 * d * d;
    x += Math.cos(th) * s / 24; y += Math.sin(th) * s / 24;
  }
  return [f.base[0] + Math.cos(f.yaw) * x * L, f.base[1] + y * L, f.base[2] + Math.sin(f.yaw) * x * L];
}
export function fernMesh(U) {
  const A = { position: [[], 3], aF: [[], 4], aG: [[], 4], aL: [[], 4] }, index = [];
  // aF = heading, length, a0, droop; aG = frond, s, side (0 = stem), leaflet length; aL = along, across, shade, phase
  const vert = (f, i, s, side, ll, a, b, shade) => { A.position[0].push(...f.base); A.aF[0].push(f.yaw, f.len, f.a0, f.droop); A.aG[0].push(i, s, side, ll); A.aL[0].push(a, b, shade, i * 1.7); };
  FRONDS.forEach((f, i) => {
    const shade = [0.72, 0.55, 0.4, 0.14, 0.2, 0.6, 0.48, 0.05][i];
    let off = A.position[0].length / 3;
    for (let k = 0; k <= 48; k++) for (let j = 0; j <= 8; j++) vert(f, i, k / 48, 0, 0, k / 48, j / 8, shade);
    grid(index, off, 48, 8);
    const np = Math.round(f.n * 0.82);
    for (let p = 0; p < np; p++) for (const side of [-1, 1]) {
      const s = 0.14 + 0.83 * (p + (side > 0 ? 0.3 : 0)) / np, x = (s - 0.08) / 0.94;
      const ll = 0.215 * Math.sin(Math.PI * Math.min(1, x * 0.85 + 0.13)) ** 0.8 * (1 - 0.35 * x) + 0.012;
      off = A.position[0].length / 3;
      for (let k = 0; k <= 10; k++) for (let j = 0; j <= 4; j++) vert(f, i, s, side, ll, k / 10, j / 2 - 1, shade + 0.14 * (rand(p, i + side) - 0.5));
      grid(index, off, 10, 4);
    }
  });
  const m = new THREE.Mesh(build(A, index), mat(U, `
    attribute vec4 aF, aG, aL; uniform float uOpen[8], uShow[8]; varying vec3 vL; varying float vStem; void main(){ int id = int(aG.x + 0.5);
      float open = uOpen[id], s = aG.y, side = aG.z; float g = 0.22 + 0.94*open, L = aF.y*(0.86+0.14*open)*uShow[id];
      float sway = (0.035*sin(2.*uPh + aL.w) + 0.012*sin(5.*uPh + aL.w*3.))*open; vec2 c = vec2(0.); float th, d; for (int i = 0; i < 24; i++) {
        float q = s*(float(i)+0.5)/24.; d = q-g; d = d <= -0.08 ? 0. : d >= 0.08 ? d : (d+0.08)*(d+0.08)/0.32; th = aF.z + sway - aF.w*pow(q,1.7) - 7.*d - 11.*d*d;
        c += vec2(cos(th), sin(th))*s/24.; } d = s-g; d = d <= -0.08 ? 0. : d >= 0.08 ? d : (d+0.08)*(d+0.08)/0.32;
      th = aF.z + sway - aF.w*pow(max(s,0.0001),1.7) - 7.*d - 11.*d*d; vec3 H = vec3(cos(aF.x), 0., sin(aF.x)), Y = vec3(0.,1.,0.);
      vec3 T = H*cos(th) + Y*sin(th), N = -H*sin(th) + Y*cos(th); vec3 B = normalize(cross(Y, H)); if (B.z < 0.) B = -B; vec3 p = position + (H*c.x + Y*c.y)*L, n;
      if (side == 0.) { float a = aL.y*6.28318, r = (0.012*(1.-s)+0.0032)*uShow[id]*(0.8+0.2*aF.y)*mix(2.3, 1., smoothstep(0., 0.7, open)); n = N*cos(a) + B*sin(a); p += n*r; } else {
        float k = smoothstep(s-0.04, s+0.2, g), u = aL.x, w = aL.y; float ang = mix(0.12, 1.18 - 0.35*s, k), ll = aG.w*L*mix(0.27, 1., k);
        vec3 lat = normalize(N*mix(0.55, side*0.92, k) + B*mix(0.5 + 0.5*side, 0.2, k)); vec3 D = normalize(T*cos(ang) + lat*sin(ang)); vec3 F = normalize(B - D*dot(B,D));
        vec3 W = normalize(cross(F, D)); float half_ = ll*0.175*pow(sin(3.14159*min(1.0, u*0.84+0.08)), 0.55)*(1.-u*u*u*u*0.55)*sqrt(max(0.,1.-pow(u,12.)))*mix(2.4, 1., k);
        float flut = 0.05*sin(3.*uPh + aL.w + s*14.)*k; p += D*ll*u + T*ll*0.2*u*u + W*half_*w + F*(ll*(flut*u - 0.14*u*u) + half_*0.45*abs(w));
        n = normalize(F + D*0.28*u - W*w*side*0.0 - W*sign(w)*0.4*min(1.,abs(w)*2.) ); } p.x = p.x < 0.2 ? 0.2 - 0.06*(1.-exp((p.x-0.2)/0.06)) : p.x;
      vP = p; vN = n; vL = aL.xyz; vStem = side == 0. ? 1. : 0.; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`, `
    varying vec3 vL; varying float vStem; void main(){ vec3 n = normalize(vN); if (n.z < 0.) n = -n;
      float key = max(dot(n, LD), 0.), d = dapple(vP), sh = clamp(vL.z, 0., 1.); vec3 base = mix(vec3(0.002,0.022,0.008), vec3(0.035,0.25,0.018), sh);
      vec3 c = base*(0.45 + 1.0*key); float thin = d*(0.35+0.65*sh); c = mix(c, vec3(0.3,0.62,0.012), clamp(thin*0.85, 0., 1.)); if (vStem < 0.5) {
        float mid = smoothstep(0.16, 0.0, abs(vL.y))*(1.-vL.x*0.7); float vein = smoothstep(0.72, 1.0, sin((vL.x*9. - abs(vL.y)*1.4)*6.28318));
        c *= 1. + 0.3*vein*smoothstep(0.1,0.4,abs(vL.y)); c += vec3(0.07,0.2,0.01)*mid*(0.35+d); c *= 0.6 + 0.6*smoothstep(0.0, 0.8, vL.x);
        c *= 1. - 0.3*smoothstep(0.65, 1.0, abs(vL.y)); } else c = mix(c, vec3(0.09,0.2,0.012)*(0.5+key), 0.55); gl_FragColor = vec4(finish(c), 1.);
    }`));
  m.name = 'ferns';
  return m;
}

// --- broad leaves and clover: each grows out of its foot, unfolding ---
export function leafMesh(U) {
  const A = { position: [[], 3], aBase: [[], 3], aN: [[], 3], aL: [[], 4] }, index = [];
  const v = new THREE.Vector3(), n = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0);
  // a leaf blade from its foot: yaw round, pitch up; wide = half width / length; notch = heart tip
  function blade(foot, stalk, len, wide, yaw, pitch, shade, delay, heart, nu, nv, lean) {
    q.setFromEuler(e.set(pitch, yaw, 0, 'YXZ'));
    const off = A.position[0].length / 3;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const s = i / nu, w = j / nv * 2 - 1;
      const half = heart ? len * wide * Math.sin(Math.PI * Math.min(1, s * 0.8 + 0.02)) ** 0.7 * (s > 0.8 ? Math.sqrt(Math.max(0, 1 - ((s - 0.8) / 0.2) ** 2)) * 0.9 + 0.1 : 1)
        : len * wide * Math.sin(Math.PI * Math.min(1, s * 0.94 + 0.03)) ** 0.8 * (1 - s ** 4 * 0.6);
      const z = s * len - (heart ? 0.22 * len * w * w * s ** 3 : 0);
      v.set(half * w, half * 0.35 * Math.abs(w) - len * 0.22 * s * s, -z).applyQuaternion(q).applyAxisAngle(X, lean);
      n.set(-w * 0.35, 1, -0.3 * s).normalize().applyQuaternion(q).applyAxisAngle(X, lean);
      A.position[0].push(stalk[0] + v.x, stalk[1] + v.y, stalk[2] + v.z); A.aBase[0].push(...foot); A.aN[0].push(n.x, n.y, n.z); A.aL[0].push(s, w, shade, delay);
    }
    grid(index, off, nu, nv);
  }
  function stem(foot, top, r, shade, delay) {
    const off = A.position[0].length / 3;
    for (let i = 0; i <= 6; i++) for (let j = 0; j <= 5; j++) {
      const s = i / 6, a = j / 5 * 6.283;
      A.position[0].push(foot[0] + (top[0] - foot[0]) * s * s + Math.cos(a) * r, foot[1] + (top[1] - foot[1]) * s, foot[2] + (top[2] - foot[2]) * s * s + Math.sin(a) * r);
      A.aBase[0].push(...foot); A.aN[0].push(Math.cos(a), 0, Math.sin(a)); A.aL[0].push(0.3, 1.5, shade, delay);
    }
    grid(index, off, 6, 5);
  }
  // broad leaves: [x, z, height, length, yaw, pitch, shade]
  [[0.36, 0.02, 0.27, 0.22, 1.2, 0.5, 0.75], [0.4, -0.18, 0.47, 0.22, 0.7, 0.8, 0.3], [1.22, -0.1, 0.45, 0.25, -0.9, 0.7, 0.55], [1.24, 0.1, 0.22, 0.21, -1.3, 0.35, 0.85],
    [1.1, -0.27, 0.62, 0.23, -0.35, 0.95, 0.2], [0.55, -0.31, 0.63, 0.23, 0.4, 0.95, 0.14], [0.33, 0.14, 0.13, 0.15, 1.7, 0.35, 0.5], [1.12, 0.22, 0.13, 0.17, -2.2, 0.3, 0.6],
    [0.93, -0.32, 0.66, 0.24, -0.1, 1.0, 0.1], [1.33, -0.02, 0.3, 0.16, -1.1, 0.4, 0.3], [0.62, 0.22, 0.14, 0.15, 0.5, 0.3, 0.9], [0.72, -0.27, 0.4, 0.2, 0.15, 0.85, 0.35]].forEach(([x, z, h, len, yaw, pitch, shade], i) => {
    const foot = [x, ground(x, z) - 0.02, z], top = [x - Math.sin(yaw) * 0.05, h, z - Math.cos(yaw) * 0.03 + 0.02], delay = 0.05 + 0.5 * rand(i, 3);
    stem(foot, top, 0.006, shade, delay); blade(foot, top, len * 1.25, 0.42, yaw, pitch + 0.25, shade, delay, false, 16, 8, 0.25);
  });
  for (let i = 0; i < 80; i++) {
    const front = i < 56, x = front ? 0.24 + 1.08 * rand(i, 11) : 0.3 + rand(i, 11), z = front ? 0.08 + 0.23 * rand(i, 12) : -0.14 + 0.2 * rand(i, 12);
    if (ground(x, z) < 0.03) continue;
    const foot = [x, ground(x, z) - 0.015, z], h = foot[1] + 0.05 + 0.065 * rand(i, 13), top = [x, h, z], delay = 0.15 + 0.55 * rand(i, 14);
    const len = 0.034 + 0.022 * rand(i, 15), shade = 0.35 + 0.6 * rand(i, 16), turn = 6.28 * rand(i, 17);
    stem(foot, top, 0.0022, shade, delay);
    for (let k = 0; k < 3; k++) blade(foot, top, len, 0.55, turn + k * 2.094, 0.15, shade, delay, true, 6, 6, 0.8);
  }
  const m = new THREE.Mesh(build(A, index), mat(U, `
    attribute vec3 aBase, aN; attribute vec4 aL; uniform float uGrow; varying vec4 vL; void main(){ float k = smoothstep(aL.w, aL.w+0.35, uGrow);
      vec3 d = position - aBase; vec3 fold = vec3(d.x*0.12, length(d)*0.55, d.z*0.12); vec3 p = aBase + mix(fold, d, k)*smoothstep(0.0, 0.7, k);
      p.x += 0.006*sin(2.*uPh + aBase.x*9.)*d.y*8.*k; p.y += 0.004*sin(3.*uPh + aBase.z*17. + aBase.x*7.)*k; p.x = max(p.x, 0.14); vP = p; vN = aN; vL = aL;
      gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`, `
    varying vec4 vL; void main(){ vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; n = normalize(n + vec3(0.,0.,0.15));
      float key = max(dot(n, LD), 0.), d = dapple(vP), sh = vL.z; vec3 c = mix(vec3(0.001,0.03,0.016), vec3(0.04,0.27,0.02), sh)*(0.4 + 1.0*key);
      c = mix(c, vec3(0.28,0.6,0.02), clamp(d*(0.25+0.7*sh), 0., 1.)); float mid = smoothstep(0.09, 0.0, abs(vL.y))*(1.-vL.x*0.6); float a = abs(vL.y);
      float vein = smoothstep(0.82, 1.0, sin((vL.x*5.5 - a*a*1.8 - a*0.8)*6.28318))*step(a, 1.); c *= 1. + 0.45*vein; c += vec3(0.05,0.15,0.01)*mid*(0.3+d);
      gl_FragColor = vec4(finish(c), 1.);
    }`));
  m.name = 'leaves';
  return m;
}

