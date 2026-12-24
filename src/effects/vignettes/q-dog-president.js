// 社長 company president (w1322920): "our company president is a dog", played straight. A corner office in evening light:
// two employees step in and bow (0-1.8), the great chair slowly turns round (1.4-2.9) and there sits a bulldog in a
// pin-stripe jacket. He looks at them, then at the chart (2.9-4.1), inks a paw and stamps the paper (4.1-5.4), they bow
// deeper and it holds (5.6-8.5); they withdraw backwards and the chair turns back to the skyline (8.5-9.8). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow } from './scene-kit.js';
import { office, desk, inkAndPaper, chair, dogTorso, dogHead, paw, sleeve, folder, chart, DESK, CHAIR } from './q-dog-president-parts.js';

const LOOP = 10, TILT = 0.17, V = (x, y, z) => new THREE.Vector3(x, y, z);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0.05, 0)); set.rotation.x = TILT; group.add(set);
  const P = (x, y, z) => V(x * u, y * u, z * u);
  set.add(office(u), desk(u));
  const papers = inkAndPaper(u); set.add(papers.group);

  const seat = new THREE.Group(); seat.name = 'swivel'; seat.position.copy(P(CHAIR.x, 0, CHAIR.z)); set.add(seat);
  seat.add(chair(u));
  const dog = new THREE.Group(); dog.name = 'dog'; dog.position.copy(P(0, 0.26, 0.01)); dog.scale.setScalar(1.14); seat.add(dog);
  dog.add(dogTorso(u));
  const head = dogHead(u); head.group.rotation.order = 'YXZ'; dog.add(head.group);
  const arms = [-1, 1].map((s) => { const p = paw(u), a = sleeve(u); dog.add(p, a); return { s, p, a }; });

  const staff = [
    { toy: toy(u * 0.8, { age: 'adult', hair: 'bun', hairColor: 'black', outfit: 'suit', top: 0x33333f, bottom: 0x2a2a34, skirt: true, glasses: true, tie: 0xf2f0ea }), from: [0.17, 0.34], to: [0.23, 0.24], turn: 1.3, held: folder(u * 0.8), hand: 'R', inward: 1 },
    { toy: toy(u * 0.8, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x2c2c38, bottom: 0x26262f, tie: 0x3a62a8 }), from: [1.4, 0.32], to: [1.35, 0.24], turn: -1.3, held: chart(u), hand: 'L', inward: -1 },
  ];
  for (const q of staff) { q.toy.group.add(q.held); set.add(q.toy.group); const s = shadow(u, { w: 0.22, d: 0.16 }); s.set(0.5, 0); s.position.copy(P(q.to[0], 0.004, q.to[1])); set.add(s); }

  const lampGlow = glow(u, { color: 0xffcf80, w: 0.34, h: 0.3 }); lampGlow.position.copy(P(DESK.x - 0.33, DESK.top + 0.11, 0.05)); set.add(lampGlow);
  const halo = glow(u, { color: 0xffd8a0, w: 0.6, h: 0.6 }); halo.position.copy(P(CHAIR.x, 0.66, -0.34)); set.add(halo);

  const UP = V(0, 1, 0), tmp = V(0, 0, 0);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    lampGlow.set(0.55, 0); halo.set(0.4, 0);
    // the chair turns to them and, at the end, back to the skyline
    const turn = EASE.smooth(between(v, 1.4, 2.9)) - EASE.smooth(between(v, 8.7, 9.8));
    seat.rotation.y = Math.PI * (1 - turn);
    // head: to the woman, to the man, then long at the chart, to the paper, back to the room
    const lookW = inOut(v, 2.7, 0.3, 3.1, 0.3), lookC = inOut(v, 3.3, 0.35, 4.0, 0.3), lookP = inOut(v, 4.1, 0.3, 5.3, 0.4), nod = bump(v, 6.0, 0.8);
    head.group.position.set(0, (0.3 + 0.003 * Math.sin(t * Math.PI * 2 * 4 / LOOP)) * u, 0.02 * u);
    head.group.rotation.set(lookP * 0.3 - lookC * 0.02 + nod * 0.14 - 0.03, -lookW * 0.45 + lookC * 0.55 - lookP * 0.2, 0);
    const lid = Math.max(bump(v, 3.0, 0.22), bump(v, 6.7, 0.3), bump(v, 7.9, 0.24));
    for (const l of head.lids) l.rotation.x = lerp(-0.42, 1.55, lid);
    // paws rest on the desk; the right one (viewer's left) inks and stamps
    const onDesk = EASE.smooth(between(v, 2.6, 3.2)) - EASE.smooth(between(v, 8.3, 8.7));
    for (const q of arms) {
      const p = q.p.position.set(q.s * 0.075 * u, lerp(0.02, 0.05, onDesk) * u, lerp(0.075, 0.147, onDesk) * u);
      if (q.s < 0) {
        const go = inOut(v, 3.95, 0.45, 5.35, 0.45), over = EASE.smooth(between(v, 4.6, 5.0));
        const tx = lerp(-0.2, -0.065, over), press = bump(v, 4.3, 0.34) + inOut(v, 4.95, 0.14, 5.2, 0.16);
        const ty = lerp(0.15, lerp(0.085, 0.1, over), Math.min(1, press)), tz = lerp(0.205, 0.265, over);
        p.lerp(tmp.set(tx * u / 1.14, ty * u / 1.14, tz * u / 1.14), go);
        q.p.rotation.x = 0.35 * go * over;
      }
      const from = V(q.s * 0.095 * u, 0.158 * u, 0.02 * u), d = V(p.x, p.y, p.z - 0.028 * u).sub(from), len = d.length();
      q.a.position.copy(from); q.a.scale.set(1, len / u, 1); q.a.quaternion.setFromUnitVectors(UP, d.normalize());
    }
    papers.print.visible = v > 5.03 && v < 9.85;
    const ink = between(v, 9.4, 9.85); papers.print.scale.setScalar(1 - 0.999 * ink);
    // the two: a step in, a deep bow, up (holding breath), a deeper bow, and away backwards
    const come = EASE.smooth(between(v, 0.0, 0.9)) - EASE.smooth(between(v, 8.6, 9.7));
    const walk = inOut(v, 0.0, 0.2, 0.7, 0.2) + inOut(v, 8.6, 0.2, 9.5, 0.2);
    const first = inOut(v, 0.9, 0.55, 2.3, 0.6), deep = inOut(v, 5.3, 0.7, 8.1, 0.55);
    staff.forEach((q, i) => {
      const T = q.toy, lag = i * 0.06;
      T.reset(); T.idle(t, LOOP);
      T.group.position.copy(P(lerp(q.from[0], q.to[0], come), 0, lerp(q.from[1], q.to[1], come)));
      T.group.rotation.y = q.turn;
      T.legs(come * 0.9 + lag, walk);
      const show = i === 1 ? inOut(v, 3.0, 0.4, 4.4, 0.5) : 0, bow = first * 0.55 + deep * 0.74;
      T.lean(bow, 0); T.face('neutral', 1); T.blink(bump(v, 2.5 + i * 0.3, 0.2));
      T.look(0, -bow * 0.25 + 0.06 * (1 - bow), 0);
      if (q.hand === 'R') {                                              // the folder, against the chest
        T.arm('R', [-0.02 * u, lerp(0.41, 0.3, bow) * u, lerp(0.15, 0.24, bow) * u], 1);
        T.arm('L', [0.05 * u, lerp(0.37, 0.26, bow) * u, lerp(0.14, 0.23, bow) * u], 1);
        q.held.position.copy(T.handPos('R')); q.held.position.x += 0.035 * u; q.held.position.z += 0.028 * u; q.held.position.y += 0.025 * u;
        q.held.rotation.y = -q.turn * 0.6;
      } else {                                                           // the chart, turned so that all can read it
        T.arm('L', [0.09 * u, lerp(0.37 + show * 0.1, 0.27, bow) * u, lerp(0.17 + show * 0.03, 0.25, bow) * u], 1);
        q.held.position.copy(T.handPos('L')); q.held.position.y += 0.06 * u; q.held.position.z += 0.035 * u;
        q.held.rotation.y = -q.turn * 0.85;
      }
    });
  } };
}
export const SCENES = { 'q-dog-president': make };
