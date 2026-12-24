// Props of ひどい: the client's hair (full, two shorter cuts, the ruin), the barber's chair, cape, scissors, hand mirror, shop.
import * as THREE from 'three';
import { still, sheet, ball, ring, tube, lathe, V3, lerp, clamp, smooth } from './toy-people-kit.js';
import { mat, rbox, solid, joined } from './scene-kit.js';

export const HAIR = 0x5c2c14;
const HI = 0x7a3e1c;
const cyl = (r0, r1, h, x, y, z, seg = 24) => new THREE.CylinderGeometry(r0, r1, h, seg).translate(x, y, z);
const named = (name, m) => { const g = new THREE.Group(); g.name = name; g.add(m); return g; };

// half a head of hair, s = -1 (screen left) | 1; around the head's middle, R = head radius
function half(u, R, s, stage) {
  const side = [-0.34, -0.02, 0.22][stage], thick = [0.26, 0.15, 0.065][stage], wave = [0.085, 0.035, 0.012][stage];
  const geo = sheet(44, 24, (a, b) => {
    const az = s * a * Math.PI, A = Math.abs(az), front = 0.62 - stage * -0.04;
    const low = A < 0.9 ? front : A < 1.5 ? lerp(front, side, smooth((A - 0.9) / 0.5)) : lerp(side, -0.62, smooth((A - 1.6) / 1.1));
    const end = low >= 0 ? Math.acos(clamp(low, -1, 1)) : Math.PI / 2 - low, th = end * b;
    const edge = Math.sqrt(1 - (1 - Math.min(1, (1 - b) / 0.16)) ** 2);
    const quiff = stage === 0 ? 0.34 * Math.exp(-(((th - 0.6) / 0.45) ** 2)) * Math.max(0, Math.cos(az * 0.8)) : 0;
    const k = 1.0 + (thick + quiff + wave * Math.sin(th * 13 + Math.sin(az * 4) * 2.2)) * edge + 0.012;
    const r = th < Math.PI / 2 ? Math.sin(th) : 1, y = th < Math.PI / 2 ? Math.cos(th) : Math.PI / 2 - th;
    return [R * 1.04 * k * r * Math.sin(az), R * k * y, R * 0.98 * k * r * Math.cos(az)];
  });
  if (s < 0) { const i = geo.index.array; for (let k = 0; k < i.length; k += 3) { const t = i[k + 1]; i[k + 1] = i[k + 2]; i[k + 2] = t; } geo.computeVertexNormals(); }
  return named(`hair${s}-${stage}`, still(u, [[geo, HAIR]], `hair-mesh${s}-${stage}`, { glow: 0.22, roughness: 0.55 }));
}

// a thick lock as beads along a curve, thinning to its tip (R units)
function lock(R, pts, r0, r1, color, n = 14, seg = 10) {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V3(p[0] * R, p[1] * R, p[2] * R))), out = [];
  for (let i = 0; i <= n; i++) { const k = i / n, q = c.getPoint(k); out.push([ball(lerp(r0, r1, k) * R, q.x, q.y, q.z, 1, 1, 1, seg), color]); }
  return out;
}

export function hairSet(u, R) {
  const root = new THREE.Group(); root.name = 'hair';
  const left = [0, 1, 2].map((k) => half(u, R, -1, k)), right = [0, 1, 2].map((k) => half(u, R, 1, k));
  // the wave that crowns the full head of hair
  const crown = named('crown', still(u, [...lock(R, [[-0.75, 0.85, 0.3], [-0.35, 1.3, 0.62], [0.2, 1.32, 0.7], [0.7, 1.0, 0.55]], 0.22, 0.18, HI), ...lock(R, [[-0.6, 1.05, 0.0], [0, 1.45, 0.25], [0.6, 1.15, 0.15]], 0.2, 0.15, HAIR)], 'crown-mesh', { roughness: 0.55 }));
  // the ruin: a staircase down one side, a tuft that stands straight up, one hair on the bald side
  const s = new THREE.Shape();
  [[0.55, -0.3], [1.62, -0.3], [1.62, 0.18], [1.32, 0.18], [1.32, 0.55], [1.0, 0.55], [1.0, 0.9], [0.4, 0.9]].forEach(([x, y], i) => (i ? s.lineTo(x * R, y * R) : s.moveTo(x * R, y * R)));
  const stairs = new THREE.ExtrudeGeometry(s, { depth: 0.75 * R, bevelEnabled: true, bevelThickness: 0.05 * R, bevelSize: 0.04 * R, bevelSegments: 3 }).translate(0, 0, -0.42 * R);
  const ruin = named('ruin', still(u, [[stairs, HAIR],
    ...lock(R, [[0.2, 0.9, 0.25], [0.18, 1.45, 0.3], [0.34, 1.85, 0.3], [0.62, 2.02, 0.3]], 0.2, 0.025, HAIR),
    ...lock(R, [[0.45, 0.85, 0.2], [0.62, 1.35, 0.2], [0.92, 1.6, 0.2]], 0.16, 0.022, HI),
    ...lock(R, [[0.02, 0.92, 0.25], [-0.12, 1.3, 0.3], [-0.06, 1.62, 0.3]], 0.14, 0.02, HAIR),
    [tube([[-0.52 * R, 0.84 * R, 0.3 * R], [-0.62 * R, 1.2 * R, 0.36 * R], [-0.8 * R, 1.26 * R, 0.36 * R], [-0.76 * R, 1.1 * R, 0.36 * R]], 0.022 * R, 24), HAIR]], 'ruin-mesh', { roughness: 0.55 }));
  const shine = named('shine', new THREE.Mesh(ball(R * 0.17 * u, 0, 0, 0, 1.5, 0.65, 0.2, 20), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false })));
  shine.position.set(-0.45 * R * u, 0.68 * R * u, 0.67 * R * u); shine.lookAt(shine.position.clone().multiplyScalar(2)); shine.rotateZ(0.6);
  root.add(...left, ...right, crown, ruin, shine);
  return { group: root, left, right, crown, ruin, shine };
}

// a cut lock of hair, lying or falling; its middle is the pivot
export function tress(u, i) {
  const k = i % 2 ? -1 : 1;
  return named(`tress${i}`, still(u, [...lock(0.128, [[-0.6 * k, 0.1, 0], [-0.15 * k, 0.4, 0.1], [0.25 * k, -0.05, 0], [0.65 * k, 0.15, 0]], 0.2, 0.04, HAIR, 20, 8), ...lock(0.128, [[-0.55 * k, -0.15, 0.1], [0, 0.12, 0.15], [0.45 * k, -0.25, 0.1]], 0.15, 0.03, HI, 16, 8)], `tress-mesh${i}`));
}

// the chair, in the sitter's own units: seat top at y = 0.22
export function chair(u) {
  const RED = 0xb5262c, CHROME = 0xc9d2da, DARK = 0x6a1418, g = new THREE.Group(); g.name = 'chair';
  g.add(solid(u, mat.lacquer(RED), 'chair-leather', rbox(0.3, 0.07, 0.24, 0.03).translate(0, 0.185, -0.01), rbox(0.27, 0.27, 0.065, 0.032).translate(0, 0.37, -0.135),
    rbox(0.07, 0.035, 0.22, 0.017).translate(-0.17, 0.3, 0), rbox(0.07, 0.035, 0.22, 0.017).translate(0.17, 0.3, 0)));
  g.add(still(u, [[cyl(0.035, 0.045, 0.14, 0, 0.09, -0.02), CHROME], [lathe([[0, 0], [0.15, 0], [0.15, 0.012], [0.08, 0.035], [0, 0.04]]).translate(0, 0, -0.02), CHROME],
    ...[-1, 1].flatMap((s) => [[cyl(0.012, 0.012, 0.12, s * 0.17, 0.235, 0.07), CHROME], [cyl(0.012, 0.012, 0.12, s * 0.17, 0.235, -0.08), CHROME], [tube([[s * 0.09, 0.15, 0.08], [s * 0.09, 0.05, 0.2], [s * 0.09, 0.04, 0.27]], 0.01), CHROME]]),
    [rbox(0.24, 0.018, 0.08, 0.008).translate(0, 0.038, 0.275), CHROME], [rbox(0.31, 0.018, 0.25, 0.008).translate(0, 0.145, -0.01), DARK]], 'chair-chrome', { glow: 0.25, roughness: 0.3 }));
  return g;
}

// the white cape, in the sitter's units; pivot at the neck
export function cape(u) {
  const geo = sheet(56, 14, (a, b) => {
    const az = a * Math.PI * 2, fold = 1 + 0.07 * b * Math.sin(az * 11), r = (0.06 + 0.17 * Math.pow(b, 0.65)) * fold, c = Math.cos(az);
    return [r * Math.sin(az) * 1.02, -0.29 * b, r * c * (c > 0 ? 0.95 + 0.4 * b : 0.6)];
  });
  const m = still(u, [[geo, 0xf4f2ec], [ring(0.064, 0.012, 0, 0, 0, 0.8), 0xdfdcd2]], 'cape-mesh', { glow: 0.32 }); m.material = m.material.clone(); m.material.side = THREE.DoubleSide;
  return named('cape', m);
}

// open blades; pivot at the screw, pointing along +x
export function scissors(u) {
  const STEEL = 0xdfe8ee, g = new THREE.Group(); g.name = 'scissors';
  const blades = [-1, 1].map((s) => { const b = named(`blade${s}`, still(u, [[ball(0.05, 0.05, s * 0.004, 0, 1.25, 0.15, 0.08, 16), STEEL], [ring(0.022, 0.0065).rotateX(Math.PI / 2).translate(-0.043, -s * 0.026, 0), 0x2c2e34], [tube([[0, 0, 0], [-0.025, -s * 0.014, 0]], 0.0055), 0x2c2e34], [ball(0.007, 0, 0, 0.006), 0x2c2e34]], `blade-mesh${s}`, { glow: 0.45, roughness: 0.3 })); g.add(b); return b; });
  return { group: g, blades };
}

// hand mirror: pivot in the handle
export function handMirror(u) {
  const C = 0xd9a93a;
  return named('hand-mirror', still(u, [[new THREE.TorusGeometry(0.082, 0.014, 14, 48).translate(0, 0.13, 0), C], [cyl(0.08, 0.08, 0.012, 0, 0, 0, 40).rotateX(Math.PI / 2).translate(0, 0.13, -0.004), 0xbfe4ee],
    [ball(0.016, -0.028, 0.158, 0.004, 0.55, 2.2, 0.15), 0xffffff], [ball(0.012, -0.004, 0.17, 0.004, 0.55, 1.7, 0.15), 0xffffff], [cyl(0.015, 0.018, 0.1, 0, 0.0, 0), C], [ball(0.022, 0, -0.055, 0), C]], 'hand-mirror-mesh', { glow: 0.35, roughness: 0.35 }));
}

export function shop(u) {
  const g = new THREE.Group(); g.name = 'shop';
  g.add(solid(u, mat.plaster(u, 0x6f9c8c), 'wall', rbox(1.18, 0.92, 0.03, 0.008).translate(0.82, 0.71, -0.42)));
  g.add(solid(u, mat.wood(u, 0x7a4a2a, { along: 'y' }), 'panel', rbox(1.18, 0.27, 0.04, 0.01).translate(0.82, 0.125, -0.41), rbox(1.2, 0.028, 0.06, 0.012).translate(0.82, 0.268, -0.405),
    rbox(0.23, 0.022, 0.11, 0.008).translate(1.21, 0.57, -0.35), rbox(0.2, 0.022, 0.11, 0.008).translate(0.37, 0.5, -0.35)));
  const tiles = [[], []];
  for (let i = 0; i < 10; i++) for (let j = 0; j < 6; j++) tiles[(i + j) % 2].push(rbox(0.118, 0.03, 0.118, 0.004, 1).translate(0.289 + i * 0.118, -0.015, -0.36 + j * 0.118));
  g.add(solid(u, mat.china(0xece4d4), 'tile-light', ...tiles[0]), solid(u, mat.china(0x33343c), 'tile-dark', ...tiles[1]));
  // the big round mirror
  const M = [0.74, 0.69, -0.39];
  g.add(still(u, [[new THREE.TorusGeometry(0.31, 0.024, 16, 72).translate(...M), 0xa86a30], [new THREE.TorusGeometry(0.29, 0.008, 8, 72).translate(M[0], M[1], M[2] + 0.015), 0xe0b450],
    [new THREE.CircleGeometry(0.3, 64).translate(...M), 0xc4e0e6], [new THREE.PlaneGeometry(0.035, 0.26).rotateZ(-0.7).translate(M[0] - 0.14, M[1] + 0.09, M[2] + 0.002), 0xeef8fa], [new THREE.PlaneGeometry(0.012, 0.2).rotateZ(-0.7).translate(M[0] - 0.09, M[1] + 0.09, M[2] + 0.003), 0xeef8fa]], 'mirror', { glow: 0.28, roughness: 0.5 }));
  // bottles, jars and combs on the shelves
  const B = (x, y, r, h, c) => [[lathe([[0, 0], [r, 0], [r, h * 0.7], [r * 0.4, h * 0.82], [r * 0.4, h], [0, h]], 1, 20).translate(x, y, -0.35), c], [ball(r * 0.55, x, y + h + 0.004, -0.35), 0x2c2e34]];
  const comb = (x, y) => [[rbox(0.085, 0.014, 0.012, 0.004).translate(x, y + 0.038, -0.3), 0x2a2224], ...[...Array(11)].map((_, i) => [rbox(0.004, 0.026, 0.008, 0.0015).translate(x - 0.037 + i * 0.0074, y + 0.02, -0.3), 0x2a2224])];
  g.add(still(u, [...B(1.13, 0.581, 0.03, 0.11, 0x2f8f8a), ...B(1.2, 0.581, 0.024, 0.14, 0xc8772a), ...B(1.28, 0.581, 0.034, 0.08, 0x8a3a6a), ...comb(1.2, 0.56),
    ...B(0.31, 0.511, 0.028, 0.1, 0xc8412c), ...B(0.39, 0.511, 0.022, 0.13, 0x3a62a8), [cyl(0.03, 0.026, 0.06, 0.45, 0.541, -0.35), 0xe8e2d4], [tube([[0.45, 0.56, -0.35], [0.47, 0.62, -0.35]], 0.006), 0x6a3a20], [ball(0.018, 0.472, 0.628, -0.35, 0.8, 1.3, 0.8), 0xd8c8a0]], 'bottles', { glow: 0.3, roughness: 0.35 }));
  return g;
}

// the turning striped pole: pivot in its middle
export function pole(u) {
  const turn = new THREE.Group(); turn.name = 'pole-turn';
  const list = [[cyl(0.042, 0.042, 0.34, 0, 0, 0, 32), 0xf6f2ea]];
  for (let k = 0; k < 4; k++) list.push([tube([...Array(29)].map((_, i) => { const a = i / 28 * Math.PI * 2.6 + k * Math.PI / 2; return [Math.cos(a) * 0.0415, -0.17 + i / 28 * 0.34, Math.sin(a) * 0.0415]; }), 0.0095, 64), k % 2 ? 0x2a58b0 : 0xd0282c]);
  turn.add(still(u, list, 'pole-stripes'));
  const g = new THREE.Group(); g.name = 'pole';
  g.add(turn, still(u, [-1, 1].flatMap((s) => [[cyl(0.055, 0.055, 0.035, 0, s * 0.188, 0), 0xd0d6de], [ball(0.042, 0, s * 0.212, 0, 1, 0.7, 1), 0xd0d6de]]), 'pole-caps', { roughness: 0.3 }));
  return { group: g, turn };
}
