// ドア door (w1087820): a red door stands alone in a green meadow under a grey sky. Loop 10 s: a sheep walks behind it
// (0..3) to show there is nothing there; the knob turns (2.5) and the door swings open toward us (3..4.4) on a bright summer
// sea; a gull and spray come out, a wave runs over the threshold onto the mat (4.6..7.8), the sheep looks in; the open
// door with the sea in it is held (4.4..8.4); it swings shut with a click (8.4..9.4).
import * as THREE from 'three';
import { acts, lerp, bump, wobble, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow, mat, solid, rbox, fader } from './scene-kit.js';
import { door, sea, wash, meadow, sheep, gull, ground, DW, DH } from './q-red-door-parts.js';

const LOOP = 10, PI = Math.PI, X = 0.72, OPEN = 2.14;
const io = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const M = meadow(u, rand); M.group.position.copy(L(0, 0, 0)); group.add(M.group);
  const D = door(u); D.group.position.copy(L(X, ground(0) + 0.012, 0)); group.add(D.group);
  const S = sea(u); S.mesh.position.copy(D.group.position); S.mesh.position.z -= 0.004 * u; group.add(S.mesh);
  const W = wash(u); W.mesh.position.copy(L(X, ground(0.055) + 0.022, 0.055)); W.mesh.rotation.x = 0.29; group.add(W.mesh);
  const coir = mat.cloth(u, 0xb08848);
  const rug = solid(u, coir, 'mat', rbox(0.46, 0.018, 0.2, 0.008)); rug.position.copy(L(X + 0.01, ground(0.18) + 0.006, 0.18)); rug.rotation.x = 0.29; group.add(rug);
  const stripe = solid(u, mat.cloth(u, 0x6a4a22), 'mat-border', rbox(0.41, 0.004, 0.018, 0.001).translate(0, 0.01, 0.074), rbox(0.41, 0.004, 0.018, 0.001).translate(0, 0.01, -0.074)); rug.add(stripe);
  const dry = coir.color.clone(), wet = dry.clone().multiplyScalar(0.42);
  const sh = sheep(u); group.add(sh.group); const fade = fader(sh.group);
  const ss = shadow(u, { w: 0.34, d: 0.16 }); group.add(ss);
  const G1 = gull(u); group.add(G1.group);
  const spill = glow(u, { color: 0x9fe0ff, w: 1.0, h: 1.2 }); spill.position.copy(L(X, 0.5, -0.1)); group.add(spill);
  const floor = glow(u, { color: 0xfff0c0, w: 0.75, h: 0.28 }); floor.rotation.x = -PI / 2 + 0.29; floor.position.copy(L(X, ground(0.14) + 0.03, 0.14)); group.add(floor);
  const spray = many([[G.sphere(0.006 * u), 0xe8fbff]], 70, 0.8); spray.userData.flies = true; group.add(spray);
  const click = many([[G.sphere(0.004 * u), 0xfff4d0]], 6, 0.9); click.userData.flies = true; group.add(click);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const open = io(v, 3.0, 4.5) - io(v, 8.35, 9.35), k = io(v, 3.0, 4.5) * (1 - between(v, 8.7, 9.3));
    D.hinge.rotation.y = -OPEN * open + wobble(v, 9.36, 0.4, 7) * 0.012;
    const turn = EASE.smooth(between(v, 2.45, 2.95)) - io(v, 4.2, 4.8) + bump(v, 9.3, 0.3) * 0.5;
    for (const n of D.knobs) n.rotation.z = -1.25 * turn;
    D.knocker.rotation.x = -Math.abs(wobble(v, 9.36, 0.7, 4)) * 0.5 * between(v, 9.36, 9.5);
    const surge = io(v, 4.5, 5.7) - io(v, 6.2, 7.7) * 0.92 - 0.08 * io(v, 7.7, 8.3);
    S.set(ph, Math.max(0, surge)); S.mesh.visible = open > 0.002; W.set(surge * (open > 0.3 ? 1 : 0), ph);
    coir.color.copy(dry).lerp(wet, io(v, 4.9, 5.6) - io(v, 8.8, 9.9)); coir.emissive.copy(coir.color);
    M.set(ph);
    spill.set(0.34 * k, ph); floor.set(0.45 * k, ph);
    // the sheep: from the left, behind the door, round to the right of it, where it looks in
    const a = io(v, 0.2, 2.7), b = io(v, 2.9, 4.3);
    const x = v < 2.9 ? lerp(0.3, 1.14, a) : lerp(1.14, 1.19, b) + 0.05 * Math.sin(PI * b), z = v < 2.9 ? -0.29 : lerp(-0.29, 0.07, b);
    sh.group.position.copy(L(x, ground(z) - 0.005, z)); sh.group.rotation.y = -PI * 0.93 * b;
    const step = io(v, 0.25, 0.6) * (1 - io(v, 3.9, 4.4));
    sh.walk(v * 2.1, step);
    const peer = io(v, 4.6, 5.4) - io(v, 8.7, 9.3);
    sh.head.rotation.set(0, -0.15 * peer + 0.45 * bump(v, 1.3, 1.1), -0.06 * peer + 0.1 * Math.sin(v * 5) * step);
    sh.head.position.x = (0.12 + 0.03 * peer) * u;
    fade(Math.min(between(v, 0, 0.5), 1 - between(v, 9.45, 9.98)));
    ss.position.copy(L(x, ground(z) + 0.004, z)); ss.rotation.x = 0.29; ss.set(Math.min(between(v, 0, 0.5), 1 - between(v, 9.45, 9.98)), 0);
    // the gull: out of the doorway, a wide turn over the frame, and home
    const f = between(v, 4.3, 8.2), e = Math.sin(PI * f);
    G1.group.visible = f > 0.001 && f < 0.999;
    const at = (s) => L(X + 0.56 * Math.sin(PI * s) ** 1.3 - 0.12 * Math.sin(2 * PI * s), 0.55 + 0.5 * Math.sin(PI * s) ** 0.8 + 0.08 * Math.sin(2 * PI * s), -0.02 + 0.3 * Math.sin(PI * s) ** 0.6);
    const p = at(f), q = at(Math.min(1, f + 0.02)), r = at(Math.max(0, f - 0.02)), d = q.sub(r);
    G1.group.position.copy(p); G1.group.rotation.set(0, Math.atan2(-d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.6, 'YZX');
    G1.group.scale.setScalar(1.15 * Math.min(1, e * 3)); G1.flap(0.55 * Math.sin(v * 11) + 0.12);
    for (let i = 0; i < 70; i++) {
      const life = ((v * 1.1 + rand(i, 3)) % 1), on = between(v, 4.5, 5.0) * (1 - between(v, 7.4, 8.2));
      const sx = (rand(i, 4) - 0.5) * DW * 0.9, vx = (rand(i, 5) - 0.5) * 0.25, up = 0.18 + 0.42 * rand(i, 6) * (i % 4 ? 0.4 : 1);
      spray.set(i, ...L(X + sx + vx * life, ground(0) + 0.05 + up * life - 0.6 * up * life * life + (i % 5 ? 0 : 0.35), 0.02 + (0.12 + 0.2 * rand(i, 7)) * life).toArray(), on * Math.sin(PI * life) * (0.35 + rand(i, 8)), 0);
    }
    spray.commit();
    const c = between(v, 9.34, 9.8);
    for (let i = 0; i < 6; i++) { const g = i * PI / 3; click.set(i, ...L(X + DW / 2 - 0.045 + 0.09 * c * Math.cos(g), ground(0) + 0.42 + 0.09 * c * Math.sin(g), 0.08).toArray(), c > 0 && c < 1 ? Math.sin(PI * c) : 0, 0); }
    click.commit();
  } };
}
export const SCENES = { 'q-red-door': make };
