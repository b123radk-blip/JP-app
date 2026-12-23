// そば close by (w1403830), 猫は私のそばにいます: the woman crosses the room with the cat pressed to her leg, step for
// step; she sits on a low stool and it sits leaning against her, its tail round her ankle. Far off across the empty
// carpet the man in his armchair pats his knee; the cat looks over once and leans closer to her. Loop 10 s: 0-2.8 the
// walk, 2.8-3.8 both sit, 4.4-6.6 he calls, 5.2-6.3 the cat looks at him, 6.3-7.8 closer still; 7.8 up, 8.4-10 back.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, mat, solid, rbox } from './scene-kit.js';
import { G } from '../pieces/shape-kit.js';
import { makeRoom, armchair, woman, man, local, makeCat, floorY, mix3 } from './q-cat-there-parts.js';

const LOOP = 10, A0 = [0.9, -0.1], B = [0.45, 0.0], SAT = -0.62;
const stool = (u) => {
  const g = new THREE.Group(); g.name = 'stool';
  g.add(solid(u, mat.cloth(u, 0xd8a640), 'stool-seat', G.cyl(0.095, 0.1, 0.045, 0, 0.172, 0, 0, 0, 0, 40), G.torus(0.092, 0.012, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.192, 0)));
  g.add(solid(u, mat.wood(u, 0x5a321c, { along: 'y' }), 'stool-legs', ...[0, 1, 2].map((i) => G.cyl(0.017, 0.013, 0.165, 0, 0, 0, 0, 0, 0).rotateX(-0.2).translate(0, 0.075, 0.07).rotateY(i * 2.094 + 1.05))));
  return g;
};
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = makeRoom(u, L, group, { wall: 0xd4b27c, floor: 0x9a6434, rug: 0xa8432f, drapes: 0xb8742c, roof: 0x4a2a34, lit: 0xffe0a0, win: [0.56, 1.3, 0.44, 1.06], moon: [1.12, 0.84, 0.095], rugAt: [0.82, 0.03, 0.98, 0.5] });
  const onFloor = (o, x, z) => { o.position.copy(L(x, floorY(z), z)); group.add(o); return o; };
  onFloor(stool(u), B[0] - 0.02, B[1] - 0.012);
  const chair = armchair(u, 0x3f6a50); chair.scale.setScalar(0.9); onFloor(chair, 1.31, -0.17); chair.rotation.y = -0.7;
  const her = woman(u), him = man(u); him.group.scale.setScalar(0.9); group.add(her.group, him.group);
  const cat = makeCat(u, { rim: 0xffd090, rimK: 0.9 }); cat.group.scale.setScalar(1.25); cat.group.rotation.order = 'YXZ'; group.add(cat.group);
  const spot = glow(u, { color: 0xffd880, w: 0.66, power: 1.5 }); spot.rotation.x = -Math.PI / 2 + 0.19; group.add(spot);
  const under = shadow(u, { w: 0.42, d: 0.24 }); under.rotation.x = 0.19; group.add(under);
  const his = shadow(u, { w: 0.44, d: 0.26 }); his.rotation.x = 0.19; onFloor(his, 1.3, -0.14); his.position.y += 0.014 * u;
  const way = Math.atan2(B[0] - A0[0], B[1] - A0[1]), turn = (a, b, k) => lerp(a, b, k);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { go: [0.2, 2.8, EASE.inOut], round: [2.8, 0.55], sit: [3.25, 0.75], rise: [7.8, 0.6], about: [8.2, 0.45], back: [8.4, 1.45, EASE.inOut], face: [9.65, 0.35] });
    const k = T.go - T.back, x = lerp(A0[0], B[0], k), z = lerp(A0[1], B[1], k), sit = T.sit - T.rise;
    // she faces the way she goes; at A she turns from the way back to the way in, over the loop's seam
    const home = way + Math.PI, first = turn(home, way + Math.PI * 2, 0.5 + 0.5 * between(v, 0, 0.45)) - Math.PI * 2;
    const rot = v < 0.45 ? first : v < 7.8 ? turn(way, SAT, T.round) : v < 9.65 ? turn(SAT, home, T.about) : turn(home, way + Math.PI * 2, 0.5 * between(v, 9.65, 10));
    const walk = Math.max(inOut(v, 0.15, 0.4, 2.6, 0.45), inOut(v, 8.35, 0.3, 9.6, 0.3)), far = Math.hypot(B[0] - A0[0], B[1] - A0[1]), gone = (T.go + T.back) * far;
    her.reset(); her.idle(t, LOOP); her.group.position.copy(L(x, floorY(z), z)); her.group.rotation.y = rot;
    her.legs(gone / 0.3, walk); her.sit(sit, 0.195 * u);
    her.face('smile', 0.6); her.blink(bump(v, 1.6, 0.2) + bump(v, 7.1, 0.25));
    const atCat = inOut(v, 3.9, 0.6, 7.6, 0.4), call = inOut(v, 4.6, 0.4, 6.4, 0.5);
    her.look(0.65 * atCat + 0.1, -0.38 * atCat, 0.1 * atCat);
    her.arm('L', [0.11 * u, 0.27 * u, 0.1 * u], sit * 0.8);
    // the cat: always on the near side of her leg, flank against it
    const side = [0, 0.14], seat = [Math.cos(SAT) * 0.135 + Math.sin(SAT) * 0.07, -Math.sin(SAT) * 0.135 + Math.cos(SAT) * 0.07];
    const off = side.map((a, i) => lerp(a, seat[i], T.round - between(v, 8.2, 8.7))), cx = x + off[0], cz = z + off[1];
    const look = inOut(v, 5.2, 0.35, 6.1, 0.4), close = inOut(v, 6.3, 0.6, 7.6, 0.4), up = inOut(v, 3.9, 0.5, 5.1, 0.4) + close;
    cat.group.position.copy(L(cx, floorY(cz), cz)); cat.group.rotation.set(0, rot, (0.15 + 0.13 * close) * sit);
    const sw = Math.sin((v / LOOP) * Math.PI * 12), a = [-0.09, 0.08];
    cat.pose({ walk, phase: gone / 0.15, sit, yaw: 1.85 * look - 0.75 * up, pitch: 0.12 * look + 0.45 * up, roll: 0.25 * close, blink: bump(v, 4.3, 0.25) + close * 0.9, sway: 0.02 * sw,
      tail: [[0, 0.05, -0.08], [-0.055, 0.03, -0.01], [a[0] - 0.01, 0.052, a[1] - 0.04], [a[0] - 0.045, 0.06, a[1] + 0.025], [a[0] + 0.015, 0.058 + 0.008 * sw, a[1] + 0.07]], mixTail: sit });
    spot.position.copy(L(lerp(x, cx, 0.6), floorY(cz) + 0.015, cz)); spot.set(0.35 + 0.45 * sit); under.position.copy(spot.position); under.set(1);
    // he calls from the far side
    const pat = Math.abs(Math.sin((v - 4.6) * Math.PI * 2.2));
    him.reset(); him.idle(t, LOOP); him.group.position.copy(L(1.31, floorY(-0.17), -0.17)); him.group.rotation.y = -0.7;
    him.sit(1, 0.2 * u); him.lean(0.34 * call, 0); him.look(-0.25 - 0.1 * call, -0.12 - 0.15 * call);
    him.face(v > 6.3 && v < 8.5 ? 'neutral' : 'smile', 0.8); him.blink(bump(v, 2.2, 0.2) + bump(v, 6.8, 0.25));
    him.arm('R', [-0.08 * u, (0.27 + 0.07 * pat) * u, 0.19 * u], call);
    him.arm('L', [0.22 * u, (0.45 + 0.05 * pat) * u, 0.18 * u], call);
    if (room.halo) room.halo.set(0.3);
  } };
}
export const SCENES = { 'q-cat-close': make };
