// Props of q-long-skirt: the pleated skirt (moved in the vertex shader), the hilltop, its grass and the far hills.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still } from './toy-people-kit.js';
import { rand } from './timeline.js';

export const WAIST = 0.41, LEN = 0.368, RW = 0.093, PLEATS = 44;

// vertex program: a = the cloth's own angle round the body, t = 0 waist .. 1 hem
const SHAPE = /* glsl */`
uniform float uU, uYaw, uS, uTw, uWind, uPh, uWrap;
vec3 cloth(float a, float t) {
  float s = uS;
  float th0 = mix(0.15, 0.46, s), b = mix(0.2, 0.36, s), th1 = th0 + b * t;
  float len = ${LEN} * (1.0 + 0.2 * s);
  float r = ${RW} + len * (cos(th0) - cos(th1)) / b + 0.012 * sin(min(t * 2.2, 1.0) * 1.5708);
  float y = ${WAIST} - len * (sin(th1) - sin(th0)) / b;
  float c = abs(fract(a * ${(PLEATS / (Math.PI * 2)).toFixed(6)}) * 2.0 - 1.0);       // 0 trough .. 1 crest
  r *= 1.0 + (c - 0.5) * (0.035 + 0.17 * smoothstep(0.0, 0.7, t)) * (1.0 - 0.25 * s);
  r *= 1.0 - uWrap * sin(3.1416 * min(1.0, t * 0.85));
  float am = a - uTw * t * t;
  float wa = am + uYaw;
  r *= 1.0 + s * t * t * 0.07 * sin(6.0 * wa - 5.0 * uPh);
  y += s * t * t * 0.034 * sin(5.0 * wa + 9.0 * uPh);
  float bx = r * sin(am), bz = r * cos(am) * mix(0.84, 1.0, t);
  float cy = cos(uYaw), sy = sin(uYaw);
  vec3 p = vec3(bx * cy + bz * sy, y, -bx * sy + bz * cy);
  // the wind, from the left: the downwind side fills and flies like a flag
  float down = max(0.0, p.x / max(r, 0.001)), w = uWind * t * t;
  float f = sin(9.0 * uPh - 7.0 * t + p.z * 9.0), f2 = sin(14.0 * uPh - 11.0 * t - p.z * 13.0);
  p.x += w * (0.045 + down * (0.23 + 0.04 * f + 0.022 * f2));
  p.y += w * down * (0.1 + 0.032 * f);
  p.z += w * (0.028 * f2 * down + 0.012 * f);
  return p * uU;
}`;

export function skirt(u) {
  const NA = PLEATS * 6, NT = 34, pos = [], col = [], ab = [], idx = [];
  const deep = new THREE.Color(0x8e1c22), coral = new THREE.Color(0xe8503a), edge = new THREE.Color(0xffa27c), c = new THREE.Color();
  for (let i = 0; i <= NT; i++) for (let j = 0; j <= NA; j++) {
    const t = i / NT, a = (j / NA) * Math.PI * 2, k = 1 - Math.abs(((j % 6) / 6) * 2 - 1);
    const r = (RW + 0.075 * t) * u;
    pos.push(r * Math.sin(a), (WAIST - LEN * t) * u, r * Math.cos(a));
    c.copy(deep).lerp(coral, Math.pow(1 - k, 0.7));
    if (i >= NT - 1) c.lerp(edge, 0.75);
    col.push(c.r, c.g, c.b); ab.push(a, t);
  }
  for (let i = 0; i < NT; i++) for (let j = 0; j < NA; j++) {
    const p = i * (NA + 1) + j, q = p + NA + 1;
    idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('aCl', new THREE.Float32BufferAttribute(ab, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const un = { uU: { value: u }, uYaw: { value: 0 }, uS: { value: 0 }, uTw: { value: 0 }, uWind: { value: 1 }, uPh: { value: 0 }, uWrap: { value: 0 } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, emissive: 0x3a0806 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, un);
    sh.vertexShader = 'attribute vec2 aCl;\n' + SHAPE + '\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', `vec3 P0 = cloth(aCl.x, aCl.y);
        vec3 Pa = cloth(aCl.x + 0.012, aCl.y) - cloth(aCl.x - 0.012, aCl.y);
        vec3 Pt = cloth(aCl.x, min(1.0, aCl.y + 0.01)) - cloth(aCl.x, max(0.0, aCl.y - 0.01));
        vec3 objectNormal = normalize(cross(Pt, Pa));`)
      .replace('#include <begin_vertex>', 'vec3 transformed = P0;');
  };
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'skirt'; mesh.frustumCulled = false;
  return { mesh, un };
}

export const belt = (u) => still(u, [[new THREE.TorusGeometry(RW + 0.001, 0.012, 10, 48).rotateX(Math.PI / 2).scale(1, 1.15, 0.85).translate(0, WAIST, 0), 0x6e2a20],
  [G.sphere(0.014, 0, WAIST, (RW + 0.004) * 0.85, 1.2, 0.9, 0.5), 0xd8a94e]], 'belt', { glow: 0.25 });

// ----- the hilltop: a low mound, x from the word's edge, top at HILL.top -----
export const HILL = { x: 0.8, rx: 0.66, rz: 0.36, top: 0.07, edge: -0.02 };
export const hillY = (x, z) => HILL.edge + (HILL.top - HILL.edge) * Math.max(0, 1 - ((x - HILL.x) / HILL.rx) ** 2 - (z / HILL.rz) ** 2);

export function hill(u) {
  const NR = 16, NA = 64, pos = [], col = [], idx = [], a = new THREE.Color(0x6f8a2c), b = new THREE.Color(0xc0a238), c = new THREE.Color();
  for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) {
    const r = i / NR, an = (j / NA) * Math.PI * 2, x = HILL.rx * r * Math.sin(an), z = HILL.rz * r * Math.cos(an);
    pos.push(x * u, hillY(HILL.x + x, z) * u, z * u);
    c.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(x * 17 + z * 23) * Math.sin(x * 7 - z * 11)).multiplyScalar(1 - 0.3 * r * r);
    col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const p = i * (NA + 1) + j, q = p + NA + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); m.name = 'hill';
  return m;
}

export function grass(u, N = 900) {
  const pos = [], col = [], tip = [], idx = [], c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(rand(i, 1)) * 0.97, an = rand(i, 2) * Math.PI * 2, x = HILL.rx * r * Math.sin(an), z = HILL.rz * r * Math.cos(an);
    const y = hillY(HILL.x + x, z) - 0.004, h = 0.028 + 0.035 * rand(i, 3) * (0.5 + 0.5 * r), w = 0.0045, lean = (rand(i, 4) - 0.3) * 0.02, n = pos.length / 3;
    pos.push((x - w) * u, y * u, z * u, (x + w) * u, y * u, z * u, (x + lean) * u, (y + h) * u, z * u);
    tip.push(0, 0, 1);
    c.setHex([0x7d9530, 0xa3a738, 0xd0b044, 0x5f7a26][i % 4]);
    col.push(c.r * 0.7, c.g * 0.7, c.b * 0.7, c.r * 0.7, c.g * 0.7, c.b * 0.7, c.r * 1.35, c.g * 1.3, c.b);
    idx.push(n, n + 1, n + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('tip', new THREE.Float32BufferAttribute(tip, 1)); g.setIndex(idx); g.computeVertexNormals();
  const un = { uPh: { value: 0 }, uU: { value: u } };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x2a2408 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, un);
    sh.vertexShader = 'attribute float tip; uniform float uPh, uU;\n' + sh.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.0, 0.8, 0.6);')
      .replace('#include <begin_vertex>', `vec3 transformed = position;
        transformed.x += tip * uU * (0.022 + 0.016 * sin(5.0 * uPh - position.x / uU * 11.0 + position.z / uU * 5.0));`);
  };
  const m = new THREE.Mesh(g, mat); m.name = 'grass';
  return { mesh: m, un };
}

// far land, hazier the further: [x, height] outlines, soft
function ridge(pts, depth) {
  const sh = new THREE.Shape(); const curve = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  const P = curve.getPoints(60); sh.moveTo(P[0].x, 0.02);
  for (const p of P) sh.lineTo(p.x, p.y);
  sh.lineTo(P[P.length - 1].x, 0.02);
  return G.slab(sh, depth, 0.008);
}
export function farHills(u) {
  const list = [
    [ridge([[0.42, 0.03], [0.52, 0.27], [0.72, 0.38], [0.95, 0.27], [1.2, 0.44], [1.33, 0.29], [1.42, 0.03]], 0.02).translate(0, 0, -0.5), 0xa06c7c],
    [ridge([[0.44, 0.03], [0.55, 0.16], [0.8, 0.2], [1.05, 0.26], [1.24, 0.17], [1.38, 0.03]], 0.02).translate(0, 0, -0.44), 0x8f8a52],
  ];
  for (let i = 0; i < 9; i++) {                                        // small far trees
    const x = 1.04 + i * 0.038 + 0.015 * rand(i, 7), h = 0.025 + 0.02 * rand(i, 8), y = 0.225 - Math.max(0, x - 1.08) * 0.34;
    list.push([G.sphere(h * 0.6, x, y + h * 0.4, -0.425, 0.8, 1.3, 0.6), 0x5a6436]);
  }
  return still(u, list, 'far-hills', { glow: 0.32 });
}
