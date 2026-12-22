// face-ball: plain round yellow ball (0.7u), front toward +z, no marks
// One smooth sphere, no seams, bumps or features. The yellow deepens gently
// from a pale top (#ffdf6e) through the brief's #ffcf3d to a deeper gold
// (#f2b800) at the bottom, so it reads as one yellow ball shaded by light
// rather than as a flat, unshaded disc; every tone is still a yellow.
import * as THREE from 'three';
import { kitMaterial } from '../kit-rig.js';

export default function build(u, opts = {}) {
  const g = new THREE.SphereGeometry(0.35 * u, 18, 12).translate(0, 0.35 * u, 0);
  const top = new THREE.Color(0xffdf6e), mid = new THREE.Color(0xffcf3d), bot = new THREE.Color(0xf2b800);
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) / (0.7 * u); // 0 at the bottom, 1 at the top
    c.copy(t < 0.5 ? bot : mid).lerp(t < 0.5 ? mid : top, t < 0.5 ? t * 2 : (t - 0.5) * 2);
    col[3 * i] = c.r; col[3 * i + 1] = c.g; col[3 * i + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(g, kitMaterial());
  mesh.frustumCulled = false;
  return mesh;
}
