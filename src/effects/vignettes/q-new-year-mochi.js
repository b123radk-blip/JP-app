// 正月 New Year (w1377030): New Year's morning in an old house. The first sun rises red over snow hills beyond the open
// door; in the alcove stand the two round offering cakes with their orange, pine and bamboo beside them; on a clay grill
// four square rice cakes. 10 s loop: 0.3-2.2 long chopsticks turn one (golden stripes); 2.2-3.4 the front left one
// cracks and swells into a white balloon, leans on its neighbour, 3.5-4.2 breathes out a little; 3.3-4.5 the next one
// follows; 4.3-5.6 the chopsticks lift the turned one, a long white thread stretches; 5.6-8.1 hold; 8.1-10 all settles.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { steam } from './scene-kit.js';
import { still } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';
import { house, tatami, view, sun, offering, kadomatsu, grill, cake, thread, CAKE, NET_Y } from './q-new-year-mochi-parts.js';

const LOOP = 10, TILT = 0.33;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  put(house(u), 0, 0, 0); put(view(u), 0, 0, 0);
  put(tatami(u), 0, 0, 0).rotation.x = 0.15;
  const red = put(sun(u), 0.86, 0.6, -0.455);
  put(offering(u), 0.475, 0.095, -0.2).scale.setScalar(1.06);
  put(kadomatsu(u), 0.24, 0.095, -0.24).scale.setScalar(1.08);
  const fire = put(grill(u), 0.915, 0.015, 0.08); fire.rotation.x = TILT; fire.scale.setScalar(1.08);
  const spots = [[-0.155, 0.045], [-0.02, -0.11], [0.05, 0.09], [0.182, -0.035]];
  const cakes = spots.map(([x, z], i) => { const c = cake(u, i, { striped: i === 3, swells: i === 0 || i === 2 }); c.position.set(x * u, (NET_Y + CAKE.h / 2) * u, z * u); c.rotation.y = [0.12, -0.2, -0.1, 0.15][i]; fire.add(c); return c; });
  const rest = cakes[3].position.clone();
  const pull = thread(u); fire.add(pull);
  const vapour = put(steam(u, { w: 0.46, h: 0.42, n: 3 }), 0.92, 0.33, 0.12);
  const hand = realHand(u, { side: 'R', size: 0.3, skin: 'light', sleeve: 0x2c3350, cuff: 0xf2f0ea, arm: 0.34 }); group.add(hand.group);
  const sticks = [0, 1].map(() => { const m = still(u, [[G.cyl(0.0042, 0.0075, 1, 0, 0.5, 0, 0, 0, 0, 12), 0xc9995c]], 'chopstick', { glow: 0.2 }); group.add(m); return m; });
  const Y = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), mid = new THREE.Vector3();
  const span = (m, from, to, thick) => { dir.subVectors(to, from); const l = dir.length(); m.position.copy(from); m.scale.set(thick, l / u, thick); m.quaternion.setFromUnitVectors(Y, dir.normalize()); };
  // a point of the grill (u) in the group's frame
  const onGrill = (p) => p.clone().multiply(fire.scale).applyEuler(fire.rotation).add(fire.position);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { go: [0.3, 0.6], turn: [1.0, 0.7], back: [1.95, 0.5], go2: [4.1, 0.6], lift: [4.85, 0.8], down: [8.1, 0.7], home: [8.95, 0.6], settle: [8.4, 1.3] });
    // the turned and lifted cake
    const hop = bump(v, 1.0, 0.75) * 0.11, up = T.lift - T.down, c3 = cakes[3];
    c3.position.set(rest.x + 0.005 * u * up, rest.y + (hop + 0.25 * up) * u, rest.z + 0.1 * u * up);
    c3.rotation.x = Math.PI * (T.turn + T.down) + 0.62 * up; c3.rotation.z = 0.24 * up + 0.04 * wobble(v, 5.65, 1, 1.6);
    c3.userData.stripes.material.opacity = Math.min(1, v / 0.4) * (1 - timeline(v, { f: [8.3, 0.5] }).f);
    // the balloons
    [[0, 2.2, 3.5, 1], [2, 3.3, 4.7, -0.35]].forEach(([i, at, out, side]) => {
      const c = cakes[i], P = c.userData.puff, grow = timeline(v, { g: [at, 1.15, 'back'] }).g, sigh = timeline(v, { s: [out, 0.8] }).s;
      const s = Math.max(0, grow * (1 - 0.14 * sigh + 0.025 * Math.sin(v * 3.4 + i) * (v > out + 0.8 ? 1 : 0)) * (1 - T.settle));
      P.visible = s > 0.03; P.scale.setScalar(Math.max(0.03, s));
      const lean = grow * sigh * (1 - T.settle);
      P.position.set(side * 0.03 * lean * u, (CAKE.h / 2 + c.userData.R * s * 0.6) * u, 0);
      P.rotation.set(0.12, 0, -side * 0.32 * lean + 0.12 * wobble(v, at + 0.7, 0.8, 1.8));
      c.scale.y = 1 - 0.12 * s;
    });
    cakes[1].position.x = (spots[1][0] + 0.012 * inOut(v, 3.6, 0.6, 8.4, 1)) * u;
    // the thread from the net to the lifted cake
    pull.visible = up > 0.04;
    if (pull.visible) {
      a.set(rest.x, NET_Y * u, rest.z); b.copy(c3.position); b.y -= CAKE.h * 0.3 * u; mid.lerpVectors(a, b, 0.5); mid.z += 0.025 * u * up; mid.x -= 0.012 * u * up;
      const thick = lerp(1.15, 0.8, up); span(pull.userData.a, a, mid, thick); span(pull.userData.b, b, mid, thick);
    }
    // the chopsticks: the tips hold the cake by its right edge
    const hover = L(1.17, 0.45, 0.16), grip = onGrill(c3.position).add(a.set(0.048 * u, 0, 0.012 * u)), seat = onGrill(rest).add(b.set(0.048 * u, 0, 0.012 * u));
    const tips = hover.clone();
    const k1 = T.go - T.back, k2 = T.go2 - T.home, holding = (v > 0.9 && v < 1.95) || (v > 4.7 && v < 8.8);
    if (v < 3) tips.lerp(holding ? grip : seat, k1); else tips.lerp(holding ? grip : seat, k2);
    const shut = Math.max(inOut(v, 0.75, 0.2, 1.95, 0.2), inOut(v, 4.55, 0.2, 8.8, 0.2));
    hand.pose(hand.sticks(lerp(0.064, CAKE.h * 0.95, shut) * u));
    hand.placeSticks({ at: tips, along: [-1, -0.34, -0.22], up: [0, 1, 0.1], elbow: tips.clone().add(mid.set(0.7 * u, -0.1 * u, 0.42 * u)) });
    sticks.forEach((m, i) => { const l = hand.stick(i); span(m, l.from, l.to, 1); });
    // fire, steam and the sun
    fire.userData.ember.color.setHex(0xff6a1e).multiplyScalar(0.9 + 0.1 * Math.sin((t / LOOP) * Math.PI * 14));
    fire.userData.heat.set(0.3 + 0.04 * Math.sin((t / LOOP) * Math.PI * 10), 0);
    vapour.set(0.25 + 0.6 * inOut(v, 2.6, 1.2, 8.3, 1.4), (t / LOOP) % 1);
    const rise = inOut(v, 0, 6.5, 8.3, 1.7);
    red.position.copy(L(0.86, 0.555 + 0.085 * rise, -0.438 - 0.012 * 1)); red.position.z = -0.457 * u;
    red.userData.glow.set(0.55 + 0.2 * rise, 0);
  } };
}
export const SCENES = { 'q-new-year-mochi': make };
