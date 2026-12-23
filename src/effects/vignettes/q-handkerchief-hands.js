// ハンカチ handkerchief (w1096420): at a garden tap two wet hands come out of the water (0-1.4), the tap turns off (1.4). A
// folded light-blue handkerchief flies in from the right and opens in the air (1.6-2.8), settles over the left hand, the
// right hand presses and rubs and dark wet patches come (3.0-4.6). Both hands lift it by its upper corners, fully open with
// the light through it (5.4-8.0, the key picture), it folds in half and quarter onto the open palm (8.3-9.3), flies off and
// the hands go back under the running water. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, shadow } from './scene-kit.js';
import { basin, tap, stream, handkerchief } from './q-handkerchief-hands-parts.js';
const LOOP = 10;
const V = (x, y, z) => new THREE.Vector3(x, y, z), sm = (x) => x * x * (3 - 2 * x);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const bowl = put(basin(u), 0.74, 0, -0.04); bowl.rotation.x = 0.2;
  const faucet = put(tap(u, 0.5, 0.86), 1.24, 0, -0.34);
  const water = put(stream(u, 0.64), 0.74, 0.81, -0.04);
  put(shadow(u, { w: 0.8, d: 0.4 }), 0.82, 0.005, -0.05);
  const light = put(glow(u, { color: 0xfff2cc, w: 0.95, h: 0.85 }), 0.74, 0.6, -0.18);
  const cloth = handkerchief(u); group.add(cloth);
  const hand = (side) => { const h = realHand(u, { side, size: 0.29, skin: 'light', sleeve: side === 'L' ? 0x56749c : 0x56749c, cuff: 0xf2f2ee, arm: 0.34 }); group.add(h.group); return h; };
  const hL = hand('L'), hR = hand('R');
  const drops = many([[G.sphere(0.008 * u, 0, 0, 0, 1, 1.45, 1), 0xd8f2ff]], 46, 0.9); group.add(drops); drops.userData.flies = true;

  // the hands: keys [t, pose, by, place, fingers, palm, elbow offset]; wrists are worked out once
  const rig = (h, keys) => {
    const K = keys.map(([t, pose, by, at, f, p, el]) => {
      const fingers = V(...f).normalize(), palm = V(...p).normalize(), pz = pose === 'pinch' ? h.pinch(0.006 * u) : pose;
      const elbow = V(...el).normalize().multiplyScalar(0.6 * u);
      h.pose(pz); h.place({ at: L(...at), by, fingers, palm });
      return { t, pose: pz, wrist: h.point('wrist').clone(), fingers, palm, elbow };
    });
    const f = V(), p = V(), w = V(), e = V();
    return (v, dx = 0, dy = 0) => {
      let i = 0; while (i < K.length - 2 && v >= K[i + 1].t) i++;
      const a = K[i], b = K[i + 1], k = sm(between(v, a.t, b.t));
      f.copy(a.fingers).lerp(b.fingers, k).normalize(); p.copy(a.palm).lerp(b.palm, k).normalize(); w.copy(a.wrist).lerp(b.wrist, k); w.x += dx * u; w.y += dy * u;
      h.pose(a.pose, b.pose, k); e.copy(w).add(a.elbow).lerp(V().copy(w).add(b.elbow), k);
      h.place({ at: w, by: 'wrist', fingers: f, palm: p, elbow: e });
    };
  };
  const wash = { L: ['relaxed', 'palm', [0.66, 0.52, -0.02], [0.75, 0.45, -0.35], [0.75, -0.1, 0.65], [-0.8, -0.45, 0.35]], R: ['relaxed', 'palm', [0.82, 0.52, -0.02], [-0.75, 0.45, -0.35], [-0.75, -0.1, 0.65], [0.8, -0.45, 0.35]] };
  const dry = { L: ['flat', 'palm', [0.67, 0.43, 0.06], [1, 0.15, -0.15], [0, 0.85, 0.5], [-1, -0.25, 0.2]], R: ['relaxed', 'palm', [0.76, 0.52, 0.09], [-1, -0.12, -0.2], [0, -1, 0.1], [1, 0.35, 0.2]] };
  const lift = { L: ['pinch', 'pinch', [0.485, 0.87, 0.04], [0.8, 0.6, -0.1], [0.3, -0.45, -0.85], [-0.75, -0.65, 0.15]], R: ['pinch', 'pinch', [0.995, 0.87, 0.04], [-0.8, 0.6, -0.1], [-0.3, -0.45, -0.85], [0.75, -0.65, 0.15]] };
  const give = ['flat', 'palm', [0.71, 0.46, -0.02], [1, 0.06, -0.45], [0, 0.72, 0.7], [-1, -0.4, 0.25]], under = ['relaxed', 'palm', [0.6, 0.5, -0.24], [0.9, 0.4, -0.2], [0, 0.95, 0.3], [-0.9, -0.55, -0.1]], away = ['relaxed', 'palm', [1.12, 0.6, 0.1], [-0.8, 0.3, -0.3], [-0.3, -0.9, 0.2], [0.9, -0.35, 0.3]];
  const K = (t, a) => [t, ...a];
  const left = rig(hL, [K(0, wash.L), K(1.4, wash.L), K(2.3, dry.L), K(4.4, dry.L), K(5.3, lift.L), K(7.6, lift.L), K(8.0, under), K(8.45, give), K(9.55, give), K(10, wash.L)]);
  const right = rig(hR, [K(0, wash.R), K(1.4, wash.R), K(2.1, away), K(2.75, away), K(3.25, dry.R), K(4.4, dry.R), K(5.3, lift.R), K(7.7, lift.R), K(8.4, away), K(9.4, away), K(10, wash.R)]);

  const s = 0.262 * u, C = V(), X = V(), Y = V(), Z = V(), pL = V(), pR = V(), palmL = V(), t1 = V(), t2 = V(), t3 = V();
  // flat cloth round C with axes X, Y (front Z), folded in half (f1: top down) and quarter (f2: right over left)
  const folded = (a, b, o, f1, f2, wave) => {
    let x = a * s, y = b * s, z = 0;
    if (b > 0 && f1 > 0) { const th = f1 * Math.PI; y = b * s * Math.cos(th); z += b * s * Math.sin(th) * 0.7 + 0.006 * u * f1; }
    if (a > 0 && f2 > 0) { const th = f2 * Math.PI; x = a * s * Math.cos(th); z += a * s * Math.sin(th) * 0.7 + 0.012 * u * f2; }
    x += s * 0.5 * f2; y += s * 0.5 * f1; z += wave * 0.022 * u * Math.sin(a * 3.1 + b * 2.3 + wave * 9);
    return o.copy(C).addScaledVector(X, x).addScaledVector(Y, y).addScaledVector(Z, z);
  };
  let rub = 0;
  // over the left hand: the middle rests on the palm, the rest hangs down round it
  const draped = (a, b, o) => {
    const hang = (q, r) => { const e = Math.max(0, Math.abs(q) - r); return [Math.sign(q) * (Math.min(Math.abs(q), r) + e * 0.55), e]; };
    const [x, ex] = hang(a * s * 1.05, 0.11 * u), [z, ez] = hang(b * s, 0.075 * u);
    const fall = Math.hypot(ex, ez * 0.85), rip = 0.016 * u * Math.sin(a * 8 + b * 3) * Math.min(1, fall / (0.08 * u));
    const scr = 0.016 * u * Math.sin(a * 11 + rub * 2) * Math.sin(b * 9 - rub) * Math.abs(rub);
    return o.set(palmL.x + x + rip * 0.4 + rub * 0.02 * u * (1 - Math.abs(a)), palmL.y + 0.02 * u - fall * 0.8 - z * 0.3 + scr, palmL.z - z * 0.95 * 1 + rip + ez * 0.35);
  };
  // hanging between the two pinches
  let sway = 0;
  const hung = (a, b, o) => {
    const k = (a + 1) / 2, d = (1 - b) * s;
    o.copy(pL).lerp(pR, k);
    o.y -= d + 0.02 * u * (1 - a * a) * (0.4 + 0.6 * b * b);
    o.z += 0.022 * u * Math.sin(a * 4.2 + sway) * (1 - b) * 0.5 + 0.008 * u * Math.sin(b * 5 - sway * 2);
    return o;
  };
  const axes = (nx, ny, nz, roll) => { Z.set(nx, ny, nz).normalize(); X.set(Math.cos(roll), Math.sin(roll), 0); X.addScaledVector(Z, -X.dot(Z)).normalize(); Y.crossVectors(Z, X); };

  left(9); const home = hL.point('palm').clone();
  return { group, step(tt) {
    const A = acts(ctx, tt, LOOP), v = A.u < 0 ? 0 : A.v, TAU = Math.PI * 2;
    const washing = 1 - sm(between(v, 1.2, 1.7)) + sm(between(v, 9.6, 10));
    const sc = Math.sin(v * TAU * 2) * washing, rubbing = inOut(v, 3.25, 0.25, 4.3, 0.3);
    rub = Math.sin((v - 3.25) * TAU * 1.7) * rubbing;
    left(v, sc * 0.022, -sc * 0.01 - rubbing * Math.abs(rub) * 0.008);
    palmL.copy(hL.point('palm'));
    right(v, -sc * 0.022 - rub * 0.055, sc * 0.01 + 0.006 * rubbing);
    pL.copy(hL.point('pinch')); pR.copy(hR.point('pinch'));
    const spread = sm(between(v, 4.6, 5.25));   // until the hands have their corners, it opens between them
    if (spread < 1) { t1.copy(palmL).x += 0.02 * u; t1.y += 0.34 * u; pL.lerpVectors(t2.copy(t1).setX(t1.x - s), pL, spread); pR.lerpVectors(t2.copy(t1).setX(t1.x + s), pR, spread); }

    // the tap and the water
    const off = sm(between(v, 1.15, 1.55)), on = sm(between(v, 9.45, 9.9)), flow = 1 - off + on;
    faucet.userData.handle.rotation.y = (off - on) * 1.9;
    water.set(flow, v / LOOP);

    // the handkerchief
    const fly = EASE.out(between(v, 1.6, 2.7)), open1 = 1 - sm(between(v, 2.15, 2.65)), open2 = 1 - sm(between(v, 1.8, 2.3));
    const toDrape = sm(between(v, 2.6, 3.15)), toHung = sm(between(v, 4.4, 4.75)), toPalm = sm(between(v, 7.6, 8.4));
    const f1 = sm(between(v, 8.15, 8.65)), f2 = sm(between(v, 8.6, 9.05)), leave = sm(between(v, 9.45, 9.85));
    sway = v * TAU / LOOP * 4;
    const inAir = v < 3.2, onPalm = v >= 7.6;
    const show = v >= 1.55 && v < 9.86;
    cloth.visible = show; cloth.material.opacity = sm(between(v, 1.55, 1.85)) * (1 - leave);
    cloth.damp.value = sm(between(v, 3.3, 4.5)) * (1 - 0.35 * sm(between(v, 6, 9)));
    cloth.lit.value = inOut(v, 4.8, 0.6, 7.6, 0.4) * 0.45;
    if (show) {
      if (inAir) { C.copy(L(1.2, 0.72, 0.1)).lerp(t1.set(palmL.x, palmL.y + 0.17 * u, palmL.z + 0.03 * u), fly); C.y += 0.1 * u * Math.sin(Math.PI * fly); axes(0, 0.3 * fly, 1, 0.5 * (1 - fly)); }
      if (onPalm) { axes(0, 0.42, 0.9, 0.08); C.copy(home).lerp(palmL, sm(between(v, 8.1, 8.45))).addScaledVector(Z, 0.065 * u); C.y += 0.075 * u; C.x += 0.025 * u; C.x += 0.015 * u + leave * 0.4 * u; C.y += leave * 0.2 * u; }
      cloth.set((a, b, o) => {
        if (inAir) { folded(a, b, o, open1, open2, bump(v, 1.6, 1.4)); if (toDrape > 0) o.lerp(draped(a, b, t2), toDrape); return o; }
        if (toHung <= 0) return draped(a, b, o);
        if (toPalm >= 1) return folded(a, b, o, f1, f2, 0);
        hung(a, b, o);
        if (toHung < 1) { draped(a, b, t2).lerp(o, toHung); t2.z += 0.08 * u * Math.sin(Math.PI * toHung) * (1 - b * b); o.copy(t2); }
        if (onPalm) o.lerp(folded(a, b, t3, f1, f2, 0), toPalm);
        return o;
      });
    }
    light.set(0.12 + 0.3 * inOut(v, 4.9, 0.6, 7.6, 0.5), v / LOOP);

    // drops: shaken off the wet hands, and splashing where the water falls
    const wet = v < 3.4 ? 1 - sm(between(v, 2.6, 3.4)) : sm(between(v, 9.5, 9.9));
    for (let i = 0; i < 46; i++) {
      let x, y, z, k;
      if (i < 24) {                                   // off the hands
        const h = i % 2 ? hR : hL, p = h.point(i % 3 ? 'index' : 'palm'), f = ((v * (1.6 + rand(i, 1)) + rand(i, 2)) % 1);
        x = p.x + (rand(i, 3) - 0.5) * 0.09 * u; y = p.y - 0.02 * u - f * f * 0.26 * u; z = p.z + (rand(i, 4) - 0.3) * 0.05 * u; k = wet * Math.sin(Math.PI * Math.min(1, f * 1.1)) * (0.6 + rand(i, 5) * 0.6);
      } else {                                        // splash in the bowl
        const f = ((v * (2 + rand(i, 1)) + rand(i, 2)) % 1), a = rand(i, 3) * TAU, r = 0.02 + f * (0.04 + 0.08 * rand(i, 4)), o = L(0.74, 0.19, -0.02);
        x = o.x + Math.cos(a) * r * u; y = o.y + Math.sin(Math.PI * f) * 0.07 * u; z = o.z + Math.sin(a) * r * 0.6 * u; k = flow * (1 - f) * 0.9;
      }
      drops.set(i, x, y, z, k > 0.05 ? k : 0, 0);
    }
    drops.commit();
  } };
}
export const SCENES = { 'q-handkerchief-hands': make };
