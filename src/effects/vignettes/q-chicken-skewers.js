// 鶏肉 chicken meat (w1253020): a street stall's charcoal grill at night. Five skewers of chicken and spring onion lie raw
// and pink; they make a quarter turn one after another (1.0 white, 2.3 golden, 3.6 brown with grill marks), fat drips and
// small flames lick up; a brush from the clay pot paints them with dark sauce (4.7-6.6); one rises, turns in the light,
// steaming, a drop running (7.0-9.1, held); it lies down again and all turn pale (9.2-10). A roast leg and a hen lantern.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, steam, mist } from './scene-kit.js';
import { skewer, grill, flame, pot, brush, drumstick, boards, counter, lantern } from './q-chicken-skewers-parts.js';

const LOOP = 10, TILT = 0.82, STEP = 0.162, LIFT = 2, TURNS = [1.0, 2.3, 3.6], BACK = 9.25;
const soft = (k) => k * k * (3 - 2 * k);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const stall = counter(u); stall.position.copy(L(0, 0, 0)); group.add(stall);
  const bbq = grill(u); bbq.position.copy(L(0.66, 0.33, -0.01)); bbq.rotation.x = TILT; group.add(bbq);
  bbq.updateMatrix();
  const skewers = [0, 1, 2, 3, 4].map((i) => { const s = skewer(u, i); group.add(s); return s; });
  const rest = skewers.map((_, i) => ({ p: new THREE.Vector3((i - 2) * STEP * u, 0.06 * u, -0.005 * u).applyMatrix4(bbq.matrix), q: bbq.quaternion.clone() }));
  const show = { p: L(0.645, 0.78, 0.12), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, Math.PI / 2, 0.1, 'ZYX')) };
  const roll = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);

  const jar = pot(u); jar.position.copy(L(1.23, 0.275, -0.12)); group.add(jar);
  const paint = brush(u); group.add(paint);
  const lay = (p, rx, sx) => new THREE.Matrix4().compose(p.divideScalar(u), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), new THREE.Vector3(sx, 1, 1));
  group.add(boards(u, [lay(L(1.23, 0.258, -0.12), 0, 0.7), lay(L(1.25, 0.072, 0.14), 0.42, 1)]));
  const leg = drumstick(u); leg.position.copy(L(1.21, 0.175, 0.17)); leg.rotation.set(0.3, 0, 0.3); leg.scale.setScalar(1.22); group.add(leg);
  const lamp = lantern(u); lamp.position.copy(L(1.33, 0.97, -0.14)); lamp.rotation.y = -0.16; group.add(lamp);
  const lampGlow = glow(u, { color: 0xff9a40, w: 0.66 }); lampGlow.position.copy(L(1.33, 0.97, -0.3)); group.add(lampGlow);
  const fire = glow(u, { color: 0xff5a14, w: 1.15, h: 0.45, power: 1.8 }); fire.position.copy(L(0.66, 0.3, -0.27)); group.add(fire);
  const light = glow(u, { color: 0xffc070, w: 1.05, h: 0.52, power: 1.7 }); light.position.copy(L(0.645, 0.8, -0.12)); group.add(light);
  const flames = [1, 2, 3, 4].map((i) => { const f = flame(u, i + 1); group.add(f); f.position.set((i - 2.5) * STEP * u * 0.98, -0.015 * u, (i % 2 ? 0.14 : 0.02) * u).applyMatrix4(bbq.matrix); return f; });
  const smoke = steam(u, { w: 0.9, h: 0.5, n: 6, color: 0x9a8f8c }); smoke.position.copy(L(0.66, 0.38, -0.2)); group.add(smoke);
  const hot = steam(u, { w: 0.62, h: 0.36, n: 4, color: 0xfff4e6 }); hot.position.copy(L(0.67, 0.86, 0.12)); group.add(hot);
  const haze = mist(u, { color: 0x6a5a62, w: 1.3, h: 0.32 }); haze.position.copy(L(0.7, 0.62, -0.32)); group.add(haze);
  const drips = many([[G.sphere(0.0085 * u, 0, 0, 0, 1, 1.5, 1), 0xffc24a]], 14, 1.1); drips.userData.flies = true; group.add(drips);
  const drop = many([[G.sphere(0.014 * u, 0, 0, 0, 1, 1.35, 1), 0x6a2306]], 1, 0.7); drop.userData.flies = true; group.add(drop);
  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  const onGrill = (x, y, z, out) => out.set(x * u, y * u, z * u).applyMatrix4(bbq.matrix);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    bbq.userData.coals.ph.value = ph;
    const pale = 1 - soft(between(v, BACK, 9.9));
    const sweep = between(v, 5.15, 6.45);
    const up = soft(between(v, 6.85, 7.55)) * (1 - soft(between(v, 9.0, 9.55)));
    skewers.forEach((s, i) => {
      const d = i * 0.11;
      let turn = 0, hop = 0, cook = 0;
      TURNS.forEach((at) => { const k = soft(between(v, at + d, at + d + 0.34)); turn += k; hop += bump(v, at + d, 0.34); cook += soft(between(v, at + d + 0.05, at + d + 0.65)) / 3; });
      turn += soft(between(v, BACK + d * 0.5, BACK + d * 0.5 + 0.34)); hop += bump(v, BACK + d * 0.5, 0.34);
      s.userData.food.cook.value = cook * pale;
      s.userData.food.sauce.value = soft(between(sweep, (4 - i) * 0.2, (4 - i) * 0.2 + 0.2)) * pale;
      const k = i === LIFT ? up : 0;
      s.position.copy(rest[i].p).lerp(show.p, k); s.position.y += (0.035 * hop + (i === LIFT ? 0.06 * bump(k, 0, 1) : 0)) * u;
      const spin = turn * Math.PI / 2 + (i === LIFT ? Math.PI * 2 * soft(between(v, 7.35, 9.1)) : 0);
      s.quaternion.copy(rest[i].q).slerp(show.q, k).multiply(roll.setFromAxisAngle(Z, spin));
      s.scale.setScalar(1 + 0.43 * k);
      s.userData.negi.rotation.z = -turn * Math.PI / 2 + k * Math.PI / 2;           // the onion rounds stay lying across, so they read
    });
    // the brush: out of the pot, along each skewer from right to left, back into the pot
    const out = soft(between(v, 4.6, 5.15)), back = soft(between(v, 6.45, 7.05));
    const at = (s, o) => onGrill(lerp(2.3, -2.3, s) * STEP, 0.115, 0.01 + 0.13 * Math.sin(s * Math.PI * 9), o);
    const home = P.copy(jar.position); home.y += (0.085 + 0.09 * bump(v, 4.3, 0.35)) * u;
    paint.position.copy(home).lerp(at(sweep, Q), out * (1 - back));
    paint.position.y += 0.2 * u * (bump(v, 4.6, 0.55) + bump(v, 6.45, 0.6));
    const busy = out * (1 - back);
    paint.rotation.set(0.5 * busy, 0, lerp(-0.42, -0.6, busy));
    // fat on the coals: drips and little flames while they cook
    const sizzle = inOut(v, 2.2, 0.5, 6.6, 0.8);
    for (let i = 0; i < 14; i++) {
      const k = (ph * 14 + rand(i, 1)) % 1, col = i % 5;
      onGrill((col - 2) * STEP + (rand(i, 2) - 0.5) * 0.08, 0.04, -0.16 + rand(i, 3) * 0.34, P);
      const on = sizzle > 0.05 && k < 0.5 && !(col === LIFT && up > 0.02);
      drips.set(i, P.x, P.y - 0.22 * u * k * k * 4 * 0.5, P.z + 0.04 * u, on ? sizzle : 0.001, 0);
    }
    drips.commit();
    flames.forEach((f, i) => f.set(sizzle * (0.25 + 0.75 * Math.max(0, Math.sin(ph * Math.PI * 2 * (5 + (i % 3)) + i * 2.3))), ph));
    fire.set(0.34 + 0.06 * Math.sin(ph * Math.PI * 8) + 0.14 * sizzle);
    lampGlow.set(0.45 + 0.04 * Math.sin(ph * Math.PI * 6));
    smoke.set(0.3 + 0.55 * sizzle, (ph * 3) % 1);
    haze.set(0.14 + 0.1 * sizzle, ph);
    light.set(0.62 * up); hot.set(1.3 * up, (ph * 6) % 1);
    // a drop of sauce gathers under the raised skewer and falls
    const g = between(v, 7.7, 8.3), fall = between(v, 8.3, 8.75);
    drop.set(0, show.p.x + 0.004 * u, show.p.y - (0.072 + 0.015 * g + 0.3 * fall * fall) * u, show.p.z + 0.04 * u, v > 7.7 && fall < 1 ? Math.max(0.01, soft(g)) : 0.001, 0); drop.commit();
  } };
}
export const SCENES = { 'q-chicken-skewers': make };
