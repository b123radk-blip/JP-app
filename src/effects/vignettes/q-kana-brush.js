// 平仮名 hiragana (w1507090): a big brush, on its own, leaves the ink stone and writes あ い う on a long cream sheet:
// round wet strokes that swell and thin, then dry matt; a red seal is pressed beside them. Loop 10 s: 0-0.9 dip and
// lift; 0.9-5.9 the seven strokes; 6.0-7.3 the seal; 7.0-9.2 the three letters rest; 9.2-10 the ink fades away.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { writing, paper, desk, inkstone, brush, sealStamp, sealMark } from './q-kana-brush-parts.js';

const LOOP = 10, TILT = -0.2;
const P = new THREE.Vector3(0.79, 0.455, -0.03);                  // middle of the sheet (plan)
const TIMES = [[0.95, 1.4], [1.6, 2.05], [2.25, 3.15], [3.5, 3.95], [4.15, 4.5], [4.85, 5.15], [5.35, 6.0]];
const SEAL = [0.49, -0.17];                                       // on the sheet

// a point on the sheet (x, y, out of the paper) -> plan
const onSheet = (x, y, z) => new THREE.Vector3(P.x + x, P.y + y * Math.cos(TILT) - z * Math.sin(TILT), P.z + y * Math.sin(TILT) + z * Math.cos(TILT));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);

  const sheet = paper(); sheet.position.copy(P); sheet.rotation.x = TILT; root.add(sheet);
  const strokes = writing(); strokes.forEach((s) => sheet.add(s.mesh));
  const mark = sealMark(); mark.position.set(SEAL[0], SEAL[1], 0); mark.rotation.z = -0.05; sheet.add(mark);
  const table = desk(); table.position.set(0.79, 0.085, 0.04); table.rotation.x = 0.2; root.add(table);
  const stone = inkstone(); stone.position.set(1.27, 0.14, 0.2); stone.rotation.x = 0.42; root.add(stone);
  const pen = brush(), stamp = sealStamp(); root.add(pen, stamp);
  const under = shadow(1, { w: 0.14, d: 0.08 }); root.add(under.mesh || under);
  const light = glow(1, { color: 0xffe3b0, w: 1.6, h: 1.0 }); (light.mesh || light).position.set(0.82, 0.5, -0.2); root.add(light.mesh || light);

  const dip = new THREE.Vector3(1.295, 0.17, 0.215), up = new THREE.Vector3(0, 1, 0);
  const tipOn = (i, k) => { const [x, y] = strokes[i].at(k); return onSheet(x, y, 0.006); };
  const q = new THREE.Quaternion(), dir = new THREE.Vector3(), tmp = new THREE.Vector3();
  const travel = (a, b, k, lift) => { const e = EASE.smooth(k); tmp.lerpVectors(a, b, e); const h = Math.sin(Math.PI * e) * lift; tmp.y += h * 0.35; tmp.z += h; return tmp; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const fade = 1 - between(v, 9.25, 9.85);
    strokes.forEach((s, i) => {
      const [a, b] = TIMES[i];
      s.u.uProg.value = EASE.smooth(between(v, a, b));
      s.u.uWet.value = 1 - between(v, b + 0.7, b + 1.9);
      s.u.uFade.value = fade;
    });
    // the brush
    const N = TIMES.length, last = TIMES[N - 1][1];
    let at = dip;
    if (v < 0.35) at = tmp.copy(dip).setY(dip.y - 0.012 * Math.sin(Math.PI * v / 0.35));
    else if (v < TIMES[0][0]) at = travel(dip, tipOn(0, 0), between(v, 0.35, TIMES[0][0]), 0.14);
    else if (v <= last) {
      for (let i = 0; i < N; i++) {
        const [a, b] = TIMES[i];
        if (v >= a && v <= b) { at = tipOn(i, EASE.smooth(between(v, a, b))); break; }
        if (i < N - 1 && v > b && v < TIMES[i + 1][0]) { at = travel(tipOn(i, 1), tipOn(i + 1, 0), between(v, b, TIMES[i + 1][0]), 0.07); break; }
      }
    } else if (v < 6.5) at = travel(tipOn(N - 1, 1), dip, between(v, last, 6.5), 0.14);
    pen.position.copy(at);
    const sway = v > 0.9 && v < last ? Math.sin(v * 5) * 0.06 : 0;
    const home = v < 0.9 ? 1 - between(v, 0.35, 0.9) : between(v, last, 6.5);
    dir.set(lerp(0.5, 0.12, home) + sway, lerp(0.72, 0.86, home), 0.48).normalize(); pen.quaternion.copy(q.setFromUnitVectors(up, dir));
    // the seal: comes down, presses, lifts off and goes
    const down = EASE.smooth(between(v, 6.4, 6.82)), off = EASE.smooth(between(v, 7.05, 7.6));
    const hover = 0.2 * (1 - down) + 0.24 * off, size = Math.min(between(v, 6.3, 6.55), 1 - between(v, 7.3, 7.65));
    stamp.visible = size > 0.001; stamp.scale.setScalar(Math.max(0.001, size));
    stamp.position.copy(onSheet(SEAL[0] + hover * 0.25, SEAL[1] + hover * 0.6, 0.006 + hover * 0.5));
    stamp.quaternion.copy(q.setFromUnitVectors(up, dir.set(0.1, 0.45, 0.89).normalize()));
    const printed = v >= 6.85 ? fade : 0;
    mark.visible = printed > 0.001; mark.children.forEach((c) => { c.material.opacity = printed; });
    const sh = under.mesh || under; sh.position.set(1.27, 0.118, 0.215); under.set(0.7, 0);
    light.set(0.22, v / LOOP);
  } };
}
export const SCENES = { 'q-kana-brush': make };
