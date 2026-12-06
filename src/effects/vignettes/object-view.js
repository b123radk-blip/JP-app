// One object from the object library alone, to the right of the kanji (object tasks and scripts/object-check.mjs; not
// for cards): { "type": "object-view", "name": "shoe", "yaw": 0, "tilt": 0, "spin": false, "size": 1, "at": [0.6, 0, 0],
// "center": false, "opts": {} }. spin: one full turn per loop (the picture questions see it from several sides);
// center: on the kanji's own spot (the checks hide the kanji), so the camera looks straight at it and no view is skewed;
// opts: passed to the object (a state such as { "on": 1 }); show: k times bigger about its base (small real-size things).
import * as THREE from 'three';
import { acts } from './timeline.js';
import { OBJECTS } from '../pieces/objects/index.js';

const D = Math.PI / 180;
function objectView(ctx, spec, stage) {
  const u = stage.u, B = stage.box, group = new THREE.Group(), loop = spec.loop ?? 8, holder = new THREE.Group();
  const make = OBJECTS[spec.name];
  let obj = null;
  try { obj = make ? make(u, spec.opts ?? {}) : null; } catch (e) { console.error(`object ${spec.name}: ${e.message}`); }
  if (!obj) { console.error(`object-view: no object "${spec.name}" in src/effects/pieces/objects/index.js`); obj = new THREE.Group(); }
  obj.name = spec.name || 'object';
  holder.add(obj); group.add(holder);
  // show: drawn k times bigger about its own base (a cup at real size is a few pixels): object tasks' pictures only
  holder.scale.setScalar(spec.show ?? 1);
  if (spec.center && !spec.at) holder.position.set((B.minX + B.maxX) / 2, B.minY, 0);
  else { const at = spec.at ?? [0.6, 0, 0]; holder.position.set(B.maxX + at[0] * u, B.minY + at[1] * u, at[2] * u); }
  return { group, step(t) {
    const { v } = acts(ctx, t, loop);
    holder.rotation.set((spec.tilt ?? 0) * D, (spec.yaw ?? 0) * D + (spec.spin ? (2 * Math.PI * Math.max(0, v)) / loop : 0), 0, 'YXZ');
  } };
}
export const SCENES = { 'object-view': objectView };
