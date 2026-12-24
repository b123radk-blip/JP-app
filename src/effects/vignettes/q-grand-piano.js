// ピアノ piano (w1106400): "in the empty room, the piano played". A night room: tall window, moon, moving curtain, a black
// grand with its lid propped open and an empty stool. Loop 10 s: one key goes down by itself (1.0), then another (1.9) and a
// third (2.6), a gold string trembling each time; the runs begin (3.2) and the mice come up: one on the pedal, a family racing
// on the keys. HOLD 4..7.8: keys ripple, hammers nod, strings glow. A wrong note from the smallest (7.8): all stop and look.
// They slip away (8.9..9.6) and the room is empty again.
import * as THREE from 'three';
import { acts, bump, wobble, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { beam, glow } from './scene-kit.js';
import { caseBody, lid, legs, stool, mouse, soft, boards, tallWindow, curtain, lacquer, back, keyX, KW, KEYTOP, WHITES, BLACKS } from './q-grand-piano-parts.js';

const LOOP = 10, LEAN = 0.37, TURN = -0.58, WRONG = 7.8;
const sm = x => x * x * (3 - 2 * x), ramp = (v, a, b) => sm(between(v, a, b));
const SINGLE = [[1.0, 11], [1.9, 18], [2.6, 6]];
// the four on the keys: middle, sweep, turns per loop, phase, size, when it comes up
const MICE = [[-0.21, 0.065, 4, 0.0, 1.4, 3.2], [-0.075, 0.06, 4, 0.12, 1.3, 3.45], [0.215, 0.065, 4, 0.55, 1.35, 3.7], [0.075, 0.075, 2, 0.15, 0.95, 3.95]];

// where mouse m is (running stops at the wrong note)
function mousePos(m, v) {
  const [c, a, n, p] = MICE[m], T = WRONG - 0.2, t = v < T ? v : T + 0.2 * (1 - Math.exp(-(v - T) / 0.2));
  const ang = Math.PI * 2 * (t / LOOP * n * 1.5 + p);
  return { x: c + a * Math.sin(ang), dir: Math.cos(ang), hop: Math.abs(Math.sin(t * 8 + m * 1.7)) * (1 - ramp(v, T - 0.2, WRONG + 0.2)) };
}
const upOf = (m, v) => ramp(v, MICE[m][5], MICE[m][5] + 0.45) - ramp(v, 8.9 + m * 0.1, 9.35 + m * 0.1);
// how far the key at x is down
function press(i, x, v) {
  let k = 0;
  for (const [t, n] of SINGLE) if (n === i) k = Math.max(k, bump(v, t, 0.6));
  for (let m = 0; m < 4; m++) {
    if (v < MICE[m][5] + 0.3 || v > 8.9) continue;
    const q = mousePos(m, v), d = (x - q.x) / (KW * 0.9);
    k = Math.max(k, Math.exp(-d * d) * (1 - q.hop * 0.7) * upOf(m, v) * (m === 3 ? 1 - ramp(v, 8.5, 8.9) : lerp(1, 0.3, ramp(v, WRONG, WRONG + 0.3))));
  }
  // the runs, left to right and back
  if (v > 3.2 && v < WRONG) {
    const s = (v - 3.2) / 2.3, w = s % 2 < 1 ? s % 1 : 1 - s % 1, d = (x - lerp(-0.29, 0.29, w)) / (KW * 1.4);
    k = Math.max(k, Math.exp(-d * d) * ramp(v, 3.2, 3.6) * (1 - ramp(v, 7.4, WRONG)));
  }
  return k;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = new THREE.Vector3();
  // the dim wall, the window and its curtain stand upright at the back
  const wall = soft(u, 1.25, 1.2, 0x1b2546, 0.92, [0.2, 0.14]); wall.position.copy(L(0.95, 0.62, -0.47)); group.add(wall);
  const win = tallWindow(u); win.position.copy(L(0.5, 0.47, -0.43)); group.add(win);
  const cur = curtain(u); cur.mesh.position.copy(L(0.34, 0.78, -0.38)); group.add(cur.mesh);
  const moonbeam = beam(u, { len: 0.85, r0: 0.07, r1: 0.24, color: 0x8fb0ff }); moonbeam.position.copy(L(0.54, 0.98, -0.36)); moonbeam.rotation.z = -0.82; group.add(moonbeam);
  // the floor leans to the viewer, and all on it with it
  const fl = new THREE.Group(); fl.name = 'floorstage'; fl.position.copy(L(0, 0.16, 0)); fl.rotation.x = LEAN; group.add(fl);
  fl.add(boards(u));
  const pale = soft(u, 0.5, 0.52, 0x9fbcff, 0.55, [0.12, 0.1], THREE.AdditiveBlending); pale.rotation.set(-Math.PI / 2, 0, 0.45); pale.position.set(0.47 * u, 0.004 * u, 0.05 * u); fl.add(pale);
  const P = new THREE.Group(); P.name = 'piano'; P.position.set(0.73 * u, 0, 0.17 * u); P.rotation.y = TURN; P.scale.setScalar(1.18); fl.add(P);
  const black = lacquer();
  P.add(caseBody(u, black), lid(u, black, 0.66), legs(u, black));
  const st = stool(u, black); st.position.set(-0.2 * u, 0, 0.22 * u); P.add(st);

  const inst = (geo, material, n, name) => { const m = new THREE.InstancedMesh(geo, material, n); m.name = name; m.frustumCulled = false; P.add(m); return m; };
  const ivory = new THREE.MeshStandardMaterial({ roughness: 0.35, emissive: 0x3a3a40 });
  const white = inst(new THREE.BoxGeometry(KW * 0.88 * u, 0.02 * u, 0.09 * u).translate(0, -0.01 * u, 0.045 * u), ivory, WHITES, 'whitekeys');
  const dark = inst(new THREE.BoxGeometry(KW * 0.55 * u, 0.018 * u, 0.055 * u).translate(0, 0.009 * u, 0.028 * u), new THREE.MeshStandardMaterial({ roughness: 0.25 }), BLACKS.length, 'blackkeys');
  const N = 34, strings = inst(new THREE.BoxGeometry(0.0042 * u, 0.0035 * u, u).translate(0, 0, -0.5 * u), new THREE.MeshBasicMaterial(), N, 'strings');
  const hammers = inst(new THREE.CapsuleGeometry(0.006 * u, 0.012 * u, 4, 8).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf3e6cf, emissive: 0x554430 }), N, 'hammers');
  const sx = i => -0.285 + i * 0.57 / (N - 1);

  const mice = MICE.map((m, i) => { const o = mouse(u); o.name = 'mouse' + i; P.add(o); return o; });
  const ped = mouse(u); ped.name = 'pedalmouse'; P.add(ped);
  const spark = glow(u, { color: 0xffc85a, w: 0.2, h: 0.2 }); P.add(spark);
  const dust = many([[new THREE.SphereGeometry(0.0028 * u, 6, 4), 0x9fb4e8]], 36, 0.9); dust.userData.flies = true; group.add(dust);

  const M = new THREE.Matrix4(), col = new THREE.Color(), IVORY = new THREE.Color(0xf4efe2), WARM = new THREE.Color(0xffb63a), EBONY = new THREE.Color(0x101014), DIM = new THREE.Color(0x9a7430), LIT = new THREE.Color(0xffd650);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    for (let i = 0; i < WHITES; i++) {
      const k = press(i, keyX(i), v); M.makeTranslation(keyX(i) * u, (KEYTOP - 0.016 * k) * u, 0); white.setMatrixAt(i, M);
      white.setColorAt(i, col.copy(IVORY).lerp(WARM, Math.min(1, k * 1.2)));
    }
    const bad = bump(v, WRONG, 0.9);
    BLACKS.forEach((n, j) => {
      const x = keyX(n) + KW / 2, mine = v > WRONG - 0.2 && Math.abs(x - mousePos(3, WRONG).x) < KW ? bad : 0;
      const k = Math.max(mine, v > 3.2 && v < 8.9 ? press(-1, x, v) * 0.6 : 0);
      M.makeTranslation(x * u, (KEYTOP - 0.012 * k) * u, 0); dark.setMatrixAt(j, M);
      dark.setColorAt(j, col.copy(EBONY).lerp(mine ? new THREE.Color(0xd8402c) : WARM, mine ? Math.min(1, mine * 1.5) : k));
    });
    for (let i = 0; i < N; i++) {
      const x = sx(i), n = Math.round((x + 0.3) / KW - 0.5);
      let g = 0;
      for (let k = 0; k < 6; k++) g = Math.max(g, press(n, x, v - k * 0.13) * (1 - k * 0.14));
      for (const [at, key] of SINGLE) if (v > at + 0.1 && Math.abs(key - n) < 1) g = Math.max(g, 1.5 * Math.exp(-(v - at - 0.1) * 1.3));
      const shake = Math.sin(v * 55 + i) * 0.0035 * g;
      M.makeScale(1 + g * 1.3, 1 + g, back(x) - 0.08).setPosition((x + shake) * u, 0.376 * u, -0.045 * u); strings.setMatrixAt(i, M);
      strings.setColorAt(i, col.copy(DIM).lerp(LIT, Math.min(1, g * 1.3)));
      M.makeTranslation(x * u, (0.364 + 0.022 * press(n, x, v)) * u, -0.055 * u); hammers.setMatrixAt(i, M);
    }
    for (const m of [white, dark, strings, hammers]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }

    // the lone note: a warm light over the key that moved and along its string
    const one = SINGLE.filter(([at]) => v >= at).pop() ?? SINGLE[0], age = v - one[0];
    spark.position.set(keyX(one[1]) * u, (0.385 + 0.03 * Math.min(1, Math.max(0, age))) * u, lerp(0.07, -0.16, ramp(v, one[0], one[0] + 0.45)) * u);
    spark.set(Math.max(0, ramp(v, one[0], one[0] + 0.12) - ramp(v, one[0] + 0.45, one[0] + 0.85)), 0);
    const look = ramp(v, WRONG + 0.15, WRONG + 0.5) - ramp(v, 8.8, 9.1), last = mousePos(3, v);
    mice.forEach((o, i) => {
      const q = mousePos(i, v), up = upOf(i, v), size = MICE[i][4];
      o.visible = up > 0.01;
      o.scale.setScalar(size * Math.min(1, up * 1.6));
      o.position.set(q.x * u, (KEYTOP - 0.09 * (1 - up) + 0.022 * q.hop + 0.04 * bump(v, MICE[i][5], 0.45)) * u, 0.047 * u);
      // run side on, turning smoothly; at the wrong note all face the smallest
      const run = Math.tanh(q.dir * 3) * 1.15, to = i === 3 ? 0 : Math.sign(last.x - q.x) * 1.35;
      o.rotation.y = lerp(run, to - (i === 3 ? 0 : TURN * 0.3), look);
      if (i === 3) { o.scale.multiplyScalar(1 - 0.18 * look); o.rotation.z = 0.12 * wobble(v, WRONG + 0.5, 0.8, 5); }
    });
    const pu = ramp(v, 3.0, 3.5) - ramp(v, 9.1, 9.6);
    ped.visible = pu > 0.01; ped.scale.setScalar(1.45 * Math.min(1, pu * 1.6));
    ped.position.set(lerp(-0.14, 0.0, pu) * u, (0.04 + 0.05 * bump(v, 3.0, 0.5) + 0.006 * Math.max(0, Math.sin(v * 5)) * pu) * u, 0.0);
    ped.rotation.y = lerp(1.4, 0.35, ramp(v, 3.4, 3.7)) - 0.8 * look;

    cur.phase.value = v / LOOP * 2;
    const live = ramp(v, 3.2, 4.2) - ramp(v, 8.4, 9.4);
    moonbeam.set(0.3, v / LOOP);
    for (let i = 0; i < 36; i++) {
      const a = Math.PI * 2 * (v / LOOP * (1 + (i % 2)) + rand(i, 1));
      V.copy(L(0.5 + rand(i, 2) * 0.62 + 0.025 * Math.sin(a), 0.56 + rand(i, 3) * 0.36 + 0.03 * Math.cos(a) + 0.02 * live * Math.sin(a * 2), -0.2 + rand(i, 4) * 0.4));
      dust.set(i, V.x, V.y, V.z, 0.4 + rand(i, 5) * 0.8 + 0.3 * live, 0);
    }
    dust.commit();
  } };
}
export const SCENES = { 'q-grand-piano': make };
