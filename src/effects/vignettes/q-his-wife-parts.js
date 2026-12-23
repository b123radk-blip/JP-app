// Props of 奥さん: house front with its door, the framed wedding picture, two bicycles, apron, doctor's coat and
// stethoscope, wooden spoon, lunch box, doctor's bag.
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { G, still, pillow, ball, tube, mat, solid, rbox } from './q-little-sister-parts.js';

export function house(u) {
  const g = new THREE.Group(); g.name = 'house';
  g.add(solid(u, mat.plaster(u, 0xf0e2c4), 'wall', rbox(0.65, 1.12, 0.05, 0.012).translate(0.655, 0.56, -0.3), rbox(0.09, 1.12, 0.05, 0.012).translate(1.37, 0.56, -0.3), rbox(0.36, 0.14, 0.05, 0.012).translate(1.15, 1.05, -0.3)));
  g.add(solid(u, mat.plaster(u, 0x4a3326), 'hall', rbox(0.36, 1.0, 0.02, 0.005).translate(1.15, 0.5, -0.36)));
  g.add(solid(u, mat.wood(u, 0x3f7d78, { along: 'y' }), 'door', rbox(0.055, 0.98, 0.07, 0.012).translate(0.975, 0.49, -0.27), rbox(0.055, 0.98, 0.07, 0.012).translate(1.325, 0.49, -0.27), rbox(0.42, 0.055, 0.075, 0.012).translate(1.15, 0.985, -0.265)));
  // tiled eave
  const tiles = [];
  for (let i = 0; i < 17; i++) tiles.push([G.capsule(0.031, 0.08, 0, 0, 0, 0).rotateX(1.15).translate(0.36 + i * 0.065, 1.14, -0.24), i % 2 ? 0xa84b36 : 0xbd5a3f]);
  tiles.push([rbox(1.12, 0.03, 0.05, 0.01).translate(0.88, 1.105, -0.25), 0x6d4a32]);
  g.add(solid(u, mat.stone(u, 0xb9ad9c), 'step', rbox(0.5, 0.055, 0.28, 0.018).translate(0.55, 0.028, -0.04)));
  g.add(solid(u, mat.stone(u, 0x9b9384), 'path', rbox(1.2, 0.04, 0.6, 0.015).translate(0.93, -0.022, 0)));
  // a garden gate post and pickets at the right, a small bush by the wall
  const wood = [];
  for (let i = 0; i < 3; i++) wood.push(rbox(0.026, 0.2, 0.02, 0.008).translate(1.46 + i * 0.045, 0.1, -0.16));
  wood.push(rbox(0.04, 0.3, 0.04, 0.012).translate(1.42, 0.15, -0.16), rbox(0.15, 0.022, 0.014, 0.005).translate(1.5, 0.15, -0.146));
  g.add(solid(u, mat.wood(u, 0xe8ddc6, { along: 'y' }), 'gate', ...wood));
  g.add(solid(u, mat.wood(u, 0xb07a44, { along: 'y' }), 'stool', G.cyl(0.075, 0.075, 0.025, 0.69, 0.237, 0.19), ...[0, 1, 2].map((i) => G.cyl(0.01, 0.013, 0.23, 0.69 + 0.047 * Math.sin(i * 2.1), 0.113, 0.19 + 0.047 * Math.cos(i * 2.1)))));
  const bush = [];
  for (let i = 0; i < 16; i++) bush.push([ball(0.034 + 0.012 * (i % 3) / 2, 0.34 + 0.11 * ((i * 0.618) % 1), 0.07 + 0.09 * ((i * 0.37) % 1), -0.24 + 0.03 * (i % 2)), i % 3 ? 0x4f8f4a : 0x6aa854]);
  for (let i = 0; i < 6; i++) bush.push([ball(0.014, 0.35 + i * 0.019, 0.11 + 0.07 * ((i * 0.55) % 1), -0.19), 0xf48aa0]);
  g.add(still(u, [...tiles, ...bush], 'eave-and-bush', { glow: 0.27 }));
  return g;
}

// the wedding picture: him in a dark suit and glasses, her in white with a veil
export function picture(u, w = 0.25, h = 0.29) {
  const flat = (geo, z = 0.02) => geo.scale(1, 1, 0.2).translate(0, 0, z);
  const list = [
    [rbox(w, h, 0.03, 0.008), 0x9c6b24], [rbox(w - 0.025, h - 0.025, 0.012, 0.004).translate(0, 0, 0.012), 0xf3d68a], [rbox(w - 0.05, h - 0.05, 0.008, 0.002).translate(0, 0, 0.016), 0x8fb8d8],
    // groom
    [flat(pillow(0.066, 0.12, 0.05, 0.55).translate(-0.043, -0.055, 0), 0.022), 0x20263a], [flat(G.cyl(0.001, 0.016, 0.05, -0.043, -0.02, 0, Math.PI), 0.029), 0xffffff],
    [flat(ball(0.036, -0.043, 0.042, 0), 0.025), 0xf4c9a4], [flat(ball(0.038, -0.043, 0.062, 0, 1, 0.6, 1), 0.027), 0x3a2618],
    [flat(G.torus(0.01, 0.0025, Math.PI * 2, -0.056, 0.042, 0, 0), 0.034), 0x17171c], [flat(G.torus(0.01, 0.0025, Math.PI * 2, -0.03, 0.042, 0, 0), 0.034), 0x17171c],
    // bride: veil, dress, head, hair, flowers
    [flat(pillow(0.105, 0.135, 0.02, 0.8).translate(0.042, 0.02, 0), 0.02), 0xdfe9f2], [flat(G.lathe([[0.001, 0], [0.058, 0], [0.04, 0.035], [0.017, 0.11], [0.001, 0.115]], 0.042, -0.115, 0), 0.025), 0xffffff],
    [flat(ball(0.034, 0.042, 0.032, 0), 0.027), 0xf6cdac], [flat(ball(0.036, 0.042, 0.052, 0, 1, 0.6, 1), 0.029), 0x231a18],
    [flat(ball(0.014, 0.025, -0.045, 0), 0.033), 0xe4607c], [flat(ball(0.012, 0.045, -0.055, 0), 0.033), 0xf59ab0], [flat(ball(0.011, 0.036, -0.03, 0), 0.034), 0xf2a4b8],
    ...[-0.056, -0.03, 0.029, 0.055].map((x) => [flat(ball(0.0045, x, x < 0 ? 0.04 : 0.03, 0), 0.036), 0x2a1c1c]),
  ];
  return still(u, list, 'wedding-picture', { glow: 0.4 });
}

// `fixed`: one that never moves, as a single mesh
export function bicycle(u, color, name, fixed = false) {
  const g = new THREE.Group(); g.name = name;
  const R = 0.095, wheels = [-0.135, 0.135].map((x) => {
    const spokes = [];
    for (let i = 0; i < 4; i++) spokes.push([G.cyl(0.0022, 0.0022, R * 1.9, 0, 0, 0, 0, 0, i * Math.PI / 4), 0xc9ced4]);
    const w = still(u, [[new THREE.TorusGeometry(R, 0.012, 8, 36), 0x26262b], [new THREE.TorusGeometry(R - 0.012, 0.004, 6, 36), 0xc9ced4], [ball(0.012), 0x8b9096], ...spokes], `${name}-wheel`);
    w.position.set(x * u, (R + 0.012) * u, 0); g.add(w); return w;
  });
  const y = R + 0.012, bar = (a, b, r = 0.008, c = color) => [tube([[...a, 0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [...b, 0]], r, 6), c];
  g.add(still(u, [
    bar([-0.135, y], [-0.055, y + 0.09]), bar([-0.135, y], [0.0, y - 0.012]), bar([0.0, y - 0.012], [-0.062, y + 0.115]), bar([0.0, y - 0.012], [0.1, y + 0.09]), bar([-0.055, y + 0.09], [0.095, y + 0.1]),
    bar([0.135, y], [0.088, y + 0.15]), bar([0.088, y + 0.15], [0.075, y + 0.17], 0.006, 0xc9ced4),
    [G.capsule(0.008, 0.07, 0.072, y + 0.175, 0, 0).rotateX(0), 0x26262b], [G.cyl(0.007, 0.007, 0.09, 0.072, y + 0.175, 0, Math.PI / 2), 0x6a4128],
    [pillow(0.075, 0.025, 0.045, 0.6).translate(-0.065, y + 0.125, 0), 0x6a4128], [G.cyl(0.028, 0.028, 0.02, 0, y - 0.012, 0, Math.PI / 2), 0x8b9096],
    [rbox(0.085, 0.055, 0.075, 0.012).translate(0.15, y + 0.13, 0), 0xc89a5a],
  ], `${name}-frame`));
  g.userData.wheels = wheels;
  if (fixed) {
    const all = g.children.map((m) => { m.updateMatrix(); return m.geometry.clone().applyMatrix4(m.matrix); });
    const one = new THREE.Mesh(mergeGeometries(all), wheels[0].material); one.name = name;
    g.clear(); g.add(one);
  }
  return g;
}

// on the torso of a toy (origin at the hips; the neck is 0.255 up)
export function apron(u) {
  return still(u, [
    [pillow(0.105, 0.12, 0.022, 0.3).translate(0, 0.13, 0.077), 0xd9603f], [pillow(0.17, 0.17, 0.025, 0.3).translate(0, -0.005, 0.082), 0xd9603f],
    [rbox(0.18, 0.022, 0.028, 0.008).translate(0, 0.075, 0.08), 0xb34a30], [rbox(0.075, 0.055, 0.008, 0.003).translate(0, 0.0, 0.096), 0xe8825c],
    ...[-1, 1].map((s) => [tube([[s * 0.047, 0.18, 0.082], [s * 0.05, 0.235, 0.068], [s * 0.035, 0.262, 0.03]], 0.007, 8), 0xb34a30]),
  ], 'apron', { glow: 0.3 });
}
export function coat(u) {
  const g = new THREE.Group(); g.name = 'coat';
  const geo = new THREE.LatheGeometry([[0.135, -0.165], [0.118, -0.08], [0.094, 0.01], [0.09, 0.06]].map(([r, y]) => new THREE.Vector2(r, y)), 40, 0.3, Math.PI * 2 - 0.6).scale(u, u, 0.8 * u);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xfbfbf7, emissive: 0xfbfbf7, emissiveIntensity: 0.22, roughness: 0.8, side: THREE.DoubleSide })); m.name = 'coat-tails';
  const st = 0x222a33;
  g.add(m, still(u, [
    [tube([[-0.042, 0.255, 0.04], [-0.056, 0.19, 0.088], [-0.035, 0.125, 0.099], [-0.008, 0.105, 0.103]], 0.0085, 20), st],
    [tube([[0.042, 0.255, 0.04], [0.058, 0.19, 0.088], [0.05, 0.12, 0.097], [0.046, 0.08, 0.098]], 0.0085, 20), st],
    [G.cyl(0.022, 0.022, 0.014, 0.046, 0.066, 0.1, Math.PI / 2), 0xc7ced6], [G.cyl(0.011, 0.011, 0.017, 0.046, 0.066, 0.101, Math.PI / 2), 0x6f7a86],
    [rbox(0.045, 0.04, 0.008, 0.003).translate(-0.047, 0.05, 0.092), 0xe6e9ea], [G.capsule(0.0045, 0.03, -0.047, 0.072, 0.095, 0), 0x2f6fb8],
  ], 'stethoscope', { glow: 0.3 }));
  return g;
}
export const spoon = (u) => still(u, [
  [G.capsule(0.011, 0.13, 0, 0.045, 0, 0), 0xc98d4f], [ball(0.033, 0, 0.15, 0, 0.85, 1.2, 0.4), 0xd9a262], [ball(0.021, 0, 0.15, 0.008, 0.85, 1.2, 0.4), 0xa86c36],
], 'spoon');
export const lunchBox = (u) => still(u, [
  [pillow(0.11, 0.065, 0.075, 0.25), 0x2f6fb8], [rbox(0.115, 0.012, 0.079, 0.004).translate(0, 0.004, 0), 0xf4f1e6], [ball(0.016, 0, 0.038, 0), 0x2f6fb8],
  ...[-1, 1].map((s) => [ball(0.022, s * 0.022, 0.047, 0, 1, 0.45, 0.6), 0x4a8ad0]),
], 'lunch-box');
export const bag = (u) => still(u, [
  [pillow(0.13, 0.09, 0.07, 0.4).translate(0, -0.075, 0), 0x6e3f23], [rbox(0.132, 0.014, 0.072, 0.005).translate(0, -0.05, 0), 0x4e2b17],
  [tube([[-0.028, -0.032, 0], [-0.02, -0.003, 0], [0, 0.004, 0], [0.02, -0.003, 0], [0.028, -0.032, 0]], 0.007, 16), 0x4e2b17], [rbox(0.022, 0.018, 0.008, 0.002).translate(0, -0.055, 0.038), 0xe0b44c],
], 'doctor-bag');
