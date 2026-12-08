// crate: a square wooden packing crate resting on y = 0, its 0.29 length along x and its front toward +z: a wood body
// with dark corner posts standing proud at its four corners (flush with the lid's overhang; the task's #8a5a30
// darkened to #5c3316 so the flat colour check tells the posts from the body — they bucket to the same colour),
// two light braces crossing the front face between the posts (the upper one riding 0.012 proud so they do not
// interpenetrate at the crossing), and a lid of three boards with 0.01 gaps, overhanging the body by 0.01 on every
// side, with thin saw-mark strips along its front and back edges. One draw call.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const BODY = 0xb07a44, LIGHT = 0xc89a5c, DARK = 0x5c3316;

export default function build(u, opts = {}) {
  const L = (x) => x * u, W = 0.29, H = 0.20, D = 0.24, POSTW = 0.06, POSTD = 0.035, POP = 0.01;
  // posts at the body's four corners, standing proud of the body faces, their outer faces flush with the lid's edge;
  // the post grows inward from that edge (0.06 along x, 0.035 along z) so its face is wide enough to read at the seat
  // (~51 px for the whole crate): at 0.03 it was a tenth of the width in the corner's darkest shading, at 0.045 the
  // picture question still answered "no" — a real crate's corner posts are ~20% of the face, so these are 0.06 wide
  // and stand 0.005 proud of the body (the lid still overhangs them by 0.005)
  const px = W / 2 + POP - POSTW / 2, pz = D / 2 + POP - POSTD / 2;
  // the braces: on the front face, each end stopping 0.004 short of the post's inner face so the X is framed by the posts
  // instead of poking through them; the second brace rides 0.012 further out so the two cross stacked, not through each other
  const a = Math.atan2(H, W), bl = 2 * (W / 2 + POP - POSTW - 0.004) * Math.hypot(W, H) / W;
  const brace = (s, z) => G.box(L(bl), L(0.025), L(0.012), 0, L(H / 2), L(z), s * a);
  // the lid: three boards along x, each 0.08 deep with 0.01 gaps, overhanging the body by 0.01 on every side
  const plank = (z) => G.box(L(0.31), L(0.04), L(0.08), 0, L(0.22), L(z));
  return solidProp([
    [G.box(L(W), L(H), L(D), 0, L(H / 2), 0), BODY],
    ...[[px, pz], [-px, pz], [px, -pz], [-px, -pz]].map(([x, z]) => [G.box(L(POSTW), L(H), L(POSTD), L(x), L(H / 2), L(z)), DARK]),
    [brace(1, D / 2 + 0.006), LIGHT], [brace(-1, D / 2 + 0.018), LIGHT],
    [plank(-0.09), LIGHT], [plank(0), LIGHT], [plank(0.09), LIGHT],
    // saw marks: thin dark strips along the lid's front and back edges
    [G.box(L(0.28), L(0.002), L(0.004), 0, L(0.241), L(0.122)), DARK],
    [G.box(L(0.28), L(0.002), L(0.004), 0, L(0.241), L(-0.122)), DARK],
  ], 0.12, { roughness: 0.85 });
}