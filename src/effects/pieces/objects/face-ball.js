// face-ball: plain round yellow ball (0.7u), front toward +z, no marks
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  return solidProp([[G.sphere(0.35 * u, 0, 0.35 * u, 0), 0xffcf3d]]);
}
