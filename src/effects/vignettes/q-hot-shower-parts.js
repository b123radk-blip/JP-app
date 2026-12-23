// Props of q-hot-shower: the tiled wall and stone floor, brass and chrome fittings, duck, towel, and the water and fog shaders.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, ball, pillow, lathe } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

export const HEAD = { x: 0.74, y: 0.93, z: 0.02, r: 0.19 };
export const floorY = (z) => 0.065 - z * 0.19;
const rnd = (i, k = 0) => { const s = Math.sin(i * 91.7 + k * 37.3) * 43758.5453; return s - Math.floor(s); };
const chrome = () => new THREE.MeshStandardMaterial({ color: 0xd9dfe4, metalness: 0.5, roughness: 0.18, emissive: 0x20262b });
const brass = () => new THREE.MeshStandardMaterial({ color: 0xd2a254, metalness: 0.55, roughness: 0.25, emissive: 0x2a1c08 });

export function bathroom(u) {
  const g = new THREE.Group(); g.name = 'bathroom';
  const tileA = [], tileB = [], W = 0.19, H = 0.095;
  for (let r = 0; r < 12; r++) for (let c = -1; c < 7; c++) {
    const x0 = Math.max(0.24, 0.24 + c * W + (r % 2) * W / 2), x1 = Math.min(1.42, 0.24 + (c + 1) * W + (r % 2) * W / 2);
    if (x1 - x0 < 0.03) continue;
    const t = rbox(x1 - x0 - 0.008, H - 0.008, 0.03, 0.008, 2); t.translate((x0 + x1) / 2, r * H + H / 2, -0.33);
    (rnd(r, c) < 0.6 ? tileA : tileB).push(t);
  }
  const glossy = (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, emissive: new THREE.Color(c).multiplyScalar(0.12) });
  g.add(solid(u, glossy(0x14573f), 'tiles', ...tileA), solid(u, glossy(0x186349), 'tiles-b', ...tileB));
  const grout = rbox(1.18, 1.14, 0.01, 0.003, 1); grout.translate(0.83, 0.57, -0.338);
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x9aa89c, roughness: 0.9 }), 'grout', grout));
  const cap = rbox(1.2, 0.03, 0.05, 0.012); cap.translate(0.83, 1.153, -0.325);
  g.add(solid(u, brass(), 'cap', cap));
  const floor = new THREE.Group(); floor.position.set(0.83 * u, floorY(0) * u, 0); floor.rotation.x = 0.188;
  const slabs = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const s = rbox(0.232, 0.05, 0.206, 0.008, 2); s.translate(-0.472 + i * 0.236, -0.025, -0.21 + j * 0.21); slabs.push(s); }
  floor.add(solid(u, mat.stone(u, 0x8b857b), 'floor', ...slabs));
  const bed = rbox(1.18, 0.02, 0.63, 0.004, 1); bed.translate(0, -0.045, 0);
  floor.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x55504a, roughness: 1 }), 'floor-bed', bed));
  const dx = HEAD.x - 0.83;
  floor.add(solid(u, chrome(), 'drain', G.torus(0.055, 0.009, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(dx, 0.004, 0.02),
    ...[-0.03, -0.01, 0.01, 0.03].map((x) => G.capsule(0.0035, 2 * Math.sqrt(0.0022 - x * x), dx + x, 0.003, 0.02, 0).applyMatrix4(new THREE.Matrix4().makeTranslation(-dx - x, -0.003, -0.02)).rotateX(Math.PI / 2).translate(dx + x, 0.003, 0.02))));
  floor.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x1b1a18 }), 'drain-hole', G.cyl(0.055, 0.055, 0.004, dx, 0, 0.02, 0, 0, 0, 32)));
  g.add(floor);
  // the riser pipe: out of the wall, up and bending over to the head
  const pipe = new THREE.Group(); pipe.name = 'pipe';
  const path = [[0.74, 0.62, -0.31], [0.74, 0.98, -0.29], [0.74, 1.09, -0.17], [0.74, 1.075, -0.03], [HEAD.x, HEAD.y + 0.05, HEAD.z]];
  pipe.add(solid(u, chrome(), 'riser', tube(path, 0.02), G.sphere(0.03, HEAD.x, HEAD.y + 0.05, HEAD.z),
    G.cyl(0.05, 0.05, 0.025, 0.74, 0.62, -0.305, Math.PI / 2, 0, 0, 32)));
  pipe.add(solid(u, brass(), 'collars', G.cyl(0.028, 0.028, 0.03, 0.74, 0.8, -0.3, 0, 0, 0, 24), G.cyl(0.028, 0.04, 0.035, HEAD.x, HEAD.y + 0.03, HEAD.z, 0, 0, 0, 24)));
  const r = HEAD.r;
  const disc = G.lathe([[0.001, 0.028], [0.05, 0.026], [r * 0.8, 0.012], [r, -0.002], [r, -0.016], [r - 0.012, -0.022], [0.001, -0.022]], HEAD.x, HEAD.y, HEAD.z);
  pipe.add(solid(u, chrome(), 'head', disc));
  pipe.add(solid(u, brass(), 'rim', G.torus(r - 0.002, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(HEAD.x, HEAD.y - 0.012, HEAD.z)));
  const nz = NOZZLES.map(([x, z]) => G.sphere(0.0075, HEAD.x + x, HEAD.y - 0.024, HEAD.z + z));
  pipe.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x3a4246, roughness: 0.6 }), 'nozzles', ...nz));
  g.add(pipe);
  // hand shower on its hook, hose down to the wall
  g.add(solid(u, chrome(), 'hand-shower', tube([[1.28, 0.66, -0.27], [1.265, 0.78, -0.25], [1.23, 0.85, -0.22]], 0.019),
    G.cyl(0.062, 0.028, 0.045, 1.215, 0.865, -0.205, 0.9, 0, 0.5, 32), G.cyl(0.022, 0.022, 0.07, 1.28, 0.74, -0.3, Math.PI / 2),
    tube([[1.28, 0.66, -0.27], [1.3, 0.46, -0.27], [1.25, 0.38, -0.29], [1.18, 0.47, -0.31], [1.14, 0.57, -0.31]], 0.011)));
  // soap, bottle and shelf
  g.add(solid(u, brass(), 'shelf-rail', tube([[0.9, 0.345, -0.31], [0.9, 0.345, 0], [1.33, 0.345, 0], [1.33, 0.345, -0.31]], 0.009)));
  const shelf = rbox(0.44, 0.022, 0.3, 0.008); shelf.translate(1.115, 0.325, -0.16);
  g.add(solid(u, mat.wood(u, 0x9a6a3c, { along: 'x' }), 'shelf', shelf));
  g.add(still(u, [[pillow(0.1, 0.045, 0.065, 0.7).translate(1.09, 0.362, -0.08), 0xe7b7a0],
    [lathe([[0.001, 0], [0.05, 0.004], [0.052, 0.14], [0.02, 0.17], [0.018, 0.19], [0.001, 0.19]]).translate(1.23, 0.336, -0.17), 0xb8672a],
    [G.cyl(0.024, 0.024, 0.03, 1.23, 0.54, -0.17), 0x2a2620], [G.cyl(0.0535, 0.0535, 0.06, 1.23, 0.405, -0.17, 0, 0, 0, 32), 0xf1e8d4]], 'toiletries', { glow: 0.12 }));
  // towel over a brass rail
  g.add(solid(u, brass(), 'towel-rail', G.cyl(0.011, 0.011, 0.26, 0.42, 0.7, -0.25, 0, 0, Math.PI / 2),
    ball(0.02, 0.29, 0.7, -0.25), ball(0.02, 0.55, 0.7, -0.25), G.cyl(0.009, 0.009, 0.08, 0.31, 0.7, -0.29, Math.PI / 2), G.cyl(0.009, 0.009, 0.08, 0.53, 0.7, -0.29, Math.PI / 2)));
  const folds = (h, y, z) => { const p = new THREE.BoxGeometry(0.18, h, 0.018, 36, 24, 1), a = p.attributes.position;
    for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + 0.008 * Math.sin(a.getX(i) * 75) * (0.5 - a.getY(i) / h)); p.computeVertexNormals(); return p.translate(0.42, y, z); };
  g.add(solid(u, mat.cloth(u, 0xf3efe6), 'towel', folds(0.33, 0.545, -0.235), folds(0.2, 0.61, -0.27), G.cyl(0.02, 0.02, 0.18, 0.42, 0.708, -0.25, 0, 0, Math.PI / 2),
    rbox(0.184, 0.018, 0.024, 0.006).translate(0.42, 0.43, -0.229)));
  return { g, pipe };
}

export const NOZZLES = [[6, 0.045, 0], [13, 0.095, 0.3], [20, 0.148, 0.1]].flatMap(([n, r, o]) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2 + o; return [Math.cos(a) * r, Math.sin(a) * r]; }));

export function lever(u) {
  const g = new THREE.Group(); g.name = 'mixer';
  g.add(solid(u, chrome(), 'plate', G.cyl(0.095, 0.1, 0.022, 0, 0, 0, Math.PI / 2, 0, 0, 40)));
  g.add(solid(u, brass(), 'plate-rim', G.torus(0.095, 0.007, Math.PI * 2, 0, 0, 0.012)));
  g.add(still(u, [[ball(0.017, -0.058, 0.043, 0.016, 1, 1, 0.5), 0xe0352b], [ball(0.017, 0.058, 0.043, 0.016, 1, 1, 0.5), 0x2b74e0]], 'dots', { glow: 0.5 }));
  const arm = new THREE.Group(); arm.position.z = 0.03 * u;
  arm.add(solid(u, chrome(), 'handle', G.cyl(0.033, 0.036, 0.045, 0, 0, 0, Math.PI / 2, 0, 0, 32), G.capsule(0.016, 0.1, 0, 0.07, 0.015, 0), G.sphere(0.022, 0, 0.128, 0.015)));
  g.add(arm);
  return { g, arm };
}

export function duck(u) {
  const Y = 0xffc81e, g = still(u, [
    [ball(0.062, 0, 0.05, 0, 1.15, 0.8, 0.9), Y], [G.sphere(0.028, 0.068, 0.072, 0, 1.3, 0.7, 0.8), Y],
    [ball(0.042, -0.035, 0.125, 0), Y], [ball(0.022, -0.075, 0.128, 0, 1.3, 0.42, 1), 0xf0701c],
    [ball(0.0085, -0.055, 0.146, 0.033), 0x15100c], [ball(0.0085, -0.055, 0.146, -0.033), 0x15100c],
    [ball(0.036, 0.015, 0.06, 0.048, 1.2, 0.6, 0.35), 0xf5b510]], 'duck', { glow: 0.22 });
  return g;
}

// falling water: one mesh of thin tubes; drops of light run down them
export function streams(u) {
  const pos = [], s = [], ph = [], idx = [], SEG = 8, R = 5;
  NOZZLES.forEach(([x, z], n) => {
    const x0 = HEAD.x + x, z0 = HEAD.z + z, x1 = HEAD.x + x * 1.3, z1 = HEAD.z + z * 1.25, y0 = HEAD.y - 0.026, y1 = floorY(z1), base = pos.length / 3;
    for (let j = 0; j <= SEG; j++) { const f = j / SEG, rad = 0.0048 - 0.0012 * f;
      for (let i = 0; i < R; i++) { const a = (i / R) * Math.PI * 2;
        pos.push((x0 + (x1 - x0) * Math.sqrt(f) + Math.cos(a) * rad) * u, (y0 + (y1 - y0) * f) * u, (z0 + (z1 - z0) * Math.sqrt(f) + Math.sin(a) * rad) * u); s.push(f); ph.push(rnd(n, 3)); } }
    for (let j = 0; j < SEG; j++) for (let i = 0; i < R; i++) { const a = base + j * R + i, b = base + j * R + (i + 1) % R; idx.push(a, a + R, b, b, a + R, b + R); }
  });
  const geo = new THREE.BufferGeometry(); geo.setIndex(idx);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aS', new THREE.Float32BufferAttribute(s, 1)); geo.setAttribute('aPh', new THREE.Float32BufferAttribute(ph, 1));
  const uni = { uT: { value: 0 }, uFront: { value: 0 }, uTail: { value: 0 }, uFull: { value: 0 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aS, aPh; varying float vS, vP; void main(){ vS = aS; vP = aPh; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uT, uFront, uTail, uFull; varying float vS, vP;
      void main(){ if (vS > uFront || vS < uTail) discard;
        float saw = fract(vS * 3.0 - uT * 4.0 + vP * 7.0);
        float a = mix(smoothstep(0.72, 0.85, saw) * step(0.45, vP), 0.38 + 0.57 * saw * saw, uFull);
        if (a < 0.02) discard;
        gl_FragColor = vec4(mix(vec3(0.62, 0.8, 0.9), vec3(0.97, 0.99, 1.0), saw), a); }` }));
  m.name = 'water'; m.frustumCulled = false; m.renderOrder = 3; m.userData.flies = true;
  return { mesh: m, uni };
}

// fog on glass and tiles, with drops that run down and leave clear lines
export function fogPane(u, w, h, strength, seed) {
  const uni = { uFog: { value: 0 }, uRun: { value: 0 }, uK: { value: strength }, uSeed: { value: seed }, uAsp: { value: w / h } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uFog, uRun, uK, uSeed, uAsp; varying vec2 vUv;
      float h(float n){ return fract(sin(n * 127.1) * 43758.5); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float n = i.x + i.y * 57.0;
        return mix(mix(h(n), h(n + 1.0), f.x), mix(h(n + 57.0), h(n + 58.0), f.x), f.y); }
      void main(){
        float fog = uFog * (0.55 + 0.45 * noise(vUv * vec2(5.0, 7.0) + uSeed)) * (1.15 - 0.45 * vUv.y);
        float bead = 0.0;
        for (int i = 0; i < 6; i++) { float n = float(i) + uSeed * 13.0;
          float x = 0.08 + 0.84 * (float(i) + 0.2 + 0.6 * h(n)) / 6.0 + 0.012 * sin(vUv.y * 22.0 + n);
          float t = max(uRun - 3.6 - 2.6 * h(n + 2.0), 0.0);
          float head = 0.93 - 0.2 * h(n + 5.0) - t * t * 0.05 - t * 0.09;
          float dx = (vUv.x - x) * uAsp, started = step(0.001, t);
          float trail = (1.0 - smoothstep(0.006, 0.012, abs(dx))) * step(head, vUv.y) * step(vUv.y, 0.93 - 0.2 * h(n + 5.0)) * started;
          fog *= 1.0 - 0.9 * trail;
          bead = max(bead, (1.0 - smoothstep(0.008, 0.016, length(vec2(dx, (vUv.y - head) * 0.75)))) * started); }
        vec2 g = vUv * vec2(30.0 * uAsp, 30.0); g.x += 1.7 * noise(vUv * 9.0); g.y += 1.7 * noise(vUv * 11.0 + 3.0); vec2 c = floor(g); float r = h(c.x + c.y * 31.0 + uSeed);
        float dew = step(0.86, r) * (1.0 - smoothstep(0.08, 0.2, length(fract(g) - 0.5))) * uFog;
        float a = clamp(fog * uK + dew * 0.35 + bead * 0.85 * uFog, 0.0, 0.85);
        gl_FragColor = vec4(mix(vec3(0.82, 0.88, 0.88), vec3(1.0), max(bead, dew)), a); }` }));
  m.renderOrder = 4;
  return { mesh: m, uni };
}

export function glassFrame(u, x0, x1, y1, z) {
  const g = new THREE.Group(); g.name = 'glass';
  g.add(solid(u, brass(), 'glass-frame', ...[x0, x1].map((x) => rbox(0.016, y1, 0.02, 0.006).translate(x, y1 / 2 + floorY(z), z)),
    rbox(x1 - x0, 0.016, 0.022, 0.006).translate((x0 + x1) / 2, y1 + floorY(z), z), rbox(x1 - x0, 0.025, 0.03, 0.008).translate((x0 + x1) / 2, floorY(z) + 0.008, z)));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * u, y1 * u), mat.glass(0xcfe8e4, 0.1));
  pane.position.set((x0 + x1) / 2 * u, (y1 / 2 + floorY(z)) * u, (z - 0.004) * u); g.add(pane);
  return g;
}

// warm steam: soft round puffs that rise, swell and thin out
export function billows(u, n) {
  const uni = { uT: { value: 0 }, uK: { value: 0 } };
  const geo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); geo.instanceCount = n;
  const a = [];
  for (let i = 0; i < n; i++) a.push(0.52 + 0.88 * ((i * 0.618) % 1), 0.02 + 0.24 * rnd(i, 5), (i / n * 5) % 1, rnd(i, 7));
  geo.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(a), 4));
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { ...uni, uU: { value: u } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; uniform float uT, uU; varying vec2 vQ; varying float vA, vS;
      void main(){ float p = fract(uT * 2.0 + aP.z), size = 0.16 + 0.24 * p;
        vec3 c = vec3(aP.x + 0.05 * sin(p * 5.0 + aP.w * 6.0), 0.08 + p * (0.55 + 0.35 * aP.w), aP.y);
        vQ = position.xy * 2.0; vS = aP.w * 9.0 + p * 2.0; vA = smoothstep(0.0, 0.22, p) * (1.0 - smoothstep(0.45, 1.0, p));
        gl_Position = projectionMatrix * modelViewMatrix * vec4((c + vec3(position.xy * size, 0.0)) * uU, 1.0); }`,
    fragmentShader: `uniform float uK; varying vec2 vQ; varying float vA, vS;
      void main(){ vec2 q = vQ + 0.22 * vec2(sin(vQ.y * 4.0 + vS * 3.0), sin(vQ.x * 5.0 + vS * 2.0));
        float a = pow(max(0.0, 1.0 - dot(q, q)), 1.6) * vA * uK * 0.32; gl_FragColor = vec4(1.0, 0.95, 0.88, a); }` }));
  m.name = 'steam'; m.frustumCulled = false; m.renderOrder = 5; m.userData.flies = true;
  return { mesh: m, uni: { uT: uni.uT, uK: uni.uK } };
}
