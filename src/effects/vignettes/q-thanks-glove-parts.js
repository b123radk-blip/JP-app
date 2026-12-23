// Props of どうも: the snowy shop street at blue hour, the red glove, the parcels, her long coat and the scarves.
import * as THREE from 'three';
import { still, pillow, ball, lathe, tube, ring } from './toy-people-kit.js';
import { AGES, DEPTH } from './toy-people-body.js';

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const SNOW = 0xc9dcf5, FRAME = 0x2b2a3d, WARM = 0xffc46a;

// the shop fronts, far side of the street: dark brick, two lit windows with things in them, a door, awnings, snow
export function shops(u) {
  const l = [[pillow(0.56, 1.02, 0.05, 0.08).translate(0.62, 0.51, 0), 0x3b4a70], [pillow(0.56, 0.9, 0.05, 0.08).translate(1.18, 0.45, -0.005), 0x4a3f63]];
  for (const [x, w, h, y] of [[0.62, 0.56, 1.02, 0], [1.18, 0.56, 0.9, 0]]) {
    l.push([pillow(w + 0.02, 0.05, 0.09, 0.6).translate(x, y + h, 0.01), SNOW]);
    for (let i = 0; i < 5; i++) l.push([ball(0.026, x - w / 2 + 0.06 + i * 0.11, y + h + 0.018, 0.03, 2, 0.7, 1), SNOW]);
  }
  for (const [x, c] of [[0.6, 0x2f6f73], [1.2, 0x6d4a7c]]) {
    for (let i = 0; i < 6; i++) l.push([pillow(0.068, 0.085, 0.02, 0.5).rotateX(0.75).translate(x - 0.17 + i * 0.068, 0.61, 0.065), i % 2 ? 0xe8eef8 : c]);
    l.push([pillow(0.42, 0.025, 0.07, 0.6).translate(x, 0.648, 0.052), SNOW], [pillow(0.42, 0.05, 0.07, 0.3).translate(x, 0.2, 0.045), FRAME], [pillow(0.4, 0.025, 0.08, 0.6).translate(x, 0.232, 0.05), SNOW]);
    for (let i = 0; i < 4; i++) l.push([box(0.064, 0.02, 0.008).translate(x - 0.12 + i * 0.08, 0.8 + (i % 2) * 0.03, 0.028), WARM]);
  }
  return still(u, l, 'shops', { glow: 0.3 });
}
// the lit windows: their own mesh so they shine
export function windows(u) {
  const l = [], dark = 0x5a3424;
  for (const x of [0.6, 1.2]) {
    l.push([box(0.34, 0.32, 0.008).translate(x, 0.39, 0.03), WARM], [box(0.34, 0.1, 0.006).translate(x, 0.5, 0.033), 0xffdc92]);
    for (const k of [-0.175, 0, 0.175]) l.push([pillow(0.018, 0.34, 0.022, 0.3).translate(x + k, 0.39, 0.042), FRAME]);
    for (const y of [0.222, 0.47, 0.56]) l.push([pillow(0.37, 0.018, 0.024, 0.3).translate(x, y, 0.043), FRAME]);
    for (let i = 0; i < 4; i++) l.push([lathe([[0, 0], [0.024, 0.004], [0.028, 0.035], [0.012, 0.05], [0.012, 0.065 + (i % 2) * 0.02], [0, 0.07 + (i % 2) * 0.02]]).translate(x - 0.13 + i * 0.087, 0.25, 0.05), dark]);
  }
  return still(u, l, 'windows', { glow: 0.85 });
}
// the snowy pavement, its top at y = 0 in the middle
export function ground(u) {
  const l = [[pillow(1.4, 0.05, 0.66, 0.14).translate(0, -0.027, 0), SNOW]];
  for (let i = 0; i < 16; i++) l.push([ball(0.03 + (i % 3) * 0.012, -0.64 + i * 0.086, -0.008, (i % 2 ? -0.22 : 0.27) + Math.sin(i * 3) * 0.04, 1.8, 0.45, 1), SNOW]);
  return still(u, l, 'ground', { glow: 0.22 });
}
// a red mitten, fingers up, face toward +z, origin in its middle
export function glove(u) {
  const red = 0xf5141c;
  return still(u, [[pillow(0.092, 0.118, 0.046, 0.72).translate(0, 0.012, 0), red], [ball(0.022, 0.052, -0.004, 0, 0.9, 1.7, 0.9).translate(-0.052, 0.004, 0).rotateZ(-0.55).translate(0.052, -0.004, 0), red],
    [pillow(0.086, 0.036, 0.052, 0.5).translate(0, -0.058, 0), 0xc40a14], [tube([[-0.016, 0.03, 0.025], [0, 0.012, 0.027], [0.016, 0.03, 0.025]], 0.004), 0xff7a7a]], 'glove', { glow: 0.62 });
}
export function parcel(u, w, h, color, ribbon) {
  return still(u, [[pillow(w, h, 0.11, 0.16), color], [box(0.022, h + 0.004, 0.113), ribbon], [box(w + 0.003, 0.014, 0.113), ribbon],
    [ball(0.017, -0.016, h / 2 + 0.008, 0, 1.3, 0.7, 0.8), ribbon], [ball(0.017, 0.016, h / 2 + 0.008, 0, 1.3, 0.7, 0.8), ribbon]], 'parcel', { glow: 0.3 });
}
// her long coat below the waist (group space, stands still while the body bows), and the mitten on her other hand
export function coat(u, color) {
  const l = [[lathe([[0.162, 0.085], [0.165, 0.1], [0.125, 0.22], [0.1, 0.32], [0.094, 0.37], [0, 0.38]], DEPTH), color], [ring(0.163, 0.009, 0, 0.095, 0, DEPTH), 0x9a6c3e]];
  for (let i = 0; i < 3; i++) l.push([ball(0.012, 0, 0.3 - i * 0.07, (0.102 + i * 0.022) * DEPTH + 0.004, 1, 1, 0.6), 0x5a3a26]);
  return still(u, l, 'coat');
}
// a scarf at an adult's neck, in the torso's own space
export function scarf(u, color) {
  const L = AGES.adult.neck - AGES.adult.hip;
  return still(u, [[ring(0.052, 0.024, 0, L + 0.006, 0, 0.95), color], [tube([[0.03, L, 0.055], [0.045, L - 0.06, 0.095], [0.05, L - 0.13, 0.092]], 0.021), color],
    [ball(0.022, 0.05, L - 0.135, 0.092, 1, 0.8, 0.8), color]], 'scarf');
}
export const snowflake = (u) => [new THREE.SphereGeometry(0.007 * u, 6, 4), 0xeef5ff];
