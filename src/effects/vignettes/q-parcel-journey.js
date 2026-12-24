// 送る to send (w1402730): a model world on a long table. Old hands tie a red string round a brown parcel far too big for
// everything and set it on a tiny red van (0..2.9); the van takes it to the harbour (2.6..3.3), it hops onto a little boat
// that sits deep and carries it over the sea (4.0..6.2, the held picture), a toy crane swings it onto a hand cart (6.3..7.5),
// it rolls to the yellow door (7.5..8.1), a child's hands pull it in, it sticks, wriggles and pops through (8.2..9.1).
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow, glow, fader } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { parcel, land, cottage, townHouse, van, boat, crane, cart, PW, PH, BED, DECK, REACH, JIB, DOOR } from './q-parcel-journey-parts.js';
const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'world'; world.position.copy(L(0.84, 0.3, 0)); world.rotation.x = 0.3; world.scale.setScalar(1.08); group.add(world);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const ground = land(u), home = cottage(u), town = townHouse(u), red = van(u), ship = boat(u), lift = crane(u), trolley = cart(u), box = parcel(u);
  home.position.copy(P(-0.47, 0, -0.08)); town.group.position.copy(P(0.515, 0, -0.04)); lift.group.position.copy(P(0.285, 0, -0.1));
  world.add(ground.group, home, town.group, red, ship, lift.group, trolley, box.group);
  const sh = shadow(u, { w: 0.24, d: 0.17 }); world.add(sh);
  const lamp = glow(u, { color: 0xffe2b0, w: 1.5, h: 1.0 }); lamp.position.copy(L(0.8, 0.5, -0.45)); group.add(lamp);
  const hands = ['L', 'R'].map((side) => { const h = realHand(u, { side, size: 0.27, skin: 'light', sleeve: 0x7d6a9a, cuff: 0x665482, arm: 0.8 }); world.add(h.group); return { h, f: fader(h.group), s: side === 'L' ? -1 : 1 }; });
  const kid = ['L', 'R'].map((side) => { const h = realHand(u, { side, size: 0.16, skin: 'light', sleeve: 0x2f9a8a, arm: 0.2 }); world.add(h.group); return { h, f: fader(h.group), s: side === 'L' ? -1 : 1 }; });
  const fade = fader(box.group);
  const START = [-0.43, 0.024, 0.13];
  const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
  const at = (v, keys) => { // keys [t, [x,y,z]]: eased from one to the next
    let i = 0; while (i < keys.length - 2 && v > keys[i + 1][0]) i++;
    return mix(keys[i][1], keys[i + 1][1], EASE.smooth(between(v, keys[i][0], keys[i + 1][0])));
  };
  const jibAt = [-0.11, 0.19], cartAt = [0.095, 0.19]; // the crane's two places, from its tower (x, z)
  const angle = (p) => Math.atan2(-p[1], p[0]);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    ground.sea.ph.value = v / LOOP; lamp.set(0.2);
    // vehicles
    const vx = at(v, [[2.7, [-0.34, 0, 0]], [3.35, [-0.21, 0, 0]], [4.3, [-0.21, 0, 0]], [6.0, [-0.34, 0, 0]]])[0];
    red.position.copy(P(vx, 0.022 + 0.003 * Math.sin(v * 38) * (bump(v, 2.7, 0.65) + bump(v, 4.3, 1.7)), 0.09));
    const bx = at(v, [[3.9, [-0.035, 0, 0]], [6.2, [0.165, 0, 0]], [7.7, [0.165, 0, 0]], [9.6, [-0.035, 0, 0]]])[0];
    const load = EASE.smooth(between(v, 3.75, 4.0)) - EASE.smooth(between(v, 6.4, 6.8));
    const by = 0.02 - 0.012 * load + 0.003 * Math.sin(v / LOOP * Math.PI * 14) - 0.012 * wobble(v, 3.95, 0.7, 3);
    ship.position.copy(P(bx, by, 0.09)); ship.rotation.z = 0.03 * Math.sin(v / LOOP * Math.PI * 10) + 0.09 * wobble(v, 3.92, 0.8, 2.5);
    const cx = at(v, [[7.55, [0.38, 0, 0]], [8.15, [0.515, 0, 0]], [9.1, [0.515, 0, 0]], [9.9, [0.38, 0, 0]]])[0];
    trolley.position.copy(P(cx, 0.022, 0.09));
    // crane: waits over the cart side, swings to the boat, lifts, swings back
    const toBoat = inOut(v, 5.5, 0.7, 6.75, 0.65);
    lift.jib.rotation.y = lerp(angle(cartAt), angle(jibAt), toBoat);
    const hang = at(v, [[6.2, [0.29, 0, 0]], [6.45, [by + DECK + PH, 0, 0]], [6.8, [0.33, 0, 0]], [7.1, [0.33, 0, 0]], [7.45, [0.022 + BED + PH, 0, 0]], [7.8, [0.29, 0, 0]]])[0];
    const drop = JIB - hang - 0.03;
    lift.cable.scale.y = drop; lift.hook.position.set(REACH * u, -(drop + 0.015) * u, 0);
    const a = lift.jib.rotation.y, hx = 0.285 + REACH * Math.cos(a), hz = -0.1 - REACH * Math.sin(a);
    // the parcel: one object all the way
    let p, sq = 1, rz = 0, ry = 0;
    const onVan = [vx - 0.035, 0.022 + BED, 0.09], deck = [bx - 0.012, by + DECK, 0.09];
    if (v < 1.9) p = START;
    else if (v < 2.55) { const k = EASE.smooth(between(v, 1.9, 2.5)); p = mix(START, onVan, k); p[1] += 0.07 * Math.sin(Math.PI * k); }
    else if (v < 3.4) p = onVan;
    else if (v < 3.9) { const k = between(v, 3.4, 3.9); p = mix(onVan, deck, EASE.smooth(k)); p[1] += 0.11 * Math.sin(Math.PI * k); rz = -0.25 * Math.sin(Math.PI * k); }
    else if (v < 6.45) { p = deck; rz = ship.rotation.z; }
    else if (v < 7.45) { p = [hx, hang - PH, hz]; rz = 0.06 * wobble(v, 6.5, 1, 1.6); }
    else {
      const k = EASE.in(between(v, 8.55, 9.1)), stuck = inOut(v, 8.4, 0.15, 8.95, 0.15);
      p = [cx, 0.022 + BED, lerp(0.09, 0.055, EASE.smooth(between(v, 8.2, 8.45)))];
      p[2] = lerp(p[2], -0.02, EASE.smooth(between(v, 8.4, 8.6))); p[2] = lerp(p[2], -0.13, EASE.in(between(v, 8.95, 9.15)));
      sq = 1 - 0.2 * stuck - 0.08 * k; rz = 0.16 * stuck * Math.sin((v - 8.4) * 24); ry = 0.12 * stuck * Math.sin((v - 8.4) * 17);
    }
    const fresh = v >= 9.3; if (fresh) { p = START; sq = 1; rz = 0; ry = 0; }
    box.group.position.copy(P(...p)); box.group.rotation.set(0, ry, rz); box.group.scale.set(sq, 2 - sq > 1.1 ? 1.08 : 2 - sq, 1);
    fade(fresh ? between(v, 9.35, 9.95) : v < 9.15 ? 1 : 0);
    const tie = fresh ? 0 : EASE.back(between(v, 0.6, 1.25)), flat = inOut(v, 1.35, 0.15, 1.6, 0.2);
    box.bow.scale.set(lerp(0.3, 1, tie), lerp(0.3, 1, tie) * (1 - 0.45 * EASE.smooth(between(v, 1.35, 1.55)) * (fresh ? 0 : 1)), lerp(0.3, 1, tie)); box.tails.scale.x = lerp(0.3, 1, tie);
    sh.position.copy(P(p[0], v > 3.9 && v < 7.45 ? 0.02 : 0.03, p[2])); sh.set(v < 3.4 || v > 7.4 ? (p[2] > 0 ? 0.7 : 0) : 0.3);
    town.door.rotation.y = 2.0 * inOut(v, 7.85, 0.35, 9.2, 0.35);
    // the old hands: tie the bow, press it, lift the parcel onto the van, go back below the edge
    const show = v < 5 ? 1 - between(v, 2.65, 2.9) : between(v, 9.68, 9.95);
    for (const { h, f, s } of hands) {
      const top = START[1] + PH, x0 = START[0], z0 = START[2];
      const away = [x0 + s * 0.1, -0.45, z0 + 0.25];
      const pinchA = [x0 + s * 0.022, top + 0.022, z0 + 0.015], pinchB = [x0 + s * 0.09, top + 0.018, z0 + 0.04];
      const press = s > 0 ? [x0 + 0.008, top + 0.012, z0 + 0.012] : [x0 - 0.11, top - 0.02, z0 + 0.05];
      const grab = [p[0] + s * (PW / 2 + 0.006), p[1] + PH * 0.5, p[2] - 0.015];
      const vv = v > 5 ? 0 : v;
      let w;
      if (vv < 1.6) w = at(vv, [[0, v > 5 ? away : pinchA], [0.55, pinchA], [1.1, pinchB], [1.4, press], [1.6, press]]);
      else if (vv < 2.55) w = mix(press, grab, EASE.smooth(between(vv, 1.6, 1.9)));
      else w = mix(grab, [grab[0] + s * 0.07, -0.45, grab[2] + 0.25], EASE.smooth(between(vv, 2.55, 3.25)));
      if (v > 9.4) w = mix(away, pinchA, EASE.out(between(v, 9.45, 10)));
      const g = EASE.smooth(inOut(vv, 1.6, 0.3, 2.55, 0.3));
      h.pose(h.pinch(0.008 * u), 'flat', g);
      const fin = mix([-s * 0.4, 0.15, -0.9], [-s * 0.05, 0.25, -0.97], g), palm = mix([-s * 0.3, -0.95, 0], [-s, 0, 0], g);
      h.place({ at: P(...w), by: 'pinch', fingers: new THREE.Vector3(...fin), palm: new THREE.Vector3(...palm), elbow: P(w[0] + s * 0.12, w[1] - 0.26, w[2] + 0.34) });
      f(show); h.group.visible = show > 0.01;
    }
    // the child's hands come out of the door
    const out = inOut(v, 8.05, 0.3, 9.0, 0.2);
    for (const { h, f, s } of kid) {
      const inside = [0.515 + s * 0.04, 0.12, -0.12];
      const hold = [0.515 + s * (PW / 2 * sq + 0.006), 0.022 + BED + PH * 0.55, Math.max(-0.01, p[2] + 0.055)];
      const w = mix(inside, hold, EASE.out(out));
      h.pose('open', 'flat', 0.7);
      h.place({ at: P(...w), by: 'palm', fingers: new THREE.Vector3(-s * 0.1, 0, 1), palm: new THREE.Vector3(-s, 0, 0), elbow: P(w[0] + s * 0.05, w[1], w[2] - 0.24) });
      const k = between(v, 8.05, 8.2) * (1 - between(v, 9.0, 9.2)); f(k); h.group.visible = k > 0.01;
    }
  } };
}
export const SCENES = { 'q-parcel-journey': make };
