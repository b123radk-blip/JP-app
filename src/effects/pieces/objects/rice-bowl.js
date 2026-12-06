// rice-bowl: a round bowl (indigo glaze, dark foot) heaped with white rice above its rim, two wooden chopsticks laid
// across the top along x, square ends at -x, thin tips toward +x. Real size about 0.115 x 0.039 x 0.068 u, resting on
// y = 0, the bowl centred on the origin. Three draw calls: the bowl, the rice (mound + grain bumps), the chopsticks.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, prof = (pts) => pts.map(([r, y]) => [L(r), L(y)]);
  const glaze = 0x2e4b7d, foot = 0x1b2a48, rice = 0xfbf7ec, grain = 0xe4d9bd, wood = 0xd8974a, lacquer = 0x3f2d1b;
  // 1. the bowl: a curved belly from a small foot ring up to a wide, shallow rim, the lip folded back down the inside
  const wall = G.lathe(prof([[0, 0.001], [0.006, 0.001], [0.0125, 0.0025], [0.0125, 0.0045], [0.021, 0.008], [0.0295, 0.0135],
    [0.0338, 0.0185], [0.0342, 0.0195], [0.0324, 0.020], [0.031, 0.017], [0.0294, 0.011], [0.0275, 0.006]]), 0, 0, 0, 0, 0, 0, 30);
  const bowl = solidProp([[G.cyl(L(0.0128), L(0.0128), L(0.006), 0, L(0.003), 0, 0, 0, 0, 24), foot], [wall, glaze]],
    0.32, { roughness: 0.3 });
  bowl.name = 'rice-bowl';
  // 2. the rice: a mound heaped well above the rim with a broad rounded top (the chopsticks rest on it), and grain
  //    bumps standing out of it so the white reads as rice and not as a ball
  const bumps = [];
  const ring = (n, r, y, rad, off = 0) => { for (let i = 0; i < n; i++) { const a = off + (i / n) * Math.PI * 2;
    bumps.push([new THREE.SphereGeometry(L(rad), 8, 6).scale(1, 0.7, 1).translate(L(r * Math.cos(a)), L(y), L(r * Math.sin(a))), grain]); } };
  ring(2, 0.004, 0.0311, 0.0034, 0.4); ring(6, 0.011, 0.0308, 0.0034); ring(9, 0.019, 0.0302, 0.0034, 0.2);
  ring(11, 0.0262, 0.0277, 0.0036, 0.1); ring(12, 0.0305, 0.0212, 0.0036);
  const heap = solidProp([[G.lathe(prof([[0.026, 0.006], [0.028, 0.012], [0.0295, 0.0175], [0.0313, 0.021], [0.0298, 0.0255],
    [0.026, 0.0292], [0.019, 0.0315], [0.010, 0.0324], [0.0005, 0.0325]]), 0, 0, 0, 0, 0, 0, 30), rice], ...bumps], 0.5, { roughness: 0.85 });
  // 3. the chopsticks: two thin tapered sticks laid flat across the top of the mound along x, a little above each
  //    other so both show from the front, thick lacquered square ends overhanging at -x, thin tips toward +x
  const sticks = [];
  for (const [z, y, m] of [[0.010, 0.0316, -0.011], [-0.010, 0.0344, -0.011]]) {
    const a = Math.PI / 2 + Math.atan(m);
    sticks.push([G.cyl(L(0.0019), L(0.0010), L(0.115), 0, L(y), L(z), 0, 0, a, 10), wood]);
    sticks.push([G.cyl(L(0.0022), L(0.0022), L(0.014), L(-0.050), L(y - 0.050 * m), L(z), 0, 0, a, 10), lacquer]);
  }
  return new THREE.Group().add(bowl, heap, solidProp(sticks, 0.45, { roughness: 0.7 }));
}