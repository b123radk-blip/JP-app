// 下げる to lower (w1184170): a tiny boy throws his big ball at a hoop high above him and gets a third of the way. His
// father puts down his coffee and turns the crank on the post: ratchet by ratchet the whole hoop slides DOWN, leaving a
// pale outline where it was. Loop 10 s: throw 1 (0.3-1.9, far short), mug down and to the crank (1.2-2.6), two ratchet
// steps down (2.8-4.0), throw 2 (4.2-5.3, just short), one more step (5.4-6.0), throw 3 (6.2-7.1, in), held 7.1-9.0 with
// the father stooping to the low hoop, then everything glides back (9.0-10).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { shadow } from './scene-kit.js';
import { yard, post, crank, hoop, ghost, basketball, stool, mug, BALL } from './q-lower-the-hoop-parts.js';

const LOOP = 10, HIGH = 0.93, TURN = -0.55, RX = 0.74, RZ = 0.09;
const POST = [RX + 0.222 * 0.523, -0.102], HUB = [POST[0] + 0.035, 0.37, POST[1] + 0.07], STOOL = [1.37, 0.07];
const STEPS = [[2.85, 0.5, 0.105], [3.5, 0.5, 0.105], [5.45, 0.55, 0.12]];

// the ball's way: [time, x, y, z]; 'a' = rising or falling like a thrown thing on the way to this key
const HOLD = [0.46, 0.25, 0.2];
const WAY = [
  [0, ...HOLD], [0.45, 0.44, 0.2, 0.2], [0.72, 0.48, 0.43, 0.2], [1.08, 0.61, 0.53, 0.18, 'up'], [1.45, 0.7, BALL, 0.18, 'down'],
  [1.62, 0.68, 0.18, 0.19, 'up'], [1.78, 0.64, BALL, 0.2, 'down'], [2.35, 0.5, BALL, 0.21], [2.8, ...HOLD],
  [4.15, ...HOLD], [4.4, 0.44, 0.2, 0.2], [4.62, 0.48, 0.43, 0.19], [4.95, 0.62, 0.7, 0.14, 'up'], [5.3, 0.49, BALL, 0.21, 'down'],
  [5.48, 0.5, 0.17, 0.21, 'up'], [5.62, 0.49, BALL, 0.21, 'down'], [6.0, ...HOLD],
  [6.15, ...HOLD], [6.3, 0.44, 0.2, 0.2], [6.5, 0.48, 0.44, 0.18], [6.82, 0.63, 0.83, 0.12, 'up'], [7.08, RX, 0.6, RZ, 'down'],
  [7.3, RX, 0.43, RZ], [7.6, 0.72, BALL, 0.16, 'down'], [7.8, 0.68, 0.19, 0.18, 'up'], [8.0, 0.63, BALL, 0.19, 'down'], [8.9, 0.5, BALL, 0.21], [9.6, ...HOLD],
];
function ballAt(v, out) {
  let i = 1; while (i < WAY.length - 1 && v > WAY[i][0]) i++;
  const a = WAY[i - 1], b = WAY[i], k = between(v, a[0], b[0]), mode = b[4];
  const ky = mode === 'up' ? 1 - (1 - k) ** 2 : mode === 'down' ? k * k : EASE.smooth(k);
  return out.set(lerp(a[1], b[1], mode ? k : EASE.smooth(k)), lerp(a[2], b[2], ky), lerp(a[3], b[3], mode ? k : EASE.smooth(k)));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z, ry = 0) => { o.position.copy(L(x, y, z)); o.rotation.y = ry; group.add(o); return o; };
  put(yard(u), 0, 0, 0); put(post(u), POST[0], 0, POST[1]); put(stool(u), STOOL[0], 0, STOOL[1]);
  const wheel = put(crank(u), HUB[0], HUB[1], HUB[2]);
  const H = hoop(u); put(H.group, RX, HIGH, RZ, TURN);
  const G0 = ghost(u); put(G0.group, RX, HIGH, RZ, TURN);
  const orange = basketball(u); group.add(orange);
  const cup = mug(u); group.add(cup);
  const boy = toy(u, { age: 'child', hair: 'short', cap: 0x2a62c9, outfit: 'tee', top: 0xffd23c, bottom: 0x33507a, shorts: true });
  const dad = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', mustache: true, outfit: 'tee', top: 0x2f9b8c, bottom: 0x3f4654 });
  group.add(boy.group, dad.group);
  const shade = shadow(u, { w: 0.24, d: 0.16 }); group.add(shade);
  const p = new THREE.Vector3(), q = new THREE.Vector3(), axis = new THREE.Vector3(0, 1, 0);
  const local = (t, v3, dx = 0) => { const o = v3.clone().sub(t.group.position).applyAxisAngle(axis, -t.group.rotation.y); o.x += dx; return o; };

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { back: [8.95, 0.6], to: [1.9, 0.75], home: [9.25, 0.5], stoop: [7.4, 0.6], up: [8.7, 0.45] });
    // hoop height: ratchet steps down, all of them back at the end
    let drop = 0, turns = 0;
    for (const [at, dur, d] of STEPS) { const k = EASE.back(between(v, at, at + dur)); drop += d * k; turns += between(v, at, at + dur) * d / 0.105; }
    drop *= 1 - T.back; turns *= 1 - T.back;
    const ry = HIGH - drop;
    H.group.position.copy(L(RX, ry, RZ));
    const swish = wobble(v, 7.08, 0.9, 3.5), hit = wobble(v, 4.95, 0.5, 6);
    H.net.scale.set(1 - 0.12 * Math.abs(swish), 1 + 0.35 * bump(v, 7.05, 0.45) + 0.12 * swish, 1 - 0.12 * Math.abs(swish));
    H.group.rotation.z = 0.04 * hit;
    G0.material.opacity = 0.85 * between(drop, 0.02, 0.14); G0.group.visible = drop > 0.02;
    const angle = 1.2 + turns * Math.PI * 2;
    wheel.rotation.z = angle;

    // the ball, spinning as it goes
    ballAt(v, p); orange.position.copy(L(p.x, p.y, p.z));
    orange.rotation.set(0.3, 0.4, -(p.x - HOLD[0]) * 9);
    shade.position.copy(L(p.x, 0.004, p.z)); shade.set(0.5 * (1 - Math.min(1, p.y) * 0.6), 0);

    // the boy
    boy.reset(); boy.idle(time, LOOP);
    boy.group.position.copy(L(0.31, 0, 0.17)); boy.group.rotation.y = 0.75;
    let crouch = 0, throwing = 0, holding = 1 - between(v, 0.72, 0.85) + between(v, 2.55, 2.8) - between(v, 4.62, 4.75) + between(v, 5.8, 6.0) - between(v, 6.5, 6.63) + between(v, 9.35, 9.6);
    for (const s of [0.25, 4.15, 6.05]) { crouch += bump(v, s, 0.45); throwing += inOut(v, s + 0.3, 0.2, s + 0.75, 0.35); }
    boy.hop(-0.025 * u * crouch + 0.03 * u * inOut(v, 7.15, 0.25, 8.3, 0.3) * Math.abs(Math.sin((v - 7.15) * 7)));
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const at = local(boy, orange.position, s * BALL * 0.95 * u);
      if (holding > 0.01) boy.arm(side, at, holding);
      if (throwing > 0.01) boy.arm(side, [s * 0.2 * u, 0.55 * u, 0.1 * u], throwing);
      const cheer = inOut(v, 7.15, 0.3, 8.5, 0.35);
      if (cheer > 0.01) boy.arm(side, [s * 0.27 * u, 0.5 * u, 0.04 * u], cheer);
    }
    const sad = inOut(v, 1.5, 0.4, 2.5, 0.3);
    boy.face(sad > 0.3 ? 'thinking' : v > 7.1 && v < 9.2 ? 'smile' : 'neutral', 1);
    const lookUp = sad + 0.7 * between(v, 2.6, 3.0) * (1 - between(v, 4.1, 4.3));
    boy.look(0.25, 0.1 + 0.3 * lookUp + 0.15 * throwing - 0.2 * holding * (1 - sad), 0); boy.blink(bump(v, 2.1, 0.18) + bump(v, 8.4, 0.18));

    // the father: coffee down, to the crank, turn, stoop to the low hoop, back
    dad.reset(); dad.idle(time + 2, LOOP);
    const go = T.to - T.home, fx = lerp(1.27, HUB[0] + 0.22, go), fz = lerp(0.1, HUB[2] + 0.03, go);
    dad.group.position.copy(L(fx, 0, fz));
    const facing = lerp(0.3, -1.05, EASE.smooth(between(v, 1.6, 2.2) - between(v, 9.3, 9.7)));
    dad.group.rotation.y = facing;
    dad.legs(go * 1.0, bump(v, 1.9, 0.75) + bump(v, 9.25, 0.5));
    const spot = L(STOOL[0] - 0.01, 0.357, STOOL[1] + 0.01);
    const reachMug = inOut(v, 1.15, 0.45, 1.75, 0.35) + inOut(v, 9.45, 0.3, 9.75, 0.25);
    const holds = v < 1.6 || v >= 9.75;
    const cranking = inOut(v, 2.55, 0.35, 4.05, 0.35) + inOut(v, 5.15, 0.35, 6.05, 0.35) + inOut(v, 8.9, 0.25, 9.25, 0.25);
    const stoop = T.stoop - T.up;
    const chest = [0.1 * u, 0.44 * u, 0.17 * u];
    dad.lean(0.2 * reachMug + 0.13 * cranking + 0.09 * stoop, 0);
    if (holds) dad.arm('L', chest, 1);
    if (reachMug > 0.001) {                                    // the hand with the mug goes to the stool and back
      const from = holds ? dad.handPos('L').clone() : null, want = local(dad, q.copy(spot).sub(new THREE.Vector3(0, 0.012 * u, 0.045 * u)));
      dad.arm('L', holds ? from.lerp(want, Math.min(1, reachMug)) : want, holds ? 1 : Math.min(1, reachMug));
    }
    if (cranking > 0.001) {
      q.copy(L(HUB[0] + 0.066 * Math.cos(angle), HUB[1] + 0.066 * Math.sin(angle), HUB[2] + 0.055));
      dad.arm('L', local(dad, q), Math.min(1, cranking));
    } else if (stoop > 0.001) dad.arm('L', local(dad, q.copy(L(HUB[0] + 0.05, HUB[1] + 0.06, HUB[2] + 0.05))), stoop);
    if (holds) cup.position.copy(dad.handPos('L')).applyAxisAngle(axis, facing).add(dad.group.position).add(q.set(0, 0.012 * u, 0.045 * u)); else cup.position.copy(spot);
    dad.face('smile', 1); dad.blink(bump(v, 3.2, 0.18) + bump(v, 7.6, 0.18));
    dad.look(lerp(0.15 * cranking, -0.15, inOut(v, 6.1, 0.5, 8.7, 0.5)), -0.25 * cranking - 0.4 * stoop - 0.25 * reachMug);
  } };
}
export const SCENES = { 'q-lower-the-hoop': make };
