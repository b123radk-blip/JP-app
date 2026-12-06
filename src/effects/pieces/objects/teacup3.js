// teacup3: a yunomi, the Japanese teacup - a tall handleless cup, straight sides opening a little to the rim, a small
// foot ring narrower than the body, a pale cream glaze over the top third and deep indigo over the lower two thirds,
// and a flat pale-green tea surface 0.15 of the height below the rim; opts.steam 1 adds three thin wavy pale strands
// rising out of the opening (the vessel keeps its shape and size). Real size about 0.043 x 0.052 x 0.043 u, resting on
// y = 0, centred on x and z. Three draw calls: the cup (foot, two glaze bands, the inside), the tea, the steam.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, prof = (pts) => pts.map(([r, y]) => [L(r), L(y)]);
  const H = 0.052, SPLIT = 0.036, RIM = 0.0215, RI = 0.0181, TEA = H - 0.15 * H;   // height, glaze line, rim/inner radius, tea level
  const indigo = 0x274a86, cream = 0xf3e9d2, foot = 0x16233c, green = 0x9dc46b, vapour = 0xeef4f7;
  // 1. the cup: the indigo outside from a closed underside up to the glaze line, then the cream over that line, across
  //    the rim and down the inside wall to the floor (a real hollow, not a lid), on a narrow dark foot ring
  const below = G.lathe(prof([[0, 0.0046], [0.010, 0.0046], [0.0168, 0.0050], [0.0176, 0.0120], [0.0186, 0.0210],
    [0.0196, 0.0290], [0.0203, SPLIT]]), 0, 0, 0, 0, 0, 0, 28);
  const above = G.lathe(prof([[0.0203, SPLIT], [0.0209, 0.0450], [RIM, H], [RI, H], [0.0175, 0.0400], [0.0168, 0.0300],
    [0.0161, 0.0190], [0.0156, 0.0120], [0.0100, 0.0104], [0, 0.0100]]), 0, 0, 0, 0, 0, 0, 28);
  const cup = solidProp([[G.cyl(L(0.0125), L(0.0125), L(0.0062), 0, L(0.0031), 0, 0, 0, 0, 24), foot], [below, indigo], [above, cream]],
    0.32, { roughness: 0.28 });
  cup.name = 'teacup3';
  // 2. the tea: one flat thin disc inside the cup, a little under the wall, low down in the vessel (never domed)
  const tea = solidProp([[G.cyl(L(0.0172), L(0.0172), L(0.0008), 0, L(TEA), 0, 0, 0, 0, 28), green]], 0.5, { roughness: 0.2 });
  tea.name = 'tea';
  // 3. the steam: three thin strands leaving the opening at even angles, each a long S that swings wider as it rises
  const strand = (a, top, w, ph) => { const pts = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6, s = Math.sin(t * Math.PI * 2.4 + ph) * w * (0.3 + 0.7 * t);
      pts.push([L(0.0072 * Math.cos(a) + s * Math.cos(a + Math.PI / 2)), L(0.0530 + (top - 0.0530) * t), L(0.0072 * Math.sin(a) + s * Math.sin(a + Math.PI / 2))]); }
    return G.tube(pts, L(0.0012), false, 30); };
  const steam = new THREE.Group(); steam.name = 'steam';
  if (opts.steam) steam.add(solidProp([[strand(Math.PI / 2, 0.0760, 0.0046, 0), vapour], [strand(Math.PI / 2 + 2.09, 0.0712, 0.0044, 2.4), vapour],
    [strand(Math.PI / 2 + 4.19, 0.0738, 0.0045, 4.3), vapour]], 0.7, { roughness: 0.15 }));
  return new THREE.Group().add(cup, tea, steam);
}