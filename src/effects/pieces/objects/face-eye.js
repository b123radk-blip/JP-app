// face-eye: a round white eye seen from the front (0.17u wide and tall, 0.09u deep overall), flat side toward +z,
// with a dark round pupil in the middle of its front sticking out 0.045u past the white dome. Rests on y = 0.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const group = new THREE.Group();
  const cy = 0.085 * u; // rest on y = 0
  // white flattened sphere: radius 0.085u in x/y, depth 0.045u (front at z = 0.0225u), so with the pupil the
  // whole eye is 0.09u deep
  const white = solidProp([[G.sphere(0.085 * u, 0, cy, 0, 1, 1, 0.045 / 0.17), 0xf5f5f5]], 0.4, { roughness: 0.35 });
  white.name = 'face-eye';
  // dark pupil: radius 0.035u, centre at z = 0.0325u, so its front (z = 0.0675u) sits 0.045u past the white front.
  // A centred blue iris dome (radius 0.052u, front at z = 0.052u) behind it, as a picture-book eye draws it:
  // white, blue iris ring, black pupil. No glint ball on the pupil's edge (that read as a separate ball).
  const pupil = solidProp([
    [G.sphere(0.052 * u, 0, cy, 0.018 * u, 1, 1, 0.65), 0x3f74a8],
    [G.sphere(0.035 * u, 0, cy, 0.0325 * u, 1, 1, 0.85), 0x1a1a22],
  ], 0.5, { roughness: 0.25 });
  pupil.name = 'pupil';
  group.add(white, pupil);
  return group;
}
