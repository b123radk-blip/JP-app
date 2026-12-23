// タクシー taxi (w1076190): blue hour at the end of an avenue. A traveller with a suitcase raises her arm (0.3 s); a yellow
// cab with a lit roof lamp comes in from the right, brakes and dips (0.7-2.8); its rear door swings open by itself and the
// cabin light shows the lace seats (2.9-3.5); held (to 5.6); she picks up the case and gets in (5.6-7.4), the door shuts,
// the lamp goes out: taken (7.5-8.1); it glides off down the avenue and fades (8.2-9.4), she fades back in at the kerb.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow, fader } from './scene-kit.js';
import { taxi, suitcase, street } from './q-taxi-door-parts.js';

const LOOP = 10, SIZE = 0.67, BIG = 1.07, YAW = 0.34;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const road = street(u, L); group.add(road.group);
  const T = taxi(u), car = T.car; group.add(car);
  const she = toy(u, { age: 'adult', hair: 'long', hairColor: 'black', outfit: 'suit', top: 0xa8503c, bottom: 0x2c2a3a, tie: 0xa8503c, trim: 0xf0e4d4, shoes: 0x2a1c1c, skirt: true });
  group.add(she.group);
  const bag = suitcase(u); group.add(bag);
  const carShadow = shadow(u, { w: 1.05, d: 0.42 }); group.add(carShadow);
  const herShadow = shadow(u, { w: 0.24, d: 0.16 }); group.add(herShadow);
  const fadeCar = fader(car), fadeShe = fader(she.group), fadeBag = fader(bag);
  const HOME = L(1.27, 0.02, 0.27), BAG = L(1.12, 0, 0.32), a = new THREE.Vector3(), b = new THREE.Vector3(), seat = new THREE.Vector3(), inv = new THREE.Matrix4();

  // the eye is about level with the road: the whole stage leans toward the viewer, so that the far wheels stand behind the near ones
  const stand = new THREE.Group(), axis = L(0, 0, 0.1); stand.add(group); stand.rotation.x = 0.16; stand.position.copy(axis).sub(axis.clone().applyEuler(stand.rotation));
  return { group: stand, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const k = timeline(v, { come: [0.7, 2.1, 'out'], open: [2.9, 0.65, 'back'], light: [3.0, 0.5], walk: [6.0, 0.65], enter: [6.6, 0.85], shut: [7.5, 0.55, 'in'], off: [7.5, 0.6], dark: [8.0, 0.25], go: [8.2, 1.3] });
    const gone = between(v, 8.8, 9.35), here = between(v, 9.45, 9.95);
    const carK = Math.min(between(v, 0.7, 1.25), 1 - gone);
    // the cab: in from the right, a nod on its springs as it stops, later away down the avenue
    const g = k.go * k.go, x = lerp(1.62, 0.7, k.come) - 0.1 * k.go, scale = BIG * (1 - 0.42 * g);
    car.position.copy(L(x, 0.02 * g, -0.6 * g));
    car.rotation.y = lerp(0.2, YAW, k.come) - 1.35 * g; car.scale.setScalar(scale);
    T.body.rotation.z = 0.05 * bump(v, 2.15, 0.85) - 0.014 * wobble(v, 2.95, 0.7, 2) - 0.022 * bump(v, 8.15, 0.7) - 0.012 * wobble(v, 7.45, 0.45, 3) * (v > 8 ? 1 : 0);
    T.body.position.y = u * (-0.008 * bump(v, 2.4, 0.6) - 0.007 * bump(v, 6.9, 0.55));
    for (const w of T.wheels) w.rotation.z = (lerp(1.62, 0.7, k.come) + 1.1 * g) / 0.099;
    const open = k.open * (1 - k.shut), lit = Math.min(k.light, 1 - k.off), lamp = 1 - k.dark;
    T.door.rotation.y = -2.5 * open;
    fadeCar(carK);
    T.lampM.color.setRGB(lerp(0.09, 1, lamp), lerp(0.08, 0.86, lamp), lerp(0.06, 0.46, lamp));
    const pulse = 0.94 + 0.06 * Math.sin(ph * Math.PI * 12);
    T.halo.set(carK * lamp * pulse, ph); T.core.set(carK * lamp * 0.8, ph);
    T.cabin.set(carK * (0.1 + 0.65 * lit), ph);
    T.inM.emissiveIntensity = 0.05 + 0.4 * lit; T.seatM.emissiveIntensity = 0.04 + 0.22 * lit; T.laceM.emissiveIntensity = 0.16 + 0.42 * lit;
    for (const m of T.beams) m.set(carK * 0.75, ph);
    T.road.set(carK * 0.4, ph); T.spill.set(carK * lit * 0.55, ph); T.under.set(carK * lamp * 0.1, ph);
    carShadow.position.set(car.position.x, 0.004 * u + L(0, 0, 0).y, car.position.z); carShadow.rotation.y = car.rotation.y; carShadow.scale.setScalar(scale); carShadow.set(carK, ph);

    // the traveller
    const inside = v >= 6.6 && v < 9.4, raise = inOut(v, 0.3, 0.6, 3.0, 0.65), pick = inOut(v, 5.45, 0.5, 6.0, 0.35), held = between(v, 5.93, 6.3);
    she.reset(); she.idle(t, LOOP);
    car.updateMatrix(); seat.set(0.085 * u, 0.072 * u, 0.0).applyMatrix4(car.matrix);
    let rot = lerp(0.2, -0.55, inOut(v, 3.0, 0.7, 9.4, 0.01));
    she.group.scale.setScalar(SIZE);
    if (v >= 9.4) { she.group.position.copy(HOME); rot = 0.2; }
    else if (!inside) she.group.position.copy(HOME).lerp(a.copy(L(0.96, 0, 0.25)), k.walk);
    else {
      she.group.position.copy(L(0.96, 0, 0.25)).lerp(seat, k.enter);
      she.group.scale.setScalar(SIZE * scale / BIG);
    }
    if (v >= 6.0 && v < 9.4) rot = lerp(lerp(-0.55, -1.45, between(v, 6.0, 6.3)), -0.7, between(v, 6.7, 7.45));
    she.group.rotation.y = rot;
    if (v >= 6.0 && v < 7.0) she.legs((v - 6) * 1.8, inOut(v, 6.0, 0.15, 6.75, 0.25));
    const sitting = inside ? between(v, 6.75, 7.45) : 0;
    if (sitting) she.sit(sitting, (0.06 / SIZE) * u);
    she.lean(0.22 * pick + 0.7 * bump(v, 6.4, 1.05), -0.2 * pick - 0.06 * raise);
    she.face('smile', 0.7); she.blink(bump(v, 1.9, 0.18) + bump(v, 4.6, 0.18));
    const lookCar = inOut(v, 0.7, 0.6, 3.6, 0.6), atDoor = inOut(v, 3.2, 0.6, 6.4, 0.5);
    she.look(0.55 * lookCar - 0.2 * atDoor, 0.02 - 0.12 * atDoor - 0.18 * pick);
    if (raise > 0) she.arm('L', [0.34 * u, (0.8 + 0.012 * Math.sin(v * 9)) * u, 0.07 * u], raise);
    // the case: on the kerb, then in her right hand, then on the seat beside her
    she.group.updateMatrix(); inv.copy(she.group.matrix).invert();
    const reachBag = Math.max(pick, between(v, 5.45, 5.95)) * (v < 6.0 ? 1 : 0);
    if (reachBag > 0) { b.copy(BAG); b.y += 0.158 * u; b.applyMatrix4(inv); she.arm('R', b, reachBag); }
    if (v >= 6.0 && v < 9.4) she.arm('R', [-0.17 * u, lerp(0.34, 0.45, k.enter) * u, 0.11 * u], 1);
    bag.position.copy(BAG); bag.rotation.y = -0.15; bag.scale.setScalar(1);
    if (held > 0 && v < 9.4) {
      she.handPos('R', a).applyMatrix4(she.group.matrix); a.y -= 0.154 * u * she.group.scale.x / SIZE; a.z += 0.02 * u;
      bag.position.lerp(a, held); bag.scale.setScalar(scale / BIG);
      const stow = between(v, 6.9, 7.45);
      if (stow > 0) { b.set(0.15 * u, 0.145 * u, -0.08 * u).applyMatrix4(car.matrix); bag.position.lerp(b, stow); bag.rotation.y = lerp(-0.15, car.rotation.y + 1.2, stow); }
    }
    const sheK = v < 9.4 ? 1 - gone : here;
    fadeShe(sheK); fadeBag(sheK);
    herShadow.position.set(she.group.position.x, L(0, 0.024, 0).y, she.group.position.z); herShadow.set(sheK * (1 - between(v, 6.5, 7)), ph);
    road.step(ph);
  } };
}
export const SCENES = { 'q-taxi-door': make };
