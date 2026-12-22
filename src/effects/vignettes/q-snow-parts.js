// Built-from-shapes pieces of the snow scene (q-snow.js): a bundled-up child, a snowman, snowy pines, the snow on the
// ground and the flake shapes. Sizes are in u; every builder returns its group resting on y = 0.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

const SKIN = 0xf6c9a4, COAT = 0xd8343a, TRIM = 0xfff1dc, MITT = 0x2f6fd0, HAT = 0x2f6fd0, INK = 0x241a18, ROSE = 0xf28c86;
const scaled = (u, list) => list.map(([g, c]) => [g.scale(u, u, u), c]);
const prop = (u, list, glow, name) => { const m = solidProp(scaled(u, list), glow, { roughness: 0.8 }); m.name = name; return m; };
const arc = (r, tube, x, y, z, from, span) => G.torus(r, tube, span, 0, 0, 0, from).translate(x, y, z);

// The child, 0.68u tall. parts: head (pivot at the neck), armL / armR (pivot at the shoulder, hanging down), and two faces
export const NECK = 0.33, SHOULDER = [0.098, 0.3], ARM = 0.17;
export function child(u) {
  const group = new THREE.Group(); group.name = 'child';
  group.add(prop(u, [
    [G.sphere(0.058, -0.062, 0.034, 0.022, 1, 0.6, 1.3), 0x6a4026], [G.sphere(0.058, 0.062, 0.034, 0.022, 1, 0.6, 1.3), 0x6a4026],
    [G.cyl(0.042, 0.042, 0.11, -0.055, 0.095, 0), 0x2c3c66], [G.cyl(0.042, 0.042, 0.11, 0.055, 0.095, 0), 0x2c3c66],
    [G.lathe([[0, 0.11], [0.135, 0.115], [0.138, 0.15], [0.115, 0.24], [0.092, 0.31], [0.06, 0.345], [0, 0.35]]), COAT],
    [G.torus(0.128, 0.022).rotateX(Math.PI / 2).translate(0, 0.135, 0), TRIM],
    [G.sphere(0.016, 0, 0.19, 0.127), TRIM], [G.sphere(0.016, 0, 0.245, 0.11), TRIM],
    [G.torus(0.068, 0.032).rotateX(Math.PI / 2).translate(0, NECK, 0), 0xffc83c],
    [G.capsule(0.028, 0.075, -0.052, 0.27, 0.108, -0.14), 0xffc83c],
  ], 0.28, 'coat'));

  const head = new THREE.Group(); head.name = 'head'; head.position.y = NECK * u; group.add(head);
  const Y = 0.135;                                               // the head's middle above the neck
  head.add(prop(u, [
    [G.sphere(0.13, 0, Y, 0, 1.04, 1, 0.98), SKIN],
    [G.sphere(0.127, 0, Y + 0.012, -0.028, 1.08, 1, 0.95), 0x5a3220],            // hair at the back
    [G.sphere(0.024, -0.068, Y - 0.032, 0.108, 1.1, 0.75, 0.4), ROSE], [G.sphere(0.024, 0.068, Y - 0.032, 0.108, 1.1, 0.75, 0.4), ROSE],
    [G.dome(0.142, 0.115, 0, Y + 0.052, -0.008), HAT],
    [G.torus(0.134, 0.028).rotateX(Math.PI / 2).translate(0, Y + 0.058, -0.006), TRIM],
    [G.sphere(0.05, 0, Y + 0.18, -0.008), TRIM],
  ], 0.3, 'face'));
  const open = prop(u, [                                          // looking: round eyes with a glint, a small open mouth
    [G.sphere(0.019, -0.045, Y, 0.124, 0.85, 1.15, 0.6), INK], [G.sphere(0.019, 0.045, Y, 0.124, 0.85, 1.15, 0.6), INK],
    [G.sphere(0.006, -0.039, Y + 0.009, 0.137), 0xffffff], [G.sphere(0.006, 0.051, Y + 0.009, 0.137), 0xffffff],
    [G.sphere(0.017, 0, Y - 0.052, 0.116, 1, 1, 0.5), 0x8a2a30],
  ], 0.15, 'eyes-open');
  const happy = prop(u, [                                         // delighted: eyes shut in arches, a big smile
    [arc(0.022, 0.0065, -0.045, Y - 0.008, 0.127, 0, Math.PI), INK], [arc(0.022, 0.0065, 0.045, Y - 0.008, 0.127, 0, Math.PI), INK],
    [G.sphere(0.033, 0, Y - 0.05, 0.11, 1, 0.8, 0.5), 0x8a2a30], [G.box(0.066, 0.022, 0.03, 0, Y - 0.031, 0.114), SKIN],
  ], 0.15, 'eyes-happy');
  head.add(open, happy);

  const arm = (s) => {
    const a = new THREE.Group(); a.name = s > 0 ? 'armL' : 'armR'; a.position.set(s * SHOULDER[0] * u, SHOULDER[1] * u, 0);
    a.add(prop(u, [
      [G.capsule(0.036, 0.09, 0, -0.065, 0), COAT], [G.torus(0.034, 0.015).rotateX(Math.PI / 2).translate(0, -0.125, 0), TRIM],
      [G.sphere(0.047, 0, -ARM, 0, 1, 1.05, 0.9), MITT], [G.sphere(0.022, -s * 0.036, -ARM + 0.022, 0.012), MITT],
    ], 0.3, 'mitten'));
    group.add(a); return a;
  };
  return { group, head, open, happy, armL: arm(1), armR: arm(-1) };
}

// The snowman, about 0.74u with its hat. head and the two stick arms move
const WHITE = 0xf2f6ff, COAL = 0x1c1c24;
export function snowman(u) {
  const group = new THREE.Group(); group.name = 'snowman';
  group.add(prop(u, [
    [G.sphere(0.175, 0, 0.155, 0, 1.05, 0.95, 1), WHITE], [G.sphere(0.128, 0, 0.375, 0, 1.03, 0.97, 1), WHITE],
    [G.sphere(0.018, 0, 0.415, 0.122), COAL], [G.sphere(0.018, 0, 0.36, 0.13), COAL], [G.sphere(0.02, 0, 0.215, 0.168), COAL],
  ], 0.22, 'snowman-body'));
  const head = new THREE.Group(); head.position.y = 0.47 * u; group.add(head);
  head.add(prop(u, [
    [G.sphere(0.103, 0, 0.078, 0), WHITE],
    [G.sphere(0.016, -0.036, 0.105, 0.093), COAL], [G.sphere(0.016, 0.036, 0.105, 0.093), COAL],
    [G.cyl(0, 0.024, 0.11, -0.03, 0.074, 0.14, Math.PI / 2, -0.5, 0), 0xff8a1e],
    ...[-2, -1, 0, 1, 2].map((i) => [G.sphere(0.009, i * 0.023, 0.038 + i * i * 0.0055, 0.094 - i * i * 0.004), COAL]),
    [G.torus(0.078, 0.027).rotateX(Math.PI / 2).translate(0, 0.004, 0), 0x2fa860],
    [G.capsule(0.025, 0.075, 0.062, -0.052, 0.102, 0.22), 0x2fa860],
    [G.cyl(0.118, 0.118, 0.018, 0, 0.167, 0), 0x262632], [G.cyl(0.072, 0.078, 0.105, 0, 0.228, 0), 0x262632],
    [G.cyl(0.08, 0.08, 0.028, 0, 0.19, 0), 0xd8343a],
  ], 0.2, 'snowman-head'));
  const arm = (s) => {
    const a = new THREE.Group(); a.position.set(s * 0.11 * u, 0.39 * u, 0);
    a.add(prop(u, [
      [G.poly([[0, 0], [s * 0.1, 0.035], [s * 0.17, 0.095]], 0.013), 0x7a4a28],
      [G.poly([[s * 0.11, 0.045], [s * 0.19, 0.045]], 0.01), 0x7a4a28], [G.poly([[s * 0.14, 0.072], [s * 0.135, 0.125]], 0.009), 0x7a4a28],
    ], 0.3, 'stick'));
    group.add(a); return a;
  };
  return { group, head, armL: arm(1), armR: arm(-1) };
}

// two pines with snow lying on every tier: [x, z, height] in u from the group's origin
export function pines(u, spots) {
  const list = [];
  for (const [x, z, h] of spots) {
    list.push([G.cyl(0.03 * h, 0.035 * h, 0.16 * h, x, 0.08 * h, z), 0x6a4026]);
    for (const [y, r, t] of [[0.3, 0.25, 0.34], [0.52, 0.2, 0.32], [0.74, 0.15, 0.32]]) {
      list.push([G.cone(r * h, t * h, x, y * h, z), 0x2e6e50]);
      list.push([G.cone(r * h * 0.6, t * h * 0.6, x, (y + t * 0.215) * h, z), WHITE]);
    }
  }
  const m = prop(u, list, 0.25, 'pines'); return m;
}

// the snow on the ground: soft mounds, nothing below y 0 (the meaning label sits there)
export function drifts(u) {
  const mound = (x, z, r, h, c) => [G.dome(r, h, 0, 0, 0).scale(1, 1, 0.45).translate(x, 0, z), c];
  return prop(u, [
    mound(0.74, -0.04, 0.64, 0.05, 0xeaf2ff), mound(0.36, 0.06, 0.27, 0.058, WHITE), mound(1.08, 0.04, 0.32, 0.07, WHITE),
    mound(1.3, -0.3, 0.3, 0.1, 0xdbe8fc), mound(0.72, -0.28, 0.42, 0.09, 0xd2e2fa), mound(0.72, 0.17, 0.24, 0.035, WHITE),
    mound(0.17, 0.02, 0.09, 0.038, WHITE), mound(0.56, 0.2, 0.1, 0.042, 0xf7faff), mound(0.93, 0.19, 0.13, 0.05, WHITE),
    mound(1.34, 0.02, 0.1, 0.048, 0xf7faff), mound(1.47, -0.14, 0.1, 0.04, 0xeaf2ff),
  ], 0.3, 'snow-ground');
}

// a six-armed snowflake, radius r (u): flat, facing the viewer
export function flake(u, r = 0.045, color = 0xffffff) {
  const list = [[G.sphere(r * 0.22), color]];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const arm = [G.box(r, r * 0.14, r * 0.08, r / 2, 0, 0)];
    for (const s of [1, -1]) arm.push(G.box(r * 0.36, r * 0.11, r * 0.08, r * 0.16, 0, 0).rotateZ(s * 0.85).translate(r * 0.54, 0, 0));
    for (const g of arm) list.push([g.rotateZ(a), color]);
  }
  return scaled(u, list);
}
