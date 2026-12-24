// ビル multi-floor building (w1106010): a slim glass tower runs up out of the picture, the city small and blue below. A window
// cleaner on a cradle soaps a pane and draws the rubber down (0.3..1.95): a meeting looks at him; the cradle rises a floor
// (2.35..3.05), wipe (..4.65): a man dancing with a broom freezes; up again (4.75..5.4), wipe (..6.95): a cat lays its paw on the
// glass against his hand. Hold to 9.0 on three shining panes; then the glass dulls again and the cradle runs down. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { still, ball } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';
import { rowY, PX, PW, PH, tower, paneMaterial, otherPanes, meeting, dancer, catRoom, cradle, squeegee, city, car } from './q-window-cleaner-parts.js';
const LOOP = 10, S = 0.29, ROWS = [1, 2, 3];
const BEATS = [{ soap: 0.3, wipe: 1.25 }, { soap: 3.0, wipe: 3.95 }, { soap: 5.35, wipe: 6.25 }];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = (o, p) => { o.position.copy(L(...p)); group.add(o); return o; };
  set(city(u), [0, 0, 0]); set(tower(u), [0, 0, 0]); set(otherPanes(u, ROWS), [0, 0, 0]);
  const offices = [meeting(u), dancer(u), catRoom(u)];
  const panes = ROWS.map((k, i) => {
    set(offices[i], [PX, rowY(k) + 0.015, -0.075]);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(PW * u, PH * u), paneMaterial(u)); m.name = 'clean-pane'; m.renderOrder = 1;
    return set(m, [PX, rowY(k) + 0.11, -0.043]).material.uniforms;
  });
  const deck = set(cradle(u), [0.56, rowY(1), 0.04]), tool = squeegee(u); group.add(tool);
  const cars = [[0xe0483c, 0.0, 1], [0xf2c230, 0.55, 1], [0x3a78d0, 0.3, -1]].map(([c, at, dir]) => ({ m: set(car(u, c), [0, 0, 0]), at, dir }));
  const man = toy(u, { age: 'adult', hair: 'short', hairColor: 'brown', outfit: 'uniform', top: 0x2462c8, bottom: 0x1f4f9e, shoes: 0x2a2018, trim: 0xf28a1c, mustache: true });
  man.group.scale.setScalar(S); group.add(man.group);
  const d = man.dims;
  man.head.add(still(u, [[new THREE.SphereGeometry(d.headR / u * 1.1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46).translate(0, d.headY / u + 0.012, -0.004), 0xff8a12],
    [new THREE.TorusGeometry(d.headR / u * 1.1, 0.011, 8, 36).rotateX(Math.PI / 2).translate(0, d.headY / u + 0.033, -0.004), 0xf07808]], 'helmet', { glow: 0.35 }));
  man.group.add(still(u, [-1, 1].map((s) => [rbox(0.035, 0.2, 0.012, 0.005).rotateZ(s * 0.12).translate(s * 0.065, d.neck / u - 0.12, 0.118), 0xff8a12]).concat([[rbox(0.22, 0.04, 0.02, 0.008).translate(0, d.hip / u + 0.03, 0.105), 0xff8a12]]), 'harness', { glow: 0.3 }));
  const P = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
  const local = (w) => { P.copy(w).sub(man.group.position).applyAxisAngle(Y, -man.group.rotation.y).divideScalar(S); return [P.x, P.y, P.z]; };
  const world = (p) => p.clone().multiplyScalar(S).applyAxisAngle(Y, man.group.rotation.y).add(man.group.position);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const back = EASE.smooth(between(v, 9.0, 9.9));
    const floor = 1 + EASE.smooth(between(v, 2.35, 3.05)) + EASE.smooth(between(v, 4.75, 5.4)) - 2 * back, y = rowY(floor) - 0.012;
    deck.position.copy(L(0.56, y, 0.04));
    man.reset(); man.idle(t, LOOP);
    const near = inOut(v, 6.95, 0.5, 8.95, 0.4);
    man.group.position.copy(L(0.615 + 0.045 * near, y, 0.045)); man.group.rotation.y = 0.8;
    const paw = inOut(v, 7.05, 0.45, 8.9, 0.4), greet = inOut(v, 7.1, 0.45, 8.9, 0.4);
    // the squeegee: the brush zigzags down, then the rubber comes down in one line
    let work = 0, soapy = false; const rest = L(0.715, y + 0.045, 0.075), head = rest.clone();
    BEATS.forEach((b, i) => {
      const s = between(v, b.soap, b.soap + 0.6), w = between(v, b.wipe, b.wipe + 0.7), top = rowY(ROWS[i]) + 0.11 + PH / 2;
      const k = inOut(v, b.soap - 0.25, 0.25, b.wipe + 0.75, 0.3);
      if (k > 0) {
        soapy = v < b.soap + 0.72; work = k;
        const to = v < b.soap + 0.6 ? L(PX + 0.06 * Math.sin(s * Math.PI * 3), top - PH * s, -0.028) : L(PX, top - PH * EASE.smooth(w), -0.032);
        const up = EASE.smooth(between(v, b.soap + 0.6, b.wipe));
        if (v >= b.soap + 0.6 && up < 1) to.lerp(L(PX, top - PH, -0.028), 1 - up);
        head.lerp(to, k);
      }
      const P0 = panes[i]; P0.foam.value = EASE.smooth(s); P0.wipe.value = EASE.smooth(w); P0.dirty.value = back;
      if (v >= 9.9) P0.foam.value = P0.wipe.value = 0;
    });
    man.face('smile', 1); man.blink(bump(v, 2.2, 0.18) + bump(v, 8.0, 0.18));
    man.look(lerp(0.15, 0.55, Math.max(work, greet)), lerp(0, (head.y - y * u) / u * 0.9 - 0.12, work), 0);
    const aim = head.clone().sub(man.group.position);
    man.arm('L', [d.armLength * 0.75 * u / u, d.neck * 0.8 + Math.max(-0.08, Math.min(0.2, aim.y / S / u - 0.6)) * u, 0.14 * u], 1);
    if (greet > 0) man.arm('R', local(L(PX - 0.08, rowY(3) + 0.13, -0.03)), greet);
    // the pole from his hand to the head of the tool
    const hand = world(man.handPos('L'));
    const { pole, blade, brush } = tool.userData;
    blade.visible = !soapy || work < 0.5; brush.visible = !blade.visible;
    blade.position.copy(head); brush.position.copy(head);
    const narrow = lerp(0.35, 1, work); blade.scale.set(narrow, 1, 1); brush.scale.set(narrow, 1, 1);
    D.copy(head).sub(hand); const len = D.length();
    pole.position.copy(hand).addScaledVector(D.normalize(), -0.025 * u); pole.scale.set(1, len / u + 0.025, 1); pole.quaternion.setFromUnitVectors(Y, D);
    // the offices
    const [meet, dance, cat] = offices, see = EASE.smooth(between(v, 1.8, 2.15));
    meet.userData.heads.forEach((h, i) => { h.rotation.y = lerp(0.5 - i * 0.5, -0.75, see * (1 - back)); h.rotation.x = -0.05 * see * (1 - back); });
    const q = Math.min(v, 4.55), m = dance.userData.man, on = 1 - back;
    m.rotation.z = Math.sin(q * 7) * 0.22 * on; m.rotation.y = Math.sin(q * 3.5) * 0.5 * on; m.position.set((-0.008 + Math.sin(q * 3.5) * 0.028 * on) * u, (0.028 + Math.abs(Math.sin(q * 7)) * 0.012 * on) * u, -0.045 * u);
    cat.userData.paw.rotation.z = lerp(0.95, 0, paw); cat.userData.paw.visible = paw > 0.02; cat.userData.paw.scale.setScalar(0.5 + 0.5 * paw);
    for (const c of cars) {
      const f = (c.at + c.dir * v / LOOP + 2) % 1, edge = Math.min(1, f * 10, (1 - f) * 10);
      c.m.position.copy(L(0.2 + f * 1.2, 0.004, c.dir > 0 ? 0.118 : 0.082)); c.m.scale.setScalar(Math.max(0.001, edge)); c.m.rotation.y = c.dir > 0 ? 0 : Math.PI;
    }
  } };
}
export const SCENES = { 'q-window-cleaner': make };
