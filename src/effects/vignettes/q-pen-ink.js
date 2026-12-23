// ペン (w1121380): a right hand writes with a deep blue fountain pen on a cream sheet at a dark desk. 9.6 s loop: the pen
// comes down from being shown (0-0.9), sets a dot (0.9-1.1), writes four loops and a flourish under them in wet royal
// blue that dries matt (1.1-4.7), lifts and tips up (4.7-5.6), and is shown whole, turning in the light (5.6-9.6, the
// longest beat) while the ink fades (8.5-9.4). The end pose is the start pose.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fountainPen, penCap, deskAndSheet, inkLine } from './q-pen-ink-parts.js';

const LOOP = 9.6, TILT = 52 * Math.PI / 180, LONG = 0.42, BIG = 1.2, WIDE = 1.1;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const basis = (d, w) => { const x = d.clone().normalize(), y = w.clone().addScaledVector(x, -w.dot(x)).normalize(); return new THREE.Matrix4().makeBasis(x, y, V().crossVectors(x, y)); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const desk = deskAndSheet(u, 1.04, 0.74); desk.position.copy(L(0.76, 0.49, -0.1)); desk.rotation.x = -(Math.PI / 2 - TILT); group.add(desk);
  const X = V(1, 0, 0), U = V(0, Math.sin(TILT), -Math.cos(TILT)), N = V(0, Math.cos(TILT), Math.sin(TILT));
  const onSheet = (a, b, h = 0) => desk.position.clone().addScaledVector(X, a * u).addScaledVector(U, b * u).addScaledVector(N, h * u);
  const ink = inkLine(u); ink.mesh.scale.set(WIDE, WIDE, 1); ink.mesh.position.y = 0.04 * u; desk.add(ink.mesh);
  const written = (s) => { const [a, b] = ink.at(s); return onSheet(a * WIDE, b * WIDE + 0.04, 0.001); };
  const cap = penCap(u); cap.position.set(0.34 * u, 0.29 * u, 0.012 * u); cap.scale.setScalar(BIG); cap.rotation.z = 0.12; desk.add(cap);
  const hand = realHand(u, { side: 'R', size: 0.49, skin: 'light', sleeve: 0x2b3148, cuff: 0xf2f2ee, arm: 0.6 }); group.add(hand.group);
  const pen = fountainPen(u, LONG); pen.scale.setScalar(BIG); group.add(pen);
  const fingers = X.clone().multiplyScalar(-0.75).addScaledVector(U, 0.66);
  // the pen's own direction (nib to end) and the hand's thumb side, in the hand's frame, for showing it
  const dHand = V(0.249, -0.212, -0.535).normalize(), vHand = V(1, 0.05, 0.12);
  const qWrite = new THREE.Quaternion(), qShow = new THREE.Quaternion(), q = new THREE.Quaternion(), m = new THREE.Matrix4();
  const axisShow = V(), Y = V(), Z = V(), elbow = V(), nib = V();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const down = EASE.smooth(between(v, 0, 0.9)), up = EASE.smooth(between(v, 4.7, 5.6)), show = 1 - down + up;   // 1 shown, 0 writing
    // writing: s along the line
    const w = between(v, 1.15, 4.7), s = lerp(w, EASE.smooth(w), 0.45);
    ink.uniforms.uDrawn.value = v < 0.9 ? -1 : s;
    ink.uniforms.uWet.value = 1 - between(v, 4.8, 6.4);
    ink.uniforms.uAlpha.value = 1 - EASE.smooth(between(v, 8.4, 9.4));
    // shown: the pen leans up to the right and turns a little, back where it began at the loop's end
    const k = between(v < 1 ? v + LOOP : v, 5.6, LOOP), turn = v > 5.6 ? Math.sin(2 * Math.PI * k) : 0;
    const lean = 0.56 + 0.12 * turn; axisShow.set(Math.cos(lean), Math.sin(lean), 0.16 * turn).normalize();
    qShow.setFromRotationMatrix(basis(axisShow, V(-0.18 * turn, 0, 1)).multiply(basis(dHand, vHand).transpose()));
    hand.pose(hand.pen());
    const at = written(s);
    hand.placePen({ at, fingers, up: N }); qWrite.copy(hand.group.quaternion);
    nib.copy(down < 1 ? written(0) : at);
    const shown = L(0.42, 0.22, 0.42);
    nib.lerp(shown, show).addScaledVector(N, 0.07 * u * Math.sin(Math.PI * show));
    q.copy(qWrite).slerp(qShow, show); m.makeRotationFromQuaternion(q);
    Y.set(0, 1, 0).applyMatrix4(m); Z.set(0, 0, 1).applyMatrix4(m);
    hand.place({ by: 'wrist', at: [0, 0, 0], fingers: Y, palm: Z });
    const wrist = nib.clone().sub(hand.penLine().to);
    // the forearm comes on behind the fingers, a little low and off to the right
    elbow.copy(wrist).addScaledVector(Y, -0.6 * u).add(V(0.12, -0.1, 0.04).multiplyScalar(u)).addScaledVector(N, 0.08 * u * (1 - show));
    hand.place({ by: 'wrist', at: wrist, fingers: Y, palm: Z, elbow });
    // the pen along the hand's line, the nib's top away from the paper, toward the viewer when shown
    const line = hand.penLine(), axis = line.from.sub(line.to).normalize(), face = N.clone().lerp(V(0.7 * turn, 0, 1), show);
    face.addScaledVector(axis, -face.dot(axis)).normalize();
    pen.position.copy(line.to); pen.quaternion.setFromRotationMatrix(m.makeBasis(V().crossVectors(axis, face), axis, face));
  } };
}
export const SCENES = { 'q-pen-ink': make };
