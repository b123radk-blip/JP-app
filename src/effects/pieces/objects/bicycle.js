// bicycle: seen from the side, front toward +x, resting on y = 0, side to the learner at +z. One draw call (a single
// merged solidProp). Parts: two thin black torus tyres (r 0.159 + 0.0135 = 0.65 of the height across) with grey hubs,
// 8 light-grey spokes each and grey axles; a red diamond frame of thin tubes (chain stay, seat stay, seat tube, down
// tube, top tube, fork, stem) joining the two hubs, the seat cluster and the head; a grey seat post with a black
// saddle on top of the back of the frame; a red handlebar arcing across z with two black grips curving back; a silver
// chainring at the bottom bracket with a light chain to the rear cog, and two dark cranks (near one forward-down, far
// one back-up) each reaching out to its own black pedal.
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
  tube([HTt, [0.2, 0.456]], 0.011);                                                                // stem up to the bar
  // saddle: a black flattened sphere on the post top
  parts.push([G.sphere(L(0.05), L(-0.135), L(0.505), 0, 1.35, 0.38, 0.75), BLACK]);
  // handlebar: the frame's OWN red tube arcing across z with its ends swept back (a real bar is one piece with the bike,
  // so it must not be a pale piece floating over a wheel), a thicker stem meeting its middle, and a thick black grip on
  // each end reaching back along the bar so no grip floats beside it
  parts.push([G.tube([[0.168, 0.452, -0.118], [0.186, 0.462, -0.062], [0.2, 0.464, 0], [0.186, 0.462, 0.062], [0.168, 0.452, 0.118]]
    .map(([x, y, z]) => [L(x), L(y), L(z)]), L(0.013), false, 24), RED]);
  for (const s of [1, -1]) parts.push([G.capsule(L(0.014), L(0.05), L(0.152), L(0.452), L(s * 0.112), Math.PI / 2), BLACK]);
  // drivetrain, drawn the way a picture book does it: a silver chainring on the near side, a light chain running back to
  // a small cog on the rear hub, then one dark crank arm on each side reaching out (in z) to its own black pedal, so no
  // pedal is ever a floating rectangle: near one forward and low, far one back and high
  const CZ = 0.085;
  const rod = (p, q, z, r, c, seg = 8) => {                                    // a straight bar from [x, y] to [q x, q y]
    const dx = q[0] - p[0], dy = q[1] - p[1];
    parts.push([G.cyl(L(r), L(r), L(Math.hypot(dx, dy)), L((p[0] + q[0]) / 2), L((p[1] + q[1]) / 2), z,
      0, 0, Math.atan2(-dx, dy), seg), c]);
  };
  parts.push([G.cyl(L(0.013), L(0.013), L(0.25), L(BB[0]), L(BB[1]), 0, Math.PI / 2, 0, 0, 10), GREY]);        // the axle
  parts.push([G.cyl(L(0.042), L(0.042), L(0.01), L(BB[0]), L(BB[1]), L(CZ), Math.PI / 2, 0, 0, 16), SPOKE]);   // chainring
  parts.push([G.cyl(L(0.026), L(0.026), L(0.008), L(R[0]), L(R[1]), L(CZ), Math.PI / 2, 0, 0, 12), SPOKE]);    // rear cog
  rod([BB[0], BB[1] + 0.042], [R[0], R[1] + 0.026], L(CZ), 0.005, SPOKE, 6);   // the chain: top and bottom run
  rod([BB[0] - 0.01, BB[1] - 0.041], [R[0], R[1] - 0.026], L(CZ), 0.005, SPOKE, 6);
  rod(BB, [0.02, 0.068], L(0.105), 0.011, SPOKE);                             // the two crank arms, one down, one up
  rod(BB, [0.02, 0.242], L(-0.105), 0.011, SPOKE);
  parts.push([G.box(L(0.06), L(0.016), L(0.03), L(0.024), L(0.06), L(0.13)), BLACK]);
  parts.push([G.box(L(0.06), L(0.016), L(0.03), L(0.024), L(0.25), L(-0.13)), BLACK]);
  return solidProp(parts);
}