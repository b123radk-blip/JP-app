// 狭い narrow (w1237680): a papered study, a man reading in a wing armchair with generous floor on both sides. The thick
// side walls glide in without a sound, pushing the lamp and the side table, until they touch the chair arms; he draws in
// his elbows and lifts the book, looks left, looks right, turns a page. Loop 9.5 s: wide 0-1, walls in 1-3.4, narrow
// hold 3.4-7.0 (looks 3.6-5.6, page 5.7-6.7), walls out 7.0-8.5, elbows stretch 8.5-9.5.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { stageSet, sideWall, armchair, lamp, sideTable, book, flare, floorY } from './q-narrow-room-parts.js';

const LOOP = 9.5, MID = 0.8, WIDE = [0.265, 1.365], SHUT = [0.6, 1.015], S = 0.9;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = stageSet(u), left = sideWall(u, -1), right = sideWall(u, 1), chair = armchair(u), light = lamp(u), table = sideTable(u), read = book(u);
  set.group.position.copy(L(0, 0, 0));
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', glasses: true, outfit: 'sweater', top: 0xe0b23c, bottom: 0x35405a, shoes: 0x3a2418 });
  man.group.scale.setScalar(S);
  group.add(set.group, left, right, chair, light, table, man.group, read.group);
  const F = floorY(-0.01) - 0.012;                                                  // the chair's floor
  chair.position.copy(L(MID, F, -0.01));
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const k = EASE.smooth(between(v, 1, 3.4)) - EASE.smooth(between(v, 7, 8.5));      // 0 wide, 1 narrow
    const xl = lerp(WIDE[0], SHUT[0], k), xr = lerp(WIDE[1], SHUT[1], k);
    left.position.copy(L(xl, 0, 0)); right.position.copy(L(xr, 0, 0)); set.cut(xl - 0.004, xr + 0.004);
    // the lamp (behind the chair) and the table (before its arm) stand until the wall reaches them
    light.position.copy(L(Math.max(0.39, xl - flare(-0.22, -1) + 0.066), floorY(-0.22) - 0.012, -0.22));
    table.position.copy(L(Math.min(1.23, xr + flare(0.19) - 0.072), floorY(0.19) - 0.012, 0.19));

    const tight = EASE.smooth(between(v, 2.3, 3.5)) - EASE.smooth(between(v, 7.2, 8.6));
    const stretch = bump(v, 8.4, 1.05);
    man.reset(); man.idle(t, LOOP); man.sit(1, 0.15 * u);
    man.group.position.copy(L(MID, F, -0.015));
    const by = lerp(0.285, 0.345, tight), bz = lerp(0.158, 0.115, tight), half = lerp(0.108, 0.082, tight) + 0.04 * stretch;
    const turn = EASE.smooth(between(v, 5.75, 6.65)), lift = bump(v, 5.75, 0.9);
    const hand = (x, y, z) => [x * u / S, y * u / S, (z + 0.015) * u / S];
    man.arm('L', hand(half, by - 0.012 + 0.01 * stretch, bz - 0.012), 1);
    man.arm('R', hand(-half + 0.07 * lift, by - 0.012 + 0.04 * lift + 0.01 * stretch, bz - 0.012 + 0.015 * lift), 1);
    read.group.position.copy(L(MID, by + F, bz));
    read.group.rotation.x = -0.12 - 0.08 * tight;
    read.group.scale.set(lerp(1.12, 0.9, tight), 1, 1);
    // the page: from the right half over to the left, rising above the covers on its way
    read.page.visible = turn > 0.001 && turn < 0.999;
    read.page.rotation.y = -0.22 + turn * (Math.PI + 0.44);
    read.page.position.set(0, 0.048 * u * lift, -0.008 * u);
    const lookL = inOut(v, 3.55, 0.45, 4.35, 0.35), lookR = inOut(v, 4.55, 0.45, 5.35, 0.35);
    const looking = Math.min(1, lookL + lookR);
    man.look(-0.85 * lookL + 0.85 * lookR, lerp(-0.3, 0, looking), 0);
    man.face(looking > 0.5 ? 'neutral' : 'smile', looking > 0.5 ? 1 : 0.7);
    man.blink(Math.max(bump(v, 0.6, 0.18), bump(v, 3.45, 0.2), bump(v, 6.9, 0.2)));
  } };
}
export const SCENES = { 'q-narrow-room': make };
