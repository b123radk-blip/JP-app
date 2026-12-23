// 封筒 envelope (w1499690): two hands at a walnut desk put a letter in a cream envelope and shut it. 10 s loop:
// 0-0.9 the hands come in (left holds the lower left corner, right pinches the letter's near edge); 1.0-2.1 the letter is
// carried over the open flap; 2.1-3.4 it slides into the pocket; 3.6-4.2 a fingertip pushes the last edge in; 4.7-5.6
// the flap is folded over, the finger on its point; 5.7-6.3 one stroke along the edge; 6.3-6.9 the hands draw back;
// 6.9-9.0 the shut envelope alone; 9.0-9.7 the flap opens and the letter fades back beside it.
import * as THREE from 'three';
import { acts, timeline, lerp, EASE } from './timeline.js';
import { places } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { ENV, LETTER, desk, envelope, letter, pen } from './q-envelope-hands-parts.js';

const LOOP = 10, S = 1.18, OPEN = Math.PI - 0.11, EX = -0.05, HZ = -ENV.d / 2, HOLD = LETTER.w / 2 - 0.012;
const V = (a) => new THREE.Vector3(...a);
const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
// a path through keys [time, value], eased between each pair
function path(v, keys) {
  if (v <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (v < keys[i][0]) { const [a, p] = keys[i - 1], [b, q, ease = 'smooth'] = keys[i]; return mix(p, q, EASE[ease]((v - a) / (b - a))); }
  return keys[keys.length - 1][1];
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const table = new THREE.Group(); table.name = 'table'; table.position.copy(L(0.8, 0.45, 0)); table.rotation.x = 0.7; group.add(table);
  const set = new THREE.Group(); set.scale.setScalar(u * S); table.add(set);
  const top = desk(), env = envelope(), note = letter(), fountain = pen();
  env.group.position.set(EX, 0, 0); fountain.position.set(-0.4, 0.009, -0.33); fountain.rotation.y = -1.25; fountain.scale.setScalar(1.12);
  set.add(top, env.group, note.group, fountain);
  const hand = (side) => { const h = realHand(u, { side, size: 0.36, skin: 'light', sleeve: 0xb9bdc2, arm: side === 'L' ? 0.62 : 0.55, glow: 0.1 }); table.add(h.group); return h; };
  const right = hand('R'), left = hand('L');
  const U = (p) => p.map((x) => x * u * S);
  // the elbow: in line behind the fingers, a little higher and to the arm's own side, so no wrist is bent
  const behind = (at, f, out) => { const n = Math.hypot(...f); return U([at[0] - f[0] / n * 0.8 + out, at[1] - f[1] / n * 0.8 + 0.12, at[2] - f[2] / n * 0.8]); };

  // the letter: centre and yaw (-PI/2 = lying long beside the envelope, 0 = square to its mouth)
  const BESIDE = [0.43, 0.0, -0.08], OVER = [EX, 0.085, -0.36], AIM = [EX, 0.042, HZ - 0.105], MOUTH = [EX, 0.008, HZ - 0.02], NEAR = [EX, 0.008, -0.138], IN = [EX, 0.007, -0.04];
  const pinchAt = (c, yaw) => [c[0] + Math.cos(yaw) * HOLD, c[1] + 0.002, c[2] - Math.sin(yaw) * HOLD];
  const carry = (v) => {
    const c = path(v, [[1.1, BESIDE], [1.45, [0.36, 0.13, -0.16], 'in'], [1.95, OVER, 'out'], [2.3, AIM], [2.65, MOUTH, 'linear'], [3.35, NEAR, 'out']]);
    const yaw = path(v, [[1.1, [-Math.PI / 2]], [1.95, [0]]])[0];
    return { c, yaw };
  };
  // open, the flap starts at the back sheet; shut, it lies over the front layers
  const hingeAt = (a) => lerp(ENV.hingeY, 0.006, EASE.smooth(Math.min(1, a / OPEN)));
  const tipOf = (a, lift = 0) => [EX, hingeAt(a) + Math.sin(a) * ENV.flap + lift, HZ + Math.cos(a) * ENV.flap];
  const trail = (cz) => [EX + 0.09, 0.02, cz - LETTER.d / 2 + 0.004];
  const restR = [0.47, 0.04, 0.26], restL = [-0.42, 0.03, 0.33], corner = [EX - 0.22, 0.038, 0.125];

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { fold: [4.75, 0.85], open: [9.0, 0.7] });
    const angle = OPEN * (1 - T.fold + T.open);
    env.flap.rotation.x = -angle; env.flap.position.y = hingeAt(angle); for (const m of env.under.children) m.material.opacity = Math.max(0, 1 - angle / 0.3);

    // right hand: what it does with its pose, direction and target point
    const F = path(v, [[0, [-0.25, -0.08, -1]], [0.8, [-0.45, -0.4, -0.8]], [1.1, [-0.45, -0.4, -0.8]], [1.95, [-0.9, -0.35, -0.25]], [3.35, [-0.85, -0.35, -0.4]], [3.65, [-0.6, -0.55, -0.6]], [4.2, [-0.6, -0.55, -0.6]],
      [4.7, [-0.9, -0.3, -0.25]], [5.6, [-0.7, -0.45, -0.55]], [6.25, [-0.75, -0.45, -0.45]], [6.9, [-0.25, -0.08, -1]]]);
    const gap = 0.008 * u * S;
    if (v < 1.05) right.pose(v < 0.45 ? 'rest' : 'relaxed', v < 0.45 ? 'relaxed' : right.pinch(0.09 * u), v < 0.45 ? v / 0.45 : EASE.smooth(Math.min(1, (v - 0.45) / 0.35))), v > 0.85 && right.pose(right.pinch(0.09 * u), right.pinch(gap), (v - 0.85) / 0.2);
    else if (v < 3.35) right.pose(right.pinch(gap));
    else if (v < 6.3) right.pose(right.pinch(gap), 'point', EASE.smooth(Math.min(1, (v - 3.35) / 0.3)));
    else right.pose('point', 'rest', EASE.smooth(Math.min(1, (v - 6.3) / 0.5)));
    const place = (by, at) => right.place({ at: U(at), by, fingers: F, palm: [0, -1, 0], elbow: behind(at, F, 0.12) });
    const wristAt = (by, at) => { const w = place(by, at).point('wrist'); return [w.x / (u * S), w.y / (u * S), w.z / (u * S)]; };

    let c, yaw = 0, alpha = 1;
    if (v < 3.35) ({ c, yaw } = carry(v));
    else { c = path(v, [[3.65, NEAR], [4.2, IN]]); }
    if (v > 9.05) alpha = Math.max(0, 1 - (v - 9.05) / 0.2);
    if (v > 9.35) { c = BESIDE; yaw = -Math.PI / 2; alpha = Math.min(1, (v - 9.35) / 0.5); }
    if (v < 0.9) { const k = EASE.smooth(v / 0.9), p = mix(wristAt('palm', restR), wristAt('pinch', pinchAt(BESIDE, -Math.PI / 2)), k); p[1] += 0.07 * Math.sin(Math.PI * k); place('wrist', p); }
    else if (v < 3.35) place('pinch', pinchAt(c, yaw));
    else if (v < 3.65) { const k = EASE.smooth((v - 3.35) / 0.3), a = pinchAt(NEAR, 0), b = trail(NEAR[2]); const p = mix(a, b, k); p[1] += 0.06 * Math.sin(Math.PI * k); place(k < 0.5 ? 'pinch' : 'index', p); }
    else if (v < 4.2) place('index', trail(c[2]));
    else if (v < 4.75) { const k = EASE.smooth((v - 4.2) / 0.55), p = mix(trail(IN[2]), tipOf(OPEN, 0.008), k); p[1] += 0.09 * Math.sin(Math.PI * k); place('index', p); }
    else if (v < 5.7) place('index', tipOf(angle, 0.012));
    else if (v < 6.3) { const k = EASE.smooth((v - 5.7) / 0.6), p = mix(tipOf(0, 0.012), [EX + ENV.w / 2 - 0.02, ENV.hingeY + 0.012, HZ + 0.015], k); place('index', p); }
    else { const k = EASE.smooth(Math.min(1, (v - 6.3) / 0.7)), p = mix(wristAt('index', [EX + ENV.w / 2 - 0.02, ENV.hingeY + 0.012, HZ + 0.015]), wristAt('palm', restR), k); p[1] += 0.09 * Math.sin(Math.PI * k); place('wrist', p); }
    // while pinched the letter hangs from the fingers themselves
    if (v >= 0.9 && v < 3.35) { const p = right.point('pinch'); c = [p.x / (u * S) - Math.cos(yaw) * HOLD, p.y / (u * S) - 0.002, p.z / (u * S) + Math.sin(yaw) * HOLD]; }
    note.group.position.set(...c); note.group.rotation.y = yaw; note.fade(alpha);
    note.shadow.visible = v < 1.2 || v > 9;

    // left hand: comes to the lower left corner, holds it down, leaves
    const k = EASE.smooth(Math.min(1, Math.max(0, (v - 0.15) / 0.9))) - EASE.smooth(Math.min(1, Math.max(0, (v - 6.25) / 0.75)));
    const la = mix(restL, corner, k), lf = mix([0.2, -0.12, -0.97], [0.42, -0.22, -0.88], k); la[1] += 0.07 * Math.sin(Math.PI * k);
    left.pose('rest', 'flat', k * 0.6);
    left.place({ at: U(la), by: 'index', fingers: lf, palm: [0, -1, 0], elbow: U([la[0] - 0.24, la[1], la[2] + 0.9]) });
  } };
}

export const SCENES = { 'q-envelope-hands': make };
