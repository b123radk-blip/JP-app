// どう "how is it?" (w1008910): この服はどうですか. A clothes shop. A woman on a stool, chin on hand; the fitting-room curtain
// sweeps open and a man shows her clothes, arms out, head tilted: how? 10 s: 0.0-2.9 a much too big checked suit, he turns
// round, asks; her flat hand tips: so-so. 2.9-5.4 a silver disco suit with flares; she shakes her head. 5.4-10 a plain dark
// blue suit, he comes out shyly and asks; she gets up, both thumbs up; held 7.3-9.4; back in, curtain.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { mat, solid, rbox, shadow } from './scene-kit.js';
import { floor, floorY, bigHand, onHand, suit, booth, stool, rail } from './q-how-look-parts.js';

const LOOP = 10, MX = 0.95;
// each round: [curtain opens, walks out, asks from, asks until, walks back, curtain shuts]
const ROUNDS = [[0.0, 0.15, 1.4, 2.65, 2.45, 2.55], [2.9, 3.0, 3.55, 4.75, 4.8, 4.95], [5.4, 5.75, 6.55, 9.35, 9.4, 9.6]];
const ease = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  group.add(floor(u, L, { x0: 0.18, x1: 1.34, material: mat.wood(u, 0x9a6a40) }));
  group.add(solid(u, mat.plaster(u, 0x9fb0a4), 'wall', rbox(1.0, 1.16, 0.02, 0.006)));
  group.children.at(-1).position.copy(L(0.86, 0.6, -0.46));
  const clothes = rail(u, 0.36, [0x3f6a5a, 0xc8b48a, 0xa4523a, 0xd8d2c4]); clothes.position.copy(L(0.53, 0.06, -0.36)); group.add(clothes);
  const cab = booth(u, L, { x: MX, z: -0.08 }); group.add(cab.group);

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x1f3a78, bottom: 0x1a3068, tie: 0xc8402c, shoes: 0x3a2014, mustache: true });
  group.add(man.group);
  const suits = [suit(u, man, 'check'), suit(u, man, 'disco')];
  const woman = toy(u, { age: 'adult', hair: 'bun', hairColor: 'chestnut', outfit: 'sweater', top: 0xd8a02c, bottom: 0x2c5a5c, skirt: true, shoes: 0x6a2a24, glasses: true, trim: 0xf4ead8 });
  group.add(woman.group);
  const seat = stool(u); group.add(seat);
  const flat = bigHand(u, 'flat', 'light', -1), thumbs = [bigHand(u, 'thumb', 'light', 1), bigHand(u, 'thumb', 'light', -1)];
  woman.group.add(flat, ...thumbs);
  const sm = shadow(u, { w: 0.34, d: 0.2 }), sw = shadow(u, { w: 0.34, d: 0.2 }); group.add(sm, sw);
  const WX = 0.4, WZ = 0.13, turn = 0.62;
  seat.position.copy(L(WX, floorY(WZ), WZ));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const n = v < 2.85 ? 0 : v < 5.35 ? 1 : 2, R = ROUNDS[n], shy = n === 2;
    const open = ease(v, R[0], R[0] + (shy ? 0.55 : 0.35)) * (1 - ease(v, R[5], R[5] + 0.35));
    cab.set(open);
    const out = ease(v, R[1], R[1] + (shy ? 0.85 : 0.5)), back = ease(v, R[4], R[4] + 0.4), here = out - back;
    const arm = (who, side, p, k) => who.arm(side, p.map((q) => q * u), k);
    const ask = inOut(v, R[2], shy ? 0.55 : 0.35, R[3] - 0.25, 0.25);
    const spin = n === 0 ? ease(v, 0.65, 1.45) * Math.PI * 2 : 0;

    man.reset(); man.idle(t, LOOP);
    const z = lerp(-0.27, 0.1, here), walking = Math.min(1, 4 * Math.min(here, 1 - here)) * 0.55, phase = z * u / (0.36 * u);
    man.group.position.copy(L(lerp(MX + 0.03, MX - 0.03, here), floorY(z), z));
    man.group.rotation.y = -0.12 + spin - 0.25 * ask;
    man.group.visible = open > 0.005;
    man.legs(phase, walking); man.face('smile', 0.7 * ask + (shy ? 0.3 : 0.2)); man.blink(inOut(v, 2.0, 0.08, 2.1, 0.1) + inOut(v, 7.9, 0.08, 7.98, 0.1));
    const shyK = shy ? inOut(v, 5.7, 0.4, 6.4, 0.45) : 0;
    man.look(-0.42 * ask, 0.04 * ask - 0.28 * shyK, -0.3 * ask * (n === 1 ? -1 : 1));
    man.lean(0.1 * ask, 0);
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      arm(man, side, [s * 0.36, 0.5, 0.12], Math.max(ask, n === 0 ? inOut(v, 0.6, 0.25, 1.3, 0.2) * 0.7 : 0));
    }
    suits.forEach((s, i) => { s.group.visible = i === n; s.step(phase, walking); });

    // her: sits chin on hand; so-so, a slow shake of the head, then up with both thumbs
    woman.reset(); woman.idle(t, LOOP);
    const up = inOut(v, 6.95, 0.6, 9.3, 0.65), soso = inOut(v, 1.55, 0.3, 2.45, 0.3), shake = inOut(v, 3.75, 0.25, 4.75, 0.3);
    const cheer = inOut(v, 7.3, 0.35, 9.25, 0.35);
    const wz = WZ + 0.06 * up, wx = WX + 0.05 * up;
    woman.group.position.copy(L(wx, floorY(wz), wz));
    woman.group.rotation.y = turn - 0.12 * up;
    woman.sit(1 - up, 0.2 * u); woman.lean(0.16 * (1 - up) * (1 - soso - shake * 0.6), 0);
    woman.face(cheer > 0.4 ? 'smile' : shake > 0.3 || soso > 0.3 ? 'thinking' : 'neutral', cheer > 0.4 ? cheer : 1);
    if (cheer <= 0.4 && soso < 0.3 && shake < 0.3) woman.face('thinking', 0.45);
    woman.blink(inOut(v, 0.9, 0.08, 0.98, 0.1) + inOut(v, 5.3, 0.08, 5.38, 0.1));
    woman.look(0.25 + 0.42 * shake * Math.sin((v - 3.75) * Math.PI * 2.4), 0.08 - 0.12 * soso, 0.1 * (1 - up) * (1 - soso) * (1 - shake) + 0.13 * soso * Math.sin((v - 1.55) * 12));
    // chin on hand
    const chin = (1 - up) * (1 - soso) * (1 - 0.0 * shake);
    arm(woman, 'R', [-0.04, 0.515, 0.16], chin);
    if (soso > 0.001) arm(woman, 'R', [-0.27, 0.5, 0.17], soso);
    arm(woman, 'L', [0.07, 0.34, 0.2], (1 - up) * 0.9);
    if (cheer > 0.001) { arm(woman, 'R', [-0.23, 0.47, 0.2], cheer); arm(woman, 'L', [0.22, 0.45, 0.22], cheer); }
    flat.visible = soso > 0.45; if (flat.visible) { const tip = 0.75 * Math.sin((v - 1.55) * Math.PI * 3.2); onHand(flat, woman, 'R', [-0.35 + 0.0 * tip, 0.25, 1], [Math.sin(tip), Math.cos(tip), -0.2], 0.025 * u); flat.scale.setScalar(1.75 * soso); }
    thumbs.forEach((h, i) => { h.visible = cheer > 0.04; if (h.visible) { onHand(h, woman, i ? 'R' : 'L', [(i ? 1 : -1) * 0.08, 1, 0], [-0.5, 0, 1], 0.008 * u); h.scale.setScalar(1.4 * EASE.smooth(cheer)); } });
    sm.position.copy(L(man.group.position.x / u - L(0, 0, 0).x / u, floorY(z) + 0.004, z)); sm.rotation.x = TILT_X; sm.set(open * here);
    sw.position.copy(L(wx, floorY(wz) + 0.004, wz)); sw.rotation.x = TILT_X; sw.set(1);
  } };
}
const TILT_X = 0.17;
export const SCENES = { 'q-how-look': make };
