// 動く to move (w1451210): a flat turquoise sea; a red buoy and a white lighthouse stand still. A man naps under a straw
// hat on a tiny island. 0-1.8 stillness; 0.9-2.2 his lemonade trembles; from 1.8 the island glides away (bow wave, wake,
// palm leaning back) and passes the lighthouse; 3.6-6.6 a whale's eye opens under it, looks, closes; 5.8-8.8 hold: the
// island gliding, the buoy far behind. 8.9-9.6 a soft fade and the island is back at the buoy.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ring } from './toy-people-kit.js';
import { AGES, profile, radiusAt } from './toy-people-body.js';
import { fader } from './scene-kit.js';
import * as P from './q-island-moves-parts.js';

const LOOP = 9.6, X0 = 0.58, X1 = 1.12, MAN = 0.66;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const sea = P.sea(u); sea.position.copy(L(0, 0, 0)); group.add(sea);
  const house = P.lighthouse(u); house.position.copy(L(0.47, P.seaY(-0.38), -0.38)); group.add(house);
  const buoy = P.buoy(u); group.add(buoy);

  const isle = new THREE.Group(); isle.name = 'isle'; group.add(isle);
  const land = P.island(u); land.rotation.x = 0.16; isle.add(land);
  const palm = P.palm(u); palm.position.set(0.15 * u, 0.055 * u, -0.07 * u); isle.add(palm);
  const seat = new THREE.Group(); seat.name = 'seat'; seat.position.set(-0.015 * u, 0.068 * u, 0.005 * u); seat.rotation.y = 0.55; seat.scale.setScalar(MAN / 0.66); isle.add(seat);
  const chair = P.deckChair(u); seat.add(chair);
  const man = toy(u * MAN / 0.66 * 0.66, { age: 'adult', hair: 'sidepart', hairColor: 'brown', skin: 'tan', outfit: 'tee', top: 0xfaf6ee, bottom: 0xc9a46a, shoes: 0x8a5a36, shorts: true, mustache: true, trim: 0x1f3f78 });
  seat.add(man.group);
  const prof = profile(AGES.adult);
  man.group.getObjectByName('torso').add(P.stripes(u * 0.66, (y) => radiusAt(prof, y)));
  const straw = P.hat(u * 0.66); man.head.add(straw);
  const lem = P.lemonade(u); lem.table.position.set(-0.185 * u, 0.062 * u, 0.075 * u); lem.drink.position.set(-0.185 * u, 0.218 * u, 0.075 * u);
  lem.table.scale.setScalar(1); isle.add(lem.table, lem.drink);
  const rod = new THREE.Group(); rod.name = 'rod'; isle.add(rod);
  const stick = still(u, [[new THREE.CylinderGeometry(0.0028, 0.0075, 1, 10).translate(0, 0.5, 0), 0x6a3f20]], 'rod-stick'); rod.add(stick);
  const reel = still(u, [[new THREE.CylinderGeometry(0.018, 0.018, 0.02, 20).rotateX(Math.PI / 2), 0xb8c0c8], [ring(0.012, 0.004, 0, 0, 0), 0x39424e]], 'reel'); isle.add(reel);
  const line = still(u, [[new THREE.CylinderGeometry(0.0022, 0.0022, 1, 6).translate(0, 0.5, 0), 0xffffff]], 'line', { glow: 0.8 }); isle.add(line);
  const float = still(u, [[new THREE.SphereGeometry(0.016, 16, 12), 0xffffff], [new THREE.SphereGeometry(0.0165, 16, 8, 0, 6.3, 0, 1.57), 0xe23b4a]], 'float'); isle.add(float);
  const bow = P.bowWave(u); group.add(bow);
  const whale = P.whale(u); group.add(whale.group);
  const fade = fader(isle), fadeB = fader(bow), fadeW = fader(whale.group);
  const Y = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3();
  const span = (m, a, b) => { dir.subVectors(b, a); m.position.copy(a); m.scale.set(1, dir.length() / u, 1); m.quaternion.setFromUnitVectors(Y, dir.normalize()); };
  const grip = new THREE.Vector3(), tip = new THREE.Vector3(), end = new THREE.Vector3(), butt = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const back = v > 9.15;
    const q = back ? 0 : between(v, 1.8, 9.15), p = (q * 0.45 + (1 - (1 - q) ** 2) * 0.55) * EASE.smooth(Math.min(1, q * 5));
    const move = back ? 0 : EASE.smooth(between(v, 1.9, 3.1));
    const k = v < 5 ? EASE.smooth(between(v, 0, 0.35)) * 0.999 + (v >= 0.35 ? 0.001 : 0) : 1 - between(v, 8.75, 9.15);
    const K = back ? between(v, 9.2, 9.6) : (v < 0.35 ? 1 : k);      // out before the jump home, in again after it
    const x = lerp(X0, X1, p), bob = Math.sin(ph * Math.PI * 2 * 4) * 0.003;
    const U = sea.userData.uni; U.uI.value = x; U.uStart.value = X0; U.uMove.value = move * K; U.uPh.value = ph; U.uFade.value = K;

    isle.position.copy(L(x, P.seaY(0) - 0.004 + bob * move, 0)); isle.rotation.z = 0.012 * Math.sin(ph * Math.PI * 2 * 6) * move;
    palm.rotation.z = 0.17 * move + 0.02 * Math.sin(ph * Math.PI * 2 * 3);

    man.reset(); man.idle(t, LOOP);
    man.sit(1, 0.1 * u * 0.66); man.lean(-0.42, 0); man.look(0, 0.1, 0.08); man.face('asleep', 1);
    const s = 0.66 * u;
    man.arm('R', [-0.035 * s, 0.245 * s, 0.14 * s], 1); man.arm('L', [0.075 * s, 0.2 * s, 0.11 * s], 1);
    straw.position.set(0, man.dims.headY - 0.018 * s, 0.128 * s); straw.rotation.set(1.42, 0, 0.14);

    const shake = inOut(v, 0.9, 0.3, 2.3, 0.4);
    lem.drink.position.set((-0.185 + 0.006 * shake * Math.sin(v * 47)) * u, (0.218 + 0.004 * shake * Math.abs(Math.sin(v * 31))) * u, 0.075 * u);
    lem.drink.rotation.z = 0.09 * shake * Math.sin(v * 39) + 0.07 * move * K;

    isle.updateMatrixWorld(true); group.updateMatrixWorld(true);
    grip.copy(man.handPos('R')); man.group.localToWorld(grip); isle.worldToLocal(grip);
    tip.set(0.37 * u, (0.33 + 0.008 * shake * Math.sin(v * 25)) * u, 0.16 * u);
    butt.subVectors(grip, tip).setLength(0.07 * u).add(grip); span(stick, butt, tip);
    reel.position.copy(grip).lerp(tip, 0.07); reel.position.y -= 0.018 * u;
    end.set((0.4 - 0.1 * move) * u, (-0.006 - bob * move) * u, 0.19 * u); span(line, end, tip); float.position.copy(end);

    buoy.position.copy(L(0.235, P.seaY(0.09) + 0.004 * Math.sin(ph * Math.PI * 2 * 3), 0.09)); buoy.rotation.z = 0.05 * Math.sin(ph * Math.PI * 2 * 3 + 1);

    const up = EASE.smooth(inOut(v, 3.4, 0.7, 6.5, 0.7)), open = EASE.smooth(inOut(v, 4.1, 0.6, 5.9, 0.5));
    whale.group.position.copy(L(x - 0.01, P.seaY(0.24), 0.24));
    whale.group.scale.set(0.8 + 0.2 * up, Math.max(0.01, up), 1);
    const o = Math.max(0.04, open);
    whale.parts.scale.y = o; whale.parts.visible = open > 0.06;
    whale.upper.scale.y = lerp(-0.12, 1, open); whale.lower.scale.y = lerp(0.12, 1, open);
    whale.parts.position.x = 0.006 * u * Math.sin(v * 2.2) * open;
    bow.position.copy(L(x, P.seaY(0.0), 0.0)); bow.scale.set(1, move * (1 + 0.14 * Math.sin(ph * Math.PI * 2 * 11)), 1); fade(K); fadeB(move * K); fadeW(Math.min(1, up * 2.5));
  } };
}
export const SCENES = { 'q-island-moves': make };
