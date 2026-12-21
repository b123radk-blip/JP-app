// 貸す (w1411160): a man lends his closed umbrella to a friend, who uses it in the rain and brings it back.
// Loop 9 s: 0-0.6 he holds it at REST by its hook; 0.6-1.0 he offers it; 1.0-1.4 she reaches;
// 1.4-1.8 both hold it; 1.8-2.2 he lets go; 2.2-3.0 they look at each other; 3.0-3.4 she raises it;
// 3.4-6.4 rain falls while she holds it raised and he waves at 4.3-5.1; 6.3-6.7 she lowers it;
// 6.7-7.9 he takes it back; 7.9-8.3 he draws it home; 8.3-9.0 rest, where it started.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';

// hook-ball targets (the umbrella's group is re-centred by the closed lean, so its origin is not the hook:
// measured hook offset from umb.position at rotation.y = pi is [0.154, 0.132, 0.111] * u)
const HOOK_OFF = [0.154, 0.132, 0.111];
const REST = [0.50, 0.60, 0.30], OFFERED = [0.66, 0.47, 0.14], RAISED = [0.72, 0.62, 0.24];
const SHAFT_DIR = new THREE.Vector3(0.64, 0.70, -0.52).normalize(); // hook -> tip, at rotation.y = pi

function lend(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const W = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const guy = actor('guy', ADULT * u), gal = actor('gal2', ADULT * u);
  guy.group.position.copy(W(0.36, 0, 0.16)); guy.group.rotation.y = 35 * Math.PI / 180;
  gal.group.position.copy(W(0.91, 0, 0.10)); gal.group.rotation.y = -25 * Math.PI / 180;
  const umb = OBJECTS['umbrella'](u, { closed: 1 }); umb.name = 'umbrella';
  const rain = many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24);
  rain.name = 'rain'; rain.userData.flies = true;
  group.add(guy.group, gal.group, umb, rain);
  const loop = 9;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const T = timeline(v, { offer: [0.6, 0.4], raise: [3.0, 0.4], lower: [6.3, 0.4], home: [7.9, 0.4] });
      guy.group.position.copy(W(0.36, 0, 0.16)); guy.group.rotation.y = 35 * Math.PI / 180;
      gal.group.position.copy(W(0.91, 0, 0.10)); gal.group.rotation.y = -25 * Math.PI / 180;
      guy.pose('Idle', t); gal.pose('Idle', t);
      const lkGuy = Math.max(inOut(v, 0.9, 0.4, 2.8, 0.4), inOut(v, 3.9, 0.4, 5.0, 0.4));
      const lkGal = Math.max(inOut(v, 1.3, 0.4, 2.8, 0.4), inOut(v, 4.4, 0.4, 5.6, 0.4));
      // umbrella path: the hook ball travels REST -> OFFERED -> RAISED -> OFFERED -> REST
      const hookT = W(...REST).lerp(W(...OFFERED), T.offer).lerp(W(...RAISED), T.raise).lerp(W(...OFFERED), T.lower).lerp(W(...REST), T.home);
      umb.position.set(hookT.x - HOOK_OFF[0] * u, hookT.y - HOOK_OFF[1] * u, hookT.z - HOOK_OFF[2] * u);
      umb.rotation.y = Math.PI;
      const guyToward = new THREE.Vector3(0.739, 0.676, 0).normalize();
      const kGuy = v < 1.4 ? 1 : (v < 6.7 ? 1 - between(v, 1.4, 1.8) : between(v, 6.7, 7.1));
      // hands aim in world space; hookT is in this group's local space (the effect root sits at a seat offset)
      const hookW = group.localToWorld(hookT.clone());
      if (kGuy > 0) guy.grip('L', group.localToWorld(hookT.clone().add(new THREE.Vector3(0.015, 0.015, 0.08).multiplyScalar(u))), guyToward, 0.09 * u, kGuy);
      const galToward = new THREE.Vector3(-0.45, 0.5, 0.8).normalize();
      const galCentre = group.localToWorld(hookT.clone().add(new THREE.Vector3(-0.06, 0, -0.02).multiplyScalar(u)));
      const kGal = v < 1.0 ? 0 : (v < 7.3 ? between(v, 1.0, 1.4) : 1 - between(v, 7.3, 7.7));
      if (kGal > 0) gal.grip('R', galCentre, galToward, 0.06 * u, kGal);
      guy.alive(v, { loop, seed: 1 }); guy.turn('Head', 0, 0.9 * lkGuy, 0);
      gal.alive(v, { loop, seed: 2 }); gal.turn('Head', 0, -1.1 * lkGal, 0);
      // he waves good-bye while watching her
      const kWave = inOut(v, 4.3, 0.4, 5.1, 0.4);
      if (kWave > 0) {
        const w = group.localToWorld(W(0.26, 0.76, 0.28)); w.x += 0.03 * Math.sin(v * 12) * kWave;
        guy.handTo('R', w, kWave, { out: 0.9, down: 0.4 });
      }
      // rain: drops fall and wrap (pure function of v), pool only 3.4-6.4
      rain.visible = v >= 3.4 && v < 6.4;
      if (rain.visible) for (let i = 0; i < 24; i++) {
        const ph = (Math.sin(i * 12.9898 + 3 * 78.233 + 0.5) * 43758.5453) % 1;
        const frac = 1 - (((v * 2 + ph) % 1 + 1) % 1); // falls, wraps
        rain.set(i, (0.85 + (i % 7) * 0.058) * u, (0.12 + frac * 0.4) * u, (-0.40 + (i % 5) * 0.062) * u, 1);
      }
      rain.commit();
    },
  };
}

export const SCENES = { 'q-lend': lend };
