// Props of q-red-knitting (unit space, u = 1): the knitted sweater with its knit shader, needles, yarn, basket, cat tail, room.
import * as THREE from 'three';
import { still, pillow, tube, ball } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const HEM = 0.42, TOPY = 0.9, NECK = 0.925, SH = [0.165, 0.802], LEN = 0.36;
const lerp = (a, b, k) => a + (b - a) * k, box = (w, h, d, x, y, z, e = 0.2) => pillow(w, h, d, e).translate(x, y, z), sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const bodyHalf = (y) => 1.1 * (y < HEM + 0.065 ? lerp(0.19, 0.182, sm(HEM, HEM + 0.065, y)) : lerp(0.2, 0.205, sm(0.5, 0.8, y))) * (1 - 0.56 * sm(0.83, TOPY + 0.012, y) ** 1.6);
const bodyDeep = (y) => 0.068 * (1 - 0.55 * sm(0.82, TOPY, y)) + 0.006 * Math.sin((y - HEM) * 6);
export const sleeveR = (s) => (s > 0.82 ? 0.047 : lerp(0.072, 0.062, sm(0, 0.82, s)));
// the fat cable down the middle: two ropes that cross
function cable(x, y) {
  if (y < HEM + 0.07 || y > 0.855) return 0;
  const ph = (y - HEM) / 0.15 * Math.PI * 2, a = 0.034 * Math.sin(ph);
  const rope = (c, up) => Math.max(0, 1 - ((x - c) / 0.031) ** 2) ** 0.5 * (0.75 + 0.25 * up);
  const side = Math.abs(Math.abs(x) - 0.083) < 0.011 ? Math.sqrt(1 - ((Math.abs(x) - 0.083) / 0.011) ** 2) * 0.55 : 0;
  return Math.max(rope(a, Math.cos(ph)), rope(-a, -Math.cos(ph)), side);
}

// one mesh: order 0..0.6 body (hem up), 0.6..0.86 sleeves (shoulder out), 0.86..1 the neck
export function sweaterGeo() {
  const pos = [], knit = [], data = [], idx = [];
  const grid = (nu, nv, fn) => {
    const base = pos.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = fn(i / nu, j / nv); pos.push(...v.p); knit.push(...v.k); data.push(v.order, v.rib, v.side, v.shade ?? 1, v.along ?? 0); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  };
  const se = (v) => Math.sign(v) * Math.abs(v) ** 0.62;
  grid(160, 76, (s, t) => {
    const y = lerp(HEM, TOPY, t), a = s * Math.PI * 2, w = bodyHalf(y), d = bodyDeep(y), rib = y < HEM + 0.065 ? 1 : 0, arc = (s - 0.25) * 0.93;
    const x0 = w * se(Math.cos(a)), bump = rib ? 0.0055 * Math.abs(Math.sin(arc / 0.03 * Math.PI)) : 0.0013 * Math.sin(arc / 0.03 * Math.PI * 2) + 0.0016 * Math.abs(Math.sin((y - HEM) / 0.025 * Math.PI));
    const front = Math.sin(a) > 0, c = front ? cable(x0, y) : 0, edge = front && !rib && Math.abs(x0) < 0.098 && y < 0.86;
    return { p: [x0 * (1 + bump / 0.19), y, d * se(Math.sin(a)) + (Math.sin(a) >= 0 ? 1 : -1) * bump + 0.026 * c], k: [arc, y], order: 0.6 * t, rib, side: 0, shade: edge ? 0.55 + 0.6 * c : 1 };
  });
  for (const side of [-1, 1]) grid(56, 48, (s, t) => {
    const a = s * Math.PI * 2 * side, r = sleeveR(t), rib = t > 0.82 ? 1 : 0, arc = s * 0.45;
    const bump = rib ? 0.005 * Math.abs(Math.sin(arc / 0.03 * Math.PI)) : 0.0016 * Math.abs(Math.sin(t * LEN / 0.025 * Math.PI));
    const rr = (r + bump) * (t > 0.985 ? 0.9 : 1);
    return { p: [side * (SH[0] + t * LEN), SH[1] + rr * Math.sin(a), rr * 0.66 * Math.cos(a)], k: [arc, t * LEN], order: 0.6 + 0.26 * t, rib, side, along: t };
  });
  grid(96, 10, (s, t) => {
    const a = s * Math.PI * 2 + Math.PI / 2, q = t * Math.PI * 2, arc = s * 0.6, R = 0.094, r = 0.025 + 0.004 * Math.abs(Math.sin(arc / 0.025 * Math.PI));
    const c = Math.cos(a), z = Math.sin(a), rr = R + r * Math.cos(q);
    return { p: [rr * c, NECK - 0.022 * Math.max(0, z) + r * 1.1 * Math.sin(q), rr * z * 0.52], k: [arc, t * 0.1], order: 0.86 + 0.14 * s, rib: 1, side: 0 };
  });
  const g = new THREE.BufferGeometry(), n = data.length / 5, pick = (i, len) => Float32Array.from({ length: n * len }, (_, j) => data[Math.floor(j / len) * 5 + i + (j % len)]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aKnit', new THREE.Float32BufferAttribute(knit, 2));
  g.setAttribute('aData', new THREE.BufferAttribute(pick(0, 4), 4)); g.setAttribute('aAlong', new THREE.BufferAttribute(pick(4, 1), 1));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
// wool: V stitches or ribs, cut away past uCut, sleeves turned by uArm (radians up from level)
export function wool(U) {
  const m = new THREE.MeshStandardMaterial({ color: 0xf0232c, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x6a0608 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 aKnit; attribute vec4 aData; attribute float aAlong; uniform float uArm; varying vec2 vKnit; varying vec4 vData;
      mat2 armTurn(){ float a = uArm * aData.z * smoothstep(0.0, 0.3, aAlong); return mat2(cos(a), sin(a), -sin(a), cos(a)); }`)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (aData.z != 0.0) objectNormal.xy = armTurn() * objectNormal.xy;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vKnit = aKnit; vData = aData;
      if (aData.z != 0.0) { vec2 o = vec2(aData.z * ${SH[0]}, ${SH[1]}); transformed.xy = o + armTurn() * (transformed.xy - o); }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uCut; varying vec2 vKnit; varying vec4 vData;
      float stitch(){
        if (vData.y > 0.5) return pow(abs(sin(vKnit.x / 0.03 * 3.14159)), 0.6) * (0.85 + 0.15 * sin(vKnit.y / 0.012 * 6.2832));
        vec2 f = fract(vKnit / vec2(0.03, 0.025));
        float side = abs(f.x - 0.5);
        float yarn = abs(fract(f.y - side * 1.3) - 0.5) * 2.0;
        return (1.0 - yarn * yarn) * smoothstep(0.0, 0.14, side) * (1.0 - smoothstep(0.4, 0.5, side)) * 0.85 + 0.15;
      }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vData.x > uCut) discard;
        float st = stitch();
        diffuseColor.rgb *= (0.3 + 0.95 * st) * vData.w * (gl_FrontFacing ? 1.0 : 0.35);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance *= (0.15 + 1.35 * st) * vData.w;
        totalEmissiveRadiance += vec3(0.16, 0.05, 0.0) * pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.0);`);
  };
  m.customProgramCacheKey = () => 'wool'; return m;
}
// a ball of yarn: wound threads in three directions, in vertex colour
export function yarnMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vN;').replace('#include <color_fragment>', `#include <color_fragment>
      vec3 n = normalize(vN);
      float a = dot(n, normalize(vec3(1.0, 0.6, 0.2))), b = dot(n, normalize(vec3(-0.4, 1.0, 0.5))), c = dot(n, normalize(vec3(0.2, -0.3, 1.0)));
      float t = abs(a) < 0.34 ? a : (b > 0.1 ? b : c);
      diffuseColor.rgb *= 0.5 + 0.65 * pow(abs(sin(t * 38.0)), 0.5);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.14;');
  };
  m.customProgramCacheKey = () => 'yarnball'; return m;
}
export function yarnGeo(list) {   // [[r, x, y, z, colour], ...]
  return list.map(([r, x, y, z, col]) => {
    const g = new THREE.SphereGeometry(r, 36, 26), c = new THREE.Color(col), a = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < a.length; i += 3) { a[i] = c.r; a[i + 1] = c.g; a[i + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g.translate(x, y, z);
  });
}
// the running thread: a thin tube along a bend from uA over uB to uC, shivering
export function thread() {
  const g = new THREE.CylinderGeometry(0.0055, 0.0055, 1, 7, 48, true); g.translate(0, 0.5, 0);
  const U = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uW: { value: 0 }, uP: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `uniform vec3 uA, uB, uC; uniform float uW, uP; varying float vS;
    void main(){ float t = position.y; vec3 p = mix(mix(uA, uB, t), mix(uB, uC, t), t);
      vec3 d = normalize(mix(uB - uA, uC - uB, t)); vec3 s = normalize(cross(d, vec3(0.0, 0.0, 1.0))), q = cross(s, d);
      p += s * uW * sin(t * 38.0 - uP * 251.33) * sin(t * 3.14159);
      p += s * position.x + q * position.z; vS = 0.6 + 73.0 * q.z * position.z + 55.0 * position.x;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'varying float vS; void main(){ gl_FragColor = vec4(vec3(0.75, 0.05, 0.07) * vS * 1.2, 1.0);\n#include <colorspace_fragment>\n}' });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'thread'; mesh.frustumCulled = false; mesh.U = U; return mesh;
}
// a wooden needle: tip at the origin, the knob along -x
export const needle = () => still(1, [
  [G.cyl(0.009, 0.009, 0.3, -0.18, 0, 0, 0, 0, Math.PI / 2, 14), 0xd9a564], [G.cyl(0.002, 0.009, 0.032, -0.015, 0, 0, 0, 0, -Math.PI / 2, 14), 0xe6bb7c],
  [ball(0.021, -0.34, 0, 0), 0x8a5a2e], [G.cyl(0.013, 0.013, 0.012, -0.322, 0, 0, 0, 0, Math.PI / 2, 14), 0x8a5a2e],
], 'needle', { glow: 0.35, roughness: 0.4 });
export const blade = () => still(1, [
  [tube([[0, 0, 0], [0.03, 0.004, 0], [0.06, 0.001, 0]], 0.0045), 0xd8dde6], [tube([[0, 0, 0], [-0.03, -0.006, 0]], 0.0045), 0xc09a48],
  [G.torus(0.017, 0.005, Math.PI * 2, -0.045, -0.012, 0, 0), 0xc09a48],
], 'scissors', { glow: 0.4, roughness: 0.3 });
export function basket() {
  const pts = [[0, 0.004], [0.13, 0], [0.15, 0.02], [0.172, 0.08], [0.182, 0.13], [0.17, 0.132], [0.16, 0.08], [0.13, 0.025], [0, 0.022]];
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  const m = new THREE.MeshStandardMaterial({ color: 0xb07c3e, roughness: 0.7, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <color_fragment>', `#include <color_fragment>
      float a = atan(vQ.z, vQ.x) * 17.0, r = vQ.y / 0.022, odd = mod(floor(r), 2.0);
      float over = abs(sin(a + odd * 1.5708)), row = abs(sin(r * 3.14159));
      diffuseColor.rgb *= 0.35 + 0.95 * pow(over, 0.4) * pow(row, 0.5);`);
  };
  m.customProgramCacheKey = () => 'wicker';  // woven by the shader
  const mesh = new THREE.Mesh(g, m), rim = still(1, [[G.torus(0.177, 0.014, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.133, 0), 0xc28c4a]], 'basketrim', { glow: 0.22 });
  mesh.name = 'basket'; return mesh.add(rim); }
// a furry tabby tail, base at the origin, up and curling over
export function catTail() {
  const curve = new THREE.CatmullRomCurve3([[-0.02, 0, 0], [0.09, 0.05, 0], [0.13, 0.15, 0], [0.11, 0.25, 0], [0.12, 0.32, 0], [0.165, 0.35, 0], [0.2, 0.325, 0]].map((p) => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, 90, 1, 28), p = g.attributes.position, v = new THREE.Vector3(), col = new Float32Array(p.count * 3);
  const dark = new THREE.Color(0x9a5422), grey = new THREE.Color(0xdc9448), pale = new THREE.Color(0xf0e4d4), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const j = Math.floor(i / 29), k = i % 29, t = j / 90, mid = curve.getPointAt(t);
    const n = Math.sin((j % 90) * 12.9898 + (k % 28) * 78.233) * 43758.5453, rnd = n - Math.floor(n);
    const r = (0.04 - 0.008 * t) * (t > 0.9 ? Math.sqrt(Math.max(0.03, (1 - t) / 0.1)) : 1) * (0.86 + 0.34 * rnd);
    v.fromBufferAttribute(p, i).sub(mid).multiplyScalar(r).add(mid); p.setXYZ(i, v.x, v.y, v.z);
    c.copy(grey).lerp(dark, Math.max(0, Math.min(1, Math.sin(t * 34 + rnd) * 2))); if (t > 0.86) c.lerp(pale, Math.min(1, (t - 0.86) * 14));
    c.multiplyScalar(0.75 + 0.5 * rnd).toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: 0x241206 })); m.name = 'tail'; return m;
}
export const armchair = () => still(1, [
  [box(0.38, 0.44, 0.11, 0, 0.4, -0.1, 0.45), 0x2e6050], [box(0.36, 0.13, 0.27, 0, 0.16, 0.02, 0.4), 0x38705e],
  [box(0.09, 0.2, 0.28, -0.19, 0.23, 0.02, 0.5), 0x2e6050], [box(0.09, 0.2, 0.28, 0.19, 0.23, 0.02, 0.5), 0x2e6050],
  [box(0.2, 0.17, 0.07, 0.02, 0.31, -0.02, 0.6), 0xd2a03c],
  ...[-0.17, 0.17].map((x) => [G.cyl(0.02, 0.013, 0.1, x, 0.05, 0.1, 0, 0, 0, 12), 0x4a2c18]),
], 'armchair', { glow: 0.16, roughness: 0.95 });
export const fireplace = () => still(1, [
  ...[0, 1, 2, 3, 4].flatMap((j) => [-0.15, 0.15].map((x) => [box(0.085, 0.062, 0.07, x + (j % 2) * 0.006, 0.033 + j * 0.065, 0, 0.18), j % 2 ? 0x7a3c2c : 0x8c4832])),
  [box(0.45, 0.04, 0.11, 0, 0.35, 0.01, 0.15), 0x6a4024], [box(0.23, 0.33, 0.02, 0, 0.165, -0.035, 0.05), 0x140806],
  [tube([[-0.08, 0.03, 0.0], [0.07, 0.055, 0.02]], 0.018), 0x3a1e10], [tube([[-0.07, 0.06, 0.02], [0.08, 0.028, 0.0]], 0.018), 0x2a140a],
], 'fireplace', { glow: 0.2 });
// soft licking flames on one upright sheet; set U.uP (0..1 over the loop)
export function flames() {
  const g = new THREE.PlaneGeometry(0.2, 0.23).translate(0, 0.105, 0);
  const U = { uP: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vU; uniform float uP;
      void main(){ float s = uP * 6.2832, a = 0.0, hot = 0.0;
        for (int i = 0; i < 4; i++) {
          float o = float(i), cx = 0.2 + 0.2 * o, h = 0.55 + 0.3 * sin(o * 2.1 + 1.0) + 0.12 * sin(s * (11.0 + o * 3.0) + o);
          float y = vU.y / h, x = vU.x - cx - 0.07 * y * sin(y * 6.0 - s * (17.0 + o) + o * 2.0);
          float w = 0.14 * (1.0 - y) * (0.5 + 0.5 * smoothstep(0.0, 0.3, y));
          float f = (1.0 - smoothstep(w * 0.4, w, abs(x))) * step(y, 1.0) * smoothstep(0.0, 0.08, vU.y);
          a = max(a, f); hot = max(hot, f * (1.0 - y * 1.3));
        }
        gl_FragColor = vec4(mix(vec3(0.95, 0.24, 0.02), vec3(1.0, 0.86, 0.35), clamp(hot, 0.0, 1.0)), a * 0.95);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'flames'; mesh.U = U; return mesh;
}
export const floor = () => still(1, [[box(1.28, 0.035, 0.6, 0.82, -0.018, 0, 0.08), 0x4a2a18]], 'floor', { glow: 0.2 });
export function wall() {
  const g = new THREE.PlaneGeometry(1.14, 1.14).translate(0.89, 0.57, 0);
  const U = { uK: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 vP; uniform float uK;
      void main(){ vec3 c = vec3(0.016, 0.05, 0.065) * (1.0 + 0.3 * step(0.5, fract(vP.x * 11.0)));
        float d = length((vP - vec2(0.4, 0.14)) * vec2(1.0, 1.15));
        c += vec3(0.33, 0.1, 0.015) * exp(-d * d * 6.0) * uK;
        float a = smoothstep(0.32, 0.46, vP.x) * (1.0 - smoothstep(1.36, 1.46, vP.x)) * (1.0 - smoothstep(0.98, 1.14, vP.y));
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, m); mesh.name = 'wall'; mesh.renderOrder = -1; mesh.U = U; return mesh; }
