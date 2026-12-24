// 変える to change (w1510650): a grey room with rain at the window, cracks and a drooping plant. A hand in a rolled denim
// sleeve takes a roller from the tray and paints the wall sun yellow, band beside band; with every band the light warms,
// the clouds open, the plant lifts and flowers, the wood turns honey. A finger dabs the one spot left grey. Held: the
// wall half yellow, half grey. Then grey dusk softly brings the first picture back.
// Loop 10 s: take 0-0.9, bands 1.3-5.3, roller back 5.3-6.2, dab 6.9, held 7.2-9.2, grey again 9.2-10.
import * as THREE from 'three';
import { acts, inOut, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { fader, glow } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import * as P from './q-paint-the-wall-parts.js';

const LOOP = 10;
// paint spots on the sleeve
function spotted(hand) {
  hand.group.traverse((o) => {
    if (!o.isMesh || !o.name.startsWith('sleeve')) return;
    const m = o.material;
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <color_fragment>', `#include <color_fragment>
        vec3 cell = floor(vAt * 11.0), at = (cell + 0.5) / 11.0; float r = fract(sin(dot(cell, vec3(12.99, 78.23, 37.72))) * 43758.5);
        if (r > 0.8 && length(vAt - at) < 0.018 + 0.022 * fract(r * 17.0)) diffuseColor.rgb = vec3(0.9, 0.52, 0.0);`);
    };
    m.customProgramCacheKey = () => 'sleeve-spots';
  });
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), { WALL_Z, BANDS, SPOT, LEN, floorY } = P;
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const wall = add(P.wall(u), 0, 0, WALL_Z), W = wall.material.uniforms;
  const win = add(P.window_(u), 1.11, 0.77, WALL_Z + 0.006);
  const floor = P.floor(u); add(floor.group, 0, 0, 0);
  const chair = P.chair(u); add(chair.g, 1.14, floorY(-0.07), -0.07); chair.g.rotation.y = -0.22;
  const TX = 0.76, TZ = 0.07;
  add(P.tray(u), TX, floorY(TZ), TZ).rotation.x = 0.16;
  const roller = add(P.roller(u), TX, 0.2, TZ);
  const sun = add(glow(u, { color: 0xffb640, w: 0.8, h: 0.75 }), 1.08, 0.66, WALL_Z + 0.07);
  const patch = add(glow(u, { color: 0xffc860, w: 0.55, h: 0.2 }), 0.95, floorY(0.05) + 0.02, 0.06); patch.rotation.x = -Math.PI / 2 + 0.3;

  const hand = realHand(u, { side: 'R', size: 0.3, skin: 'light', sleeve: 0x35588a, cuff: 0x7d9cc6, arm: 0.55 }); group.add(hand.group); spotted(hand);
  const fade = fader(hand.group);

  const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0);
  const D_TOP = V(-0.04, 0.93, -0.36).normalize(), D_BOT = V(-0.12, 0.3, -0.94).normalize();   // grip -> roller head
  const onWall = (x, y) => ({ head: V(x, y, WALL_Z + 0.033), dir: D_BOT.clone().lerp(D_TOP, Math.min(1, Math.max(0, (y - 0.2) / 0.7))).normalize() });
  const inTray = { head: V(TX - 0.005, floorY(TZ) + 0.05, TZ - 0.02), dir: V(-0.16, -0.04, -0.99).normalize() };
  // the end of the loop's roller: stood against the wall at the paint's edge, its handle down in the tray
  const EDGE = BANDS[3] + P.BW / 2, leant = { head: V(EDGE, 0.34, WALL_Z + 0.033), dir: V(-0.28, 0.86, -0.43).normalize() };
  const Y0 = 0.21, Y1 = 1.0, START = 1.3, SPAN = 1.0;
  const mix = (a, b, k, lift = 0) => { const h = a.head.clone().lerp(b.head, k); h.z += lift * Math.sin(Math.PI * k); return { head: h, dir: a.dir.clone().lerp(b.dir, k).normalize() }; };

  // where the roller is, v seconds into the loop
  function rollerAt(v) {
    const E = (a, b) => EASE.smooth(between(v, a, b));
    if (v < 0.8) return leant.head && mix(inTray, inTray, 0);
    if (v < START) return mix(inTray, onWall(BANDS[0], Y0), E(0.8, START), 0.14);
    const end = START + 4 * SPAN;
    if (v < end) {
      const i = Math.floor((v - START) / SPAN), f = (v - START) / SPAN - i;
      if (f < 0.46) return onWall(BANDS[i], lerp(Y0, Y1, EASE.smooth(f / 0.46)));
      if (f < 0.8 || i === 3) return onWall(BANDS[i], lerp(Y1, Y0, EASE.smooth(Math.min(1, (f - 0.46) / 0.34))));
      return mix(onWall(BANDS[i], Y0), onWall(BANDS[i + 1], Y0), EASE.smooth((f - 0.8) / 0.2), 0.05);
    }
    return mix(onWall(BANDS[3], Y0), leant, E(end - 0.1, 6.0), 0.1);
  }
  // the painted stretch of band i by now
  function painted(i, v) {
    const f = (v - START) / SPAN - i;
    if (f <= 0) return [0, 0];
    const top = f < 0.46 ? lerp(Y0, Y1, EASE.smooth(f / 0.46)) : Y1;
    return [f < 0.46 ? Y0 - 0.03 : lerp(Y0 - 0.03, 0.07, between(f, 0.46, 0.8)), Math.min(1.12, top + 0.03 + 0.07 * between(f, 0.3, 0.46))];
  }

  const col = new THREE.Color(), tone = (m, a, b, k) => m.color.setHex(a).lerp(col.setHex(b), k);
  return { group, step(t) {
    const a = acts(ctx, t, LOOP), v = a.u < 0 ? 0 : a.v;
    const E = (x, y, e = EASE.smooth) => e(between(v, x, y));
    const back = E(9.25, 9.95);
    const lo = [], hi = [];
    for (let i = 0; i < 4; i++) [lo[i], hi[i]] = painted(i, v);
    W.lo.value.fromArray(lo); W.hi.value.fromArray(hi); W.back.value = back;
    W.spot.value = 0.036 * (1 - E(6.9, 7.2));
    const warm = between(v, START, 5.4) * (1 - back);
    W.warm.value = warm;
    win.userData.U.open.value = EASE.smooth(warm); win.userData.U.ph.value = v / LOOP;
    sun.set(0.42 * warm); patch.set(0.55 * warm);
    tone(floor.wood, 0x5c5450, 0xb8732a, warm); tone(chair.wood, 0x5a544e, 0x8a4a1c, warm);
    const up = EASE.smooth(between(warm, 0.1, 0.85));
    chair.leaves.forEach(({ j, a: rest }, i) => {
      j.rotation.z = lerp(rest * 2.0 + (rest < 0 ? -0.25 : 0.25), rest * 0.72, up); j.rotation.x = lerp(0.3, -0.05 * i, up);
      j.children[0].material.color.setHex(0x6a7458).lerp(col.setHex(0x3fa030), up);
    });
    chair.stem.rotation.z = lerp(-1.9, -0.12, up) + 0.07 * wobble(v, 6.2, 1.0, 2.5);
    chair.flower.scale.setScalar(0.42 + 0.68 * EASE.back(between(warm, 0.55, 1)));
    chair.flower.rotation.z = -chair.stem.rotation.z * 0.7;

    // roller
    let r = rollerAt(v);
    if (back > 0) r = back < 0.5 ? leant : inTray;                  // home again, hidden in the soft change
    roller.position.copy(L(0, 0, 0)).addScaledVector(r.head.clone().addScaledVector(r.dir, -LEN), u);
    roller.quaternion.setFromUnitVectors(UP, r.dir);
    roller.scale.setScalar(v > 9.25 ? Math.max(0.001, Math.abs(1 - 2 * back)) : 1);

    // the hand: holding the roller, then one finger to the spot
    const at = (p) => L(0, 0, 0).addScaledVector(p, u);
    const gripAt = (q) => at(q.head.clone().addScaledVector(q.dir, -LEN));
    fade(E(0.05, 0.4) * (1 - E(7.45, 7.85)));
    // the elbow stays low, right and near, and the fingers point away from it, square to the handle
    const holding = (q, g) => {
      const eo = V(0.34, -Math.min(0.14, Math.max(0.01, (g.y - L(0, 0.12, 0).y) / u * 0.4)), 0.03);
      eo.addScaledVector(q.dir, -0.85 * eo.dot(q.dir));          // nearly square to the handle, as a wrist wants
      const f = eo.clone().normalize().negate(); f.addScaledVector(q.dir, -f.dot(q.dir)).normalize();
      return { eo, f, palm: new THREE.Vector3().crossVectors(f, q.dir).normalize() };
    };
    if (v < 6.15) {
      const g = gripAt(r), k = holding(r, g);
      g.lerp(at(V(1.3, 0.3, 0.3)), 1 - E(0.1, 0.75));
      hand.pose('open', hand.grip(0.016 * u), E(0.5, 0.8));
      hand.place({ at: g, by: 'grip', fingers: k.f, palm: k.palm, elbow: g.clone().addScaledVector(k.eo, u) });
    } else {
      const from = gripAt(leant), k = holding(leant, from), spot = at(V(SPOT[0], SPOT[1], WALL_Z + 0.012));
      const go = E(6.2, 6.85), off = E(7.3, 7.85), turn = E(6.15, 6.6);
      const tip = from.clone().lerp(spot, go);
      tip.z += (0.1 * Math.sin(Math.PI * go) + 0.02 * inOut(v, 6.95, 0.08, 7.05, 0.1)) * u;
      tip.lerp(at(V(0.85, 0.3, 0.25)), off);
      hand.pose(hand.grip(0.016 * u), 'point', E(6.15, 6.5));
      const eo = k.eo.clone().lerp(V(0.3, -0.2, 0.26), turn), f = k.f.clone().lerp(V(-0.66, 0.44, -0.58), turn).normalize(), palm = k.palm.clone().lerp(V(-0.45, -0.88, -0.15), turn).normalize();
      // from the grip to the fingertip without a jump: both are measured, then blended
      hand.place({ at: tip, by: 'grip', fingers: f, palm, elbow: tip.clone().addScaledVector(eo, u) });
      const slip = hand.point('index').sub(hand.point('grip'));
      tip.addScaledVector(slip, -turn);
      hand.place({ at: tip, by: 'grip', fingers: f, palm, elbow: tip.clone().addScaledVector(eo, u) });
    }
  } };
}
export const SCENES = { 'q-paint-the-wall': make };
