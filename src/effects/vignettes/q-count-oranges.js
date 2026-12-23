// いくつ how many (w1219960): at a market stall a finger counts mandarins. Loop 10 s: seven taps 0.4-3.85, each sends one
// orange from the loose heap rolling right into a row while a bead clicks over beneath it; 4.55-5.15 the finger hangs over
// the uncounted heap, unsure; 5.95-7.45 it touches the row once more, one by one; 8.1-9.3 the hand turns up, open: how
// many? Then oranges and beads roll back 9.2-9.95.
import * as THREE from 'three';
import { acts, lerp, rand, bump, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import { shadow } from './scene-kit.js';
import { mandarins, beads, abacus, cloth, skirt, awning, heapSpots } from './q-count-oranges-parts.js';
const S0 = 5.95, S1 = 7.45, LOOP = 10, R = 0.05, TILT = 0.56, ORIGIN = [0.83, 0.2, 0.2], N = 7;
// table space (x from the table's middle, y above the cloth, z back from the front edge) -> plan point
const T = (x, y, z) => [ORIGIN[0] + x, ORIGIN[1] + y * Math.cos(TILT) - z * Math.sin(TILT), ORIGIN[2] + y * Math.sin(TILT) + z * Math.cos(TILT)];
const slot = k => 0.545 - k * 0.102, ROW = -0.25, tapAt = k => 0.4 + k * 0.575;
const LOOSE = [[-0.12, -0.24], [-0.14, -0.14], [-0.23, -0.14], [-0.12, -0.35], [-0.2, -0.23], [-0.33, -0.13], [-0.21, -0.36]];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const desk = new THREE.Group(); desk.name = 'stall'; desk.position.copy(L(...ORIGIN)); desk.rotation.x = TILT; group.add(desk);
  desk.add(cloth(u, 1.24, 0.5));
  const front = skirt(u, 1.24, 0.2); front.position.copy(L(ORIGIN[0], ORIGIN[1] - 0.008, ORIGIN[2] + 0.004)); group.add(front);
  const roof = awning(u, 1.2, 1.07, 0.78); roof.position.copy(L(ORIGIN[0], 0, -0.26)); group.add(roof);
  const frame = abacus(u, -0.56, 0.6, 0.052); frame.position.z = -0.06 * u; desk.add(frame);
  const bead = beads(u, 10); desk.add(bead);
  const heap = heapSpots(R);
  const all = [...LOOSE.map(([x, z]) => ({ x, y: R * 0.85, z })), ...heap];
  const leafy = i => (i < N ? i % 3 === 1 : rand(i, 5) < 0.3);
  const kinds = [false, true].map(leaf => { const ids = all.map((_, i) => i).filter(i => leafy(i) === leaf); const m = mandarins(u, R, ids.length, leaf); desk.add(m); return { m, ids }; });
  for (const [x, z, w, d] of [[-0.37, -0.27, 0.56, 0.34]]) { const s = shadow(u, { w, d }); s.position.set(x * u, 0.002 * u, z * u); desk.add(s); s.set(0.8, 0); }
  const h = realHand(u, { side: 'R', size: 0.36, skin: 'light', sleeve: 0xb8552f, cuff: 0xf1e8d4, arm: 0.55 }); group.add(h.group);
  const down = [-0.62, -0.72, -0.3], under = [0.15, -0.55, 0.82];
  const moves = [];
  for (let k = 0; k < N; k++) moves.push({ t: tapAt(k), do: 'tap', at: T(LOOSE[k][0] + 0.005, R * 1.75, LOOSE[k][1]), fingers: down, palm: under, lift: 0.04 });
  moves.push({ t: 4.55, do: 'point', at: T(-0.31, 0.27, -0.3), fingers: down, palm: under, lift: 0.07 }, { t: 5.15, do: 'point', at: T(-0.47, 0.2, -0.24), fingers: down, palm: under, lift: 0.05 });
  // the second look: down on the leftmost of the row, then (by hand, below) a light touch on each, ending on the rightmost
  const row = k => T(slot(k), R * 1.75, ROW);
  moves.push({ t: S0, do: 'tap', at: row(N - 1), fingers: down, palm: under, lift: 0.05 }, { t: S1, do: 'tap', at: row(0), fingers: down, palm: under });
  moves.push({ t: 8.1, do: 'rest', at: [0.86, 0.62, 0.16], pose: 'open', fingers: [-0.88, 0.22, 0.2], palm: [-0.05, 0.62, 0.78], until: 9.3, lift: 0.08 });
  const play = handPlay(h, { u, L, rest: [1.27, 0.66, 0.16], fingers: down, palm: under, moves });
  const dir = new THREE.Vector3(...down).normalize();
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), E = new THREE.Euler();
  const smooth = EASE.smooth;
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const home = smooth(between(v, 9.2, 9.95));
    for (const { m, ids } of kinds) {
      ids.forEach((i, j) => {
        const s = all[i]; let x = s.x, y = s.y, z = s.z, roll = 0, spin = rand(i, 3) * 6.28;
        if (i < N) {
          const k = smooth(between(v, tapAt(i) + 0.03, tapAt(i) + 0.55)) - home, to = slot(i);
          x = lerp(s.x, to, k); z = lerp(s.z, ROW, k);
          roll = -Math.sin(k * Math.PI) * 2.2;
          y = s.y + 0.085 * bump(v, tapAt(i) + 0.03, 0.34) + 0.02 * bump(v, tapAt(i) + 0.36, 0.18) + 0.03 * Math.sin(Math.PI * home);
        }
        E.set(0.35 + rand(i, 4) * 0.3, spin, roll + (rand(i, 6) - 0.5) * 0.4, 'ZXY'); Q.setFromEuler(E);
        M.compose(P.set(x * u, y * u, z * u), Q, S); m.setMatrixAt(j, M);
      });
      m.instanceMatrix.needsUpdate = true;
    }
    for (let b = 0; b < 10; b++) {
      const k = 9 - b, from = -0.515 + b * 0.043; let x = from;
      if (k < N) x = lerp(from, slot(k), EASE.in(between(v, tapAt(k) + 0.08, tapAt(k) + 0.4)) - home);
      M.makeTranslation(x * u, 0.052 * u, -0.06 * u); bead.setMatrixAt(b, M);
    }
    bead.instanceMatrix.needsUpdate = true;
    play(v);
    if (v > S0 && v < S1) {
      const f = between(v, S0, S1) * (N - 1), i = Math.min(N - 2, Math.floor(f)), k = EASE.smooth(f - i);
      const a = row(N - 1 - i), b = row(N - 2 - i), at = L(lerp(a[0], b[0], k), lerp(a[1], b[1], k) + 0.045 * Math.sin(Math.PI * k), lerp(a[2], b[2], k));
      const to = { at, by: 'index', fingers: down, palm: under };
      h.pose('point'); h.place(to); h.place({ ...to, elbow: h.point('wrist').addScaledVector(dir, -0.6 * u) });
    }
  } };
}
export const SCENES = { 'q-count-oranges': make };
