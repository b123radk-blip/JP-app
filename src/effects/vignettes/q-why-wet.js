// どうして "why" (w1466940): どうして床がぬれていますか. A kitchen at night, one lamp. A man in pyjamas steps barefoot into a
// puddle, lifts his foot: why? With a magnifying glass he follows the drops over the floor, up the cupboard and along the
// counter to a tilted, half-empty fish bowl, and beside it a cat with a dripping paw, looking elsewhere. 10 s: 0-1 the step,
// 1-2.4 the foot, 2.4-6.4 the trail, 6.4-9.4 bowl, paw, puddle, head scratch (held), 9.4-10 the glass away.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy, SKINS } from './toy-people.js';
import { mat, shadow } from './scene-kit.js';
import { floor, floorY, bigHand, onHand } from './q-how-look-parts.js';
import { kitchen, bowl, cat, magnifier, puddle } from './q-why-wet-parts.js';

const LOOP = 10, PX = 0.4, PZ = 0.14;
const ease = (v, a, b) => EASE.smooth(between(v, a, b));
// the trail: [x, y, z] in plan units; on the floor y is added to the floor's own height
const TRAIL = [[0.54, 0, 0.18], [0.66, 0, 0.22], [0.78, 0, 0.19], [0.9, 0, 0.14], [0.95, 0.07, 0.05], [0.93, 0.19, 0.05], [0.96, 0.31, 0.05], [0.93, 0.425, 0.08], [1.01, 0.425, 0.06], [1.08, 0.425, 0.03]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const tile = mat.stone(u, 0x8a7a68);
  group.add(floor(u, L, { x0: 0.2, x1: 1.38, material: tile }), kitchen(u, L));
  const b = bowl(u); b.group.position.copy(L(1.04, 0.422, 0.0)); b.group.scale.setScalar(1.18); group.add(b.group);
  const c = cat(u); c.group.position.copy(L(1.31, 0.422, -0.04)); c.group.scale.setScalar(1.08); c.group.rotation.y = -0.15; group.add(c.group);
  const water = puddle(u); water.position.copy(L(PX, floorY(PZ) + 0.016, PZ)); water.rotation.x = 0.27; group.add(water);
  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'pyjamas', top: 0x6884c0, bottom: 0x6884c0, trim: 0xe8ecf8, shoes: SKINS.light, mustache: true, glasses: true });
  group.add(man.group);
  const lens = magnifier(u); group.add(lens.group);
  const scratch = bigHand(u, 'point', 'light', -1); man.group.add(scratch);
  const shine = many([[G.sphere(u * 0.015, 0, 0, 0, 1.1, 0.7, 1), 0x5cb4f0]], 28, 0.6); shine.userData.flies = true; group.add(shine);
  const fall = many([[G.sphere(u * 0.014, 0, 0, 0, 0.8, 1.4, 0.8), 0xbfe8ff]], 10, 1); fall.userData.flies = true; group.add(fall);
  const s1 = shadow(u, { w: 0.62, d: 0.2 }), s2 = shadow(u, { w: 0.5, d: 0.16 }); group.add(s1, s2);
  const pts = TRAIL.map(([x, y, z], i) => L(x, i < 4 ? floorY(z) + 0.01 : y, z + (i >= 4 && i < 7 ? 0.0 : 0)));
  const along = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const start = L(PX + 0.1, floorY(PZ) + 0.04, PZ + 0.04), ring = new THREE.Vector3(), hand = new THREE.Vector3(), tmp = new THREE.Vector3(), idle = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const go = ease(v, 0.0, 1.0), follow = ease(v, 3.1, 6.2), x = lerp(lerp(0.68, 0.47, go), 0.7, ease(v, 3.3, 6.0));
    const foot = inOut(v, 1.05, 0.35, 2.25, 0.35), crouch = inOut(v, 2.45, 0.55, 4.4, 1.3), seek = inOut(v, 2.5, 0.5, 6.4, 0.8);
    const scr = inOut(v, 7.9, 0.45, 9.1, 0.4), puzzled = inOut(v, 7.2, 0.6, 9.3, 0.5);

    man.reset(); man.idle(t, LOOP);
    const z = 0.08;
    man.group.position.copy(L(x, floorY(z), z)); man.group.rotation.y = lerp(0.3, -0.05, puzzled);
    const walking = Math.max(bump(v, 0, 1.0), bump(v, 3.2, 2.9) * 0.6);
    if (foot > 0.001) man.legs(0, foot); else man.legs(v < 2 ? v * 2 : v * 1.4, Math.min(1, walking * 1.5));
    man.hop(-0.13 * crouch * u);
    man.lean(0.55 * crouch + 0.2 * foot, -0.1 * foot);
    man.face('thinking', Math.min(1, foot + puzzled)); man.blink(bump(v, 0.5, 0.16) + bump(v, 6.9, 0.18) + bump(v, 8.7, 0.18));
    // where he looks: foot, along the trail, the fish, the paw, the puddle
    const atFish = inOut(v, 6.0, 0.35, 6.7, 0.3), atCat = inOut(v, 6.7, 0.35, 7.35, 0.3), atWet = inOut(v, 7.35, 0.35, 7.95, 0.35);
    const trailK = seek * (1 - atFish - atCat);
    man.look(0.35 * foot - 0.25 * crouch + 0.35 * trailK * follow + 0.6 * atFish + 0.75 * atCat - 0.75 * atWet, -0.5 * foot - 0.4 * trailK * (1 - follow) - 0.05 * atCat - 0.4 * atWet, 0.34 * scr);

    // the glass: out of his pocket, along the drops, then held up
    along.getPoint(follow, ring);
    ring.y += 0.05 * u; ring.z += 0.05 * u;
    tmp.copy(start).lerp(ring, ease(v, 3.0, 3.3));
    idle.copy(L(x + 0.17, 0.52, 0.25)); tmp.lerp(idle, ease(v, 6.3, 7.0));
    const out = ease(v, 2.35, 2.8) * (1 - ease(v, 9.35, 9.85));
    idle.copy(L(x + 0.1, 0.34, 0.13)); lens.group.position.copy(idle).lerp(tmp, out);
    lens.group.scale.setScalar(EASE.smooth(Math.min(1, out * 1.6))); lens.group.visible = out > 0.01;
    hand.copy(lens.grip).add(lens.group.position).sub(man.group.position).applyAxisAngle(THREE.Object3D.DEFAULT_UP, -man.group.rotation.y);
    man.arm('L', hand.toArray(), Math.min(1, out * 1.4));
    man.arm('R', [-0.19 * u, 0.73 * u, 0.06 * u], scr);
    scratch.visible = scr > 0.6; if (scratch.visible) { const rub = Math.sin(v * 22) * 0.012 * scr; onHand(scratch, man, 'R', [0.8, 0.6, 0], [0, 0, 1], (0.008 + rub) * u); scratch.scale.setScalar(1.15); }

    b.fish.position.copy(b.group.position).sub(b.group.position).set((-0.012 + 0.012 * Math.sin((v / LOOP) * Math.PI * 4)) * u, (0.068 + 0.006 * Math.sin((v / LOOP) * Math.PI * 6)) * u, 0.01 * u);
    b.fish.rotation.y = Math.PI + 0.35 + 0.18 * Math.sin((v / LOOP) * Math.PI * 8); b.fish.scale.setScalar(1.45);
    const away = inOut(v, 6.55, 0.5, 9.3, 0.6);
    c.head.rotation.set(-0.12 - 0.2 * away, 0.35 + 0.6 * away, -0.06 * away);
    c.paw.rotation.x = -0.06 * Math.sin((v / LOOP) * Math.PI * 10);

    // the trail of drops, a glint running along it
    for (let i = 0; i < 28; i++) {
      along.getPoint(i / 27, tmp);
      const near = Math.max(0, 1 - Math.abs(i / 27 - follow) * 7) * seek, run = Math.pow(Math.max(0, Math.sin((v / LOOP) * Math.PI * 8 - i * 0.45)), 6);
      shine.set(i, tmp.x + ((i * 37) % 5 - 2) * 0.006 * u, tmp.y, tmp.z + 0.012 * u, 0.5 + ((i * 13) % 4) * 0.22 + 0.9 * near + 0.5 * run * ease(v, 6.0, 6.8), 0);
    }
    shine.commit();
    const paw = L(1.17, 0.6, 0.1), splash = between(v, 0.8, 1.35);
    for (let i = 0; i < 10; i++) {
      if (i < 3) { const f = ((v / 1.25 + i / 3) % 1); fall.set(i, paw.x, paw.y - 0.13 * u * f * f, paw.z + 0.02 * u, i < 1 ? Math.sin(Math.PI * f) : 0, 0); }
      else { const a = ((i - 3) / 7) * Math.PI * 2, p = L(PX + 0.07 + Math.cos(a) * 0.15 * splash, floorY(PZ) + 0.13 * Math.sin(Math.PI * splash), PZ + Math.sin(a) * 0.08 * splash); fall.set(i, p.x, p.y, p.z, splash > 0 && splash < 1 ? 1.2 : 0, 0); }
    }
    fall.commit();
    water.scale.setScalar(1 + 0.05 * bump(v, 0.8, 0.5));
    s1.position.copy(L(x - 0.2, floorY(0.0) + 0.006, 0.02)); s1.rotation.x = 0.17; s1.set(0.9);
    s2.position.copy(L(0.82, floorY(-0.14) + 0.008, -0.14)); s2.rotation.x = 0.17; s2.set(0.9);
  } };
}
export const SCENES = { 'q-why-wet': make };
