// desk-fan-gl: electric desk fan, blades facing +z (object task 178). One mesh.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const W = 0.185 * u, H = 0.239 * u, D = 0.133 * u;
  const cx = 0, cy = 0.7 * H, R = W / 2;          // cage centre
  const WHITE = 0xf2f2f2, GREY = 0x8c8c8c, BLUE = 0x7fb8e0;
  const parts = [
    [G.cyl(0.35 * W, 0.38 * W, 0.06 * H, 0, 0.03 * H, 0, 0, 0, 0, 24), WHITE], // base disc
    [G.cyl(0.03 * W, 0.03 * W, 0.55 * H - 0.06 * H, 0, (0.55 * H + 0.06 * H) / 2, -0.012 * u, 0, 0, 0, 12), WHITE], // stand rod
    [G.torus(R, 0.005 * u, Math.PI * 2, cx, cy, 0.022 * u), GREY], // front cage ring
    [G.torus(R, 0.005 * u, Math.PI * 2, cx, cy, -0.026 * u), GREY], // back cage ring
  ];
  // 6 spokes: 3 diameters at 0/60/120 deg, in front of blades, thin so they do not cut blades into extra lobes
  for (const a of [0, Math.PI / 3, 2 * Math.PI / 3])
    parts.push([G.box(2 * R * 0.94, 0.0028 * u, 0.0025 * u, 0, 0, 0.026 * u).rotateZ(a).translate(cx, cy, 0), GREY]);
  // 3 blades only: narrow teardrops (root at the hub, tip just inside the ring), 120 deg apart, one up.
  // Narrow + separated leaves clear gaps between blades, so a viewer counts 3, not a merged blob.
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Shape();
    s.moveTo(0, 0.012 * u);
    s.bezierCurveTo(0.016 * u, 0.018 * u, 0.018 * u, 0.040 * u, 0.014 * u, 0.062 * u);
    s.quadraticCurveTo(0.009 * u, 0.078 * u, 0, 0.084 * u);
    s.quadraticCurveTo(-0.009 * u, 0.078 * u, -0.014 * u, 0.062 * u);
    s.bezierCurveTo(-0.018 * u, 0.040 * u, -0.016 * u, 0.018 * u, 0, 0.012 * u);
    const b = G.slab(s, 0.005 * u, 0.15); b.rotateZ(i * Math.PI * 2 / 3); b.translate(cx, cy, 0.004 * u);
    parts.push([b, BLUE]);
  }
  parts.push(
    [G.cyl(0.032 * u, 0.032 * u, 0.014 * u, cx, cy, 0.012 * u, Math.PI / 2, 0, 0, 16), WHITE], // hub: blades radiate from it, covers motor front-on
    [G.box(0.046 * u, 0.046 * u, 0.045 * u, cx, cy, -0.042 * u), WHITE], // motor behind hub (seen from the back)
  );
  return solidProp(parts);
}
