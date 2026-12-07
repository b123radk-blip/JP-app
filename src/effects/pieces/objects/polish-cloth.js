// polish-cloth: a soft cleaning cloth folded into a round pad at its real size (0.069 x 0.026 x 0.026 u), length along x,
// front toward +z: a pale-yellow cushion (squashed sphere) 0.063 across sitting high, a darker underside ellipsoid peeking
// out below it, four flat cloth tongues drooping down over the pad's four sides (their tips the lowest points, on y = 0),
// one raised fold crease running left-right across the top, and two soft wrinkles on the top.
// Origin at the bottom middle: the drooping tips rest on y = 0, centred on x and z.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, cloth = 0xf0d878, under = 0xc9a13f, crease = 0xd9b44e, wrinkle = 0xe5c660;   // light yellow pad,
  // a shade darker underneath, the crease and wrinkles between (cloth: no shine)
  // 1. the pad: a soft cushion, 0.063 across, 0.020 thick, bottom at y 0.007, top at 0.027
  const pad = G.sphere(L(0.0315), 0, L(0.0170), 0, 1, 0.32, 1);
  // 2. the underside: a darker, slightly smaller ellipsoid whose bottom (y 0.004) stands 0.003 below the pad's
  const foot = G.sphere(L(0.0295), 0, L(0.0155), 0, 1, 0.39, 1);
  // 3. the drooping corners: flat tongues of cloth that narrow towards their tips (a vertex taper, so no straight box
  //    edges show from the side). The two on the sides are drawn in x-y (the droop over the edge) and 0.026 wide in z
  //    at the pad, half that at the tip (y 0.003, past the edge at x 0.0345); their tops hide inside the pad
  const taper = (g, k, a, b, s0, s1) => {   // squeeze one axis' width from s0 at axis k = a to s1 at axis k = b
    const p = g.attributes.position, o = k === 'x' ? 0 : 1, w = k === 'x' ? 2 : 0;
    for (let i = 0; i < p.count; i++) { const t = Math.min(1, Math.max(0, (p.array[i * 3 + o] - a) / (b - a))); p.array[i * 3 + w] *= s0 + (s1 - s0) * t; }
    p.needsUpdate = true; return g;
  };
  const sideT = S.poly([[0.014, 0.023], [0.030, 0.019], [0.0345, 0.009], [0.0325, 0.0025], [0.0290, 0.009],
    [0.0250, 0.014], [0.016, 0.017]].map(([x, y]) => [L(x), L(y)]), L(0.003));
  const side = taper(G.slab(sideT, L(0.022), 0.25), 'x', L(0.016), L(0.0345), 1, 0.4);
  // the two on the front and back are flaps in x-y (seen from the card view), 0.010 thick in z, standing at z +-0.027,
  // narrowing to a soft point at their wavy tip on y 0.0015
  const frontT = S.poly([[-0.011, 0.020], [0.011, 0.020], [0.010, 0.009], [0.004, 0.0035], [-0.002, 0.0015],
    [-0.009, 0.006]].map(([x, y]) => [L(x), L(y)]), L(0.003));
  const front = taper(G.slab(frontT, L(0.010), 0.3), 'y', L(0.020), L(0.0015), 1, 0.55).translate(0, 0, L(0.027));
  // 4. the fold crease: one raised, slightly wavy ridge across the top, left to right at z 0, standing 0.0025 out
  const cre = G.tube([[-0.025, 0.0238, 0.0005], [-0.015, 0.0262, -0.001], [-0.004, 0.0274, 0.0008],
    [0.008, 0.0268, -0.0008], [0.018, 0.0252, 0.001], [0.026, 0.0228, 0]].map(([x, y, z]) => [L(x), L(y), L(z)]), L(0.0028));
  // 5. two soft wrinkles on the top, one either side of the crease, standing 0.002 out
  const wrA = G.tube([[-0.018, 0.0248, 0.012], [-0.006, 0.0269, 0.009], [0.007, 0.0266, 0.011],
    [0.017, 0.0244, 0.015]].map(([x, y, z]) => [L(x), L(y), L(z)]), L(0.0016));
  const clothProp = solidProp([[pad, cloth], [foot, under], [cre, crease],
    ...P.mirror([[side, cloth]], 'x'), ...P.mirror([[front, cloth], [wrA, wrinkle]], 'z')], 0.25, { roughness: 0.9 });
  clothProp.name = 'polish-cloth';
  return clothProp;
}