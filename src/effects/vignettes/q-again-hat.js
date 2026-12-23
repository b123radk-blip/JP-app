// また again (w1524930): a gentleman on a windy headland, and his bowler. The hat lies on the fence post; he walks over
// (0.4..1.6), takes it (1.5..1.95), puts it on (2.0..2.75), walks back (3.05..4.2), stands at peace. The same gust (5.25)
// lifts the hat off: the same curve, the same post, the same spin (5.45..7.0). He watches it land, then slowly looks at us
// (7.4..8.1) and stays so until the loop begins with him fetching it again. A faint dotted trail of the last flight stays
// in the air; the new one is drawn over it. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { shadow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { GROUND, bowler, coat, fence, headland, grass, sea, clouds, gust, dots } from './q-again-hat-parts.js';

const LOOP = 10, HOME = [0.46, 0.05], AT = [0.93, 0.05], POST = [1.15, 0.44, 0.0], Y = new THREE.Vector3(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const ocean = put(sea(u), 0.84, 0, -0.42);
  const sky = put(clouds(u), 0.84, 0.7, -0.5);
  put(headland(u), 0, 0, 0); put(fence(u), 0, 0, 0);
  const lawn = put(grass(u), 0, 0, 0), wind = put(gust(u), 0, 0, 0);
  put(shadow(u, { w: 0.2, d: 0.14 }), 1.16, GROUND + 0.006, 0.01);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', mustache: true, outfit: 'suit', top: 0x8a5638, bottom: 0x3a3440, shoes: 0x2a201c, tie: 0x2c4a6a }); group.add(man.group);
  const tails = coat(u, 0x8a5638); man.group.add(tails);
  const shade = put(shadow(u, { w: 0.3, d: 0.18 }), HOME[0], GROUND + 0.007, HOME[1]);
  const hat = bowler(u); group.add(hat);
  const bits = many([[new THREE.SphereGeometry(0.01 * u, 8, 5).scale(1.8, 0.35, 1), 0xc8b860]], 16, 0.5); bits.name = 'chaff'; bits.userData.flies = true; group.add(bits);

  // the one curve the hat always takes: from his head to the post
  const brim = man.dims.headY + man.dims.headR * 0.66;
  const H = L(HOME[0], GROUND, HOME[1]).add(new THREE.Vector3(0, 0.575 * u + brim, 0)), P = L(...POST);
  const flight = new THREE.CubicBezierCurve3(H, L(0.56, 1.3, 0.05), L(1.12, 1.18, 0.02), P);
  const way = (k) => flight.getPoint(k).add(new THREE.Vector3(0, 0.055 * u, 0));
  const ghost = dots(u, way, 19, 0xffffff, 0.34, 0.0095), fresh = dots(u, way, 19, 0xffffff, 0.95, 0.0125); group.add(ghost, fresh);

  const A0 = new THREE.Vector3(), headAt = new THREE.Vector3(), headQ = new THREE.Quaternion(), inv = new THREE.Quaternion(), flat = new THREE.Quaternion(), off = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const T = timeline(v, { out: [0.45, 1.15, 'smooth'], home: [3.05, 1.15, 'smooth'], lift: [2.0, 0.75, 'smooth'], fly: [5.45, 1.05, 'linear'] });
    const blow = inOut(v, 5.2, 0.35, 6.4, 1.0);

    // where he is and which way he turns
    const x = lerp(lerp(HOME[0], AT[0], T.out), HOME[0], T.home);
    const turn = (a, d) => EASE.smooth(between(v, a, a + d));
    let ry = 1.25 * turn(0.3, 0.3) - 1.05 * turn(2.1, 0.4) - 1.45 * turn(2.95, 0.3) + 1.25 * turn(4.1, 0.35) + 0.4 * (turn(5.9, 0.5) - turn(7.4, 0.7));
    const walking = Math.max(inOut(v, 0.4, 0.25, 1.35, 0.3), inOut(v, 3.0, 0.25, 3.95, 0.3));
    const dist = Math.abs(AT[0] - HOME[0]) * (T.out + T.home);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(x, GROUND, lerp(HOME[1], AT[1], T.out - T.home))); man.group.rotation.y = ry;
    man.legs(dist / 0.3, walking);
    man.face(v > 4.4 && v < 5.6 ? 'smile' : 'neutral', 1);
    man.blink(Math.max(bump(v, 4.7, 0.22), bump(v, 8.45, 0.25), bump(v, 9.6, 0.22)));
    // looks: at the hat on the post, then (after the second landing) slowly at us
    const see = turn(5.6, 0.45) - turn(7.45, 0.75), start = inOut(v, 0.2, 0.3, 1.9, 0.3);
    man.look(0.75 * see + 0.1 * start, -0.12 * start - 0.1 * bump(v, 6.0, 1.6) + 0.14 * inOut(v, 5.55, 0.25, 5.9, 0.3), 0.07 * inOut(v, 8.1, 0.5, 9.7, 0.3));
    man.lean(0.1 * inOut(v, 1.5, 0.4, 2.0, 0.4), 0);

    // the hat: post -> (his hand) -> head -> the wind -> post
    man.handPos('R', A0); group.updateWorldMatrix(true, false); man.group.updateMatrixWorld(true);
    man.head.localToWorld(headAt.set(0, brim, 0)); group.worldToLocal(headAt);
    man.head.getWorldQuaternion(headQ); group.getWorldQuaternion(inv).invert(); headQ.premultiply(inv).multiply(flat.setFromAxisAngle(off.set(1, 0, 0), -0.12));
    const k = T.fly, spinK = EASE.out(between(v, 5.45, 7.1));
    hat.rotation.set(0, 0, 0);
    if (v >= 2.0 && v < 5.45) {
      const l = T.lift, over = off.set(0.04 * u, 0.25 * u, 0.1 * u).add(headAt);
      hat.position.copy(P).multiplyScalar((1 - l) ** 2).addScaledVector(over, 2 * l * (1 - l)).addScaledVector(headAt, l * l);
      flat.identity(); hat.quaternion.copy(flat).slerp(headQ, l);
    } else if (v >= 5.45 && k < 1) {
      const e = lerp(k, EASE.smooth(k), 0.45); flight.getPoint(e, hat.position);
      hat.position.addScaledVector(off.copy(headAt).sub(H), Math.max(0, 1 - e * 6));
      hat.rotation.set(0.35 * Math.sin(Math.PI * e), spinK * Math.PI * 6, -Math.PI * 2 * EASE.smooth(k));
    } else {
      hat.position.copy(P);
      const w = v >= 6.5 ? wobble(v, 6.5, 0.8, 3.2) : 0;
      hat.rotation.set(w * 0.12, v >= 5.45 ? spinK * Math.PI * 6 : 0, w * 0.2);
    }
    // the hand: to the brim, up to the head with it, down again
    const reach = inOut(v, 1.5, 0.45, 3.05, 0.4);
    if (reach > 0) {
      const side = v < 2.0 ? 1 : T.lift;
      off.set(-0.168 * u, 0.01 * u, 0.02 * u).applyAxisAngle(Y, ry);
      const onPost = new THREE.Vector3(-0.12 * u, 0.03 * u, 0.1 * u);
      const at = (v < 2.0 ? P.clone() : hat.position.clone()).add(onPost.lerp(off, v < 2.0 ? 0 : side));
      at.sub(man.group.position).applyAxisAngle(Y, -ry);
      at.lerp(new THREE.Vector3(-0.15 * u, 0.36 * u, 0.09 * u), EASE.smooth(between(v, 2.76, 3.08)));     // down in front, not out wide
      man.arm('R', at, reach);
    }
    tails.userData.U.ph.value = ph;
    tails.userData.U.wind.value.set(0.11 * u * blow + 0.012 * u, 0, 0).applyAxisAngle(Y, -ry);
    lawn.userData.U.g.value = 0.12 + 0.75 * blow; lawn.userData.U.ph.value = ph;
    ocean.userData.U.ph.value = ph;
    wind.U.s.value = between(v, 5.1, 6.5); wind.U.k.value = inOut(v, 5.1, 0.2, 6.5, 0.4);
    sky.userData.U.ph.value = ph;
    shade.position.x = man.group.position.x; shade.position.z = man.group.position.z; shade.set(1);

    // the trail: the old one is always faintly there; the new one is drawn behind the hat and slowly joins it
    fresh.show(between(v, 5.45, 6.5)); fresh.material.opacity = 0.95 * (1 - between(v, 8.6, 9.8));
    fresh.visible = v > 5.45 && v < 9.8;
    for (let i = 0; i < 16; i++) {
      const s = between(v, 5.15 + rand(i, 1) * 0.5, 6.25 + rand(i, 1) * 0.9), on = s > 0 && s < 1 ? Math.sin(Math.PI * s) : 0;
      const p = L(0.16 + s * (0.9 + 0.4 * rand(i, 2)), 0.08 + rand(i, 3) * 0.2 + Math.sin(s * 7 + i) * 0.05 + s * 0.1, (rand(i, 4) - 0.5) * 0.4);
      bits.set(i, p.x, p.y, p.z, on * 0.9, s * 12 + i, s * 7);
    }
    bits.commit();
  } };
}
export const SCENES = { 'q-again-hat': make };
