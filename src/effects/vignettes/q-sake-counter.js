// お酒 sake (w1329015): a tiny Japanese bar at night. A white flask with a blue ring, two matching cups and a dish of
// beans on a worn counter; behind it two friends. 10 s: 0.3-2.2 the one in grey lifts the flask and pours for his friend,
// 2.2-4.1 the friend pours for him, 4.3-5.4 they raise the cups, bow and touch them, 5.5-6.4 drink in one sip, 6.4-7 a
// long breath out, cheeks rosy, shoulders down; 7-9.3 the long hold, cups raised, content; then the cups go down.
import * as THREE from 'three';
import { acts, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { glow, steam, shadow } from './scene-kit.js';
import { FLASK, CUP_H, flask, cup, beans, counter, wall, shelves, lantern } from './q-sake-counter-parts.js';

const LOOP = 10, TAU = Math.PI * 2, TILT = 1.4;
const ease = (v, a, b) => EASE.smooth(between(v, a, b));
const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const cy = (z) => 0.343 - (z - 0.07) * 0.18;     // the top of the leaning counter at depth z
const REST = [0.81, cy(0.055), 0.055];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };

  put(wall(u, 1.36, 1.18), 0.86, 0.56, -0.40);
  put(shelves(u, -0.5, 0.5, [0.60, 0.87].map((y) => y - 0.56)), 0.80, 0.56, -0.31);
  const lamp = put(lantern(u), 1.34, 1.14, -0.17);
  const warm = glow(u, { color: 0xffb060, w: 0.9, h: 0.7 }); put(warm, 0.81, 0.55, -0.24);
  const C = counter(u); put(C.top, 0.82, cy(0.07) - 0.023, 0.07).rotation.x = 0.18; put(C.front, 0.82, 0.155, 0.17);
  const dish = put(beans(u), 0.40, cy(0.14), 0.14); dish.rotation.x = 0.18; dish.scale.setScalar(1.2);
  const bottle = put(flask(u), ...REST);
  const under = shadow(u, { w: 0.22, d: 0.12 }); put(under, REST[0], REST[1] + 0.004, REST[2]); under.rotation.x += 0.18;
  const vapour = steam(u, { w: 0.09, h: 0.2, n: 2 }); group.add(vapour);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.011 * u, 0.008 * u, 1, 10, 1, true).translate(0, -0.5, 0),
    new THREE.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: 0.85 }));
  stream.name = 'stream'; stream.userData.flies = true; group.add(stream);

  // s = +1: the friend on the left (his inner hand is his left), -1: the one on the right
  const friends = [
    { s: 1, x: 0.53, opts: { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit', top: 0x80868f, bottom: 0x3a3d44, tie: 0x3d4a66, glasses: true } },
    { s: -1, x: 1.09, opts: { age: 'adult', hair: 'short', hairColor: 'brown', skin: 'tan', outfit: 'suit', top: 0x8a6440, bottom: 0x40342a, tie: 0x6a2f2a, mustache: true } },
  ].map((f) => {
    const t = toy(u, f.opts); group.add(t.group);
    const pos = [f.x, -0.015, -0.10], ry = f.s * 0.6;
    t.group.position.copy(L(...pos)); t.group.rotation.y = ry;
    const c = Math.cos(ry), n = Math.sin(ry);
    const local = (p) => { const x = p[0] - pos[0], z = p[2] - pos[2]; return [(x * c - z * n) * u, (p[1] - pos[1]) * u, (x * n + z * c) * u]; };
    const world = (h) => [pos[0] + (h.x * c + h.z * n) / u, pos[1] + h.y / u, pos[2] + (-h.x * n + h.z * c) / u];
    const inner = f.s > 0 ? 'L' : 'R', outer = f.s > 0 ? 'R' : 'L';
    const cheeks = new THREE.MeshBasicMaterial({ color: 0xf0605a, transparent: true, opacity: 0, depthWrite: false });
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.026 * u, 20).scale(1.2, 0.75, 1), cheeks); m.name = 'rosy';
      m.position.set(side * 0.072 * u, t.dims.headY - 0.036 * u, 0.121 * u);
      m.rotation.y = side * 0.55; t.head.add(m);
    }
    const mug = cup(u); group.add(mug);
    return { ...f, t, local, world, inner, outer, cheeks, mug, ry, rest: [f.x + f.s * 0.15, cy(0.10), 0.10] };
  });
  // where each cup waits under the other's flask
  friends[0].pour = [0.752, 0.415, 0.06]; friends[1].pour = [0.868, 0.415, 0.06];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    // who holds the flask: [reach, lift, tilt] for each pourer
    const turn = (a) => ({ reach: inOut(v, a, 0.3, a + 1.6, 0.3), lift: inOut(v, a + 0.3, 0.35, a + 1.35, 0.35), tip: inOut(v, a + 0.6, 0.3, a + 1.2, 0.2) });
    const P = [turn(0.25), turn(2.2)];
    const who = P[0].lift >= P[1].lift ? 0 : 1, p = P[who], dir = friends[who].s;
    const gripRest = [REST[0], REST[1] + FLASK.grip, REST[2]], gripUp = [0.81 - dir * 0.12, 0.525, 0.06];
    const grip = mix(gripRest, gripUp, p.lift);
    const th = p.tip * TILT * dir, sn = Math.sin(th), cs = Math.cos(th);
    bottle.position.copy(L(grip[0] - sn * FLASK.grip, grip[1] - cs * FLASK.grip, grip[2])); bottle.rotation.z = -th;
    under.set(0.6 * (1 - p.lift), 0);
    const len = FLASK.mouth - FLASK.grip, mouth = [grip[0] + sn * len, grip[1] + cs * len, grip[2]];

    const up = ease(v, 4.3, 4.75), down = ease(v, 9.25, 9.85);
    const sip = inOut(v, 5.45, 0.4, 6.1, 0.4), clink = inOut(v, 4.95, 0.22, 5.2, 0.22);
    const bow = inOut(v, 4.55, 0.3, 4.85, 0.3), out = inOut(v, 6.4, 0.5, 7.0, 0.7);
    const rosy = ease(v, 5.9, 6.8) - ease(v, 9.4, 9.95);
    const content = inOut(v, 6.45, 0.25, 6.95, 0.25);

    friends.forEach((f, i) => {
      const { t: m, s } = f, mine = P[i];
      m.reset(); m.idle(t + i * 3, LOOP);
      // receive: the cup goes out under the flask while the other pours
      const offer = inOut(v, i ? 0.35 : 2.3, 0.45, i ? 2.0 : 3.95, 0.4);
      m.lean(0.05 + 0.12 * mine.reach + 0.22 * bow + 0.07 * out - 0.05 * sip, -s * (0.08 * mine.reach));
      m.hop(-0.016 * u * (out + 0.5 * rosy * (1 - out)));
      // the cup
      let c = mix(f.rest, f.pour, offer);
      const high = [0.81 - s * 0.07, 0.625, 0.04], touch = [0.81 - s * 0.053, 0.64, 0.035];
      const lips = [f.x + Math.sin(f.ry * 0.6) * 0.125, 0.605, -0.10 + Math.cos(f.ry * 0.6) * 0.15];
      const raised = up * (1 - down);
      c = mix(c, mix(mix(high, touch, clink), lips, sip), raised);
      const held = Math.max(offer, Math.min(1, ease(v, 4.15, 4.35) - ease(v, 9.85, 9.98)));
      const off = [s * 0.055, -0.032, 0.008];       // the cup sits just inward of the palm
      const hand = [c[0] - off[0], c[1] - off[1], c[2] - off[2]];
      const idle = [f.x + s * 0.09, cy(0.03) + 0.03, 0.02];
      const lifting = Math.max(offer, ease(v, 3.95, 4.3) - ease(v, 9.85, 10));
      m.arm(f.inner, f.local(mix(idle, mix(f.rest.map((x, k) => x - off[k]), hand, held), lifting)), 1);
      // both hands to the flask; otherwise the outer one rests on the counter
      const restOut = [f.x - s * 0.13, cy(0.0) + 0.035, 0.0];
      m.arm(f.outer, f.local(mix(restOut, [grip[0] - s * 0.085, grip[1] - 0.025, grip[2] - 0.005], mine.reach)), 1);
      if (mine.reach > 0.001) m.arm(f.inner, f.local(mix(idle, [grip[0] + s * 0.035, grip[1] - 0.04, grip[2] - 0.075], mine.reach)), 1);
      const h = f.world(m.handPos(f.inner));
      const at = mix(f.rest, [h[0] + off[0], h[1] + off[1], h[2] + off[2]], Math.min(1, held * 1.0));
      f.mug.position.copy(L(...at));
      f.mug.rotation.set(-0.5 * sip, 0, -s * 0.55 * sip);
      // sake in the cup: poured in, then drunk
      const full = ease(v, i ? 1.0 : 2.95, i ? 1.45 : 3.4) - ease(v, 5.7, 6.05);
      const sake = f.mug.userData.sake; sake.visible = full > 0.02;
      sake.position.y = lerp(0.030, 0.056, full) * u; sake.scale.setScalar(lerp(0.72, 1, full));
      // head: watching the flask and each other, tipped back to drink, then turned out, content
      const toward = -s * 0.35 * Math.max(mine.reach, offer), bowing = bow * 0.3;
      const show = ease(v, 6.9, 7.4) * (1 - down);
      m.look(toward * 0.3 - s * (0.12 * raised) * (1 - show) - s * 0.3 * show * 0.8, -0.28 * Math.max(mine.reach, offer) - bowing + 0.34 * sip - 0.12 * out + 0.04 * show, s * 0.08 * show);
      m.face('smile', 1);
      m.blink(Math.max(content, sip, inOut(v, i ? 8.3 : 8.0, 0.08, i ? 8.38 : 8.08, 0.1)));
      f.cheeks.opacity = 0.55 * rosy;
    });

    const pouring = p.tip > 0.82;
    stream.visible = pouring;
    if (pouring) {
      const to = [friends[1 - who].pour[0], 0.415 + CUP_H * 0.8, 0.06], dx = to[0] - mouth[0], dy = to[1] - mouth[1];
      stream.position.copy(L(...mouth));
      stream.rotation.z = Math.atan2(dx, -dy);
      stream.scale.set(1 + 0.2 * Math.sin(ph * TAU * 47), Math.hypot(dx, dy) * u * Math.min(1, (p.tip - 0.82) / 0.14), 1);
    }
    vapour.position.copy(L(mouth[0], mouth[1] + 0.005, mouth[2]));
    vapour.set(0.55 * (1 - p.lift), ph);
    lamp.rotation.z = 0.07 * Math.sin(ph * TAU * 3);
    lamp.userData.halo.set(0.55 + 0.05 * Math.sin(ph * TAU * 7), ph);
    warm.set(0.28 + 0.14 * rosy, ph);
  } };
}
export const SCENES = { 'q-sake-counter': make };
