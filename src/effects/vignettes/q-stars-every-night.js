// 毎晩 every night (w1524730): 毎晩、星を見ます. Seven hilltops in a string from front left to back right, on each the
// same hut, telescope and man in a long red scarf, over each that night's moon: thin sickle, fatter, half, ... full.
// All seven act as one: bent to the eyepiece, they turn the telescope (0.9-2.2 s), straighten (2.7), write in a small
// book (3.2-4.8), bend again (5-5.7). A shooting star crosses all seven skies (6-7.4) and all seven look up (6.3-8.4),
// then bend to the eyepiece once more. Stars wheel slowly. The whole row with its growing moons is there all along.
import * as THREE from 'three';
import { acts, inOut, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, tube } from './toy-people-kit.js';
import { glow } from './scene-kit.js';
import { STATIONS, COAT, PANTS, SHOE, HAIR, land, moons, copies, manShapes, scarf, scope, book } from './q-stars-every-night-parts.js';

const LOOP = 10, TALL = 0.33, RY = Math.PI / 2 - 0.45, BENT = 0.5, ELEV = 0.72;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const origin = L(0, 0, 0);
  for (const g of [land(u), moons(u)]) { g.position.copy(origin); group.add(g); }

  const man = toy(u * TALL, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'sweater', top: COAT, trim: COAT, bottom: PANTS, shoes: SHOE, mustache: HAIR });
  group.add(man.group);
  // his measures in units of u, so that the six copies are built like him
  const D = man.dims, d = { headR: D.headR / u, headY: D.headY / u, neck: D.neck / u, hip: D.hip / u, arm: D.armLength / u, hand: D.handR / u, sh: D.headR / u * 0.72 };
  const T = d.neck - d.hip, S = manShapes(d), N = 6;
  const wrap = still(u, scarf(d), 'scarf'); man.group.getObjectByName('torso').add(wrap);
  const legs = copies(u, S.legs, 'legs', N), body = copies(u, [...S.body, ...scarf(d)], 'bodies', N), head = copies(u, S.head, 'heads', N), arms = copies(u, S.arm, 'arms', N * 2);
  const tubes = copies(u, scope(), 'telescopes', 7, 0.4), books = copies(u, book(), 'books', 7, 0.45);
  group.add(legs, body, head, arms, tubes, books);

  // where the eye is when he is bent to it; the tripod stands under the middle of the tube
  const reach = T + d.headY, eye = new THREE.Vector3(0, d.hip + reach * Math.cos(BENT) - 0.012, reach * Math.sin(BENT) + d.headR * 0.95);
  const mid = [eye.y + 0.07 * Math.sin(ELEV), eye.z + 0.07 * Math.cos(ELEV)];
  const tripod = copies(u, [-1, 0, 1].map(i => [tube([[0, mid[0] - 0.012, mid[1]], [i * 0.032, 0, mid[1] + (i ? -0.02 : 0.035)]], 0.005), 0x8a6444]), 'tripods', 7, 0.35);
  group.add(tripod);

  const wheel = many([[G.sphere(0.0042 * u), 0xe8ecff]], 80, 1); wheel.userData.flies = true; group.add(wheel);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.009 * u, 0.0002 * u, 0.34 * u, 12, 8, true), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  { const p = tail.geometry.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const k = Math.pow(p.getY(i) / (0.34 * u) + 0.5, 1.8); col.push(k, k * 0.95, k * 0.82); } tail.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  tail.name = 'shooting-star'; tail.userData.flies = true; group.add(tail);
  const spark = glow(u, { color: 0xfff0c8, w: 0.11 }); spark.userData.flies = true; group.add(spark);

  const M = new THREE.Matrix4(), base = new THREE.Matrix4(), up = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), down = new THREE.Vector3(0, -1, 0), dir = new THREE.Vector3(), V = (x, y, z) => new THREE.Vector3(x, y, z);
  const at = (parent, x, y, z, rx = 0, ry = 0, quat) => M.multiplyMatrices(parent, new THREE.Matrix4().compose(P.set(x * u, y * u, z * u), quat ?? q.setFromEuler(e.set(rx, ry, 0, 'YXZ')), one));
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const turn = inOut(v, 0.9, 0.9, 4.9, 0.9), write = inOut(v, 2.7, 0.6, 4.9, 0.7), lookUp = inOut(v, 6.2, 0.6, 8.3, 0.8);
    const lean = BENT * (1 - write) * (1 - lookUp) - 0.1 * lookUp;
    const pitch = -0.38 * write + 0.6 * lookUp;                               // + = chin up
    const yaw = 0.3 * turn, elev = ELEV + 0.22 * turn;
    const scribble = write * inOut(v, 3.3, 0.3, 4.5, 0.3);

    // hands, in the torso's own frame (hips at 0): at the telescope, on the book, at his sides
    const shY = T - 0.012, sh = d.sh * 1.02;
    const bookAt = V(0.012, T * 0.45, d.arm * 0.72);
    const hands = [1, -1].map(side => {
      const focus = V(side * 0.012, shY - d.arm * 0.2, d.arm * 0.88), hang = V(side * (sh + 0.012), shY - d.arm * 0.95, 0.008);
      const h = side > 0 ? focus.lerp(bookAt, write) : focus;
      if (side < 0) h.lerp(V(-0.012 + 0.009 * Math.sin(v * 17) * scribble, T * 0.45 + 0.016, d.arm * 0.7 + 0.006 * Math.cos(v * 11) * scribble), write);
      return h.lerp(hang, lookUp);
    });

    STATIONS.forEach((st, i) => {
      base.compose(V(origin.x + st.x * u, origin.y + st.y * u, origin.z + st.z * u), q.setFromEuler(e.set(0, RY, 0, 'YXZ')), V(st.s, st.s, st.s));
      tripod.setMatrixAt(i, base);
      tubes.setMatrixAt(i, at(base, eye.x, eye.y + 0.008 * turn, eye.z, -elev, yaw));
      up.copy(at(base, 0, d.hip, 0, lean));
      // the book: in his left hand when he writes, else tucked at his hip
      const b = write, bp = V(sh + 0.01, T * 0.15, 0).lerp(V(bookAt.x, bookAt.y + 0.012, bookAt.z + 0.008), b);
      books.setMatrixAt(i, at(up, bp.x, bp.y, bp.z, lerp(1.4, -0.7, b)));
      if (!i) return;
      legs.setMatrixAt(i - 1, base);
      body.setMatrixAt(i - 1, up);
      head.setMatrixAt(i - 1, at(up, 0, T, 0, -pitch));
      hands.forEach((h, n) => {
        const side = n ? -1 : 1;
        dir.set(h.x - side * sh, h.y - shY, h.z).normalize();
        arms.setMatrixAt((i - 1) * 2 + n, at(up, side * sh, shY, 0, 0, 0, q.setFromUnitVectors(down, dir)));
      });
    });
    for (const m of [legs, body, head, arms, tubes, books, tripod]) m.instanceMatrix.needsUpdate = true;

    const first = STATIONS[0];
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(first.x, first.y, first.z)); man.group.rotation.y = RY;
    man.lean(lean, 0); man.look(0, pitch); man.face(lookUp > 0.5 ? 'smile' : 'neutral', 1); man.blink(Math.max(inOut(v, 2.3, 0.1, 2.4, 0.1), inOut(v, 9, 0.1, 9.1, 0.1)));
    const c = Math.cos(lean), s = Math.sin(lean);
    hands.forEach((h, n) => man.arm(n ? 'R' : 'L', [h.x * u, (d.hip + h.y * c - h.z * s) * u, (h.y * s + h.z * c) * u], 1));

    for (let i = 0; i < 80; i++) {
      const k = (v / LOOP + rand(i, 1)) % 1;
      const rad = 0.2 + 0.95 * Math.sqrt(rand(i, 2)), a = 0.5 + 2.3 * rand(i, 3) - 0.22 * k;
      const x = 0.8 + rad * Math.cos(a) * 0.95, y = 0.05 + rad * Math.sin(a) * 1.02;
      const p = L(x, y, -0.47);
      const clear = STATIONS.every(st => Math.hypot(x - st.x, y - st.y - 0.42 * st.s) > 0.1);
      wheel.set(i, p.x, p.y, p.z, clear && x > 0.2 && x < 1.5 ? Math.sin(Math.PI * k) * (0.6 + 0.6 * rand(i, 4)) + 0.001 : 0.001, 0);
    }
    wheel.commit();

    const fly = between(v, 5.9, 7.5), shine = Math.sin(Math.PI * fly), hx = lerp(1.42, 0.2, fly), hy = lerp(1.2, 0.64, fly);
    const slope = Math.atan2(1.2 - 0.64, 1.42 - 0.2);
    tail.visible = spark.visible = fly > 0 && fly < 1;
    tail.position.copy(L(hx + 0.17 * Math.cos(slope), hy + 0.17 * Math.sin(slope), 0.02)); tail.rotation.z = slope + Math.PI / 2;
    tail.scale.set(1, 0.2 + 0.8 * shine, 1); tail.material.opacity = Math.min(1, shine * 1.6);
    spark.position.copy(L(hx, hy, 0.025)); spark.set(0.9 * Math.min(1, shine * 2), 0);
  } };
}
export const SCENES = { 'q-stars-every-night': make };
