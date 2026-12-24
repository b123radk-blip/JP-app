// スーツ suit (w1066680): a tailor's workshop. A bare dress form stands on its wooden foot; flat pieces of midnight
// pinstripe fly in and wrap round it (0.3-2.4: back, two fronts, collar and lapels, sleeves), white tacking runs along
// the seams (2.2-3.2), the tailor's hands draw a chalk line, smooth the lapel and set a pin (2.4-4.8), the threads are
// pulled out (5.0), shirt, tie, waistcoat and trousers arrive (5.1-6.2), three horn buttons click on (6.1-6.7), the form
// turns once (6.7-7.8) and the finished suit is held in full light until 9.5, when it fades back to the bare form. 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { glow, shadow } from './scene-kit.js';
import { realHand } from '../pieces/real-hand.js';
import { handPlay } from '../pieces/hand-moves.js';
import * as P from './q-tailor-suit-parts.js';

const LOOP = 10, CX = 0.75;

function seams() {                         // tacking stitches: [x, y, z, angle in the picture]
  const lines = [];
  for (const s of [-1, 1]) {
    lines.push((k) => { const y = 0.44 + 0.14 * k; return P.surf(s * (y < 0.52 ? 0.1 + (0.52 - y) * 2.2 : P.opening(y) + 0.07), y, 0.036); });
    lines.push((k) => { const y = 0.6 + 0.26 * k; return P.surf(s * (P.opening(y) + P.lapelAngle(y) * 0.6), y, 0.047); });
    lines.push((k) => P.surf(s * (0.45 + 0.9 * k), 0.853 - 0.02 * k, 0.04));
    lines.push((k) => P.sleeveAt(s, 0.1 + 0.85 * k, -s * 0.1, 0.006));
    lines.push((k) => P.surf(s * (0.2 + 1.2 * k), 0.442, 0.037));
  }
  const out = [];
  for (const f of lines) {
    const len = new THREE.Vector3(...f(0)).distanceTo(new THREE.Vector3(...f(1))), n = Math.max(3, Math.round(len / 0.03));
    for (let i = 0; i < n; i++) { const p = f((i + 0.5) / n), q = f(Math.min(1, (i + 0.8) / n)), o = f((i + 0.2) / n); out.push([...p, Math.atan2(q[1] - o[1], q[0] - o[0]) - Math.PI / 2]); }
  }
  return out;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'root'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  root.add(P.workshop());
  const lamp = glow(1, { color: 0xfff0d0, w: 0.85, h: 1.1 }); lamp.position.set(CX + 0.02, 0.62, -0.38); root.add(lamp);
  const floorShade = shadow(1, { w: 0.5, d: 0.22 }); floorShade.position.set(CX, 0.05, 0); floorShade.rotation.x = 0.17; root.add(floorShade);
  const foot = P.tripod(); foot.position.set(CX, 0, 0); root.add(foot);
  const turn = new THREE.Group(); turn.name = 'turn'; turn.position.set(CX, 0.02, 0); root.add(turn);
  turn.add(P.form());
  // each piece: geometry, when it arrives, where it flies from
  const piece = (name, geo, at, from, rz, wool = true) => {
    const m = new THREE.Mesh(geo, P.cloth({ stripe: wool ? 0.42 : 0 })); m.name = name; m.renderOrder = 2; turn.add(m);
    return { m, at, from, rz };
  };
  const pieces = [
    piece('back', P.back(), 0.3, [-0.1, 0.45, 0.2], 0.5),
    piece('frontL', P.front(-1), 0.65, [-0.5, 0.12, 0.3], 0.6),
    piece('frontR', P.front(1), 0.95, [0.55, 0.05, 0.3], -0.6),
    piece('lapelL', P.lapel(-1), 1.3, [-0.4, 0.3, 0.25], 1.2),
    piece('lapelR', P.lapel(1), 1.3, [0.4, 0.3, 0.25], -1.2),
    piece('collar', P.collar(), 1.45, [0, 0.35, 0.2], 0, false),
    piece('sleeveL', P.sleeve(-1), 1.65, [-0.5, -0.05, 0.25], -1.0),
    piece('sleeveR', P.sleeve(1), 1.95, [0.55, -0.1, 0.25], 1.0),
    piece('shirt', P.shirt(), 5.5, [0, 0.3, 0.25], 0.3, false),
    piece('tie', P.tie(), 5.8, [0.05, 0.4, 0.22], 0.9, false),
    piece('waistcoat', P.waistcoat(), 5.85, [-0.45, 0, 0.25], 0.5),
    piece('trousers', P.trousers(), 6.0, [0.6, -0.02, 0.2], -0.3),
  ];
  const buttons = [0.566, 0.522, 0.478].map((y) => { const b = P.button(); b.material = b.material.clone(); turn.add(b); return { b, y }; });
  const S = seams(), stitches = many([[G.capsule(0.0036, 0.017), 0xffffff]], S.length, 0.9); stitches.name = 'tacking'; turn.add(stitches);

  const chalk = P.chalk(u); chalk.position.copy(L(1.085, 0.315, -0.07)); group.add(chalk);
  const pin = P.pin(u); pin.position.copy(L(1.15, 0.34, -0.17)); group.add(pin);
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0.74, 0.69, 0.64, 0.58, 0.52, 0.47].map((y, i) => new THREE.Vector3(...P.surf(0.95 - i * 0.05, y, 0.037)))), 40, 0.0042, 6), new THREE.MeshBasicMaterial({ color: 0xf8f4e8 }));
  line.name = 'chalkline'; turn.add(line);
  const lineCount = line.geometry.index.count;

  const hand = (side) => { const h = realHand(u, { side, size: 0.2, skin: 'light', sleeve: 0xf0ece0, cuff: 0xffffff, arm: 0.26 }); group.add(h.group); return h; };
  const hr = hand('R'), hl = hand('L');
  const garter = () => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.037 * u, 0.008 * u, 8, 24), new THREE.MeshStandardMaterial({ color: 0x7a1f2c, roughness: 0.6, transparent: true })); group.add(m); return m; };
  const gr = garter(), gl = garter();
  const eR = [0.22, -0.13, 0.08], eL = [-0.22, -0.13, 0.08];
  const playR = handPlay(hr, { u, L, rest: [1.2, 0.46, 0.14], fingers: [-0.85, 0.3, -0.25], palm: [0, -0.5, -0.8], elbow: eR, moves: [
    { t: 2.2, do: 'pick', what: chalk, at: [1.085, 0.315, -0.07], gap: 0.012, fingers: [-0.85, 0.15, -0.4], palm: [-0.1, -1, 0] },
    { t: 2.7, do: 'carry', to: [0.89, 0.72, 0.13], fingers: [-0.9, 0.3, -0.3] },
    { t: 3.25, do: 'carry', to: [0.875, 0.5, 0.13], fingers: [-0.9, 0.35, -0.3] },
    { t: 3.8, do: 'put', to: [1.085, 0.315, -0.07], fingers: [-0.85, 0.15, -0.4], palm: [-0.1, -1, 0] },
    { t: 4.85, do: 'pick', what: pin, at: [1.15, 0.355, -0.17], gap: 0.008, fingers: [-0.85, 0.15, -0.4] },
    { t: 5.5, do: 'put', to: [CX + 0.11, 0.74, 0.135], fingers: [-0.9, 0.2, -0.4] },
  ] });
  const playL = handPlay(hl, { u, L, rest: [0.32, 0.5, 0.2], fingers: [0.85, 0.3, -0.35], palm: [0.2, 0, -1], elbow: eL, moves: [
    { t: 3.2, do: 'touch', at: [CX - 0.125, 0.79, 0.13] },
    { t: 3.9, do: 'touch', at: [CX - 0.07, 0.66, 0.13] },
  ] });
  const fadeMats = (h) => { const all = new Set(); h.group.traverse((o) => { if (o.material) [o.material].flat().forEach((m) => all.add(m)); }); return (k) => { h.group.visible = k > 0.01; for (const m of all) { const see = true; if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.opacity = k; } }; };
  const fr = fadeMats(hr), fl = fadeMats(hl), wr = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  const band = (g, h, e, k) => { wr.copy(h.point('wrist')); const d = new THREE.Vector3(...e).normalize(); g.position.copy(wr).addScaledVector(d, 0.15 * u); g.quaternion.setFromUnitVectors(Z, d); g.visible = k > 0.01; g.material.opacity = k; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const gone = between(v, 9.45, 9.95);
    for (const p of pieces) {
      const k = EASE.out(between(v, p.at, p.at + 0.55)), r = 1 - k, o = between(v, p.at, p.at + 0.2) * (1 - gone);
      p.m.position.set(p.from[0] * r, p.from[1] * r, p.from[2] * r); p.m.rotation.z = p.rz * r; p.m.scale.set(1, 1, lerp(0.08, 1, EASE.smooth(between(v, p.at + 0.25, p.at + 0.6))));
      p.m.visible = o > 0.01; p.m.material.opacity = o;
    }
    buttons.forEach(({ b, y }, i) => {
      const at = 6.5 + i * 0.25, k = EASE.in(between(v, at - 0.2, at)), z = P.surf(0.03, y, 0.04)[2];
      b.position.set(0.008, y, z + (1 - k) * 0.16); b.scale.setScalar(1 + 0.8 * (1 - k) + 0.45 * bump(v, at, 0.18));
      b.visible = v > at - 0.2 && gone < 0.5;
    });
    const pull = between(v, 5.45, 5.8);
    S.forEach((s, i) => {
      const on = between(v, 2.15 + (i / S.length) * 0.95, 2.2 + (i / S.length) * 0.95), k = on * (1 - between(v, 5.6, 5.8));
      const e = EASE.in(pull), away = Math.sign(s[0]) || 1;
      stitches.set(i, s[0] + away * e * (0.08 + 0.1 * rand(i, 1)), s[1] + e * (0.08 + 0.12 * rand(i, 2)), s[2] + 0.002 + e * 0.1, k, s[3] + e * 2 * (rand(i, 3) - 0.5));
    });
    stitches.commit();
    turn.rotation.y = v > 7.15 ? EASE.smooth(between(v, 7.15, 8.2)) * Math.PI * 2 : 0;
    const drawn = between(v, 2.7, 3.25), lineOn = drawn * (1 - between(v, 5.45, 5.75));
    line.visible = lineOn > 0.01; line.geometry.setDrawRange(0, Math.floor((lineCount * drawn) / 36) * 36);
    lamp.set(0.35 + 0.3 * between(v, 6.3, 7) * (1 - gone), v / LOOP);
    floorShade.set(0.7, 0);
    // the hands (pose first, then fade)
    playR(v); playL(v);
    pin.visible = v > 4.0 && v < 5.75;                 // taken from the cushion; gone with the threads
    const kr = inOut(v, 1.75, 0.3, 5.75, 0.3), kl = inOut(v, 2.8, 0.3, 4.55, 0.35);
    fr(kr); fl(kl); band(gr, hr, eR, kr); band(gl, hl, eL, kl);
  } };
}
export const SCENES = { 'q-tailor-suit': make };
