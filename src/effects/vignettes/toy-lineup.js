// Review sheet of the toy characters (toy-people.js), not for cards. page: 1 ages, 2 hair, 3 outfits, 4 faces,
// 5 arm poses, 6 walk / sit / lean / hop, 7 dog; yaw turns everyone (0 front, 0.7 three-quarter, 1.57 side).
import * as THREE from 'three';
import { toy, toyDog } from './toy-people.js';
import { G } from '../pieces/shape-kit.js';
import { solidProp } from '../pieces/kit-rig.js';

const FACES = ['neutral', 'smile', 'happy', 'surprised', 'sad', 'worried', 'thinking', 'angry-effort', 'sleepy', 'asleep'];

function lineup(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), page = spec.page ?? 1, yaw = spec.yaw ?? 0, steps = [];
  if (stage.glyph) stage.glyph.visible = false;
  const cx = -stage.group.position.x, cy = -stage.group.position.y;       // the middle of the card
  const put = (x, y, t, step) => { t.group.position.set(cx + x * u, cy + y * u, 0); t.group.rotation.y = yaw; group.add(t.group); steps.push((time) => { t.reset(); step?.(t, time); }); return t; };
  const seat = (x, y, h) => { const m = solidProp([[G.box(0.2 * u, h, 0.14 * u, 0, h / 2, -0.03 * u), 0x9a6a3a]], 0.3); m.position.set(cx + x * u, cy + y * u, 0); m.rotation.y = yaw; group.add(m); };
  if (page === 1) {
    put(-0.72, -0.45, toy(u, { age: 'child', hair: 'bob', hairColor: 'black', outfit: 'pyjamas' }), (t) => t.face('smile'));
    put(-0.36, -0.45, toy(u, { age: 'child', hair: 'short', outfit: 'uniform', bag: true }), (t) => t.face('happy'));
    put(0.02, -0.45, toy(u, { age: 'adult', hair: 'ponytail', outfit: 'tee' }), (t) => t.face('smile'));
    put(0.42, -0.45, toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'black', outfit: 'suit' }));
    put(0.79, -0.45, toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', glasses: true, mustache: true }), (t) => t.face('smile'));
  } else if (page === 2) {
    const list = [['short', 'brown'], ['bob', 'black'], ['ponytail', 'chestnut'], ['bun', 'grey'], ['sidepart', 'black'], ['curly', 'auburn'], ['bald-with-sides', 'white'], ['long', 'honey']];
    list.forEach(([hair, hairColor], i) => put(-0.57 + (i % 4) * 0.38, i < 4 ? 0.02 : -0.65, toy(u, { hair, hairColor, skin: ['light', 'warm', 'tan', 'brown'][i % 4] }), (t) => t.face('smile')));
  } else if (page === 3) {
    const list = [{ outfit: 'dress', hair: 'ponytail' }, { outfit: 'weddingDress', hair: 'bun', hairColor: 'black', age: 'adult' }, { outfit: 'weddingSuit', hair: 'sidepart', age: 'adult' },
      { outfit: 'uniform', skirt: true, hair: 'long', hairColor: 'black' }, { outfit: 'sweater', skirt: true, age: 'elder', hair: 'curly', hairColor: 'grey', glasses: true }];
    list.forEach((o, i) => put(-0.72 + i * 0.38, -0.45, toy(u, o), (t) => t.face('smile')));
  } else if (page === 4) {
    FACES.forEach((name, i) => put(-0.68 + (i % 5) * 0.34, i < 5 ? -0.02 : -0.62, toy(u, { hair: i % 2 ? 'bob' : 'short', hairColor: i % 2 ? 'black' : 'brown' }), (t) => t.face(name)));
  } else if (page === 5) {
    const poses = [[[0.14, 0.14, 0.02], [-0.14, 0.14, 0.02]], [[0.24, 0.5, 0.04], [-0.24, 0.5, 0.04]], [[0.07, 0.27, 0.2], [-0.07, 0.27, 0.2]], [[-0.05, 0.27, 0.13], [0.05, 0.25, 0.14]], [[0.14, 0.14, 0], [-0.04, 0.41, 0.15]]];
    const ages = ['child', 'adult', 'child', 'adult', 'child'];
    poses.forEach((p, i) => {
      const up = ages[i] === 'adult' ? 1.6 : 1;
      const t = put(-0.72 + i * 0.38, -0.45, toy(u, { age: ages[i], outfit: ['tee', 'sweater', 'tee', 'suit', 'dress'][i] }), (d) => { d.face('smile'); d.arm('L', [p[0][0] * u * up, p[0][1] * u * up, p[0][2] * u * up], 1); d.arm('R', [p[1][0] * u * up, p[1][1] * u * up, p[1][2] * u * up], 1); });
      const prop = solidProp([[G.sphere(0.042 * u), 0x3fbf5a]], 0.3); t.group.add(prop);
      steps.push(() => { if (i === 4) t.handPos('R', prop.position); else prop.visible = false; });
    });
  } else if (page === 6) {
    put(-0.72, -0.45, toy(u, { outfit: 'tee', shorts: true }), (t, time) => t.legs(time, 1));
    put(-0.34, -0.45, toy(u, { age: 'adult', outfit: 'dress', hair: 'long' }), (t, time) => t.legs(time, 1));
    seat(0.04, -0.45, 0.11 * u); put(0.04, -0.45, toy(u, { outfit: 'pyjamas' }), (t) => { t.sit(1, 0.11 * u); t.face('sleepy'); });
    seat(0.42, -0.45, 0.2 * u); put(0.42, -0.45, toy(u, { age: 'adult', outfit: 'weddingDress', hair: 'bun' }), (t) => { t.sit(1, 0.2 * u); t.face('smile'); });
    put(0.8, -0.45, toy(u, { age: 'elder', outfit: 'suit', hair: 'sidepart' }), (t) => { t.lean(0.35, 0); t.look(0.4, 0.2); });
    put(0.55, 0.25, toy(u, { outfit: 'sweater', hair: 'curly' }), (t) => { t.hop(0.08 * u); t.face('happy'); t.arm('L', [0.25 * u, 0.5 * u, 0], 1); t.arm('R', [-0.25 * u, 0.5 * u, 0], 1); });
  } else if (page === 7) {
    put(-0.6, -0.3, toyDog(u), (d, time) => { d.wag(time, 1); d.face('happy'); });
    put(-0.15, -0.3, toyDog(u), (d, time) => { d.walk(time, 1); });
    put(0.3, -0.3, toyDog(u), (d, time) => { d.sit(1); d.wag(time, 1); d.look(0.3, 0.15, 0.2); });
    put(0.72, -0.3, toyDog(u, { coat: 0x6a5248 }), (d) => { d.face('asleep'); d.sit(1); d.look(0, -0.3); });
    put(-0.3, 0.2, toyDog(u), (d) => { d.face('surprised'); });
    put(0.3, 0.2, toyDog(u), (d) => { d.face('sad'); d.look(0, -0.2); });
  }
  return { group, step(t) { for (const s of steps) s(t); } };
}
export const SCENES = { 'toy-lineup': lineup };
