// 易しい easy (w1157000), "this problem is very easy": a table leaning to us, two puzzles. Left, a man's left hand picks
// among hundreds of tiny grey pieces, tries one, turns it, puts it back, taps the table, takes another and is still
// searching. Right, a right hand drops the last of four big painted wooden pieces into place (click, the picture lights),
// gives a thumb up, and twice more takes it out and puts it back without a thought. 10 s loop; the finished picture with
// the thumb up holds from 8.3 s round to 1 s.
import * as THREE from 'three';
import { acts, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import { glow } from './scene-kit.js';
import { BIG, GREY, cell, bigPieces, tray, table, greyFrame, greyHeap, greyShape } from './q-two-puzzles-parts.js';

const LOOP = 10, TILT = 1.05;
const sm = (x) => x * x * (3 - 2 * x), ramp = (v, a, b) => sm(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const T = new THREE.Group(); T.name = 'tabletop'; T.position.copy(L(0.82, 0.49, -0.05)); T.rotation.x = TILT; T.scale.setScalar(1.07); group.add(T);
  const at = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const A0 = [-0.19, 0.1], B0 = [-0.4, 0.11];                       // the two loose pieces the left hand tries
  const lamp = glow(u, { color: 0x8a5520, w: 1.5, h: 1.2, power: 1.3 }); lamp.position.copy(L(0.9, 0.55, -0.45)); group.add(lamp);
  T.add(table(u), tray(u), greyFrame(u), greyHeap(u, [A0, B0]));
  const big = bigPieces(u); T.add(...big.list);
  const last = big.list[1];
  const loose = new THREE.MeshStandardMaterial({ color: 0xc4c4c8, roughness: 0.6 });
  const [a, b] = [A0, B0].map(([x, z], i) => { const m = new THREE.Mesh(greyShape().scale(1.4 * u, 1.4 * u, 1.4 * u), loose); m.name = `loose-${i}`; m.position.set(x * u, 0.03 * u, z * u); m.rotation.y = 0.5 + i; T.add(m); return m; });

  const left = realHand(u, { side: 'L', size: 0.34, skin: 'warm', sleeve: 0x6b4128, cuff: 0x8a5a3a, arm: 0.34 });
  const right = realHand(u, { side: 'R', size: 0.34, skin: 'light', sleeve: 0xe6ac1c, cuff: 0xf6c844, arm: 0.34 });
  T.add(left.group, right.group);
  const home = cell(1, 0), out = [0.4, home[1], 0.2], grip = (p) => [p[0] + 0.07, p[1], p[2] + 0.09];
  const thumb = { at: [0.47, 0.15, 0.27], fingers: [-0.85, 0, -0.5], palm: [0, 1, 0.1], elbow: [0.42, -0.18, 0.34] };
  const pinch = { fingers: [-0.45, -0.32, -0.8], palm: [0.25, -0.93, 0.22], elbow: [0.2, -0.08, 0.45] };
  const take = (t, from) => ({ t, do: 'pick', what: last, at: grip(from), gap: 0.03, lift: 0.06, ...pinch });
  const set = (t, to) => ({ t, do: 'put', to, lift: 0.1, ...pinch });
  const up = (t, until) => ({ t, do: 'rest', ...thumb, pose: 'thumb', until, lift: 0.05, quick: 0.55 });
  const playR = handPlay(right, { u, L: at, rest: thumb.at, restPose: 'thumb', fingers: thumb.fingers, palm: thumb.palm, elbow: thumb.elbow, moves: [
    take(1.45, home), set(2.1, out), take(3.05, out), set(3.7, home), up(4.5, 4.62),
    take(5.3, home), set(5.95, out), take(7.0, out), set(7.65, home), up(8.45),
  ] });
  const down = { fingers: [0.5, -0.35, -0.8], palm: [0.6, -0.75, 0.2], elbow: [-0.3, -0.08, 0.45] };
  const grab = (t, what, p) => ({ t, do: 'pick', what, at: [p[0], 0.032, p[1]], gap: 0.008, ...down });
  const spot = [GREY.x + 0.03, 0.05, GREY.z + 0.03], above = [GREY.x + 0.09, 0.17, GREY.z + 0.12];
  const playL = handPlay(left, { u, L: at, rest: [-0.42, 0.07, 0.22], fingers: down.fingers, palm: down.palm, elbow: down.elbow, moves: [
    grab(0.7, a, A0), { t: 1.5, do: 'carry', to: spot, ...down }, { t: 1.7, do: 'tilt', angle: 0.3, axis: [0, 1, 0], dur: 0.45, until: 2.6 },
    { t: 3.9, do: 'put', to: [A0[0], 0.03, A0[1]], ...down }, { t: 4.9, do: 'tap', at: [-0.3, 0.035, 0.11], n: 2, ...down },
    grab(6.2, b, B0), { t: 7.1, do: 'carry', to: above, ...down }, { t: 7.4, do: 'tilt', angle: -0.45, axis: [0, 1, 0], dur: 0.6, until: 8.0 },
    { t: 8.7, do: 'put', to: [B0[0], 0.03, B0[1]], ...down },
  ] });

  const shine = glow(u, { color: 0xffd27a, w: 0.9, h: 0.82, power: 1.6 }); shine.rotation.x = -Math.PI / 2; shine.position.copy(at(BIG.x, 0.065, BIG.z)); T.add(shine);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1 * u, 0.006 * u, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, depthWrite: false }));
  ring.name = 'click'; ring.position.set(home[0] * u, 0.075 * u, home[2] * u); T.add(ring);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    playR(v); playL((v + 8.6) % LOOP);
    const done = (1 - ramp(v, 1.35, 1.6)) + ramp(v, 3.65, 3.95) * (1 - ramp(v, 5.2, 5.45)) + ramp(v, 7.6, 7.9);
    big.lit.value = done; shine.set(0.2 * done);
    const c = Math.max(between(v, 3.68, 4.35) % 1, between(v, 7.63, 8.3) % 1);
    ring.visible = c > 0; ring.scale.setScalar(0.5 + 2 * c); ring.material.opacity = 0.8 * (1 - c);
  } };
}
export const SCENES = { 'q-two-puzzles': make };
