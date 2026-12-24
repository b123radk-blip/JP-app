// 集める to collect (w1333560): a velvet collector's box on the sand holds one shell; a girl's hand brings ten more,
// each a different kind. LOOP 10 s: 0.3-1.5 the first from the wet sand, turned and blown clean, laid in; 2.3 and 3.0
// the next two; 2.9-5.7 a hermit crab in a golden shell walks by, the hand stops above it, points politely to the box,
// the crab walks on; 4.6-7.6 seven more, faster and faster; 7.6-9.5 held: eleven in rows, the hand by the last one;
// 9.5-10 the box empties softly back to one.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { glow } from './scene-kit.js';
import { shells, box, beach, crab, slot } from './q-shell-tray-parts.js';
const LOOP = 10, PICK = [1.2, 0.035, 0.28];
const sm = (k) => EASE.smooth(Math.max(0, Math.min(1, k)));
const V = (a) => new THREE.Vector3(...a);
// which compartment each shell goes to (shell 0 is there from the start; compartment 11 stays empty)
const SLOT = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const plane = new THREE.Group(); plane.position.copy(L(-0.16, 0.56, 0)); plane.rotation.x = 1.0; plane.scale.setScalar(1.18); group.add(plane);
  const U = (p) => V(p).multiplyScalar(u);
  const sand = beach(u), bx = box(u), S = shells(u), C = crab(u);
  plane.add(sand.mesh, bx, C.g, ...S);
  // the hand brings shells 1..10
  const times = [[0.3, 1.5], [1.8, 2.3], [2.55, 3.0], [4.6, 4.95], [5.15, 5.45], [5.65, 5.93], [6.11, 6.37], [6.54, 6.77], [6.94, 7.16], [7.33, 7.6]];
  const sleeve = { side: 'R', size: 0.3, skin: 'light', sleeve: 0xffffff, cuff: 0x2f6fc0, arm: 0.5 };
  const R = realHand(u, sleeve), Lh = realHand(u, { ...sleeve, side: 'L', arm: 0.36 }); plane.add(R.group, Lh.group);
  for (const h of [R, Lh]) {                                     // blue and white stripes, and a thread bracelet
    h.group.traverse((o) => {
      if (!o.name.startsWith('sleeve') || o.material.color.getHex() !== 0xffffff) return;
      const c = o.geometry.attributes.color, stripe = new THREE.Color(0x2f6fc0);
      for (let i = 0; i < c.count; i++) if (Math.floor(Math.floor(i / 41) / 2) % 2) c.setXYZ(i, stripe.r, stripe.g, stripe.b);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.016, 8, 36).rotateX(Math.PI / 2).scale(1, 1, 0.82), new THREE.MeshStandardMaterial({ color: 0xe8394a, emissive: 0x4a0a12, roughness: 0.7 }));
      band.name = 'bracelet'; band.position.y = -0.02; o.parent.add(band);
    });
  }
  const gleam = glow(u, { color: 0xfff4c8, w: 0.2 }); gleam.rotation.x = -Math.PI / 2; plane.add(gleam);
  const grains = many([[new THREE.SphereGeometry(0.006 * u, 6, 4), 0xd9b98a]], 30, 0.6); grains.userData.flies = true; plane.add(grains);

  const at = (i) => { const [x, z] = slot(SLOT[i]); return [x, 0.018, z]; };
  // the pinch point's way: [second, x, y, z]
  const keys = [[0, 1.17, 0.14, 0.34]];
  times.forEach(([a, b], n) => {
    const i = n + 1, to = at(i), up = [to[0], to[1] + 0.04, to[2]];
    keys.push([a, PICK[0], PICK[1], PICK[2]]);
    if (n === 0) keys.push([0.65, 1.1, 0.24, 0.12], [1.2, 1.1, 0.24, 0.12]);
    else keys.push([(a + b) / 2, (PICK[0] + to[0]) / 2, 0.2, (PICK[2] + to[2]) / 2]);
    keys.push([b, ...up]);
    if (n === 2) keys.push([3.5, 1.13, 0.27, -0.03], [3.85, 1.13, 0.27, -0.03], [4.1, 1.04, 0.22, -0.03], [4.3, 1.04, 0.22, -0.03]);
  });
  keys.push([9.4, at(10)[0] + 0.11, 0.1, at(10)[2] + 0.085], [LOOP, 1.17, 0.14, 0.34]);
  const M = new THREE.Vector3(), N = new THREE.Vector3();
  const where = (v) => {
    let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], k = sm((v - a[0]) / (b[0] - a[0]));
    return M.set(a[1], a[2], a[3]).lerp(N.set(b[1], b[2], b[3]), k).clone();
  };

  return { group, step(time) {
    const A = acts(ctx, time, LOOP), v = A.u < 0 ? 0 : A.v;
    sand.uni.uF.value = 0.04 * Math.sin((v / LOOP) * Math.PI * 4);
    // the right hand
    const p = where(v), point = inOut(v, 3.15, 0.3, 4.35, 0.2), aim = sm(between(v, 3.8, 4.1));
    R.pose(R.pinch(0.035 * u), 'point', point);
    const turn = inOut(v, 0.55, 0.3, 1.2, 0.25) * Math.sin((v - 0.55) * 8) * 0.6;
    const fingers = [lerp(-0.5, lerp(-0.6, -0.75, aim), point), lerp(-0.45, -0.3, point), lerp(-0.72, -0.6, point) + 0.2 * turn];
    R.place({ at: U([p.x, p.y, p.z]), by: point > 0.5 ? 'index' : 'pinch', fingers, palm: [-0.15 + 0.5 * turn, -1, 0.1], elbow: U([p.x + 0.26 + 0.14 * point + 0.16 * inOut(v, 0.45, 0.25, 1.0, 0.3), p.y + 0.24, p.z + 0.52 - 0.1 * point]) });
    // the left hand steadies the box
    Lh.pose('relaxed');
    const tap = bump(v, 7.9, 0.5);
    Lh.place({ at: U([0.34, 0.085 + 0.008 * tap, 0.30]), by: 'index', fingers: [0.35, -0.25, -0.9], palm: [0.15, -1, 0], elbow: U([0.19, 0.17, 0.8]) });
    const pinch = R.point('pinch').divideScalar(u);
    // the shells
    const back = between(v, 9.5, 9.95), again = between(v, 0, 0.3);
    let last = -1, when = 0;
    S.forEach((s, i) => {
      s.rotation.set(0, 0, 0); const size = i ? 1.32 : 1.65;
      s.scale.setScalar(size); s.visible = true;
      const to = at(i);
      if (i === 0) { s.position.copy(U(to)); return; }
      const [a, b] = times[i - 1];
      let pos = to, k = 1;
      if (v < a) {                                               // lying on the wet sand, waiting its turn
        const show = i === 1 ? again : between(v, times[i - 2][0] + 0.08, times[i - 2][0] + 0.22);
        pos = PICK; k = show;
      } else if (v < b) {
        const held = sm(between(v, a, a + 0.16));
        pos = [pinch.x - 0.028 * held, lerp(PICK[1], pinch.y - 0.012, held), pinch.z - 0.03 * held];
        const q = between(v, b - 0.14, b); pos = pos.map((c, j) => lerp(c, to[j], sm(q)));
        const show = inOut(v, 0.55, 0.3, 1.2, 0.25);
        if (i === 1) s.rotation.set(0.45 * show, Math.sin((v - 0.65) * 7) * 0.7 * show, 0);
      } else {
        if (b > when) { when = b; last = i; }
        k = 1 - back;
        s.scale.setScalar(size * (1 + 0.1 * bump(v, b, 0.25)));
      }
      s.position.copy(U(pos)); s.scale.multiplyScalar(Math.max(1e-3, k)); s.visible = k > 0.01;
    });
    if (last >= 0) { const [x, , z] = at(last); gleam.position.set((x - 0.02) * u, 0.085 * u, (z - 0.02) * u); gleam.set(bump(v, when, 0.5) * 0.9); } else gleam.set(0);
    // sand blown off the first one
    const blow = between(v, 0.95, 1.45);
    for (let i = 0; i < 30; i++) {
      const on = blow > 0 && blow < 1, k = EASE.out(blow), a = rand(i, 1), r = rand(i, 2);
      const from = [1.08, 0.22, 0.1];
      grains.set(i, (from[0] - k * (0.1 + 0.25 * a) + 0.05 * (r - 0.5)) * u, (from[1] + 0.08 * Math.sin(k * 3) * r - 0.1 * k * k) * u, (from[2] - k * 0.22 * (r - 0.3)) * u, on ? 1.3 * (1 - blow) + 0.2 : 0);
    }
    grains.commit();
    // the crab: in from the right, stops under the hand, looks out, walks on
    const come = sm(between(v, 2.9, 3.6)), go = sm(between(v, 4.35, 5.7));
    const cx = lerp(1.44, 1.23, come) + 0.2 * go, cz = lerp(0.02, 0.10, come) - 0.36 * go;
    const moving = bump(v, 2.9, 0.7) + bump(v, 4.35, 1.35);
    C.g.position.set(cx * u, (0.008 + 0.01 * Math.abs(Math.sin(v * 16)) * moving) * u, cz * u);
    C.g.rotation.set(0, lerp(0, -0.55, inOut(v, 3.6, 0.3, 4.3, 0.3)) - 1.9 * go, 0.06 * Math.sin(v * 16) * moving);
    const peep = inOut(v, 3.65, 0.3, 4.4, 0.2);
    C.body.position.set(-0.014 * peep * u, 0.01 * peep * u, 0);
    C.g.scale.setScalar(1.05 * Math.max(1e-3, Math.min(between(v, 2.9, 3.15), 1 - between(v, 5.4, 5.7))));
    C.g.visible = v > 2.9 && v < 5.7;
  } };
}
export const SCENES = { 'q-shell-tray': make };
