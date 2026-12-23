// 薄い thin (w1475480): a daikon on a board before a bright window. A right hand cuts a thick slice (0.3-1.1), which rolls
// off and stands like a wheel (1.0-1.9); then, slowly, a paper-thin one (2.0-3.3) that flops away (2.9-3.8). The knife is
// put by off to the right (3.4-3.95); the hand pinches the thin slice (3.95-4.6) and holds it to the window,
// where the light shines through (4.6-5.8). It comes down beside the thick one and both turn edge-on: a block and a line,
// held longest (6.9-9.0). Soft reset 9-10.
import * as THREE from 'three';
import { acts, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { R, THICK, THIN, Y0, windowPane, board, shadow, slice, daikon, knife } from './q-thin-slice-parts.js';

const LOOP = 10, EDGE = 1.47;                                     // EDGE: the turn that shows a slice edge-on to the learner
const V = (x, y, z) => new THREE.Vector3(x, y, z), X = V(1, 0, 0);
const Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
const basis = (x, y) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, V(0, 0, 0).crossVectors(x, y)));
const handQ = (fingers, palm) => { const y = fingers.clone().normalize(), z = palm.clone().addScaledVector(y, -palm.dot(y)).normalize(); return basis(V(0, 0, 0).crossVectors(y, z), y).normalize(); };
const YAW = 0.5, AX = V(Math.cos(YAW), 0, -Math.sin(YAW)), FACE = V(0.93, Y0 + R, -0.12), FACEYAW = Math.atan2(-AX.x, -AX.z);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (p) => L(p.x, p.y, p.z);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  set.add(windowPane(u), board(u));
  const root = daikon(u), thick = slice(u, false), thin = slice(u, true), kn = knife(u);
  const shRoot = shadow(u, 0.5), shThick = shadow(u, 0.75), shThin = shadow(u, 0.22);
  const h = realHand(u, { side: 'R', size: 0.34, skin: 'light', sleeve: 0xf1efe8, cuff: 0xdcd8cc, arm: 0.62 });
  group.add(root, thick, thin, kn, shRoot, shThick, shThin, h.group);
  root.position.copy(at(FACE.clone().addScaledVector(AX, THICK + THIN))); root.rotation.y = YAW;
  const flat = (m, p, sx, sz, ry = 0) => { m.position.copy(L(p.x, Y0 + 0.002, p.z)); m.scale.set(sx, 1, sz); m.rotation.y = ry; };
  flat(shRoot, FACE.clone().addScaledVector(AX, 0.33), 0.66, 0.38, YAW);
  kn.scale.setScalar(1.12);
  // own materials for what fades away, so nothing else fades with it
  const fading = (obj) => { const list = []; obj.traverse((o) => { if (o.isMesh) { const m = o.material, c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.transparent = true; o.material = c; list.push(c); } }); return (a) => { obj.visible = a > 0.01; for (const m of list) m.opacity = a; }; };
  const fadeRoot = fading(root), fadeKnife = fading(kn);

  // the knife: its cutting plane holds the blade, pointing back and to the left, away from the learner
  const D = V(-Math.sin(YAW), 0, -Math.cos(YAW)), KQ = basis(D, V(0, 1, 0));
  const over = (s, edge) => FACE.clone().addScaledVector(AX, s).addScaledVector(D, -0.325).setY(edge + 0.095);
  const AWAY = V(1.62, 0.5, 0.12);                                // off to the right, where the knife is put by

  // the hand on the handle: thumb toward the blade, the arm from the right and above
  const gripPose = h.grip(0.031 * u);
  const fing = V(-0.8, -0.45, 0.42); fing.addScaledVector(D, -fing.dot(D)).normalize();
  let palm = V(0, 0, 0).crossVectors(D, fing);
  h.pose(gripPose).place({ by: 'grip', at: [0, 0, 0], fingers: fing, palm });
  if (h.point('thumb').sub(h.point('grip')).dot(D) < 0) palm.negate();
  const rel = KQ.clone().invert().multiply(handQ(fing, palm));
  // the pinch: fingers to the left, thumb in front of the slice, finger behind it
  const open = h.pinch(0.07 * u), shut = h.pinch(THIN * u * 1.6);
  const PF = V(-1, -0.04, 0).normalize();
  h.pose(shut).place({ by: 'pinch', fingers: PF, palm: [0, -1, 0] });
  const line = h.point('thumb').sub(h.point('index')), pinQ = new THREE.Quaternion().setFromAxisAngle(X, -Math.atan2(-line.y, line.z)).multiply(handQ(PF, V(0, -1, 0)));

  const F = (q) => V(0, 1, 0).applyQuaternion(q), P = (q) => V(0, 0, 1).applyQuaternion(q);
  // a key of the hand: where its wrist has to be for the point `by` to be at `p`
  const key = (pose, by, p, q, elbow) => { h.pose(pose).place({ by, at: at(p), fingers: F(q), palm: P(q) }); return { pose, w: h.group.position.clone(), q, e: elbow }; };
  const blend = (a, b, k, lift = 0) => {
    const q = a.q.clone().slerp(b.q, k), w = a.w.clone().lerp(b.w, k); w.y += lift * u * Math.sin(Math.PI * k);
    const e = V(...a.e).lerp(V(...b.e), k).multiplyScalar(u).add(w);
    h.pose(a.pose, b.pose, k).place({ by: 'wrist', at: w, fingers: F(q), palm: P(q), elbow: e });
  };

  const P0 = FACE.clone().addScaledVector(AX, THICK / 2), P1 = V(0.39, Y0 + R, 0.2);
  const S0 = FACE.clone().addScaledVector(AX, THICK + THIN / 2), S1 = V(0.82, Y0 + R + 0.004, 0.17), S2 = V(0.74, 0.74, 0.2), S3 = V(0.82, Y0 + R, 0.2);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = (a, d, e = EASE.smooth) => e(between(v, a, a + d));
    const back = v >= 9.4, out = 1 - k(9.05, 0.33), inn = k(9.4, 0.5), fade = back ? inn : out;

    // thick slice: cut, rolls to its place, rocks; later drops back flat like a puck
    const roll = back ? 0 : k(1.02, 0.75), flatK = back ? 0 : k(6.4, 0.55, EASE.in);
    const tp = P0.clone().lerp(P1, roll); tp.y += 0.035 * Math.sin(Math.PI * roll);
    const rock = back ? 0 : wobble(v, 1.75, 0.8, 2.6), a = flatK * Math.PI / 2 + (back ? 0 : 0.05 * wobble(v, 6.95, 0.5, 4));
    tp.y = tp.y - R + R * Math.cos(a) + (THICK / 2) * Math.sin(a); tp.z += -R * Math.sin(a) - (THICK / 2) * (1 - Math.cos(a));
    thick.position.copy(at(tp));
    thick.quaternion.copy(Q(-a, lerp(FACEYAW, -0.45 * (1 - flatK), roll) + 0.1 * rock, 2.4 * roll + 0.12 * rock));
    thick.material.opacity = fade;
    flat(shThick, V(tp.x + 0.02, 0, lerp(tp.z + 0.04, tp.z, flatK)), 0.44, lerp(0.24, 0.4, flatK));
    shThick.material.uniforms.k.value = fade * roll; shThick.visible = fade * roll > 0.02;

    // thin slice: flops off the knife, is pinched, held to the window, set beside the thick one, turned edge-on
    const off = back ? 0 : k(2.9, 0.9), up = back ? 0 : k(4.6, 0.9), down = back ? 0 : k(5.8, 0.55), turn = back ? 0 : k(6.4, 0.55);
    const sp = S0.clone().lerp(S1, off).lerp(S2, up).lerp(S3, down);
    sp.y -= (R - 0.11) * turn;
    const tremble = up * (1 - down) * Math.sin(v * 17) * 0.5 + (back ? 0 : wobble(v, 5.45, 0.7, 3) + wobble(v, 3.7, 0.5, 3));
    sp.x += 0.002 * tremble;
    thin.position.copy(at(sp));
    thin.quaternion.copy(Q(-turn * EDGE - 0.12 * off * (1 - up), lerp(FACEYAW, -0.3 * (1 - turn), off), 0));
    const U = thin.material.userData.U;
    U.uBend.value = back ? 0 : (0.11 * Math.sin(Math.PI * between(v, 2.9, 4.1)) + 0.03 * off * (1 - turn) + 0.012 * tremble) * (1 - turn);
    U.uLight.value = back ? 0 : k(4.7, 0.8); U.uEdge.value = turn;
    thin.material.opacity = fade;
    flat(shThin, V(sp.x, 0, sp.z + 0.02), 0.38, 0.11); shThin.material.uniforms.k.value = fade * off * (1 - up + down * 0.8); shThin.visible = fade * off > 0.02;

    // the daikon steps out of the way for the comparison
    const clear = k(5.8, 0.5) - k(9.4, 0.55);
    fadeRoot(1 - clear); shRoot.material.uniforms.k.value = 1 - clear;

    // the knife: two cuts, then laid on the board; picked up again for the reset
    const c1 = k(0.35, 0.65, EASE.in) - k(1.15, 0.4), move = k(1.5, 0.45), c2 = k(2.05, 1.25) - k(3.3, 0.25), lay = k(3.4, 0.55) - k(9.4, 0.6);
    const edge = Y0 + 0.33 * (1 - c1 - c2), s = lerp(THICK, THICK + THIN, move * (1 - k(8, 1)));
    const kp = over(s, edge).lerp(AWAY, lay);
    kn.position.copy(at(kp)); kn.quaternion.copy(KQ); fadeKnife(1 - between(lay, 0.5, 0.95));

    // the hand
    const onKnife = () => key(gripPose, 'grip', kp, kn.quaternion.clone().multiply(rel), [0.5, 0.3, -0.12]);
    const pin = sp.clone().addScaledVector(X, R - 0.016);
    const tq = new THREE.Quaternion().setFromAxisAngle(X, -turn * EDGE).multiply(pinQ);
    const E = [0.6, 0.14, 0.04];
    if (v < 3.95 || v >= 9.4) { const a0 = onKnife(); blend(a0, a0, 0); }
    else if (v < 4.6) {                                             // leaves the knife, reaches, closes
      const a0 = onKnife(), a1 = key(open, 'pinch', pin.clone().add(V(0.07, 0.01, 0)), pinQ, E), a2 = key(open, 'pinch', pin, pinQ, E), a3 = key(shut, 'pinch', pin, pinQ, E);
      if (v < 4.3) blend(a0, a1, k(3.95, 0.35), 0.05); else if (v < 4.45) blend(a1, a2, k(4.3, 0.15)); else blend(a2, a3, k(4.45, 0.15));
    } else if (v < 8.9) { const a0 = key(shut, 'pinch', pin, tq, E); blend(a0, a0, 0); }
    else { const a0 = key(open, 'pinch', pin, tq, E), a1 = onKnife(); blend(a0, a1, k(8.9, 0.5), 0.05); }
  } };
}
export const SCENES = { 'q-thin-slice': make };
