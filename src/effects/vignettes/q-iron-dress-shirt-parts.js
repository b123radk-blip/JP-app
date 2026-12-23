// Props of q-iron-dress-shirt, all in unit space (u = 1): the shirt (cloth with a wrinkle shader), iron, board, hanger.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, pillow } from './toy-people-kit.js';

const WHITE = new THREE.Color(0xfdfeff), EDGE = new THREE.Color(0x93a2c0), INNER = new THREE.Color(0xc9d1e2), STITCH = new THREE.Color(0xc3ccdd);

// ---------------- the cloth: creases by the normals, smoothed where the iron has passed ----------------
export function cloth() {
  const uni = { uFront: { value: new THREE.Vector3(-1, -1, -1) }, uCr: { value: 0 }, uGap: { value: 0 }, uShut: { value: 0.4 } };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide, emissive: 0x9aa4bc, emissiveIntensity: 0.48 });
  const H = `float fold(vec2 p, vec2 d, vec2 e, float o){ return pow(1.0 - abs(sin(dot(p, d) + 1.7 * sin(dot(p, e) + o) + o)), 3.0); }
    float wr(vec2 p){ return fold(p, vec2(31.0, 12.0), vec2(9.0, -23.0), 0.4) + fold(p, vec2(-17.0, 29.0), vec2(27.0, 7.0), 2.1) * 0.8 + fold(p, vec2(8.0, 47.0), vec2(-33.0, 11.0), 4.0) * 0.45; }`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = `attribute vec3 aInfo; uniform vec3 uFront; uniform float uCr, uGap, uShut; varying vec3 vP; varying float vCr; varying vec3 vTx, vTy;\n${H}\n` + s.vertexShader.replace('#include <begin_vertex>', `
      vec3 transformed = vec3(position);
      float fr = aInfo.x < 0.5 ? uFront.x : (aInfo.x < 1.5 ? uFront.y : uFront.z);
      vCr = max(uCr, smoothstep(fr - 0.035, fr + 0.035, aInfo.y));
      vP = position; vTx = normalize(normalMatrix * vec3(1.0, 0.0, 0.0)); vTy = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));
      transformed.x += aInfo.z * uGap * smoothstep(uShut + 0.025, uShut - 0.045, position.y) * (1.0 - smoothstep(0.02, 0.15, abs(position.x))) * (0.35 + 0.65 * smoothstep(-0.34, 0.2, position.y));
      transformed.z += vCr * 0.02 * (wr(position.xy) - 0.45);
      transformed.xy += vCr * 0.011 * vec2(sin(41.0 * position.y + 9.0 * position.x), sin(37.0 * position.x - 13.0 * position.y));`);
    s.fragmentShader = `varying vec3 vP; varying float vCr; varying vec3 vTx, vTy;\n${H}\n` + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        float h0 = wr(vP.xy); vec2 gr = vec2(wr(vP.xy + vec2(0.003, 0.0)) - h0, wr(vP.xy + vec2(0.0, 0.003)) - h0) / 0.003;
        normal = normalize(normal - vCr * 0.02 * (gr.x * vTx + gr.y * vTy));`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.86, 0.85, 0.83), vec3(0.58, 0.61, 0.71), smoothstep(0.25, 1.1, wr(vP.xy))), vCr);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= 1.0 - 0.6 * vCr;');
  };
  return { mat: m, uni };
}
// a grid surface from fn(i 0..1, j 0..1) -> { p: [x, y, z], part, along, side, c }
function grid(nx, ny, fn) {
  const pos = [], info = [], col = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const r = fn(i / nx, j / ny); pos.push(...r.p); info.push(r.part, r.along, r.side); col.push(r.c.r, r.c.g, r.c.b); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aInfo', new THREE.Float32BufferAttribute(info, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function merge(list) {
  const out = new THREE.BufferGeometry(), idx = [], at = { position: [], normal: [], aInfo: [], color: [] };
  let n = 0;
  for (const g of list) { for (const k in at) at[k].push(...g.attributes[k].array); for (const i of g.index.array) idx.push(i + n); n += g.attributes.position.count; }
  for (const k in at) out.setAttribute(k, new THREE.Float32BufferAttribute(at[k], 3));
  out.setIndex(idx); return out;
}
const along = (y) => (y + 0.35) / 0.7, sm = (a, b, x) => THREE.MathUtils.smoothstep(x, a, b);
const halfW = (y) => 0.19 - 0.022 * Math.exp(-(((y + 0.08) / 0.1) ** 2));
const yTop = (t) => (t < 0.3 ? 0.285 + 0.035 * (t / 0.3) ** 2 : 0.32 - 0.075 * (t - 0.3) / 0.7);
const puff = (t, j) => 0.022 * Math.sqrt(Math.max(0, 1 - t ** 8)) * (0.6 + 0.4 * sm(0, 0.08, j));

export function shirtBody(material) {
  const list = [];
  for (const s of [-1, 1]) {
    // the half's front
    list.push(grid(22, 60, (i, j) => { const t = s < 0 ? 1 - i : i, yb = -0.35 + 0.045 * t * t, y = yb + (yTop(t) - yb) * j;
      const rim = t > 0.955 || j < 0.022 || j > 0.985;
      return { p: [s * t * halfW(y), y, puff(t, j)], part: 0, along: along(y), side: s, c: rim ? EDGE : WHITE }; }));
    // shoulder yoke seam and side seam
    list.push(grid(16, 1, (i, j) => { const t = 0.2 + 0.78 * i, y = yTop(t) - 0.05 - j * 0.006; return { p: [s * t * halfW(y), y, puff(t, 0.9) + 0.0025], part: 0, along: along(y), side: s, c: STITCH }; }));
  }
  // the inside back, seen while the front is open
  list.push(grid(20, 30, (i, j) => { const x = (i - 0.5) * 2, t = Math.abs(x), yb = -0.338 + 0.047 * t * t, y = yb + (yTop(t) - 0.012 - yb) * j;
    return { p: [x * halfW(y) * 0.95, y, -0.012], part: 0, along: along(y), side: 0, c: INNER }; }));
  // the button strip, on one half
  list.push(grid(8, 56, (i, j) => { const x = (i - 0.5) * 0.05, y = -0.347 + 0.632 * j, rim = i < 0.13 || i > 0.87;
    return { p: [x + 0.002, y, 0.029 + (rim ? -0.003 : 0.002)], part: 0, along: along(y), side: 1, c: rim ? EDGE : WHITE }; }));
  // the breast pocket with its hem
  list.push(grid(20, 24, (i, j) => { const x = 0.05 + 0.092 * i, t = Math.abs(i - 0.5) * 2, yb = 0.012 + 0.022 * t, y = yb + (0.135 - yb) * j;
    const rim = i < 0.08 || i > 0.92 || j < 0.07 || j > 0.93 || (j > 0.74 && j < 0.8);
    return { p: [x, y, 0.031], part: 0, along: along(y), side: 1, c: rim ? EDGE : WHITE }; }));
  const m = new THREE.Mesh(merge(list), material); m.name = 'shirt'; m.frustumCulled = false; return m;
}
// the collar: stand at the back and two pointed leaves, each with a grey underlay for its edge
export function collar(material) {
  const list = [], flat = (pts, z, c, sx) => {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * sx, y)));
    const g = new THREE.ShapeGeometry(sh), p = g.attributes.position, info = [], col = [];
    for (let i = 0; i < p.count; i++) { p.setZ(i, z); info.push(2, (p.getX(i) + 0.12) / 0.24, 0); col.push(c.r, c.g, c.b); }
    g.setAttribute('aInfo', new THREE.Float32BufferAttribute(info, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (!g.index) g.setIndex([...Array(p.count).keys()]);
    list.push(g);
  };
  flat([[-0.074, 0.3], [0.074, 0.3], [0.066, 0.36], [0.0, 0.372], [-0.066, 0.36]], 0.012, INNER, 1);
  for (const s of [-1, 1]) {
    flat([[-0.001, 0.29], [0.013, 0.356], [0.079, 0.366], [0.136, 0.238], [0.062, 0.245]], 0.035, EDGE, s);
    flat([[0.008, 0.296], [0.018, 0.349], [0.074, 0.358], [0.124, 0.25], [0.063, 0.256]], 0.044, WHITE, s);
  }
  const m = new THREE.Mesh(merge(list), material); m.name = 'collar'; m.frustumCulled = false; return m;
}
// a sleeve whose line is rewritten every frame: set(points p0..p3 (Vector3), normal(q) -> Vector3)
export function sleeve(material) {
  const NS = 36, NW = 8;
  const g = grid(NW, NS, (i, j) => { const rim = i < 0.06 || i > 0.94; return { p: [i * 0.1, -j * 0.4, 0], part: 1, along: j, side: 0, c: rim ? EDGE : WHITE }; });
  const mesh = new THREE.Mesh(g, material); mesh.name = 'sleeve'; mesh.frustumCulled = false;
  const curve = new THREE.CubicBezierCurve3(), c = new THREE.Vector3(), tan = new THREE.Vector3(), side = new THREE.Vector3(), n = new THREE.Vector3(), pos = g.attributes.position;
  const end = { p: new THREE.Vector3(), tan: new THREE.Vector3(), side: new THREE.Vector3(), n: new THREE.Vector3() };
  return { mesh, end, set(P, normal) {
    curve.v0.copy(P[0]); curve.v1.copy(P[1]); curve.v2.copy(P[2]); curve.v3.copy(P[3]);
    for (let j = 0; j <= NS; j++) {
      const q = j / NS; curve.getPoint(q, c); curve.getTangent(q, tan); normal(q, n); side.crossVectors(tan, n).normalize(); n.crossVectors(side, tan).normalize();
      const w = 0.108 - 0.042 * q;
      for (let i = 0; i <= NW; i++) { const a = i / NW - 0.5, z = 0.014 * Math.cos(a * Math.PI) + 0.002;
        pos.setXYZ(j * (NW + 1) + i, c.x + side.x * a * w + n.x * z, c.y + side.y * a * w + n.y * z, c.z + side.z * a * w + n.z * z); }
      if (j === NS) { end.p.copy(c); end.tan.copy(tan); end.side.copy(side); end.n.copy(n); }
    }
    pos.needsUpdate = true; g.computeVertexNormals();
  } };
}
// a cuff: pivot at its upper edge, hangs toward -y
export function cuff() {
  const g = new THREE.Group(); g.name = 'cuff';
  g.add(still(1, [[pillow(0.083, 0.066, 0.016, 0.25).translate(0, -0.029, 0.004), 0xaeb9cf], [pillow(0.074, 0.056, 0.028, 0.25).translate(0, -0.029, 0.006), 0xffffff],
    [G.sphere(0.0095, 0, -0.03, 0.022, 1, 1, 0.5), 0x5f7aa8]], 'cuff-mesh', { glow: 0.3, roughness: 0.6 }));
  return g;
}

// ---------------- the iron: nose toward +x, sole at y = 0 ----------------
function soleShape(k) {
  const s = new THREE.Shape(); s.moveTo(-0.105 * k, -0.062 * k); s.lineTo(0.0, -0.064 * k);
  s.bezierCurveTo(0.065 * k, -0.06 * k, 0.11 * k, -0.02 * k, 0.128 * k, 0);
  s.bezierCurveTo(0.11 * k, 0.02 * k, 0.065 * k, 0.06 * k, 0.0, 0.064 * k); s.lineTo(-0.105 * k, 0.062 * k);
  s.quadraticCurveTo(-0.118 * k, 0, -0.105 * k, -0.062 * k); return s;
}
const slabUp = (k, depth, bevel, y) => new THREE.ExtrudeGeometry(soleShape(k), { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 24 }).rotateX(-Math.PI / 2).translate(0, y, 0);
export function iron() {
  const g = new THREE.Group(); g.name = 'iron';
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe4ecf8, metalness: 0.45, roughness: 0.16, emissive: 0x525a6c });
  const sole = new THREE.Mesh(slabUp(1, 0.012, 0.006, 0.006), chrome); sole.name = 'sole';
  const shell = new THREE.Mesh(slabUp(0.8, 0.022, 0.018, 0.04), chrome); shell.name = 'shell';
  g.add(sole, shell);
  g.add(still(1, [[slabUp(0.84, 0.004, 0.005, 0.026), 0x2b3342],
    [tube([[-0.082, 0.07, 0], [-0.088, 0.135, 0], [-0.05, 0.168, 0], [0.02, 0.168, 0], [0.062, 0.135, 0], [0.078, 0.07, 0]], 0.022), 0x79c3ee],
    [tube([[-0.045, 0.17, 0], [0.018, 0.17, 0]], 0.026), 0x4f9fd4],
    [G.cyl(0.018, 0.022, 0.018, 0.03, 0.083, 0), 0x79c3ee], [G.sphere(0.012, 0.03, 0.096, 0), 0xf0f4f8],
    [tube([[-0.092, 0.085, 0], [-0.13, 0.095, 0], [-0.15, 0.06, -0.02], [-0.16, 0.02, -0.06]], 0.009), 0x2b3342]], 'iron-handle', { glow: 0.22, roughness: 0.35 }));
  return g;
}
// ---------------- the board: top at y = 0, length along x with the nose toward +x; legs built in scene space ----------------
export function board() {
  const out = (k) => { const s = new THREE.Shape(); s.moveTo(-0.57 * k, -0.215 * k); s.lineTo(0.3, -0.215 * k);
    s.bezierCurveTo(0.5, -0.2 * k, 0.66 * k, -0.08, 0.67 * k, 0); s.bezierCurveTo(0.66 * k, 0.08, 0.5, 0.2 * k, 0.3, 0.215 * k);
    s.lineTo(-0.57 * k, 0.215 * k); s.quadraticCurveTo(-0.59 * k, 0, -0.57 * k, -0.215 * k); return s; };
  const lay = (s, depth, bevel, y) => new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 32 }).rotateX(-Math.PI / 2).translate(0, y, 0);
  const stripes = [];
  for (let i = 0; i < 13; i++) stripes.push([G.cyl(0.0035, 0.0035, 0.42, -0.52 + i * 0.076, -0.0005, 0, Math.PI / 2, 0, 0, 6), 0x5f86a4]);
  return still(1, [[lay(out(1), 0.012, 0.01, -0.024), 0x7299b6], ...stripes, [lay(out(0.985), 0.008, 0.008, -0.056), 0x9a7a55]], 'board', { glow: 0.2, roughness: 0.9 });
}
export function legs(top) {
  const [a, b] = top, list = [];
  for (const k of [0, 1]) { const z = k ? 0.05 : -0.05;
    list.push([tube([[a.x, a.y - 0.01, a.z + z], [b.x, 0.012, a.z + z + 0.06]], 0.016, 4), 0xdfe4ee], [tube([[b.x, b.y - 0.01, b.z + z], [a.x, 0.012, b.z + z + 0.06]], 0.016, 4), 0xdfe4ee]); }
  for (const x of [a.x, b.x]) list.push([tube([[x, 0.016, a.z - 0.03], [x, 0.016, a.z + 0.15]], 0.017, 4), 0x8a94a6]);
  return still(1, list, 'legs', { glow: 0.3, roughness: 0.4 });
}
// a wooden hanger with a brass hook; its bar at y = 0 lies behind the shirt's shoulders
export function hanger() {
  return still(1, [
    [tube([[-0.19, 0.235, -0.02], [-0.1, 0.29, -0.02], [0, 0.345, -0.02], [0.1, 0.29, -0.02], [0.19, 0.235, -0.02]], 0.017), 0xa86f3c],
    [tube([[0, 0.34, -0.02], [0, 0.405, -0.02], [0.028, 0.43, -0.02], [0.03, 0.465, -0.02], [0, 0.48, -0.02], [-0.026, 0.462, -0.02]], 0.0085), 0xd9b25c],
    [G.sphere(0.014, 0, 0.352, -0.02), 0xd9b25c],
  ], 'hanger', { glow: 0.3, roughness: 0.35 });
}
