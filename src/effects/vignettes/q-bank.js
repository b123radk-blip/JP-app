// 銀行 (w1243490): inside a columned bank. 0.4-1.3 a customer draws a banded stack out of the bag on the counter, 1.3-2.3
// slides it across to the clerk; 2.2-3.2 the vault wheel spins and the round door swings open; 2.6-4.4 the clerk turns and
// puts the stack on a shelf inside; 4.9-5.8 the door shuts, 5.7-6.5 the wheel locks; 6.5-8.5 smiles, the next bills wait
// in the bag (the travelling stack goes back there while the door is shut).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { building, counter, moneyStack, satchel, vaultFrame, vaultDoor, VAULT, TOP } from './q-bank-parts.js';

const LOOP = 8.5, FLOOR = 0.055, UP = new THREE.Vector3(0, 1, 0);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const home = L(0, 0, 0), place = (o) => { o.position.copy(home); group.add(o); return o; };
  place(building(u)); place(counter(u)); place(vaultFrame(u));
  const door = vaultDoor(u); door.position.copy(L(VAULT.hinge, VAULT.y, -0.315)); group.add(door);
  const bag = satchel(u); bag.position.copy(L(0.66, TOP, 0.07)); group.add(bag);
  const cash = moneyStack(u), next = moneyStack(u); group.add(cash, next); next.name = 'next-stack';
  const buyer = toy(0.92 * u, { age: 'adult', hair: 'ponytail', hairColor: 'auburn', outfit: 'sweater', top: 0xe8483f, bottom: 0x34508c });
  const clerk = toy(0.92 * u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x24478f, tie: 0xffc425, glasses: true });
  group.add(buyer.group, clerk.group);
  // a point of the scene in a person's own frame (for arm targets)
  const own = (t, p) => p.clone().sub(t.group.position).applyAxisAngle(UP, -t.group.rotation.y);
  const IN_BAG = L(0.66, TOP + 0.06, 0.07), LIFT = L(0.66, TOP + 0.21, 0.09), DOWN = L(0.77, TOP + 0.036, 0.14), OVER = L(0.87, TOP + 0.036, 0.12),
    HELD = L(0.89, TOP + 0.14, -0.01), SIDE = L(1.0, 0.54, -0.11), REACH = L(1.01, 0.59, -0.25), SHELF = L(VAULT.x - 0.07, VAULT.y - 0.073, -0.37);
  const mix = (a, b, k) => a.clone().lerp(b, k), grip = new THREE.Vector3(0.045 * u, 0.012 * u, 0);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { lift: [0.45, 0.45], down: [0.95, 0.4], slide: [1.45, 0.65], take: [2.45, 0.4], turn: [2.8, 0.6], reach: [3.45, 0.5], put: [3.95, 0.45],
      back: [4.45, 0.55], open: [2.3, 0.75], shut: [4.9, 0.8, 'in'], spin: [1.95, 0.6], lock: [5.75, 0.75, 'out'] });
    // the stack: bag -> counter -> clerk -> shelf; back into the bag once the door is shut
    let p = mix(IN_BAG, LIFT, T.lift).lerp(DOWN, T.down).lerp(OVER, T.slide).lerp(HELD, T.take).lerp(SIDE, T.turn).lerp(REACH, T.reach).lerp(SHELF, T.put);
    cash.visible = v <= 6.2; next.visible = v > 6.2;                 // the one in the vault is behind the shut door; the next waits in the bag
    cash.position.copy(p); next.position.copy(IN_BAG);
    door.rotation.y = 1.0 * (T.open - T.shut);
    door.userData.wheel.rotation.z = -Math.PI * 2 * (T.spin - T.lock);

    buyer.reset(); buyer.idle(t, LOOP);
    buyer.group.position.copy(L(0.42, FLOOR, 0.11)); buyer.group.rotation.y = 0.8;
    const bk = inOut(v, 0.0, 0.45, 2.1, 0.5);
    buyer.lean(0.16 * inOut(v, 1.4, 0.6, 2.2, 0.6), 0);
    buyer.arm('L', own(buyer, (v < 2.1 ? p : OVER).clone().sub(grip).add(new THREE.Vector3(0, 0.01 * u, 0.02 * u))), bk);
    buyer.look(0.15 + 0.1 * bk, -0.22 * bk + 0.12 * bump(v, 6.9, 0.45) - 0.14 * bump(v, 7.35, 0.45), 0);
    buyer.face('smile', 1); buyer.blink(bump(v, 3.1, 0.2) + bump(v, 7.6, 0.2));

    const turn = T.turn - T.back;
    clerk.reset(); clerk.idle(t + 1.3, LOOP);
    clerk.group.position.copy(mix(L(0.82, FLOOR, -0.15), L(0.89, FLOOR, -0.2), turn));
    clerk.group.rotation.y = lerp(-0.25, 2.05, turn);
    if (turn > 0.01 && turn < 0.99) clerk.legs(turn * 1.5, Math.sin(Math.PI * turn));
    const ck = inOut(v, 2.0, 0.45, 4.45, 0.45);
    clerk.lean(0.1 * inOut(v, 2.0, 0.45, 2.7, 0.4) + 0.08 * inOut(v, 3.9, 0.4, 4.4, 0.4), 0);
    clerk.arm('R', own(clerk, (v < 4.45 ? p : SHELF).clone().add(new THREE.Vector3(-0.035 * u, 0.012 * u, 0.02 * u))), ck);
    clerk.look(-0.3 * inOut(v, 0.8, 0.5, 2.6, 0.4), -0.2 * inOut(v, 1.2, 0.4, 2.7, 0.4) - 0.1 * bump(v, 6.6, 0.6), 0);
    clerk.face('smile', 1); clerk.blink(bump(v, 1.0, 0.2) + bump(v, 6.0, 0.2));
  } };
}
export const SCENES = { 'q-bank': make };
