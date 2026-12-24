// プレゼント present (w1116840): on the living-room floor stands a bicycle wrapped in red dotted paper with a giant silver
// bow, among ordinary parcels. 10 s: a cardigan hand pulls the last bow loop (0.5..1.2), ties a tiny bow on the wrapped bell
// (1.85..2.6), strokes the paper (3.2..3.9), the bell rings by itself, muffled (4.4..5.1), a finger hushes it (5.3..5.8),
// hold 6.4..10, when the loop loosens and the tiny bow goes back.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, fader } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import { FY, bicycle, wrappedBell, bow, silver, parcels, room } from './q-wrapped-bicycle-parts.js';
const LOOP = 10;
const KNOT = [0.805, 0.56, 0.075], TIP = [0.165, 0.1], BELL = [1.0, 0.765, 0.07], SPARE = [1.17, 0.02 + FY(0.27), 0.27];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = (o, p) => { o.position.copy(L(...p)); group.add(o); return o; };
  set(room(u), [0, 0, 0]); set(parcels(u), [0, 0, 0]); set(bicycle(u), [0, 0, 0]);
  const big = set(bow(u, silver(), { X: 0.185, Y: 0.14, w: 0.095 }), KNOT), bell = set(wrappedBell(u), BELL), tiny = set(bow(u, silver(), { X: 0.055, Y: 0.045, w: 0.028 }), SPARE);
  const tinyFade = fader(tiny);
  for (const [x, z, w] of [[0.47, 0.02, 0.45], [1.07, 0.02, 0.45], [0.27, 0.19, 0.28], [1.31, 0.14, 0.28]]) { const s = set(shadow(u, { w, d: 0.16 }), [x, FY(z) + 0.012, z]); s.rotation.x = 0.18; }
  const lamp = set(glow(u, { color: 0xffbe70, w: 0.75 }), [1.2, 1.0, -0.3]);
  const hum = set(glow(u, { color: 0xffe2a0, w: 0.26 }), [BELL[0], BELL[1], 0.02]);
  const loopTip = set(new THREE.Object3D(), [KNOT[0] + TIP[0] * 0.45, KNOT[1] + TIP[1] * 0.45, 0.1]);
  const smooth = set(new THREE.Object3D(), [0.7, 0.575, 0.08]);
  const hand = realHand(u, { side: 'R', size: 0.29, skin: 'light', sleeve: 0x5f7a52, cuff: 0x86a074, arm: 0.45 }); group.add(hand.group);
  const down = [-0.85, -0.42, -0.3], face = [0.1, -0.85, -0.45];
  const play = handPlay(hand, { u, L, rest: [1.38, 0.56, 0.22], fingers: down, palm: face, moves: [
    { t: 0.55, do: 'pick', what: loopTip, gap: 0.008, lift: 0.02 },
    { t: 1.2, do: 'put', to: [KNOT[0] + TIP[0], KNOT[1] + TIP[1], 0.1] },
    { t: 2.45, do: 'pick', what: tiny, gap: 0.012, fingers: [-0.5, -0.8, -0.3] },
    { t: 3.2, do: 'put', to: [BELL[0], BELL[1] + 0.055, BELL[2] + 0.02], fingers: down },
    { t: 4.25, do: 'push', what: smooth, to: [0.9, 0.58, 0.08], dur: 0.6, fingers: [-0.9, -0.25, -0.35] },
    { t: 5.45, do: 'rest', at: [1.34, 0.6, 0.2] },
    { t: 6.0, do: 'touch', at: [BELL[0] + 0.025, BELL[1] + 0.012, BELL[2] + 0.05], until: 6.4 },
    { t: 7.0, do: 'rest', at: [1.38, 0.56, 0.22] },
  ] });
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const tied = between(v, 0.55, 1.2), loose = between(v, 9.45, 9.98), k = lerp(0.45, 1, EASE.smooth(tied) * (1 - EASE.smooth(loose)));
    big.userData.loop.scale.set(k, k, 1);
    play(v);
    if (v > 9.55) tiny.position.copy(L(...SPARE));
    tinyFade(v < 9.55 ? 1 - between(v, 9.15, 9.55) : between(v, 9.55, 9.95));
    const ring = inOut(v, 5.1, 0.15, 5.75, 0.25), j = Math.sin(v * 38) * ring;
    bell.rotation.z = j * 0.3; bell.position.copy(L(BELL[0] + j * 0.012, BELL[1], BELL[2])); bell.scale.setScalar(1.15 + 0.12 * ring * Math.abs(Math.sin(v * 19)));
    if (v > 3.2 && v < 9.55) { tiny.position.copy(L(BELL[0] + j * 0.015, BELL[1] + 0.058, BELL[2] + 0.02)); tiny.rotation.z = j * 0.3; } else tiny.rotation.z = 0;
    big.rotation.z = Math.sin(v * 30) * 0.012 * ring;
    hum.set(0.55 * ring); lamp.set(0.4);
  } };
}
export const SCENES = { 'q-wrapped-bicycle': make };
