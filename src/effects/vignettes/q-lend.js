// 貸す lend (w1411160): a man offers his closed umbrella to a friend; she takes it, rain starts,
// she raises it and uses it, then brings it back into his hand. Loop 9 s: 0-0.6 rest in his hand;
// 0.6-1.0 he offers it; 1.0-1.4 she reaches; 1.4-1.8 both hold it; 1.8-2.2 he lets go;
// 3.0-3.4 she raises it; 3.4-6.4 rain falls, he waves 4.3-5.1; 6.3-6.7 she lowers it;
// 6.7-7.9 he takes it back; 7.9-8.3 he draws it home; 8.3-9.0 rest.
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { actor } from './model-kit.js';
import { ADULT } from './q-common.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { places } from './helpers.js';

function lend(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L, W, toWorld } = places(stage, group);
  const D = Math.PI / 180;
  const guy = actor('guy', ADULT * u), gal = actor('gal2', ADULT * u);
  group.add(guy.group, gal.group);
  const umb = OBJECTS['umbrella'](u, { closed: 1 }); umb.name = 'umbrella'; group.add(umb);
  const rain = many([[G.box(0.012 * u, 0.09 * u, 0.012 * u, 0, 0, 0), 0x9fc8e8]], 24);
  rain.name = 'rain'; rain.userData.flies = true; group.add(rain);
  const REST = new THREE.Vector3(), OFFERED = new THREE.Vector3(), RAISED = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, 9), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { offer: [0.6, 0.4], raise: [3.0, 0.4], lower: [6.3, 0.4], home: [7.9, 0.4] });
    guy.pose('Idle', t); gal.pose('Idle', t);
    guy.group.position.copy(L(0.34, 0, 0.16)); guy.group.rotation.y = 35 * D;
    gal.group.position.copy(L(0.91, 0, 0.10)); gal.group.rotation.y = -25 * D;
    const lk = Math.max(inOut(v, 0.9, 0.4, 2.8, 0.4), inOut(v, 3.9, 0.4, 5.0, 0.4));
    const hl = Math.max(inOut(v, 1.3, 0.4, 2.8, 0.4), inOut(v, 4.4, 0.4, 5.6, 0.4));
    guy.alive(v, { loop: 9, look: W(0.91, 0.8, 0.10), lookK: lk });
    gal.alive(v, { loop: 9, look: W(0.34, 0.8, 0.16), lookK: hl });
    // umbrella path: REST -> OFFERED -> RAISED -> OFFERED -> REST
    REST.copy(L(0.56, 0.24, 0.20)); OFFERED.copy(L(0.79, 0.268, 0.230)); RAISED.copy(L(0.78, 0.46, 0.34));
    const p = REST.clone().lerp(OFFERED, T.offer).lerp(RAISED, T.raise).lerp(OFFERED, T.lower).lerp(REST, T.home);
    umb.position.copy(p); umb.rotation.y = Math.PI;
    const hook = toWorld(umb.position.clone().add(new THREE.Vector3(-0.154, 0.132, -0.110).multiplyScalar(u)));
    const kg = 1 - inOut(v, 1.8, 0.4, 6.7, 0.4);
    const kh = inOut(v, 1.0, 0.4, 7.4, 0.4);
    guy.grip('L', hook, new THREE.Vector3(0.8, 0.3, 0.5).normalize(), 0.02 * u, kg);
    gal.grip('R', hook, new THREE.Vector3(-0.6, 0.3, 0.6).normalize(), 0.02 * u, kh);
    const kw = inOut(v, 4.3, 0.4, 5.1, 0.4);
    if (kw > 0) { const wag = new THREE.Vector3(0.26 + 0.03 * Math.sin(v * 14), 0.76, 0.28); guy.handTo('R', W(wag.x, wag.y, wag.z), kw); }
    const on = v >= 3.4 && v <= 6.4 ? 1 : 0;
    rain.visible = on > 0; rain.scale.setScalar(on);
    for (let i = 0; i < 24; i++) {
      const bx = 0.85 + (i % 7) * 0.058, bz = -0.40 + (i % 5) * 0.062;
      const base = 0.12 + 0.13 * Math.floor(i / 7) + 0.04 * (i % 3);
      const y = base - ((v / 0.5 + i * 0.37) % 1) * 0.13;
      const pt = L(bx, y, bz); rain.set(i, pt.x, pt.y, pt.z, on);
    }
    rain.commit();
  } };
}
export const SCENES = { 'q-lend': lend };
