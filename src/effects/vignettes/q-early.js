// 早い early (w1404975): in class long before the bell. A classroom clock with one big red hand and the school bell fixed
// at 3; the orange wedge between them is the time still to go. A girl comes in while the wedge is wide, sits down at her
// desk and reads, quite content, beside two empty desks. The other two walk in only when the hand is
// nearly at the bell and are in their seats just as it rings (on time, not late); she has been there all along, and the
// last thing seen is both of them looking at her as she gives a little wave. Loop 10 s.
// 0.2-0.9 door opens, 0.5-2.3 she walks to her desk and sits, 2.6 book up, 3.0-3.9 she looks at the clock, 3.9-7.4 the
// hand sweeps to the bell, 5.3 door, 5.7-7.0 the others walk in, 7.0-7.4 they sit, 7.4 it rings, 7.9-9.3 her wave,
// 9.4-10 the room empties and the hand goes back.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, timeline, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy } from './toy-people.js';
import { clock, door, desk, book, TOP, SEAT, AHEAD } from './q-early-parts.js';

const LOOP = 10, DOORAT = [0.68, -0.2], CLOCK = [0.67, 0.99, -0.17];
const DESKS = [0.25, 0.68, 1.11];
const HOURS = 5;                                            // the red hand sweeps 10 -> 3 (in clock-face hours)

// who: look, desk, [leaves the door, stands at the chair], the way there [x, z] (the last point is the chair)
const PUPILS = [
  { look: { hair: 'bob', hairColor: 'black', top: 0xffc21e, bottom: 0xd8343a, skirt: true }, desk: 0, walk: [0.55, 2.0],
    way: [[0.68, -0.33], [0.62, -0.13], [0.28, -0.12], [0.25, 0]] },
  { look: { hair: 'short', hairColor: 'brown', top: 0x2f7fd8, shorts: true }, desk: 2, walk: [5.45, 6.95],
    way: [[0.7, -0.33], [0.77, -0.13], [1.1, -0.12], [1.11, 0]] },
  { look: { hair: 'ponytail', hairColor: 'brown', top: 0x3fae62, bottom: 0x3c4a78 }, desk: 1, walk: [5.85, 6.9],
    way: [[0.68, -0.34], [0.68, -0.2], [0.68, -0.1], [0.68, 0]] },
];

function early(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const at = (o, p) => { o.position.copy(L(...p)); group.add(o); return o; };
  const clk = clock(u); at(clk.group, CLOCK);
  const way = door(u); at(way.group, [DOORAT[0], 0, DOORAT[1]]);
  for (const x of DESKS) at(desk(u), [x, 0, 0.02]);
  const pupils = PUPILS.map((p) => {
    const t = toy(u, { age: 'child', ...p.look, bag: p.desk ? true : 0x2f7fd8 });
    const lens = p.way.slice(1).map((b, i) => Math.hypot(b[0] - p.way[i][0], b[1] - p.way[i][1]));
    group.add(t.group);
    return { ...p, t, lens, total: lens.reduce((a, b) => a + b, 0) };
  });
  const her = pupils[0], tale = book(u); group.add(tale);

  // a place k (0..1) of the way along a pupil's path: [x, z, heading]
  function along(p, k) {
    let d = k * p.total, i = 0;
    while (i < p.lens.length - 1 && d > p.lens[i]) d -= p.lens[i++];
    const a = p.way[i], b = p.way[i + 1], f = Math.min(1, d / p.lens[i]);
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  }
  // which way they face there: along the chord from a little behind to a little ahead, so corners are turned smoothly
  function heading(p, k) {
    const a = along(p, Math.max(0, Math.min(0.75, k - 0.15))), b = along(p, Math.min(1, Math.max(0.25, k + 0.15)));
    return Math.atan2(b[0] - a[0], b[1] - a[1]);
  }

  // walk in from the door, turn to the front, sit down; returns how far sat down 0..1
  function arrive(p, v, gone) {
    const { t, walk: [a, b] } = p, raw = between(v, a, b), k = lerp(raw, EASE.smooth(raw), 0.5);
    const [x, z] = along(p, k), head = heading(p, k), sat = EASE.smooth(between(v, b + 0.05, b + 0.55));
    const size = v < a ? 0 : 1 - gone;
    t.reset(); t.idle(v + p.desk, LOOP);
    t.group.visible = size > 0.02;
    t.group.scale.setScalar(Math.max(0.001, size));
    t.group.position.copy(L(x, 0.05 * gone, z + 0.02));
    t.group.rotation.y = head * (1 - between(v, b - 0.3, b + 0.1));
    t.legs(k * p.total / 0.2, Math.min(1, 6 * raw, 6 * (1 - raw)));
    t.sit(sat, SEAT * u);
    return sat;
  }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { open: [0.2, 0.5], shut: [1.3, 0.5], open2: [5.0, 0.5], shut2: [6.75, 0.5], run: [3.9, 3.5], back: [9.4, 0.55], out: [9.45, 0.25], book: [2.55, 0.5] });
    way.panel.rotation.y = -1.7 * (T.open - T.shut + T.open2 - T.shut2);

    // the clock: the red hand goes from 10 to the bell at 3, the hour hand creeps, the wedge closes up
    const gone = T.run - T.back;
    clk.minute.rotation.z = clk.angle(10) - gone * (HOURS / 12) * Math.PI * 2;
    clk.hour.rotation.z = clk.angle(8) - gone * 0.3;
    clk.wedge.left(1 - gone);
    const ring = inOut(v, 7.4, 0.4, 8.5, 0.4);
    clk.bell.rotation.z = 0.6 * ring * Math.sin((v - 7.4) * Math.PI * 2 * 3);
    clk.mark.scale.setScalar(1 + 0.16 * ring + 0.1 * (bump(v, 2.9, 0.45) + bump(v, 3.35, 0.45)));

    // her: in early, book up, a look at the clock, reading while the time goes by, a small wave to the others
    const sat = arrive(her, v, T.out), g = her.t;
    const reads = T.book * (1 - between(v, 9.3, 9.45));
    const check = inOut(v, 3.0, 0.4, 3.85, 0.45), greet = inOut(v, 7.8, 0.4, 9.1, 0.3), wave = inOut(v, 7.95, 0.35, 8.95, 0.35);
    const bx = DESKS[0], lift = 0.012 * reads;
    tale.position.copy(L(bx, TOP + lift, AHEAD + 0.01));
    tale.rotation.x = -(Math.PI / 2) * (1 - T.book);
    tale.visible = sat > 0.9 && v < 9.45;
    for (const [side, s] of [['L', 1], ['R', -1]]) g.arm(side, [s * 0.09 * u, (TOP + 0.05) * u, (AHEAD - 0.03) * u], sat * (1 - (s > 0 ? wave : 0)));
    if (wave > 0) g.arm('L', [(0.21 + 0.028 * Math.sin((v - 7.95) * Math.PI * 4)) * u, 0.43 * u, 0.1 * u], wave);
    g.face('smile', 1);
    g.blink(Math.max(bump(v, 2.75, 0.2), bump(v, 4.7, 0.22), bump(v, 5.9, 0.2)));
    const reading = reads * (1 - check) * (1 - greet);
    g.look(0.62 * check + 0.6 * greet + 0.04 * Math.sin(v * 3.3) * reading, -0.24 * reading + 0.34 * check, 0.08 * greet);
    g.flush();

    // the other two come when the bell rings
    for (const p of pupils.slice(1)) {
      const s = arrive(p, v, T.out), q = p.t;
      for (const [side, k] of [['L', 1], ['R', -1]]) q.arm(side, [k * 0.09 * u, (TOP + 0.045) * u, (AHEAD - 0.05) * u], s);
      q.face('smile', 1);
      q.blink(bump(v, 8.5 + 0.2 * p.desk, 0.2));
      const turn = inOut(v, 7.75, 0.4, 9.1, 0.3);
      q.look(p.desk === 2 ? -0.5 * turn : -0.35 * turn, 0.05 * turn);
      q.flush();
    }
  } };
}
export const SCENES = { 'q-early': early };
