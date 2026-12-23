// テレビ television (w1080510): a dark living room, seen from behind the sofa. A man's head and shoulders stand dark against
// a wide bright television on a wooden stand (speakers, plant); popcorn beside him. Loop 9 s: sea and boat (0..2.3), he
// lifts the remote and presses, a soft wipe to a racing car (2.3..4.7), another press, a wipe to a hot-air balloon over
// yellow fields (held 5.15..8.55), then the sea again. The light of the screen colours the whole room.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow } from './scene-kit.js';
const LOOP = 9;
import { WIPES, WIPE, lights, screen, wall, furniture, man } from './q-tv-sofa-parts.js';

const TINTS = [[0.36, 0.6, 0.98], [0.82, 0.6, 0.56], [1.0, 0.8, 0.42]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'room'; root.position.copy(L(0, 0, 0)); group.add(root);
  const U = lights();
  const bg = wall(u, U); bg.position.set(0.87 * u, 0.56 * u, -0.38 * u);
  const halo = glow(u, { color: 0x6080ff, w: 1.25, h: 0.86 }); halo.position.set(0.87 * u, 0.665 * u, -0.27 * u);
  const tv = screen(u, 0.86, 0.5); tv.position.set(0.87 * u, 0.665 * u, -0.202 * u);
  const him = man(u, U);
  root.add(bg, halo, furniture(u, U), tv, him.group);
  const s = new THREE.Vector3();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    tv.userData.set(v);
    let tint = v >= WIPES[0] && v < WIPES[1] ? 1 : v >= WIPES[1] && v < WIPES[2] ? 2 : 0, next = tint, k = 0;
    WIPES.forEach((w, i) => { if (v >= w && v < w + WIPE) { tint = i; next = (i + 1) % 3; k = between(v, w, w + WIPE); } });
    U.tint.value.set(...TINTS[tint].map((c, i) => lerp(c, TINTS[next][i], k)));
    halo.material.uniforms.c.value.setRGB(U.tint.value.x, U.tint.value.y, U.tint.value.z);
    halo.set(0.55);
    root.updateWorldMatrix(true, false);
    U.tv.value.copy(root.localToWorld(s.set(0.87 * u, 0.67 * u, -0.1 * u)));
    U.uu.value = u * root.getWorldScale(s).x;
    // the remote: lifted a little before each change, one press
    const up = inOut(v, 1.55, 0.45, 2.4, 0.5) + inOut(v, 3.95, 0.45, 4.8, 0.5) + inOut(v, 7.8, 0.45, 8.65, 0.35);
    const press = bump(v, 2.05, 0.45) + bump(v, 4.45, 0.45) + bump(v, 8.3, 0.45);
    him.fore.rotation.set(lerp(0, -0.35, up) - press * 0.14, 0, lerp(-1.42, 0.12, up));
    him.led.scale.setScalar(0.5 + press * 0.8);
    him.head.rotation.set(0.02 * Math.sin((v / LOOP) * Math.PI * 4), 0.07 * Math.sin((v / LOOP) * Math.PI * 2), 0.03 * Math.sin((v / LOOP) * Math.PI * 2 + 1));
  } };
}
export const SCENES = { 'q-tv-sofa': make };
