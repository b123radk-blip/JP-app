// Props of q-splendid-castle: the castle on its curved stone base, the moat, hills, cherry trees, bridge, hut, herons.
import * as THREE from 'three';
import { still, sheet } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

const WHITE = 0xf4eee0, ROOF = 0x2f3d4d, RIB = 0x596a7c, DARK = 0x231d1a, WOOD = 0x6b4a30;
export const BASE = [0.15, 0.37];
// wall: y0, y1, width, depth
const WALLS = [[0.37, 0.50, 0.55, 0.30], [0.53, 0.64, 0.46, 0.25], [0.67, 0.77, 0.375, 0.21], [0.80, 0.89, 0.30, 0.17], [0.92, 1.01, 0.23, 0.14]];
const lerp = (a, b, k) => a + (b - a) * k;
const tube = (pts, r, seg = (pts.length - 1) * 3, sides = 5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, sides);
const ball = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, r > 0.015 ? 14 : 8, r > 0.015 ? 10 : 6).scale(sx, sy, sz).translate(x, y, z);
// a rounded box with only as many segments as its size on the picture needs
function pillow(w, h, d, e = 0.35) {
  const big = Math.max(w, h, d) > 0.15, g = new THREE.SphereGeometry(1, big ? 28 : 10, big ? 18 : 7), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}

// a sweeping tiled roof: from the inner rectangle (high) out to the eaves (low), corners turned up
function roof(list, yE, yT, wo, d0, wi, di) {
  const side = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const pt = (k, a, s, up = 0) => {
    const [sx, sz] = side[k], W = lerp(wi, wo, s) / 2, D = lerp(di, d0, s) / 2, A = Math.abs(a);
    const y = yE + (yT - yE) * (1 - s) ** 1.8 + 0.028 * A ** 3.5 * s * s + up;
    return sz ? [sz * a * W, y, sz * D] : [sx * W, y, -sx * a * D];
  };
  for (let k = 0; k < 4; k++) {
    list.push([sheet(14, 6, (i, j) => pt(k, i * 2 - 1, j)), ROOF]);
    list.push([sheet(14, 1, (i, j) => { const p = pt(k, i * 2 - 1, 1); p[1] -= j * 0.014; return p; }), DARK]);
    list.push([sheet(14, 2, (i, j) => pt(k, i * 2 - 1, 1 - j * 0.3, -0.016)), 0x8a7a66]);
    const n = Math.round((k % 2 ? d0 : wo) / 0.032);
    for (let r = 0; r <= n; r++) {
      const a = (r / n) * 2 - 1;
      const inner = (s) => { const W = (k % 2 ? lerp(di, d0, s) : lerp(wi, wo, s)) / 2; return Math.max(-1, Math.min(1, a * ((k % 2 ? d0 : wo) / 2) / W)); };
      list.push([tube([0.02, 0.35, 0.7, 1].map((s) => pt(k, inner(s), s, 0.003)), 0.0038), RIB]);
      list.push([new THREE.SphereGeometry(0.0065, 6, 4).translate(...pt(k, a, 1, -0.004)), 0xb9c2c8]);
    }
    const cx = k < 2 ? 1 : -1;                                        // the ridge running down to each corner
    list.push([tube([0, 0.35, 0.7, 1].map((s) => pt(k, cx, s, 0.008)), 0.0085), 0x8b98a6]);
  }
}
// a triangular gable with curved rakes on the front of a roof
function gable(list, gold, x, y, z, w, h) {
  const rake = (a, up = 0) => y + h * (1 - Math.abs(a)) ** 1.35 + up;
  list.push([sheet(20, 1, (i, j) => { const a = i / 10 - 1; return [x + a * w / 2, j ? rake(a) : y, z]; }), WHITE]);
  list.push([sheet(20, 3, (i, j) => { const a = (i / 10 - 1) * 1.1; return [x + a * w / 2, rake(Math.min(1, Math.abs(a)), 0.012), z + 0.02 - j * 0.04]; }), ROOF]);
  for (const s of [-1, 1]) list.push([tube([0, 0.3, 0.6, 0.85, 1.12].map((a) => [x + s * a * w / 2, a > 1 ? y + 0.012 : rake(a, 0.008), z + 0.02]), 0.01), 0x8b98a6]);
  list.push([tube([[x - w * 0.3, y + 0.006, z + 0.005], [x + w * 0.3, y + 0.006, z + 0.005]], 0.007), DARK]);
  gold.push([ball(0.016, x, y + h * 0.55, z + 0.014, 1, 1.2, 0.4), 0xffc94a], [ball(0.012, x, y + h + 0.02, z + 0.02, 1, 1.3, 0.6), 0xffc94a]);
}
// rings of the stone base: it flares out in a curve toward the foot
const baseW = (s) => 0.63 + 0.21 * (1 - s) ** 2.2, baseD = (s) => 0.35 + 0.17 * (1 - s) ** 2.2;
function base(list) {
  const [y0, y1] = BASE, H = y1 - y0, side = [[0, 1], [1, 0], [-1, 0]];
  const pt = (k, a, s, out = 0) => { const [sx, sz] = side[k]; return sz ? [a * baseW(s) / 2, y0 + H * s, baseD(s) / 2 + out] : [sx * (baseW(s) / 2 + out), y0 + H * s, -sx * a * baseD(s) / 2]; };
  for (let k = 0; k < 3; k++) list.push([sheet(8, 12, (i, j) => pt(k, sz2(k, i / 4 - 1), j)), 0x4a443e]);
  function sz2(k, a) { return k === 2 ? -a : a; }
  const tones = [0x9b9184, 0x857d73, 0xaea392, 0x78726c, 0x968776];
  for (let k = 0; k < 3; k++) for (let row = 0; row < 7; row++) {
    const s = (row + 0.5) / 7, span = k ? baseD(s) : baseW(s);
    let a = -1, i = 0;
    while (a < 0.99) {
      let step = (0.075 + 0.05 * rand(row * 31 + i, k)) / span * 2;
      if (1 - a - step < 0.12) step = 1 - a;
      const mid = a + step / 2, wid = step * span / 2 * 0.96, p = pt(k, mid, s);
      const lean = Math.atan((baseW(s - 0.05) - baseW(s + 0.05)) / 2 / (0.1 * H));
      const g = k ? pillow(0.024, H / 7 * 0.94, wid, 0.45) : pillow(wid, H / 7 * 0.94, 0.028, 0.45);
      if (!k) g.rotateX(-Math.atan((baseD(s - 0.05) - baseD(s + 0.05)) / 2 / (0.1 * H)));
      else g.rotateZ((k === 1 ? 1 : -1) * lean);
      g.translate(...p); list.push([g, tones[Math.floor(rand(i, row * 7 + k) * 5)]]);
      a += step; i++;
    }
  }
  list.push([pillow(0.65, 0.018, 0.37, 0.25).translate(0, y1, 0), 0xb5ab9a]);
}
export function castle(u) {
  const list = [], gold = [];
  base(list);
  WALLS.forEach(([y0, y1, w, d], i) => {
    const h = y1 - y0 + 0.03;
    list.push([pillow(w, h, d, 0.12).translate(0, y0 + h / 2, 0), WHITE]);
    list.push([pillow(w + 0.008, 0.016, d + 0.008, 0.2).translate(0, y0 + 0.014, 0), WOOD]);
    const n = [6, 5, 4, 3, 2][i], wy = y0 + (y1 - y0) * 0.48;
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.5) / n - 0.5) * w * 0.86;
      list.push([pillow(0.032, 0.046, 0.012, 0.25).translate(x, wy, d / 2), DARK], [pillow(0.046, 0.01, 0.02, 0.3).translate(x, wy - 0.028, d / 2 + 0.002), WOOD]);
      for (const b of [-0.007, 0.007]) list.push([pillow(0.004, 0.044, 0.004, 0.5).translate(x + b, wy, d / 2 + 0.008), 0x9a8468]);
    }
    for (const s of [-1, 1]) for (const k of [-0.22, 0.22]) list.push([pillow(0.012, 0.042, 0.03, 0.25).translate(s * w / 2, wy, k * d), DARK]);
    const next = WALLS[i + 1];
    if (next) roof(list, y1 - 0.012, next[0] + 0.012, w + 0.14, d + 0.14, next[2], next[3]);
  });
  roof(list, 1.0, 1.085, 0.35, 0.25, 0.15, 0.004);
  list.push([tube([[-0.085, 1.09, 0], [0, 1.084, 0], [0.085, 1.09, 0]], 0.014), 0x8b98a6]);
  gable(list, gold, 0, 0.512, 0.205, 0.22, 0.085);
  gable(list, gold, -0.085, 0.782, 0.128, 0.11, 0.06);
  gable(list, gold, 0.085, 0.782, 0.128, 0.11, 0.06);
  gable(list, gold, 0, 1.025, 0.085, 0.11, 0.045);
  for (const s of [-1, 1]) {                                          // the golden fish: head on the ridge, tail curled up
    gold.push([tube([[s * 0.045, 1.108, 0], [s * 0.072, 1.11, 0], [s * 0.09, 1.135, 0], [s * 0.082, 1.165, 0]], 0.013), 0xffc436]);
    gold.push([ball(0.021, s * 0.047, 1.11, 0, 1.2, 1, 0.9), 0xffc436], [ball(0.022, s * 0.078, 1.175, 0, 1.4, 0.55, 0.5).translate(0, 0, 0), 0xffd860]);
    gold.push([ball(0.008, s * 0.07, 1.128, 0.012, 1, 2, 0.6), 0xffd860]);
  }
  return { body: still(u, list, 'castle'), gold: still(u, gold, 'gold') };
}

// the light that climbs: everything below uFront is in the morning sun, the rest still in blue shade
export function climbing(mesh, uni, emit) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: emit ? 0.35 : 0.8, metalness: emit ? 0.35 : 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = 'uniform float uU; varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vH = position.y / uU;');
    s.fragmentShader = 'uniform float uFront, uEdge, uFlash; varying float vH;\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n float lit = smoothstep(uFront + 0.025, uFront - 0.025, vH);\n diffuseColor.rgb *= mix(vec3(0.27, 0.34, 0.6), vec3(1.0, 0.93, 0.82), lit);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * ${emit ? '(0.25 + 0.75 * uFlash)' : '0.2'} + vec3(1.0, 0.65, 0.25) * uEdge * exp(-pow((vH - uFront) / 0.022, 2.0)) * 0.55;`);
  };
  m.customProgramCacheKey = () => 'castle-climb' + (emit ? 'g' : '');
  mesh.material = m; return mesh;
}

// the moat: a sheet leaning toward the viewer, with the trembling image of the castle painted in the shader
export function moat(u, x0, x1, uni) {
  const g = new THREE.BufferGeometry(), c = [[x0, 0.165, -0.05], [x1, 0.165, -0.05], [x0, 0.0, 0.33], [x1, 0.0, 0.33]];
  g.setAttribute('position', new THREE.Float32BufferAttribute(c.flatMap((p) => p.map((v) => v * u)), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 2, 1, 1, 2, 3]);
  const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { ...uni, uW: { value: x1 - x0 }, uX0: { value: x0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uFront, uPhase, uW, uX0, uCx; varying vec2 vUv;
      void main(){
        float P = 6.28318 * uPhase, b = vUv.y;
        float x = uX0 + vUv.x * uW - uCx + 0.022 * sin(b * 70.0 - P * 6.0 + sin(vUv.x * 13.0)) * (0.35 + b) + 0.006 * sin(b * 23.0 + P * 4.0 + vUv.x * 9.0);
        float h = 0.17 + b * 0.95;
        vec3 col = mix(vec3(0.05, 0.17, 0.27), vec3(0.16, 0.38, 0.5), b);
        float A = abs(x), lit = smoothstep(uFront + 0.03, uFront - 0.03, h); vec3 img = vec3(-1.0);
        if (h < 0.37) { if (A < 0.315 + 0.105 * pow(1.0 - (h - 0.15) / 0.22, 2.2)) img = vec3(0.45, 0.42, 0.38); }
        else {
          float k = floor((h - 0.37) / 0.135), f = fract((h - 0.37) / 0.135), w = 0.275 - 0.042 * k;
          if (k < 5.0) { if (f > 0.72) { if (A < w + 0.07 - (f - 0.72) * 0.2) img = vec3(0.14, 0.19, 0.26); } else if (A < w) img = vec3(0.7, 0.72, 0.7) - 0.35 * step(0.6, sin(x * 120.0)) * step(0.2, f) * step(f, 0.6); }
        }
        if (img.x >= 0.0) col = mix(col, img * mix(vec3(0.45, 0.52, 0.75), vec3(1.05, 0.97, 0.85), lit), (0.55 - 0.3 * b) * (0.65 + 0.35 * sin(b * 140.0 - P * 8.0 + sin(vUv.x * 29.0) * 1.5)));
        col += vec3(0.9, 0.85, 0.7) * smoothstep(0.93, 1.0, sin(b * 60.0 + P * 3.0 + sin(vUv.x * 31.0) * 2.0) * sin(vUv.x * 61.0 + b * 30.0 + P * 2.0)) * 0.35;
        float a = smoothstep(0.0, 0.09, vUv.x) * smoothstep(1.0, 0.91, vUv.x);
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'moat'; return mesh;
}

// grassy bank in front of the moat and a strip of garden behind it
export function banks(u) {
  const l = [];
  l.push([pillow(1.24, 0.05, 0.14, 0.6).translate(0.82, -0.012, 0.37), 0x5f7f3a]);
  l.push([pillow(0.36, 0.06, 0.2, 0.7).translate(0.47, 0.145, -0.12), 0x55763a], [pillow(0.34, 0.06, 0.2, 0.7).translate(1.34, 0.145, -0.12), 0x55763a]);
  for (let i = 0; i < 90; i++) {
    const x = 0.24 + rand(i, 1) * 1.17, z = 0.35 + rand(i, 2) * 0.08;
    l.push([new THREE.SphereGeometry(0.008 + 0.01 * rand(i, 3), 7, 5).scale(1.4, 1, 1).translate(x, 0.008, z), i % 9 ? (i % 2 ? 0x6f9444 : 0x86a84e) : 0xf3c4d2]);
  }
  for (let i = 0; i < 16; i++) l.push([pillow(0.075, 0.045, 0.07, 0.75).translate(0.28 + i * 0.073, 0.155 - 0.012 * rand(i, 6), -0.035 + 0.012 * rand(i, 5)), i % 2 ? 0x8a8278 : 0x736c66]);
  return still(u, l, 'banks');
}
// cherry trees: [x, y of the crown, z, r, foot]
const TREES = [[0.485, 0.35, -0.03, 0.095, 0.15], [1.33, 0.38, -0.05, 0.12, 0.15]];
export const trunks = (u) => still(u, TREES.flatMap(([x, y, z, r, f]) => [
  [tube([[x + 0.01, f, z], [x - 0.012, f + (y - f) * 0.5, z], [x + 0.008, y, z]], r * 0.13), 0x4d3527],
  [tube([[x - 0.008, f + (y - f) * 0.5, z], [x - r * 0.6, y - r * 0.1, z]], r * 0.07), 0x4d3527],
  [tube([[x - 0.008, f + (y - f) * 0.6, z], [x + r * 0.6, y + r * 0.1, z]], r * 0.07), 0x4d3527],
]), 'trunks');
export function blossom(i) {
  const t = TREES[(i >> 1) % 2], [x, y, z, r] = t;
  const a = rand(i, 11) * 6.283, q = Math.sqrt(rand(i, 12)), c = rand(i, 13) - 0.5;
  return [x + Math.cos(a) * q * r, y + Math.sin(a) * q * r * 0.7, z + c * r * 1.1, 0.7 + 0.7 * rand(i, 14)];
}
export function bridge(u) {
  const l = [], A = [1.2, 0.012, 0.36], B = [0.99, 0.165, -0.02];
  const at = (k, side = 0, up = 0) => [lerp(A[0], B[0], k) + side * 0.07, lerp(A[1], B[1], k) + 0.075 * Math.sin(Math.PI * k) + up, lerp(A[2], B[2], k) + side * 0.032];
  for (let i = 0; i <= 17; i++) l.push([tube([at(i / 17, -1), at(i / 17, 1)], 0.0105), i % 2 ? 0x8a5a38 : 0x9c6a42]);
  for (const s of [-1, 1]) {
    l.push([tube([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => at(k, s, 0.062)), 0.0085), 0xa4432c]);
    l.push([tube([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => at(k, s, -0.014)), 0.011), 0x5d3a26]);
    for (let i = 0; i <= 4; i++) { l.push([tube([at(i / 4, s), at(i / 4, s, 0.072)], 0.0075), 0xa4432c], [ball(0.011, ...at(i / 4, s, 0.078)), 0x3a2a22]); }
  }
  for (const k of [0.3, 0.7]) for (const s of [-0.8, 0.8]) { const p = at(k, s, -0.02); l.push([tube([[p[0], 0.01, p[2]], p], 0.01), 0x4a3020]); }
  return still(u, l, 'bridge');
}
export function hut(u) {
  const l = [], x = 1.345, z = 0.37;
  l.push([pillow(0.13, 0.092, 0.08, 0.15).translate(x, 0.056, z), 0x9a7650]);
  l.push([pillow(0.036, 0.062, 0.01, 0.25).translate(x - 0.025, 0.043, z + 0.04), DARK], [pillow(0.028, 0.026, 0.01, 0.25).translate(x + 0.028, 0.062, z + 0.04), 0x2c2118]);
  for (let i = -3; i <= 3; i++) l.push([tube([[x + i * 0.0195, 0.014, z + 0.042], [x + i * 0.0195, 0.098, z + 0.042]], 0.0016), 0x735436]);
  for (const s of [-1, 1]) l.push([sheet(12, 6, (i, j) => [x + (i - 0.5) * (0.175 - 0.02 * (1 - j)), 0.175 - 0.075 * j ** 0.8 + 0.004 * Math.sin(i * 60) * j, z + s * j * 0.068]), 0xb89a55]);
  for (const s of [-1, 1]) l.push([sheet(1, 4, (i, j) => [x + s * 0.066, i ? 0.175 - 0.075 * j ** 0.8 : 0.1, z + j * (i ? 0.066 : 0.042) * (s)]), 0x87683f]);
  l.push([tube([[x - 0.08, 0.178, z], [x + 0.08, 0.178, z]], 0.011), 0x8c7038]);
  const m = still(u, l, 'hut'); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; return m;
}
