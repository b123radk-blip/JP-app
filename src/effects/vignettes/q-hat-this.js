// この this (w1582920): in the hat shop the woman takes the yellow straw hat from the counter beside her, holds it to her
// chest, turns it, puts it on her own head and taps its brim twice: this one. The shopkeeper, well away, hands empty, nods.
// Loop 9 s: 0 look, 0.8 reach, 1.5 take, 2.4 turn, 3.3 put on, 4.6 tap, 5..8.2 hold, 8.2 a soft dissolve back.
import * as THREE from 'three';
import { acts, inOut, bump, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, fader } from './scene-kit.js';
import { shop, counter, lamp, hat, blockHead, woman, keeper, inLocal, inScene, forefinger } from './q-hat-this-parts.js';

const LOOP = 9, YELLOW = 0xf0bc30;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  group.add(shop(u, L), counter(u, L, 0.66, 1.42));
  for (const [x, y] of [[0.74, 0.93], [1.36, 0.93]]) { const l = lamp(u); l.position.copy(L(x, y, -0.33)); group.add(l); }
  // the shop behind: a standing oval mirror on the counter's far end, hats on wooden heads
  const mirror = new THREE.Group(); mirror.name = 'mirror';
  const oval = new THREE.Mesh(new THREE.CircleGeometry(0.1 * u, 40), new THREE.MeshStandardMaterial({ color: 0x9fc0c4, roughness: 0.15, metalness: 0.4, emissive: 0x4a6a70, emissiveIntensity: 0.5 })); oval.scale.y = 1.45; oval.position.y = 0.19 * u;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.1 * u, 0.012 * u, 10, 48), new THREE.MeshStandardMaterial({ color: 0xc09a48, roughness: 0.3, metalness: 0.5, emissive: 0x604818, emissiveIntensity: 0.4 })); rim.scale.y = 1.45; rim.position.copy(oval.position);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.018 * u, 0.06 * u, 0.045 * u, 24), rim.material); foot.position.y = 0.022 * u;
  mirror.add(oval, rim, foot); mirror.position.copy(L(1.3, 0.35, -0.06)); mirror.rotation.y = -0.35; group.add(mirror);
  for (const [x, c, k] of [[0.86, 0x33506e, 'top'], [1.06, 0x6a4a3a, 'bowler']]) {
    const s = blockHead(u); s.position.copy(L(x, 0.57, -0.4)); const h = hat(u, k, c, { glowK: 0.14 }); h.position.copy(L(x, 0.74, -0.4)); h.scale.setScalar(0.85); group.add(s, h);
  }
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.44 * u, 0.025 * u, 0.12 * u), new THREE.MeshStandardMaterial({ color: 0x4a2414, emissive: 0x4a2414, emissiveIntensity: 0.2 })); shelf.position.copy(L(0.96, 0.557, -0.39)); group.add(shelf);

  const her = woman(u), him = keeper(u); group.add(her.group, him.group);
  const tip = forefinger(u, her, 'R');
  const straw = hat(u, 'straw', YELLOW), back = hat(u, 'straw', YELLOW); group.add(straw, back);
  const fadeS = fader(straw), fadeB = fader(back);
  const halo = glow(u, { color: 0xffb648, w: 0.62, power: 1.8 }); group.add(halo);
  const HOME = L(0.7, 0.355, -0.01), headY = her.dims.neck + her.dims.headY + 0.062 * u;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const reach = EASE.smooth(between(v, 0.7, 1.5)), lift = EASE.smooth(between(v, 1.6, 2.4)), on = EASE.smooth(between(v, 3.2, 4.1));
    const stay = 1 - EASE.smooth(between(v, 8.2, 8.98)), turned = lift * stay;
    const turn = EASE.smooth(between(v, 2.3, 3.2)), leave = EASE.smooth(between(v, 8.25, 8.95));
    her.reset(); her.idle(t, LOOP); him.reset(); him.idle(t + 2, LOOP);
    her.group.position.copy(L(0.42, 0, 0.1)); her.group.rotation.y = 0.5 - 0.35 * turned;
    him.group.position.copy(L(1.14, 0, -0.24)); him.group.rotation.y = -0.45;
    const see = inOut(v, 0.2, 0.5, 2.1, 0.5);
    her.face('smile', EASE.smooth(between(v, 3.6, 4.2)) * stay); her.blink(bump(v, 0.5, 0.2) + bump(v, 4.4, 0.2) + bump(v, 7.3, 0.2));
    her.look(0.5 * see, -0.35 * see, inOut(v, 4.5, 0.6, 8.0, 0.5) * -0.08);
    him.face('smile', 1); him.look(-0.42, -0.06 - 0.24 * (bump(v, 5.7, 0.55) + bump(v, 6.5, 0.55))); him.blink(bump(v, 3, 0.2));

    // where the hat is (in the scene), its turn and tilt
    const chest = inScene(her, V(0, 0.425, 0.19)), crown = inScene(her, V(0, headY / u, -0.004));
    const p = HOME.clone().lerp(chest, lift); p.y += 0.07 * u * Math.sin(Math.PI * lift);
    const up = inScene(her, V(0, headY / u + 0.085, 0.1));
    if (on > 0) p.copy(chest).lerp(up, EASE.smooth(Math.min(1, on * 1.6))).lerp(crown, EASE.smooth(Math.max(0, on * 2 - 1)));
    const spin = turn * Math.PI * 2, tilt = 0.55 * lift * (1 - on) - 0.07 * on;
    straw.position.copy(p); straw.rotation.set(tilt, her.group.rotation.y * on + spin, -0.06 * on, 'XYZ');
    const tap = bump(v, 4.75, 0.3) + bump(v, 5.2, 0.3);
    straw.position.y -= 0.004 * u * tap;

    // hands: the left one takes it, then both at the brim; then down, and the right forefinger taps
    const local = inLocal(her, p), hold = lift * (1 - EASE.smooth(between(v, 4.1, 4.5)));
    const atHome = inLocal(her, HOME.clone().add(V(-0.13, 0.02, 0.02)));
    if (v < 1.6) her.arm('L', atHome, reach);
    else her.arm('L', atHome.lerp(local.clone().add(V(0.17, 0.015, 0)), Math.min(1, lift * 2)), v < 4.1 ? 1 : 1 - EASE.smooth(between(v, 4.1, 4.6)));
    const brim = local.clone().add(V(-0.17, 0.0, 0.06));
    const point = inOut(v, 4.3, 0.45, 8.2, 0.55);
    if (point > 0) her.arm('R', V(-0.235 + 0.006 * tap, headY / u - 0.075, 0.1), point);
    else her.arm('R', local.clone().add(V(-0.17, 0.01, 0)), Math.min(1, hold * 1.6));
    tip(point > 0.6 ? (point - 0.6) / 0.4 : 0, brim.add(V(0.008 * tap, 0, 0)));

    fadeS(1 - leave); back.position.copy(HOME); back.rotation.set(0, 0, 0); fadeB(leave);
    halo.position.copy(leave > 0.5 ? HOME : p).add(V(0, 0.07, -0.13)); halo.set(0.5 + 0.12 * inOut(v, 4.4, 0.8, 8, 0.6));
  } };
}
export const SCENES = { 'q-hat-this': make };
