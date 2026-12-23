// Props of q-count-oranges: mandarins, the long abacus, the stall table with its blue cloth and striped awning.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball } from './toy-people-kit.js';
import { mat } from './scene-kit.js';
import { rand } from './timeline.js';

// one geometry out of [geometry, colour(position) | colour] pairs
function painted(list) {
  const pos = [], nor = [], col = [], c = new THREE.Color();
  for (const [g0, paint] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position;
    for (let i = 0; i < P.count; i++) {
      pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i));
      if (typeof paint === 'function') paint(c, P.getX(i), P.getY(i), P.getZ(i)); else c.set(paint);
      col.push(c.r, c.g, c.b);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}

// Instanced mandarins of radius r (u), with or without a leaf; the middle of the fruit is its origin.
export function mandarins(u, r, count, leaf) {
  const skin = new THREE.SphereGeometry(1, 22, 16).scale(1, 0.84, 1);
  const list = [[skin, (c, x, y, z) => { c.set(0xff8a0a); const n = Math.sin(x * 23 + y * 7) * Math.sin(y * 29 - z * 11) * Math.sin(z * 19 + x * 13); c.offsetHSL(n * 0.012, 0, n * 0.04 + y * 0.035); }],
    [new THREE.SphereGeometry(0.2, 12, 8).scale(1, 0.3, 1).translate(0, 0.83, 0), 0x6f8a24], [new THREE.CylinderGeometry(0.06, 0.08, 0.16, 8).translate(0, 0.91, 0), 0x6b5a26]];
  if (leaf) for (const [a, s] of [[0.5, 1], [2.9, 0.7]]) {
    const l = new THREE.SphereGeometry(1, 18, 10).scale(0.62 * s, 0.05, 0.3 * s), P = l.attributes.position;
    for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) - Math.pow(P.getX(i), 2) * 0.55);
    l.computeVertexNormals(); l.translate(0.6 * s, 0, 0).rotateZ(0.25).rotateY(a).translate(0, 0.96, 0);
    list.push([l, (c, x, y, z) => c.set(0x2f7d32).offsetHSL(0, 0, Math.sin(x * 9 + z * 13) * 0.03)]);
  }
  const geo = painted(list).scale(r * u, r * u, r * u);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, emissive: 0x2a1000 }), count);
  m.name = leaf ? 'leafed mandarins' : 'mandarins'; m.frustumCulled = false;
  return m;
}

export function beads(u, count) {
  const profile = [[0.007, -0.021], [0.026, -0.021], [0.037, -0.012], [0.042, 0], [0.037, 0.012], [0.026, 0.021], [0.007, 0.021]].map(([a, b]) => new THREE.Vector2(a * u, b * u));
  const geo = new THREE.LatheGeometry(profile, 24).rotateZ(Math.PI / 2);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x9c5320, roughness: 0.3, clearcoat: 0.8, emissive: 0x2a1205 }), count);
  m.name = 'beads'; m.frustumCulled = false;
  return m;
}

// the abacus: two turned end blocks, a brass rod at the beads' height, a low base board. x0..x1 along the table.
export function abacus(u, x0, x1, y) {
  const mid = (x0 + x1) / 2, len = x1 - x0;
  const g = new THREE.Group(); g.name = 'abacus';
  const wood = [pillow(0.042, y + 0.05, 0.09, 0.35).translate(x0, (y + 0.05) / 2, 0), pillow(0.042, y + 0.05, 0.09, 0.35).translate(x1, (y + 0.05) / 2, 0), pillow(len, 0.018, 0.085, 0.3).translate(mid, 0.009, 0)];
  wood.forEach((geo, i) => { geo.scale(u, u, u); const m = new THREE.Mesh(geo, mat.wood(u, 0xd29a58, { along: 'x' })); m.name = `frame ${i}`; g.add(m); });
  g.add(still(u, [[G.cyl(0.0065, 0.0065, len, mid, y, 0, 0, 0, Math.PI / 2, 12), 0xd7c088]], 'rod', { glow: 0.2 }));
  return g;
}

// the cloth: the table top, and the skirt that hangs from its front edge in soft folds down to the ground
export function cloth(u, w, d) {
  const g = pillow(w, 0.04, d, 0.14).translate(0, -0.02, -d / 2); g.scale(u, u, u);
  const top = new THREE.Mesh(g, mat.cloth(u, 0x1f3568)); top.name = 'table top';
  return top;
}
export function skirt(u, w, h) {
  const g = new THREE.PlaneGeometry(w, h, 120, 6), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), down = 0.5 - y / h;
    P.setZ(i, (Math.sin(x * 38) * 0.018 + Math.sin(x * 17 + 1) * 0.008) * down);
  }
  g.computeVertexNormals(); g.translate(0, -h / 2, 0); g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x1c2f60, roughness: 0.95, side: THREE.DoubleSide })); m.name = 'skirt';
  return m;
}

// a striped, scalloped awning on two wooden posts
export function awning(u, w, y, postH) {
  const bits = [], n = 9, s = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + s * (i + 0.5), c = i % 2 ? 0xf2ead8 : 0xc8402f;
    bits.push([pillow(s + 0.004, 0.022, 0.2, 0.2).rotateX(0.42).translate(x, y + 0.04, 0), c]);
    bits.push([pillow(s - 0.004, 0.06, 0.014, 0.4).translate(x, y - 0.025, 0.09), c], [ball(s / 2 - 0.003, x, y - 0.055, 0.09, 1, 0.7, 0.14), c]);
  }
  for (const x of [-w / 2 + 0.02, w / 2 - 0.02]) bits.push([G.cyl(0.015, 0.017, postH, x, y + 0.04 - postH / 2, -0.08, 0, 0, 0, 14), 0x8a5a30]);
  return still(u, bits, 'awning', { glow: 0.12 });
}

// the heap: a mound of fruit, layer by layer, the same every time (positions of the middles, table space)
export function heapSpots(r) {
  const out = [], layer = (n, cx, cz, rows, y, seed) => {
    rows.forEach((cols, j) => { for (let i = 0; i < cols; i++) out.push({ x: cx + (i - (cols - 1) / 2) * r * 2.02 + (rand(seed + j * 9 + i, 1) - 0.5) * r * 0.3, y, z: cz + (j - (rows.length - 1) / 2) * r * 1.75 + (rand(seed + j * 9 + i, 2) - 0.5) * r * 0.25 }); });
  };
  layer(0, -0.38, -0.33, [4, 5, 4], r * 0.85, 1); layer(1, -0.38, -0.33, [3, 4, 3], r * 2.25, 40); layer(2, -0.39, -0.34, [2, 3], r * 3.6, 80); layer(3, -0.39, -0.34, [1], r * 4.85, 99);
  out.push({ x: -0.55, y: r * 0.85, z: -0.17 }, { x: -0.45, y: r * 0.85, z: -0.18 });
  return out;
}
