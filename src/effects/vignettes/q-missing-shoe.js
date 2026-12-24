// 無くなる to be missing (w1529550): four pairs of shoes in an exact row on a stepping stone. A fox trots in (0.9), looks
// them over, takes one brown shoe by the heel (3.1) and is gone (4.2). A gentleman comes out in his socks (4.4), steps
// into the brown shoe left (5.6), feels with the other foot (6.0): a gap. Far back three cubs sleep in his shoe.
// He stands on one leg looking at the gap 6.8-9.3; then he fades and the shoe is back. 10 s loop.
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { fader } from './scene-kit.js';
import { PITCH, X0, GAP, ROWZ, YAW, rowY, row, shoe, house, stone, wood, cubs, fox, bowtie } from './q-missing-shoe-parts.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const W = new THREE.Group(); W.name = 'world'; W.position.copy(L(0, 0, 0)); group.add(W);
  W.add(house(u), stone(u), wood(u), row(u));
  const taken = shoe(u, 'taken-shoe'); W.add(taken);
  const den = cubs(u); den.position.set(1.39 * u, 0.37 * u, -0.22 * u); den.userData.s = 1.15; W.add(den);
  const F = fox(u); F.group.rotation.order = 'YXZ'; W.add(F.group);
  const mu = u * 0.82, man = toy(mu, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'suit', top: 0x34436b, bottom: 0x34436b, shoes: 0xf0ebe0, tie: 0xc22626, glasses: true });
  W.add(man.group);
  const D = man.dims, tie = bowtie(mu); tie.position.set(0, D.neck - 0.037 * u, 0.07 * u); man.group.add(tie);
  const fadeMan = fader(man.group), fadeFox = fader(F.group), fadeDen = fader(den), fadeShoe = fader(taken);
  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  const home = new THREE.Vector3((X0 + GAP * PITCH) * u, (rowY(ROWZ) + 0.012) * u, ROWZ * u);
  // where he stands: his right foot over the brown shoe that is left, the other over the gap
  const stand = new THREE.Vector3((X0 + (GAP + 1) * PITCH - 0.036) * u, (rowY(ROWZ) + 0.032) * u, (ROWZ - 0.02) * u);
  const way = [[4.3, [0.27, 0.19, -0.14]], [5.0, [0.52, 0.19, -0.04]], [5.55, [stand.x / u, stand.y / u, stand.z / u]]];
  const HEEL = 0.052, grab = 3.15, FX = home.x / u + 0.205, mouth = new THREE.Vector3();
  const mouthAt = (out) => { F.group.updateMatrix(); F.head.updateMatrix(); return out.set(0.085 * u, -0.022 * u, 0).applyMatrix4(F.head.matrix).applyMatrix4(F.group.matrix); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const end = EASE.smooth(between(v, 9.35, 9.9));
    // the fox
    const come = EASE.out(between(v, 0.7, 2.0)), turn = EASE.smooth(between(v, 3.35, 3.7)), go = EASE.in(between(v, 3.55, 4.35));
    const moving = between(v, 0.7, 0.85) * (1 - between(v, 1.6, 1.95)) + between(v, 3.4, 3.55) * (1 - between(v, 4.2, 4.35));
    const fx = lerp(1.75, FX, come) + go * (1.75 - FX);
    F.group.position.set(fx * u, (0.135 + moving * Math.abs(Math.sin(v * 14)) * 0.012) * u, 0.1 * u);
    F.group.rotation.set(0, lerp(Math.PI, Math.PI * 2, turn), 0);
    F.legs.forEach((l, i) => { l.rotation.z = moving * Math.sin(v * 14 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5; });
    F.tail.rotation.z = -0.1 + Math.sin(v * 5) * 0.12 + bump(v, 2.2, 0.8) * 0.2;
    // he looks along the row like a customer, then bends to the heel
    const look = EASE.smooth(between(v, 1.8, 2.2)) * (1 - turn), bend = EASE.smooth(between(v, 2.85, 3.15)) * (1 - EASE.smooth(between(v, 3.2, 3.5)));
    F.head.rotation.set(0, look * (0.75 + Math.sin((v - 2.0) * 5) * 0.45 * (1 - bend)) + turn * (1 - turn) * 1.5 - turn * 0.4, -0.15 * look - bend * 0.95);
    F.group.position.y -= bend * 0.012 * u;
    fadeFox(v < 0.7 || v > 4.35 ? 0 : 1 - between(v, 4.15, 4.35));
    // the shoe: in the row, then hanging by its heel from his mouth, then back
    taken.position.copy(home); taken.rotation.set(0, 0, 0);
    const carried = v >= grab && v < 9.5 ? EASE.smooth(between(v, grab, grab + 0.3)) : 0;
    if (carried > 0) {
      mouthAt(mouth);
      Q.copy(mouth); Q.y -= 0.075 * u; Q.x += Math.sin(YAW) * HEEL * u; Q.z += Math.cos(YAW) * HEEL * u * 0.4;
      taken.position.lerp(Q, carried); taken.rotation.x = carried * 0.5;
    }
    fadeShoe(v >= 9.5 ? end : v > 4.15 ? 1 - between(v, 4.15, 4.35) : 1);
    fadeDen(EASE.smooth(between(v, 4.6, 5.4)) * (1 - end));
    den.scale.set(1.15, 1.15 * (1 + 0.025 * Math.sin((v / LOOP) * Math.PI * 8)), 1.15); F.group.scale.setScalar(1.15);
    // the gentleman
    man.reset(); man.idle(t, LOOP);
    let n = 0; while (n < way.length - 2 && v >= way[n + 1][0]) n++;
    const [ta, a] = way[n], [tb, b] = way[n + 1], k = between(v, ta, tb);
    man.group.position.set(lerp(a[0], b[0], k) * u, lerp(a[1], b[1], n ? EASE.smooth(k) : k) * u + (n ? Math.sin(Math.PI * k) * 0.035 * u : 0), lerp(a[2], b[2], k) * u);
    const walk = between(v, 4.3, 4.45) * (1 - between(v, 5.4, 5.55));
    man.group.rotation.y = lerp(1.0, 0.15, EASE.smooth(between(v, 4.9, 5.6)));
    // one foot up: feels down into the gap twice, then holds it in the air
    const lift = EASE.smooth(between(v, 5.65, 6.0)) * (1 - 0.75 * bump(v, 6.05, 0.4) - 0.75 * bump(v, 6.5, 0.4)) * (1 - EASE.smooth(between(v, 9.2, 9.5)));
    if (walk > 0) man.legs((v - 4.3) * 1.5, walk); else man.legs(0.5, lift * 4.8);
    const gaze = EASE.smooth(between(v, 5.7, 6.3)) * (1 - EASE.smooth(between(v, 9.2, 9.5)));
    const peek = bump(v, 5.0, 0.7);
    man.look(-gaze * 0.3, -gaze * 0.55 - peek * 0.35, -gaze * 0.08);
    man.lean(gaze * 0.12, lift * 0.04);
    man.face(v < 6.7 ? 'neutral' : 'thinking', 1);
    man.blink(Math.max(bump(v, 5.2, 0.2), bump(v, 7.9, 0.2), bump(v, 8.8, 0.2)));
    for (const [side, s] of [['L', 1], ['R', -1]]) if (lift > 0.01) man.arm(side, [s * 0.24 * mu, (0.45 + s * 0.02 + 0.015 * Math.sin(v * 4) * s) * mu, 0.03 * mu], Math.min(1, lift * 1.2));
    fadeMan(v < 4.3 ? 0 : between(v, 4.3, 4.55) * (1 - between(v, 9.35, 9.65)));
  } };
}
export const SCENES = { 'q-missing-shoe': make };
