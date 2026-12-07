// watering-can-hi: a garden watering can at its real size (about 0.29 x 0.16 x 0.095 u), seen from the side, spout
// toward +x: a green upright tank in the back (-x) half, a thin darker-green spout rising out of the tank's lower
// front at 40 degrees to a grey rose at its tip, and a darker-green arch handle over the tank's top. One mesh.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, D = Math.PI / 180;
  const green = 0x3c9a4a, deep = 0x2c6e33, grey = 0x9a9a9a;
  // the tank: an upright green cylinder, 0.131 wide (0.55 of the length) and 0.127 tall (0.8 of the height),
  // flattened in z to the object's 0.095 depth, standing in the back half
  const tx = -0.056, tr = 0.0657, th = 0.1272;
  const tank = G.cyl(L(tr), L(tr), L(th), L(tx), L(th / 2), 0, 0, 0, 0, 20).scale(1, 1, 0.723);
  // the spout: a thin rod (0.04 of the length across) rising from the tank's lower front at 40 degrees up toward
  // +x, its tip at 0.95 of the height
  const sx = 0.006, sy = 0.026, ex = sx + (0.151 - sy) / Math.tan(40 * D);
  const spout = G.tube([[L(sx), L(sy)], [L(ex), L(0.151)]], L(0.0048), false, 12);
  // the rose: a grey disc (0.12 of the length across) on the spout's tip, facing up-forward and a little toward
  // the viewer so its face shows at the card view (edge-on it would be a sliver)
  const rose = G.cyl(L(0.01434), L(0.01434), L(0.006), 0, 0, 0, 0, 0, -50 * D, 20).rotateY(-45 * D).translate(L(ex), L(0.151), 0);
  // the handle: an arch from the tank's front edge to its back edge, 0.2 of the height above the tank, its ends
  // sunk into the tank top so no open tube shows
  const arch = [];
  for (let i = 0; i <= 9; i++) { const a = (-25 + i * 25.556) * D; arch.push([L(tx + tr * Math.cos(a)), L(th + 0.026 * Math.sin(a))]); }
  const handle = G.tube(arch, L(0.006), false, 36);
  const can = solidProp([[tank, green], [spout, deep], [rose, grey], [handle, deep]], 0.3, { roughness: 0.5 });
  can.name = 'watering-can-hi';
  return can;
}