// ステーキ steak (w1070280): in a dark kitchen a hand lays a thick raw steak into a ridged iron pan over blue flames (0-1.3);
// it hisses and browns up the side (1.3-2.4); the tongs turn it over to a striped crust (2.4-3.2); butter melts on it and a
// spoon bastes it (3.2-4.8); on a board a knife cuts three rose-pink slices (5.2-6.9); back in the pan the finished steak
// sizzles with butter, rosemary and garlic, then fades for the next one. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { steam, glow, fader } from './scene-kit.js';
import * as P from './q-sizzling-steak-parts.js';
const LOOP = 10, H = P.H, V = (x, y, z) => new THREE.Vector3(x, y, z);

function make(ctx, spec, stage) {
  const u = stage.u, outer = new THREE.Group(), group = new THREE.Group(), { L } = places(stage, outer);
  const S = 1.2; group.scale.setScalar(S); group.position.copy(L(0.73, 0, 0)).multiplyScalar(1 - S); outer.add(group);
  const warm = glow(u, { color: 0xc26a28, w: 1.3, h: 1.0 }); warm.position.copy(L(0.82, 0.4, -0.38)); group.add(warm);
  // ---- the pan on its flames, leaning toward the viewer ----
  const panSide = new THREE.Group(); group.add(panSide);
  const stove = P.stove(u); stove.position.copy(L(0.74, 0, -0.02)); panSide.add(stove);
  const fl = P.flames(u); fl.position.copy(L(0.72, 0.04, 0)); panSide.add(fl);
  const cook = new THREE.Group(); cook.position.copy(L(0.72, 0.29, 0.0)); cook.rotation.x = 0.42; panSide.add(cook);
  cook.add(P.pan(u));
  const sGeo = P.steakGeo(u), sMat = P.steakMat(u), steak = new THREE.Group(); steak.name = 'steak';
  const salt = P.seasoning(u); steak.add(new THREE.Mesh(sGeo, sMat), salt); cook.add(steak);
  const butter = P.butter(u); cook.add(butter);
  const pool = glow(u, { color: 0xc08a18, w: 0.4, h: 0.24 }); pool.rotation.x = -Math.PI / 2; cook.add(pool);
  const herb = P.rosemary(u); herb.position.set(-0.19 * u, 0.012 * u, 0.205 * u); herb.rotation.y = 0.25; cook.add(herb);
  const cloves = P.garlic(u); cloves.position.set(0.09 * u, 0, 0.225 * u); cook.add(cloves);
  const drops = many([[G.sphere(0.009 * u), 0xffdc90]], 46, 0.9); drops.userData.flies = true; cook.add(drops);
  const foam = many([[G.sphere(0.012 * u), 0xffe9a8]], 30, 0.8); foam.userData.flies = true; cook.add(foam);
  const smoke = [-0.13, 0.12].map((x, i) => { const s = steam(u, { w: 0.24, h: 0.42, n: 2 }); s.position.copy(L(0.72 + x, 0.34, -0.12 - i * 0.04)); group.add(s); return s; });
  const pour = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0.05 * u, 0.26 * u, 0.02 * u), V(-0.02 * u, 0.25 * u, 0.02 * u), V(-0.035 * u, 0.14 * u, 0.02 * u)), 16, 0.007 * u, 8), new THREE.MeshBasicMaterial({ color: 0xffd24a })); pour.name = 'butter-pour'; pour.userData.flies = true; cook.add(pour);
  // ---- the board ----
  const boardSide = new THREE.Group(); boardSide.position.copy(L(0.73, 0.24, 0.0)); boardSide.rotation.x = 0.48; group.add(boardSide);
  boardSide.add(P.board(u));
  const cuts = [0.165, 0.055, -0.055], ranges = [[-9, cuts[2]], [cuts[2], cuts[1]], [cuts[1], cuts[0]], [cuts[0], 9]];
  const pieces = ranges.map(([lo, hi], i) => {
    const piv = new THREE.Group(), body = new THREE.Group(), m = P.steakMat(u), U = m.userData.U; U.lo.value = lo; U.hi.value = hi; U.c1.value = 0.53; U.c2.value = 0.53;
    const px = i ? (hi > 1 ? P.A : hi) : 0; piv.position.set(px * u, 0, 0); body.position.set(-px * u, H / 2 * u, 0);
    const skin = new THREE.Mesh(sGeo, m); skin.name = 'slice'; body.add(skin);
    const faces = [P.cutFaces(u, [lo, hi].filter((c) => Math.abs(c) < 1))]; body.add(...faces);
    piv.add(body); boardSide.add(piv); return { piv, U, faces, px, lo, hi };
  });
  const juice = glow(u, { color: 0x8a3018, w: 0.34, h: 0.3 }); juice.rotation.x = -Math.PI / 2; juice.position.set(0.22 * u, 0.004 * u, 0.02 * u); boardSide.add(juice);
  // ---- one hand, three tools ----
  const rig = new THREE.Group(); group.add(rig);
  const hand = realHand(u, { side: 'R', size: 0.34, skin: 'warm', sleeve: 0x2e3440, arm: 0.55 }); rig.add(hand.group);
  const tongs = P.tongs(u), spoon = P.spoon(u), knife = P.knife(u); rig.add(tongs, spoon, knife);
  const holds = {};
  const setHand = (name) => {
    const [at, f, p, el, r] = holds[name]; hand.pose(hand.grip(r * u));
    const to = { at: V(...at).multiplyScalar(u), by: 'grip', fingers: f, palm: p }; hand.place(to);
    hand.place({ ...to, elbow: hand.point('wrist').add(V(...el).multiplyScalar(u)) });
  };
  holds.tongs = [[0.29, 0, 0], [-0.15, -0.25, -0.95], [-0.2, -0.95, 0.25], [0.3, 0.2, 0.35], 0.032];
  holds.spoon = [[0.31, 0.012, 0], [-0.15, -0.25, -0.95], [-0.2, -0.95, 0.25], [0.3, 0.22, 0.35], 0.017];
  holds.knife = [[0.154, 0.08, 0.303], [-0.85, -0.45, 0.28], [-0.15, -0.9, -0.3], [0.4, 0.3, 0.08], 0.028];
  const fPan = fader(panSide), fBoard = fader(boardSide), fRig = fader(rig), fSteak = fader(steak), fButter = fader(butter), fGarn = [herb, cloves].map(fader);
  const q = new THREE.Quaternion(), X = V(1, 0, 0), Z = V(0, 0, 1);

  // a position along keys [t, x, y, z]
  const path = (v, keys) => { let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++; const a = keys[i], b = keys[i + 1], k = THREE.MathUtils.smootherstep(v, a[0], b[0]); return [1, 2, 3].map((n) => lerp(a[n], b[n], k)); };

  return { group: outer, step(t) {
    const Ac = acts(ctx, t, LOOP), v = Ac.u < 0 ? 0 : Ac.v;
    const T = timeline(v, { c1: [1.15, 1.35, 'linear'], c2: [3.3, 1.4, 'linear'], flip: [2.6, 0.55], melt: [3.6, 2.2], toBoard: [4.9, 0.35], toPan: [7.05, 0.35], out: [9.55, 0.35] });
    const cl = (x) => Math.min(1, Math.max(0, x)), onBoard = cl(2 * T.toBoard - 1) * cl(1 - 2 * T.toPan), panK = cl(1 - 2 * T.toBoard) + cl(2 * T.toPan - 1), done = v > 6;          // after the board: the finished steak
    fl.userData.set(t);
    // the steak in the pan
    const laid = between(v, 0, 0.3), sk = v < 6 ? laid * (1 - 0) : 1 - T.out;
    const inX = path(v, [[0, 0.1, 0.34, 0], [0.55, 0.02, 0.2, 0], [1.05, 0, 0, 0], [10, 0, 0, 0]]);
    const flip = done ? 1 : T.flip, lift = done ? 0 : bump(v, 2.35, 0.95) * 0.27;
    steak.position.set(inX[0] * u, (H / 2 + 0.002 + inX[1] + lift) * u, 0);
    steak.quaternion.setFromAxisAngle(X, Math.PI * flip);
    if (v < 1.05) steak.quaternion.premultiply(q.setFromAxisAngle(Z, 0.18 * (1 - between(v, 0.5, 1.05))));
    const U = sMat.userData.U; U.c1.value = done ? 0.53 : 0.53 * T.c1; U.c2.value = done ? 0.53 : 0.53 * T.c2; U.fs.value = flip < 0.5 ? 1 : -1;
    // butter: onto the steak after the turn, melting
    const bk = done ? 1 : between(v, 3.25, 3.5), melt = done ? 0.55 + 0.25 * between(v, 7.4, 9.4) : T.melt * 0.6;
    const slide = done ? 1 : THREE.MathUtils.smoothstep(v, 3.3, 4.1);
    butter.position.set(lerp(-0.2, -0.045, slide) * u, (H + 0.003 + (1 - bk) * 0.1) * u, lerp(0.02, -0.01, slide) * u);
    butter.scale.set(1 + melt * 0.45, 1 - melt * 0.72, 1 + melt * 0.45); butter.rotation.y = 0.5 - slide * 0.2;
    pool.position.set(butter.position.x, (H + 0.008) * u, butter.position.z);
    const garn = done ? 1 - T.out : between(v, 3.3, 3.7);
    // sizzle: little drops dancing round the steak
    const hot = (done ? 1 - T.out : between(v, 1.05, 1.2) * (1 - bump(v, 2.45, 0.8))) * panK;
    for (let i = 0; i < 46; i++) {
      const a = rand(i, 1) * Math.PI * 2, per = 0.4 + 0.1 * (i % 3), ph = (v / per + rand(i, 2)) % 1, rr = 1.04 + 0.22 * rand(i, 3) + ph * 0.12;
      const burst = 1 + 1.4 * bump(v, 1.05, 0.6);
      drops.set(i, Math.cos(a) * P.A * rr * u, (0.015 + Math.sin(ph * Math.PI) * (0.03 + 0.07 * rand(i, 4)) * burst) * u, Math.sin(a) * P.B * rr * u * 1.15, hot * (1 - ph * 0.6), 0);
    }
    drops.commit();
    // the spoon bastes: foam where it pours
    const baste = between(v, 3.9, 4.0) * (1 - between(v, 4.75, 4.85));
    const wet = done ? 0.6 * (1 - T.out) : between(v, 3.9, 4.4) * panK;
    for (let i = 0; i < 30; i++) {
      const ph = (v / 0.7 + rand(i, 5)) % 1, x = -0.18 + 0.34 * rand(i, 6), z = -0.09 + 0.2 * rand(i, 7);
      foam.set(i, x * u, (H + 0.006) * u, z * u, wet * Math.sin(ph * Math.PI) * (0.5 + rand(i, 8)) * 0.8, 0);
    }
    foam.commit(); pool.set((done ? 0.5 * (1 - T.out) : T.melt * 0.5) * panK);
    const pourK = bump(v, 4.0, 0.4) + bump(v, 4.45, 0.4); pour.visible = pourK > 0.25 && baste > 0; pour.scale.set(1, 1, 1);
    smoke.forEach((s, i) => s.set(((done ? 0.85 * (1 - T.out) : between(v, 1.0, 1.4)) * panK + onBoard * 0.35), ((t / LOOP) * 3 + i * 0.37) % 1));
    // ---- the board: the knife cuts, the slices fall ----
    const cutT = [5.55, 6.05, 6.55];
    pieces.forEach((pc, i) => {
      const n = 3 - i;                                                                   // 0 = the end slice, cut first
      const k = i ? THREE.MathUtils.smoothstep(v, cutT[n] + 0.08, cutT[n] + 0.45) : 0;
      pc.piv.position.x = (pc.px + [0, 0.035, 0.09, 0.13][i] * k) * u; pc.piv.rotation.set(0, -0.3 * k, -[0, 1.02, 1.17, 1.32][i] * k);
      pc.piv.position.y = (i === 3 ? 0.012 * k : 0) * u; pc.piv.position.z = [0, 0.03, 0.015, 0][i] * k * u;
      pc.faces.forEach((f) => (f.visible = v > cutT[Math.min(2, i ? n : 0)] - 0.02));
    });
    juice.set(between(v, 5.8, 6.6) * 0.7 * onBoard);
    // ---- the hand ----
    let tool = 'tongs', at = [0, 0, 0], inCook = true, show = 0, tilt = 0;
    if (v < 1.9) { show = between(v, 0, 0.25) * (1 - between(v, 1.6, 1.9)); at = path(v, [[0, inX[0] + 0.23, 0, 0], [1.05, 0, 0, 0], [1.2, 0, 0, 0], [1.9, 0.3, 0.2, 0]]); if (v <= 1.1) at = [inX[0] + 0.23, H / 2 + inX[1], 0]; else at = path(v, [[1.1, 0.23, H / 2, 0], [1.3, 0.27, H / 2, 0], [1.9, 0.38, 0.24, 0]]); }
    else if (v < 3.6) { show = between(v, 1.95, 2.2) * (1 - between(v, 3.3, 3.55)); at = path(v, [[1.95, 0.36, 0.22, 0], [2.35, 0.23, H / 2, 0], [2.6, 0.23, H / 2, 0], [2.9, 0.23, H / 2, 0], [3.2, 0.23, H / 2, 0], [3.55, 0.36, 0.2, 0]]); at[1] += lift; tilt = -bump(v, 2.55, 0.65) * 0.8; }
    else if (v < 4.95) { tool = 'spoon'; show = between(v, 3.65, 3.85) * (1 - between(v, 4.8, 4.95)); at = path(v, [[3.65, 0.3, 0.3, 0.05], [3.95, 0.04, 0.225, 0.02], [4.2, 0.04, 0.225, 0.02], [4.38, 0.2, 0.05, 0.12], [4.55, 0.04, 0.225, 0.02], [4.8, 0.04, 0.225, 0.02], [4.95, 0.2, 0.3, 0]]); tilt = (bump(v, 3.95, 0.5) + bump(v, 4.5, 0.4)) * 0.7; }
    else { tool = 'knife'; inCook = false; show = between(v, 5.15, 5.35) * (1 - between(v, 6.75, 7.0));
      at = path(v, [[5.1, 0.27, 0.26, 0], [5.4, cuts[0], 0.24, 0], [5.6, cuts[0], 0.05, 0.03], [5.82, cuts[0], 0.24, -0.02], [5.92, cuts[1], 0.24, 0], [6.1, cuts[1], 0.05, 0.03], [6.32, cuts[1], 0.24, -0.02], [6.42, cuts[2], 0.24, 0], [6.6, cuts[2], 0.05, 0.03], [7.0, 0.1, 0.3, 0]]); }
    tongs.visible = tool === 'tongs'; spoon.visible = tool === 'spoon'; knife.visible = tool === 'knife';
    setHand(tool);
    if (tool === 'knife') knife.rotation.y = -1.1;
    const frame = inCook ? cook : boardSide; frame.updateMatrix();
    rig.position.set(...at.map((x) => x * u)).applyMatrix4(frame.matrix); rig.quaternion.copy(frame.quaternion);
    rig.quaternion.multiply(q.setFromAxisAngle(tool === 'spoon' ? Z : X, tilt));
    // fades
    fPan(panK); fBoard(onBoard); fRig(show);
    fSteak(Math.min(sk, panK)); fButter(Math.min(bk, done ? 1 - T.out : 1, panK)); fGarn.forEach((f) => f(Math.min(garn, panK)));
    warm.set(0.75);
  } };
}
export const SCENES = { 'q-sizzling-steak': make };
