// Props for 細い: the tailor's cloth, pin cushion, the big needle, and tubes that bend every frame (rope, thread).
import * as THREE from 'three';
import { rand } from './timeline.js';
import { still } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow, rbox, mat } from './scene-kit.js';

export const floorY = (z) => 0.125 - z * 0.2;

// a tube whose centre line is rewritten every frame. n strands twisted round each other when n > 1.
export function tube(u, material, { segs = 64, sides = 10, strands = 1 } = {}) {
  const V = (segs + 1) * (sides + 1), pos = new Float32Array(V * strands * 3), nor = new Float32Array(V * strands * 3), idx = [];
  for (let k = 0; k < strands; k++) for (let i = 0; i < segs; i++) for (let j = 0; j < sides; j++) {
    const a = k * V + i * (sides + 1) + j, b = a + sides + 1; idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, material); mesh.frustumCulled = false;
  const pts = Array.from({ length: segs + 1 }, () => new THREE.Vector3()), A = pts.map(() => new THREE.Vector3()), B = pts.map(() => new THREE.Vector3()), len = new Float32Array(segs + 1);
  const T = new THREE.Vector3(), up = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3();
  // path(f, out): the centre at f in 0..1, in u. radius(f) in u. offset / pitch: how strands lie
  mesh.draw = (path, radius, { offset = 0, pitch = 0.2, spin = 0 } = {}) => {
    for (let i = 0; i <= segs; i++) { path(i / segs, pts[i]); len[i] = i ? len[i - 1] + pts[i].distanceTo(pts[i - 1]) : 0; }
    up.set(0, 0, 1);
    for (let i = 0; i <= segs; i++) {
      T.subVectors(pts[Math.min(segs, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      A[i].copy(up).addScaledVector(T, -up.dot(T)); if (A[i].lengthSq() < 1e-8) A[i].set(0, 1, 0).addScaledVector(T, -T.y); A[i].normalize();
      B[i].crossVectors(T, A[i]); up.copy(A[i]);
    }
    for (let k = 0, o = 0; k < strands; k++) for (let i = 0; i <= segs; i++) {
      const r = radius(i / segs), tw = len[i] / pitch * 6.283 + k * 6.283 / strands + spin, off = offset * (r / radius(0.5));
      c.copy(pts[i]).addScaledVector(A[i], Math.cos(tw) * off).addScaledVector(B[i], Math.sin(tw) * off);
      for (let j = 0; j <= sides; j++, o += 3) {
        const a = j / sides * 6.283; d.copy(A[i]).multiplyScalar(Math.cos(a)).addScaledVector(B[i], Math.sin(a));
        nor[o] = d.x; nor[o + 1] = d.y; nor[o + 2] = d.z;
        pos[o] = (c.x + d.x * r) * u; pos[o + 1] = (c.y + d.y * r) * u; pos[o + 2] = (c.z + d.z * r) * u;
      }
    }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
    return { pts, A, B };
  };
  return mesh;
}

// stray fibres along the rope (and a frayed nose)
export function fuzz(u, N = 260) {
  const geo = new THREE.ConeGeometry(0.0022 * u, 0.04 * u, 4); geo.translate(0, 0.02 * u, 0);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xe3c28c, roughness: 0.9, emissive: 0x3a2c18 }), N); m.frustumCulled = false; m.name = 'fibres';
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), dir = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), T = new THREE.Vector3();
  m.follow = ({ pts, A, B }, radius) => {
    const n = pts.length - 1;
    for (let i = 0; i < N; i++) {
      const end = i < 36, f = end ? 1 : rand(i, 1), x = f * n, j = Math.min(n - 1, Math.floor(x)), a = rand(i, 2) * 6.283, r = radius(f);
      T.subVectors(pts[j + 1], pts[j]).normalize();
      dir.copy(A[j]).multiplyScalar(Math.cos(a)).addScaledVector(B[j], Math.sin(a));
      p.lerpVectors(pts[j], pts[j + 1], x - j).addScaledVector(dir, r * (end ? 0.75 * rand(i, 5) : 0.85)).multiplyScalar(u);
      dir.multiplyScalar(end ? 0.5 : 0.8).addScaledVector(T, end ? 1 : (rand(i, 3) - 0.5) * 1.6).normalize(); q.setFromUnitVectors(Y, dir);
      s.set(1, (0.45 + rand(i, 4) * 0.8) * (end ? 1.2 : 0.8), 1); m.setMatrixAt(i, M.compose(p, q, s));
    }
    m.instanceMatrix.needsUpdate = true;
  };
  return m;
}

// a big sewing needle with a long open eye; upright, its face toward +z, the eye's middle at y 0
export function needle(u) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.62); s.quadraticCurveTo(-0.022, -0.5, -0.028, -0.3); s.bezierCurveTo(-0.032, -0.18, -0.077, -0.18, -0.077, -0.09); s.lineTo(-0.077, 0.1);
  s.bezierCurveTo(-0.077, 0.18, -0.04, 0.205, 0, 0.205); s.bezierCurveTo(0.04, 0.205, 0.077, 0.18, 0.077, 0.1); s.lineTo(0.077, -0.09);
  s.bezierCurveTo(0.077, -0.18, 0.032, -0.18, 0.028, -0.3); s.quadraticCurveTo(0.022, -0.5, 0, -0.62);
  const h = new THREE.Path(); h.absarc(0, 0.066, 0.051, 0, Math.PI, false); h.absarc(0, -0.066, 0.051, Math.PI, Math.PI * 2, false); h.closePath(); s.holes.push(h);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 5, curveSegments: 28 }); geo.translate(0, 0, -0.008); geo.scale(u, u, u);
  const steel = new THREE.MeshStandardMaterial({ color: 0xf0f4fa, roughness: 0.18, metalness: 0.5, emissive: 0x565c68 });
  const g = new THREE.Group(); g.name = 'needle'; const body = new THREE.Mesh(geo, steel); body.name = 'needle-steel'; g.add(body);
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lines = new THREE.Mesh(G.capsule(0.0035 * u, 0.2 * u, -0.062 * u, 0.005 * u, 0.0205 * u), shine); lines.name = 'shine'; g.add(lines);
  return g;
}

export function cushion(u) {
  const geo = new THREE.SphereGeometry(1, 72, 40), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x), lobe = 1 - 0.09 * Math.pow(Math.abs(Math.cos(a * 3)), 14) * Math.sqrt(Math.max(0, 1 - v.y * v.y));
    const dip = v.y > 0 ? 1 - 0.22 * Math.pow(v.y, 8) : 1;
    p.setXYZ(i, v.x * 0.175 * lobe * u, v.y * 0.108 * dip * u, v.z * 0.165 * lobe * u);
  }
  geo.computeVertexNormals();
  const g = new THREE.Group(); g.name = 'pin-cushion';
  const velvet = new THREE.Mesh(geo, mat.cloth(u, 0xc08a2c)); velvet.name = 'velvet'; g.add(velvet);
  const pins = [];
  [[-0.11, -0.04, 0.5, 0xeee7d8], [0.11, -0.05, -0.45, 0x3f7fd0], [-0.05, -0.11, 0.2, 0x7fc7a0], [0.075, 0.075, -0.35, 0xeee7d8]].forEach(([x, z, lean, c]) => {
    const y = 0.075, h = 0.1, tx = x - Math.sin(lean) * h, ty = y + Math.cos(lean) * h;
    pins.push([G.tube([[x, y - 0.02, z], [tx, ty, z]], 0.004), 0xc8cfd8], [G.sphere(0.017, tx, ty, z), c]);
  });
  g.add(still(u, pins, 'pins', { glow: 0.2 }));
  return g;
}

export function bench(u) {
  const g = new THREE.Group(); g.name = 'bench';
  const top = new THREE.Group(); top.position.y = floorY(0) * u; top.rotation.x = Math.atan(0.2); g.add(top);
  const cloth = new THREE.Mesh(rbox(1.3 * u, 0.05 * u, 0.76 * u, 0.022 * u), mat.cloth(u, 0x1f5a3e)); cloth.position.set(0.82 * u, -0.025 * u, -0.02 * u); cloth.name = 'green-cloth'; top.add(cloth);
  const stitch = []; for (let i = 0; i < 34; i++) stitch.push([G.capsule(0.0028, 0.018, 0.21 + i * 0.037, 0.001, 0.325, Math.PI / 2), 0xc9b77a]);
  top.add(still(u, stitch, 'stitching', { glow: 0.2 }));
  const pool = glow(u, { color: 0xffc56e, w: 1.0, h: 0.6 }); pool.position.set(0.8 * u, 0.004 * u, 0.02 * u); pool.rotation.x = -Math.PI / 2; pool.set(0.5); top.add(pool);
  const sh = shadow(u, { w: 0.5, d: 0.36 }); sh.position.set(0.62 * u, 0.006 * u, 0); sh.set(0.85); top.add(sh);
  const lamp = glow(u, { color: 0xffb257, w: 1.1, h: 1.0 }); lamp.position.set(0.78 * u, 0.66 * u, -0.38 * u); lamp.set(0.34); g.add(lamp);
  return { group: g, lamp };
}
