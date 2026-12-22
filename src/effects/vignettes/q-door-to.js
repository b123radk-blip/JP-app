// 戸 door (w1266970): a big wooden door stands beside the word, and a child plays with it: knock knock (the door rattles),
// turn the knob, the door swings wide on its hinges and warm light pours out, the child looks in, the door swings shut
// by itself with a bang and the child gives a little hop. Its face stays calm: the door is what this is about. Loop 8 s. 0.2-1.4 two knocks, 1.5-2.2 the hand goes to the
// knob, 2.2-3.2 swinging open, 3.2-4.7 peeking, 4.7-5.15 swinging shut, 5.15 bang, 5.2-6.8 a small hop, 6.8-8 rest.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { W, SILL, KNOB, frame, step, leaf, inside, spill } from './q-door-to-parts.js';

const LOOP = 8, X = 0.3, OPEN = 1.3;                     // the hinge's x (u); how far the door opens (radians)
const STAND = [1.01, 0, 0.17], BACK = [1.14, 0, 0.27];
const KNOCKS = [0.6, 1.05], BANG = 5.15;

function door(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const fixed = new THREE.Group(); fixed.name = 'doorway'; fixed.position.copy(L(X, 0, 0)); group.add(fixed);
  const glow = inside(u); glow.position.set(0, SILL * u, -0.035 * u);
  const hinge = new THREE.Group(); hinge.name = 'hinge'; hinge.position.set(0, SILL * u, 0);
  hinge.add(leaf(u));
  const light = spill(u);
  fixed.add(step(u), frame(u), glow, hinge, light);

  const kid = toy(u, { age: 'child', hair: 'bob', outfit: 'sweater', top: 0x2fa8d8, bottom: 0x34406e, shoes: 0xd8343a });
  group.add(kid.group);
  const dust = many([[G.sphere(0.05 * u, 0, 0, 0, 1, 0.85, 0.85), 0xf4e4d4]], 10, 0.5); dust.name = 'dust'; dust.userData.flies = true;
  const taps = many([[G.capsule(0.009 * u, 0.055 * u), 0xfff4c0]], 6, 0.9); taps.name = 'taps'; taps.userData.flies = true;
  group.add(dust, taps);

  const knob = new THREE.Vector3(), face = new THREE.Vector3(), aim = new THREE.Vector3();
  // a point of the leaf (along, up, out of the front face) at swing a -> the child's own frame
  function onLeaf(out, along, up, front, a) {
    out.copy(L(X + along * Math.cos(a) - front * Math.sin(a), SILL + up, along * Math.sin(a) + front * Math.cos(a)));
    kid.group.updateMatrix();
    return out.applyMatrix4(kid.group.matrix.clone().invert());
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [2.3, 0.95, 'back'], shut: [4.7, BANG - 4.7, 'in'] });
    let a = OPEN * T.open * (1 - T.shut);
    // it rattles under each knock, gives a click as the knob turns, and shudders after the bang
    for (const k of KNOCKS) a += 0.035 * wobble(v, k, 0.3, 7);
    a += 0.05 * bump(v, 2.14, 0.18) + 0.06 * Math.abs(wobble(v, BANG, 0.55, 4));
    a = Math.max(0, a);
    hinge.rotation.y = -a;
    const open = Math.min(1, a / OPEN);
    glow.visible = a > 0.05;
    light.visible = open > 0.02; light.material.opacity = 0.7 * open;
    const thud = wobble(v, BANG, 0.45, 8);
    fixed.scale.set(1 + 0.018 * thud, 1 - 0.022 * thud, 1);

    // the child
    const peek = inOut(v, 3.0, 0.45, 4.45, 0.35), back = inOut(v, 2.35, 0.55, 6.7, 0.8);
    const startle = bump(v, BANG, 0.5);
    kid.reset(); kid.idle(t, LOOP);
    const px = lerp(STAND[0], BACK[0], back) - 0.13 * peek, pz = lerp(STAND[2], BACK[2], back) + 0.05 * peek;
    kid.group.position.copy(L(px, 0, pz));
    const toDoor = 1 - Math.max(inOut(v, BANG, 0.35, 6.9, 0.6), 0);
    kid.group.rotation.y = lerp(0.05, -0.7, toDoor) + 0.25 * peek;
    kid.hop(0.04 * u * startle);
    kid.lean(0.05 * bump(v, 0.3, 1.2) + 0.3 * peek - 0.06 * startle, 0.1 * peek);
    kid.look(-0.05 - 0.15 * peek, -0.05 * peek, 0.2 * peek);
    kid.blink(bump(v, 1.7, 0.2) + bump(v, BANG, 0.3) + bump(v, 7.4, 0.2));
    kid.face('smile', 1);

    // right hand: two knocks on the wood, then the knob, which it lets go of as the door swings off
    const knock = inOut(v, 0.15, 0.35, 1.3, 0.3), grab = inOut(v, 1.5, 0.45, 2.45, 0.35);
    const pull = Math.max(...KNOCKS.map((k) => bump(v, k - 0.2, 0.34)));
    onLeaf(face, 0.52, 0.47, 0.06 + 0.09 * (1 - pull), a);
    onLeaf(knob, KNOB[0] + 0.01, KNOB[1], 0.11, Math.min(a, 0.45));
    if (knock > 0) kid.arm('R', face, knock);
    if (grab > 0) { aim.copy(face).lerp(knob, grab / Math.max(grab, knock)); kid.arm('R', aim, Math.max(grab, knock)); }
    // knock marks: three short strokes fanning out from the knuckles
    let n = 0;
    for (const k of KNOCKS) {
      const f = (v - k) / 0.32, on = f > 0 && f < 1;
      for (let i = 0; i < 3; i++, n++) {
        const d = 1.25 + i * 0.7, r = 0.085 + 0.06 * f;               // up and to the left of the hand
        const p = L(X + 0.52 + r * Math.cos(d), SILL + 0.49 + r * Math.sin(d), 0.12);
        taps.set(n, p.x, p.y, p.z, on ? Math.sin(Math.PI * f) * 1.5 : 0, d - Math.PI / 2);
      }
    }
    taps.commit();
    // dust puffs from the foot of the door at the bang
    const f = (v - BANG) / 0.7, on = f > 0 && f < 1;
    for (let i = 0; i < 10; i++) {
      const side = i < 5 ? -1 : 1, j = i % 5, s = 1 - (1 - Math.min(1, Math.max(0, f))) ** 2;
      const p = L(X + W / 2 + side * (W / 2 - 0.08 + s * (0.08 + 0.028 * j)), SILL + 0.03 + s * (j % 2 ? 0.07 : 0.015), 0.1 + 0.02 * j);
      dust.set(i, p.x, p.y, p.z, on ? Math.sin(Math.PI * f) * (1.3 - 0.15 * j) : 0);
    }
    dust.commit();
  } };
}
export const SCENES = { 'q-door-to': door };
