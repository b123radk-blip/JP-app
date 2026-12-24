// 下がる to come down; to go down (w1184160): a canal lock cut open along its length. The chamber is full and a narrow
// boat (dog on the roof) rides level with the lawn. The paddle of the lower gate rises, water shoots out on the low side,
// and the level sinks slowly and evenly, taking the boat with it; the wall above is left wet below the old water mark.
// Loop 10 s: 0 full; 0.5 paddle opens; 0.8-6.4 sinking (the long beat); 6.5 gate opens; 7.9 closes; 8.2-9.8 fills.
import * as THREE from 'three';
import { acts, timeline, lerp, bump, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toyDog } from './toy-people.js';
import { FULL, LOW, brickWall, water, masonry, lockHouse, gate, windlass, boat } from './q-canal-lock-parts.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'lock'; set.position.copy(L(0, 0, 0)); group.add(set);
  const U = { uL: { value: FULL }, uT: { value: FULL }, ph: { value: 0 } };
  set.add(masonry(u), brickWall(u, 0.362, 1.162, 0.07, 0.73, -0.22, U), brickWall(u, 0.12, 0.34, 0.07, 0.38, -0.22, { uL: { value: LOW }, uT: { value: LOW + 0.03 }, ph: U.ph }), brickWall(u, 1.158, 1.4, 0.45, 0.73, -0.22, { uL: { value: FULL }, uT: { value: FULL + 0.008 }, ph: U.ph }));
  const house = lockHouse(u); house.position.set(0.55 * u, 0.8 * u, -0.37 * u); set.add(house);
  const chamber = water(u, 0.392, 1.134, 0.075, U, 'chamber-water'), lower = water(u, 0.12, 0.338, 0.075, U, 'lower-water'), upper = water(u, 1.192, 1.41, 0.455, U, 'upper-water');
  lower.userData.level(LOW); upper.userData.level(FULL); set.add(chamber, lower, upper);
  const gl = new THREE.Group(); gl.position.set(0.365 * u, 0, -0.21 * u); gl.add(gate(u, -1)); set.add(gl);
  const gr = new THREE.Group(); gr.position.set(1.163 * u, 0, -0.21 * u); gr.add(gate(u, 1)); set.add(gr);
  const rack = windlass(u); rack.position.set(0, 0.84 * u, 0.3 * u); gl.add(rack);

  const ship = new THREE.Group(); ship.name = 'boat'; set.add(ship); ship.add(boat(u));
  const dog = toyDog(u * 0.66); dog.group.position.set(0.11 * u, 0.162 * u, 0.02 * u); dog.group.rotation.y = 0.55; ship.add(dog.group);

  const JET = 90, spray = many([[G.sphere(0.012 * u), 0xe8fbff]], JET, 0.9); spray.userData.flies = true; set.add(spray);
  const CH = 40, churn = many([[G.sphere(0.011 * u), 0xf2fdff]], CH, 0.8); churn.userData.flies = true; set.add(churn);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { paddle: [0.4, 0.5], open: [6.5, 0.7], shut: [7.6, 0.6], close: [7.0, 0.5] });
    const down = between(v, 0.8, 6.4), up = between(v, 8.2, 9.8);
    // sinking is steady: only the very ends are eased
    const e = (k, r = 0.1) => (k < r ? k * k / (2 * r) : k > 1 - r ? 1 - r - (1 - k) * (1 - k) / (2 * r) : k - r / 2) / (1 - r);
    const level = lerp(lerp(FULL, LOW, e(down)), FULL, EASE.smooth(up));
    U.uL.value = level; U.ph.value = v / LOOP;
    chamber.userData.level(level); chamber.userData.churn(Math.min(1, up * 5, (1 - up) * 3));
    const flow = Math.min(1, between(v, 0.6, 1.0)) * (1 - between(v, 5.7, 6.5));
    lower.userData.level(LOW + 0.006 * flow * Math.sin(v * 9)); lower.userData.churn(flow);
    const bob = 0.004 * Math.sin((v / LOOP) * Math.PI * 2 * 6);
    ship.position.set(0.73 * u, (level + bob) * u, -0.05 * u); ship.rotation.z = 0.006 * Math.sin((v / LOOP) * Math.PI * 2 * 4);
    gl.rotation.y = (T.open - T.shut) * 1.42;
    rack.position.y = (0.83 + 0.06 * (T.paddle - T.close)) * u;

    dog.reset(); dog.idle(t, LOOP);
    const low = between(v, 3.2, 4.4) * (1 - between(v, 9.0, 9.8));
    dog.face(low > 0.5 ? 'neutral' : 'happy', 1); dog.look(-0.25, 0.1 + 0.55 * low); dog.blink(bump(v, 2.2, 0.2) + bump(v, 7.3, 0.2));
    dog.wag(v * 1.6, 0.6); dog.sit(1); dog.flush?.();

    for (let i = 0; i < JET; i++) {                                   // the jet out of the lower gate, and its foam
      const k = (rand(i, 1) + v * (2.2 + rand(i, 2) * 0.4)) % 1, foam = i >= 60;
      let x, y, s;
      if (!foam) { x = 0.335 - 0.14 * k; y = 0.385 - 0.115 * k * k + (rand(i, 3) - 0.5) * 0.03 * (0.3 + k); s = 1.2 - 0.3 * k; }
      else { x = 0.2 + (rand(i, 4) - 0.5) * 0.13 + 0.02 * k; y = LOW + 0.055 * Math.sin(Math.PI * k) * rand(i, 5); s = 1.3 * (1 - k); }
      spray.set(i, x * u, y * u, (0.085 + (rand(i, 6) - 0.5) * 0.05) * u, s * flow, 0);
    }
    spray.commit(); spray.visible = flow > 0.01;
    const fill = Math.min(1, between(v, 8.2, 8.5)) * (1 - between(v, 9.4, 9.8));
    for (let i = 0; i < CH; i++) {
      const k = (rand(i, 7) + v * 1.8) % 1;
      churn.set(i, (1.11 - 0.22 * rand(i, 8) * k) * u, (level - 0.11 + 0.12 * k) * u, 0.075 * u, fill * Math.sin(Math.PI * k), 0);
    }
    churn.commit(); churn.visible = fill > 0.01;
  } };
}
export const SCENES = { 'q-canal-lock': make };
