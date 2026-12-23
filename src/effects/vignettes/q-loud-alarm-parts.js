// Props of うるさい: the brass twin-bell alarm clock and its hammer, what stands round it on the bedside table, the bed with
// its pillow (one corner can be dragged) and the waves of the noise. All lengths in u.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';

const V2 = (pts) => pts.map((p) => new THREE.Vector2(...p));
const lathe = (pts, n = 40) => new THREE.LatheGeometry(V2(pts), n);
export const CY = 0.215, R = 0.165;   // the clock's middle above its feet, and its radius

export function clock(u) {
  const g = new THREE.Group(); g.name = 'clock';
  const brass = new THREE.MeshStandardMaterial({ color: 0xd9a640, roughness: 0.28, metalness: 0.55, emissive: 0x4a3206 });
  const drum = lathe([[0, -0.07], [R - 0.03, -0.07], [R - 0.005, -0.055], [R, -0.02], [R, 0.04], [R - 0.004, 0.058], [R - 0.022, 0.066], [R - 0.028, 0.055], [0, 0.055]], 64).rotateX(Math.PI / 2).translate(0, CY, 0);
  const legs = [-1, 1].flatMap((s) => [G.capsule(0.016, 0.075, s * 0.112, 0.062, 0.01, s * 0.55), G.sphere(0.022, s * 0.14, 0.022, 0.01)]);
  const bells = [-1, 1].flatMap((s) => {
    const at = (geo, d) => geo.translate(0, d, 0).rotateZ(-s * 0.68).translate(0, CY, 0);
    return [at(lathe([[0.092, 0], [0.09, 0.012], [0.078, 0.014], [0.074, 0.045], [0.056, 0.07], [0.03, 0.084], [0, 0.088]], 40), R + 0.035),
      at(lathe([[0.08, 0.004], [0.094, 0], [0.095, 0.008], [0.082, 0.012]], 40), R + 0.035), at(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 12), R + 0.015), at(new THREE.SphereGeometry(0.014, 16, 10), R + 0.128)];
  });
  const handle = new THREE.TorusGeometry(0.145, 0.0095, 10, 40, 1.5).rotateZ(Math.PI / 2 - 0.75).translate(0, CY + 0.17, -0.035);
  g.add(solid(u, brass, 'clock-brass', drum, ...legs, ...bells, handle));
  const dial = [[new THREE.CircleGeometry(R - 0.026, 64).translate(0, CY, 0.0565), 0xf6ecd0]];
  for (let i = 0; i < 60; i++) { const big = i % 5 === 0, a = i / 60 * Math.PI * 2, r = R - (big ? 0.047 : 0.038);
    dial.push([rbox(big ? (i % 15 ? 0.008 : 0.013) : 0.0024, big ? 0.026 : 0.008, 0.002, 0.0008).translate(0, r, 0).rotateZ(-a).translate(0, CY, 0.058), 0x2a2420]); }
  const hand = (w, len, a, z, c) => dial.push([rbox(w, len, 0.004, 0.0015).translate(0, len / 2 - 0.014, 0).rotateZ(a).translate(0, CY, z), c]);
  hand(0.015, 0.075, 2.62, 0.061, 0x1c1816); hand(0.009, 0.118, 0.02, 0.065, 0x1c1816); hand(0.005, 0.085, -3.68, 0.069, 0xb4301c);
  dial.push([G.sphere(0.012, 0, CY, 0.07), 0x8a6a20]);
  g.add(still(u, dial, 'clock-face', { glow: 0.32, roughness: 0.5 }));
  g.add(solid(u, mat.glass(0xffffff, 0.07), 'clock-glass', new THREE.SphereGeometry(0.4, 40, 10, 0, Math.PI * 2, 0, 0.355).rotateX(Math.PI / 2).translate(0, CY, 0.067 - 0.375)));
  // the hammer swings between the bells; two faint copies make its blur
  const hammer = [0, 1, 2].map((i) => {
    const m = i ? new THREE.MeshStandardMaterial({ color: 0xc8b890, metalness: 0.4, roughness: 0.3, transparent: true, opacity: 0.34, depthWrite: false }) : new THREE.MeshStandardMaterial({ color: 0x8d8478, metalness: 0.55, roughness: 0.3, emissive: 0x2a241c });
    const h = solid(u, m, 'hammer', new THREE.CylinderGeometry(0.007, 0.007, 0.095, 10).translate(0, 0.048, 0), new THREE.SphereGeometry(0.027, 18, 12).scale(1.2, 1, 1).translate(0, 0.104, 0));
    h.position.set(0, (CY + R - 0.012) * u, 0); g.add(h); return h;
  });
  return { group: g, hammer };
}
export function glass(u) {
  const g = new THREE.Group(); g.name = 'glass';
  const uni = { uAmp: { value: 0 }, uT: { value: 0 } };
  g.add(solid(u, mat.glass(0xaadcf0, 0.3), 'water', new THREE.CylinderGeometry(0.063, 0.057, 0.125, 32, 1, true).translate(0, 0.072, 0)));
  const top = new THREE.RingGeometry(0.0008, 0.063, 40, 14).rotateX(-Math.PI / 2).scale(u, u, u);
  const m = new THREE.MeshBasicMaterial({ color: 0x9fd0ea, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uU: { value: u } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uAmp, uT, uU; varying float vW;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float r = length(position.xz) / uU; vW = sin(r * 330.0 - uT) * uAmp; transformed.y += vW * 0.012 * uU + uAmp * 0.018 * uU * exp(-r * r * 2500.0) * abs(sin(uT * 0.5));`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vW;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 + vW * 0.75;');
  };
  const water = new THREE.Mesh(top, m); water.name = 'water-top'; water.position.y = 0.135 * u; g.add(water);
  g.add(solid(u, mat.glass(0xe4f2fa, 0.2), 'tumbler', lathe([[0, 0.004], [0.062, 0.004], [0.066, 0.012], [0.075, 0.19]]), new THREE.TorusGeometry(0.075, 0.0035, 8, 40).rotateX(Math.PI / 2).translate(0, 0.19, 0), new THREE.TorusGeometry(0.064, 0.005, 8, 40).rotateX(Math.PI / 2).translate(0, 0.008, 0)));
  return { group: g, uni, drops: [0, 1, 2].map(() => { const d = solid(u, mat.glass(0xbfe6fa, 0.9), 'drop', new THREE.SphereGeometry(0.009, 10, 8)); g.add(d); return d; }) };
}
export function specs(u) {
  const list = [];
  for (const s of [-1, 1]) list.push([new THREE.TorusGeometry(0.042, 0.0065, 10, 32).scale(1.1, 0.85, 1).translate(s * 0.054, 0.042, 0), 0x241c1c],
    [G.tube([[s * 0.1, 0.055, 0], [s * 0.108, 0.055, -0.03], [s * 0.104, 0.03, -0.1], [s * 0.09, 0.008, -0.125]], 0.005), 0x241c1c]);
  list.push([new THREE.TorusGeometry(0.013, 0.005, 8, 16, Math.PI).translate(0, 0.052, 0), 0x241c1c]);
  return still(u, list, 'spectacles', { glow: 0.25, roughness: 0.3 });
}
export const coin = (u) => solid(u, new THREE.MeshStandardMaterial({ color: 0xd8b25a, metalness: 0.55, roughness: 0.3, emissive: 0x3a2a08 }), 'coin',
  new THREE.CylinderGeometry(0.035, 0.035, 0.01, 28), new THREE.TorusGeometry(0.028, 0.003, 8, 28).rotateX(Math.PI / 2).translate(0, 0.006, 0));
export function book(u) {
  const g = new THREE.Group(); g.name = 'book';
  g.add(still(u, [[rbox(0.22, 0.008, 0.16, 0.003).translate(0, 0.004, 0), 0x7a2a2a], [rbox(0.208, 0.038, 0.15, 0.004).translate(-0.002, 0.027, 0), 0xeee4cc], [rbox(0.016, 0.052, 0.162, 0.006).translate(0.11, 0.026, 0), 0x7a2a2a]], 'book-body'));
  const cover = new THREE.Group(); cover.name = 'cover'; cover.position.set(0.11 * u, 0.049 * u, 0);
  cover.add(still(u, [[rbox(0.22, 0.008, 0.16, 0.003).translate(-0.11, 0, 0), 0x8c3030], [rbox(0.11, 0.003, 0.05, 0.001).translate(-0.12, 0.005, 0), 0xd8b25a]], 'book-cover'));
  g.add(cover); return { group: g, cover };
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[lathe([[0, 0], [0.075, 0], [0.072, 0.018], [0.03, 0.035], [0.042, 0.1], [0.012, 0.16], [0.01, 0.3], [0, 0.3]]), 0x5a7a80]], 'lamp-foot', { glow: 0.2, roughness: 0.35 }));
  const shade = new THREE.Group(); shade.name = 'shade'; shade.position.y = 0.3 * u;
  const sh = still(u, [[lathe([[0.125, -0.04], [0.11, 0.015], [0.085, 0.09], [0.07, 0.13]], 40), 0xe6d6b4], [new THREE.TorusGeometry(0.125, 0.005, 8, 40).rotateX(Math.PI / 2).translate(0, -0.04, 0), 0xa8865a], [new THREE.TorusGeometry(0.07, 0.005, 8, 40).rotateX(Math.PI / 2).translate(0, 0.13, 0), 0xa8865a]], 'lamp-shade', { glow: 0.2 });
  sh.material.side = THREE.DoubleSide; shade.add(sh); g.add(shade); return { group: g, shade };
}
// the pillow, built round its own middle; uPull drags the corner at CORNER (the rest follows less and less)
export const CORNER = new THREE.Vector3(-0.22, 0.04, 0.12);
export function pillowMesh(u) {
  const geo = pillow(0.52, 0.2, 0.32, 0.62), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), dent = Math.sin(x * 17 + z * 9) * Math.sin(z * 16 - x * 7); p.setY(i, y * (1 + 0.2 * dent) - 0.028 * Math.exp(-(x * x + z * z) * 80)); }
  geo.computeVertexNormals(); geo.scale(u, u, u);
  const uni = { uPull: { value: new THREE.Vector3() } };
  const m = new THREE.MeshStandardMaterial({ color: 0xe6e8ee, roughness: 0.92, emissive: 0x30343e });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uC: { value: CORNER.clone().multiplyScalar(u) }, uR: { value: 0.46 * u }, uU: { value: u } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 uPull, uC; uniform float uR, uU;').replace('#include <begin_vertex>', `#include <begin_vertex>
      float w = 1.0 - smoothstep(0.02 * uU, uR, distance(position, uC)); transformed += uPull * w * w; transformed.y += sin(3.14159 * w) * length(uPull) * 0.18;`);
  };
  m.onBeforeCompile = ((base) => (s) => { base(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.3 * step(abs(fract(vP.x * 26.0) - 0.5), 0.07);');
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position / uU;'); })(m.onBeforeCompile);
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'pillow'; mesh.frustumCulled = false; return { mesh, uni };
}
export function bed(u) {
  const g = new THREE.Group(); g.name = 'bed';
  g.add(still(u, [[rbox(0.64, 0.12, 0.26, 0.04).translate(0, 0.22, 0), 0xcfd4de], [pillow(0.66, 0.06, 0.28, 0.3).translate(0, 0.17, 0.005), 0x4a5e80], [rbox(0.64, 0.1, 0.24, 0.015).translate(0, 0.11, 0), 0x5a3e2c], [rbox(0.045, 0.56, 0.27, 0.02).translate(0.33, 0.28, 0), 0x5a3e2c]], 'bed-frame', { glow: 0.2 }));
  return g;
}
// three arcs of trembling air on each side of the clock: thin, soft, widening; set(i, radius, strength) for i 0..5
export function waves(u) {
  const pos = [], ids = [], N = 48;
  for (let k = 0; k < 6; k++) {
    const mid = k < 3 ? Math.PI - 0.08 : 0.08;
    const at = (j, e) => { const t = j / N; pos.push(mid + (t - 0.5) * 1.7, e, 0); ids.push(k); };
    for (let j = 0; j < N; j++) { at(j, -1); at(j + 1, -1); at(j + 1, 1); at(j, -1); at(j + 1, 1); at(j, 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('arc', new THREE.Float32BufferAttribute(ids, 1));
  const uni = { uR: { value: new Array(6).fill(0.2) }, uA: { value: new Array(6).fill(0) }, uT: { value: 0 }, uU: { value: u } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `attribute float arc; uniform float uR[6], uA[6], uT, uU; varying float vE, vA, vS;
      void main() { int k = int(arc + 0.5); float a = position.x, mid = arc < 2.5 ? 3.0616 : 0.08; vS = (a - mid) / 0.85; vE = position.y; vA = uA[k];
        float r = uR[k] + 0.0045 * sin(a * 17.0 + uT + arc * 2.0) + position.y * 0.015;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(cos(a) * r * uU, sin(a) * r * uU, 0.0, 1.0); }`,
    fragmentShader: `varying float vE, vA, vS; void main() { float soft = (1.0 - vE * vE) * (1.0 - vS * vS); gl_FragColor = vec4(1.0, 0.93, 0.78, soft * vA); }` });
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'noise-waves'; mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.userData.flies = true; return { mesh, uni };
}
