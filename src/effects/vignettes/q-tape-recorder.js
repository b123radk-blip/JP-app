// テープレコーダー tape recorder (w1078810), "I listen to songs on a tape recorder". A seventies room: wallpaper, teak
// sideboard, lamp, a big reel-to-reel deck, a microphone, a parrot. 10 s loop: 0.9 the play key sinks with a clunk;
// 1.2-7.8 both reels turn, the left one thins, the right one fills, the tape glides past the heads, the needles and
// speaker cloth keep a slow song, the parrot sways and nods (the long held picture); 8.0-9.4 the reels spin back fast.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { wallpaper, sideboard, lamp, recorder, microphone, parrot, REEL } from './q-tape-recorder-parts.js';

const LOOP = 10, TOP = 0.27, TURN = 19, BEAT = 0.8;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const wall = wallpaper(u); wall.position.copy(L(0.96, 0.66, -0.34)); wall.renderOrder = -1; group.add(wall);
  const board = sideboard(u); board.position.copy(L(0.82, TOP, -0.02)); group.add(board);
  const lm = lamp(u); lm.position.copy(L(1.38, TOP, -0.14)); group.add(lm);
  const light = glow(u, { color: 0xffb860, w: 0.75, h: 0.75 }); light.position.copy(L(1.32, TOP + 0.6, -0.2)); group.add(light);
  const rec = recorder(u); rec.group.position.copy(L(0.61, TOP + 0.012, 0)); group.add(rec.group);
  const under = shadow(u, { w: 1.0, d: 0.3 }); under.position.copy(L(0.61, TOP + 0.004, 0.03)); group.add(under);
  const mic = microphone(u); mic.position.copy(L(1.12, TOP, 0.1)); mic.scale.multiplyScalar(1.15); group.add(mic);
  const bird = parrot(u); bird.group.position.copy(L(1.24, TOP + 0.27, -0.01)); group.add(bird.group);
  // where the tape leaves a reel: the tangent from p to the pack, on the outer side
  const leave = (s, r, p) => {
    const cx = s * REEL.x, dx = p[0] - cx, dy = p[1] - REEL.y, a = Math.atan2(dy, dx) + s * Math.acos(Math.min(1, r / Math.hypot(dx, dy)));
    return [cx + r * Math.cos(a), REEL.y + r * Math.sin(a)];
  };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const w = between(v, 1.15, 7.8), fwd = lerp(w, EASE.smooth(w), 0.18), back = EASE.smooth(between(v, 8.05, 9.45));
    const wound = fwd - back, on = inOut(v, 1.25, 0.6, 7.45, 0.45);
    const clunk = wobble(v, 1.02, 0.45, 9) + 0.6 * wobble(v, 8.02, 0.4, 9);
    rec.group.position.y = L(0, TOP + 0.012 + 0.006 * clunk, 0).y;
    rec.play.position.y = 0.024 - 0.017 * inOut(v, 0.85, 0.18, 7.8, 0.18);
    rec.rew.position.y = 0.024 - 0.017 * inOut(v, 7.95, 0.18, 9.4, 0.2);
    const radius = [lerp(0.158, 0.082, wound), lerp(0.082, 0.158, wound)];
    rec.reels.forEach((r, i) => { r.pack.scale.set(radius[i], radius[i], 1); r.group.rotation.z = wound * TURN * (i ? 0.9 : 1.1) + (i ? 0.5 : 0); });
    rec.roll(wound * TURN * 4);
    // tape: left pack, left roller, over the heads, right roller, right pack
    const tremble = 0.0035 * Math.sin(v * 23) * Math.max(on, bump(v, 8.05, 1.4));
    const pl = [-0.278, 0.19], pr = [0.278, 0.19], l0 = [-0.25, 0.172], r0 = [0.25, 0.172], mid = [0, 0.214 + tremble];
    rec.lay(0, leave(-1, radius[0], pl), pl); rec.lay(1, pr, leave(1, radius[1], pr));
    rec.lay(2, l0, mid); rec.lay(3, mid, r0);
    // the song: slow beats
    const b = (v - 1.25) * Math.PI * 2 / BEAT;
    for (const i of [0, 1]) rec.needle(i, 0.85 - on * (0.75 + 0.42 * Math.sin(b + i * 0.7) + 0.2 * Math.sin(b * 0.5 + i * 2)));
    rec.speakers.scale.z = 1 + on * Math.max(0, Math.sin(b)) ** 2;
    bird.body.rotation.z = on * 0.17 * Math.sin(b / 2);
    bird.head.rotation.z = on * (0.16 + 0.2 * Math.sin(b)) + 0.1 * bump(v, 0.95, 0.8);
    bird.head.rotation.y = on * 0.18 * Math.sin(b / 2);
    under.set(0.8); light.set(0.55, t % 1);
  } };
}
export const SCENES = { 'q-tape-recorder': make };
