// bus2: a city bus from the side (front +x, side toward +z), resting on y = 0 (task 088). Two draw calls: the red body
// (one slab, long and low, rounded corners, chamfered front-top like a real bus) and one details mesh: five pale side
// windows (mirrored to the far side), a big pale windscreen, a glass door with a dark lower panel, a dark destination
// strip with a yellow route line above the windscreen, two yellow headlights, dark bumpers front and back, and the four
// wheels (P.wheel: dark tyre + grey hub) with their centres on the body's bottom edge, so half of each is below it.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S, P } from '../object-parts.js';

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const RED = 0xd8402f, PALE = 0xcfe6f2, DARK = 0x24262b, YELLOW = 0xffd23e;
  // 1. body: the side profile pushed out 0.22 u in z; corners rounded by 0.03, front-top and back-top chamfered so the
  // roof curves into the windscreen face
  const prof = S.poly([[-0.375, 0.075], [0.375, 0.075], [0.375, 0.285], [0.36, 0.33], [-0.36, 0.33], [-0.375, 0.285]]
    .map(([x, y]) => [L(x), L(y)]), L(0.03), 0.12, { curveSegments: 4 });
  const body = solidProp([[G.slab(prof, L(0.22), 0.1, { curveSegments: 3 }), RED]], 0.42, { roughness: 0.3 });
  // 2. details, all one mesh: side window slabs stand out of the body's flat side (z 0.110, the slab's full-size face) and are mirrored to
  // -z; the windscreen is a slab turned to face +x; P.wheel's four wheels have their centres on y 0.075 (half below)
  const sideWin = P.row(5, [L(-0.315), L(0.24), 0], [L(0.155), L(0.24), 0],
    (x, y) => [G.slab(S.roundRect(L(0.09), L(0.10), L(0.014), x, y), L(0.016), 0.18, { curveSegments: 3 }).translate(0, 0, L(0.112)), PALE]);
  const glass = S.roundRect(L(0.165), L(0.10), L(0.02), 0, L(0.233));
  const wind = [G.slab(glass, L(0.014), 0.15, { curveSegments: 3 }).rotateY(Math.PI / 2).translate(L(0.376), 0, 0), PALE];
  const det = solidProp([
    ...P.mirror(sideWin, 'z'), wind,
    // the door: pale glass above, dark panel below, both standing out of the side like the windows
    [G.slab(S.roundRect(L(0.068), L(0.115), L(0.012), L(0.295), L(0.243)), L(0.016), 0.18, { curveSegments: 3 }).translate(0, 0, L(0.112)), PALE],
    [G.slab(S.roundRect(L(0.068), L(0.072), L(0.01), L(0.295), L(0.145)), L(0.016), 0.18, { curveSegments: 3 }).translate(0, 0, L(0.112)), DARK],
    // a wide dark mullion splitting the door glass into two leaves, so the door reads as a door
    [G.box(L(0.014), L(0.108), L(0.006), L(0.295), L(0.243), L(0.12)), DARK],
    // a small pale window on the back, and a grey air-conditioning pod on the roof so the top is not one red plane
    [G.slab(S.roundRect(L(0.15), L(0.075), L(0.015), 0, L(0.24)), L(0.014), 0.15, { curveSegments: 3 }).rotateY(-Math.PI / 2).translate(L(-0.377), 0, 0), PALE],
    [G.slab(S.roundRect(L(0.22), L(0.10), L(0.03), 0, 0), L(0.014), 0.2, { curveSegments: 3 }).rotateX(-Math.PI / 2).translate(0, L(0.333), 0), 0x8d9298],
    // destination strip above the windscreen with a yellow route line in it; headlights at the front corners;
    // bumpers front and back
    [G.box(L(0.016), L(0.022), L(0.15), L(0.374), L(0.296), 0), DARK],
    [G.box(L(0.012), L(0.008), L(0.095), L(0.38), L(0.296), 0), YELLOW],
    ...P.mirror([[G.sphere(L(0.017), L(0.371), L(0.112), L(0.062)), YELLOW]], 'z'),
    [G.box(L(0.014), L(0.022), L(0.17), L(0.373), L(0.09), 0), DARK],
    [G.box(L(0.014), L(0.022), L(0.17), L(-0.373), L(0.09), 0), DARK],
    ...[0.2, -0.24].flatMap((x) => [...P.wheel(L(0.075), L(0.05), L(x), L(0.075), L(0.105)), ...P.wheel(L(0.075), L(0.05), L(x), L(0.075), L(-0.105))]),
  ], 0.42, { roughness: 0.35 });
  const g = new THREE.Group();
  g.add(body, det);
  return g;
}