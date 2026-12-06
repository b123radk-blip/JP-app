// shoe: a lace-up shoe seen from the side, toe at +x, outer side to the learner at +z, resting on y = 0.
// Three draw calls: body (dark sole + brown upper), accents (cream toe cap, ankle collar with padded rim, dark opening),
// laces (white criss-cross + eyelets).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function shoe(u, opts = {}) {
  const L = (x) => x * u;
  // sole: flat bottom, toe tip curls up, heel block taller at the back
  const sole = new THREE.Shape();
  sole.moveTo(L(-0.16), 0); sole.lineTo(L(0.13), 0);
  sole.quadraticCurveTo(L(0.172), L(0.002), L(0.168), L(0.024));
  sole.lineTo(L(0.16), L(0.032)); sole.lineTo(L(-0.06), L(0.034)); sole.lineTo(L(-0.155), L(0.05));
  sole.quadraticCurveTo(L(-0.176), L(0.05), L(-0.176), L(0.028)); sole.lineTo(L(-0.16), 0);
  // upper: low rounded toe, top line slopes up from toe to a flat-topped ankle collar at the back
  const up = new THREE.Shape();
  up.moveTo(L(0.166), L(0.02));
  up.quadraticCurveTo(L(0.17), L(0.048), L(0.126), L(0.056));
  up.quadraticCurveTo(L(0.05), L(0.062), L(-0.012), L(0.078));
  up.quadraticCurveTo(L(-0.06), L(0.098), L(-0.1), L(0.124));
  up.quadraticCurveTo(L(-0.115), L(0.132), L(-0.14), L(0.132));
  up.lineTo(L(-0.152), L(0.13));
  up.quadraticCurveTo(L(-0.17), L(0.13), L(-0.17), L(0.1));
  up.lineTo(L(-0.166), L(0.02));
  // toe cap: a cream shell over the toe front, resting on the sole line
  const cap = new THREE.Shape();
  cap.moveTo(L(0.09), L(0.028)); cap.lineTo(L(0.148), L(0.028));
  cap.quadraticCurveTo(L(0.17), L(0.032), L(0.166), L(0.046));
  cap.quadraticCurveTo(L(0.15), L(0.056), L(0.108), L(0.056)); cap.lineTo(L(0.09), L(0.048));
  // laces: thin straight tubes crossing in z on the sloped top
  const lace = (a, b) => new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), 2, L(0.0055), 6, false);
  const rows = [0.105, 0.06, 0.015, -0.03].map((x, i) => [L(x), [0.06, 0.065, 0.073, 0.088][i] * u, L(0.017)]);
  const laces = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const [x1, y1, z1] = rows[i], [x2, y2, z2] = rows[i + 1];
    laces.push(lace([x1, y1, -z1], [x2, y2, z2]), lace([x1, y1, z1], [x2, y2, -z2]));
  }
  laces.push(lace([rows[0][0], rows[0][1], -rows[0][2]], [rows[0][0], rows[0][1], rows[0][2]]));
  laces.push(lace([rows[2][0], rows[2][1], -rows[2][2]], [rows[2][0], rows[2][1], rows[2][2]]));
  const eyelets = rows.flatMap(([x, y, z]) => [-z, z].map((zz) => G.cyl(L(0.006), L(0.006), L(0.006), x, y - L(0.003), zz, Math.PI / 2, 0, 0, 10)));
  return new THREE.Group().add(
    solidProp([[G.slab(sole, L(0.118), 0.2), 0x33332e], [G.slab(up, L(0.115), 0.2), 0x8a5426]]),
    solidProp([[G.slab(cap, L(0.122), 0.12), 0xe8d8b0],
      [G.sphere(L(0.03), L(-0.126), L(0.126), 0, 1, 0.45, 0.8), 0x121212],
      [G.torus(L(0.033), L(0.005)).scale(1, 1, 0.78).rotateX(Math.PI / 2).translate(L(-0.126), L(0.131), 0), 0xd8c49a]]),
    solidProp([...laces.map((g) => [g, 0xfaf6ee]), ...eyelets.map((g) => [g, 0x2a2a2e])])
  );
}