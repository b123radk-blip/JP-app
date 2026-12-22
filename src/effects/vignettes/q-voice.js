// 声 voice (w1380440): a big toy child's head in profile, cut open at the throat, talks. The two bands in its throat quiver and glow, a mint-green ribbon
// rises from them and flows out through the moving lips. 3.2 s the bands stop, the mouth shuts and the ribbon runs out;
// 5 s they quiver again and the ribbon comes back up and out. Loop 8 s, ends (and starts) with the voice flowing.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { head, shoulders, bands, ribbon } from './q-voice-parts.js';

const LOOP = 8;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const bust = new THREE.Group(); bust.name = 'bust'; bust.position.copy(L(-0.03, 0, 0)); group.add(bust);
  const H = head(u), B = bands(u), R = ribbon(u);
  bust.add(shoulders(u), H.group, B.group, R.group);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;              // v: seconds into the loop
    const on = 1 - inOut(v, 3.05, 0.3, 4.85, 0.3);                    // voicing
    const q = Math.sin(v * Math.PI * 2 * 9);                          // 72 quivers a loop
    const gone = between(v, 3.15, 4.35), back = between(v, 5.05, 6.5);
    const from = v < 5 ? gone : 0, to = v < 5 ? 1 : back;
    const talk = 0.6 + 0.4 * Math.sin(v * Math.PI * 2 * 13 / LOOP + 0.6);
    H.step(0.23 * on * talk, bump(v, 4.45, 0.3));
    B.step(on, q);
    R.step(from, to, v);
  } };
}
export const SCENES = { 'q-voice': make };
