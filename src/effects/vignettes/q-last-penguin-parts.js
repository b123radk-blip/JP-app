// Props of 最後: the penguins (instanced: one mesh for each moving part), the ice shelf, icebergs and the green water.
import * as THREE from 'three';
import { still, ball, lathe, V3 } from './toy-people-kit.js';

const BLACK = 0x171c28, WHITE = 0xfdfcf6, ORANGE = 0xf59a1e;
// the shelf's snowy top (plan units): leaning toward the viewer
export const topY = (z) => 0.4 - z * 0.42;
export const waterY = (z) => 0.105 - z * 0.32;
export const BIG = 1.24;

export function penguins(u, n, heads) {
  const body = still(u, [
    [lathe(new THREE.SplineCurve([[0.001, 0.014], [0.052, 0.022], [0.077, 0.062], [0.08, 0.108], [0.069, 0.165], [0.05, 0.212], [0.028, 0.235], [0.001, 0.242]].map(([a, b]) => new THREE.Vector2(a, b))).getPoints(22).map((q) => [q.x, q.y]), 1, 32), BLACK],
    [ball(1, 0, 0.11, 0.03, 0.062, 0.093, 0.059, 32), WHITE], [ball(1, 0, 0.165, 0.03, 0.047, 0.04, 0.045), 0xfff3c8],
    [ball(1, 0, 0.045, -0.072, 0.02, 0.012, 0.035), BLACK]], 'penguin-body', { glow: 0.22, roughness: 0.5 });
  const head = still(u, [
    [ball(0.056, 0, 0.032, 0.004, 1, 0.98, 1, 32), BLACK],
    ...[-1, 1].flatMap((k) => [[ball(0.019, k * 0.031, 0.042, 0.039, 0.85, 1, 0.75), WHITE], [ball(0.0095, k * 0.033, 0.043, 0.053), 0x05060a], [ball(0.0028, k * 0.031, 0.047, 0.062), WHITE]]),
    [lathe([[0.001, 0], [0.022, 0.002], [0.014, 0.025], [0.006, 0.045], [0.001, 0.05]], 1, 20).rotateX(Math.PI / 2).scale(1, 0.75, 1).translate(0, 0.019, 0.048), ORANGE],
  ], 'penguin-head', { glow: 0.22, roughness: 0.5 });
  const flip = still(u, [[ball(1, 0, -0.052, 0, 0.012, 0.066, 0.032, 24), BLACK]], 'penguin-flipper', { glow: 0.3, roughness: 0.45 });
  const foot = still(u, [[ball(1, 0, 0.011, 0.028, 0.027, 0.012, 0.04, 20), ORANGE]], 'penguin-foot', { glow: 0.3 });
  const lid = still(u, [-1, 1].flatMap((k) => [[ball(0.0205, k * 0.032, 0.0425, 0.05, 0.92, 1, 0.88), BLACK], [ball(1, k * 0.033, 0.036, 0.069, 0.013, 0.0028, 0.003), 0xe4e9f4]]), 'penguin-lids');
  const make = (m, count, name) => { const x = new THREE.InstancedMesh(m.geometry, m.material, count); x.name = name; x.frustumCulled = false; x.userData.flies = true; return x; };
  const M = { body: make(body, n, 'bodies'), head: make(head, n + heads, 'heads'), flip: make(flip, n * 2, 'flippers'), foot: make(foot, n * 2, 'feet'), lid: make(lid, 1, 'lids') };
  const group = new THREE.Group().add(...Object.values(M));
  const root = new THREE.Matrix4(), trunk = new THREE.Matrix4(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V3(1, 1, 1), p = V3(), s = V3();
  const local = (x, y, z, rx = 0, ry = 0, rz = 0, k = 1) => m.compose(p.set(x * u, y * u, z * u), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s.set(k, k, k));
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  // at: group position of the feet; dive: tip toward -x about the pivot height; yaw; lean; rock; head turn; flippers; step
  const set = (i, o) => {
    if (o.hide) { M.body.setMatrixAt(i, zero); M.head.setMatrixAt(i, zero); for (const k of [0, 1]) { M.flip.setMatrixAt(i * 2 + k, zero); M.foot.setMatrixAt(i * 2 + k, zero); } return; }
    const pv = (o.pivot ?? 0.13) * u;
    root.makeTranslation(o.at.x, o.at.y + pv * BIG, o.at.z).multiply(m.makeRotationZ(o.dive ?? 0)).multiply(m.makeTranslation(0, -pv * BIG, 0)).multiply(m.makeRotationY(o.yaw ?? 0)).multiply(m.makeScale(BIG, BIG, BIG));
    trunk.copy(root).multiply(local(0, 0, 0, o.lean ?? 0, 0, o.rock ?? 0));
    M.body.setMatrixAt(i, trunk);
    const h = trunk.clone().multiply(local(0, 0.212, 0.004, -(o.headUp ?? 0), o.headYaw ?? 0, o.tilt ?? 0));
    M.head.setMatrixAt(i, h); if (o.lid > 0) M.lid.setMatrixAt(0, h);
    for (const [k, side] of [[0, -1], [1, 1]]) {
      const a = side < 0 ? o.flapR ?? 0.2 : o.flapL ?? 0.2;
      M.flip.setMatrixAt(i * 2 + k, m.copy(trunk).multiply(local(side * 0.069, 0.175, 0, 0, 0, side * a)));
      const lift = Math.max(0, Math.sin((o.step ?? 0) * Math.PI * 2 + (k ? Math.PI : 0))) * (o.walk ?? 0);
      M.foot.setMatrixAt(i * 2 + k, m.copy(root).multiply(local(side * 0.034, lift * 0.022, lift * 0.012, 0, side * 0.3, 0)));
    }
  };
  // a head alone in the water (slot j)
  const headOnly = (j, at, yaw, up, k) => M.head.setMatrixAt(n + j, k > 0.01 ? m.compose(at, q.setFromEuler(e.set(-up, yaw, 0, 'YXZ')), s.set(k, k, k)) : zero);
  const lids = (k) => { M.lid.visible = k > 0.5; };
  const done = () => { for (const x of Object.values(M)) x.instanceMatrix.needsUpdate = true; };
  const fade = (k) => { for (const x of [M.body, M.flip, M.foot]) { x.material.opacity = k; x.material.transparent = k < 0.995; } M.head.material.opacity = k; M.head.material.transparent = k < 0.995; };
  return { group, set, headOnly, lids, done, fade };
}

// a smooth lumpy block: a rounded box whose surface is pushed about by sines
function lumpy(w, h, d, amp, seed, seg = 48) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), P = g.attributes.position, v = V3();
  for (let i = 0; i < P.count; i++) {
    v.fromBufferAttribute(P, i);
    const pow = (a) => Math.sign(a) * Math.abs(a) ** 0.42;
    const n = 1 + amp * (Math.sin(v.x * 7 + seed) * Math.sin(v.y * 6 + seed * 2) + 0.6 * Math.sin(v.x * 13 + v.z * 11 + seed) + 0.4 * Math.sin(v.y * 15 - v.x * 9));
    P.setXYZ(i, pow(v.x) * w / 2 * n, pow(v.y) * h / 2 * n, pow(v.z) * d / 2 * n);
  }
  g.computeVertexNormals(); return g;
}
export function shelf(u) {
  const list = [[lumpy(0.9, 0.38, 0.3, 0.03, 1).translate(1.1, 0.165, -0.13), 0x66a6da]];
  for (const [x, w, h, z, c, seed] of [[0.71, 0.13, 0.37, -0.05, 0x8fc6ea, 4], [0.83, 0.16, 0.3, -0.005, 0x5c9bd2, 9], [0.95, 0.12, 0.38, -0.04, 0xa6d4f0, 6], [1.08, 0.18, 0.34, -0.015, 0x78b6e2, 2], [1.22, 0.13, 0.37, -0.03, 0x99ccee, 12], [1.36, 0.17, 0.31, -0.01, 0x64a4d8, 7], [1.47, 0.11, 0.36, -0.06, 0x8cc2e8, 3]])
    list.push([lumpy(w, h, 0.18, 0.07, seed, 30).translate(x, h / 2 - 0.02, z), c]);
  const snow = lumpy(0.99, 0.085, 0.4, 0.03, 2, 64), P = snow.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) + topY(P.getZ(i) - 0.09) - 0.038);
  snow.computeVertexNormals(); list.push([snow.translate(1.09, 0, -0.09), 0xe2eefb]);
  for (const [x, y, l] of [[0.68, 0.29, 0.1], [0.77, 0.3, 0.05], [0.92, 0.3, 0.07], [1.02, 0.3, 0.045], [1.16, 0.295, 0.11], [1.3, 0.3, 0.05], [1.42, 0.295, 0.08]]) list.push([lathe([[0.001, -l], [0.006, -l * 0.6], [0.015, 0], [0.001, 0.01]], 1, 12).translate(x, y, 0.1), 0xc4e6fa]);
  return still(u, list, 'ice-shelf', { glow: 0.24, roughness: 0.4 });
}
export function bergs(u) {
  const list = [];
  for (const [x, y, z, w, h, c, s] of [[0.66, 0.4, -0.52, 0.3, 0.8, 0x7d97c6, 3], [0.88, 0.3, -0.48, 0.3, 0.56, 0xa4bade, 5], [1.34, 0.42, -0.55, 0.5, 0.95, 0x6f8abc, 8], [1.52, 0.27, -0.46, 0.22, 0.6, 0x9ab2d8, 11], [0.46, 0.14, -0.5, 0.2, 0.3, 0xaac0e2, 13]]) {
    const g = lumpy(w, h, 0.1, 0.075, s, 40), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const k = (P.getY(i) / h + 0.5); P.setX(i, P.getX(i) * (1.2 - 0.95 * Math.max(0, k)) + 0.02 * Math.sin(k * 9 + s) * k); }
    g.computeVertexNormals(); list.push([g.translate(x, y, z), c]);
  }
  return still(u, list, 'icebergs', { glow: 0.3, roughness: 0.6 });
}
// clear green water, tilted to the viewer; ripples move in the shader
export function water(u) {
  const U = { ph: { value: 0 } };
  const g = new THREE.PlaneGeometry(1.4, 0.72, 90, 48).rotateX(-Math.PI / 2).translate(0.87, 0, -0.04), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, waterY(P.getZ(i)));
  g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `uniform float ph; varying vec3 vAt; const float T = 6.2831853;
      void main(){ vec3 p = position; vAt = p * ${(1 / u).toFixed(5)}; p.y += ${(0.006 * u).toFixed(6)} * (sin(vAt.x * 31. + ph * T * 4.) + sin(vAt.z * 43. - ph * T * 6. + vAt.x * 9.)); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float ph; varying vec3 vAt; const float T = 6.2831853;
      void main(){ float a = sin(vAt.x * 38. + sin(vAt.z * 29. + ph * T * 2.) * 2. + ph * T * 3.), b = sin(vAt.z * 61. + sin(vAt.x * 17.) * 2. - ph * T * 5.);
        float glint = smoothstep(.82, 1., a * b); float depth = smoothstep(-.38, .3, vAt.z);
        vec3 c = mix(vec3(.05, .24, .23), vec3(.004, .085, .09), depth) + glint * vec3(.35, .6, .55);
        float side = smoothstep(.17, .3, vAt.x) * (1. - smoothstep(1.42, 1.57, vAt.x));
        gl_FragColor = vec4(c, (.86 + .12 * glint) * side * smoothstep(-.4, -.28, vAt.z));\n#include <colorspace_fragment>\n }` }));
  m.name = 'water'; m.renderOrder = 1; m.U = U; return m;
}
