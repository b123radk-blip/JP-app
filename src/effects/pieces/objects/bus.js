// bus: made by the object task 084-object-bus.md (replace this stub)
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G, merge, mesh, solid } from '../shape-kit.js';

export default function bus(u, opts = {}) {
  return solidProp([[G.box(0.3 * u, 0.1 * u, 0.1 * u, 0, 0.05 * u, 0), 0x888888]]);
}
