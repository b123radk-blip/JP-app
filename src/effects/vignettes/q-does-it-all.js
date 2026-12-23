// する to do (w1157170): in a small round room one man does everything at once, all to one steady beat (1 s): on one
// leg he stirs a pot (right hand), irons (left), rocks a cradle by a string from his foot, waters a plant with a can on
// his elbow and balances nodding plates on his head. A small light hops from job to job on each beat. 1.0-1.9 s the dog
// hops and passes him a brush, he takes it in his teeth and paints the wall until 6.8 (the held picture); then the dog
// takes the brush back and the fresh paint fades. Loop 8 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy, toyDog } from './toy-people.js';
import { still, tube } from './toy-people-kit.js';
import { glow, steam } from './scene-kit.js';
import { room, TILT, kettle, stove, spoon, board, iron, cradle, plant, can, plate, apron, brush, paint } from './q-does-it-all-parts.js';

const LOOP = 8, MX = 0.82, TAU = Math.PI * 2;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { if (x !== undefined) o.position.copy(L(x, y, z)); group.add(o); return o; };
  const fy = (z) => -z * Math.tan(TILT);                        // the floor's height at z
  const rm = add(room(u), 0, 0, 0);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0xe8c34a, bottom: 0x3a4660, mustache: true });
  add(man.group, MX, 0, 0);
  man.group.getObjectByName('torso').add(apron(u));
  const dog = toyDog(u); add(dog.group, 1.33, fy(0.12), 0.12); dog.group.rotation.y = -0.75; dog.group.scale.setScalar(0.85);
  add(stove(u), MX - 0.25, fy(0.17), 0.17);
  const sp = add(spoon(u));
  add(board(u), MX + 0.33, fy(0.09), 0.09);
  const ir = add(iron(u));
  const cr = add(cradle(u), MX + 0.23, fy(0.28), 0.28);
  add(plant(u), 0.34, fy(0.02), 0.02);
  const wc = add(can(u));
  const ket = add(kettle(u), 0.46, 0.611, -0.17);
  const hiss = steam(u, { w: 0.07, h: 0.17, n: 2 }); add(hiss.mesh ?? hiss, 0.56, 0.71, -0.16);
  const plates = [0, 1, 2, 3, 4].map((k) => { const p = plate(u, k); man.head.add(p); return p; });
  const br = brush(u); add(br.g);
  const strokes = paint(u); strokes.forEach((s) => rm.add(s));
  const string = still(u, [[G.cyl(0.004, 0.004, 1, 0.5, 0, 0, 0, 0, Math.PI / 2, 8), 0xf4ead4]], 'string'); add(string);
  const sling = still(u, [[tube([[0, 0, 0], [0.004, -0.5, 0], [0, -1, 0]], 0.004, 8), 0xf4ead4]], 'sling'); add(sling);
  const drops = many([[G.sphere(0.009 * u), 0x9adcff]], 7, 0.8); drops.userData.flies = true; group.add(drops);
  const light = glow(u, { color: 0xffe08a, w: 0.36 }); add(light.mesh ?? light);
  const lightObj = light.mesh ?? light;

  const X = new THREE.Vector3(1, 0, 0), dir = new THREE.Vector3();
  const stretch = (o, a, b) => { dir.subVectors(b, a); o.position.copy(a); o.scale.set(dir.length() / u, 1, 1); o.quaternion.setFromUnitVectors(X, dir.normalize()); };
  // the jobs the light visits, one a beat
  const JOBS = [[MX - 0.25, 0.3, 0.15], [MX + 0.3, 0.36, 0.08], [MX + 0.23, 0.08, 0.26], [0.36, 0.27, 0], [MX, 0.95, 0], [1.13, 0.74, -0.24], [0.46, 0.67, -0.18], [1.27, 0.24, 0.14]];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, b = TAU * v;            // one beat a second
    const take = between(v, 1.15, 1.85), give = between(v, 6.85, 7.55), has = EASEIO(take) - EASEIO(give);   // the brush: dog -> man -> dog
    const work = inOut(v, 1.8, 0.4, 6.5, 0.4);                                   // painting

    man.reset(); man.idle(t, LOOP);
    man.legs(0.07 * Math.sin(b), 1);                                             // on one leg, the lifted foot rocking
    man.lean(0.02, 0.025 * Math.sin(b));
    const glance = inOut(v, 5.0, 0.35, 5.9, 0.4);                                // the kettle whistles: he looks, goes on
    man.face('smile', 0.5); man.blink(Math.max(bump(v, 2.6, 0.18), bump(v, 6.3, 0.18)));
    man.look(-0.3 * glance, 0.02 + 0.05 * Math.sin(b * 2) + 0.05 * work * Math.sin(b), 0);
    const rh = [-0.25 + 0.032 * Math.cos(b), 0.405, 0.15 + 0.025 * Math.sin(b)];
    man.arm('R', rh.map((c) => c * u), 1);
    const ix = 0.25 + 0.06 * Math.sin(b);
    man.arm('L', [ix * u, 0.4 * u, 0.1 * u], 1);

    const R = man.handPos('R').add(man.group.position), Lh = man.handPos('L').add(man.group.position);
    sp.position.copy(R).z += 0.03 * u; sp.rotation.set(0.12 * Math.sin(b), 0, -0.16 * Math.cos(b));
    ir.position.set(Lh.x, L(0, 0.345, 0).y, L(0, 0, 0.1).z);
    cr.rotation.z = 0.13 * Math.sin(b);

    // the can hangs from his stirring elbow
    const elbow = L(MX - 0.19, 0.465 + 0.008 * Math.sin(b), 0.03);
    const tip = L(MX - 0.24, 0.43, 0.0);
    wc.position.copy(tip); wc.rotation.z = 0.28 + 0.14 * Math.sin(b);
    sling.position.copy(elbow); sling.scale.set(1, Math.max(0.01, (elbow.y - tip.y) / u), 1); sling.rotation.z = -Math.atan2(elbow.x - tip.x, elbow.y - tip.y);
    const c = Math.cos(wc.rotation.z), s = Math.sin(wc.rotation.z), sx = tip.x + (-0.155 * c + 0.038 * s) * u, sy = tip.y + (-0.155 * s - 0.038 * c) * u;
    for (let i = 0; i < 7; i++) {
      const k = (v * 1.5 + i / 7) % 1, to = L(0.36, 0.3, -0.01);
      drops.set(i, lerp(sx, to.x, k), lerp(sy, to.y, k * k), lerp(tip.z, to.z, k), Math.sin(Math.PI * Math.min(1, k * 1.1)) + 0.2);
    }
    drops.commit();

    // the string from the lifted foot to the cradle
    stretch(string, L(MX + 0.06, 0.07, 0.03 + 0.05 * Math.sin(b * 1)), L(MX + 0.14, fy(0.28) + 0.15, 0.27));

    // plates sway on his head, each a little behind the one below
    let px = 0;
    plates.forEach((p, k) => {
      px += 0.008 * Math.sin(b - k * 0.7) * (k ? 1 : 0.4);
      p.position.set(px * u, (0.272 + k * 0.03) * u, 0); p.rotation.z = -0.05 * (k + 1) * Math.sin(b - k * 0.7) * 0.5;
    });

    // dog and brush
    const hop = Math.max(bump(v, 1.05, 0.8), bump(v, 6.95, 0.8));
    dog.reset(); dog.idle(t, LOOP); dog.face('happy', 0.6); dog.look(0, 0.15 + 0.2 * hop); dog.wag(v * 3, 0.8); dog.hop(0.09 * u * hop); dog.blink(bump(v, 4, 0.18));
    const mouthDog = L(1.215, fy(0.12) + 0.21 + 0.09 * hop, 0.29), mouthMan = L(MX + 0.005, 0.642 + 0.006 * Math.sin(b), 0.125);
    const dogTip = L(1.37, fy(0.12) + 0.4 + 0.09 * hop, 0.32);
    const wipe = Math.sin(b), stroke = between(v, 1.9, 6.4) * 3;
    const manTip = L(1.11 + 0.035 * Math.min(2, stroke), 0.73 + 0.09 * wipe * work, -0.02);
    const grip = mouthDog.lerp(mouthMan, has), end = dogTip.lerp(manTip, has);
    grip.y += 0.07 * u * Math.sin(Math.PI * has);
    stretch(br.stick, grip, end); br.head.position.copy(end); br.head.quaternion.copy(br.stick.quaternion);

    const fade = 1 - between(v, 7.15, 7.9);
    strokes.forEach((m, k) => {
      const g = Math.max(0, Math.min(1, between(v, 1.9, 6.4) * 3 - k));
      m.visible = g * fade > 0.01; m.scale.set(1, Math.max(0.05, g), 1); m.material.transparent = true; m.material.opacity = fade;
    });

    ket.rotation.z = 0.05 * Math.sin(b * 6) * glance;
    hiss.set(0.25 + 0.75 * glance, (v / LOOP * 6) % 1);

    const n = Math.floor(v) % 8, k = v - Math.floor(v), m = EASEIO(Math.min(1, k / 0.25));
    const from = JOBS[(n + 7) % 8], to = JOBS[n];
    lightObj.position.copy(L(lerp(from[0], to[0], m), lerp(from[1], to[1], m) + 0.1 * Math.sin(Math.PI * m), lerp(from[2], to[2], m) + 0.04));
    light.set(0.7 + 0.3 * bump(k, 0.2, 0.5), 0);
  } };
}
const EASEIO = (k) => k * k * (3 - 2 * k);
export const SCENES = { 'q-does-it-all': make };
