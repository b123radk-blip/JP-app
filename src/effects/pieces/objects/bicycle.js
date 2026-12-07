// bicycle: seen from the side, front toward +x, resting on y = 0, side to the learner at +z. One draw call (a single
// merged solidProp). Parts: two thin black torus tyres (r 0.159 + 0.0135 = 0.65 of the height across) with grey hubs,
// 8 light-grey spokes each and grey axles; a red diamond frame of thin tubes (chain stay, seat stay, seat tube, down
// tube, top tube, fork, stem) joining the two hubs, the seat cluster and the head; a grey seat post with a black
// saddle on top of the back of the frame; a red handlebar arcing across z with two black grips curving back; a dark
// chainring at the bottom bracket and two cranks with black pedals (near one up-forward, far one down-back).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const RED = 0xd0362c, BLACK = 0x202024, GREY = 0xa9aeb6, SPOKE = 0xc8ccd2, DARK = 0x3a3a40;
  const parts = [];
  // wheels: tyre centres at x +-0.27, y 0.172 (touching y = 0); hub, axle and 8 spokes each
  for (const cx of [0.27, -0.27]) {
    parts.push([G.torus(L(0.1588), L(0.0135), Math.PI * 2, L(cx), L(0.1723), 0), BLACK]);
    parts.push([G.cyl(L(0.028), L(0.028), L(0.05), L(cx), L(0.1723), 0, Math.PI / 2, 0, 0, 14), GREY]);
    parts.push([G.cyl(L(0.008), L(0.008), L(0.09), L(cx), L(0.1723), 0, Math.PI / 2, 0, 0, 8), DARK]);
    for (let i = 0; i < 8; i++) {
      const th = (i * Math.PI) / 4;
      parts.push([G.cyl(L(0.0035), L(0.0035), L(0.126), 0, 0, 0, 0, 0, th, 5)
        .translate(L(cx) + Math.sin(th) * L(0.092), L(0.1723) + Math.cos(th) * L(0.092), 0), SPOKE]);
    }
  }
  // frame: key points R rear hub, BB bottom bracket, ST seat cluster, HTb head bottom, HTt head top, F front hub
  const R = [-0.27, 0.172], F = [0.27, 0.172], BB = [0.02, 0.155], ST = [-0.115, 0.40], HTb = [0.235, 0.295], HTt = [0.225, 0.375];
  const tube = (pts, r = 0.011, c = RED) => parts.push([G.poly(pts.map(([x, y]) => [L(x), L(y)]), L(r)), c]);
  tube([R, BB]); tube([ST, R]); tube([BB, ST]); tube([BB, HTb]); tube([ST, HTt]); tube([HTt, F]);   // the diamond + fork
  tube([ST, [-0.128, 0.485]], 0.009, GREY);                                                        // seat post
  tube([HTt, [0.2, 0.458]], 0.009);                                                                // stem up to the bar
  // saddle: a black flattened sphere on the post top
  parts.push([G.sphere(L(0.05), L(-0.135), L(0.505), 0, 1.35, 0.38, 0.75), BLACK]);
  // handlebar: a red tube arcing across z, ends swept back; two black grips pointing back along x
  parts.push([G.tube([[0.18, 0.455, -0.115], [0.192, 0.462, -0.06], [0.203, 0.46, 0], [0.192, 0.462, 0.06], [0.18, 0.455, 0.115]]
    .map(([x, y, z]) => [L(x), L(y), L(z)]), L(0.01))]);
  for (const s of [1, -1]) parts.push([G.cyl(L(0.014), L(0.014), L(0.055), L(0.163), L(0.452), L(s * 0.118), 0, 0, Math.PI / 2, 10), BLACK]);
  // drivetrain: chainring disc at the bottom bracket, two cranks, two black pedals
  parts.push([G.cyl(L(0.05), L(0.05), L(0.008), L(BB[0]), L(BB[1]), L(0.078), Math.PI / 2, 0, 0, 14), DARK]);
  tube([BB, [0.095, 0.21]], 0.009, DARK); tube([BB, [-0.055, 0.10]], 0.009, DARK);
  parts.push([G.box(L(0.05), L(0.014), L(0.03), L(0.095), L(0.218), L(0.112)), BLACK]);
  parts.push([G.box(L(0.05), L(0.014), L(0.03), L(-0.055), L(0.092), L(-0.112)), BLACK]);
  return solidProp(parts);
}