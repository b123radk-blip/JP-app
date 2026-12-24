// 集まる "to gather" (w1333550): a night park, one lamp. Eight cats come from eight sides, one after another, and sit in a
// closed circle in the pool of light. Black walks in (0.2-1.8), ginger along the wall and down (0.6-3.0), grey from under
// the bench (1.4-3.0), calico, brown, two tabbies side by side, and a fat white one very slowly from behind the lamp post
// (1.2-4.8). Pause; the fat one nods (5.7), all nod (6.4). The circle is held until 8.0; a window lights, they stroll off
// and are gone by 9.8. Loop 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, beam } from './scene-kit.js';
import { park, cats } from './q-cat-meeting-parts.js';

const LOOP = 10, CX = 0.82, CY = 0.21, TILT = 0.5, RX = 0.47, RZ = 0.365;
const slot = (deg) => [Math.cos(deg * Math.PI / 180) * RX, 0, Math.sin(deg * Math.PI / 180) * RZ];
// per cat: coat, bib (muzzle, paws), size, girth, seat angle, way in [[x, y, z]..], start, arrival, way out
const CATS = [
  { coat: 0x23232c, bib: 0x34343f, s: 1.04, seat: 270, from: [[0.55, 0, -0.04], [0.24, 0, -0.04]], t: [0.15, 1.8], out: [[0.3, 0, -0.1], [0.58, 0, -0.14]] },
  { coat: 0xd9792b, bib: 0xf6d9ae, s: 1.0, seat: 225, from: [[-0.58, 0.3, -0.43], [-0.2, 0.3, -0.43]], jump: true, t: [0.5, 3.0], out: [[-0.3, 0, -0.34], [-0.58, 0, -0.35]] },
  { coat: 0x586176, bib: 0x9aa2b4, s: 0.95, seat: 180, from: [[-0.45, 0, -0.24], [-0.5, 0, -0.05]], t: [1.3, 3.1], out: [[-0.5, 0, -0.1], [-0.45, 0, -0.26]] },
  { coat: 0xe8e2d6, bib: 0xf6f2ea, s: 1.05, fat: 1.45, seat: 315, from: [[0.5, 0, -0.4], [0.5, 0, -0.24]], t: [1.0, 4.8], out: [[0.45, 0, -0.3], [0.52, 0, -0.41]] },
  { coat: 0xeee6da, bib: 0xfaf6f0, patch: [0xd9792b, 0x2b2a30], s: 0.92, seat: 135, from: [[-0.58, 0, 0.14]], t: [2.0, 3.5], out: [[-0.58, 0, 0.3]] },
  { coat: 0x8a5a3a, bib: 0xf0e8dc, s: 0.98, seat: 90, from: [[-0.4, 0, 0.4], [-0.16, 0, 0.38]], t: [2.4, 3.9], out: [[-0.1, 0, 0.4], [-0.45, 0, 0.4]] },
  { coat: 0xa58a62, bib: 0xe8dcc4, stripes: 0x4a3828, s: 0.93, seat: 45, from: [[0.58, 0, 0.4], [0.42, 0, 0.36]], t: [2.6, 4.2], out: [[0.4, 0, 0.4], [0.6, 0, 0.4]] },
  { coat: 0xb09468, bib: 0xe8dcc4, stripes: 0x4a3828, s: 0.86, seat: 0, from: [[0.6, 0, 0.24], [0.55, 0, 0.14]], t: [2.6, 4.2], out: [[0.56, 0, 0.18], [0.6, 0, 0.26]] },
];
const curves = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const land = new THREE.Group(); land.name = 'land'; land.position.copy(L(CX, CY, 0)); land.rotation.x = TILT; group.add(land);
  const P = park(u); land.add(P.group);
  const herd = cats(u, CATS); land.add(herd.group);
  const cone = beam(u, { len: 0.92, r0: 0.06, r1: 0.44, color: 0xffd998 }); cone.rotation.z = -Math.PI / 2; cone.position.set(0.05 * u, 0.93 * u, 0.02 * u); land.add(cone);
  const halo = glow(u, { color: 0xffd080, w: 0.36, h: 0.3 }); halo.position.set(0.06 * u, 0.92 * u, 0.08 * u); land.add(halo);
  const winGlow = glow(u, { color: 0xffb050, w: 0.26, h: 0.24 }); winGlow.position.set(-0.205 * u, 0.45 * u, -0.49 * u); land.add(winGlow);
  const ways = CATS.map((c) => {
    const s = slot(c.seat), out = curves([s, ...c.out]);
    const last = c.from[c.from.length - 1];
    return { s, out, face: Math.atan2(-s[0], -s[2]), inn: c.jump ? curves([[last[0] + 0.02, 0, -0.33], s]) : curves([...c.from, s]), wall: c.jump ? curves([...c.from]) : null, last };
  });
  const pos = new THREE.Vector3(), tan = new THREE.Vector3();
  const state = CATS.map(() => ({}));
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    CATS.forEach((c, i) => {
      const w = ways[i], st = state[i], [a, b] = c.t, len = c.s * (c.fat ? 1.05 : 1);
      const leave = 8.15 + ((i * 3) % 8) * 0.06, gone = EASE.smooth(between(v, leave, 9.75));
      let k = between(v, a, b), sit = EASE.smooth(between(v, b - 0.05, b + 0.45)), air = 0, walking = v > a && v < b ? 1 : 0;
      let heading;
      if (c.jump) {
        const tw = a + (b - a) * 0.56, tj = tw + 0.45;
        if (v < tw) { const q = between(v, a, tw); w.wall.getPointAt(q, pos); w.wall.getTangentAt(q, tan); }
        else if (v < tj) { const q = between(v, tw, tj), from = w.last, to = w.inn.points[0]; pos.set(lerp(from[0], to.x, q), lerp(0.3, 0, q * q) + 0.11 * Math.sin(Math.PI * q), lerp(from[2], to.z, q)); tan.set(0.25, 0, 1); air = Math.sin(Math.PI * q); walking = 0; }
        else { const q = between(v, tj, b); w.inn.getPointAt(q, pos); w.inn.getTangentAt(q, tan); }
        heading = Math.atan2(tan.x, tan.z);
        if (v >= tw && v < tj + 0.3) heading = turn(Math.atan2(1, 0), Math.atan2(0.25, 1), EASE.smooth(between(v, tw - 0.15, tw + 0.15)));
      } else { w.inn.getPointAt(k, pos); w.inn.getTangentAt(Math.min(0.999, k), tan); heading = Math.atan2(tan.x, tan.z); }
      heading = turn(heading, w.face, EASE.smooth(between(v, b - 0.35, b + 0.25)));
      let fade = EASE.smooth(between(v, a, a + 0.45));
      if (v > leave) {
        sit = 1 - EASE.smooth(between(v, leave, leave + 0.35));
        const q = EASE.in(between(v, leave + 0.15, 9.8)); w.out.getPointAt(q, pos); w.out.getTangentAt(Math.min(0.999, q), tan);
        heading = turn(w.face, Math.atan2(tan.x, tan.z), EASE.smooth(between(v, leave, leave + 0.45))); walking = between(v, leave + 0.1, leave + 0.3);
        fade *= 1 - between(v, 9.4, 9.85);
      }
      const front = w.s[2] > 0.05, side = w.s[0] < 0 ? 1 : -1;
      const yaw = (front ? (w.s[0] > 0.02 ? -1 : 1) * 0.75 : side * (Math.abs(w.s[0]) > 0.3 ? 0.62 : 0.05)) * sit * (1 - gone);
      const nod = i === 3 ? bump(v, 5.6, 0.7) + bump(v, 6.45, 0.7) * 0.7 : bump(v, 6.45, 0.7);
      const step = (v - a) * (c.fat ? 1.3 : 2.4) + i * 0.3;
      Object.assign(st, { x: pos.x, y: pos.y, z: pos.z, heading, sit, walking, air, phase: step, fade, yaw, nod, len, t: t + i, blink: Math.max(bump(v, 5.0 + i * 0.13, 0.22), bump(v, 7.4 + (i % 3) * 0.1, 0.22)) });
    });
    herd.set(state);
    cone.set(0.55, v / LOOP); halo.set(0.8, 0);
    const lit = inOut(v, 7.9, 0.4, 9.4, 0.55); P.window(lit); winGlow.set(lit * 0.7, 0);
  } };
}
export const SCENES = { 'q-cat-meeting': make };
