// ガソリン gasoline; petrol (w1040250): evening on a desert road, an old mint-green car cut open so that tank, pipe and engine
// show: all dry, the gauge at the bottom. A hand unscrews the cap (0.6-2.0), lifts the red can (2.5-3.4) and pours amber
// petrol (3.2-6.4): tank, pipe and engine fill gold, the needle climbs, the headlamps glow. Cap on (7.2-8.5), full car held,
// then the level runs back (9.0-9.9). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, mist, shadow } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { car, wheels, liquid, flow, amber, can, cap, gauge, land } from './q-fill-the-tank-parts.js';

const LOOP = 10, MOUTH = [1.035, 0.478, 0.02], SET = [0.93, 0.462, 0.03], STAND = [1.315, 0.004, 0.06], HANDLE = [0.008, 0.275];
const F = [-0.82, -0.57, 0], P = [0.57, -0.82, 0];
function checkCuff(h, u) {
  h.group.traverse((o) => {
    const m = o.material; if (!o.isMesh || !m?.color || m.color.getHex() !== 0xa83a2c) return;
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCk;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCk = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCk;').replace('#include <color_fragment>',
        `#include <color_fragment>\n{ vec3 q = vCk * ${(95 / u).toFixed(3)}; float a = step(0., sin(q.y)), b = step(0., sin(atan(vCk.z, vCk.x) * 12.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.04, .02, .03), .42 * (a + b)) + .05 * (1. - a) * (1. - b); }`);
    };
    m.customProgramCacheKey = () => 'check-cuff'; m.needsUpdate = true;
  });
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'ground'; root.position.copy(L(0, 0, 0)); group.add(root);
  const at = (o, p) => { o.position.set(p[0] * u, p[1] * u, p[2] * u); return o; };
  const add = (...o) => { root.add(...o); return o[0]; };
  const run = { value: 0 };
  add(land(u));
  const under = at(add(shadow(u, { w: 1.1, d: 0.3 })), [0.68, 0.014, 0.02]); under.set(1);
  const body = new THREE.Group(); body.name = 'car-all'; add(body);
  const C = car(u); body.add(C.g); add(wheels(u));
  const fuel = at(liquid(u, 0.275, 0.152, 0.045, 'petrol'), [0.9425, 0.234, 0.027]); body.add(fuel);
  const bowl = at(liquid(u, 0.034, 0.055, 0.03, 'bowl'), [0.438, 0.232, 0.05]); body.add(bowl);
  const glassM = new THREE.MeshStandardMaterial({ color: 0xdfeaf2, roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false });
  const bowlGlass = at(new THREE.Mesh(new THREE.CylinderGeometry(0.024 * u, 0.024 * u, 0.066 * u, 20), glassM), [0.438, 0.261, 0.052]); body.add(bowlGlass);
  const runs = [[0.85, 0.236, 0.062], [0.84, 0.19, 0.075], [0.79, 0.172, 0.078], [0.62, 0.166, 0.078], [0.5, 0.172, 0.078], [0.45, 0.2, 0.076], [0.438, 0.236, 0.062]];
  const empty = flow(u, runs, 0.008, 'pipe-glass', new THREE.MeshStandardMaterial({ color: 0x4a5058, roughness: 0.15, metalness: 0.4 }));
  const full = flow(u, runs, 0.0108, 'pipe-petrol', amber(u, run)); body.add(empty, full);
  const neckP = [[1.035, 0.47, 0.03], [1.03, 0.425, 0.066], [1.012, 0.39, 0.055]];
  const neck = flow(u, neckP, 0.014, 'neck', new THREE.MeshStandardMaterial({ color: 0xc8ced6, roughness: 0.25, metalness: 0.5 }));
  const neckFuel = flow(u, neckP, 0.0155, 'neck-petrol', amber(u, run)); body.add(neck, neckFuel);
  const mouth = at(new THREE.Mesh(new THREE.TorusGeometry(0.019 * u, 0.006 * u, 10, 28).rotateX(Math.PI / 2), neck.material), MOUTH); mouth.position.y -= 0.01 * u; body.add(mouth);
  const gg = gauge(u, 0.65, 0.322); body.add(gg.g);
  const jug = add(can(u));
  const lid = add(cap(u));
  const sh = add(shadow(u, { w: 0.22, d: 0.14 })); at(sh, [STAND[0], 0.014, STAND[2]]);
  // the stream from the can's spout into the neck
  const POUR = 0.95, tipL = [-0.133, 0.29], spout = [MOUTH[0] + 0.028, MOUTH[1] + 0.085];
  const rot = (p, a) => [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  const tr = rot(tipL, POUR), pourAt = [spout[0] - tr[0], spout[1] - tr[1], 0.03];
  const stream = add(flow(u, [[spout[0], spout[1], 0.03], [MOUTH[0] + 0.006, MOUTH[1] + 0.052, 0.028], [MOUTH[0], MOUTH[1] - 0.008, 0.022]], 0.017, 'stream', amber(u, run)));
  const shine = at(add(glow(u, { color: 0xffa820, w: 0.42, h: 0.3 })), [0.945, 0.31, 0.09]);
  const lamp = at(add(glow(u, { color: 0xffe6a8, w: 0.17 })), [0.2, 0.345, 0.11]);
  const puff = at(add(mist(u, { color: 0xb8aaa8, w: 0.18, h: 0.11 })), [1.18, 0.12, 0]);
  const h = realHand(u, { side: 'R', size: 0.27, skin: 'light', sleeve: 0x2e4468, cuff: 0xa83a2c, arm: 0.55 }); add(h.group);
  let checked = false;
  const V = (p) => new THREE.Vector3(p[0] * u, p[1] * u, p[2] * u);
  const mix = (a, b, k, lift = 0) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) + lift * Math.sin(Math.PI * k), lerp(a[2], b[2], k)];

  return { group, step(t) {
    if (!checked) { checkCuff(h, u); checked = true; }
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const seg = (a, b) => EASE.smooth(between(v, a, b));
    const level = seg(3.35, 6.5) * (1 - seg(9.0, 9.9));
    const pouring = between(v, 3.2, 3.45) * (1 - between(v, 6.3, 6.55));
    run.value = ph;
    // cough
    body.position.y = wobble(v, 0.25, 0.8, 7) * 0.006 * u;
    puff.set(bump(v, 0.35, 1.1) * 0.8, ph); puff.position.x = (1.17 + seg(0.35, 1.45) * 0.06) * u;
    // petrol
    fuel.visible = level > 0.01; fuel.scale.y = Math.max(0.001, level * 0.9);
    fuel.userData.U.ph.value = ph * 3; fuel.userData.U.amp.value = (0.0022 + 0.006 * pouring) * u * Math.min(1, level * 6);
    const pipeK = seg(3.9, 5.2) * (1 - seg(9.0, 9.6));
    empty.fill(1); full.fill(pipeK); neck.fill(1); neckFuel.fill(between(v, 3.3, 3.5), between(v, 6.4, 6.65));
    const bk = seg(5.0, 6.2) * (1 - seg(9.0, 9.5)); bowl.visible = bk > 0.01; bowl.scale.y = Math.max(0.001, bk);
    gg.needle.rotation.z = 2.2 - 3.3 * level + wobble(v, 6.5, 0.9, 3) * 0.08;
    const lit = seg(5.2, 6.6) * (1 - seg(9.0, 9.7)); C.lens.material.emissiveIntensity = lit * 1.5; lamp.set(lit * 0.85);
    shine.set(level * 0.22);
    stream.fill(between(v, 3.2, 3.45), between(v, 6.3, 6.55));
    // the can
    const up = seg(2.55, 3.3) * (1 - seg(6.55, 7.2)), turn = seg(2.9, 3.3) * (1 - seg(6.4, 6.9)) * POUR;
    const cp = mix(STAND, pourAt, up, 0.06); at(jug, cp); jug.rotation.z = turn;
    sh.set(1 - up);
    const hr = rot(HANDLE, turn), grip = [cp[0] + hr[0], cp[1] + hr[1], cp[2]];
    // the cap: screwed on, taken off and laid on the deck, then back
    const off = seg(1.55, 2.0) * (1 - seg(7.65, 8.1));
    const unscrew = seg(1.05, 1.55) * (1 - seg(8.1, 8.55));
    const base = [MOUTH[0], MOUTH[1] + unscrew * 0.022, MOUTH[2]];
    const lp = mix(base, SET, off, 0.07); at(lid, lp); lid.rotation.y = unscrew * 7; lid.position.y += body.position.y;
    // the hand
    const onCap = [lp[0], lp[1] + 0.008, lp[2] + 0.012], rest = [1.36, 0.66, 0.12];
    let where, holdBar = 0, gap = 0.05;
    if (v < 0.5) where = rest;
    else if (v < 1.05) { where = mix(rest, onCap, seg(0.5, 1.05), 0.05); gap = lerp(0.09, 0.052, seg(0.8, 1.05)); }
    else if (v < 2.05) where = onCap;
    else if (v < 2.55) { where = mix(onCap, grip, seg(2.05, 2.55), 0.11); gap = 0.08; holdBar = seg(2.2, 2.55); }
    else if (v < 7.25) { where = grip; holdBar = 1; }
    else if (v < 7.65) { where = mix(grip, onCap, seg(7.25, 7.65), 0.11); holdBar = 1 - seg(7.25, 7.5); gap = lerp(0.08, 0.052, seg(7.4, 7.65)); }
    else if (v < 8.6) where = onCap;
    else { where = mix(onCap, rest, seg(8.6, 9.3), 0.05); gap = lerp(0.052, 0.09, seg(8.6, 8.9)); }
    const twist = Math.sin(v * 18) * (bump(v, 1.05, 0.5) + bump(v, 8.1, 0.45)) * 0.25;
    h.pose(h.pinch(gap * u), h.grip(0.011 * u), holdBar);
    const pos = V(where);
    h.place({ at: pos, by: holdBar > 0.5 ? 'grip' : 'pinch', fingers: [F[0], F[1], twist], palm: P });
    if (holdBar > 0 && holdBar < 1) { const a = h.point('pinch'), b = h.point('grip'); h.group.position.add(pos.clone().sub(a.lerp(b, holdBar))); }
    else if (holdBar >= 1) h.group.position.add(pos.clone().sub(h.point('grip')));
  } };
}
export const SCENES = { 'q-fill-the-tank': make };
