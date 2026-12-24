// 見つかる to be found (w1604550): 眼鏡が見つかりました. An old professor, eyes screwed up, hunts for his glasses while they
// sit, big and gold, on his bald head. 0.2 he feels under the armchair cushion and pulls out a slipper; 1.6 lifts the lamp;
// 2.6 shakes a book; 3.6 kneels to look under the table where the dog sits; 4.7 stands and scratches his head, touches
// them, freezes; 5.5 turns to the mirror; 6.0..8.3 HOLD: finger on the glasses, they flash in the glass too; 8.3 slides them
// down on his nose, eyes large and clear, 9.0 straightens the bow tie; 9.5 pushes them up again and goes back. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, toyDog } from './toy-people.js';
import { glow, shadow, room } from './scene-kit.js';
import { waistcoat, goldGlasses, armchair, cushion, sideTable, lamp, bookcase, mirror, reflection, slipper, book } from './q-glasses-found-parts.js';

const LOOP = 10, Y = new THREE.Vector3(0, 1, 0);
// [time he leaves, time he arrives, x, z, turn]
const WALK = [[1.45, 1.95, 0.67, 0.04, 0.4], [2.6, 2.95, 0.68, 0.1, 0], [3.5, 3.95, 0.55, 0.07, 1.25], [4.65, 5.05, 0.7, 0.09, 0], [5.45, 6.05, 0.92, 0.08, 0.45], [8.85, 9.25, 0.9, 0.1, 0.05], [9.5, 9.98, 0.6, 0.04, -0.95]];
const HOME = [0.6, 0.04, -0.95];

function where(v) {
  let [x, z, rot] = HOME, phase = 0, walk = 0;
  for (const [a, b, X, Z, R] of WALK) {
    const k = EASE.smooth(between(v, a, b)), d = Math.hypot(X - x, Z - z);
    walk = Math.max(walk, bump(v, a, b - a) * Math.min(1, d * 6));
    phase += (d / 0.3) * k; x = lerp(x, X, k); z = lerp(z, Z, k); rot = lerp(rot, R, k);
  }
  return { x, z, rot, phase, walk };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const base = L(0.8, 0.012, 0), set = new THREE.Group(); set.name = 'study'; set.position.copy(base); set.rotation.x = 0.14; group.add(set);
  const P = (x, y, z) => L(x, y, z).sub(base);
  const add = (o, x, y, z, rot = 0, parent = set) => { o.position.copy(P(x, y, z)); o.rotation.y = rot; parent.add(o); return o; };
  add(room(u, { w: 1.2, h: 1.0, d: 0.6, wall: 0x56776a, floor: 0x9a6438, skirting: 0x6a4024 }), 0.86, 0, -0.08);
  add(bookcase(u), 0.67, 0, -0.3);
  add(armchair(u), 0.38, 0, -0.08, 0.5);
  const cush = add(cushion(u), 0.395, 0.165, -0.045, 0.5);
  add(sideTable(u), 0.86, 0, -0.12);
  const light = add(lamp(u), 0.945, 0.35, -0.09);
  const halo = glow(u, { color: 0xffc870, w: 0.55 }); add(halo, 0.945, 0.55, -0.2);
  const glass = add(mirror(u), 1.22, 0, -0.08, -0.55);
  const image = reflection(u); image.position.set(0, 0.54 * u, 0.004 * u); glass.add(image);
  const dog = toyDog(u * 0.56); add(dog.group, 0.86, 0, -0.1, -0.35);
  const slip = slipper(u); slip.scale.setScalar(1.3); set.add(slip);
  const bk = book(u); set.add(bk.group);

  const man = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', top: 0xf0ece0, trim: 0xf0ece0, bottom: 0x5a4438, shoes: 0x2e1c14, mustache: true });
  set.add(man.group); man.group.getObjectByName('torso').add(waistcoat(u));
  const specs = goldGlasses(u); man.head.add(specs.group);
  const spark = glow(u, { color: 0xfff2b0, w: 0.13, power: 2.6 }), star = glow(u, { color: 0xffffff, w: 0.2, h: 0.014, power: 1.2 });
  specs.group.add(spark, star); spark.position.set(0.058 * u, 0.02 * u, 0.03 * u); star.position.copy(spark.position);
  const shade = shadow(u, { w: 0.3, d: 0.18 }); set.add(shade);

  const R = man.dims.headR, seat = P(0.41, 0.19, -0.02), lampHome = light.position.clone(), bookHome = P(0.82, 0.375, -0.07);
  const local = (p) => p.clone().sub(man.group.position).applyAxisAngle(Y, -man.group.rotation.y);
  const world = (p) => p.clone().applyAxisAngle(Y, man.group.rotation.y).add(man.group.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const W = where(v);
    man.reset(); man.idle(t, LOOP); dog.reset(); dog.idle(t, LOOP);
    man.group.position.copy(P(W.x, 0, W.z)); man.group.rotation.y = W.rot; man.legs(W.phase, W.walk);
    shade.position.copy(P(W.x, 0.004, W.z)); shade.set(1);

    const cushionK = inOut(v, 0.15, 0.35, 1.2, 0.3), lampK = inOut(v, 1.95, 0.3, 2.45, 0.3), bookK = inOut(v, 2.7, 0.35, 3.45, 0.35);
    const kneel = inOut(v, 3.7, 0.4, 4.55, 0.4), found = EASE.smooth(between(v, 4.9, 5.3)), shown = inOut(v, 5.3, 0.3, 8.25, 0.25);
    const down = inOut(v, 8.35, 0.6, 9.45, 0.45), tie = inOut(v, 9.0, 0.2, 9.35, 0.2);
    man.lean(0.55 * inOut(v, 0.1, 0.4, 0.7, 0.35) + 0.15 * lampK + 0.95 * kneel + 0.14 * shown);
    man.hop(-0.11 * u * kneel);

    // looking: eyes screwed up until he sees them
    const seen = inOut(v, 5.9, 0.3, 9.55, 0.3), peer = 1 - Math.max(seen, inOut(v, 5.0, 0.15, 9.6, 0.3));
    man.face(v > 5.05 && v < 9.7 ? 'smile' : 'thinking', 1);
    man.blink(Math.max(0.55 * peer, bump(v, 5.75, 0.2), bump(v, 7.3, 0.2)));
    const sweep = Math.sin(v * Math.PI * 1.6) * peer * (1 - kneel);
    man.look(0.22 * sweep + 0.05 * seen * (1 - down) + 0.1 * kneel + 0.45 * lampK, -0.35 * cushionK - 0.3 * bookK + 0.15 * kneel - 0.12 * shown, 0.09 * found * (1 - between(v, 5.3, 6)));

    // the glasses: up on his head, or down on his nose
    const e = lerp(0.82, 0, down), rad = lerp(1.1, 1.04, down) * R;
    specs.group.position.set(0, man.dims.headY + Math.sin(e) * rad - 0.002 * u * down, Math.cos(e) * rad + 0.004 * u);
    specs.group.rotation.x = -e * 0.55;
    specs.group.scale.setScalar(1.04 + 0.12 * shown);
    specs.eyes.visible = down > 0.5; specs.eyes.scale.set(1, Math.max(0.05, between(down, 0.5, 1)), 1);
    const flash = Math.max(bump(v, 0.7, 0.8), bump(v, 2.3, 0.8), bump(v, 3.9, 0.8), bump(v, 5.05, 0.6), shown * (0.75 + 0.25 * Math.sin(v * 4.5)), bump(v, 8.9, 0.6));
    spark.set(0.3 + 0.7 * flash); star.set(flash); star.rotation.z = 0.5;

    // the slipper comes out from under the cushion
    const lift = inOut(v, 0.55, 0.4, 1.15, 0.35);
    cush.position.copy(P(0.395, 0.165, -0.045)); cush.position.y += 0.035 * u * cushionK; cush.rotation.z = 0.25 * cushionK;
    slip.visible = cushionK > 0.05;
    man.arm('R', local(seat), cushionK * (1 - lift));
    if (lift > 0) man.arm('R', local(seat).lerp(new THREE.Vector3(-0.17 * u, 0.45 * u, 0.15 * u), lift), cushionK);
    slip.position.copy(seat);
    if (lift > 0) slip.position.lerp(world(man.handPos('R').add(new THREE.Vector3(0, 0.02 * u, 0.04 * u))), lift);
    slip.rotation.set(-0.5 * lift, 0.4, 0.3 * lift);

    // the lamp, lifted to look beneath
    light.position.copy(lampHome); light.position.y += 0.14 * u * lampK; light.position.x -= 0.01 * u * lampK; light.rotation.z = 0.22 * lampK;
    halo.position.copy(light.position); halo.position.y += 0.19 * u; halo.position.z -= 0.06 * u; halo.set(0.55);
    if (lampK > 0) man.arm('L', local(light.position.clone().add(new THREE.Vector3(-0.02 * u, 0.07 * u, 0.01 * u))), inOut(v, 1.75, 0.25, 2.65, 0.3));

    // the book, shaken
    const shake = Math.sin(v * 19) * inOut(v, 3.0, 0.15, 3.3, 0.15);
    const mine = world(new THREE.Vector3(0, (0.4 + 0.025 * shake) * u, 0.21 * u));
    bk.group.position.copy(bookHome).lerp(mine, bookK);
    bk.group.rotation.set(lerp(-Math.PI / 2, 0.15, bookK), W.rot * bookK, 0.12 * shake);
    bk.left.rotation.y = lerp(0, 0.3, bookK); bk.right.rotation.y = lerp(0, -0.3, bookK);
    bk.group.position.y -= 0.012 * u * (1 - bookK);
    if (bookK > 0) for (const [side, s] of [['R', -1], ['L', 1]]) man.arm(side, local(bk.group.position).add(new THREE.Vector3(s * 0.095 * u, -0.02 * u, -0.01 * u)), inOut(v, 2.6, 0.2, 3.5, 0.3));

    // under the table: hands on his knees and the floor, the dog looks back
    if (kneel > 0) { man.arm('L', [0.09 * u, 0.1 * u, 0.2 * u], kneel); man.arm('R', [-0.09 * u, 0.16 * u, 0.16 * u], kneel); }
    dog.sit(1); dog.face(kneel > 0.5 ? 'surprised' : 'neutral', 1); dog.wag(v * 2, inOut(v, 5.8, 0.3, 8.6, 0.5));
    dog.blink(bump(v, 1.2, 0.25));

    // scratching, then the fingers meet gold
    const reachUp = inOut(v, 4.75, 0.35, 8.95, 0.35);
    if (reachUp > 0) {
      man.group.updateMatrixWorld(true);
      const hold = new THREE.Vector3(-0.13 * u, specs.group.position.y - 0.005 * u, specs.group.position.z - 0.015 * u)
        .applyEuler(man.head.rotation).add(man.head.position).applyEuler(man.head.parent.rotation).add(man.head.parent.position);
      hold.y += 0.012 * u * Math.sin(v * 22) * inOut(v, 4.95, 0.1, 5.1, 0.1);
      man.arm('R', hold, reachUp);
    }
    if (tie > 0 || v > 9) { const k = inOut(v, 8.95, 0.25, 9.4, 0.2), jog = 0.008 * u * Math.sin(v * 16) * tie;
      if (k > 0) { man.arm('R', [-0.04 * u + jog, 0.47 * u, 0.15 * u], k); man.arm('L', [0.04 * u + jog, 0.47 * u, 0.15 * u], k); } }

    image.visible = seen > 0.02; image.scale.setScalar(Math.max(0.01, seen));
  } };
}
export const SCENES = { 'q-glasses-found': make };
