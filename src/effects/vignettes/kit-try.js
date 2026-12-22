// A planner's dry run of kit calls on the real model (scripts/kit-try.mjs; not for cards). The recipe carries code:
//   { "type": "kit-try", "who": "grandpa", "h": "ADULT", "at": [0.7, 0, 0], "turn": -40, "loop": 8,
//     "setup": "p.cup = solidProp([[G.cyl(0.04*u, 0.04*u, 0.1*u), 0xffffff]]); p.cup.name = 'cup'; group.add(p.cup);",
//     "step": "a.pose('Idle', t); a.nod(1, v);" }
// setup runs once and step every frame, with a (the actor), p (your props), group, u, v (seconds into the loop), t,
// W(x, y, z) (a point in u -> world), and the kit: THREE, G, solidProp, many, burst, DROP, PUFF, timeline, inOut,
// between, bump, lerp, rand, pop, and K (every ready-made prop: K.teacup(u), K.bucket(u), K.ball(u, { r }) ...),
// mark(name, worldPoint) (a dot the report measures hands against: mark('aim', target) shows where a reach fell short). The script measures what the calls really did (bones, props, sizes, hand gaps).
import * as THREE from 'three';
import { acts, timeline, inOut, bump, lerp, rand } from './timeline.js';
import { actor } from './model-kit.js';
import { solidProp } from '../pieces/kit-rig.js';
import { G, merge, mesh, solid } from '../pieces/shape-kit.js';
import { smooth, clamp01 } from '../pieces/util.js';
import { many, burst, DROP, PUFF } from '../pieces/kit-things.js';
import { between } from './helpers.js';
import * as PROPS from '../pieces/kit-props.js';
import * as THINGS from '../pieces/kit-things.js';
import { ADULT, TEEN, KID, pop } from './q-common.js';

import { weather } from './kit-weather.js';
import { OBJECTS } from '../pieces/objects/index.js';
const SIZES = { ADULT, TEEN, KID }, D = Math.PI / 180, K = { ...PROPS, ...THINGS };

function kitTry(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), loop = spec.loop ?? 8, p = {};
  const a = spec.who ? actor(spec.who, (SIZES[spec.h] ?? spec.h ?? ADULT) * u) : null;
  if (a) group.add(a.group);
  globalThis.__kitError = null;
  const L = (x, y, z) => new THREE.Vector3(B.maxX + x * u, B.minY + y * u, z * u);   // plan point -> the group's space
  const W = (x, y, z) => { group.updateWorldMatrix(true, false); return group.localToWorld(L(x, y, z)); };   // -> world
  const zero = solidProp([[G.sphere(0.001 * u), 0]]); zero.name = 'kit origin'; zero.position.copy(L(0, 0, 0));
  group.add(zero);                                    // W(0, 0, 0): the report gives positions from here (plan coordinates)
  const marks = {};
  const mark = (name, v) => {                         // a tiny named dot at a world point: the report gives hand gaps to it
    if (!marks[name]) { marks[name] = solidProp([[G.sphere(0.01 * u), 0xff00ff]]); marks[name].name = `mark ${name}`; group.add(marks[name]); }
    marks[name].position.copy(group.worldToLocal(v.clone()));
  };
  const names = ['THREE', 'G', 'merge', 'mesh', 'solid', 'smooth', 'clamp01', 'L', 'solidProp', 'many', 'burst', 'DROP', 'PUFF', 'timeline', 'inOut', 'between', 'bump', 'lerp', 'rand', 'pop', 'a', 'p', 'group', 'u', 'W', 'D', 'K', 'OBJECTS', 'weather', 'mark'];
  const lib = [THREE, G, merge, mesh, solid, smooth, clamp01, L, solidProp, many, burst, DROP, PUFF, timeline, inOut, between, bump, lerp, rand, pop, a, p, group, u, W, D, K, OBJECTS, weather, mark];
  // eslint-disable-next-line no-new-func
  const fail = (part, e) => { if (!globalThis.__kitError) globalThis.__kitError = `${part}: ${e.message}`; };
  try { new Function(...names, spec.setup ?? '')(...lib); } catch (e) { fail('setup', e); }
  let step = () => {};
  try { step = new Function(...names, 'v', 't', spec.step ?? (a ? "a.pose('Idle', t);" : '')); } catch (e) { fail('step', e); }
  return {
    group,
    step(t) {
      const A = acts(ctx, t, loop), v = A.v < 0 ? 0 : A.v;
      if (a) { const [x, y, z] = spec.at ?? [0.7, 0, 0]; a.group.position.copy(L(x, y, z)); a.group.rotation.y = (spec.turn ?? 0) * D; }
      group.updateWorldMatrix(true, true);
      try { step(...lib, v, t); } catch (e) { fail(`step at t=${t.toFixed(2)}`, e); }
    },
  };
}

export const SCENES = { 'kit-try': kitTry };
