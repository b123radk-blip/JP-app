// Props for 急行: the express, the old local car, the country station and its fields. Unit space (u = 1) unless said.
import * as THREE from 'three';
import { still, ball, tube, pillow, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rand } from './timeline.js';
const cyl = (r, h, x, y, z, seg = 12) => new THREE.CylinderGeometry(r, r, h, seg).translate(x, y, z);
const wheel = (r, x, y, z) => new THREE.CylinderGeometry(r, r, 0.022, 20).rotateX(Math.PI / 2).translate(x, y, z);

export const LEN = 4.4;   // the express: nose at x 0, tail at x LEN
export function express(u) {
  const N = 140, M = 32, pos = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, x = LEN * (s < 0.5 ? 0.5 * (2 * s) ** 1.6 : 1 - 0.5 * (2 * (1 - s)) ** 1.6);
    const nose = Math.min(1, x / 0.55), tail = Math.min(1, (LEN - x) / 0.25), k = Math.sin(nose * Math.PI / 2) ** 0.8;
    const h = 0.035 + 0.355 * k * (0.75 + 0.25 * Math.sqrt(tail)), w = 0.02 + 0.075 * Math.sqrt(nose) * (0.8 + 0.2 * tail);
    for (let j = 0; j <= M; j++) {
      const a = j / M * Math.PI * 2, c = Math.cos(a), n = Math.sin(a);
      pos.push(x, 0.05 + h / 2 + Math.sign(n) * Math.abs(n) ** 0.45 * h / 2, Math.sign(c) * Math.abs(c) ** 0.45 * w);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.scale(u, u, u);
  const U = { at: { value: 0 }, u: { value: u } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 p; varying vec3 nn; uniform float u; void main(){ p = position / u; nn = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 p; varying vec3 nn; uniform float at;
      float band(float a, float b, float y){ return smoothstep(a - .004, a + .004, y) - smoothstep(b - .004, b + .004, y); }
      void main(){
        float X = p.x + at, a = smoothstep(.14, .34, X) * (1. - smoothstep(1.52, 1.72, X));
        if (a < .01) discard;
        float y = p.y;
        vec3 c = vec3(.66, .71, .78);
        c = mix(c, vec3(.72, .035, .045), band(.09, .19, y));
        c = mix(c, vec3(.72, .035, .045), band(.36, .5, y) * (1. - smoothstep(.55, .8, p.x)));
        c = mix(c, vec3(.05, .055, .08), 1. - smoothstep(.086, .094, y));
        c = mix(c, vec3(.72, .035, .045), band(.392, .41, y));
        float light = .55 + .5 * max(0., dot(nn, normalize(vec3(-.3, .8, .6))));
        c *= light;
        c += vec3(.35, .4, .5) * band(.335, .345, y);
        float win = band(.235, .318, y) * smoothstep(.42, .55, p.x) * (1. - smoothstep(${(LEN - 0.2).toFixed(2)}, ${(LEN - 0.14).toFixed(2)}, p.x));
        vec3 warm = vec3(1.0, .78, .42) * (.92 + .1 * sin(p.x * 5.) + .06 * sin(p.x * 13. + 1.));
        c = mix(c, warm, win);
        float cab = band(.225, .31, y) * smoothstep(.17, .2, p.x) * (1. - smoothstep(.34, .37, p.x));
        c = mix(c, vec3(.02, .05, .11), cab);
        c = mix(c, vec3(1.1, 1.1, .95), band(.13, .175, y) * (1. - smoothstep(.1, .13, p.x)));
        c = mix(c, vec3(1.2, .08, .05), band(.14, .2, y) * smoothstep(${(LEN - 0.09).toFixed(2)}, ${(LEN - 0.06).toFixed(2)}, p.x));
        gl_FragColor = vec4(c, a);
        #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(g, mat); mesh.name = 'express'; mesh.frustumCulled = false; mesh.userData.flies = true;
  return { mesh, set: (x) => { U.at.value = x; } };
}

// the small old local car: green and cream, its front (-x) with two sleepy lamps
export function local(u) {
  const group = new THREE.Group(); group.name = 'local';
  const list = [
    [pillow(0.44, 0.27, 0.16, 0.22).translate(0, 0.215, 0), 0x3f7a54], [pillow(0.445, 0.085, 0.163, 0.2).translate(0, 0.285, 0), 0xe3d8b4],
    [pillow(0.46, 0.055, 0.17, 0.75).translate(0, 0.362, 0), 0x6f6a62], [pillow(0.4, 0.03, 0.14, 0.4).translate(0, 0.072, 0), 0x2a2826],
    [pillow(0.448, 0.014, 0.166, 0.3).translate(0, 0.19, 0), 0xc9b36a],
    ...[-0.14, -0.08, 0.08, 0.14].flatMap((x) => [[wheel(0.038, x, 0.04, 0.066), 0x2c2a2c], [wheel(0.015, x, 0.04, 0.07), 0x8c8682]]),
    [pillow(0.052, 0.19, 0.008, 0.2).translate(0, 0.2, 0.08), 0x2f6042],
    [tube([[-0.17, 0.385, 0], [-0.165, 0.44, 0], [-0.14, 0.447, 0], [-0.115, 0.44, 0], [-0.11, 0.385, 0]], 0.006), 0x2a2826],
  ];
  const win = [-0.155, -0.085, 0.085, 0.155].map((x) => [pillow(0.052, 0.07, 0.008, 0.3).translate(x, 0.277, 0.082), 0xc99a52]);
  win.push([pillow(0.032, 0.06, 0.008, 0.4).translate(0, 0.28, 0.085), 0xc99a52], [pillow(0.008, 0.07, 0.1, 0.3).translate(-0.222, 0.277, 0), 0xc99a52]);
  group.add(still(u, list, 'car', { glow: 0.16 }), still(u, win, 'panes', { glow: 0.55 }));
  group.add(still(u, [-0.045, 0.045].map((z) => [ball(0.024, -0.225, 0.16, z, 0.45, 1, 1), 0xffe9a8]), 'lamps', { glow: 0.85 }));
  const lid = still(u, [-0.045, 0.045].map((z) => [pillow(0.02, 0.028, 0.054, 0.6).translate(-0.232, 0, z), 0x2f6042]), 'lids', { glow: 0.16 }); group.add(lid);
  const bell = new THREE.Group(); bell.name = 'bell'; bell.position.set(-0.14 * u, 0.44 * u, 0);
  bell.add(still(u, [[lathe([[0.001, 0], [0.013, -0.004], [0.022, -0.026], [0.03, -0.046], [0.022, -0.044]]), 0xd9a640], [ball(0.008, 0, -0.048, 0), 0x6a4c1c]], 'cup', { glow: 0.3 }));
  group.add(bell);
  return { group, lid, bell };
}

export function station(u) {
  const g = new THREE.Group(); g.name = 'station';
  const list = [
    [rbox(0.74, 0.11, 0.3, 0.0060, 2).translate(0.62, 0.055, 0.02), 0x77727a], [rbox(0.76, 0.02, 0.32, 0.0060, 2).translate(0.62, 0.112, 0.02), 0xa7a2a6],
    [rbox(0.72, 0.008, 0.015, 0.0040, 2).translate(0.62, 0.124, 0.155), 0xd8c25a],
  ];
  // shelter: posts, a roof leaning to us, a bench
  [0.3, 0.64].forEach((x) => list.push([rbox(0.028, 0.57, 0.028, 0.0060, 2).translate(x, 0.4, -0.11), 0x6d4830]));
  list.push([rbox(0.46, 0.03, 0.2, 0.0060, 2).rotateX(0.2).translate(0.47, 0.7, -0.06), 0x4b3a42], [rbox(0.46, 0.024, 0.02, 0.0060, 2).translate(0.47, 0.678, 0.042), 0x8a5f3e],
    [rbox(0.36, 0.022, 0.03, 0.0060, 2).translate(0.47, 0.32, -0.115), 0x8a5f3e], [rbox(0.36, 0.022, 0.03, 0.0060, 2).translate(0.47, 0.27, -0.115), 0x8a5f3e],
    [rbox(0.26, 0.022, 0.085, 0.0060, 2).translate(0.43, 0.215, -0.06), 0x9a6c46], [rbox(0.02, 0.09, 0.06, 0.0060, 2).translate(0.33, 0.165, -0.06), 0x54382a], [rbox(0.02, 0.09, 0.06, 0.0060, 2).translate(0.53, 0.165, -0.06), 0x54382a],
    [cyl(0.005, 0.06, 0.5, 0.655, -0.02), 0x2b2226], [lathe([[0.001, 0.025], [0.03, 0.01], [0.042, -0.005]]).translate(0.5, 0.62, -0.02), 0x3b5a50]);
  g.add(still(u, list, 'platform', { glow: 0.14 }));
  g.add(still(u, [[ball(0.017, 0.5, 0.61, -0.02), 0xfff0c0]], 'bulb', { glow: 1 }));
  const fl = [];
  [0.34, 0.6, 0.86].forEach((x, j) => {
    fl.push([rbox(0.13, 0.035, 0.038, 0.0060, 2).translate(x, 0.072, 0.188), 0x8a5236]);
    for (let i = 0; i < 11; i++) fl.push([ball(0.012, x - 0.054 + i * 0.0108, 0.096 + 0.012 * rand(i, j), 0.19 + 0.012 * (i % 2)), [0xf2a0b4, 0xfff1d0, 0x6fa35a, 0xd96a8a][(i + j) % 4]]);
  });
  g.add(still(u, fl, 'flowers', { glow: 0.3 }));
  return g;
}

export function tracks(u) {
  const list = [];
  for (const z of [0.25, 0.34]) list.push([rbox(1.28, 0.016, 0.011, 0.003, 1).translate(0.84, 0.022, z), 0xa9b4c4]);
  for (let i = 0; i < 19; i++) list.push([rbox(0.032, 0.012, 0.14, 0.004, 1).translate(0.23 + i * 0.067, 0.008, 0.295), 0x4a362c]);
  list.push([rbox(1.3, 0.16, 0.08, 0.02, 1).translate(0.86, 0.08, -0.24), 0x2b4a40], [rbox(1.3, 0.024, 0.085, 0.006, 1).translate(0.86, 0.168, -0.24), 0x4a4650], [rbox(1.3, 0.012, 0.014, 0.003, 1).translate(0.86, 0.183, -0.2), 0x8d98aa]);
  return still(u, list, 'tracks', { glow: 0.14 });
}

export function fields(u) {
  const list = [];
  const hill = (pts, z, c) => {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(p[0], p[1])));
    list.push([new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, z), c]);
  };
  hill([[0.4, 0], [0.55, 0.4], [0.78, 0.55], [0.98, 0.42], [1.22, 0.6], [1.45, 0.45], [1.62, 0], [0.4, 0]], -0.55, 0x2c4270);
  hill([[0.36, 0], [0.45, 0.2], [0.7, 0.3], [0.95, 0.22], [1.2, 0.34], [1.45, 0.26], [1.62, 0], [0.36, 0]], -0.5, 0x1f3150);
  list.push([pillow(1.26, 0.06, 0.12, 0.6).translate(0.98, 0.0, -0.36), 0x24463c]);
  for (let i = 0; i < 260; i++) {
    const x = 0.38 + 1.2 * ((i * 0.7549) % 1), r = i % 3;
    list.push([new THREE.ConeGeometry(0.008, 0.06 + 0.02 * rand(i, 2), 5).rotateZ((rand(i, 3) - 0.5) * 0.5).translate(x, 0.05 + r * 0.012, -0.32 - r * 0.035), [0x4f8a62, 0x6b9a5c, 0x3c7058][r]]);
  }
  for (let i = 0; i < 110; i++) {   // the paddy in front of the line
    const x = 0.2 + 1.3 * ((i * 0.7549) % 1), z = 0.375 + 0.03 * ((i * 0.5698) % 1);
    list.push([new THREE.ConeGeometry(0.008, 0.035 + 0.02 * rand(i, 5), 5).rotateZ((rand(i, 6) - 0.5) * 0.7).translate(x, 0.008, z), [0x5f9a68, 0x86ad5e, 0x447e5c][i % 3]]);
  }
  return still(u, list, 'fields', { glow: 0.2 });
}

export function signal(u) {
  const group = new THREE.Group(); group.name = 'signal';
  group.add(still(u, [[cyl(0.011, 0.52, 0, 0.26, 0), 0x8b93a2], [pillow(0.065, 0.13, 0.045, 0.45).translate(0, 0.56, 0), 0x1a1c24], [pillow(0.05, 0.025, 0.05, 0.4).translate(0, 0.012, 0), 0x55525a]], 'post', { glow: 0.15 }));
  const lamp = (y, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.021 * u, 16, 12), new THREE.MeshBasicMaterial({ color: c })); m.position.set(0, y * u, 0.024 * u); m.name = 'aspect'; group.add(m); return m; };
  return { group, red: lamp(0.59, 0xff3b30), green: lamp(0.535, 0x0c2a18) };
}

export const hat = (u, r) => still(u, [
  [lathe([[0.001, r * 0.8], [r * 0.6, r * 0.82], [r * 0.82, r * 0.6], [r * 0.9, 0], [r * 1.45, -r * 0.06], [r * 1.42, -r * 0.12], [r * 0.88, -r * 0.08]]), 0x6a4a38],
  [new THREE.CylinderGeometry(r * 0.905, r * 0.92, r * 0.2, 28, 1, true).translate(0, r * 0.12, 0), 0x2a1c18],
], 'hat', { glow: 0.18 });
export const suitcase = (u) => still(u, [
  [pillow(0.16, 0.12, 0.06, 0.25).translate(0, 0.06, 0), 0x9a5b32], [tube([[-0.03, 0.12, 0], [-0.025, 0.148, 0], [0.025, 0.148, 0], [0.03, 0.12, 0]], 0.008), 0x3a241a],
  [pillow(0.02, 0.124, 0.064, 0.2).translate(-0.045, 0.06, 0), 0x5c3620], [pillow(0.02, 0.124, 0.064, 0.2).translate(0.045, 0.06, 0), 0x5c3620],
], 'suitcase', { glow: 0.2 });
// a hen sitting in a round basket (middle of the basket's floor at 0)
export function hen(u) {
  const group = new THREE.Group(); group.name = 'hen';
  group.add(still(u, [
    [lathe([[0.001, 0], [0.055, 0.002], [0.072, 0.03], [0.078, 0.062]]), 0xa9773f],
    ...[0.018, 0.036, 0.062].map((y, i) => [new THREE.TorusGeometry([0.068, 0.074, 0.078][i], 0.006, 8, 32).rotateX(Math.PI / 2).translate(0, y, 0), 0xc9975a]),
  ], 'basket', { glow: 0.2 }));
  const bird = new THREE.Group(); bird.name = 'bird';
  bird.add(still(u, [
    [ball(0.058, 0, 0.068, 0, 1.15, 0.85, 0.95), 0xf4ead8], [ball(0.03, 0.062, 0.095, 0, 0.8, 1.3, 0.6), 0xf4ead8],
    [ball(0.034, -0.045, 0.115, 0.01), 0xfaf2e4], [ball(0.012, -0.05, 0.152, 0.01, 1.4, 1, 0.5), 0xd8342c], [ball(0.008, -0.07, 0.096, 0.015, 0.7, 1.4, 0.7), 0xd8342c],
    [new THREE.ConeGeometry(0.01, 0.026, 8).rotateZ(Math.PI / 2).translate(-0.088, 0.113, 0.012), 0xf0a22a],
    [ball(0.0055, -0.062, 0.123, 0.038), 0x150f0c],
  ], 'plumage', { glow: 0.25 }));
  group.add(bird);
  return { group, bird };
}
