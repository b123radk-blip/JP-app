// マッチ (w1128430), "I light a candle with a match": a dark room, a table, an unlit candle. One hand holds a matchbox, the other one long match.
// 9.6 s: 0.2..1.1 to the strip, 1.1..1.45 the strike, sparks and flare; 1.5..2.2 the flame settles; 2.3..3.4 to the wick;
// 3.9 the wick catches; 4.4..5.2 the match is drawn back upright; 5.2..7.8 held, two flames, the wood chars; 7.8 both go out in smoke; 8.3..9.4 back.
import * as THREE from 'three';
import { acts, timeline, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { table, glow, steam, mist, fader, mat, rbox, solid } from './scene-kit.js';
import { matchbox, matchstick, candle, flame, dimmer, BOX, CANDLE, MATCH } from './q-match-candle-parts.js';

const LOOP = 9.6, TOP = 0.16, CX = 0.76, CZ = -0.02;
const V3 = (a) => new THREE.Vector3(...a);
function keys(v, list) {                                        // [[time, [..numbers]], ...] eased from one to the next
  let i = 0; while (i < list.length - 2 && v > list[i + 1][0]) i++;
  const [a, A] = list[i], [b, B] = list[i + 1], k = EASE.smooth(between(v, a, b));
  return A.map((x, j) => lerp(x, B[j], k));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, toWorld } = places(stage, group), size = new THREE.Vector3();
  const back = mist(u, { color: 0x1c100d, w: 1, h: 1 });
  back.material.fragmentShader = back.material.fragmentShader.replace(/void main\(\)\{[\s\S]*#include/, 'void main(){ vec2 p = (q - .5) * 2.; float a = .9 * pow(1. - smoothstep(.0, 1., length(p)), .8); gl_FragColor = vec4(c, a * k);\n#include');
  back.scale.set(1.6, 1.6, 1); back.position.copy(L(0.83, 0.55, -0.42)); back.renderOrder = -1; group.add(back);
  const tab = table(u, { w: 1.02, d: 0.42, h: TOP, color: 0x6e4024, thick: 0.06, legs: false });
  tab.children.forEach((m) => m.geometry.translate(0, -TOP * u, 0)); tab.position.copy(L(0.78, TOP, -0.02)); tab.rotation.x = 0.22; group.add(tab);
  const legs = solid(u, mat.wood(u, 0x55301a, { along: 'y' }), 'table-legs', ...[-0.44, 0.44].map((x) => rbox(0.055, TOP - 0.03, 0.055, 0.008).translate(x, (TOP - 0.03) / 2, 0.11)), rbox(0.86, 0.04, 0.02, 0.004).translate(0, TOP - 0.075, 0.11));
  legs.position.copy(L(0.78, 0, -0.02)); group.add(legs);
  const can = candle(u); can.position.copy(L(CX, TOP + 0.002, CZ)); can.rotation.x = 0.12; group.add(can);
  const box = matchbox(u); group.add(box);
  const match = matchstick(u); group.add(match);
  const hl = realHand(u, { side: 'L', size: 0.3, skin: 'light', sleeve: 0x2c3e5c, cuff: 0xd9d2c2, arm: 0.34 });
  const hr = realHand(u, { side: 'R', size: 0.3, skin: 'light', sleeve: 0x2c3e5c, cuff: 0xd9d2c2, arm: 0.42 });
  group.add(hl.group, hr.group);

  const f1 = flame(u, 0.14, 0.26), f2 = flame(u, 0.12, 0.23); group.add(f1, f2);
  const g1 = glow(u, { color: 0xff8a2a, w: 0.75, power: 2.2 }), g2 = glow(u, { color: 0xff8a2a, w: 0.65, power: 2.2 }), wall = glow(u, { color: 0x8a3c10, w: 1.1, h: 1.0, power: 1.6 });
  wall.position.copy(L(0.82, 0.55, -0.4)); wall.renderOrder = 0; group.add(g1, g2, wall);
  const N = 34, sparks = many([[G.sphere(0.0052 * u, 0, 0, 0, 3.4, 0.55, 0.55), 0xffc050]], N, 1.6); sparks.userData.flies = true; group.add(sparks);
  const s1 = steam(u, { w: 0.14, h: 0.36, color: 0xc9c4bd }), s2 = steam(u, { w: 0.14, h: 0.32, color: 0xc9c4bd }); group.add(s1, s2);

  const dim = dimmer([tab, legs, can, box, match, hl.group, hr.group]);
  const fadeMatch = fader(match);
  const wick = V3([CX + 0.008, TOP + CANDLE.wick - 0.012, CZ + 0.03]);
  const Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const T = timeline(v, { lit: [1.2, 0.45], out: [7.85, 0.35], wick: [3.75, 0.6], low: [2.0, 1.1], home: [8.4, 1.1] });
    const burning = T.lit * (1 - T.out), second = T.wick * (1 - T.out);

    // the box in the left hand; it sinks a little once the match is lit
    const down = T.low - T.home;
    const bx = 0.435 - 0.045 * down, by = 0.53 - 0.13 * down, bz = 0.14, tilt = 0.09;
    box.position.copy(L(bx, by, bz)); box.rotation.set(0.42, 0, tilt);
    hl.pose(hl.pinch((BOX.d + 0.012) * u));
    hl.place({ at: L(bx - 0.075, by - 0.03, bz), by: 'pinch', fingers: [0.5, 0.85, 0], palm: [0.85, -0.5, 0] });

    // the match: [head x, head y, head z, dir x, dir y]  (dir: from the held end to the head)
    const sy = by + BOX.h / 2 + 0.012, sz = bz + 0.012;
    const P = keys(v, [[0, [0.56, 0.72, sz, -0.8, -0.6]], [0.3, [0.56, 0.72, sz, -0.8, -0.6]], [1.0, [0.37, 0.615, sz, -0.8, -0.6]],
      [1.1, [0.37, 0.61, sz, -0.8, -0.6]], [1.42, [0.55, 0.625, sz, -0.82, -0.56]], [1.9, [0.55, 0.72, sz, -0.9, -0.3]], [2.3, [0.55, 0.72, sz, -0.9, -0.3]],
      [3.4, [wick.x + 0.012, wick.y + 0.012, wick.z, -0.9, -0.42]], [4.4, [wick.x + 0.012, wick.y + 0.012, wick.z, -0.9, -0.42]],
      [5.25, [1.04, 0.72, 0.12, -0.12, 1]], [8.4, [1.04, 0.72, 0.12, -0.12, 1]], [9.4, [0.56, 0.72, sz, -0.8, -0.6]], [LOOP, [0.56, 0.72, sz, -0.8, -0.6]]]);
    d.set(P[3], P[4], 0).normalize();
    const head = L(P[0], P[1], P[2]), held = head.clone().addScaledVector(d, -(MATCH - 0.01) * u);
    const burnt = v < 9.0 ? 0.1 * between(v, 1.2, 2.4) + 0.9 * between(v, 2.4, 7.8) : 0;
    match.position.copy(held); match.quaternion.setFromUnitVectors(Y, d);
    const up = EASE.smooth(between(v, 4.4, 5.25)) - EASE.smooth(between(v, 8.4, 9.4));
    hr.pose(hr.pinch(0.02 * u));
    const fx = lerp(-0.75, -1, up), fy = lerp(-0.65, 0.12, up);
    hr.place({ at: held.clone().addScaledVector(d, 0.022 * u), by: 'pinch', fingers: [fx, fy, -0.15], palm: [lerp(-0.45, 0.05, up), lerp(-0.55, -0.75, up), lerp(0, -0.65, up)] });

    const tip = match.userData.top(burnt), flare = between(v, 1.18, 1.3) * (1 - between(v, 1.35, 1.75));
    const at = new THREE.Vector3(tip[0] * u, tip[1] * u, 0).applyQuaternion(match.quaternion).add(match.position);
    at.z += 0.014 * u; at.y -= 0.01 * u;
    f1.position.copy(at); f1.set(burning, ph, 0, flare);
    const w = L(wick.x, wick.y, wick.z); f2.position.copy(w); f2.set(second, ph, 4);

    const flick = 1 + 0.05 * Math.sin(ph * 6.2831853 * 37) + 0.04 * Math.sin(ph * 6.2831853 * 59);
    const reach = u * group.getWorldScale(size).x * 0.55;
    dim.lamp(0, toWorld(at), 1.7 * burning * flick * (1 + 0.5 * flare), reach); dim.lamp(1, toWorld(w), 1.3 * second * flick, reach);
    g1.position.copy(at); g1.position.y += 0.05 * u; g1.position.z -= 0.03 * u; g1.set(0.34 * burning * flick + 0.25 * flare);
    g2.position.copy(w); g2.position.y += 0.05 * u; g2.position.z -= 0.05 * u; g2.set(0.34 * second * flick);
    wall.set(0.3 * burning + 0.35 * second); back.set(1);
    const lit = Math.min(1, 0.72 * burning + 0.55 * second);
    dim(lit); match.userData.set(burnt, burning, lit);

    for (let i = 0; i < N; i++) {
      const born = 1.1 + 0.26 * rand(i, 1), a = (v - born) / (0.3 + 0.3 * rand(i, 2)), ang = 0.15 + 2.8 * rand(i, 3), sp = 0.12 + 0.2 * rand(i, 4);
      const x0 = 0.38 + 0.19 * between(born, 1.1, 1.42), on = a > 0 && a < 1, p = L(x0 + Math.cos(ang) * sp * a, sy - 0.008 + Math.sin(ang) * sp * a - 0.22 * a * a, sz + 0.05 + 0.06 * (rand(i, 5) - 0.5));
      sparks.set(i, p.x, p.y, p.z, on ? 1.1 * (1 - a) + 0.15 : 0, Math.atan2(Math.sin(ang) * sp - 0.44 * a, Math.cos(ang) * sp));
    }
    sparks.commit();
    const smoke = between(v, 7.95, 8.3) * (1 - between(v, 8.9, 9.5));
    s1.position.copy(at); s1.set(0.9 * smoke, ph * 6); s2.position.copy(w); s2.set(0.9 * smoke, ph * 6 + 0.4);
    fadeMatch(1 - between(v, 8.55, 8.95) + between(v, 9.05, 9.5));
  } };
}
export const SCENES = { 'q-match-candle': make };
