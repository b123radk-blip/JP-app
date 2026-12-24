// 運転手 "driver" (w1172870): the broad front of an old cream bus; at the big wheel a woman in cap, navy uniform and white
// gloves. 1.0-2.1 she checks the mirror with one finger; 2.2-3.4 points ahead with a straight arm and nods; 3.4-4.8 turns
// the wheel while an orange bus comes out in the other lane; 5.0-8.3 both drivers hold a gloved hand up, she allows herself
// a tiny smile; 8.4-9.4 the orange bus goes by (fades) and her hand returns to the wheel. The street slides past behind.
import * as THREE from 'three';
import { inOut, bump, lerp, EASE, acts } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, SKINS } from './toy-people.js';
import { fader } from './scene-kit.js';
import { busFront, wheel, street, passenger, seats, road, fingerTip, capBadge, glove } from './q-bus-driver-salute-parts.js';

const LOOP = 10, BX = 0.94, BZ = 0.12, S = 1.2, DZ = -0.07, WY = 0.425, WZ = 0.055, TILT = 0.72, HY = -0.028, RIM = 0.19;
const HS = 0.66;

// white gloves: every skin-coloured vertex of the limbs (the hands) becomes white
function gloves(t, skin) {
  const s = new THREE.Color(SKINS[skin]);
  t.group.traverse((o) => {
    if (o.name !== 'toy-limbs') return;
    const c = o.geometry.attributes.color, a = c.array;
    for (let i = 0; i < c.count; i++) if (Math.abs(a[3 * i] - s.r) + Math.abs(a[3 * i + 1] - s.g) + Math.abs(a[3 * i + 2] - s.b) < 0.02) a.set([1, 1, 1], 3 * i);
    c.needsUpdate = true;
  });
}
function driver(u, opts) {
  const t = toy(u, { age: 'adult', outfit: 'uniform', skin: 'warm', top: 0x1f2c58, bottom: 0x1f2c58, cap: 0x1b2650, trim: 0xffffff, ...opts });
  gloves(t, 'warm');
  t.head.add(capBadge(u, 0.132, 0.138 + 0.074));
  return t;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'plan'; root.position.copy(L(0, 0, 0)); group.add(root);      // unit space: plan points
  const at = (o, x, y, z, p = root) => { o.position.set(x * u, y * u, z * u); p.add(o); return o; };
  const way = road(u); at(way.group, 0, 0, 0);
  const big = glove(u), his = glove(u); big.scale.setScalar(1.3); his.scale.setScalar(1.3);

  const bus = at(new THREE.Group(), BX, 0, BZ); bus.name = 'bus'; bus.rotation.y = -0.14;
  const inside = at(new THREE.Group(), -BX, 0, -BZ, bus);                                                   // plan points, riding with the bus
  at(busFront(u), BX, 0, BZ, inside);
  const view = street(u, 0.56, 1.3); at(view, 0, 0, 0, inside);
  at(seats(u, [0.71, 1.19]), 0, 0, 0, inside);
  const riders = [[0.71, 0x8c4a5c, 0x3a2418, true], [1.2, 0x5a7a48, 0x9a9aa0, false]].map(([x, coat, hair, long]) => { const p = passenger(u, { coat, hair, long }); p.scale.setScalar(0.95); return at(p, x, 0.56, -0.29, inside); });
  const her = driver(u, { hair: 'bob', hairColor: 'brown', glasses: 0x8a5a30 });
  her.group.scale.setScalar(S); at(her.group, BX, HY, DZ, inside);
  const helm = at(wheel(u), BX, WY, WZ, inside); helm.rotation.order = 'XYZ';
  const tipF = fingerTip(u); tipF.scale.setScalar(S); inside.add(tipF);

  const other = new THREE.Group(); other.name = 'other-bus'; root.add(other);
  at(busFront(u, { w: 0.62, h: 1.1, body: 0xf08a24, belt: 0xfbefd2, win: [0.36, 0.99], side: false }), 0, 0, 0, other);
  const him = driver(u, { hair: 'sidepart', hairColor: 'black', mustache: 0x2a1a14 });
  him.group.scale.setScalar(1.05); at(him.group, -0.01, 0.05, -0.09, other);
  const helm2 = at(wheel(u), -0.01, WY, -0.005, other); helm2.scale.setScalar(0.8); helm2.rotation.x = TILT;
  inside.add(big); other.add(his);
  const fade = fader(other);

  const P = new THREE.Vector3(), Q = new THREE.Vector3(), W = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  // a plan point -> the driver's own frame
  const own = (x, y, z) => new THREE.Vector3((x - BX) / S * u, (y - HY) / S * u, (z - DZ) / S * u);
  const grip = (a, steer) => own(BX + RIM * Math.cos(a + steer), WY - RIM * Math.sin(a + steer) * Math.sin(TILT) + 0.01, WZ + RIM * Math.sin(a + steer) * Math.cos(TILT));

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    view.userData.set(ph);
    way.dashes.forEach((d, i) => { const k = (i / 4 + v * 0.5) % 1; d.position.set(0.485 * u, 0.001 * u, lerp(-0.26, 0.26, k) * u); d.scale.setScalar(Math.max(0.01, Math.min(1, 6 * k, 6 * (1 - k)))); });
    const bob = 0.004 * Math.sin(ph * 2 * Math.PI * 14);
    bus.position.y = bob * u;

    // ---- her ----
    const mirror = inOut(v, 0.9, 0.35, 1.8, 0.35), point = inOut(v, 2.2, 0.3, 3.15, 0.35), nod = bump(v, 3.2, 0.4);
    const steer = 0.55 * Math.sin(Math.PI * 2 * between(v, 3.45, 4.8)) * (1 - 0.2 * between(v, 4, 4.8)) + 0.07 * Math.sin(ph * 2 * Math.PI * 4) * (1 - inOut(v, 4.6, 0.3, 9.2, 0.3));
    const salute = EASE.back(between(v, 5.0, 5.55)) - EASE.smooth(between(v, 8.35, 8.9));
    helm.rotation.set(TILT, -steer, 0);
    her.reset(); her.idle(time, LOOP); 
    her.lean(0.04 + 0.07 * nod, 0.02 * steer);
    const smile = EASE.smooth(between(v, 6.5, 7.0)) - EASE.smooth(between(v, 8.6, 9.2));
    her.face('neutral', 1); if (smile > 0) her.face('smile', smile * 0.85);
    her.blink(bump(v, 0.5, 0.18) + bump(v, 4.3, 0.18) + bump(v, 7.6, 0.2));
    const eye = inOut(v, 4.55, 0.4, 8.3, 0.5);
    her.look(0.5 * mirror + 0.1 * point - 0.36 * eye * (1 - 0.6 * between(v, 6.4, 6.8)), 0.14 * mirror + 0.04 * point - 0.22 * nod, 0.04 * smile);
    // left hand (viewer's right): wheel -> mirror -> ahead
    const onL = grip(-0.35, steer);
    onL.lerp(own(1.25, 0.93, 0.08), mirror).lerp(own(1.3, 0.74, 0.1), point);
    her.arm('L', onL, 1);
    // right hand (viewer's left): wheel -> raised beside her cap
    const onR = grip(Math.PI + 0.35, steer), flick = 0.012 * Math.sin((v - 5.4) * 10) * inOut(v, 5.4, 0.2, 6.2, 0.3);
    onR.lerp(own(0.695 + flick, 0.8 + 0.004 * Math.sin(v * 3), 0.085), salute);
    her.arm('R', onR, 1);
    // the pointing finger
    const fk = Math.max(mirror, point);
    tipF.visible = fk > 0.3;
    if (tipF.visible) {
      her.handPos('L', P).multiplyScalar(S).add(her.group.position);
      W.set(point >= mirror ? 0.35 : 0.65, point >= mirror ? 0.05 : 0.75, point >= mirror ? 0.9 : 0.2).normalize();
      tipF.position.copy(P).addScaledVector(W, 0.02 * u); tipF.quaternion.setFromUnitVectors(UP, W);
      tipF.scale.setScalar(S * 1.45 * (0.7 + 0.3 * between(fk, 0.3, 1)));
    }
    riders.forEach((r, i) => { const k = 0.5 - 0.5 * Math.cos(ph * 2 * Math.PI * (3 + i) + i * 2); r.rotation.x = 0.05 + 0.2 * k * k; r.rotation.z = (i ? -1 : 1) * 0.08 * Math.sin(ph * 2 * Math.PI * 2 + i); r.position.y = (0.56 - 0.008 * k) * u; });

    // the glove she holds up, bigger than a mitten, waving a little
    big.visible = salute > 0.25;
    if (big.visible) { her.handPos('R', Q).multiplyScalar(S).add(her.group.position); big.position.copy(Q).add(W.set(0, -0.022 * u, 0.012 * u)); big.scale.setScalar(1.3 * (0.75 + 0.25 * between(salute, 0.25, 1))); big.rotation.z = 0.12 + flick * 14; }

    // ---- the orange bus in the other lane ----
    const come = EASE.smooth(between(v, 3.3, 5.0)), go = EASE.in(between(v, 8.45, 9.5));
    const size = lerp(0.42, HS, come) + 0.09 * go;
    other.scale.setScalar(size);
    other.position.set((lerp(0.86, 0.345, come) - 0.04 * go) * u, (lerp(0.2, 0.005, come) + bob * come) * u, (lerp(-0.45, 0.04, come) + 0.12 * go) * u);
    fade(v > 3.3 ? 1 - between(v, 8.6, 9.45) : 0);
    const hail = EASE.back(between(v, 5.0, 5.55)) - EASE.smooth(between(v, 8.2, 8.7));
    him.reset(); him.idle(time, LOOP); him.face('neutral', 1);
    him.blink(bump(v, 5.9, 0.2) + bump(v, 7.9, 0.18));
    him.look(0.34 * inOut(v, 4.6, 0.4, 8.3, 0.4), 0, 0);
    const mine = (x, y, z) => new THREE.Vector3((x + 0.01) / 1.05 * u, (y - 0.05) / 1.05 * u, (z + 0.09) / 1.05 * u);
    him.arm('R', mine(-0.135, 0.45, -0.005), 1);
    him.arm('L', mine(0.115, 0.45, -0.005).lerp(mine(0.2, 0.78, 0.02), hail), 1);
    his.visible = hail > 0.25 && other.visible;
    if (his.visible) { him.handPos('L', Q).multiplyScalar(1.05).add(him.group.position); his.position.copy(Q).add(W.set(0, -0.022 * u, 0.012 * u)); his.scale.set(-1, 1, 1).multiplyScalar(1.3 * (0.75 + 0.25 * between(hail, 0.25, 1))); his.rotation.z = -0.15; }
  } };
}
export const SCENES = { 'q-bus-driver-salute': make };
