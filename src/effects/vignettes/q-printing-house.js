// 新聞社 newspaper company (w1362400): at night, one stone building is lit, cut open like a doll's house. Upstairs an
// editor, two reporters and a photographer write and pass sheets; below a great press runs paper over its cylinders and
// sends newspapers out on a belt, where a man holds up the front page. 4.8 s he puts it down, 5.8 s throws a bundle into
// the van, 7 s the van drives off under a pink sky, 9 s the night, the van and the page are back. Loop 10 s.
import * as THREE from 'three';
import { acts, timeline, inOut, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, mist, fader } from './scene-kit.js';
import { toy } from './toy-people.js';
import { building, cylinder, web, page, copiesOf, bundle, desks, photo, van } from './q-printing-house-parts.js';

const LOOP = 10, TAU = Math.PI * 2, P = 0.52;                    // P: the upper floor

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const dawn = at(glow(u, { color: 0xff8a9a, w: 1.7, h: 1.2, power: 0.7 }), 1.05, 0.65, -0.48);
  at(building(u), 0, 0, 0);

  // the press
  const CYL = [[0.45, 0.33, 0.072, 1], [0.575, 0.165, 0.072, -1], [0.7, 0.33, 0.072, 1], [0.37, 0.15, 0.066, 1]];
  CYL.push([0.815, 0.175, 0.036, -1]);                             // the cutting drum
  const cyls = copiesOf(cylinder(u, 0.072), CYL.length); group.add(cyls);
  const band = at(web(u, [[0.37, 0.216], [0.385, 0.33], [0.405, 0.385], [0.45, 0.405], [0.5, 0.385], [0.515, 0.33], [0.515, 0.17], [0.53, 0.115], [0.575, 0.09], [0.62, 0.115], [0.635, 0.17], [0.635, 0.33], [0.655, 0.385], [0.7, 0.405], [0.745, 0.385], [0.765, 0.33], [0.775, 0.2], [0.8, 0.14]], 0.048), 0, 0, -0.022);
  // the belt, tipped toward the viewer, and the copies riding out on it
  const belt = new THREE.Group(); belt.name = 'belt'; at(belt, 0.92, 0.085, 0.09); belt.rotation.x = -0.75;
  const strap = new THREE.Mesh(new THREE.BoxGeometry(0.34 * u, 0.13 * u, 0.012 * u), new THREE.MeshStandardMaterial({ color: 0x30343c, roughness: 0.7, emissive: 0x30343c, emissiveIntensity: 0.3 })); strap.name = 'belt-strap'; belt.add(strap);
  const copies = copiesOf(page(u, 0.082, 0.11, 'copy', 2), 6); belt.add(copies);

  // upstairs
  const person = (opts, x, z, ry, s = 0.5) => { const p = toy(u, { age: 'adult', ...opts }); at(p.group, x, P, z); p.group.scale.setScalar(s); p.group.rotation.y = ry; return p; };
  const repA = person({ hair: 'bun', hairColor: 'black', outfit: 'sweater', top: 0x35707a }, 0.39, -0.13, 0.35);
  const editor = person({ hair: 'bald-with-sides', hairColor: 'grey', outfit: 'tee', top: 0xf0f0ee, bottom: 0x34343c, mustache: true, glasses: true }, 0.62, -0.08, 0, 0.53);
  const repB = person({ hair: 'sidepart', hairColor: 'brown', outfit: 'sweater', top: 0x8a4a5a, glasses: true }, 0.82, -0.13, -0.3);
  const snap = person({ hair: 'short', hairColor: 'auburn', outfit: 'tee', top: 0x5a6a3a, bottom: 0x2c2a28 }, 1.025, -0.09, -0.15, 0.47);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(editor.dims.headR * 1.04, editor.dims.headR * 1.42, 0.022 * u, 32, 1, true, -1.25, 2.5), new THREE.MeshStandardMaterial({ color: 0x1fae70, emissive: 0x1fae70, emissiveIntensity: 0.4, side: THREE.DoubleSide, roughness: 0.4 }));
  shade.name = 'eye-shade'; shade.position.y = editor.dims.headY + editor.dims.headR * 0.55; editor.head.add(shade);
  at(desks(u, [0.39, 0.815], P + 0.018, -0.04), 0, 0, 0);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.002 * u, 0.002 * u, 0.15 * u, 6).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x20181a })); line.name = 'photo-line'; at(line, 0.925, 0.955, -0.04);
  const photos = copiesOf(photo(u), 2); group.add(photos);
  const sheets = copiesOf(page(u, 0.055, 0.072, 'sheet', 2), 3); sheets.userData.flies = true; group.add(sheets);
  
  // the door: the man, the front page, the bundles, the van
  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x2e5a9a, bottom: 0x2a2c34, cap: 0x3a3440 });
  at(man.group, 1.12, 0, 0.14); man.group.scale.setScalar(0.54);
  const front = page(u, 0.17, 0.21, 'front-page'); group.add(front);
  const bundles = copiesOf(bundle(u), 2); group.add(bundles);
  const bp = new THREE.Vector3();
  const car = van(u); group.add(car); const carFade = fader(car);
  const wet = [[0.45, 0xffc060, 0.3], [0.85, 0xffc060, 0.3]].map(([x, c, w]) => {return at(glow(u, { color: c, w, h: 0.075 }), x, -0.004, 0.345); });
  const smoke = at(mist(u, { color: 0x8a90b0, w: 1.2, h: 0.16 }), 0.85, 0.05, 0.33);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, p = v / LOOP;
    const T = timeline(v, { pink: [6.6, 1.8], night: [9.0, 0.95] });
    const pink = T.pink * (1 - T.night);
    dawn.set(pink * 1.3); smoke.set(0.5, p); wet.forEach((w, i) => w.set(0.34 + 0.06 * Math.sin(p * TAU * 5 + i * 2)));

    CYL.forEach(([x, y, rr, s], i) => cyls.set(i, L(x, y, i === 4 ? -0.015 : -0.07), -s * p * TAU * (i === 3 ? 6 : 7), rr / 0.072));
    cyls.commit();
    band.userData.set(p * 18);
    for (let i = 0; i < 6; i++) {
      const q = (i / 6 + p * 5) % 1;
      copies.set(i, bp.set((-0.13 + q * 0.27) * u, 0, (0.012 + q * 0.012) * u), -0.07, Math.min(1, q * 8, (1 - q) * 8));
    }
    copies.commit();

    // reporters type and telephone, sheets fly from hand to hand, the photographer hangs pictures
    [repA, repB].forEach((r, i) => {
      r.reset(); r.idle(t, LOOP); r.sit(1, 0.19 * u); r.face('smile', 1); r.blink(inOut(v, 2 + i * 3, 0.1, 2.15 + i * 3, 0.1));
      const call = i ? inOut(v, 1.2, 0.5, 4.2, 0.5) : inOut(v, 5.4, 0.5, 8.2, 0.5), tap = Math.sin(p * TAU * 24 + i * 2);
      r.lean(0.14 - 0.08 * call, 0); r.look((i ? -0.1 : 0.15) + 0.1 * Math.sin(p * TAU * 2 + i), -0.2 + 0.25 * call, 0.12 * call);
      const hand = new THREE.Vector3(-0.08 * u, (0.34 + 0.02 * Math.max(0, tap)) * u, 0.18 * u), ear = new THREE.Vector3(-0.17 * u, r.dims.neck + 0.1 * u, 0.06 * u);
      r.arm('R', hand.lerp(ear, call), 1); r.arm('L', [0.08 * u, (0.34 + 0.02 * Math.max(0, -tap)) * u, 0.18 * u], 1);
    });
    const give = Math.sin(p * TAU * 6);
    editor.reset(); editor.idle(t, LOOP); editor.face('smile', 1); editor.look(0.3 * Math.sin(p * TAU * 3), -0.06, 0);
    editor.arm('R', [-0.27 * u, (0.39 + 0.06 * Math.max(0, give)) * u, 0.1 * u], 1); editor.arm('L', [0.27 * u, (0.39 + 0.06 * Math.max(0, -give)) * u, 0.1 * u], 1);
    for (let i = 0; i < 3; i++) {
      const q = (p * 4 + i / 3) % 1, from = [0.43, 0.54, 0.69][i], to = [0.55, 0.7, 0.79][i], a = i === 1 ? 1 - q : q;
      sheets.set(i, L(lerp(from, to, a), P + 0.17 + 0.05 * Math.sin(Math.PI * q), 0), 0.5 * Math.sin(q * TAU + i), Math.min(1, q * 6, (1 - q) * 6));
    }
    sheets.commit();
    const peg = Math.sin(p * TAU * 2);
    snap.reset(); snap.idle(t, LOOP); snap.face('smile', 1); snap.look(-0.15 * peg, 0.3, 0);
    snap.arm('R', [-0.27 * u, (0.77 + 0.04 * peg) * u, 0.09 * u], 1); snap.arm('L', [0.17 * u, (0.4 + 0.03 * peg) * u, 0.12 * u], 1);
    [0.89, 0.953].forEach((x, i) => photos.set(i, L(x, 0.955, -0.035), 0.09 * Math.sin(p * TAU * 4 + i * 2), 0.82));
    photos.commit();

    // the man at the door
    const hold = 1 - inOut(v, 4.6, 0.6, 9.1, 0.6), grab = inOut(v, 5.3, 0.45, 5.9, 0.4), toss = inOut(v, 5.95, 0.3, 6.4, 0.45);
    man.reset(); man.idle(t, LOOP); man.face('smile', 1); man.blink(inOut(v, 3, 0.1, 3.15, 0.1));
    man.lean(0.45 * grab, 0); man.group.rotation.y = lerp(-0.12, 0.8, Math.max(toss, between(v, 6.3, 6.6) * (1 - between(v, 8.4, 9.0))));
    man.look(0.1 * Math.sin(p * TAU), -0.15 * grab, 0);
    const y = man.dims.neck - 0.1 * u, restR = new THREE.Vector3(-0.17 * u, man.dims.hip + 0.04 * u, 0.04 * u), restL = new THREE.Vector3(0.17 * u, man.dims.hip + 0.04 * u, 0.04 * u);
    const R = restR.clone().lerp(new THREE.Vector3(-0.15 * u, y, 0.17 * u), hold), Lf = restL.clone().lerp(new THREE.Vector3(0.15 * u, y, 0.17 * u), hold);
    R.lerp(new THREE.Vector3(-0.1 * u, 0.22 * u, 0.2 * u), grab).lerp(new THREE.Vector3(-0.1 * u, man.dims.neck + 0.05 * u, 0.22 * u), toss);
    Lf.lerp(new THREE.Vector3(0.08 * u, 0.22 * u, 0.2 * u), grab).lerp(new THREE.Vector3(0.14 * u, man.dims.neck + 0.05 * u, 0.22 * u), toss);
    man.arm('R', R, 1); man.arm('L', Lf, 1);
    front.position.copy(L(1.1, 0.205 - 0.1 * (1 - hold), 0.27)); front.rotation.set(-0.08, -0.1, 0.03 * Math.sin(p * TAU * 3));
    front.scale.setScalar(Math.max(0.01, hold)); front.visible = hold > 0.02;

    const fly = between(v, 6.0, 6.55), here = v < 5.6 || v > 8.8;
    bundles.set(0, L(1.03, 0.012, 0.25), 0, !here ? 0 : v > 8.8 ? between(v, 8.8, 9.4) : 1);
    const drive = between(v, 7.1, 8.7), dx = drive * drive * 0.34;
        const from = new THREE.Vector3(1.05, 0.03, 0.25).lerp(new THREE.Vector3(1.13, 0.27, 0.22), between(v, 5.6, 6.0));
    from.lerp(new THREE.Vector3(1.22 + dx, 0.075, 0.16), fly); from.y += 0.2 * Math.sin(Math.PI * fly);
    bundles.set(1, L(from.x, from.y, from.z), -fly * TAU, v >= 5.6 && drive < 0.8 ? 1 : 0); bundles.commit();
    const back = v > 8.9;
    car.position.copy(L(1.32 + (back ? 0 : dx), 0, 0.08)); carFade(back ? between(v, 8.9, 9.6) : 1 - between(v, 8.0, 8.7));
    car.userData.wheels.forEach((w) => { w.rotation.z = -(back ? 0 : dx) / 0.033; });
  } };
}
export const SCENES = { 'q-printing-house': make };
