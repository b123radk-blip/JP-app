// door: a house door in its frame, front to the learner at +z, hinges on the left (-x), resting on y = 0.
// opts.open (0..1) swings the leaf inward (-z) about its hinge edge, showing the dark doorway behind. The swing is a
// picture-book cheat: the leaf turns up to 63 deg but its z scale shrinks with the swing (a real 63 deg swing would
// stick 0.33 u out in z), so the whole object stays inside its 0.477 x 1.06 x 0.053 u box in every state, and from
// the front the door reads narrow on its hinge with the dark doorway where its free end was.
// Three draw calls: the frame (cream posts and top over a near-black doorway), the leaf (warm brown slab with four
// raised panels, mirrored to both faces), the fittings (gold knob both sides, dark hinge barrels).
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u, k = Math.min(1, Math.max(0, opts.open ?? 0));
  const W = 0.477, H = 1.06, fw = 0.045, fh = 0.045, D = 0.048;      // total size, frame post and top widths
  const Wo = W - 2 * fw, Ho = H - fh;                                // the opening inside the frame
  const lw = Wo - 0.012, lh = Ho - 0.02, y0 = 0.006;                 // the leaf, small gaps in the frame
  const st = 0.022, zf = st / 2;                                     // leaf thickness, its front face
  const root = new THREE.Group();

  // frame: cream posts and a top; when the door is open, a dark slab behind the frame stands in for the dark room
  // inside (seen around and through the opening; left out when shut so it never covers the door's back)
  root.add(solidProp([
    [G.box(L(W), L(fh), L(D), 0, L(H - fh / 2), 0), 0xf1e4c8],
    [G.box(L(fw), L(H), L(D), L(-(W - fw) / 2), L(H / 2), 0), 0xf1e4c8],
    [G.box(L(fw), L(H), L(D), L((W - fw) / 2), L(H / 2), 0), 0xf1e4c8],
    ...(k > 0.02 ? [[G.slab(S.roundRect(L(Wo - 0.004), L(Ho - 0.004), 0.012), L(0.006), 0.15).translate(0, L(Ho / 2), L(-0.029)), 0x150f0a]] : []),
  ]));

  // the leaf on its hinge: a squeeze group (scale.z, ABOVE the turn so it folds the swung depth away) holds the
  // hinge; an inner group centres the panels and fittings on the leaf
  const th = 1.1 * k;                                                // swings the free end inward (-z), up to 63 deg
  const squeeze = new THREE.Group();
  squeeze.scale.z = Math.min(1, 0.030 / (lw * Math.sin(th) + 1e-9)); // the swing's depth folds away: the box stays
  const leaf = new THREE.Group(); leaf.name = 'leaf';
  leaf.position.x = L(-Wo / 2); leaf.rotation.y = th;
  squeeze.add(leaf);
  const inner = new THREE.Group(); inner.position.x = L(lw / 2); leaf.add(inner);

  // four raised panels (two columns): a lighter rounded slab with a darker inset standing proud of it, on both faces
  const m = 0.05, g = 0.055, pc = (lw - 2 * m - g) / 2;
  const rows = [[y0 + 0.07, 0.40], [y0 + 0.07 + 0.40 + g, 0.40]];
  const panels = P.mirror(rows.flatMap(([ry, rh]) => [-1, 1].flatMap((s) => {
    const cx = s * (pc + g) / 2, cy = ry + rh / 2;
    return [
      [G.slab(S.roundRect(L(pc + 0.024), L(rh + 0.024), L(0.010)), L(0.008), 0.3).translate(L(cx), L(cy), L(zf + 0.001)), 0xcf8a42],
      [G.slab(S.roundRect(L(pc - 0.012), L(rh - 0.012), L(0.008)), L(0.008), 0.3).translate(L(cx), L(cy), L(zf + 0.004)), 0x5f3a14],
    ];
  })));
  inner.add(solidProp([
    [G.slab(S.roundRect(L(lw), L(lh), L(0.010)), L(st), 0.2).translate(0, L(y0 + lh / 2), 0), 0xb06a30], ...panels,
  ], 0.12));

  // fittings: gold knob (rose + stem + ball) on both faces at hand height, three dark hinge barrels on the hinge edge
  const xk = lw / 2 - 0.05, yk = 0.55, knob = [
    [G.cyl(L(0.032), L(0.032), L(0.006), L(xk), L(yk), L(zf + 0.001), Math.PI / 2, 0, 0, 16), 0xf4c445],
    [G.cyl(L(0.010), L(0.010), L(0.010), L(xk), L(yk), L(zf + 0.006), Math.PI / 2, 0, 0, 10), 0xf4c445],
    [G.sphere(L(0.014), L(xk), L(yk), L(zf + 0.008)), 0xf4c445],
  ];
  const hinges = P.row(3, [-lw / 2 + 0.004, 0.16, 0], [-lw / 2 + 0.004, lh - 0.10, 0],
    (x, y) => [G.cyl(L(0.011), L(0.011), L(0.07), L(x), L(y), 0, 0, 0, 0, 10), 0x3a362e]);
  inner.add(solidProp([...P.mirror(knob, 'z'), ...hinges], 0.18));

  root.add(squeeze);
  return root;
}