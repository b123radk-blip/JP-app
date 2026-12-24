// はっきり clearly (w1010150): a harbour town seen from a hill, blurred into soft patches of colour (0-0.9 s). Two hands bring
// a big pair of round glasses in from the right: inside the lenses, and only there, every tile, mast and feather is sharp.
// The glasses glide over the town (2-5.4 s), rest in the middle (5.4-8.3 s), and leave again (to 9.5 s). Loop 10 s.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fader } from './scene-kit.js';
import { town, gull, glasses, sharpMesh, blurMesh, painter, lensUniforms } from './q-sharp-in-lens-parts.js';
const LOOP = 10, R = 0.2, Z = 0.08;
// [second, x, y] of the middle of the glasses
const PATH = [[0, 1.75, 0.42], [0.8, 1.75, 0.42], [2.0, 0.98, 0.56], [3.2, 0.8, 0.34], [4.3, 0.82, 0.68], [5.5, 0.87, 0.35], [8.3, 0.87, 0.35], [9.5, 1.75, 0.42], [10, 1.75, 0.42]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const U = lensUniforms(), p = town(), bird = gull();
  const world = new THREE.Group(); world.name = 'town'; world.position.copy(L(0, 0, 0)); group.add(world);
  const flyer = sharpMesh(u, bird, U, 'gull'); world.add(flyer);
  const rest = [0.57, 0.63], both = painter(); both.tris.push(...p.tris, ...bird.tris.map((t) => ({ ...t, z: -0.1, p: t.p.map(([x, y]) => [x + rest[0], y + rest[1]]) })));
  world.add(sharpMesh(u, p, U, 'sharp-town'), blurMesh(u, both, U));
  const spec2 = glasses(u, R); group.add(spec2.group);
  const hands = [1, -1].map((s) => { const h = realHand(u, { side: s > 0 ? 'R' : 'L', size: 0.25, skin: 'light', sleeve: 0xf0e8da, cuff: 0xd8c8b0, arm: s > 0 ? 0.26 : 0.19 }); group.add(h.group); return { h, s, fade: fader(h.group) }; });
  const at = new THREE.Vector3(), v3 = (x, y, z) => new THREE.Vector3(x, y, z).normalize();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    let i = 0; while (i < PATH.length - 2 && v >= PATH[i + 1][0]) i++;
    const a = PATH[i], b = PATH[i + 1], k = EASE.smooth(between(v, a[0], b[0])), x = lerp(a[1], b[1], k), y = lerp(a[2], b[2], k) + 0.004 * Math.sin(ph * Math.PI * 8);
    const alpha = Math.min(between(v, 0.85, 1.35), 1 - between(v, 8.9, 9.45)), tilt = 0.04 * Math.sin(ph * Math.PI * 4);
    spec2.group.position.copy(L(x, y, Z)); spec2.group.rotation.z = tilt; spec2.group.visible = alpha > 0.01;
    spec2.mats[0].opacity = alpha; spec2.mats[1].opacity = 0.55 * alpha;
    spec2.group.updateWorldMatrix(true, false);
    const M = spec2.group.matrixWorld, c = (R + 0.028) * u;
    U.uC0.value.set(-c, 0, 0).applyMatrix4(M); U.uC1.value.set(c, 0, 0).applyMatrix4(M); U.uN.value.setFromMatrixColumn(M, 2).normalize();
    U.uR.value = R * u * M.getMaxScaleOnAxis(); U.uOn.value = alpha > 0.5 ? 1 : 0; U.uPh.value = ph;
    // each hand pinches the end of its bow
    for (const H of hands) {
      const s = H.s; H.fade(alpha); H.h.group.visible = alpha > 0.01;
      at.set(s * (2 * R + 0.028 + 0.068) * u, -0.045 * u, 0.15 * u).applyAxisAngle(new THREE.Vector3(0, 0, 1), tilt).add(spec2.group.position);
      const fingers = s > 0 ? v3(-1, 0.25, -0.3) : v3(0.5, 0.85, -0.25), palm = s > 0 ? v3(-0.1, -0.5, -0.85) : v3(0.9, -0.4, -0.2);
      H.h.pose(H.h.pinch(0.018 * u));
      H.h.place({ at, by: 'pinch', fingers, palm, elbow: at.clone().addScaledVector(fingers, -0.45 * u) });
    }
    flyer.position.set((rest[0] + 0.035 * Math.sin(ph * Math.PI * 2)) * u, (rest[1] + 0.018 * Math.sin(ph * Math.PI * 6)) * u, -0.1 * u);
    flyer.scale.y = 1 + 0.22 * Math.sin(ph * Math.PI * 20);
  } };
}
export const SCENES = { 'q-sharp-in-lens': make };
