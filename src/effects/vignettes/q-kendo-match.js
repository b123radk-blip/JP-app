// 試合 match; game (w1312420): a kendo match in an old hall in late sun. The loop (10 s) opens and ends on the two fighters
// facing each other, swords crossed over the white square, the referee and his two flags between them, a row watching.
// 0-1.4 hold; 1.4-2.6 circle half a step, feint; 2.6-3.3 both leap, a clean tap on the helmet (3.3), dust in the sunbeam;
// 3.3 the red flag shoots up, 3.6-5.2 the watchers clap; 5-5.8 both step back; 5.9-7 they bow; 7.1-7.9 step in; hold.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { V3, smooth } from './toy-people-kit.js';
import { beam, glow, shadow } from './scene-kit.js';
import { hall, fighter, referee, watchers, floorY } from './q-kendo-match-parts.js';

const LOOP = 10, HIT = 3.3, TURN = 1.08;
const mix = (a, b, k) => a.clone().lerp(b, k);
// poses of a fighter's sword in his own space: [end of the grip, direction of the blade]
const GUARD = [V3(0, 0.34, 0.09), V3(0, 0.4, 0.92)], HIGH = [V3(0, 0.6, 0.07), V3(0.0, 0.93, -0.3)];
const STRIKE = [V3(0, 0.55, 0.11), V3(0, 0.23, 0.97)], LOW = [V3(0.01, 0.31, 0.08), V3(0.05, -0.25, 0.97)];
const PARRY = [V3(0.01, 0.36, 0.12), V3(0.75, 0.35, 0.56)];
const SEATS = [0.47, 0.62, 0.755, 1.045, 1.18, 1.34];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const base = L(0, 0, 0), world = new THREE.Group(); world.name = 'world'; world.position.copy(base); group.add(world);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  world.add(hall(u));
  const red = fighter(u, { plate: 0xa3141c, ribbon: 0xf0262c, name: 'red' }), white = fighter(u, { plate: 0x14141a, ribbon: 0xffffff, name: 'white' });
  const ref = referee(u); ref.group.position.copy(P(0.905, floorY(-0.2), -0.2)); ref.group.scale.setScalar(1.04);
  world.add(red.group, white.group, ref.group, watchers(u, SEATS, -0.37));
  const shades = [0, 1].map((i) => { const s = shadow(u, { w: 0.3, d: 0.15 }); s.name = 'shade' + i; world.add(s); return s; });
  const beams = [[0.5, 0.98, -0.42, 0.13], [1.25, 0.98, -0.4, 0.09]].map(([x, y, z, r], i) => { const b = beam(u, { len: 0.95, r0: 0.05, r1: r, color: 0xffd28a }); b.name = 'beam' + i; b.position.copy(P(x, y, z)); b.rotation.set(0, -0.3, -1.05); world.add(b); return b; });
  const clap = many([[new THREE.SphereGeometry(0.017 * u, 10, 8).scale(0.7, 1.15, 1), 0xe4b08a]], SEATS.length * 2, 0.4); clap.name = 'claphands'; world.add(clap);
  const motes = many([[new THREE.SphereGeometry(0.0045 * u, 7, 5), 0xffe9b8]], 64, 1); motes.name = 'motes'; motes.userData.flies = true; world.add(motes);   // 0..29 in the light, 30..63 the dust of the tap
  const flash = glow(u, { color: 0xfff0c0, w: 0.3, h: 0.24 }); flash.name = 'hitglow'; world.add(flash);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const circle = inOut(v, 1.4, 0.7, 2.3, 0.5), feint = bump(v, 2.05, 0.4);
    const raise = smooth(between(v, 2.6, 3.0)), cut = EASE.in(between(v, 3.05, HIT)), ease = smooth(between(v, 3.9, 4.8));
    const lunge = smooth(between(v, 2.75, HIT)), back = smooth(between(v, 5.0, 5.8)), forth = smooth(between(v, 7.1, 7.9));
    const apart = back - forth, bow = inOut(v, 5.95, 0.5, 6.7, 0.4), low = inOut(v, 5.6, 0.45, 6.8, 0.45);
    const stepping = inOut(v, 5.0, 0.2, 5.6, 0.2) + inOut(v, 7.1, 0.2, 7.7, 0.2), breathe = Math.sin(t * Math.PI * 2 * 4 / LOOP);
    [[red, 0.41, 1], [white, 1.29, -1]].forEach(([f, x0, s], i) => {
      const striker = i === 0, stay = 1 - ease;
      const fwd = (striker ? 0.25 : 0.04) * lunge * (1 - smooth(between(v, 4.2, 5.0))) + (striker ? 0 : 0.065 * feint) - 0.07 * apart;
      const hop = (striker ? 0.06 : 0.035) * bump(v, 2.85, 0.65);
      const z = s * 0.045 * circle * -1 + (striker ? 0.008 : -0.008);
      f.group.position.copy(P(x0 + s * fwd, floorY(z) + hop, z)); f.group.rotation.y = s * TURN;
      let a = GUARD[0].clone(), d = GUARD[1].clone();
      d.x += 0.07 * Math.sin(v * 7) * circle * -1; d.y += 0.012 * breathe - (striker ? 0 : 0.25 * feint);
      const to = (pose, k) => { a.lerp(pose[0], k); d.lerp(pose[1], k); };
      if (striker) { to(HIGH, raise * (1 - cut)); to(STRIKE, cut * stay); a.y -= 0.012 * wobble(v, HIT, 0.5, 5); } else to(PARRY, lunge * stay);
      to(LOW, low);
      f.hold(a, d);
      f.upper.rotation.x = 0.58 * bow + (striker ? 0.02 : 0.12) * lunge * stay + 0.008 * breathe;
      f.tails.rotation.x = 0.55 * (bump(v, 2.8, 1.1) + 0.6 * bump(v, 5.0, 1.0)) - f.upper.rotation.x * 0.8 + 0.05 * breathe; f.tails.rotation.z = 0.1 * wobble(v, HIT, 1.6, 2.5);
      shades[i].position.copy(P(x0 + s * fwd, floorY(z) + 0.004, z)); shades[i].set(0.7);
    });
    // the referee: flags low and outward; at the hit the red one shoots up
    const up = EASE.back(between(v, HIT + 0.05, HIT + 0.45)) * (1 - smooth(between(v, 4.9, 5.6)));
    ref.put(0, mix(V3(-0.135, 0.37, 0.07), V3(-0.19, 0.7, 0.04), up), mix(V3(-0.75, -0.55, 0.25), V3(-0.3, 1, 0), up));
    ref.put(1, V3(0.135, 0.37 + 0.004 * breathe, 0.07), V3(0.75, -0.55, 0.25));
    const clapping = inOut(v, 3.6, 0.3, 4.9, 0.3);
    SEATS.forEach((x, i) => {
      const gap = 0.016 + clapping * 0.024 * (0.5 - 0.5 * Math.cos((v - 3.6) * Math.PI * 2 * 3 + i));
      for (const s of [-1, 1]) clap.set(i * 2 + (s > 0 ? 1 : 0), (x + s * gap) * u, (floorY(-0.37) + 0.12 + 0.035 * clapping) * u, (-0.37 + 0.085) * u, 1, -s * 0.3);
    });
    clap.commit();
    for (let i = 0; i < 30; i++) {
      const f = ((v / LOOP + rand(i, 1)) % 1), x = 0.45 + rand(i, 2) * 0.95;
      motes.set(i, (x + 0.03 * Math.sin(f * Math.PI * 4 + i)) * u, (0.25 + 0.75 * (1 - f) * (0.6 + 0.4 * rand(i, 3))) * u, (-0.3 + 0.35 * rand(i, 4)) * u, Math.sin(Math.PI * f) * (0.5 + rand(i, 5)));
    }
    const h = between(v, HIT, HIT + 1.3), hx = 1.21, hy = floorY(0) + 0.7;
    for (let i = 0; i < 34; i++) {
      const a = rand(i, 6) * Math.PI * 2, r = (0.05 + 0.15 * rand(i, 7)) * EASE.out(h);
      motes.set(30 + i, (hx + Math.cos(a) * r) * u, (hy + Math.abs(Math.sin(a)) * r - 0.06 * h * h) * u, (0.1 + 0.06 * rand(i, 8)) * u, h > 0 && h < 1 ? (1 - h) * (1.2 + 2 * rand(i, 9)) : 0);
    }
    motes.commit();
    flash.position.copy(P(hx - 0.04, hy, 0.14)); flash.set(0.55 * bump(v, HIT - 0.05, 0.55));
    beams.forEach((b, i) => b.set(0.75 + 0.1 * Math.sin(v / LOOP * Math.PI * 2 + i) + 0.2 * bump(v, HIT, 1)));
  } };
}
export const SCENES = { 'q-kendo-match': make };
