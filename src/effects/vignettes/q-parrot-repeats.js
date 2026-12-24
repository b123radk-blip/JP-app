// 発音 pronunciation (w1477170): a study. A teacher shapes her lips round and out comes a sound one can see, a gold ribbon
// of three even waves (0.3-1.3). Her parrot answers with a crumpled orange zigzag (1.8-2.6). She shakes her head and says
// it again, slowly, drawing the wave with her finger (3.2-4.4). The parrot checks its tongue in the mirror (4.5) and tries:
// one wave is bent (5.3). Once more (6.3): smooth and gold, it floats up and fits hers wave on wave. Held 7.4-9.5, the
// parrot bows, the ribbons fade. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ball, ring, tube } from './toy-people-kit.js';
import { shadow } from './scene-kit.js';
import { study, chair, perch, parrot, mirror, ribbon } from './q-parrot-repeats-parts.js';
const LOOP = 10, TX = 0.36, PX = 1.1;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(study(u), 0, 0, 0);
  add(chair(u), TX - 0.01, 0, -0.005).rotation.y = 1.05;
  add(perch(u), PX, 0, 0);
  const glass = add(mirror(u), 0.92, 0.315, -0.08); glass.rotation.y = 0.5; glass.scale.setScalar(1.1);
  for (const [x, w] of [[TX, 0.3], [PX, 0.26]]) add(shadow(u, { w, d: 0.16 }), x, 0.008, 0);
  const teacher = toy(u, { age: 'elder', hair: 'bun', hairColor: 'grey', glasses: true, outfit: 'sweater', top: 0xb8506a, trim: 0xb8506a, bottom: 0x3a3550, skirt: true, shoes: 0x4a2c20 });
  add(teacher.group, TX, 0, 0);
  // the cardigan: open over a pale blouse, with buttons
  teacher.group.children[0].add(still(u, [[tube([[-0.03, 0.215, 0.072], [-0.018, 0.14, 0.09], [-0.014, 0.04, 0.085]], 0.011), 0x8c3450], [tube([[0.03, 0.215, 0.072], [0.018, 0.14, 0.09], [0.014, 0.04, 0.085]], 0.011), 0x8c3450],
    [ball(0.03, 0, 0.185, 0.066, 0.75, 1.3, 0.5), 0xf6eee0], [ball(0.008, -0.016, 0.11, 0.098), 0xe8c060], [ball(0.008, -0.015, 0.072, 0.095), 0xe8c060]], 'cardigan'));
  // her lips: round when she speaks
  const R = teacher.dims.headR / u, lips = new THREE.Group(); lips.name = 'lips'; teacher.head.add(lips);
  lips.position.set(0, teacher.dims.headY - 0.4 * R * u, 0.985 * R * u);
  lips.add(still(u, [[ball(0.018, 0, 0, -0.002, 1, 1, 0.3), 0x40121c], [ring(0.02, 0.0068).rotateX(Math.PI / 2), 0xd8404e]], 'lips-ring'));
  const bird = parrot(u); add(bird.group, PX, 0.378, 0);
  const hers = ribbon(u, 0xffc414, 0xa86a00), its = ribbon(u, 0xff7a18, 0x8c2c00);
  for (const r of [hers, its]) { r.mesh.position.copy(L(0, 0, 0.12)); group.add(r.mesh); r.U.A.value = 0.56; r.U.B.value = 0.885; }
  const gold = [new THREE.Color(0xffc414), new THREE.Color(0xa86a00)], orange = [new THREE.Color(0xff7a18), new THREE.Color(0x8c2c00)];
  // where the mouth and the beak are, in plan units
  const plan = (obj, p) => { group.updateMatrixWorld(true); const w = obj.localToWorld(p.clone()); group.worldToLocal(w); return [(w.x - L(0, 0, 0).x) / u, (w.y - L(0, 0, 0).y) / u]; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // --- the teacher
    const say1 = inOut(v, 0.2, 0.3, 1.35, 0.25), say2 = inOut(v, 3.2, 0.3, 4.4, 0.25), say = Math.max(say1, say2);
    teacher.reset(); teacher.idle(t, LOOP); teacher.group.rotation.y = 1.05; teacher.sit(1, 0.165 * u);
    teacher.lean(0.1 * say2 + 0.05 * say1 + 0.06 * inOut(v, 7.3, 0.5, 9.2, 0.5));
    const shake = inOut(v, 2.6, 0.2, 3.05, 0.2) * Math.sin((v - 2.6) * Math.PI * 2 * 1.8), nod = bump(v, 7.7, 0.5) + bump(v, 8.2, 0.5);
    teacher.face(v > 7.4 ? 'smile' : v > 5.2 && v < 6.3 ? 'thinking' : 'neutral', 1); teacher.blink(Math.max(bump(v, 1.8, 0.18), bump(v, 6.0, 0.18), bump(v, 8.3, 0.4)));
    teacher.look(-0.22 + 0.38 * shake, 0.03 - 0.16 * nod, 0.1 * inOut(v, 5.4, 0.3, 6.1, 0.3));
    // pointing at her lips, then drawing the wave in the air
    const point = inOut(v, 0.2, 0.4, 1.35, 0.4);
    if (point > 0) teacher.arm('R', [-0.06 * u, 0.44 * u, 0.17 * u], point);
    const draw = between(v, 3.35, 4.35), drawing = inOut(v, 3.05, 0.35, 4.4, 0.4);
    if (drawing > 0) teacher.arm('R', [-0.17 * u, (0.44 + 0.045 * Math.sin(draw * Math.PI * 6)) * u, (0.15 + 0.09 * draw) * u], drawing);
    lips.visible = say > 0.05; const o = say * (1 + 0.12 * Math.sin(v * Math.PI * 2 * 2)); lips.scale.set(0.5 + 0.55 * o, 0.35 + 0.8 * o, 1);
    // --- the parrot
    const try1 = inOut(v, 1.75, 0.25, 2.55, 0.2), try2 = inOut(v, 5.2, 0.25, 5.85, 0.2), try3 = inOut(v, 6.25, 0.25, 7.05, 0.25);
    const speak = Math.max(try1, try2, try3), look = inOut(v, 4.35, 0.4, 5.0, 0.3), bow = inOut(v, 8.5, 0.45, 9.15, 0.45);
    bird.group.rotation.y = -1.22;
    bird.body.rotation.x = 0.4 * bow + 0.55 * look - 0.06 * try3;
    bird.head.rotation.set(0.3 * bow + 0.5 * look - 0.1 * speak, -0.28 * look + 0.2 * inOut(v, 7.3, 0.4, 8.4, 0.4), 0.42 * inOut(v, 0.45, 0.35, 1.6, 0.3) + 0.38 * inOut(v, 3.3, 0.35, 4.3, 0.3) - 0.1 * shake, 'YXZ');
    bird.jaw.rotation.x = 0.55 * speak * (0.8 + 0.2 * Math.sin(v * Math.PI * 2 * 3)) + 0.55 * look;
    bird.tongue.position.z = (0.028 + 0.028 * look) * u;
    const ruffle = inOut(v, 7.5, 0.2, 8.1, 0.3) * Math.sin(v * Math.PI * 2 * 3);
    bird.wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.04 + 0.28 * inOut(v, 7.5, 0.3, 8.1, 0.4) + 0.08 * ruffle + 0.25 * bow); });
    // --- the sounds
    const mouth = plan(teacher.head, lips.position), beak = plan(bird.head, new THREE.Vector3(0, 0.012 * u, 0.105 * u));
    const end = 1 - between(v, 9.45, 9.95), H = hers.U, P = its.U;
    H.S.value.set(mouth[0] + 0.012, mouth[1]); H.Y.value = 0.73; H.lead.value = 1 - EASE.smooth(between(v, 7.0, 7.5));
    const again = between(v, 3.0, 3.3);
    H.grow.value = v < 3.3 ? between(v, 0.45, 1.35) : 0.04 + 0.96 * between(v, 3.35, 4.4);
    H.al.value = v < 3.3 ? 1 - again : end; hers.mesh.visible = H.grow.value > 0.01 && H.al.value > 0.01;
    const n = v < 4 ? 1 : v < 6.1 ? 2 : 3, rise = EASE.smooth(between(v, 7.0, 7.5));
    P.dir.value = -1; P.S.value.set(beak[0] - 0.005, beak[1]); P.kind.value = n === 1 ? 1 : n === 2 ? 2 : 0;
    P.Y.value = lerp(n === 1 ? 0.55 : 0.53, 0.64, n === 3 ? rise : 0); P.lead.value = n === 3 ? 1 - rise : 1;
    P.grow.value = n === 1 ? between(v, 1.85, 2.6) : n === 2 ? between(v, 5.3, 5.85) : between(v, 6.35, 7.0);
    P.al.value = n === 1 ? 1 - between(v, 2.85, 3.3) : n === 2 ? 1 - between(v, 6.0, 6.1) : end;
    its.mesh.visible = P.grow.value > 0.01 && P.al.value > 0.01;
    const g = n === 1 ? 0 : n === 2 ? 0.6 : 1; P.c.value.copy(orange[0]).lerp(gold[0], g); P.e.value.copy(orange[1]).lerp(gold[1], g);
    const shine = v > 7.55 && v < 9.4 ? -0.3 + 1.6 * (((v - 7.55) / 0.95) % 1) : -1; H.shine.value = P.shine.value = shine;
  } };
}
export const SCENES = { 'q-parrot-repeats': make };
