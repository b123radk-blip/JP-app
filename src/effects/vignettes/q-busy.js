// Busy (plan 197, card w1519290): a woman writes at a desk while the phone rings and tea steams.
// 0-1.2 she writes; 1.2-2.2 the phone rings and she looks but does not answer; 2.2-3.0 she walks to the door;
// 3.0-3.4 she takes the knob; 3.4-4.2 the door swings open and the friend steps out; 4.2-5.0 she waves;
// 5.0-5.6 the friend steps back and she shuts the door; 5.6-6.6 she walks back; 6.6-8.4 she writes again
// while the phone rings once more; 8.4-9.0 both idle, loop closes.
import * as THREE from 'three';
import { acts, timeline, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { places, between } from './helpers.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { ADULT, pop, lerp, turnTo } from './q-common.js';

const DEG = Math.PI / 180;
const win = (v, a, b, e = 0.3) => between(v, a, a + e) * (1 - between(v, b - e, b));
const keys = (v, ks) => { // linear, then smoothstepped per segment
  if (v <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (v <= ks[i][0]) {
    const f0 = (v - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0]); return lerp(ks[i - 1][1], ks[i][1], f0 * f0 * (3 - 2 * f0)); } return ks[ks.length - 1][1];
};
const box = (w, h, d, c) => solidProp([[G.box(w, h, d, 0, 0, 0), c]], 0.3);

function busy(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const gal = actor('gal2', ADULT * u), guy = actor('guy2', ADULT * u);
  const desk = OBJECTS['desk'](u); desk.name = 'desk';
  const phone = OBJECTS['phone'](u * 4); phone.name = 'phone';
  const cup = OBJECTS['teacup3'](u * 3, { steam: 1 }); cup.name = 'teacup';
  const clock = OBJECTS['wall-clock2'](u); clock.name = 'clock';
  const wallL = box(0.70 * u, 1.25 * u, 0.06 * u, 0x7a8ba0); wallL.name = 'wall';
  const wallR = box(0.56 * u, 1.25 * u, 0.06 * u, 0x7a8ba0); wallR.name = 'wall-r';
  const wallLintel = box(0.44 * u, 0.19 * u, 0.06 * u, 0x7a8ba0); wallLintel.name = 'wall-lintel';
  const doorway = box(0.50 * u, 1.06 * u, 0.02 * u, 0x1c1e24); doorway.name = 'doorway';
  const frameL = box(0.06 * u, 1.12 * u, 0.08 * u, 0xe8ddc8); frameL.name = 'door-frame';
  const frameR = box(0.06 * u, 1.12 * u, 0.08 * u, 0xe8ddc8); frameR.name = 'door-frame-r';
  const frameLintel = box(0.62 * u, 0.06 * u, 0.08 * u, 0xe8ddc8); frameLintel.name = 'door-lintel';
  const door = solidProp([[G.box(0.44 * u, 1.06 * u, 0.04 * u, 0.22 * u, 0.53 * u, 0, 0), 0x8a5a33], [G.box(0.30 * u, 0.20 * u, 0.01 * u, 0.22 * u, 0.75 * u, 0.025 * u, 0), 0xc9a86a], [G.box(0.03 * u, 0.03 * u, 0.04 * u, 0.40 * u, 0.55 * u, 0.03 * u, 0), 0xd9b45b]], 0.3);
  door.name = 'door';
  const knob = box(0.04 * u, 0.04 * u, 0.05 * u, 0xd9b45b); knob.name = 'knob';
  const paper = box(0.20 * u, 0.012 * u, 0.26 * u, 0xf4f0e4); paper.name = 'paper';
  const pen = box(0.012 * u, 0.012 * u, 0.16 * u, 0x30303a); pen.name = 'pen';
  const mkRing = () => { const m = solidProp([[G.torus(0.05 * u, 0.006 * u, Math.PI * 2, 0, 0, 0), 0xffffff]], 0.9); m.userData.flies = true; m.name = 'ring'; return m; };
  const ring1 = mkRing(), ring2 = mkRing();
  desk.position.copy(L(1.70, 0, -0.08)); clock.position.copy(L(1.55, 0.62, -0.44));
  wallL.position.copy(L(0.55, 0.625, -0.50)); wallR.position.copy(L(1.62, 0.625, -0.50)); wallLintel.position.copy(L(1.12, 1.155, -0.50));
  doorway.position.copy(L(1.12, 0.53, -0.48)); frameL.position.copy(L(0.87, 0.56, -0.48)); frameR.position.copy(L(1.37, 0.56, -0.48)); frameLintel.position.copy(L(1.12, 1.06, -0.48));
  door.position.copy(L(0.90, 0, -0.45)); paper.position.copy(L(1.40, 0.388, -0.05)); pen.position.copy(L(1.40, 0.400, -0.03));
  cup.position.copy(L(1.66, 0.382, 0.02));
  group.add(gal.group, guy.group, desk, phone, cup, clock, wallL, wallR, wallLintel, doorway, frameL, frameR, frameLintel, door, knob, paper, pen, ring1, ring2);
  const loop = 9;
  const doorKs = [[0, 0], [1.4, -3], [1.7, 0], [2, -3], [2.3, 0], [3.4, 0], [4.2, -70], [4.8, -70], [5.6, 0], [9, 0]];
  const phoneKs = [[0, 1.82], [1.2, 1.82], [1.4, 1.812], [1.6, 1.828], [1.8, 1.812], [2, 1.828], [2.2, 1.82], [6.8, 1.82], [7, 1.812], [7.2, 1.828], [7.4, 1.812], [7.6, 1.828], [7.8, 1.82], [9, 1.82]];
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
    const T = timeline(v, { walk1: [2.2, 0.8], walk2: [5.6, 1.0] });
    const walkK = between(v, 2.2, 2.45) * (1 - between(v, 2.95, 3.2)) + between(v, 5.6, 5.85) * (1 - between(v, 6.35, 6.6));
    const gf = T.walk1 * (1 - T.walk2);
    gal.poseBlend('Idle', t, 'Walk', t, Math.min(1, walkK));
    gal.group.position.copy(L(lerp(1.25, 1.22, gf), 0, lerp(-0.05, 0.16, gf)));
    gal.group.rotation.y = turnTo(Math.PI / 2, -135 * DEG, gf);
    const ang = keys(v, doorKs) * DEG, dir = new THREE.Vector3(Math.cos(ang), 0, -Math.sin(ang));
    door.rotation.y = ang;
    const knobP = L(0.90 + 0.44 * dir.x, 0.55, -0.45 + 0.44 * dir.z + 0.12);
    knob.position.copy(knobP);
    phone.position.copy(L(keys(v, phoneKs), 0.382, -0.16));
    guy.pose('Idle', t);
    const gz = lerp(-0.28, -0.08, between(v, 3.4, 4.2) * (1 - between(v, 5.0, 5.6)));
    guy.group.position.copy(L(0.70, 0, gz)); guy.group.rotation.y = turnTo(Math.PI / 2, 42 * DEG, win(v, 4.0, 5.2));
    guy.group.visible = v >= 3.4 && v < 5.0;
    // looks (phone while ringing, friend at the doorway, paper otherwise)
    const lkPhone = Math.max(win(v, 1.2, 2.2), win(v, 6.8, 7.8)), lkFriend = win(v, 4.0, 5.0);
    const paperL = L(1.40, 0.40, -0.05), tgtL = lkPhone >= lkFriend ? L(1.82, 0.55, -0.16) : L(0.70, 0.5, gz);
    const lookGal = toWorld(paperL.lerp(tgtL, Math.max(lkPhone, lkFriend)));
    gal.alive(v, { loop, look: lookGal, lookK: Math.max(0.6, lkPhone, lkFriend), seed: 1 });
    guy.alive(v, { loop, look: W(1.22, 0.5, 0.16), lookK: win(v, 4.0, 5.2), seed: 2 });
    const kL = between(v, 0.5, 0.9) * (1 - between(v, 1.9, 2.2)) + between(v, 6.6, 7.0) * (1 - between(v, 8.0, 8.4));
    if (kL > 0.01) gal.write('L', W(1.40, 0.40, -0.05), kL, v);
    const kR = between(v, 3.0, 3.4) * (1 - between(v, 5.2, 5.6));
    if (kR > 0.01) { const handP = knobP.clone(); handP.z += 0.03 * u; gal.handTo('R', toWorld(handP), kR); }
    const wk = bump(v, 4.3, 0.5);
    if (wk > 0.01) gal.wave('R', wk, v);
    pop(ring1, Math.max(bump(v, 1.25, 0.4), bump(v, 6.85, 0.4)), 1.82 * u + 0, 0.55 * u, -0.16 * u);
    pop(ring2, Math.max(bump(v, 1.65, 0.4), bump(v, 7.25, 0.4)), 1.82 * u, 0.68 * u, -0.16 * u);
    // pop() takes group-space coords: undo places() offset by using L-based positions instead
    ring1.position.copy(L(1.82, 0.55, -0.16)); ring2.position.copy(L(1.82, 0.68, -0.16));
  } };
}
export const SCENES = { 'q-busy': busy };
