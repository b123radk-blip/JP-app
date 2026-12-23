// Props of q-cold-busstop: coat and scarf, the shelter with its frosting glass and icicles, bench, sign, ice, cup, soft billows.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, ring, tube, lathe, sheet } from './toy-people-kit.js';

const RED = 0xc8362c, STEEL = 0x56667a, STEEL2 = 0x8796a8;

// coat and scarf are children of the man's torso (origin at the hips)
export function coat(u) {
  const body = lathe([[0.108, -0.125], [0.124, -0.118], [0.112, -0.03], [0.099, 0.06], [0.111, 0.15], [0.108, 0.2], [0.084, 0.24], [0.045, 0.262]], 0.86);
  const list = [[body, 0x222e44], [ring(0.116, 0.008, 0, -0.118, 0, 0.86), 0x1a2436], [tube([[0.012, -0.115, 0.104], [0.012, 0, 0.09], [0.012, 0.15, 0.1], [0.012, 0.22, 0.086]], 0.0045), 0x141c2c]];
  for (const [y, z] of [[-0.04, 0.094], [0.03, 0.088], [0.1, 0.096]]) list.push([ball(0.011, 0.034, y, z, 1, 1, 0.6), 0x8a94a8]);
  for (const s of [-1, 1]) list.push([tube([[s * 0.075, -0.02, 0.066], [s * 0.045, -0.035, 0.088]], 0.006), 0x141c2c]);
  return still(u, list, 'coat');
}
export function scarf(u) {
  const wrap = still(u, [[ring(0.07, 0.03, 0, 0, 0, 0.95), RED], [ring(0.066, 0.024, 0, 0.026, 0, 0.95), 0xd8463a], [ring(0.096, 0.004, 0, 0.002, 0, 0.95), 0x8e221c]], 'scarf');
  const tail = [[pillow(0.062, 0.17, 0.026, 0.3).translate(0.048, -0.082, 0), RED]];
  for (let i = 0; i < 5; i++) tail.push([G.capsule(0.0045, 0.028, 0.025 + i * 0.0115, -0.18, 0), RED]);
  tail.push([pillow(0.064, 0.012, 0.029, 0.3).translate(0.048, -0.135, 0), 0x8e221c]);
  return { wrap, tail: still(u, tail, 'scarf-tail') };
}

export function shelter(u) {
  const L = [];
  for (const x of [0.4, 1.38]) L.push([G.cyl(0.018, 0.018, 1.08, x, 0.54, -0.3), STEEL], [G.cyl(0.03, 0.034, 0.025, x, 0.012, -0.3), STEEL]);
  for (const y of [0.1, 1.0]) L.push([G.cyl(0.011, 0.011, 0.98, 0.89, y, -0.3, 0, 0, Math.PI / 2), STEEL]);
  L.push([pillow(1.08, 0.05, 0.36, 0.15).translate(0.89, 1.095, -0.17), STEEL], [pillow(1.09, 0.016, 0.02, 0.3).translate(0.89, 1.072, 0.005), STEEL2]);
  L.push([pillow(1.04, 0.022, 0.32, 0.4).translate(0.89, 1.125, -0.18), 0xe6eef8]);           // frost on the roof
  return still(u, L, 'shelter', { roughness: 0.45 });
}
// the glass back wall: dim blue, with rime creeping in from the frame and feathery fronds; uG 0..1 = how far the frost has grown
export function glass(u) {
  const W = 0.95, H = 0.89, uG = { value: 1 };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uG }, vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `
    varying vec2 p; uniform float uG;
    float h(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 4758.5453); }
    float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    float fern(vec2 q, vec2 o, float a, float len, float bend){
      vec2 d = q - o; float c = cos(a), s = sin(a); float x = d.x*c + d.y*s, y = -d.x*s + d.y*c;
      float L = len * uG; if (x < -0.01 || x > L) return 0.0;
      y -= bend * x * x / len; float k = x / L;
      float spine = smoothstep(0.009*(1.0-k)+0.002, 0.0, abs(y));
      float w = len * 0.3 * (1.0 - k) * smoothstep(0.0, 0.15, k + 0.08);
      float t = fract((x - abs(y) * 0.8) / 0.034);
      float barb = smoothstep(0.34, 0.1, abs(t - 0.5)) * smoothstep(w, w * 0.45, abs(y));
      return max(spine, barb * 0.85);
    }
    void main(){
      vec2 q = p * vec2(${W}, ${H});
      float e = min(min(q.x, ${W} - q.x), min(q.y, ${H} - q.y));
      float no = n(q * 22.0) * 0.6 + n(q * 70.0) * 0.4;
      float rime = smoothstep(0.02 + 0.13 * uG, 0.0, e - (no - 0.5) * 0.09);
      float f = 0.0;
      ${[[0, 0, 0.8, 0.42, 0.12], [0, 0.02, 0.15, 0.3, 0.1], [0, 0.34, 0.2, 0.26, -0.12], [0, 0.62, -0.35, 0.3, 0.1], [0, H, -0.85, 0.34, -0.1],
        [0.3, H, -1.5, 0.22, 0.14], [W, H, -2.35, 0.44, 0.12], [W, 0.6, 2.9, 0.34, -0.14], [W, 0.34, 3.4, 0.26, 0.1], [W, 0, 2.3, 0.45, -0.12], [W, 0, 1.75, 0.34, 0.1], [0.66, 0, 1.75, 0.24, -0.14], [0.3, 0, 1.3, 0.2, 0.1], [0.72, H, -1.8, 0.24, -0.1]]
        .map(([x, y, a, l, b]) => `f = max(f, fern(q, vec2(${x.toFixed(3)}, ${y.toFixed(3)}), ${a.toFixed(3)}, ${l.toFixed(3)}, ${b.toFixed(3)}));`).join('\n      ')}
      float ice = clamp(max(f, rime * (0.55 + 0.45 * no)), 0.0, 1.0);
      vec3 pane = mix(vec3(0.16, 0.24, 0.36), vec3(0.34, 0.45, 0.6), p.y * 0.6 + 0.3 * smoothstep(0.08, 0.0, abs(q.x - q.y * 0.5 - 0.32)));
      gl_FragColor = vec4(mix(pane, vec3(0.88, 0.94, 1.0), ice), mix(0.72, 0.97, ice));
    }` });
  const g = new THREE.Mesh(new THREE.PlaneGeometry(W * u, H * u), m); g.name = 'glass';
  g.position.set(0.89 * u, 0.55 * u, -0.3 * u);
  return { mesh: g, grow(k) { uG.value = k; } };
}
// icicles hang from y = 0 of the mesh; scale.y lengthens them
export function icicles(u) {
  const list = [], len = [0.09, 0.05, 0.13, 0.065, 0.04, 0.1, 0.055, 0.035, 0.08, 0.045, 0.12, 0.06, 0.095, 0.04, 0.11, 0.07, 0.05, 0.085, 0.12, 0.06];
  len.forEach((l, i) => list.push([lathe([[0.001, -l], [0.004, -l * 0.9], [0.008, -l * 0.6], [0.011, -l * 0.3], [0.012, -l * 0.18], [0.017, 0]], 1, 12).translate(0.39 + i * 0.053 + 0.012 * Math.sin(i * 7), 0, 0), 0xcfe6ff]));
  const m = still(u, list, 'icicles', { glow: 0.55, roughness: 0.15 });
  m.material.transparent = true; m.material.opacity = 0.9;
  return m;
}
export function bench(u) {
  const L = [];
  for (const z of [-0.2, -0.145, -0.09]) L.push([pillow(0.5, 0.022, 0.046, 0.2).translate(1.11, 0.215, z), 0x6d665e]);
  for (const y of [0.3, 0.36]) L.push([pillow(0.5, 0.045, 0.018, 0.2).translate(1.11, y, -0.245), 0x6d665e]);
  for (const x of [0.9, 1.32]) L.push([tube([[x, 0, -0.07], [x, 0.2, -0.08], [x, 0.205, -0.21], [x, 0, -0.23]], 0.012), STEEL], [tube([[x, 0.2, -0.225], [x, 0.39, -0.26]], 0.011), STEEL]);
  return still(u, L, 'bench', { roughness: 0.55 });
}
export function sign(u) {
  const x = 0.235, z = -0.2, L = [[G.cyl(0.012, 0.012, 0.86, x, 0.43, z), STEEL2], [G.cyl(0.055, 0.065, 0.03, x, 0.015, z), 0x3a4250]];
  L.push([G.cyl(0.105, 0.105, 0.026, x, 0.95, z, Math.PI / 2, 0, 0, 40), 0xdde4ec], [G.torus(0.096, 0.016, Math.PI * 2, x, 0.95, z + 0.012), 0x2f5f94]);
  L.push([G.torus(0.05, 0.006, Math.PI * 2, x, 0.95, z + 0.015), 0xaab6c4], [pillow(0.11, 0.16, 0.022, 0.25).translate(x, 0.6, z + 0.008), 0xaab6c4]);
  return still(u, L, 'sign');
}
export function ground(u) {
  const L = [[pillow(1.28, 0.045, 0.74, 0.22).translate(0.79, -0.0225, -0.02), 0x46505e]];
  const patch = [[0.24, -0.02, 0.09, 0.05], [0.55, -0.16, 0.14, 0.07], [0.88, 0.2, 0.15, 0.09], [1.24, 0.12, 0.13, 0.1], [0.72, 0.3, 0.1, 0.035], [1.1, -0.04, 0.09, 0.05]];
  for (const [x, z, a, b] of patch) L.push([sheet(3, 36, (s, t) => { const th = t * Math.PI * 2, k = s * (1 + 0.18 * Math.sin(th * 3 + x * 9) + 0.1 * Math.sin(th * 7)); return [x + Math.cos(th) * a * k, 0.0015 + 0.006 * (1 - s * s), z - Math.sin(th) * b * k]; }), 0xb9c9dc]);
  for (let i = 0; i < 46; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 47.3) * 9631.2; L.push([ball(0.006 + 0.006 * ((i % 5) / 5), 0.19 + 1.2 * (a - Math.floor(a)), 0.002, -0.33 + 0.64 * (b - Math.floor(b)), 1, 0.6, 1), i % 3 ? 0x7d8a9c : 0xdbe8f6]); }
  for (let i = 0; i < 38; i++) L.push([ball(0.017, 0.19 + i * 0.0325, -0.002 - 0.004 * (i % 3), 0.345 + 0.006 * Math.sin(i * 5), 1.3, 0.45 + 0.35 * Math.abs(Math.sin(i * 3.7)), 0.8), 0xd3e2f4]);
  return still(u, L, 'ground', { glow: 0.2 });
}
// the frozen puddle: glossy, pale, with white cracks
export function puddle(u) {
  const rim = (th) => 1 + 0.14 * Math.sin(th * 3 + 1) + 0.07 * Math.sin(th * 5);
  const L = [[sheet(4, 48, (s, t) => { const th = t * Math.PI * 2, k = s * rim(th); return [0.37 + Math.cos(th) * 0.19 * k, 0.006 + 0.003 * (1 - s), 0.22 - Math.sin(th) * 0.1 * k]; }), 0x7fa8d0]];
  const crack = (pts) => L.push([tube(pts.map(([x, z]) => [x, 0.0095, z]), 0.0025, 20), 0xf4faff]);
  crack([[0.24, 0.2], [0.33, 0.235], [0.37, 0.215], [0.47, 0.25]]); crack([[0.37, 0.215], [0.41, 0.17], [0.5, 0.16]]); crack([[0.33, 0.235], [0.31, 0.29]]);
  crack([[0.28, 0.17], [0.35, 0.15], [0.38, 0.14]]);
  L.push([sheet(1, 48, (s, t) => { const th = t * Math.PI * 2, k = rim(th) * (0.98 + 0.1 * s); return [0.37 + Math.cos(th) * 0.19 * k, 0.008 - 0.004 * s, 0.22 - Math.sin(th) * 0.1 * k]; }), 0xeaf4ff]);
  for (const [g] of L) g.translate(0, -0.004, -0.33).rotateX(0.3).translate(0, 0.004, 0.33);
  return still(u, L, 'puddle', { glow: 0.42, roughness: 0.08 });
}
export function cup(u) {
  const L = [[lathe([[0.001, 0], [0.031, 0.002], [0.043, 0.115], [0.047, 0.119], [0.043, 0.124], [0.039, 0.116], [0.001, 0.108]]), 0xe4e8ee], [lathe([[0.0355, 0.032], [0.038, 0.034], [0.0425, 0.08], [0.0405, 0.082]]), 0x7a7268], [G.cyl(0.039, 0.039, 0.004, 0, 0.11, 0), 0x2e1c12]];
  return still(u, L, 'cup');
}
// a soft white billow on one plane, broken up by noise so it has no edge. set(amount, age): kind 0 = a puff of breath, 1 = rising steam
export function billow(u, w, h, kind, seed) {
  const uni = { uA: { value: 0 }, uT: { value: 0 } };
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: uni, vertexShader: 'varying vec2 p; void main(){ p = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `
    varying vec2 p; uniform float uA, uT;
    float h(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 4758.5453); }
    float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
    void main(){
      float a;
      ${kind === 0 ? `vec2 q = p * 2.6 + ${seed.toFixed(1)}; float no = n(q + uT) * 0.65 + n(q * 2.3 - uT * 1.7) * 0.35;
      float r = length(p) + (no - 0.5) * 0.9; a = smoothstep(0.95, 0.15, r) * (0.55 + 0.75 * no);`
    : `float y = p.y * 0.5 + 0.5; float x = p.x + 0.32 * sin(y * 7.0 - uT * 4.0) * y; float no = n(vec2(p.x * 3.0, y * 5.0 - uT * 5.0));
      a = smoothstep(0.2 + 0.55 * y, 0.0, abs(x)) * smoothstep(0.0, 0.14, y) * smoothstep(1.0, 0.35, y) * (0.35 + 1.0 * no);`}
      a *= smoothstep(1.0, 0.75, max(abs(p.x), abs(p.y)));
      gl_FragColor = vec4(0.94, 0.97, 1.0, clamp(a * uA, 0.0, 1.0));
    }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), m); mesh.name = kind ? 'steam' : 'breath'; mesh.renderOrder = 3;
  mesh.userData.flies = true;
  return { mesh, set(a, age) { uni.uA.value = a; uni.uT.value = age; mesh.visible = a > 0.01; } };
}
