// bag: a school-satchel shoulder bag standing on its base, front to the learner (+z), resting on y = 0. Three draw
// calls: leather (tan soft body, pale lower front pocket, dark brown flap over the front, top and back, dark buckle
// tab), webbing and stitching (near-black strap, two front straps, cream topstitching), brass (buckle frames, the
// strap's adjuster and corner clip). The strap is a slack hanging band, not a handle: clipped to the top-right
// corner, arched over and draping down the left side with its free end by the base.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const H = L(0.098), D = L(0.068);                             // body: height, depth (the strap tops out at 0.152 u)
  const F = D / 2 + L(0.004);                                   // the flap's centre z, standing off the body's front
  const tan = 0xc98a4b, dark = 0x8b4a24, pale = 0xecc98f, web = 0x2b2622, cream = 0xf8efd8, brass = 0xf0c04a;

  // body: a soft rounded box, a little wider at the base than at the top, with a paler pocket over its lower front
  const body = G.slab(S.poly([[-0.106, 0], [0.106, 0], [0.099, 0.098], [-0.099, 0.098]].map(([x, y]) => [L(x), L(y)]), L(0.02)), D, 0.3);
  const pocket = G.slab(S.roundRect(L(0.188), L(0.042), L(0.012), 0, L(0.024)), L(0.008), 0.3).translate(0, 0, D / 2);
  // flap: over the front, over the top edge and down the back (the sides stay tan, so the strap band reads on them)
  const flapF = G.slab(S.roundRect(L(0.206), L(0.054), L(0.012), 0, H - L(0.027)), L(0.012), 0.3).translate(0, 0, F);
  const flapT = G.box(L(0.206), L(0.014), D + L(0.014), 0, H - L(0.005), 0);
  const flapB = G.slab(S.roundRect(L(0.206), L(0.05), L(0.012), 0, H - L(0.025)), L(0.012), 0.3).translate(0, 0, -F);

  // strap: one wide flat band (0.022 u, pushed out 0.028 in z) — clipped to the body's top-right corner, rising in a
  // slack asymmetric arch and draping down the left side, its free end resting by the base: a hanging strap, never
  // a taut handle
  const sp = new THREE.Shape();
  sp.moveTo(-L(0.128), L(0.011));
  sp.lineTo(-L(0.123), L(0.055));
  sp.lineTo(-L(0.119), L(0.075));
  sp.bezierCurveTo(-L(0.116), L(0.135), -L(0.06), L(0.154), 0, L(0.152));
  sp.bezierCurveTo(L(0.062), L(0.15), L(0.113), L(0.13), L(0.113), L(0.097));
  sp.lineTo(L(0.091), L(0.093));
  sp.bezierCurveTo(L(0.092), L(0.115), L(0.055), L(0.128), 0, L(0.13));
  sp.bezierCurveTo(-L(0.045), L(0.132), -L(0.098), L(0.118), -L(0.098), L(0.075));
  sp.lineTo(-L(0.101), L(0.05));
  sp.lineTo(-L(0.106), L(0.015));
  sp.closePath();
  const strap = G.slab(sp, L(0.028), 0.15);
  // two webbing straps down the front over the flap (the school-satchel tell), each closed by a small brass frame
  const vz = L(0.047);
  const vstraps = [-1, 1].map((s) => [G.box(L(0.028), L(0.088), L(0.006), L(s * 0.062), L(0.056), vz), web]);
  const vframes = [-1, 1].flatMap((s) => [
    [G.box(L(0.03), L(0.005), L(0.008), L(s * 0.062), L(0.038), vz + L(0.004)), brass],
    [G.box(L(0.03), L(0.005), L(0.008), L(s * 0.062), L(0.018), vz + L(0.004)), brass],
    [G.box(L(0.005), L(0.026), L(0.008), L(s * 0.062 - 0.0125), L(0.028), vz + L(0.004)), brass],
    [G.box(L(0.005), L(0.026), L(0.008), L(s * 0.062 + 0.0125), L(0.028), vz + L(0.004)), brass]
  ]);
  // topstitching: cream dashes along the flap's bottom edge
  const stitch = P.row(9, [-L(0.086), H - L(0.044), F + L(0.005)], [L(0.086), H - L(0.044), F + L(0.005)],
    (x, y, z) => [G.box(L(0.011), L(0.006), L(0.008), x, y, z), cream]);
  // buckle: a dark leather tab down from the flap's edge, closed by a small rectangular brass frame (a bag buckle,
  // never a round purse clasp)
  const tab = G.box(L(0.03), L(0.05), L(0.008), 0, L(0.032), D / 2 + L(0.006));
  const bz = D / 2 + L(0.012), bar = 0.006;
  const frame = [
    [G.box(L(0.03), L(bar), L(0.007), 0, L(0.03), bz), brass], [G.box(L(0.03), L(bar), L(0.007), 0, L(0.012), bz), brass],
    [G.box(L(bar), L(0.024), L(0.007), -L(0.012), L(0.021), bz), brass], [G.box(L(bar), L(0.024), L(0.007), L(0.012), L(0.021), bz), brass]
  ];
  // strap hardware: a brass adjuster on the draped leg and a brass clip where the strap is fixed to the body's
  // top-right corner
  const slider = [
    [G.box(L(0.028), L(0.005), L(0.032), -L(0.112), L(0.057), 0), brass],
    [G.box(L(0.028), L(0.005), L(0.032), -L(0.112), L(0.039), 0), brass],
    [G.box(L(0.005), L(0.023), L(0.032), -L(0.1235), L(0.048), 0), brass],
    [G.box(L(0.005), L(0.023), L(0.032), -L(0.1005), L(0.048), 0), brass],
    [G.box(L(0.02), L(0.014), L(0.034), L(0.102), L(0.095), 0), brass]
  ];

  return new THREE.Group().add(
    solidProp([[body, tan], [pocket, pale], [flapF, dark], [flapT, dark], [flapB, dark], [tab, dark]], 0.5, { roughness: 0.85 }),
    solidProp([[strap, web], ...vstraps, ...stitch], 0.45, { roughness: 0.8 }),
    solidProp([...frame, ...slider, ...vframes], 0.4, { roughness: 0.25 })
  );
}