// 弾く "to play (a stringed instrument)": a woman stands holding a guitar, sweeps her right hand down over the
// strings every 0.8 s, and a golden note pops out and floats up with every sweep. A small dog beside her bounces with
// every sweep, and at the last note the dog leaps for joy while she turns her head to look at it.
//   q-play-strings  弾く: a woman strums a guitar, golden notes float up with every sweep and a dog bounces and leaps along
// Beats (loop 8.4 s): 0-1.05 rest; 1.05/1.85/2.65/3.45/4.25/5.05 sweeps (0.3 s down 0.07 u, 0.3 s back up);
// dog hops 0.04 u at 1.15/1.95/2.75/3.55/4.35/5.15 (0.3 s each); notes n1-n6 pop at 1.55/2.35/3.15/3.95/4.75/5.55,
// rise 0.44 u and fade over 2.0 s; at 5.7 s the dog leaps 0.08 u and a second 0.06 u at 6.3 s; 5.85-6.9 s she turns
// her head toward the dog; 7.6-7.75 right hand drops back; 7.75-8.4 rest, loop closes.
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { actor } from './model-kit.js';
import { createModel } from '../models.js';
import { NOTE } from './q-music.js';
import { between } from './helpers.js';
import { OBJECTS } from '../pieces/objects/index.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';
import { ADULT } from './q-common.js';

const D = Math.PI / 180;
const W = new THREE.Vector3(), W2 = new THREE.Vector3();

function playStrings(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), floor = B.minY;
  const p = actor('gal2', ADULT * u);
  const dog = createModel('dog', { height: 0.45 * u });
  dog.group.name = 'dog';
  const gtr = OBJECTS['guitar'](u);
  gtr.name = 'guitar';
  gtr.position.set(B.maxX + 0.44 * u, B.minY + 0.50 * u, 0.25 * u);
  gtr.rotation.z = 35 * D;
  const notes = [];
  for (let i = 0; i < 6; i++) {
    const n = solidProp(NOTE(u, 0.9), 0.3);
    n.material.color.setHex(0xffd030);
    n.name = `n${i + 1}`;
    n.userData.flies = true;
    n.visible = false;
    group.add(n);
    notes.push(n);
  }
  group.add(p.group, dog.group, gtr);
  const loop = 8.4;
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), pre = A.u < 0, v = pre ? 0 : A.v;
      // the woman
      p.pose('Idle', t);
      p.group.position.set(B.maxX + 0.60 * u, floor, 0.20 * u);
      p.group.rotation.y = 0;
      p.alive(v, { loop, seed: 3, look: W.set(0.34, 0.44, 0.28).multiplyScalar(u).add(new THREE.Vector3(B.maxX, floor, 0)), lookK: inOut(v, 0.6, 0.8, 5.8, 0.6) });
      // she looks at the dog at the payoff
      p.turn('Head', 0, 0.45 * inOut(v, 5.85, 0.4, 6.5, 0.4), 0);
      // left hand on the neck, the whole loop
      p.handTo('L', W.set(0.55, 0.575, 0.30).multiplyScalar(u).add(new THREE.Vector3(B.maxX, floor, 0)), 1);
      // right hand strums
      let s = 0;
      for (const t0 of [1.05, 1.85, 2.65, 3.45, 4.25, 5.05]) {
        if (v >= t0 && v <= t0 + 0.3) s = Math.max(s, (v - t0) / 0.3);
        else if (v >= t0 + 0.3 && v <= t0 + 0.6) s = Math.max(s, (t0 + 0.6 - v) / 0.3);
      }
      const kR = between(v, 0.2, 0.5) * (1 - between(v, 7.6, 0.15));
      p.handTo('R', W.set(0.355 + 0.02 * s, 0.49 - 0.07 * s, 0.30 - 0.01 * s).multiplyScalar(u).add(new THREE.Vector3(B.maxX, floor, 0)), kR);
      // the dog
      dog.pose('idle', t);
      const hop = 0.04 * (bump(v, 1.15, 0.3) + bump(v, 1.95, 0.3) + bump(v, 2.75, 0.3) + bump(v, 3.55, 0.3) + bump(v, 4.35, 0.3) + bump(v, 5.15, 0.3))
        + 0.08 * bump(v, 5.7, 0.55) + 0.06 * bump(v, 6.3, 0.45);
      dog.group.position.set(B.maxX + 0.85 * u, floor + hop, 0.55 * u);
      dog.group.rotation.set(0, -35 * D, 0);
      // the six notes
      for (let i = 0; i < 6; i++) {
        const pi = 1.55 + 0.8 * i, f = (v - pi) / 2.0, k = f > 0 && f < 1 ? Math.sin(Math.PI * f) : 0;
        const n = notes[i];
        n.visible = k > 0.01;
        if (k > 0.01) {
          n.scale.setScalar(k);
          n.position.set(B.maxX + (0.28 + 0.02 * i - 0.06 * f) * u, floor + (0.54 + 0.02 * i + 0.44 * f) * u, floor + (0.28 + 0.02 * f) * u);
        }
      }
    },
  };
}

export const SCENES = { 'q-play-strings': playStrings };