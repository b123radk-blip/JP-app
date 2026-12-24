// もらう props: a spotted seal (body, head, flippers), silver fish, the fishmonger's counter with crushed ice, a striped
// awning, the harbour water, quay stones and steps, and the rubber apron. Unit space (u = 1) unless said otherwise.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube, lathe, sheet, V3 } from './toy-people-kit.js';
import { AGES, DEPTH, profile, radiusAt } from './toy-people-body.js';
import { rand } from './timeline.js';
import { rbox } from './scene-kit.js';

const SEAL = 0x8e9aab, BELLY = 0xc7ccd4, SPOT = 0x56606f;
// a small rounded pebble (ice, cobbles): few triangles, there are many
function chip(w, h, d) {
  const g = new THREE.SphereGeometry(1, 12, 8), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** 0.5;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
}

function spots(mesh, u, n, seed, r = 0.024) {
  const p = mesh.geometry.attributes.position, c = mesh.geometry.attributes.color, col = new THREE.Color(SPOT), pick = [];
  for (let i = 0; i < n; i++) { const k = Math.floor(rand(i, seed) * p.count); pick.push([p.getX(k), p.getY(k), p.getZ(k), r * u * (0.6 + 0.8 * rand(i, seed + 1))]); }
  const base = new THREE.Color(SEAL);
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(c.getX(i) - base.r) > 0.02) continue;                 // only the grey coat is spotted
    for (const [x, y, z, rr] of pick) if (Math.hypot(p.getX(i) - x, p.getY(i) - y, p.getZ(i) - z) < rr) { c.setXYZ(i, col.r, col.g, col.b); break; }
  }
}

// a round upright seal facing +z, sitting on y = 0; the head is its own group, pivot at the neck (y = 0.36)
export function seal(u) {
  const g = new THREE.Group(); g.name = 'seal';
  // body: rings up a spine that leans back and forth: fat hips, forward chest, neck
  const P = [[0, 0.02, 0.02, -0.03], [0.1, 0.012, 0.11, -0.03], [0.165, 0.06, 0.15, -0.02], [0.17, 0.13, 0.15, -0.005], [0.148, 0.22, 0.132, 0.012], [0.122, 0.3, 0.108, 0.016], [0.1, 0.37, 0.09, 0.012], [0.09, 0.41, 0.08, 0.01], [0.001, 0.45, 0.001, 0.01]];
  const curve = new THREE.CatmullRomCurve3(P.map((p) => V3(p[0], p[1], p[2]))), zc = new THREE.CatmullRomCurve3(P.map((p) => V3(p[3], p[1], 0)));
  const body = sheet(48, 48, (s, t) => { const c = curve.getPoint(t), z = zc.getPoint(t).x, a = s * Math.PI * 2; return [-Math.max(0, c.x) * Math.sin(a), c.y, z + Math.max(0, c.z) * Math.cos(a)]; });
  const belly = sheet(20, 24, (s, t) => { const k = 0.06 + t * 0.7, c = curve.getPoint(k), z = zc.getPoint(k).x, a = (s - 0.5) * 2 * (0.75 * Math.sin(Math.PI * (0.08 + t * 0.84))); return [(c.x + 0.0025) * Math.sin(a), c.y, z + (c.z + 0.0025) * Math.cos(a)]; });
  const tail = [];
  for (const s of [1, -1]) {
    tail.push([pillow(0.07, 0.028, 0.15, 0.9).rotateY(s * 0.95).translate(s * 0.16, 0.017, -0.02), SEAL]);
    tail.push([pillow(0.04, 0.018, 0.07, 0.9).rotateY(s * 1.35).translate(s * 0.23, 0.012, 0.015), SPOT]);
  }
  const trunk = still(u, [[body, SEAL], [belly, BELLY], ...tail], 'seal-body', { roughness: 0.5 }); spots(trunk, u, 46, 3); g.add(trunk);
  // head
  const head = new THREE.Group(); head.name = 'seal-head'; head.position.set(0, 0.4 * u, 0.012 * u); head.rotation.order = 'YXZ'; g.add(head);
  const face = [[ball(0.118, 0, 0.085, 0, 1, 0.95, 0.98, 40), SEAL]];
  for (const s of [1, -1]) {
    face.push([ball(0.044, s * 0.033, 0.053, 0.097, 1.05, 0.85, 0.85, 24), BELLY]);
    for (let i = 0; i < 3; i++) face.push([tube([[s * 0.045, 0.056 - i * 0.012, 0.13], [s * 0.095, 0.062 - i * 0.02, 0.135], [s * 0.14, 0.055 - i * 0.032, 0.115]], 0.0018, 12), 0xf6f6f2]);
    for (let i = 0; i < 5; i++) face.push([ball(0.0036, s * (0.022 + 0.014 * (i % 3)), 0.062 - 0.012 * (i % 2) - i * 0.003, 0.133 - 0.004 * (i % 3)), SPOT]);
  }
  face.push([ball(0.022, 0, 0.08, 0.137, 1.25, 0.8, 0.8, 16), 0x23232b], [tube([[-0.022, 0.028, 0.125], [0, 0.02, 0.132], [0.022, 0.028, 0.125]], 0.0032, 12), 0x4a3a44]);
  const skull = still(u, face, 'seal-face', { roughness: 0.5 }); spots(skull, u, 14, 9, 0.016); head.add(skull);
  const eyes = [];
  for (const s of [1, -1]) {
    const e = still(u, [[ball(0.024, 0, 0, 0, 1, 1.05, 0.7, 20), 0x14121a], [ball(0.0075, 0.007, 0.009, 0.016), 0xffffff]], 'seal-eye', { roughness: 0.2 });
    e.position.set(s * 0.048 * u, 0.112 * u, 0.098 * u); e.rotation.y = s * 0.35; head.add(e); eyes.push(e);
  }
  // flippers: built hanging along -y from the shoulder
  const flips = [1, -1].map((s) => {
    const f = new THREE.Group(); f.name = 'flipper'; f.position.set(s * 0.108 * u, 0.27 * u, 0.045 * u);
    f.add(still(u, [[pillow(0.066, 0.22, 0.034, 0.85).translate(0, -0.095, 0), SEAL], [pillow(0.082, 0.085, 0.028, 0.8).translate(0, -0.185, 0), SPOT]], 'seal-flipper', { roughness: 0.5 }));
    g.add(f); return { f, s };
  });
  return { group: g, head, eyes, flips };
}

// a fish of length len along x, head at -x, tail at +x; origin at its middle
export function fish(u, len = 0.3, tint = 0xb9c6d4) {
  const h = len * 0.27, body = sheet(32, 20, (s, t) => { const x = -0.5 + s * 0.84, r = Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(s * 0.94 + 0.005, 0.72))), 0.8) * 0.5 + 0.05 * s, a = t * Math.PI * 2; return [x * len, r * h * Math.cos(a), r * h * 0.55 * Math.sin(a)]; });
  const back = sheet(24, 8, (s, t) => { const q = 0.06 + s * 0.9, x = -0.5 + q * 0.84, r = Math.pow(Math.sin(Math.PI * Math.pow(q * 0.94 + 0.005, 0.72)), 0.8) * 0.5 + 0.05 * q, a = (t - 0.5) * 1.7; return [x * len, (r * h + 0.0012) * Math.cos(a), (r * h * 0.55 + 0.0012) * Math.sin(a)]; });
  const fin = (sy) => tube([[0.32 * len, 0, 0], [0.42 * len, sy * h * 0.28, 0], [0.5 * len, sy * h * 0.52, 0]], h * 0.1, 10);
  const web = new THREE.Shape(); web.moveTo(0.3 * len, 0.01 * len); web.quadraticCurveTo(0.42 * len, 0.06 * len, 0.51 * len, 0.16 * len); web.quadraticCurveTo(0.44 * len, 0, 0.51 * len, -0.16 * len); web.quadraticCurveTo(0.42 * len, -0.06 * len, 0.3 * len, -0.01 * len);
  const tail = new THREE.ExtrudeGeometry(web, { depth: 0.006, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -0.003);
  const parts = [[body, tint], [back, 0x3f6a86], [tail, 0x5d7f98], [fin(1), 0x5d7f98], [fin(-1), 0x5d7f98],
    [pillow(len * 0.16, h * 0.14, 0.01, 0.9).rotateZ(-0.35).translate(0.02 * len, h * 0.48, 0), 0x5d7f98], [ring(h * 0.33, 0.0022, 0, 0, 0).rotateZ(Math.PI / 2).scale(1, 1, 0.56).translate(-0.27 * len, 0, 0), 0x8496a8]];
  for (const s of [1, -1]) parts.push([ball(h * 0.11, -0.37 * len, h * 0.09, s * h * 0.2), 0xf4f1e4], [ball(h * 0.06, -0.374 * len, h * 0.09, s * h * 0.29), 0x101018]);
  return still(u, parts, 'fish', { roughness: 0.28, glow: 0.32 });
}

// the counter: a wooden stand, a zinc tray heaped with crushed ice, fish lying on it. Origin: floor, middle
export function counter(u) {
  const g = new THREE.Group(); g.name = 'counter';
  const wood = [];
  for (const x of [-0.2, 0.2]) for (const z of [-0.09, 0.09]) wood.push([rbox(0.035, 0.24, 0.035, 0.008).translate(x, 0.12, z), 0x6b4428]);
  for (let i = 0; i < 4; i++) wood.push([rbox(0.46, 0.038, 0.012, 0.004).translate(0, 0.085 + i * 0.047, 0.1), i % 2 ? 0x8a5c34 : 0x7d522e]);
  g.add(still(u, wood, 'counter-wood'));
  const top = new THREE.Group(); top.name = 'counter-top'; top.position.y = 0.255 * u; top.rotation.x = 0.28; g.add(top);
  const tray = [[rbox(0.5, 0.035, 0.27, 0.012), 0x8d9aa6]];
  for (const z of [-0.138, 0.138]) tray.push([rbox(0.52, 0.03, 0.016, 0.007).translate(0, 0.024, z), 0xaab6c2]);
  for (const x of [-0.255, 0.255]) tray.push([rbox(0.016, 0.03, 0.28, 0.007).translate(x, 0.024, 0), 0xaab6c2]);
  for (let i = 0; i < 120; i++) {
    const s = 0.018 + 0.02 * rand(i, 1);
    tray.push([chip(s * 1.4, s * 0.85, s * 1.1).rotateY(rand(i, 2) * 3).rotateZ(rand(i, 3) - 0.5).translate((rand(i, 4) - 0.5) * 0.47, 0.022 + 0.006 * rand(i, 5), (rand(i, 6) - 0.5) * 0.24), rand(i, 7) < 0.5 ? 0xeaf6fb : 0xcfe6f2]);
  }
  top.add(still(u, tray, 'ice-tray', { roughness: 0.2, glow: 0.3 }));
  return { group: g, top };
}

export function awning(u) {
  const g = new THREE.Group(); g.name = 'awning';
  const list = [];
  for (const x of [-0.25, 0.25]) list.push([rbox(0.028, 1.02, 0.028, 0.01).translate(x, 0.51, -0.14), 0x5b6b72]);
  const n = 8, W = 0.6;
  for (let i = 0; i < n; i++) {
    const c = i % 2 ? 0xf3ede0 : 0xc4473a, x0 = -W / 2 + i * W / n;
    list.push([sheet(6, 10, (s, t) => [x0 + s * W / n, 1.09 - 0.11 * t * t - 0.01 * Math.sin(Math.PI * s), -0.2 + 0.24 * t]), c]);
    list.push([sheet(10, 4, (s, t) => [x0 + s * W / n, 0.98 - t * (0.025 + 0.03 * Math.sin(Math.PI * s)), 0.04]), c]);
  }
  list.push([tube([[-W / 2, 0.982, 0.042], [W / 2, 0.982, 0.042]], 0.008), 0x5b6b72]);
  const m = still(u, list, 'awning', { glow: 0.28 }); m.material.side = THREE.DoubleSide; g.add(m);
  return g;
}

// harbour water standing behind the quay: stripes of light that travel
export function water(u, w, h) {
  const U = { ph: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u, 1, 1), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float ph; varying vec2 q; void main(){ float T = 6.2831853, y = q.y;
      vec3 c = mix(vec3(.04,.25,.42), vec3(.30,.66,.80), pow(y, 1.6));
      float a = sin(q.x * 46. + sin(y * 30.) * 2. + T * ph * 2.) * sin(y * 58. - T * ph * 3. + sin(q.x * 9.) * 2.);
      c += smoothstep(.55, .95, a) * vec3(.32,.36,.36) * (1. - y * .4);
      c = mix(c, vec3(.75,.9,.95), smoothstep(.965, 1., y));
      gl_FragColor = vec4(c, smoothstep(0., .04, q.x) * smoothstep(1., .93, q.x));\n#include <colorspace_fragment>\n}` , transparent: true }));
  m.name = 'water'; m.userData.set = (p) => { U.ph.value = p; };
  return m;
}

// wet stones of the quay (flat, leaning a little to the viewer) and three steps down to the water at the left
export function quay(u) {
  const list = [[rbox(1.24, 0.03, 0.56, 0.012).translate(0.8, -0.018, 0), 0x5f6a72]];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 11; i++) {
    const w = 0.108, x = 0.22 + i * 0.112 + (r % 2) * 0.05;
    if (x > 1.38) continue;
    list.push([chip(w * (0.9 + 0.1 * rand(i, r)), 0.016, 0.074).translate(x, -0.006, -0.235 + r * 0.079), [0x8b959c, 0x79848d, 0x9aa1a4, 0x828a8c][(i * 3 + r) % 4]]);
  }
  const m = still(u, list, 'quay', { roughness: 0.3, glow: 0.24 });
  const steps = still(u, [0, 1, 2].map((i) => [rbox(0.11, 0.035 + i * 0.035, 0.09, 0.01).translate(0.22 + i * 0.105, (0.035 + i * 0.035) / 2, -0.25), i % 2 ? 0x8f979b : 0x9ba3a6]), 'steps', { roughness: 0.4 });
  return { stones: m, steps };
}

// a rubber bib apron for an adult toy: add it to t.head.parent (the torso, origin at the hips)
export function apron(u) {
  const A = AGES.adult, P = profile(A), L = A.neck - A.hip;
  const at = (phi, y, lift) => { const r = (y > 0 ? radiusAt(P, y) : A.rh * (1 - y * 0.25)) + lift; return [r * Math.sin(phi), y, r * Math.cos(phi) * DEPTH + (y < 0 ? 0.008 : 0)]; };
  const list = [[sheet(18, 22, (s, t) => { const y = -0.17 + t * (L * 0.72 + 0.17), w = t > 0.7 ? 0.62 : 1.25; return at((s - 0.5) * 2 * w, y, 0.007); }), 0x2f6b52],
    [sheet(14, 2, (s, t) => at((s - 0.5) * 2 * 1.45, 0.022 + t * 0.022, 0.011)), 0x1f4a39],
    [sheet(10, 6, (s, t) => at((s - 0.5) * 0.9, -0.06 + t * 0.065, 0.012)), 0x275c46]];
  for (const s of [1, -1]) list.push([tube([at(s * 0.55, L * 0.72, 0.008), at(s * 0.7, L - 0.035, 0.009), at(s * 0.5, L + 0.005, 0.004)], 0.008), 0x1f4a39]);
  const m = still(u, list, 'apron', { roughness: 0.3, glow: 0.25 }); m.material.side = THREE.DoubleSide;
  return m;
}
