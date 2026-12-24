// どんどん rapidly, steadily (w1009320): a gardener presses a bean into the earth (0..0.7), waters it (0.8..1.5), sits down on his chair
// (1.5..2.3) and opens a newspaper. The sprout comes out at 1.4 and climbs at one even speed, never stopping: past knee, paper, his hat
// (which it takes along), the roof gutter, the weather cock, through a cloud; a bird moves its nest up twice. At 7.6 he looks up and turns
// the empty can upside down. Hold to 9.5 with the tip still climbing, fade, 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { fader, shadow } from './scene-kit.js';
import { BASE, spineX, stalk, leafShapes, curl, tendril, cottage, garden, chair, newspaper, can, hat, birdNest } from './q-beanstalk-grows-parts.js';

const LOOP = 10, T0 = 1.3, TOP = 1.2, CLOUD = 0.96, SEAT = 0.2, CH = [0.33, 0, -0.02];
const ease = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (m, x, y, z) => { m.position.copy(L(x, y, z)); group.add(m); return m; };
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  at(garden(u), 0, 0, 0); at(cottage(u), 1.14, 0, -0.19);
  const seat = at(chair(u, SEAT), CH[0], 0, CH[2]); seat.rotation.y = 0.4;
  const man = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', mustache: true, outfit: 'suit', top: 0x7a5236, bottom: 0x4a5a6a, tie: 0x2f7a5a, shoes: 0x3a2a20 }); group.add(man.group);
  const news = newspaper(u), pot = can(u), straw = hat(u), nest = birdNest(u); group.add(news.group, pot, straw, nest.group);
  const vine = stalk(u); at(vine.mesh, 0, 0, 0.02);
  const wind = tendril(u, [CH[0] + 0.11, 0, CH[2] + 0.025]); at(wind.mesh, 0, 0, 0);
  const LN = 18, leaves = many(leafShapes(u), LN, 0.34); at(leaves, 0, 0, 0.02);
  const tip = curl(u); group.add(tip);
  const drops = many([[G.sphere(0.008 * u, 0, 0, 0, 1, 1.4, 1), 0x8fd0f0]], 10, 0.5); drops.userData.flies = true; group.add(drops);
  const bean = at(new THREE.Mesh(new THREE.SphereGeometry(0.018 * u, 16, 12).scale(1.3, 0.85, 1), new THREE.MeshStandardMaterial({ color: 0xd8c890, roughness: 0.5 })), BASE[0], 0.04, 0.05); bean.name = 'bean';
  const cloud = many([[new THREE.SphereGeometry(0.06 * u, 18, 12).scale(1.15, 0.82, 1), 0xffffff]], 30, 0.55); cloud.userData.flies = true; at(cloud, 0, 0, 0); cloud.name = 'cloud';
  const sh = shadow(u, { w: 0.3, d: 0.18 }); at(sh, CH[0], 0.004, CH[2] + 0.02);
  const fades = [man.group, news.group, pot, straw, nest.group, vine.mesh, wind.mesh, leaves, tip, cloud].map(fader);

  const tall = (v) => TOP * Math.pow(Math.max(0, v - T0) / (LOOP - T0), 0.92);     // one even climb, to the end of the loop

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, h = tall(v), thick = 0.008 + 0.052 * between(v, T0, 9.5);
    // ---- the gardener ----
    man.reset(); man.idle(t, LOOP);
    const crouch = inOut(v, 0, 0.01, 0.7, 0.4), stand = ease(v, 0.7, 1.0), walk = between(v, 1.5, 2.05), sit = ease(v, 2.0, 2.45);
    const px = lerp(0.47, CH[0], EASE.smooth(walk)), pz = lerp(0.04, CH[2] + 0.005, walk);
    man.group.position.copy(L(px, 0, pz)); man.group.rotation.y = v < 1.45 ? 0.95 : lerp(0.95, 0.4, ease(v, 1.45, 2.0));
    if (v > 1.45 && v < 2.1) man.legs((CH[0] - px) / 0.36 * 2, bump(v, 1.45, 0.65));
    const down = 1 - stand; man.sit(Math.max(sit, down * 0.85), lerp(SEAT, 0.12, down) * u); man.lean(0.55 * down + 0.2 * inOut(v, 0.9, 0.3, 1.4, 0.3) - 0.12 * sit, 0);
    const up = ease(v, 7.3, 7.9);                                               // he looks up
    man.face(v > 7.6 ? 'thinking' : 'neutral', 1); man.blink(Math.max(bump(v, 3.4, 0.2), bump(v, 6.6, 0.2), bump(v, 8.9, 0.2)));
    const read = ease(v, 2.1, 2.8);
    man.look(lerp(lerp(0.1, -0.05 + 0.1 * Math.sin(v * 1.6), read), 0.38, up), lerp(lerp(-0.35, -0.2, read), 0.55, up), 0);
    man.group.updateMatrix();
    const inMan = (p) => p.clone().applyMatrix4(man.group.matrix.clone().invert());
    // right arm (his right = picture left): the can; presses the bean first
    const beanAt = inMan(L(BASE[0] - 0.015, 0.06, 0.05));
    const lower = 1 - ease(v, 2.45, 2.9), newsK = ease(v, 2.4, 2.8), drop = ease(v, 7.6, 8.1);
    const pour = inOut(v, 0.85, 0.3, 1.2, 0.25);
    if (v < 0.75) man.arm('R', beanAt, inOut(v, 0.05, 0.3, 0.55, 0.25));
    const holdL = P(0.085, 0.36, 0.2), holdR = P(-0.085, 0.36, 0.2), canUp = P(-0.24, 0.37, 0.15);
    if (v >= 0.75 && v < 2.2) man.arm('R', inMan(L(BASE[0] - 0.19, 0.27, 0.13)), inOut(v, 0.75, 0.25, 1.4, 0.6));
    if (v >= 2.2) { man.arm('L', holdL.clone().lerp(P(0.13, 0.28, 0.16), drop * 0.7), newsK); const r = holdR.clone().lerp(canUp, drop); man.arm('R', r, newsK); }
    // the newspaper: in both hands, then lowered to his lap
    const hl = man.handPos('L'), hr = man.handPos('R');
    const mid = hl.clone().add(hr).multiplyScalar(0.5).applyMatrix4(man.group.matrix);
    const paperAt = mid.clone().add(P(0, 0.015, 0.045)).lerp(L(CH[0] + 0.07, 0.29, 0.14), drop);
    news.group.position.copy(paperAt); news.group.rotation.set(-0.15 - 0.9 * drop, 0.3, -0.15 * drop); news.open(ease(v, 2.6, 3.1) * (1 - 0.5 * drop)); news.group.visible = v > 2.35;
    // the can: in his hand by its back handle (poured, carried to the chair, later turned upside down)
    const ground = v < 1.5 ? L(0.56, 0.05, 0.16) : L(CH[0] - 0.14, 0.05, 0.1), take = v < 3 ? ease(v, 0.7, 0.95) - ease(v, 1.9, 2.3) : ease(v, 7.3, 7.6);
    const turn = v < 3 ? -0.7 * pour : 2.75 * ease(v, 7.9, 8.4) + 0.12 * Math.sin(v * 9) * inOut(v, 8.4, 0.2, 9, 0.2);
    const inHand = man.handPos('R').applyMatrix4(man.group.matrix).add(P(0.075 * Math.cos(turn), 0.075 * Math.sin(turn), 0.04));
    pot.position.copy(ground).lerp(inHand, take); pot.rotation.set(0, 0, turn * take);
    for (let i = 0; i < 10; i++) { const k = (v * 2.6 + i / 10) % 1, on = pour > 0.8 ? 1 : 0; drops.set(i, pot.position.x + (0.135 + k * 0.035 + rand(i, 1) * 0.012) * u, pot.position.y - (0.03 + k * k * 0.14) * u, pot.position.z + (rand(i, 2) - 0.5) * 0.03 * u, on * (1 - 0.4 * k)); }
    drops.commit(); drops.visible = pour > 0.8;
    bean.position.y = L(0, 0.05 - 0.04 * ease(v, 0.3, 0.6), 0).y; bean.visible = v < 0.75;
    // ---- the stalk ----
    vine.set(Math.max(0, h), thick); vine.mesh.visible = h > 0.004;
    for (let i = 0; i < LN; i++) {
      const y = 0.075 + i * 0.062 + (i % 2) * 0.012, side = i % 2 ? 1 : -1, k = EASE.smooth(between(h - y, 0.0, 0.2));
      const big = (0.08 + 0.085 * Math.min(1, (h - y) / 0.6)) * k * (side < 0 && y > 0.36 && y < 0.68 ? 0 : 1);
      leaves.set(i, (spineX(y) + side * thick * 0.6) * u, y * u, (i % 3 - 1) * 0.012 * u, h > y ? big : 0, side > 0 ? lerp(1.3, 0.18 + 0.2 * rand(i, 3), k) : lerp(1.8, 2.9 - 0.2 * rand(i, 4), k), 0);
    }
    leaves.commit();
    tip.position.copy(L(spineX(h), h - 0.012, 0.03)); tip.rotation.set(0, 0, 0.35 * Math.sin(v * 4)); tip.scale.setScalar((0.4 + 0.6 * Math.min(1, h * 6)) * (0.8 + thick * 5)); tip.visible = h > 0.004;
    wind.set(ease(v, 2.7, 4.6));
    // ---- the hat: on his head until the stalk reaches it, then carried up ----
    man.group.updateMatrixWorld(true);
    const headTop = man.head.localToWorld(new THREE.Vector3(0, man.dims.headY + man.dims.headR * 0.62, 0)); group.worldToLocal(headTop);
    const headY = (headTop.y - L(0, 0, 0).y) / u, off = between(h, headY - 0.04, headY + 0.1), k = EASE.smooth(off);
    const carried = Math.max(headY, Math.min(h - 0.14, 0.77 + (h - 0.91) * 0.12)), hx = spineX(carried) - 0.09;
    straw.position.set(lerp(headTop.x, L(hx, 0, 0).x, k), lerp(headTop.y, L(0, carried, 0).y, k), lerp(headTop.z, 0.09 * u, k));
    straw.rotation.set(0.12, 0, lerp(0, 0.38 + 0.06 * Math.sin(v * 3), k));
    // ---- the bird moves its nest up twice: gutter -> chimney top -> a cloud ----
    const m1 = ease(v, 4.5, 5.4), m2 = ease(v, 6.4, 7.4), A0 = [0.9, 0.42], A1 = [1.26, 0.672], A2 = [0.93, CLOUD + 0.045];
    const nx = lerp(lerp(A0[0], A1[0], m1), A2[0], m2), ny = lerp(lerp(A0[1], A1[1], m1), A2[1], m2) + 0.12 * (Math.sin(Math.PI * m1) + 0.6 * Math.sin(Math.PI * m2));
    nest.group.position.copy(L(nx, ny, 0.02));
    const flying = Math.sin(Math.PI * m1) + Math.sin(Math.PI * m2);
    nest.bird.position.set(0, (0.045 + 0.008 * Math.min(1, flying) + 0.01 * Math.max(0, Math.sin(v * 8)) * bump(v, 3.9, 0.6)) * u, 0); nest.bird.rotation.z = 0.25 * Math.sin(v * 22) * Math.min(1, flying * 2);
    // ---- the cloud: whole, then pushed open into a ring ----
    const open = EASE.smooth(between(h, CLOUD - 0.17, CLOUD + 0.06)) * (1 - ease(v, 9.5, 10)), cx = spineX(CLOUD);
    for (let i = 0; i < 30; i++) {
      const a = i / 30 * Math.PI * 2 + 0.2, fill = i % 3 === 0, r0 = fill ? 0.02 + 0.06 * rand(i, 1) : 0.11 + 0.05 * rand(i, 2), r1 = 0.135 + 0.025 * rand(i, 3), r = lerp(r0, r1, open);
      cloud.set(i, (cx + Math.cos(a) * r * 1.45 + 0.008 * Math.sin(v * 0.628 + i)) * u, (CLOUD + Math.sin(a) * r * 0.34 - (fill ? 0.01 : 0)) * u, (Math.sin(a) * r * 0.5 - 0.02) * u, 0.62 + 0.42 * rand(i, 4));
    }
    cloud.commit();
    const all = Math.min(ease(v, 0, 0.3), 1 - ease(v, 9.55, 9.98));
    fades.forEach((f, i) => f(i === 1 ? all * (v > 2.35 ? 1 : 0) : i === 9 ? 1 : all));
    nest.group.visible = all > 0.01; sh.set(sit);
  } };
}
export const SCENES = { 'q-beanstalk-grows': make };
