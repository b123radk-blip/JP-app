// Props of q-chew-well: the cow, the man's cheeks, bread, hat and napkin, the table, fence, meadow and a snail.
import * as THREE from 'three';
import { still, sheet, ball, tube, pillow, lathe, ring } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { rand } from './timeline.js';

const HIDE = 0x9a5a34, WHITE = 0xf6efe4, MUZZLE = 0xe9bfa8, DARK = 0x2a1a16, HORN = 0xe8dcc0;

// a smooth tapered limb along a bent line (the neck, the tail)
function taper(pts, r0, r1, nu = 24, nv = 24) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), F = c.computeFrenetFrames(nu, false);
  return sheet(nu, nv, (s, t) => {
    const i = Math.round(s * nu), p = c.getPointAt(i / nu), a = -t * Math.PI * 2, r = r0 + (r1 - r0) * (i / nu);
    return [p.x + r * (Math.cos(a) * F.normals[i].x + Math.sin(a) * F.binormals[i].x), p.y + r * (Math.cos(a) * F.normals[i].y + Math.sin(a) * F.binormals[i].y), p.z + r * (Math.cos(a) * F.normals[i].z + Math.sin(a) * F.binormals[i].z)];
  });
}

// body in plan units; `head` = where the neck ends, `yaw` = the way it faces
export function cowBody(u, head, yaw) {
  const f = [Math.sin(yaw), Math.cos(yaw)], at = (back, y) => [head[0] - f[0] * back, y, head[2] - f[1] * back];
  const mid = at(0.36, 0.34), turn = yaw;
  const put = (g, x, y, z) => g.rotateY(turn).translate(mid[0] + x * f[1] + z * f[0], mid[1] + y, mid[2] - x * f[0] + z * f[1]);
  const list = [[put(pillow(0.29, 0.29, 0.46, 0.75), 0, 0, 0), HIDE],
    [put(ball(0.09, 0, 0, 0, 0.5, 1, 1.2, 24), 0.104, 0.01, -0.02), WHITE],
    [taper([at(0.22, 0.4), at(0.11, 0.52), at(0.03, head[1] - 0.02)], 0.125, 0.074), HIDE]];
  for (const x of [-0.09, 0.09]) for (const z of [-0.14, 0.15]) {
    list.push([put(taper([[0, 0.02, 0], [0, -0.14, 0.005], [0, -0.3, 0]], 0.048, 0.028, 10, 14), 0, 0, 0).translate(x * f[1] + z * f[0], 0, -x * f[0] + z * f[1]), HIDE]);
    list.push([put(lathe([[0, -0.34], [0.038, -0.335], [0.03, -0.29], [0, -0.288]]), x, 0, z), DARK]);
  }
  return still(u, list, 'cow-body', { glow: 0.3 });
}

// the head, origin at the poll; faces +z, nose dipped. jaw, ears and lids move
export function cowHead(u) {
  const head = new THREE.Group(); head.name = 'cow-head'; head.rotation.order = 'YXZ';
  const eye = (s) => [[ball(0.027, s * 0.082, 0.018, 0.076, 1, 1, 0.8, 20), WHITE], [ball(0.019, s * 0.094, 0.014, 0.089, 1, 1.05, 0.8, 18), DARK], [ball(0.0055, s * 0.098, 0.022, 0.104), 0xffffff]];
  const skull = [[ball(0.105, 0, 0, 0.015, 1, 0.94, 0.95, 40), HIDE], [taper([[0, -0.005, 0.04], [0, -0.035, 0.11], [0, -0.055, 0.16]], 0.085, 0.066, 12, 28), HIDE],
    [ball(0.05, 0, 0.03, 0.092, 0.62, 1.15, 0.55, 24), WHITE], [taper([[0, 0.04, 0.108], [0, -0.01, 0.152], [0, -0.035, 0.195]], 0.022, 0.026, 10, 16), WHITE],
    [pillow(0.175, 0.105, 0.125, 0.75).translate(0, -0.058, 0.187), MUZZLE], ...eye(1), ...eye(-1)];
  for (const s of [-1, 1]) {
    skull.push([ball(0.0145, s * 0.04, -0.043, 0.247, 1, 0.75, 0.5), 0x8a5048]);
    skull.push([taper([[s * 0.05, 0.075, -0.005], [s * 0.1, 0.11, -0.01], [s * 0.11, 0.155, 0.005]], 0.021, 0.004, 12, 14), HORN]);
  }
  for (let i = 0; i < 9; i++) skull.push([ball(0.018, (rand(i, 1) - 0.5) * 0.07, 0.09 + rand(i, 2) * 0.02, 0.02 + rand(i, 3) * 0.04, 1, 0.7, 1), 0x70401f]);
  head.add(still(u, skull, 'cow-skull', { glow: 0.32 }));
  const jaw = new THREE.Group(); jaw.name = 'jaw'; head.add(jaw);
  const j = [[pillow(0.14, 0.056, 0.12, 0.75).translate(0, -0.128, 0.158), 0xdca890], [tube([[-0.066, -0.104, 0.175], [-0.035, -0.108, 0.216], [0, -0.11, 0.222], [0.035, -0.108, 0.216], [0.066, -0.104, 0.175]], 0.0048), DARK]];
  for (let i = 0; i < 9; i++) {                                   // grass hanging out at the side of the mouth
    const a = i * 0.17, l = 0.07 + rand(i, 5) * 0.05;
    j.push([taper([[0.045, -0.108, 0.2], [0.075 + l * 0.6, -0.1 + 0.03 * Math.sin(i * 2), 0.21], [0.075 + l * Math.cos(a * 0.6), -0.11 - l * Math.sin(a) * 0.8 + 0.02, 0.215 + 0.006 * i]], 0.0055, 0.001, 8, 6), i % 2 ? 0x6fb830 : 0x93cc3c]);
  }
  jaw.add(still(u, j, 'cow-chin', { glow: 0.32 }));
  const lids = still(u, [-1, 1].map((s) => [new THREE.SphereGeometry(0.029, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42).rotateX(0.35).rotateZ(-s * 0.2).translate(s * 0.083, 0.018, 0.077), 0x87492a]), 'cow-lids', { glow: 0.3 });
  head.add(lids);
  const ears = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.name = 'ear'; g.position.set(s * 0.09 * u, 0.04 * u, -0.01 * u); head.add(g);
    g.add(still(u, [[ball(0.05, s * 0.052, 0, 0, 1.25, 0.55, 0.32, 20), HIDE], [ball(0.033, s * 0.056, -0.002, 0.012, 1.3, 0.55, 0.25, 16), MUZZLE]], 'cow-ear', { glow: 0.3 }));
    return { g, s };
  });
  return { head, jaw, lids, ears };
}

export const cheek = (u, R, skin) => still(u, [[ball(R * 0.4, 0, 0, 0, 1, 0.92, 0.9, 24), skin], [ball(R * 0.17, 0, -R * 0.03, R * 0.29, 1.1, 0.8, 0.35, 16), 0xf4ae9c]], 'cheek');

export function bread(u, bitten) {                                // a slice of dark rye, upright, faces +z
  const shape = (k) => {
    const s = new THREE.Shape(); s.moveTo(-0.05 * k, -0.048 * k); s.lineTo(0.05 * k, -0.048 * k); s.lineTo(0.052 * k, 0.016 * k);
    if (bitten) { s.quadraticCurveTo(0.06 * k, 0.032, 0.04, 0.038 * k); s.quadraticCurveTo(0.012, 0.038, 0.016, 0.052 * k); s.quadraticCurveTo(-0.004, 0.034, -0.008, 0.06 * k); }
    else s.bezierCurveTo(0.085 * k, 0.062 * k, 0.03 * k, 0.062 * k, 0, 0.06 * k);
    s.bezierCurveTo(-0.045 * k, 0.062 * k, -0.082 * k, 0.05 * k, -0.052 * k, 0.014 * k); s.closePath(); return s;
  };
  const list = [[G.slab(shape(1), 0.022, 0.005), 0x4a2410], [G.slab(shape(0.84), 0.03, 0.002), 0x9a6434]];
  for (let i = 0; i < 16; i++) list.push([ball(0.0035, (rand(i, 7) - 0.5) * 0.06, (rand(i, 8) - 0.6) * 0.06, 0.017, 1.5, 0.8, 0.6, 8), i % 3 ? 0x5a3014 : 0xd8b070]);
  return still(u, list, 'bread', { glow: 0.3, roughness: 0.95 });
}

export const hat = (u, R) => still(u, [[lathe([[0, R * 0.78], [R * 0.62, R * 0.72], [R * 0.8, R * 0.42], [R * 0.86, 0.004], [R * 1.55, -0.008], [R * 1.58, -0.018], [0, -0.012]]), 0xe8c268],
  [ring(R * 0.87, 0.011, 0, 0.022, 0), 0x8a2a2a]], 'straw-hat', { glow: 0.3 });

export function napkin(u) {                                       // a white cloth tucked in at the neck, origin at its top
  const s = new THREE.Shape(); s.moveTo(-0.065, 0); s.quadraticCurveTo(0, -0.014, 0.065, 0); s.lineTo(0.008, -0.13); s.quadraticCurveTo(0, -0.14, -0.008, -0.13); s.closePath();
  return still(u, [[G.slab(s, 0.008, 0.003), 0xfbf8f0], [tube([[-0.04, -0.034, 0.008], [0, -0.108, 0.008], [0.04, -0.034, 0.008]], 0.003), 0xc0404a]], 'napkin', { glow: 0.42 });
}

export function table(u, x0, x1, h) {                             // plan units; the top leans to the viewer
  const w = x1 - x0, cx = (x0 + x1) / 2, list = [];
  for (let i = 0; i < 4; i++) list.push([pillow(w, 0.028, 0.056, 0.18).rotateX(0.14).translate(cx, h - 0.012 + (i - 1.5) * 0.008, 0.02 + (i - 1.5) * 0.056), i % 2 ? 0xb4783e : 0xc48848]);
  list.push([pillow(w - 0.06, 0.045, 0.02, 0.2).translate(cx, h - 0.06, 0.11), 0x8a5428]);
  for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [-0.04, 0.1]) list.push([pillow(0.034, h - 0.04, 0.034, 0.3).translate(x, (h - 0.04) / 2, z), 0x96602e]);
  list.push([lathe([[0, 0], [0.05, 0.002], [0.066, 0.012], [0.06, 0.014]]).translate(x0 + 0.09, h + 0.008, 0.06), 0xf4ecdc],
    [pillow(0.085, 0.05, 0.055, 0.7).translate(x0 + 0.09, h + 0.043, 0.055), 0x6a3816],
    [lathe([[0, 0], [0.032, 0.002], [0.036, 0.075], [0.03, 0.076], [0.028, 0.06]]).translate(x0 + 0.2, h - 0.004, -0.02), 0x3a6a9a],
    [ring(0.022, 0.006, 0, 0, 0).rotateX(Math.PI / 2).translate(x0 + 0.163, h + 0.036, -0.02), 0x3a6a9a]);
  return still(u, list, 'table', { glow: 0.28, roughness: 0.8 });
}

export function fence(u) {
  const list = [];
  for (const [i, x] of [0.84, 1.14, 1.44].entries()) list.push([pillow(0.042, 0.36, 0.042, 0.35).rotateZ((i - 1) * 0.02).translate(x, 0.19, -0.03), 0xa8865c]);
  for (const [y, k] of [[0.3, 1], [0.17, -1]]) list.push([pillow(0.72, 0.036, 0.022, 0.3).rotateZ(k * 0.008).translate(1.12, y, 0), 0xbc9a6c]);
  return still(u, list, 'fence', { glow: 0.28, roughness: 0.95 });
}

export function meadow(u) {
  const X = (s) => 0.16 + s * 1.34, edge = (s) => Math.sin(Math.min(1, Math.min(s, 1 - s) / 0.16) * Math.PI / 2);
  const Y = (s, z) => (0.035 + (0.3 - z) * 0.14) * edge(s);
  const list = [[sheet(60, 10, (s, t) => { const z = 0.3 - t * 0.68 * edge(s); return [X(s), Y(s, z), z]; }), 0x6fb43c],
    [sheet(60, 4, (s, t) => [X(s), Y(s, 0.3) * Math.sin(t * Math.PI / 2), 0.3 + 0.04 * Math.cos(t * Math.PI / 2) * edge(s)]), 0x58982e]];
  for (let i = 0; i < 260; i++) {
    const s = rand(i, 1), z = -0.34 + rand(i, 2) * 0.64, h = 0.018 + rand(i, 3) * 0.022;
    list.push([new THREE.ConeGeometry(0.0045, h, 4).translate(X(s), Y(s, z) + h * 0.4, z), i % 3 ? 0x84c646 : 0x4c9228]);
  }
  for (let i = 0; i < 30; i++) { const s = rand(i, 4), z = -0.2 + rand(i, 5) * 0.48; list.push([ball(0.01, X(s), Y(s, z) + 0.018, z, 1, 0.55, 1, 8), i % 3 ? 0xffffff : 0xffd93a]); }
  return still(u, list, 'meadow', { glow: 0.28, roughness: 0.95 });
}

export function tree(u) {                                         // the tree that throws the shade: behind him, left
  const list = [[taper([[0.24, 0, -0.3], [0.22, 0.4, -0.3], [0.25, 0.8, -0.28]], 0.048, 0.03, 20, 14), 0x6a4628],
    [taper([[0.235, 0.66, -0.29], [0.36, 0.9, -0.27], [0.55, 0.98, -0.25]], 0.022, 0.006, 16, 10), 0x6a4628]];
  const C = [[0.27, 0.92, 0.13], [0.45, 1.02, 0.12], [0.62, 0.98, 0.09], [0.3, 1.07, 0.11], [0.73, 1.02, 0.055]];
  C.forEach(([x, y, r], i) => list.push([ball(r * 0.82, x, y, -0.3, 1, 0.82, 0.6, 20), i % 2 ? 0x3a7e2e : 0x458c32]));
  for (let i = 0; i < 280; i++) {
    const [x, y, r] = C[i % C.length], a = rand(i, 1) * 6.28, d = Math.sqrt(rand(i, 2)) * r;
    list.push([ball(0.024, 0, 0, 0, 1, 0.55, 0.3, 7).rotateZ(rand(i, 3) * 3).translate(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.82, -0.3 + 0.6 * Math.sqrt(Math.max(0, r * r - d * d))), [0x5aaa36, 0x4a9a30, 0x78bc42][i % 3]]);
  }
  return still(u, list, 'tree', { glow: 0.3 });
}

export function snail(u) {                                        // origin under its foot, crawls toward +x
  const coil = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 4.6, r = 0.027 * (1 - i / 48); coil.push([-0.008 + Math.cos(a) * r, 0.038 + Math.sin(a) * r, 0.013 + i * 0.0001]); }
  const list = [[taper([[-0.048, 0.006, 0], [0.01, 0.01, 0], [0.038, 0.014, 0], [0.048, 0.034, 0]], 0.005, 0.011, 16, 12), 0xc8b490],
    [ball(0.033, -0.008, 0.038, 0, 1, 1, 0.55, 24), 0xc87830], [tube(coil, 0.004, 64), 0x7a3c14]];
  for (const z of [-0.008, 0.008]) list.push([tube([[0.047, 0.036, z], [0.058, 0.062, z * 1.6]], 0.0028), 0xc8b490], [ball(0.0048, 0.059, 0.064, z * 1.6), DARK]);
  return still(u, list, 'snail', { glow: 0.35, roughness: 0.55 });
}
