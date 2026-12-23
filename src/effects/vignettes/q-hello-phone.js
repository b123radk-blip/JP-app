// もしもし (w1012550): the first call on the telephone. Two old rooms with a strip of night between; a wire runs over two
// poles with sleeping birds. 0-0.9 the man lifts his receiver; 0.9-2 he dials; 2-2.9 a warm spark runs along the wire;
// 2.9-3.6 her telephone jumps and she starts; 3.6-4.3 she lifts it upside down, 4.3-4.8 turns it; 4.8 he calls (hand at
// his mouth), 5.4 she calls back (hand behind her ear); 6-8.8 hold: both bow into their telephones, the spark to and fro,
// the wire lit; 8.8-9.8 they hang up. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { glow } from './scene-kit.js';
import { room, table, phone, receiver, pole, curlers, RW } from './q-hello-phone-parts.js';

const LOOP = 10, V = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler;
const ease = (v, a, b) => { const k = between(v, a, b); return k * k * (3 - 2 * k); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(room(u, { paper: 0x5f8a78, stripe: 0x76a28c, wood: 0x8a5c3c, s: -1 }), 0.15 + RW / 2, 0, 0);
  put(room(u, { paper: 0xc27c74, stripe: 0xd8988a, wood: 0x80503e, s: 1 }), 1.07 + RW / 2, 0, 0);
  for (const x of [0.25, 1.44]) { const g = glow(u, { color: 0xffc870, w: 0.34, h: 0.34 }); put(g, x, 0.85, -0.15); g.set(0.55, 0); }

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'chestnut', outfit: 'suit', top: 0xf4f1e8, tie: 0x9c3b34, bottom: 0x3b3f55, mustache: true });
  const lady = toy(u, { age: 'elder', hair: 'short', hairColor: 'white', outfit: 'dress', top: 0x8d7ac4, glasses: 0x5a3a40 });
  lady.head.add(curlers(u, lady.dims.headR / u, lady.dims.headY / u));
  const H = 0.3;
  const sides = [
    { t: man, s: -1, x: 0.29, ry: 0.5, px: 0.515, pry: -0.25 },
    { t: lady, s: 1, x: 1.34, ry: -0.5, px: 1.105, pry: 0.25 },
  ];
  for (const P of sides) {
    put(P.t.group, P.x, 0, 0.0); P.t.group.rotation.y = P.ry;
    const tb = put(table(u, H, 0xa06a42), P.px, H, 0.09); tb.rotation.x = 0.12;
    P.ph = put(phone(u), P.px, H + 0.008, 0.09); P.ph.rotation.y = P.pry;
    P.rc = receiver(u); group.add(P.rc);
    P.cord = many([[new THREE.SphereGeometry(0.008 * u, 7, 5), 0x3a3844]], 70, 0.4); group.add(P.cord);
  }

  // the wire: up his wall, over the two poles, down hers
  put(pole(u, 0.86, -1, 0x6d7fa8), 0.735, 0, -0.14); put(pole(u, 0.86, 1, 0x9a7260), 0.975, 0, -0.14);
  const curve = new THREE.CatmullRomCurve3([[0.51, 0.34, 0.0], [0.575, 0.6, -0.24], [0.6, 0.86, -0.24], [0.668, 0.82, -0.16], [0.735, 0.875, -0.14], [0.855, 0.815, -0.14],
    [0.975, 0.875, -0.14], [1.035, 0.82, -0.16], [1.1, 0.86, -0.24], [1.12, 0.6, -0.24], [1.11, 0.34, 0.0]].map((p) => L(...p)), false, 'centripetal');
  const wireMat = new THREE.MeshStandardMaterial({ color: 0x6a5c52, emissive: 0xffb84a, emissiveIntensity: 0, roughness: 0.6 });
  const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.008 * u, 6), wireMat); wire.name = 'wire'; group.add(wire);
  for (const x of [0.6, 1.1]) put(new THREE.Mesh(new THREE.SphereGeometry(0.018 * u, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.3 })), x, 0.86, -0.24);
  const spark = new THREE.Group(); group.add(spark);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.022 * u, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); spark.add(core);
  const halo = glow(u, { color: 0xffa838, w: 0.22, h: 0.22 }); spark.add(halo); halo.position.z = 0.02 * u;

  const stars = many([[new THREE.SphereGeometry(0.006 * u, 6, 4), 0xdfe8ff]], 14, 1); group.add(stars);
  for (let i = 0; i < 14; i++) { const p = L(0.63 + rand(i, 1) * 0.43, 0.12 + rand(i, 2) * 0.98, -0.3); stars.set(i, p.x, p.y, p.z, 0.5 + rand(i, 3), 0); }
  stars.commit();

  const mq = new Q(), gq = new Q(), a = new V(), b = new V(), c = new V(), tmp = new V();
  const qa = new Q(), qb = new Q(), eu = new E();
  const local = (o, x, y, z) => group.worldToLocal(o.localToWorld(tmp.set(x, y, z))).clone();
  const quatOf = (o, out) => out.copy(gq).invert().multiply(o.getWorldQuaternion(mq));

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const lift = [ease(v, 0.1, 0.9) - ease(v, 8.9, 9.6), ease(v, 3.45, 4.0) - ease(v, 8.9, 9.6)];
    const flip = 1 - ease(v, 4.4, 4.8) + ease(v, 9.6, 9.7);                 // 1 = upside down (only she)
    const call = [inOut(v, 4.75, 0.3, 5.75, 0.35), inOut(v, 5.35, 0.3, 6.35, 0.35)];
    const bowA = [bump(v, 6.35, 0.9) * 0.8 + bump(v, 7.5, 1.3), bump(v, 6.6, 0.9) * 0.8 + bump(v, 7.6, 1.3)];
    const dial = inOut(v, 0.85, 0.3, 1.85, 0.25), startle = bump(v, 2.95, 0.45);
    const ring_ = wobble(v, 2.85, 0.8, 9);

    for (let i = 0; i < 2; i++) {
      const P = sides[i], t = P.t, s = P.s, d = t.dims, R = d.headR / u, Y = d.headY / u, k = lift[i];
      t.reset(); t.idle(time, LOOP);
      const nod = bump(v, 6.05, 0.35) + bump(v, 7.1, 0.35) * 0.8;
      t.lean(0.2 * call[i] + 0.42 * bowA[i] + (i ? -0.08 * startle : 0), 0);
      if (i) { t.hop(0.035 * u * startle); }
      // where they look: at the telephone first, then up into the call
      const atPhone = i ? inOut(v, 2.85, 0.25, 3.8, 0.4) : inOut(v, 0.7, 0.3, 1.9, 0.4);
      t.look(-s * (0.1 + 0.25 * atPhone), -0.4 * atPhone - 0.16 * nod - 0.22 * bowA[i] + 0.04 * call[i], 0);
      t.face('smile', 0.7); t.blink(bump(v, i ? 1.6 : 3.2, 0.18) + bump(v, 8.3, 0.18) + bowA[i] * 0.85);

      // the telephone
      P.ph.position.copy(L(P.px, H + 0.008, 0.09)); P.ph.rotation.z = 0;
      if (i) { P.ph.position.y += Math.abs(ring_) * 0.05 * u; P.ph.rotation.z = ring_ * 0.22; }
      else P.ph.wheel.rotation.z = -2.4 * (bump(v, 1.05, 0.45) + bump(v, 1.55, 0.4));
      t.group.updateWorldMatrix(true, true); P.ph.updateWorldMatrix(true, true); group.getWorldQuaternion(gq);

      // the receiver: from the cradle to the ear
      a.copy(local(P.ph, 0, 0.165 * u, -0.02 * u)); quatOf(P.ph, qa).multiply(qb.setFromEuler(eu.set(Math.PI / 2, 0, Math.PI / 2)));
      b.copy(local(t.head, s * (R + 0.065) * u, (Y - 0.05) * u, (i ? 0.1 : 0.07) * u));
      qb.setFromEuler(eu.set(-0.62, -s * Math.PI / 2 + s * 0.45, i ? flip * Math.PI : 0)); quatOf(t.head, mq.clone()); qb.premultiply(quatOf(t.head, new Q()));
      P.rc.position.lerpVectors(a, b, k); P.rc.position.y += Math.sin(Math.PI * k) * 0.03 * u; P.rc.position.x += s * Math.sin(Math.PI * k) * 0.07 * u;
      P.rc.quaternion.slerpQuaternions(qa, qb, k);

      // hands: the outer one holds the receiver, the inner one dials and calls
      const outer = s < 0 ? 'R' : 'L', inner = s < 0 ? 'L' : 'R';
      const grip = c.set(0, 0, -0.035 * u).applyQuaternion(P.rc.quaternion).add(P.rc.position);
      const hold = i ? ease(v, 3.25, 3.55) - ease(v, 9.55, 9.95) : ease(v, 0, 0.15) - ease(v, 9.6, 9.95);
      t.group.updateWorldMatrix(true, false);
      const toT = (p) => t.group.worldToLocal(group.localToWorld(p.clone()));
      t.arm(outer, toT(grip), hold);
      if (i === 0 && dial > 0) t.arm(inner, toT(local(P.ph, (0.01 + 0.035 * Math.cos(v * 9)) * u, (0.07 + 0.025 * Math.sin(v * 9)) * u, 0.1 * u)), dial);
      if (call[i] > 0) {
        const to = i ? local(t.head, -s * (R + 0.02) * u, (Y - 0.02) * u, 0.02 * u) : local(t.head, -s * R * 0.62 * u, (Y - R * 0.5) * u, R * 0.95 * u);
        t.arm(inner, toT(to), call[i]);
      }

      // the coiled cord from the telephone to the receiver
      a.copy(local(P.ph, -s * -0.09 * u, 0.03 * u, 0.02 * u));
      b.set(0, -0.11 * u, 0.0).applyQuaternion(P.rc.quaternion).add(P.rc.position);
      c.addVectors(a, b).multiplyScalar(0.5); c.y = Math.max(0.03 * u, Math.min(a.y, b.y) - 0.13 * u); c.z += 0.1 * u;
      for (let j = 0; j < 70; j++) {
        const q = j / 69, m = 1 - q, w = q * 75;
        const x = m * m * a.x + 2 * m * q * c.x + q * q * b.x, y = m * m * a.y + 2 * m * q * c.y + q * q * b.y, z = m * m * a.z + 2 * m * q * c.z + q * q * b.z;
        P.cord.set(j, x + Math.cos(w) * 0.008 * u, y + Math.sin(w) * 0.008 * u, z, 1, 0);
      }
      P.cord.commit();
    }

    // the spark: his call over, then to and fro
    let p = -1;
    for (const [at, dur, dir] of [[2.0, 0.9, 1], [4.85, 0.6, 1], [5.5, 0.6, -1], [6.4, 0.6, 1], [7.05, 0.6, -1], [7.7, 0.6, 1], [8.35, 0.6, -1]]) {
      if (v >= at && v < at + dur) { const k = between(v, at, at + dur); p = dir > 0 ? k : 1 - k; }
    }
    spark.visible = p >= 0;
    if (p >= 0) { curve.getPointAt(p, spark.position); halo.set(Math.min(1, Math.sin(Math.PI * p) * 3 + 0.3), 0); }
    wireMat.emissiveIntensity = 0.55 * (ease(v, 4.8, 5.6) - ease(v, 8.8, 9.6)) + 0.2 * inOut(v, 2.1, 0.5, 4.5, 0.5);
  } };
}
export const SCENES = { 'q-hello-phone': make };
