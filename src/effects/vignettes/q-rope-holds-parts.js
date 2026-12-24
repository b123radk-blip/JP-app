// Props of 安全 "safety": the red cliff with its overhang, the hazy valley, rope gear, the climber's body, flask, cup, bird.
// Built in unit space (u = 1); rock and valley use plan places (x from the word's edge, y up, z toward the viewer).
import * as THREE from 'three';
import { still, live, limb, ball, tube, lathe, frame } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';

const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g);
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// where the rock's left edge is at height y: undercut below, an overhanging roof at the top
export const edge = (y) => 0.79 - 0.17 * ss(0.95, 1.06, y) - 0.035 * ss(0.45, 0.65, y) * (1 - ss(0.75, 0.9, y)) + 0.04 * ss(0.3, 0.0, y) + 0.05 * (noise(y * 9, 3) - 0.5) + 0.02 * (noise(y * 31, 7) - 0.5);
export const face = (x, y) => -0.13 + 0.07 * (noise(x * 7, y * 5) - 0.5) + 0.03 * (noise(x * 19, y * 15) - 0.5) + 0.028 * ss(0.3, 0.7, noise(x * 2, y * 17)) + 0.09 * ss(0.94, 1.08, y);
export function cliff(u) {
  const NX = 56, NY = 110, pos = [], col = [], idx = [], c = new THREE.Color();
  const bands = [0x9a3c24, 0xb8502c, 0x8a3220, 0xc8683a, 0xa84428, 0x7a2c20];
  for (let j = 0; j <= NY; j++) {
    const y = -0.03 + j / NY * 1.22, xl = edge(y);
    for (let i = 0; i <= NX; i++) {
      const k = i / NX, x = xl + (1.44 - xl) * k * k * 0.6 + (1.44 - xl) * k * 0.4, round = 1 - Math.min(1, (x - xl) / 0.07), z = face(x, y) - 0.14 * round * round;
      pos.push(x, y, z);
      const t = y * 11 + noise(x * 4, y * 3) * 2.2 + x * 0.8, b = Math.floor(t) % 6;
      c.setHex(bands[b]).lerp(new THREE.Color(bands[(b + 1) % 6]), ss(0.6, 1, t % 1)).multiplyScalar(0.82 + 0.3 * noise(x * 40, y * 55) + 0.15 * (noise(x * 13, y * 3) - 0.5));
      col.push(c.r, c.g, c.b);
    }
    // the side that turns away
    pos.push(xl + 0.06, y, -0.44); c.setHex(0x3c1a18); col.push(c.r, c.g, c.b);
  }
  const W = NX + 2;
  for (let j = 0; j < NY; j++) {
    for (let i = 0; i < NX; i++) { const a = j * W + i; idx.push(a, a + 1, a + W, a + 1, a + W + 1, a + W); }
    const a = j * W, s = j * W + NX + 1; idx.push(s, a, s + W, a, a + W, s + W);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }));
  m.material.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * .16;'); };
  m.material.customProgramCacheKey = () => 'rope-cliff'; m.name = 'cliff'; return m;
}
// ridges, the valley floor and its silver river, far below and hazy; all one sheet that fades out to the left
export function valley(u) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  const quad = (pts, z, hexes) => { const n = pos.length / 3; pts.forEach(([x, y], i) => { pos.push(x, y, z); c.setHex(hexes[i]); col.push(c.r, c.g, c.b); }); idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3); };
  const ridge = (z, base, hi, wave, seed, top, low) => { for (let i = 0; i < 70; i++) { const X = (k) => 0.12 + k * 0.0125, Y = (k) => base + hi * noise(X(k) * wave, seed) + 0.025 * noise(X(k) * 23, seed + 4);
    quad([[X(i), Y(i)], [X(i + 1), Y(i + 1)], [X(i), 0], [X(i + 1), 0]], z, [top, top, low, low]); } };
  ridge(-0.42, 0.3, 0.2, 6, 1, 0x9a7a9c, 0xd8a890);
  ridge(-0.4, 0.22, 0.15, 8, 9, 0x76608a, 0xc89484);
  ridge(-0.38, 0.17, 0.08, 7, 5, 0x6a6a5a, 0xb08a60);
  // the river winds away, thinner the farther it is
  const P = [[0.5, -0.01], [0.33, 0.035], [0.52, 0.075], [0.4, 0.105], [0.55, 0.13], [0.47, 0.15], [0.56, 0.166]];
  const curve = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  for (let i = 0; i < 60; i++) { const a = curve.getPoint(i / 60), b = curve.getPoint((i + 1) / 60), w = (k) => 0.034 * (1 - k / 66);
    quad([[a.x - w(i), a.y], [a.x + w(i), a.y], [b.x - w(i + 1), b.y], [b.x + w(i + 1), b.y]], -0.37, [0xf4f0f4, 0xc8d4ec, 0xf4f0f4, 0xc8d4ec]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 color; varying vec3 c; varying vec2 p; void main(){ c = color; p = position.xy / ${u.toFixed(5)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 c; varying vec2 p; void main(){ gl_FragColor = vec4(c, smoothstep(.13, .36, p.x + .04 * sin(p.y * 40.)) * smoothstep(-.01, .05, p.y));\n#include <colorspace_fragment>\n}` }));
  m.name = 'valley'; m.renderOrder = -2; return m;
}
// a quickdraw: bolt, red webbing, a karabiner at the rope (origin), lying flat to the viewer
export function quickdraw(u, dx, dy, name) {
  const L = [[G.torus(0.017, 0.0045, Math.PI * 2).scale(0.8, 1.3, 1), 0xe8eef4], [tube([[0, 0.02, 0], [dx * 0.55, dy * 0.55 + 0.004, -0.02], [dx, dy, -0.05]], 0.0055), 0xb02030],
    [ball(0.012, dx, dy, -0.05), 0x9aa0a8], [tube([[dx, dy, -0.05], [dx, dy, -0.14]], 0.005), 0x6a6e76]];
  return still(u, L, name, { glow: 0.45, roughness: 0.25 });
}
export const flask = (u) => still(u, [[lathe([[0, -0.045], [0.022, -0.045], [0.025, -0.038], [0.025, 0.022], [0.016, 0.034], [0.016, 0.04], [0, 0.04]]), 0x2f6a58], [G.cyl(0.018, 0.018, 0.016, 0, 0.047, 0), 0xc8ccd4], [G.torus(0.0255, 0.003, Math.PI * 2).rotateX(Math.PI / 2).translate(0, -0.02, 0), 0xc8ccd4]], 'flask', { glow: 0.4, roughness: 0.35 });
export const cup = (u) => still(u, [[lathe([[0, -0.022], [0.019, -0.022], [0.026, 0.022], [0.022, 0.024], [0.018, 0.012], [0, 0.012]]), 0xf4efe4], [G.cyl(0.02, 0.02, 0.003, 0, 0.0135, 0), 0xb8651c], [G.torus(0.012, 0.0035, Math.PI * 2, 0.029, 0, 0), 0xf4efe4]], 'cup', { glow: 0.45 });
export function bird(u) {
  const g = new THREE.Group(), body = 0x34343e;
  g.add(still(u, [[ball(0.03, 0, 0.026, 0, 1.3, 1, 0.9), body], [ball(0.02, 0.036, 0.055, 0), body], [ball(0.022, 0.015, 0.018, 0.008, 1.2, 0.85, 0.9), 0xf0a060],
    [G.cyl(0.001, 0.008, 0.024, 0.063, 0.053, 0, 0, 0, -Math.PI / 2, 10), 0xf0b030], [ball(0.0045, 0.046, 0.06, 0.017), 0xf4f4f0], [rbox(0.045, 0.008, 0.022, 0.003, 1).rotateZ(-0.35).translate(-0.05, 0.035, 0), body]], 'bird-body', { glow: 0.3 }));
  const wings = [1, -1].map((s) => { const w = still(u, [[ball(0.026, -0.008, 0, s * 0.022, 1.2, 0.2, 1.3), 0x50505e]], 'wing', { glow: 0.3 }); w.position.set(0, 0.036 * u, s * 0.012 * u); g.add(w); return { w, s }; });
  g.userData.flap = (a) => wings.forEach(({ w, s }) => { w.rotation.x = -s * a; }); return g;
}
// the climber below the neck: pose(P) with P = { hands: [L, R], feet: [L, R], poles: [L, R] } in her own frame (hips at 0)
export function body(u) {
  const g = new THREE.Group(), shirt = 0x1f8a8a, pants = 0x2c3050, skin = 0xf2c4a0, orange = 0xff7a10;
  const torso = [[lathe([[0, 0.262], [0.03, 0.258], [0.082, 0.232], [0.097, 0.18], [0.082, 0.1], [0.074, 0.04], [0.078, 0.025]]).scale(1, 1, 0.76), shirt], [lathe([[0.079, 0.035], [0.084, 0], [0.07, -0.038], [0, -0.052]]).scale(1, 1, 0.8), pants],
    [G.cyl(0.028, 0.03, 0.05, 0, 0.268, 0), skin], [G.torus(0.082, 0.014, Math.PI * 2).rotateX(Math.PI / 2).scale(1, 1.2, 0.8).translate(0, 0.03, 0), orange],
    [tube([[-0.035, 0.03, 0.066], [0, 0.012, 0.085], [0.035, 0.03, 0.066]], 0.008), orange], [G.torus(0.015, 0.0045, Math.PI * 2, 0, 0.03, 0.09), 0xe8eef4],
    [lathe([[0, -0.035], [0.028, -0.028], [0.034, 0.02], [0.03, 0.022]]).translate(0.02, 0.0, -0.092), 0xe8e0d0], [G.torus(0.032, 0.006, Math.PI * 2).rotateX(Math.PI / 2).translate(0.02, 0.022, -0.092), 0x303238]];
  g.add(still(u, torso, 'climber-torso', { glow: 0.34 }));
  const mesh = live(u, 'climber-limbs', { glow: 0.34 }), P = { hands: [null, null], feet: [null, null], poles: [null, null] };
  const sides = [1, -1].map((s) => ({ s, arm: limb(mesh, [{ from: 0, to: 0.56, color: shirt, r0: 0.037, r1: 0.031 }, { from: 0.52, to: 1, color: skin, r0: 0.028, r1: 0.022 }]), hand: mesh.piece(ball(0.031, 0, 0, 0, 0.85, 1.05, 0.95, 18), skin),
    leg: limb(mesh, [{ from: 0, to: 1, color: pants, r0: 0.046, r1: 0.031 }, { from: 0.1, to: 0.2, color: orange, r0: 0.053, r1: 0.05 }]), shoe: mesh.piece(ball(0.036, 0, -0.006, 0.02, 0.95, 0.72, 1.6, 18), 0xd8382c) }));
  g.add(mesh.build());
  const V = (x, y, z) => new THREE.Vector3(x, y, z), m = new THREE.Matrix4();
  const bone = (S, T, a, b, pole) => { const d = T.clone().sub(S), len = Math.min(Math.max(d.length(), Math.abs(a - b) + 0.004), (a + b) * 0.999); d.normalize();
    const x = (a * a - b * b + len * len) / (2 * len), r = Math.sqrt(Math.max(0, a * a - x * x)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return { mid: S.clone().addScaledVector(d, x).addScaledVector(p, r), end: S.clone().addScaledVector(d, len) }; };
  const write = () => sides.forEach((q, i) => {
    if (!P.hands[i]) return;
    const S = V(q.s * 0.088, 0.208, 0), a = bone(S, P.hands[i], 0.12, 0.12, V(q.s * 0.9, -0.55, -0.4)); q.arm.put(S, a.mid, a.end); q.hand.put(frame(a.end, a.end.clone().sub(a.mid), V(0, 0, 1), m));
    const H = V(q.s * 0.048, -0.005, 0), l = bone(H, P.feet[i], 0.15, 0.15, P.poles[i]); q.leg.put(H, l.mid, l.end); q.shoe.put(frame(l.end, V(0, 1, 0), V(q.s * 0.14, 0, 1), m));
  });
  mesh.writer(write);
  g.userData.pose = (next) => { Object.assign(P, next); mesh.touch(); }; return g;
}
export function helmet(u, R) {
  return still(u, [[lathe([[R * 1.16, R * 0.3], [R * 1.14, R * 0.62], [R * 0.9, R * 1.05], [R * 0.48, R * 1.25], [0, R * 1.3]]), 0xf6f6f2], [G.torus(R * 1.15, R * 0.07, Math.PI * 2).rotateX(Math.PI / 2).translate(0, R * 0.32, 0), 0xb8bcc4],
    [rbox(R * 0.2, R * 0.1, R * 1.5, R * 0.05, 1).translate(0, R * 1.29, -R * 0.05), 0xff7a10]], 'helmet', { glow: 0.4, roughness: 0.3 });
}
// a thick rope along a bent line: set(points) rewrites it (few vertices)
export function rope(u, segs, r = 0.014) {
  const sides = 8, g = new THREE.CylinderGeometry(1, 1, 1, sides, segs, true), col = [];
  for (let i = 0; i < g.attributes.position.count; i++) { const j = i % (sides + 1), k = Math.floor(i / (sides + 1)); const dark = (j + k) % 4 === 0; col.push(1, dark ? 0.46 : 0.73, dark ? 0.0 : 0.008); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x9a6a00, emissiveIntensity: 0.55 }));
  m.name = 'rope'; m.frustumCulled = false; m.userData.flies = true;
  const t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  m.set = (at) => {                                     // at(s) -> Vector3 in unit space, s = 0..1
    const p = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i <= segs; i++) { const s = 1 - i / segs, o = at(s); t.copy(at(Math.min(1, s + 0.01))).sub(at(Math.max(0, s - 0.01))).normalize(); n.crossVectors(t, Z).normalize(); b.crossVectors(t, n);
      for (let j = 0; j <= sides; j++) { const k = i * (sides + 1) + j, a = j / sides * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
        const nx = n.x * c + b.x * sn, ny = n.y * c + b.y * sn, nz = n.z * c + b.z * sn; p.setXYZ(k, (o.x + nx * r) * u, (o.y + ny * r) * u, (o.z + nz * r) * u); N.setXYZ(k, nx, ny, nz); } }
    p.needsUpdate = N.needsUpdate = true; g.boundingBox = null; g.boundingSphere = null;
  };
  return m;
}
