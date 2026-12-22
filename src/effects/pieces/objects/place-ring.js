// place-ring: a flat gold ring lying on the ground marking one empty place: a gold disc
// 0.34u across with a warm-brown mat disc set in the middle, its top proud of the gold, so
// the gold reads as a ring round it. Whole object stays within 0.035u of the ground.
// One merged mesh (1 draw call).
// The seat camera is almost level with the disc, so the inset only reads from the front
// if it stands well proud of the gold rim: the gold is kept low (top at 0.017u, in a
// bright gold band over a darker bronze base) and the brown disc (0.29u across, dark
// brown) rises to 0.035u, 0.018u proud. From the seat that gives a dark brown band
// across most of the width between the gold ends; from above it is a gold ring round a
// brown disc, the top staying pure gold #ffd75e all the way round.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const group = new THREE.Group();
  const ring = solidProp([
    [G.cyl(0.17 * u, 0.17 * u, 0.008 * u, 0, 0.004 * u, 0, 0, 0, 0, 36), 0xb07d1e],
    [G.cyl(0.17 * u, 0.17 * u, 0.009 * u, 0, 0.0125 * u, 0, 0, 0, 0, 36), 0xffd75e],
    [G.cyl(0.145 * u, 0.145 * u, 0.034 * u, 0, 0.018 * u, 0, 0, 0, 0, 36), 0x6e4018],
  ], 0.3, { roughness: 0.6 });
  ring.name = 'place-ring';
  group.add(ring);
  return group;
}
