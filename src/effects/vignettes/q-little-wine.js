// ちょっと a little; a bit (w1163940): two great wine glasses on a white cloth. A waiter's bottle fills the left one nearly to
// the top; it moves to the right one, where the guest's thumb and finger show a tiny gap. One blink of a tip: a splash, a
// puddle as high as the gap. The guest's hand says enough and shows the gap again; the bottle leaves. Full, nearly empty and
// the two fingers are held (5.9 - 8.8 s); then both glasses empty softly. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow, glow, fader } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { glass, wine, stream, bottle, cloth, bowlR, FLOOR, BL } from './q-little-wine-parts.js';

const LOOP = 10, GY = 0.1, LX = 0.42, RX = 0.86, FULL = 0.62, LITTLE = FLOOR + 0.072;
const E = EASE.smooth, mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const t0 = new THREE.Group(); t0.name = 'set'; t0.position.copy(L(0, GY, 0)); t0.rotation.x = 0.17; group.add(t0);
  const P = (p) => new THREE.Vector3(p[0] * u, p[1] * u, p[2] * u);
  t0.add(cloth(u));
  const wines = [LX, RX].map((x) => {
    const g = glass(u); g.position.set(x * u, 0, 0); t0.add(g);
    const w = wine(u); g.add(w, w.line);
    const s = shadow(u, { w: 0.36, d: 0.26 }); s.position.set(x * u, 0.004 * u, 0); t0.add(s);
    return w;
  });
  const evening = glow(u, { color: 0xff9a50, w: 1.5, h: 1.1 }); evening.position.set(0.75 * u, 0.42 * u, -0.35 * u); t0.add(evening);
  const red = new THREE.MeshStandardMaterial({ color: 0x8c0a22, emissive: 0x80081f, emissiveIntensity: 0.6, roughness: 0.15 });
  const pour = stream(u, red), run = stream(u, red); t0.add(pour, run);
  const flask = bottle(u); t0.add(flask); const fadeFlask = fader(flask);
  const waiter = realHand(u, { side: 'R', size: 0.36, skin: 'light', sleeve: 0xf6f3ec, cuff: 0xcfc9bd, arm: 2.4 }); t0.add(waiter.group);
  const guest = realHand(u, { side: 'R', size: 0.43, skin: 'warm', sleeve: 0x2f5fae, cuff: 0xf2f2ee, arm: 0.8 }); t0.add(guest.group);
  waiter.group.traverse((o) => { if (o.name === 'sleeve-R') { o.material.emissiveIntensity = 0.36; o.material.transparent = false; } });
  const fadeW = fader(waiter.group), fadeG = fader(guest.group);
  // thumb and finger only, the rest curled away; turned so that the gap between them stands upright in the picture
  const gap = 0.074, sign = guest.pinch(0).slice(); sign.splice(3, 9, 1.5, 1.75, 0.95, 1.5, 1.78, 0.95, 1.48, 1.72, 0.95);
  sign[0] -= 0.42; sign[1] -= 0.1;                                                // the index lifts off the thumb: a little gap
  let turned = null;
  const upright = () => {
    if (turned) return turned;
    guest.pose(sign); guest.place({ by: 'wrist', fingers: [0, 1, 0], palm: [0, 0, 1] });
    const d = guest.point('index').sub(guest.point('thumb')).normalize(), f = guest.point('pinch').sub(guest.point('palm')).normalize();
    const basis = (a, b) => { const y = b.clone().addScaledVector(a, -b.dot(a)).normalize(); return new THREE.Matrix4().makeBasis(a, y, new THREE.Vector3().crossVectors(a, y)); };
    const R = basis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0.1, -0.12).normalize()).multiply(basis(d, f).transpose());
    return (turned = { fingers: new THREE.Vector3(0, 1, 0).applyMatrix4(R).toArray(), palm: new THREE.Vector3(0, 0, 1).applyMatrix4(R).toArray() });
  };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const s = (a, b) => E(between(v, a, b));
    // the bottle: where its mouth is, and how far it leans (1.57 = level)
    const come = s(0.1, 0.8), move = s(2.95, 3.7), leave = s(4.75, 5.6);
    let mouth = mix([0.8, 1.05, 0], [LX + 0.04, 0.845, 0], come);
    mouth = mix(mouth, [RX + 0.045, 0.835, 0], move); mouth[1] += Math.sin(Math.PI * move) * 0.14;
    mouth = mix(mouth, [1.12, 0.98, -0.05], leave);
    const lean = 1.2 + 0.68 * (s(0.7, 1.1) - s(2.45, 2.85)) + 0.66 * (s(3.95, 4.17) - s(4.3, 4.55)) - 0.2 * leave;
    flask.position.copy(P(mouth)); flask.rotation.z = lean;
    const here = s(0.1, 0.55) * (1 - s(5.0, 5.55));
    fadeFlask(here); fadeW(here);
    // the waiter's hand, low round the body
    const d = [Math.sin(lean), -Math.cos(lean), 0], up = [-d[1], d[0], 0];
    const hold = [mouth[0] + d[0] * 0.43, mouth[1] + d[1] * 0.43, mouth[2]];
    waiter.pose(waiter.grip(0.078 * u));
    waiter.place({ at: P(hold), by: 'grip', fingers: [-0.72, 0, 0.7], palm: up, elbow: P([hold[0] + 0.34, hold[1] - 0.1, -0.3]) });
    // wine
    const l = FLOOR + (FULL - FLOOR) * between(v, 1.05, 2.6) ** 0.8, r = lerp(FLOOR, LITTLE, s(4.17, 4.6));
    const drain = s(8.85, 9.65);
    const swirl = 0.022 * (s(1.05, 1.5) - s(2.55, 3.6)) + 0.004 * inOut(v, 3.4, 0.4, 5, 0.4);
    wines[0].fill(lerp(v < 1.05 ? FLOOR : l, FLOOR, drain), swirl, v * 8);
    wines[1].fill(lerp(r, FLOOR, drain), 0.016 * inOut(v, 4.17, 0.15, 4.5, 1.0), v * 13);
    // the streams: from the mouth down; then the splash that runs down the inside
    const fall = (x, y) => (k, o) => o.set(lerp(mouth[0] - 0.008, x, k ** 0.6), lerp(mouth[1] - 0.012, y, k ** 1.7), mouth[2]);
    if (v < 3.5) pour.run(fall(LX - 0.01, Math.max(FLOOR, l - 0.01)), between(v, 2.45, 2.75), between(v, 1.0, 1.2), 0.013, v * 22);
    else pour.run(fall(RX + 0.085, 0.56), between(v, 4.32, 4.52), between(v, 4.05, 4.18), 0.01, v * 22);
    const side = (k, o) => { const y = lerp(0.57, FLOOR + 0.012, k), a = 0.95 - 0.7 * k; return o.set(RX + (bowlR(y) - 0.006) * Math.cos(a), y, (bowlR(y) - 0.006) * Math.sin(a)); };
    run.run(side, between(v, 4.3, 4.95), between(v, 4.12, 4.5), 0.009, v * 9);
    // the guest's hand: the small gap, "enough", the gap again
    const rise = s(2.85, 3.55), stop = s(4.65, 5.0) - s(5.45, 5.85), gone = s(8.9, 9.55), nudge = bump(v, 6.3, 0.5) + bump(v, 7.1, 0.5);
    const pin = [1.125 + 0.2 * (1 - rise) + 0.14 * gone, (FLOOR + LITTLE) / 2 - 0.22 * (1 - rise) - 0.16 * gone + nudge * 0.006, 0.12];
    const hold2 = upright(); guest.pose(sign, 'flat', stop);
    const at = mix(pin, [1.14, 0.5, 0.14], stop);
    guest.place({ at: P(at), by: 'pinch', fingers: mix(hold2.fingers, [-0.5, 0.8, -0.35], stop), palm: mix(hold2.palm, [-0.55, -0.1, 0.82], stop), elbow: P([at[0] + lerp(0.34, 0.2, stop), at[1] - lerp(0.2, 0.34, stop) - 0.17 * Math.sin(Math.PI * stop), lerp(0.3, 0.55, stop)]) });
    fadeG(Math.min(rise * 1.6, 1) * (1 - gone));
    evening.set(0.2, 0);
  } };
}
export const SCENES = { 'q-little-wine': make };
