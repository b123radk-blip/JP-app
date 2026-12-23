// はい (w1010080) "Yes, I'm here": a roll call on a sailing ship in bright wind (loop 10 s). The captain taps his list
// (0.6-1.1) and looks at the first sailor, whose arm shoots up with a hard nod (1.4); tick. The second the same, faster
// (2.6); tick. The third, small, is hidden behind a barrel; the captain looks round and lifts his hands (3.8-5.0); an arm
// shoots up from behind the barrel, waving (5.2), and he jumps out (6.0) nodding with his whole body; tick. Held 6.6-9.0:
// three raised arms, the last one lit. 9.0-10 everything runs back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow } from './scene-kit.js';
import { G, still, ball, lathe, track, armKeys, floorY, planks, wear, dress, shine, fromToy, raiser } from './q-yes-roll-call-parts.js';
import { sea, rail, mast, barrel, capCaptain, capSailor, beard, board } from './q-yes-roll-call-props.js';
const LOOP = 10;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  at(planks(u, { x0: 0.12, x1: 1.52 }), 0, 0, 0);
  const water = at(sea(u), 0.93, 0, -0.42);
  at(rail(u, 1.12), 0.93, floorY(-0.34), -0.34);
  const ship = at(mast(u), 0.99, floorY(-0.31), -0.31);
  at(barrel(u), 1.12, floorY(0.04), 0.04);

  const cap = toy(u, { age: 'adult', outfit: 'suit', top: 0x1f2c55, bottom: 0xe9e4d6, shoes: 0x1c1618, tie: 0xe0b040, hair: 'short', hairColor: 'grey', skin: 'warm' });
  wear(cap, capCaptain(u, cap), beard(u, cap)); group.add(cap.group);
  const sailor = (skin, hairColor, hair) => {
    const t = toy(u, { age: 'adult', outfit: 'sweater', top: 0xf4f2ea, bottom: 0x233252, shoes: 0x30241e, skin, hair, hairColor });
    dress(t, u, 0xf4f2ea, 'if (fract(p.y * 17.0 + 0.2) > 0.5 && p.y < 0.215) diffuseColor.rgb = vec3(0.02, 0.07, 0.2);');
    wear(t, capSailor(u, t)); group.add(t.group); return t;
  };
  const men = [sailor('light', 'brown', 'short'), sailor('tan', 'black', 'curly'), sailor('light', 'chestnut', 'sidepart')];
  men[2].group.scale.setScalar(0.84);
  const skins = [0xf6c7a4, 0xd99a6c, 0xf6c7a4], arms = men.map((t, i) => raiser(t, u, 'L', 0xf4f2ea, skins[i]));
  const list = board(u); group.add(list.group);
  const lit = at(glow(u, { color: 0xffc23a, w: 0.62, h: 0.95, power: 1.3 }), 1.23, 0.45, -0.06);

  const down = null;
  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    water.set(v / LOOP); ship.set(v / LOOP);

    // the captain
    cap.reset(); cap.idle(time, LOOP);
    cap.group.position.copy(L(0.27, floorY(0.08), 0.08)); cap.group.rotation.y = track(v, [[0, 0.5], [3.8, 0.5], [4.2, 0.05], [4.5, -0.35], [4.8, 0.5], [10, 0.5]]);
    cap.face(v > 4 && v < 5.2 ? 'thinking' : 'smile', 1); cap.blink(bump(v, 0.3, 0.2) + bump(v, 7.6, 0.2));
    const nodC = bump(v, 1.95, 0.4) + bump(v, 3.35, 0.35) + bump(v, 7.0, 0.45) + bump(v, 7.6, 0.45);
    const yaw = track(v, [[0, 0.1], [0.6, -0.2], [1.2, 0.3], [2.3, 0.3], [2.7, 0.6], [3.7, 0.6], [4.1, -0.3], [4.5, -0.5], [4.9, 0.4], [5.3, 0.75], [9, 0.75], [10, 0.1]]);
    cap.look(yaw, -0.32 * nodC - 0.25 * inOut(v, 0.5, 0.3, 1.0, 0.25), 0.22 * inOut(v, 4.4, 0.3, 5.0, 0.3));
    const hb = [0.12, 0.47, 0.2];
    const shrug = inOut(v, 4.2, 0.35, 4.95, 0.35);
    cap.arm('R', [lerp(-0.07, -0.27, shrug) * u, lerp(0.42, 0.55, shrug) * u, lerp(0.22, 0.1, shrug) * u]);
    const tap = bump(v, 0.62, 0.22) + bump(v, 0.88, 0.22) + bump(v, 1.95, 0.25) + bump(v, 3.35, 0.25) + bump(v, 7.05, 0.3);
    const T = [0.03, 0.47, 0.27];
    armKeys(cap, u, 'L', v, [[0, down], [0.55, T], [1.1, T], [1.5, down], [1.8, down], [1.95, T], [2.3, down], [3.2, down], [3.35, T], [3.7, down], [4.2, down], [4.55, [0.28, 0.55, 0.12]], [4.95, [0.28, 0.55, 0.12]], [5.3, down], [6.9, down], [7.05, T], [7.4, down], [10, down]]);
    const hp = fromToy(cap, cap.handPos('R'));
    list.group.position.set(hp.x + 0.02 * u, hp.y + 0.03 * u - 0.008 * u * tap, hp.z + 0.05 * u);
    list.group.rotation.set(-0.1, 0.1, 0.06);
    list.set([between(v, 2.0, 2.2), between(v, 3.4, 3.6), between(v, 7.1, 7.3)].map((k) => k * (1 - between(v, 9.2, 9.6))));

    // the three sailors
    men.forEach((t, i) => {
      t.reset(); t.idle(time + i, LOOP); t.face('smile', 1); t.blink(bump(v, 0.8 + i * 2.3, 0.2) + bump(v, 8.2 + i * 0.2, 0.2));
    });
    const up = [1.3, 2.75, 5.15];
    [0, 1].forEach((i) => {
      const t = men[i], at0 = up[i], d = i ? 0.42 : 0.5, k = EASE.back(between(v, at0, at0 + d)) * (1 - between(v, 9.0, 9.7));
      t.group.position.copy(L(i ? 0.91 : 0.6, floorY(-0.02), -0.02)); t.group.rotation.y = -0.1;
      
      const nod = bump(v, at0 + 0.25, 0.3) + bump(v, at0 + 0.55, 0.3) + (i ? bump(v, at0 + 0.85, 0.3) : 0) + 0.7 * bump(v, 7.4 + i * 0.15, 0.4);
      t.look(track(v, [[0, 0], [at0 - 0.3, 0], [at0, -0.3], [at0 + 1.1, -0.3], [at0 + 1.6, 0], [10, 0]]), -0.45 * nod);
      t.hop(0.02 * u * bump(v, at0, 0.3));
      arms[i](k, 0.36);
    });
    const s = men[2], out = EASE.smooth(between(v, 6.0, 6.45)) - EASE.smooth(between(v, 9.3, 9.85));
    const x = lerp(1.12, 1.3, out), z = lerp(-0.13, 0.13, out), air = Math.sin(Math.PI * out);
    s.group.position.copy(L(x, floorY(z) + 0.16 * air, z)); s.group.rotation.y = -0.12;
    const stand = EASE.back(between(v, 5.15, 5.45)) * (1 - between(v, 9.5, 9.9));
    const body = inOut(v, 6.45, 0.2, 9.0, 0.3), beat = 0.5 - 0.5 * Math.cos((v - 6.45) * Math.PI * 2 * 1.5);
    s.hop(lerp(-0.2, 0.035, stand) * u * (1 - out) - 0.03 * u * beat * body);
    s.lean(0.22 * beat * body, 0);
    s.look(track(v, [[0, -0.2], [4, -0.45], [5, -0.3], [5.4, -0.15], [10, -0.2]]), -0.42 * beat * body);
    const wave = inOut(v, 5.45, 0.15, 5.95, 0.15) * Math.sin((v - 5.45) * Math.PI * 6);
    const k = EASE.back(between(v, 5.15, 5.55)) * (1 - between(v, 9.0, 9.65));
    arms[2](k, 0.4 + 0.45 * wave);
    s.face(v > 6.3 && v < 9 ? 'happy' : 'smile', 1);
    const l = inOut(v, 6.3, 0.4, 9.0, 0.5);
    lit.set(0.85 * l); lit.position.x = L(x, 0, 0).x; shine(s, 0.3 + 0.28 * l);
  } };
}
export const SCENES = { 'q-yes-roll-call': make };
