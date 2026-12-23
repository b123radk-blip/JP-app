// 厚い thick (w1275320): two old leather books on an oak desk, the left one thin, the right one six times as thick. Loop 10 s:
// a hand pinches the thin one, fingers nearly touching (1.7..2.9); spans the thick one with all its reach (4.0..4.6), lifts it a
// finger's breadth (4.6..5.2), it thuds back (5.65) with dust, the thin one hops and falls against it; the hand lies flat
// across the thick spine (6.6..8.4, the key picture); the hand leaves and the thin one stands up again (8.8..9.6).
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { H, D, book, desk, contact, inkwell } from './q-thick-book-parts.js';

const LOOP = 10;
const THIN = { x: 0.31, w: 0.058 }, FAT = { x: 0.665, w: 0.35 }, SIZE = 0.5;
const LEAN = Math.asin((FAT.x - FAT.w / 2 - (THIN.x + THIN.w / 2)) / H) + 0.004, TILT = 0.34;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const top = new THREE.Group(); top.name = 'tilted'; top.position.copy(L(0, 0.11, -0.04)); top.rotation.x = TILT; group.add(top);
  const thin = new THREE.Group(); thin.name = 'thinPivot'; thin.position.set((THIN.x + THIN.w / 2) * u, 0, 0);
  const tb = book(u, THIN.w, 0.014, 'thinBook'); tb.position.x = -THIN.w / 2 * u; thin.add(tb);
  const fat = book(u, FAT.w, 0.05, 'thickBook'); fat.position.x = FAT.x * u;
  const sa = contact(u, 0.16), sb = contact(u, 0.52); sa.position.x = THIN.x * u; sb.position.x = FAT.x * u;
  const ink = inkwell(u); ink.position.set(1.14 * u, 0, -0.1 * u);
  const lamp = glow(u, { color: 0xc8813c, w: 1.5, h: 1.15, power: 1.7 }); lamp.position.copy(L(0.7, 0.45, -0.45)); lamp.set(0.3); group.add(lamp);
  top.add(desk(u), sa, sb, thin, fat, ink);

  const h = realHand(u, { side: 'R', size: SIZE, skin: 'light', sleeve: 0x2f3b33, cuff: 0xf0ead8, arm: 0.6 }); group.add(h.group);
  top.updateMatrix();
  const on = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u).applyMatrix4(top.matrix);   // desk space -> group
  const V = (a) => new THREE.Vector3(...a), Y = V([0, 1, 0]), Z = V([0, 0, 1]);
  const turn = (f, p) => { const y = V(f).normalize(), z = V(p); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
  // the turn for a pinch from above: fingers down, thumb and index on the two covers (their line along x)
  const pinchTurn = (pose, f) => {
    const F = V(f).normalize(), q = turn(f, [0, 0, -1]);
    h.pose(pose); h.place({ by: 'wrist', at: [0, 0, 0], fingers: F, palm: Z.clone().applyQuaternion(q) });
    const a = h.point('index').sub(h.point('thumb')); a.addScaledVector(F, -a.dot(F)).normalize();
    const x = V([-1, 0, 0]); x.addScaledVector(F, -x.dot(F)).normalize();
    const ang = Math.atan2(new THREE.Vector3().crossVectors(a, x).dot(F), a.dot(x));
    return new THREE.Quaternion().setFromAxisAngle(F, ang).multiply(q);
  };
  const keys = [];
  const key = (t, pose, at, q, el, by = 'pinch') => {
    h.pose(pose); const to = { by, at, fingers: Y.clone().applyQuaternion(q), palm: Z.clone().applyQuaternion(q) }; h.place(to);
    keys.push({ t, pose, q, el: V(el).multiplyScalar(u), wrist: h.point('wrist') });
  };
  const narrow = h.pinch(0.094 * u), openN = h.pinch(0.19 * u), wide = h.pinch(0.4 * u), held = h.pinch((FAT.w + 0.04) * u), loose = h.pinch(0.14 * u);
  const down = [-0.22, -1, -0.12], qn = pinchTurn(narrow, down), qw = pinchTurn(held, [-0.1, -1, -0.16]), qr = pinchTurn(loose, [-0.6, -0.75, -0.2]);
  const eUp = [0.2, 0.55, 0.06], eFar = [0.45, 0.42, 0.1];
  const rest = [loose, on(1.02, 0.72, 0.2), qr, eFar];
  key(0, ...rest); key(0.5, ...rest);
  key(1.25, openN, on(THIN.x, H + 0.11, 0.07), qn, eUp);
  key(1.7, openN, on(THIN.x, H - 0.06, 0.07), qn, eUp);
  key(2.05, narrow, on(THIN.x, H - 0.06, 0.07), qn, eUp);
  key(2.85, narrow, on(THIN.x, H - 0.06, 0.07), qn, eUp);
  key(3.1, openN, on(THIN.x, H - 0.06, 0.07), qn, eUp);
  key(3.45, openN, on(THIN.x, H + 0.12, 0.07), qn, eUp);
  key(4.0, wide, on(FAT.x, H + 0.1, 0.07), qw, eUp);
  key(4.35, wide, on(FAT.x, H - 0.07, 0.07), qw, eUp);
  key(4.6, held, on(FAT.x, H - 0.07, 0.07), qw, eUp);
  key(5.65, held, on(FAT.x, H - 0.07, 0.07), qw, eUp);
  key(5.95, wide, on(FAT.x + 0.08, H + 0.09, 0.14), qw, eUp);
  const flat = [turn([-0.68, 0.73, -0.04], [0, -0.1, -1]), [0.5, -0.3, 0.14]];
  const palm = on(0.755, 0.29, D / 2 + 0.095);
  key(6.25, 'open', on(0.93, 0.42, 0.42), flat[0], flat[1], 'palm');
  key(6.65, 'flat', palm, flat[0], flat[1], 'palm');
  key(8.35, 'flat', palm, flat[0], flat[1], 'palm');
  key(8.7, 'relaxed', on(0.88, 0.34, 0.42), flat[0], flat[1], 'palm');
  key(9.5, ...rest); key(LOOP, ...rest);

  const dust = Array.from({ length: 6 }, (_, i) => { const g = glow(u, { color: 0xc9a878, w: 0.2, h: 0.12, power: 1.6 }); top.add(g); return g; });
  const motes = many([[G.sphere(0.0045 * u), 0xffe2b0]], 40, 0.7); motes.userData.flies = true; top.add(motes);
  const a = new THREE.Vector3(), q = new THREE.Quaternion(), f = new THREE.Vector3(), p = new THREE.Vector3(), up = on(0, 1, 0).sub(on(0, 0, 0)).divideScalar(u);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // the thick book: up a finger's breadth, sinks, thud at 5.65
    const lift = 0.055 * (EASE.smooth(between(v, 4.65, 5.1)) - EASE.in(between(v, 5.4, 5.65)));
    fat.position.y = lift * u; fat.scale.y = 1 - 0.018 * bump(v, 5.62, 0.22);
    sb.material.uniforms.k.value = 1 - lift * 8;
    // the thin one hops, falls against its neighbour, and later stands up by itself
    const fall = EASE.bounce(between(v, 5.82, 6.55)) - EASE.smooth(between(v, 8.75, 9.6));
    thin.position.y = 0.035 * bump(v, 5.65, 0.34) * u;
    thin.rotation.z = -LEAN * fall + 0.05 * bump(v, 5.7, 0.2) + 0.025 * bump(v, 9.6, 0.3);
    // the hand
    let i = 0; while (i < keys.length - 2 && v >= keys[i + 1].t) i++;
    const k0 = keys[i], k1 = keys[i + 1], k = EASE.smooth(between(v, k0.t, k1.t));
    h.pose(k0.pose, k1.pose, k);
    a.lerpVectors(k0.wrist, k1.wrist, k); q.slerpQuaternions(k0.q, k1.q, k);
    if (v >= 4.6 && v < 5.65) a.addScaledVector(up, lift * u);
    p.lerpVectors(k0.el, k1.el, k).add(a);
    h.place({ by: 'wrist', at: a, fingers: f.copy(Y).applyQuaternion(q), palm: Z.clone().applyQuaternion(q), elbow: p });
    // dust from under the thick book
    const d = between(v, 5.65, 7.0), on1 = v > 5.65 && v < 7.0;
    dust.forEach((g, j) => { const s = j < 3 ? -1 : 1, r = rand(j, 1); g.position.set((FAT.x + s * (FAT.w / 2 + (0.03 + 0.11 * r) * EASE.out(d))) * u, (0.025 + 0.06 * d * rand(j, 2)) * u, (D / 2 - 0.04 + 0.1 * (j % 3) * d) * u); g.scale.setScalar(0.5 + d * (0.7 + r)); g.set(on1 ? 0.5 * (1 - d) ** 1.5 : 0); });
    for (let j = 0; j < 40; j++) { const s = j % 2 ? 1 : -1, r = rand(j, 3), e = EASE.out(d);
      motes.set(j, (FAT.x + s * (FAT.w / 2 - 0.02 + 0.2 * r * e)) * u, (0.01 + rand(j, 4) * 0.13 * e - 0.05 * d * d) * u, (D / 2 - 0.1 + 0.2 * rand(j, 5)) * u, on1 ? (1 - d) * (0.5 + r) : 0); }
    motes.commit();
  } };
}
export const SCENES = { 'q-thick-book': make };
