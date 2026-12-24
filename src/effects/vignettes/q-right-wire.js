// 正しい right; correct (w1376600): 正しい線を切りました. A grey box on a bench under one hard lamp, three thick wires (red,
// blue, yellow) and six lamps that go out like a countdown. Gloved hands with cutters: 0.0-2.3 round the red wire, a tremble,
// a drop of sweat; 2.3-3.5 away to the yellow; hesitation; 4.5-5.2 firmly to the blue; 5.7 snip, the ends spring apart;
// 5.9 all dark; 6.3 all six lamps green, the back of the box folds down and a ballerina with golden bells rises and turns;
// 7.0 the left hand gives a thumbs up. HOLD 6.3..9.2. Then the dancer sinks, the wire joins and the lamps turn amber. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, shadow, beam, mat, rbox, solid } from './scene-kit.js';
import { bench, casing, lid, wire, cutters, lamps, workLamp, drop, wholeWires, ballerina } from './q-right-wire-parts.js';

const LOOP = 10, A0 = 0.75, DIR = new THREE.Vector3(Math.sin(A0), 0, Math.cos(A0)), BX = 0.8, BY = 0.2, TOP = 0.63;
const WIRES = [[0.57, 0xe8262e, 'red'], [0.8, 0x1e6cf0, 'blue'], [1.03, 0xffcf14, 'yellow']];
const OUT = [0.8, 1.7, 2.6, 3.45, 4.3, 5.9];
// [leaves, arrives, x, how far below the wire]
const PATH = [[0.1, 0.8, 0.57, 0], [2.3, 2.75, 0.57, 0.09], [2.9, 3.5, 1.03, 0], [4.35, 4.95, 0.8, 0], [5.95, 6.4, 0.8, 0.055], [9.3, 9.95, 0.57, 0.085]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const unit = (x, y, z) => L(x, y, z).divideScalar(u);
  add(bench(u), BX, BY, 0);
  add(casing(u), BX, BY, -0.02);
  const back = add(lid(u), BX, BY + 0.19, -0.14);
  const [red, blue, yellow] = WIRES.map(([x, color]) => {
    const c = unit(x, TOP, 0.04), a = unit(x, BY + 0.16, 0.04).addScaledVector(DIR, -0.11), b = unit(x, BY + 0.19, 0.04).addScaledVector(DIR, 0.115);
    return { a, c, b, color };
  });
  group.add(wholeWires(u, [red, yellow]));
  const cable = wire(u, blue.a, blue.c, blue.b, blue.color, 'wire-blue'); group.add(cable.group);
  const xs = [0, 1, 2, 3, 4, 5].map((i) => unit(0.525 + i * 0.11, 0, 0).x), lampY = unit(0, 0.96, 0).y, lampZ = unit(0, 0, -0.1).z;
  const row = lamps(u, xs, lampY, lampZ, unit(0, BY, 0).y); group.add(row.group);
  add(solid(u, mat.plaster(u, 0x34444e), 'wall', rbox(0.94, 1.16, 0.02, 0.008)), 0.82, 0.58, -0.25);
  add(workLamp(u), 0.8, 1.13, 0.02);
  const cone = beam(u, { len: 0.68, r0: 0.06, r1: 0.42, color: 0xfff0c8 }); cone.rotation.z = -Math.PI / 2; add(cone, 0.8, 1.12, -0.02);
  const pool = glow(u, { color: 0xffe2a8, w: 0.9, h: 0.9 }); add(pool, 0.8, 0.42, -0.19);
  const cut = cutters(u); group.add(cut.group);
  const bead = drop(u); group.add(bead);
  const splash = glow(u, { color: 0xbfe4ff, w: 0.1, h: 0.04 }); add(splash, 0.68, BY + 0.012, 0.19);
  const dancer = ballerina(u); group.add(dancer.group);
  const dim = shadow(u, { w: 1.5, d: 1.15, color: 0x020306 }); dim.rotation.x = Math.PI / 2; dim.renderOrder = 6; add(dim, 0.82, 0.54, 0.3);
  const sparks = glow(u, { color: 0xfff6d0, w: 0.2 }); add(sparks, 0.8, TOP, 0.09); sparks.renderOrder = 7;

  const gloves = { size: 0.28, skin: 0x3c404c, sleeve: 0x2a3142, arm: 0.36, glow: 0.3 };
  const right = realHand(u, { side: 'R', ...gloves }), left = realHand(u, { side: 'L', ...gloves }); group.add(right.group, left.group);

  const amber = new THREE.Color(0xffb428), green = new THREE.Color(0x35ff6a), off = new THREE.Color(0x26282c), c = new THREE.Color();
  const ZV = new THREE.Vector3(0, 0, 1);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // where the cutters are
    let x = 0.57, low = 0.085;
    for (const [a, b, X, D] of PATH) { const k = EASE.smooth(between(v, a, b)); x = lerp(x, X, k); low = lerp(low, D, k); }
    const shake = 0.006 * Math.sin(v * 31) * inOut(v, 1.1, 0.3, 2.05, 0.25) + 0.004 * Math.sin(v * 27) * inOut(v, 3.6, 0.2, 4.2, 0.2);
    const travel = bump(v, 2.9, 0.6) + bump(v, 4.35, 0.6);
    const snip = EASE.in(between(v, 5.66, 5.9)), again = EASE.smooth(between(v, 6.0, 6.4)), healed = EASE.smooth(between(v, 9.2, 9.7));
    const open = lerp(lerp(0.42, 0.02, snip), 0.42, again) - 0.1 * inOut(v, 1.0, 0.4, 1.9, 0.3);
    cut.open(open);
    const at = L(x + shake, TOP - low + 0.025 * travel - 0.012 * bump(v, 5.2, 0.45), 0.04);
    cut.group.rotation.set(0, A0, -0.04, 'YXZ'); cut.group.position.copy(at); cut.group.position.y -= 0.062 * u;

    // the hand on the handles
    cut.group.updateMatrix();
    const hold = new THREE.Vector3(0.004 * u, -0.13 * u, 0).applyMatrix4(cut.group.matrix);
    right.pose(right.grip(0.028 * u + open * 0.012 * u));
    right.place({ at: hold, by: 'grip', fingers: [-0.55, 0.12, -0.83], palm: [-0.83, 0, 0.55], elbow: hold.clone().add(new THREE.Vector3(0.25 * u, -0.22 * u, 0.34 * u)) });

    // the left hand steadies the box, then thumbs up
    const up = inOut(v, 6.7, 0.6, 9.0, 0.6);
    left.pose(left.grip(0.035 * u), 'thumb', up);
    const lp = L(0.44, BY + 0.09, 0.14).lerp(L(0.43, 0.52, 0.22), up);
    lp.y += 0.015 * u * bump(v, 7.4, 0.35) - 0.02 * u * inOut(v, 9.0, 0.4, 9.5, 0.4);
    const f = new THREE.Vector3(0.6, 0.42, -0.68).lerp(new THREE.Vector3(0.68, 0.55, -0.48), up).normalize();
    const p = new THREE.Vector3(0.8, -0.1, 0.6).lerp(new THREE.Vector3(0.3, -0.05, 0.95), up).normalize();
    left.place({ at: lp, by: 'grip', fingers: f.toArray(), palm: p.toArray(), elbow: lp.clone().add(new THREE.Vector3(lerp(-0.24, -0.16, up) * u, lerp(-0.22, -0.26, up) * u, 0.24 * u)) });

    // the blue wire parts and joins again
    const apart = snip * (1 - healed), jig = wobble(v, 5.9, 0.9, 5) * 0.07;
    cable.back.g.quaternion.setFromAxisAngle(ZV, (0.46 + jig) * apart); cable.front.g.quaternion.setFromAxisAngle(ZV, -(0.46 + jig) * apart);
    cable.back.core.visible = cable.front.core.visible = apart > 0.03;
    sparks.set(bump(v, 5.68, 0.45));

    // lamps: amber, out one by one, all green
    const all = EASE.smooth(between(v, 6.25, 6.55)) * (1 - between(v, 9.2, 9.45));
    for (let i = 0; i < 6; i++) {
      const gone = between(v, OUT[i], OUT[i] + 0.2), again2 = EASE.smooth(between(v, 9.45 + i * 0.06, 9.65 + i * 0.06));
      const lit = Math.max(1 - gone, again2) * (all > 0 ? 0 : 1);
      c.copy(off).lerp(amber, lit).lerp(green, all);
      row.set(i, c);
    }
    row.halo(all * 0.55);
    const dark = inOut(v, 5.85, 0.25, 6.2, 0.3);
    dim.set(dark * 1.1); cone.set(0.22 * (1 - 0.85 * dark)); pool.set(0.32 * (1 - dark) + 0.12 * all);

    // the drop of sweat
    const fall = between(v, 1.55, 2.15);
    bead.visible = v > 1.3 && v < 2.15;
    bead.position.copy(L(0.68, lerp(0.64, BY + 0.03, fall * fall), 0.19));
    bead.scale.setScalar(Math.max(0.01, EASE.smooth(between(v, 1.3, 1.55))) * 2);
    splash.set(bump(v, 2.14, 0.5));

    // the back folds down and the dancer rises
    const fold = EASE.smooth(between(v, 6.35, 6.95)) * (1 - EASE.smooth(between(v, 9.3, 9.85)));
    back.rotation.x = -1.45 * fold;
    const rise = EASE.out(between(v, 6.55, 7.35)) * (1 - EASE.smooth(between(v, 9.0, 9.5)));
    dancer.group.position.copy(L(0.925, lerp(0.2, 0.725, rise), -0.07));
    dancer.group.scale.setScalar(lerp(0.6, 0.94, rise)); dancer.group.visible = rise > 0.02;
    dancer.top.rotation.y = between(v, 6.6, 9.4) * Math.PI * 4;
    dancer.bells.forEach((b, i) => { b.rotation.z = 0.3 * Math.sin(v * 7 + i * 3) * rise; });
  } };
}
export const SCENES = { 'q-right-wire': make };
