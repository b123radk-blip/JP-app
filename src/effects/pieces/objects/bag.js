// bag: a school-satchel shoulder bag standing on its base, front to the learner (+z), resting on y = 0. Three draw
// calls: leather (tan soft body, pale lower front pocket, dark brown flap over the front, top and back, dark buckle
// tab), webbing and stitching (near-black strap, two front straps, cream topstitching), brass (buckle frames, the
// strap's ladder-lock adjuster and corner clip). The carry strap is a long flat webbing band, never a rigid top
// handle: it clips to the body's top-right corner, rises in an asymmetric slack arch and drapes down the LEFT side
// to a loose free end resting by the base, with a brass ladder-lock adjuster part-way down that leg — a shoulder
// strap you can see hang, not a moulded purse handle.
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

  // strap: one long flat webbing band (full width 0.022 u) built as an outline offset round a centreline, pushed out
  // 0.028 in z. It clips to the body's top-right corner, rises in a slack asymmetric arch (peak left of centre) and
  // drapes down the LEFT side to a loose free end by the base — a shoulder strap you can see hang, not a symmetric
  // top handle
  const bandShape = (pts, w) => {
    const n = pts.length, left = [], right = [];
    for (let i = 0; i < n; i++) {
      const prev = pts[Math.max(0, i - 1)], next = pts[Math.min(n - 1, i + 1)];
      let tx = next[0] - prev[0], ty = next[1] - prev[1];
      const len = Math.hypot(tx, ty) || 1e-9; tx /= len; ty /= len;
      left.push([pts[i][0] - ty * w, pts[i][1] + tx * w]);
      right.push([pts[i][0] + ty * w, pts[i][1] - tx * w]);
    }
    const s = new THREE.Shape();
    s.moveTo(left[0][0], left[0][1]);
    for (let i = 1; i < n; i++) s.lineTo(left[i][0], left[i][1]);
    for (let i = n - 1; i >= 0; i--) s.lineTo(right[i][0], right[i][1]);
    s.closePath();
    return s;
  };
  const centre = [[0.099, 0.088], [0.105, 0.118], [0.062, 0.148], [-0.028, 0.153], [-0.096, 0.128],
    [-0.128, 0.086], [-0.136, 0.044], [-0.134, 0.014]].map(([x, y]) => [L(x), L(y)]);
  const strap = G.slab(bandShape(centre, L(0.011)), L(0.028), 0.15);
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
  // strap hardware: a brass ladder-lock adjuster on the lower-left draped leg (the strap threads through it) and a
  // brass clip loop where the strap is fixed to the body's top-right corner — both read as an adjustable shoulder
  // strap, not a handle
  const adjX = -L(0.132), adjY = L(0.05), aw = L(0.011), ah = L(0.014), ad = L(0.03), ab = L(0.005);
  const slider = [
    [G.box(L(0.03), ab, ad, adjX, adjY + ah, 0), brass], [G.box(L(0.03), ab, ad, adjX, adjY - ah, 0), brass],
    [G.box(ab, L(0.032), ad, adjX - aw, adjY, 0), brass], [G.box(ab, L(0.032), ad, adjX + aw, adjY, 0), brass],
    [G.box(L(0.006), L(0.024), ad, adjX, adjY, 0), brass],
    [G.box(L(0.024), L(0.006), L(0.032), L(0.1), L(0.088), 0), brass],
    [G.box(L(0.006), L(0.02), L(0.032), L(0.09), L(0.094), 0), brass],
    [G.box(L(0.006), L(0.02), L(0.032), L(0.11), L(0.094), 0), brass]
  ];

  return new THREE.Group().add(
    solidProp([[body, tan], [pocket, pale], [flapF, dark], [flapT, dark], [flapB, dark], [tab, dark]], 0.5, { roughness: 0.85 }),
    solidProp([[strap, web], ...vstraps, ...stitch], 0.45, { roughness: 0.8 }),
    solidProp([...frame, ...slider, ...vframes], 0.4, { roughness: 0.25 })
  );
}