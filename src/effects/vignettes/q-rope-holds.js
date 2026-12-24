// 安全 "safety" (w1153930): a climber on a red rock face high over a hazy valley; a thick yellow rope runs from her harness
// through three shining karabiners to an anchor. 10 s loop: 0-2 she climbs up; 2.15 the ledge she grabs crumbles, pebbles
// fall and fall; 2.3 her feet slip; 2.7 the rope snaps tight, the karabiners flash one after another, she swings;
// 3.2 she looks down; 3.9 looks at the rope and tugs it; 4.7 leans back as in an armchair, legs crossed; 5.4 pours tea,
// 6.8-8.8 HOLD: hangs relaxed with her tea, a bird sits down on the rope; 8.8-10 puts it away, turns back to the rock.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still } from './toy-people-kit.js';
import { glow, mist, steam, rbox } from './scene-kit.js';
import { cliff, face, valley, quickdraw, flask, cup, bird, body, helmet, rope } from './q-rope-holds-parts.js';
const LOOP = 10, S = 0.88;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const k01 = (v, a, b) => EASE.smooth(between(v, a, b));
const mix = (a, b, k) => a.clone().lerp(b, k);
const K = [V(0.75, 0.84, -0.03), V(0.76, 0.95, -0.03), V(0.67, 1.035, -0.01)], ANCHOR = V(0.72, 1.12, -0.02);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, p) => { o.position.copy(L(p.x, p.y, p.z)); group.add(o); return o; };
  const zero = V(0, 0, 0);
  put(valley(u), zero);
  put(cliff(u), zero);
  const haze = put(mist(u, { color: 0xffd8b8, w: 0.85, h: 0.22 }), V(0.55, 0.2, -0.3));
  put(glow(u, { color: 0xffa050, w: 0.8, h: 0.6 }), V(0.3, 0.55, -0.46)).set(0.5);
  // holds under her hands and feet
  const HOLD = [V(0.73, 0.62, 0), V(0.93, 0.66, 0), V(0.96, 0.76, 0), V(0.82, 0.2, 0), V(0.93, 0.25, 0), V(0.82, 0.3, 0), V(0.93, 0.36, 0)];
  put(still(u, HOLD.map((p) => [G.sphere(0.028, p.x, p.y - 0.022, face(p.x, p.y) + 0.012, 1.3, 0.65, 1), 0xb45a38]), 'holds', { glow: 0.2 }), zero);
  const LEDGE = V(0.69, 0.775, 0);          // sticks out past the edge, where its fall is seen
  const chunks = [-1, 0, 1].map((i) => put(still(u, [[rbox(0.05, 0.038, 0.1, 0.014, 1), i ? 0xd8774a : 0xe88c58]], 'ledge', { glow: 0.22 }), V(LEDGE.x + i * 0.047, LEDGE.y, -0.06)));
  const pebbles = many([[new THREE.SphereGeometry(0.017 * u, 8, 6), 0xe08a5c]], 16, 0.8); pebbles.userData.flies = true; pebbles.name = 'pebbles'; group.add(pebbles);
  // gear and rope
  const draws = K.map((p, i) => put(quickdraw(u, [0.11, 0.09, 0.1][i], 0.035, `draw${i}`), p));
  put(quickdraw(u, 0.08, 0.02, 'anchor'), ANCHOR);
  const flashes = K.map((p) => put(glow(u, { color: 0xfff2c0, w: 0.17 }), V(p.x, p.y, p.z + 0.03)));
  const fixed = rope(u, 90); put(fixed, zero);
  const line = new THREE.CatmullRomCurve3([K[0], V(0.755, 0.895, -0.03), K[1], V(0.715, 0.995, -0.02), K[2], V(0.69, 1.08, -0.02), ANCHOR, V(0.79, 1.1, -0.04), V(0.86, 0.9, -0.04), V(0.99, 0.55, -0.06), V(0.96, 0.25, -0.05), V(1.02, -0.03, -0.04)], false, 'catmullrom', 0.3);
  fixed.set((s) => line.getPoint(s));
  const live = rope(u, 24); put(live, zero);
  // the climber
  const me = body(u); group.add(me); me.scale.setScalar(S); me.rotation.order = 'YXZ';
  const who = toy(u, { age: 'adult', hair: 'ponytail', hairColor: 'brown', outfit: 'tee', skin: 'light' });
  const head = who.head; me.add(head); head.position.set(0, 0.255 * u, 0);
  const lid = helmet(u, who.dims.headR / u); lid.position.y = who.dims.headY; head.add(lid);
  const tea = flask(u), mug = cup(u); me.add(tea, mug);
  const pour = still(u, [[G.cyl(0.005, 0.004, 1, 0, -0.5, 0, 0, 0, 0, 8), 0xc87820]], 'tea-stream', { glow: 0.6 }); me.add(pour);
  const vapour = steam(u, { w: 0.06, h: 0.12, color: 0xffffff }); me.add(vapour);
  const robin = bird(u); group.add(robin);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP, T = Math.PI * 2;
    const fall = EASE.in(between(v, 2.3, 2.68)), hang = k01(v, 2.3, 3.0) * (1 - k01(v, 9.1, 9.8));
    const home = k01(v, 8.9, 9.8), sit = k01(v, 4.6, 5.5) * (1 - k01(v, 8.8, 9.4));
    const up1 = k01(v, 0.35, 1.0), up2 = k01(v, 1.0, 1.65);
    const since = v - 2.68, swing = since > 0 ? Math.exp(-since * 0.55) * Math.sin(since * 3.6) * (1 - k01(v, 8, 9)) : 0;
    const bounce = since > 0 ? Math.exp(-since * 4) * Math.sin(since * 17) : 0;
    // hips: up the rock, down on the rope, back to the start
    const climb = V(0.87, 0.38 + 0.05 * up1 + 0.07 * up2, 0.01);
    const rest = V(0.5 + 0.045 * swing + 0.008 * Math.sin(T * ph * 2), 0.4 - 0.022 * bounce, 0.09);
    const hip = v < 5 ? mix(climb, rest, fall) : mix(rest, V(0.87, 0.38, 0.01), home);
    me.position.copy(L(hip.x, hip.y, hip.z));
    const turn = k01(v, 2.45, 3.35) * (1 - home);
    me.rotation.set(-0.12 * hang - 0.34 * sit, lerp(2.75, -0.62 - 0.3 * sit, turn), 0.2 * swing + 0.33 * sit);
    const q = me.quaternion.clone().invert(), local = (p) => p.clone().sub(hip).divideScalar(S).applyQuaternion(q);
    const world = (p) => p.clone().applyQuaternion(me.quaternion).multiplyScalar(S).add(hip);

    // the rope from her harness to the lowest karabiner
    // clipped in at the front; hanging, it comes round to the side by the rock, clear of her face
    const tie = mix(world(V(0, 0.032, 0.098)), hip.clone().add(V(0.09, 0.02, 0.035)), hang), slack = (1 - fall) * 0.035;
    const onRope = (s) => { const p = mix(tie, K[0], s); p.x += Math.sin(Math.PI * s) * (-slack * (v < 5 ? 1 : 0) + 0.018 * bounce * Math.sin(s * 9) - 0.025 * (bump(v, 4.15, 0.22) + bump(v, 4.42, 0.22))); p.y -= Math.sin(Math.PI * s) * slack * 0.5; return p; };
    live.set(onRope);

    // ---- hands and feet ----
    const holdL = v < 5 ? mix(HOLD[0], LEDGE, up2) : HOLD[0], holdR = v < 5 ? mix(HOLD[1], HOLD[2], up1) : HOLD[1];
    holdL.x -= 0.02 * bump(v, 2.12, 0.3); holdL.y -= 0.06 * k01(v, 2.15, 2.35) * (v < 5 ? 1 : 0);
    const onWall = (p) => local(V(p.x, p.y, face(p.x, p.y) + 0.045));
    const footL = v < 5 ? mix(HOLD[3], HOLD[5], k01(v, 0.55, 1.0)) : HOLD[3], footR = v < 5 ? mix(HOLD[4], HOLD[6], k01(v, 1.25, 1.7)) : HOLD[4];
    // hanging: loose hands on the rope, then tugging, then tea
    const tugK = inOut(v, 3.85, 0.3, 4.65, 0.3), tug = (bump(v, 4.15, 0.22) + bump(v, 4.42, 0.22));
    const teaK = k01(v, 5.3, 5.9) * (1 - k01(v, 8.75, 9.15)), pourK = k01(v, 5.9, 6.25) * (1 - k01(v, 6.85, 7.15));
    const drink = Math.max(inOut(v, 7.15, 0.45, 8.0, 0.4), inOut(v, 8.3, 0.3, 8.6, 0.3));
    let handL = mix(V(0.09, 0.12, 0.17), V(0.14, 0.03, 0.1), k01(v, 4.6, 5.2)), handR = V(-0.13, 0.02, 0.09);
    const grip = local(onRope(0.3)); handR.lerp(grip.add(V(0, -0.06 * tug, 0.02 * tug)), tugK);
    const cupAt = mix(V(0.055, 0.14, 0.2), V(0.025, 0.3, 0.19), drink);
    handL.lerp(cupAt.clone().add(V(0.028, -0.02, -0.01)), teaK);
    const flaskAt = mix(V(-0.11, 0.05, 0.1), V(-0.05, 0.24, 0.21), pourK);
    handR.lerp(flaskAt.clone().add(V(-0.025, -0.012, -0.012)), teaK);
    handL = mix(onWall(holdL), handL, hang); handR = mix(onWall(holdR), handR, hang);
    const dangle = [1, -1].map((s) => V(s * 0.065 + 0.012 * s * Math.sin(T * ph * 4), -0.27, 0.07 + 0.05 * swing * s));
    const crossed = [V(0.03, -0.14, 0.27), V(0.1, -0.075, 0.245 + 0.008 * Math.sin(T * ph * 9))];
    const scrabble = bump(v, 2.3, 0.6);
    const feet = [footL, footR].map((p, i) => mix(onWall(p), mix(dangle[i], crossed[i], sit), hang).add(V(0, -0.03 * scrabble * (i ? 1 : 0.4), 0.05 * scrabble * Math.sin(v * 22 + i * 3))));
    const poles = [1, -1].map((s, i) => mix(V(s * 0.9, 0.1, 0.5), V(s * (i ? 0.1 : 0.2), 0.3 + 0.7 * sit, 1), hang));
    me.userData.pose({ hands: [handL, handR], feet, poles });

    // ---- head: calm throughout ----
    const down = inOut(v, 3.15, 0.35, 3.8, 0.3), look = inOut(v, 3.85, 0.3, 4.65, 0.4);
    head.rotation.order = 'YXZ';
    head.rotation.set(-0.3 * (1 - hang) + 0.55 * down - 0.4 * look - 0.22 * drink + 0.3 * pourK, 0.15 * hang + 0.45 * sit - 0.75 * look - 0.45 * down + 0.35 * inOut(v, 8.0, 0.3, 8.3, 0.3), -0.16 * sit);
    who.face(v > 4.5 && v < 9 ? 'smile' : 'neutral', 1); who.blink(Math.max(bump(v, 1.2, 0.18), bump(v, 4.7, 0.2), drink * 0.8));

    // ---- flask, cup, tea ----
    tea.visible = mug.visible = teaK > 0.02;
    tea.position.copy(flaskAt).multiplyScalar(u); tea.rotation.z = -1.45 * pourK; tea.scale.setScalar(Math.max(0.01, teaK * 1.6));
    mug.position.copy(cupAt).multiplyScalar(u); mug.rotation.x = -0.6 * drink; mug.scale.setScalar(Math.max(0.01, teaK * 1.6));
    const spout = flaskAt.clone().add(V(0.09 * Math.sin(1.45 * pourK), 0.09 * Math.cos(1.45 * pourK), 0));
    const flow = k01(v, 6.2, 6.35) * (1 - k01(v, 6.75, 6.9));
    pour.visible = flow > 0.02; pour.position.copy(spout).multiplyScalar(u); pour.scale.set(flow, Math.max(0.01, spout.y - cupAt.y - 0.016), flow); pour.rotation.z = Math.atan2(cupAt.x - spout.x, spout.y - cupAt.y);
    vapour.position.set(cupAt.x * u, (cupAt.y + 0.03) * u, cupAt.z * u); vapour.set(k01(v, 6.4, 6.9) * teaK * (1 - drink), ph * 7);

    // ---- the ledge breaks; the pebbles fall for a long time ----
    const broke = between(v, 2.15, 3.4), back = k01(v, 9.0, 9.6);
    chunks.forEach((c, i) => {
      const d = v < 9 ? broke : 0;
      c.position.copy(L(LEDGE.x + (i - 1) * 0.047 - d * (0.14 + 0.05 * i), LEDGE.y - 0.012 - d * d * (0.7 + 0.06 * i), -0.06 + d * 0.06)); c.rotation.set(d * 5 * (i - 1.2), 0, d * (4 + i));
      c.scale.setScalar(v < 9 ? Math.max(0.01, 1 - broke * 0.8) : Math.max(0.01, back)); c.visible = v >= 9 ? back > 0.02 : broke < 0.99;
    });
    for (let i = 0; i < 16; i++) {
      const d = between(v, 2.15 + rand(i, 1) * 0.5, 4.6 + rand(i, 2) * 1.1), x = LEDGE.x - 0.04 - (0.1 + 0.26 * rand(i, 3)) * EASE.out(d), y = LEDGE.y - (LEDGE.y - 0.04) * (1.6 * d - 0.6 * d * d);
      pebbles.set(i, ...L(x, y, 0.02 - 0.3 * d).toArray(), d > 0 && d < 1 ? (1.1 - 0.85 * d) * (0.6 + rand(i, 4)) : 0, d * 9);
    }
    pebbles.commit();
    // the karabiners take the weight, one after another
    flashes.forEach((f, i) => { const b = bump(v, 2.68 + i * 0.22, 0.45); f.set(0.95 * b); draws[i].scale.setScalar(1 + 0.3 * b); });
    haze.set(0.5, ph);
    // the bird
    const come = k01(v, 6.3, 7.2), go = k01(v, 8.9, 9.7), perch = onRope(0.9);
    const at = v < 8.9 ? mix(V(0.2, 1.0, 0.1), perch, come) : mix(perch, V(0.25, 1.12, 0.05), go);
    at.y += 0.06 * Math.sin(Math.PI * come) * (v < 8.9 ? 1 : 0);
    robin.position.copy(L(at.x, at.y + 0.004, at.z)); robin.visible = v > 6.3 && go < 0.99; robin.scale.setScalar(1.5 * (1 - 0.6 * go));
    robin.rotation.y = Math.PI * k01(v, 8.55, 8.95); robin.userData.flap((come < 1 || go > 0 ? 0.9 * Math.sin(v * 24) : 0));
  } };
}
export const SCENES = { 'q-rope-holds': make };
