// 欲しい (w1547330): a child, bright and hopeful, wants a red kite hung on a shop stand. Loop 10 s, starting and ending on the
// reach: both arms at the kite, up on tiptoe, little "give me" grabs that stop just short of its lower edge. 3.0 turns to the
// viewer, 3.4 points at the kite, 4.3 pats own chest (twice), 5.2 holds the three coins out to the stand (the price board shows
// twelve), 6.5 reaches and grabs again, held to 10 and on to 3.0.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places } from './helpers.js';
import { toy } from './toy-people.js';
import { kite, stand, priceBoard, handCoin } from './q-want-parts.js';

const LOOP = 10, X = 0.73;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const shop = stand(u); shop.position.copy(L(1.15, 0, -0.14)); shop.scale.y = 1.08; group.add(shop);
  const k = kite(u); k.group.position.copy(L(1.11, 0.77, -0.05)); k.group.scale.setScalar(1.1); group.add(k.group);
  const price = priceBoard(u); price.position.copy(L(1.21, 0.145, 0.035)); group.add(price);
  const kid = toy(u, { age: 'child', hair: 'short', outfit: 'sweater', top: 0x97a6b8, trim: 0x97a6b8, bottom: 0x4d586c, shorts: true, shoes: 0x3a4154 }); group.add(kid.group);
  const coins = [0, 1, 2].map((i) => { const c = handCoin(u, i); kid.group.add(c); return c; });
  const P = (x, y, z) => [x * u, y * u, z * u];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const long = 1 - inOut(v, 3.0, 0.4, 6.4, 0.5);                  // 1 = reaching for the kite
    const point = inOut(v, 3.3, 0.35, 4.15, 0.3), me = inOut(v, 4.2, 0.35, 5.15, 0.3), offer = inOut(v, 5.2, 0.4, 6.2, 0.35);
    const pat = bump(v, 4.55, 0.25) + bump(v, 4.85, 0.25);
    const strain = 0.5 - 0.5 * Math.cos((2 * Math.PI * 8 * t) / LOOP);   // one little hop every 1.25 s
    const grab = 0.5 - 0.5 * Math.cos((2 * Math.PI * 16 * t) / LOOP);    // two grabs for each hop
    k.group.rotation.set(0, -0.22, 0.05 * Math.sin((2 * Math.PI * 2 * t) / LOOP));
    k.tail.rotation.z = 0.16 * Math.sin((2 * Math.PI * 3 * t) / LOOP);

    kid.reset(); kid.idle(t, LOOP);
    kid.group.position.copy(L(X, 0, 0.17));
    kid.group.rotation.order = 'ZYX';
    const yaw = lerp(lerp(0.55, 0.12, point + me > 0 ? Math.min(1, point + me) : 0), 0.5, offer);
    kid.group.rotation.set(0, lerp(0.12, yaw, Math.max(long, offer)), -0.06 * long);
    kid.hop((long * (0.01 + 0.025 * strain) + 0.012 * offer * strain) * u);
    kid.lean(0.07 * long + 0.08 * offer, 0.07 * long);

    kid.face('smile', 0.5);
    kid.blink(Math.max(bump(v, 1.4, 0.18), bump(v, 3.1, 0.18), bump(v, 6.3, 0.18), bump(v, 8.3, 0.18)));
    const busy = Math.max(point, me);
    kid.look(lerp(lerp(-0.05, 0, busy), -0.12, offer), lerp(0.3 * long + 0.05 * offer, 0.02, busy), 0.07 * long);

    // reaching: each palm on a line from its shoulder to the kite, pulled back and thrown out again for every grab
    const toKite = (side, sx, sy, dx, dy, dz, k) => {
      const n = Math.hypot(dx, dy, dz), r = (0.2 - 0.065 * k) / n;
      return P(side * sx + dx * r, sy + dy * r, dz * r);
    };
    kid.arm('L', toKite(1, 0.09, 0.31, 0.5, 0.85, 0.25, grab), long);
    kid.arm('R', toKite(-1, 0.09, 0.31, 0.75, 0.3, 0.6, 1 - grab), long);
    if (point > 0) kid.arm('L', P(0.27, 0.46, 0.08), point);
    if (me > 0) kid.arm('R', P(-0.015, 0.265, 0.13 - 0.045 * pat), me);
    if (offer > 0) { kid.arm('R', P(0.0, 0.25, 0.3), offer); kid.arm('L', P(0.13, 0.25, 0.26), offer); }

    // the coins lie on the two open palms and hop up one after another: one, two, three
    const mid = kid.handPos('R').add(kid.handPos('L')).multiplyScalar(0.5);
    coins.forEach((c, i) => {
      const shown = Math.min(1, offer * 2.5), hop = bump(v, 5.55 + 0.18 * i, 0.25);
      c.visible = shown > 0.02; c.scale.setScalar(shown * (1 + 0.18 * hop));
      c.position.set(mid.x + (i - 1) * 0.07 * u, mid.y + (0.034 + (i === 1 ? 0.012 : 0) + 0.03 * hop) * u, mid.z + 0.025 * u);
      c.rotation.set(-0.3, -kid.group.rotation.y, 0);
    });
  } };
}
export const SCENES = { 'q-want': make };
