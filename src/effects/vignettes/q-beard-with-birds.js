// ひげ moustache, beard (w1601810): grandfather on a garden bench under an apple tree, with a snow-white beard that runs
// over chest, lap and knees down to the grass and along it, and a moustache with turned-up tips. A sparrow lands and slips
// in (0.2-1.7), a second follows with a straw (1.3-2.6), he lifts a lock: a nest with three open beaks (2.6-4.7). The
// granddaughter walks along the beard from its end (2.6-4.6), climbs on the bench, kisses his cheek (5.1-5.8) and pulls
// out a pencil, a biscuit and his glasses (5.8-7.3). Held: the whole beard, a sparrow looking out, until 9.4. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { fader } from './scene-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { toy } from './toy-people.js';
import * as P from './q-beard-with-birds-parts.js';

const LOOP = 10, GX = 0.62, Z0 = -0.14, SEAT = 0.25;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'root'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  root.add(P.garden(GX, SEAT, Z0));
  const man = toy(u * 1.22, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', top: 0xc28a34, bottom: 0x4a3a30, shoes: 0x3a2418 });
  group.add(man.group); man.group.position.copy(L(GX, 0, Z0));
  man.reset(); man.sit(1, SEAT * u); man.handPos('R'); man.group.updateMatrixWorld(true);
  const head = man.head.getWorldPosition(new THREE.Vector3()).sub(L(0, 0, 0)).divideScalar(u); head.y += man.dims.headY / u;
  const R = man.dims.headR / u, wind = { value: 0 };
  root.add(P.beard(head, R, Z0, wind));
  const mo = P.moustache(R, wind); mo.position.y = man.dims.headY / u; const mh = new THREE.Group(); mh.scale.setScalar(u); mh.add(mo); man.head.add(mh); mo.position.y = man.dims.headY / u;
  // checked shirt and braces: thin bands on the chest, either side of the beard
  const torso = man.group.getObjectByName('torso'), k = 1.22 * u;
  const bands = [];
  for (const s of [-1, 1]) {
    bands.push([pillow(0.022, 0.21, 0.008, 0.4).rotateX(-0.04).translate(s * 0.07, 0.13, 0.092), 0x3a2a22]);
    for (const y of [0.07, 0.14]) bands.push([pillow(0.07, 0.008, 0.006, 0.4).rotateY(s * 0.55).translate(s * 0.085, y, 0.079), 0xf0d8a0]);
  }
  torso.add(still(k, bands, 'braces'));
  const NY = head.y - R - 0.15, NEST = [GX + 0.015, NY, Z0 + 0.285];
  const nest = P.nest(); nest.g.position.set(...NEST); root.add(nest.g);
  const lock = new THREE.Group(); lock.name = 'flap'; lock.position.set(GX, NY + 0.11, Z0 + 0.34); lock.scale.set(1.35, 1.1, 1); lock.add(P.lock(wind)); root.add(lock);
  const b1 = P.sparrow(false), b2 = P.sparrow(true); root.add(b1.g, b2.g);
  const girl = toy(u, { age: 'child', hair: 'ponytail', hairColor: 'chestnut', outfit: 'tee', top: 0x2f8ea8, bottom: 0x3a4a78, shoes: 0xc8403a });
  group.add(girl.group); const girlFade = fader(girl.group);
  const things = P.finds(); things.forEach((t) => root.add(t));
  const toMan = (p) => L(...p).sub(man.group.position), tmp = new THREE.Vector3(), o = L(0, 0, 0);
  const at = (v3) => tmp.copy(v3).sub(o).divideScalar(u);                       // stage position -> plan point
  const fly = (b, v, a, z, from, to, into) => {                                // fly in, perch, slip into the beard
    const k = EASE.out(between(v, a, a + 0.8)), d = EASE.smooth(between(v, z, z + 0.35));
    b.g.position.set(lerp(from[0], to[0], k), lerp(from[1], to[1], k) + 0.1 * Math.sin(k * Math.PI) + 0.05 * bump(v, z, 0.35), lerp(from[2], to[2], k));
    b.g.position.lerp(tmp.set(...into), d);
    b.flap(k < 1 ? (0.3 + Math.pow(Math.sin(v * 12), 2) * 0.8) * (1 - between(v, a, a + 0.8)) : 0.5 * bump(v, z, 0.35));
    b.g.visible = v > a && d < 0.98;
    return d;
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    wind.value = v / LOOP;
    // grandfather: watches the bird, lifts the lock, smiles at the girl
    const lift = inOut(v, 2.65, 0.5, 4.35, 0.45);
    man.reset(); man.idle(t, LOOP); man.sit(1, SEAT * u); man.face('smile', 1); man.blink(bump(v, 1.9, 0.18) + bump(v, 8.3, 0.18) + inOut(v, 5.3, 0.15, 5.75, 0.15));
    man.look(0.12 * inOut(v, 0.3, 0.4, 1.6, 0.4) + 0.3 * inOut(v, 4.9, 0.4, 7.1, 0.5) - 0.06 * lift, -0.2 * lift - 0.1 * inOut(v, 0.6, 0.4, 2.0, 0.4), 0);
    lock.rotation.z = -1.05 * lift; lock.rotation.x = -0.25 * lift;
    const tip = [GX - 0.21 * Math.sin(1.05 * lift) - 0.015, NY + 0.11 - 0.21 * Math.cos(1.05 * lift), Z0 + 0.39];
    man.arm('R', toMan(tip), inOut(v, 2.25, 0.4, 4.6, 0.5));
    man.arm('L', toMan([GX + 0.23, SEAT + 0.13, Z0 + 0.1]), 1);
    nest.g.visible = lift > 0.03; nest.g.position.z = NEST[2] - 0.07 * (1 - lift) + 0.03 * lift; nest.g.scale.setScalar(1 + 0.3 * lift);
    for (let i = 0; i < 3; i++) nest.chirp(i, between(lift, 0.5, 1) * Math.max(0, Math.sin(v * 9 + i * 2.1)));
    // sparrows
    const chest = [GX - 0.11, NY + 0.04, Z0 + 0.37];
    fly(b1, v, 0.15, 1.45, [0.22, 0.34, 0.36], chest, [GX - 0.05, NY + 0.02, Z0 + 0.14]);
    b1.g.rotation.set(0, -0.6 + 1.1 * inOut(v, 0.95, 0.15, 1.25, 0.15), 0);
    // the first one comes back out and looks from the beard until the end
    const out = EASE.back(between(v, 6.9, 7.4)) * (1 - between(v, 9.45, 9.7));
    if (v > 6.9) { b1.g.visible = out > 0.02; b1.flap(0); b1.g.position.set(GX - 0.1, NY - 0.04, Z0 + 0.22 + 0.13 * out); b1.g.rotation.set(0, -0.2 + 0.6 * inOut(v, 7.9, 0.2, 8.6, 0.2), 0.08 * bump(v, 8.7, 0.3)); }
    fly(b2, v, 1.25, 2.25, [1.42, 0.5, 0.42], [GX + 0.12, NY + 0.02, Z0 + 0.37], [GX + 0.05, NY - 0.01, Z0 + 0.14]);
    b2.g.rotation.set(0, -0.5, 0);
    // granddaughter
    const walk = EASE.smooth(between(v, 2.5, 4.4)), up = EASE.smooth(between(v, 4.45, 4.95)), lean = inOut(v, 5.05, 0.3, 5.55, 0.3);
    const gx = lerp(lerp(1.36, 1.05, walk), GX + 0.38, up), gy = lerp(0, SEAT, up) + 0.13 * bump(v, 4.45, 0.5), gz = lerp(lerp(0.29, 0.17, walk), Z0 + 0.09, up);
    girl.reset(); girl.idle(t, LOOP); girl.group.position.copy(L(gx, gy, gz)); girl.group.rotation.y = lerp(-1.25, -0.35, up);
    girl.legs(walk * 2.5, inOut(v, 2.5, 0.25, 4.15, 0.3)); girl.face('smile', 1); girl.blink(bump(v, 3.4, 0.18) + lean);
    girl.lean(0.1 * lean, -0.0); girl.group.rotation.z = 0.14 * lean; girl.group.position.x -= 0.04 * u * lean;
    girl.look(-0.5 * lean - 0.25 * up, -0.3 * inOut(v, 2.6, 0.3, 4.2, 0.3) - 0.2 * inOut(v, 5.9, 0.2, 7.2, 0.3), 0);
    girlFade(between(v, 2.3, 2.7) * (1 - between(v, 9.45, 9.85)));
    // three finds: out of the beard, held up, laid on the bench
    const beardAt = [GX + 0.16, NY - 0.03, Z0 + 0.31], rest = [[1.07, SEAT + 0.022, Z0 + 0.09], [1.21, SEAT + 0.075, Z0 + 0.05], [1.33, SEAT + 0.055, Z0 + 0.09]];
    const holdAt = [GX + 0.3, SEAT + 0.33, Z0 + 0.23];
    let reach = 0, target = beardAt;
    things.forEach((th, i) => {
      const a = 5.85 + i * 0.5, pull = EASE.smooth(between(v, a, a + 0.22)), put = EASE.smooth(between(v, a + 0.28, a + 0.55));
      const p = beardAt.map((b, j) => lerp(lerp(b, holdAt[j], pull), rest[i][j], put)); p[1] += 0.07 * bump(v, a + 0.28, 0.27);
      th.position.set(...p); th.rotation.set(i === 0 ? 0 : -0.1, 0, i === 0 ? lerp(0.5, Math.PI / 2 - 0.25, put) : 0);
      th.visible = v > a && v < 9.6; th.scale.setScalar(1.35 * (0.3 + 0.7 * pull) * (1 - between(v, 9.3, 9.6)));
      if (v > a - 0.2 && v < a + 0.3) target = beardAt.map((b, j) => lerp(b, holdAt[j], pull));
    });
    reach = inOut(v, 5.65, 0.2, 7.2, 0.3);
    girl.arm('R', L(...target).sub(girl.group.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -girl.group.rotation.y), reach);
  } };
}
export const SCENES = { 'q-beard-with-birds': make };
