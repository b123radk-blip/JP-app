// 聞こえる to be heard (w1591150): an old house cut open. Next door somebody practises the violin; thin golden wave fronts
// widen from it, pass through the brick wall and reach the ear of a man in his armchair. He lowers the paper (1.6), tilts
// his head, puts the paper down (2.5), gets up (3.0), takes a glass (4.4), lays it against the wall and his ear on it (5-6);
// his slipper beats time and the cat listens too. Held 6.1-9.0, then he fades back into the chair. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { tube, ring, ball, still, pillow } from './toy-people-kit.js';
import { shadow, glow, fader } from './scene-kit.js';
import { house, armchair, sideTable, glassTumbler, newspaper, violin, bow, musicStand, cat, soundArcs } from './q-through-the-wall-parts.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(house(u), 0, 0, 0);
  add(armchair(u), 0.4, 0, -0.04);
  add(sideTable(u), 0.83, 0.012, -0.13);
  add(musicStand(u), 1.11, 0, 0.07).rotation.y = 0.5;
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'sweater', top: 0x8e2f3c, bottom: 0xc9c2b4, trim: 0x8e2f3c, shoes: 0x6b4428, mustache: true });
  group.add(man.group);
  // the dressing gown: a pale shawl collar and a tied belt
  man.group.children[0].add(still(u, [[tube([[-0.05, 0.245, 0.046], [-0.042, 0.17, 0.076], [0.004, 0.075, 0.08]], 0.021), 0xe6c98f], [tube([[0.05, 0.245, 0.046], [0.042, 0.17, 0.078], [-0.004, 0.075, 0.082]], 0.021), 0xe6c98f],
    [ring(0.084, 0.017, 0, 0.052, 0, 0.82), 0x561a25], [ball(0.024, 0.018, 0.05, 0.078), 0x561a25], [tube([[0.02, 0.045, 0.084], [0.034, 0.0, 0.096], [0.03, -0.05, 0.096]], 0.01), 0x561a25]], 'gown'));
  const vu = u * 0.76, player = toy(vu, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'sweater', top: 0x3b2a4a, bottom: 0x2a2430, skin: 'warm' });
  add(player.group, 1.21, 0, -0.08);
  const fiddle = violin(vu), stick = bow(vu); player.group.add(fiddle, stick);
  fiddle.position.set(0.035 * vu, 0.55 * vu, 0.1 * vu); fiddle.rotation.set(-0.35, -0.12, 0.12);
  const paper = newspaper(u); group.add(paper);
  const tumbler = glassTumbler(u); group.add(tumbler); tumbler.scale.setScalar(1.35);
  const puss = cat(u); add(puss.group, 0.85, -0.018, 0.13); puss.group.rotation.y = -0.15;
  for (const [x, z, w] of [[0.4, 0, 0.44], [0.85, 0.13, 0.18], [0.83, -0.13, 0.17], [1.21, -0.08, 0.24]]) add(shadow(u, { w, d: w * 0.5 }), x, 0.008, z);
  const soft = shadow(u, { w: 0.22, d: 0.13 }); group.add(soft);
  const arcs = soundArcs(u); group.add(arcs.mesh); arcs.mesh.position.copy(L(0, 0, 0.21));
  const catch_ = glow(u, { color: 0xffc830, w: 0.13 }); group.add(catch_);
  const fades = [man.group, paper, tumbler, puss.group, soft].map(fader);

  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), real = A.u < 0 ? 0 : A.v, v = real > 9.45 ? 0 : real;
    const k = 1 - inOut(real, 9.0, 0.45, 9.45, 0.45); fades.forEach((f) => f(k));
    const T = timeline(v, { low: [1.6, 0.6], tilt: [1.9, 0.6], down: [2.45, 0.6], up: [3.05, 0.65], walk: [3.55, 1.0], reach: [4.45, 0.45], lift: [4.95, 0.6], lean: [5.45, 0.65] });
    // --- the man: where he is
    const x = lerp(0.4, 0.595, T.walk), z = lerp(0, 0.03, T.up) + 0.02 * T.walk;
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(x, 0, z));
    man.group.rotation.y = 0.12 - 0.34 * T.lean + 0.95 * inOut(v, 3.4, 0.35, 4.4, 0.5);
    man.sit(1 - T.up, 0.2 * u);
    man.lean(0.1 * bump(v, 3.0, 0.7), 0.13 * T.lean);
    const walking = inOut(v, 3.55, 0.2, 4.35, 0.25), tap = inOut(v, 6.3, 0.3, 8.8, 0.3);
    if (walking > 0) man.legs(T.walk * 1.0, walking);
    else if (tap > 0) man.legs(0.5, tap * 1.5 * Math.max(0, Math.sin((v - 6.3) * Math.PI * 2 * 1.5)) ** 0.7);
    man.face(v > 6.2 ? 'smile' : v > 1.9 ? 'thinking' : 'neutral', 1); man.blink(Math.max(bump(v, 0.9, 0.18), bump(v, 7.2, 1.2)));
    const lookTable = inOut(v, 4.35, 0.3, 4.9, 0.4);
    man.look(0.45 * T.tilt * (1 - T.up) + 0.5 * lookTable, -0.22 * (1 - T.low) - 0.3 * lookTable, -0.2 * T.tilt * (1 - T.up) - 0.2 * T.lean);
    // --- the paper: in both hands, lowered, laid on the chair's arm
    const sitZ = z, up = [x, lerp(0.405, 0.315, T.low), sitZ + lerp(0.19, 0.2, T.low)], arm = [0.22, 0.31, 0.1];
    const at = mix(up, arm, T.down);
    paper.position.copy(L(...at)); paper.rotation.set(-0.15 - 0.45 * T.low + 0.25 * T.down, 0.1 + 0.15 * T.down, 0.18 * T.down); paper.scale.setScalar(1 - 0.2 * T.down);
    const hold = 1 - inOut(v, 2.45, 0.2, 9.5, 0.1), px = man.group.position;
    const rel = (p) => { const d = L(...p).sub(px).applyAxisAngle(new THREE.Vector3(0, 1, 0), -man.group.rotation.y); return d; };
    const holdR = 1 - inOut(v, 3.1, 0.35, 9.5, 0.1);
    if (holdR > 0) man.arm('R', rel([at[0] - 0.11 + 0.03 * T.down, at[1] - 0.03, at[2]]), holdR);
    if (hold > 0) man.arm('L', rel([at[0] + 0.11, at[1] - 0.03, at[2]]), hold);
    // --- the glass: on the little table, then between the wall and his ear
    const onTable = [0.82, 0.473, -0.115], atWall = [0.869, 0.69, 0.07];
    const g = mix(onTable, atWall, T.lift); g[1] += 0.03 * Math.sin(Math.PI * T.lift); g[2] += 0.06 * Math.sin(Math.PI * T.lift);
    tumbler.position.copy(L(...g)); tumbler.rotation.z = -Math.PI / 2 * T.lift;
    if (T.reach > 0) man.arm('L', rel([g[0] - 0.03 * (1 - T.lift), g[1] - 0.06 * T.lift, g[2] + 0.02]), T.reach);
    soft.position.copy(L(x, 0.008, z + 0.02)); soft.set(T.up);
    // --- the cat puts its ear to the wall too
    const c = timeline(v, { c: [5.7, 0.7] }).c;
    puss.head.rotation.z = -0.42 * c; puss.head.rotation.y = 0.5 * inOut(v, 2.2, 0.5, 5.2, 0.6); puss.head.position.x = 0.014 * u * c;
    // --- the violinist plays all the time (bow: 1 stroke a second)
    const s = Math.sin(t * Math.PI * 2 * (8 / LOOP));
    player.reset(); player.idle(t, LOOP); player.group.rotation.y = -0.15; player.face('neutral', 1); player.blink(0.85);
    player.look(0.3, -0.18, -0.2);
    const hand = [-0.035 - 0.045 * s, 0.505 - 0.03 * s, 0.17];
    player.arm('L', [0.215 * vu, 0.545 * vu, 0.085 * vu], 1); player.arm('R', hand.map((n) => n * vu), 1);
    stick.position.set(hand[0] * vu, hand[1] * vu, (hand[2] + 0.02) * vu);
    stick.rotation.z = -Math.atan2(0.115 - hand[0], 0.55 - hand[1]);
    // --- the sound, ending at his ear
    const E = arcs.U.E.value;
    E.set(x + 0.13 + 0.075 * T.lean, lerp(0.63, 0.71, T.up) - 0.015 * T.lean);
    arcs.U.ph.value = (t % LOOP) / LOOP; arcs.U.k.value = 1;
    const d = E.distanceTo(arcs.U.V.value), hit = Math.max(0, Math.cos(2 * Math.PI * (d / 0.082 - arcs.U.ph.value * 15 - 0.5))) ** 2;
    catch_.position.copy(L(E.x, E.y, 0.2)); catch_.set((0.2 + 0.45 * hit) * k);
  } };
}
export const SCENES = { 'q-through-the-wall': make };
