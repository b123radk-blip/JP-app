// watering-can-gl: task 175. Tank (green cylinder, z-squashed to the 0.095u depth), thin spout at 40 deg
// from the tank's lower front to 0.95 of the height, grey rose disc on the tip, arch handle over the tank.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

const GREEN = 0x3c9a4a, GREY = 0x9a9a9a;
export default function build(u, opts = {}) {
  const L = 0.239 * u, H = 0.159 * u, D = 0.095 * u;
  const tankR = 0.50 * L / 2, tankH = 0.8 * H, tankX = -L * 0.27;
  const tank = G.cyl(tankR, tankR, tankH, tankX, tankH / 2, 0, 0, 0, 0, 24).scale(1, 1, D / (2 * tankR));
  const tipY = 0.90 * H, a = 40 * Math.PI / 180;
  // Start just inside the front face at ground level: the line then crosses the front face at
  // y ~0.07H, inside the dark base band, so the spout reads as rising from the bottom, not the side.
  const sx = tankX + tankR - 0.012 * u, sy = 0.03 * H;
  const tx = sx + (tipY - sy) / Math.tan(a), ty = tipY;
  const spout = G.poly([[sx, sy, 0], [tx, ty, 0]], 0.021 * L);
  const rose = G.cyl(0.06 * L, 0.06 * L, 0.09 * L, tx - Math.cos(a) * 0.02 * L, ty - Math.sin(a) * 0.02 * L, 0, 0, 0, -Math.PI / 2 + a, 20);
  const collar = G.cyl(0.035 * L, 0.035 * L, 0.07 * L, tx - Math.cos(a) * 0.05 * L, ty - Math.sin(a) * 0.05 * L, 0, 0, 0, -Math.PI / 2 + a, 16);
  const handle = G.torus(0.9 * tankR, 0.022 * L, Math.PI).scale(1.12, (0.2 * H) / (0.9 * tankR), 1).translate(tankX, tankH, 0);
  const band = G.cyl(tankR * 1.04, tankR * 1.04, 0.18 * tankH, tankX, 0.09 * tankH, 0, 0, 0, 0, 24).scale(1, 1, D / (2 * tankR) * 1.04);
  return solidProp([[tank, GREEN], [spout, GREEN], [handle, GREEN], [rose, GREY], [collar, GREY], [band, 0x1f6b2e]], 0.35, { roughness: 0.45 });
}
