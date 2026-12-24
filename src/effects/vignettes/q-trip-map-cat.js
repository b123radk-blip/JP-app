// 計画 plan (w1252090): a picture map on an oak table under a lamp. Hands from the right (blue jumper) and from the far side
// (mustard shirt) plan a trip: pins at harbour (0.8), castle (1.4), lake (2.0), hot spring (2.5); a red thread draws the route
// (2.6-3.5); a wooden train is tried on it (4.0-4.8). A ginger cat walks on and lies down across the route (4.2-5.6). The
// hands turn palms up (5.7). Two pins are moved and the thread laid round the cat (6.4-7.2); a finger follows it to the end
// (7.3-8.3) and taps twice. Held to 9.35 with the cat asleep, then all fades for the next evening. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, steam, fader } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { mapTable, pin, train, cat, lamp, PINH } from './q-trip-map-cat-parts.js';

const LOOP = 10, TILT = 0.92, C = Math.cos(TILT), S = Math.sin(TILT), CEN = [0.78, 0.45, 0];
const PIN = [[-0.38, 0.19], [-0.23, -0.07], [0.22, -0.11], [0.37, 0.14]];          // harbour, lake, castle, hot spring [x, z]
const MOVED = [PIN[0], [-0.22, 0.0], [0.22, -0.03], PIN[3]];
const TH = 0.05, N = 40;

function route(pins, round) {
  const pts = [];
  for (let s = 0; s < 3; s++) {
    const a = pins[s], b = pins[s + 1];
    const via = round && s === 1 ? new THREE.CatmullRomCurve3([[a[0], a[1]], [-0.17, 0.1], [0, 0.155], [0.17, 0.09], [b[0], b[1]]].map(([x, z]) => new THREE.Vector3(x, 0, z))) : null;
    for (let i = s ? 1 : 0; i <= N; i++) {
      const f = i / N, p = via ? via.getPoint(f) : new THREE.Vector3(lerp(a[0], b[0], f), 0, lerp(a[1], b[1], f));
      p.y = via ? lerp(TH, 0.022, Math.sin(Math.PI * f)) : TH - 0.012 * Math.sin(Math.PI * f); pts.push(p);
    }
  }
  return new THREE.CatmullRomCurve3(pts);
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const B = (x, y, z) => L(CEN[0] + x, CEN[1] + y * C - z * S, CEN[2] + y * S + z * C);   // a place over the map
  const D = (x, y, z) => new THREE.Vector3(x, y * C - z * S, y * S + z * C).normalize();    // a direction over the map
  const board = new THREE.Group(); board.name = 'board'; board.position.copy(B(0, 0, 0)); board.rotation.x = TILT; group.add(board);
  const table = mapTable(u); board.add(table);
  const at = (o, x, y, z) => o.position.set(x * u, y * u, z * u);

  const r1 = route(PIN, false), r2 = route(MOVED, true);
  const geo = new THREE.TubeGeometry(r1, 160, 0.0125, 8).scale(u, u, u), g2 = new THREE.TubeGeometry(r2, 160, 0.0125, 8).scale(u, u, u);
  geo.morphAttributes.position = [g2.attributes.position]; geo.morphAttributes.normal = [g2.attributes.normal];
  const thread = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xe8101c, emissive: 0x8a0408, roughness: 0.6, transparent: true }));
  thread.name = 'thread'; thread.frustumCulled = false; board.add(thread);

  const pins = [0, 1, 2, 3].map(() => { const p = pin(u); board.add(p); return p; });
  const tn = train(u); board.add(tn);
  const kitty = cat(u); board.add(kitty.group);
  const own = new Map(); kitty.group.traverse((o) => { if (o.material) { if (!own.has(o.material)) own.set(o.material, o.material.clone()); o.material = own.get(o.material); } });
  const catFade = fader(kitty.group);
  const lp = lamp(u); lp.position.copy(L(1.32, 0.93, -0.22)); lp.rotation.z = -0.45; group.add(lp);
  const gl = glow(u, { color: 0xffc870, w: 0.55, h: 0.45 }), glm = gl.isObject3D ? gl : gl.mesh; glm.position.copy(L(1.27, 0.84, -0.2)); group.add(glm);
  const st = steam(u, { w: 0.1, h: 0.17, n: 2 }), stm = st.isObject3D ? st : st.mesh; stm.position.copy(B(0.44, 0.02, 0.13)); group.add(stm);

  const BLUE = 0x2c5c9c, MUSTARD = 0xc8961c;
  const hand = (side, sleeve, skin, size = 0.27) => { const h = realHand(u, { side, size, skin, sleeve, arm: 0.85 }); group.add(h.group); return h; };
  const A = hand('R', BLUE, 'light'), A2 = hand('L', BLUE, 'light'), Bh = hand('L', MUSTARD, 'tan'), B2 = hand('R', MUSTARD, 'tan');

  // a hand's way over the map: keys [t, [x, y, z]], eased between, lifted on the way
  const track = (keys, v, out) => {
    let i = 0; while (i < keys.length - 2 && v >= keys[i + 1][0]) i++;
    const [t0, a] = keys[i], [t1, b] = keys[i + 1], f = EASE.smooth(between(v, t0, t1)), d = Math.hypot(b[0] - a[0], b[2] - a[2]);
    out[0] = lerp(a[0], b[0], f); out[1] = lerp(a[1], b[1], f) + Math.min(0.11, d * 0.35) * Math.sin(Math.PI * f); out[2] = lerp(a[2], b[2], f); return out;
  };
  const head = (p, y = PINH) => [p[0], y, p[1]];
  const onThread = (k) => { const p = r1.getPointAt(k); return [p.x, p.y + 0.012, p.z]; };
  const RA = [0.6, 0.14, 0.22], RB = [0.06, 0.16, -0.4];
  const tr0 = r1.getPointAt(0.05), tr1 = r1.getPointAt(0.3), trYaw = Math.atan2(-(tr1.z - tr0.z), tr1.x - tr0.x);
  const fa = D(-0.86, -0.42, -0.2), fb = D(0.2, -0.55, 0.8);
  const offA = D(0.75, 0.5, 0.22), offB = D(-0.12, 0.55, -0.82);
  const down = D(0, -1, 0);
  const tmp = [0, 0, 0], q = new THREE.Vector3();
  // place one hand: `p` over the map, `up` 0..1 turns the palm up
  const put = (h, p, fingers, off, by, up, side) => {
    const where = B(p[0], p[1], p[2]), dir = fingers.clone(), palm = down.clone().addScaledVector(dir, -down.dot(dir)).normalize().applyAxisAngle(dir, side * Math.PI * 0.94 * up);
    const elbow = where.clone().addScaledVector(dir, -0.27 * u - 0.2 * u * up).addScaledVector(off, 0.42 * u * (1 - 0.75 * up));
    h.place({ at: where, by, fingers: dir, palm, elbow });
    if (up > 0 && by !== 'palm') {                               // turning up, the palm slides to where the fingertips were
      const shift = h.point(by).clone().sub(h.point('palm')).multiplyScalar(up);
      h.place({ at: where.clone().add(shift), by, fingers: dir, palm, elbow: elbow.add(shift) });
    }
  };

  return { group, step(t) {
    const act = acts(ctx, t, LOOP), v = act.u < 0 ? 0 : act.v;
    const fresh = 1 - between(v, 9.4, 9.75) * (v < 10 ? 1 : 0), born = between(v, 0.0, 0.2);
    const consider = inOut(v, 5.35, 0.45, 6.3, 0.35);
    const move = EASE.smooth(between(v, 6.7, 7.2));

    // pins: carried in the hands, then in the map, two of them moved
    const Ak = [[0, head(PIN[0], 0.16)], [0.2, head(PIN[0], 0.16)], [0.8, head(PIN[0])], [0.95, head(PIN[0])], [1.4, RA], [2.0, head(PIN[1])], [2.15, head(PIN[1])], [2.6, onThread(0)]];
    const Bk = [[0, RB], [0.5, RB], [1.35, head(PIN[2])], [1.5, head(PIN[2])], [1.95, RB], [2.5, head(PIN[3])], [2.65, head(PIN[3])], [3.2, RB], [3.55, [-0.34, 0.075, 0.15]]];
    let a, pa = 'pinch', b, pb = 'pinch';
    if (v < 2.6) a = track(Ak, v, tmp).slice();
    else if (v < 3.5) a = onThread(EASE.smooth(between(v, 2.65, 3.45)));
    else if (v < 6.0) a = track([[3.5, onThread(1)], [4.0, RA], [5.55, RA], [6.0, [0.4, 0.24, 0.14]]], v, tmp).slice();
    else if (v < 7.2) a = track([[6.0, [0.4, 0.24, 0.14]], [6.3, [0.4, 0.24, 0.14]], [6.6, head(PIN[2])], [6.7, head(PIN[2])], [7.15, head(MOVED[2])], [7.2, head(MOVED[2], 0.13)]], v, tmp).slice();
    else {
      pa = 'index';
      const goal = [PIN[3][0] + 0.006, PINH + 0.035, PIN[3][1]];
      if (v < 7.35) a = track([[7.2, head(MOVED[2], 0.13)], [7.35, [PIN[0][0], 0.08, PIN[0][1]]]], v, tmp).slice();
      else if (v < 8.3) { const p = r2.getPointAt(EASE.smooth(between(v, 7.4, 8.3))); a = [p.x, p.y + 0.025 + 0.045 * between(v, 8.0, 8.3), p.z]; }
      else a = track([[8.3, [goal[0], goal[1] + 0.012, goal[2]]], [9.35, goal], [9.95, head(PIN[0], 0.16)]], v, tmp).slice();
      a[1] += 0.045 * (bump(v, 8.3, 0.25) + bump(v, 8.6, 0.25)); if (v > 9.8) pa = 'pinch';
    }
    if (v < 3.55) b = track(Bk, v, tmp).slice();
    else if (v < 4.8) { const p = r1.getPointAt(lerp(0.05, 0.22, EASE.smooth(between(v, 3.9, 4.7)))); b = v < 3.9 ? track([[3.55, [tr0.x, 0.12, tr0.z]], [3.9, [tr0.x, 0.07, tr0.z]]], v, tmp).slice() : [p.x - 0.01, 0.07, p.z]; }
    else b = track([[4.8, [r1.getPointAt(0.22).x, 0.07, r1.getPointAt(0.22).z]], [5.4, [-0.33, 0.24, -0.1]], [6.3, [-0.33, 0.24, -0.1]], [6.6, head(PIN[1])], [6.7, head(PIN[1])], [7.15, head(MOVED[1])], [7.6, [-0.3, 0.16, -0.3]], [9.3, [-0.3, 0.16, -0.3]], [9.9, RB]], v, tmp).slice();

    const front = inOut(v, 7.15, 0.3, 9.35, 0.55);                 // the pointing arm comes from the front, clear of the cat
    A.pose(pa === 'index' ? 'point' : A.pinch(0.03 * u), 'open', consider);
    put(A, a, fa.clone().lerp(D(-0.62, -0.4, -0.68), front).normalize(), offA.clone().lerp(D(0.55, 0.45, 0.7), front).normalize(), pa, consider, 1);
    Bh.pose(Bh.pinch(0.03 * u), 'open', consider); put(Bh, b, fb, offB, 'pinch', consider, -1);
    const breathe = 0.006 * Math.sin(v / LOOP * Math.PI * 6);
    A2.pose('relaxed', 'open', consider); put(A2, [lerp(0.55, 0.4, consider), 0.05 + 0.1 * consider + breathe, lerp(0.31, 0.3, consider)], D(-0.9, -0.12, -0.3), offA, 'palm', consider, -1);
    B2.pose('relaxed', 'open', consider); put(B2, [lerp(-0.56, -0.47, consider), 0.06 + 0.1 * consider - breathe, lerp(-0.2, -0.06, consider)], D(0.75, -0.2, 0.6), D(-0.65, 0.45, -0.62), 'palm', consider, 1);

    // what the hands carry goes with their fingertips
    const tip = (h) => { q.copy(h.point('pinch')); board.updateMatrix(); return q.applyMatrix4(board.matrix.clone().invert()); };
    const PUT = [0.8, 1.35, 2.0, 2.5], HELD = [[A, 0.0], [Bh, 0.5], [A, 1.45], [Bh, 1.95]];
    pins.forEach((p, i) => {
      const [h, from] = HELD[i], j = [0, 2, 1, 3][i];
      const size = fresh * (i === 0 ? born : between(v, from, from + 0.2));
      p.visible = size > 0.08; p.scale.setScalar(Math.max(size, 0.08));
      if (v < PUT[i]) { p.position.copy(tip(h)); p.position.y -= PINH * u; } else at(p, lerp(PIN[j][0], MOVED[j][0], move), 0, lerp(PIN[j][1], MOVED[j][1], move));
    });
    const k = v < 2.65 ? 0 : EASE.smooth(between(v, 2.65, 3.45));
    thread.visible = k > 0.005 && fresh > 0.02; geo.setDrawRange(0, Math.floor(k * 160) * 48);
    thread.morphTargetInfluences[0] = move; thread.material.opacity = fresh;
    // the train: from the fingers to the thread, then pushed along it
    const ride = r1.getPointAt(lerp(0.05, 0.22, EASE.smooth(between(v, 3.9, 4.7))));
    tn.visible = v >= 3.2 && fresh > 0.02; tn.scale.setScalar(fresh * between(v, 3.2, 3.45));
    if (v < 3.9) { tn.position.copy(tip(Bh)); tn.position.y -= 0.055 * u; } else at(tn, ride.x, 0.004, ride.z);
    tn.rotation.y = trYaw;

    // the cat: walks on, lies down on the route, opens an eye, sleeps
    const walk = between(v, 4.15, 5.15), lie = EASE.smooth(between(v, 5.1, 5.6));
    const show = EASE.smooth(between(v, 4.15, 4.4)) * fresh;
    catFade(show); kitty.group.scale.setScalar(1.05);
    at(kitty.group, lerp(0.56, 0.0, walk), 0.006, lerp(-0.3, -0.055, walk));
    kitty.group.rotation.y = lerp(Math.atan2(-0.56, 0.245), -0.28, lie);
    const step = v * 2.1 * Math.PI * 2, going = inOut(v, 4.15, 0.2, 4.95, 0.2);
    kitty.legs.forEach((leg, i) => { leg.rotation.x = going * 0.45 * Math.sin(step + [0, Math.PI, Math.PI, 0][i]); leg.scale.setScalar(1 - 0.75 * lie); leg.position.y = lerp(0.085, 0.022, lie) * u; });
    const purr = Math.sin(v / LOOP * Math.PI * 8);
    at(kitty.body, 0, lerp(0.115 + 0.006 * going * Math.abs(Math.sin(step)), 0.062, lie), 0);
    kitty.body.scale.set(1 + 0.12 * lie, 1 + 0.03 * purr * lie, 1);
    at(kitty.head, lerp(0, -0.012, lie), lerp(0.19, 0.125, lie), lerp(0.145, 0.14, lie));
    kitty.head.rotation.set(lerp(-0.1, -0.62, lie), lerp(0, 0.1, lie), 0.14 * lie);
    kitty.up.visible = lie < 0.5; kitty.curl.visible = lie >= 0.5;
    const peek = between(v, 6.6, 6.8) * (1 - between(v, 8.0, 8.2));
    const awake = lie < 0.8 || peek > 0.5;
    kitty.open.visible = awake; kitty.shut.visible = !awake;

    st.set(0.8, v / LOOP);
    gl.set(0.5 + 0.03 * purr, v / LOOP);
  } };
}
export const SCENES = { 'q-trip-map-cat': make };
