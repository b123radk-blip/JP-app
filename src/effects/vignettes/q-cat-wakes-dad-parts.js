// Props for q-cat-wakes-dad: the wooden bed with its checked quilt (dents under the paws in the shader), the sleeping
// father's head, the fat white cat, the bedside table, the tin bowl and the dawn bedroom. Unit space, scaled by still().
import * as THREE from 'three';
import { still, ball, ring, tube, pillow, lathe, sheet, lerp, smooth, clamp } from './toy-people-kit.js';
import { headParts, SHAPE } from './toy-people-head.js';
import { makeFace, FACES } from './toy-people-face.js';
import { mat, rbox, solid } from './scene-kit.js';

FACES.awake = { size: 1.45, by: 0.16, w: 0.09, o: 0.55, round: 1, up: 0, my: -0.05 };
const SKIN = 0xf2c09a, HAIR = 0x4a2a1a, WHITE = 0xf6f2ec, PINK = 0xf0a0a4;
const P = (u, x, y, z) => new THREE.Vector3(x * u, y * u, z * u);

// the quilt's height along the bed (x in u) and across it
const ALONG = [[0.27, 0.31], [0.36, 0.39], [0.47, 0.34], [0.6, 0.36], [0.74, 0.42], [0.87, 0.39], [0.96, 0.33]];
export function topAt(x) {
  if (x <= ALONG[0][0]) return ALONG[0][1];
  for (let i = 1; i < ALONG.length; i++) if (x <= ALONG[i][0]) return lerp(ALONG[i - 1][1], ALONG[i][1], smooth((x - ALONG[i - 1][0]) / (ALONG[i][0] - ALONG[i - 1][0])));
  return ALONG.at(-1)[1];
}

export function quilt(u) {
  const x0 = 0.27, x1 = 0.96;
  const g = sheet(70, 44, (s, t) => {
    const x = lerp(x0, x1, s), a = t * 4 - 2;               // a: -2 back hem .. 2 front hem
    const z = Math.abs(a) <= 1.4 ? a * 0.17 : Math.sign(a) * (0.238 + 0.022 * Math.min(1, (Math.abs(a) - 1.4) / 0.25));
    const roof = topAt(x), side = smooth((Math.abs(z) - 0.07) / 0.17), drop = Math.max(0, Math.abs(a) - 1.4) / 0.6;
    const y = lerp(roof, 0.275, side) - drop * (a > 0 ? 0.14 : 0.08) + 0.004 * Math.sin(x * 40 + a * 3) * (1 - side);
    return [x * u, y * u, (z + 0.012 * drop * Math.sin(x * 34)) * u];
  });
  if (!g.attributes.uv) {
    const n = g.attributes.position.count, uv = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { uv[i * 2] = (i % 71) / 70; uv[i * 2 + 1] = Math.floor(i / 71) / 44; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
  g.computeVertexNormals();
  const U = { dent: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, uu: { value: u } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 dent[3]; uniform float uu; varying vec3 vAt; varying float vD;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 p = position / uu; vAt = p; vD = 0.;
      for (int i = 0; i < 3; i++) { vec2 d = p.xz - dent[i].xy; vD += dent[i].z * exp(-dot(d, d) / .0032); }
      transformed.y -= vD * uu;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; varying float vD;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      float cx = step(.5, fract(vAt.x / .17)), cz = step(.5, fract((vAt.y - vAt.z * .8) / .13));
      vec3 c = mix(vec3(.025, .05, .14), vec3(.15, .27, .5), (cx + cz) * .5);
      c = mix(c, vec3(.45, .5, .62), step(.93, fract(vAt.x / .17 + .22)) * .6);
      diffuseColor.rgb = c * (1. - vD * 7.);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float band = smoothstep(.028, .008, abs(vAt.x - .56 - vAt.z * .55));
      totalEmissiveRadiance = diffuseColor.rgb * .4 + band * vec3(.55, .2, .03);`);
  };
  const mesh = new THREE.Mesh(g, m); mesh.name = 'quilt'; mesh.userData.dent = U.dent.value;
  return mesh;
}

export function bed(u) {
  const g = new THREE.Group(); g.name = 'bed';
  const wood = mat.wood(u, 0x7a4526, { light: 0.16 });
  g.add(solid(u, wood, 'bed-wood',
    rbox(0.07, 0.62, 0.52, 0.025).translate(1.34, 0.31, -0.01), ball(0.045, 1.34, 0.65, 0.22), ball(0.045, 1.34, 0.65, -0.24),
    rbox(0.055, 0.37, 0.52, 0.02).translate(0.235, 0.185, -0.01), ball(0.036, 0.235, 0.39, 0.22), ball(0.036, 0.235, 0.39, -0.24),
    rbox(1.08, 0.09, 0.03, 0.01).translate(0.78, 0.115, 0.23), rbox(1.08, 0.09, 0.03, 0.01).translate(0.78, 0.115, -0.25)));
  g.add(solid(u, mat.cloth(u, 0xc8cede, { light: 0.18 }), 'mattress', rbox(1.06, 0.12, 0.46, 0.045).translate(0.785, 0.2, -0.01),
    rbox(0.3, 0.11, 0.34, 0.052).translate(1.14, 0.3, -0.03),
    // the turned-down sheet at his chin
    rbox(0.05, 0.035, 0.38, 0.016).rotateZ(-0.3).translate(0.955, 0.335, 0)));
  return g;
}

export function sleeper(u) {
  const R = 0.163, head = new THREE.Group(); head.name = 'dad-head'; head.rotation.order = 'ZXY';
  const hp = headParts(R, { skin: SKIN, hair: 'short', hairColor: HAIR, cap: false });
  const tufts = [[-0.5, 0.85, 0.35, -0.8], [-0.1, 1.06, 0.2, -0.3], [0.3, 1.04, 0.3, 0.5], [0.62, 0.82, 0.15, 1], [0.95, 0.45, 0, 1.3], [-0.9, 0.5, 0.05, -1.2]].map(([x, y, z, a]) =>
    [tube([[x * R, y * R, z * R], [(x + Math.sin(a) * 0.2) * R, (y + 0.2) * R, z * R], [(x + Math.sin(a) * 0.45) * R, (y + 0.24) * R, (z + 0.08) * R]], 0.012), HAIR]);
  const skull = still(u, [[hp.skull.geometry, SKIN], ...hp.list, ...tufts], 'dad-skull');
  skull.geometry.attributes.color.array.set(hp.skull.colors.subarray(0, hp.skull.geometry.attributes.position.count * 3));
  head.add(skull);
  const face = makeFace(u, R, SHAPE, 0x3a2014); head.add(face.object);
  const nose = new THREE.Group(); nose.name = 'dad-nose'; nose.position.copy(P(u, 0, -0.17 * R, 0.99 * R)); head.add(nose);
  nose.add(still(u, [[ball(R * 0.14, 0, 0, 0, 1, 0.95, 0.9), 0xe59a80]], 'nose'));
  const stache = new THREE.Group(); stache.name = 'moustache'; stache.position.copy(P(u, 0, -0.29 * R, 0.99 * R)); head.add(stache);
  stache.add(still(u, [-1, 1].flatMap((s) => Array.from({ length: 8 }, (_, i) => { const k = i / 7; return [ball(R * (0.085 - 0.05 * k), s * R * (0.04 + 0.3 * k), -R * 0.07 * Math.sin(k * 2.4), -R * 0.11 * k * k, 1, 0.85, 0.75, 12), HAIR]; })), 'stache'));
  // the eye under a lifted lid (its own open eye, laid over the closed one)
  const eye = new THREE.Group(); eye.name = 'lifted-eye'; head.add(eye);
  eye.add(still(u, [[ball(R * 0.17, 0, 0, 0, 1.05, 1, 0.3, 28), 0xffffff], [ring(R * 0.17, R * 0.022).rotateX(Math.PI / 2), 0x7a4030]], 'eye-white', { glow: 0.35 }));
  const pupil = still(u, [[ball(R * 0.085, 0, 0, R * 0.055, 1, 1.1, 0.35, 20), 0x1a0e0a], [ball(R * 0.025, R * 0.03, R * 0.035, R * 0.095), 0xffffff]], 'pupil'); eye.add(pupil);
  return { head, face, nose, stache, eye, pupil, R };
}

// the cat faces +z; its parts are placed each frame by poseCat
export function cat(u) {
  const group = new THREE.Group(); group.name = 'cat';
  const body = new THREE.Group(); body.name = 'cat-body'; group.add(body);
  body.add(still(u, [[ball(0.1, 0, 0, -0.025, 1.02, 0.95, 1.28, 30), WHITE], [ball(0.085, 0, 0.008, 0.055, 1, 1, 0.95, 24), WHITE]], 'cat-trunk', { glow: 0.22 }));
  const head = new THREE.Group(); head.name = 'cat-head'; head.rotation.order = 'YXZ'; group.add(head);
  const ear = (s) => new THREE.LatheGeometry([[0.033, 0], [0.028, 0.025], [0.015, 0.05], [0.0001, 0.064]].map(([a, b]) => new THREE.Vector2(a, b)), 20).scale(1, 1, 0.55).rotateZ(-s * 0.38).translate(s * 0.048, 0.052, -0.005);
  const inner = (s) => new THREE.LatheGeometry([[0.019, 0], [0.013, 0.024], [0.0001, 0.04]].map(([a, b]) => new THREE.Vector2(a, b)), 16).scale(1, 1, 0.35).rotateZ(-s * 0.38).translate(s * 0.05, 0.059, 0.012);
  head.add(still(u, [[ball(0.082, 0, 0, 0, 1.12, 0.94, 0.95, 30), WHITE], [ball(0.028, -0.022, -0.028, 0.064, 1.1, 0.85, 0.9), WHITE], [ball(0.028, 0.022, -0.028, 0.064, 1.1, 0.85, 0.9), WHITE],
    [ball(0.011, 0, -0.012, 0.09, 1.3, 0.9, 0.8), PINK], [tube([[0, -0.018, 0.092], [-0.012, -0.034, 0.088], [-0.025, -0.03, 0.084]], 0.003), 0x8a5a5a], [tube([[0, -0.018, 0.092], [0.012, -0.034, 0.088], [0.025, -0.03, 0.084]], 0.003), 0x8a5a5a],
    ...[-1, 1].flatMap((s) => [[ear(s), WHITE], [inner(s), PINK], ...[0, 1, 2].map((i) => [tube([[s * 0.035, -0.024 - i * 0.009, 0.082], [s * 0.085, -0.018 - i * 0.017, 0.075], [s * 0.135, -0.022 - i * 0.026, 0.055]], 0.0017), 0xd8d4d0])])], 'cat-face', { glow: 0.22 }));
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.name = 'cat-eye'; e.position.copy(P(u, s * 0.034, 0.012, 0.074)); e.rotation.y = s * 0.3; head.add(e);
    e.add(still(u, [[ball(0.019, 0, 0, 0, 1, 1, 0.45, 20), 0xf0b628], [ball(0.008, 0, 0, 0.009, 0.65, 1.7, 0.4), 0x1a1208], [ball(0.004, 0.005, 0.006, 0.012), 0xffffff]], 'iris', { glow: 0.5 }));
    const lid = new THREE.Group(); lid.name = 'lid'; e.add(lid);
    lid.add(still(u, [[pillow(0.044, 0.018, 0.012, 0.8).translate(0, 0, 0.008), WHITE], [tube([[-0.019, -0.008, 0.014], [0, -0.011, 0.016], [0.019, -0.008, 0.014]], 0.003), 0x6a5050]], 'lid', { glow: 0.22 }));
    return { e, lid };
  });
  const tail = new THREE.Group(); tail.name = 'cat-tail'; group.add(tail);
  tail.add(still(u, [[tube([[0, 0, 0], [0.03, -0.02, -0.09], [0.1, -0.02, -0.08], [0.14, -0.01, 0.01]], 0.027, 40), WHITE], [ball(0.027, 0.14, -0.01, 0.01), WHITE]], 'tail', { glow: 0.22 }));
  const legGeo = new THREE.CylinderGeometry(0.028, 0.033, 1, 18, 1, true).translate(0, 0.5, 0);
  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => {
    const limb = still(u, [[legGeo.clone(), WHITE]], 'cat-leg', { glow: 0.22 }); limb.geometry.scale(1, 1 / u, 1);
    const top = still(u, [[ball(z > 0 ? 0.034 : 0.056, 0, 0, 0, 0.85, 1, 1.1, 20), WHITE]], 'cat-hip', { glow: 0.22 });
    const paw = still(u, [[ball(0.034, 0, 0, 0.008, 1, 0.75, 1.2, 22), WHITE], ...[-1, 0, 1].map((i) => [tube([[i * 0.012, -0.008, 0.044], [i * 0.012, 0.012, 0.042]], 0.0022), 0xc8bcbc])], 'cat-paw', { glow: 0.22 });
    group.add(limb, top, paw); return { x, z, limb, top, paw };
  });
  return { group, body, head, eyes, tail, legs };
}

// sit 0 walking .. 1 sitting; paws: overrides in the cat's own frame (u); steps: walk phase, k its amount
const Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
export function poseCat(c, u, { sit = 0, step = 0, walk = 0, reach = [null, null], breathe = 0, lean = 0 }) {
  c.body.position.copy(P(u, 0, lerp(0.145, 0.15, sit), lerp(-0.02, -0.035, sit)));
  c.body.rotation.x = -0.75 * sit + 0.25 * lean; c.body.position.z += 0.03 * lean * u; c.body.scale.set(1 + 0.02 * breathe, 1 + 0.025 * breathe, 1);
  c.head.position.copy(P(u, 0, lerp(0.225, 0.3, sit), lerp(0.13, 0.055, sit) + 0.035 * lean)); c.head.position.y -= 0.025 * lean * u;
  c.tail.position.copy(P(u, 0, lerp(0.17, 0.065, sit), lerp(-0.14, -0.12, sit)));
  c.legs.forEach((l, i) => {
    const f = step * Math.PI * 2 + (l.x * l.z > 0 ? 0 : Math.PI), front = l.z > 0;
    const hip = P(u, l.x * (front ? 0.048 : lerp(0.06, 0.082, sit)), front ? lerp(0.13, 0.175, sit) - 0.045 * lean : lerp(0.12, 0.07, sit), front ? lerp(0.085, 0.07, sit) + 0.04 * lean : -0.08);
    let paw = P(u, l.x * (front ? 0.048 : lerp(0.062, 0.098, sit)), 0.028 + walk * 0.04 * Math.max(0, Math.cos(f)), (front ? 0.11 : lerp(-0.1, 0.02, sit)) + walk * 0.045 * Math.sin(f));
    const r = front ? reach[i] : null;
    if (r && r.k > 0) { paw.lerp(r.at.clone().multiplyScalar(u), r.k); paw.y += Math.sin(r.k * Math.PI) * 0.045 * u; }
    l.paw.position.copy(paw); l.top.position.copy(hip);
    D.subVectors(paw, hip); const len = D.length();
    l.limb.position.copy(hip); l.limb.quaternion.setFromUnitVectors(Y, D.normalize()); l.limb.scale.set(1, len, 1);
  });
}

export function bowl(u) {
  const prof = [[0.0001, 0.006], [0.042, 0.006], [0.062, 0.045], [0.072, 0.05], [0.074, 0.043], [0.058, 0.03], [0.048, 0], [0.0001, 0]];
  return still(u, [[lathe(prof), 0x8793a8], [ring(0.072, 0.006, 0, 0.048, 0), 0xe4ecf6], [ball(0.046, 0, 0.012, 0, 1, 0.12, 1, 20), 0x3c465a]], 'tin-bowl', { glow: 0.3, roughness: 0.3 });
}

export function nightTable(u, h) {
  const g = new THREE.Group(); g.name = 'night-table';
  g.add(solid(u, mat.wood(u, 0x8a5430, { light: 0.16 }), 'table', rbox(0.2, 0.03, 0.15, 0.012).translate(0, h - 0.015, 0),
    ...[-0.072, 0.072].flatMap((x) => [-0.048, 0.048].map((z) => rbox(0.024, h - 0.03, 0.024, 0.008).translate(x, (h - 0.03) / 2, z))),
    rbox(0.15, 0.065, 0.11, 0.008).translate(0, h - 0.065, 0)));
  g.add(solid(u, mat.metal(0xc8a050), 'knob', ball(0.012, 0, h - 0.065, 0.062)));
  return g;
}

// dark blue wall, a window at sunrise with curtains, a picture-less calm; plank floor
export function bedroom(u) {
  const g = new THREE.Group(); g.name = 'room';
  g.add(solid(u, mat.plaster(u, 0x2c3a62), 'wall', rbox(1.18, 1.05, 0.02, 0.006).translate(0.87, 0.525, -0.4)),
    solid(u, mat.wood(u, 0x4a3450), 'floor', rbox(1.22, 0.03, 0.9, 0.006).translate(0.84, -0.016, 0.04)));
  const X = 0.58, W = [];
  W.push([pillow(0.36, 0.38, 0.015, 0.25).translate(X, 0.79, -0.392), 0x151c38], [ball(0.06, X + 0.04, 0.66, -0.386, 1, 1, 0.08), 0xffd070]);
  W.push([pillow(0.3, 0.1, 0.012, 0.3).translate(X, 0.66, -0.388), 0xf08a48], [pillow(0.3, 0.09, 0.012, 0.3).translate(X, 0.745, -0.389), 0xc0648a], [pillow(0.3, 0.14, 0.012, 0.3).translate(X, 0.85, -0.39), 0x4a5ca0]);
  for (const x of [-0.165, 0, 0.165]) W.push([tube([[X + x, 0.605, -0.378], [X + x, 0.975, -0.378]], 0.011), 0x9a8aa0]);
  for (const y of [0.605, 0.79, 0.975]) W.push([tube([[X - 0.17, y, -0.378], [X + 0.17, y, -0.378]], 0.012), 0x9a8aa0]);
  g.add(still(u, W, 'window', { glow: 0.75 }));
  const C = [[tube([[X - 0.27, 1.01, -0.36], [X + 0.27, 1.01, -0.36]], 0.012), 0x2a2030]];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const x = X + s * (0.2 + i * 0.026);
    C.push([tube([[x - s * 0.02, 0.99, -0.362], [x, 0.78, -0.355 + (i % 2) * 0.012], [x + s * 0.012, 0.5, -0.36]], 0.019), i % 2 ? 0x7a3450 : 0x8c3e5a]);
  }
  g.add(still(u, C, 'curtains', { glow: 0.25 }));
  return g;
}
