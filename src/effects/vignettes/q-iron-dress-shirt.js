// ワイシャツ dress shirt (w1148640): a crumpled white dress shirt lies on an ironing board, one sleeve over the edge. A
// chrome iron glides over it and leaves smooth cloth: front and pocket (1.0-2.7), sleeve (3.1-3.9), collar (4.2-4.8).
// The shirt rises onto a wooden hanger (5.0-5.8), buttons itself top down (5.8-6.7), folds back its cuffs (6.6-7.1),
// hangs immaculate with the iron steaming below (7.1-9.3), then crumples softly and sinks back (9.3-10.4). The times are beats of 10.4, played in a 10 s loop.
import * as THREE from 'three';
import { acts, timeline, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { steam, shadow } from './scene-kit.js';
import { cloth, shirtBody, collar, sleeve, cuff, iron, board, legs, hanger } from './q-iron-dress-shirt-parts.js';
const LOOP = 10, FULL = 10.4, S = 1.18, TILT = 0.74;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// [time, value] keys, eased between
function keys(v, list) {
  if (v <= list[0][0]) return list[0][1];
  for (let i = 1; i < list.length; i++) if (v < list[i][0]) { const [a, x] = list[i - 1], [b, y] = list[i]; return lerp(x, y, EASE.smooth((v - a) / (b - a))); }
  return list[list.length - 1][1];
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const w = new THREE.Group(); w.name = 'set'; w.position.copy(L(0, 0, 0)); w.scale.setScalar(u); group.add(w);   // inside: plan coords

  const bd = new THREE.Group(); bd.name = 'board-top'; bd.position.set(0.76, 0.255, -0.02); bd.rotation.x = TILT; bd.add(board()); w.add(bd);
  bd.updateMatrix();
  const under = (x) => V(x, -0.055, 0).applyMatrix4(bd.matrix);
  w.add(legs([under(-0.28), under(0.3)]));
  const sh = shadow(1, { w: 1.2, d: 0.45 }); sh.position.set(0.76, 0.004, 0); w.add(sh); sh.set(0.6, 0);

  const { mat: cm, uni } = cloth(), shirt = new THREE.Group(); shirt.name = 'dress-shirt'; w.add(shirt);
  shirt.add(shirtBody(cm), collar(cm));
  const arms = [-1, 1].map((s) => { const a = sleeve(cm), c = cuff(); shirt.add(a.mesh, c); return { s, a, c }; });
  const buttons = many([[G.cyl(0.0145, 0.0145, 0.008, 0, 0, 0, Math.PI / 2), 0x5f7aa8], [G.cyl(0.0075, 0.0075, 0.004, 0, 0, 0.005, Math.PI / 2), 0xdfe8f8]], 7, 0.3);
  shirt.add(buttons);

  // the two places of the shirt: lying on the board (collar toward the nose) and hanging
  const lieQ = bd.quaternion.clone().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(1, 0, 0), V(0, 1, 0))));
  const lieP = V(0, 0.014, -0.005).applyMatrix4(bd.matrix), hangP = V(0.78, 0.825, -0.05), hangQ = new THREE.Quaternion();
  const inv = new THREE.Matrix4().compose(lieP, lieQ, V(S, S, S)).invert(), qInv = lieQ.clone().invert();
  const onBoard = (x, y, z) => V(x, y, z).applyMatrix4(bd.matrix).applyMatrix4(inv), inWorld = (x, y, z) => V(x, y, z).applyMatrix4(inv);
  // sleeve lines: lying (back one along the board, front one over the edge) and hanging
  const e = V(0.1, 0, 0.25).applyMatrix4(bd.matrix);
  const LIE = {
    '-1': [V(-0.15, 0.205, 0), V(-0.24, 0.14, 0), V(-0.21, 0.02, 0.004), V(-0.215, -0.17, 0.004)],
    1: [V(0.15, 0.205, 0), onBoard(0.17, 0.035, 0.25), inWorld(e.x - 0.04, e.y - 0.02, e.z + 0.06), inWorld(e.x - 0.09, 0.035, e.z + 0.05)],
  };
  const HANG = (s) => [V(s * 0.15, 0.208, 0), V(s * 0.245, 0.17, -0.004), V(s * 0.262, 0.0, -0.004), V(s * 0.292, -0.175, 0)];
  const hangs = { '-1': HANG(-1), 1: HANG(1) }, P = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
  const flatN = V(0, 0, 1), viewN = V(0, 0.15, 1).normalize().applyQuaternion(qInv);

  const hg = new THREE.Group(); hg.name = 'hang'; hg.add(hanger()); w.add(hg);
  const hf = hg.children[0].material.clone(); hf.transparent = true; hg.children[0].material = hf;

  const fe = iron(); fe.scale.setScalar(1.15); w.add(fe);
  const st = steam(1, { w: 0.22, h: 0.38, n: 5 }); w.add(st);
  const basis = new THREE.Matrix4(), tmp = V(0, 0, 0), q1 = new THREE.Quaternion();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v * FULL / LOOP;   // the beats below are in FULL seconds
    const T = timeline(v, { rise: [5.0, 0.85], fall: [9.35, 0.95], hg: [4.95, 0.7], hgOff: [9.3, 0.6], shut: [5.85, 0.85, 'linear'], cuff: [6.65, 0.5], open: [4.95, 0.5], re: [9.3, 0.6] });
    const up = T.rise - T.fall;
    // cloth: the iron's front, per part (before 0 = all crumpled, past 1 = all smooth)
    const ix = keys(v, [[0, 0.52], [0.35, 0.52], [1.05, -0.46], [1.25, -0.46], [2.7, 0.36], [3.1, 0.2], [3.9, -0.2], [4.2, 0.24], [4.8, 0.24], [5.5, 0.04], [9.2, 0.04], [10.1, 0.52]]);
    const iz = keys(v, [[0, 0], [0.35, 0], [1.05, 0.04], [1.6, -0.045], [2.15, 0.055], [2.7, -0.01], [3.1, -0.19], [3.9, -0.185], [4.2, -0.11], [4.8, 0.11], [5.5, 0.03], [9.2, 0.03], [10.1, 0]]);
    const front = uni.uFront.value;
    front.x = v < 1.25 ? -0.2 : v < 2.7 ? (ix / S + 0.35) / 0.7 + 0.05 + 0.12 * between(v, 2.3, 2.7) : 1.3;
    front.y = v < 3.05 ? -0.2 : v < 3.95 ? lerp(-0.1, 1.2, between(v, 3.1, 3.9)) : 1.3;
    front.z = v < 4.2 ? -0.2 : v < 4.85 ? lerp(-0.1, 1.15, between(v, 4.2, 4.8)) : 1.3;
    uni.uCr.value = T.re;
    if (v > 9.9) front.set(-0.2, -0.2, -0.2);
    uni.uGap.value = 0.05 * (T.open - (v > 9.3 ? T.re : 0));
    uni.uShut.value = lerp(0.36, -0.42, T.shut);
    // the shirt: lying, rising, sinking
    shirt.position.lerpVectors(lieP, hangP, up); shirt.position.y += 0.05 * Math.sin(Math.PI * up) + 0.008 * Math.sin((v - 5.8) * 3) * (v > 5.8 && v < 9.3 ? Math.sin(Math.PI * between(v, 5.8, 8)) : 0);
    shirt.quaternion.slerpQuaternions(lieQ, hangQ, up); shirt.scale.setScalar(S);
    for (const { s, a, c } of arms) {
      const lie = LIE[s], hang = hangs[s];
      for (let i = 0; i < 4; i++) P[i].lerpVectors(lie[i], hang[i], up);
      a.set(P, (q, n) => n.copy(flatN).lerp(viewN, s > 0 ? (1 - up) * THREE.MathUtils.smoothstep(q, 0.2, 0.6) : 0).normalize());
      const E = a.end; basis.makeBasis(E.side, tmp.copy(E.tan).negate(), E.n);
      if (basis.determinant() < 0) basis.makeBasis(tmp.copy(E.side).negate(), E.tan.clone().negate(), E.n);
      c.position.copy(E.p).addScaledVector(E.n, 0.008); c.quaternion.setFromRotationMatrix(basis);
      const f = T.cuff - (v > 9.3 ? T.re : 0);
      c.quaternion.multiply(q1.setFromAxisAngle(V(1, 0, 0), -Math.PI * 0.97 * f)); c.position.addScaledVector(E.n, 0.022 * f);
    }
    // buttons: each pops in as the front closes past it
    for (let i = 0; i < 7; i++) {
      const y = 0.245 - i * 0.087, shut = THREE.MathUtils.clamp((y - uni.uShut.value) / 0.05, 0, 1) * (1 - T.re);
      const k = v < 4.9 ? 1 - THREE.MathUtils.clamp(v - 4.4, 0, 0.5) * 2 : shut * (1 + 0.6 * Math.sin(Math.PI * shut));
      const kk = v > 9.9 ? between(v, 9.9, 10.3) : k;
      buttons.set(i, 0.002, y, 0.036, kk);
    }
    buttons.commit();
    const h = T.hg - T.hgOff;
    hg.position.set(shirt.position.x, shirt.position.y + 0.3 * (1 - h), shirt.position.z); hg.quaternion.copy(shirt.quaternion); hg.scale.setScalar(S);
    hf.opacity = h; hg.visible = h > 0.01;
    // the iron: rides the board; nose turns the way it goes
    const lift = 0.05 * (1 - between(v, 0.95, 1.25)) * between(v, 0.3, 0.55) + 0.045 * Math.sin(Math.PI * between(v, 2.7, 3.1)) + 0.045 * Math.sin(Math.PI * between(v, 3.9, 4.2));
    fe.position.set(ix, 0.012 + lift, iz).applyMatrix4(bd.matrix);
    const yaw = keys(v, [[0, 0], [2.7, 0], [3.1, Math.PI], [3.9, Math.PI], [4.2, Math.PI / 2 * -1 + 0.5], [4.8, -1.2], [5.5, 0], [10.4, 0]]);
    fe.quaternion.copy(bd.quaternion).multiply(q1.setFromAxisAngle(V(0, 1, 0), yaw));
    st.position.copy(fe.position); st.position.y += 0.07; st.position.x -= 0.02;
    const hiss = 0.35 + 0.5 * THREE.MathUtils.clamp(Math.sin(Math.PI * between(v, 0.8, 4.9)) * 2, 0, 1) + 0.45 * between(v, 6.8, 7.4) * (1 - between(v, 9, 9.6));
    st.set(Math.min(1, hiss), v / FULL);
  } };
}
export const SCENES = { 'q-iron-dress-shirt': make };
