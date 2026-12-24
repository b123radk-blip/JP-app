// うまい skillful (w1310460): at a low table by a paper window young hands (left) fold a red square wrong and end with a crumpled lump with one
// ear, twice. Old hands (right) fold a blue square without a wasted move into a crane (0..2.9), pull its tail so it beats its wings (3..3.9),
// fold a green frog that jumps over the lump (4.2..6), take the first lump and make a rose of it (6.2..7.6). Hold to 9.55: crane, rose, frog in a
// row before the old hands, the crumpled attempt beside them. Fade, 10 s.
import * as THREE from 'three';
import { acts, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { mat, solid, rbox, fader, shadow } from './scene-kit.js';
import { sheet, crane, frog, rose, paperWindow } from './q-origami-grandma-parts.js';

const LOOP = 10, D = 0.15, TILT = 0.52;
const ease = (v, a, b) => EASE.smooth(between(v, a, b));
// keys [t, [x, y, z]] -> where at second v
function track(keys, v) {
  let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
  const [ta, a] = keys[i], [tb, b] = keys[i + 1], k = ease(v, ta, tb);
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const bench = new THREE.Group(); bench.name = 'bench'; bench.position.copy(L(0, 0.23, 0)); bench.rotation.x = TILT; group.add(bench);
  const P = (p) => new THREE.Vector3(p[0] * u, p[1] * u, p[2] * u);
  bench.add(solid(u, mat.wood(u, 0xc9a06a), 'table-top', rbox(1.22, 0.04, 0.56, 0.012).translate(0.77, -0.022, 0)));
  const stand = solid(u, mat.wood(u, 0xa87c4c, { along: 'y' }), 'table-legs', rbox(0.06, 0.2, 0.06, 0.012).translate(0.24, 0.085, 0.16), rbox(0.06, 0.2, 0.06, 0.012).translate(1.3, 0.085, 0.16)); stand.position.copy(L(0, 0, 0)); group.add(stand);
  const floor = solid(u, mat.cloth(u, 0x8f9a5c), 'floor', rbox(1.22, 0.02, 0.7, 0.006).translate(0.79, -0.028, -0.05)); floor.position.copy(L(0, 0, 0)); group.add(floor);
  const win = paperWindow(u); win.position.copy(L(0.86, 0.12, -0.42)); group.add(win);

  // paper: red (twice) with a wrong, slanting fold; blue and green: clean diagonals
  const wrong = [{ p: [0.02, -0.03], n: [-0.45, -1] }, { p: [-0.03, 0], n: [-1, 0.5] }];
  const clean = [{ p: [0, 0], n: [0, -1] }, { p: [0, 0], n: [-1, 0] }, { p: [0, D * 0.45], n: [0, -1] }];
  const red1 = sheet(u, 0xd5362c, D, wrong), red2 = sheet(u, 0xd5362c, D, wrong), blue = sheet(u, 0x2668c4, D * 1.12, clean), green = sheet(u, 0x3f9e48, D, clean);
  for (const s of [red1, red2, blue, green]) bench.add(s.mesh);
  const bird = crane(u, 0x2a72d0), hop = frog(u, 0x46a84a), flower = rose(u, 0xd8332c); bench.add(bird.group, hop, flower);
  const shade = [0, 1, 2, 3].map((i) => { const s = shadow(u, { w: [0.25, 0.2, 0.2, 0.16][i], d: 0.12 }); bench.add(s); return s; });
  const fade = [red1.mesh, red2.mesh, blue.mesh, green.mesh, bird.group, hop, flower].map(fader);

  const young = { sleeve: 0xe0a32c, skin: 'light' }, old = { sleeve: 0x8d8a92, cuff: 0x75727a, skin: 0xd6ab92 };
  const hand = (side, o, thin) => { const h = realHand(u, { side, size: 0.235, arm: 0.3, ...o }); h.group.children[0] && (h.group.children[0].scale.x *= thin); bench.add(h.group); return h; };
  const yl = hand('R', young, 1.04), yr = hand('L', young, 1.04), ol = hand('R', old, 0.88), or = hand('L', old, 0.88);
  // (side 'R' is used for the hand on the left of the picture: it reaches towards the viewer)
  const put = (h, at, sx, gap = 0.006, lean = 1) => {
    const f = new THREE.Vector3(-sx * 0.42, -0.42, 0.8).normalize(), p = P(at);
    h.pose(h.pinch(gap * u));
    h.place({ at: p, by: 'pinch', fingers: f, palm: [-sx * 0.25, -1, -0.45] });
    const w = h.point('wrist'); h.place({ at: p, by: 'pinch', fingers: f, palm: [-sx * 0.25, -1, -0.45], elbow: w.add(P([sx * 0.15 * lean, 0.11, -0.33])) });
  };
  bird.tail.multiplyScalar(1.2);
  const at = (v3) => [v3.x / u, v3.y / u, v3.z / u], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const follow = (keys, spans, v) => { let p = track(keys, v); for (const [t0, t1, f] of spans) { const k = Math.min(ease(v, t0 - 0.22, t0), 1 - ease(v, t1, t1 + 0.22)); if (k > 0) { const q = f(Math.min(t1, Math.max(t0, v))); p = [lerp(p[0], q[0], k), lerp(p[1], q[1], k), lerp(p[2], q[2], k)]; } } return p; };

  const YS = [0.4, 0.004, -0.01], OS = [1.02, 0.004, -0.03], LUMP = [0.68, 0.004, 0.15], LUMP2 = [0.34, 0.004, 0.17], CR = [1.14, 0.008, 0.14], FR = [0.55, 0.004, 0.19], RO = [0.82, 0.004, 0.18];
  // folds as functions of time
  const r1a = (v) => [ease(v, 0.35, 0.85) - ease(v, 1.05, 1.4), ease(v, 1.4, 1.75) * 0.8];
  const r2a = (v) => [ease(v, 3.1, 3.7) - ease(v, 3.9, 4.3), ease(v, 4.5, 5.1) * 0.85];
  const ba = (v) => [ease(v, 0.25, 0.75) - ease(v, 1.25, 1.55), ease(v, 1.6, 1.95), ease(v, 2.0, 2.3)];
  const ga = (v) => [ease(v, 4.25, 4.6), ease(v, 4.65, 4.95), 0];
  const corner = (s, q, fold, home) => (v) => add(at(s.point(q, fold(v))), home);
  const craneAt = (v) => track([[0, OS], [3.95, OS], [4.45, CR], [LOOP, CR]], v).map((x, i) => (i === 1 ? x + 0.07 * bump(v, 3.95, 0.5) : x));
  const roseAt = (v) => track([[0, OS], [7.0, [OS[0], 0.05, OS[2] + 0.02]], [7.15, [OS[0], 0.05, OS[2] + 0.02]], [7.6, RO], [LOOP, RO]], v);
  const lumpAt = (v) => track([[0, YS], [2.2, YS], [2.65, LUMP], [6.15, LUMP], [6.55, [OS[0], 0.01, OS[2]]], [LOOP, [OS[0], 0.01, OS[2]]]], v).map((x, i) => (i === 1 ? x + 0.09 * bump(v, 6.15, 0.4) : x));
  const tailAt = (v) => { const c = craneAt(v), t = at(bird.tail), a = bird.group.rotation.y, pull = 0.035 * Math.max(0, Math.sin((v - 3.05) * 10)) * between(v, 3.05, 3.15) * (1 - between(v, 3.8, 3.95)); return [c[0] + t[0] * Math.cos(a) - pull, c[1] + t[1] - pull * 0.4, c[2] - t[0] * Math.sin(a)]; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, out = 1 - ease(v, 9.55, 9.88), back = ease(v, 9.9, 10);
    const reset = v > 9.89, w = reset ? 0 : v;                                  // after the fade: the next loop's fresh squares fade in
    // red paper, first attempt -> lump with one ear
    const r1 = sheet1(w);
    red1.set(r1.a, r1.c); red1.mesh.position.copy(P(r1.at)); red1.mesh.rotation.y = 0.5 * ease(w, 6.15, 6.55);
    fade[0](reset ? back : 1 - ease(w, 6.85, 7.1)); red1.mesh.scale.setScalar(1 - 0.5 * ease(w, 6.85, 7.1));
    red2.set(r2a(w), ease(w, 5.3, 6.1)); red2.mesh.position.copy(P(track([[0, YS], [6.0, YS], [6.6, LUMP2], [LOOP, LUMP2]], w))); red2.mesh.rotation.y = 0.7 * ease(w, 6, 6.6);
    fade[1](Math.min(ease(w, 2.75, 3.0), out));
    // blue -> crane
    blue.set(ba(w)); blue.mesh.position.copy(P(OS)); const toBird = ease(w, 2.35, 2.8);
    fade[2](reset ? back : 1 - between(w, 2.45, 2.8)); blue.mesh.scale.setScalar(1 - 0.55 * toBird);
    bird.group.position.copy(P(craneAt(w))); bird.group.rotation.set(0, -0.85, 0); bird.group.scale.set(0.6 + 0.6 * toBird, 0.18 + 1.02 * toBird, 0.6 + 0.6 * toBird);
    bird.flap(0.55 * Math.sin((w - 3.05) * 10) * between(w, 3.05, 3.2) * (1 - between(w, 3.8, 4.0)) - 0.05);
    fade[4](Math.min(between(w, 2.4, 2.65), out));
    // green -> frog, over the lump
    green.set(ga(w)); green.mesh.position.copy(P(OS)); const toFrog = ease(w, 4.9, 5.25), j = between(w, 5.45, 6.15), jk = EASE.smooth(j);
    green.mesh.scale.setScalar(1 - 0.55 * toFrog); fade[3](Math.min(ease(w, 4.0, 4.25), 1 - between(w, 4.95, 5.25)));
    hop.position.set(lerp(OS[0], FR[0], jk) * u, (0.004 + 0.3 * Math.sin(Math.PI * j)) * u, lerp(OS[2] + 0.02, FR[2], jk) * u);
    hop.rotation.set(-0.15 - 0.6 * Math.sin(2 * Math.PI * j), 0.1 - 0.9 * Math.sin(Math.PI * j), 0); hop.scale.setScalar((0.4 + 0.6 * toFrog) * 1.45); hop.scale.y *= 1 - 0.25 * bump(w, 5.3, 0.15);
    fade[5](Math.min(between(w, 4.9, 5.15), out));
    // the lump -> rose
    const toRose = ease(w, 6.8, 7.2);
    flower.position.copy(P(roseAt(w))); flower.rotation.set(0.25, toRose * 2.2, 0); flower.scale.setScalar(0.3 + 0.75 * toRose);
    fade[6](Math.min(between(w, 6.8, 7.0), out));
    [craneAt(w), [hop.position.x / u, 0, hop.position.z / u], roseAt(w), track([[0, YS], [6, YS], [6.6, LUMP2], [LOOP, LUMP2]], w)].forEach((p, i) => {
      shade[i].position.set(p[0] * u, 0.002 * u, p[2] * u); shade[i].set(Math.min([between(w, 2.4, 2.8), between(w, 4.9, 5.2), toRose, between(w, 5.5, 6)][i], out));
    });

    // young hands: hesitate, tremble a little, press
    const sh = 0.006 * Math.sin(w * 31) * (bump(w, 0.6, 0.5) + bump(w, 3.4, 0.6));
    const yRest = [[YS[0] - 0.15, 0.04, -0.09], [YS[0] + 0.13, 0.04, -0.09]];
    const press = (s, t0) => [YS[0] + s * (0.055 - 0.02 * Math.abs(Math.sin((w - t0) * 7))), 0.075 + 0.025 * Math.sin((w - t0) * 9 + s), -0.01];
    const yL = follow([[0, yRest[0]], [LOOP, yRest[0]]], [
      [0.3, 1.45, () => add(YS, [-D, 0.008, 0])], [1.75, 2.15, () => press(-1, 1.75)],
      [3.05, 4.35, () => add(YS, [-D, 0.008, 0])], [5.35, 6.0, () => press(-1, 5.35)]], w);
    const yR = follow([[0, yRest[1]], [LOOP, yRest[1]]], [
      [0.35, 1.4, (s) => add(corner(red1, [0, -D], r1a, YS)(s), [sh, 0.006, 0])], [1.75, 2.15, () => press(1, 1.75)],
      [2.3, 2.65, (s) => add(lumpAt(s), [0.07, 0.06, -0.01])],
      [3.1, 4.3, (s) => add(corner(red2, [0, -D], r2a, YS)(s), [sh, 0.006, 0])], [4.5, 5.1, (s) => add(corner(red2, [D, 0], r2a, YS)(s), [sh, 0.01, 0])], [5.35, 6.0, () => press(1, 5.35)]], w);
    // (at rest after the second try they lie back, apart)
    const slump = Math.min(ease(w, 6.6, 7.1), out);
    put(yl, add(yL, [-0.02 * slump, -0.02 * slump, -0.09 * slump]), -1, 0.006 + 0.03 * slump);
    put(yr, add(yR, [-0.04 * slump, -0.02 * slump, -0.09 * slump]), 1, 0.006 + 0.03 * slump, 0.15);
    // old hands: nothing wasted
    const oRest = [[OS[0] - 0.14, 0.035, -0.15], [OS[0] + 0.13, 0.035, -0.15]];
    const oL = follow([[0, oRest[0]], [LOOP, oRest[0]]], [
      [0.25, 2.3, () => add(OS, [-D * 0.9, 0.01, 0])], [2.45, 2.95, () => add(OS, [-0.07, 0.07, 0.01])],
      [3.05, 4.45, (s) => add(craneAt(s), [-0.04, 0.035, 0.035])],
      [4.3, 5.2, () => add(OS, [-D * 0.85, 0.01, 0])],
      [6.2, 6.55, (s) => add(lumpAt(s), [-0.065, 0.06, 0])], [6.65, 6.95, (s) => add(OS, [-0.06, 0.07 + 0.02 * bump(s, 6.65, 0.3), 0.01])],
      [7.0, 7.6, (s) => add(roseAt(s), [-0.085, 0.05, 0])]], w);
    const oR = follow([[0, oRest[1]], [LOOP, oRest[1]]], [
      [0.25, 0.8, (s) => corner(blue, [0, -D * 1.12], ba, OS)(s)], [0.95, 1.2, (s) => [OS[0] + lerp(-0.09, 0.1, between(s, 0.95, 1.2)), 0.014, OS[2] + 0.004]],
      [1.3, 1.55, (s) => corner(blue, [0, -D * 1.12], ba, OS)(s)], [1.65, 1.95, (s) => corner(blue, [-D * 1.12, 0], ba, OS)(s)], [2.05, 2.3, (s) => corner(blue, [0, D * 1.12], ba, OS)(s)],
      [2.45, 2.85, () => add(OS, [0.07, 0.07, 0.01])], [3.05, 3.9, tailAt],
      [4.3, 4.6, (s) => corner(green, [0, -D], ga, OS)(s)], [4.7, 4.95, (s) => corner(green, [-D, 0], ga, OS)(s)],
      [6.2, 6.55, (s) => add(lumpAt(s), [0.065, 0.06, 0])], [6.65, 6.95, (s) => add(OS, [0.06, 0.07 + 0.025 * bump(s, 6.75, 0.2), 0.01])],
      [7.0, 7.6, (s) => add(roseAt(s), [0.085, 0.05, 0])]], w);
    put(ol, oL, -1, 0.006, 0.15); put(or, oR, 1);
  } };

  function sheet1(w) { return { a: r1a(w), c: ease(w, 1.6, 2.2), at: lumpAt(w) }; }
}
export const SCENES = { 'q-origami-grandma': make };
