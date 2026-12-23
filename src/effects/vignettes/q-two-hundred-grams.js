// グラム "gram" (w1046810): a butcher's marble counter and a fine brass balance, two small brass weights waiting on the
// right pan. A hand with tongs lays three marbled slices on the paper of the left pan (0.2 .. 4.1 s), the beam coming
// down a little with each; then one tiny piece, with great care (4.3 .. 6.4 s): the beam trembles, sinks by a hair and
// stands level (7 .. 9.1 s). The meat fades back to the tray and the loop starts again (10 s).
import * as THREE from 'three';
import { acts, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, shadow, fader } from './scene-kit.js';
import { marble, column, beamBar, hungPan, brassWeight, weightCase, meat, paper, tray, tongs, lamp } from './q-two-hundred-grams-parts.js';

const LOOP = 10, ARM = 0.27, PY = 0.47, DROP = 0.33, CX = 0.81, TY = 0.12, LEN = 0.22;
// where each piece waits on the tray and where it lies on the pan (from the pan's floor), with its lean toward the viewer
const FROM = [[0.3, 0.062, 0.08], [0.3, 0.05, 0.08], [0.3, 0.038, 0.08], [0.33, 0.042, 0.205]];
const TO = [[-0.055, 0.042, -0.035, 0.72, 0.1], [-0.015, 0.052, -0.005, 0.66, -0.12], [-0.05, 0.062, 0.03, 0.58, 0.05], [0.102, 0.03, 0.05, 0.5, 0.25]];
const GRAB = [0.6, 1.9, 3.2, 4.7], PUT = [1.45, 2.75, 4.05, 6.4];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const rig = new THREE.Group(); rig.name = 'rig'; rig.position.copy(L(CX, TY, 0)); rig.rotation.x = 0.2; group.add(rig);
  const put = (o, x, y, z = 0) => { o.position.set((x - CX) * u, y * u, z * u); rig.add(o); return o; };
  put(marble(u), CX, 0); put(column(u, PY), CX, 0, -0.01);
  const beam = put(beamBar(u, ARM), CX, PY, 0), panL = put(hungPan(u, 0.178, DROP), CX - ARM, PY), panR = put(hungPan(u, 0.12, DROP), CX + ARM, PY);
  const sheet = paper(u); sheet.position.y = (-DROP + 0.006) * u; panL.add(sheet);
  [[-0.038, 1.15], [0.042, 0.95]].forEach(([x, s]) => { const w = brassWeight(u, s); w.position.set(x * u, -DROP * u, 0); panR.add(w); });
  const dish = put(tray(u), 0.31, 0, 0.11); dish.scale.set(1.15, 1, 1.15); const box = put(weightCase(u), 1.3, 0, 0.11); box.rotation.y = -0.22;
  put(lamp(u), 1.38, 0, -0.17);
  const cut = meat(u), pieces = [cut(0.2, 0.135, 1), cut(0.185, 0.128, 2), cut(0.175, 0.125, 3), cut(0.056, 0.046, 4)];
  pieces.forEach((p) => { p.material = p.material.clone(); rig.add(p); });
  const fades = pieces.map((p) => fader(p));
  const nip = put(tongs(u, LEN), 0.3, 0.3, 0.2);
  const hand = realHand(u, { side: 'L', size: 0.27, skin: 'light', sleeve: 0xdfe6ee, cuff: 0x3b5a8c, arm: 0.36 }); group.add(hand.group);
  [[0.31, 0.11, 0.26, 0.2], [CX, 0, 0.32, 0.2], [1.3, 0.11, 0.32, 0.18], [1.38, -0.17, 0.2, 0.14]].forEach(([x, z, w, d]) => put(shadow(u, { w, d }), x, 0.003, z));
  const lit = glow(u, { color: 0xcfeee6, w: 0.95, h: 0.8, power: 1.7 }); put(lit, 1.0, 0.42, -0.2);

  // the tongs' tips, in rig units: [time, x, y, z]; panY at the moment of laying down comes from TO
  const floor = PY - DROP, home = [0.27, 0.36, 0.2], keys = [[0, ...home]];
  GRAB.forEach((g, i) => {
    const tiny = i === 3, [fx, fy, fz] = FROM[i], [tx, ty, tz] = TO[i], end = [CX - ARM + tx, floor + ty + [0.026, 0.018, 0.008, 0][i], tz];
    keys.push([g - 0.12, fx, fy + 0.006, fz], [g + 0.08, fx, fy + 0.006, fz], [g + (tiny ? 0.55 : 0.32), fx + 0.04, tiny ? 0.34 : 0.33, fz + 0.02], [g + (tiny ? 1.1 : 0.55), end[0], end[1] + (tiny ? 0.13 : 0.11), end[2] + 0.02], [PUT[i], ...end], [PUT[i] + (tiny ? 0.25 : 0.05), ...end]);
  });
  keys.push([7.35, 0.33, 0.37, 0.15], [8.2, ...home], [LOOP, ...home]);
  const tip = new THREE.Vector3(), dir = new THREE.Vector3(0.5, -0.82, -0.28).normalize(), up = dir.clone().negate();
  const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
  const path = (v) => { let i = 1; while (i < keys.length - 1 && keys[i][0] < v) i++; const a = keys[i - 1], b = keys[i], k = EASE.smooth(between(v, a[0], b[0])); return tip.set(lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k)); };
  const at = new THREE.Vector3(), fingers = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = EASE.smooth(between(v, 9.1, 9.9));
    let a = -0.17;
    [0.05, 0.048, 0.042, 0.03].forEach((s, i) => { a += s * EASE.back(between(v, PUT[i] - 0.1, PUT[i] + (i === 3 ? 0.9 : 0.4))); });
    a = lerp(a, -0.17, back) + 0.022 * wobble(v, 6.45, 1.2, 3.2) + 0.02 * (wobble(v, 1.45, 0.6, 3) + wobble(v, 2.75, 0.6, 3) + wobble(v, 4.05, 0.6, 3));
    beam.rotation.z = a; 
    const dx = Math.cos(a) * ARM, dy = Math.sin(a) * ARM;
    panL.position.set((-dx) * u, (PY - dy) * u, 0); panR.position.set(dx * u, (PY + dy) * u, 0);

    const holding = GRAB.findIndex((g, i) => v >= g && v < PUT[i] + 0.02);
    path(v);
    pieces.forEach((p, i) => {
      const [fx, fy, fz] = FROM[i], [tx, ty, tz, lean, yaw] = TO[i];
      // on the pan it rides with the pan; on the way it hangs from the tongs; at the end it fades and is back on the tray
      const onTray = v < GRAB[i] || v > 9.45, fade = v < 9.45 ? 1 - between(v, 9.1, 9.45) : between(v, 9.45, 9.9);
      let x = fx, y = fy, z = fz, rx = 0.12, ry = 0.05 * i;
      if (!onTray) {
        const k = EASE.smooth(between(v, GRAB[i], PUT[i])), lay = [CX - ARM + tx, PY - dy - DROP + ty, tz];
        if (v < PUT[i]) { const drop = EASE.smooth(between(v, PUT[i] - 0.3, PUT[i])); x = tip.x; y = tip.y - 0.012 * k; z = tip.z; x = lerp(x, lay[0], drop); y = lerp(y, lay[1], drop); z = lerp(z, lay[2], drop); rx = lerp(0.12, lean, k); ry = lerp(ry, yaw, k); }
        else { [x, y, z] = lay; rx = lean; ry = yaw; }
      }
      p.position.set((x - CX) * u, y * u, z * u); p.rotation.set(rx, ry, i === holding ? -0.18 * bump(v, GRAB[i], PUT[i] - GRAB[i]) : 0);
      fades[i](fade);
    });

    const open = 1 - GRAB.reduce((s, g, i) => s + Math.min(between(v, g - 0.1, g + 0.05), 1 - between(v, PUT[i], PUT[i] + 0.15)), 0);
    nip.position.set((tip.x - CX) * u, tip.y * u, tip.z * u); nip.quaternion.copy(turn); nip.open(open);
    // the fingers close on the two arms, two thirds of the way up
    at.copy(nip.position).addScaledVector(up, LEN * 0.72 * u).applyEuler(rig.rotation).add(rig.position);
    fingers.set(0.45, -0.74, -0.5).normalize();
    hand.pose(hand.pinch((0.032 + 0.008 * open) * u));
    hand.place({ at, by: 'pinch', fingers: [fingers.x, fingers.y, fingers.z], palm: [0.6, 0.1, -0.8], elbow: at.clone().addScaledVector(fingers, -0.6 * u) });
    lit.set(0.45);
  } };
}
export const SCENES = { 'q-two-hundred-grams': make };
