// 貸す (kasu) "to lend": a man holds his closed umbrella out to a friend (0-1.8), she takes it and both hold it
// (1.4-1.8), he lets go (1.8-2.2), she raises it over her head as rain falls (3.0-6.3), he waves (4.3-5.1), she
// lowers it and he takes it back (6.3-7.9), he draws it home to his hand (7.9-8.3) and the loop rests. Loop 9 s.
import * as THREE from 'three';
import { acts, timeline, inOut, between } from './timeline.js';
import { actor, ADULT } from './model-kit.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { lerp, W } from './q-common.js';
import { rand } from './timeline.js';

const D = Math.PI / 180;
const SHAFT = new THREE.Vector3(0.698, 0.488, 0.550).normalize(); // hook -> tip at rotation.y = PI

function lend(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const guy = actor('guy', ADULT * u), gal = actor('gal2', ADULT * u);
  const gx = B.maxX + 0.34 * u, gz = 0.16 * u, cx = B.maxX + 0.91 * u, cz = 0.10 * u;
  const umb = OBJECTS['umbrella'](u, { closed: 1 }); umb.name = 'umbrella';
  const rain = many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24);
  rain.name = 'rain'; rain.userData.flies = true;
  const REST = new THREE.Vector3(B.maxX + 0.56 * u, floor + 0.24 * u, 0.20 * u);
  const OFFERED = new THREE.Vector3(B.maxX + 0.79 * u, floor + 0.268 * u, 0.230 * u);
  const RAISED = new THREE.Vector3(B.maxX + 0.84 * u, floor + 0.488 * u, 0.210 * u);
  guy.group.position.set(gx, floor, gz); guy.group.rotation.y = 35 * D;
  gal.group.position.set(cx, floor, cz); gal.group.rotation.y = -25 * D;
  group.add(guy.group, gal.group, umb, rain);
  const loop = 9;
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  return { group, step(t) {
    const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
    const T = timeline(v, { offer: [0.6, 0.4], raise: [3.0, 0.4], lower: [6.3, 0.4], home: [7.9, 0.4] });
    const pos = REST.clone().lerp(OFFERED, T.offer).lerp(RAISED, T.raise).lerp(OFFERED, T.lower).lerp(REST, T.home);
    umb.position.copy(pos); umb.rotation.y = Math.PI;
    const hook = new THREE.Vector3(pos.x - 0.154 * u, pos.y + 0.132 * u, pos.z - 0.110 * u);
    const herHook = hook.clone().addScaledVector(SHAFT, 0.05 * u);
    guy.pose('Idle', t); gal.pose('Idle', t);
    guy.group.position.set(gx, floor, gz); guy.group.rotation.y = 35 * D;
    gal.group.position.set(cx, floor, cz); gal.group.rotation.y = -25 * D;
    guy.alive(v, { loop, look: gal.group.position.clone().setY(floor + 0.5 * u), lookK: Math.max(inOut(v, 0.9, 0.4, 2.8, 0.4), inOut(v, 3.9, 0.4, 5.0, 0.4)) });
    gal.alive(v, { loop, look: guy.group.position.clone().setY(floor + 0.5 * u), lookK: Math.max(inOut(v, 1.3, 0.4, 2.8, 0.4), inOut(v, 4.4, 0.4, 5.6, 0.4)) });
    const gk = pre ? 1 : Math.max(inOut(v, 0, 0.4, 1.8, 0.4), inOut(v, 6.7, 0.4, 7.9, 0.4));
    if (gk > 0.01) guy.grip('L', hook, SHAFT, 0.03 * u, gk); else guy.handTo('L', P(0.421, 0.42, 0.087), 1);
    const wk = inOut(v, 4.3, 0.4, 5.1, 0.4);
    if (wk > 0.01) guy.handTo('R', P(0.26 + 0.03 * Math.sin(v * 12) * wk, 0.76, 0.28), wk);
    const hk = pre ? 0 : inOut(v, 1.0, 0.4, 7.4, 0.4);
    if (hk > 0.01) gal.grip('R', herHook, SHAFT, 0.03 * u, hk);
    const rk = pre ? 0 : between(v, 3.4, 3.6) * (1 - between(v, 6.2, 6.4));
    for (let i = 0; i < 24; i++) {
      const bx = B.maxX + (0.85 + (i % 7) * 0.058) * u, bz = (-0.40 + (i % 5) * 0.062) * u;
      const fall = 0.45 * u, yy = floor + 0.12 * u + fall - ((v * 0.9 * u + rand(i, 2) * fall) % fall);
      rain.set(i, bx, yy, bz, rk);
    }
    rain.commit();
  } };
}
export const SCENES = { 'q-lend': lend };
