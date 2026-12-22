// 顔 face: a blank yellow ball floats; eye, eye, nose, mouth and two ears fly in and stick on its front; it smiles wider, blinks and winks (loop 8 s)
import * as THREE from 'three';
import { acts, timeline, inOut } from './timeline.js';
import { places } from './helpers.js';
import { OBJECTS } from '../pieces/objects/index.js';
function faceScene(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const mk = (name, obj) => { const p = OBJECTS[obj](u); p.name = name; p.traverse((m) => { if (m.isMesh) m.userData.flies = true; }); group.add(p); return p; };
  const ball = mk('ball', 'face-ball'), eyeL = mk('eyeL', 'face-eye'), eyeR = mk('eyeR', 'face-eye');
  const nose = mk('nose', 'face-nose'), mouth = mk('mouth', 'face-mouth');
  const earL = mk('earL', 'face-ear'), earR = mk('earR', 'face-ear');
  const loop = 8;
  const hid = (v, ...ws) => ws.some(([a, b]) => v >= a && v <= b);
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.v < 0 ? -1 : A.v;
    const T = timeline(v, { eyeL: [1.0, 0.4, 'out'], eyeR: [1.8, 0.4, 'out'], nose: [2.6, 0.4, 'out'], mouth: [3.4, 0.4, 'out'], earL: [4.2, 0.4, 'out'], earR: [4.8, 0.4, 'out'] });
    ball.position.copy(L(0.7, 0.2, 0.1));
    eyeL.position.lerpVectors(L(0.15, 0.765, 0.6), L(0.52, 0.595, 0.42), T.eyeL);
    eyeL.visible = !hid(v, [0, 0.98], [6.2, 6.4], [7.7, 8]);
    eyeR.position.lerpVectors(L(1.25, 0.765, 0.6), L(0.88, 0.595, 0.42), T.eyeR);
    eyeR.visible = !hid(v, [0, 1.78], [6.2, 6.4], [6.9, 7.1], [7.7, 8]);
    nose.position.lerpVectors(L(0.7, 0.03, 0.742), L(0.7, 0.45, 0.512), T.nose);
    nose.scale.setScalar(1.15);
    nose.visible = !hid(v, [0, 2.58], [7.7, 8]);
    mouth.position.lerpVectors(L(0.7, 1.07, 0.65), L(0.7, 0.34, 0.46), T.mouth);
    mouth.visible = !hid(v, [0, 3.38], [7.7, 8]);
    mouth.scale.x = 1 + 0.15 * inOut(v, 6.0, 0.2, 7.5, 0.2);
    earL.position.lerpVectors(L(0.08, 0.44, 0.55), L(0.3, 0.44, 0.3), T.earL);
    earL.visible = !hid(v, [0, 4.18], [7.7, 8]);
    earR.position.lerpVectors(L(1.34, 0.44, 0.55), L(1.14, 0.44, 0.32), T.earR);
    earR.visible = !hid(v, [0, 4.78], [7.7, 8]);
  } };
}
export const SCENES = { 'q-face': faceScene };
