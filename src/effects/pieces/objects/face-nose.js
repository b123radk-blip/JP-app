// face-nose: one brown ellipsoid bump, 0.16 x 0.14 x 0.11 u, dome facing +z (task 218b-face-build)
// Main body stays brown #3a2418; two dark nostrils on the lower front and a lighter
// tan-brown cap on the upper front stand just proud of the dome, so the front reads
// as a nose (and shows 3 colours) instead of a plain berry. All in one solidProp.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  return solidProp([
    [G.sphere(0.08 * u, 0, 0.07 * u, 0, 1, 0.875, 0.6875), 0x3a2418],
    [G.sphere(0.032 * u, 0, 0.108 * u, 0.044 * u, 1, 0.55, 0.32), 0x9a7b5e],
    [G.sphere(0.021 * u, -0.024 * u, 0.034 * u, 0.044 * u, 1, 0.8, 0.45), 0x0d0603],
    [G.sphere(0.021 * u, 0.024 * u, 0.034 * u, 0.044 * u, 1, 0.8, 0.45), 0x0d0603],
  ]);
}
