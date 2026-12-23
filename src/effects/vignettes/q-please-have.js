// どうぞ (w1189130): "please, help yourself", seen from the guest's place. A sunny kitchen; a lady in headscarf and
// apron sets a big blue plate of food before US (0-1.2), turns the best piece to face us (1.3-2.1), pushes it nearer
// (2.1-2.7), steps back and offers it with both open palms, from herself over the plate to us, with a small nod (3-5);
// waits, cheek on her hand (5-5.9); offers again with a push and a deeper nod; holds her open palms out (7.1-9.1);
// draws the plate back up and the loop closes. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, steam } from './scene-kit.js';
import { wall, table, drape, plate, food, palm, headscarf, apron } from './q-please-have-parts.js';

const LOOP = 10, V = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler;
const ease = (v, a, b) => { const k = between(v, a, b); return k * k * (3 - 2 * k); };
const R = 0.27, K = 1.27, TILT = 0.33, CX = 0.76;            // K: how much bigger the dish is than it was drawn

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(wall(u), 0, 0, -0.43);
  const sun = glow(u, { color: 0xffe9a0, w: 0.55, h: 0.55 }); put(sun, 0.52, 0.86, -0.36); sun.set(0.45, 0);

  const lady = toy(u, { age: 'adult', hair: 'bun', hairColor: 'brown', outfit: 'dress', top: 0x5f9c6c, glasses: false });
  lady.group.scale.setScalar(1.16); group.add(lady.group);
  lady.head.add(headscarf(u, lady.dims.headR / u, lady.dims.headY / u));
  lady.group.getObjectByName('torso').add(apron(u));

  const tab = put(table(u, 1.14, 0.6), CX, 0.23, 0.07); tab.rotation.x = TILT;
  put(drape(u, 1.13, 0.14), CX, 0.0, 0.352);
  const dish = new THREE.Group(); dish.name = 'dish'; dish.add(plate(u, R)); const eat = food(u); dish.add(eat); dish.scale.setScalar(K); tab.add(dish);
  const hot = [[-0.08, 0.14, -0.1], [0.1, 0.13, -0.09], [-0.15, 0.1, 0.05]].map(([x, y, z]) => {
    const s = steam(u, { w: 0.07, h: 0.17, n: 3 }); s.position.set(x * u, y * u, z * u); dish.add(s); return s;
  });

  const hands = [['L', 1], ['R', -1]].map(([side, s]) => { const h = palm(u, s); group.add(h); return { side, s, h }; });
  const quat = (rx, ry, rz) => new Q().setFromEuler(new E(rx, ry, rz, 'YXZ'));
  const tmp = new V(), gq = new Q();

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const down = ease(v, 0.15, 1.15) - ease(v, 9.2, 9.95);                    // the plate: 1 on the table
    const turn = ease(v, 1.35, 2.05) - ease(v, 9.2, 9.95);
    const push = 0.55 * (ease(v, 2.15, 2.65) - ease(v, 9.2, 9.95)) + 0.45 * (ease(v, 6.2, 6.7) - ease(v, 9.2, 9.95));
    const carry = 1 - ease(v, 2.75, 3.05) + ease(v, 9.05, 9.3);              // hands on the rim
    const again = inOut(v, 6.05, 0.25, 6.7, 0.25);                             // back to the rim for the second push
    const rim = Math.min(1, Math.max(carry, again));
    const offer = (ease(v, 3.1, 4.0) - ease(v, 4.65, 5.1)) + (ease(v, 6.8, 7.3) - ease(v, 9.0, 9.25));
    const out = v < 6 ? ease(v, 3.1, 4.05) : ease(v, 6.8, 7.35);             // herself -> the plate -> us
    const cheek = inOut(v, 5.1, 0.45, 5.75, 0.35);
    const nod = bump(v, 4.15, 0.6) * 0.8 + bump(v, 7.75, 1.0) * 1.3;
    const back = ease(v, 2.7, 3.2) - ease(v, 8.95, 9.3);

    // the plate, in the table's own frame
    const pz = -0.05 + 0.13 * push - 0.02 * (1 - down), py = 0.004 + (1 - down) * 0.085;
    dish.position.set(0, py * u, pz * u); dish.rotation.x = (1 - down) * -0.08;
    eat.rotation.y = -2.1 * (1 - turn);
    hot.forEach((s, i) => s.set(0.55, v / LOOP * 3 + i * 0.37));

    lady.reset(); lady.idle(time, LOOP);
    lady.group.position.copy(L(CX, 0, -0.25 - 0.06 * back));
    lady.legs(back * 1.0, Math.min(1, bump(v, 2.7, 0.5) + bump(v, 8.95, 0.35)));
    lady.hop(-0.035 * u * rim);
    lady.lean(0.34 * rim + 0.12 * offer + 0.14 * nod, -0.1 * cheek);
    lady.look(0, -0.26 * rim - 0.1 * offer - 0.2 * nod + 0.04 * cheek, -0.4 * cheek);
    lady.face('smile', 0.85); lady.blink(bump(v, 4.3, 0.35) + bump(v, 5.6, 0.2) + bump(v, 7.95, 0.6) + bump(v, 0.9, 0.18));

    group.updateWorldMatrix(true, true); group.getWorldQuaternion(gq);
    const toT = (p) => lady.group.worldToLocal(group.localToWorld(p.clone()));
    const spin = bump(v, 1.35, 0.7) * 0.5 - bump(v, 1.7, 0.35) * 0.2;
    for (const H of hands) {
      const s = H.s;
      // where each hand wants to be (scene space) and how it is turned
      const onRim = group.worldToLocal(dish.localToWorld(new V(s * (R + 0.006) * u, 0.05 * u, (-0.12 - s * spin * 0.1) * u)));
      const rest = L(CX + s * 0.17, 0.39, -0.2);
      const chest = L(CX + s * 0.07, 0.57, -0.06), mid = L(CX + s * 0.2, 0.52, 0.16), give = L(CX + s * 0.34, 0.56 - 0.035 * nod, 0.12);
      const way = chest.clone().multiplyScalar((1 - out) ** 2).addScaledVector(mid, 2 * out * (1 - out)).addScaledVector(give, out * out);
      const pos = rest.clone(), q = quat(Math.PI / 2, -s * Math.PI / 2, 0);
      pos.lerp(onRim, rim); q.slerp(quat(0.5, -s * 0.15, s * 1.45), rim);
      pos.lerp(way, offer); q.slerp(quat(lerp(0.4, 0.9, out), s * lerp(-0.6, 0.85, out), 0), offer);
      if (s > 0) { pos.lerp(group.worldToLocal(lady.head.localToWorld(new V(0.085 * u, -0.004 * u, 0.11 * u))), cheek); q.slerp(new Q().setFromAxisAngle(new V(0, 0, 1), -0.95).multiply(quat(-1.45, 0, 0)), cheek); }
      else { pos.lerp(L(CX + 0.06, 0.45, -0.09), cheek); q.slerp(quat(0.1, 1.5, 0), cheek); }
      lady.arm(H.side, toT(pos), 1);
      H.h.position.copy(group.worldToLocal(lady.group.localToWorld(tmp.copy(lady.handPos(H.side)))));
      H.h.quaternion.copy(q); H.h.scale.setScalar(1.3 + 0.25 * offer - 0.2 * (s > 0 ? cheek : 0));
    }
  } };
}
export const SCENES = { 'q-please-have': make };
