// 眼鏡 (plan 020, card w1577670): an old man peers at the kanji, but it wobbles, blurry; he puts his glasses on and it
// goes still and sharp; he nods, then takes them off and it wobbles again - glasses help you see. Loop 8 s: 0-1.4 Idle,
// he holds the glasses by their hinges in front of his chest (its middle at (0.56, 0.465, 0.16)) and leans his head
// toward the kanji, squinting, while every stroke jiggles; 1.4-2.5 both hands lift them up to his face (the group's
// position lerps and its quaternion slerps from the chest place to the onEyes place); 2.5-2.6 they settle exactly on
// his eyes and the kanji stops wobbling; 2.6-3.0 both hands let go and drop to his sides, and from then to 6.0 the
// glasses follow his head; 3.0-3.4 a small white four-point star flashes on his left lens and fades; 3.4-5.2 he looks
// at the kanji, pleased, and nods twice; 5.2-6.0 both hands come back up to the hinges; 6.0-7.0 he takes the glasses
// off, his hands with them, and the kanji starts wobbling again from 6.4; 7.0-8.0 Idle holding them at his chest, so
// the loop ends where it began. The glasses are sized from his measured eyes (who.shape().eyes) and worn with
// who.onEyes every frame they are on his face, after every head move; each ring holds a pale transparent glass disc
// (lenses-glass, opacity 0.22) so his eyes stay visible through them; held, a hinge rests against each palm (grip),
// never inside a fist.
import * as THREE from 'three';
import { acts, inOut, bump, rand } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { burst } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { between } from './helpers.js';
import { pop, ADULT } from './q-common.js';

const W = new THREE.Vector3(), P = new THREE.Vector3(), N = new THREE.Vector3(), WS = new THREE.Vector3(), Q0 = new THREE.Quaternion();

function glasses(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY, hu = ADULT * u;
  const X = (x) => B.maxX + x * u;
  const who = actor('grandpa', hu), e = who.shape().eyes;
  group.add(who.group);
  // the glasses, sized from his face: two rings 0.27 · e.apart apart, a bridge, a hinge piece out to the side of his
  // face (e.half), and an arm running straight back from each hinge to his ear. Pivot: the middle between the lenses.
  const lr = 0.25 * e.apart * hu, lx = 0.27 * e.apart * hu, hx = e.half * hu, wr = 0.02 * hu, arm = (e.z - who.shape().mid.z + 0.02) * hu;
  const lenses = solidProp([
    [G.torus(lr, 0.014 * hu, Math.PI * 2, lx, 0, 0), 0x202020],
    [G.torus(lr, 0.014 * hu, Math.PI * 2, -lx, 0, 0), 0x202020],
    [G.box(2 * (lx - lr) + wr, wr, wr, 0, 0.6 * lr, 0), 0x202020],
    [G.box(hx - lx - lr, wr, wr, (hx + lx + lr) / 2, 0, 0), 0x202020],
    [G.box(hx - lx - lr, wr, wr, -(hx + lx + lr) / 2, 0, 0), 0x202020],
  ], 0.4);
  lenses.name = 'lenses';
  // the glass in the rings: a pale transparent disc each (opacity under 0.3, so it never reads as covering the eyes)
  const glass = solidProp([[G.cyl(lr + 0.006 * hu, lr + 0.006 * hu, 0.002 * hu, lx, 0, 0, Math.PI / 2), 0xcfe4f2], [G.cyl(lr + 0.006 * hu, lr + 0.006 * hu, 0.002 * hu, -lx, 0, 0, Math.PI / 2), 0xcfe4f2]], 0.3);
  glass.name = 'lenses-glass'; glass.material.transparent = true; glass.material.opacity = 0.22; glass.material.depthWrite = false;
  const arms = solidProp([
    [G.box(wr, wr, arm, hx, 0, -arm / 2), 0x202020],
    [G.box(wr, wr, arm, -hx, 0, -arm / 2), 0x202020],
  ], 0.4);
  arms.name = 'arms';
  const gl = new THREE.Group(); gl.name = 'glasses'; gl.add(lenses, glass, arms);
  const onEye = new THREE.Object3D(), glint = burst(u, { n: 4, s: 0.07, color: 0xffffff });
  group.add(gl, onEye, glint);
  const HP = new THREE.Vector3(X(0.56), floor + 0.465 * u, 0.16 * u), r = 0.01 * u, loop = 8;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.u < 0 ? 0 : A.v;
      who.pose('Idle', t);
      who.group.position.set(X(0.55), floor, 0);
      // he squints at the kanji: his head leans toward it and a little forward (0-2.6); then he nods twice, pleased
      const look = between(v, 0.2, 0.9) * (1 - between(v, 2.0, 2.6));
      who.turn('Head', 0.14 * look, -0.3 * look);
      who.nod(between(v, 3.4, 3.6) * (1 - between(v, 5.0, 5.2)), t);
      // the glasses: onEyes puts their pivot in front of the middle of his eyes and turns them with his head (after every
      // head move); inOut carries them from the chest place up to his face (1.4-2.5) and back down again (6.0-7.0)
      who.onEyes(onEye, group, { out: 0.024 });
      const k = inOut(v, 1.4, 1.1, 6.0, 1.0);
      gl.position.lerpVectors(HP, onEye.position, k);
      gl.quaternion.slerpQuaternions(Q0, onEye.quaternion, k);
      // both hands hold the hinges, the palms against them from outside (never inside the frame): 0-2.6 and 5.2-8.0
      const gk = 1 - between(v, 2.6, 3.0) + between(v, 5.2, 6.0);
      if (gk > 0) {
        const ws = group.getWorldScale(WS).y;
        for (const s of ['L', 'R']) {
          const d = s === 'L' ? 1 : -1;
          const C = gl.localToWorld(W.set(d * hx, 0, 0));
          who.grip(s, C, N.set(-d, 0, 0).transformDirection(gl.matrixWorld), r * ws, gk, { out: 0.3, down: 0.4 });
        }
      }
      // a glint on his left lens (the learner's right), just after they are on
      const gp = group.worldToLocal(gl.localToWorld(P.set(lx + 0.6 * lr, 0.6 * lr, 0.03 * u)));
      pop(glint, bump(v, 3.0, 0.4), gp.x, gp.y, gp.z);
      // the kanji wobbles while he cannot see it well: every stroke jiggles, each with its own phase (0-2.6, again from 6.4)
      const j = A.u < 0 ? 0 : Math.max(1 - between(v, 2.4, 2.6), between(v, 6.4, 6.6)) * 0.015 * u;
      for (let si = 0; si < ctx.strokes.length; si++) stage.offset(si, j * Math.sin(2 * Math.PI * 5 * v + 6.28 * rand(si, 0)), j * Math.cos(2 * Math.PI * 6 * v + 6.28 * rand(si, 1)), 0);
    },
  };
}

export const SCENES = { 'q-glasses': glasses };