// 水道 (w1371920): one long picture of a water supply. Mountain, lake and dam top right; a glass pipe through the cut
// earth, a sand filter, a pump wheel, under the street (one branch to a neighbour), up the house wall to a big brass tap
// over a white basin and a glass. 10 s: dry; a hand turns the handle (0.6-1.5); a whirl in the lake, the blue runs the
// whole way (1.6-5.2), a fish looks into the pipe and decides against it; the tap spits and pours (5.3), the glass
// fills and beads; the full blue line holds to 8.3; the handle is turned back (8.4-8.9) and the water runs home.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { G } from '../pieces/shape-kit.js';
import { solid } from './scene-kit.js';
import * as P from './q-mountain-to-tap-parts.js';
const LOOP = 10;
const { TAP, BX, BZ, FLOOR, GH } = P;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'picture'; root.position.copy(L(0, 0, 0)); group.add(root);   // everything inside is in plan units x u
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); root.add(o); return o; };
  const land = P.land(u); root.add(land.group);
  const z = -0.045;
  const A = P.path([[1.075, 0.72, z], [0.975, 0.66, z], [0.975, 0.49, z], [1.2, 0.49, z], [1.2, 0.41, z]]);
  const B = P.path([[1.2, 0.19, z], [1.2, 0.095, z], [0.6, 0.095, z], [0.6, 0.545, z], [0.49, 0.545, z]]);
  const Cc = P.path([[0.77, 0.095, z], [0.77, 0.47, z]]);
  const pipe = P.pipes(u, [A, B, Cc]); root.add(pipe.group);
  const teeAt = (A.getLength(), (0.105 + 0.43) / B.getLength());
  const fil = P.filter(u); root.add(fil.group);
  const pump = P.wheel(u); at(pump.group, 0.91, 0.095, 0);
  const tap = P.tap(u); root.add(tap.group); tap.handle.position.set(TAP.hx * u, TAP.hy * u, TAP.hz * u);
  root.add(P.basin(u));
  const gl = P.glass(u); at(gl.group, TAP.sx, FLOOR, TAP.sz);
  const fish = at(P.fish(u), 1.3, 0.76, -0.04);
  const wh = at(P.whirl(u), 1.1, 0.735, -0.06);
  const blue = new THREE.MeshStandardMaterial({ color: 0x2a7cf0, emissive: 0x1450b8, emissiveIntensity: 0.8, roughness: 0.1 });
  const stream = at(solid(u, blue, 'stream', new THREE.CylinderGeometry(0.02, 0.016, 1, 16, 8).translate(0, -0.5, 0)), TAP.sx, TAP.sy, TAP.sz);
  const glint = solid(u, new THREE.MeshBasicMaterial({ color: 0xd8eeff }), 'stream-glint', ...[0, 1, 2, 3].map((i) => new THREE.SphereGeometry(1, 8, 6).scale(0.0045, 0.014, 0.0045).translate(i % 2 ? 0.005 : -0.004, 0, 0))); root.add(glint);
  const drops = [0, 1, 2].map(() => at(solid(u, blue, 'spit', new THREE.SphereGeometry(0.014, 14, 10).scale(1, 1.3, 1)), TAP.sx, TAP.sy, TAP.sz));
  const hand = realHand(u, { side: 'R', size: 0.27, skin: 'warm', sleeve: 0x1b3f8f, cuff: 0xf4f1ea, arm: 0.3 }); root.add(hand.group);
  const handMats = new Set(); hand.group.traverse((o) => { for (const m of [o.material].flat()) if (m) handMats.add(m); });
  const fadeHand = (k) => { hand.group.visible = k > 0.02; for (const m of handMats) { if (m.transparent !== (k < 0.99)) { m.transparent = k < 0.99; m.needsUpdate = true; } m.opacity = k; } };
  const V = (x, y, zz) => new THREE.Vector3(x * u, y * u, zz * u);

  return { group, step(t) {
    const Ac = acts(ctx, t, LOOP), v = Ac.u < 0 ? 0 : Ac.v, live = Ac.u < 0 ? 0 : 1;
    const back = EASE.smooth(between(v, 8.8, 9.8));
    // the handle: a third of a turn open, and back
    const open = EASE.smooth(between(v, 0.8, 1.5)) - EASE.smooth(between(v, 8.3, 8.9));
    const turn = -open * 2.1;
    tap.handle.rotation.z = turn;
    const fa = between(v, 1.6, 2.7) * (1 - back), fill = EASE.smooth(between(v, 2.6, 3.2)) * (1 - back), fb = between(v, 3.1, 5.2) * (1 - back);
    const flow = v * 3;
    pipe.set(0, fa, flow); pipe.set(1, fb, flow); pipe.set(2, Math.min(1, Math.max(0, (fb - teeAt) * 3.2)), flow);
    fil.set(fill);
    land.win.material.color.set(0x3a332f).lerp(new THREE.Color(0xffd878), Math.min(1, Math.max(0, (fb - teeAt) * 3.2 - 0.8) * 5));
    pump.turn(-Math.PI / 3 * 18 * EASE.smooth(between(v, 3.9, 9.3)));
    const spin = inOut(v, 1.3, 0.3, 2.8, 0.5) * live;
    wh.visible = spin > 0.02; wh.scale.set(spin, spin * 0.8, 1); wh.rotation.z = -v * 7;
    // the fish: comes to the mouth of the pipe, peers in, thinks again
    const come = EASE.smooth(between(v, 1.8, 2.8)), leave = EASE.smooth(between(v, 3.6, 4.6)), home = EASE.smooth(between(v, 7.0, 8.6));
    const fx = lerp(lerp(1.34, 1.12, come), 1.3, leave), fy = 0.76 - 0.035 * come * (1 - leave) + 0.008 * Math.sin(t / LOOP * Math.PI * 12);
    fish.position.set(fx * u, fy * u, -0.045 * u);
    const face = 1 - EASE.smooth(between(v, 3.4, 3.8)) + EASE.smooth(between(v, 7.0, 7.5));   // 1: toward the pipe (-x)
    fish.rotation.set(0, Math.PI * face, -0.18 * bump(v, 2.8, 0.6) + 0.04 * Math.sin(t / LOOP * Math.PI * 24) + home * 0);
    fish.scale.setScalar(1.45);
    // the tap coughs, spits, pours
    const cough = wobble(v, 5.2, 0.4, 7) * live;
    tap.group.position.set(0, 0.006 * cough * u, 0);
    drops.forEach((d, i) => { const k = between(v, 5.22 + i * 0.13, 5.5 + i * 0.13); d.visible = live && k > 0 && k < 1; d.position.set((TAP.sx + (i - 1) * 0.02 * k) * u, lerp(TAP.sy, FLOOR + 0.03, k * k) * u, TAP.sz * u); });
    const fallen = EASE.in(between(v, 5.55, 5.85)), stop = EASE.in(between(v, 8.7, 9.0));
    const g = between(v, 5.8, 8.2) * (1 - back), level = FLOOR + 0.015 + g * (GH - 0.045);
    const top = lerp(TAP.sy, level, stop), bottom = lerp(TAP.sy, level, fallen), len = Math.max(0, top - bottom);
    stream.visible = live && len > 0.005; stream.position.y = top * u; stream.scale.set(1 + 0.08 * Math.sin(v * 31), len, 1 + 0.08 * Math.cos(v * 27));
    glint.visible = stream.visible && fallen > 0.99 && stop < 0.01;
    glint.position.set(TAP.sx * u, (TAP.sy - 0.02 - ((v * 0.9) % 0.06)) * u, (TAP.sz + 0.012) * u); glint.scale.set(1, 1, 1);
    gl.set(g, between(v, 6.2, 7.8) * (1 - back));
    // the hand: in from the right, takes an arm of the cross, turns it, goes; again to shut it
    const reach = v < 4 ? inOut(v, 0.15, 0.6, 1.6, 0.6) : inOut(v, 7.7, 0.55, 8.95, 0.6);
    const ang = 0.55 + turn, grab = V(TAP.hx + TAP.r * Math.cos(ang), TAP.hy + TAP.r * Math.sin(ang), TAP.hz + 0.012);
    const away = V(0.72, 0.92, 0.3), where = away.lerp(grab, EASE.smooth(reach));
    hand.pose('relaxed', hand.pinch(0.028 * u), EASE.smooth(Math.min(1, reach * 1.3)));
    hand.place({ at: where.clone(), by: 'pinch', fingers: [-0.85, -0.45, -0.25], palm: [-0.25, -0.75, -0.45], elbow: where.clone().add(new THREE.Vector3(0.34 * u, 0.13 * u, 0.06 * u)) });
    fadeHand(live * Math.min(1, reach * 2.5));
  } };
}
export const SCENES = { 'q-mountain-to-tap': make };
