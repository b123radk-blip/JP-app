// 会話 conversation (w1198880): a conversation is a game of catch. On a river bank at the golden hour two old friends throw
// speech bubbles to each other with leather gloves, turn and turn about. Hers, white, pops out of her mouth and goes high
// (0-1.8); he listens at his ear and laughs (1.8-2.4); his, yellow, comes back (2.4-3.8); hers again, quick, spinning and
// low, so that he only just gets it (4.3-5.5), both laugh; his yellow one rises and hangs between them while she leans to
// wait and his arm stays out (6.8-9.0), then drops into her glove and into her ear (9.0-10). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow } from './scene-kit.js';
import { scenery, bubble, glove, hat, buttons } from './q-talk-catch-parts.js';

const LOOP = 10, TILT = 0.15, V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
// said at, thrown at, caught at, gone at; who says it (0 her, 1 him), how high the arc, spin
const TALK = [
  { pop: 0.0, out: 0.85, in: 1.8, gone: 2.4, who: 0, high: 0.3, spin: 0 },
  { pop: 2.4, out: 2.95, in: 3.8, gone: 4.4, who: 1, high: 0.3, spin: 0 },
  { pop: 4.3, out: 4.8, in: 5.5, gone: 6.2, who: 0, high: 0.12, spin: 2, low: true },
  { pop: 6.2, out: 6.8, in: 9.1, gone: 9.65, who: 1, high: 0.34, spin: 0, hang: true },
];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0.045, 0)); set.rotation.x = TILT; group.add(set);
  const P = (x, y, z) => V(x * u, y * u, z * u);
  set.add(scenery(u));
  const river = set.getObjectByName('river');
  const sun = glow(u, { color: 0xffc468, w: 0.9, h: 0.55 }); sun.position.copy(P(0.82, 0.24, -0.47)); set.add(sun);

  const people = [
    { toy: toy(u, { age: 'adult', hair: 'short', hairColor: 'grey', outfit: 'suit', top: 0x2a62b8, bottom: 0x4a4450, tie: 0xf4efe0, skirt: true, shoes: 0x5a3020 }), x: 0.34, turn: 1.0, glove: 'R', throw: 'L', fwd: 1 },
    { toy: toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'grey', outfit: 'suit', top: 0x8a5a34, tie: 0x8a5a34, bottom: 0x5a5648, mustache: true, shoes: 0x3a2618 }), x: 1.3, turn: -1.0, glove: 'L', throw: 'R', fwd: -1 },
  ];
  people.forEach((p, i) => {
    set.add(p.toy.group);
    p.mitt = glove(u, i ? -1 : 1); set.add(p.mitt);
    const s = shadow(u, { w: 0.24, d: 0.17 }); s.set(0.55, 0); s.position.copy(P(p.x, 0.004, 0.06)); set.add(s);
  });
  const him = people[1].toy, d = him.dims;
  const cap = hat(u, d.headR / u); cap.position.set(0, d.headY + d.headR * 0.62, -0.006 * u); cap.rotation.x = -0.12; him.head.add(cap);
  people[1].toy.group.getObjectByName('torso').add(buttons(u, 0x3a2418, [0.04, 0.085, 0.13], 0.087));

  const balls = [bubble(u, 0xfdfcf6, -1), bubble(u, 0xffc93a, 1)], lights = balls.map((b) => { const g = glow(u, { color: b === balls[0] ? 0xfff4d8 : 0xffd050, w: 0.36, h: 0.3 }); set.add(b, g); return g; });
  // plan points (x, y, z) for each: the mouth, where the arm lets go, where the glove waits, the ear
  const at = (p, f, y, z) => [p.x + p.fwd * f, y, z];
  const spots = people.map((p) => ({ mouth: at(p, 0.16, 0.65, 0.11), back: at(p, -0.09, 0.5, 0.17), out: at(p, 0.24, 0.64, 0.12), wait: at(p, 0.19, 0.6, 0.15), rest: at(p, 0.11, 0.4, 0.14), ear: at(p, -0.14, 0.66, 0.11) }));
  spots[1].low = [1.1, 0.3, 0.2];
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  const local = (p, q) => P(...q).sub(p.toy.group.position).applyAxisAngle(UP, -p.turn);
  const q2 = new THREE.Quaternion();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    sun.set(0.75, 0);
    river.material.uniforms.k.value = v / LOOP;
    const low = inOut(v, 4.95, 0.45, 5.75, 0.45), hang = inOut(v, 6.9, 0.6, 8.6, 0.45);
    const laughHim = inOut(v, 2.0, 0.2, 2.3, 0.2) + inOut(v, 5.65, 0.2, 6.05, 0.25), laughHer = inOut(v, 5.7, 0.2, 6.1, 0.25) + inOut(v, 9.3, 0.15, 9.5, 0.2);
    people.forEach((p, i) => {
      const T = p.toy, S = spots[i];
      T.reset(); T.idle(t, LOOP);
      T.group.position.copy(P(p.x, 0, 0.06)); T.group.rotation.y = p.turn;
      let mitt = S.rest.slice(), hand = at(p, 0.1, 0.38, 0.0), lean = 0.04, listen = 0, speak = 0, watch = 0;
      for (const b of TALK) {
        if (b.who === i) {                                    // saying and throwing
          speak += bump(v, b.pop, 0.5);
          const up = inOut(v, b.pop + 0.05, 0.3, b.out + (b.hang ? 2.3 : 0.25), 0.4);
          const hold = EASE.smooth(between(v, b.pop + 0.2, b.out - 0.22)), fling = EASE.smooth(between(v, b.out - 0.2, b.out + 0.06));
          if (up > 0) hand = mix(hand, mix(mix(S.mouth, S.back, hold), S.out, fling), up);
          lean += inOut(v, b.out - 0.4, 0.25, b.out - 0.15, 0.1) * -0.1 + inOut(v, b.out - 0.15, 0.2, b.out + (b.hang ? 2.2 : 0.2), 0.4) * 0.13;
        } else {                                              // catching, then listening at the ear
          const ready = inOut(v, b.out - 0.15, 0.4, b.gone - 0.1, 0.35), ear = EASE.smooth(between(v, b.in + 0.05, b.in + 0.32));
          if (ready > 0) mitt = mix(mitt, mix(b.low ? S.low : S.wait, S.ear, ear), ready);
          listen += inOut(v, b.in + 0.1, 0.25, b.gone - 0.12, 0.25);
          watch += inOut(v, b.out, 0.3, b.in, 0.3);
        }
      }
      if (i === 1) { lean += low * 0.42; T.hop(-0.07 * u * low); } else lean += hang * 0.26;
      T.lean(lean, 0);
      const laugh = Math.min(1, i ? laughHim : laughHer);
      if (laugh > 0.01) T.face('happy', laugh); else if (speak > 0.3) T.face('surprised', 0.55 * Math.min(1, speak)); else T.face('smile', 1);
      T.blink(bump(v, 1.3 + i * 0.7, 0.18) + bump(v, 8.0 + i * 0.4, 0.18));
      T.look(0.1 * p.fwd, watch * 0.16 + hang * (i ? 0.1 : 0.2) - low * (i ? 0.3 : 0), -p.fwd * listen * 0.2);
      T.arm(p.glove, local(p, mitt), 1);
      T.arm(p.throw, local(p, hand), 1);
      // the glove sits on the hand and faces the other one, a little towards us
      p.mitt.position.copy(T.handPos(p.glove)).applyAxisAngle(UP, p.turn).add(T.group.position);
      p.mitt.position.x += p.fwd * 0.012 * u; p.mitt.position.z += 0.03 * u; p.mitt.position.y += 0.012 * u;
      p.mitt.rotation.set(0, p.fwd * 0.5 + p.fwd * listen * 0.5, -p.fwd * (0.25 + low * 0.9));
    });
    balls.forEach((b) => { b.visible = false; });
    lights.forEach((l) => l.set(0, 0));
    for (const b of TALK) {
      if (v < b.pop || v >= b.gone) continue;
      const i = b.who, S = spots[i], C = spots[1 - i], ball = balls[i];
      const out = [S.out[0] + people[i].fwd * 0.05, S.out[1] + 0.04, S.out[2]];
      const to = b.low ? [C.low[0] + people[1 - i].fwd * 0.04, C.low[1] + 0.05, C.low[2]] : [C.wait[0] + people[1 - i].fwd * 0.03, C.wait[1] + 0.07, C.wait[2]];
      let pos, size = 1, turn = 0;
      if (v < b.out) {                                        // out of the mouth and into the hand
        const born = EASE.out(between(v, b.pop, b.pop + 0.35)), go = EASE.smooth(between(v, b.pop + 0.2, b.pop + 0.5));
        const hold = EASE.smooth(between(v, b.pop + 0.2, b.out - 0.22)), fling = EASE.smooth(between(v, b.out - 0.2, b.out));
        const inHand = mix(S.back, S.out, fling), mouth = [S.mouth[0] + people[i].fwd * 0.04, S.mouth[1], S.mouth[2] + 0.05];
        pos = mix(mouth, [inHand[0] + people[i].fwd * 0.05 * (hold * fling), inHand[1] + 0.06 - 0.02 * fling, inHand[2] + 0.02], go);
        size = 0.15 + born * lerp(0.6, 0.85, fling);
      } else if (v < b.in) {                                  // the flight
        let k = between(v, b.out, b.in);
        if (b.hang) k = v < 7.55 ? 0.47 * EASE.out(between(v, b.out, 7.55)) : v < 8.6 ? 0.47 + 0.07 * between(v, 7.55, 8.6) : lerp(0.54, 1, between(v, 8.6, b.in) ** 1.4);
        pos = mix(out, to, k); pos[1] += b.high * 4 * k * (1 - k);
        if (b.hang) pos[1] += 0.008 * Math.sin((v - 7.5) * 4) * between(v, 7.4, 7.8) * (1 - between(v, 8.3, 8.6));
        size = lerp(0.85, 1.05, Math.sin(Math.PI * k));
        turn = b.spin ? Math.sin(k * Math.PI * 2) * 0.35 : 0;
        if (b.spin) ball.rotation.y = k * Math.PI * 2 * b.spin; else ball.rotation.y = 0;
      } else {                                                // in the glove, at the ear, then heard
        const ear = EASE.smooth(between(v, b.in + 0.05, b.in + 0.32)), heard = EASE.smooth(between(v, b.gone - 0.32, b.gone - 0.02));
        const held = mix([to[0], to[1] - 0.015, to[2]], [C.ear[0] - people[1 - i].fwd * 0.01, C.ear[1] + 0.04, C.ear[2] + 0.04], ear);
        pos = mix(held, C.ear, heard); pos[1] += 0.15 * Math.sin(Math.PI * ear); size = lerp(lerp(0.85, 0.72, ear), 0.03, heard); ball.rotation.y = 0;
      }
      ball.visible = true; ball.position.copy(P(...pos)); ball.scale.setScalar(size); ball.rotation.z = turn;
      lights[i].position.copy(P(pos[0], pos[1], pos[2] - 0.09)); lights[i].scale.setScalar(size); lights[i].set(0.55 * Math.min(1, size * 2), 0);
    }
  } };
}
export const SCENES = { 'q-talk-catch': make };
