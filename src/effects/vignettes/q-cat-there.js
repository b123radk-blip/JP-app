// そこ there (w1006670), そこに猫がいます: a man in his armchair looks for the cat on the wrong side while it washes its paw
// right beside him; a woman across the room points at the spot by his chair, twice. Loop 9 s: 0.3-1.3 he bends over his
// left armrest, 1.2-2.5 she points, 2.9 points again, 3.9-5 he turns round, the cat looks up; 5-8 the hold (point, lit
// spot, cat at his side); 8-9 all back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { makeRoom, armchair, woman, man, finger, pointAt, local, makeCat, floorY } from './q-cat-there-parts.js';

const LOOP = 9;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = makeRoom(u, L, group, { wall: 0xc08a66, rug: 0x35566a, moon: [1.08, 0.86, 0.12], rugAt: [0.8, 0.04, 0.78, 0.44] });
  const C = [0.73, 0.12];                                              // the spot: the cat, beside his chair
  const chair = armchair(u, 0x86362c); room.tilted(chair, 1.1, -0.05);
  chair.rotation.y = -0.28;
  const her = woman(u), him = man(u), f = finger(u); group.add(her.group, him.group, f);
  const cat = makeCat(u); cat.group.scale.setScalar(1.2); group.add(cat.group);
  const spot = glow(u, { color: 0xffd488, w: 0.56, power: 1.2 }); spot.rotation.x = -Math.PI / 2 + 0.19; room.at(spot, C[0], floorY(C[1]) + 0.014, C[1]);
  const halo = glow(u, { color: 0xffc070, w: 0.44, h: 0.5, power: 2 }); room.at(halo, C[0], floorY(C[1]) + 0.14, C[1] - 0.09);
  const under = shadow(u, { w: 0.22, d: 0.2 }); under.rotation.x = 0.19; room.at(under, C[0], floorY(C[1]) + 0.012, C[1]);
  const tip = L(C[0], floorY(C[1]) + 0.12, C[1]);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { wrong: [0.3, 0.9], turn: [3.9, 1], home: [8.1, 0.8], p1: [1.1, 0.6], down: [2.4, 0.4], p2: [2.85, 0.45] });
    const point = T.p1 - 0.45 * T.down + 0.45 * T.p2 - T.home;
    her.reset(); her.idle(t, LOOP); her.group.position.copy(L(0.35, floorY(0.13), 0.13)); her.group.rotation.y = 0.85;
    her.face('smile', 0.5); her.blink(bump(v, 3.4, 0.2) + bump(v, 7, 0.2)); her.look(-0.12, -0.28 * point);
    her.lean(0.07 * point, 0);
    const sh = L(0.4, 0.55, 0.2), dir = tip.clone().sub(sh); dir.y *= 0.35; dir.normalize();
    const palm = sh.clone().addScaledVector(dir, 0.3 * u);
    her.arm('R', local(u, her, palm), point);
    pointAt(u, her, 'R', f, tip, point);
    her.arm('L', [0.1 * u, 0.36 * u, 0.04 * u], 0.5 * point);
    const w = T.wrong - T.turn, r = T.turn - T.home, search = inOut(v, 1.7, 0.5, 2.6, 0.5);
    him.reset(); him.idle(t, LOOP); him.group.position.copy(L(1.1, floorY(-0.05), -0.05)); him.group.rotation.y = -0.28;
    him.sit(1, 0.2 * u);
    him.lean(0.24 * w + 0.3 * r, 0.44 * w - 0.3 * r);
    him.look(0.75 * w - 0.62 * r - 0.25 * search * w, -0.5 * w - 0.55 * r + 0.3 * search, -0.1 * w);
    him.face(r > 0.6 ? 'smile' : 'thinking', r > 0.6 ? 0.7 : 0.6 * w); him.blink(bump(v, 1.9, 0.2) + bump(v, 6.3, 0.2));
    him.arm('L', [0.28 * u, 0.27 * u, 0.1 * u], w);
    // the cat washes until he turns, then looks up at him
    const wash = 1 - inOut(v, 3.9, 0.6, 8.1, 0.8), up = 1 - wash, lick = Math.sin(v * Math.PI * 2 * 2);
    cat.group.position.copy(L(C[0], floorY(C[1]), C[1])); cat.group.rotation.y = 0.25;
    cat.pose({ sit: 1, wash, lick: lick * wash, yaw: 0.55 * up, pitch: 0.5 * up, roll: -0.12 * up, blink: bump(v, 6.6, 0.45) + bump(v, 5.2, 0.2), sway: 0.02 * Math.sin((v / LOOP) * Math.PI * 8) });
    const lit = 0.35 + 0.65 * Math.max(0, point, r);
    spot.set(lit); halo.set(0.55 * lit); under.set(1);
    if (room.halo) room.halo.set(0.4);
  } };
}
export const SCENES = { 'q-cat-there': make };
