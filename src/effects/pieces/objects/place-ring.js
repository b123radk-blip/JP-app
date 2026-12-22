// place-ring: a flat gold ring lying on the ground marking one empty place: a gold disc
// 0.34u across and 0.03u tall with a warm-brown mat disc set in the middle, its top proud
// of the gold, so the gold reads as a ring round it. Whole object stays within 0.035u of
// the ground. One merged mesh (1 draw call).
// The seat camera is almost level with the disc, so the inset only reads from the front
// if it is tall and wide enough to clear the gold rim, and the gold side needs a second
// tone: a darker bronze base band under the bright gold top, so the side reads in bands
// while the top stays pure gold #ffd75e all the way round.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const group = new THREE.Group();
  const ring = solidProp([
    [G.cyl(0.17 * u, 0.17 * u, 0.01 * u, 0, 0.005 * u, 0, 0, 0, 0, 36), 0xc98a1b],
    [G.cyl(0.17 * u, 0.17 * u, 0.02 * u, 0, 0.02 * u, 0, 0, 0, 0, 36), 0xffd75e],
    [G.cyl(0.13 * u, 0.13 * u, 0.034 * u, 0, 0.018 * u, 0, 0, 0, 0, 36), 0x8a5a33],
  ], 0.3, { roughness: 0.6 });
  ring.name = 'place-ring';
  group.add(ring);
  return group;
}
