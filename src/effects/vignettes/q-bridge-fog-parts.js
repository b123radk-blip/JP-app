// Props of q-bridge-fog: the suspension bridge, its two banks, the car, and the shader water, fog and glows.
// All geometry is in unit space (u = 1), in plan coordinates.
import * as THREE from 'three';
import { still, pillow, ball, tube, sheet, lerp } from './toy-people-kit.js';

export const sc = (s) => lerp(1.12, 0.62, s);                                   // things shrink toward the far bank
const A = [0.2, 0.3], B = [1.42, -0.38], LEN = Math.hypot(B[0] - A[0], B[1] - A[1]);
export const DIR = [(B[0] - A[0]) / LEN, (B[1] - A[1]) / LEN], N = [-DIR[1], DIR[0]];   // N points at the viewer
export const deckY = (s) => lerp(0.24, 0.45, s) + 0.025 * Math.sin(Math.PI * s);
export const halfW = (s) => 0.055 * sc(s);
export const P = (s, side = 0, dy = 0) => [lerp(A[0], B[0], s) + N[0] * side * halfW(s), deckY(s) + dy, lerp(A[1], B[1], s) + N[1] * side * halfW(s)];
export const waterY = (z) => 0.015 + 0.3 * (0.35 - z) / 0.8;
export const TOWERS = [{ s: 0.27, top: 1.07 }, { s: 0.74, top: 0.86 }];

const STEEL = 0x536890, STEEL2 = 0x3c4c6e, CABLE = 0x8398c0, STONE = 0x3c4662, STONE2 = 0x59647e;

const rod = (a, b, r0, r1 = r0, seg = 10) => {
  const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va), len = d.length();
  const g = new THREE.CylinderGeometry(r1, r0, len, seg).translate(0, len / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  return g.translate(va.x, va.y, va.z);
};
// a rounded bar following the deck: cross-section (width along N, height) around P(s, side, dy)
const sweep = (side, dy, w, h) => sheet(48, 16, (i, j) => {
  const s = i, a = -j * Math.PI * 2, f = (v) => Math.sign(v) * Math.abs(v) ** 0.35, p = P(s, side, dy), k = sc(s);
  return [p[0] + N[0] * f(Math.cos(a)) * w * k, p[1] + f(Math.sin(a)) * h * k, p[2] + N[1] * f(Math.cos(a)) * w * k];
});
// height of a main cable at s: a catenary hung between two supports
function cableY(s) {
  const [t0, t1] = TOWERS, cat = (f, k) => (Math.cosh(k) - Math.cosh(k * (2 * f - 1))) / (Math.cosh(k) - 1);
  if (s >= t0.s && s <= t1.s) {
    const f = (s - t0.s) / (t1.s - t0.s), D = (t0.top + t1.top) / 2 - (deckY((t0.s + t1.s) / 2) + 0.085);
    return lerp(t0.top, t1.top, f) - D * cat(f, 2.1);
  }
  const [a, ya, b, yb] = s < t0.s ? [0, deckY(0) + 0.02, t0.s, t0.top] : [t1.s, t1.top, 1, deckY(1) + 0.02];
  const f = (s - a) / (b - a);
  return lerp(ya, yb, f) - 0.06 * sc(s) * cat(f, 1.4);
}

export function bridge(u) {
  const list = [];
  list.push([sweep(0, -0.006, 0.063, 0.017), STEEL2], [sweep(0.95, -0.038, 0.009, 0.008), STEEL2], [sweep(1.02, 0.012, 0.01, 0.006), STEEL]);
  for (const side of [-1, 1]) {
    list.push([sweep(side, 0.046, 0.005, 0.0045), CABLE]);                      // handrail
    for (let i = 0; i <= 36; i++) { const s = i / 36; list.push([rod(P(s, side), P(s, side, 0.046 * sc(s)), 0.0032 * sc(s)), STEEL]); }
    const pts = [], at = (s) => [P(s, side)[0], cableY(s), P(s, side)[2]];
    for (const [a, b] of [[0, TOWERS[0].s], [TOWERS[0].s, TOWERS[1].s], [TOWERS[1].s, 1]]) {
      pts.length = 0; for (let i = 0; i <= 24; i++) pts.push(at(lerp(a, b, i / 24)));
      list.push([tube(pts, 0.0095 * sc((a + b) / 2), 48), CABLE]);
    }
    for (let i = 1; i < 32; i++) {
      const s = i / 32; if (TOWERS.some((t) => Math.abs(t.s - s) < 0.028)) continue;
      if (cableY(s) - deckY(s) > 0.05) list.push([rod(P(s, side), at(s), 0.0043 * sc(s)), side > 0 ? CABLE : STEEL2]);
    }
  }
  // truss under the deck
  for (let i = 0; i < 30; i++) { const a = i / 30, b = (i + 1) / 30; list.push([rod(P(a, 1, i % 2 ? -0.008 : -0.038 * sc(a)), P(b, 1, i % 2 ? -0.038 * sc(b) : -0.008), 0.0035 * sc(a)), STEEL2]); }
  for (const t of TOWERS) {
    const k = sc(t.s), base = waterY(P(t.s)[2]), legs = [-1.45, 1.45];
    for (const side of legs) {
      const lo = [P(t.s, side)[0], base + 0.04, P(t.s, side)[2]], hi = [P(t.s, side * 0.72)[0], t.top + 0.012, P(t.s, side * 0.72)[2]];
      list.push([rod(lo, hi, 0.03 * k, 0.019 * k, 20), STEEL], [pillow(0.052 * k, 0.03 * k, 0.052 * k, 0.5).translate(hi[0], hi[1] + 0.012 * k, hi[2]), CABLE]);
      list.push([ball(0.008 * k, hi[0], hi[1] + 0.036 * k, hi[2]), 0xff5a48]);
    }
    for (const [y, th] of [[t.top - 0.04 * k, 0.018], [lerp(deckY(t.s), t.top, 0.55), 0.013], [deckY(t.s) - 0.055 * k, 0.016]]) {
      const a = P(t.s, -1.2), b = P(t.s, 1.2), m = P(t.s);
      list.push([tube([[a[0], y - 0.018 * k, a[2]], [m[0], y + 0.006 * k, m[2]], [b[0], y - 0.018 * k, b[2]]], th * k, 16), STEEL]);
    }
    const c = P(t.s), turn = Math.atan2(-DIR[1], DIR[0]), block = (w, h, d, y, e) => pillow(w * k, h * k, d * k, e).rotateY(turn).translate(c[0], y, c[2]);
    list.push([block(0.13, 0.085, 0.21, base + 0.018, 0.4), STONE], [block(0.15, 0.022, 0.23, base + 0.062 * k, 0.3), STONE2], [block(0.16, 0.03, 0.24, base - 0.012, 0.6), 0x2c3650]);
  }
  return still(u, list, 'bridge', { glow: 0.36, roughness: 0.55 });
}

const rnd = (i) => { const s = Math.sin(i * 12.9898 + 0.5) * 43758.5453; return s - Math.floor(s); };
// a land silhouette as a rounded slab: pts [x, y] along the top, down to base
function land(pts, base, depth, z) {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], base);
  sh.splineThru(pts.map((p) => new THREE.Vector2(...p))); sh.lineTo(pts.at(-1)[0], base); sh.closePath();
  return new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3, curveSegments: 24 }).translate(0, 0, z - depth / 2);
}
export function banks(u) {
  const list = [], tree = (x, y, z, h, c) => { list.push([ball(h * 0.36, x, y + h * 0.42, z, 1, 1.25, 0.9), c], [ball(h * 0.24, x + h * 0.05, y + h * 0.78, z, 1, 1.3, 0.9), c]); };
  // near bank, left front: a wooded point with its stone quay
  list.push([land([[0.02, 0.19], [0.08, 0.245], [0.17, 0.215], [0.25, 0.2], [0.31, 0.12], [0.38, 0.07], [0.46, 0.008]], -0.01, 0.1, 0.29), 0x111a30]);
  list.push([tube([[0.025, 0.197, 0.335], [0.08, 0.247, 0.335], [0.17, 0.219, 0.335], [0.25, 0.202, 0.335], [0.31, 0.125, 0.335], [0.38, 0.073, 0.335], [0.45, 0.015, 0.335]], 0.009, 48), 0x273c58]);
  for (let i = 0; i < 8; i++) list.push([ball(0.028, 0.06 + i * 0.052, 0.012 + rnd(i) * 0.008, 0.355 + rnd(i + 9) * 0.012, 1.25, 0.7 + rnd(i + 3) * 0.3, 0.8), i % 2 ? STONE : 0x2c354e]);
  list.push([pillow(0.085, 0.16, 0.12, 0.4).translate(0.2, 0.14, 0.29), STONE], [pillow(0.105, 0.022, 0.135, 0.35).translate(0.2, 0.218, 0.29), STONE2]);
  tree(0.05, 0.22, 0.27, 0.2, 0x10242c); tree(0.115, 0.215, 0.25, 0.13, 0x17303a); tree(0.085, 0.17, 0.35, 0.1, 0x142a34); tree(0.29, 0.11, 0.34, 0.095, 0x122630); tree(0.34, 0.07, 0.35, 0.065, 0x17303a);
  for (const [x, y] of [[0.14, 0.085], [0.165, 0.085], [0.25, 0.105]]) list.push([pillow(0.012, 0.015, 0.01, 0.4).translate(x, y, 0.356), 0xffc872]);
  // far bank, along the back of the river
  list.push([land([[0.3, 0.33], [0.5, 0.39], [0.66, 0.365], [0.86, 0.46], [1.02, 0.44], [1.22, 0.55], [1.38, 0.53], [1.5, 0.6], [1.66, 0.42]], 0.3, 0.04, -0.475), 0x0a1122]);
  const ridge = [[0.3, 0.335], [0.5, 0.395], [0.66, 0.37], [0.86, 0.465], [1.02, 0.445], [1.22, 0.555], [1.38, 0.535], [1.5, 0.605], [1.66, 0.425]];
  list.push([tube(ridge.map(([x, y]) => [x, y - 0.002, -0.458]), 0.004, 96), 0x2a3d63]);
  list.push([land([[0.3, 0.32], [0.6, 0.34], [1.0, 0.355], [1.22, 0.41], [1.45, 0.44], [1.66, 0.35]], 0.29, 0.03, -0.435), 0x2a3c5e]);
  list.push([tube([[0.3, 0.325, -0.415], [0.62, 0.347, -0.415], [1.0, 0.362, -0.415], [1.22, 0.415, -0.415], [1.45, 0.447, -0.415], [1.66, 0.357, -0.415]], 0.004, 64), 0x35496e]);
  // the far landing: a headland coming forward under the end of the deck
  list.push([land([[1.31, 0.22], [1.37, 0.34], [1.45, 0.45], [1.54, 0.47], [1.62, 0.39], [1.68, 0.26]], 0.2, 0.06, -0.37), 0x121b32]);
  list.push([tube([[1.31, 0.222, -0.335], [1.37, 0.342, -0.335], [1.45, 0.452, -0.335], [1.54, 0.472, -0.335], [1.62, 0.392, -0.335]], 0.007, 48), 0x2c4262]);
  for (let i = 0; i < 6; i++) list.push([ball(0.022, 1.34 + i * 0.055, 0.22 + rnd(i + 40) * 0.012 + i * 0.006, -0.33, 1.3, 0.75, 0.8), i % 2 ? STONE : 0x2c354e]);
  tree(1.52, 0.43, -0.34, 0.11, 0x10242c); tree(1.58, 0.37, -0.33, 0.085, 0x17303a);
  for (const [x, y] of [[1.47, 0.36], [1.5, 0.36], [1.56, 0.31], [1.41, 0.3]]) list.push([pillow(0.014, 0.017, 0.01, 0.4).translate(x, y, -0.325), 0xffc872]);
  list.push([pillow(0.11, 0.15, 0.1, 0.35).translate(1.43, 0.38, -0.385), STONE]);
  for (let i = 10; i < 17; i++) { const x = 0.34 + i * 0.079 + (i % 3) * 0.015; tree(x, 0.33 + (x > 0.95 ? (x - 0.95) * 0.18 : 0), -0.425, 0.048 + (i * 7 % 5) * 0.009, i % 2 ? 0x0c1626 : 0x121f30); }
  for (let i = 0; i < 26; i++) {
    const x = 0.4 + i * 0.047 + rnd(i) * 0.03, y = 0.32 + rnd(i + 30) * 0.008 + (x > 1.1 ? (x - 1.1) * (0.2 + 0.3 * rnd(i + 7)) : 0);
    list.push([pillow(0.012, 0.014, 0.008, 0.45).translate(x, y, -0.39), i % 4 ? 0xffc872 : 0xbfe0ff]);
  }
  return still(u, list, 'banks', { glow: 0.5, roughness: 0.95 });
}

// the car, nose toward +x, standing on y = 0
export function car(u) {
  const list = [
    [pillow(0.15, 0.038, 0.072, 0.45).translate(0, 0.029, 0), 0x7c869e], [pillow(0.086, 0.034, 0.064, 0.75).translate(-0.014, 0.05, 0), 0x8c96ae],
    [pillow(0.06, 0.018, 0.067, 0.55).translate(-0.012, 0.053, 0), 0x0a0e1a],
  ];
  for (const x of [-0.043, 0.043]) for (const z of [-0.033, 0.033]) list.push([new THREE.CylinderGeometry(0.012, 0.012, 0.012, 20).rotateX(Math.PI / 2).translate(x, 0.012, z), 0x10131c]);
  for (const z of [-0.022, 0.022]) list.push([ball(0.012, 0.067, 0.036, z), 0xffffff], [ball(0.007, -0.068, 0.038, z), 0xff3828]);
  return still(u, list, 'car', { glow: 0.4, roughness: 0.35 });
}

const VERT = 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const shader = (name, geo, frag, uniforms, add, u, order) => {
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: frag, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.name = name; m.scale.setScalar(u); m.renderOrder = order; m.frustumCulled = false; return m;
};
// the river: a slope toward the back, with every lamp's long broken reflection; uPh is the loop phase 0..2pi
export function water(u, lamps) {
  const geo = sheet(40, 24, (i, j) => { const z = lerp(0.37, -0.45, j); return [lerp(0.04, 1.66, i), waterY(z), z]; });
  const uv = []; for (let i = 0; i <= 40; i++) for (let j = 0; j <= 24; j++) uv.push(i / 40, j / 24);
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const n = lamps.length, uniforms = { uPh: { value: 0 }, uL: { value: new Array(n).fill(0) }, uAt: { value: lamps.map((l) => new THREE.Vector3(l.x, waterY(l.z), sc(l.s))) }, uCar: { value: new THREE.Vector3() } };
  const frag = `varying vec2 vUv; varying vec3 vP; uniform float uPh; uniform float uL[${n}]; uniform vec3 uAt[${n}]; uniform vec3 uCar;
    void main(){
      float y = vP.y, x = vP.x;
      vec3 c = mix(vec3(0.045,0.085,0.15), vec3(0.13,0.21,0.34), smoothstep(0.0, 1.0, vUv.y));
      float w = sin(x*31.0 + sin(y*90.0)*1.7 + uPh*2.0) * sin(y*210.0 + x*9.0 - uPh*3.0);
      c += vec3(0.05,0.08,0.12) * smoothstep(0.35, 1.0, w);
      for (int i = 0; i < ${n}; i++) {
        float d = uAt[i].y - y, k = uAt[i].z;
        if (d < -0.012) continue;
        float fi = float(i);
        float wob = sin(y*95.0 + fi*2.3 + uPh*3.0)*0.0035 + sin(y*47.0 - uPh*2.0 + fi)*0.003;
        float dx = (x - uAt[i].x + wob*(0.6 + d*6.0)) / (0.011*k + d*0.035);
        float br = 0.45 + 0.55*smoothstep(-0.5, 0.7, sin(y*190.0 + fi*4.1 + uPh*4.0 + sin(x*47.0 + fi))*0.7 + sin(y*83.0 - uPh*3.0 + fi*1.7)*0.6);
        c += vec3(1.0,0.56,0.14) * uL[i] * exp(-dx*dx) * br * (1.0 - smoothstep(0.1*k, (0.4 + 0.08*sin(fi*5.3))*k, d)) * 0.95;
      }
      float dc = uCar.y - y, cx = (x - uCar.x) / (0.018 + dc*0.05);
      if (dc > 0.0) c += vec3(0.8,0.88,1.0) * uCar.z * exp(-cx*cx) * (0.65 + 0.35*sin(y*230.0 + uPh*6.0)) * (1.0 - smoothstep(0.05, 0.2, dc)) * 0.6;
      float shore = 1.0 - smoothstep(0.0, 0.07, abs(vUv.y - 0.92));
      c += vec3(0.04,0.06,0.1) * shore;
      float a = smoothstep(0.0, 0.1, vUv.x) * (1.0 - smoothstep(0.86, 1.0, vUv.x)) * smoothstep(0.0, 0.09, vUv.y);
      gl_FragColor = vec4(c, a);
    }`;
  const m = shader('water', geo, frag, uniforms, false, u, -2); m.material.depthWrite = true; return m;
}
// one soft drifting fog bank, a standing plane w x h at (x, y, z)
export function fog(u, i, [x, y, z], w, h, alpha) {
  const uniforms = { uPh: { value: 0 }, uA: { value: alpha }, uS: { value: i * 2.1 } };
  const frag = `varying vec2 vUv; varying vec3 vP; uniform float uPh, uA, uS;
    void main(){
      vec2 p = vUv;
      float n = sin(p.x*9.0 + uS - uPh) + 0.7*sin(p.x*17.0 + p.y*6.0 + uS*3.0 - 2.0*uPh) + 0.5*sin(p.x*29.0 - p.y*11.0 + uS + uPh);
      float band = p.y - 0.5 - 0.09*sin(p.x*7.0 + uS - uPh) - 0.05*sin(p.x*15.0 + uPh*2.0);
      float a = exp(-band*band*26.0) * (0.55 + 0.25*n) * smoothstep(0.0, 0.22, p.x) * (1.0 - smoothstep(0.78, 1.0, p.x)) * smoothstep(0.0,0.2,p.y) * (1.0 - smoothstep(0.8,1.0,p.y));
      gl_FragColor = vec4(0.42, 0.53, 0.72, clamp(a*1.25, 0.0, 1.0) * uA);
    }`;
  const m = shader(`fog-${i}`, new THREE.PlaneGeometry(w, h).translate(x, y, z), frag, uniforms, false, u, 2 + i);
  m.userData.flies = true; return m;
}
// the blue-grey night air over the river: a wide soft haze with a pale horizon, so towers and banks stand out
export function haze(u) {
  const frag = 'varying vec2 vUv; void main(){ vec2 p = vUv - vec2(0.5, 0.36); float d = length(p * vec2(2.0, p.y > 0.0 ? 1.55 : 2.9)); float h = exp(-pow((vUv.y - 0.33)*7.0, 2.0)); float a = pow(max(0.0, 1.0 - d), 1.2); gl_FragColor = vec4(mix(vec3(0.09,0.15,0.29), vec3(0.24,0.33,0.5), h), a*0.95); }';
  return shader('haze', new THREE.PlaneGeometry(2.1, 1.7).translate(0.92, 0.55, -0.52), frag, {}, false, u, -3);
}
// soft round glows: spots [{ at: [x, y, z], r, color }], each lit by uL[i]
export function glows(u, spots, name, core = 0.6) {
  const n = spots.length, pos = [], uv = [], col = [], id = [], idx = [];
  spots.forEach((s, i) => {
    const c = new THREE.Color(s.color);
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push(s.at[0] + (a - 0.5) * 2 * s.r, s.at[1] + (b - 0.5) * 2 * s.r, s.at[2]); uv.push(a, b); col.push(c.r, c.g, c.b); id.push(i); }
    idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const g = new THREE.BufferGeometry();
  for (const [k, v, d] of [['position', pos, 3], ['uv', uv, 2], ['aC', col, 3], ['aI', id, 1]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, d));
  g.setIndex(idx);
  const m = shader(name, g, `varying vec2 vUv; varying vec3 vC; varying float vL; void main(){ float d = max(0.0, 1.0 - length(vUv - 0.5)*2.0); gl_FragColor = vec4(vC, (pow(d, 2.4) + ${core.toFixed(2)}*smoothstep(0.72, 0.85, d))*vL); }`, { uL: { value: new Array(n).fill(0) } }, true, u, 8);
  m.material.vertexShader = `attribute vec3 aC; attribute float aI; uniform float uL[${n}]; varying vec2 vUv; varying vec3 vC; varying float vL; void main(){ vUv = uv; vC = aC; vL = uL[int(aI + 0.5)]; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  m.userData.flies = true; return m;
}
// a headlight beam along +x from the origin: two crossed soft fans
export function beam(u) {
  const make = (turn) => new THREE.PlaneGeometry(0.44, 0.17).translate(0.22, 0, 0).rotateX(turn);
  const group = new THREE.Group(), uniforms = { uA: { value: 0 } };
  const frag = 'varying vec2 vUv; uniform float uA; void main(){ float w = 0.07 + 0.43*vUv.x, d = abs(vUv.y - 0.5)/w; float a = max(0.0, 1.0 - d*d) * pow(1.0 - vUv.x, 1.5); gl_FragColor = vec4(0.82, 0.9, 1.0, a*uA*smoothstep(0.0, 0.16, vUv.x)); }';
  for (const [i, turn] of [0].entries()) { const m = shader(`beam-${i}`, make(turn), frag, uniforms, true, u, 7); m.userData.flies = true; group.add(m); }
  group.name = 'beams'; group.userData.uniforms = uniforms; return group;
}
