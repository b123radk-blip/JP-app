// Props of q-if-i-had-wings: an ostrich (solid, or the same bird drawn only in light), the savannah with its flat-topped tree, clouds,
// swallows, and the sea, beach and palm drawn in light.
import * as THREE from 'three';
import { still, tube } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { merge } from '../pieces/shape-kit.js';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
// see-through pale blue with a bright rim: the line it is drawn with
export function lightMat() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.FrontSide, uniforms: { k: { value: 1 } },
    vertexShader: 'varying vec3 n, e; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = -p.xyz; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'uniform float k; varying vec3 n, e; void main(){ float r = 1. - abs(dot(normalize(n), normalize(e))); float rim = smoothstep(.38, .8, r); gl_FragColor = vec4(mix(vec3(.55,.82,1.), vec3(1.), rim), (.2 + .78 * rim) * k);\n#include <colorspace_fragment>\n}' });
}
// lines of light that draw themselves (k 0..1 along every line)
export function lineMat(color = 0xf2fbff) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 }, a: { value: 1 }, c: { value: new THREE.Color(color) } },
    vertexShader: 'varying float s; void main(){ s = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k, a; uniform vec3 c; varying float s; void main(){ if (s > k) discard; gl_FragColor = vec4(c, a);\n#include <colorspace_fragment>\n}' });
}
const line = (pts, r, n = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), n, r, 6);

const BLACK = 0x231e24, WHITE = 0xf1ede2, SKIN = 0xd3a08c, BEAK = 0xe0a878;

// faces +x, feet at y = 0, about 0.76 tall (u = 1, scaled by u)
export function ostrich(u, ghost = false) {
  const group = new THREE.Group(), body = new THREE.Group(); group.name = ghost ? 'ghost' : 'ostrich'; body.name = 'body'; group.add(body); group.scale.setScalar(u);
  const lm = ghost ? lightMat() : null, edge = ghost ? lineMat() : null, mats = ghost ? [lm, edge] : [];
  const piece = (name, list, parent, glow = 0.24) => {
    let m;
    if (ghost) { const g = list.map(([x]) => (x.index ? x : x.setIndex([...Array(x.attributes.position.count).keys()]))); m = new THREE.Mesh(g.length > 1 ? merge(g) : g[0], lm); }
    else m = still(1, list, name, { glow });
    m.name = name; m.frustumCulled = false; parent.add(m); return m;
  };
  // the body: a black fluff of feathers, white tail plumes
  const E = [0.14, 0.105, 0.095], core = [[new THREE.SphereGeometry(1, 36, 24).scale(...E), BLACK]];
  if (!ghost) for (let i = 0; i < 230; i++) {
    const y = 1 - 2 * ((i + 0.5) / 230), r = Math.sqrt(1 - y * y), a = (i * 0.7549 % 1) * Math.PI * 2, p = V(Math.cos(a) * r * E[0], y * E[1], Math.sin(a) * r * E[2]);
    core.push([new THREE.SphereGeometry(0.026, 8, 6).scale(1.35, 0.55, 0.9).rotateZ(0.35 + (i * 0.5698 % 1) * 0.5).translate(p.x, p.y, p.z), i % 4 ? BLACK : 0x342c34]);
  }
  const tail = [];
  for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 2.1; tail.push([new THREE.SphereGeometry(0.03, 14, 10).scale(2.1, 0.55, 0.6).translate(0.045, 0, 0).rotateZ(Math.PI - 0.55 + a * 0.5).rotateY((i % 3 - 1) * 0.45).translate(-0.12, 0.02 + (i % 2) * 0.014, 0), WHITE]); }
  piece('torso', [...core, ...tail], body, 0.26);
  // wings, hinged at the shoulder: the real one tiny, the drawn one enormous
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = `wing-${s > 0 ? 'near' : 'far'}`; w.position.set(0.02, 0.02, s * 0.082); body.add(w);
    if (!ghost) {
      const list = [[new THREE.SphereGeometry(0.06, 20, 14).scale(1.15, 0.55, 0.28).translate(-0.045, -0.012, s * 0.012), BLACK]];
      for (let i = 0; i < 6; i++) list.push([new THREE.SphereGeometry(0.02, 12, 8).scale(2, 0.55, 0.45).translate(-0.03, 0, 0).rotateZ(0.1 + i * 0.13).translate(-0.06 - i * 0.004, -0.02 - i * 0.008, s * (0.022 + i * 0.001)), WHITE]);
      piece(`${w.name}-feathers`, list, w);
    } else {
      const P = [[0.07, 0], [0.04, 0.17], [-0.02, 0.33], [-0.1, 0.46], [-0.105, 0.37], [-0.165, 0.39], [-0.14, 0.31], [-0.2, 0.3], [-0.16, 0.23], [-0.2, 0.19], [-0.15, 0.14], [-0.17, 0.09], [-0.11, 0.05], [-0.08, 0]];
      const sh = new THREE.Shape(); P.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
      const g = new THREE.ShapeGeometry(sh).rotateX(s * Math.PI / 2);
      const fill = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xb8defc, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })); w.add(fill); mats.push(fill.material);
      const to = ([x, y]) => [x, 0, s * y], lines = [line([...P, P[0]].map(to), 0.0055, 140)];
      for (const [x, y] of [[-0.1, 0.44], [-0.16, 0.37], [-0.19, 0.29], [-0.19, 0.2], [-0.15, 0.12]]) lines.push(line([[0.03, 0, s * 0.03], [-0.02, 0.002, s * y * 0.55], [x + 0.012, 0, s * (y - 0.012)]], 0.0028, 20));
      w.add(new THREE.Mesh(merge(lines), edge));
    }
    return w;
  });
  // neck and legs: tubes rewritten along curves each frame, all one mesh
  const NS = 26, NR = 12, TUBES = 5, per = (NS + 1) * (NR + 1), npos = new Float32Array(per * TUBES * 3), nnor = new Float32Array(npos.length), ncol = new Float32Array(npos.length), idx = [];
  for (let n = 0; n < TUBES; n++) {
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = n * per + i * (NR + 1) + j, b = a + NR + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const c = new THREE.Color(n === 1 || n === 3 ? BLACK : SKIN); for (let i = 0; i < per; i++) ncol.set([c.r, c.g, c.b], (n * per + i) * 3);
  }
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(npos, 3)); ng.setAttribute('normal', new THREE.BufferAttribute(nnor, 3)); ng.setAttribute('color', new THREE.BufferAttribute(ncol, 3)); ng.setIndex(idx);
  const limbs = new THREE.Mesh(ng, ghost ? lm : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, emissive: 0x6a4a40, emissiveIntensity: 0.22 })); limbs.name = 'neck-and-legs'; limbs.frustumCulled = false; group.add(limbs);
  const tubeAt = (n, curve, radius) => {
    for (let i = 0; i <= NS; i++) {
      const t = i / NS; curve.getPoint(t, P); curve.getTangent(t, T); A.set(0, 0, 1).addScaledVector(T, -T.z).normalize(); B.crossVectors(T, A);
      const r = radius(t);
      for (let j = 0; j <= NR; j++) { const a = j / NR * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a), k = (n * per + i * (NR + 1) + j) * 3, nx = A.x * ca + B.x * sa, ny = A.y * ca + B.y * sa, nz = A.z * ca + B.z * sa; npos.set([P.x + nx * r, P.y + ny * r, P.z + nz * r], k); nnor.set([nx, ny, nz], k); }
    }
  };
  // head: big eyes with lids and lashes, a flat beak
  const head = new THREE.Group(); head.name = 'head'; group.add(head);
  piece('skull', [[new THREE.SphereGeometry(0.048, 28, 20).scale(1.12, 0.95, 0.95), SKIN], [new THREE.SphereGeometry(0.036, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1.7, 0.42, 0.85).translate(0.076, -0.008, 0), BEAK]], head);
  const jaw = new THREE.Group(); jaw.position.set(0.036, -0.014, 0); head.add(jaw);
  piece('jaw', [[new THREE.SphereGeometry(0.03, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.75, 0.42, 0.8).translate(0.038, 0, 0), 0xc08860]], jaw);
  const eyes = new THREE.Group(); eyes.name = 'eyes'; eyes.position.set(0.016, 0.01, 0); head.add(eyes);
  const lids = new THREE.Group(), shutLines = new THREE.Group(); eyes.add(lids, shutLines);
  if (ghost) eyes.add(new THREE.Mesh(merge([-1, 1].map((s) => line([[-0.018, 0, s * 0.056], [0, 0.011, s * 0.06], [0.02, 0, s * 0.056]], 0.004, 16))), edge));
  else {
    const open = [], lid = [], shutL = [];
    for (const s of [-1, 1]) {
      const z = s * 0.036;
      open.push([new THREE.SphereGeometry(0.022, 20, 16).translate(0, 0, z), 0xfbf8f0], [new THREE.SphereGeometry(0.0138, 16, 12).translate(0.005, 0, z + s * 0.012), 0x2a1810], [new THREE.SphereGeometry(0.0042, 8, 6).translate(0.012, 0.006, z + s * 0.024), 0xffffff]);
      for (const a of [-0.8, -0.27, 0.27, 0.8]) open.push([tube([[Math.sin(a) * 0.018, 0.014, z + s * Math.cos(a) * 0.018], [Math.sin(a) * 0.033, 0.027, z + s * Math.cos(a) * 0.03], [Math.sin(a) * 0.041, 0.043, z + s * Math.cos(a) * 0.033]], 0.0028), 0x141014]);
      lid.push([new THREE.SphereGeometry(0.0275, 20, 16).translate(0, 0, z), SKIN]);
      shutL.push([tube([[-0.025, -0.002, z + s * 0.015], [0, -0.01, z + s * 0.0295], [0.025, -0.002, z + s * 0.015]], 0.003), 0x3a2420]);
    }
    piece('eyes-open', open, eyes, 0.35); piece('lids', lid, lids); piece('lid-lines', shutL, shutLines);
  }
  // two-toed feet (the legs are part of the tubes)
  const feetM = [-1, 1].map((s) => piece(`foot-${s > 0 ? 'near' : 'far'}`, [[new THREE.SphereGeometry(0.018, 16, 10).scale(2.6, 0.6, 0.9).translate(0.028, 0, 0), SKIN], [new THREE.SphereGeometry(0.011, 12, 8).scale(2.2, 0.7, 0.8).translate(0.012, -0.002, s * 0.022), SKIN], [new THREE.ConeGeometry(0.007, 0.018, 10).rotateZ(-Math.PI / 2).translate(0.078, -0.002, 0), 0x6a4a3a]], group));
  const up = new THREE.LineCurve3(V(0, 0), V(0, 1)), low = new THREE.LineCurve3(V(0, 0), V(0, 1));
  const c = new THREE.CubicBezierCurve3(V(0, 0), V(0, 0), V(0, 0), V(0, 0)), T = V(0, 0), A = V(0, 0), B = V(0, 0), P = V(0, 0);
  return {
    group, mats,
    // o: by (body height), head [x, y, z], yaw, pitch of the head, beak 0..1, shut 0..1, wing angle, wingSize, feet [[x, y], [x, y]]
    pose({ by = 0.37, head: h = [0.19, 0.72, 0], yaw = 0, pitch = 0, beak = 0, shut = 0, wing = -0.15, wingSize = 1, feet = [[-0.035, 0], [0.045, 0]] }) {
      body.position.set(0, by, 0);
      c.v0.set(0.095, by + 0.025, 0); c.v3.set(h[0] - 0.02, h[1] - 0.018, h[2]); c.v1.set(0.21, by + 0.05, h[2] * 0.2); c.v2.set(c.v3.x - 0.07, lerpY(by, c.v3.y), c.v3.z * 0.8);
      c.updateArcLengths(); tubeAt(0, c, (t) => 0.02 + 0.024 * Math.pow(1 - t, 3) + 0.004 * t * t);
      head.position.set(...h); head.rotation.set(0, yaw, pitch, 'YZX'); jaw.rotation.z = -0.55 * beak;
      lids.visible = shutLines.visible = !ghost && shut > 0.03; lids.scale.set(1, Math.max(0.02, shut), 1); shutLines.visible = !ghost && shut > 0.85;
      wings.forEach((w, i) => { w.rotation.x = -(i ? 1 : -1) * wing; w.scale.setScalar(wingSize); });
      feetM.forEach((foot, i) => {
        const z = i ? 1 : -1, hip = V(-0.02, by - 0.045, z * 0.048), ankle = V(feet[i][0], feet[i][1] + 0.014, z * 0.052), mid = hip.clone().add(ankle).multiplyScalar(0.5), d = hip.distanceTo(ankle), bend = Math.sqrt(Math.max(0, 0.19 * 0.19 - d * d / 4));
        const out = V(-(hip.y - ankle.y), hip.x - ankle.x, 0).normalize(); if (out.x > 0) out.negate(); const knee = mid.addScaledVector(out, bend * 0.8);
        up.v1.copy(hip); up.v2.copy(knee); low.v1.copy(knee).lerp(hip, 0.04); low.v2.copy(ankle);
        tubeAt(1 + i * 2, up, (t) => (t > 0.96 ? 0.012 : 0.037 - 0.018 * t)); tubeAt(2 + i * 2, low, (t) => (t < 0.1 ? 0.02 : 0.0165 - 0.0045 * t));
        foot.position.copy(ankle); foot.rotation.z = -Math.min(1.1, feet[i][1] * 3);
      });
      ng.attributes.position.needsUpdate = ng.attributes.normal.needsUpdate = true;
    },
  };
}
const lerpY = (a, b) => a + (b - a) * 0.6;

export function savannah(u) {
  const list = [[rbox(1.22, 0.05, 0.7, 0.018).translate(0.81, -0.028, -0.04), 0xc99a46]];
  for (let i = 0; i < 150; i++) { const x = 0.23 + ((i * 0.7549) % 1) * 1.16, z = -0.36 + ((i * 0.5698) % 1) * 0.6, h = 0.03 + 0.04 * ((i * 0.3819) % 1);
    for (let j = -1; j <= 1; j++) list.push([new THREE.ConeGeometry(0.0045, h * (j ? 0.75 : 1), 5).translate(0, h * 0.4, 0).rotateZ(j * 0.4).translate(x + j * 0.008, -0.004, z), [0xe8c468, 0xd6aa4c, 0xf0d688][(i + j + 3) % 3]]); }
  return still(u, list, 'savannah', { glow: 0.24 });
}
export function acacia(u) {
  const W = 0x6a4a30, list = [[tube([[0, 0, 0], [0.012, 0.12, 0], [-0.008, 0.24, 0]], 0.022), W]];
  for (const [x, y] of [[-0.13, 0.4], [0.02, 0.43], [0.13, 0.39]]) list.push([tube([[-0.006, 0.21, 0], [x * 0.55, 0.33, 0], [x, y, 0]], 0.01), W]);
  for (const [x, y, z, s] of [[-0.13, 0.42, 0, 1], [0.02, 0.46, -0.02, 1.15], [0.14, 0.41, 0.01, 0.9], [-0.04, 0.42, 0.06, 0.8], [0.08, 0.44, -0.06, 0.8]]) {
    list.push([new THREE.SphereGeometry(0.1 * s, 24, 14).scale(1, 0.26, 0.75).translate(x, y, z), 0x5f7a30]);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; list.push([new THREE.SphereGeometry(0.026 * s, 10, 8).scale(1, 0.55, 1).translate(x + Math.cos(a) * 0.085 * s, y + 0.008 + (i % 3) * 0.006, z + Math.sin(a) * 0.062 * s), i % 2 ? 0x6e8a38 : 0x52702a]); }
  }
  return still(u, list, 'acacia', { glow: 0.22 });
}
export function clouds(u, at) {
  const list = [];
  for (const [cx, cy, cz, s] of at) for (const [x, y, r] of [[-0.07, 0, 0.035], [-0.03, 0.018, 0.05], [0.025, 0.012, 0.046], [0.07, -0.002, 0.032], [0.0, -0.006, 0.042]]) list.push([new THREE.SphereGeometry(r * s, 20, 14).scale(1.15, 0.78, 0.7).translate(cx + x * s, cy + y * s, cz), 0xffffff]);
  return still(u, list, 'clouds', { glow: 0.5 });
}
// a swallow seen from below: crescent wings and a forked tail, flying towards +x
export function swallowShape(u) {
  const s = new THREE.Shape(); s.moveTo(0.042, 0); s.quadraticCurveTo(0.02, 0.012, 0.012, 0.012); s.quadraticCurveTo(0.008, 0.055, -0.035, 0.085); s.quadraticCurveTo(-0.01, 0.045, -0.012, 0.01); s.lineTo(-0.068, 0.022); s.lineTo(-0.04, 0);
  s.lineTo(-0.068, -0.022); s.lineTo(-0.012, -0.01); s.quadraticCurveTo(-0.01, -0.045, -0.035, -0.085); s.quadraticCurveTo(0.008, -0.055, 0.012, -0.012); s.quadraticCurveTo(0.02, -0.012, 0.042, 0);
  return [[new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.002, bevelSegments: 1 }).scale(u, u, u), 0x1c2444]];
}
// the sea, the beach and a palm, in lines of light; x 0.64..1.38
export function drawnSea(u) {
  const group = new THREE.Group(); group.name = 'drawn-sea';
  const mats = [lineMat(), lineMat(0x8fe0ff), lineMat(0xffe9a8)];
  const add = (m, geos) => { const x = new THREE.Mesh(merge(geos).scale(u, u, u), m); x.frustumCulled = false; group.add(x); };
  const waves = [];
  for (let r = 0; r < 5; r++) { const y = 0.07 + r * 0.062, x0 = 0.67 + (r % 2) * 0.035, pts = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([x0 + t * (0.47 - r * 0.015), y + Math.max(0, Math.sin(t * Math.PI * (7 - r * 0.6))) * (0.03 - r * 0.003), 0.14 - r * 0.045]); }
    waves.push(line(pts, 0.0048 - r * 0.0003, 80)); }
  add(mats[1], waves);
  add(mats[2], [line([[0.68, 0.015, 0.18], [0.86, 0.04, 0.19], [1.04, 0.035, 0.17], [1.14, 0.07, 0.16], [1.3, 0.06, 0.15]], 0.0055, 60), line([[1.06, 0.012, 0.2], [1.18, 0.03, 0.19], [1.28, 0.022, 0.18]], 0.004, 24)]);
  const X = 1.14, Y = 0.47, palm = [line([[X - 0.02, 0.06, 0.16], [X + 0.025, 0.2, 0.16], [X + 0.025, 0.34, 0.16], [X - 0.006, Y, 0.16]], 0.007, 40), line([[X + 0.022, 0.06, 0.16], [X + 0.058, 0.2, 0.16], [X + 0.054, 0.34, 0.16], [X + 0.012, Y, 0.16]], 0.0055, 40)];
  for (const y of [0.13, 0.2, 0.27, 0.34, 0.41]) palm.push(line([[X + 0.008, y + 0.004, 0.16], [X + 0.025, y - 0.008, 0.165], [X + 0.048, y + 0.004, 0.16]], 0.003, 8));
  for (const [dx, dy, up] of [[-0.17, -0.07, 0.07], [-0.13, 0.05, 0.09], [-0.02, 0.12, 0.09], [0.12, 0.06, 0.085], [0.14, -0.08, 0.07]]) {
    const q = new THREE.QuadraticBezierCurve3(V(X, Y, 0.16), V(X + dx * 0.45, Y + up * 1.5, 0.16), V(X + dx, Y + dy, 0.16));
    palm.push(new THREE.TubeGeometry(q, 30, 0.0048, 6));
    for (let i = 2; i < 10; i++) { const a = q.getPoint(i / 10.5), t = q.getTangent(i / 10.5); palm.push(line([[a.x, a.y, a.z], [a.x + t.x * 0.022 + t.y * 0.008 * Math.sign(dx), a.y + t.y * 0.022 - 0.028, a.z]], 0.0024, 4)); }
  }
  add(mats[0], palm);
  return { group, set(k, a) { mats.forEach((m) => { m.uniforms.k.value = k; m.uniforms.a.value = a; }); group.visible = k > 0.005 && a > 0.005; } };
}
