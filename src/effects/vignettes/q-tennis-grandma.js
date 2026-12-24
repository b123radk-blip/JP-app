// テニス tennis (w1080000): "my grandmother is very good at tennis". Red clay court, net, owl umpire. A sporty young man runs,
// leaps and stretches; grandma barely moves and returns every ball with a flick. Loop 9 s: his shot 0, hers 0.9, his 1.9,
// hers 2.8, his 3.7; she lifts her tea off the net post (3.9) and returns the next ball without looking (5.0); his 5.8;
// HOLD 6.4..8.4: racket meets ball, he hangs far off in full stretch; 8.4..9 the ball flies back to him.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, mist, shadow } from './scene-kit.js';
import { still, ball as blob, tube, pillow } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { court, hedge, chair, racket, tennisBall, teacup, floorY, TILT, NET, HEAD } from './q-tennis-grandma-parts.js';

const LOOP = 9, HIT = 6.4, LEAVE = 8.4;
const sm = x => x * x * (3 - 2 * x);
// keys: t, x, z, hand (from the feet: across, up, toward), racket angle (+ = head to the left), lean [fwd, side]
const MAN = [
  [0, 0.47, 0.06, [0.16, 0.36, 0.1], -1.2], [0.45, 0.46, 0.04, [0.13, 0.36, 0.1], -0.9],
  [1.25, 0.46, 0.0, [0.15, 0.32, 0.1], -1.1], [1.9, 0.45, -0.1, [-0.14, 0.66, 0.06], 0.75], [2.4, 0.42, -0.04, [0.14, 0.34, 0.1], -1.1],
  [3.7, 0.57, 0.15, [0.21, 0.24, 0.08], -1.75], [4.3, 0.44, 0.12, [0.15, 0.33, 0.1], -1.1], [5.1, 0.37, 0.12, [0.15, 0.33, 0.1], -1.1],
  [5.8, 0.4, 0.12, [-0.13, 0.62, 0.08], 0.9], [6.4, 0.65, 0.0, [-0.11, 0.68, 0.08], 0.9],
  [8.4, 0.64, -0.01, [-0.12, 0.68, 0.08], 0.97], [8.75, 0.53, 0.03, [0.15, 0.27, 0.1], -0.9], [9, 0.47, 0.06, [0.16, 0.36, 0.1], -1.2]];
const GRAN = [
  [0, 1.27, 0.07, [-0.13, 0.36, 0.06], 0.6], [0.9, 1.25, 0.07, [-0.17, 0.38, 0.08], 1.05], [1.8, 1.27, 0.07, [-0.12, 0.36, 0.08], 0.7],
  [2.8, 1.23, 0.09, [-0.17, 0.4, 0.08], 0.95], [3.6, 1.24, 0.1, [-0.12, 0.34, 0.08], 0.9], [4.2, 1.20, 0.16, [-0.1, 0.33, 0.02], 1.5],
  [5.0, 1.21, 0.15, [-0.15, 0.36, -0.02], 1.25], [5.7, 1.20, 0.16, [-0.1, 0.33, 0.04], 1.4], [6.4, 1.24, 0.11, [-0.19, 0.4, 0.1], 1.15],
  [8.4, 1.24, 0.11, [-0.19, 0.4, 0.1], 1.15], [9, 1.27, 0.07, [-0.13, 0.36, 0.06], 0.6]];
function key(list, v) {
  let i = 0; while (i < list.length - 2 && v >= list[i + 1][0]) i++;
  const a = list[i], b = list[i + 1], k = sm(clamp((v - a[0]) / (b[0] - a[0]), 0, 1));
  return { x: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), h: a[3].map((q, n) => lerp(q, b[3][n], k)), ang: lerp(a[4], b[4], k),
    speed: Math.hypot(b[1] - a[1], b[2] - a[2]) / (b[0] - a[0]) * 6 * k * (1 - k) };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const ct = court(u); ct.position.copy(L(0, 0.09, 0)); ct.rotation.x = TILT; group.add(ct);
  const hg = hedge(u); hg.position.copy(L(0, 0.1, 0)); group.add(hg);
  const ch = chair(u); ch.group.position.copy(L(0.9, floorY(-0.36), -0.36)); group.add(ch.group);

  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'brown', skin: 'tan', outfit: 'tee', top: 0x1668d8, bottom: 0x1d2233, shorts: true, shoes: 0xf4f4f4 });
  const gran = toy(u, { age: 'elder', hair: 'bun', hairColor: 'white', outfit: 'dress', top: 0xfaf8f0, bottom: 0xfaf8f0, shoes: 0xf4f4f4, trim: 0x2f6fb0 });
  group.add(man.group, gran.group);
  const R = man.dims.headR / u, HY = man.dims.headY;
  const band = still(u, [[G.torus(R * 0.99, 0.014, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2), 0xffffff], [G.torus(R * 0.99, 0.0155, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).scale(1.002, 0.35, 1.002), 0xe04430]], 'band');
  band.position.y = HY + R * 0.42 * u; band.scale.multiply(new THREE.Vector3(0.95, 1, 0.95)); man.head.add(band);
  const gr = gran.dims.headR / u;
  const visor = still(u, [[G.torus(gr * 0.98, 0.012, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2), 0x2e8b57], [blob(gr * 0.95, 0, -0.004, gr * 0.62, 1, 0.1, 0.85), 0x2e8b57]], 'visor');
  visor.position.y = gran.dims.headY + gr * 0.45 * u; visor.rotation.x = -0.12; gran.head.add(visor);
  const nk = gran.dims.neck / u;
  const cardi = still(u, [[blob(0.105, 0, nk - 0.045, -0.04, 1.05, 0.55, 0.7), 0xc0394a],
    [tube([[-0.075, nk - 0.01, -0.02], [-0.07, nk - 0.05, 0.07], [-0.012, nk - 0.09, 0.098]], 0.023), 0xc0394a],
    [tube([[0.075, nk - 0.01, -0.02], [0.07, nk - 0.05, 0.07], [0.012, nk - 0.09, 0.098]], 0.023), 0xc0394a],
    [tube([[-0.012, nk - 0.09, 0.098], [0.035, nk - 0.14, 0.098]], 0.015), 0xc0394a], [tube([[0.012, nk - 0.09, 0.098], [-0.035, nk - 0.14, 0.098]], 0.015), 0xc0394a]], 'cardigan');
  gran.group.add(cardi);

  const rm = racket(u, { frame: 0x20242c, throat: 0xe04430, grip: 0xffffff }), rg = racket(u);
  const bl = tennisBall(u), cup = teacup(u); bl.userData.s0 = bl.scale.x; group.add(rm, rg, bl, cup);
  const flash = glow(u, { color: 0xfff2a0, w: 0.24, h: 0.24 }); group.add(flash);
  const puffs = [1.9, 3.7, 5.8, 6.4].flatMap(t => [0, 2].map(i => { const m = mist(u, { color: 0xc85a32, w: 0.2, h: 0.11 }); group.add(m); return { m, t, i }; }));
  const sh = [shadow(u, { w: 0.22, d: 0.13 }), shadow(u, { w: 0.22, d: 0.13 })]; group.add(...sh);

  const tmp = new THREE.Vector3(), axis = new THREE.Vector3(0, 1, 0);
  function player(p, k, ry, jump, t) {
    p.reset(); p.idle(t, LOOP);
    p.group.position.copy(L(k.x, floorY(k.z) + jump, k.z)); p.group.rotation.set(0, ry, 0);
    tmp.set(k.h[0] * u, k.h[1] * u, k.h[2] * u).applyAxisAngle(axis, -ry);
    p.arm('R', [tmp.x, tmp.y, tmp.z], 1);
  }
  const hold = (p, rk, ang) => {
    const h = p.handPos('R').clone().applyQuaternion(p.group.quaternion).add(p.group.position);
    rk.position.copy(h); rk.position.z += 0.045 * u; rk.rotation.set(0, 0, ang);
  };
  function manAt(v, t) {
    const k = key(MAN, v), leap = 0.16 * inOut(v, 1.55, 0.35, 1.95, 0.35) + 0.03 * inOut(v, 3.35, 0.3, 3.75, 0.3) + 0.15 * inOut(v, 5.45, 0.35, 5.85, 0.25) + 0.2 * inOut(v, 6.05, 0.45, LEAVE, 0.4);
    player(man, k, 0.65, leap, t);
    const air = clamp(leap / 0.12, 0, 1), run = clamp(k.speed * 4, 0, 1) * (1 - air);
    man.legs(v * 2.6, Math.max(run, air * 0.85));
    const lunge = inOut(v, 3.2, 0.5, 3.8, 0.5), reach = inOut(v, 6.0, 0.5, LEAVE, 0.5) + inOut(v, 1.4, 0.5, 2.0, 0.4) + inOut(v, 5.3, 0.4, 5.9, 0.3);
    man.lean(0.45 * lunge + 0.08, 0.3 * reach);
    man.arm('L', [0.22 * u, (0.34 + 0.12 * air) * u, 0.02 * u], Math.max(run * 0.6, air, lunge));
    man.group.rotation.z = 0.65 * inOut(v, 5.95, 0.5, LEAVE, 0.45);
    let sw = 0; for (const c of [0, 1.9, 3.7, 5.8, LOOP]) sw += -0.7 * bump(v, c - 0.35, 0.35) + 0.6 * bump(v, c, 0.35);
    hold(man, rm, k.ang + sw);
    man.face('neutral', 1); man.blink(bump(v, 4.6, 0.2));
    return k;
  }
  const lip = (gran.dims.neck + gran.dims.headY) / u - 0.08;
  function granAt(v, t) {
    const k = key(GRAN, v);
    player(gran, k, -0.55, 0, t);
    const step = clamp(k.speed * 8, 0, 1); gran.legs(v * 1.6, step * 0.5);
    let sw = 0; for (const c of [0.9, 2.8, 5.0, HIT]) sw += -0.4 * bump(v, c - 0.25, 0.25) + (c === HIT ? 0 : 0.6 * bump(v, c, 0.35));
    sw += -0.5 * between(v, LEAVE, LEAVE + 0.2) * (1 - between(v, LEAVE + 0.25, LOOP));
    hold(gran, rg, k.ang + sw);
    // the tea: hand to the cup, up to the lips, back to the post
    const reach = inOut(v, 3.55, 0.45, 5.75, 0.45), lift = inOut(v, 4.1, 0.5, 5.3, 0.45);
    const rest = L(NET.x1 + 0.006, 0, 0); rest.y = L(0, 0.09 + 0.243 * Math.cos(TILT) - NET.z1 * Math.sin(TILT), 0).y; rest.z = (NET.z1 * Math.cos(TILT) + 0.243 * Math.sin(TILT)) * u + L(0, 0, 0).z;
    const inv = tmp.copy(rest).sub(gran.group.position).applyAxisAngle(axis, 0.55);
    const to = [lerp(inv.x, 0.03 * u, lift), lerp(inv.y + 0.02 * u, (lip - 0.03) * u, lift), lerp(inv.z, 0.15 * u, lift)];
    gran.arm('L', to, reach);
    if (v > 4.0 && v < 5.77) {
      cup.position.copy(gran.handPos('L')).applyAxisAngle(axis, -0.55).add(gran.group.position);
      cup.position.z += 0.035 * u; cup.position.y -= 0.02 * u;
      cup.position.lerp(rest, 1 - between(v, 4.0, 4.12) + between(v, 5.65, 5.77));
    } else cup.position.copy(rest);
    cup.rotation.set(0, 0, -0.45 * inOut(v, 4.5, 0.3, 5.1, 0.3));
    gran.face(v > 4.4 && v < 5.35 ? 'sleepy' : 'smile', 1);
    gran.look(lerp(-0.25, 0.45, lift), -0.05 * lift); gran.blink(Math.max(bump(v, 1.5, 0.2), inOut(v, 4.45, 0.2, 5.25, 0.2)));
  }
  const headOf = rk => new THREE.Vector3(-Math.sin(rk.rotation.z) * HEAD * u, Math.cos(rk.rotation.z) * HEAD * u, 0.035 * u).add(rk.position);
  // where the racket heads are at each contact: the ball goes exactly there
  const C = [[0, 'm'], [0.9, 'g'], [1.9, 'm'], [2.8, 'g'], [3.7, 'm'], [5.0, 'g'], [5.8, 'm'], [HIT, 'g']].map(([t, w]) => {
    (w === 'm' ? manAt : granAt)(t, 0); return { t, p: headOf(w === 'm' ? rm : rg) };
  });
  const ARC = [0.3, 0.3, 0.26, 0.2, 0.42, 0.24, 0.12];
  const ballAt = (v, out) => {
    if (v >= HIT && v < LEAVE) { out.copy(C[7].p); out.x -= 0.012 * u * between(v, HIT, LEAVE); return out; }
    if (v >= LEAVE) { const k = between(v, LEAVE, LOOP); out.lerpVectors(C[7].p, C[0].p, k); out.x -= 0.012 * u * (1 - k); out.y += 0.26 * u * 4 * k * (1 - k); return out; }
    let i = 0; while (i < 6 && v >= C[i + 1].t) i++;
    const k = between(v, C[i].t, C[i + 1].t); out.lerpVectors(C[i].p, C[i + 1].p, k); out.y += ARC[i] * u * 4 * k * (1 - k); return out;
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const mk = manAt(v, t); granAt(v, t);
    ballAt(v, bl.position); bl.rotation.set(v * 9, v * 5, 0);
    const held = inOut(v, HIT - 0.1, 0.15, LEAVE - 0.1, 0.2);
    bl.scale.setScalar(bl.userData.s0 * (1 + 0.15 * held));
    flash.position.copy(C[7].p); flash.position.z -= 0.02 * u; flash.set(held * (0.75 + 0.15 * Math.sin(v * 4)), v / LOOP);
    ch.head.rotation.y = clamp((bl.position.x - L(0.9, 0, 0).x) / u * 1.8, -0.8, 0.8);
    for (const { m, t: c, i } of puffs) {
      const s = c - 0.45 + i * 0.07, last = c === HIT, k = between(v, s, s + (last ? 2.6 : 1.1)), mp = key(MAN, last ? 6.0 : c - 0.3);
      const fade = inOut(v, s, 0.2, s + (last ? 2.0 : 0.6), 0.5);
      m.position.copy(L(mp.x + (i - 1) * 0.08 + (i - 1) * 0.05 * k, floorY(mp.z) + 0.035 + 0.05 * k, mp.z + 0.06)); m.set(fade * 0.85, v / LOOP + i * 0.3);
    }
    [[mk.x, mk.z, sh[0]], [key(GRAN, v).x, key(GRAN, v).z, sh[1]]].forEach(([x, z, s]) => { s.position.copy(L(x, floorY(z) + 0.008, z)); s.rotation.x = TILT; s.set(0.55, 0); });
  } };
}
export const SCENES = { 'q-tennis-grandma': make };
