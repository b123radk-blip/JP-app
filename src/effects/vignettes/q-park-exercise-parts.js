// Props of q-park-exercise: the leaning lawn, ginkgo, hedge, stump with radio, pigeon, briefcase, sun hats.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { still, ball, lathe, tube } from './toy-people-kit.js';
import { rand } from './timeline.js';

// height of the lawn at depth z (it leans toward the viewer)
export const ground = (z) => (0.3 - z) * 0.38;
// fewer segments than the kit's: these are small on the picture
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, n = 10) => ball(r, x, y, z, sx, sy, sz, n);
const soft = (w, h, d, e = 0.25) => {
  const g = new THREE.SphereGeometry(1, 16, 10), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** e;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2);
  g.computeVertexNormals(); return g;
};
// a list of [geometry, colour] moved to a plan point, turned by ry and scaled
export const put = (list, x, y, z, ry = 0, s = 1) => list.map(([g, c]) => [g.scale(s, s, s).rotateY(ry).translate(x, y, z), c]);

export function lawn(u) {
  const group = new THREE.Group(); group.name = 'lawn';
  const X0 = 0.15, X1 = 1.52, Z0 = -0.42, Z1 = 0.4;
  const geo = new THREE.PlaneGeometry(1, 1, 40, 24), p = geo.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) + 0.5, b = 0.5 - p.getY(i);
    const z = Z0 + (Z1 - Z0) * b, round = 0.09 * Math.pow(Math.abs(b - 0.5) * 2, 4);
    const x = X0 + round + (X1 - X0 - 2 * round) * a;
    p.setXYZ(i, x * u, ground(z) * u, z * u);
    c.setHex(0x5f9a48).lerp(new THREE.Color(0x93bd55), 0.5 + 0.5 * Math.sin(x * 14 + Math.sin(z * 17) * 2) * Math.sin(z * 11 + x * 5));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const top = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }));
  top.name = 'lawn-top'; group.add(top);
  const list = [[soft(X1 - X0 - 0.2, 0.035, 0.03, 0.3).translate((X0 + X1) / 2, ground(Z1) - 0.018, Z1 - 0.012), 0x6b5138]];
  for (let i = 0; i < 110; i++) {
    const x = 0.2 + 1.27 * rand(i, 1), z = -0.38 + 0.75 * rand(i, 2), k = 0.5 + 0.8 * rand(i, 3);
    list.push([new THREE.ConeGeometry(0.006, 0.04, 4, 1, true).translate(0, 0.02, 0).scale(k, k, k).rotateZ((rand(i, 4) - 0.5) * 0.7).translate(x, ground(z) - 0.004, z), 0x7fb048]);
  }
  for (let i = 0; i < 60; i++) {
    const x = 0.22 + 1.2 * rand(i, 7), z = -0.3 + 0.66 * rand(i, 8);
    list.push([new THREE.SphereGeometry(0.0038 + 0.0018 * rand(i, 9), 6, 4).translate(x, ground(z) + 0.014, z), 0xf2ffff]);
  }
  return { group, list };
}

export function ginkgo(u) {
  const group = new THREE.Group(); group.name = 'ginkgo';
  const bark = 0x7b5f49;
  const list = [
    [G.cyl(0.055, 0.1, 1.0, 1.47, 0.64, -0.38, 0, 0, 0, 20), bark],
    [tube([[1.46, 0.75, -0.38], [1.25, 0.96, -0.37], [1.02, 1.1, -0.38]], 0.028, 14), bark],
    [tube([[1.46, 0.9, -0.38], [1.34, 1.1, -0.36], [1.2, 1.24, -0.37]], 0.024, 14), bark],
    [orb(0.11, 1.47, 0.24, -0.38, 1, 0.35, 1), bark],
  ];
  const clumps = [[0.82, 1.2, -0.4, 0.14], [1.03, 1.16, -0.38, 0.17], [1.02, 1.32, -0.4, 0.13], [1.25, 1.26, -0.4, 0.2], [1.43, 1.14, -0.38, 0.16], [1.45, 1.34, -0.4, 0.14], [0.64, 1.25, -0.42, 0.09]];
  clumps.forEach(([x, y, z, r], i) => list.push([orb(r * 0.78, x, y, z - 0.03, 1.15, 0.8, 0.6, 11), i % 2 ? 0x7c9c34 : 0x8cab3a]));
  // fan-shaped leaves
  const fan = new THREE.Shape(); fan.moveTo(0, -0.012); fan.quadraticCurveTo(0.012, 0, 0.03, 0.016); fan.quadraticCurveTo(0.016, 0.032, 0.002, 0.022); fan.quadraticCurveTo(-0.012, 0.034, -0.03, 0.016); fan.quadraticCurveTo(-0.012, 0, 0, -0.012);
  const N = 260, leaves = many([[new THREE.ShapeGeometry(fan, 3).scale(1.3 * u, 1.3 * u, u), 0xc2cc40]], N, 0.45);
  leaves.name = 'ginkgo-leaves'; leaves.material.side = THREE.DoubleSide; group.add(leaves);
  return { group, list, sway(phase) {
    for (let n = 0; n < N; n++) {
      const cl = clumps[n % clumps.length], a = rand(n, 1) * Math.PI * 2, r = cl[3] * Math.sqrt(rand(n, 2)) * 1.12;
      const w = Math.sin(2 * Math.PI * (phase * 2 + rand(n, 3)));
      leaves.set(n, (cl[0] + Math.cos(a) * r * 1.15 + 0.004 * w) * u, (cl[1] + Math.sin(a) * r * 0.82) * u, (cl[2] + 0.04 + 0.05 * rand(n, 4)) * u, 0.8 + 0.5 * rand(n, 5), (rand(n, 6) - 0.5) * 2 + 0.18 * w);
    }
    leaves.commit();
  } };
}

export function hedge(u) {
  const list = [];
  for (let i = 0; i < 17; i++) {
    const x = 0.34 + i * 0.066, r = 0.062 + 0.022 * rand(i, 11);
    list.push([orb(r, x, ground(-0.42) + 0.04 + 0.02 * rand(i, 12), -0.43, 1, 1, 0.6, 9), i % 3 ? 0x41743c : 0x4d8444]);
  }
  return list;
}

export function stumpRadio(u) {
  const group = new THREE.Group(); group.name = 'stump';
  const parts = [
    [G.lathe([[0.001, 0], [0.15, 0], [0.122, 0.04], [0.114, 0.13], [0.11, 0.142], [0.001, 0.142]]), 0x74553c],
    [G.cyl(0.102, 0.102, 0.004, 0, 0.143, 0, 0, 0, 0, 36), 0xd6ad77],
    [G.torus(0.066, 0.0026, Math.PI * 2, 0, 0.145, 0).rotateX(0), 0xa8804f],
  ];
  const ringFlat = (r) => new THREE.TorusGeometry(r, 0.0024, 6, 40).rotateX(Math.PI / 2).translate(0, 0.1455, 0);
  parts.pop(); parts.push([ringFlat(0.072), 0xa8804f], [ringFlat(0.038), 0xa8804f]);
  const radio = new THREE.Group(); radio.name = 'radio'; radio.position.set(-0.025 * u, 0.146 * u, -0.01 * u); radio.rotation.y = 0.25; group.add(radio);
  const list = [
    [soft(0.19, 0.12, 0.066, 0.22).translate(0, 0.064, 0), 0xb23a32],
    [soft(0.174, 0.092, 0.008, 0.25).translate(0, 0.057, 0.033), 0xe6ded0],
    [G.cyl(0.037, 0.037, 0.006, -0.038, 0.057, 0.038, Math.PI / 2, 0, 0, 32), 0x3a3432],
    [G.torus(0.039, 0.004, Math.PI * 2, -0.038, 0.057, 0.04), 0xc7c9c8],
    [soft(0.066, 0.026, 0.006, 0.25).translate(0.043, 0.079, 0.038), 0xf4cf6a],
    [G.cyl(0.0022, 0.0022, 0.022, 0.052, 0.079, 0.042, 0, 0, 0, 8), 0xb23a32],
    [G.cyl(0.014, 0.014, 0.012, 0.027, 0.04, 0.04, Math.PI / 2, 0, 0, 20), 0x55504c],
    [G.cyl(0.014, 0.014, 0.012, 0.063, 0.04, 0.04, Math.PI / 2, 0, 0, 20), 0x55504c],
    [tube([[-0.072, 0.118, 0], [-0.064, 0.152, 0], [0.064, 0.152, 0], [0.072, 0.118, 0]], 0.006, 14), 0x3a3432],
    [tube([[0.075, 0.12, -0.015], [0.115, 0.215, -0.015]], 0.0035, 2), 0xc7c9c8],
    [ball(0.0065, 0.115, 0.215, -0.015), 0xc7c9c8],
  ];
  for (let i = -2; i <= 2; i++) list.push([soft(0.06 - Math.abs(i) * 0.008, 0.004, 0.003, 0.5).translate(-0.038, 0.057 + i * 0.012, 0.042), 0xb9b3a8]);
  const all = [...parts, ...put(list, -0.025, 0.146, -0.01, 0.25)];
  const rings = [0, 1].map((i) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.05 * u, 0.0045 * u, 8, 48), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, depthWrite: false }));
    m.name = 'sound-ring-' + i; m.userData.flies = true; radio.add(m); return m;
  });
  return { group, list: all, sound(phase) {
    rings.forEach((m, i) => {
      const f = (phase * 10 + i / 2) % 1;
      m.position.set(-0.038 * u, (0.057 + 0.07 * f) * u, (0.05 + 0.02 * f) * u); m.scale.setScalar(0.5 + 2.4 * f);
      m.material.opacity = 0.9 * Math.sin(Math.PI * f) * (1 - f * 0.4);
    });
  } };
}

export function pigeon(u) {
  const group = new THREE.Group(); group.name = 'pigeon';
  const grey = 0x8d97ab, dark = 0x586074;
  const body = new THREE.Group(); body.name = 'pigeon-body'; group.add(body);
  const list = [
    [ball(0.04, 0, 0.052, 0, 0.9, 0.85, 1.15), grey],
    [ball(0.022, 0, 0.05, -0.052, 0.9, 0.45, 1.5), dark],
    [ball(0.026, 0, 0.072, 0.024, 0.95, 1.05, 0.9), 0x6c8f8a],
    [G.cyl(0.0035, 0.0035, 0.026, -0.012, 0.013, 0.004, 0, 0, 0, 8), 0xd8605c],
    [G.cyl(0.0035, 0.0035, 0.026, 0.012, 0.013, 0.004, 0, 0, 0, 8), 0xd8605c],
    [ball(0.008, -0.012, 0.003, 0.012, 1, 0.4, 1.6), 0xd8605c], [ball(0.008, 0.012, 0.003, 0.012, 1, 0.4, 1.6), 0xd8605c],
    ...put([
    [ball(0.022, 0, 0.008, 0.004), dark],
    [G.cyl(0.001, 0.007, 0.02, 0, 0.004, 0.032, Math.PI / 2, 0, 0, 10), 0xe9c9a0],
    [ball(0.0055, -0.017, 0.013, 0.015), 0xf29a3a], [ball(0.0055, 0.017, 0.013, 0.015), 0xf29a3a],
    [ball(0.0032, -0.0195, 0.013, 0.019), 0x17141a], [ball(0.0032, 0.0195, 0.013, 0.019), 0x17141a],
    ], 0, 0.092, 0.032, -0.2),
  ];
  const wings = [-1, 1].map((s) => {
    const w = new THREE.Group(); w.name = 'pigeon-wing'; w.position.set(s * 0.032 * u, 0.066 * u, 0); body.add(w);
    w.add(still(u, [
      [ball(0.03, s * 0.026, -0.004, -0.006, 1.1, 0.16, 0.78), grey],
      [ball(0.028, s * 0.062, -0.006, -0.012, 1.15, 0.12, 0.6), dark],
      [ball(0.012, s * 0.04, -0.001, -0.004, 1.3, 0.3, 1.2), 0x3c4254],
    ], 'pigeon-feathers'));
    return w;
  });
  // k 0 = folded along the side, 1 = stretched out and up
  return { group, list, wing(i, k) { const s = i ? 1 : -1; wings[i].rotation.set(1.05 * (1 - k), s * 1.15 * (1 - k), s * (-0.35 * (1 - k) + 0.75 * k)); wings[i].scale.setScalar(0.72 + 0.65 * k); } };
}

export function briefcase() {
  return [
    [soft(0.17, 0.12, 0.06, 0.2).translate(0, 0.06, 0), 0x6a4026],
    [soft(0.174, 0.045, 0.064, 0.25).translate(0, 0.1, 0), 0x7d4d2e],
    [tube([[-0.035, 0.118, 0], [-0.028, 0.148, 0], [0.028, 0.148, 0], [0.035, 0.118, 0]], 0.007, 14), 0x3b2417],
    [soft(0.018, 0.024, 0.008, 0.3).translate(-0.045, 0.082, 0.033), 0xd8b45a],
    [soft(0.018, 0.024, 0.008, 0.3).translate(0.045, 0.082, 0.033), 0xd8b45a],
  ];
}

export function sunHat(toyPerson, u, color, band) {
  const R = toyPerson.dims.headR / u, y = toyPerson.dims.headY / u;
  const h = still(u, [
    [lathe([[R * 0.93, 0], [R * 1.55, -R * 0.1], [R * 1.57, -R * 0.04], [R * 0.98, R * 0.1], [R * 0.86, R * 0.46], [R * 0.55, R * 0.68], [0.001, R * 0.73]]), color],
    [lathe([[R * 0.985, R * 0.09], [R * 0.95, R * 0.24]]), band],
  ], 'sun-hat');
  h.position.set(0, (y + R * 0.5) * u, -0.012 * u); h.rotation.x = -0.32;
  toyPerson.head.add(h);
}
