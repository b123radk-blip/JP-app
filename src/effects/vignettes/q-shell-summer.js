// 思い出す to recall (w1309260): "I remembered the sea in summer." A desk at a snowy window, grey-blue. Two hands in thick grey
// wool search the open drawer (0-1.6), lift out a spiral shell (1.6-2.6), the left thumb wipes its dust (2.7-3.5), gold light wakes
// in its mouth (3.4) and sea water runs out: the desk turns to beach and sea, books to a jetty, lamp to sun, a boat glides, a straw
// hat rolls and a little girl of long ago runs after it. Held 4.8-8.2. The water runs back (8.2-9.2), one grain of sand glitters,
// the shell goes back into the drawer (9.1-9.9). Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { still, ball } from './toy-people-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { desk, drawer, windowPane, lamp, books, jetty, boat, hat, shell, beach, stream } from './q-shell-summer-parts.js';

const LOOP = 10, TILT = 0.5, DX = 0.8, DY = 0.36, DZ = -0.06;
const HOLD = [1.19, 0.57, 0.3], IN = [0.99, 0.17, 0.27];
// keys: [t, value...]; smooth between neighbours
const track = (keys, v) => {
  let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = EASE.smooth(between(v, a[0], b[0]));
  return { a, b, k, at: (n) => a[n].map((x, j) => lerp(x, b[n][j], k)) };
};
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const win = windowPane(u); win.position.copy(L(0.82, 0.86, -0.46)); group.add(win);
  const top = desk(u); top.position.copy(L(DX, DY, DZ)); top.rotation.x = TILT; group.add(top);
  const on = (o, x, z, y = 0) => { o.position.set((x - DX) * u, y * u, z * u); top.add(o); return o; };
  const floor = shadow(u, { w: 1.5, d: 0.7 }); floor.position.copy(L(0.82, 0.005, 0)); group.add(floor);
  const box = drawer(u); box.position.copy(L(0.95, 0.19, 0.27)); box.rotation.x = 0.36; group.add(box);
  const src = [0.82 - DX, 0.09], sea = beach(u, src); top.add(sea.sand, sea.sea);
  const lm = on(lamp(u), 1.3, -0.17), bk = on(books(u), 0.36, -0.15), jt = on(jetty(u), 0.22, -0.02, 0);
  const sun = new THREE.Group(); sun.name = 'sun';
  sun.add(still(u, [[ball(0.075, 0, 0, 0), 0xffd45a]], 'sundisc', { glow: 1 }));
  const halo = glow(u, { color: 0xffb040, w: 0.55 }); halo.position.z = -0.01 * u; sun.add(halo); group.add(sun);
  const warm = glow(u, { color: 0xff9a38, w: 1.3, h: 0.85 }); warm.position.copy(L(0.78, 0.5, -0.3)); group.add(warm);
  const cold = glow(u, { color: 0xbcd6ff, w: 0.3 }); cold.position.copy(L(1.18, 0.64, -0.2)); group.add(cold);
  const bt = on(boat(u), 0.5, -0.17), ht = on(hat(u), 0.8, 0.11);
  const girl = toy(u, { age: 'child', hair: 'ponytail', hairColor: 'chestnut', skin: 'warm', outfit: 'dress', top: 0xff7a4a, shoes: 0xf2c48a });
  const gw = new THREE.Group(); gw.name = 'memory-girl'; gw.add(girl.group); gw.scale.setScalar(0.5); top.add(gw);
  girl.group.traverse((o) => { if (o.material?.emissive) { o.material = o.material.clone(); o.material.emissive.set(0x70300a); o.material.emissiveIntensity = 0.45; } });
  const fGirl = fader(girl.group), fHat = fader(ht), fBoat = fader(bt), fJet = fader(jt), fBook = fader(bk), fLamp = fader(lm);
  const sh = shell(u); sh.scale.setScalar(1.4); group.add(sh);
  const R = realHand(u, { side: 'R', size: 0.27, skin: 'light', sleeve: 0x77767c, cuff: 0x8d8c93, arm: 0.6 }), Lf = realHand(u, { side: 'L', size: 0.27, skin: 'light', sleeve: 0x77767c, cuff: 0x8d8c93, arm: 0.6 });
  group.add(R.group, Lf.group);
  // the mouth of the shell (turned to the left and forward) and where its water lands
  const turn = new THREE.Euler(0.05, -0.38, 0.28); sh.rotation.copy(turn);
  const mouth = sh.userData.mouth.clone().multiplyScalar(1.35).applyEuler(turn).add(L(...HOLD));
  top.updateMatrix(); const land = new THREE.Vector3(src[0] * u, 0.014 * u, src[1] * u).applyMatrix4(top.matrix);
  const fall = stream(u, mouth, land); group.add(fall.mesh);
  const mouthGlow = glow(u, { color: 0xffc040, w: 0.26 }); mouthGlow.position.copy(mouth); mouthGlow.position.z += 0.05 * u; group.add(mouthGlow);
  const dust = glow(u, { color: 0xc8c2b4, w: 0.12 }); group.add(dust);
  const grain = new THREE.Group(); grain.add(still(u, [[ball(0.009, 0, 0, 0), 0xffe2a0]], 'grain', { glow: 1 })); const tw = glow(u, { color: 0xffe0a0, w: 0.14, power: 3 }); tw.position.z = 0.012 * u; grain.add(tw);
  on(grain, 0.66, 0.14, 0.012);

  // hands: [t, palm point, fingers, palm faces]
  const search = [-0.65, 0.05, -0.75], down = [0, -1, 0.1], cupR = [-0.75, 0.45, -0.45], upR = [-0.15, 0.85, 0.3], cupL = [0.7, 0.45, -0.55], upL = [0.3, 0.8, 0.3];
  const at = (dx, dy, dz, b = HOLD) => [b[0] + dx, b[1] + dy, b[2] + dz];
  const rk = [[0, [1.08, 0.27, 0.3], search, down], [0.45, [0.93, 0.245, 0.26], search, down], [0.9, [1.07, 0.25, 0.22], search, down], [1.6, at(0.09, -0.02, 0, IN), cupR, upR],
    [2.6, at(0.15, -0.085, 0), cupR, upR], [9.1, at(0.15, -0.085, 0), cupR, upR], [9.65, at(0.1, -0.01, 0, IN), cupR, upR], [10, [1.08, 0.27, 0.3], search, down]];
  const lk = [[0, [0.72, 0.23, 0.36], [0.56, 0.22, -0.8], down], [0.7, [0.77, 0.24, 0.33], [0.56, 0.22, -0.8], down], [1.6, at(-0.1, -0.01, 0.01, IN), cupL, upL], [2.6, at(-0.14, -0.085, 0.01), cupL, upL],
    [2.9, at(-0.09, -0.06, 0.08), cupL, upL], [3.1, at(-0.02, -0.04, 0.1), cupL, upL], [3.3, at(-0.11, -0.065, 0.08), cupL, upL], [3.45, at(-0.03, -0.04, 0.1), cupL, upL], [3.8, at(-0.15, -0.09, 0.01), cupL, upL],
    [9.1, at(-0.15, -0.09, 0.01), cupL, upL], [9.65, at(-0.11, 0, 0.02, IN), cupL, upL], [10, [0.72, 0.23, 0.36], [0.56, 0.22, -0.8], down]];
  const hand = (h, keys, v, elbow, wig) => {
    const s = track(keys, v), p = s.at(1); p[0] += wig * Math.sin(v * 14) * 0.02; p[1] += wig * Math.abs(Math.sin(v * 9)) * 0.012;
    h.place({ at: L(...p), by: 'palm', fingers: s.at(2), palm: s.at(3), elbow: L(p[0] + elbow[0], p[1] + elbow[1], p[2] + elbow[2]) });
  };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const T = timeline(v, { lift: [1.6, 1], back: [9.1, 0.6], light: [3.3, 0.7], off: [8.7, 0.6], out: [3.7, 1.6, 'smooth'], in: [8.2, 1] });
    const sum = T.out - T.in, lit = T.light - T.off, up = T.lift - T.back;
    win.userData.ph.value = ph;
    sea.U.ph.value = fall.U.ph.value = ph; sea.U.k.value = sum;
    fall.U.a.value = between(v, 3.55, 4.1) - between(v, 8.7, 9.2); fall.U.b.value = between(v, 9.2, 9.3) * 0; fall.mesh.visible = fall.U.a.value > 0.01;
    const sp = [lerp(IN[0], HOLD[0], up), lerp(IN[1], HOLD[1], up) + 0.004 * Math.sin(ph * Math.PI * 8) * up, lerp(IN[2], HOLD[2], up)];
    sh.position.copy(L(...sp)); sh.scale.setScalar(lerp(1, 1.35, up)); sh.rotation.set(turn.x, turn.y, turn.z + 0.12 * Math.sin(between(v, 2.7, 3.5) * Math.PI * 3) * bump(v, 2.7, 0.8));
    sh.userData.inner.emissive.setHex(0xc86a50).lerp(new THREE.Color(0xffa020), lit); sh.userData.inner.emissiveIntensity = 0.2 + 0.3 * lit;
    mouthGlow.set(lit * 0.8); dust.position.copy(L(sp[0] + lerp(-0.08, 0.06, between(v, 2.9, 3.4)), sp[1] + 0.1 + 0.05 * between(v, 2.9, 3.6), sp[2] + 0.06)); dust.set(bump(v, 2.85, 0.8) * 0.8);
    const mem = EASE.smooth(between(v, 4, 5)) - EASE.smooth(between(v, 8.2, 8.9));
    warm.set(mem * 0.62); cold.set((1 - mem) * 0.7);
    // lamp grows into the sun, books into the jetty
    const s = EASE.smooth(between(sum, 0.25, 0.85));
    fLamp(1 - s); lm.visible = s < 0.99; sun.visible = s > 0.01; sun.scale.setScalar(Math.max(0.01, s)); sun.position.copy(L(lerp(1.18, 0.56, s), lerp(0.65, 0.94, s) + 0.1 * Math.sin(Math.PI * s), lerp(-0.22, -0.38, s))); halo.set(0.85 * s);
    fBook(1 - s); bk.visible = s < 0.99; fJet(s); jt.visible = s > 0.01; jt.scale.set(lerp(0.4, 1.15, s), lerp(1.8, 1.25, s), 1.15);
    const m = EASE.smooth(between(sum, 0.6, 1));
    fBoat(m); bt.visible = m > 0.01; bt.position.x = (lerp(0.55, 0.88, between(v, 4.4, 8.9)) - DX) * u; bt.position.y = (0.035 + 0.008 * Math.sin(ph * Math.PI * 16)) * u; bt.rotation.z = 0.05 * Math.sin(ph * Math.PI * 12);
    const run = between(v, 4.7, 7.9), hx = lerp(0.74, 0.4, EASE.out(run));
    fHat(m); ht.visible = m > 0.01; ht.position.set((hx - DX) * u, (0.06 + 0.035 * Math.abs(Math.sin(run * 14)) * (1 - run)) * u, 0.12 * u); ht.rotation.set(0.5, 0, 0.45 * Math.sin(run * 17) * (1 - run * 0.6) + 0.25);
    const gx = lerp(0.95, 0.6, EASE.smooth(between(v, 4.6, 8.1))), going = inOut(v, 4.6, 0.3, 7.8, 0.3);
    girl.reset(); girl.idle(t, LOOP); girl.legs(v * 2.6, going); girl.face('smile', 1); girl.look(0.1, -0.1 * going);
    girl.arm('L', [0.24 * u, 0.36 * u, 0.12 * u], 0.8); girl.arm('R', [-0.24 * u, 0.3 * u, -0.03 * u], 0.6);
    gw.visible = m > 0.01; fGirl(0.88 * m); gw.position.set((gx - DX) * u, 0.012 * u, 0.11 * u); gw.rotation.set(-TILT * 0.5, -1.05, 0);
    const g = inOut(v, 8.8, 0.4, 9.7, 0.3); grain.visible = g > 0.01; grain.scale.setScalar(Math.max(0.01, g)); tw.set(g * (0.6 + 0.4 * Math.sin(v * 12)));
    R.pose('relaxed', R.grip(0.09 * u), up); Lf.pose('relaxed', Lf.grip(0.09 * u), up);
    const thumb = inOut(v, 2.6, 0.3, 3.45, 0.35); if (thumb > 0) Lf.pose(Lf.grip(0.09 * u), 'point', thumb * 0.5);
    hand(R, rk, v, [0.22, -0.36, 0.25], 1 - between(v, 1.2, 1.6));
    hand(Lf, lk, v, [0.03, -0.36, 0.3], 0);
  } };
}
export const SCENES = { 'q-shell-summer': make };
