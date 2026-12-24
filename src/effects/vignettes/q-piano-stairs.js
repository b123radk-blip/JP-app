// 運ぶ to carry (w1172660): two movers in blue carry a black upright piano up an old stone stair, step by step; the view
// follows them (stair and houses scroll, one period = 5 treads and a landing, so the loop closes). LOOP 10 s:
// 0.2-1.0 a step, a white key plays by itself and they look at each other; 1.5-2.4 a step onto the landing; 2.5-3.1 set
// down; 3.2 wipe brows, cat hops to the wall; 3.8 the small one opens the lid, 4.2-5.2 three notes; 5.2-6.1 the tall one
// shakes his head and closes it; 6.2-6.7 up again, cat hops back; 6.8-8.2 two steps; 8.2-10.2 hold: heavy, knees bent.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { stairs, houses, piano, cat, strap, tread, P, H, RUN, RISE, BQ, PW, PH, POST } from './q-piano-stairs-parts.js';
const LOOP = 10, S0 = -0.30, XL = 0.39, XR = 1.19, PX = 0.78;
const smooth = (k) => EASE.smooth(Math.max(0, Math.min(1, k)));
// the ramp the feet follow: meets the tread tops in their middles
const ramp = (x) => { const m = Math.floor(x / P), r = x - m * P; return m * H + Math.max(0.035, Math.min(H, (r / RUN + 0.5) * RISE)); };
const camY = (s) => (ramp(XL + s) + ramp(XR + s)) / 2 - 0.26;
// heaves: [start, length, distance]
const HEAVES = [[0.2, 0.8, 0.4], [1.6, 0.8, 0.4], [6.8, 0.7, 0.48], [7.6, 0.7, 0.48]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.position.copy(L(0, 0, 0)); group.add(root);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const st = stairs(u), bg = houses(u), pn = piano(u), kitty = cat(u);
  root.add(st.mesh, bg.mesh, pn.g, kitty);
  const tall = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x2f6fd0, bottom: 0x24508f, shoes: 0x4a3428, cap: 0x1d3f80 });
  const small = toy(u, { age: 'adult', hair: 'bald-with-sides', hairColor: 'brown', outfit: 'sweater', top: 0x2f6fd0, bottom: 0x24508f, shoes: 0x4a3428, cap: 0x1d3f80, mustache: true, skin: 'warm' });
  tall.group.scale.set(0.88, 1.1, 0.88); small.group.scale.set(1.14, 0.77, 1.12);
  root.add(tall.group, small.group);
  const straps = [0, 1].map(() => [strap(u), strap(u)]); straps.flat().forEach((s) => root.add(s.mesh));
  const inv = new THREE.Matrix4();
  const toLocal = (m, p) => p.clone().applyMatrix4(inv.copy(m.group.matrix).invert());
  const toRoot = (m, p) => p.clone().applyMatrix4(m.group.matrix);
  const onPiano = (x, y, z) => V(x, y, z).applyMatrix4(pn.g.matrix);

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    let s = S0, walk = 0, phase = 0, effort = 0;
    HEAVES.forEach(([at, len, d], i) => { const k = between(v, at, at + len); s += d * smooth(k); walk += bump(v, at, len); phase += smooth(k); effort += wobble(v, at + len * 0.85, 0.6, 3); });
    const cy = camY(s);
    st.at(-s, -cy); bg.at(-s * BQ, -cy * BQ);
    const down = inOut(v, 2.55, 0.55, 6.2, 0.55), wipe = inOut(v, 3.15, 0.3, 3.75, 0.25);
    const bend = bump(v, 2.55, 0.8) + bump(v, 6.0, 0.8);
    const play = inOut(v, 3.75, 0.4, 5.3, 0.35), close = inOut(v, 5.3, 0.35, 6.0, 0.3);
    const lidOpen = inOut(v, 3.95, 0.35, 5.65, 0.35);
    const look1 = inOut(v, 0.95, 0.25, 1.45, 0.2);

    const fl = ramp(XL + s) - cy, fr = ramp(XR + s) - cy, lift = (k) => 0.018 * Math.sin(Math.PI * 2 * phase) * k;
    // the piano rests between the two pairs of hands, or flat on the landing
    const yl = lerp(fl + 0.33 + lift(walk), fl, down), yr = lerp(fr + 0.22 - lift(walk), fr, down);
    const tilt = Math.atan2(yr - yl, PW) + 0.03 * effort * (1 - down);
    pn.g.position.set(PX * u, (yl + yr) / 2 * u, 0); pn.g.rotation.z = tilt; pn.g.updateMatrix();
    pn.lid.rotation.x = -1.15 * lidOpen;
    const notes = bump(v, 4.3, 0.22) + bump(v, 4.62, 0.22) + bump(v, 4.94, 0.22);
    pn.key.position.y = (0.228 - 0.016 * Math.min(1, inOut(v, 1.0, 0.1, 1.35, 0.15) + notes)) * u;

    const movers = [
      { m: tall, x: XL - 0.0, feet: fl, dir: 1, end: -1, front: 'R', back: 'L' },
      { m: small, x: XR, feet: fr, dir: -1, end: 1, front: 'L', back: 'R' },
    ];
    movers.forEach((q, i) => {
      const { m, dir } = q, isSmall = i === 1;
      m.reset(); m.idle(time, LOOP);
      const px = isSmall ? lerp(q.x, 1.05, play) : q.x, pz = isSmall ? 0.14 * play : 0.0;
      m.group.position.set(px * u, q.feet * u, pz * u); m.group.rotation.y = dir * 0.8; m.group.updateMatrix();
      m.legs(phase * 1 + (isSmall ? 0.5 : 0), Math.min(1, walk));
      const carry = 1 - down;
      m.hop((-0.03 * carry - 0.035 * bend - 0.012 * Math.abs(effort)) * u);
      m.lean(0.06 * carry + 0.28 * bend + 0.12 * (isSmall ? inOut(v, 4.15, 0.2, 5.2, 0.2) : close));
      m.face(isSmall && v > 3.8 && v < 5.2 ? 'smile' : 'neutral', 1);
      m.blink(bump(v, isSmall ? 1.15 : 1.3, 0.2) + bump(v, isSmall ? 5.7 : 8.9, 0.2));
      // looks: at each other after the key plays by itself, at the keys, at the viewer in the hold
      const toViewer = -dir * 0.6;
      const hold = inOut(v, 8.5, 0.4, 9.7, 0.3);
      let yaw = lerp(-dir * 0.15, dir * 0.55, look1), pitch = -0.05 * carry;
      yaw = lerp(yaw, toViewer, hold);
      if (isSmall) { yaw = lerp(yaw, 0.2, play); pitch -= 0.3 * play; }
      else { const no = inOut(v, 5.0, 0.2, 5.7, 0.2); yaw = lerp(yaw, 0, no) + 0.55 * Math.sin((v - 5.0) * 10) * no; pitch -= 0.2 * inOut(v, 3.9, 0.4, 5.0, 0.3); }
      m.look(yaw, pitch);

      const free = Math.max(down, 0);
      const gripF = onPiano(q.end * (PW / 2 + 0.012), 0.0, 0.1), gripB = onPiano(q.end * (PW / 2 - 0.01), 0.008, -0.075);
      const holdK = Math.max(1 - between(v, 3.0, 3.25) + between(v, 6.0, 6.3), 0);
      m.arm(q.front, toLocal(m, gripF), holdK);
      m.arm(q.back, toLocal(m, gripB), holdK);
      if (wipe > 0) {
        const d = m.dims, sx = q.front === 'R' ? -1 : 1, sweep = lerp(-0.03, 0.07, between(v, 3.35, 3.75)) * sx;
        m.arm(q.front, new THREE.Vector3(sweep * u, d.neck + d.headY + 0.04 * u, d.headR + 0.015 * u), wipe);
      }
      if (isSmall && play > 0) {
        const lidAt = onPiano(0.17, PH - 0.01 + 0.13 * lidOpen, 0.09 - 0.05 * lidOpen);
        const n = bump(v, 4.3, 0.22) + bump(v, 4.62, 0.22) + bump(v, 4.94, 0.22);
        const keyAt = onPiano(pn.keyX + 0.012 * (between(v, 4.5, 4.62) + between(v, 4.82, 4.94) - 1), 0.262 - 0.03 * n, 0.16);
        const k = smooth(between(v, 4.05, 4.3));
        m.arm(q.front, toLocal(m, lidAt.lerp(keyAt, k)), inOut(v, 3.75, 0.25, 5.2, 0.3));
      }
      if (!isSmall && close > 0) m.arm(q.front, toLocal(m, onPiano(-0.14, PH + 0.02 + 0.13 * lidOpen, 0.08 - 0.05 * lidOpen)), close);

      // strap: from the underside of the end, over the shoulder
      const d = m.dims, sx = q.front === 'R' ? -1 : 1;
      const sh = toRoot(m, new THREE.Vector3(sx * 0.07 * u, d.neck - 0.045 * u - 0.04 * u * (1 - down), 0.085 * u));
      const loose = toRoot(m, new THREE.Vector3(sx * 0.05 * u, d.hip, 0.1 * u));
      straps[i][0].set(gripF.lerp(loose, smooth(between(v, 3.0, 3.25) - between(v, 6.0, 6.3))), sh);
      straps[i][1].set(sh, toRoot(m, new THREE.Vector3(-sx * 0.055 * u, d.hip + 0.03 * u, 0.082 * u)));
    });

    // the cat: on the lid, off to the wall while they rest, and back
    const off = smooth(between(v, 3.2, 3.75) - between(v, 6.15, 6.75));
    const onTop = onPiano(0.11, PH + 0.005, -0.01);
    const wall = V(1.08 - (S0 + 0.8) * BQ, POST - camY(S0 + 0.8) * BQ, -0.3);
    kitty.position.lerpVectors(onTop, wall, off);
    kitty.position.y += (bump(v, 3.2, 0.55) + bump(v, 6.15, 0.6)) * 0.13 * u;
    kitty.rotation.set(0, -0.15, tilt * (1 - off) * 0.5);
    kitty.scale.setScalar(1.1); kitty.scale.y *= 1 - 0.12 * Math.abs(effort) * (1 - off);
  } };
}
export const SCENES = { 'q-piano-stairs': make };
