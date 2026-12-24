// Props of q-coaster-grandpa: the red car with brass trim and safety bars, the white wooden track (rails, sleepers and
// trestle posts that run away behind), clouds, the fair far below, the riders' cap, bow tie, wild hair and open mouths.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, ball, V3, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';

const RED = 0xc81e28, DEEP = 0x8e121c, BRASS = 0xe2ae3c, DARK = 0x2a2226;
const rod = (pts, r, c, seg = 24) => [new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V3(...p))), seg, r, 8), c];
export const BAR = { front: [0.398, 0.175], back: [0.55, -0.135] };       // [height, depth] in the car

export function car(u) {
  const list = [
    [rbox(0.9, 0.24, 0.16, 0.075).translate(0, 0.215, 0.245), RED],
    [rbox(0.62, 0.13, 0.11, 0.05).translate(0, 0.16, 0.32), RED],
    [rbox(0.075, 0.27, 0.62, 0.035).translate(-0.425, 0.23, -0.04), RED],
    [rbox(0.075, 0.27, 0.62, 0.035).translate(0.425, 0.23, -0.04), RED],
    [rbox(0.9, 0.4, 0.07, 0.03).translate(0, 0.3, -0.36), DEEP],
    [rbox(0.82, 0.06, 0.58, 0.02).translate(0, 0.1, -0.05), DEEP],
    [rbox(0.82, 0.24, 0.05, 0.022).translate(0, 0.39, -0.11), DEEP],
    [rbox(0.075, 0.22, 0.27, 0.035).translate(-0.425, 0.41, -0.235), RED], [rbox(0.075, 0.22, 0.27, 0.035).translate(0.425, 0.41, -0.235), RED],
    rod([[-0.425, 0.515, -0.36], [-0.425, 0.525, -0.14], [-0.428, 0.37, -0.07]], 0.014, BRASS), rod([[0.425, 0.515, -0.36], [0.425, 0.525, -0.14], [0.428, 0.37, -0.07]], 0.014, BRASS),
    rod([[-0.425, 0.368, -0.34], [-0.43, 0.368, 0.14], [-0.4, 0.34, 0.27], [0, 0.34, 0.325], [0.4, 0.34, 0.27], [0.43, 0.368, 0.14], [0.425, 0.368, -0.34]], 0.016, BRASS, 80),
    rod([[-0.43, 0.135, 0.2], [-0.2, 0.125, 0.33], [0.2, 0.125, 0.33], [0.43, 0.135, 0.2]], 0.01, BRASS, 40),
    rod([[-0.44, 0.5, -0.36], [0, 0.515, -0.36], [0.44, 0.5, -0.36]], 0.016, BRASS),
    [G.cyl(0.05, 0.056, 0.035, 0, 0.215, 0.375, Math.PI / 2, 0, 0, 28), BRASS],
    [ball(0.038, 0, 0.215, 0.39, 1, 1, 0.55), 0xfff2b8],
  ];
  for (const x of [-0.27, 0.27]) list.push(rod([[x - 0.09, 0.21, 0.327], [x, 0.265, 0.33], [x + 0.09, 0.21, 0.327]], 0.008, BRASS));
  for (const [y, z] of [BAR.front, BAR.back]) {
    list.push(rod([[-0.4, y - 0.08, z - 0.02], [-0.385, y, z], [0, y, z + 0.005], [0.385, y, z], [0.4, y - 0.08, z - 0.02]], 0.017, DARK, 48));
    for (const x of [-0.19, 0.19]) list.push([rbox(0.2, 0.048, 0.048, 0.022).translate(x, y, z), BRASS]);
  }
  for (const x of [-0.37, 0.37]) for (const z of [-0.24, 0.2]) {
    list.push([G.cyl(0.072, 0.072, 0.05, x, 0.07, z, 0, 0, Math.PI / 2, 24), DARK], [G.cyl(0.03, 0.03, 0.058, x, 0.07, z, 0, 0, Math.PI / 2, 14), BRASS]);
  }
  return still(u, list, 'coaster-car', { glow: 0.3, roughness: 0.4 });
}

// the white wooden track behind the car. step(slope, travel): slope = how high the far end stands, travel in sleepers
export function track(u) {
  const N = 26, mesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.6, 0.6, 1, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf6efe2, emissive: 0xf6efe2, emissiveIntensity: 0.22, roughness: 0.7 }), N * 8);
  mesh.name = 'wood-track'; mesh.frustumCulled = false;
  const m = new THREE.Matrix4(), X = V3(), Y = V3(), Z = V3(), mid = V3();
  const smooth = (k) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };
  const at = (s, slope) => ({ p: V3(0.82 + 0.66 * smooth(s * 1.7) - 0.86 * smooth((s - 0.5) * 2), 0.06 + slope * s * (1.35 - 0.35 * s), -0.3 - 0.2 * s), w: 0.56 - 0.34 * s });
  let n = 0;
  const bar = (a, b, th) => {
    Z.subVectors(b, a); const len = Z.length(); Z.divideScalar(len || 1);
    X.set(1, 0, 0).addScaledVector(Z, -Z.x); if (X.lengthSq() < 1e-4) X.set(0, 0, 1).addScaledVector(Z, -Z.z); X.normalize(); Y.crossVectors(Z, X);
    m.makeBasis(X.multiplyScalar(th * u), Y.multiplyScalar(th * u), Z.multiplyScalar((len + th * 0.4) * u)).setPosition(mid.addVectors(a, b).multiplyScalar(0.5 * u));
    mesh.setMatrixAt(n++, m);
  };
  const side = (q, k) => V3(q.p.x + k * q.w / 2, q.p.y, q.p.z);
  return { mesh, step(slope, travel) {
    n = 0;
    const f = ((travel % 1) + 1) % 1;
    for (let i = 0; i < N; i++) {
      const q = at(i / N, slope), r = at((i + 1) / N, slope), k = 1 - i / N * 0.6;
      for (const e of [-1, 1]) bar(side(q, e), side(r, e), 0.028 * k);
      const s = at((i + f) / N, slope), show = Math.min(1, f + i);
      bar(side(s, -1.16), side(s, 1.16), 0.022 * k * show + 1e-4);
      // trestle posts and a cross brace every third sleeper, travelling with them
      const j = (i + f) / N, post = i % 3 === 0 ? at(((Math.floor(i / 3) * 3) + f * 1) / N, slope) : null;
      for (const e of [-1, 1]) {
        if (post && j < 1) { const top = side(post, e); bar(V3(top.x + e * 0.02, -0.02, top.z), top, 0.018 * k); } else bar(s.p, s.p, 1e-4);
      }
      if (post) { const a = side(post, -1), b = side(post, 1); bar(V3(a.x, a.y * 0.2, a.z), V3(b.x, b.y * 0.75, b.z), 0.011); bar(V3(a.x, a.y * 0.75, a.z), V3(b.x, b.y * 0.2, b.z), 0.011); } else { bar(s.p, s.p, 1e-4); bar(s.p, s.p, 1e-4); }
    }
    mesh.count = n; mesh.instanceMatrix.needsUpdate = true;
  } };
}

export function clouds(u) {
  const puffs = [[0, 0, 1], [0.07, 0.02, 0.8], [-0.07, -0.005, 0.72], [0.025, 0.04, 0.7], [-0.03, 0.022, 0.62], [0.12, -0.012, 0.52]];
  const HOME = [[0.45, 1.02, 1], [1.33, 0.9, 0.85], [1.0, 1.17, 0.7], [0.3, 0.52, 0.65]];
  const d = many([[new THREE.SphereGeometry(0.058 * u, 12, 9).scale(1, 0.72, 0.5), 0xffffff]], HOME.length * puffs.length, 0.62); d.name = 'clouds';
  return { mesh: d, step(dy, ph) {
    HOME.forEach(([x, y, s], k) => puffs.forEach(([a, b, r], i) =>
      d.set(k * puffs.length + i, (x + a * s + 0.03 * Math.sin(2 * Math.PI * ph + k)) * u, (y + b * s + dy * (0.6 + 0.2 * k)) * u, -0.55 * u, r * s)));
    d.commit();
  } };
}

export function fair(u) {
  const group = new THREE.Group(); group.name = 'fair';
  const list = [];
  const tent = (x, s, a, b) => {
    list.push([lathe([[0.075, 0], [0.072, 0.055], [0.001, 0.056]], 1, 16).scale(s, s, s).translate(x, -0.03, -0.45), 0xfff4e0]);
    list.push([lathe([[0.092, 0], [0.045, 0.045], [0.008, 0.085], [0.001, 0.09]], 1, 16).scale(s, s, s).translate(x, -0.03 + 0.053 * s, -0.45), a]);
    list.push([ball(0.012 * s, x, -0.03 + 0.15 * s, -0.45), b]);
  };
  tent(0.42, 0.9, 0xe4424a, 0xf6c628); tent(0.58, 0.7, 0x2f8fd8, 0xffffff); tent(1.18, 0.75, 0xf6a028, 0xe4424a); tent(1.52, 0.8, 0x39a86a, 0xffffff);
  for (let i = 0; i < 15; i++) list.push([ball(0.035 + 0.02 * rand(i, 3), 0.18 + i * 0.097, -0.03, -0.42, 1, 0.8, 0.6, 9), i % 2 ? 0x4f9a4a : 0x3f8544]);
  for (const e of [-1, 1]) list.push(rod([[0.25 + e * 0.08, -0.02, -0.46], [0.25, 0.19, -0.46]], 0.01, 0xd8dde6, 2));
  group.add(still(u, list, 'fair-ground', { glow: 0.3 }));
  const wheel = new THREE.Group(); wheel.name = 'ferris'; wheel.position.set(0.25 * u, 0.19 * u, -0.46 * u); group.add(wheel);
  const w = [[G.torus(0.14, 0.006, Math.PI * 2, 0, 0, 0), 0xf4f4f8]];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, c = Math.cos(a) * 0.14, s = Math.sin(a) * 0.14;
    w.push(rod([[0, 0, 0], [c, s, 0]], 0.0035, 0xf4f4f8, 1), [ball(0.022, c, s, 0.01, 1, 1, 0.7, 9), [0xe4424a, 0xf6c628, 0x2f8fd8, 0x39a86a][i % 4]]);
  }
  wheel.add(still(u, w, 'ferris-wheel', { glow: 0.35 }));
  return { group, step(dy, ph) { group.position.y = dy * u; wheel.rotation.z = 2 * Math.PI * ph; } };
}

export function flatCap(t, u) {
  const R = t.dims.headR / u, y = t.dims.headY / u;
  const cap = still(u, [
    [ball(R * 1.08, 0, 0, 0, 1, 0.46, 1.06, 22), 0x6d6a58],
    [G.cyl(R * 1.04, R * 1.07, R * 0.16, 0, -R * 0.06, 0, 0, 0, 0, 28), 0x555244],
    [ball(R * 0.6, 0, -R * 0.07, -R * 1.02, 1.1, 0.16, 0.95, 18), 0x6d6a58],
    [ball(R * 0.09, 0, R * 0.5, 0), 0x555244],
  ], 'flat-cap');
  cap.position.set(0, (y + R * 0.8) * u, -0.008 * u); cap.rotation.x = -0.14; t.head.add(cap);
}

export function bowTie(t, u, y, z) {
  const c = 0x2f62c8;
  const tie = still(u, [-1, 1].map((e) => [new THREE.ConeGeometry(0.028, 0.055, 12).rotateZ(e * Math.PI / 2).scale(1, 1, 0.55).translate(e * 0.028, 0, 0), c]).concat([[ball(0.013, 0, 0, 0.004), 0x1f438e]]), 'bow-tie');
  tie.position.set(0, y * u, z * u); t.group.getObjectByName('torso').add(tie);
}

// hair that stands up in the wind (k 0..1), and a mouth wide open (k 0..1)
export function wild(t, u, color, seed) {
  const R = t.dims.headR / u, list = [];
  for (let i = 0; i < 13; i++) {
    const a = (i / 12 - 0.5) * 2.3, h = R * (0.75 + 0.55 * rand(seed, i)), r = R * 0.9;
    const x = Math.sin(a) * r, y = Math.cos(a) * r, z = -0.025 + 0.04 * (i % 3 - 1);
    list.push([new THREE.ConeGeometry(R * 0.17, h, 8).translate(0, h / 2, 0).rotateZ(-a * 0.75).translate(x, y, z), color]);
  }
  const hair = still(u, list, 'wild-hair'); hair.position.y = t.dims.headY; t.head.add(hair);
  const mouth = still(u, [[ball(R * 0.25, 0, 0, 0, 0.9, 1.15, 0.3, 18), 0x5a1620], [ball(R * 0.14, 0, -R * 0.15, R * 0.035, 1.1, 0.6, 0.4), 0xe06a70], [ball(R * 0.13, 0, R * 0.2, R * 0.03, 1.3, 0.3, 0.4), 0xffffff]], 'scream');
  mouth.position.set(0, t.dims.headY - R * 0.45 * u, R * 0.93 * u); t.head.add(mouth);
  return (k, flap = 0) => {
    hair.visible = k > 0.03; hair.scale.set(0.9 + 0.1 * k, k * (1 + flap), 0.9 + 0.1 * k);
    mouth.visible = k > 0.05; mouth.scale.set(k, k * (1 + flap * 0.6), 1);
  };
}
