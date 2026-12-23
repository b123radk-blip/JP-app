// カップ cup (w1037670): カップに熱い紅茶を入れます. A quiet table by a window in the morning. One fine white china cup with a
// gold rim and a painted blue branch stands on its saucer; behind it the teapot of the same set. The pot lifts by itself
// (0.6 to 1.7 s), tips and pours clear amber tea (1.9 to 4.0), the level climbing as a warm shade through the thin china;
// it goes back and nods (4.3 to 5.6). The spoon stirs twice (5.4 to 7.0) and lies down, the cup turns its handle toward us
// with a small clink (7.1 to 7.8). The full, steaming cup is held to 9.0, then the tea sinks and all is as before. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { steam, shadow, glow } from './scene-kit.js';
import { SPOUT, inner, makeCup, makeSaucer, makeSpoon, makePot, makeTea, makeStream, makeCloth, makeRoom } from './q-china-cup-parts.js';

const LOOP = 10, LEAN = 0.37, TY = 0.23, CX = 0.85, CZ = 0.03, SY = 0.028, TAU = Math.PI * 2, POUR = 0.68;
const REST = [0.46, 0, -0.23], EMPTY = 0.052, FULL = 0.318;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'morning-root'; root.position.copy(L(0, 0, 0)); group.add(root);
  const room = makeRoom(u); root.add(room.group);
  const top = new THREE.Group(); top.name = 'table-top'; top.position.y = TY * u; top.rotation.x = LEAN; root.add(top);
  const cloth = makeCloth(u, TY - 0.3 * Math.sin(LEAN) - 0.03 * Math.cos(LEAN), 0.3 * Math.cos(LEAN) - 0.02 * Math.sin(LEAN));
  top.add(cloth.top); root.add(cloth.drop);
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); top.add(o); return o; };
  const sh = at(shadow(u, { w: 0.86, d: 0.6 }), CX + 0.04, 0.004, CZ), potSh = at(shadow(u, { w: 0.52, d: 0.34 }), REST[0], 0.005, REST[2]);
  at(makeSaucer(u), CX, 0.002, CZ);
  const cup = makeCup(u); at(cup.group, CX, SY, CZ);
  const tea = makeTea(u); at(tea.mesh, CX, SY, CZ);
  const pot = makePot(u); at(pot, ...REST);
  const spoon = makeSpoon(u); top.add(spoon);
  const stream = makeStream(u); top.add(stream.mesh);
  const st = steam(u, { w: 0.4, h: 0.46, n: 3 }); at(st, CX, SY + 0.33, CZ + 0.03);
  const clink = at(glow(u, { color: 0xfff0c8, w: 0.1 }), CX, SY + 0.35, CZ + 0.22);
  const tip = new THREE.Vector3();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const e = (a, d, k = 'smooth') => EASE[k](between(v, a, a + d));
    // the pot: up and over, tipped, level again, home, a nod
    const go = e(0.6, 1.1) - e(4.3, 0.95), tilt = POUR * (e(1.55, 0.45) - e(3.85, 0.45));
    const c = Math.cos(POUR), s = Math.sin(POUR);
    const over = [CX - 0.08 - (SPOUT[0] * c + SPOUT[1] * s), 0.55 - (-SPOUT[0] * s + SPOUT[1] * c), CZ];
    const nod = bump(v, 5.25, 0.4);
    pot.position.set(lerp(REST[0], over[0], go) * u, (lerp(REST[1], over[1], go) + 0.14 * Math.sin(Math.PI * go) * (1 - go * 0.5)) * u, lerp(REST[2], over[2], go) * u);
    pot.rotation.z = -tilt - 0.13 * nod; pot.updateMatrix();
    tip.set(SPOUT[0] * u, (SPOUT[1] - 0.008) * u, 0).applyMatrix4(pot.matrix);
    potSh.set(1 - 0.75 * go);
    // the tea
    const fill = e(2.05, 2.0, 'linear') * (1 - e(9.0, 0.85));
    const level = lerp(EMPTY, FULL, Math.pow(fill, 0.8));
    cup.U.uLevel.value = fill > 0.005 ? level : 0;
    tea.mesh.visible = fill > 0.005; tea.mesh.position.y = (SY + level) * u; tea.mesh.scale.setScalar(inner(level) - 0.002);
    const head = e(1.85, 0.3, 'in'), tail = e(3.9, 0.3, 'in');
    stream.mesh.visible = head > 0.01 && tail < 0.99;
    stream.U.a.value.copy(tip); stream.U.b.value.set((CX - 0.015) * u, (SY + level) * u, CZ * u);
    stream.U.from.value = tail; stream.U.to.value = head; stream.U.ph.value = ph;
    tea.U.ph.value = ph; tea.U.run.value = inOut(v, 2.0, 0.3, 3.95, 0.7) + 0.5 * inOut(v, 5.9, 0.3, 6.8, 0.6);
    tea.U.k.value = e(2.4, 1.0) * (1 - e(9.0, 0.6));
    // the spoon: from the saucer into the cup, twice round, back
    const into = e(5.3, 0.55) - e(6.85, 0.55), round = TAU * 2 * e(5.75, 1.15, 'smooth') + 0.6;
    const hop = Math.sin(Math.PI * into);
    spoon.position.set(lerp(CX - 0.06, CX + 0.055 * Math.cos(round), into) * u, (lerp(0.085, SY + 0.23, into) + 0.36 * hop) * u, lerp(CZ + 0.29, CZ + 0.05 * Math.sin(round), into) * u);
    spoon.rotation.set(lerp(0.5, 0, into), lerp(-0.12, 0, into), lerp(0.02, 1.15 + 0.08 * Math.sin(round), into));
    // the cup turns its handle to us and clinks
    const turn = e(7.1, 0.65) - e(9.05, 0.85), tap = bump(v, 7.74, 0.22);
    cup.group.rotation.y = -0.62 * turn;
    cup.group.position.y = (SY + 0.012 * tap) * u;
    tea.mesh.position.y += 0.012 * tap * u;
    clink.set(0.7 * bump(v, 7.72, 0.4));
    const full = e(3.2, 1.2) * (1 - e(8.95, 0.8));
    cup.U.uGlow.value = 0.35 + 0.65 * e(4.0, 3.5) * (1 - e(9.0, 0.8));
    st.set(3.0 * full, (ph * 3) % 1);
    sh.set(0.9); room.light.set(0.22);
  } };
}
export const SCENES = { 'q-china-cup': make };
