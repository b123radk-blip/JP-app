// ネクタイ necktie (w1092820): a man's chest as in a tailor's mirror. 10 s loop. 0.0 the red tie hangs loose and crooked,
// top button showing. 0.5 two hands come in; 1.7-3.2 one holds the narrow end while the other slides the knot up between
// the collar points (dimple). 3.4-4.1 the narrow end is tucked behind; 3.8-4.7 one stroke down the blade. 5.2-7.5 the
// perfect tie alone, light running along the weave. 7.4-9.4 the hands return and loosen it in two pulls; 10 = 0.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fader } from './scene-kit.js';
import { bust, necktie, narrowTip, chestZ } from './q-necktie-knot-parts.js';

const LOOP = 10, CX = 0.8;
const ease = (v, a, b) => EASE.smooth(between(v, a, b));

function state(v) {
  const tight = ease(v, 1.7, 3.2) - 0.5 * ease(v, 8.2, 8.7) - 0.5 * ease(v, 8.85, 9.35);
  return {
    tight, ky: lerp(0.645, 0.805, tight), kx: lerp(0.026, 0, tight), tilt: lerp(0.25, 0, tight),
    tuck: ease(v, 3.3, 4.0) - ease(v, 7.95, 8.4), smooth: between(v, 3.85, 4.65) - between(v, 8.2, 8.9),
    run: lerp(0.95, -0.1, between(v, 5.0, 7.6) * 2 % 1), shine: between(v, 4.9, 5.2) * (1 - between(v, 7.3, 7.6)),
  };
}
const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const body = new THREE.Group(); body.name = 'chest'; body.position.copy(L(CX, 0, 0)); group.add(body);
  const shirt = bust(u); shirt.scale.setScalar(1); body.add(shirt);
  const tie = necktie(u); body.add(tie.mesh);
  const opts = { size: 0.33, skin: 'light', sleeve: 0x3b404c, cuff: 0xf2f2ee, arm: 0.34 };
  const hold = realHand(u, { side: 'R', ...opts }), work = realHand(u, { side: 'L', ...opts }); group.add(hold.group, work.group);
  const fadeHold = fader(hold.group), fadeWork = fader(work.group);
  const P = (x, y, z) => L(CX + x, y, z);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, s = state(v);
    tie.set(s);
    // the hand on the viewer's left: the narrow end
    const tip = narrowTip({ ...s, tuck: Math.min(s.tuck, 0.35) }), inH = Math.max(ease(v, 0.5, 1.4) - ease(v, 3.45, 4.05), ease(v, 7.3, 8.0) - ease(v, 9.35, 9.95));
    const hx = tip[0] - 0.004, hy = tip[1] + 0.04, away = 1 - inH;
    hold.pose('relaxed', hold.pinch(0.016 * u), ease(v, 1.1, 1.45) - ease(v, 3.4, 3.7) + ease(v, 7.65, 8.0) - ease(v, 9.35, 9.6));
    const hAt = P(hx - 0.14 * away, hy - 0.04 * away, chestZ(hx, hy) + 0.055 + 0.12 * away);
    const hF = [0.85, 0.35, -0.4], hPalm = [0.25, -0.2, -1];
    hold.place({ at: hAt, by: 'pinch', fingers: hF, palm: hPalm });
    hold.place({ at: hAt, by: 'pinch', fingers: hF, palm: hPalm, elbow: hold.point('wrist').add(new THREE.Vector3(-0.3 * u, -0.1 * u, 0.12 * u)) });
    fadeHold(Math.min(1, inH * 1.6));
    // the hand on the viewer's right: the knot, then one stroke down the blade
    const inW = Math.max(ease(v, 0.7, 1.55) - ease(v, 4.75, 5.4), ease(v, 7.4, 8.15) - ease(v, 9.4, 10.0)), off = 1 - inW;
    const toBlade = ease(v, 3.25, 3.8) - ease(v, 5.6, 6.6), down = ease(v, 3.85, 4.75) - ease(v, 5.6, 6.6);
    const kn = [s.kx + 0.033, s.ky - 0.028, chestZ(0.05, s.ky) + 0.075];
    const by = lerp(0.62, 0.34, down), bl = [0.045, by, chestZ(0.05, by) + 0.068];
    const at = mix(kn, bl, toBlade); at[2] += 0.07 * Math.sin(Math.PI * between(v, 3.25, 3.8));
    const wAt = P(at[0] + 0.14 * off, at[1] - 0.05 * off, at[2] + 0.12 * off);
    const wF = mix([-0.85, 0.3, -0.4], [-0.9, 0.35, -0.2], toBlade), wPalm = mix([-0.25, -0.2, -1], [0, 0, -1], toBlade);
    const grab = ease(v, 1.3, 1.65) - ease(v, 3.2, 3.45) + ease(v, 7.85, 8.15) - ease(v, 9.38, 9.6);
    const flatK = ease(v, 3.3, 3.75) - ease(v, 5.6, 6.6);
    work.pose(flatK > 0 ? 'relaxed' : 'relaxed', flatK > 0 ? 'rest' : work.pinch(0.066 * u), flatK > 0 ? flatK : grab);
    if (v > 3.2 && v < 3.45) work.pose(work.pinch(0.066 * u), 'relaxed', ease(v, 3.2, 3.45));
    const by2 = toBlade > 0.5 ? 'index' : 'pinch';
    work.place({ at: wAt, by: 'pinch', fingers: wF, palm: wPalm });
    if (toBlade > 0) { const a = work.point('pinch').sub(work.point('palm')); wAt.add(a.multiplyScalar(0.8 * toBlade)); work.place({ at: wAt, by: 'pinch', fingers: wF, palm: wPalm }); }
    work.place({ at: wAt, by: 'pinch', fingers: wF, palm: wPalm, elbow: work.point('wrist').add(new THREE.Vector3(0.3 * u, -0.12 * u, 0.12 * u)) });
    fadeWork(Math.min(1, inW * 1.6));
  } };
}
export const SCENES = { 'q-necktie-knot': make };
