// テープ tape (w1078750), "I taped the lid shut". A packing table, a cardboard box of wrapped cups. 10 s loop: 0.2-2.1 the
// four flaps fold shut one by one, 2.1-2.5 the two long ones spring up a little; 1.9-3.1 a big roll of brown packing tape
// rolls in like a wheel; 3.1-3.8 it climbs the box and presses its end on the edge; 3.8-5.4 it rolls across, laying a
// glossy strip that holds the flaps down; 5.4-6.0 over the far edge, zip, cut; 6.0-6.6 rolls on; 6.6-7.1 bows, its free
// end up like a tongue; 7.1-7.4 the flaps strain once; 7.2-9.4 held, light along the strip; 9.4-10 all undone softly.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { table, legs, box, roll, strip, R, BOX } from './q-tape-roll-parts.js';

const LOOP = 10, TILT = 0.6, X0 = -0.47, XE = 0.45;
const { xl, xr, h } = BOX, Q = R * Math.PI / 2;
// the roll's way as distance d: ground, up the left face, round the corner, across, round, down, ground
const LEG = [xl - R - X0, Math.max(0.001, h + 0.02 - R), Q, xr - xl, Q, Math.max(0.001, h + 0.02 - R), XE - xr - R];
const CUM = LEG.reduce((a, l) => [...a, a[a.length - 1] + l], [0]);
function way(d) {
  let i = 0; while (i < 6 && d > CUM[i + 1]) i++;
  const k = Math.min(1, Math.max(0, (d - CUM[i]) / LEG[i])), top = h + 0.02;
  if (i === 0) return [lerp(X0, xl - R, k), R];
  if (i === 1) return [xl - R, lerp(R, top, k)];
  if (i === 2) { const a = Math.PI - k * Math.PI / 2; return [xl + R * Math.cos(a), top + R * Math.sin(a)]; }
  if (i === 3) return [lerp(xl, xr, k), top + R];
  if (i === 4) { const a = Math.PI / 2 - k * Math.PI / 2; return [xr + R * Math.cos(a), top + R * Math.sin(a)]; }
  if (i === 5) return [xr + R, lerp(top, R, k)];
  return [lerp(xr + R, XE, k), R];
}
const way2 = (v) => {                // time -> distance
  const K = [[1.9, 0], [3.1, CUM[1]], [3.8, CUM[3]], [5.4, CUM[4]], [6.0, CUM[6]], [6.6, CUM[7]]];
  if (v <= K[0][0]) return 0;
  for (let i = 1; i < K.length; i++) if (v < K[i][0]) return lerp(K[i - 1][1], K[i][1], (v - K[i - 1][0]) / (K[i][0] - K[i - 1][0]));
  return CUM[7];
};

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.position.copy(L(0.82, 0.19, 0)); world.rotation.x = TILT; world.scale.setScalar(1.08); group.add(world);
  group.add(legs(u, L));
  const tab = table(u), bx = box(u), rl = roll(u), tp = strip(u); world.add(tab, bx.group, rl.group, tp.group);
  const sh = shadow(u, { w: 0.46, d: 0.22 }), shb = shadow(u, { w: 0.68, d: 0.5 }); world.add(sh, shb);
  shb.position.set((xl + xr) / 2 * u, 0.002 * u, 0);
  const zip = glow(u, { color: 0xfff2d0, w: 0.16, h: 0.16 }); world.add(zip);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const undo = EASE.smooth(between(v, 9.35, 9.95));
    // flaps: sides first, then back, then front; the long ones spring, are pressed by the roll, strain once
    const shut = (a, b, k = undo) => EASE.smooth(between(v, a, b)) * (1 - k);
    const late = EASE.smooth(between(v, 9.6, 9.98)), sL = shut(0.2, 0.75, late), sR = shut(0.6, 1.15, late), sB = shut(1.05, 1.65), sF = shut(1.45, 2.1);
    const d = way2(v), press = Math.min(1, Math.max(0, (d - CUM[1]) / (CUM[3] - CUM[1] + 0.14)));
    const spring = EASE.back(between(v, 2.1, 2.5)) * (1 - EASE.smooth(press)) * (v < 9 ? 1 : 0) + 0.09 * bump(v, 7.1, 0.35);
    bx.flaps[0].set(lerp(2.5, 0, sL)); bx.flaps[1].set(lerp(2.35, 0, sR));
    bx.flaps[2].set(lerp(1.85, 0, sB) + 0.42 * spring); bx.flaps[3].set(lerp(4.1, 0, sF) + 0.36 * spring);
    // the roll
    const [x, y] = way(d), seen = Math.min(between(v, 1.9, 2.25), 1 - between(v, 9.35, 9.8));
    const bow = inOut(v, 6.65, 0.25, 6.95, 0.25) + 0.25 * wobble(v, 7.2, 0.6, 2.5);
    rl.group.position.set((x + 0.012 * wobble(v, 6.6, 0.7, 2)) * u, (y - R * (1 - Math.cos(0.4 * bow))) * u, R * Math.sin(0.4 * bow) * u);
    rl.group.rotation.x = 0.4 * bow;
    rl.spin.rotation.z = -(d + X0) / R;
    rl.fade(seen);
    const cut = v >= 6.0;
    rl.tongue.visible = cut; rl.tongue.scale.setScalar(Math.max(0.01, 1.45 * EASE.back(between(v, 6.0, 6.35))));
    rl.tongue.rotation.z = 0.25 * wobble(v, 6.6, 1.2, 2.2) + 0.12 * wobble(v, 7.2, 0.9, 3);
    sh.position.set(x * u, 0.004 * u, 0); sh.set(seen * (y < R + 0.01 ? 0.9 : 0));
    // the strip: stuck down a little behind the roll, the free piece from there up to the roll
    const lagged = d - CUM[1] - 0.31 * (1 - between(v, 5.4, 6.0));
    const len = v < 3.1 ? 0 : Math.min(tp.total, Math.max(0.025, 0.085 + lagged * (tp.total - 0.085) / (CUM[6] - CUM[1])));
    tp.set(len, 1 - undo);
    {
      const p = tp.at(Math.max(0.085, len)), dx = p[0] - x, dy = p[1] - y, dist = Math.max(R + 0.001, Math.hypot(dx, dy));
      const a = Math.atan2(dy, dx) - Math.acos(R / dist);             // tangent on the roll's back side
      tp.free(p, [x + R * Math.cos(a), y + R * Math.sin(a)]);
      tp.hideFree(v < 3.1 || cut);
    }
    zip.position.set((xr + 0.02) * u, (h - 0.08) * u, 0.09 * u); zip.set(bump(v, 5.95, 0.35), t % 1);
    tp.sweep(bump(v, 7.3, 1.0) + bump(v, 8.35, 1.0), lerp(xl, xr, v < 8.33 ? between(v, 7.3, 8.3) : between(v, 8.35, 9.35)));
    shb.set(0.8);
  } };
}
export const SCENES = { 'q-tape-roll': make };
