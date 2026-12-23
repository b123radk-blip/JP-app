// あなた you (w1223615): これはあなたの傘ですか. A rainy evening street. A man in hat and raincoat picks up a fine red
// umbrella (0.3-1.7), shakes it, looks left and right: nobody (2.2-3.3), then straight at us (3.3). He comes two steps
// near (3.7-4.8), HOLD 5-8.4: bowing a little, the umbrella held out handle first, the other hand open, palm up,
// pointing at us, light falling from him onto the empty place in front; head tilts, he offers it further. 8.4-10 he
// goes back and lays it down. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { beam, glow, shadow } from './scene-kit.js';
import { person, armTo, handAt, openHand, G } from './q-little-sister-parts.js';
import { street, umbrella, hat, raincoat } from './q-is-it-yours-parts.js';

const LOOP = 10, X = new THREE.Vector3(1, 0, 0);
const dir = (x, y, z) => new THREE.Quaternion().setFromUnitVectors(X, new THREE.Vector3(x, y, z).normalize());

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), coat = raincoat(u, 0xc9a15e), tails = coat.children[0];
  const road = street(u); road.position.copy(L(0, 0, 0)); group.add(road);
  const man = person(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', mustache: true, outfit: 'sweater', top: 0xc9a15e, bottom: 0x2e3344, shoes: 0x3a2618, trim: 0xe8d4a4 }, 1);
  hat(u, man); man.group.getObjectByName('torso').add(coat); group.add(man.group);
  const umb = umbrella(u), hand = openHand(u); group.add(umb, hand);
  const lie = dir(1, 0, -0.15), carry = dir(0.45, -0.87, 0.15), offer = dir(0.74, -0.3, -0.6);
  const floorAt = L(0.66, 0.05, 0.19);
  const rain = many([[G.capsule(0.0022 * u, 0.04 * u, 0, 0, 0, 0), 0x9ec4ee]], 150, 0.75); rain.userData.flies = true; group.add(rain);
  const drops = many([[G.sphere(0.008 * u, 0, 0, 0), 0xd8ecff]], 14, 0.9); drops.userData.flies = true; group.add(drops);
  const spill = beam(u, { len: 0.62, r0: 0.04, r1: 0.19, color: 0xffd9a0 }); group.add(spill);
  const pool = glow(u, { color: 0xffc97a, w: 0.46, h: 0.26, power: 1.5 }); pool.rotation.x = -Math.PI / 2 + 0.2; pool.position.copy(L(0.33, 0.02, 0.24)); group.add(pool);
  const rim = glow(u, { color: 0xffd9a0, w: 0.75, h: 0.95, power: 1.8 }); group.add(rim);
  const eyes = glow(u, { color: 0xfff2c8, w: 0.11, power: 3 }); group.add(eyes);
  const shade = shadow(u, { w: 0.34 }); group.add(shade);
  const from = new THREE.Vector3(), to = L(0.24, 0.0, 0.36);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, {
      down: [0.3, 0.7], up: [1.15, 0.6], come: [3.7, 1.1, 'linear'], offer: [4.6, 0.5], unoffer: [8.3, 0.4],
      go: [8.45, 0.8, 'linear'], lay: [9.05, 0.45], rise: [9.55, 0.45],
    });
    const crouch = T.down - T.up + T.lay - T.rise, held = v >= 1.1 && v < 9.52;
    const near = T.come - T.go, show = T.offer - T.unoffer, further = inOut(v, 6.9, 0.5, 8.1, 0.4);
    man.reset(); man.idle(t, LOOP);
    const s = lerp(0.9, 1.22, near);
    man.size = s; man.group.scale.setScalar(s);
    man.group.position.copy(L(lerp(0.88, 0.86, near), 0, lerp(-0.12, 0.22, near)));
    man.group.rotation.y = lerp(lerp(-0.25, -0.75, crouch), -0.28, show);
    if ((v > 3.7 && v < 4.8) || (v > 8.45 && v < 9.25)) man.legs(near * 2, Math.sin(Math.PI * (v < 5 ? T.come : T.go)));
    man.hop(-0.14 * u * crouch + 0.012 * u * bump(v, 3.3, 0.35));
    man.lean(1.02 * crouch + 0.2 * show + 0.06 * further, 0);

    tails.rotation.x = -(0.2 * show + 0.06 * further);             // the coat hangs straight while he bows

    // head: down at the umbrella, left, right, then at us
    const left = inOut(v, 2.15, 0.3, 2.6, 0.25), right = inOut(v, 2.65, 0.3, 3.1, 0.25), us = inOut(v, 3.15, 0.35, 8.3, 0.4);
    man.look(0.75 * left - 0.75 * right - 0.12 * us, 0.35 * crouch - 0.2 * inOut(v, 1.5, 0.3, 2.0, 0.3) - 0.1 * show, 0.22 * inOut(v, 6.0, 0.5, 8.1, 0.4));
    man.face('smile', 1); man.blink(bump(v, 3.45, 0.18) + bump(v, 6.6, 0.2));

    // the umbrella in his left hand
    const hold = inOut(v, 0.65, 0.45, 9.55, 0.4);
    const carried = L(1.09, 0.34, 0.1), out = L(0.99, 0.51, 0.55).add(new THREE.Vector3(-0.035 * u * further, 0.01 * u * further, 0.05 * u * further));
    const want = floorAt.clone().lerp(carried.clone().lerp(out, show), v < 5 ? T.up : 1 - T.lay);
    armTo(man, 'L', want, hold);
    const shake = bump(v, 1.7, 0.55) * Math.sin((v - 1.7) * 34);
    if (held) {
      const h = handAt(man, 'L').add(new THREE.Vector3(0, 0, 0.045 * u));
      const k = v < 5 ? between(v, 1.1, 1.3) : between(9.5 - v, 0, 0.2);
      umb.position.copy(floorAt).lerp(h, k);
      const up = v < 5 ? T.up : 1 - T.lay;
      umb.quaternion.copy(lie).slerp(carry.clone().slerp(offer, show), up);
      umb.rotateZ(0.14 * shake);
      // held out, the hand slides down onto the folds so that the handle leads
      umb.position.addScaledVector(X.clone().applyQuaternion(offer), -0.13 * u * show);
    } else { umb.position.copy(floorAt); umb.quaternion.copy(lie); }
    for (let i = 0; i < 14; i++) {
      const k = between(v, 1.75 + 0.02 * (i % 5), 2.4), on = k > 0 && k < 1, a = rand(i, 1) * 6.28;
      drops.set(i, umb.position.x + (Math.cos(a) * 0.17 * k) * u, umb.position.y + (Math.sin(a) * 0.14 * k - 0.3 * k * k + 0.04) * u - 0.1 * u * rand(i, 2), umb.position.z + 0.06 * u, on ? 1 - k * 0.5 : 0);
    }
    drops.commit();

    // the other hand: open, palm up, straight at us
    const point = L(0.57 - 0.03 * further, 0.47, 0.55 + 0.05 * further);
    if (show > 0) armTo(man, 'R', point, show);
    hand.set(handAt(man, 'R').add(new THREE.Vector3(-0.012 * u, 0, 0.035 * u)), [-0.62, -0.22, 0.75], [0.05, 0.8, 0.6], between(show, 0.35, 0.9), 1.9);

    // light: from him onto the empty place in front
    from.copy(L(0.74, 0.56, 0.3));
    spill.position.copy(from); spill.quaternion.copy(dir(to.x - from.x, to.y - from.y, to.z - from.z)); spill.set(0.85 * show, A.v / LOOP);
    pool.set(0.9 * show, 0);
    rim.position.copy(L(0.92, 0.6, -0.12)); rim.set(0.16 + 0.22 * show, 0);
    eyes.position.copy(L(0.83, 0.91, 0.55)); eyes.set(0.6 * bump(v, 3.35, 0.6), 0);
    shade.position.copy(man.group.position).add(new THREE.Vector3(0, 0.012 * u, 0)); shade.set(1);

    for (let i = 0; i < 150; i++) {
      const f = (rand(i, 3) + (v / LOOP) * (12 + (i % 4))) % 1;
      const x = 0.3 + 1.2 * rand(i, 4) - 0.05 * f, y = 1.2 * (1 - f) + 0.01, z = -0.3 + 0.55 * rand(i, 5);
      const p = L(x, y, z); rain.set(i, p.x, p.y, p.z, 0.6 + 0.5 * rand(i, 6), -0.05);
    }
    rain.commit();
  } };
}
export const SCENES = { 'q-is-it-yours': make };
