// 貸す (w1411160): a man lends his closed umbrella to a friend. 0-0.6 he holds it at REST by its hook; 0.6-1.0 he
// offers it to OFFERED; 1.0-1.4 she reaches for the hook; 1.4-1.8 both hold it; 1.8-2.2 he lets go; 3.0-3.4 she raises
// it to RAISED; 3.4-6.4 rain falls while she holds it raised and he waves 4.3-5.1; 6.3-6.7 she lowers it; 6.7-7.9 he
// takes it back; 7.9-8.3 he draws it home to REST; 8.3-9.0 rest. Loop 9 s, ends where it started.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';

const D = Math.PI / 180, LOOP = 9;
const sm = (x) => { x = THREE.MathUtils.clamp(x, 0, 1); return x * x * (3 - 2 * x); };   // 0.4 s ramp, like the blockout

function lend(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const guy = actor('guy', ADULT * u), gal = actor('gal2', ADULT * u);
  guy.group.position.set(B.maxX + 0.34 * u, floor, 0.16 * u); guy.group.rotation.y = 35 * D;
  gal.group.position.set(B.maxX + 0.91 * u, floor, 0.10 * u); gal.group.rotation.y = -25 * D;
  group.add(guy.group, gal.group);
  const umb = OBJECTS['umbrella'](u, { closed: 1 }); umb.name = 'umbrella'; group.add(umb);
  const rain = many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24);
  rain.name = 'rain'; rain.userData.flies = true; group.add(rain);
  const P = (x, y, z) => new THREE.Vector3(B.maxX + x * u, floor + y * u, z * u);
  const REST = P(0.56, 0.24, 0.20), OFFERED = P(0.79, 0.268, 0.230), RAISED = P(0.84, 0.488, 0.210);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { offer: [0.6, 0.4], raise: [3.0, 0.4], lower: [6.3, 0.4], home: [7.9, 0.4] });
    guy.pose('Idle', t); gal.pose('Idle', t);
    guy.group.position.set(B.maxX + 0.34 * u, floor, 0.16 * u); guy.group.rotation.y = 35 * D;
    gal.group.position.set(B.maxX + 0.91 * u, floor, 0.10 * u); gal.group.rotation.y = -25 * D;
    // the umbrella path (rotation.y = PI every frame, so the hook faces the owner)
    const pos = REST.clone().lerp(OFFERED, T.offer).lerp(RAISED, T.raise).lerp(OFFERED, T.lower).lerp(REST, T.home);
    pos.y -= Math.sin(Math.PI * T.lower) * 0.1 * u; pos.x += Math.sin(Math.PI * T.lower) * 0.2 * u; // bow right while lowering, clear of her left arm
    umb.position.copy(pos).addScaledVector(new THREE.Vector3(-0.15, -0.17, 0.12), u); umb.rotation.y = Math.PI; // the builder recentres the furl on its own origin; undo that offset
    // looks: strongest window wins, each eased in and out over 0.4 s (world points, like q-play's W)
    const W = (x, y, z) => group.localToWorld(P(x, y, z));
    const lk = (a, b) => inOut(v, a, 0.4, b, 0.4);
    guy.alive(v, { loop: LOOP, seed: 11, look: W(0.91, 0.55, 0.10), lookK: Math.max(lk(0.9, 2.8), lk(3.9, 5.0)) });
    gal.alive(v, { loop: LOOP, seed: 23, look: W(0.34, 0.55, 0.16), lookK: Math.max(lk(1.3, 2.8), lk(4.4, 5.6)) });
    // palms on the layout's measured points, following the umbrella's beats; k eases in and out over 0.4 s
    const kg = v < 1.8 ? 1 : v < 2.2 ? 1 - sm((v - 1.8) / 0.4) : v < 6.7 ? 0 : v < 7.9 ? sm((v - 6.7) / 0.4) : 1;
    // the hook ball sits at the furl's up-left-back corner (measured from its bbox): palms rest there, hers 0.05u up the shaft
    const gp = new THREE.Vector3(0.49, 0.36, 0.09).lerp(new THREE.Vector3(0.68, 0.365, 0.105), T.offer).lerp(new THREE.Vector3(0.49, 0.36, 0.09), T.home);
    if (kg > 0) guy.handTo('L', W(gp.x, gp.y, gp.z), kg);
    const kh = sm((v - 1.0) / 0.4) * (1 - sm((v - 7.2) / 0.4));
    const hp = new THREE.Vector3(0.76, 0.39, 0.21).lerp(new THREE.Vector3(0.793, 0.582, 0.119), T.raise).lerp(new THREE.Vector3(0.76, 0.39, 0.21), T.lower);
    hp.x += Math.sin(Math.PI * T.lower) * 0.2; hp.y -= Math.sin(Math.PI * T.lower) * 0.1; // same bow as the umbrella
    if (kh > 0) gal.handTo('R', W(hp.x, hp.y, hp.z), kh);
    // his right hand waves good-bye 4.3-5.1, a little wag on top
    const kw = inOut(v, 4.3, 0.4, 5.1, 0.4);
    if (kw > 0) guy.handTo('R', W(0.26 + 0.02 * Math.sin(v * 9), 0.76, 0.28), kw);
    // rain: drops fall and wrap, pure function of v; hidden outside 3.4-6.4
    const on = v >= 3.4 && v < 6.4;
    for (let i = 0; i < 24; i++) {
      const y = on ? 0.12 + (((0.43 * (0.3 + 0.7 * ((i * 37 % 10) / 10)) - v * 0.9) % 0.43) + 0.43) % 0.43 : 0;
      rain.set(i, B.maxX + (0.85 + (i % 7) * 0.058) * u, floor + y * u, (-0.40 + (i % 5) * 0.062) * u, on ? 1 : 0);
    }
    rain.commit();
  } };
}
export const SCENES = { 'q-lend': lend };
