// iron-weight: heavy iron kettlebell, dark round bell with a thick light-steel handle arching over the top.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P, decal } from '../object-parts.js';

export default function build(u, opts = {}) {
  const W = 0.159 * u, H = 0.17 * u;             // task size
  const bellR = 0.45 * W, bellH = 0.55 * H;       // 0.9 of width, 0.55 of height below the handle
  const bell = G.lathe([[0, 0], [0.7 * bellR, 0], [0.97 * bellR, 0.014 * u], [bellR, 0.035 * u], [0.93 * bellR, 0.062 * u], [0.62 * bellR, 0.085 * u], [0.38 * bellR, bellH], [0, bellH]], 0, 0.012 * u, 0, 0, 0, 0, 24);
  const base = G.cyl(0.42 * W, 0.42 * W, 0.014 * u, 0, 0.007 * u, 0, 0, 0, 0, 24); // 0.84 of bell width, proud ring at the bottom
  const hx = 0.3 * W, topY = H - 0.012 * u;       // handle feet inset into the bell, tube top just under H
  const handle = G.tube([[-hx, 0.07 * u], [-hx, 0.125 * u], [-0.6 * hx, topY], [0, topY + 0.004 * u], [0.6 * hx, topY], [hx, 0.125 * u], [hx, 0.07 * u]], 0.0125 * u, false, 48);
  return solidProp([[bell, 0x4c545e], [base, 0x050506], [handle, 0xc2ccd6]], 0.35, { roughness: 0.45, metalness: 0.55 });
}
