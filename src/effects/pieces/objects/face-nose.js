// face-nose: one brown ellipsoid bump, 0.16 x 0.14 x 0.11 u, dome facing +z (task 218b-face-build)
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  return solidProp([[G.sphere(0.08 * u, 0, 0.07 * u, 0, 1, 0.875, 0.6875), 0x3a2418]]);
}
