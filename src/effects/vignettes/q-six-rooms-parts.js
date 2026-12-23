// Props for アパート (w1017760): the open apartment house (walls, walkway, rail, stairs, tiled roof, aerials), the six
// rooms with what each tenant has, and the small figures. Everything carries its own baked light, so a room can be
// switched off and on by the colour of its one material.
import * as THREE from 'three';
import { rbox } from './scene-kit.js';

export const X0 = 0.19, W = 0.29, RH = 0.3, FL = [0.045, 0.375], DOOR = 0.082;
const SUN = new THREE.Vector3(-0.35, 0.55, 0.75).normalize();

// [[geometry in u = 1, colour], ...] -> one geometry with the light painted in; lamp = [x, y] brightens near it
export function bake(u, parts, lamp) {
  const pos = [], col = [], c = new THREE.Color(), n = new THREE.Vector3();
  for (const [geo, hex] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, q = g.attributes.normal;
    c.set(hex);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i);
      let k = 0.68 + 0.36 * Math.max(0, n.fromBufferAttribute(q, i).dot(SUN));
      if (lamp) k *= 0.66 + 0.62 * Math.exp(-((x - lamp[0]) ** 2 + (y - lamp[1]) ** 2) / 0.022);
      pos.push(x * u, y * u, p.getZ(i) * u); col.push(c.r * k, c.g * k, c.b * k);
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.computeBoundingSphere(); return out;
}
export const painted = (u, name, parts, material, lamp) => { const m = new THREE.Mesh(bake(u, parts, lamp), material); m.name = name; return m; };
export const lit = () => new THREE.MeshBasicMaterial({ vertexColors: true });

const box = (w, h, d, x, y, z, r = 0.004) => rbox(w, h, d, Math.min(r, w / 2.2, h / 2.2, d / 2.2)).translate(x, y, z);
const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 12, 8).scale(sx, sy, sz).translate(x, y, z);
const cyl = (rt, rb, h, x, y, z, seg = 14) => new THREE.CylinderGeometry(rt, rb, h, seg).translate(x, y, z);
const rod = (a, b, r, seg = 8) => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 1, r, seg);

// a small tenant standing at (x, z) on the floor y; arms are drawn by the scene (they move)
export function figure(x, y, z, { shirt, pants = 0x35415e, hair = 0x2b1d16, skin = 0xf0b98d, bun = false, sit = false }) {
  const h = sit ? -0.028 : 0, p = [];
  if (sit) p.push([box(0.042, 0.022, 0.06, x, y + 0.045, z + 0.02, 0.01), pants], [box(0.017, 0.045, 0.02, x - 0.012, y + 0.022, z + 0.047, 0.007), pants], [box(0.017, 0.045, 0.02, x + 0.012, y + 0.022, z + 0.047, 0.007), pants]);
  else p.push([cyl(0.01, 0.009, 0.064, x - 0.013, y + 0.032, z), pants], [cyl(0.01, 0.009, 0.064, x + 0.013, y + 0.032, z), pants]);
  p.push([ball(0.012, x - 0.013, y + 0.006, z + 0.006, 1, 0.6, 1.4), 0x241c1c], [ball(0.012, x + 0.013, y + 0.006, z + 0.006, 1, 0.6, 1.4), 0x241c1c]);
  if (sit) p.splice(p.length - 2, 2, [ball(0.012, x - 0.012, y + 0.006, z + 0.055, 1, 0.6, 1.4), 0x241c1c], [ball(0.012, x + 0.012, y + 0.006, z + 0.055, 1, 0.6, 1.4), 0x241c1c]);
  p.push([new THREE.CapsuleGeometry(0.025, 0.028, 4, 12).scale(1, 1, 0.8).translate(x, y + 0.095 + h, z), shirt],
    [ball(0.03, x, y + 0.158 + h, z), skin],
    [new THREE.SphereGeometry(0.0325, 16, 9, 0, Math.PI * 2, 0, Math.PI * 0.6).rotateX(-0.76).translate(x, y + 0.161 + h, z - 0.002), hair],
    [ball(0.0036, x - 0.01, y + 0.156 + h, z + 0.029), 0x1a1210], [ball(0.0036, x + 0.01, y + 0.156 + h, z + 0.029), 0x1a1210]);
  if (bun) p.push([ball(0.015, x, y + 0.19 + h, z - 0.012), hair]);
  return p;
}

// the room's box: wallpaper, floor boards, skirting; local origin at its lower left
function shell(wall, floor) {
  const p = [[box(W, RH, 0.012, W / 2, RH / 2, -0.15), wall], [box(W, 0.012, 0.18, W / 2, 0.004, -0.06), floor], [box(W, 0.016, 0.006, W / 2, 0.018, -0.142), 0xf1e3c4]];
  for (let i = 1; i < 9; i++) p.push([box(0.003, RH - 0.03, 0.002, i * W / 9, RH / 2 + 0.015, -0.143, 0.001), new THREE.Color(wall).multiplyScalar(1.12).getHex()]);
  return p;
}
const lampshade = (x, c) => [[rod([x, RH, -0.05], [x, RH - 0.035, -0.05], 0.0018, 5), 0x333333], [cyl(0.008, 0.028, 0.022, x, RH - 0.045, -0.05), c], [ball(0.01, x, RH - 0.058, -0.05), 0xfff6c8]];

// the six rooms: ground floor left to right, then upper floor. 0 violin 1 irons 2 plants, 3 weights 4 cook 5 reader
export const ROOMS = [
  { wall: 0xe48aa0, floor: 0x9a6142, lamp: [0.17, 0.25], parts: () => [...lampshade(0.215, 0xb8405c),
    ...figure(0.165, 0, -0.05, { shirt: 0x5b2a66, pants: 0x2a2038, hair: 0x6b3218, bun: true }),
    [box(0.035, 0.045, 0.006, 0.06, 0.2, -0.14), 0x8a5a30], [box(0.025, 0.033, 0.004, 0.06, 0.2, -0.136), 0xf4d9a0],
    [rod([0.255, 0.01, -0.04], [0.255, 0.1, -0.04], 0.003), 0x40352c], [box(0.05, 0.035, 0.006, 0.255, 0.115, -0.04), 0x40352c], [box(0.042, 0.028, 0.002, 0.255, 0.116, -0.036), 0xfdf8e8]] },
  { wall: 0x8ec6ea, floor: 0xb08a62, lamp: [0.15, 0.25], parts: () => [...lampshade(0.12, 0x2f6fa8),
    ...figure(0.14, 0, -0.07, { shirt: 0xe9eef5, pants: 0x3b5a8c, hair: 0x20181a }),
    [box(0.16, 0.012, 0.055, 0.19, 0.078, -0.015, 0.005), 0xc9d4de], [rod([0.14, 0.072, -0.015], [0.23, 0.008, -0.015], 0.004), 0x5a5f6a], [rod([0.23, 0.072, -0.015], [0.14, 0.008, -0.015], 0.004), 0x5a5f6a],
    [box(0.075, 0.007, 0.048, 0.205, 0.087, -0.012, 0.003), 0xf6d04a], [box(0.035, 0.01, 0.045, 0.262, 0.09, -0.012, 0.003), 0xf6d04a],
    [rod([0.2, 0.22, -0.13], [0.28, 0.22, -0.13], 0.002), 0x6a6a72], [box(0.04, 0.06, 0.006, 0.222, 0.185, -0.13, 0.01), 0xd8555a], [box(0.04, 0.06, 0.006, 0.264, 0.185, -0.13, 0.01), 0x4a9d78]] },
  { wall: 0xc4d96a, floor: 0x8a6a46, lamp: [0.16, 0.26], parts: () => {
    const p = [...lampshade(0.16, 0x6d8a2a), ...figure(0.145, 0, -0.05, { shirt: 0xe8793a, pants: 0x4a3c2c, hair: 0x8a8a90 })];
    const greens = [0x1f7a3a, 0x2f9a46, 0x146030, 0x4cab3c];
    [[0.245, 0, -0.02, 1.25], [0.235, 0.11, -0.1, 0.9], [0.1, 0, -0.11, 1.35], [0.03, 0, -0.03, 0.8], [0.2, 0, -0.12, 0.8], [0.11, 0.2, -0.12, 0.6], [0.275, 0.19, -0.11, 0.6]].forEach(([x, y, z, s], k) => {
      p.push([cyl(0.022 * s, 0.015 * s, 0.032 * s, x, y + 0.016 * s + 0.008, z), 0xc4653a]);
      for (let i = 0; i < 11; i++) { const a = i * 2.4 + k, up = 0.035 + (i % 4) * 0.018;
        p.push([new THREE.SphereGeometry(0.019 * s, 7, 5).scale(0.55, 1.35, 0.25).rotateZ(Math.cos(a) * 0.9).translate(x + Math.cos(a) * 0.024 * s, y + up * s + 0.02, z + Math.sin(a) * 0.012), greens[(i + k) % 4]]); }
    });
    p.push([box(0.075, 0.007, 0.04, 0.235, 0.108, -0.1), 0x6e4a2c], [box(0.06, 0.007, 0.035, 0.11, 0.198, -0.12), 0x6e4a2c], [box(0.05, 0.007, 0.035, 0.265, 0.188, -0.11), 0x6e4a2c]);
    return p; } },
  { wall: 0x58c2b4, floor: 0x6a6e78, lamp: [0.17, 0.25], parts: () => [...lampshade(0.24, 0x1d6a66),
    ...figure(0.185, 0, -0.045, { shirt: 0xd9342f, pants: 0x23262e, hair: 0x1a1412, skin: 0xc98a5c }),
    [box(0.07, 0.01, 0.04, 0.06, 0.04, -0.1), 0x30333c], [cyl(0.02, 0.02, 0.018, 0.045, 0.06, -0.1), 0x23262e], [cyl(0.02, 0.02, 0.018, 0.08, 0.06, -0.1), 0x23262e],
    [box(0.05, 0.065, 0.004, 0.065, 0.19, -0.14), 0xf2e6c8], [ball(0.016, 0.065, 0.19, -0.137, 1, 1, 0.2), 0xd9342f]] },
  { wall: 0xf4a44c, floor: 0x7c5236, lamp: [0.18, 0.24], parts: () => [...lampshade(0.19, 0xc0481e),
    ...figure(0.138, 0.008, -0.06, { shirt: 0x3566b0, pants: 0x4b4038, hair: 0x2b1d16 }),
    [box(0.12, 0.055, 0.07, 0.217, 0.037, -0.02), 0xf3ead8], [box(0.13, 0.01, 0.078, 0.217, 0.069, -0.02), 0x7a4b2e],
    [box(0.06, 0.028, 0.004, 0.24, 0.037, 0.017), 0xc9b695], [cyl(0.03, 0.027, 0.042, 0.208, 0.095, -0.015, 20), 0xc53a2e],
    [new THREE.TorusGeometry(0.03, 0.0035, 6, 24).rotateX(Math.PI / 2).translate(0.208, 0.117, -0.015), 0x8c2a22],
    [rod([0.03, 0.215, -0.13], [0.13, 0.215, -0.13], 0.002), 0x555555], [cyl(0.016, 0.014, 0.022, 0.05, 0.196, -0.128), 0x40454f], [cyl(0.019, 0.017, 0.024, 0.1, 0.195, -0.128), 0xd9d9df],
    [box(0.035, 0.04, 0.03, 0.262, 0.094, -0.04, 0.008), 0xb98a52], [ball(0.012, 0.258, 0.117, -0.035), 0x3f9a3a], [ball(0.01, 0.27, 0.12, -0.045), 0xd9342f]] },
  { wall: 0xb79ae0, floor: 0x7a4a3a, lamp: [0.25, 0.19], parts: () => [
    ...figure(0.14, 0.028, -0.06, { shirt: 0x2f7d6a, pants: 0x3c3550, hair: 0xd9d5d0, sit: true }),
    [box(0.085, 0.13, 0.024, 0.14, 0.1, -0.098, 0.012), 0xa8462e], [box(0.095, 0.06, 0.07, 0.14, 0.036, -0.06, 0.012), 0x8e3824],
    [box(0.022, 0.085, 0.07, 0.092, 0.059, -0.055, 0.01), 0xa8462e], [box(0.022, 0.085, 0.07, 0.19, 0.059, -0.055, 0.01), 0xa8462e],
    [rod([0.262, 0.01, -0.08], [0.262, 0.2, -0.08], 0.0035), 0x4a3a28], [cyl(0.02, 0.038, 0.045, 0.262, 0.212, -0.08, 20), 0xffe39a], [cyl(0.022, 0.025, 0.008, 0.262, 0.012, -0.08), 0x4a3a28], [box(0.07, 0.062, 0.05, 0.232, 0.033, -0.008, 0.008), 0x6e4a2c],
    [ball(0.026, 0.232, 0.086, -0.005, 1.25, 0.85, 1), 0x383034], [ball(0.018, 0.21, 0.111, 0.01), 0x383034],
    [new THREE.ConeGeometry(0.007, 0.016, 8).translate(0.2, 0.129, 0.01), 0x383034], [new THREE.ConeGeometry(0.007, 0.016, 8).translate(0.22, 0.129, 0.01), 0x383034],
    [ball(0.0033, 0.204, 0.113, 0.027), 0xd8e86a], [ball(0.0033, 0.217, 0.113, 0.027), 0xd8e86a]] },
];
export const room = (u, i, material) => painted(u, `room-${i}`, [...shell(ROOMS[i].wall, ROOMS[i].floor), ...ROOMS[i].parts()], material, ROOMS[i].lamp);
export const roomAt = i => [X0 + (i % 3) * W, FL[i < 3 ? 0 : 1]];

export function door(open) {   // a front door, hinged on its left edge at x = 0
  const w = DOOR - 0.018;
  return [[box(w, 0.22, 0.012, w / 2, 0.11, 0), open ?? 0x7d4a32], [box(w - 0.022, 0.07, 0.004, w / 2, 0.055, 0.007), 0x925a3e], [box(w - 0.028, 0.035, 0.004, w / 2, 0.175, 0.007), 0x2b3550],
    [ball(0.0055, w - 0.012, 0.108, 0.012), 0xe8c46a]];
}

// the house round the rooms (seen by moonlight)
export function house(u) {
  const p = [], cream = 0xe8dcc0, trim = 0x9a8a72, iron = 0x56647a, x1 = X0 + 3 * W;
  p.push([box(3 * W + 0.05, 0.045, 0.24, X0 + 1.5 * W, 0.022, -0.045), 0x8f8a86]);
  p.push([box(3 * W + 0.1, 0.03, 0.27, X0 + 1.5 * W + 0.025, FL[1] - 0.015, -0.025), trim], [box(3 * W + 0.02, 0.028, 0.2, X0 + 1.5 * W, FL[1] + RH + 0.012, -0.06), trim]);
  for (let i = 0; i <= 3; i++) for (const y of FL) p.push([box(0.014, RH, 0.2, X0 + i * W, y + RH / 2 - 0.006, -0.055), cream]);
  for (let i = 0; i < 6; i++) {             // each flat's strip of front wall: its door frame, meter box and porch lamp
    const [x, y] = roomAt(i);
    p.push([box(0.012, 0.25, 0.012, x + 0.012, y + 0.12, 0.034), cream], [box(0.012, 0.25, 0.012, x + DOOR, y + 0.12, 0.034), cream],
      [box(DOOR, RH - 0.232, 0.014, x + DOOR / 2 + 0.004, y + 0.232 + (RH - 0.232) / 2 - 0.006, 0.034), cream],
      [box(0.024, 0.016, 0.006, x + 0.045, y + 0.255, 0.043), 0x7b8494]);
  }
  // tiled roof: a sloping field with rounded tile ridges and a ridge cap
  const rw = 3 * W + 0.1, ry = FL[1] + RH + 0.055;
  p.push([rbox(rw, 0.075, 0.03, 0.008).rotateX(-0.55).translate(X0 + 1.5 * W, ry, -0.02), 0x3d5272]);
  for (let i = 0; i <= 30; i++) p.push([new THREE.CapsuleGeometry(0.0085, 0.066, 2, 6).rotateX(-0.55).translate(X0 - 0.045 + i * rw / 30.3, ry + 0.008, -0.003), 0x55709a]);
  p.push([new THREE.CapsuleGeometry(0.012, rw - 0.02, 4, 10).rotateZ(Math.PI / 2).translate(X0 + 1.5 * W, ry + 0.042, -0.045), 0x6c86ad]);
  for (const [ax, h] of [[X0 + 0.2, 0.095], [X0 + 0.68, 0.075]]) {
    p.push([rod([ax, ry + 0.03, -0.045], [ax, ry + 0.04 + h, -0.045], 0.0032), 0xaab4c4]);
    for (let k = 0; k < 3; k++) p.push([rod([ax - 0.035 + k * 0.006, ry + 0.04 + h - k * 0.02, -0.045], [ax + 0.035 - k * 0.006, ry + 0.04 + h - k * 0.02, -0.045], 0.0025), 0xaab4c4]);
  }
  // walkway rail upstairs and its posts down to the ground
  const top = x1 + 0.06;
  p.push([rod([X0 - 0.02, FL[1] + 0.058, 0.095], [top, FL[1] + 0.058, 0.095], 0.0045), iron]);
  for (let x = X0 - 0.015; x < top; x += 0.047) p.push([rod([x, FL[1], 0.095], [x, FL[1] + 0.055, 0.095], 0.0022, 5), iron]);
  p.push([box(3 * W + 0.1, 0.016, 0.01, X0 + 1.5 * W + 0.025, FL[1] - 0.012, 0.11), iron]);
  for (const x of [X0 - 0.012, X0 + W, X0 + 2 * W, x1 + 0.012]) p.push([rod([x, 0.02, 0.098], [x, FL[1] - 0.02, 0.098], 0.0055), iron]);
  // the outer iron stair on the right
  const a = [x1 + 0.3, 0.012], b = [x1 + 0.055, FL[1]];
  for (let i = 1; i <= 11; i++) { const k = i / 11; p.push([box(0.042, 0.009, 0.1, a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 0.006, 0.07), 0x7d8a9e]); }
  for (const z of [0.022, 0.118]) p.push([rod([a[0], a[1], z], [b[0], b[1] - 0.012, z], 0.008), iron]);
  p.push([rod([a[0] + 0.012, a[1] + 0.095, 0.024], [b[0] + 0.012, b[1] + 0.085, 0.024], 0.005), iron]);
  for (let i = 0; i <= 4; i++) { const k = i / 4, x = a[0] + (b[0] - a[0]) * k + 0.012, y = a[1] + (b[1] - a[1]) * k; p.push([rod([x, y, 0.024], [x, y + 0.092, 0.024], 0.003, 6), iron]); }
  return painted(u, 'house', p, new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color().setRGB(0.3, 0.36, 0.55) }));
}

// the night behind: low hills, shrubs and the ground it stands on
export function night(u) {
  const p = [], dome = (x, w, h, z, c) => p.push([new THREE.SphereGeometry(1, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(w, h, 0.03).translate(x, 0, z), c]);
  dome(0.72, 0.36, 0.42, -0.5, 0x1c2a4e); dome(1.2, 0.36, 0.55, -0.55, 0x18223f);
  p.push([box(1.3, 0.03, 0.36, 0.82, -0.014, -0.03, 0.012), 0x1f2a30]);
  for (let i = 0; i < 18; i++) { const s = i < 9 ? 1.34 + (i % 3) * 0.035 : 0.2 + ((i * 0.618) % 1) * 1.2;
    p.push([ball((i < 9 ? 0.022 : 0.014) + (i % 4) * 0.004, s, i < 9 ? 0.012 + Math.floor(i / 3) * 0.018 : -0.006, i < 9 ? 0.0 : 0.12, 1.2, 0.85, 1), i % 2 ? 0x23503c : 0x1b4034]); }
  return painted(u, 'night', p, lit());
}
