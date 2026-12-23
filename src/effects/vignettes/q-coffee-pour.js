// コーヒー coffee (w1049180): pour-over coffee on a dark wooden counter. A glass mug carries a ceramic cone with paper and
// ground coffee. 10 s loop: 0-1.3 a right hand brings in a black gooseneck kettle; 1.3-4.3 it pours in small circles, the
// grounds darken, swell and foam, a dark thread runs into the mug; 4.3-5.3 the kettle leaves; 5.4-7.6 the hand takes the
// cone off and sets it aside; 7-9.5 the full steaming mug with its golden rim, beside the beans; 9.5-10 a soft fade.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { TOP, MH, FULL, LOW, CONE, CONE_GRIP, SPOUT, counter, glassMug, coffee, cone, kettle, beans, stream, steam, fader } from './q-coffee-pour-parts.js';

const LOOP = 10, MX = 0.6, CY = TOP + MH;          // mug middle, the height of its rim (where the cone stands)
const ASIDE = [1.18, TOP + 0.04, -0.16];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z = 0) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const top = at(counter(u), 0.8, 0, -0.05);
  const cup = at(glassMug(u), MX, TOP), brew = coffee(u); at(brew.group, MX, TOP);
  const drip = cone(u); at(drip, MX, CY);
  const spots = [];
  [[0.27, 0.19], [0.34, 0.23], [0.41, 0.2], [0.22, 0.24], [0.3, 0.27], [0.38, 0.29], [0.19, 0.15], [0.33, 0.16]].forEach(([x, z]) => spots.push([x, z, 0]));
  spots.push([0.3, 0.22, 0.04], [0.37, 0.23, 0.038], [0.33, 0.21, 0.075], [0.94, 0.25, 0], [1.02, 0.2, 0], [0.5, 0.28, 0]);
  const pile = beans(u, spots); at(pile, 0, 0, 0);
  const pot = kettle(u); group.add(pot);
  const hand = realHand(u, { side: 'R', size: 0.36, skin: 'warm', sleeve: 0x6b7a3a, cuff: 0x5a672f, arm: 0.5 }); group.add(hand.group);
  const water = stream(u, 0xd6eaf0, 0.01, 'water'), thread = stream(u, 0xb87236, 0.019, 'drip', 0.25); group.add(water, thread);
  const hot = steam(u, 0.46, 0.62, 3, 'steam'), bloomSteam = steam(u, 0.3, 0.3, 3, 'bloomsteam'); at(hot, MX, TOP + FULL + 0.02, 0.05); at(bloomSteam, MX, CY + 0.36, 0.1);
  const fade = [top, cup, brew.group, drip, pile].map(fader), potFade = fader(pot), handFade = fader(hand.group);

  const P = new THREE.Vector3(), A = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  // the hand round an upright bar at plan point (x, y, z), tipped by `a` (+ = the spout side goes down)
  const hold = (x, y, z, a, open) => {
    hand.pose(hand.grip(0.023 * u), 'relaxed', open);
    const f = new THREE.Vector3(-0.8, 0, -0.6).applyAxisAngle(Z, a), palm = new THREE.Vector3(-0.6, 0, 0.8).applyAxisAngle(Z, a);
    const grip = L(x, y, z), elbow = new THREE.Vector3(0.7, -0.22, 0.55).applyAxisAngle(Z, a * 0.75).multiplyScalar(u).add(grip);
    hand.place({ at: grip, by: 'grip', fingers: f, palm, elbow });
  };

  return { group, step(t) {
    const S = acts(ctx, t, LOOP), v = S.u < 0 ? 0 : S.v, e = EASE.smooth;
    const all = Math.min(between(v, 0, 0.45), 1 - between(v, 9.5, 9.98));
    for (const f of fade) f(all);

    // the kettle: in, pour in circles, out
    const come = e(between(v, 0.1, 1.2)), leave = e(between(v, 4.45, 5.3)), tip = e(between(v, 1.05, 1.5)) - e(between(v, 4.15, 4.6));
    const a = 0.3 * tip, turn = (v - 1.3) * Math.PI * 2 / 1.1, ring = 0.03 * inOut(v, 1.3, 0.5, 3.8, 0.4);
    // where the handle must be for the tipped spout to hang over the grounds
    const gx = MX - (Math.cos(a) * SPOUT[0] - Math.sin(a) * SPOUT[1]), gy = CY + 0.555 - (Math.sin(a) * SPOUT[0] + Math.cos(a) * SPOUT[1]);
    const away = 1 - come + leave;
    const kx = gx + ring * Math.cos(turn) + 0.4 * away, ky = gy + 0.14 * away, kz = ring * Math.sin(turn);
    const kShow = Math.min(all, between(v, 0.1, 0.6), 1 - between(v, 4.85, 5.3));
    pot.position.copy(L(kx, ky, kz)); pot.rotation.z = a; potFade(kShow);

    // then the cone: the hand comes for its handle, lifts it off and sets it aside
    const reach = e(between(v, 5.35, 5.95)), lift = e(between(v, 6.05, 6.5)), over = e(between(v, 6.3, 7.05)), down = e(between(v, 6.75, 7.2)), quit = e(between(v, 7.3, 8));
    const cx = lerp(MX, ASIDE[0], over), cy = lerp(CY + 0.14 * lift, ASIDE[1], down), cz = lerp(0, ASIDE[2], over);
    drip.position.copy(L(cx, cy, cz));
    if (v < 5.32) { hold(kx, ky, kz, a, 0); handFade(kShow); }
    else {
      const out = 1 - reach + quit;
      hold(cx + CONE_GRIP[0] + 0.02 + 0.28 * out, cy + CONE_GRIP[1] + 0.05 * out, cz + 0.06 * quit, 0, Math.max(1 - e(between(v, 5.8, 6.05)), e(between(v, 7.2, 7.45))));
      handFade(Math.min(between(v, 5.35, 5.75), 1 - between(v, 7.55, 8)));
    }

    // water from the spout, the bloom, coffee dripping through, the level
    const soak = e(between(v, 1.6, 3)), swell = e(between(v, 1.6, 2.8)) - 0.45 * e(between(v, 4.4, 5.6));
    drip.userData.bloom(soak, swell, soak * (1 - 0.6 * between(v, 4.4, 6)), t / LOOP * 4);
    P.set(SPOUT[0], SPOUT[1], 0).multiplyScalar(u).applyAxisAngle(Z, a).add(pot.position);
    const w = water.material.uniforms; w.uA.value.copy(P); w.uB.value.copy(L(MX + 0.6 * ring * Math.cos(turn), CY + (0.33 + 0.045 * swell) * CONE, 0.6 * ring * Math.sin(turn)));
    w.uHead.value = between(v, 1.35, 1.6); w.uTail.value = between(v, 4.15, 4.4); w.uT.value = t * 3; water.visible = v > 1.35 && v < 4.4;
    const level = lerp(LOW, FULL, e(between(v, 1.9, 5.5)));
    brew.set(level); brew.top.uF.value = between(v, 2.4, 4.5);
    const d = thread.material.uniforms; d.uA.value.copy(L(MX, CY - 0.03, 0)); d.uB.value.copy(L(MX, TOP + level, 0));
    d.uHead.value = between(v, 1.9, 2.15); d.uTail.value = between(v, 5.45, 5.75); d.uT.value = t * 3; d.uW.value = 0.002 * u; thread.visible = v > 1.9 && v < 5.75;
    hot.material.uniforms.uT.value = t / LOOP * 4; hot.material.uniforms.uO.value = all * between(v, 6.1, 7.4); hot.visible = v > 6.1;
    bloomSteam.material.uniforms.uT.value = t / LOOP * 5; const bs = inOut(v, 1.6, 0.8, 5, 0.7); bloomSteam.material.uniforms.uO.value = 0.7 * bs; bloomSteam.visible = bs > 0.01;
  } };
}
export const SCENES = { 'q-coffee-pour': make };
