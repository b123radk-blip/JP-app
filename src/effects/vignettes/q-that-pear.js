// それ that, by you (w1006970): a still life. Across the table the listener's left hand lies beside a pear. Our right hand
// comes in, stops well short and points: the warm light comes up on that pear. The other hand's fingers lift, it takes
// the pear, tilts it to us (this one?), the finger dips once: yes. Loop 9 s: point 0.4-1.5, light 1.6, fingers 2.2,
// take 3.0, lift and tilt 3.2-4.4, dip 4.5, hold 4.8-6.9, put down 6.9-7.8, away 7.9-8.9.
import { acts, bump, lerp } from './timeline.js';
import { between } from './helpers.js';
import { handPlay } from '../pieces/hand-moves.js';
import { tableY, pearRadius } from './q-this-pear-parts.js';
import { V, ss, stillSet, laid, speaker, listener } from './q-that-pear-parts.js';

const LOOP = 9, H = 0.28, P = [0.53, -0.07];

function make(ctx, spec, stage) {
  const S = stillSet(ctx, stage), { u, group, L, disc } = S;
  const pool = disc(P[0], P[1], 0.55, 0.38, 0xd88a34, { add: true, core: 0.05, opacity: 0 }, 0.012, 'pool');
  const thing = laid(S, group, P[0], P[1], H, 'pear');
  const them = listener(u); group.add(them.group);
  const me = speaker(u); group.add(me.group);
  const y0 = tableY(P[1]) - 0.018, rest = [P[0] + 0.21, tableY(P[1] - 0.03) + 0.03, P[1] - 0.03];
  const home = [P[0], y0, P[1]], shown = [P[0] + 0.02, y0 + 0.09, P[1] + 0.07];
  const play = handPlay(them, { u, L, rest, restPose: 'rest', fingers: [-0.2, -0.55, 0.81], palm: [0, -0.81, -0.58], moves: [
    { t: 2.45, do: 'rest', at: [rest[0], rest[1] + 0.05, rest[2]], pose: 'open' },
    { t: 3.15, do: 'pick', what: thing, at: [P[0], y0 + 0.3 * H, P[1]], r: pearRadius(0.3) * H, fingers: [-0.22, -0.45, 0.86], palm: [-0.96, 0, -0.25], quick: 0.4 },
    { t: 3.85, do: 'carry', to: shown },
    { t: 3.9, do: 'tilt', angle: 0.34, axis: [1, 0, 0.15], until: 6.4 },
    { t: 7.5, do: 'put', to: home },
    { t: 8.6, do: 'rest', at: rest, quick: 0.65 },
  ] });
  // our hand: the index tip well short of the pear, aimed at it
  const tip = L(0.93, 0.37, 0.17), mid = V(0, 0.45 * H * u, 0), away = V(0.3, -0.14, 0.1).multiplyScalar(u);

  const back = V(0.08, 0.31, -0.5).multiplyScalar(u);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, go = (a, b) => ss(between(v, a, b));
    play(v);
    // the sleeve leads from one steady offset behind the wrist, whatever the hand is doing
    const wrist = them.point('wrist'), q = them.group.quaternion;
    them.place({ at: wrist, by: 'wrist', fingers: V(0, 1, 0).applyQuaternion(q), palm: V(0, 0, 1).applyQuaternion(q), elbow: wrist.clone().add(back) });
    const k = go(0.4, 1.5) * (1 - go(7.9, 8.9)), dip = bump(v, 4.6, 0.55);
    const aim = thing.position.clone().add(mid).sub(tip).normalize();   // the finger stays on the pear as it rises
    const at = tip.clone().addScaledVector(away, 1 - k); at.y -= 0.04 * u * dip; at.addScaledVector(aim, 0.02 * u * dip);
    const f = aim.clone(); f.y -= 0.3 * dip; f.normalize();
    me.pose('point');
    me.place({ at, by: 'index', fingers: f, palm: [-0.3, -0.93, -0.15], elbow: at.clone().addScaledVector(f, -0.75 * u).add(V(0.03 * u, -0.05 * u, 0.03 * u)) });
    const light = go(1.6, 2.1) * (1 - go(7.9, 8.8)), lift = (thing.position.y - L(0, y0, 0).y) / (0.09 * u);
    thing.userData.skin.uLight.value = light;
    pool.material.uniforms.uA.value = lerp(0, 0.6, light) * (1 - 0.3 * lift);
    thing.userData.shadow.material.uniforms.uA.value = 0.85 - 0.4 * lift;
  } };
}
export const SCENES = { 'q-that-pear': make };
