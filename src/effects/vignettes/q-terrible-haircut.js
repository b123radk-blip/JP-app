// ひどい terrible (w1602060): an old barber's shop. A man with splendid wavy hair points at it (just the tips, 0-1.1). The
// elderly barber snips the right, the left is now longer: he scurries round and snips that, and back again (1.2-5.2), a big
// lock falling each time. He whisks off the cape and holds up a hand mirror (5.4-6.3): one side bald as an egg, the other
// a staircase with a tuft standing up. Held to 9.1, the man calm and frozen; the hair fades back for the next loop.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { fader, joined } from './scene-kit.js';
import { hairSet, tress, chair, cape, scissors, handMirror, shop, pole } from './q-terrible-haircut-parts.js';

const LOOP = 10, CX = 0.71, CS = 1.26, SEAT = 0.22, LX = 0.27, RX = 1.14;
// snips: [time, side (1 screen right), the hair on that side afterwards]
const SNIPS = [[1.35, 1, 1], [2.35, -1, 1], [3.3, 1, 2], [4.2, -1, 3], [5.15, 1, 3]];
// where the barber is: [time, x, z]
const WAY = [[0, RX, 0], [1.6, RX, 0], [2.15, LX, 0], [2.55, LX, 0], [3.1, RX, 0], [3.5, RX, 0], [4.0, LX, 0], [4.4, LX, 0], [4.95, RX, 0], [5.4, RX, 0], [5.9, RX + 0.02, 0.1], [9.3, RX + 0.02, 0.1], [9.8, RX, 0], [10, RX, 0]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const W = new THREE.Group(); W.name = 'world'; W.position.copy(L(0, 0.04, 0)); W.rotation.x = 0.15; group.add(W);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  W.add(shop(u));
  const pl = pole(u); pl.group.position.copy(P(1.35, 0.85, -0.3)); W.add(pl.group);

  const seatG = new THREE.Group(); seatG.name = 'sitter'; seatG.position.copy(P(CX, 0, -0.08)); seatG.scale.setScalar(CS); W.add(seatG);
  seatG.add(chair(u));
  const man = toy(u, { age: 'adult', hair: 'none', outfit: 'sweater', top: 0x2f6a9a, bottom: 0x4a4038, glasses: 0x3a2c34 }); seatG.add(man.group);
  const cp = cape(u); man.group.add(cp); const capeK = fader(cp);
  const hair = hairSet(u, man.dims.headR / u); hair.group.position.y = man.dims.headY; man.head.add(hair.group);

  const barber = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', top: 0xf4f4ee, bottom: 0x35353f, glasses: 0x1c1a20, mustache: true });
  barber.group.scale.setScalar(1.2); W.add(barber.group);
  const R = barber.dims.headR, lens = new THREE.MeshStandardMaterial({ color: 0xcfeaff, transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x1c1a20, roughness: 0.4 }), specs = new THREE.Group(); specs.name = 'spectacles'; barber.head.add(specs);
  for (const s of [-1, 1]) {                                      // bottle-bottom spectacles
    for (const m of [new THREE.Mesh(new THREE.TorusGeometry(R * 0.28, R * 0.055, 10, 32), rimMat), new THREE.Mesh(new THREE.CircleGeometry(R * 0.27, 28), lens)]) {
      m.name = 'spectacle'; m.position.set(s * R * 0.37, barber.dims.headY - R * 0.02, R * 1.02); specs.add(m);
    }
  }
  joined(specs);
  const sc = scissors(u); W.add(sc.group);
  const hm = handMirror(u); W.add(hm);
  const locks = SNIPS.map((_, i) => { const t = tress(u, i); W.add(t); return t; });

  // a world point -> the barber's own frame
  const toBarber = (p) => p.clone().sub(barber.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -barber.group.rotation.y).divideScalar(barber.group.scale.x);
  const fromBarber = (p) => p.multiplyScalar(barber.group.scale.x).applyAxisAngle(new THREE.Vector3(0, 1, 0), barber.group.rotation.y).add(barber.group.position);

  return { group: group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const after = inOut(v, 5.5, 0.6, 9.2, 0.55);                   // the job is done
    pl.turn.rotation.y = t * Math.PI * 2 * 3 / LOOP;

    // the hair: how short each side is now
    const stageOf = (side) => (v > 9.5 ? 0 : SNIPS.reduce((n, s) => (s[1] === side && v >= s[0] ? s[2] : n), 0));
    const l = stageOf(-1), r = stageOf(1);
    hair.left.forEach((h, k) => { h.visible = l === k; });
    hair.right.forEach((h, k) => { h.visible = r === k || (r === 3 && k === 2); });
    hair.ruin.visible = r === 3; hair.shine.visible = l === 3; hair.crown.visible = l === 0 && r === 0;
    // the new loop's hair grows back softly
    const back = between(v, 9.5, 9.95), grow = v > 9.5 ? lerp(0.86, 1, EASE.out(back)) : 1;
    hair.group.scale.setScalar(grow);

    man.reset(); man.idle(t, LOOP); man.sit(1, SEAT * u);
    const pointing = 1 - between(v, 0.95, 1.3) + between(v, 9.6, 10);
    man.arm('R', [-0.175 * u, 0.56 * u + bump(v, 0.3, 0.35) * 0.02 * u + bump(v, 0.7, 0.35) * 0.02 * u, 0.1 * u], EASE.smooth(Math.min(1, pointing)));
    man.face(v < 5.6 || v > 9.5 ? 'smile' : 'neutral', 1);
    man.blink(bump(v, 0.55, 0.3) + bump(v, 2.8, 0.3) + bump(v, 6.9, 0.35) + bump(v, 8.4, 0.35));
    man.look(0, 0.02, wobble(v, 5.2, 0.4, 3) * 0.05);
    const ny = man.dims.neck - man.dims.hip + SEAT * u + 0.045 * u;
    cp.position.set(0, ny, 0); const off = between(v, 5.45, 5.95), on = between(v, 9.35, 9.9);
    if (v < 9.3) { cp.position.x += EASE.in(off) * 0.34 * u; cp.position.y += bump(v, 5.45, 0.55) * 0.12 * u; cp.rotation.z = -off * 1.1; cp.scale.setScalar(1 - off * 0.45); capeK(1 - off); }
    else { cp.rotation.z = 0; cp.scale.setScalar(1); capeK(on); }

    // the barber: from side to side behind the chair, facing his customer
    let i = 0; while (i < WAY.length - 2 && v >= WAY[i + 1][0]) i++;
    const a = WAY[i], b = WAY[i + 1], k = EASE.smooth(between(v, a[0], b[0])), x = lerp(a[1], b[1], k);
    const walking = Math.abs(b[1] - a[1]) > 0.2 ? Math.sin(Math.PI * between(v, a[0], b[0])) : 0;
    const z = lerp(a[2], b[2], k) - walking * 0.24;
    const side = Math.max(-1, Math.min(1, (x - CX) / 0.22));
    let face = lerp(-0.6, 0.6, EASE.smooth(1 - between(x, LX + 0.15, RX - 0.15)));
    if (walking) face = lerp(face, (b[1] > a[1] ? 1 : -1) * 1.5, walking * 0.8);
    face = lerp(face, -0.22, after);
    barber.reset(); barber.idle(t, LOOP);
    barber.group.position.copy(P(x, 0.002, z)); barber.group.rotation.y = face;
    if (walking) barber.legs(Math.abs(x - a[1]) * 3.2, Math.min(1, walking * 1.6));
    const proud = after;
    barber.face('smile', 1); barber.lean(-0.07 * proud + 0.04 * (1 - proud), 0);
    barber.look(lerp(-side * 0.2, -0.25, proud), lerp(0.12, 0.14, proud) + bump(v, 0.9, 0.45) * -0.3 + bump(v, 0.5, 0.35) * -0.15, side * 0.1 * bump(v, 1.75, 0.4) - side * 0.12 * bump(v, 2.65, 0.4));
    barber.blink(bump(v, 1.9, 0.3) + bump(v, 7.6, 0.35));

    // scissors: in the hand on the viewer's side, at the hair; they tremble, and close at each snip
    const trem = Math.sin(v * 38) * 0.004;
    const reach = P(CX + side * 0.27, 0.83 + trem, 0.02);
    const hand = x > CX ? 'R' : 'L';
    barber.arm(hand, toBarber(reach), Math.max(0, 1 - walking * 1.8) * (1 - after));
    const at = fromBarber(barber.handPos(hand));
    sc.group.position.copy(at).add(P(-side * 0.045, 0.02, 0.04));
    sc.group.rotation.set(0, lerp(0, Math.PI, EASE.smooth((side + 1) / 2)), 0.45 + trem * 8);
    const near = SNIPS.reduce((s, n) => s + bump(v, n[0] - 0.14, 0.28), 0);
    const open = 0.34 * (1 - near) + 0.02;
    sc.blades.forEach((bl, j) => { bl.rotation.z = (j ? 1 : -1) * open; });
    sc.group.visible = after < 0.3; sc.group.scale.setScalar(1.15);

    // the hand mirror, held up with pride
    if (after > 0.02) {
      const m = P(1.36, 0.43, 0.2);
      barber.arm('L', toBarber(m), after); if (after < 1) barber.arm(hand === 'L' ? 'R' : hand, toBarber(reach), (1 - after) * (hand === 'L' ? 0 : 1));
      hm.position.copy(fromBarber(barber.handPos('L'))).add(P(0.015, 0.0, 0.05));
      hm.rotation.set(0, -0.25, -0.12 + wobble(v, 6.2, 0.6, 3) * 0.12);
    }
    hm.visible = after > 0.3; hm.scale.setScalar(EASE.out(between(after, 0.3, 1)) * 1.15 || 0.01);

    // the locks come down and lie on the floor
    locks.forEach((lk, j) => {
      const [at0, s] = SNIPS[j], f = between(v, at0, at0 + 0.85), end = 1 - between(v, 9.3, 9.7);
      lk.visible = v >= at0 && end > 0.02;
      const drop = f * f;
      lk.position.copy(P(CX + s * (0.17 + 0.1 * f + (j % 3) * 0.035 * f), lerp(0.84, 0.028, drop), lerp(0.0, 0.2 + (j % 2) * 0.05, f)));
      lk.rotation.set(-drop * 0.3, 0, s * Math.sin(f * Math.PI) * 1.4);
      lk.scale.setScalar((1.15 - drop * 0.2) * Math.max(0.01, end));
    });
  } };
}
export const SCENES = { 'q-terrible-haircut': make };
