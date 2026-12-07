// polish-cloth: made by the object task 130b-migaku-build-obj-polish-cloth.md (replace this stub)
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  return solidProp([[G.box(0.3 * u, 0.1 * u, 0.1 * u, 0, 0.05 * u, 0), 0x888888]]);
}
