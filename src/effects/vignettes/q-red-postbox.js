// ポスト "postbox; mailbox" (w1125150): 手紙をポストに入れました. A wet street corner at dusk, the red pillar postbox in the middle.
// A hand brings a stamped letter (0.3-1.4), shows it (1.4-2.2), turns it to the slot (2.2-3.0), slides it in slowly (3.0-4.3),
// lets go; it drops inside (4.3-4.6); the box shivers and drops jump off its cap (4.6); two pats on the cap (5.4, 5.85);
// the hand leaves (6.1-6.8). Hold 6.8-9: the shining box in the lamp light, one last drop falling. Loop 9 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fader } from './scene-kit.js';
import { postbox, letter, street, floorY, R, SLOT_Y, TOP } from './q-red-postbox-parts.js';

const LOOP = 9, X = 0.66, YAW = 0.24;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const st = street(u); st.group.position.copy(L(0, 0, 0)); group.add(st.group);
  const pb = postbox(u); pb.group.position.copy(L(X, floorY(0), 0)); group.add(pb.group);
  const mail = letter(u); group.add(mail);
  const h = realHand(u, { side: 'R', size: 0.27, skin: 'light', sleeve: 0x2d3c55, cuff: 0xf2f2ee, arm: 0.55 }); group.add(h.group);
  const handFade = fader(h.group);
  // the slot's mouth and the way out of it
  const n = [Math.sin(YAW), 0, Math.cos(YAW)], P = [X + n[0] * (R + 0.024), floorY(0) + SLOT_Y, n[2] * (R + 0.024)];
  const out = (s, dy = 0) => [P[0] + n[0] * s, P[1] + dy, P[2] + n[2] * s];
  const qShow = new THREE.Quaternion().setFromEuler(new THREE.Euler(1.45, 0, 0.06));
  const qIn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.atan2(n[2], n[0])).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.55));
  const mix = (a, b, f) => a.map((x, i) => lerp(x, b[i], f));
  const v3 = new THREE.Vector3(), ax = new THREE.Vector3();
  const LOW = [1.18, 0.5, 0.28], SHOW = [0.82, 0.74, 0.27], CAP = [0.62, floorY(0) + TOP - 0.038, 0.09], AWAY = [1.22, 0.86, 0.22];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const come = EASE.smooth(between(v, 0.3, 1.4)), turn = EASE.smooth(between(v, 2.2, 3.1)), slide = EASE.smooth(between(v, 3.1, 4.2)), drop = between(v, 4.32, 4.58);
    const toCap = EASE.smooth(between(v, 4.55, 5.2)), leave = EASE.smooth(between(v, 6.1, 6.9));
    // the letter: its leading edge, and how far out of the slot it still is
    let s = lerp(0.05, -0.13, slide); s = lerp(s, -0.215, drop * drop);
    const lead = mix(mix(LOW, SHOW, come), out(s, 0.0), turn);
    lead[1] += 0.05 * Math.sin(Math.PI * turn);
    mail.position.copy(L(...lead)); mail.quaternion.slerpQuaternions(qShow, qIn, turn);
    mail.visible = v > 0.3 && v < 4.6;
    // the hand: pinching the letter's trailing edge, then to the cap, two pats, away
    ax.set(0.172 * u, 0, 0).applyQuaternion(mail.quaternion); v3.copy(mail.position).add(ax);
    const heldOut = L(...out(lerp(0.05, -0.13, slide) + 0.172));
    if (v > 4.3) v3.copy(heldOut).add(ax.set(n[0], 0.1, n[2]).multiplyScalar(0.07 * u * between(v, 4.3, 4.55)));
    const pat = bump(v, 5.25, 0.36) + bump(v, 5.7, 0.36), up = L(CAP[0], CAP[1] + 0.085 - 0.085 * Math.min(1, pat), CAP[2]);
    if (toCap > 0) { v3.lerp(up, toCap); v3.y += 0.1 * u * Math.sin(Math.PI * toCap); }
    if (leave > 0) v3.lerp(L(...AWAY), leave);
    const open = EASE.smooth(between(v, 4.3, 4.7));
    h.pose(h.pinch(0.012 * u), 'flat', open);
    const fing = mix(mix(mix([-1, 0.1, -0.05], [-n[0] - 0.55, 0.02, -n[2] + 0.45], turn), [-1, -0.16, -0.12], toCap), [-1, -0.1, -0.1], leave);
    const palm = mix(mix([0, -0.75, -0.65], [-0.15, -0.95, -0.25], turn), [0, -1, 0], toCap);
    h.place({ at: v3, by: 'pinch', fingers: fing, palm });
    handFade(Math.min(between(v, 0.3, 0.75), 1 - between(v, 6.45, 6.95)));
    mail.scale.setScalar(Math.max(0.01, between(v, 0.3, 0.6)));
    // thump: the box shivers, drops jump off the cap
    pb.group.rotation.z = 0.035 * wobble(v, 4.55, 0.7, 5) - 0.012 * (bump(v, 5.38, 0.2) + bump(v, 5.83, 0.2));
    pb.group.rotation.y = YAW; pb.group.scale.y = 1 - 0.012 * bump(v, 4.53, 0.25);
    pb.run(v, LOOP);
    for (let i = 0; i < 22; i++) {
      const late = i >= 12, t0 = late ? (i < 17 ? 5.42 : 5.88) : 4.57, f = (v - t0) / 0.6, a = rand(i, 1) * 6.28;
      const r = 0.15 + Math.max(0, f) * (0.07 + rand(i, 2) * 0.09), y = floorY(0) + 0.82 + (0.3 + rand(i, 3) * 0.25) * f - 0.6 * f * f;
      const q = L(X + Math.cos(a) * r, y, Math.sin(a) * r);
      st.splash.set(i, q.x - st.group.position.x, q.y - st.group.position.y, q.z - st.group.position.z, f > 0 && f < 1 ? (1 - f * 0.6) * (late ? 0.7 : 1) : 0);
    }
    // the last drop: it swells at the cap's rim, falls, rings on the pavement
    const g = between(v, 6.9, 7.6), fall = between(v, 7.6, 8.15), y = lerp(floorY(0) + 0.765 - 0.02 * g, floorY(0.205) + 0.01, fall * fall);
    const d = L(X - 0.1, y, 0.195), o = st.group.position;
    st.splash.set(21, d.x - o.x, d.y - o.y, d.z - o.z, v > 6.9 && fall < 1 ? 1.15 * g : 0);
    for (let i = 17; i < 21; i++) { const f = between(v, 8.15, 8.55), q = L(X - 0.1 + (i - 18.5) * 0.05 * f, floorY(0.2) + 0.008 + 0.09 * f * (1 - f), 0.2); if (v > 8) st.splash.set(i, q.x - o.x, q.y - o.y, q.z - o.z, f > 0 && f < 1 ? 1 - f : 0); }
    st.splash.commit();
    st.reds.set(0.7 + 0.1 * Math.sin(v / LOOP * 6.283 * 3));
    st.halo.set(0.66 + 0.05 * Math.sin(v / LOOP * 6.283 * 5));
  } };
}
export const SCENES = { 'q-red-postbox': make };
