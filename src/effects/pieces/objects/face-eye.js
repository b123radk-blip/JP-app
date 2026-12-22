// face-eye: a round white eye seen from the front (0.17u wide and tall, about 0.09u deep overall), flat side
// toward +z, with a dark round pupil in the middle of its front. Rests on y = 0.
// The tell is only white dome + dark pupil: no iris ring, so it never reads as a blue eye.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const group = new THREE.Group();
  const cy = 0.085 * u; // rest on y = 0
  // White flattened sphere, domed toward +z: 0.17u across, 0.07u deep (front at z = 0.035u), not a thin disc.
  const white = solidProp([[G.sphere(0.085 * u, 0, cy, 0, 1, 1, 0.41), 0xf5f5f5]], 0.4, { roughness: 0.35 });
  white.name = 'face-eye';
  // Dark pupil: a shallow dark dome centred on the white front, protruding only 0.016u past it, so from the
  // side it is a gentle bump on the dome, not a ball stuck on a disc. A small pale shine sits flush on its
  // upper-left surface (front level with the pupil, never sticking out), as a picture-book eye draws it.
  const pupil = solidProp([
    [G.sphere(0.033 * u, 0, cy, 0.031 * u, 1, 1, 0.6), 0x1a1a22],
    [G.sphere(0.014 * u, -0.013 * u, cy + 0.014 * u, 0.0455 * u, 1, 1, 0.4), 0xd9d9e2],
  ], 0.5, { roughness: 0.25 });
  pupil.name = 'pupil';
  group.add(white, pupil);
  return group;
}
