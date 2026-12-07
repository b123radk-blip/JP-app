// watering-can-lo: object task 152 (garden watering can from the side, spout toward +x)
// Real 0.45 x 0.3 x 0.18 m = 0.239u long, 0.159u tall, 0.095u deep. Green tank (back half), thin spout at 40 deg,
// grey rose disc on its tip, green arch handle over the tank top.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const GREEN = 0x3c9a4a, GREY = 0x9a9a9a;
  // tank: upright cylinder, 0.55 of the length across (x), 0.8 of the height tall, in the back (-x) half
  const tankR = 0.0655 * u, tankH = 0.8 * 0.159 * u, tankX = -0.0815 * u;
  const tank = G.cyl(tankR, tankR, tankH, tankX, tankH / 2, 0, 0, 0, 0, 20);
  tank.scale(1, 1, 0.72);   // depth 0.095u, not as wide as it is long
  const band = G.cyl(tankR + 0.002 * u, tankR + 0.002 * u, 0.012 * u, tankX, 0.03 * u, 0, 0, 0, 0, 20);
  band.scale(1, 1, 0.72);   // a darker green band near the base: a third colour that reads from every side
  // spout: green cone tapering from the tank's lower front at 40 deg up to 0.95 of the height (a picture-book spout is a
  // cone fatter at the tank, not a cut pipe), 0.04 of the length thick at the tank end
  const x0 = tankX + 0.06 * u, y0 = 0.042 * u, tipX = x0 + 0.130 * u, tipY = 0.95 * 0.159 * u;
  const az = -50 * Math.PI / 180, dx = Math.cos(40 * Math.PI / 180), dy = Math.sin(40 * Math.PI / 180);
  const sLen = 0.170 * u;
  const spout = G.cyl(0.0062 * u, 0.0040 * u, sLen, x0 + dx * sLen / 2, y0 + dy * sLen / 2, 0, 0, 0, az, 12);
  // rose: one grey trumpet (lathe) flaring from the spout tip to a flat face, closed flush at the mouth so it never
  // reads as a cap floating off the cone
  const rp = (r, h) => [r * u, h * u];
  const rose = G.lathe([rp(0.0040, 0), rp(0.0055, 0.005), rp(0.013, 0.014), rp(0.0165, 0.018), rp(0.0165, 0.022), rp(0, 0.022)],
    tipX - dx * 0.003 * u, tipY - dy * 0.003 * u, 0, 0, 0, az, 20);
  // handle: green arch over the tank's top, front edge to back edge, 0.2 of the height above the tank
  const hy = tankH, hx0 = tankX - tankR + 0.004 * u, hx1 = tankX + tankR - 0.004 * u, top = hy + 0.2 * 0.159 * u;
  const handle = G.tube([[hx0, hy - 0.004 * u, 0], [hx0 + 0.014 * u, top - 0.014 * u, 0], [tankX, top - 0.005 * u, 0], [hx1 - 0.014 * u, top - 0.014 * u, 0], [hx1, hy - 0.004 * u, 0]], 0.006 * u);
  return solidProp([[tank, GREEN], [band, 0x256e33], [spout, GREEN], [rose, GREY], [handle, GREEN]]);
}