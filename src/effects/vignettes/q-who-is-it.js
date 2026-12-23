// どなた "who (polite)" (w1189370): a dark hallway. A lady in a dressing gown comes with a candle; on the frosted glass
// of the front door stands a shadow, and it knocks. Loop 10 s: she comes 0-0.9 as a tall hat appears, three knocks
// 1.2-2.0, ear to the door 2.0-3.0, the shadow turns round and wide 3.3 (she draws back), three heads 4.3, antlers 5.2
// and the long hold with her ear at the door 5.5-7.7, hand on the handle, the door opens on a postman under a tower of
// parcels and a plant 8.0-9.3, shuts, she steps back 9.3-10. Friendly throughout.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { keys, ease, reachTo, handAt, blinks } from './q-how-much-coins-parts.js';
import { DOOR, hallway, door, porch, candle, belt, parcels } from './q-who-is-it-parts.js';

const LOOP = 10, KNOCKS = [1.25, 1.55, 1.85];
const dim = (obj, k, e) => obj.traverse((o) => { if (o.isMesh && o.material.emissive) { o.material.color.multiply(k); o.material.emissive.multiplyScalar(e); } });

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(hallway(u), 0, 0, 0);
  put(porch(u), 0.68, 0.55, -0.4);
  const front = door(u); put(front.g, DOOR.x0, 0, DOOR.z);
  const lady = toy(u, { age: 'adult', hair: 'bun', hairColor: 'auburn', outfit: 'sweater', top: 0x4a8a94, bottom: 0x4a8a94, trim: 0xe9d9b8, skirt: true, shoes: 0xc86a7a });
  group.add(lady.group); lady.group.getObjectByName('torso').add(belt(u)); dim(lady.group, new THREE.Color(1, 0.9, 0.82), 0.6);
  const light = candle(u); group.add(light.g);
  const post = toy(u, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'uniform', top: 0x3a5a9a, bottom: 0x2c3c68, cap: 0xc4352e, mustache: true });
  put(post.group, 0.755, 0, -0.33);
  const load = put(parcels(u), 0.875, 0.27, -0.17); load.scale.setScalar(1.18);
  const warm = put(glow(u, { color: 0xffa850, w: 0.55 }), 1.3, 0.55, 0.1);
  const flare = put(glow(u, { color: 0xffe090, w: 0.14, h: 0.18 }), 1.3, 0.55, 0.2);
  const spill = put(glow(u, { color: 0xffc070, w: 0.75, h: 0.16 }), 0.66, 0.02, 0.1);
  const cast = put(shadow(u, { w: 0.28, d: 0.1 }), 1.14, 0.016, 0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    lady.reset(); lady.idle(t, LOOP); post.reset(); post.idle(t + 2, LOOP);

    // the shadow on the glass: fades in, changes as its owner turns about
    const U = front.uni;
    U.dark.value = keys(v, [[0, 0], [0.25, 0], [1.0, 1], [8.1, 1], [8.3, 0]]);
    U.w0.value = keys(v, [[0, 1], [3.1, 1], [3.55, 0], [9.5, 0], [9.9, 1]]);
    U.w1.value = keys(v, [[0, 0], [3.1, 0], [3.55, 1], [4.2, 1], [4.55, 0]]);
    U.w3.value = keys(v, [[0, 0], [4.2, 0], [4.55, 1], [5.1, 1], [5.5, 0]]);
    U.w2.value = keys(v, [[0, 0], [5.1, 0], [5.5, 1], [9.4, 1], [9.7, 0]]);
    U.turn.value = bump(v, 3.1, 0.45) + bump(v, 4.2, 0.35) + bump(v, 5.1, 0.4) + 0.12 * bump(v, 6.5, 0.9);
    const knock = KNOCKS.reduce((m, a) => Math.max(m, bump(v, a - 0.1, 0.22)), 0);
    U.fist.value = inOut(v, 0.95, 0.25, 2.05, 0.3);
    U.knock.value = knock;

    // the door: shakes at the knocks, swings out to show who it is
    const open = keys(v, [[0, 0], [8.15, 0], [8.55, 1], [9.3, 1], [9.7, 0]]);
    front.g.rotation.y = 1.05 * open + 0.012 * knock;
    const out = open > 0.01; post.group.visible = out; load.visible = out;
    const aside = 0.3 * (1 - open);   // he stands clear of the swinging leaf
    post.group.position.copy(L(0.77 + aside, 0, -0.33)); load.position.copy(L(0.875 + aside, 0.27, -0.17));
    post.face('smile', 1); post.look(0.1, 0, -0.06); post.group.rotation.y = 0.15;
    if (out) { reachTo(post, 'L', L(0.93 + aside, 0.31, -0.18)); reachTo(post, 'R', L(0.78 + aside, 0.31, -0.18)); }

    // the lady: comes, listens, draws back, listens again, takes the handle
    const x = keys(v, [[0, 1.3], [0.1, 1.3], [1.0, 1.15], [3.45, 1.13], [3.9, 1.22], [4.45, 1.22], [4.95, 1.13], [8.05, 1.13], [8.5, 1.2], [9.3, 1.2], [9.9, 1.3]]);
    const ear = Math.max(keys(v, [[0, 0], [2.0, 0], [2.6, 1], [3.3, 1], [3.75, 0]]), keys(v, [[0, 0], [5.3, 0], [5.75, 1], [7.8, 1], [8.1, 0]]));
    const tilt = inOut(v, 4.5, 0.4, 5.1, 0.35);
    const walk = Math.max(inOut(v, 0.1, 0.15, 0.85, 0.2), inOut(v, 3.45, 0.1, 3.8, 0.15), inOut(v, 4.45, 0.1, 4.8, 0.15), inOut(v, 9.3, 0.15, 9.75, 0.15));
    lady.group.position.copy(L(x - 0.065 * ear, 0.01, 0.01));
    lady.group.rotation.y = keys(v, [[0, -0.55], [0.8, -0.55], [1.3, -0.45], [2.1, -0.45], [2.55, 0], [7.85, 0], [8.15, -0.5], [9.9, -0.55]]);
    lady.legs(x / 0.2, walk);
    lady.lean(0.02, -0.36 * ear + 0.14 * tilt);
    lady.look(-0.25 * (1 - ear) + 0.05 * ear, 0.02, 0.2 * ear - 0.28 * tilt);
    lady.face(ear > 0.5 || (v > 3.4 && v < 5.4) ? 'thinking' : 'neutral', 0.8);
    blinks(lady, v, [1.6, 3.9, 7.1, 9.1]);

    // the candle in the far hand; the near hand to the door by her ear, then on the handle
    const px = x - 0.065 * ear + 0.16 - 0.03 * ear;
    reachTo(lady, 'L', L(px, 0.45, 0.12));
    const h = handAt(lady, 'L');
    light.g.position.set(h.x, h.y + 0.01 * u, h.z + 0.03 * u);
    const knob = inOut(v, 7.95, 0.25, 8.65, 0.4);
    if (ear > 0.01) reachTo(lady, 'R', L(0.93, 0.5, -0.045), ease(ear));
    else if (knob > 0.01) reachTo(lady, 'R', L(0.9 - 0.12 * open, 0.46, -0.04), knob);
    const f = 1 + 0.12 * Math.sin(2 * Math.PI * v * 2.3) * Math.sin(2 * Math.PI * v * 0.7);
    light.flame.scale.set(1, f, 1); light.flame.rotation.z = 0.08 * Math.sin((2 * Math.PI * v * 13) / LOOP) + 0.25 * walk;
    const at = light.g.position;
    warm.position.set(at.x, at.y + 0.13 * u, at.z - 0.04 * u); flare.position.set(at.x, at.y + 0.13 * u, at.z + 0.03 * u);
    warm.set(0.34 * f, 0); flare.set(0.6 * f, 0); spill.set(0.3 + 0.2 * open, 0);
    cast.position.copy(L(x, 0.016, 0.02)); cast.set(0.5, 0);
  } };
}

export const SCENES = { 'q-who-is-it': make };
