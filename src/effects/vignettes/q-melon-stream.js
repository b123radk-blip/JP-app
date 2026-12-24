// 冷える (w1556630): high summer, a shaded mountain stream under maples, the road glaring above. A big watermelon lies in a
// net in the water, dull and warm. From the water line a blue sheen climbs it (1.0-4.0), beads form, mist breathes off.
// A sunburnt frog climbs up (3.0-4.3) and lays its belly on the cold skin, eyes shut; a dragonfly sits down (3.6-4.6); a
// hand lays its palm on the melon and jerks back (5.2-6.2), knocks twice (6.7, 7.1). Held cold to 8.6, then all runs back.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { mist, glow } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import * as P from './q-melon-stream-parts.js';
const LOOP = 9.6;
const { MX, MY, MZ, RA, RB, waterY } = P;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const zero = (o) => at(o, 0, 0, 0);
  zero(P.valley(u)); zero(P.stones(u));
  const water = P.water(u, LOOP); zero(water.mesh);
  const leaves = P.maples(u); group.add(leaves.mesh);
  const cic = at(P.cicada(u), 1.43, 0.6, -0.21); cic.rotation.z = 0.15;
  const mel = P.melon(u); at(mel.group, MX, MY, MZ);
  const net = zero(P.net(u));
  zero(P.bottles(u, [[1.17, -0.13, 0x5ac8a0, -0.2], [1.27, 0.02, 0x7ab8e8, 0.1], [1.37, -0.06, 0x66c070, -0.08]]));
  const toms = [[0.34, 0.12], [0.4, -0.1], [0.34, -0.02]].map(([x, z]) => [at(P.tomato(u), x, waterY(z), z), x, z]);
  const frog = P.frog(u); group.add(frog.group);
  const fly = P.dragonfly(u); group.add(fly.group);
  const haze = at(glow(u, { color: 0xfff0b8, w: 1.05, h: 0.22 }), 0.98, 0.8, -0.4);
  const mists = [[MX - 0.1, 0.17, 0.3, 1], [MX + 0.2, 0.22, 0.25, 2], [MX, 0.45, -0.1, 3]].map(([x, y, z, s]) => at(mist(u, { color: 0xe4f6ff, w: 0.62, h: 0.2, seed: s }), x, y, z));
  const hand = realHand(u, { side: 'R', size: 0.34, skin: 'tan', sleeve: 0xf0ece0, arm: 0.36 }); group.add(hand.group);
  const top = [0.9, MY + RB - 0.002, 0.11], up = [0.98, 0.66, 0.15], elbow = [0.34, 0.2, 0.02], on = { fingers: [-1, -0.22, 0.05], palm: [0, -1, 0.1], elbow };
  const play = handPlay(hand, { u, L, rest: [1.3, 0.76, 0.14], fingers: [-1, -0.35, 0], palm: [0, -1, 0.1], moves: [
    { t: 4.9, do: 'rest', at: up, pose: 'open', ...on },
    { t: 5.5, do: 'rest', at: top, pose: 'flat', until: 5.85, ...on },
    { t: 6.08, do: 'rest', at: [1.0, 0.68, 0.16], pose: 'open', quick: 0.22, ...on },
    { t: 6.7, do: 'rest', at: [top[0], top[1] + 0.012, top[2]], pose: 'fist', quick: 0.25, ...on },
    { t: 6.9, do: 'rest', at: [top[0], top[1] + 0.07, top[2]], pose: 'fist', quick: 0.18, ...on },
    { t: 7.1, do: 'rest', at: [top[0], top[1] + 0.012, top[2]], pose: 'fist', quick: 0.18, ...on },
    { t: 7.7, do: 'rest', at: up, pose: 'relaxed', ...on },
  ] });
  const handMats = new Set(); hand.group.traverse((o) => { for (const m of [o.material].flat()) if (m) handMats.add(m); });
  const fadeHand = (k) => { hand.group.visible = k > 0.02; for (const m of handMats) { if (m.transparent !== (k < 0.99)) { m.transparent = k < 0.99; m.needsUpdate = true; } m.opacity = k; } };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, live = A.u < 0 ? 0 : 1;
    const back = EASE.smooth(between(v, 8.6, 9.5));
    const cool = EASE.smooth(between(v, 1.0, 4.2)) * (1 - back);
    mel.set(cool);
    const knock = wobble(v, 6.7, 0.35, 6) + wobble(v, 7.1, 0.35, 6);
    const sway = Math.sin(t / LOOP * Math.PI * 8) * 0.004 - 0.006 * knock - 0.008 * bump(v, 5.45, 0.5);
    mel.group.position.copy(L(MX, MY + sway, MZ)); net.position.copy(L(0, sway, 0));
    water.set(t, stage.box.maxX);
    leaves.set(t, LOOP, L);
    cic.rotation.z = 0.15 + 0.05 * Math.sin(v * 70) * (inOut(v, 0.2, 0.2, 1.4, 0.3));
    haze.set(0.22 + 0.07 * Math.sin(t / LOOP * Math.PI * 16), t / LOOP);
    mists.forEach((m, i) => m.set(cool * (i === 2 ? 0.9 : 0.85), (t / LOOP + i * 0.3) % 1));
    toms.forEach(([o, x, z], i) => { const a = t / LOOP * Math.PI * 2; o.position.copy(L(x + 0.008 * Math.sin(a * 3 + i), waterY(z) + 0.012 + 0.01 * Math.sin(a * 6 + i * 2), z)); o.rotation.set(0.35, i * 1.7, 0.18 * Math.sin(a * 5 + i)); });
    // the frog: out of the water at the left, one hop up onto the melon, flat belly, eyes shut; slides back at the end
    const up1 = EASE.smooth(between(v, 2.9, 3.5)), hop = EASE.smooth(between(v, 3.6, 4.2)), home = EASE.smooth(between(v, 8.6, 9.4));
    const a = [0.43, waterY(0.2) - 0.11, 0.2], b = [0.5, 0.2, 0.18], c = [MX - 0.17, MY + RB * 0.77 - 0.004, MZ + 0.04];
    const p = [0, 1, 2].map((i) => lerp(lerp(lerp(a[i], b[i], up1), c[i], hop), a[i], home));
    p[1] += 0.11 * Math.sin(Math.PI * hop) * (1 - home) + 0.05 * Math.sin(Math.PI * home) + sway * hop * (1 - home);
    const flat = EASE.smooth(between(v, 4.2, 4.8)) * (1 - between(v, 8.4, 8.7));
    frog.group.position.copy(L(...p)); frog.group.rotation.set(0, -0.55, lerp(0.1, 0.26, hop * (1 - home)));
    frog.group.scale.set(1.45 * (1 + 0.1 * flat), 1.45 * (1 - 0.13 * flat + 0.02 * Math.sin(v * 5) * (1 - flat)), 1.45 * (1 + 0.1 * flat));
    frog.eyes(flat);
    // the dragonfly comes from above and sits on the stem end
    const inn = EASE.out(between(v, 3.7, 4.8)), out = EASE.in(between(v, 8.2, 9.3)), seat = [MX + 0.23, MY + RB * 0.68 + 0.03 + sway, MZ + 0.05];
    const far = [1.5, 0.85, 0.2], away = [0.35, 1.0, 0.2];
    const q = [0, 1, 2].map((i) => out > 0 ? lerp(seat[i], away[i], out) : lerp(far[i], seat[i], inn));
    q[1] += 0.06 * Math.sin(Math.PI * inn) * (1 - out);
    fly.group.position.copy(L(...q)); fly.group.rotation.set(0.45, Math.PI + 0.45, 0); fly.group.scale.setScalar(1.6);
    fly.group.visible = live && v > 3.7 && v < 9.25;
    const flying = (1 - between(v, 4.6, 4.85)) + between(v, 8.15, 8.3);
    fly.flap(0.12 + 0.5 * Math.sin(v * 46) * Math.min(1, flying));
    play(v);
    fadeHand(live * between(v, 4.55, 5.0) * (1 - between(v, 7.5, 7.95)));
  } };
}
export const SCENES = { 'q-melon-stream': make };
