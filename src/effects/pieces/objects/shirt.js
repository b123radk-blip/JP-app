// shirt: a T-shirt laid flat and standing upright, front to the learner (+z), hem resting on y = 0.
// One draw call: blue T body, white stripe across the chest, dark navy cuffs, bottom hem (both faces),
// and a dark half-disc neck notch on the front top edge only.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const BLUE = 0x2f6fd6, WHITE = 0xf7f5ef, NAVY = 0x17356e;
  // flat T outline: torso +-0.085 wide to the shoulders at 0.371, armpits at 0.28,
  // short sleeves out to +-0.1325 angled down (cuff outer edge 0.245..0.30)
  const body = G.slab(S.poly([[-0.085, 0], [0.085, 0], [0.085, 0.28], [0.1325, 0.245], [0.1325, 0.30],
    [0.085, 0.371], [0.045, 0.371], [-0.045, 0.371], [-0.085, 0.371], [-0.1325, 0.30],
    [-0.1325, 0.245], [-0.085, 0.28]].map(([x, y]) => [L(x), L(y)]), L(0.008)), L(0.019), 0.2);
  // details sit proud of the front face, then mirror to the back
  const zf = L(0.011);
  const stripe = G.slab(S.roundRect(L(0.168), L(0.032), L(0.012), 0, L(0.2)), L(0.005), 0.25).translate(0, 0, zf);
  const hem = G.slab(S.roundRect(L(0.168), L(0.028), L(0.009), 0, L(0.021)), L(0.005), 0.25).translate(0, 0, zf);
  const cuff = (s) => G.slab(S.poly([[s * 0.118, 0.2557], [s * 0.1325, 0.245], [s * 0.1325, 0.30],
    [s * 0.118, 0.3217]].map(([x, y]) => [L(x), L(y)]), L(0.004)), L(0.005), 0.25).translate(0, 0, zf);
  const det = [[stripe, WHITE], [hem, NAVY], [cuff(1), NAVY], [cuff(-1), NAVY]];
  // neck: a dark half-disc notch on the front top edge, flat top just above the shoulder line
  const neck = new THREE.Shape();
  neck.moveTo(L(-0.045), L(0.3735)); neck.lineTo(L(0.045), L(0.3735)); neck.lineTo(L(0.045), L(0.371));
  neck.absellipse(0, L(0.371), L(0.045), L(0.042), 0, -Math.PI, true);
  neck.closePath();
  return solidProp([[body, BLUE], ...P.mirror(det, 'z'), [G.slab(neck, L(0.005), 0.2).translate(0, 0, zf), NAVY]]);
}