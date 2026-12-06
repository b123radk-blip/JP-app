// wall-clock: a round wall clock, face toward +z, resting on y = 0, about 0.159 x 0.159 x 0.027 u. Bold red rim, white
// face, 12 black ticks (12/3/6/9 big), a short thick hour hand and a long minute hand from the centre with a red cap.
// opts.h (0-12) and opts.m (0-60) turn the hands; plain state is 10 past 10, the classic clock picture. The back shows
// the same face (it reads from every side) with a winding key below the centre. One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, R = 0.0795, cy = R;                       // rim radius, centre height
  const h = ((opts.h ?? 10) % 12) + (opts.m ?? 10) / 60, mA = (opts.m ?? 10) * 6;
  // body: the red rim (short cylinder, axis along z)
  const body = [[G.cyl(L(R), L(R), L(0.012), 0, L(cy), 0, Math.PI / 2, 0, 0, 40), 0xd9342b]];
  // one side of the face: a white disc proud of the rim, 12 ticks (12/3/6/9 long and thick), the two hands from the
  // centre and a red cap; then the same, mirrored to the back, so it reads as a clock from every side
  const face = () => [
    [G.cyl(L(0.0645), L(0.0645), L(0.004), 0, L(cy), L(0.007), Math.PI / 2, 0, 0, 40), 0xf7f4ec],
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6, big = i % 3 === 0, r = 0.0555, len = big ? 0.016 : 0.010, wd = big ? 0.008 : 0.0055;
      return [G.box(L(wd), L(len), L(0.003), L(Math.sin(a) * r), L(cy + Math.cos(a) * r), L(0.0105), -a), 0x1c1c22];
    }),
    ...[[0.042, 0.015, (h * 30 * Math.PI) / 180], [0.058, 0.015, (mA * Math.PI) / 180]].map(([len, wd, ang]) => {
      const g = G.box(L(wd), L(len + 0.010), L(0.004), 0, L((len - 0.010) / 2), L(0.013));
      g.rotateZ(-ang); g.translate(0, L(cy), 0); return [g, 0x1c1c22];
    }),
    [G.cyl(L(0.0085), L(0.0085), L(0.005), 0, L(cy), L(0.0135), Math.PI / 2, 0, 0, 12), 0xd9342b],
  ];
  // the winding key on the back: a stubby shaft below the centre with a round ring hanging from it
  const key = [
    [G.cyl(L(0.0035), L(0.0035), L(0.008), 0, L(cy - 0.012), L(-0.011), 0, 0, 0, 10), 0x3a3a40],
    [G.torus(L(0.0075), L(0.0022), Math.PI * 2, 0, L(cy - 0.026), L(-0.013), 0), 0x3a3a40],
  ];
  return solidProp([...body, ...face(), ...P.mirror(face(), 'z'), ...key], 0.18);
}