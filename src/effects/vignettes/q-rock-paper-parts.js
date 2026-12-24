// Props of 決める: the round restaurant table, the plate, the last fried dumpling, chopsticks and the hanging lamp.
import * as THREE from 'three';
import { still, ball, tube, lathe, ring } from './toy-people-kit.js';
import { mat, solid, glow } from './scene-kit.js';

export function table(u) {
  const g = new THREE.Group(); g.name = 'table';
  g.add(solid(u, mat.wood(u, 0x5a2a1a, { along: 'x' }), 'tabletop', new THREE.CylinderGeometry(0.46, 0.46, 0.035, 72).translate(0, -0.02, 0), ring(0.46, 0.0175, 0, -0.02, 0)));
  g.add(solid(u, mat.wood(u, 0x3a1b12, { along: 'y' }), 'tableleg', lathe([[0, -0.36], [0.17, -0.35], [0.16, -0.325], [0.045, -0.3], [0.038, -0.1], [0.11, -0.04], [0, -0.035]])));
  return g;
}
export function plate(u) {
  return still(u, [[lathe([[0, 0], [0.11, 0], [0.125, 0.006], [0.168, 0.022], [0.172, 0.028], [0.165, 0.03], [0.122, 0.017], [0.1, 0.013], [0, 0.012]]), 0xf4f1e8], [ring(0.146, 0.0028, 0, 0.0235, 0), 0x33507a]], 'plate', { glow: 0.22 });
}
// a pan-fried gyoza, length along x: fat golden belly, pleated crest, browned underside
export function dumpling(u) {
  const N = 90, M = 40, pos = [], col = [], idx = [], c = new THREE.Color();
  const pale = new THREE.Color(0xf6d58a), gold = new THREE.Color(0xe8982e), crisp = new THREE.Color(0x8f4310);
  for (let i = 0; i <= N; i++) {
    const s = (i / N) * 2 - 1, w = Math.max(0.03, 1 - s * s) ** 0.55, bend = 0.035 * (s * s - 0.4);
    for (let j = 0; j <= M; j++) {
      const a = (j / M) * Math.PI * 2, up = Math.sin(a), side = Math.cos(a);
      const crest = Math.max(0, up) ** 8, pleat = Math.sin(s * 24 + side * 3) * crest;
      const y = up > 0 ? 0.04 + up ** 1.15 * 0.072 * w + pleat * 0.009 * w : 0.04 + up * 0.04 * Math.min(1, w * 1.6);
      const z = side * 0.062 * w * (1 - 0.5 * crest) + bend + Math.cos(s * 24) * crest * 0.012 * w;
      pos.push(s * 0.12 * u, y * u, z * u);
      c.copy(pale).lerp(gold, Math.min(1, Math.max(0, 0.75 - up) + 0.12 * Math.sin(s * 9 + a * 3))).lerp(crisp, Math.min(1, Math.max(0, (0.05 - y) / 0.04 + 0.15 * Math.sin(s * 23 + a * 5) * (up < 0.3 ? 1 : 0))));
      if (pleat < -0.25) c.lerp(gold, 0.6);
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: 0x7a3c00, emissiveIntensity: 0.45, side: THREE.DoubleSide }));
  m.name = 'gyoza'; const g = new THREE.Group(); g.name = 'dumpling'; g.add(m); g.userData.mat = m.material; return g;
}
// two sticks; each is placed from its thick end to its tip
export function chopsticks(u) {
  const material = new THREE.MeshPhysicalMaterial({ color: 0xc79a5e, roughness: 0.35, clearcoat: 0.6, emissive: 0x4a2c10, emissiveIntensity: 0.5 });
  const sticks = [0, 1].map((i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0045 * u, 0.009 * u, 1, 12).translate(0, 0.5, 0), material); m.name = `chopstick${i}`; return m; });
  const Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  return { sticks, material, set(i, from, to) { const s = sticks[i]; d.copy(to).sub(from); s.position.copy(from); s.scale.set(1, d.length(), 1); s.quaternion.setFromUnitVectors(Y, d.normalize()); } };
}
export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp';
  g.add(still(u, [[lathe([[0.17, 0], [0.165, 0.02], [0.13, 0.07], [0.07, 0.11], [0.025, 0.125], [0.02, 0.15], [0, 0.152]]), 0x8a2a20], [ring(0.17, 0.007, 0, 0.003, 0), 0xd9a548], [tube([[0, 0.14, 0], [0, 0.45, 0]], 0.006), 0x22160f]], 'shade'));
  g.add(still(u, [[ball(0.05, 0, 0.015, 0, 1.6, 0.6, 1.6), 0xffe3ae]], 'bulb', { glow: 1 }));
  const h = glow(u, { color: 0xffb050, w: 0.5, h: 0.34 }); h.position.set(0, -0.01 * u, 0.04 * u); h.set(0.55); g.add(h);
  return g;
}
export function cufflink(u) { return still(u, [[ball(0.014, 0, 0, 0, 1, 1, 0.6), 0xe0b040], [ball(0.006, 0, 0, 0.009), 0x2a4a8a]], 'cufflink', { glow: 0.45 }); }
