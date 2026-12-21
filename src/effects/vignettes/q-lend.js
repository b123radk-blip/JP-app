// 貸す (w1411160): a man lends his closed umbrella to a friend, who uses it in the rain and brings it back.
// Loop 9 s: 0-0.6 he holds it at REST by its hook; 0.6-1.0 he offers it; 1.0-1.4 she reaches;
// 1.4-1.8 both hold it; 1.8-2.2 he lets go; 2.2-3.0 they look at each other; 3.0-3.4 she raises it;
// 3.4-6.4 rain falls while she holds it raised and he waves at 4.3-5.1; 6.3-6.7 she lowers it;
// 6.7-7.9 he takes it back; 7.9-8.3 he draws it home; 8.3-9.0 rest, where it started.
// Umbrella origin and palm points are the layout's (plans/qwen/qplans/166-kasu/layout.json), which
// plan_check measured: his left palm and her right palm rest on the hook, never inside the furl.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';

// umbrella origin (pivot) by beat, and the palms that hold it (layout palm points, in u)
const REST = [0.44, 0.24, 0.20], OFFERED = [0.61, 0.34, 0.32], RAISED = [0.60, 0.55, 0.45];
const PALM_GUY_REST = [0.409, 0.442, 0.07], PALM_GUY_OFFERED = [0.53, 0.403, 0.21];
const PALM_GAL_OFFERED = [0.92, 0.464, 0.055], PALM_GAL_RAISED = [0.903, 0.68, 0.182];

function lend(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const W = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const guy = actor('guy', ADULT * u), gal = actor('gal2', ADULT * u);
  guy.group.position.copy(W(0.34, 0, 0.16)); guy.group.rotation.y = 35 * Math.PI / 180;
  gal.group.position.copy(W(0.91, 0, 0.10)); gal.group.rotation.y = -25 * Math.PI / 180;
  const umb = OBJECTS['umbrella'](u, { closed: 1 }); umb.name = 'umbrella';
  const umbLeanX = umb.rotation.x, umbLeanZ = umb.rotation.z;
  const TILT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.349);
  const rain = many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24);
  rain.name = 'rain'; rain.userData.flies = true;
  group.add(guy.group, gal.group, umb, rain);
  const loop = 9;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      const T = timeline(v, { offer: [0.6, 0.4], raise: [3.0, 0.4], lower: [6.3, 0.4], home: [7.9, 0.4], release: [1.8, 0.4], retake: [6.7, 0.4] });
      guy.group.position.copy(W(0.34, 0, 0.16)); guy.group.rotation.y = 35 * Math.PI / 180;
      gal.group.position.copy(W(0.91, 0, 0.10)); gal.group.rotation.y = -25 * Math.PI / 180;
      guy.pose('Idle', t); gal.pose('Idle', t);
      const lkGuy = Math.max(inOut(v, 0.9, 0.4, 2.8, 0.4), inOut(v, 3.9, 0.4, 5.0, 0.4));
      const lkGal = Math.max(inOut(v, 1.3, 0.4, 2.8, 0.4), inOut(v, 4.4, 0.4, 5.6, 0.4));
      guy.alive(v, { loop, seed: 1 }); guy.turn('Head', 0, 0.9 * lkGuy, 0);
      gal.alive(v, { loop, seed: 2, k: 1 - 0.5 * (between(v, 6.4, 6.8) - between(v, 7.9, 8.3)) }); gal.turn('Head', 0, -1.1 * lkGal, 0);
      // umbrella path: origin REST -> OFFERED -> RAISED -> OFFERED -> REST, hook toward the owner
      umb.position.copy(W(...REST).lerp(W(...OFFERED), T.offer).lerp(W(...RAISED), T.raise).lerp(W(...OFFERED), T.lower).lerp(W(...REST), T.home));
      umb.rotation.set(umbLeanX, Math.PI, umbLeanZ); umb.quaternion.premultiply(TILT);
      // palms follow the same beats as the umbrella they hold
      // handTo works in world space, W is group-local: convert (the effect group sits at a seat offset)
      const guyPalm = group.localToWorld(W(...PALM_GUY_REST).lerp(W(...PALM_GUY_OFFERED), T.offer).lerp(W(...PALM_GUY_REST), T.release).lerp(W(...PALM_GUY_OFFERED), T.retake).lerp(W(...PALM_GUY_REST), T.home));
      guy.handTo('L', guyPalm, 1);
      const kGal = THREE.MathUtils.clamp(between(v, 1.0, 1.4) - between(v, 8.0, 8.4), 0, 1);
      if (kGal > 0) { // her right palm on the furl's axis point, 0.105u out: the fist rests on the shell, never in it
        const centre = group.localToWorld(umb.position.clone().add(new THREE.Vector3(0.068, 0.163, -0.11).multiplyScalar(u)));
        gal.grip('R', centre, new THREE.Vector3(-0.376, -0.137, 0.9).normalize(), (0.13 + 0.025 * (1 - inOut(v, 3.0, 0.4, 6.3, 0.4))) * u, kGal, { out: 1.2, down: 0.4 });
      }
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
