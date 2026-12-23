// どれ which one (w1009290): a still life. Three equal pears side by side in one even light. Our right hand, index out,
// hovers over the first, the second, the third, goes back to the second, wavers between two, then opens palm up in the
// air: which? Nothing is touched. Loop 9 s: in 0.2-1.1, over 1 to 1.6, 2 at 2.3, 3 at 3.2, back 4.0, waver 4.3-5.5,
// open 5.5-6.2, hold 6.2-8.0, away 8.1-9.
import { acts } from './timeline.js';
import { between } from './helpers.js';
import { tableY } from './q-this-pear-parts.js';
import { V, ss, stillSet, laid, speaker } from './q-that-pear-parts.js';

const LOOP = 9, H = 0.3, X = [0.43, 0.73, 1.03], Z = -0.02;

function make(ctx, spec, stage) {
  const S = stillSet(ctx, stage), { u, group, set, L, disc } = S;
  disc(X[1], Z, 1.05, 0.5, 0xa86a2c, { add: true, core: 0.4, opacity: 0.3 }, 0.01, 'even-light');
  X.forEach((x, i) => { const p = laid(S, set, x, Z, H, `pear-${i}`); p.rotation.y = [0.5, -0.4, 0.2][i]; p.userData.skin.uLight.value = 0.35; });
  const h = speaker(u); group.add(h.group);
  const top = tableY(Z) + H * 1.08;
  const over = X.map((x) => L(x + 0.015, top + 0.07, Z + 0.05)), start = L(1.34, top - 0.02, 0.24), open = L(0.77, top + 0.17, 0.15);
  const point = V(-0.5, -0.16, -0.85).normalize(), give = V(-0.7, 0.14, -0.7).normalize();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, go = (a, b) => ss(between(v, a, b));
    const hop = (a, b, from, to) => { const k = go(a, b); const p = from.clone().lerp(to, k); p.y += 0.06 * u * Math.sin(Math.PI * k); return [p, k]; };
    let at = start.clone().lerp(over[0], go(0.2, 1.1));
    if (v > 1.7) at = hop(1.7, 2.3, over[0], over[1])[0];
    if (v > 2.6) at = hop(2.6, 3.2, over[1], over[2])[0];
    if (v > 3.5) at = hop(3.5, 4.15, over[2], over[1])[0];
    // wavering: a little toward the first, back, a little toward the third, back, each smaller and slower
    if (v > 4.3 && v < 5.5) { const s = (v - 4.3) / 1.2; at.x -= 0.13 * u * Math.sin(s * Math.PI * 3) * (1 - 0.35 * s) * Math.sin(Math.PI * s) ** 0.3; }
    const k = go(5.5, 6.2), back = go(8.1, 9);
    const p = at.clone().lerp(open, k); p.y += 0.012 * u * Math.sin(Math.PI * between(v, 6.4, 7.6) * 2) * k;
    p.lerp(start, back);
    const f = point.clone().lerp(give, k * (1 - back)).normalize();
    const palm = V(-0.25, -0.95, 0).lerp(V(-1, 0, 0.2), ss(Math.min(1, k * 2))).lerp(V(-0.05, 0.5, 0.86), ss(Math.max(0, k * 2 - 1))).lerp(V(-0.25, -0.95, 0), back).normalize();
    h.pose('point', 'open', k * (1 - back));
    const hold = k * (1 - back);
    // by the fingertip while pointing, by the palm once open
    h.place({ at: p, by: 'index', fingers: f, palm });
    const wp = h.group.position.clone();
    h.place({ at: p, by: 'palm', fingers: f, palm });
    wp.lerp(h.group.position, hold);
    const wrist = (() => { h.group.position.copy(wp); return h.point('wrist'); })();
    h.place({ at: wrist, by: 'wrist', fingers: f, palm, elbow: wrist.clone().addScaledVector(f, -0.4 * u).add(V(0.27 * u, (hold * 0.07 - 0.24) * u, 0.04 * u)) });
  } };
}
export const SCENES = { 'q-which-pear': make };
