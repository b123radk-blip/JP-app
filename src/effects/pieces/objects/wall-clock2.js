// wall-clock2: a round wall clock, face toward +z, showing ten past ten (task 105). Real 0.3 x 0.3 x 0.05 m = 0.159u
// across, resting on y = 0, centred on x. One draw call: red case (a deep dish, -0.009..0.009 in z), red rim torus at
// the case's front edge, white face disc, 12 black tick marks (12/3/6/9 twice as long), a thick hour bar pointing at 10
// and a thin minute bar pointing at 2, a small flat red centre cap. The case is deep enough that the side silhouette is
// a clean strip with only a slight hand bump (r1: the cap protruded 0.018u and read as a knob poking through the back).
// opts.h (0-12) and opts.m (0-60) turn the hands; default 10:10.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const RED = 0xd92b2b, WHITE = 0xf7f5f0, BLACK = 0x17181c;

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const h = opts.h ?? 10, m = opts.m ?? 10;
  const CY = L(0.0795), R = L(0.0795);                       // centre height, outer radius
  const aH = -(((h % 12) + m / 60) / 12) * Math.PI * 2;      // clockwise from 12
  const aM = -(m / 60) * Math.PI * 2;
  // case (a deep red dish, the back is plain red), rim (red torus at the case's front edge), face (white disc, front only)
  const case_ = G.cyl(R * 0.95, R * 0.95, L(0.018), 0, CY, 0, Math.PI / 2, 0, 0, 24);
  const rim = G.torus(R * 0.9, L(0.008), Math.PI * 2, 0, CY, L(0.007));
  const face = G.cyl(R * 0.86, R * 0.86, L(0.0015), 0, CY, L(0.00975), Math.PI / 2, 0, 0, 24);
  // 12 ticks: i = 0 at 12 o'clock, quarter hours twice as long; outer end near the face edge
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const long = i % 3 === 0, len = L(long ? 0.021 : 0.010), rMid = R * (long ? 0.71 : 0.75);
    const g = G.box(L(0.0075), len, L(0.0018)).translate(0, rMid, L(0.0112)).rotateZ((i / 12) * Math.PI * 2);
    ticks.push(g.translate(0, CY, 0));
  }
  // hands: plain bars from the centre, slightly past it, standing just out of the face; the flat cap barely past them
  const bar = (w, len, z, th, a) => G.box(w, len + L(0.007), L(th)).translate(0, len / 2 - L(0.003), z).rotateZ(a).translate(0, CY, 0);
  const hour = bar(L(0.010), R * 0.5, L(0.0133), 0.0025, aH), minute = bar(L(0.0065), R * 0.85, L(0.0155), 0.002, aM);
  const cap = G.sphere(L(0.007), 0, CY, L(0.0155), 1, 1, 0.35);
  return solidProp([[case_, RED], [rim, RED], [face, WHITE], ...ticks.map((g) => [g, BLACK]),
    [hour, BLACK], [minute, BLACK], [cap, RED]], 0.42, { roughness: 0.4 });
}