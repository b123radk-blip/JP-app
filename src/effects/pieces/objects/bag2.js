// bag2: a soft shoulder bag seen from the front (+z) -- rounded tan body, darker front flap with one gold buckle,
// a thin cream stitch line round the flap edge, and ONE long thin shoulder strap arching from the top corners.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

export default function build(u, opts = {}) {
  const LEATHER = 0xA9743F, FLAP = 0x7A4A22, GOLD = 0xE8B84B, STITCH = 0xF2E6BC;
  const bw = 0.212 * u, bh = 0.082 * u, bd = 0.07 * u;      // body length / height / depth
  const fz = bd / 2;                                          // front face z

  // one mesh: the leather body (soft rounded slab) and the shoulder strap
  const body = solidProp([
    [G.slab(S.roundRect(bw, bh, 0.03 * u, 0, bh / 2), bd, 0.3), LEATHER],
  ], 0.32, { roughness: 0.85 });

  // the strap: ONE thin band leaving both top corners, arcing high above the body (a shoulder strap, not a handle)
  const strap = solidProp([
    [G.tube([[-0.101 * u, 0.078 * u], [-0.093 * u, 0.115 * u], [-0.068 * u, 0.15 * u], [-0.028 * u, 0.166 * u],
      [0.028 * u, 0.166 * u], [0.068 * u, 0.15 * u], [0.093 * u, 0.115 * u], [0.101 * u, 0.078 * u]], 0.004 * u), LEATHER],
  ], 0.32, { roughness: 0.85 });

  // one mesh: the darker flap, its cream stitching and the single gold buckle
  const flapG = G.slab(S.roundRect(bw * 0.9, bh * 0.5, 0.018 * u, 0, bh * 0.66), bd * 0.22, 0.28).translate(0, 0, fz);
  const stitchPath = S.roundRect(bw * 0.82, bh * 0.42, 0.016 * u, 0, bh * 0.64).getPoints(40);
  const flap = solidProp([
    [flapG, FLAP],
    [G.tube(stitchPath.map(([x, y]) => [x, y, fz + bd * 0.12]), 0.0028 * u), STITCH],
    [G.cyl(0.012 * u, 0.012 * u, 0.008 * u, 0, bh * 0.56, fz + bd * 0.15, Math.PI / 2, 0, 0, 16), GOLD],
  ], 0.34, { roughness: 0.7 });

  const g = new THREE.Group();
  g.add(body); g.add(strap); g.add(flap);
  return g;
}