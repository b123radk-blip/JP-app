// かかる to take (time) (w1207590): a model of hill country under a faint clock. 0.2-0.8 a girl with a red satchel comes
// out of her house; 0.8-6.6 she walks to school: over the bridge, stops 2.6-3.7 to stroke a cow (the hand of the clock goes
// on), through the wood, up the hill. The path behind her and a slice of the clock turn the same gold. 6.6 she is at the
// door: a quarter of an hour, the bell swings. Held to 9.1; then she goes in and the gold and the hand run back.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { steam } from './scene-kit.js';
import { toy } from './toy-people.js';
import { ground, path, river, bridge, house, school, cow, trees, clock, base, bridgeLift, riverX } from './q-fifteen-minutes-parts.js';

const LOOP = 10, K = 0.4;
const WAY = [[0.29, 0.2], [0.4, 0.26], [0.57, 0.24], [0.7, 0.25], [0.8, 0.275], [0.95, 0.285], [1.12, 0.22], [1.08, 0.08], [0.92, 0.03], [0.76, 0.02], [0.67, -0.07], [0.74, -0.15], [0.9, -0.12], [1.04, -0.05], [1.085, -0.07]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const land = new THREE.Group(); land.name = 'model'; land.position.copy(L(0, 0.02, 0)); group.add(land);
  const put = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); land.add(o); return o; };
  const curve = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  const yAt = (x, z) => base(x, z) + bridgeLift(x, z);
  const pts = curve.getSpacedPoints(360).map((p) => [p.x, yAt(p.x, p.z) + 0.007, p.z]);
  const length = curve.getLength();
  const stop = pts.findIndex((p) => p[0] >= 0.79) / 360;
  land.add(ground(u));
  const water = river(u), way = path(u, pts); land.add(water, way);
  const zb = 0.243; land.add(bridge(u, riverX(zb), zb, 0));
  const home = house(u); put(home, 0.29, base(0.29, 0.13), 0.13);
  const sch = school(u); put(sch, 1.19, base(1.19, -0.17) + 0.004, -0.17);
  const sp = pts[Math.round(stop * 360)];
  const near = cow(u, false); put(near, sp[0] + 0.155, base(sp[0] + 0.155, 0.22) - 0.004, 0.228); near.rotation.y = 0.2; near.scale.setScalar(1.05);
  const far = cow(u, true); put(far, 0.77, base(0.77, 0.14) - 0.004, 0.145); far.rotation.y = 0.35;
  land.add(trees(u, [[0.6, -0.03, 0.9, 1], [0.66, 0.0 - 0.14, 1.15, 1], [0.59, -0.13, 1, 0], [0.8, -0.075, 0.95, 1], [0.82, -0.21, 1.1, 0], [0.71, -0.23, 1, 1], [0.92, -0.2, 0.9, 1], [0.86, -0.04, 0.65, 0], [0.62, 0.07, 0.6, 0], [0.64, -0.29, 1.1, 0],
    [0.22, -0.02, 0.9, 0], [0.19, -0.24, 1.1, 1], [0.28, -0.31, 1, 1], [0.42, -0.27, 0.9, 0], [1.37, -0.02, 0.9, 0], [1.34, 0.16, 0.7, 1], [1.38, -0.25, 1, 1], [1.05, -0.32, 0.9, 0], [0.2, 0.27, 0.55, 0], [1.26, 0.09, 0.65, 0]]));
  const girl = toy(u, { age: 'child', hair: 'ponytail', hairColor: 'black', outfit: 'uniform', skirt: true, bag: 0xd8231c }); girl.group.scale.setScalar(K); land.add(girl.group);
  const clk = clock(u, 0.215); put(clk, 0.63, 0.94, -0.33);
  const smoke = steam(u, { w: 0.07, h: 0.16, n: 1 }); put(smoke, 0.335, base(0.29, 0.13) + 0.25, 0.11);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    // how far along the way: to the cow, stand, on to the door
    const s = v < 3.7 ? stop * EASE.smooth(between(v, 0.8, 2.6)) * 1 : lerp(stop, 1, EASE.smooth(between(v, 3.7, 6.6)));
    const walking = Math.max(inOut(v, 0.8, 0.25, 2.35, 0.25), inOut(v, 3.7, 0.25, 6.35, 0.25), inOut(v, 0.2, 0.2, 0.6, 0.2), inOut(v, 9.15, 0.2, 9.6, 0.2));
    const p = curve.getPointAt(Math.min(1, s)), d = curve.getTangentAt(Math.min(0.999, Math.max(0.001, s)));
    const out = EASE.smooth(between(v, 0.2, 0.8)), in_ = EASE.smooth(between(v, 9.1, 9.55));
    let x = p.x, z = p.z, y = yAt(p.x, p.z) + 0.007, turn = Math.atan2(d.x, d.z);
    const stroke = inOut(v, 2.55, 0.3, 3.45, 0.3), arrive = inOut(v, 6.5, 0.4, 9.0, 0.25);
    turn = turn + stroke * (1.45 - turn);
    turn = lerp(turn, -0.35, arrive);
    if (v < 0.8) { z = lerp(0.13, p.z, out); turn = lerp(0, turn, between(v, 0.55, 0.8)); }
    if (v > 9.1) { x = lerp(p.x, 1.19, in_); z = lerp(p.z, -0.2, in_); turn = lerp(-0.35, Math.PI, between(v, 9.0, 9.3)); }
    girl.reset(); girl.idle(t, LOOP);
    girl.group.visible = v > 0.2 && v < 9.55;
    girl.group.position.set(x * u, y * u, z * u); girl.group.rotation.y = turn;
    girl.legs((s * length / 0.13) + (v < 0.8 ? out : 0) + in_ * 1.5, walking);
    girl.face('smile', 1); girl.blink(bump(v, 7.9, 0.2));
    girl.look(0.25 * arrive, 0.08 * arrive - 0.25 * stroke);
    girl.arm('R', [-0.06 * u, (0.34 + 0.035 * Math.sin((v - 2.8) * 11)) * u, (0.17 + 0.02 * Math.cos((v - 2.8) * 11)) * u], stroke);
    girl.arm('L', [0.2 * u, 0.5 * u, 0.08 * u], inOut(v, 6.8, 0.35, 8.6, 0.35));
    near.rotation.z = 0.02 * wobble(v, 3.0, 1.0, 2);
    const gold = 1 - EASE.smooth(between(v, 9.1, 9.9)), min = between(v, 0.8, 6.6);
    way.userData.u.prog.value = v > 0.8 ? s + 0.004 : 0; way.userData.u.gold.value = gold;
    water.userData.u.ph.value = ph;
    const ang = min * Math.PI / 2 * gold, C = clk.userData;
    C.u.ang.value = ang; C.hand.rotation.z = -ang;
    clk.scale.setScalar(1 + 0.06 * bump(v, 6.6, 0.6));
    sch.userData.bell.rotation.z = 0.75 * wobble(v, 6.65, 2.4, 1.6);
    smoke.set(0.8, (ph * 3) % 1);
  } };
}
export const SCENES = { 'q-fifteen-minutes': make };
