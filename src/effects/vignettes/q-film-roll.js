// フィルム film (w1109380): on a photographer's table in lamplight the old camera's top door opens and a yellow-and-black
// film canister jumps out and lands in front (0-1.4). Standing upright it lets its film run out in a springy curve
// (1.4-3.0); a soft light travels along it and picture after picture lights up in real colours: lighthouse, dog on a beach,
// mountain, two bicycles, a fair at night (3.1-5.0). Held glowing (5-7.6), then it whirrs back in (7.6-8.3), the canister
// hops into the camera, the door closes (9.2) and the shutter clicks (9.5). Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { strip, canister, camera, desk, LEN, FRAMES } from './q-film-roll-parts.js';
const LOOP = 10, TILT = 0.17;
const sm = (x) => x * x * (3 - 2 * x);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const table = put(desk(u), 0.8, 0.055, -0.1); table.rotation.x = TILT;
  const top = (z) => 0.055 - (z + 0.1) * Math.sin(TILT);                      // the table's surface at depth z
  const CX = 0.34, CZ = 0.07, BX = 1.06, BZ = -0.24, CY = top(CZ), BY = top(BZ);
  const cam = put(camera(u), BX, BY, BZ); cam.rotation.y = -0.12;
  const can = put(canister(u), CX, CY, CZ);
  const film = put(strip(u), CX + 0.135, CY + 0.165, CZ + 0.055);
  const canShadow = put(shadow(u, { w: 0.34, d: 0.2 }), CX, CY + 0.012, CZ);
  put(shadow(u, { w: 0.75, d: 0.3 }), BX, BY + 0.012, BZ);
  const lamp = put(glow(u, { color: 0xffa648, w: 1.3, h: 1.0 }), 0.82, 0.55, -0.3);
  const back = put(glow(u, { color: 0xffd49a, w: 1.05, h: 0.4 }), 0.92, 0.55, -0.1);
  const spot = put(glow(u, { color: 0xfff0d0, w: 0.22, h: 0.26 }), 0.6, 0.5, 0.02);
  const click = put(glow(u, { color: 0xfff2d8, w: 0.11, h: 0.11 }), BX + 0.12, BY + 0.34, BZ + 0.12);

  return { group, step(tt) {
    const A = acts(ctx, tt, LOOP), v = A.u < 0 ? 0 : A.v;
    // out of the camera and, at the end, back in
    const out = between(v, 0.45, 1.3), home = between(v, 8.4, 9.05), inside = v < 0.45 || v >= 9.05;
    const away = v < 5 ? sm(out) : 1 - sm(home), hop = v < 5 ? out : 1 - home;   // 0 in the camera .. 1 on the table
    const hx = BX - 0.17, hz = BZ + 0.0;
    const x = lerp(hx, CX, away), z = lerp(hz, CZ, away);
    const y = lerp(BY + 0.03, CY, away) + 0.5 * Math.sin(Math.PI * hop) * (hop < 0.999 ? 1 : 0) + 0.3 * Math.min(1, hop * 4) * (1 - hop) * (v < 5 ? 1 : 1);
    can.position.copy(L(x, y, z)); can.visible = !inside;
    can.scale.setScalar(lerp(0.66, 1, away));
    const whirr = sm(between(v, 7.6, 8.35));
    can.rotation.set(0, (v < 5 ? (1 - sm(out)) : sm(home)) * Math.PI * 2, 0.22 * wobble(v, 1.3, 0.7, 2.6) + 0.035 * Math.sin(v * 70) * inOut(v, 7.6, 0.1, 8.2, 0.15) - 0.07 * wobble(v, 3.0, 0.6, 3));
    canShadow.set(away > 0.95 ? 1 : away * 0.3);

    // the film: out, held, back
    const run = EASE.out(between(v, 1.5, 3.0)), E = 0.09 + (LEN - 0.09) * run * (1 - whirr * whirr);
    const showStrip = v >= 1.5 && E > 0.1;
    film.visible = showStrip; can.userData.tongue.visible = !showStrip;
    const U = film.U;
    U.E.value = E; U.wob.value = wobble(v, 2.5, 2.0, 1.6) + 0.12 * Math.sin((v / LOOP) * Math.PI * 8) * between(v, 3, 3.6) + wobble(v, 7.5, 0.5, 3) * 0.5; U.ph.value = v * 5;
    FRAMES.forEach((f, i) => { U.lit.value[i] = sm(between(v, 3.15 + i * 0.36, 3.6 + i * 0.36)) * (1 - sm(between(v, 7.55, 7.95))); });
    const s = between(v, 3.0, 5.1); U.spot.value = s > 0 && s < 1 ? lerp(-0.05, LEN + 0.05, s) : -1;
    const sd = U.spot.value; spot.position.copy(L(CX + 0.135 + Math.max(0, sd) * 0.82, CY + 0.165 + 0.26 * sm(Math.min(1, Math.max(0, sd) / 0.52)), 0.15));
    spot.set(sd < 0 ? 0 : 0.35 * Math.min(1, Math.sin(Math.PI * s) * 3), v / LOOP);
    const lit = inOut(v, 3.0, 2.0, 7.5, 0.6);
    lamp.set(0.42 + 0.08 * lit, v / LOOP); back.set(0.06 + 0.3 * lit * run, v / LOOP);

    // the camera
    const open = inOut(v, 0.05, 0.4, 9.05, 0.25);
    cam.userData.door.rotation.x = -1.95 * open;
    const press = bump(v, 9.42, 0.3);
    cam.userData.button.position.y = (0.322 - 0.016 * press) * u;
    cam.position.copy(L(BX, BY - 0.008 * bump(v, 9.12, 0.2) - 0.004 * press, BZ));
    click.set(bump(v, 9.45, 0.4) * 0.7, v / LOOP);
  } };
}
export const SCENES = { 'q-film-roll': make };
