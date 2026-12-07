// straw-hat: a wide straw sun hat at the size the task names (0.37u across, 0.148u tall), seen from the side with the
// crown up: a flat disc of pale straw 0.37u across and 0.02u thick as the brim lying in the x-z plane, a round straw
// crown 0.20u across rising 0.13u out of its middle and easing in to a rounded top, a dark brown cloth band 0.03u tall
// round the crown's base standing out of it, and four coiled straw lines round the brim's top (the weave).
// Origin at the bottom middle: the brim's flat underside rests on y = 0, centred on x and z.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, straw = 0xf2d98f, strawDeep = 0xd9ae51, weave = 0xb5822f, brown = 0x4b2f1b;
  // 1. the brim: a flat disc of the full width, its edge rounded, its top face 0.02u up
  const brim = G.lathe([[0.0005, 0], [0.170, 0], [0.185, 0.006], [0.185, 0.014], [0.170, 0.020], [0.0005, 0.020]]
    .map(([r, y]) => [L(r), L(y)]), 0, 0, 0, 0, 0, 0, 30);
  // 2. the crown: a round wall 0.100u round (0.20u across) rising from inside the brim, easing in towards the top and
  //    rounding over to a flat top at 0.148u, closed underneath so nothing shows through from below
  const crown = G.lathe([[0.0005, 0.018], [0.0985, 0.018], [0.1000, 0.055], [0.0990, 0.100], [0.0940, 0.132],
    [0.0820, 0.143], [0.0480, 0.148], [0.0005, 0.148]].map(([r, y]) => [L(r), L(y)]), 0, 0, 0, 0, 0, 0, 30);
  // 3. the band: dark brown cloth 0.03u tall round the crown's base, standing 0.0045u out of it
  const band = G.cyl(L(0.1045), L(0.1045), L(0.030), 0, L(0.035), 0, 0, 0, 0, 30);
  // 4. the weave: four coils of deeper straw lying flat on the brim's top (the torus turns about z, so it is turned
  //    about x first), half sunk in the brim so each stands 0.003u out of it
  const coils = [0.118, 0.136, 0.154, 0.172].map((R) =>
    [G.torus(L(R), L(0.0032), Math.PI * 2).rotateX(Math.PI / 2).translate(0, L(0.020), 0), weave]);
  const hat = solidProp([[brim, strawDeep], [crown, straw], [band, brown], ...coils], 0.3, { roughness: 0.85 });
  hat.name = 'straw-hat';
  return hat;
}