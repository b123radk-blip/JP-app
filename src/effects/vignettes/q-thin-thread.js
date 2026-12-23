// 細い "thin; slender" (w1295510): 細い糸を針に通します. A big steel needle stands in a pin cushion on a tailor's green cloth.
// A thick hairy rope end rises from its coil and tries the eye (0.4-1.6, bump), backs off and tries again (2.1-2.7), squashes
// its nose (2.7-3.2), gives up and flops onto the cloth (3.3-4.2). A hair-fine glowing red thread floats in (4.0-5.0),
// straightens, glides through the eye (5.0-6.4) and draws a loop behind (6.4-7.2). Hold 7.2-9.0: thread through, rope beside.
// 9.0-9.9 the thread draws back. Loop 10 s.
import * as THREE from 'three';
import { acts, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { still } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { glow } from './scene-kit.js';
import { tube, fuzz, needle, cushion, bench, floorY } from './q-thin-thread-parts.js';

const LOOP = 10, E = [0.62, 0.79, 0], YAW = 0.42;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const O = L(0, 0, 0), world = new THREE.Group(); world.position.copy(O); group.add(world);   // everything below is in plan u
  const set = bench(u); world.add(set.group);
  const pad = cushion(u); pad.position.set(E[0] * u, (floorY(0) + 0.095) * u, 0); world.add(pad);
  const pin = needle(u); pin.position.set(E[0] * u, E[1] * u, 0); pin.rotation.y = YAW; world.add(pin);
  const n = new THREE.Vector3(Math.sin(YAW), 0, Math.cos(YAW));
  // the rope: a coil on the right, its free end alive
  const hemp = new THREE.MeshStandardMaterial({ color: 0xc69c62, roughness: 0.92, emissive: 0x2c1f0e });
  const C = [1.21, floorY(0.02), 0.02];
  const coil = []; for (let i = 0; i < 3; i++) {
    const turn = []; for (let k = 0; k <= 48; k++) { const a = k / 48 * 6.283, r = 0.115 - i * 0.014; turn.push([C[0] + Math.cos(a) * r, C[1] + 0.04 + i * 0.058 - Math.sin(a) * r * 0.2, C[2] + Math.sin(a) * r]); }
    coil.push(turn);
  }
  for (const turn of coil) for (let s = 0; s < 3; s++) {
    const m = tube(u, hemp, { segs: 72, sides: 8 }); m.name = 'coil';
    m.draw((f, out) => { const k = f * 48, j = Math.min(47, Math.floor(k)), a = turn[j], b = turn[j + 1], tw = f * 30 + s * 2.094, cx = a[0] - C[0], cz = a[2] - C[2], q = Math.hypot(cx, cz);
      out.set(lerp(a[0], b[0], k - j) + cx / q * Math.cos(tw) * 0.016, lerp(a[1], b[1], k - j) + Math.sin(tw) * 0.016, lerp(a[2], b[2], k - j) + cz / q * Math.cos(tw) * 0.016); }, () => 0.02);
    world.add(m);
  }
  const rope = tube(u, hemp, { segs: 90, sides: 10, strands: 3 }); rope.name = 'rope'; world.add(rope);
  const hair = fuzz(u); world.add(hair);
  // the thread: a bright hair with a soft shine round it
  const red = tube(u, new THREE.MeshBasicMaterial({ color: 0xff3a32 }), { segs: 220, sides: 8 }); red.name = 'thread'; world.add(red);
  const shine = tube(u, new THREE.MeshBasicMaterial({ color: 0xff2418, transparent: true, opacity: 0.26, depthWrite: false, blending: THREE.AdditiveBlending }), { segs: 220, sides: 8 }); shine.name = 'thread-shine'; world.add(shine);
  const at = (k, y = 0) => [E[0] + n.x * k, E[1] + y, n.z * k];
  const way = new THREE.CatmullRomCurve3([[1.43, 1.0, 0.24], [1.14, 0.9, 0.3], [0.9, 0.8, 0.25], at(0.16), at(0.08), at(0), at(-0.09), [0.47, 0.82, -0.12], [0.33, 0.93, -0.14], [0.22, 0.79, -0.14], [0.3, 0.6, -0.12], [0.46, 0.55, -0.13], [0.62, 0.57, -0.17], [0.76, 0.54, -0.19], [0.86, 0.47, -0.2]].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  way.arcLengthDivisions = 300;
  const lengths = way.getLengths(300), total = lengths[300];
  let eyeF = 0; { let best = 9; const e = new THREE.Vector3(...E), p = new THREE.Vector3(); for (let i = 0; i <= 300; i++) { const d = way.getPointAt(i / 300, p).distanceTo(e); if (d < best) { best = d; eyeF = i / 300; } } }
  const tipGlow = glow(u, { color: 0xff6a50, w: 0.11, h: 0.11 }); world.add(tipGlow);
  const bumpFx = still(u, [[G.sphere(0.006, 0.07, 0.04, 0), 0xf6dfae], [G.sphere(0.005, -0.06, 0.06, 0), 0xf6dfae], [G.sphere(0.005, 0.03, 0.085, 0), 0xf6dfae], [G.sphere(0.004, -0.075, -0.02, 0), 0xf6dfae]], 'fibre-bits', { glow: 0.5 }); world.add(bumpFx);

  const P = [0, 1, 2, 3].map(() => new THREE.Vector3()), tmp = new THREE.Vector3(), head = new THREE.Vector3();
  const lying = [[C[0] - 0.1, C[1] + 0.06, 0.07], [1.08, floorY(0.2) + 0.05, 0.27], [0.93, floorY(0.3) + 0.05, 0.32], [0.62, floorY(0.27) + 0.052, 0.27]];
  const ready = [[C[0] - 0.1, C[1] + 0.09, 0.05], [1.16, 0.62, 0.1], at(0.34, -0.03), at(0.2)];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const rise = EASE.smooth(between(v, 0.3, 1.25)), droop = EASE.in(between(v, 3.3, 3.95)), rest = EASE.smooth(between(v, 3.3, 4.2));
    const jab1 = EASE.in(between(v, 1.25, 1.55)) - EASE.smooth(between(v, 1.75, 2.15)), jab2 = EASE.in(between(v, 2.3, 2.6));
    const jab = jab1 + jab2, push = EASE.smooth(between(v, 2.6, 3.0));
    const up = rise * (1 - rest);
    for (let i = 0; i < 4; i++) P[i].fromArray(lying[i]).lerp(tmp.fromArray(ready[i]), up);
    // the tip meets the needle: 0.07 off the eye's middle is touching
    P[3].addScaledVector(n, -0.135 * jab * up).y += 0.012 * Math.sin(v * 5) * up * (1 - jab);
    P[2].addScaledVector(n, -0.07 * jab * up).y += (0.13 * (bump(v, 1.5, 0.4) * 0.8 + bump(v, 2.55, 0.35)) + 0.17 * push) * up;
    P[1].y += 0.05 * push * up; P[2].y -= 0.1 * droop * (1 - rest);
    P[3].y += wobble(v, 3.95, 0.5, 4) * 0.02;
    const squash = 0.25 * bump(v, 1.5, 0.3) + (0.2 * jab2 + 0.45 * push) * (1 - between(v, 3.4, 4.4));
    const radius = (f) => 0.024 * (1 + squash * Math.max(0, (f - 0.86) / 0.14)) * (f > 0.985 ? 0.7 : 1);
    const frame = rope.draw((f, out) => { const g = 1 - f; out.set(0, 0, 0).addScaledVector(P[0], g * g * g).addScaledVector(P[1], 3 * g * g * f).addScaledVector(P[2], 3 * g * f * f).addScaledVector(P[3], f * f * f); }, radius, { offset: 0.025, pitch: 0.17 });
    hair.follow(frame, (f) => radius(f) * 2);
    const hit = bump(v, 1.52, 0.35) + bump(v, 2.58, 0.4);
    bumpFx.position.copy(P[3]).multiplyScalar(u); bumpFx.scale.setScalar(0.5 + hit); bumpFx.visible = hit > 0.05;
    // the thread: its head runs along the way; before the eye it still floats in waves
    const come = EASE.smooth(between(v, 3.9, 5.0)), thru = EASE.smooth(between(v, 5.15, 6.3)), loop = EASE.smooth(between(v, 6.3, 7.3)), back = EASE.smooth(between(v, 9.0, 9.9));
    const h = (lerp(0, eyeF - 0.09, come) + lerp(0, 0.17, thru) + (1 - eyeF - 0.08) * loop) * (1 - back);
    const loose = 1 - EASE.smooth(between(v, 4.6, 5.25));
    const path = (f, out) => {
      const s = f * h; way.getPointAt(Math.min(1, s), out);
      const free = Math.min(1, Math.abs(s - eyeF) * 7) * Math.min(1, s * 8) * loose;
      out.y += 0.06 * Math.sin(s * 34 - v * 7) * free; out.z += 0.04 * Math.cos(s * 27 - v * 6) * free;
      out.y += 0.006 * Math.sin(s * 14 + v / LOOP * 12.566) * Math.min(1, Math.abs(s - eyeF) * 6);
    };
    red.visible = shine.visible = h > 0.004;
    if (red.visible) { red.draw(path, (f) => (f > 0.99 ? 0.0028 : 0.0052)); shine.draw(path, (f) => (f > 0.97 ? 0.008 : 0.016)); }
    path(1, head); tipGlow.position.copy(head).multiplyScalar(u); tipGlow.set(red.visible ? 0.8 * (1 - between(v, 7.3, 7.8)) + 0.8 * bump(v, 8.0, 0.9) : 0);
    set.lamp.set(0.33 + 0.02 * Math.sin(v / LOOP * 6.283 * 3));
  } };
}
export const SCENES = { 'q-thin-thread': make };
