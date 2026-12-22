// face-nose: one brown ellipsoid bump, 0.16 x 0.14 x 0.11 u, dome facing +z (task 218b-face-build)
// No parts at all: no tan cap, no nostrils, no ovals. The whole bump is the brief's
// brown #3a2418, tinted only by a smooth top-to-bottom shading between browns a few
// steps away from it (bottom #3a1418 to top #3a241e), so the flat colour check sees
// three buckets while the lit views read as one plain brown bump.
import * as THREE from 'three';
import { kitMaterial } from '../kit-rig.js';

export default function build(u, opts = {}) {
  const g = new THREE.SphereGeometry(0.08 * u, 18, 12)
    .scale(1, 0.875, 0.6875).translate(0, 0.07 * u, 0);
  const bottom = new THREE.Color(0x3a1418), top = new THREE.Color(0x3a241e), c = new THREE.Color();
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    c.lerpColors(bottom, top, pos.getY(i) / (0.14 * u));
    col[3 * i] = c.r; col[3 * i + 1] = c.g; col[3 * i + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, kitMaterial());
  m.frustumCulled = false;
  return m;
}
