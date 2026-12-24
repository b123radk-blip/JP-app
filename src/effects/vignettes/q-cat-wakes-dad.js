// 起こす to wake (w1223660): a bedroom at dawn; a fat white cat wakes the sleeping father. 10 s: 0-1.2 it jumps up on the
// foot of the bed; 1.2-2.8 walks up along him, the quilt giving under it; 2.8-3.8 sits on his chest and looks; 3.8-4.9 a
// paw on his nose, he wrinkles it and sleeps on; 5.0-6.2 lifts his eyelid, the eye looks and closes; 6.3-7.3 pushes the tin
// bowl off the bedside table, looking elsewhere; 7.35 his eyes fly open; 7.5-9.35 paw on his nose again, purring, nodding
// at the bowl (held); 9.35-10 soft fade back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, fader } from './scene-kit.js';
import { bed, quilt, topAt, sleeper, cat, poseCat, bowl, nightTable, bedroom } from './q-cat-wakes-dad-parts.js';

const LOOP = 10, TILT = 0.17, PIV = [0.75, 0.3, 0], CS = 1.14, TABLE = 0.34;
const V = (x, y, z) => new THREE.Vector3(x, y, z), Y = V(0, 1, 0);
const HEAD = V(1.13, 0.48, 0.05), BOWL = V(0.79, TABLE, 0.34);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const tilt = new THREE.Group(); tilt.position.copy(L(...PIV)); tilt.rotation.x = TILT; group.add(tilt);
  const world = new THREE.Group(); world.position.set(-PIV[0] * u, -PIV[1] * u, -PIV[2] * u); tilt.add(world);   // children use plan points x u
  const at = (o, p) => { o.position.copy(p).multiplyScalar(u); world.add(o); return o; };
  const room = bedroom(u); world.add(room);
  world.add(bed(u));
  const q = quilt(u); world.add(q);
  const dad = sleeper(u); at(dad.head, HEAD); dad.head.rotation.set(-0.32, -0.12, -0.72);
  const kit = cat(u); world.add(kit.group); kit.group.scale.setScalar(CS);
  const tb = nightTable(u, TABLE); at(tb, V(0.8, 0, 0.34));
  const tin = bowl(u); world.add(tin); tin.scale.setScalar(1.3);
  const sun = glow(u, { color: 0xff9a48, w: 0.5, h: 0.5 }); at(sun, V(0.62, 0.68, -0.34));
  const dawnHead = glow(u, { color: 0x88a4ff, w: 0.55, h: 0.5 }); at(dawnHead, V(1.14, 0.5, -0.16));
  const fadeCat = fader(kit.group), fadeBowl = fader(tin);

  // a point on the face (head radii) -> plan point
  const onFace = (x, y, z) => V(x, y, z).multiplyScalar(dad.R).applyEuler(dad.head.rotation).add(dad.head.position.clone().divideScalar(u));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { jump: [0.55, 0.65, 'linear'], walk: [1.3, 1.45, 'linear'], sit: [2.75, 0.45], fall: [7.0, 0.42, 'linear'], wake: [7.33, 0.14], out: [9.35, 0.3], back: [9.66, 0.34], shut: [9.3, 0.5] });
    const reset = v > 9.66, show = reset ? T.back : 1 - T.out;
    // --- where the cat is ---
    const floor = V(0.34, 0, 0.36), foot = V(0.42, topAt(0.42) - 0.012, 0.07), seat = V(0.835, topAt(0.835) - 0.025, 0.045);
    const pos = floor.clone(); let yaw = 0.75, sit = 1, walk = 0, step = 0;
    if (!reset) {
      const crouch = inOut(v, 0.2, 0.3, 0.5, 0.15);
      sit = 1 - between(v, 0.25, 0.55);
      if (T.jump > 0) {
        pos.lerp(foot, EASE.smooth(T.jump)); pos.y += Math.sin(T.jump * Math.PI) * 0.17;
        yaw = lerp(0.75, Math.PI / 2, T.jump);
      } else pos.y -= 0.02 * crouch;
      if (T.walk > 0) {
        walk = inOut(v, 1.3, 0.15, 2.6, 0.15); step = T.walk * 2;
        pos.copy(foot).lerp(seat, T.walk); pos.y = topAt(pos.x) - lerp(0.012, 0.025, T.walk);
      }
      if (T.sit > 0) sit = T.sit;
    }
    kit.group.position.copy(pos).multiplyScalar(u); kit.group.rotation.y = yaw;
    const local = (p) => p.clone().sub(pos).applyAxisAngle(Y, -yaw).divideScalar(CS);
    // --- the paws ---
    const nose = onFace(-0.34, -0.42, 1.08), lid = onFace(-0.45, 0.34, 1.12);
    const onNose = inOut(v, 3.8, 0.4, 4.85, 0.3), onLid = inOut(v, 5.0, 0.35, 6.0, 0.3), again = reset ? 0 : timeline(v, { a: [7.55, 0.45] }).a * (1 - T.out * 0);
    const push = inOut(v, 6.3, 0.35, 7.2, 0.35), shove = between(v, 6.65, 7.05);
    const pawNose = Math.max(onNose, onLid, again);
    const target = nose.clone(); if (onLid > onNose && again === 0) target.copy(lid);
    target.y += 0.012 * Math.sin(v * 22) * bump(v, 4.25, 0.5);
    const tap = V(BOWL.x - 0.13 + 0.14 * shove, TABLE + 0.045, BOWL.z - 0.02);
    // the cat's left paw (+x of the cat) is the one away from the viewer when it faces +x
    const reach = [push > 0 ? null : pawNose > 0 ? { at: local(target), k: pawNose } : null, push > 0 ? { at: local(tap), k: push } : pawNose > 0 ? null : null];
    const purr = again * (0.5 + 0.5 * Math.sin(v * 24));
    poseCat(kit, u, { sit, step, walk, reach, lean: Math.max(pawNose, push * 0.4), breathe: purr * 0.8 + 0.3 * Math.sin(t * Math.PI * 2 * 4 / LOOP) });
    // head: looks at him, away while pushing, then nods at the bowl
    const away = inOut(v, 6.3, 0.4, 7.15, 0.3), nod = bump(v, 8.0, 0.55) + bump(v, 8.65, 0.55);
    const look = T.sit * (reset ? 0 : 1);
    kit.head.rotation.set(lerp(0, 0.22, look) - 0.3 * away + 0.4 * nod, lerp(-0.55, -0.5, look) - 0.9 * away - 0.55 * nod, lerp(0, 0.06, look) + 0.05 * purr * 0.3);
    kit.tail.rotation.set(0, 0.35 * Math.sin(t * Math.PI * 2 * 3 / LOOP) + 0.3 * wobble(v, 7.4, 1.2, 2), 0);
    const slow = bump(v, 3.3, 0.8), lidK = Math.max(slow, 0.35 * look * (1 - away), again * 0.45, bump(v, 0.15, 0.2));
    kit.eyes.forEach(({ lid: l }) => { l.position.y = lerp(0.028, 0.001, lidK) * u; l.scale.y = lerp(0.25, 2.1, lidK); l.visible = lidK > 0.04; });
    const small = 1 - 0.2 * Math.max(onNose, again); kit.legs[0].paw.scale.setScalar(small);
    fadeCat(show);
    // --- the quilt gives under paws and weight, and breathes ---
    const onBed = !reset && v > 1.1 ? show : 0, dent = q.userData.dent;
    const thud = bump(v, 1.18, 0.35);
    [0, 1].forEach((i) => {
      const p = kit.legs[i].paw.position.clone().divideScalar(u).multiplyScalar(CS).applyAxisAngle(Y, yaw).add(pos);
      const planted = kit.legs[i].paw.position.y / u < 0.04 ? 1 : 0.2;
      dent[i].set(p.x, p.z, onBed * planted * (0.02 + 0.015 * thud));
    });
    dent[2].set(pos.x - 0.03, pos.z, onBed * (0.02 + 0.035 * thud + 0.012 * sit));
    const breath = Math.sin(t * Math.PI * 2 * 3 / LOOP);
    q.scale.y = 1 + 0.018 * breath; kit.group.position.y += onBed * 0.006 * breath * u;
    // --- the father: asleep, a wrinkled nose, one lifted eye, then wide awake ---
    const awake = T.wake * (1 - T.shut), wr = bump(v, 4.2, 0.75);
    if (awake > 0.02) dad.face.face('awake', Math.min(1, awake * (1 + 0.25 * bump(v, 7.4, 0.5)))); else dad.face.face('asleep', 1);
    dad.face.blink(0); dad.face.gaze(awake * lerp(-0.7, 0.2, between(v, 8.2, 8.5)), awake * 0.2);
    dad.nose.scale.set(1 + 0.25 * wr, 1 - 0.3 * wr, 1); dad.nose.position.y = (-0.17 * dad.R + 0.01 * wr * Math.abs(Math.sin(v * 25))) * u;
    dad.stache.rotation.z = 0.22 * wr * Math.sin(v * 25); dad.stache.position.y = (-0.29 * dad.R + 0.008 * wr) * u;
    dad.head.rotation.x = -0.32 + 0.014 * breath - 0.06 * bump(v, 7.33, 0.4);
    const open = inOut(v, 5.35, 0.22, 5.98, 0.18);
    dad.eye.visible = open > 0.03 && awake < 0.02;
    dad.eye.position.set(-0.35 * 1.0, -0.02, 0.975).multiplyScalar(dad.R * u); dad.eye.rotation.y = -0.33; dad.eye.scale.set(1, Math.max(0.05, open), 1);
    dad.pupil.position.set(-0.012 * inOut(v, 5.6, 0.12, 5.9, 0.1) * u, 0.004 * u, 0);
    // --- the bowl ---
    const fell = reset ? 0 : T.fall, slide = reset ? 0 : EASE.smooth(shove);
    const bounce = reset ? 0 : bump(v, 7.42, 0.25) * 0.035;
    tin.position.set(BOWL.x + 0.085 * slide + 0.1 * fell, BOWL.y * (1 - fell * fell) + 0.05 * fell + bounce, BOWL.z + 0.06 * fell).multiplyScalar(u);
    tin.rotation.set(0.75 * fell, 0, -(Math.PI * 2 + 0.3) * fell - 0.18 * bump(v, 6.95, 0.15) + 0.35 * wobble(v, 7.42, 0.8, 4));
    fadeBowl(reset ? T.back : 1 - T.out);
    sun.set(0.55 + 0.1 * between(v, 0, 9) * (1 - T.out), 0); dawnHead.set(0.3 + 0.2 * awake, 0);
  } };
}
export const SCENES = { 'q-cat-wakes-dad': make };
