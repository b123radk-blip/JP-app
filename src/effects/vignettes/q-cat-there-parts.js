// The evening living room of そこ / あそこ / どこ / そば: tilted floor, wide window on roofs and moon, the two grown-ups,
// the armchair, and one black-and-white cat whose pose (stand, walk, sit, lie, wash) and tail are set every frame.
import * as THREE from 'three';
import { mat, solid, rbox, glow } from './scene-kit.js';
import { still, ball, V3, lerp, clamp } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';

export const floorY = (z) => (0.34 - z) * 0.19;                        // the floor leans toward the viewer
const TILT = Math.atan(0.19);
export const mix3 = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
export const basic = (color, o = {}) => new THREE.MeshBasicMaterial({ color, toneMapped: false, ...o });

// a wavy hanging cloth, top at y = h
export function drape(u, w, h, color, folds = 4) {
  const g = new THREE.PlaneGeometry(w, h, 40, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), waist = 1 - 0.22 * Math.exp(-(((y + h * 0.12) / 0.07) ** 2)); p.setXYZ(i, x * waist, y + h / 2, 0.018 * Math.sin((x / w) * folds * Math.PI * 2)); }
  g.computeVertexNormals();
  const m = mat.cloth(u, color); m.side = THREE.DoubleSide;
  return solid(u, m, 'curtain', g);
}

// floor, rug, back wall with a window hole [x0, x1, y0, y1], frame; outside: roofs and (moon: [x, y, r]) the moon
export function makeRoom(u, L, group, { wall = 0xb98a6a, floor = 0x80502c, rug = 0x7a2f30, win = [0.5, 1.34, 0.42, 1.06], moon = [1.05, 0.83, 0.13], roof = 0x2a1c30, lit = 0xffc870, drapes = 0x8a3a2a, rugAt = [0.82, 0.02, 0.8, 0.46] } = {}) {
  const at = (m, x, y, z) => { m.position.copy(L(x, y, z)); group.add(m); return m; };
  const tilted = (m, x, z, up = 0) => { m.rotation.x = TILT; return at(m, x, floorY(z) + up, z); };
  tilted(solid(u, mat.wood(u, floor), 'floor', ...Array.from({ length: 9 }, (_, i) => rbox(1.34, 0.04, 0.083, 0.005).translate(0, -0.022, -0.34 + i * 0.085))), 0.82, -0.02);
  if (rug) tilted(solid(u, mat.cloth(u, rug), 'rug', rbox(rugAt[2], 0.012, rugAt[3], 0.006), rbox(rugAt[2] - 0.08, 0.016, rugAt[3] - 0.08, 0.008)), rugAt[0], rugAt[1], 0.002);
  const [x0, x1, y0, y1] = win, X0 = 0.36, X1 = 1.5, Y1 = 1.15, Z = -0.42, box = (a, b, c, d, t = 0.03, dz = 0) => rbox(b - a, d - c, t, 0.008).translate((a + b) / 2, (c + d) / 2, dz);
  at(solid(u, mat.plaster(u, wall), 'wall', box(X0, x0, 0.1, Y1), box(x1, X1, 0.1, Y1), box(x0, x1, 0.1, y0), box(x0, x1, y1, Y1)), 0, 0, Z);
  const mid = (x0 + x1) / 2;
  at(solid(u, mat.china(0xead9c0), 'window-frame', box(x0 - 0.02, x1 + 0.02, y0 - 0.025, y0 + 0.012, 0.075, 0.02), box(x0 - 0.02, x1 + 0.02, y1 - 0.012, y1 + 0.02, 0.05), box(x0 - 0.02, x0 + 0.012, y0, y1, 0.05), box(x1 - 0.012, x1 + 0.02, y0, y1, 0.05),
    box(mid - 0.006, mid + 0.006, y1 - 0.14, y1, 0.02), box(x0, x1, y1 - 0.147, y1 - 0.135, 0.02)), 0, 0, Z + 0.01);
  const curtains = [x0, x1].map((x, i) => at(drape(u, 0.14, y1 - 0.08, drapes, 3), x + (i ? 0.03 : -0.03), 0.13, Z + 0.06));
  at(solid(u, mat.metal(0x8a6a30), 'rail', G.cyl(0.01, 0.01, x1 - x0 + 0.26, mid, y1 + 0.05, 0, 0, 0, Math.PI / 2), G.sphere(0.02, x0 - 0.13, y1 + 0.05, 0), G.sphere(0.02, x1 + 0.13, y1 + 0.05, 0)), 0, 0, Z + 0.06);
  // outside
  let moonMesh = null, halo = null;
  if (moon) {
    const g = new THREE.CircleGeometry(moon[2] * u, 48), c = [], p = g.attributes.position, A = new THREE.Color(0xfff1cf), B = new THREE.Color(0xe3cfa4);
    for (let i = 0; i < p.count; i++) { const q = Math.sin(p.getX(i) / u * 60) * Math.cos(p.getY(i) / u * 47); c.push(...(q > 0.3 ? B : A).toArray()); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    moonMesh = at(new THREE.Mesh(g, basic(0xffffff, { vertexColors: true })), moon[0], moon[1], -0.5); moonMesh.name = 'moon';
    halo = at(glow(u, { color: 0xffe2b0, w: moon[2] * 4.2, power: 2.4 }), moon[0], moon[1], -0.495); halo.set(0.45);
  }
  const house = (x, w, h, rise, z) => {                                 // a gable house: eaves at h, ridge at h + rise
    const s = new THREE.Shape(); s.moveTo(x - w / 2, 0.15); s.lineTo(x - w / 2, h); s.lineTo(x - w / 2 - 0.025, h); s.lineTo(x - w * 0.26, h + rise); s.lineTo(x + w * 0.26, h + rise); s.lineTo(x + w / 2 + 0.025, h); s.lineTo(x + w / 2, h); s.lineTo(x + w / 2, 0.15);
    return new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelEnabled: false }).translate(0, 0, z);
  };
  const chimney = (x, y, z) => [rbox(0.04, 0.1, 0.02, 0.005).translate(x, y, z), rbox(0.052, 0.018, 0.026, 0.005).translate(x, y + 0.055, z)];
  at(solid(u, basic(new THREE.Color(roof).lerp(new THREE.Color(0x8a6080), 0.35)), 'roofs-far', house(0.62, 0.24, 0.52, 0.1, 0), house(0.92, 0.2, 0.47, 0.09, 0), house(1.28, 0.28, 0.42, 0.11, 0)), 0, 0, -0.485);
  at(solid(u, basic(roof), 'roofs', house(0.5, 0.2, 0.44, 0.09, 0), house(0.78, 0.26, 0.4, 0.1, 0), house(1.18, 0.34, 0.44, 0.11, 0), ...chimney(0.72, 0.52, 0), ...chimney(1.29, 0.56, 0)), 0, 0, -0.47);
  at(solid(u, basic(lit), 'roof-windows', ...[[0.55, 0.45], [0.6, 0.45], [0.82, 0.43], [1.1, 0.48], [1.15, 0.48], [1.3, 0.45]].map(([x, y]) => rbox(0.022, 0.03, 0.004, 0.002).translate(x, y, 0))), 0, 0, -0.455);
  return { at, tilted, curtains, moon: moonMesh, halo };
}

// a deep armchair; seat top at 0.2, faces +z. cushion: false leaves the loose seat cushion out
export function armchair(u, color = 0x7c3b2c, { cushion = true } = {}) {
  const g = new THREE.Group(), cloth = mat.cloth(u, color); g.name = 'armchair';
  g.add(solid(u, cloth, 'chair-body', rbox(0.36, 0.11, 0.27, 0.035).translate(0, 0.11, -0.03), rbox(0.34, 0.33, 0.1, 0.048).rotateX(-0.12).translate(0, 0.33, -0.17),
    ...[-1, 1].flatMap((s) => [rbox(0.07, 0.19, 0.27, 0.025).translate(s * 0.18, 0.16, -0.03), G.capsule(0.043, 0.21, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(s * 0.19, 0.265, -0.03)])));
  if (cushion) g.add(solid(u, mat.cloth(u, 0xc08a48), 'chair-cushion', rbox(0.27, 0.05, 0.22, 0.024).translate(0, 0.175, -0.015)));
  g.add(solid(u, mat.wood(u, 0x3a2214), 'chair-feet', ...[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => G.cyl(0.02, 0.013, 0.06, a * 0.16, 0.03, -0.03 + b * 0.1))));
  return g;
}

export function woman(u) {                                              // a long full ponytail and earrings, so she reads from any side
  const t = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'chestnut', outfit: 'sweater', top: 0x2f8a5c, bottom: 0x3c3a64, shoes: 0x5a2c22, tie: 0xe0485a }), y = t.dims.headY / u, hair = 0x8a4a2a;
  t.head.add(still(u, [[ball(0.05, 0, y + 0.045, -0.14, 0.9, 1, 1.1), hair], [ball(0.058, 0, y - 0.015, -0.18, 0.85, 1.25, 0.95), hair], [ball(0.046, 0, y - 0.085, -0.172, 0.8, 1.3, 0.85), hair], [ball(0.026, 0, y - 0.14, -0.15, 0.8, 1.4, 0.8), hair],
    [ball(0.03, 0, y + 0.05, -0.122, 1.15, 1.15, 0.8), 0xe0485a], [ball(0.012, 0.126, y - 0.045, 0), 0xf2d27a], [ball(0.012, -0.126, y - 0.045, 0), 0xf2d27a]], 'ponytail'));
  return t;
}
export const man = (u) => toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0x8d929c, bottom: 0x4e4034, shoes: 0x241a16, glasses: true });
export const finger = (u) => still(u, [[G.capsule(0.013, 0.045, 0, 0, 0, 0), 0xf0b896]], 'finger');
const UP = V3(0, 1, 0);
// the stretched forefinger of a pointing hand: from the hand toward `to` (group space), k 0..1
export function pointAt(u, person, side, f, to, k) {
  const h = person.handPos(side).applyQuaternion(person.group.quaternion).multiply(person.group.scale).add(person.group.position);
  const d = to.clone().sub(h).normalize();
  f.position.copy(h).addScaledVector(d, 0.05 * u * k); f.quaternion.setFromUnitVectors(UP, d); f.visible = k > 0.05; f.scale.setScalar(clamp(k * 1.3));
}
// a point of the group's frame -> the person's own frame in u (for arm())
export const local = (u, person, p) => p.clone().sub(person.group.position).divide(person.group.scale).applyQuaternion(person.group.quaternion.clone().invert()).divideScalar(u).toArray().map((x) => x * u);

// ---- the cat: faces +z, paws on y = 0, about 0.3 u ----
const INK = 0x211d27, WHITE = 0xf2eee8, PINK = 0xe89a9a;
export function makeCat(u, { rim = 0x8a7aa8, rimK = 0.5 } = {}) {
  const uni = { rimC: { value: new THREE.Color(rim) }, rimK: { value: rimK } };
  const rimmed = (m) => { m.material.onBeforeCompile = ((old) => (s, r) => { old?.call(m.material, s, r); Object.assign(s.uniforms, uni);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rimC; uniform float rimK;').replace('#include <opaque_fragment>', 'outgoingLight += rimC * rimK * pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.5);\n#include <opaque_fragment>'); })(m.material.onBeforeCompile);
    m.material.customProgramCacheKey = () => 'cat-rim'; return m; };
  const part = (list, name) => rimmed(still(u, list, name, { glow: 0.22, roughness: 0.6 }));
  const group = new THREE.Group(); group.name = 'cat';
  const joint = (name, ...kids) => { const j = new THREE.Group(); j.name = name; j.add(...kids); group.add(j); return j; };
  const body = joint('cat-body', part([[G.capsule(0.046, 0.11, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0, 0.062), INK], [ball(0.052, 0, 0, 0.004, 1, 1, 1.05), INK], [ball(0.047, 0, -0.008, 0.125, 1, 1.05, 1), INK],
    [ball(0.035, 0, -0.022, 0.146, 0.95, 1.1, 0.85), WHITE], [ball(0.03, 0, -0.027, 0.07, 0.95, 0.8, 2), WHITE]], 'cat-trunk'));
  const ear = (s, r, h, c, z) => [G.lathe([[r, 0], [r * 0.8, h * 0.45], [r * 0.34, h * 0.85], [0.001, h]]).scale(1, 1, 0.55).rotateZ(-s * 0.38).translate(s * 0.031, 0.028, z), c];
  const whisk = (s, dy, lift) => [G.tube([[s * 0.014, -0.014 + dy, 0.054], [s * 0.05, -0.014 + dy + lift, 0.052], [s * 0.082, -0.022 + dy + lift, 0.038]], 0.0011), 0xd8d4e0];
  const skull = part([[ball(0.05, 0, 0, 0, 1.12, 0.94, 0.95), INK], ear(1, 0.025, 0.052, INK, -0.004), ear(-1, 0.025, 0.052, INK, -0.004), ear(1, 0.015, 0.036, PINK, 0.007), ear(-1, 0.015, 0.036, PINK, 0.007),
    [ball(0.017, -0.012, -0.018, 0.04, 1.1, 0.9, 0.9), WHITE], [ball(0.017, 0.012, -0.018, 0.04, 1.1, 0.9, 0.9), WHITE], [ball(0.013, 0, -0.03, 0.032), WHITE], [ball(0.012, 0, 0.004, 0.044, 0.6, 1.8, 0.6), WHITE], [ball(0.0065, 0, -0.008, 0.056, 1.3, 0.85, 0.8), PINK],
    whisk(1, 0, 0.004), whisk(1, -0.008, -0.004), whisk(-1, 0, 0.004), whisk(-1, -0.008, -0.004), [ball(0.032, 0, -0.034, -0.022), INK]], 'cat-skull');
  const eyes = still(u, [-1, 1].flatMap((s) => [[ball(0.0115, s * 0.022, 0, 0, 1.1, 1, 0.5), 0xc6e04a], [ball(0.0075, s * 0.022, 0, 0.0045, 0.42, 1.15, 0.45), 0x101010], [ball(0.0024, s * 0.022 + 0.004, 0.004, 0.0085), 0xffffff]]), 'cat-eyes', { glow: 0.7 });
  eyes.position.set(0, 0.008 * u, 0.0445 * u);
  const head = joint('cat-head', skull, eyes); head.rotation.order = 'YXZ';
  const leg = (name) => joint(name, part([[G.cyl(0.02, 0.0125, 0.11, 0, -0.055, 0), INK], [ball(0.02, 0, -0.004, 0), INK], [ball(0.0165, 0, -0.113, 0.006, 1, 0.8, 1.25), WHITE]], name));
  const front = [leg('cat-leg-fl'), leg('cat-leg-fr')], hind = [leg('cat-leg-hl'), leg('cat-leg-hr')];
  const thighs = joint('cat-thighs', part([-1, 1].flatMap((s) => [[ball(0.034, s * 0.036, 0.042, 0.004, 0.8, 1.15, 1.3), INK], [ball(0.017, s * 0.043, 0.012, 0.052, 1, 0.75, 1.6), WHITE]]), 'cat-haunches'));
  // the tail: one tube, rebuilt along the points given each frame
  const M = 24, S = 10, geo = new THREE.BufferGeometry(), pos = new Float32Array((M + 1) * S * 3), col = [], idx = [], ink = new THREE.Color(INK), white = new THREE.Color(WHITE);
  for (let i = 0; i <= M; i++) for (let j = 0; j < S; j++) { col.push(...(i > M - 4 ? white : ink).toArray()); if (i < M) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, b, a + S, b, b + S, a + S); } }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  const tail = rimmed(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0x08070a }))); tail.name = 'cat-tail'; tail.frustumCulled = false; group.add(tail);
  const curve = new THREE.CatmullRomCurve3([V3(), V3(), V3(), V3(), V3()]), c = V3(), t = V3(), a = V3(), b = V3();
  function setTail(pts) {
    pts.forEach((p, i) => curve.points[i].set(...p));
    for (let i = 0; i <= M; i++) {
      const s = i / M; curve.getPoint(s, c); curve.getTangent(s, t); a.set(Math.abs(t.x) > 0.9 ? 0 : 1, Math.abs(t.x) > 0.9 ? 1 : 0, 0).cross(t).normalize(); b.crossVectors(t, a);
      const r = (0.018 - 0.004 * s) * (i === M ? 0.2 : i === M - 1 ? 0.75 : 1);
      for (let j = 0; j < S; j++) { const q = (j / S) * Math.PI * 2, k = (i * S + j) * 3, x = Math.cos(q) * r, y = Math.sin(q) * r; pos[k] = (c.x + a.x * x + b.x * y) * u; pos[k + 1] = (c.y + a.y * x + b.y * y) * u; pos[k + 2] = (c.z + a.z * x + b.z * y) * u; }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  }
  // sit, lie, walk (k and phase in cycles), wash 0..1 (the right fore paw to the mouth), yaw / pitch / roll of the head, sway of the tail, tail: own 5 points
  function pose({ sit = 0, lie = 0, walk = 0, phase = 0, wash = 0, lick = 0, yaw = 0, pitch = 0, roll = 0, blink = 0, sway = 0, tail: own = null, mixTail = 1 } = {}) {
    const hy = lerp(lerp(0.118, 0.06, sit), 0.05, lie) + walk * 0.004 * Math.cos(phase * Math.PI * 4), hz = lerp(-0.065, -0.045, sit), ang = sit * 0.92;
    body.position.set(0, hy * u, hz * u); body.rotation.x = -ang;
    const sy = hy + Math.sin(ang) * 0.125, sz = hz + Math.cos(ang) * 0.125, w = phase * Math.PI * 2;
    head.position.set(0, (sy + lerp(0.064, 0.05, lie) - wash * 0.012) * u, (sz + lerp(0.038, 0.06, lie)) * u);
    head.rotation.set(-pitch + wash * (0.42 + 0.18 * lick), yaw - wash * 0.25, roll - wash * 0.2); eyes.scale.y = 1 - 0.9 * Math.max(blink, wash * 0.9);
    front.forEach((l, i) => { const s = i ? -1 : 1, r = i ? wash : 0, len = lerp(lerp(sy - 0.012, 0.1, lie), 0.108, r);
      l.position.set(s * 0.027 * u, lerp(sy, 0.03, lie) * u, (sz + 0.008 + r * 0.025) * u); l.scale.y = len / 0.12;
      l.rotation.set(walk * 0.45 * Math.sin(w + i * Math.PI) - lie * 1.55 - r * (2.12 + 0.16 * lick), 0, -s * r * 0.22); });
    hind.forEach((l, i) => { const s = i ? -1 : 1; l.position.set(s * 0.033 * u, hy * u, (hz + 0.004) * u); l.scale.y = (hy - 0.004) / 0.115; l.rotation.x = walk * 0.45 * Math.sin(w + (i ? 0 : Math.PI)); l.visible = sit < 0.55 && lie < 0.5; });
    const th = Math.max(sit, lie); thighs.visible = th > 0.05; thighs.scale.setScalar(th * u > 0 ? Math.min(1, th * 1.25) : 1); thighs.position.set(0, 0, (hz + 0.008) * u);
    const up = [[0, hy + 0.012, hz - 0.035], [0, hy + 0.05, hz - 0.085], [sway * 0.3, hy + 0.105, hz - 0.1], [sway * 0.7, hy + 0.155, hz - 0.088], [sway * 1.4, hy + 0.185, hz - 0.055]];
    const round = [[0, 0.045, hz - 0.035], [0.05, 0.018, hz - 0.055], [0.085, 0.016, hz + 0.02], [0.065, 0.016, hz + 0.1], [0.025 + sway * 0.8, 0.018 + Math.abs(sway) * 0.4, hz + 0.135]];
    let pts = up.map((p, i) => mix3(p, round[i], Math.max(sit, lie)));
    if (own) pts = pts.map((p, i) => mix3(p, own[i], mixTail));
    setTail(pts);
  }
  pose();
  return { group, pose, rim: uni };
}
