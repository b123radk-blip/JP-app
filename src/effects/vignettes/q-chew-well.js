// よく (w1605870): a man with a slice of dark bread at a table on a meadow, face to face with a calm cow over the fence.
// 10 s: 0-1.1 he bites, 1.2-2.1 tries to get it down at once, 2.1-2.9 stops and watches her chew, slowly, round and round;
// 2.9-7.8 he chews like her, cheek out left, cheek out right, the two in one rhythm (the key picture); 7.8 she swallows,
// 8.3 he swallows, 8.8-9.6 both nod and he lowers the bread, which comes up whole again. A snail passes along the fence.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow } from './scene-kit.js';
import { toy } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import { cowBody, cowHead, cheek, bread, hat, napkin, table, fence, meadow, tree, snail } from './q-chew-well-parts.js';

const LOOP = 10, TAU = Math.PI * 2, CHEW = 1.25, TOP = 0.36;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (m, x, y, z) => { m.position.copy(L(x, y, z)); group.add(m); return m; };
  add(meadow(u), 0, 0, 0); add(fence(u), 0, 0, 0); add(table(u, 0.22, 0.79, TOP), 0, 0, 0); add(tree(u), 0, 0, 0);

  const S = 1.08, w = u * S, A = AGES.adult, R = A.R * w, skin = 0xf6c6a4;
  const man = toy(w, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'tee', top: 0x3d6ea8, bottom: 0x5a4636, shoes: 0x4a3020 });
  add(man.group, 0.45, 0.0, -0.13); man.group.rotation.y = 0.45;
  const straw = hat(w, A.R); straw.position.set(0, man.dims.headY + R * 0.56, -R * 0.14); straw.rotation.x = -0.28; man.head.add(straw);
  const cheeks = [1, -1].map((s) => { const c = cheek(w, A.R, skin); c.position.set(s * R * 0.6, man.dims.headY - R * 0.4, R * 0.66); man.head.add(c); return c; });
  const bib = napkin(w); bib.position.set(0, (0.243 + A.neck - A.hip - 0.012) * w, 0.082 * w); bib.rotation.x = -0.14; man.group.add(bib);
  const whole = bread(u, false), bitten = bread(u, true); man.group.add(whole, bitten);

  const YAW = -0.82, HEAD = [1.09, 0.67, -0.04];
  add(cowBody(u, HEAD, YAW), 0, 0, 0);
  const cow = cowHead(u); add(cow.head, ...HEAD); cow.head.scale.setScalar(1.12);

  const shades = [0, 1, 2].map((i) => { const s = add(shadow(u, { w: 0.2 - i * 0.03, d: 0.13, color: 0x102408 }), 0.3, TOP + 0.022, 0.03); s.rotation.x = 0.14; return s; });
  const crawl = snail(u); group.add(crawl);
  const SN = 1.3;

  const mouth = new THREE.Vector3(), hold = new THREE.Vector3(), target = new THREE.Vector3();

  return { group, step(t) {
    const X = acts(ctx, t, LOOP), v = X.u < 0 ? 0 : X.v;
    const T = timeline(v, { up: [0.2, 0.7], down: [1.15, 0.6], watch: [2.0, 0.5], join: [2.9, 0.7], stop: [7.9, 0.4], dip: [8.6, 0.55], rise: [9.35, 0.55] });
    const phi = TAU * v / CHEW, sn = Math.sin(phi), cs = Math.cos(phi);
    // the cow chews all the time, stops to swallow and nod, and takes it up again
    const her = 1 - inOut(v, 7.7, 0.35, 9.3, 0.55), him = T.join - T.stop;
    const gulp = bump(v, 1.3, 0.75), swallow = bump(v, 8.25, 0.55), herGulp = bump(v, 7.75, 0.6);
    const nods = bump(v, 8.85, 0.38) + bump(v, 9.25, 0.34);
    const full = between(v, 0.9, 1.1) * (1 - between(v, 8.3, 8.6));

    man.reset(); man.idle(t, LOOP); man.sit(1);
    man.face('neutral', 1); man.face('smile', 0.4 + 0.6 * nods);
    man.blink(Math.max(inOut(v, 1.3, 0.2, 1.85, 0.2), bump(v, 4.4, 0.22), bump(v, 6.6, 0.22), swallow));
    man.lean(0.05 + 0.05 * him, 0);
    man.look(0.1 + 0.2 * T.watch * (1 - T.rise) + 0.07 * cs * him,
      -0.04 + 0.34 * gulp + 0.2 * swallow - 0.22 * nods + 0.06 * sn * him, 0.11 * sn * him);
    man.group.updateWorldMatrix(true, false); man.head.updateWorldMatrix(true, false);
    man.group.worldToLocal(man.head.localToWorld(mouth.set(0, man.dims.headY - R * 0.62, R * 1.16)));
    hold.set(-0.13 * w, 0.43 * w, 0.17 * w);
    const up = T.up - T.down, dip = T.dip - T.rise;
    target.copy(hold).lerp(mouth, up);
    target.x -= 0.055 * w * up; target.y -= 0.022 * w * up;
    target.y -= 0.17 * w * dip + 0.035 * w * T.join * (1 - T.stop);
    target.x -= 0.02 * w * him;
    man.arm('R', target, 1);
    man.arm('L', [0.13 * w, 0.37 * w, 0.17 * w], 1);
    const eaten = v > 0.92 && v < 9.2;
    man.handPos('R', whole.position); whole.position.x += 0.038 * u; whole.position.y += 0.022 * u; whole.position.z += 0.03 * u;
    whole.rotation.set(-0.1, -0.45, -0.2 * up);
    bitten.position.copy(whole.position); bitten.rotation.copy(whole.rotation);
    whole.visible = !eaten; bitten.visible = eaten;

    cheeks.forEach((c, i) => {                                    // left and right in turn; both full before he learns how
      const side = Math.max(0, i ? -sn : sn), k = full * lerp(0.75 + 0.12 * gulp, 0.5 + 0.7 * side, him);
      c.visible = k > 0.02; c.scale.setScalar(Math.max(0.01, k));
    });

    cow.head.rotation.set(0.12 - 0.16 * herGulp + 0.2 * nods + 0.035 * sn * her, YAW + 0.05 * cs * her, -0.06 * sn * her);
    cow.jaw.position.set(0.055 * u * sn * her, (-0.004 - 0.022 * (0.5 - 0.5 * cs)) * u * her, 0.004 * u * her);
    cow.jaw.rotation.z = 0.2 * sn * her;
    cow.lids.rotation.x = 0; cow.lids.position.y = -0.008 * u * Math.max(bump(v, 3.4, 0.35), bump(v, 6.9, 0.35), herGulp);
    cow.ears.forEach(({ g, s }) => { g.rotation.z = -s * (0.08 + 0.22 * bump(v, s > 0 ? 4.9 : 5.3, 0.45) + 0.05 * sn * her); g.rotation.y = s * 0.15; });

    shades.forEach((sh, i) => { sh.position.x = L(0.4 + i * 0.13 + 0.07 * Math.sin(TAU * v / LOOP + i * 1.3), 0, 0).x; sh.set(0.7, v / LOOP); });
    const k = v / LOOP, edge = Math.min(1, Math.min(k, 1 - k) * 10);
    crawl.position.copy(L(0.87 + 0.5 * k, 0.317, 0.005)); crawl.scale.set(edge * (1 + 0.07 * Math.sin(TAU * 8 * k)), edge, edge).multiplyScalar(SN);
  } };
}
export const SCENES = { 'q-chew-well': make };
