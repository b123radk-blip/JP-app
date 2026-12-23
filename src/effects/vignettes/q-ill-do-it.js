// やる to do, "I'll do it" (w1012980): in a village square a cart loaded with barrels is stuck in the mud; three big
// men shake their heads and wipe their brows. A small old woman in a headscarf steps through between them (1.0-2.2 s),
// taps her chest with her thumb, rolls up one sleeve and the other (2.7-4.2), and holds her thumb on her chest before
// them (4.2-6.4, the held picture). She spits in her hands, shoos the men back, puts a plank under the wheel, sets her
// shoulder to the cart: it comes out with a plop and rolls (8.0 s); mouths open, she dusts her hands. Then all runs
// back (9.2-10). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { still, ball } from './toy-people-kit.js';
import { TILT, square, houses, wheel, cartBody, mud, plank, scarf } from './q-ill-do-it-parts.js';

const LOOP = 10, TAU = Math.PI * 2;
const E = (k) => k * k * (3 - 2 * k);
const ramp = (v, a, b) => E(between(v, a, b));
const win = (v, a, b, c, d) => ramp(v, a, b) - ramp(v, c, d);
const SKIN = 0xf2bd92, TOP = 0x3f6f8c;

// the bare forearm of a short-sleeved toy, recoloured: k = 1 sleeve rolled up, 0 down to the wrist
function sleeves(person) {
  const mesh = person.group.getObjectByName('toy-limbs'), col = mesh.geometry.attributes.color, top = new THREE.Color(TOP), skin = new THREE.Color(SKIN);
  const BAND = 20 * 17, starts = [];
  const isTop = (i) => Math.abs(col.getX(i) - top.r) + Math.abs(col.getY(i) - top.g) + Math.abs(col.getZ(i) - top.b) < 0.01;
  for (let i = 0; i < col.count && starts.length < 2; i++) if (isTop(i)) { starts.push(i + BAND); i += 2 * BAND - 1; }
  const pos = mesh.geometry.attributes.position;
  return { set(side, k, cuff) {                          // side 0 = her left, 1 = her right
    const o = starts[side], edge = Math.round(lerp(19, 4, k));
    for (let i = 0; i <= 19; i++) { const c = i <= edge && k < 0.99 ? top : skin; for (let j = 0; j <= 16; j++) col.setXYZ(o + i * 17 + j, c.r, c.g, c.b); }
    col.needsUpdate = true;
    // the roll of cloth sits at the edge of the sleeve
    const row = Math.max(5, Math.min(14, edge)), a = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3();
    for (let j = 0; j < 16; j++) { a.add(p.fromBufferAttribute(pos, o + row * 17 + j)); b.add(p.fromBufferAttribute(pos, o + (row + 2) * 17 + j)); }
    a.divideScalar(16); b.divideScalar(16);
    cuff.visible = k > 0.03; cuff.position.copy(a); cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.sub(a).normalize());
    cuff.scale.setScalar(Math.min(1, k * 3));
  } };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const add = (o, x, y, z) => { if (x !== undefined) o.position.copy(L(x, y, z)); group.add(o); return o; };
  const fy = (z) => -z * Math.tan(TILT);
  add(square(u), 0, 0, 0); add(houses(u), 0, 0.0, 0);
  const bog = add(mud(u), 1.04, fy(0.12), 0.12); bog.rotation.x = TILT;
  const cart = add(new THREE.Group()); cart.name = 'wagon'; cart.scale.setScalar(1.12);
  cart.add(cartBody(u));
  const wheels = [[-0.13, 0.128], [0.13, 0.128]].map(([x, z]) => { const w = wheel(u); w.position.set(x * u, 0, z * u); cart.add(w); return w; });

  const man = (o, s) => { const m = toy(u, { age: 'adult', outfit: 'tee', mustache: true, ...o }); add(m.group); m.group.scale.set(s * 1.08, s, s * 1.08); return m; };
  const men = [
    { p: man({ hair: 'bald-with-sides', hairColor: 'black', top: 0x9a3f34, bottom: 0x40362e }, 0.99), x: 0.25, z: -0.08, ry: 0.35 },
    { p: man({ hair: 'short', hairColor: 'auburn', top: 0x5d7a3a, bottom: 0x4a3c30 }, 1.03), x: 0.83, z: -0.22, ry: -0.08 },
    { p: man({ hair: 'sidepart', hairColor: 'black', skin: 'tan', top: 0xc98a2c, bottom: 0x35405a }, 0.98), x: 1.23, z: -0.14, ry: -0.35 },
  ];
  const gran = toy(u, { age: 'elder', hair: 'bun', outfit: 'tee', skin: SKIN, top: TOP, bottom: 0x5a3a52, skirt: true, shoes: 0x4a2c20, trim: 0xf4ead4 });
  add(gran.group); gran.group.scale.setScalar(0.93);
  const sc = scarf(u, gran.dims.headR / u); sc.position.y = gran.dims.headY; gran.head.add(sc);
  const arms = sleeves(gran);
  const cuffs = [0, 1].map(() => { const c = still(u, [[new THREE.TorusGeometry(0.029, 0.014, 10, 24).rotateX(Math.PI / 2), 0xf4ead4]], 'cuff'); gran.group.add(c); return c; });
  const thumb = still(u, [[new THREE.CapsuleGeometry(0.0135, 0.04, 6, 12).translate(0, 0.022, 0), SKIN], [ball(0.008, 0, 0.052, 0.01, 1, 1.3, 0.5), 0xfbd8c4]], 'thumb'); gran.group.add(thumb);
  const board = add(plank(u));
  const splash = many([[G.sphere(0.016 * u), 0x553722]], 14, 0.2); splash.userData.flies = true; group.add(splash);
  const spit = many([[G.sphere(0.009 * u), 0xbfe8ff]], 4, 0.9); spit.userData.flies = true; group.add(spit);
  const U = (a) => a.map((c) => c * u);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const home = ramp(v, 9.2, 10);                               // everything runs back
    const out = ramp(v, 8.0, 8.9) - home, plop = bump(v, 8.0, 0.55), heave = win(v, 7.45, 7.75, 8.15, 8.45);
    const strain = heave * Math.sin(v * 38) * (1 - ramp(v, 7.95, 8.05));

    // the cart: sunk and tipped, then up and away
    cart.position.copy(L(1.0 + 0.2 * out + 0.004 * strain, 0.075 + fy(0.12) + 0.06 * out + 0.08 * plop, 0.12));
    cart.rotation.z = 0.14 * (1 - out) - 0.012 * strain - 0.05 * plop;
    wheels.forEach((w) => { w.rotation.z = -out * 0.2 / 0.12; });

    // the men
    const back = win(v, 6.55, 7.0, 9.2, 9.9), amazed = win(v, 8.15, 8.45, 9.15, 9.5), watch = win(v, 2.0, 2.5, 9.3, 9.8);
    const shake = win(v, 0.15, 0.45, 1.5, 1.85);
    men.forEach((m, i) => {
      const p = m.p, x = m.x - (i === 1 ? 0.05 : 0) * back, z = m.z - 0.08 * back;
      p.reset(); p.idle(t + i * 1.3, LOOP);
      p.group.position.copy(L(x, fy(z), z)); p.group.rotation.y = m.ry;
      p.legs(v * 2.2 + i, bump(v, 6.55, 0.5) + bump(v, 9.3, 0.55));
      p.face(amazed > 0.01 ? 'surprised' : 'thinking', amazed > 0.01 ? amazed : 0.5 * (1 - watch) + 0.2);
      p.blink(bump(v, 1.7 + i * 1.6, 0.18));
      const toHer = [0.45, -0.3, -0.45][i], toCart = [0.5, 0.25, -0.2][i];
      p.look(Math.sin(v * 9 + i) * 0.3 * shake + lerp(toHer * watch, toCart, ramp(v, 7, 7.5) - home), -0.22 * watch - 0.1 * shake, 0);
      if (i === 0) p.arm('R', U([0.01 + 0.04 * Math.sin(v * 7), 0.76, 0.14]), win(v, 0.2, 0.6, 1.3, 1.8));
      if (i === 2) { p.arm('L', U([0.1, 0.36, 0.1]), shake); p.arm('R', U([-0.1, 0.36, 0.1]), shake); p.lean(0.12 * shake, 0); }
      if (i === 1) p.arm('L', U([0.21, 0.46, 0.08]), shake);
    });

    // the woman: path back -> front -> cart -> back
    const g = gran, come = ramp(v, 0.9, 2.2), toCart = ramp(v, 6.6, 7.15);
    const x = lerp(lerp(0.54, 0.51, come), 0.64, toCart) - 0.1 * home, z = lerp(lerp(-0.3, 0.27, come), 0.15, toCart) - 0.45 * home;
    g.reset(); g.idle(t, LOOP);
    g.group.position.copy(L(x + 0.035 * heave * ramp(v, 7.9, 8.2), fy(z), z));
    const facing = 1.05 * (ramp(v, 6.55, 6.85) - ramp(v, 8.5, 8.85));
    g.group.rotation.y = facing - 2.7 * ramp(v, 9.15, 9.35) * (1 - ramp(v, 9.75, 10));
    g.legs(v * 2.6, Math.max(win(v, 0.9, 1.1, 2.0, 2.25), win(v, 6.6, 6.75, 7.0, 7.2), win(v, 9.2, 9.35, 9.75, 10)));

    const rollL = ramp(v, 2.85, 3.45) - ramp(v, 9.55, 9.6), rollR = ramp(v, 3.55, 4.15) - ramp(v, 9.55, 9.6);
    const tap = Math.max(bump(v, 2.2, 0.22), bump(v, 2.45, 0.22));
    const chest = Math.max(win(v, 2.05, 2.3, 2.65, 2.85), win(v, 4.15, 4.5, 6.2, 6.45));
    const rl = win(v, 2.7, 2.9, 3.4, 3.55), rr = win(v, 3.5, 3.65, 4.1, 4.3);
    const spitK = win(v, 6.25, 6.45, 6.65, 6.85), shoo = win(v, 6.55, 6.75, 6.9, 7.2);
    const bend = bump(v, 7.0, 0.7), dust = win(v, 8.6, 8.8, 9.05, 9.25), proud = win(v, 4.1, 4.5, 6.2, 6.5);
    g.face(amazed > 0.5 ? 'smile' : 'angry-effort', amazed > 0.5 ? amazed : 0.22 * proud + 0.55 * heave);
    g.blink(Math.max(bump(v, 0.5, 0.18), bump(v, 5.4, 0.18)));
    g.look(0.25 * rl - 0.25 * rr + 0.3 * bend, -0.35 * Math.max(rl, rr) - 0.4 * bend + 0.08 * proud, 0);
    g.lean(0.5 * bend + 0.36 * heave + 0.06 * shoo - 0.04 * proud, 0);
    // each arm is one blend of its poses, so one pose flows into the next
    const P = { L: [0, 0, 0, 0], R: [0, 0, 0, 0] };
    const pose = (side, at, k) => { if (k <= 0) return; const q = P[side], K = q[3] + k * (1 - q[3]); for (let i = 0; i < 3; i++) q[i] = (q[i] * q[3] * (1 - k) + at[i] * k) / K; q[3] = K; };
    pose('L', [0.03, 0.37, 0.19], rl); pose('R', [lerp(0.02, 0.13, ramp(v, 2.85, 3.4)), 0.39, 0.17], rl);
    pose('R', [-0.03, 0.37, 0.19], rr); pose('L', [lerp(-0.02, -0.13, ramp(v, 3.55, 4.1)), 0.39, 0.17], rr);
    pose('R', [-0.055, 0.385, 0.155 - 0.028 * tap], chest); pose('L', [0.13, 0.27, 0.05], proud);
    const rub = 0.012 * Math.sin(v * 40) * spitK, w = 0.03 * Math.sin(v * 24), c = 0.035 * Math.abs(Math.sin(v * 16));
    pose('L', [0.035, 0.48 + rub, 0.19], spitK); pose('R', [-0.035, 0.48 - rub, 0.19], spitK);
    pose('L', [0.26, 0.46 + w, 0.08], shoo); pose('R', [-0.26, 0.46 + w, 0.08], shoo);
    pose('L', [0.06, 0.2, 0.24], bend); pose('R', [-0.06, 0.2, 0.24], bend);
    pose('L', [0.07, 0.37, 0.24], heave); pose('R', [-0.07, 0.3, 0.24], heave);
    pose('L', [0.012 + c, 0.36 + c * 0.6, 0.18], dust); pose('R', [-0.012 - c, 0.36 - c * 0.6, 0.18], dust);
    for (const side of ['L', 'R']) if (P[side][3] > 0) g.arm(side, U(P[side].slice(0, 3)), P[side][3]);
    g.flush();
    arms.set(0, rollL, cuffs[0]); arms.set(1, rollR, cuffs[1]);

    const hand = g.handPos('R');
    thumb.position.set(hand.x + 0.008 * u, hand.y + 0.01 * u, hand.z + 0.022 * u); thumb.rotation.set(-0.45, 0, -0.55);
    thumb.scale.setScalar(Math.max(0.001, chest * 1.45));

    // the plank: from her hands to under the near wheel
    const lay = ramp(v, 7.3, 7.55), shown = ramp(v, 6.9, 7.1) - ramp(v, 9.2, 9.6);
    const held = g.handPos('L').add(g.handPos('R')).multiplyScalar(0.5 * 0.93).applyEuler(g.group.rotation).add(g.group.position);
    const under = L(0.82, fy(0.27) + 0.018, 0.27);
    board.position.lerpVectors(held, under, lay); board.rotation.z = 0.16 * lay;
    board.scale.setScalar(Math.max(0.001, shown)); board.visible = shown > 0.01;

    for (let i = 0; i < 14; i++) {
      const k = between(v, 8.0, 8.75), a = (i / 14) * TAU, at = L(0.95 + Math.cos(a) * (0.05 + 0.2 * k), fy(0.26) + (0.2 + 0.1 * (i % 3)) * 4 * k * (1 - k), 0.26 + 0.05 * Math.sin(a));
      splash.set(i, at.x, at.y, at.z, k > 0 && k < 1 ? 1.1 - k * 0.5 : 0);
    }
    splash.commit();
    for (let i = 0; i < 4; i++) {
      const k = between(v, 6.42 + i * 0.03, 6.66 + i * 0.03), at = L(x + (i - 1.5) * 0.015, fy(z) + 0.55 - 0.08 * k, z + 0.15 + 0.03 * k);
      spit.set(i, at.x, at.y, at.z, k > 0 && k < 1 ? 1 : 0);
    }
    spit.commit();
  } };
}
export const SCENES = { 'q-ill-do-it': make };
