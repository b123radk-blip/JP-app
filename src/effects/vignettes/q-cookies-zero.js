// ゼロ zero (w2839962), "残りのクッキーはゼロです": a white plate on a blue table, seen from above, with four cookies.
// Loop 10 s: left hand takes one (0.7), right hand one (1.4), left again (2.1). Both come for the last one, stop (3.0),
// right "after you" (3.3), left "after you" (3.9), both grab (4.8), it breaks, each leaves with a half (5.0-5.8).
// A finger dabs up the last crumb (6.3). 7.1-9.2 the empty plate shines like a ring between two empty open palms.
// 9.3-10 the cookies fade back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import { tableTop, plate, cookie, crumb } from './q-cookies-zero-parts.js';

const LOOP = 10, TILT = -0.57, C = [0.89, 0.57, -0.05], UP = 0.842, BACK = 0.54;
// a point of the table (a right, b up the table, h above it) as a plan point
const P = (a, b, h = 0) => [C[0] + a, C[1] + b * UP + h * BACK, C[2] - b * BACK + h * UP];
// a direction in the same terms
const D = (a, b, h = 0) => [a, b * UP + h * BACK, -b * BACK + h * UP];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const board = new THREE.Group(); board.name = 'board'; board.position.copy(L(...C)); board.rotation.x = TILT; group.add(board);
  board.add(tableTop(u));
  const dish = plate(u); dish.group.position.z = 0.0 * u; board.add(dish.group);
  const make1 = (seed, half, a, b) => { const c = cookie(u, seed, half); c.position.copy(L(...P(a, b, 0.012))); c.rotation.x = TILT; group.add(c); return { c, home: c.position.clone(), q: c.quaternion.clone() }; };
  const one = make1(1, 0, -0.215, 0.02), two = make1(4, 0, 0.215, 0.02), three = make1(8, 0, 0.0, 0.215);
  const lh = make1(2, -1, 0.0, -0.05), rh = make1(2, 1, 0.0, -0.05);
  const crumbs = [[0.0, -0.05], [-0.1, 0.03], [0.09, -0.12], [0.06, 0.08], [-0.05, -0.15]].map(([a, b], i) => {
    const m = crumb(u, i); if (!i) m.scale.setScalar(1.5); m.position.copy(L(...P(a, b, 0.004))); m.rotation.x = TILT; group.add(m); return { m, home: m.position.clone() }; });

  const left = realHand(u, { side: 'L', size: 0.31, skin: 'light', sleeve: 0x2f7d5b, cuff: 0xf2efe6, arm: 0.66 });
  const right = realHand(u, { side: 'R', size: 0.31, skin: 'brown', sleeve: 0xd8892b, arm: 0.66 });
  group.add(left.group, right.group);
  // s: -1 for the left hand, 1 for the right one; fingers point inward and up the table
  const moves = (s, list) => {
    const over = { fingers: D(-s * 0.72, 0.68, -0.22), palm: D(-s * 0.1, 0.1, -1) };
    const open = { fingers: D(-s * 0.02, 1, 0.05), palm: D(0, -0.05, 1), elbow: D(-s * 0.22, -0.56, 0.12) };
    const offer = { fingers: D(-s * 0.8, 0.6, 0), palm: D(s * 0.1, 0.2, 1) };
    const away = { fingers: D(-s * 0.45, 0.88, -0.15), palm: D(0, 0.1, -1) };
    const gap = 0.036, at = (a, b) => P(a + s * 0.078, b, 0.03);
    const take = (t, o, a, b) => [{ t, do: 'pick', what: o.c, at: at(a, b), gap, ...over }, { t: t + 0.55, do: 'carry', to: P(s * 0.47, -0.2, 0.13), ...away }];
    const rest = (t, a, b, h, hand, pose, extra = {}) => ({ t, do: 'rest', at: P(a, b, h), pose, ...hand, ...extra });
    return handPlay(s < 0 ? left : right, { u, L, rest: P(s * 0.45, -0.3, 0.08), ...over, restPose: 'relaxed', moves: list({ take, rest, over, open, offer }) });
  };
  const lplay = moves(-1, ({ take, rest, over, open, offer }) => [
    ...take(0.7, one, -0.215, 0.02), ...take(2.05, three, 0.0, 0.215),
    rest(3.15, -0.24, -0.14, 0.09, over, 'open'), rest(3.75, -0.24, -0.14, 0.09, over, 'open'),
    rest(4.05, -0.27, -0.17, 0.1, offer, 'open'), rest(4.25, -0.21, -0.12, 0.1, offer, 'open', { quick: 0.2 }), rest(4.45, -0.26, -0.16, 0.1, offer, 'open', { quick: 0.2 }),
    ...[{ t: 5.15, do: 'pick', what: lh.c, at: P(-0.078, -0.05, 0.03), gap: 0.036, ...over }, { t: 5.7, do: 'carry', to: P(-0.45, -0.17, 0.14), ...over }],
    rest(6.45, -0.4, -0.2, 0.1, over, 'relaxed'), rest(7.3, -0.42, -0.1, 0.09, open, 'open', { quick: 0.7 }), rest(9.2, -0.42, -0.1, 0.09, open, 'open'),
  ]);
  const rplay = moves(1, ({ take, rest, over, open, offer }) => [
    ...take(1.4, two, 0.215, 0.02),
    rest(3.0, 0.24, -0.14, 0.09, over, 'open'), rest(3.3, 0.24, -0.14, 0.09, over, 'open'),
    rest(3.55, 0.26, -0.16, 0.1, offer, 'open'), rest(3.75, 0.2, -0.11, 0.1, offer, 'open', { quick: 0.2 }), rest(3.95, 0.25, -0.15, 0.1, offer, 'open', { quick: 0.2 }),
    rest(4.45, 0.26, -0.16, 0.1, over, 'open'),
    ...[{ t: 5.15, do: 'pick', what: rh.c, at: P(0.078, -0.05, 0.03), gap: 0.036, ...over }, { t: 5.7, do: 'carry', to: P(0.45, -0.17, 0.14), ...over }],
    { t: 6.5, do: 'tap', at: P(0.0, -0.05, 0.022), fingers: D(-0.55, 0.65, -0.55), palm: D(0, -0.2, -1) },
    rest(7.3, 0.42, -0.1, 0.09, open, 'open', { quick: 0.7 }), rest(9.2, 0.42, -0.1, 0.09, open, 'open'),
  ]);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    lplay(v); rplay(v);
    const back = between(v, 9.3, 9.85);
    // each taken cookie leaves with its hand and fades; at the end it fades in where it was
    const gone = (o, from) => {
      let k = 1 - between(v, from, from + 0.28);
      if (v > 9.25) { o.c.position.copy(o.home); o.c.quaternion.copy(o.q); k = back; }
      o.c.userData.fade(k);
    };
    crumbs.forEach(({ m, home }, i) => {
      m.position.copy(home);
      let k = between(v, 5.18, 5.3) * (1 - (i ? between(v, 6.45, 6.75) : between(v, 6.9, 7.15)));
      if (!i && v > 6.52) m.position.copy(rplayTip(v));
      m.visible = k > 0.01; m.scale.setScalar((i ? 1 : 1.5) * k);
    });
    gone(one, 1.3); gone(three, 2.65); gone(two, 2.0); gone(lh, 5.8); gone(rh, 5.8);
    const shine = inOut(v, 7.1, 0.7, 9.1, 0.5);
    dish.set(shine * (0.88 + 0.12 * Math.sin((v - 7) * 3)));
  } };
  // the last crumb rides on the finger pad as it lifts
  function rplayTip(v) { rplay(v); return right.point('index'); }
}
export const SCENES = { 'q-cookies-zero': make };
