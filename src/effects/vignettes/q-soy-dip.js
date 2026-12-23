// 醤油 (w1595020) "soy sauce": 寿司に醤油を少しつけます. A slate counter under a warm lamp: the glass soy sauce bottle, a white
// dish, sushi on a board. The bottle rises by itself (0.3), tips and pours a dark stream into the dish (1.4-2.8), goes home
// (3.6). Chopsticks take the tuna (3.0-3.9), turn it over and dip the fish: the sauce climbs into the red (4.8-5.6). HOLD
// 5.9-8.2: the tuna over the dish, a dark drop hanging. The drop falls (8.2), all goes home; loop 10 s.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow, mat, rbox, solid } from './scene-kit.js';
import { bottle, dish, pool, liquid, nigiri, stick, counter, board, rest, drop, stream, MID, SPOUT, POOL } from './q-soy-dip-parts.js';

const LOOP = 10;
const BX = 0.4, DX = 0.68, SX = 1.06, S0 = 1.2, MX = 0.8, BOARD = 0.062;              // table-local x of bottle, dish, board; the board's top
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const Q = (yaw, tilt, roll) => new THREE.Quaternion().setFromEuler(new THREE.Euler(roll, yaw, tilt, 'YZX'));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const halo = glow(u, { color: 0xc87a32, w: 1.5, h: 1.15, power: 1.8 }); halo.position.copy(L(0.86, 0.52, -0.38)); group.add(halo);
  const W = new THREE.Group(); W.name = 'table'; W.position.copy(L(MX, 0.205, 0)); W.rotation.x = 0.34; W.scale.setScalar(S0); group.add(W);
  const T = new THREE.Group(); T.position.x = -MX * u; W.add(T);              // table-local: x from the word's edge
  const at = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); T.add(o); return o; };
  at(counter(u), MX, 0, 0);
  const base = solid(u, mat.wood(u, 0x2a170e, { light: 0.08 }), 'base', rbox(1.2, 0.15, 0.2, 0.01)); base.position.copy(L(MX, 0.076, -0.04)); group.add(base);
  const lamp = glow(u, { color: 0xffb45e, w: 1.2, h: 0.55 }); lamp.rotation.x = -Math.PI / 2; at(lamp, 0.76, 0.002, 0.02);
  const shade = (x, z, w, d, y = 0.004) => at(shadow(u, { w, d }), x, y, z);
  const bShade = shade(BX, -0.02, 0.32, 0.22); shade(DX, 0.05, 0.42, 0.3); shade(SX, -0.02, 0.54, 0.44);
  const B = bottle(u); at(B.group, BX, MID, -0.02);
  at(dish(u), DX, 0, 0.06);
  const P = pool(u); at(P, DX, POOL, 0.06);
  at(board(u), SX, 0, -0.02);
  const sushi = ['tuna', 'salmon', 'shrimp'].map((k, i) => { const s = nigiri(u, k); at(s.group, SX - 0.125 + i * 0.118, BOARD, 0.02 - i * 0.012); s.group.rotation.y = 0.95; return s; });
  const tuna = sushi[0], home = tuna.group.position.clone(), qHome = tuna.group.quaternion.clone();
  const sticks = [stick(u), stick(u)]; sticks.forEach((s) => T.add(s));
  at(rest(u), 1.24, 0, 0.255);
  const sauce = liquid(u), S = stream(u, sauce); T.add(S);
  const D = drop(u, sauce); T.add(D);

  // the piece held over the dish: turned so the fish faces down and to the viewer, its left end lowest
  const qHeld = Q(0.12, 0.42, 2.15);
  const tip = V(-0.098, 0.052, 0.004).multiplyScalar(u).applyQuaternion(qHeld);      // the fish's lowest end, from the piece's origin
  const over = V(DX * u, POOL * u, 0.075 * u).sub(tip);                              // origin when the end just touches the sauce
  const X = V(1, 0, 0), restDir = new THREE.Quaternion(), grabDir = new THREE.Quaternion().setFromUnitVectors(X, V(0.66, 0.73, 0.16).normalize());
  const a = V(), b = V(), tmp = V(), spout = V(), q = new THREE.Quaternion(), qa = new THREE.Quaternion();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const k = (s, d, e = EASE.smooth) => e(between(v, s, s + d));
    halo.set(0.55, ph); lamp.set(0.2, ph);

    // --- the bottle: up, over, tip, pour, back ---
    const lift = k(0.3, 0.8) - k(2.95, 0.75), tilt = k(0.9, 0.55) - k(2.65, 0.5);
    const bx = lerp(BX, DX - 0.205, lift), by = MID + 0.19 * lift + 0.05 * Math.sin(Math.PI * lift), th = 1.72 * tilt;
    B.group.position.set(bx * u, by * u, lerp(-0.02, 0.06, lift) * u); B.group.rotation.z = -th;
    const poured = between(v, 1.45, 2.7) - k(3.0, 0.6);
    B.sauce.uLevel.value = (0.066 - 0.04 * tilt - 0.014 * poured) * u;
    bShade.set(1 - lift * 0.8);

    // --- the stream: it runs out of the right spout and leaves it again ---
    const c = Math.cos(th), s = Math.sin(th);
    spout.set(bx + SPOUT[0] * c + SPOUT[1] * s, by - SPOUT[0] * s + SPOUT[1] * c, B.group.position.z / u);
    const front = k(1.38, 0.28, EASE.in), back = k(2.6, 0.28, EASE.in);
    const len = spout.y - POOL, top = spout.y - len * back, l = len * (front - back);
    S.visible = l > 0.004; S.position.set(spout.x * u, top * u, spout.z * u); S.scale.set(1, Math.max(0.001, l) * u, 1); S.userData.U.uPh.value = v % 1;

    // --- the pool ---
    const fill = k(1.6, 1.15, EASE.out), drain = k(9.0, 0.85);
    const PU = P.userData.U, r = 0.128 * (0.25 + 0.75 * fill) * (1 - 0.6 * drain);
    P.visible = fill > 0.001 && drain < 0.999; P.scale.set(r * u, 1, r * u); PU.k.value = Math.min(1, fill * 5) * (1 - drain);
    const ring = v < 4.6 ? [1.62, v < 2.9 ? 1 : 1 - k(2.9, 0.9), 0.02, 0] : v < 6 ? [4.9, 1 - k(5.4, 0.6), -0.02, 0.05] : [8.55, 1 - k(8.8, 0.7), -0.02, 0];
    PU.rt.value = Math.max(0, v - ring[0]) % (v < 2.9 ? 0.62 : 9); PU.ra.value = v < ring[0] ? 0 : ring[1]; PU.at.value.set(ring[2], ring[3]);

    // --- the tuna: taken, turned, dipped, held, put back ---
    const up = k(3.85, 0.45), go = k(4.05, 0.7), dip = k(4.55, 0.4) - k(5.5, 0.5), ret = k(8.45, 0.75), turn = k(4.0, 0.7) - k(8.5, 0.65);
    const g = tuna.group.position, gk = go - ret, hk = up - k(9.0, 0.3);
    g.set(lerp(home.x, over.x, gk), 0, lerp(home.z, over.z, gk));
    const high = over.y + 0.095 * u;
    g.y = lerp(home.y, lerp(high, over.y - 0.004 * u, dip), hk);
    g.y += 0.06 * u * (Math.sin(Math.PI * gk) * 0.9);
    tuna.group.quaternion.slerpQuaternions(qHome, qHeld, turn);
    tuna.U.uWet.value = k(4.9, 0.15, EASE.linear) * (1 - k(8.7, 0.6));
    tuna.U.uEdge.value = lerp(-0.092, -0.034, k(4.95, 0.75, EASE.out)) * u;

    // --- the sticks: from their rest to the piece, then they go wherever it goes ---
    const reach = k(2.9, 0.75), leave = k(9.3, 0.6), grip = reach - leave, close = k(3.65, 0.2) - k(9.2, 0.15);
    sticks.forEach((st, i) => {
      const n = i ? -1 : 1;
      a.set(0.84 * u, (0.035) * u, (0.255 + n * 0.022) * u);                    // lying: tips here, running right over the rest
      b.set(0.012, 0.062, n * (0.056 + 0.03 * (1 - close))).multiplyScalar(u).applyQuaternion(tuna.group.quaternion).add(g);
      st.position.lerpVectors(a, b, grip); st.position.y += 0.2 * u * Math.sin(Math.PI * grip) * (1 - close * 0.9);
      restDir.identity(); qa.setFromAxisAngle(tmp.set(0, 1, 0), n * 0.05).multiply(grabDir);
      st.quaternion.slerpQuaternions(restDir, qa, grip);
    });

    // --- the drop under the fish's end: it grows, hangs, falls ---
    q.copy(tuna.group.quaternion); tmp.copy(tip).applyQuaternion(q.multiply(qa.copy(qHeld).invert())).add(g);
    const grow = k(5.75, 0.9, EASE.out), fall = between(v, 8.2, 8.45);
    const dy = tmp.y + 0.008 * u, sway = 1 + 0.12 * inOut(v, 6.6, 0.5, 7.3, 0.7);
    D.visible = grow > 0.02 && fall < 1;
    D.position.set(tmp.x, lerp(dy, (POOL + 0.03) * u, fall * fall), tmp.z);
    D.scale.set(grow * 1.15 / Math.sqrt(sway), grow * sway * 1.15, grow * 1.15 / Math.sqrt(sway));
  } };
}
export const SCENES = { 'q-soy-dip': make };
