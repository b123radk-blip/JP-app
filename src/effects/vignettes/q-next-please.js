// 次 next; following (w1316380): a barber's shop with its front open. The barber whisks the cloth off a freshly cut customer
// (0.5-1.1), who stands, pats his hair and walks out to the left (1.1-4). The barber turns to the waiting row, bows and shows
// with his open hand on the FIRST one (3.2-4.4): a soft light goes on over him alone; he points at himself (4.6), stands
// (5.5) and goes to the red chair (7-8.9) while the other two move one chair up and the light lies faintly on the new first
// (8.6). Soft fade and again. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { beam, glow, fader } from './scene-kit.js';
import { shop, mirror, barberChair, waitingChairs, pole, cape, wildHair } from './q-next-please-parts.js';
const LOOP = 10, K = 0.73;
const sm = (x) => x * x * (3 - 2 * x), Y = new THREE.Vector3(0, 1, 0);
const SEATS = [0.86, 1.04, 1.22, 1.4], RED = 0.39;

function make(ctx, spec, stage) {
  const u = stage.u, h = u * K, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const person = (o) => { const t = toy(h, { age: 'adult', ...o }); group.add(t.group); return t; };

  const barber = person({ hair: 'bald-with-sides', hairColor: 'black', mustache: true, outfit: 'sweater', top: 0xfbfbf6, bottom: 0x2b2d38, shoes: 0x17161a, skin: 'warm' });
  const cut = person({ hair: 'sidepart', hairColor: 'black', outfit: 'sweater', top: 0x2f62b8, bottom: 0x3a3a44, skin: 'light' });
  const c1 = person({ hair: 'short', hairColor: 'chestnut', outfit: 'sweater', top: 0xe0902c, bottom: 0x39465c, skin: 'light' });
  const c2 = person({ hair: 'long', hairColor: 'honey', outfit: 'tee', top: 0x5f9a48, bottom: 0x4a4038, skin: 'tan' });
  const c3 = person({ hair: 'short', hairColor: 'black', outfit: 'sweater', top: 0x8a57a8, bottom: 0x333845, skin: 'brown' });
  wildHair(u, c1, 'shaggy', 0x8a4628); wildHair(u, c2, 'long', 0xc89440); wildHair(u, c3, 'bushy', 0x241c1c);

  const seat = c1.dims.seat / u, redSeat = seat * 1.12;
  put(shop(u), 0, 0, 0);
  put(mirror(u), RED, 0.55, -0.33);
  const red = put(barberChair(u, redSeat), RED, 0, -0.1);
  put(waitingChairs(u, seat, SEATS.map((x) => x - SEATS[0])), SEATS[0], 0, -0.13);
  const sign = put(pole(u), 0.24, 0.6, -0.17);
  const light = put(beam(u, { len: 0.8, r0: 0.03, r1: 0.15, color: 0xffd98a }), SEATS[0], 0.92, -0.04); light.rotation.z = -Math.PI / 2;
  const halo = put(glow(u, { color: 0xffd070, w: 0.34, h: 0.72 }), SEATS[0], 0.34, -0.2);
  const cloth = cape(h, 0.34); group.add(cloth);
  const all = fader(group), gone = fader(cut.group);
  const hipZ = 0.0;

  // where a sitting person gets up from and to: stand k 0..1 (0 sitting)
  const sitAt = (t, x, z, stand, s, yaw = 0) => { t.sit(1 - stand, s * u); t.group.position.copy(L(x, 0, z + 0.075 * stand)); t.group.rotation.y = yaw; t.lean(0.3 * Math.sin(Math.PI * stand)); };
  // walk along a path of [x, z] points from a to b seconds; returns true while under way
  const walk = (t, v, a, b, pts) => {
    const k = between(v, a, b); if (k <= 0) return false;
    const lens = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = lens.reduce((s, x) => s + x, 0);
    const at = (d) => { d = Math.min(total, Math.max(0, d)); let i = 0; while (i < lens.length - 1 && d > lens[i]) d -= lens[i++]; const f = d / lens[i]; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
    const d = sm(k) * total, p = at(d), e = Math.min(d, total - 0.06), q = at(e + 0.06), r = at(e - 0.04);
    t.group.position.copy(L(p[0], 0, p[1]));
    t.group.rotation.y = Math.atan2(q[0] - r[0], q[1] - r[1]) * sm(Math.min(1, k * 5));
    const on = Math.min(1, k * 6, (1 - k) * 6); t.legs(sm(k) * total / (0.36 * K), on); return true;
  };
  const toward = (t, x, y, z) => { const p = L(x, y, z).sub(t.group.position).applyAxisAngle(Y, -t.group.rotation.y); return p; };

  return { group, step(tt) {
    const A = acts(ctx, tt, LOOP), v = A.u < 0 ? 0 : A.v;
    for (const t of [barber, cut, c1, c2, c3]) { t.reset(); t.idle(tt, LOOP); t.face('smile', 0.6); }
    all(sm(between(v, 0, 0.4)) * (1 - sm(between(v, 9.55, 10))));
    sign.userData.map.offset.y = -(v / LOOP) * 6 % 1;

    // the freshly cut one
    const up = sm(between(v, 1.15, 1.75));
    sitAt(cut, RED, -0.1, up, redSeat);
    if (v > 1.75) walk(cut, v, 2.45, 4.1, [[RED, -0.025], [0.3, 0.02], [0.14, 0.02]]);
    const pat = inOut(v, 1.7, 0.3, 2.35, 0.25);
    cut.arm('R', [-0.14 * h, (cut.dims.neck + cut.dims.headY * 1.5) , 0.06 * h + 0.012 * u * Math.sin(v * 16)], pat); cut.look(0, 0, 0.12 * pat); cut.face('smile', 1);
    const bye = 1 - sm(between(v, 3.55, 4.1)); if (bye < 1) gone(bye * sm(between(v, 0, 0.4))); cut.group.visible = bye > 0.02;

    // the barber
    const turn = inOut(v, 2.6, 0.6, 7.3, 0.7);
    barber.group.position.copy(L(lerp(0.63, 0.6, turn), 0, 0.12)); barber.group.rotation.y = lerp(-0.35, 0.55, turn);
    const bow = bump(v, 3.15, 0.95), whisk = inOut(v, 0.35, 0.3, 1.0, 0.35), show = inOut(v, 3.8, 0.55, 7.0, 0.5);
    barber.lean(0.38 * bow);
    const pull = sm(between(v, 0.6, 1.1));
    if (whisk > 0) barber.arm('R', toward(barber, lerp(RED + 0.1, 0.62, pull), lerp(0.36, 0.55, pull), lerp(0.04, 0.22, pull)), whisk);
    if (show > 0) barber.arm('L', toward(barber, 0.77, 0.42, 0.24), show);
    barber.look(lerp(-0.4, 0.15, turn) + 0.15 * show, -0.12 * bow - 0.08 * show);

    // the cloth: on the customer, then off in the barber's hand
    cloth.visible = v < 1.55 || v > 9.99;
    const neck = L(RED, redSeat + 0.03 + (cut.dims.neck - cut.dims.hip) / u, -0.095);
    if (cloth.visible) {
      cloth.position.copy(neck); cloth.rotation.set(0, 0, 0); cloth.scale.setScalar(1);
      if (pull > 0) { const hand = barber.handPos('R').applyAxisAngle(Y, barber.group.rotation.y).add(barber.group.position);
        cloth.position.lerp(hand, sm(between(v, 0.6, 0.85))); cloth.rotation.z = -1.3 * pull; cloth.rotation.x = -0.25 * Math.sin(Math.PI * pull); cloth.scale.set(1 - 0.72 * sm(between(v, 0.8, 1.5)), 1 - 0.25 * pull, 1 - 0.72 * sm(between(v, 0.8, 1.5))); }
      if (v > 1.3) cloth.scale.multiplyScalar(1 - sm(between(v, 1.3, 1.55)));
    }

    // the first in the row
    const rise = sm(between(v, 5.35, 6.0)), me = inOut(v, 4.55, 0.35, 5.35, 0.3);
    sitAt(c1, SEATS[0], -0.13, rise, seat);
    c1.look(-0.45 * inOut(v, 4.0, 0.4, 6.8, 0.4), 0.05, 0.12 * me);
    if (me > 0) c1.arm('R', [0.0, c1.group.position.y + (c1.dims.neck - c1.dims.hip + seat * u * 0 ) + seat * u - 0.02 * h, 0.14 * h], me);
    if (v > 7.2 && walk(c1, v, 7.25, 8.45, [[SEATS[0], -0.055], [0.68, -0.21], [0.46, -0.16], [RED, -0.025]]) && v > 8.45) {
      const down = sm(between(v, 8.5, 9.05)); c1.legs(0, 0); sitAt(c1, RED, -0.1, 1 - down, redSeat, c1.group.rotation.y * (1 - sm(between(v, 8.45, 8.7))));
    }

    // the others move one chair up
    [[c2, 1, 7.6], [c3, 2, 7.85]].forEach(([t, i, at]) => {
      const lift = inOut(v, at, 0.35, at + 0.7, 0.35), k = sm(between(v, at + 0.2, at + 0.9));
      sitAt(t, lerp(SEATS[i], SEATS[i - 1], k), -0.13, lift * 0.55, seat);
      if (lift > 0.3) t.legs(k * 1.5, lift * 0.35);
      t.look(-0.35 * inOut(v, 3.9 + i * 0.15, 0.4, 7.0, 0.4), 0);
    });

    const first = inOut(v, 3.95, 0.45, 7.0, 0.5), next = inOut(v, 8.5, 0.5, 9.6, 0.3);
    light.set(first * 2.2 + next * 0.8, v / LOOP); halo.set(first * 1.3 + next * 0.55, v / LOOP);
  } };
}
export const SCENES = { 'q-next-please': make };
