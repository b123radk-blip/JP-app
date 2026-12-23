// Props of q-park-sports: the park seen as a model (board space: x across, y up off the ground, z = -depth toward the
// back), and the little athletes, all instanced.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, tube } from './toy-people-kit.js';

export const TILT = 1.06, STAND = -0.9;          // the board leans to the viewer; people and trees stand up again
export const FIELD = { foot: [-0.25, 0.66, 0.46, 0.33], tennis: [0.265, 0.66, 0.42, 0.33], pool: [-0.25, 0.265, 0.46, 0.3], basket: [0.265, 0.265, 0.42, 0.3] };   // x, depth, w, d

const round = (w, h, r) => {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
const flat = (shape, y, x = 0, depth = 0, h = 0.002) => new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(x, y, -depth);
const ringShape = (w, h, r, t) => { const s = round(w, h, r); s.holes.push(new THREE.Path(round(w - t * 2, h - t * 2, Math.max(0.005, r - t)).getPoints(14))); return s; };
const strip = (x, depth, w, d, y, h = 0.002) => new THREE.BoxGeometry(w, h, d).translate(x, y, -depth);
const circle = (x, depth, r, t, y) => new THREE.RingGeometry(r - t, r, 32).rotateX(-Math.PI / 2).translate(x, y, -depth);

export function ground(u) {
  const bits = [], add = (g, c) => bits.push([g, c]), white = 0xf6f7f0;
  add(flat(round(1.24, 0.97, 0.06), -0.045, 0, 0.475, 0.044), 0x58a344);
  add(flat(ringShape(1.19, 0.92, 0.2, 0.072), 0, 0, 0.475), 0xc8462f);
  for (const k of [0.024, 0.048]) add(flat(ringShape(1.19 - k * 2, 0.92 - k * 2, 0.2 - k, 0.004), 0.0021, 0, 0.475), 0xf2c9b8);
  add(strip(0, 0.066, 0.012, 0.07, 0.004), white); add(strip(0.018, 0.066, 0.012, 0.07, 0.004), 0x333333);
  add(strip(0, 0.46, 1.04, 0.05, 0.001), 0xe4d3a4); add(strip(0.02, 0.475, 0.04, 0.77, 0.0012), 0xe4d3a4);
  const [fx, fz, fw, fd] = FIELD.foot;
  for (let i = 0; i < 6; i++) add(strip(fx - fw / 2 + (i + 0.5) * fw / 6, fz, fw / 6, fd, 0.003), i % 2 ? 0x4cb23f : 0x3c9a34);
  add(flat(ringShape(fw - 0.02, fd - 0.02, 0.006, 0.006), 0.004, fx, fz), white); add(strip(fx, fz, 0.006, fd - 0.02, 0.005), white); add(circle(fx, fz, 0.055, 0.006, 0.0062), white);
  const [tx, tz, tw, td] = FIELD.tennis;
  add(strip(tx, tz, tw, td, 0.003), 0x2f7d4a); add(strip(tx, tz, tw - 0.07, td - 0.08, 0.004), 0x3b6fc4);
  add(flat(ringShape(tw - 0.07, td - 0.08, 0.004, 0.006), 0.0055, tx, tz), white);
  for (const s of [-1, 1]) add(strip(tx + s * 0.09, tz, 0.005, td - 0.08, 0.006), white);
  add(strip(tx, tz, 0.18, 0.005, 0.006), white);
  const [bx, bz, bw, bd] = FIELD.basket;
  add(strip(bx, bz, bw, bd, 0.003), 0xe08a3c); add(flat(ringShape(bw - 0.03, bd - 0.03, 0.006, 0.006), 0.0045, bx, bz), white);
  add(strip(bx + bw / 2 - 0.08, bz, 0.13, 0.11, 0.0048), 0xb3472e); add(circle(bx + bw / 2 - 0.145, bz, 0.055, 0.006, 0.0075), white); add(circle(bx - bw / 2 + 0.02, bz, 0.055, 0.006, 0.0062), white);
  const [px, pz, pw, pd] = FIELD.pool;
  add(flat(round(pw, pd, 0.02), 0.002, px, pz), 0xd8d4c8); add(flat(round(pw - 0.045, pd - 0.045, 0.012), 0.005, px, pz), 0x19c3d8);
  for (const k of [-1, 0, 1]) for (let i = 0; i < 22; i++) add(ball(0.008, px - pw / 2 + 0.035 + i * (pw - 0.07) / 21, 0.01, -(pz + k * 0.066), 1.1, 0.8, 0.8), i % 4 < 2 ? 0xe8402f : 0xffffff);
  return still(u, bits, 'ground', { glow: 0.14 });
}

// round-crowned trees standing on the board, placed between and behind the fields
export function trees(u) {
  const bits = [], spots = [[-0.555, 0.93, 1], [-0.4, 0.95, 0.8], [-0.2, 0.945, 1], [0.02, 0.95, 0.9], [0.22, 0.945, 0.8], [0.42, 0.95, 1], [0.565, 0.925, 0.85], [0.02, 0.82, 0.7], [0.02, 0.47, 0.75], [-0.52, 0.462, 0.7], [0.52, 0.462, 0.7], [-0.585, 0.02, 0.75], [0.59, 0.02, 0.8]];
  for (const [x, d, s] of spots) {
    for (const [g, c] of [[G.cyl(0.008, 0.011, 0.05, 0, 0.022, 0, 0, 0, 0, 8), 0x7a5232], [ball(0.036, 0, 0.068, 0), 0x2f8a3a], [ball(0.026, -0.023, 0.055, 0.008), 0x3d9a3e], [ball(0.024, 0.022, 0.062, 0.01), 0x57ad45], [ball(0.022, 0.002, 0.092, 0.006), 0x6abb4c]]) bits.push([g.scale(s, s, s).rotateX(STAND).translate(x, 0, -d), c]);
  }
  return still(u, bits, 'trees', { glow: 0.14 });
}

// goal, tennis net and basketball hoop. The goal's net is its own group (origin on the goal line) so that it can bulge.
export function gear(u) {
  const g = new THREE.Group(); g.name = 'gear';
  const up = geo => geo.rotateX(STAND), bits = [];
  const [fx, fz, fw] = FIELD.foot, gx = fx + fw / 2 - 0.055;
  const net = new THREE.Group(); net.name = 'goal net'; net.position.set(gx * u, 0, -fz * u); g.add(net);
  const white = [[G.capsule(0.008, 0.13, 0, 0.065, 0.085), 0xffffff], [G.capsule(0.008, 0.13, 0, 0.065, -0.085), 0xffffff], [G.cyl(0.008, 0.008, 0.17, 0, 0.13, 0, Math.PI / 2, 0, 0, 8), 0xffffff]];
  for (const [geo, c] of white) bits.push([up(geo).translate(gx, 0, -fz), c]);
  const lines = [], line = (a, b) => lines.push([tube([a, b], 0.0022), 0xdfe8ee]);
  for (let i = 0; i <= 8; i++) { const z = -0.085 + i * 0.17 / 8; line([0, 0.13, z], [0.05, 0.105, z]); line([0.05, 0.105, z], [0.065, 0, z]); }
  for (let j = 0; j <= 4; j++) line([0.05 + 0.015 * (1 - j / 4), j * 0.105 / 4, -0.085], [0.05 + 0.015 * (1 - j / 4), j * 0.105 / 4, 0.085]);
  for (const [geo, c] of lines) net.add(still(u, [[up(geo), c]], `net ${net.children.length}`, { glow: 0.35 }));
  merge(net);
  const [tx, tz, , td] = FIELD.tennis, h = td - 0.07;
  const slant = z => -z * 0.3, post = (z, y0, y1, r, c) => bits.push([up(tube([[0, y0, 0], [0, y1, 0]], r)).translate(tx + slant(z), 0, -tz + z), c]);   // a little aslant, so that its face shows
  for (let i = 0; i <= 14; i++) post(-h / 2 + i * h / 14, 0, 0.05, 0.0022, 0xc8d0d8);
  for (const s of [-1, 1]) post(s * h / 2, 0, 0.065, 0.007, 0x2a2e36);
  for (const [y, r] of [[0.018, 0.002], [0.034, 0.002], [0.052, 0.007]]) for (let i = 0; i < 6; i++) {
    const z0 = -h / 2 + i * h / 6, z1 = z0 + h / 6, at = z => [tx + slant(z), y * Math.cos(STAND), -tz + z + y * Math.sin(STAND)];
    bits.push([tube([at(z0), at(z1)], r), 0xffffff]);
  }
  const [bx, bz, bw] = FIELD.basket, hx = bx + bw / 2 - 0.03;
  for (const [geo, c] of [[G.capsule(0.01, 0.2, 0, 0.1, 0), 0x454c58], [pillow(0.018, 0.095, 0.13, 0.25).translate(-0.012, 0.215, 0), 0xffffff], [pillow(0.004, 0.042, 0.055, 0.2).translate(-0.023, 0.205, 0), 0xe8402f],
    [G.torus(0.038, 0.0065, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.063, 0.185, 0), 0xff5a1f]]) bits.push([up(geo).translate(hx, 0, -bz), c]);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = a + 0.5; bits.push([up(tube([[-0.063 + Math.cos(a) * 0.036, 0.183, Math.sin(a) * 0.036], [-0.063 + Math.cos(b) * 0.021, 0.14, Math.sin(b) * 0.021]], 0.0022)).translate(hx, 0, -bz), 0xffffff]); }
  g.add(still(u, bits, 'posts', { glow: 0.2 }));
  return { group: g, net, goalX: gx, hoop: new THREE.Vector3(hx - 0.063, 0.185 * Math.cos(STAND), -bz + 0.185 * Math.sin(STAND)) };
}
function merge(group) {   // all the little rods of the net into its first mesh
  const meshes = [...group.children], first = meshes[0], pos = [], nor = [], col = [];
  for (const m of meshes) { const q = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry; pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); col.push(...q.attributes.color.array); group.remove(m); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, first.geometry.attributes.color.itemSize));
  first.geometry = geo; group.add(first);
}

// Athletes: set(i, pose) with { x, d (depth), y, yaw, legs: [a, b], arms: [a, b], out, lean, shirt, shorts, hide legs }.
export function athletes(u, n, shirts, shorts) {
  const make = (geo, count, name) => {
    geo.scale(u, u, u);
    const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: 0x161616 }), count); m.name = name; m.frustumCulled = false; return m;
  };
  const limb = (r, len) => new THREE.CapsuleGeometry(r, len, 4, 10).translate(0, -len / 2 - r * 0.4, 0);
  const torso = make(new THREE.CapsuleGeometry(0.021, 0.026, 6, 14).scale(1.05, 1, 0.85), n, 'shirts'), head = make(new THREE.SphereGeometry(0.023, 16, 12), n, 'heads');
  const hair = make(new THREE.SphereGeometry(0.0245, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.5).rotateX(-0.45), n, 'hair');
  const legs = make(limb(0.01, 0.043), n * 2, 'legs'), arms = make(limb(0.0078, 0.036), n * 2, 'arms');
  const meshes = [torso, head, hair, legs, arms], col = new THREE.Color(), skins = [0xf2c29b, 0xd9a074, 0x9c6644, 0xf6cfae], hairs = [0x2a1a10, 0x5a3418, 0x171311, 0xb07a30];
  for (let i = 0; i < n; i++) {
    torso.setColorAt(i, col.set(shirts[i])); head.setColorAt(i, col.set(skins[i % 4])); hair.setColorAt(i, col.set(hairs[(i * 3) % 4]));
    for (let s = 0; s < 2; s++) { legs.setColorAt(i * 2 + s, col.set(shorts[i])); arms.setColorAt(i * 2 + s, col.set(skins[i % 4])); }
  }
  const F = new THREE.Matrix4(), M = new THREE.Matrix4(), R = new THREE.Matrix4(), hand = new THREE.Vector3();
  const part = (mesh, i, x, y, rx = 0, rz = 0) => { M.makeRotationFromEuler(E.set(rx, 0, rz)); M.setPosition(x * u, y * u, 0); mesh.setMatrixAt(i, R.multiplyMatrices(F, M)); };
  const E = new THREE.Euler();
  return {
    group: meshes,
    set(i, p) {
      F.makeTranslation(p.x * u, (p.y ?? 0) * u, -p.d * u).multiply(R.makeRotationX(STAND)).multiply(M.makeRotationY(p.yaw ?? 0)).multiply(R.makeRotationX(p.lean ?? 0));
      const S = p.size ?? 1; F.multiply(R.makeScale(S, S, S));
      part(torso, i, 0, 0.085); part(head, i, 0, 0.136); part(hair, i, 0, 0.139);
      for (let s = 0; s < 2; s++) {
        const side = s ? 1 : -1;
        part(legs, i * 2 + s, side * 0.013, 0.063, p.legs?.[s] ?? 0, side * 0.05);
        part(arms, i * 2 + s, side * 0.027, 0.105, p.arms?.[s] ?? 0, side * (p.out?.[s] ?? 0.22));
      }
    },
    // where the hand of side s (0 left, 1 right) is, for a racket: call right after set(i)
    hand(i, s) { arms.getMatrixAt(i * 2 + s, M); return hand.set(0, -0.048 * u, 0).applyMatrix4(M); },
    commit() { for (const m of meshes) m.instanceMatrix.needsUpdate = true; }
  };
}

export function sportBalls(u) {
  const mk = (r, c, patch, name) => {
    const geo = new THREE.SphereGeometry(r * u, 20, 14), P = geo.attributes.position, col = [], k = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) / (r * u), y = P.getY(i) / (r * u), z = P.getZ(i) / (r * u); k.set(patch(x, y, z) ? 0x1d1d22 : c); col.push(k.r, k.g, k.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: new THREE.Color(c).multiplyScalar(0.18) })); m.name = name; return m;
  };
  return {
    foot: mk(0.034, 0xffffff, (x, y, z) => [[0, 0, 1], [0.9, 0.45, 0], [-0.9, 0.45, 0], [0, -0.85, 0.5], [0, 0.85, 0.5]].some(([a, b, c]) => x * a + y * b + z * c > 0.88 * Math.hypot(a, b, c)), 'football'),
    tennis: mk(0.025, 0xd8ff1e, () => false, 'tennis ball'),
    basket: mk(0.036, 0xf57a18, (x, y, z) => Math.abs(x) < 0.09 || Math.abs(y) < 0.09, 'basketball')
  };
}
export function racket(u) {
  return still(u, [[G.torus(0.022, 0.004, Math.PI * 2, 0, 0.045, 0).scale(1, 1.15, 1), 0x22242c], [G.cyl(0.004, 0.004, 0.028, 0, 0.012, 0, 0, 0, 0, 8), 0x22242c], [ball(0.021, 0, 0.05, 0, 1, 1.15, 0.08), 0xe9eef2]], 'racket', { glow: 0.2 });
}
