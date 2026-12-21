// soap: a wide low bright-pink bar (0.058 x 0.019 x 0.032 u), length along x, front toward +z.
// Domed top (arch rising 0.0038 u above the sides, exaggerated from the brief's 0.004 m so the
// dome reads), two bold white grooves across the top near the ends, running along z, rounded
// corners. One draw call.
//
// The grooves stand proud of the top and the front/back faces (they were flush and sat behind
// the body front face, so the seat saw only a sliver), and they follow the dome's arch. The
// dome cap is a deeper rose than the body so the white grooves contrast with it.
import * as THREE from 'three';
import { solidProp } from '../kit-rig.js';
import { G } from '../shape-kit.js';
import { S } from '../object-parts.js';

// Profile in (z, y): flat bottom at y0, vertical sides to edgeY, then a shallow arch to peakY.
function archShape(halfW, y0, edgeY, peakY, r) {
  const s = new THREE.Shape();
  s.moveTo(-halfW + r, y0);
  s.lineTo(halfW - r, y0);
  s.quadraticCurveTo(halfW, y0, halfW, y0 + r);
  s.lineTo(halfW, edgeY);
  s.quadraticCurveTo(0, 2 * peakY - edgeY, -halfW, edgeY); // midpoint of the curve is peakY
  s.lineTo(-halfW, y0 + r);
  s.quadraticCurveTo(-halfW, y0, -halfW + r, y0);
  return s;
}

export default function build(u, opts = {}) {
  const L = (x) => x * u;
  const pink = 0xf28aa8, rose = 0xe45f90, white = 0xffffff;
  const W = L(0.058), H = L(0.019), D = L(0.032), R = L(0.0053); // corner radius 0.01 m
  const edgeY = H - L(0.0038); // where the arch leaves the sides
  // lower body: plan-view rounded rect, bright pink
  const body = G.slab(S.roundRect(W, D, R, 0, 0), L(0.0148), 0.12).rotateX(-Math.PI / 2).translate(0, L(0.0074), 0);
  // domed cap: arch profile extruded along x, slightly inset in x and proud in z so its sloped
  // top reads as a dome from the front and it never z-fights the body's faces
  const cap = G.slab(archShape(L(0.0166), L(0.0120), edgeY, H, L(0.002)), L(0.0568), 0.18).rotateY(Math.PI / 2);
  const parts = [[body, pink], [cap, rose]];
  // two white grooves across the top (along z), near the two ends, not the middle: arch-following
  // bands just 0.0003 u proud of the dome (raised more, they wrap over it like a lid) and
  // 0.0009 u proud of the front/back faces, so their ends show on the front edge
  for (const sx of [1, -1]) {
    const groove = G.slab(archShape(L(0.0169), L(0.0142), edgeY + L(0.0003), H + L(0.0003), L(0.002)), L(0.0105), 0.3)
      .rotateY(Math.PI / 2).translate(sx * L(0.019), 0, 0);
    parts.push([groove, white]);
  }
  const mesh = solidProp(parts, 0.35, { roughness: 0.55 });
  mesh.name = 'soap';
  return mesh;
}
