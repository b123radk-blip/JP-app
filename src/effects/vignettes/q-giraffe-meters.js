// メートル "metre" (w1132570): a giraffe on a dry savanna, chewing. A small man in khaki walks in with an armful of red
// and white metre rods (0 .. 0.9 s), stands one on another, climbing a stepladder for the third, fourth and fifth
// (1 .. 6 s): the top is level with her horns and a line of light joins them. She looks down, licks his hat off
// (6.3 .. 7.4 s) and straightens up; giraffe beside FIVE rods is held (7.9 .. 9.3 s). A soft fade starts it again (10 s).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, shadow, fader } from './scene-kit.js';
import { giraffe, rod, ladder, hat, ground, tufts, acacia } from './q-giraffe-meters-parts.js';

const LOOP = 10, M = 0.2, S = 0.6, RX = 0.64, GX = 1.11, TURN = 0.55;
const PLACE = [[1.0, 1.7], [1.8, 2.5], [3.0, 3.65], [4.1, 4.75], [5.25, 6.0]];
const CLIMB = [[2.55, 3.0, 0.17], [3.7, 4.1, 0.36], [4.8, 5.2, 0.54]];
const Y = new THREE.Vector3(0, 1, 0);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const land = ground(u); land.position.copy(L(0.8, 0, -0.04)); land.rotation.x = 0.17;
  const grass = tufts(u); grass.position.copy(L(0.8, 0, -0.04)); grass.rotation.x = 0.1;
  const tree = acacia(u); tree.position.copy(L(1.43, 0, -0.34)); tree.scale.setScalar(1.2);
  group.add(land, grass, tree);
  const g = giraffe(u); g.group.position.copy(L(GX, 0, -0.03)); group.add(g.group);
  const steps = ladder(u, [0.09, 0.17, 0.27, 0.36, 0.45, 0.54]); steps.position.copy(L(0.45, 0, -0.03)); group.add(steps);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'suit', top: 0xa8904e, bottom: 0x8d7840, shoes: 0x4a2c16, tie: 0x5a3a22, mustache: true });
  man.group.scale.setScalar(S); group.add(man.group);
  const rods = PLACE.map((_, i) => { const r = rod(u, M, i % 2 ? 0xfaf4ea : 0xd4261c); group.add(r); return r; });
  const worn = hat(u); worn.position.y = man.dims.headY + man.dims.headR * 0.55; worn.rotation.z = 0.06; man.head.add(worn);
  const loose = hat(u); loose.scale.setScalar(S); group.add(loose);
  const shades = [[RX, 0, 0.14], [0.45, 0, 0.24], [GX, -0.03, 0.42]].map(([x, z, w]) => { const s = shadow(u, { w, d: w * 0.4 }); s.position.copy(L(x, 0.006, z)); group.add(s); return s; });
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.0055 * u, 0.0055 * u, 1, 10).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff4b0 })); line.name = 'level-line'; group.add(line);
  const halo = glow(u, { color: 0xffe27a, w: 0.34, h: 0.09 }), tip = glow(u, { color: 0xfff0a0, w: 0.13, h: 0.13 }); group.add(halo, tip);
  const fadeMan = fader(man.group), fadeRods = rods.map((r) => { r.material = r.material.clone(); return fader(r); });
  const at = new THREE.Vector3(), hand = new THREE.Vector3(), slot = new THREE.Vector3(), aim = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const alpha = Math.min(EASE.smooth(between(v, 0, 0.35)), 1 - EASE.smooth(between(v, 9.4, 9.95)));
    // the man: walks in, climbs
    const walk = EASE.smooth(between(v, 0.1, 0.95));
    let h = 0, climbing = 0, prev = 0;
    for (const [a, b, top] of CLIMB) { h += (top - prev) * EASE.smooth(between(v, a, b)); climbing += bump(v, a, b - a); prev = top; }
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(lerp(0.3, 0.47, walk), h, 0.04));
    man.group.rotation.y = TURN;
    if (v < 0.95) man.legs(v * 2.2, inOut(v, 0.05, 0.2, 0.75, 0.2)); else if (climbing > 0) man.legs(h * 6, Math.min(1, climbing) * 0.6);
    man.lean(0.55 * inOut(v, 1.0, 0.35, 1.45, 0.3) + 0.15 * inOut(v, 1.8, 0.35, 2.25, 0.3), 0);
    const up = EASE.smooth(between(v, 6.1, 6.6));
    const licked = between(v, 6.95, 7.0);
    man.face(v > 7.15 ? 'thinking' : 'smile', 1); man.blink(Math.max(bump(v, 0.7, 0.2), bump(v, 7.05, 0.25), bump(v, 8.5, 0.2)));
    // the rods: an armful at his side, then one by one in his hand to the stack
    const toLocal = (p) => p.sub(man.group.position).applyAxisAngle(Y, -TURN).divideScalar(S);
    let busy = -1;
    rods.forEach((r, i) => {
      const [a, b] = PLACE[i], k = EASE.smooth(between(v, a, b - 0.1));
      slot.copy(man.group.position); slot.x += (-0.105 + i * 0.012) * u; slot.y += (0.2 + i * 0.008) * u; slot.z += (0.03 - i * 0.006) * u;
      aim.copy(L(RX, (i + 0.5) * M, 0));
      r.position.lerpVectors(slot, aim, k); r.position.y += 0.07 * u * Math.sin(Math.PI * k); r.position.z += 0.09 * u * Math.sin(Math.PI * k);
      r.rotation.z = (1 - k) * (0.2 - i * 0.07);
      fadeRods[i](alpha);
      if (v >= a - 0.12 && v < b + 0.15) { busy = i; }
    });
    // left arm hugs the bundle while it has rods; the right hand carries the one being placed
    const hug = 1 - EASE.smooth(between(v, 5.2, 5.5)) + EASE.smooth(between(v, 9.6, 10));
    hand.copy(man.group.position); hand.x -= 0.07 * u; hand.y += 0.19 * u; hand.z += 0.07 * u;
    man.arm('L', [0.15 * u, 0.33 * u, 0.12 * u], 0);
    man.arm('R', toLocal(hand), Math.min(1, hug));
    if (busy >= 0) {
      const [a, b] = PLACE[busy], k = inOut(v, a - 0.12, 0.12, b - 0.05, 0.2);
      hand.copy(rods[busy].position); hand.x -= 0.018 * u; hand.z += 0.012 * u;
      man.arm('L', toLocal(hand), k);
    }
    // where he looks: at the work, then up at her
    const work = EASE.smooth(between(v, 0.7, 1.1)) * (1 - EASE.smooth(between(v, 6.0, 6.4))), yaw = lerp(0.5 * up, 0.25, work), pitch = lerp(0.15 * up - 0.3 * inOut(v, 7.2, 0.4, 7.9, 0.4), lerp(-0.3, 0.08, EASE.smooth(between(v, 2.5, 3.0))), work);
    man.look(lerp(yaw, -0.1, EASE.smooth(between(v, 7.9, 8.4)) * (1 - between(v, 9.3, 9.7))), pitch);
    fadeMan(alpha);

    // the giraffe: chews, looks down at him, licks, straightens
    const bend = inOut(v, 6.4, 0.55, 7.2, 0.6), reach = inOut(v, 6.72, 0.28, 7.08, 0.45);
    g.neck.rotation.set(0.2 * bend, 0, 0.36 + 0.3 * bend + 0.02 * Math.sin(t * Math.PI * 2 / 5) * (1 - bend));
    g.head.rotation.set(0, 0.18 * bend, -g.neck.rotation.z - 0.78 * reach + 0.2 * inOut(v, 6.4, 0.3, 6.7, 0.3));
    const chew = 1 - bend;
    g.jaw.rotation.z = 0.2 * chew * Math.abs(Math.sin(v * Math.PI * 1.6)) + 0.18 * reach;
    g.tongue.scale.set(Math.max(0.01, reach + 0.15 * inOut(v, 6.95, 0.1, 7.1, 0.3)), 1, 1); g.tongue.visible = reach > 0.02; g.tongue.rotation.z = -0.45 * reach;
    // the hat: on his head, then knocked off and tumbling to the grass
    worn.visible = licked < 0.5;
    const fall = between(v, 6.98, 7.9), head = L(lerp(0.3, 0.47, walk), h + (man.dims.neck + man.dims.headY + man.dims.headR * 0.55) / u * S, 0.05);
    loose.visible = licked >= 0.5 && alpha > 0.5;
    const down = L(0.31, 0.03, 0.14);
    loose.position.set(lerp(head.x, down.x, EASE.smooth(fall)), lerp(head.y, down.y, EASE.in(fall)) + 0.13 * u * bump(fall, 0, 0.55), lerp(head.z, down.z, fall));
    loose.rotation.z = EASE.out(fall) * Math.PI * 2 + 0.15 * fall;
    shades[0].set(alpha * (v > 1.6 ? 1 : 0)); shades[1].set(1); shades[2].set(1);
    // the level line: from her horns to the top end of the fifth rod
    const k = Math.max(EASE.smooth(between(v, 6.0, 6.35)) * (1 - between(v, 6.4, 6.55)), EASE.smooth(between(v, 7.75, 8.1))) * (1 - between(v, 9.2, 9.45));
    const x0 = 0.85, x1 = lerp(x0, RX, Math.min(1, k * 1.001)), y = 5 * M + 0.004;
    line.visible = k > 0.01; line.position.copy(L((x0 + x1) / 2, y, 0.02)); line.scale.set(Math.max(1e-4, (x0 - x1) * u), 1, 1);
    halo.position.copy(L((x0 + RX) / 2, y, 0.01)); halo.set(0.55 * k); tip.position.copy(L(RX, y, 0.04)); tip.set(0.8 * k);
  } };
}
export const SCENES = { 'q-giraffe-meters': make };
