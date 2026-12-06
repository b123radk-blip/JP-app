// rice-bowl: a round glazed bowl (indigo belly, dark foot ring) heaped above its rim with white rice, and two wooden
// chopsticks laid across the top along x, tips staggered so the pair reads, thick lacquered ends overhanging at -x.
// Real size about 0.115 x 0.038 x 0.068 u, resting on y = 0, the bowl centred on the origin. Three draw calls: the
// bowl (glaze + foot), the rice (mound + grain bumps), the chopsticks (wood + lacquer ends).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, prof = (pts) => pts.map(([r, y]) => [L(r), L(y)]);
  const glaze = 0x2e4b7d, foot = 0x1b2a48, rice = 0xfbf7ec, grain = 0xe4d9bd, wood = 0xd8974a, lacquer = 0x3f2d1b;
  // 1. the bowl: a curved belly from a small foot ring up to a wide rim, the lip folded back down the inside wall
  const wall = G.lathe(prof([[0, 0.0055], [0.0080, 0.0055], [0.0125, 0.0072], [0.0195, 0.0100], [0.0252, 0.0140],
    [0.0294, 0.0180], [0.0320, 0.0210], [0.0332, 0.0232], [0.0312, 0.0234], [0.0288, 0.0208], [0.0240, 0.0156],
    [0.0150, 0.0100], [0.0060, 0.0088], [0, 0.0086]]), 0, 0, 0, 0, 0, 0, 30);
  const bowl = solidProp([[G.cyl(L(0.0130), L(0.0118), L(0.0065), 0, L(0.0032), 0, 0, 0, 0, 24), foot], [wall, glaze]],
    0.32, { roughness: 0.3 });
  bowl.name = 'rice-bowl';
  // 2. the rice: a mound heaped above the rim (its widest part just past the lip) with a broad rounded top the
  //    chopsticks rest on, and grain bumps standing out of it so the white reads as rice and not as a ball
  const bumps = [];
  const ring = (n, r, y, rad, off = 0) => { for (let i = 0; i < n; i++) { const a = off + (i / n) * Math.PI * 2;
    bumps.push([new THREE.SphereGeometry(L(rad), 8, 6).scale(1, 0.75, 1).translate(L(r * Math.cos(a)), L(y), L(r * Math.sin(a))), grain]); } };
  ring(2, 0.0060, 0.0344, 0.0034, 0.4); ring(6, 0.0135, 0.0340, 0.0034); ring(9, 0.0205, 0.0330, 0.0034, 0.2);
  ring(11, 0.0272, 0.0300, 0.0034, 0.1); ring(12, 0.0312, 0.0258, 0.0032);
  const heap = solidProp([[G.lathe(prof([[0, 0.0090], [0.0060, 0.0094], [0.0120, 0.0110], [0.0190, 0.0146],
    [0.0248, 0.0188], [0.0272, 0.0222], [0.0288, 0.0234], [0.0300, 0.0240], [0.0320, 0.0246], [0.0336, 0.0254],
    [0.0326, 0.0276], [0.0298, 0.0296], [0.0250, 0.0318], [0.0170, 0.0336], [0.0080, 0.0343], [0.0005, 0.0344]]),
    0, 0, 0, 0, 0, 0, 30), rice], ...bumps], 0.5, { roughness: 0.85 });
  // 3. the chopsticks: two thin tapered sticks laid across the mound along x, a hair above each other and with their
  //    tips staggered so both show, thick lacquered square-ish ends overhanging at -x, thin tips toward +x
  const sticks = [];
  for (const [z, y, cx, len] of [[0.0125, 0.0358, -0.0040, 0.110], [-0.0125, 0.0370, 0.0030, 0.110]]) {
    const a = Math.PI / 2;
    const shaft = G.cyl(L(0.0019), L(0.0010), L(len), 0, 0, 0, 0, 0, 0, 10).rotateZ(a)
      .translate(L(cx), L(y), L(z));
    sticks.push([shaft, wood]);
    const end = G.cyl(L(0.0024), L(0.0024), L(0.018), 0, 0, 0, 0, 0, 0, 10).rotateZ(a)
      .translate(L(cx - len / 2 + 0.009), L(y), L(z));
    sticks.push([end, lacquer]);
  }
  return new THREE.Group().add(bowl, heap, solidProp(sticks, 0.45, { roughness: 0.7 }));
}