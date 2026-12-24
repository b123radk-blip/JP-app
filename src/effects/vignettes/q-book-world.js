// 文学 literature (w1505190): in an old library corner a woman on a stool reads one enormous book, and worlds of cut white paper
// rise out of its pages. She turns a page (1.0): a sailing ship on folding waves with a whale beneath; again (3.0): a knight on
// horseback and a turning windmill; again (5.0): a snowy town, a bridge, two lovers under an umbrella by a lantern. Then the
// white ship sails up out of the book (6.2), round her head and in among the shelves, where the books begin to glow, and all
// three worlds stand together above the pages (held 8.7..10 and 0..1.0).
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { glow } from './scene-kit.js';
import { library, furniture, greatBook, sea, ship, knight, town } from './q-book-world-parts.js';
const LOOP = 10, BX = 0.96, BY = 0.34, HX = 0.4, YAW = 0.6;
const ease = (v, a, b) => { const x = between(v, a, b); return x * x * (3 - 2 * x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const TURNS = [1.0, 3.0, 5.0, 7.8];                               // each page turn takes 0.9 s

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const put = (o, x, y, z) => { o.position.copy(L(x, y, z)); group.add(o); return o; };
  const lib = library(u); put(lib, 0, 0, -0.36); put(furniture(u, BX, BY), 0, 0, 0);
  const book = greatBook(u); put(book.group, BX, BY, 0.04); book.group.rotation.x = 0.56; book.group.scale.set(1.08, 1.08, 1.12);
  const worlds = [sea(u), knight(u), town(u)];
  for (const w of worlds) group.add(w);
  const sails = worlds[1].getObjectByName('mill-sails');
  const flyer = ship(u); group.add(flyer);
  const woman = toy(u, { age: 'adult', hair: 'long', hairColor: 'brown', outfit: 'dress', top: 0x1f6444, bottom: 0x1f6444, shoes: 0x3a2018, trim: 0xd8c48a });
  put(woman.group, HX, 0.012, -0.01); woman.group.rotation.y = YAW;
  const halo = glow(u, { color: 0xffc070, w: 0.95, h: 0.8 }); put(halo, BX, 0.62, -0.14);
  const face = glow(u, { color: 0xffb860, w: 0.42, h: 0.42 }); put(face, 0.52, 0.66, -0.1);
  const snow = many([[G.sphere(0.006 * u), 0xffffff]], 40, 0.9); snow.userData.flies = true; snow.name = 'snow'; group.add(snow);
  const motes = many([[G.sphere(0.0045 * u), 0xffd890]], 26, 1); motes.userData.flies = true; motes.name = 'motes'; group.add(motes);

  // a world stands on the pages: k 0 folded flat .. 1 upright
  const stand = (o, k, x, y, z, s) => {
    o.visible = k > 0.02; o.position.copy(L(x, y, z));
    o.rotation.x = -1.5 * (1 - k); o.scale.set(s * (0.7 + 0.3 * k), s * Math.max(0.02, k), s);
  };
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // ---- the page: it goes over from her side to the far side ----
    let turning = -1; for (const at of TURNS) if (v >= at && v < at + 0.9) turning = ease(v, at, at + 0.9);
    book.page.visible = turning >= 0;
    const angle = Math.PI * (1 - Math.max(0, turning));
    book.page.rotation.z = angle; book.page.position.y = 0.008 * u * Math.sin(angle);

    // ---- the worlds: each alone and big, at last all three together ----
    const up = (a) => ease(v, a + 0.3, a + 0.85), down = (a) => ease(v, a, a + 0.45);
    const all = (v < 5 ? 1 - down(TURNS[0]) : up(TURNS[3]));       // the three together
    const alone = [up(TURNS[0]) - down(TURNS[1]), up(TURNS[1]) - down(TURNS[2]), up(TURNS[2]) - down(TURNS[3])];
    const T = [[-0.2, 0.0, 0.1, 0.62], [0.215, 0.005, 0.08, 0.6], [0.0, 0.235, -0.07, 0.86]];
    worlds.forEach((w, i) => {
      const together = v < 5 ? v < TURNS[0] + 0.5 : v > TURNS[3] + 0.3;
      const [x, y, z, s] = together ? T[i] : [0.01, 0.04, -0.01, 1.2];
      stand(w, together ? all : alone[i], BX + x, BY + 0.02 + y, z, s);
    });
    sails.rotation.z = (v / LOOP) * Math.PI * 4;
    for (let i = 0; i < 40; i++) {
      const f = (v / LOOP * (3 + (i % 3)) + rand(i, 1)) % 1, on = alone[2] * Math.min(1, 5 * f, 5 * (1 - f));
      const p = L(BX - 0.31 + 0.62 * rand(i, 2) + 0.025 * Math.sin(f * 9 + i), BY + lerp(0.6, 0.04, f), 0.04 + 0.1 * (rand(i, 3) - 0.3));
      snow.set(i, p.x, p.y, p.z, Math.max(1e-3, on));
    }
    snow.commit();

    // ---- the white ship sails out: up, behind her head, along the shelves and home ----
    const P = [[BX, 0.42, 0.02], [0.8, 0.84, 0.06], [0.52, 1.02, -0.08], [0.27, 0.86, -0.2], [0.55, 1.0, -0.26], [1.0, 0.91, -0.18], [1.24, 0.75, -0.12], [BX + 0.05, 0.45, 0.02]];
    const curve = new THREE.CatmullRomCurve3(P.map((p) => V(...p)));
    const f = between(v, 6.2, 8.6), at = curve.getPoint(f * f * (3 - 2 * f) * 0.5 + f * 0.5);
    flyer.visible = f > 0 && f < 1;
    flyer.position.copy(L(at.x, at.y - 0.14, at.z));
    flyer.scale.setScalar(Math.max(1e-3, 0.72 * Math.min(1, f * 7, (1 - f) * 5)));
    flyer.rotation.set(0, 0.35 * Math.sin(f * 9), 0.16 * Math.sin(f * 14));
    const shelves = inOut(v, 6.8, 1.0, 9.0, 1.0);
    lib.userData.glow(shelves * (0.85 + 0.15 * Math.sin(v * 5)));

    // ---- light and dust ----
    halo.set(0.42 + 0.08 * Math.sin((v / LOOP) * Math.PI * 8), 0); face.set(0.18 + 0.1 * Math.max(all, ...alone), 0);
    for (let i = 0; i < 26; i++) {
      const q = (v / LOOP * (1 + (i % 2)) + rand(i, 7)) % 1;
      const p = L(BX - 0.33 + 0.66 * rand(i, 8) + 0.03 * Math.sin(q * 11 + i), BY + 0.04 + 0.6 * q, -0.05 + 0.15 * rand(i, 9));
      motes.set(i, p.x, p.y, p.z, Math.max(1e-3, Math.sin(q * Math.PI)));
    }
    motes.commit();

    // ---- the reader ----
    woman.reset(); woman.idle(t, LOOP); woman.sit(1, 0.21 * u);
    const wonder = inOut(v, 6.4, 0.5, 8.4, 0.7);
    let reach = 0, k = 0; for (const a of TURNS) { const r = inOut(v, a - 0.35, 0.35, a + 0.3, 0.35); if (r > reach) { reach = r; k = ease(v, a, a + 0.3); } }
    // her near hand takes the page's edge and sends it over
    const th = Math.PI * (1 - 0.22 * k), edge = V(BX + Math.cos(th) * 0.33, BY + 0.07 + Math.sin(th) * 0.3, 0.12);
    const hand = edge.multiplyScalar(u).sub(V(HX * u, 0.012 * u, -0.01 * u)).applyAxisAngle(V(0, 1, 0), -YAW);
    woman.arm('L', [0.03 * u, 0.34 * u, 0.19 * u], 1);
    if (reach > 0) woman.arm('L', V(0.03 * u, 0.34 * u, 0.19 * u).lerp(hand, reach), 1);
    woman.arm('R', [-0.06 * u, 0.31 * u, 0.16 * u], 1);
    // she follows the ship with her eyes, smiling
    const gx = wonder > 0 ? lerp(0.25, Math.max(-0.5, Math.min(0.55, (at.x - 0.55) * 1.4)) - 0.2, wonder) : 0.25;
    woman.look(gx, lerp(-0.14, 0.2, wonder), 0.05);
    woman.face('smile', 1); woman.blink(Math.max(bump(v, 1.9, 0.18), bump(v, 3.9, 0.18), bump(v, 9.3, 0.18)));
  } };
}
export const SCENES = { 'q-book-world': make };
