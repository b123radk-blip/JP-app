// 元気 (w1260720): the props: a sunny lawn with daisies, and a jump rope whose curve is rebuilt every frame.
import * as THREE from 'three';
import { still, ball, V3 } from './toy-people-kit.js';
import { rand } from './timeline.js';

// a rounded mound of grass, its top at y = 0, with tufts round the rim and a few daisies (plan units about its middle)
export function lawn(u) {
  const list = [[new THREE.LatheGeometry([[0.001, -0.075], [0.6, -0.07], [0.66, -0.04], [0.63, -0.01], [0.56, 0], [0.001, 0]].map(([r, y]) => new THREE.Vector2(r, y)), 64).scale(1, 1, 0.6), 0x6cc644]];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rand(i, 1) * 0.15, x = Math.sin(a) * 0.59, z = Math.cos(a) * 0.59 * 0.6, s = 0.8 + rand(i, 2) * 0.5;
    for (const d of [-1, 0, 1]) list.push([new THREE.SphereGeometry(0.012 * s, 10, 8).scale(0.8, d ? 1.9 : 2.6, 0.8).rotateZ(-d * 0.5).translate(x + d * 0.014, 0.014 * s, z), d ? 0x4fae32 : 0x86d455]);
  }
  for (const [x, z, c] of [[-0.5, 0.16, 0xffffff], [-0.34, 0.27, 0xff9ec0], [0.46, 0.23, 0xffffff], [0.55, 0.07, 0xffe04a], [-0.55, -0.1, 0xffe04a], [0.3, 0.3, 0xffffff], [0.5, -0.19, 0xff9ec0]]) {
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; list.push([ball(0.013, x + Math.sin(a) * 0.017, 0.012, z + Math.cos(a) * 0.017, 1, 0.45, 1, 10), c]); }
    list.push([ball(0.01, x, 0.018, z, 1, 0.8, 1, 10), c === 0xffe04a ? 0xf08a1c : 0xffc524]);
  }
  return still(u, list, 'lawn', { glow: 0.28 });
}

const N = 56, M = 8;
// a rope with two handles. set(point) with point(s, out) filling the curve, s 0 (its left hand) .. 1 (its right hand)
export function jumpRope(u) {
  const group = new THREE.Group(); group.name = 'jump-rope';
  const pos = new Float32Array((N + 1) * M * 3), nor = new Float32Array((N + 1) * M * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M, c = a + M, d = b + M; idx.push(a, b, c, b, d, c); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setIndex(idx);
  const rope = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf0362f, emissive: 0xf0362f, emissiveIntensity: 0.3, roughness: 0.6, side: THREE.DoubleSide }));
  rope.name = 'rope'; rope.frustumCulled = false; group.add(rope);
  const handles = [0, 1].map((i) => {
    const h = still(u, [[new THREE.CapsuleGeometry(0.017, 0.05, 6, 14), 0xffc524], [new THREE.TorusGeometry(0.017, 0.006, 8, 20).rotateX(Math.PI / 2).translate(0, 0.022, 0), 0x2f6fe0]], `rope-handle-${i}`);
    group.add(h); return h;
  });
  const pts = Array.from({ length: N + 1 }, () => V3()), T = V3(), A = V3(), B = V3(), Z = V3(0.31, 0.2, 0.93).normalize(), Y = V3(0, 1, 0);
  return {
    group,
    set(point) {
      for (let i = 0; i <= N; i++) point(i / N, pts[i]);
      for (let i = 0; i <= N; i++) {
        T.subVectors(pts[Math.min(N, i + 1)], pts[Math.max(0, i - 1)]).normalize();
        A.crossVectors(T, Z).normalize(); B.crossVectors(T, A);
        for (let j = 0; j < M; j++) {
          const a = (j / M) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), o = (i * M + j) * 3, r = 0.0105 * u;
          const nx = A.x * c + B.x * s, ny = A.y * c + B.y * s, nz = A.z * c + B.z * s;
          pos[o] = pts[i].x + nx * r; pos[o + 1] = pts[i].y + ny * r; pos[o + 2] = pts[i].z + nz * r;
          nor[o] = nx; nor[o + 1] = ny; nor[o + 2] = nz;
        }
      }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true;
      geo.boundingBox = geo.boundingSphere = null;
      for (const [h, i, k] of [[handles[0], 0, 2], [handles[1], N, N - 2]]) {
        h.position.copy(pts[i]); T.subVectors(pts[k], pts[i]).normalize().multiplyScalar(0.35); T.x += i ? -1 : 1; h.quaternion.setFromUnitVectors(Y, T.normalize());
      }
    },
  };
}
