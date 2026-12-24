// Props for 建てる: the river, stones, firs, the beaver, logs and the lodge's fittings. Unit space (u = 1) unless said.
import * as THREE from 'three';
import { still, ball, tube, pillow, lathe } from './toy-people-kit.js';
import { rand } from './timeline.js';

// the river leans toward the viewer: height of its surface at plan depth z
export const gy = (z) => 0.015 + (0.36 - z) * 0.3;

export function river(u) {
  const s = new THREE.Shape(), N = 40;
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2, c = Math.cos(a), n = Math.sin(a), w = 1 + 0.03 * Math.sin(a * 7) + 0.02 * Math.sin(a * 13);
    const x = 0.8 + Math.sign(c) * Math.abs(c) ** 0.55 * 0.66 * w, z = -0.03 + Math.sign(n) * Math.abs(n) ** 0.6 * 0.38 * w;
    if (i) s.lineTo(x, z); else s.moveTo(x, z);
  }
  const geo = new THREE.ShapeGeometry(s, 4), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getY(i); p.setXYZ(i, x * u, gy(z) * u, z * u); }
  const mat = new THREE.ShaderMaterial({
    uniforms: { ph: { value: 0 }, u: { value: u } }, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 q; uniform float u; void main(){ q = vec2(position.x, position.z) / u; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 q; uniform float ph;
      void main(){
        float t = ph * 6.2831853;
        float a = sin(q.x * 23.0 - t * 3.0 + sin(q.y * 17.0) * 2.0);
        float b = sin(q.x * 11.0 - t * 2.0 + q.y * 41.0 + sin(q.x * 7.0) * 3.0);
        float k = smoothstep(-0.36, 0.34, q.y);
        vec3 c = mix(vec3(0.10, 0.27, 0.31), vec3(0.04, 0.20, 0.24), k);
        c += vec3(0.05, 0.09, 0.10) * a * 0.6;
        c += vec3(0.55, 0.50, 0.40) * smoothstep(1.35, 1.95, a + b) * 0.55;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.name = 'river';
  return { mesh, set: (k) => { mat.uniforms.ph.value = k; } };
}

export function stones(u) {
  const list = [];
  const at = (x, z, r, c, sy = 0.62) => list.push([ball(r, x, gy(z) + r * sy * 0.4, z, 1.15, sy, 0.9), c]);
  const cols = [0x8d8a84, 0x77746f, 0xa29d93, 0x68655f, 0x938a7c];
  [[0.2, 0.3, 0.06], [0.28, 0.35, 0.035], [0.17, 0.14, 0.045], [0.16, -0.08, 0.07], [0.22, -0.26, 0.055], [1.4, 0.27, 0.07], [1.45, 0.05, 0.05], [1.43, -0.2, 0.08], [1.34, 0.35, 0.04],
    [0.55, 0.37, 0.028], [0.75, 0.385, 0.022], [1.02, 0.375, 0.035], [1.18, 0.36, 0.024], [0.42, 0.36, 0.022]].forEach(([x, z, r], i) => at(x, z, r, cols[i % 5]));
  return still(u, list, 'stones');
}

// the far bank, the mountains and the firs behind
export function land(u) {
  const list = [];
  const hill = (pts, z, c) => {
    const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
    s.splineThru(pts.slice(1).map((p) => new THREE.Vector2(p[0], p[1])));
    list.push([new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, z), c]);
  };
  hill([[0.36, 0.14], [0.5, 0.42], [0.7, 0.62], [0.82, 0.55], [1.02, 0.74], [1.24, 0.5], [1.46, 0.6], [1.56, 0.14], [0.36, 0.14]], -0.56, 0x6d7f9e);
  hill([[0.34, 0.14], [0.46, 0.3], [0.66, 0.4], [0.9, 0.3], [1.14, 0.43], [1.36, 0.34], [1.55, 0.14], [0.34, 0.14]], -0.5, 0x45606a);
  list.push([pillow(1.2, 0.07, 0.12, 0.8).translate(0.92, gy(-0.4) - 0.01, -0.43), 0x52603a]);
  return still(u, list, 'land', { glow: 0.1 });
}
export function firs(u) {
  const list = [];
  const fir = (x, z, h, c, k) => {
    const y0 = gy(z) - 0.01;
    list.push([new THREE.CylinderGeometry(h * 0.025, h * 0.035, h * 0.3, 8).translate(x, y0 + h * 0.15, z), 0x4a3628]);
    for (let j = 0; j < 5; j++) {
      const r = h * (0.24 - j * 0.033), hh = h * 0.25, y = y0 + h * (0.16 + j * 0.15);
      const g = new THREE.LatheGeometry([[0.001, hh], [r * 0.3, hh * 0.62], [r * 0.68, hh * 0.24], [r, 0], [r * 0.6, hh * 0.07], [0.001, hh * 0.1]].map((p) => new THREE.Vector2(p[0], p[1])), 28);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const px = p.getX(i), pz = p.getZ(i), a = Math.atan2(pz, px), rr = Math.hypot(px, pz), w = 1 + 0.15 * Math.sin(a * 9 + j * 2 + k) * (rr / r);
        p.setXYZ(i, px * w, p.getY(i) - 0.018 * h * Math.max(0, Math.sin(a * 9 + j * 2 + k)) * (rr / r), pz * w);
      }
      g.computeVertexNormals(); list.push([g.translate(x, y, z), j % 2 ? c : c + 0x040a06]);
    }
  };
  [[0.4, -0.38, 0.55], [0.52, -0.42, 0.4], [0.64, -0.39, 0.3], [1.22, -0.4, 0.5], [1.36, -0.36, 0.7], [1.48, -0.4, 0.45], [1.1, -0.43, 0.32]]
    .forEach(([x, z, h], i) => fir(x, z, h, [0x1f4434, 0x264e3a, 0x1a3b30][i % 3], i));
  return still(u, list, 'firs', { glow: 0.12 });
}

// one gnawed log: length 1 along x, radius 1; bark with pale pointed ends
export function logGeo() {
  const g = new THREE.LatheGeometry([[0.001, -0.52], [0.45, -0.5], [0.95, -0.42], [1, -0.38], [1, 0.38], [0.95, 0.42], [0.45, 0.5], [0.001, 0.52]].map((p) => new THREE.Vector2(p[0], p[1])), 10);
  g.rotateZ(-Math.PI / 2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), bark = new THREE.Color(0x6e4a2e), wood = new THREE.Color(0xe0bd85), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const end = Math.abs(p.getX(i)) > 0.4;
    c.copy(end ? wood : bark).multiplyScalar(end ? 1 : 0.8 + 0.4 * rand(Math.round(Math.atan2(p.getZ(i), p.getY(i)) * 3), 7));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

function furry(rx, ry, rz, x, y, z, seed, amp = 0.012) {
  const g = new THREE.SphereGeometry(1, 40, 28), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + amp * 2.2 * (Math.sin(a * 23 + seed) * Math.sin(b * 29) * Math.sin(c * 19 + 1) + 0.5 * Math.sin(a * 41 + c * 37));
    p.setXYZ(i, a * rx * k + x, b * ry * k + y, c * rz * k + z);
  }
  g.computeVertexNormals(); return g;
}
const FUR = 0x6b4128, DARK = 0x4a2c1c, PALE = 0xa9794f;

// The beaver sits upright, facing +z, its feet at y 0; about 0.46 u tall.
export function beaver(u) {
  const group = new THREE.Group(); group.name = 'beaver';
  const body = new THREE.Group(); body.name = 'body'; group.add(body);
  body.add(still(u, [
    [furry(0.13, 0.15, 0.12, 0, 0.16, -0.01, 1), FUR], [furry(0.1, 0.1, 0.095, 0, 0.245, 0.005, 3), FUR],
    [furry(0.085, 0.115, 0.05, 0, 0.165, 0.075, 5, 0.008), PALE],
    [furry(0.062, 0.065, 0.075, 0.09, 0.07, 0.0, 2), DARK], [furry(0.062, 0.065, 0.075, -0.09, 0.07, 0.0, 4), DARK],
    [ball(0.035, 0.09, 0.024, 0.085, 1, 0.6, 1.6), 0x2e1d14], [ball(0.035, -0.09, 0.024, 0.085, 1, 0.6, 1.6), 0x2e1d14],
  ], 'trunk', { glow: 0.14 }));
  const head = new THREE.Group(); head.name = 'head'; head.position.set(0, 0.3 * u, 0.02 * u); body.add(head);
  const eyeX = 0.05;
  head.add(still(u, [
    [furry(0.098, 0.085, 0.09, 0, 0.055, 0, 7, 0.01), FUR],
    [furry(0.052, 0.04, 0.052, 0.028, 0.028, 0.07, 9, 0.006), PALE], [furry(0.052, 0.04, 0.052, -0.028, 0.028, 0.07, 11, 0.006), PALE],
    [ball(0.028, 0, 0.056, 0.118, 1.25, 0.8, 0.8), 0x1c1210],
    [pillow(0.024, 0.052, 0.012, 0.4).translate(0.0135, -0.018, 0.11), 0xf08a1d], [pillow(0.024, 0.052, 0.012, 0.4).translate(-0.0135, -0.018, 0.11), 0xf08a1d],
    [ball(0.032, 0.075, 0.125, -0.01, 1, 1.1, 0.55), DARK], [ball(0.032, -0.075, 0.125, -0.01, 1, 1.1, 0.55), DARK],
    [ball(0.017, 0.075, 0.125, 0.008, 1, 1.1, 0.4), PALE], [ball(0.017, -0.075, 0.125, 0.008, 1, 1.1, 0.4), PALE],
    ...[-1, 1].flatMap((s) => [0, 1, 2].map((j) => [tube([[s * 0.045, 0.03 - j * 0.006, 0.11], [s * 0.1, 0.035 - j * 0.014, 0.11], [s * 0.145, 0.028 - j * 0.022, 0.095]], 0.0016), 0xf3e6cc])),
  ], 'face', { glow: 0.16 }));
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group(); e.name = 'eye'; e.position.set(s * eyeX * u, 0.087 * u, 0.078 * u);
    e.add(still(u, [[ball(0.0165, 0, 0, 0), 0x0e0a08], [ball(0.005, 0.005, 0.006, 0.0145), 0xffffff]], 'ball', { glow: 0.2 }));
    const lid = still(u, [[tube([[-0.018, 0.002, 0.012], [0, -0.006, 0.021], [0.018, 0.002, 0.012]], 0.0045), 0x24150e]], 'lid');
    lid.visible = false; head.add(e, lid); lid.position.copy(e.position); return { open: e, lid };
  });
  // the pencil behind its ear
  const pencil = still(u, [
    [new THREE.CylinderGeometry(0.009, 0.009, 0.15, 6).rotateX(Math.PI / 2), 0xf5c518],
    [new THREE.ConeGeometry(0.009, 0.028, 6).rotateX(Math.PI / 2).translate(0, 0, 0.089), 0xe8c79a],
    [new THREE.ConeGeometry(0.0035, 0.011, 6).rotateX(Math.PI / 2).translate(0, 0, 0.099), 0x222222],
    [new THREE.CylinderGeometry(0.01, 0.01, 0.018, 12).rotateX(Math.PI / 2).translate(0, 0, -0.082), 0xc9c9cf],
    [new THREE.CylinderGeometry(0.0095, 0.0095, 0.02, 12).rotateX(Math.PI / 2).translate(0, 0, -0.1), 0xe8647a],
  ], 'pencil', { glow: 0.25 });
  pencil.position.set(0.095 * u, 0.13 * u, 0.012 * u); pencil.rotation.set(-0.45, 0.35, 0); head.add(pencil);
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.name = 'arm'; a.position.set(s * 0.088 * u, 0.235 * u, 0.04 * u);
    a.add(still(u, [
      [tube([[0, 0, 0], [s * 0.016, -0.045, 0.035], [s * -0.005, -0.075, 0.075]], 0.028), FUR],
      [ball(0.03, -s * 0.008, -0.08, 0.088, 1, 0.8, 1.15), 0x2e1d14],
      ...[-1, 0, 1].map((j) => [ball(0.0095, -s * 0.008 + j * 0.017, -0.089, 0.118, 1, 1, 1.5), 0x2e1d14]),
    ], 'limb', { glow: 0.14 }));
    body.add(a); return a;
  });
  // the flat scaly tail, lying out behind from its root
  const tail = new THREE.Group(); tail.name = 'tail'; tail.position.set(0, 0.055 * u, -0.09 * u); group.add(tail);
  const paddle = [[pillow(0.135, 0.028, 0.23, 0.85).translate(0, 0, -0.14), 0x3b3230], [tube([[0, 0.01, 0], [0, 0, -0.05]], 0.03), DARK]];
  for (let r = 0; r < 7; r++) for (let c = -2; c <= 2; c++) {
    const x = c * 0.023 + (r % 2) * 0.011, z = -0.065 - r * 0.026;
    if ((x / 0.062) ** 2 + ((z + 0.14) / 0.11) ** 2 < 1) paddle.push([ball(0.012, x, 0.012, z, 1, 0.3, 1.1), 0x56494a]);
  }
  tail.add(still(u, paddle, 'paddle', { glow: 0.16 }));
  return { group, body, head, arms, tail, eyes, wink: (k) => { eyes[1].open.visible = k < 0.5; eyes[1].lid.visible = k >= 0.5; },
    blink: (k) => { eyes[0].open.visible = k < 0.5; eyes[0].lid.visible = k >= 0.5; } };
}

// a young birch-like tree, base at y 0, and its pointed stump
export function sapling(u) {
  const leaves = [];
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4, y = 0.22 + 0.24 * ((i * 0.7549) % 1), r = 0.075 * Math.sin(Math.PI * (0.12 + 0.8 * (y - 0.22) / 0.24)) * (0.45 + 0.55 * ((i * 0.5698) % 1));
    leaves.push([ball(0.026, Math.cos(a) * r, y, Math.sin(a) * r, 1.2, 0.75, 0.9), [0xb9c94a, 0x8fb23e, 0xd9bb3f][i % 3]]);
  }
  return still(u, [[lathe([[0.001, 0.045], [0.012, 0.062], [0.019, 0.085], [0.016, 0.25], [0.008, 0.45], [0.001, 0.46]]), 0x8a5c38], ...leaves], 'sapling', { glow: 0.2 });
}
export const stump = (u) => still(u, [
  [lathe([[0.001, -0.02], [0.03, 0], [0.022, 0.03], [0.009, 0.052]]), 0x6e4a2e], [lathe([[0.009, 0.052], [0.001, 0.066]]), 0xe0bd85],
  ...Array.from({ length: 9 }, (_, i) => [ball(0.009, 0.03 + 0.04 * rand(i, 1), 0.004, -0.04 + 0.09 * rand(i, 2), 1.4, 0.4, 0.8), 0xe8c890]),
], 'stump', { glow: 0.15 });

// mud heart of the dome (radius 1, height 1), lumpy
export function mound(u) {
  const g = new THREE.SphereGeometry(1, 40, 14, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.045 * Math.sin(x * 13 + y * 7) * Math.sin(z * 11 + y * 9);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g.scale(u, u, u), new THREE.MeshStandardMaterial({ color: 0x4d3524, roughness: 0.55 })); m.name = 'mound'; return m;
}
// a round window of bent willow, a leaf as its curtain, and the warm room behind (middle at 0)
export function windowSet(u) {
  const frame = still(u, [
    [new THREE.TorusGeometry(0.055, 0.011, 10, 36), 0xc99a5a], [new THREE.TorusGeometry(0.06, 0.005, 8, 36).rotateZ(1).translate(0, 0, 0.008), 0xe0b878],
    [tube([[-0.055, 0.0, 0.004], [0, 0.003, 0.006], [0.055, 0.0, 0.004]], 0.0055), 0xc99a5a],
    [pillow(0.13, 0.018, 0.03, 0.7).translate(0, -0.066, 0.008), 0xb98a52],
  ], 'frame', { glow: 0.25 });
  const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.05, -0.03, 0.006, -0.1); s.quadraticCurveTo(-0.042, -0.035, 0, 0);
  const leaf = still(u, [[new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 }), 0x5f9e3c],
    [tube([[0, 0.006, 0.007], [0.004, -0.05, 0.007], [0.006, -0.092, 0.007]], 0.0022), 0xbfd66a]], 'leaf', { glow: 0.3 });
  const room = new THREE.Mesh(new THREE.CircleGeometry(0.055 * u, 36), new THREE.MeshBasicMaterial({ color: 0x1a100a })); room.name = 'room';
  return { frame, leaf, room };
}
export const doorstep = (u) => still(u, [[ball(0.085, 0, 0, 0, 1.25, 0.24, 0.8), 0x8f897d], [ball(0.04, 0.03, 0.012, 0.01, 1.3, 0.25, 0.9), 0xa49d8f]], 'doorstep', { glow: 0.15 });
