// 傘 (plans/qwen/queue/030, card 傘 w1301940): a girl lifts her umbrella and opens it over her head, the rain bounces off
// the canopy and she stays dry, then the rain stops and she closes it. Loop 8 s:
//   0-0.5   Idle, umbrella closed and hanging down by her side. No rain yet.
//   0.5     rain starts (fades in over 0.3 s); 0.5-1.8 she hunches, her left hand over her head, rain falling on her.
//   1.0-1.8 she swings the closed umbrella up (the grip follows), her left hand comes down.
//   1.8-2.4 the canopy opens.
//   2.4-6.4 the rain bounces off the canopy; she sways happily, holding it up.
//   6.4-6.9 the rain stops (fades out).
//   6.9-7.4 the canopy closes; 7.4-8.0 she lowers it back down by her side (loop ends where it started).
// The umbrella is one group whose pivot is the bottom of the shaft (the handle): the right hand grips the handle every
// frame (palm against it, never through it), the shaft passes beside her head (never through it), and the open canopy sits
// over her head. The rain is many() raindrops; a drop over the canopy stops at the canopy's top and splashes instead of
// falling on.
import * as THREE from 'three';
import { acts, timeline, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { many, DROP } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { ADULT } from './q-common.js';

const W = new THREE.Vector3(), W2 = new THREE.Vector3(), CC = new THREE.Vector3();

function umbrellaScene(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const X = (x) => B.maxX + x * u;
  const who = actor('gal2', ADULT * u);
  const gx = X(0.62);                                          // the girl's feet: x 0.62, z 0, facing the learner
  // the umbrella: pivot at the bottom of the shaft (the handle). handle -> shaft (0.62u up) -> canopy (cone near the top)
  const handle = solidProp([[G.torus(0.035 * u, 0.012 * u, Math.PI * 1.4, 0, 0, 0, Math.PI * 0.15), 0x4a2a18]], 0.25);
  const shaft = solidProp([[G.cyl(0.01 * u, 0.01 * u, 0.62 * u, 0, 0.345 * u, 0), 0x303030]], 0.2);
  const canopy = solidProp([[G.cone(0.38 * u, 0.12 * u, 0, 0, 0), 0xd03040]], 0.45);   // cone at its own origin; positioned up the shaft
  canopy.position.set(0, 0.62 * u, 0);                                                    // rim just below the shaft's top
  handle.name = 'handle'; shaft.name = 'shaft'; canopy.name = 'canopy';
  const umbrella = new THREE.Group(); umbrella.name = 'umbrella';
  umbrella.add(handle, shaft, canopy);
  const rain = many(DROP(u), 60, 0.9); rain.name = 'rain';
  group.add(who.group, umbrella, rain);
  // each drop's own randomness: its x, z, phase, speed (a pure function of its index)
  const rnd = (i, a, b) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return a + (b - a) * (s - Math.floor(s)); };
  const drops = [];
  for (let i = 0; i < 60; i++) drops.push({ x: rnd(i + 1, 0.05, 1.15), z: rnd(i + 7, -0.2, 0.3), ph: rnd(i + 3, 0, 1), sp: rnd(i + 5, 0.85, 1.15) });
  const loop = 8;
  // the grip: down (closed, by her side) and up (canopy over her head); hand point and the shaft's lean (rotation z)
  const handDown = new THREE.Vector3(X(0.42), floor + 0.40 * u, 0.06 * u), handUp = new THREE.Vector3(X(0.42), floor + 0.58 * u, 0.06 * u);
  const leanUp = 0.14;                                        // radians: the shaft leans in so the canopy sits over the head
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? -1 : A.v;
      const T = timeline(v, { swing: [1.0, 0.8], open: [1.8, 0.6], close: [6.9, 0.5], lower: [7.4, 0.6] });
      who.pose('Idle', t);
      // happy sway while the umbrella is up
      const sway = 0.04 * Math.sin(v * 2.2) * between(v, 2.4, 2.8) * (1 - between(v, 6.4, 6.9));
      who.group.position.set(gx + sway * u, floor, 0); who.group.rotation.y = 0;
      // umbrella: swings up 1.0-1.8, canopy opens 1.8-2.4, closes 6.9-7.4, lowers back 7.4-8.0
      const up = T.swing * (1 - T.lower);                    // 0 closed-and-down, 1 open-and-up
      const open = T.open * (1 - T.close);                   // canopy radius scale: 0.12 closed, 1 open
      const hand = W.copy(handDown).lerp(handUp, up);
      umbrella.position.copy(hand);
      umbrella.rotation.z = -leanUp * up;                    // lean in over her head (toward +x) as it comes up
      const rs = 0.12 + 0.88 * open;                         // canopy radius scale: 0.12 closed, 1 open
      canopy.scale.set(rs, 2.5 - 1.5 * open, rs);            // closed: narrow, 2.5x taller; open: full
      // grip the handle: the palm against it, the shaft's up direction is `toward` the shaft from the handle
      const gripK = pre ? A.setup : 1;
      W.copy(hand);                                          // the handle: the palm rests against it from the front
      who.grip('R', group.localToWorld(W.clone()), W2.set(1, 0.05, 0.3).normalize(), 0.012 * u, gripK, { out: 0.4, down: 0.5 });
      // her left hand over her head while the rain falls on her, then down
      const cover = between(v, 0.5, 0.8) * (1 - between(v, 1.0, 1.4));
      who.handTo('L', who.local(0.16, 0.9, 0.02), cover, { out: 0.4, down: 0.4 });
      // the canopy's cone centre in world space (for the rain test) and its radius now
      umbrella.updateMatrixWorld(true);
      CC.set(0, 0.62 * u, 0).applyEuler(umbrella.rotation).add(umbrella.position);   // cone centre, group space
      const crOpen = 0.38 * u * rs;
      // the rain: fades in 0.5-0.8, out 6.4-6.7; a drop over the open canopy stops at the canopy's top and splashes
      const rainOn = pre ? 0 : between(v, 0.5, 0.8) * (1 - between(v, 6.4, 6.7));
      rain.visible = rainOn > 0.01;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i], fall = (v * d.sp + d.ph) % 1;    // 0..1 down its own cycle
        const px = X(d.x), pz = d.z * u;
        const topY = floor + 1.5 * u, botY = floor + 0.02 * u;
        let y = topY - fall * (topY - botY);                 // falls from 1.5u to near the floor
        const dx = px - CC.x, dz = pz - CC.z;                // CC is already in this space (B.maxX and floor are in it)
        const overCanopy = open > 0.6 && Math.hypot(dx, dz) < crOpen;
        const stopY = CC.y + 0.06 * u * (2.5 - 1.5 * open);  // the canopy's top surface
        let k = rainOn;
        if (overCanopy) {
          if (y <= stopY) {                                  // hit the canopy: splash (scale up then gone)
            const s = Math.max(0, (stopY - y) / (0.12 * u)); // how far past the canopy it would have gone
            k = rainOn * Math.max(0, 1 - s * 3);             // fades out just under the canopy
            y = stopY;
          }
        }
        rain.set(i, px, y, pz, k, 0, 0, 0);
      }
      rain.commit();
      stage.glyph.rotation.z = 0;                            // no glyph motion (recipe motion none)
    },
  };
}

export const SCENES = { 'q-umbrella': umbrellaScene };