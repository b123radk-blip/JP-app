// 郵便局 post office (w1542430): straight on to an old post office counter, pigeonholes of letters behind. Loop 10 s: a
// customer's hand pushes a string-tied parcel over the counter (0.3..1.5); the clerk sets it on the dial scale (2.1..3.0, the
// needle swings), sticks two postage stamps in its corner (3.6..5.0), inks and thumps the rubber stamp on them (5.4..6.2): a
// round black postmark stays. Held 6.3..8.5: the stamped parcel on the scale. Then it slides off and drops into the mail sack.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { fader, glow } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { Y, PW, PH, PD, LEAN, counter, scale, parcel, postage, postmark, rubber, inkpad, tray, pigeonholes, sack, lamp, shade, settle } from './q-post-counter-parts.js';

const LOOP = 10, SIZE = 0.36;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), put = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); return o; };
  const holes = put(pigeonholes(u), 0, 0.04, -0.3), bag = put(sack(u), 0.32, 0, 0.0), light = put(lamp(u), 0.53, 1.0, -0.12);
  const warm = put(glow(u, { color: 0xc8813c, w: 1.4, h: 1.1, power: 1.6 }), 0.9, 0.6, -0.4); warm.set(0.25);
  const sc = scale(u); put(sc.group, 0.84, Y(-0.04), -0.04);
  const pad = put(inkpad(u), 1.27, Y(0.06), 0.07), tr = put(tray(u), 1.08, Y(0.17) + 0.012, 0.18); tr.rotation.x = 0.55;
  const box = parcel(u), stampGroup = rubber(u), mark = postmark(u);
  const marks = [postage(u, 0x6db6e8, 0x3f8a3a, 0xffd34a), postage(u, 0xf0b25a, 0x9a3f6a, 0xfff0b0)];
  const stuck = [postage(u, 0x6db6e8, 0x3f8a3a, 0xffd34a), postage(u, 0xf0b25a, 0x9a3f6a, 0xfff0b0)];
  const under = shade(u, 0.34, 0.2); under.rotation.x = LEAN;
  const fixed = settle([holes, bag, light, counter(u), pad, tr]);
  sc.group.updateMatrixWorld(true);
  const dial = new THREE.Group(); dial.position.copy(sc.group.position);
  for (const m of [...sc.group.children]) if (m.isMesh) dial.add(m);
  const dialFixed = settle([dial]);
  root.add(warm, fixed, dialFixed, light, sc.group, box, stampGroup, ...marks, under, put(shade(u, 0.3, 0.2), 0.84, Y(-0.04) + 0.003, -0.04));

  const mine = realHand(u, { side: 'L', size: SIZE, skin: 'warm', sleeve: 0x2f64b8, arm: 0.29 }), his = realHand(u, { side: 'R', size: SIZE, skin: 'light', sleeve: 0x21473a, cuff: 0xf0ead8, arm: 0.6 });
  root.add(mine.group, his.group);
  const mineFade = fader(mine.group);

  // where the parcel is (its middle), in units
  const P0 = V(0.56, Y(0.2) + PH / 2, 0.2), P1 = V(0.6, Y(0.11) + PH / 2, 0.11), PS = V(0.84, Y(-0.04) + 0.198 + PH / 2, -0.035), PE = V(0.5, Y(0) + PH / 2, 0), PF = V(0.31, 0.1, 0);
  const at = (v, out = V()) => {
    if (v < 2.15) return out.lerpVectors(P0, P1, EASE.smooth(between(v, 0.4, 1.45)));
    if (v < 8.6) { const k = EASE.smooth(between(v, 2.15, 3.0)); out.lerpVectors(P1, PS, k); out.y += Math.sin(Math.PI * k) * 0.09 - 0.01 * bump(v, 2.95, 0.3); return out; }
    if (v < 9.2) { const k = EASE.in(between(v, 8.6, 9.2)); out.lerpVectors(PS, PE, k); out.y = lerp(PS.y, PE.y, EASE.smooth(between(k, 0.15, 0.6))) + 0.025 * Math.sin(Math.PI * between(k, 0, 0.4)); return out; }
    const k = between(v, 9.2, 9.65); out.lerpVectors(PE, PF, k); out.x = lerp(PE.x, PF.x, EASE.out(k)); out.y = lerp(PE.y, PF.y, k * k); return out;
  };
  // on the parcel's front face
  const FACE = PD / 2 + 0.003, spots = [V(0.035, 0.048, FACE), V(0.106, 0.048, FACE)], MARK = V(0.07, 0.008, FACE + 0.006), BIG = 1.3;
  stuck.forEach((m, i) => { m.position.copy(spots[i]).multiplyScalar(u); m.scale.setScalar(BIG); box.add(m); });
  mark.position.copy(MARK).multiplyScalar(u); box.add(mark);
  const boxFade = fader(box);
  const inTray = [0, 1].map((i) => V((i ? 0.045 : -0.035), 0.02, 0.028).applyEuler(tr.rotation).add(V(1.08, Y(0.17) + 0.012, 0.18)));

  // the rubber stamp: on its pad, or in the hand, turned to face the parcel
  const HOME = V(1.27, Y(0.06) + 0.034, 0.07), ON = PS.clone().add(MARK);
  const stampAt = (v, out) => {
    const k = EASE.smooth(between(v, 5.45, 5.95)) - EASE.smooth(between(v, 6.35, 6.95)), hit = EASE.in(between(v, 5.98, 6.12)) - EASE.out(between(v, 6.22, 6.4));
    out.lerpVectors(HOME, V(ON.x + 0.004, ON.y, ON.z + 0.075), k); out.y += Math.sin(Math.PI * k) * 0.1; out.z += Math.sin(Math.PI * k) * 0.06 - hit * 0.06;
    return k;                                       // 0 upright .. 1 turned to the parcel
  };

  // ---- the two hands: keys of (time, pose, turn, which point of the hand, where it is) ----
  const Yv = V(0, 1, 0), Zv = V(0, 0, 1);
  const turn = (f, p) => { const y = V(...f).normalize(), z = V(...p); z.addScaledVector(y, -z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); };
  const pointOff = (h, pose, by) => { h.pose(pose); h.place({ by: 'wrist', at: [0, 0, 0], fingers: Yv, palm: Zv }); return h.point(by).sub(h.point('wrist')); };
  const track = (h, list) => {
    const keys = list.map(([t, pose, q, by, where, el]) => ({ t, pose, q: typeof q === 'function' ? q : () => q, off: pointOff(h, pose, by), where, el: V(...el).multiplyScalar(u) }));
    const w0 = V(), w1 = V(), q = new THREE.Quaternion(), e = V(), f = V(), o = V(), palm = V();
    const wrist = (k, v, out) => out.copy(k.where(v)).multiplyScalar(u).sub(o.copy(k.off).applyQuaternion(k.q(v)));
    return (v) => {
      let i = 0; while (i < keys.length - 2 && v >= keys[i + 1].t) i++;
      const a = keys[i], b = keys[i + 1], k = EASE.smooth(between(v, a.t, b.t));
      h.pose(a.pose, b.pose, k); wrist(a, v, w0).lerp(wrist(b, v, w1), k); q.slerpQuaternions(a.q(v), b.q(v), k); e.lerpVectors(a.el, b.el, k).add(w0);
      h.place({ by: 'wrist', at: w0, fingers: f.copy(Yv).applyQuaternion(q), palm: palm.copy(Zv).applyQuaternion(q), elbow: e });
    };
  };
  const fix = (p) => () => p, tmp = V(), rel = (x, y, z) => (v) => at(v, tmp).clone().add(V(x, y, z));

  // the customer: palm against the parcel's left side
  const cq = turn([0.4, 0.35, -0.85], [0.85, 0, 0.4]), cel = [-0.34, -0.3, 0.22], side = rel(-PW / 2 - 0.006, -0.03, 0.01);
  const customer = track(mine, [[0, 'flat', cq, 'palm', side, cel], [1.5, 'flat', cq, 'palm', side, cel], [2.2, 'relaxed', cq, 'palm', fix(V(0.34, 0.2, 0.45)), cel],
    [9.3, 'relaxed', cq, 'palm', fix(V(0.34, 0.2, 0.45)), cel], [LOOP, 'flat', cq, 'palm', () => P0.clone().add(V(-PW / 2 - 0.006, -0.03, 0.01)), cel]]);

  // the clerk
  const open = his.pinch((PD + 0.09) * u), shut = his.pinch((PD + 0.028) * u), knob = his.pinch(0.07 * u), wideKnob = his.pinch(0.16 * u);
  const pinchQ = (() => { const F = V(-0.3, -0.92, -0.05).normalize(), q = turn(F.toArray(), [-1, 0, 0]);
    his.pose(shut); his.place({ by: 'wrist', at: [0, 0, 0], fingers: F, palm: Zv.clone().applyQuaternion(q) });
    const a = his.point('index').sub(his.point('thumb')); a.addScaledVector(F, -a.dot(F)).normalize(); const d = V(0, 0, -1); d.addScaledVector(F, -d.dot(F)).normalize();
    return new THREE.Quaternion().setFromAxisAngle(F, Math.atan2(V().crossVectors(a, d).dot(F), a.dot(d))).multiply(q); })();
  const restQ = turn([-1, -0.15, -0.2], [0, -1, 0.1]), tapQ = turn([-0.85, -0.2, -0.48], [0, -1, 0.3]);
  const R = [0.5, 0.1, 0.14], U2 = [0.3, 0.4, 0.1], rest = fix(V(1.34, 0.52, 0.2));
  const grab = (dy) => rel(0.075, dy, 0), face = (i) => () => PS.clone().add(spots[i]).add(V(0, 0, 0.006)), back = (i, z) => () => PS.clone().add(spots[i]).add(V(0.03, 0.02, z));
  const tilted = (k) => new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2 * k, 1.15 * k, 0, 'YXZ')), gripQ = pinchQ;
  const gripped = (v) => { const p = V(), a = stampAt(v, p); return p.add(V(0, 0.128, 0).applyQuaternion(tilted(a))); };
  const lifted = (dx, dy, dz) => (v) => gripped(v).add(V(dx, dy, dz));
  const pushAt = rel(PW / 2 + 0.008, 0, 0), pushQ = turn([-0.9, 0.25, -0.35], [-1, -0.2, 0.2]);
  const clerk = track(his, [[0, 'relaxed', restQ, 'palm', rest, R], [1.45, 'relaxed', restQ, 'palm', rest, R],
    [1.9, open, pinchQ, 'pinch', grab(0.14), U2], [2.15, shut, pinchQ, 'pinch', grab(0.035), U2], [3.05, shut, pinchQ, 'pinch', grab(0.035), U2], [3.2, open, pinchQ, 'pinch', grab(0.14), U2],
    [3.6, 'point', tapQ, 'index', fix(inTray[0]), R], [3.7, 'point', tapQ, 'index', fix(inTray[0]), R], [4.1, 'point', tapQ, 'index', face(0), R], [4.2, 'point', tapQ, 'index', face(0), R],
    [4.55, 'point', tapQ, 'index', fix(inTray[1]), R], [4.65, 'point', tapQ, 'index', fix(inTray[1]), R], [5.0, 'point', tapQ, 'index', face(1), R], [5.08, 'point', tapQ, 'index', face(1), R],
    [5.25, wideKnob, gripQ, 'pinch', lifted(0.02, 0.09, 0), U2], [5.45, knob, gripQ, 'pinch', gripped, U2], [6.95, knob, gripQ, 'pinch', gripped, U2], [7.2, wideKnob, gripQ, 'pinch', lifted(0.02, 0.09, 0), U2],
    [7.65, 'relaxed', restQ, 'palm', rest, R], [8.1, 'relaxed', restQ, 'palm', rest, R], [8.55, 'flat', pushQ, 'palm', pushAt, R], [9.15, 'flat', pushQ, 'palm', pushAt, R], [9.6, 'relaxed', restQ, 'palm', rest, R], [LOOP, 'relaxed', restQ, 'palm', rest, R]]);

  const p = V(), tip = V(), qt = new THREE.Quaternion().setFromEuler(new THREE.Euler(tr.rotation.x - Math.PI / 2, 0, 0)), q0 = new THREE.Quaternion();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    at(v, p); box.position.copy(p).multiplyScalar(u); box.rotation.z = 0.6 * between(v, 9.15, 9.5);
    const shown = Math.min(between(v, 0, 0.35), 1 - between(v, 9.5, 9.75)); boxFade(shown); box.visible = shown > 0.01;
    under.position.set(p.x * u, (Y(p.z) + 0.003) * u, p.z * u); under.visible = v < 2.25 || (v > 9.0 && v < 9.2);
    customer(v); const me = v < 5 ? 1 - between(v, 1.8, 2.3) : between(v, 9.35, 9.9); mineFade(Math.max(me, v < 0.01 ? 1 : 0)); mine.group.visible = me > 0.01 || v < 0.01;
    clerk(v);
    // the scale takes the weight: plate down, needle swings over and settles
    const load = EASE.smooth(between(v, 2.85, 3.05)) * (1 - between(v, 8.62, 8.85));
    sc.plate.position.y = -0.012 * load * u;
    sc.needle.rotation.z = lerp(2.0, -0.65, load) + 0.55 * wobble(v, 3.0, 1.2, 2.6) - 0.3 * wobble(v, 8.8, 0.8, 2.4) - 0.05 * bump(v, 6.1, 0.2);
    // the two postage stamps: in the tray, on the fingertip, then on the parcel
    marks.forEach((m, i) => {
      const t0 = i ? 4.62 : 3.68, t1 = i ? 5.05 : 4.15, k = between(v, t0, t1 - 0.05);
      stuck[i].visible = v >= t1 && v < 9.75;
      m.visible = v < t1 || v >= 9.75;
      m.position.copy(inTray[i]).multiplyScalar(u); m.quaternion.copy(qt); m.scale.setScalar(v >= 9.75 ? Math.max(0.01, between(v, 9.75, 9.95)) : lerp(1, BIG, EASE.smooth(k)));
      if (v >= t0 && v < t1) { tip.copy(his.point('index')); tip.z += 0.004 * u; m.position.lerp(tip, EASE.smooth(Math.min(1, k * 6))); m.quaternion.slerp(q0, EASE.smooth(k)); }
    });
    // the rubber stamp and the mark it leaves
    const a = stampAt(v, p); stampGroup.position.copy(p).multiplyScalar(u); stampGroup.quaternion.copy(tilted(a));
    mark.visible = v >= 6.11 && v < 9.75;
    light.children[0].material.uniforms.k.value = 0.45 + 0.03 * Math.sin((v / LOOP) * Math.PI * 2);
  } };
}
export const SCENES = { 'q-post-counter': make };
