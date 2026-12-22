// Props of 箱: an open cardboard box with four hinged flaps and tape, a striped ball, a teddy bear.
import * as THREE from 'three';
import { still, pillow, ball, ring, tube } from './toy-people-kit.js';

export const BOX = { w: 0.54, h: 0.39, d: 0.44, t: 0.028 };
const CARD = 0xc98a45, FLAP = 0xd89b55, DARK = 0x8f5c2c, EDGE = 0xf0c384, TAPE = 0xf7e2ae;
const slab = (w, h, d, x, y, z, e = 0.14) => pillow(w, h, d, e).translate(x, y, z);

// The box: origin at the middle of its floor. flaps = [left, right, back, front]; set(i, a): a = 0 shut, PI/2 upright, more = folded out.
export function cardboardBox(u) {
  const { w, h, d, t } = BOX, group = new THREE.Group(); group.name = 'cardboard-box';
  group.add(still(u, [
    [slab(w, t, d, 0, t / 2, 0), DARK],
    [slab(w, h, t, 0, h / 2, d / 2 - t / 2), CARD], [slab(w, h, t, 0, h / 2, -d / 2 + t / 2), CARD],
    [slab(t, h, d - 0.004, -w / 2 + t / 2, h / 2, 0), CARD], [slab(t, h, d - 0.004, w / 2 - t / 2, h / 2, 0), CARD],
    // darker lining, so that the open box is seen to be hollow
    [slab(w - 2 * t, h - 0.04, 0.008, 0, h / 2, -d / 2 + t + 0.002), DARK], [slab(0.008, h - 0.04, d - 2 * t, -w / 2 + t + 0.002, h / 2, 0), DARK],
    [slab(0.008, h - 0.04, d - 2 * t, w / 2 - t - 0.002, h / 2, 0), DARK],
    // tape coming down the front face, and along the bottom seam on the sides
    [slab(0.095, 0.15, 0.008, 0, h - 0.082, d / 2 + 0.001, 0.2), TAPE],
    [slab(0.008, 0.11, 0.085, -w / 2 - 0.001, h - 0.062, 0, 0.2), TAPE],
  ], 'box-walls', { glow: 0.22, roughness: 0.9 }));
  const flap = (name, hx, hy, hz, dir, len, wide, taped) => {
    const g = new THREE.Group(); g.name = name; g.position.set(hx * u, hy * u, hz * u);
    const alongX = dir[0] !== 0, at = (s, y, c = 0) => (alongX ? [dir[0] * s, y, c] : [c, y, dir[2] * s]);
    const box = (l, th, wd, s, y, e) => (alongX ? slab(l, th, wd, ...at(s, y), e) : slab(wd, th, l, ...at(s, y), e));
    const list = [[box(len, t * 0.85, wide, len / 2, 0, 0.16), FLAP], [box(0.014, t * 0.95, wide - 0.012, len - 0.005, 0, 0.3), EDGE]];
    if (taped) list.push([box(0.044, 0.007, wide + 0.004, len - 0.022, t * 0.45, 0.2), TAPE]);
    g.add(still(u, list, `${name}-mesh`, { glow: 0.25, roughness: 0.9 }));
    group.add(g); return g;
  };
  const flaps = [
    flap('flap-left', -w / 2 + 0.008, h - 0.006, 0, [1, 0, 0], w * 0.44, d - 0.034, false),
    flap('flap-right', w / 2 - 0.008, h - 0.006, 0, [-1, 0, 0], w * 0.44, d - 0.034, false),
    flap('flap-back', 0, h + 0.012, -d / 2 + 0.008, [0, 0, 1], d / 2 - 0.009, w, true),
    flap('flap-front', 0, h + 0.012, d / 2 - 0.008, [0, 0, -1], d / 2 - 0.009, w, true),
  ];
  const set = (i, a) => flaps[i].rotation.set(i === 2 ? -a : i === 3 ? a : 0, 0, i === 0 ? a : i === 1 ? -a : 0);
  return { group, set };
}

export const BALL_R = 0.08;
export function playBall(u) {
  const r = BALL_R;
  return still(u, [
    [ball(r, 0, 0, 0, 1, 1, 1, 32), 0xe8343c],
    [ring(r * 0.985, r * 0.13, 0, 0, 0), 0xffffff],
    [ball(r * 0.36, 0, r * 0.87, 0, 1, 0.45, 1), 0xffd22e], [ball(r * 0.36, 0, -r * 0.87, 0, 1, 0.45, 1), 0xffd22e],
    [ball(r * 0.14, -r * 0.45, r * 0.55, r * 0.66), 0xffffff],
  ], 'ball', { glow: 0.3, roughness: 0.45 });
}

export const TEDDY_H = 0.115;           // from its middle down to the ground
export function teddy(u) {
  const fur = 0x8c4a28, pad = 0xf2cf9c, ink = 0x241410, red = 0xe63a46;
  return still(u, [
    [ball(0.058, 0, -0.045, 0, 1, 1.08, 0.9, 24), fur], [ball(0.037, 0, -0.048, 0.035, 1, 1.15, 0.6), pad],
    [ball(0.062, 0, 0.052, 0.004, 1.06, 0.98, 0.95, 28), fur],
    [ball(0.027, -0.05, 0.103, 0), fur], [ball(0.027, 0.05, 0.103, 0), fur], [ball(0.015, -0.05, 0.103, 0.02, 1, 1, 0.6), pad], [ball(0.015, 0.05, 0.103, 0.02, 1, 1, 0.6), pad],
    [ball(0.029, 0, 0.036, 0.051, 1.1, 0.85, 0.8), pad], [ball(0.0105, 0, 0.047, 0.076, 1.3, 1, 1), ink],
    [ball(0.0095, -0.024, 0.066, 0.059), ink], [ball(0.0095, 0.024, 0.066, 0.059), ink],
    [tube([[-0.014, 0.029, 0.072], [0, 0.022, 0.076], [0.014, 0.029, 0.072]], 0.0035, 12), ink],
    [ball(0.026, -0.064, -0.028, 0.012, 0.9, 1.5, 0.9).rotateZ(0), fur], [ball(0.026, 0.064, -0.028, 0.012, 0.9, 1.5, 0.9), fur],
    [ball(0.033, -0.045, -0.085, 0.032, 1, 0.9, 1.25), fur], [ball(0.033, 0.045, -0.085, 0.032, 1, 0.9, 1.25), fur],
    [ball(0.019, -0.045, -0.087, 0.071, 1, 1, 0.4), pad], [ball(0.019, 0.045, -0.087, 0.071, 1, 1, 0.4), pad],
    [ball(0.018, -0.018, -0.002, 0.052, 1.3, 0.85, 0.6), red], [ball(0.018, 0.018, -0.002, 0.052, 1.3, 0.85, 0.6), red], [ball(0.01, 0, -0.002, 0.063), red],
  ], 'teddy', { glow: 0.28, roughness: 0.95 });
}
