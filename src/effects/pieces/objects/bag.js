// bag: a shoulder bag standing on its base, front to the learner (+z), strap arching over it, resting on y = 0.
// Three draw calls: leather (tan soft body, pale lower front, dark brown flap wrapping the front, top and sides, dark
// buckle tab), strap and stitching (dark webbing, cream topstitching), brass (buckle ring, the two side rings).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const H = L(0.104), D = L(0.068);                             // body: height, depth (the strap tops out at 0.159 u)
  const F = D / 2 + L(0.004);                                   // the flap's centre z, standing off the body's front
  const tan = 0xc98a4b, dark = 0x8b4a24, pale = 0xecc98f, web = 0x5a3016, cream = 0xf8efd8, brass = 0xf0c04a;

  // body: a soft rounded box, a little wider at the base than at the top, with a paler panel over its lower front
  const body = G.slab(S.poly([[-0.106, 0], [0.106, 0], [0.099, 0.104], [-0.099, 0.104]].map(([x, y]) => [L(x), L(y)]), L(0.02)), D, 0.3);
  const panel = G.slab(S.roundRect(L(0.188), L(0.046), L(0.012), 0, L(0.026)), L(0.008), 0.3).translate(0, 0, D / 2);
  // flap: over the front, over the top edge, down the back and round both sides (the sides a little lower)
  const flapF = G.slab(S.roundRect(L(0.206), L(0.056), L(0.018), 0, H - L(0.028)), L(0.012), 0.3).translate(0, 0, F);
  const flapT = G.box(L(0.206), L(0.014), D + L(0.014), 0, H - L(0.005), 0);
  const flapB = G.slab(S.roundRect(L(0.206), L(0.05), L(0.018), 0, H - L(0.025)), L(0.012), 0.3).translate(0, 0, -F);
  const flapSide = (s) => G.slab(S.roundRect(D + L(0.012), L(0.046), L(0.014), 0, H - L(0.023)), L(0.01), 0.3)
    .rotateY(Math.PI / 2).translate(L(s * 0.1), 0, 0);

  // strap: flat webbing run down both sides through a ring each, rising in an arch over the bag
  const strap = G.tube([[-L(0.108), L(0.016)], [-L(0.108), L(0.062)], [-L(0.088), L(0.126)], [0, L(0.152)],
    [L(0.088), L(0.126)], [L(0.108), L(0.062)], [L(0.108), L(0.016)]], L(0.005)).scale(1, 1, 3);
  const rings = [-1, 1].map((s) => G.torus(L(0.015), L(0.004)).rotateY(Math.PI / 2).translate(L(s * 0.108), L(0.05), 0));
  // topstitching: cream dashes along the flap's bottom edge
  const stitch = P.row(9, [-L(0.086), H - L(0.046), F + L(0.005)], [L(0.086), H - L(0.046), F + L(0.005)],
    (x, y, z) => [G.box(L(0.011), L(0.006), L(0.008), x, y, z), cream]);
  // buckle: a dark leather tab down from the flap's edge, held by a brass ring
  const tab = G.box(L(0.03), L(0.05), L(0.008), 0, L(0.036), D / 2 + L(0.006));
  const buckle = G.torus(L(0.016), L(0.005), Math.PI * 2, 0, L(0.046), D / 2 + L(0.012));

  return new THREE.Group().add(
    solidProp([[body, tan], [panel, pale], [flapF, dark], [flapT, dark], [flapB, dark],
      [flapSide(1), dark], [flapSide(-1), dark], [tab, dark]], 0.5, { roughness: 0.85 }),
    solidProp([[strap, web], ...stitch], 0.45, { roughness: 0.8 }),
    solidProp([[buckle, brass], ...rings.map((g) => [g, brass])], 0.4, { roughness: 0.25 })
  );
}