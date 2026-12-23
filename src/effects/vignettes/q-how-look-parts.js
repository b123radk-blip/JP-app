// What the four question-word scenes share (どう いかが どうして なぜ): a floor that leans to the viewer, big readable hands
// over the toys' mittens, sleeves and trouser legs that follow a toy's limbs; plus the props of どう (booth, suits, stool).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe, ball } from './toy-people-kit.js';
import { AGES } from './toy-people-body.js';
import { SKINS } from './toy-people.js';
import { mat, solid, rbox } from './scene-kit.js';

export const TILT = 0.17;
export const floorY = (z) => -z * Math.tan(TILT);                       // height (u) of the leaning floor at z
export function floor(u, L, { x0 = 0.2, x1 = 1.35, z0 = -0.42, z1 = 0.34, material, name = 'floor' }) {
  const d = (z1 - z0) / Math.cos(TILT), m = solid(u, material, name, rbox(x1 - x0, 0.03, d, 0.008).translate(0, -0.015, 0));
  m.position.copy(L((x0 + x1) / 2, floorY((z0 + z1) / 2), (z0 + z1) / 2)); m.rotation.x = TILT; return m;
}
// a hand that reads from the seat: 'flat' (fingers along +y, palm +z), 'thumb' (fist with the thumb up), 'point' (along +y)
export function bigHand(u, kind = 'flat', skin = 'light', side = 1) {
  const c = SKINS[skin] ?? skin, list = [];
  const cap = (r, len, x, y, z, rz = 0) => list.push([G.capsule(r, len, x, y, z, rz), c]);
  if (kind === 'flat') {
    list.push([pillow(0.062, 0.062, 0.028, 0.55), c]);
    for (let i = 0; i < 4; i++) cap(0.0085, 0.032 - Math.abs(i - 1.5) * 0.005, (i - 1.5) * 0.017, 0.046 - Math.abs(i - 1.5) * 0.002, 0, (1.5 - i) * 0.05);
    cap(0.01, 0.028, side * 0.04, 0.006, 0, -side * 0.85);
  } else if (kind === 'thumb') {
    list.push([pillow(0.066, 0.064, 0.056, 0.6), c]);
    for (let i = 0; i < 4; i++) list.push([G.capsule(0.009, 0.034, side * 0.012, (i - 1.5) * 0.0155, 0.028, Math.PI / 2), c]);
    cap(0.0135, 0.038, -side * 0.012, 0.05, 0.006, side * 0.08);
  } else {
    list.push([pillow(0.05, 0.05, 0.04, 0.65), c]);
    cap(0.0105, 0.05, -side * 0.012, 0.048, 0.006); cap(0.011, 0.022, side * 0.03, 0.006, 0.01, -side * 0.8);
    for (let i = 0; i < 3; i++) cap(0.009, 0.012, side * (0.004 + i * 0.012), 0.022, 0.014, 0);
  }
  return still(u, list, `hand-${kind}`);
}
// puts `mesh` (a child of person.group) on the person's hand, fingers along `up` (group space), palm toward `front`
const m4 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3();
export function onHand(mesh, person, side, up = [0, 1, 0], front = [0, 0, 1], push = 0) {
  person.handPos(side, mesh.position);
  Y.set(...up).normalize(); Z.set(...front).addScaledVector(Y, -Y.dot(Z.set(...front))).normalize(); X.crossVectors(Y, Z);
  mesh.quaternion.setFromRotationMatrix(m4.makeBasis(X, Y, Z)); mesh.position.addScaledVector(Y, push); return mesh;
}
// a tube between two points that can be stretched every frame: r0 at a, r1 at b
export function segment(u, material, r0, r1, name, flare = 0, deep = 1) {
  const pts = flare ? [[r0, 0], [r0 * 0.86, 0.5], [r0 * 0.82, 0.66], [r1, 1], [r1 * 0.85, 1]] : [[r0 * 0.6, -0.04], [r0, 0.04], [(r0 + r1) / 2, 0.5], [r1, 1], [r1 * 0.8, 1.01], [r1 * 0.7, 0.96]];
  const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * u, y)), 20).rotateX(Math.PI), m = new THREE.Mesh(geo, material);
  m.name = name; const d = new THREE.Vector3(), up = new THREE.Vector3(0, -1, 0);
  m.span = (a, b) => { d.subVectors(b, a); const l = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(up, d.divideScalar(l || 1)); m.scale.set(1, l, deep); };
  return m;
}
export function shoulder(u, person, s, age = 'adult', out = new THREE.Vector3()) {
  const A = AGES[age], t = person.group.getObjectByName('torso');
  return out.set(s * A.sh * 1.03 * u, (A.neck - A.hip - 0.047) * u, 0).applyEuler(t.rotation).add(t.position);
}

// ---- どう: the wrong suits, drawn over an adult toy ----
function cloth(u, color, body) {                                         // a material whose pattern is worked out from the place
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: 0.22 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uU = { value: 1 / u };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uU;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = (modelMatrix * vec4(position, 1.)).xyz * uU;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <color_fragment>', `#include <color_fragment>\n${body}`);
  };
  m.customProgramCacheKey = () => `how-${body.length}`; return m;
}
export function suit(u, man, kind) {
  const g = new THREE.Group(); g.name = `suit-${kind}`; man.group.add(g);
  const big = kind === 'check';
  const m = big ? cloth(u, 0xc08a3a, `vec3 q = vAt * 17.; vec3 f = abs(fract(q) - .5); float a = step(f.x, .13), b = step(f.y, .13);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09, .03, .02), (a + b) * .5); vec3 h = abs(fract(q + .5) - .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.5, .03, .02), max(step(h.x, .035), step(h.y, .035)));`)
    : cloth(u, 0xaab4c6, `float s = sin(vAt.x * 38. + vAt.y * 62.) * .5 + .5; diffuseColor.rgb *= .5 + .75 * s * s;
      float k = fract(sin(dot(floor(vAt * 75.), vec3(12.9, 78.2, 37.7))) * 43758.5); diffuseColor.rgb += vec3(step(.93, k) * .7);`);
  if (!big) { m.metalness = 0.55; m.roughness = 0.22; }
  const A = AGES.adult, len = A.neck - A.hip, torso = man.group.getObjectByName('torso');
  const coat = new THREE.Group(); g.add(coat);
  const shape = big ? [[0.001, -0.14], [0.15, -0.135], [0.158, -0.03], [0.135, 0.09], [0.15, 0.17], [0.158, 0.215], [0.12, 0.245], [0.05, 0.262]]
    : [[0.001, -0.06], [0.106, -0.055], [0.09, 0.09], [0.108, 0.165], [0.102, 0.215], [0.078, 0.24], [0.045, 0.262]];
  coat.add(solid(u, m, 'coat', lathe(shape, big ? 0.75 : 0.86)));
  const front = big ? 0.117 : 0.092, tri = (pts) => { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p))); return G.slab(s, 0.008, 0.003); };
  const collar = big ? 0x3a1a10 : 0xf4f4fa;
  const bits = [[tri([[-0.05, len - 0.01], [0.05, len - 0.01], [0, len - 0.13]]).translate(0, 0, front - 0.004), big ? 0xf0e4c0 : 0x7a2a8a]];
  for (const s of [-1, 1]) bits.push([tri([[s * 0.012, len + 0.008], [s * (big ? 0.12 : 0.11), len - (big ? 0.02 : 0.03)], [s * (big ? 0.06 : 0.03), len - 0.075]]).translate(0, 0, front + 0.004), collar]);
  if (big) for (let i = 0; i < 2; i++) bits.push([ball(0.019, 0.012, 0.05 - i * 0.065, 0.122), 0x2a140c]);
  else bits.push([G.torus(0.094, 0.012, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).scale(1, 1, 0.86).translate(0, 0.03, 0), 0x22222c]);
  coat.add(still(u, bits, 'coat-front'));
  const arms = [1, -1].map((s) => { const a = segment(u, m, big ? 0.062 : 0.044, big ? 0.064 : 0.042, 'sleeve'); g.add(a); return [s, a]; });
  const legs = [1, -1].map((s) => { const l = segment(u, m, big ? 0.08 : 0.06, big ? 0.076 : 0.092, 'trouser', big ? 0 : 1, big ? 1 : 1.45); g.add(l); return [s, l]; });
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return { group: g, step(phase, walk) {
    coat.position.copy(torso.position); coat.rotation.copy(torso.rotation);
    for (const [s, arm] of arms) { shoulder(u, man, s, 'adult', a); man.handPos(s > 0 ? 'L' : 'R', b); if (big) b.lerp(a, -0.06); else b.lerp(a, 0.1); arm.span(a, b); }
    for (const [s, leg] of legs) {
      const f = 2 * Math.PI * (phase + (s > 0 ? 0 : 0.5));
      a.set(s * A.hx * u, (A.hip + 0.01) * u, 0); b.set(s * (A.hx + (big ? 0.02 : 0.045)) * u, (0.012 + walk * 0.04 * Math.max(0, Math.cos(f))) * u, walk * A.stride * Math.sin(f) * u); leg.span(a, b);
    }
  } };
}
// the fitting booth: wooden posts, rail and back, and a curtain that gathers to its right side. set(open 0..1)
export function booth(u, L, { x = 0.95, w = 0.54, h = 1.02, z = -0.06 } = {}) {
  const g = new THREE.Group(); g.name = 'booth'; g.position.copy(L(x, floorY(z), z));
  const wood = mat.wood(u, 0x5a3420, { along: 'y' }), hw = w / 2;
  g.add(solid(u, wood, 'booth-frame', ...[-1, 1].map((s) => rbox(0.04, h + 0.1, 0.04, 0.01).translate(s * (hw + 0.02), h / 2 - 0.04, 0)), rbox(w + 0.1, 0.055, 0.06, 0.012).translate(0, h + 0.025, 0),
    ...[-1, 1].map((s) => rbox(0.024, h, 0.024, 0.006).translate(s * (hw + 0.02), h / 2, -0.34))));
  g.add(solid(u, mat.plaster(u, 0x6a5a58), 'booth-back', rbox(w + 0.06, h, 0.02, 0.006).translate(0, h / 2, -0.36)));
  g.add(solid(u, mat.metal(0xc9a256), 'booth-rod', G.cyl(0.012, 0.012, w + 0.04, 0, h - 0.015, 0.025, 0, 0, Math.PI / 2)));
  const geo = new THREE.PlaneGeometry(w * u, (h - 0.06) * u, 72, 12), p = geo.attributes.position, at = p.array.slice();
  const vel = new THREE.MeshStandardMaterial({ color: 0x8c1830, emissive: 0x8c1830, emissiveIntensity: 0.18, roughness: 0.85, side: THREE.DoubleSide });
  const open = { value: 0 };
  vel.onBeforeCompile = (s) => {
    s.uniforms.uOpen = open; s.uniforms.uW = { value: w * u }; s.uniforms.uH = { value: (h - 0.06) * u };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uOpen, uW, uH; varying float vF;`)
      .replace('#include <beginnormal_vertex>', `float c = position.x / uW + .5, fr = c * 44., amp = .016 * uW * (1. + 1.4 * uOpen);
        vec3 objectNormal = normalize(vec3(-cos(fr) * amp * 44. / (uW * (1. - .84 * uOpen)), 0., 1.));`)
      .replace('#include <begin_vertex>', `float low = .5 - position.y / uH, keep = 1. - uOpen * (.84 + .08 * sin(low * 3.1416));
        vec3 transformed = vec3(uW * .5 - (uW * .5 - position.x) * keep, position.y, sin(fr) * amp); vF = sin(fr);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vF;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= .82 + .26 * vF;');
  };
  const c = new THREE.Mesh(geo, vel); c.name = 'curtain'; c.position.set(0, (h - 0.03) / 2 * u, 0.025 * u); c.frustumCulled = false; g.add(c);
  return { group: g, set(k) { open.value = k; } };
}
export function stool(u) {
  const wood = mat.wood(u, 0x8a5a30);
  return solid(u, wood, 'stool', lathe([[0.001, 0.165], [0.092, 0.168], [0.098, 0.185], [0.09, 0.2], [0.001, 0.202]]),
    ...[0, 1, 2].map((i) => { const a = i * 2.094 + 0.5; return G.tube([[0.09 * Math.cos(a), -0.005, 0.09 * Math.sin(a)], [0.055 * Math.cos(a), 0.17, 0.055 * Math.sin(a)]], 0.014); }));
}
// a rail of hanging clothes for the shop's back wall
export function rail(u, w = 0.5, colors = [0x3f6a5a, 0xc8b48a, 0x44506a, 0xa4523a, 0xd8d2c4]) {
  const list = [[G.cyl(0.008, 0.008, w, 0, 0.62, 0, 0, 0, Math.PI / 2), 0xb89248]];
  for (const s of [-1, 1]) list.push([G.cyl(0.009, 0.009, 0.62, s * w / 2, 0.31, 0, 0, 0, 0), 0xb89248]);
  colors.forEach((c, i) => {
    const x = -w / 2 + 0.06 + (i * (w - 0.12)) / (colors.length - 1);
    list.push([lathe([[0.001, 0.3], [0.05, 0.31], [0.04, 0.46], [0.055, 0.55], [0.02, 0.59], [0.001, 0.6]], 0.4).translate(x, 0, 0), c], [G.torus(0.012, 0.003, Math.PI * 1.4, x, 0.625, 0, 0), 0x888890]);
  });
  return still(u, list, 'rail', { glow: 0.2 });
}
