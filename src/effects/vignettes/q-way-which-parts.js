// どちら: the heath. Two white paths, mirror images, each going behind its own dune; a post with two blank arms; what the
// traveller carries, and the gulls. Plan units, mirrored about x = MID.
import * as THREE from 'three';
import { still, pillow, ball, ring, lathe, tube } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { fy } from './q-way-here-parts.js';
import { rand } from './timeline.js';

export const MID = 0.8, RISE = 0.56, BACK = -0.3;
export const WAY = [[0, 0.44], [0.025, 0.31], [0.15, 0.21], [0.29, 0.11], [0.31, -0.02], [0.23, -0.15], [0.3, -0.28]];   // [off the middle, z]
const box = (w, h, d, x, y, z, r = 0.006) => rbox(w, h, d, r).translate(x, y, z);
export const DUNE = { off: 0.43, z: -0.19, rx: 0.2, rz: 0.1, h: 0.2 };

export function heath(u) {
  const g = new THREE.Group(); g.name = 'heath';
  const domes = [];
  for (const s of [-1, 1]) {
    const d = new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), p = d.attributes.position;
    for (let i = 0; i < p.count; i++) { const h = p.getY(i); p.setXYZ(i, p.getX(i) + s * 0.3 * h * h, h * (0.7 + 0.3 * h * h), p.getZ(i)); }       // a crest blown outward
    d.scale(DUNE.rx, DUNE.h, DUNE.rz); d.translate(MID + s * DUNE.off, fy(DUNE.z, RISE) - 0.015, DUNE.z); d.computeVertexNormals(); domes.push(d);
  }
  g.add(solid(u, mat.cloth(u, 0xd8b070), 'dunes', ...domes));
  // the two paths, one mesh
  const pos = [], idx = [], edge = [];
  for (const s of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => new THREE.Vector3(MID + s * (x + 0.012), 0, z))), first = pos.length / 3;
    for (let i = 0; i <= 50; i++) {
      const p = curve.getPoint(i / 50), d = curve.getTangent(i / 50), l = Math.hypot(d.x, d.z), w = 0.075 - 0.03 * (i / 50);
      for (const k of [-1, 1]) { const x = p.x - (k * d.z / l) * w, z = p.z + (k * d.x / l) * w; pos.push(x, fy(z, RISE) + 0.004 + (s > 0 ? 0.0005 : 0), z); }
      if (i) { const a = first + 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      if (i % 4 === 2 && i > 8) for (const k of [-1, 1]) { const x = p.x - (k * d.z / l) * (w + 0.012), z = p.z + (k * d.x / l) * (w + 0.012); edge.push([new THREE.SphereGeometry(0.012, 8, 6).scale(1.2, 0.75, 1).translate(x, fy(z, RISE) + 0.004, z), 0xa89a86]); }
    }
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); pg.setIndex(idx); pg.computeVertexNormals();
  if (pg.attributes.normal.getY(0) < 0) { pg.index.array.reverse(); pg.computeVertexNormals(); }
  pg.scale(u, u, u);
  const paths = new THREE.Mesh(pg, new THREE.MeshStandardMaterial({ color: 0xfff4dc, roughness: 0.95, side: THREE.DoubleSide, emissive: 0x4a4030 })); paths.name = 'paths'; g.add(paths);
  // heather and dry grass, the same on both sides
  const tuft = [], flower = [];
  for (let i = 0; i < 40; i++) {
    const off = 0.14 + rand(i, 1) * 0.45, z = -0.12 + rand(i, 2) * 0.52, y = fy(z, RISE);
    if (WAY.some(([x, wz]) => Math.hypot(x - off, wz - z) < 0.13)) continue;
    for (const s of [-1, 1]) {
      const x = MID + s * off; if (x < 0.2) continue;
      if (i % 2) for (let k = 0; k < 4; k++) flower.push([new THREE.SphereGeometry(0.016 + rand(i, k) * 0.01, 8, 6).translate(x + (rand(i, k + 3) - 0.5) * 0.06, y + 0.012 + rand(i, k + 7) * 0.012, z + (rand(i, k + 9) - 0.5) * 0.03), k % 2 ? 0x8e4f7e : 0xa8628f]);
      else for (let k = -2; k <= 2; k++) tuft.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y, z), new THREE.Vector3(x + k * 0.006, y + 0.045, z), new THREE.Vector3(x + k * 0.022, y + 0.055 - Math.abs(k) * 0.008, z)), 5, 0.0025, 5), 0xc9b25a]);
    }
  }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 1.3, x = MID + s * (DUNE.off + 0.04 + a * 0.13), y = fy(DUNE.z, RISE) - 0.025 + DUNE.h * Math.max(0.2, 1 - a * a * 1.7), z = DUNE.z + 0.02;
    for (let k = -2; k <= 2; k++) tuft.push([new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, y - 0.02, z), new THREE.Vector3(x + k * 0.006, y + 0.04, z), new THREE.Vector3(x + k * 0.02 + s * 0.012, y + 0.052 - Math.abs(k) * 0.008, z)), 5, 0.0025, 5), 0x8f9a4a]);
  }
  g.add(still(u, [...tuft, ...flower, ...edge], 'heather', { glow: 0.18 }));
  // the post with its two blank arms, exactly alike
  const y = fy(-0.13, RISE), wood = [box(0.035, 0.74, 0.035, MID, y + 0.37, -0.13, 0.008), ball(0.026, MID, y + 0.755, -0.13)];
  for (const s of [-1, 1]) {
    const sh = new THREE.Shape(); sh.moveTo(0.01, -0.033); sh.lineTo(0.17, -0.033); sh.lineTo(0.215, 0); sh.lineTo(0.17, 0.033); sh.lineTo(0.01, 0.033); sh.closePath();
    const arm = new THREE.ExtrudeGeometry(sh, { depth: 0.016, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }).translate(0, 0, -0.008);
    if (s < 0) arm.rotateY(Math.PI);
    wood.push(arm.translate(MID, y + 0.68, -0.13));
  }
  g.add(solid(u, mat.wood(u, 0x9a6a40, { along: 'x' }), 'post', ...wood.map((w) => (w.index ? w.toNonIndexed() : w))));
  return g;
}

// a swimming ring, red and white, worn like a sash (ring in the x-y plane round the middle of the chest)
export function swimRing(u) {
  const list = [];
  for (let i = 0; i < 8; i++) list.push([new THREE.TorusGeometry(0.135, 0.033, 14, 10, Math.PI / 4 + 0.01).rotateZ((i * Math.PI) / 4), i % 2 ? 0xf8f4ec : 0xe2453a]);
  return still(u, list, 'swim-ring', { glow: 0.35 });
}
export function basket(u) {
  const list = [[pillow(0.17, 0.09, 0.11, 0.35).translate(0, 0.045, 0), 0xb8823f], [pillow(0.19, 0.022, 0.125, 0.35).translate(0, 0.092, 0), 0x8f5f2c], [pillow(0.1, 0.02, 0.1, 0.5).translate(-0.03, 0.104, 0.006), 0xd8433c], [tube([[-0.075, 0.09, 0], [-0.05, 0.155, 0], [0, 0.175, 0], [0.05, 0.155, 0], [0.075, 0.09, 0]], 0.009), 0x8f5f2c]];
  for (const y of [0.022, 0.045, 0.068]) list.push([box(0.172, 0.006, 0.114, 0, y, 0, 0.002), 0x8f5f2c]);
  return still(u, list, 'basket', { glow: 0.25 });
}
export const strawHat = (u) => still(u, [[lathe([[0.001, 0.078], [0.055, 0.076], [0.085, 0.06], [0.096, 0.012], [0.1, 0.006], [0.19, -0.004], [0.194, 0.004], [0.1, 0.016]]), 0xe8c468], [ring(0.096, 0.01, 0, 0.024, 0), 0x2f6f9a]], 'straw-hat', { glow: 0.28 });

// a gull: a body and two wings that beat at the shoulder
export function gull(u) {
  const g = new THREE.Group(); g.name = 'gull';
  g.add(still(u, [[ball(0.03, 0, 0, 0, 1, 0.85, 1.8), 0xffffff], [ball(0.019, 0, 0.018, 0.05), 0xffffff], [G.cyl(0.002, 0.008, 0.028, 0, 0.015, 0.08, Math.PI / 2), 0xf0a52a], [pillow(0.035, 0.008, 0.045, 0.6).translate(0, 0.002, -0.062), 0xb9c2cc], [ball(0.004, 0.012, 0.022, 0.062), 0x14141a], [ball(0.004, -0.012, 0.022, 0.062), 0x14141a]], 'gull-body', { glow: 0.45 }));
  const wings = [1, -1].map((s) => { const w = new THREE.Group(); w.add(still(u, [[pillow(0.09, 0.009, 0.05, 0.7).translate(s * 0.047, 0, 0), 0xf2f4f8], [pillow(0.07, 0.007, 0.03, 0.8).rotateY(s * 0.3).translate(s * 0.115, 0, -0.012), 0x5b6572]], 'wing', { glow: 0.4 })); w.position.x = s * 0.018 * u; g.add(w); return w; });
  g.userData.flies = true;
  g.flap = (a) => { wings[0].rotation.z = a; wings[1].rotation.z = -a; };
  return g;
}
