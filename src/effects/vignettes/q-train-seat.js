// 親切 kind; gentle (w1365250): in a commuter train a bent old lady with two bags cannot reach the handles; the two beside
// look away, but the fierce punk looks up, jumps to his feet, bows, shows her the seat and takes her bags. Loop 11 s:
// 0-0.6 fade in; 0-1.8 she sways in; 1.8-2.7 reaches for a handle in vain; 2.7 he looks up, 3.1 stands; 3.7-4.6 bows,
// open hand to the seat; 4.5-5.1 takes the bags; 5.1-6.3 they change places; 6.3 she sits; 7-7.8 a mandarin, both hands,
// he blushes; 7.8-10.6 held: she sits and beams, he bends to her with her bags and the orange; 10.6-11 fade.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { smooth } from './toy-people-kit.js';
import { shadow, fader } from './scene-kit.js';
import { carriage, mohawk, leather, bag, stick, phone, mandarin, blush, fierce, floorY } from './q-train-seat-parts.js';

const LOOP = 11, SEAT = 0.245, SX = 0.91, BZ = -0.27, Y = new THREE.Vector3(0, 1, 0);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// a path through [time, x, z, heading] keys, eased between them
function path(v, keys) {
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
  const a = keys[i], b = keys[i + 1], k = smooth(between(v, a[0], b[0]));
  return [lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)];
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'world'; world.position.copy(L(0, 0, 0)); group.add(world);
  const train = carriage(u); world.add(train.group);
  const reader = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x707a8c, bottom: 0x565e6e, glasses: true });
  const sleeper = toy(u, { age: 'adult', hair: 'bob', hairColor: 'chestnut', outfit: 'sweater', top: 0xd9a0b4, bottom: 0x6a6478 });
  const punk = toy(u, { age: 'adult', hair: 'none', hairColor: 'black', skin: 'warm', outfit: 'sweater', top: 0x1c1a22, bottom: 0x22222c, shoes: 0x0e0c10 });
  const lady = toy(u, { age: 'elder', hair: 'bun', hairColor: 'white', outfit: 'dress', top: 0x9a7ac8, glasses: 0x8a6a50 });
  punk.head.add(mohawk(u, punk.dims.headY / u, punk.dims.headR / u));
  punk.group.getObjectByName('torso').add(leather(u));
  const shy = blush(u, punk.dims.headR / u, punk.dims.headY / u); punk.head.add(shy.mesh);
  reader.group.scale.setScalar(0.83); sleeper.group.scale.setScalar(0.83); punk.group.scale.set(1.24, 1.08, 1.14); lady.group.scale.setScalar(0.9);
  const brows = fierce(u, punk.dims.headR / u, punk.dims.headY / u); punk.head.add(brows.mesh);
  const slate = phone(u), bags = [bag(u, 0xe8d6a8, 'bag0'), bag(u, 0xc8503a, 'bag1')], cane = stick(u), orange = mandarin(u);
  world.add(reader.group, sleeper.group, punk.group, lady.group, slate, ...bags, cane.group, orange);
  const shades = [0, 1].map((i) => { const s = shadow(u, { w: 0.26, d: 0.13 }); s.name = 'shade' + i; world.add(s); return s; });
  const fades = [punk.group, lady.group, ...bags, cane.group, orange].map(fader);

  const inWorld = (p, q) => q.multiply(p.group.scale).applyQuaternion(p.group.quaternion).add(p.group.position);
  const hand = (p, side) => inWorld(p, p.handPos(side));
  const toLocal = (p, w) => w.clone().sub(p.group.position).applyAxisAngle(Y, -p.group.rotation.y).divide(p.group.scale);
  const reach = (p, side, w, k) => { if (k > 0) p.arm(side, toLocal(p, w), k); };
  const at = (x, y, z) => V(x * u, y * u, z * u);
  const place = (p, x, z, turn, y = 0) => { p.group.position.set(x * u, (floorY(z) + y) * u, z * u); p.group.rotation.y = turn; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    train.view.material.uniforms.k.value = v / LOOP;
    const sway = 0.2 * Math.sin(v / LOOP * Math.PI * 2 * 4) + 0.05 * Math.sin(v / LOOP * Math.PI * 2 * 9);
    train.swing(sway);
    for (const p of [reader, sleeper, punk, lady]) { p.reset(); p.idle(t, LOOP); }
    // the two who do not help
    place(reader, 0.62, BZ, 0.12, 0); reader.group.position.y = 0; reader.sit(1, SEAT / 0.83 * u);
    reader.lean(0.12, 0); reader.look(-0.28, -0.42); reader.face('neutral', 1);
    const tapping = 0.006 * Math.sin(v * Math.PI * 2 * 14 / LOOP);
    for (const [s, x] of [['L', 0.035], ['R', -0.035]]) reader.arm(s, [x * u, (0.38 + (s === 'R' ? tapping : 0)) * u, 0.17 * u], 1);
    slate.position.copy(inWorld(reader, V(0, 0.415 * u, 0.185 * u))); slate.rotation.set(-0.45, 0.12, 0);
    sleeper.group.position.set(0.37 * u, 0, BZ * u); sleeper.group.rotation.y = 0.16; sleeper.sit(1, SEAT / 0.83 * u);
    sleeper.lean(-0.12, 0.08); sleeper.look(0.1, 0.3, 0.22 + 0.04 * Math.sin(v / LOOP * Math.PI * 4)); sleeper.face('asleep', 1);
    for (const [s, x] of [['L', 0.03], ['R', -0.03]]) sleeper.arm(s, [x * u, 0.31 * u, 0.14 * u], 1);

    // the punk: sits with folded arms, stands, moves out to the right and bends to her
    const up = smooth(between(v, 3.05, 3.55)), bow = bump(v, 3.65, 0.8), bent = smooth(between(v, 5.6, 6.5));
    const [px, pz, pr] = path(v, [[3.05, SX, BZ, 0], [3.65, SX + 0.04, 0.09, 0.2], [4.5, SX + 0.04, 0.09, 0.2], [5.0, SX + 0.05, 0.1, 0.55], [6.1, 1.27, 0.08, -0.62], [LOOP, 1.27, 0.08, -0.62]]);
    place(punk, px, pz, pr); punk.group.position.y *= up;
    punk.sit(1 - up, SEAT / 1.08 * u); punk.hop(0.05 * u * bump(v, 3.15, 0.5));
    if (v > 5.0 && v < 6.3) punk.legs(v * 1.9, inOut(v, 5.0, 0.2, 6.0, 0.25));
    punk.lean(0.32 * bow + 0.2 * smooth(between(v, 4.4, 4.9)) * (1 - smooth(between(v, 5.0, 5.4))) + 0.25 * bent, -0.2 * bent);
    punk.look(lerp(lerp(0, 0.4, smooth(between(v, 2.65, 2.95))), 0, smooth(between(v, 4.8, 5.3))), 0.14 * bump(v, 2.7, 0.8) + 0.25 * bow - 0.04 * up - 0.12 * bent, 0.1 * bent);
    const thanks = smooth(between(v, 7.3, 7.9));
    brows.set(1 - smooth(between(v, 2.8, 3.2)));
    punk.face(v < 2.9 ? 'neutral' : 'smile', v < 2.9 ? 1 : smooth(between(v, 2.9, 3.4))); shy.set(thanks);
    punk.blink(bump(v, 2.75, 0.2) + bump(v, 8.9, 0.2));
    // folded arms
    const folded = 1 - smooth(between(v, 2.95, 3.3));
    if (folded > 0) { punk.arm('L', [-0.052 * u, 0.405 * u, 0.135 * u], folded); punk.arm('R', [0.052 * u, 0.43 * u, 0.125 * u], folded); }
    // "please": an open hand to the free seat (on his right as he faces her)
    const show = inOut(v, 3.8, 0.35, 4.55, 0.35);
    reach(punk, 'R', at(SX - 0.42, 0.36, 0.16), show);

    // the old lady: comes in from the right, reaches up, goes round behind him to the seat, sits
    const [lx, lz, lr] = path(v, [[0, 1.52, 0.05, -1.25], [1.8, 1.27, 0.05, -0.95], [3.2, 1.27, 0.05, -0.95], [3.7, 1.3, 0.04, -0.75], [5.0, 1.3, 0.04, -0.75], [5.7, 1.14, -0.11, -1.2], [6.3, SX, -0.14, 0], [6.8, SX, BZ, 0.2], [LOOP, SX, BZ, 0.2]]);
    const seated = smooth(between(v, 6.3, 6.9)), walking = inOut(v, -0.2, 0.2, 1.6, 0.3) + inOut(v, 5.0, 0.25, 6.2, 0.25);
    place(lady, lx, lz, lr); lady.group.position.y *= 1 - seated;
    lady.sit(seated, (SEAT + 0.03) / 0.9 * u); lady.hop(0.07 * u * bump(v, 6.3, 0.55));
    if (walking > 0) lady.legs(v * 2.1, Math.min(1, walking));
    const reachUp = inOut(v, 1.85, 0.35, 2.55, 0.35);
    lady.lean(lerp(0.16, -0.04, seated) - 0.14 * reachUp + 0.1 * inOut(v, 7.0, 0.3, 7.7, 0.3), 0.06 * Math.sin(v * 6.5) * (1 - smooth(between(v, 1.5, 2.0))));
    lady.look(0.45 * smooth(between(v, 3.2, 3.6)) * (1 - seated) + 0.55 * seated, 0.35 * reachUp + 0.12 * seated, -0.1 * seated);
    lady.face(seated > 0.2 ? 'happy' : v > 3.4 ? 'smile' : 'neutral', seated > 0.2 ? smooth(between(v, 6.5, 7.0)) : 1);
    lady.blink(bump(v, 1.2, 0.2) + bump(v, 9.4, 0.25));
    if (seated > 0) { const kick = 0.025 * Math.sin((v - 6.9) * 5) * inOut(v, 6.9, 0.5, 10, 0.6); lady.group.position.y = kick * 0.3 * u; }
    if (reachUp > 0) lady.arm('L', [0.2 * u, 0.86 * u, 0.1 * u], reachUp);   // the handle stays out of reach

    // the bags: in her hands until he takes them, then hanging from his
    const take = smooth(between(v, 4.55, 5.1));
    const meet = [hand(lady, 'L'), hand(lady, 'R')];
    reach(punk, 'L', meet[0], inOut(v, 4.35, 0.3, 4.85, 0.4)); if (v > 4.3) reach(punk, 'R', meet[1], inOut(v, 4.4, 0.3, 4.85, 0.4));
    // the mandarin: from her lap to his two hands
    const give = smooth(between(v, 6.95, 7.45)), got = smooth(between(v, 7.45, 7.9));
    const meetAt = at(1.09, 0.44, 0.0);
    reach(lady, 'L', meetAt, inOut(v, 6.9, 0.45, 7.7, 0.45));
    if (v > 7.0) for (const [s, dx] of [['L', 0.07], ['R', -0.07]]) {
      const rest = at(1.17, 0.47, 0.24), mine = V(dx * u, 0, 0).applyAxisAngle(Y, pr);
      reach(punk, s, meetAt.clone().lerp(rest, got).add(mine), smooth(between(v, 7.0, 7.4)));
    }
    const his = hand(punk, 'L').lerp(hand(punk, 'R'), 0.5), hers = hand(lady, 'L');
    orange.visible = v > 6.6;
    orange.position.copy(hers).lerp(his, smooth(between(v, 7.35, 7.55))).add(V(0, 0.02 * u, 0.012 * u));
    orange.scale.setScalar(1.35 * smooth(between(v, 6.6, 6.95)) + 0.001);
    bags.forEach((b, i) => {
      const s = i ? 'R' : 'L', held = hand(punk, s), out = V((i ? -1 : 1) * 0.085 * u * got, -0.04 * u * got - 0.012 * u, -0.025 * u * got).applyAxisAngle(Y, pr);
      b.position.copy(meet[i]); if (!i) b.position.lerp(at(lx - 0.04, 0.19, lz + 0.13), inOut(v, 1.8, 0.3, 2.6, 0.35)); b.position.lerp(held.add(out), take); b.position.y = Math.max(b.position.y, (0.18 + floorY(0.1)) * u);
      b.rotation.set(0, lerp(lr * 0.4, pr * 0.5, take), 0.07 * Math.sin(v * 6 + i * 2) * walking + 0.5 * sway * 0.3);
    });
    // the stick: in her right hand, then leaning on the bench beside her
    const lean = smooth(between(v, 6.2, 6.7)), grip = hand(lady, 'R').add(V(-0.025 * u, 0, 0.02 * u)), park = at(SX - 0.155, 0.36, -0.15);
    cane.group.position.copy(grip).lerp(park, lean); cane.group.rotation.z = 0.09 * lean;
    cane.set(Math.max(0.05, cane.group.position.y / u - floorY(cane.group.position.z / u)));

    shades[0].position.set(px * u, (floorY(pz) + 0.006) * u, pz * u); shades[0].set(0.6 * up);
    shades[1].position.set(lx * u, (floorY(lz) + 0.006) * u, lz * u); shades[1].set(0.6 * (1 - seated));
    const show2 = Math.min(EASE.smooth(between(v, 0, 0.55)), 1 - smooth(between(v, LOOP - 0.45, LOOP - 0.02)));
    fades.forEach((f) => f(A.u < 0 ? 1 : show2));
    if (v < 6.6) orange.visible = false;
  } };
}
export const SCENES = { 'q-train-seat': make };
