// レコード record (w1144940): an evening listening corner. The record on a walnut turntable spins up; the tonearm lifts,
// swings over the edge and sets the needle down (a tiny jump, a speck of dust); warm ripples run through the grooves in the
// rhythm of slow music for 4.6 s; the arm goes home and the disc stops. 10 s: spin up 0.3, arm lift 0.9, swing 1.4, sink 2.4,
// touch 3.0, play to 7.6, lift 7.6, home 8.1..9.5, disc at rest 9.9 after exactly four turns.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { G } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { glow } from './scene-kit.js';
import { deck, record, label, tonearm, sleeves, amp, lamplit, TILT, TOP, C, P, ARM, AXIS } from './q-record-needle-parts.js';

const LOOP = 10, TOUCH = 3.0, TURNS = 4;
const SPIN = [0.3, 1.5, 8.0, 9.9];                                     // starts, full speed, slows, stops
// share of the whole turning done by v: speed ramps up, holds, ramps down
function turned(v) {
  const [a, b, c, d] = SPIN, area = (c - b) + (b - a) / 2 + (d - c) / 2;
  const x = Math.min(Math.max(v, a), d);
  const s = x < b ? (x - a) ** 2 / (2 * (b - a)) : x < c ? (b - a) / 2 + (x - b) : area - (d - x) ** 2 / (2 * (d - c));
  return s / area;
}
// the arm's yaw that puts the stylus at radius r from the disc's middle
const D = [P[0] - C[0], P[1] - C[1]], DL = Math.hypot(...D), BETA = Math.atan2(-D[1], D[0]);
const yawAt = (r) => BETA + Math.asin((r * r - DL * DL - ARM * ARM) / (2 * ARM * DL));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const table = new THREE.Group(); table.name = 'turntable'; table.position.copy(L(0.73, 0.14, 0.3)); table.rotation.x = TILT; group.add(table);
  const d = deck(u); table.add(d.group);
  d.stand.position.add(L(0.73, 0.14, 0.3)); group.add(d.stand);
  const disc = record(u); disc.group.position.set(C[0] * u, TOP * u, C[1] * u); table.add(disc.group);
  const paper = label(u); paper.position.copy(disc.group.position); paper.position.y += 0.0005 * u; table.add(paper);
  const arm = new THREE.Group(); arm.name = 'arm'; arm.position.set(P[0] * u, AXIS * u, P[1] * u); arm.rotation.order = 'YXZ'; arm.add(tonearm(u)); table.add(arm);
  const dust = many([[G.sphere(0.012 * u), 0xffe2b0]], 5, 1); dust.userData.flies = true; table.add(dust);
  const spark = glow(u, { color: 0xffc070, w: 0.14 }); table.add(spark);
  const rows = sleeves(u); rows.position.copy(L(0.72, 0.5, -0.4)); group.add(rows);
  const a = amp(u); a.group.position.copy(L(1.19, 0.78, -0.3)); group.add(a.group);
  const warm = glow(u, { color: 0xc86a28, w: 1.0, h: 0.8, power: 1.6 }); warm.position.copy(L(1.0, 0.82, -0.47)); group.add(warm);

  lamplit(group);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const lift = inOut(v, 0.9, 0.5, 2.4, 0.6) + inOut(v, 7.6, 0.45, 9.1, 0.45);
    const over = EASE.smooth(between(v, 1.35, 2.4)) - EASE.smooth(between(v, 8.05, 9.1));
    const r = lerp(0.315, 0.28, between(v, TOUCH, 7.6));
    const yaw = lerp(0, yawAt(r), over);
    const jump = v > TOUCH && v < TOUCH + 0.6 ? Math.abs(wobble(v, TOUCH, 0.6, 4)) : 0;
    arm.rotation.set(-0.15 * lift - 0.045 * jump, yaw, 0);
    paper.rotation.y = -turned(v) * TURNS * Math.PI * 2;
    // the needle's place on the disc (from its middle)
    const nx = P[0] + ARM * Math.sin(yaw) - C[0], nz = P[1] + ARM * Math.cos(yaw) - C[1];
    disc.U.needle.value.set(nx, nz);
    disc.U.k.value = inOut(v, TOUCH + 0.05, 0.6, 7.2, 0.45);
    disc.U.beat.value = (v - TOUCH) * 1.15;
    const at = [(C[0] + nx) * u, TOP * u, (C[1] + nz) * u];
    spark.position.set(at[0], at[1] + 0.012 * u, at[2]);
    spark.set(0.9 * bump(v, TOUCH, 0.5) + inOut(v, TOUCH + 0.2, 0.4, 7.3, 0.3) * (0.3 + 0.12 * Math.cos((v - TOUCH) * Math.PI * 2 * 1.15)));
    const p = between(v, TOUCH, TOUCH + 1.1);
    for (let i = 0; i < 5; i++) {
      const s = p > 0 && p < 1 ? (i === 0 ? 1.15 : 0.6) * (1 - p * p) : 0, dx = [0.07, -0.06, 0.12, 0.02, -0.02][i], h = [0.22, 0.14, 0.1, 0.17, 0.11][i];
      dust.set(i, at[0] + dx * p * u, at[1] + (h * Math.sin(p * 2.2) + 0.008) * u, at[2] + 0.04 * p * u, s, 0);
    }
    dust.commit();
    a.set(0.62 + 0.1 * Math.sin(v / LOOP * Math.PI * 2 * 3) + 0.18 * disc.U.k.value * Math.max(0, Math.cos((v - TOUCH) * Math.PI * 2 * 1.15)));
    warm.set(0.32);
  } };
}
export const SCENES = { 'q-record-needle': make };
