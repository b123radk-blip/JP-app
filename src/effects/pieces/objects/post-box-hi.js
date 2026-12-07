// post-box-hi: round red Japanese street post box on a pavement base, slot side facing +z (task 157-object-post-box-hi.md)
// real 0.4 x 1.3 x 0.4 m = 0.212u x 0.689u x 0.212u; base grey disc, red body to 0.85 h, dark red ring, red dome cap,
// black slot with a red ledge on the front. One solidProp: 1 draw call.
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u) {
  const W = 0.212 * u, H = 0.689 * u;                       // width, height
  const red = 0xd22a2a, dark = 0x8a1818, black = 0x151515, grey = 0x3a3a3a;
  const baseR = 0.475 * W, baseH = 0.05 * H;                // 0.95 across, 0.05 of the height thick
  const bodyR = 0.45 * W, bodyY = baseH + 0.85 * H;         // 0.9 across, body top at 0.85 of the height
  const slotY = 0.72 * H, slotW = 0.5 * W, slotH = 0.04 * H;
  // slot: box back inside the body so the curved edges never gap (body surface at the slot's edge: sqrt(r^2-(w/2)^2))
  const edge = Math.sqrt(bodyR * bodyR - (slotW / 2) * (slotW / 2)) - 0.003 * u;
  const slotD = 0.03 * u, slotZ = edge + slotD / 2;
  // ledge: small red slab above the slot, deep enough that its outer corners stay inside the body
  const ledW = 0.62 * W, ledH = 0.018 * u, ledEdge = Math.sqrt(bodyR * bodyR - (ledW / 2) * (ledW / 2)) - 0.003 * u;
  const ledD = 0.034 * u, ledY = slotY + slotH / 2 + ledH / 2;
  const domeR = 0.5 * W, domeH = 0.1 * H, ringR = domeR + 0.002 * u, ringH = 0.024 * H;
  return solidProp([
    [G.cyl(baseR, baseR, baseH, 0, baseH / 2, 0, 0, 0, 0, 28), grey],
    [G.cyl(bodyR, bodyR, 0.85 * H, 0, baseH + 0.425 * H, 0, 0, 0, 0, 28), red],
    [G.cyl(ringR, ringR, ringH, 0, bodyY, 0, 0, 0, 0, 28), dark],          // the ring where the dome meets the body
    [G.dome(domeR, domeH, 0, bodyY, 0), red],                              // dome cap
    [G.box(slotW, slotH, slotD, 0, slotY, slotZ), black],                  // the slot
    [G.box(ledW, ledH, ledD, 0, ledY, ledEdge + ledD / 2), red],           // the ledge over it
  ]);
}