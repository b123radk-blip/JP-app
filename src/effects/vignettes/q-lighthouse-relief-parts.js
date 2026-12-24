// Props of 安心 (q-lighthouse-relief): the red fishing boat and its wheel, the heaving sea, dark rocks, the lighthouse
// on its cliff with a little harbour, the old man's sou'wester, beard, flask and cup. Built in units of u.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { still, ball, tube, lathe, pillow } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

const V2 = (r, y) => new THREE.Vector2(r, y), turned = (pts, seg = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => V2(r, y)), seg);
const cyl = (r0, r1, h, x, y, z, seg = 14) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const RED = 0xb8271f, WOOD = 0x8a5a32, DARK = 0x3a1c18, CREAM = 0xe8e0cc, OIL = 0xf2b818;
// an object with materials of its own, so that fading it fades nothing else
export function own(obj) { const m = new Map(); obj.traverse((o) => { if (o.material && !o.material.uniforms) { if (!m.has(o.material)) m.set(o.material, o.material.clone()); o.material = m.get(o.material); } }); return obj; }

// the hull: sections from stern (s = 0) to bow (s = 1); v goes from the keel up to the rail
function skin(v0, v1, color, grow = 0) {
  const g = new THREE.PlaneGeometry(1, 1, 40, 10), p = g.attributes.position, uv = g.attributes.uv;
  const one = (side) => { const q = g.clone(), a = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const s = uv.getX(i), v = v0 + (v1 - v0) * uv.getY(i), x = -0.36 + s * 0.8;
      const wide = (0.155 + grow) * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (s - 0.42) / 0.58), 2.2)), 0.8) * (0.86 + 0.14 * Math.min(1, s * 3));
      const rail = 0.235 + 0.09 * s * s * s + 0.015 * (1 - s) * (1 - s);
      a.setXYZ(i, x + v * 0.03 * s * s, v * rail, side * wide * Math.pow(Math.min(1, v + 0.08), 0.35));
    }
    q.computeVertexNormals(); return [q, color]; };
  const out = [one(1), one(-1)]; g.dispose(); return out;
}
export function makeBoat() {
  const g = new THREE.Group(); g.name = 'boat';
  const list = [...skin(0, 0.34, DARK), ...skin(0.34, 0.84, RED), ...skin(0.84, 0.92, CREAM, 0.002), ...skin(0.92, 1, RED, 0.004)];
  const rail = (side) => [0, 0.15, 0.3, 0.42, 0.55, 0.68, 0.8, 0.9, 1].map((s) => [-0.36 + s * 0.8 + 0.03 * s * s, 0.237 + 0.09 * s ** 3 + 0.015 * (1 - s) ** 2, side * 0.158 * Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (s - 0.42) / 0.58), 2.2)), 0.8) * (0.86 + 0.14 * Math.min(1, s * 3))]);
  for (const s of [-1, 1]) list.push([tube(rail(s), 0.012), WOOD]);
  list.push([pillow(0.02, 0.19, 0.27, 0.3).translate(-0.355, 0.145, 0), RED], [pillow(0.035, 0.022, 0.29, 0.4).translate(-0.355, 0.25, 0), WOOD], [pillow(0.66, 0.02, 0.22, 0.3).translate(-0.02, 0.07, 0), WOOD],
    [cyl(0.009, 0.011, 0.34, 0.37, 0.44, 0), WOOD], [tube([[0.37, 0.6, 0], [0.45, 0.33, 0]], 0.003), DARK], [tube([[0.37, 0.6, 0], [-0.34, 0.27, -0.12]], 0.003), DARK],
    // the post of the wheel, a stern lamp post, the handrail he pats and the little shelf for the flask
    [cyl(0.022, 0.03, 0.25, 0.04, 0.19, 0.17), WOOD], [cyl(0.008, 0.008, 0.32, -0.29, 0.34, -0.08), DARK], [cyl(0.03, 0.03, 0.016, -0.29, 0.505, -0.08), DARK], [turned([[0.033, 0], [0.012, 0.022], [0, 0.028]]).translate(-0.29, 0.57, -0.08), DARK],
    [cyl(0.008, 0.01, 0.24, -0.16, 0.19, 0.125), WOOD], [tube([[-0.21, 0.32, 0.12], [-0.11, 0.32, 0.13]], 0.016), WOOD],
    [pillow(0.13, 0.02, 0.09, 0.3).translate(0.21, 0.3, 0.08), WOOD], [cyl(0.008, 0.008, 0.22, 0.24, 0.19, 0.08), WOOD]);
  for (const k of [-1, 0, 1]) list.push([G.torus(0.032, 0.011, Math.PI * 2, -0.12 + k * 0.2, 0.15, 0.163 - Math.max(0, k) * 0.01), CREAM]);
  list.push([new THREE.SphereGeometry(0.028, 16, 12).scale(1, 1.2, 1).translate(-0.29, 0.545, -0.08), 0xffe0a0]);
  g.add(still(1, list, 'red fishing boat', { glow: 0.22, roughness: 0.6 }));
  g.children[0].material.side = THREE.DoubleSide;
  const wheel = new THREE.Group(); wheel.name = 'wheel'; wheel.position.set(0.04, 0.37, 0.185); wheel.rotation.x = -0.12; g.add(wheel);
  const spokes = [[G.torus(0.078, 0.011, Math.PI * 2, 0, 0, 0), WOOD], [ball(0.02, 0, 0, 0.008), 0xc89a3a]];
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.sin(a), y = Math.cos(a); spokes.push([tube([[0, 0, 0], [x * 0.1, y * 0.1, 0]], 0.0065), WOOD], [ball(0.012, x * 0.103, y * 0.103, 0), WOOD]); }
  wheel.add(still(1, spokes, 'ship wheel', { glow: 0.3, roughness: 0.5 }));
  return { group: g, wheel };
}
export function makeHat() {
  const g = new THREE.Group(); g.name = 'sou wester';
  const brim = new THREE.LatheGeometry([V2(0.11, 0.012), V2(0.17, -0.012), V2(0.176, -0.004), V2(0.113, 0.028)], 32), p = brim.attributes.position;
  for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z < 0) { p.setZ(i, z * 1.22); p.setY(i, p.getY(i) + z * 0.22); } else p.setY(i, p.getY(i) + z * 0.22); }
  brim.computeVertexNormals();
  g.add(still(1, [[turned([[0.132, 0], [0.124, 0.045], [0.09, 0.082], [0.045, 0.1], [0, 0.104]], 32), OIL], [brim, OIL], [G.torus(0.129, 0.007, Math.PI * 2, 0, 0.022, 0).rotateX(0), 0xc8900c], [ball(0.012, 0, 0.106, 0), OIL]].filter((e, i) => i !== 2), 'oilskin hat', { glow: 0.22, roughness: 0.4 }));
  return g;
}
export const beard = (headY) => still(1, [[ball(0.05, 0, headY - 0.092, 0.078, 1.35, 0.95, 0.75), 0xf2f2ee], [ball(0.034, -0.062, headY - 0.062, 0.076), 0xf2f2ee], [ball(0.034, 0.062, headY - 0.062, 0.076), 0xf2f2ee], [ball(0.034, 0, headY - 0.125, 0.07), 0xf2f2ee]], 'white beard', { glow: 0.25, roughness: 0.9 });
export const collar = () => still(1, [[G.torus(0.085, 0.032, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).scale(1.25, 1, 0.9), OIL], [ball(0.043, -0.096, -0.05, 0, 1.15, 0.9, 1), OIL], [ball(0.043, 0.096, -0.05, 0, 1.15, 0.9, 1), OIL]], 'oilskin collar', { glow: 0.2, roughness: 0.4 });
export const flask = () => still(1, [[turned([[0, -0.07], [0.033, -0.068], [0.034, 0.04], [0.022, 0.055], [0.022, 0.07], [0, 0.07]]), 0x2f6a58], [turned([[0.025, 0.055], [0.025, 0.072], [0.01, 0.082], [0, 0.082]]), 0xc8ccd0], [cyl(0.036, 0.036, 0.016, 0, -0.02, 0, 24), 0xc8ccd0]], 'flask', { glow: 0.25, roughness: 0.35 });
export const cup = () => still(1, [[turned([[0, -0.028], [0.026, -0.028], [0.033, 0.03], [0.028, 0.03], [0.022, -0.018], [0, -0.018]]), CREAM], [G.torus(0.016, 0.006, Math.PI * 2, 0.04, 0.002, 0), CREAM], [cyl(0.027, 0.027, 0.004, 0, 0.022, 0, 20), 0xa8601c]], 'tea cup', { glow: 0.3, roughness: 0.4 });

// ---- the sea: two swells whose height the boat can ask for ----
export const SEA = 0.165, SLOPE = 0.36;
export const wave = (x, z, ph, amp) => amp * (Math.sin(x * 9 + z * 5 - ph * Math.PI * 2 * 4) * 0.7 + Math.sin(x * 17 - z * 11 + ph * Math.PI * 2 * 7) * 0.3);
export function makeSea() {
  const g = new THREE.PlaneGeometry(1.5, 0.74, 110, 50).rotateX(-Math.PI / 2).translate(0.85, 0, -0.06), p = g.attributes.position, skirt = new Float32Array(p.count);
  for (let i = p.count - 111; i < p.count; i++) { skirt[i] = 1; p.setZ(i, p.getZ(i - 111)); }   // the last row hangs down as the sea's near face
  g.setAttribute('skirt', new THREE.BufferAttribute(skirt, 1));
  const U = { ph: { value: 0 }, amp: { value: 0.04 }, warm: { value: 0 }, calm: { value: 0 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: `uniform float ph, amp; attribute float skirt; varying float deep; varying vec3 at; varying float h; void main(){ vec3 p = position; float T = 6.2831853;
      h = sin(p.x * 9. + p.z * 5. - ph * T * 4.) * .7 + sin(p.x * 17. - p.z * 11. + ph * T * 7.) * .3; at = p; p.y += ${SEA} - ${SLOPE} * p.z + amp * h; deep = skirt; if (skirt > .5) p.y = -.03; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
    fragmentShader: `uniform float ph, amp, warm; varying float deep; varying vec3 at; varying float h; void main(){ float T = 6.2831853;
      float r = sin(at.x * 41. + sin(at.z * 23.) * 2. + ph * T * 9.) * sin(at.z * 57. - ph * T * 6. + sin(at.x * 13.));
      vec3 c = mix(vec3(.045, .1, .11), vec3(.2, .34, .32), clamp(.45 + .5 * h + .2 * r, 0., 1.));
      c += vec3(.55, .62, .6) * smoothstep(.55, .95, h + .25 * r) * smoothstep(.012, .045, amp);
      c += vec3(.9, .62, .22) * warm * smoothstep(.45, .95, r) * exp(-pow((at.x - .98 + at.z * .6) * 5., 2.));
      float a = smoothstep(.1, .26, at.x) * smoothstep(1.6, 1.42, at.x) * smoothstep(-.43, -.25, at.z);
      c = mix(c, vec3(.02, .05, .06), deep); a *= 1. - smoothstep(.55, 1., deep); gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n}` }));
  m.name = 'sea'; m.userData.flies = true;
  return { mesh: m, U };
}
function crag(x, y, z, sx, sy, sz, seed) {
  const g = new THREE.SphereGeometry(1, 36, 26), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.16 * Math.sin(a * 5 + seed) * Math.sin(b * 4 + seed * 2) + 0.1 * Math.abs(Math.sin(c * 7 + a * 9 + seed)) + 0.05 * Math.sin(b * 17 + a * 5); p.setXYZ(i, x + a * k * sx, y + b * k * sy, z + c * k * sz); }
  g.computeVertexNormals(); return g;
}
export function makeRocks(list, name) { return own(still(1, list.map(([x, y, z, sx, sy, seed]) => [crag(x, y, z, sx, sy, sx * 0.7, seed), 0x1a2624]), name, { glow: 0.14, roughness: 0.95 })); }
export function makeLighthouse() {
  const g = new THREE.Group(); g.name = 'lighthouse';
  const X = 1.25, Z = -0.33, list = [[crag(X + 0.02, 0.24, Z, 0.15, 0.2, 0.09, 3), 0x5a5a50], [crag(X - 0.12, 0.2, Z + 0.02, 0.12, 0.13, 0.08, 8), 0x4a4e46], [crag(X + 0.01, 0.395, Z, 0.11, 0.03, 0.08, 1), 0x4c5c38],
    [turned([[0.075, 0], [0.066, 0.05], [0.047, 0.34], [0, 0.34]], 32).translate(X, 0.41, Z), 0xf6f2e8], [turned([[0.0605, 0.12], [0.055, 0.2]], 32).translate(X, 0.41, Z), 0xc0342a],
    [cyl(0.068, 0.058, 0.02, X, 0.755, Z, 32), 0x2a2e34], [G.torus(0.064, 0.004, Math.PI * 2, X, 0.792, Z).translate(0, 0, 0), 0x2a2e34], [cyl(0.043, 0.043, 0.012, X, 0.842, Z, 24), 0x2a2e34], [turned([[0.052, 0], [0.04, 0.025], [0.012, 0.045], [0, 0.048]]).translate(X, 0.842, Z), 0xc0342a], [ball(0.009, X, 0.896, Z), 0x2a2e34]];
  list.splice(6, 1);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; list.push([cyl(0.004, 0.004, 0.072, X + Math.sin(a) * 0.04, 0.8, Z + Math.cos(a) * 0.04, 6), 0x2a2e34]); }
  list.push([pillow(0.03, 0.055, 0.01, 0.6).translate(X, 0.44, Z + 0.073), 0x2a2e34]);
  // the harbour under the cliff: houses, a mole and its lamp posts
  const lit = [];
  [[0.88, 0.07, 0.065], [0.96, 0.1, 0.075], [1.045, 0.08, 0.065], [1.125, 0.11, 0.055]].forEach(([x, h, w], i) => {
    const y = 0.39, z = -0.3 + (i % 2) * 0.03;
    list.push([pillow(w, h, 0.05, 0.22).translate(x, y + h / 2, z), [0xd8ccb4, 0xb8c4cc, 0xd8a888, 0xc8c0a8][i]], [new THREE.CylinderGeometry(0.001, w * 0.72, 0.045, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.75).translate(x, y + h + 0.022, z), 0x5a2c28]);
    for (const s of [-1, 1]) lit.push(pillow(0.014, 0.02, 0.008, 0.3).translate(x + s * w * 0.22, y + h * 0.5, z + 0.028));
  });
  list.push([pillow(0.4, 0.045, 0.08, 0.3).translate(1.02, 0.38, -0.29), 0x6a6c62], [crag(1.02, 0.29, -0.33, 0.2, 0.09, 0.05, 6), 0x4a4e46]);
  for (const x of [0.84, 0.92, 1.0, 1.085, 1.17]) { list.push([cyl(0.004, 0.004, 0.06, x, 0.43, -0.245, 6), 0x2a2e34]); lit.push(new THREE.SphereGeometry(0.013, 10, 8).translate(x, 0.465, -0.245)); }
  lit.push(new THREE.CylinderGeometry(0.033, 0.033, 0.066, 20).translate(X, 0.803, Z));
  g.add(still(1, list, 'lighthouse on its cliff', { glow: 0.3, roughness: 0.8 }));
  const lamps = still(1, lit.map((q) => [q, 0xffd078]), 'harbour lights', { glow: 1.4 }); g.add(lamps);
  return { group: own(g), at: new THREE.Vector3(X, 0.805, Z) };
}
