// 短い short (w1418620): 鉛筆がとても短くなりました. A drawing table in morning light with two identical yellow pencils, their
// rubber ends level. A brass sharpener slides onto the lower one's point; the pencil turns by itself and in three rounds
// is eaten down to a stub, curls piling below. Loop 9 s: 0..0.9 both long, 1..4 three rounds, 4.2..4.9 the sharpener goes,
// 4.9..7.9 long above, stub below (the hold), 7.9..8.8 the stub grows back.
import * as THREE from 'three';
import { acts, rand, lerp, EASE, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { fader } from './scene-kit.js';
import { pencil, sharpener, curls, table, FERRULE, RUBBER } from './q-short-pencil-parts.js';

const LOOP = 9, END = 1.31, YA = 0.67, YB = 0.41, LONG = 0.96, STUB = 0.245, N = 42, Z = 0.045;
const ROUNDS = [1.0, 2.1, 3.2], DUR = 0.8, LEN = [LONG, 0.71, 0.46, STUB];
const ss = (x) => EASE.smooth(Math.min(1, Math.max(0, x)));
const lengthAt = (v) => ROUNDS.reduce((len, at, i) => lerp(len, LEN[i + 1], ss((v - at) / DUR)), LONG);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const box = { x0: 0.15, x1: 1.45, y0: 0.06, y1: 0.98 };
  const desk = table(u, box); desk.group.position.copy(L((box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2, 0)); group.add(desk.group);
  const top = pencil(u), low = pencil(u); group.add(top, low);
  top.position.copy(L(END, YA, Z)); top.rotation.x = 0.5;
  low.position.copy(L(END, YB, Z));
  const sharp = sharpener(u); sharp.scale.setScalar(1.14); group.add(sharp);
  const fadeSharp = fader(sharp);
  const shavings = curls(u, N); group.add(shavings);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const regrow = ss((v - 7.95) / 0.85), len = lerp(lengthAt(v), LONG, regrow);
    low.set(len);
    const turn = ROUNDS.reduce((a, at) => a + ss((v - at + 0.06) / (DUR + 0.12)), 0);
    low.rotation.x = 0.5 + turn * Math.PI * 4;
    // the sharpener: in from the left, rides along the shrinking pencil, then off and gone
    const come = ss((v - 0.3) / 0.6), off = ss((v - 4.25) / 0.65);
    const shake = ROUNDS.reduce((a, at) => a + bump(v, at, DUR) * Math.sin((v - at) * 25), 0);
    const sx = END - len + 0.012 - (1 - come) * 0.13 - off * 0.2, here = v < 5 ? come * (1 - off) : 0;
    sharp.position.copy(L(sx, YB + off * 0.02, Z)); sharp.rotation.x = 0.16; sharp.rotation.z = shake * 0.025;
    fadeSharp(here);
    desk.U.uA.value.set(END - LONG, END, YA, 0); desk.U.uB.value.set(END - len, END, YB, 0);
    desk.U.uS.value.set(sx, YB, here);
    desk.U.uGhost.value = ss((v - 4.4) / 0.6) * (1 - regrow);
    // curls: each leaves the blade during its round, drops and stays
    const gone = ss((v - 7.9) / 0.6);
    for (let i = 0; i < N; i++) {
      const r = i % 3, k = Math.floor(i / 3), born = ROUNDS[r] + (k / (N / 3)) * DUR * 0.95, f = between(v, born, born + 0.55);
      const x0 = END - lengthAt(born) + 0.03, x1 = Math.min(1.09, x0 - 0.04 + (rand(i, 1) - 0.5) * 0.15), y1 = 0.215 + (rand(i, 2) - 0.5) * 0.11 + (k % 3) * 0.008;
      const fall = f * f, x = lerp(x0, x1, ss(f)), y = lerp(YB + 0.05, y1, fall) + 0.07 * Math.sin(Math.PI * f) * (1 - f), z = lerp(Z + 0.05, 0.01 + (k % 4) * 0.006, f);
      const size = f > 0 ? (0.75 + rand(i, 3) * 0.45) * Math.min(1, f * 5) * (1 - gone) : 0;
      shavings.setMatrixAt(i, m.compose(p.copy(L(Math.max(0.24, x), y, z)), q.setFromEuler(e.set((1 - f) * 3 + (rand(i, 4) - 0.5) * 0.9, (1 - f) * 2 + (rand(i, 5) - 0.5) * 0.9, rand(i, 6) * 6.28 + f * 4)), s.setScalar(Math.max(1e-4, size))));
    }
    shavings.instanceMatrix.needsUpdate = true;
  } };
}
export const SCENES = { 'q-short-pencil': make };
