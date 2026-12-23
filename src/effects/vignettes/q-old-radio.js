// ラジオ radio (w1138860): ラジオから古い歌が聞こえます. An old walnut radio from the fifties on a windowsill at blue dusk. 10 s:
// 1.0 the left knob clicks and the dial glows amber; 1.6..2.8 the telescopic aerial slides out in three steps; 2.8..4.3 the right
// knob turns, the needle travels and the loudspeaker cloth jumps with crackle; 4.3..8.5 the station is found: the cloth swings in
// the slow beat of an old song, warm light pulses, the geranium and the cup sway, two moths dance. 8.6 click, the light goes down.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { R, radioCase, knob, cloth, dial, needle, aerial, sill, duskWindow, geranium, cup } from './q-old-radio-parts.js';

const LOOP = 10, TAU = Math.PI * 2, SONG = 4.3, BEAT = 1.05;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = new THREE.Group(); room.name = 'evening'; room.position.copy(L(0, 0.2, 0)); room.scale.setScalar(u); group.add(room);
  const win = duskWindow(); win.position.z = -0.29; room.add(win);
  const star = glow(1, { color: 0xeaf0ff, w: 0.085, power: 1.6 }); star.position.set(0.53, 0.83, -0.27); room.add(star);
  const starCore = glow(1, { color: 0xffffff, w: 0.028, power: 0.6 }); starCore.position.set(0.53, 0.83, -0.265); room.add(starCore);
  const top = new THREE.Group(); top.name = 'sill-top'; top.rotation.x = 0.15; room.add(top);
  top.add(sill());
  const halo = glow(1, { color: 0xffa94a, w: 1.25, h: 0.95 }); halo.position.set(0.66, 0.3, -0.19); top.add(halo);
  const pool = glow(1, { color: 0xffa040, w: 0.95, h: 0.3 }); pool.rotation.x = -Math.PI / 2; pool.position.set(0.66, 0.004, 0.1); top.add(pool);

  const radio = new THREE.Group(); radio.name = 'radio'; radio.position.set(0.66, 0.012, -0.03); top.add(radio);
  const sh = shadow(1, { w: 1.0, d: 0.34 }); sh.position.set(0.66, 0.003, -0.02); top.add(sh);
  radio.add(radioCase());
  const cl = cloth(); cl.position.set(0, 0.305, R.z + 0.006); radio.add(cl);
  const di = dial(); di.position.set(0, 0.052, R.z - 0.002); radio.add(di);
  const nd = needle(); nd.position.set(0, 0.056, R.z + 0.009); radio.add(nd);
  const dg = glow(1, { color: 0xffb040, w: 0.56, h: 0.26 }); dg.position.set(0, 0.095, R.z + 0.02); radio.add(dg);
  const k1 = knob(), k2 = knob(); k1.position.set(-0.275, 0.1, R.z - 0.008); k2.position.set(0.275, 0.1, R.z - 0.008); radio.add(k1, k2);
  const air = aerial(); air.position.set(0.27, R.h, -0.07); air.rotation.z = -0.3; radio.add(air);

  const ger = geranium(); ger.position.set(1.25, 0, -0.01); ger.scale.setScalar(1.12); top.add(ger);
  const plant = ger.getObjectByName('plant');
  const tea = cup(); tea.position.set(1.14, 0, 0.17); tea.rotation.y = -0.3; top.add(tea);
  const teacup = tea.getObjectByName('teacup');
  for (const [x, w, d] of [[1.25, 0.24, 0.16], [1.14, 0.2, 0.12]]) { const s = shadow(1, { w, d }); s.position.set(x, 0.002, x > 1.2 ? -0.01 : 0.17); top.add(s); }

  const w = new THREE.Shape(); w.moveTo(0, 0.004); w.bezierCurveTo(0.015, 0.045, 0.06, 0.055, 0.066, 0.038); w.bezierCurveTo(0.07, 0.015, 0.035, 0.004, 0.018, 0); w.bezierCurveTo(0.046, -0.008, 0.042, -0.04, 0.022, -0.036); w.bezierCurveTo(0.006, -0.032, 0.002, -0.012, 0, -0.004);
  const wing = new THREE.ExtrudeGeometry(w, { depth: 0.002, bevelEnabled: false, curveSegments: 10 });
  const wings = many([[wing, 0xd9c7a2], [G.sphere(0.008, 0.043, 0.027, 0.003, 1, 1, 0.3), 0x7a5a3c]], 4, 0.45);
  const bodies = many([[G.capsule(0.008, 0.042, 0, -0.004, 0), 0x6a543e]], 2, 0.4);
  wings.userData.flies = bodies.userData.flies = true; wings.name = 'moth-wings'; bodies.name = 'moth-bodies'; room.add(wings, bodies);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { on: [1.0, 0.25, 'back'], tune: [2.85, 1.35], off: [8.55, 0.25, 'back'], back: [8.9, 0.9] });
    const lit = inOut(v, 1.1, 0.8, 8.75, 0.8), song = inOut(v, SONG, 0.6, 8.35, 0.4), hunt = inOut(v, 2.85, 0.15, 4.15, 0.25);
    const bp = (v - SONG) / BEAT * TAU, beat = Math.sin(bp) * song, swell = (0.5 - 0.5 * Math.cos(bp)) * song;
    const half = Math.sin(bp / 2) * song;                                       // one sway to two beats, like a slow waltz

    k1.rotation.z = -1.7 * (T.on - T.off);
    k2.rotation.z = -3.4 * (T.tune - T.back) - 0.25 * Math.sin(T.tune * Math.PI * 3) * hunt;
    // the needle: travels, overshoots, comes back and finds the place
    const nk = timeline(v, { a: [2.95, 0.75], b: [3.75, 0.5] });
    nd.rotation.z = lerp(0.95, -0.75, nk.a) + 0.4 * nk.b + (0.95 - -0.35) * T.back;
    // aerial: three sections, one after the other
    const e = timeline(v, { a: [1.55, 0.35], b: [2.0, 0.35], c: [2.45, 0.35], d: [8.9, 0.9] });
    const h = [0.055 + 0.15 * (e.a - e.d), 0.012 + 0.165 * (e.b - e.d), 0.012 + 0.165 * (e.c - e.d)];
    let y = 0; air.userData.parts.forEach((p, i) => { y += h[i]; p.position.y = y; p.scale.y = i ? 1 : 1; });
    air.rotation.z = -0.3 + 0.025 * half;

    const U = cl.userData.U, st = Math.floor(v * 13);
    U.lit.value = lit;
    U.crack.value = 0.034 * hunt * (0.35 + rand(st, 3));
    U.step.value = (st % 17) * 0.37;
    U.bulge.value = 0.006 * hunt * rand(st, 5) + 0.05 * swell;
    U.wave.value = 0.013 * song; U.ph.value = bp / 2;
    di.userData.U.lit.value = lit;

    radio.scale.set(1 + 0.014 * swell, 1 + 0.03 * swell - 0.004 * hunt * rand(st, 7), 1);
    halo.set(lit * (0.22 + 0.22 * swell), 0); pool.set(lit * (0.25 + 0.22 * swell), 0); dg.set(lit * (0.12 + 0.1 * swell), 0);
    sh.set(1); star.set(0.75 + 0.12 * Math.sin(v / LOOP * TAU * 3)); starCore.set(1);

    plant.rotation.z = 0.17 * half; plant.rotation.x = 0.03 * beat;
    teacup.rotation.z = 0.07 * half; teacup.position.y = 0.01 + 0.006 * Math.abs(half);

    const m = inOut(v, 4.5, 0.9, 8.1, 0.8);
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, q = bp / 2 + i * Math.PI, far = 1 - m;
      const x = (i ? 1.12 : 0.3) + 0.075 * Math.sin(q) + s * 0.35 * far, my = (i ? 0.66 : 0.63) + 0.06 * Math.sin(q * 2) + 0.3 * far, z = 0.06 + 0.04 * Math.cos(q);
      const k = m > 0.02 ? Math.min(1, m * 2) : 0, flap = 0.55 + 0.5 * Math.sin(v * TAU * 4 + i), tilt = 0.3 * Math.cos(q);
      bodies.set(i, x, my, z, k, tilt);
      wings.set(i * 2, x, my, z, k, tilt, flap); wings.set(i * 2 + 1, x, my, z, k, tilt, Math.PI - flap);
    }
    wings.commit(); bodies.commit();
  } };
}
export const SCENES = { 'q-old-radio': make };
