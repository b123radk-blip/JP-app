// エレベーター elevator (w1030630): an old hotel lobby, green marble and brass. The call button lights, the needle of the
// half-round dial swings down, warm light comes down behind the two glass slits and shows in the gap; the doors slide into
// the wall on a lit cabin with a luggage cart. They close, the cabin glides up out of the slits and the needle climbs.
// Loop 10 s: button 0.5, down 0.8-2.3, open 2.5-3.5, wide open 3.5-6.3, close 6.3-7.3, up 7.5-9.4, dark 9.4-10.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, rbox } from './scene-kit.js';
import { still } from './toy-people-kit.js';
import { lobby, door, dial, button, cabin, cart, MID, HALF, SLIT } from './q-lift-doors-parts.js';

const LOOP = 10, RISE = 0.54;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), set = new THREE.Group();
  set.position.copy(L(0, 0, 0)); group.add(set);
  const P = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); return o; };
  const hall = lobby(u), left = door(u, -1), right = door(u, 1), clock = dial(u), call = button(u), car = cabin(u), trolley = cart(u);
  const shaft = still(u, [[new THREE.PlaneGeometry(0.6, 0.68).translate(MID, 0.33, -0.34), 0x060708], ...[-0.075, -0.045, 0.045, 0.075].map((x) => [rbox(0.004, 0.66, 0.004, 0.001).translate(MID + x, 0.33, -0.335), 0x4a463c])], 'shaft', { glow: 0.2 });
  const seam = glow(u, { w: 0.05, h: 0.74, color: 0xffd080, power: 1.2 }); P(seam, MID, 0.33, -0.03);
  const spill = glow(u, { w: 0.62, h: 0.3, color: 0xffc878 }); spill.rotation.x = -Math.PI / 2 + 0.1; P(spill, MID, 0.028, 0.08);
  car.add(trolley);
  set.add(shaft, car, left, right, seam, hall, spill, clock.group, call.group);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const down = EASE.smooth(between(v, 1.1, 2.35)) - EASE.smooth(between(v, 7.5, 9.4));     // 1 = the cabin is here
    const open = EASE.smooth(between(v, 2.55, 3.55)) - EASE.smooth(between(v, 6.25, 7.25));
    const y = (1 - down) * RISE;
    car.position.y = y * u; car.visible = y < RISE - 0.002;
    P(left, MID - open * (HALF - 0.048), 0, -0.048); P(right, MID + open * (HALF - 0.025), 0, -0.048);
    const roll = inOut(v, 3.8, 1.1, 5.1, 0.95);
    P(trolley, MID + 0.005, 0.022 - 0.018 * roll, -0.19 + 0.1 * roll); trolley.scale.setScalar(1.14);
    // the needle: right = upstairs, left = here
    const floor = EASE.smooth(between(v, 0.8, 2.35)) - EASE.smooth(between(v, 7.5, 9.5));
    const ang = Math.PI * lerp(0.1, 0.9, floor);
    clock.needle.rotation.z = ang;
    for (let i = 0; i < 5; i++) {                                                             // the lamps the needle passes
      const a = Math.PI * (0.9 - 0.2 * i);
      clock.lit.set(i, 0.134 * Math.cos(a) * u, 0.134 * Math.sin(a) * u, 0.027 * u, Math.max(0, 1 - Math.abs(ang - a) / (0.2 * Math.PI)));
    }
    clock.lit.commit();
    const lit = inOut(v, 0.55, 0.2, 2.9, 0.5);
    call.m.emissiveIntensity = 1.6 * lit; call.halo.set(0.85 * lit);
    call.cap.position.z = -0.006 * u * bump(v, 0.45, 0.35);
    seam.set(Math.max(0, between(v, 2.1, 2.45) - between(v, 2.6, 3.1)) + 0.8 * Math.max(0, between(v, 6.95, 7.2) - between(v, 7.3, 7.6)), 0);
    spill.set(0.55 * open);
  } };
}
export const SCENES = { 'q-lift-doors': make };
