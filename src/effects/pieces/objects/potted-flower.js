// potted-flower: a flower growing in a flowerpot, seen from the side, resting on y = 0, centred on x and z.
// Real 0.2 x 0.45 x 0.2 m at 0.53 = 0.106 x 0.239 x 0.106 u. One draw call. The pot is a terracotta-orange tapered
// lathe cup (r 0.027 at the bottom to 0.045 at the top) 0.35 of the height tall (0.0837) with a slightly wider rim band
// at the top; dark brown soil (a flat cylinder) fills the top of the pot; a green stem rises from the soil to 0.85 of
// the height with two green flattened-ellipsoid leaves sticking out on either side; the flower head sits at the stem
// top facing +z: 8 bright pink flattened petals around a yellow centre disc, 0.45 of the width across.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, POT = 0xc2603a, SOIL = 0x4a3320, STEM = 0x3c8a30, LEAF = 0x53a83c, PETAL = 0xef5da0, CORE = 0xf5c93a;
  // pot: tapered cup, wider at the top, closed flat at the rim height so the soil sits inside the rim band
  const pot = G.lathe([[0.0270, 0], [0.0285, 0.005], [0.0385, 0.066], [0.0415, 0.0695], [0.0450, 0.0725],
    [0.0450, 0.0837], [0.0300, 0.0837]].map(([r, y]) => [L(r), L(y)]), 0, 0, 0, 0, 0, 0, 26);
  const soil = G.cyl(L(0.034), L(0.034), L(0.010), 0, L(0.082), 0, 0, 0, 0, 20);
  // stem from the soil up to 0.85 of the height, slim, a shade thinner at the top
  const stem = G.cyl(L(0.0045), L(0.0055), L(0.126), 0, L(0.140), 0, 0, 0, 0, 10);
  // two leaves: flattened ellipsoids on the stem, outer tips angled up, one low on -x and one higher on +x
  const leaf = (x, y, tilt) => G.sphere(L(0.016), 0, 0, 0, 1.5, 0.42, 0.85).rotateZ(tilt).translate(L(x), L(y), 0);
  // flower head facing +z: 8 pink petals around a yellow centre disc, tips at 0.0235 from the head centre
  const headY = L(0.203);
  const petals = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    petals.push(G.sphere(L(0.0095), 0, 0, 0, 0.60, 1.32, 0.50).rotateZ(-a)
      .translate(Math.sin(a) * L(0.011), headY + Math.cos(a) * L(0.011), L(0.004)));
  }
  const core = G.cyl(L(0.0095), L(0.0095), L(0.006), 0, L(0.203), L(0.010), Math.PI / 2, 0, 0, 14);
  return solidProp([[pot, POT], [soil, SOIL], [stem, STEM], [leaf(-0.021, 0.106, -0.5), LEAF], [leaf(0.021, 0.139, 0.5), LEAF],
    ...petals.map((g) => [g, PETAL]), [core, CORE]], 0.25);
}