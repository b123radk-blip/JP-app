// あれ that over there (w1000580): a still life. A long table runs back to an arched window niche in the dusk; on its sill,
// far off and small, one pear. Both hands are on our side: the listener's lies on the near edge, ours reaches up and away
// and points; the light comes up far off, on that pear. Loop 9 s: point 0.5-1.8, light 1.7-2.8, a second reach 3.2,
// hold to 7.4, away 7.6-8.8.
import { acts, bump, inOut } from './timeline.js';
import { between } from './helpers.js';
import { pear, softDisc } from './q-this-pear-parts.js';
import { glow, mist } from './scene-kit.js';
import { V, ss, stillSet, speaker, listener, longTable, niche, FAR } from './q-that-pear-parts.js';

const LOOP = 9, H = 0.14;

function make(ctx, spec, stage) {
  const S = stillSet(ctx, stage, { top: longTable, wall: 0x17101a }), { u, group, set, L } = S;
  const win = niche(u); set.add(win);
  const at = (m, x, y, z) => { m.position.set(x * u, y * u, z * u); set.add(m); return m; };
  const halo = at(glow(u, { color: 0xffb45a, w: 0.5, h: 0.5 }), FAR.x, FAR.y + 0.08, FAR.z - 0.025);
  const thing = at(pear(H * u, 'pear'), FAR.x, FAR.y - 0.004, FAR.z + 0.005);
  const shade = at(softDisc(0.16 * u, 0.07 * u, 0x050201, 'shadow', { core: 0.3, opacity: 0.8 }), FAR.x + 0.015, FAR.y + 0.002, FAR.z + 0.01); shade.rotation.x = -Math.PI / 2;
  const haze = at(mist(u, { color: 0x6a5578, w: 0.8, h: 0.2 }), 0.6, 0.55, -0.24);
  const spill = at(softDisc(0.3 * u, 0.62 * u, 0xc8783a, 'spill', { add: true, core: 0.05, opacity: 0 }), 0.62, 0.492, -0.17); spill.rotation.x = -Math.PI / 2 + Math.atan(0.45 / 0.67);
  const them = listener(u, { glow: 0.05, sleeve: 0x8d8068, cuff: 0xa89f8c }); group.add(them.group);
  const me = speaker(u, { glow: 0.02 }); group.add(me.group);
  const lie = L(0.6, 0.262, 0.15);
  const goal = L(FAR.x, FAR.y + 0.07, FAR.z), far = L(1.1, 0.37, 0.24), low = L(1.2, 0.29, 0.3);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, go = (a, b) => ss(between(v, a, b));
    const k = go(0.5, 1.7) * (1 - go(7.6, 8.8)), reach = inOut(v, 3.1, 0.35, 3.6, 0.45);
    const w = low.clone().lerp(far, k); w.y += 0.05 * u * Math.sin(Math.PI * k);
    const aim = goal.clone().sub(w).normalize(), f = V(-0.75, 0.05, -0.66).normalize().lerp(aim, k).normalize();
    w.addScaledVector(aim, 0.045 * u * reach);
    me.pose('relaxed', 'point', go(0.5, 1.2) * (1 - go(8.0, 8.8)));
    me.place({ at: w, by: 'wrist', fingers: f, palm: [-0.55, -0.82, 0], elbow: w.clone().addScaledVector(f, -0.4 * u).add(V(0.08 * u, -0.14 * u, 0.04 * u)) });
    them.pose('rest', 'relaxed', 0.55 * bump(v, 2.2, 1.0));
    them.place({ at: lie, by: 'palm', fingers: [0.42, 0.52, -0.74], palm: [-0.05, -0.82, -0.57], elbow: lie.clone().add(V(-0.4 * u, -0.15 * u, 0.37 * u)) });
    const light = go(1.7, 2.8) * (1 - go(7.7, 8.8)), breathe = 1 + 0.08 * Math.sin(2 * Math.PI * 3 * v / LOOP);
    thing.userData.skin.uLight.value = 1.3 * light; thing.userData.skin.uDim.value = 0.5 * (1 - light);
    halo.set(0.55 * light * breathe); win.userData.U.uK.value = light; spill.material.uniforms.uA.value = 0.3 * light;
    haze.set(0.35, v / LOOP);
  } };
}
export const SCENES = { 'q-far-pear': make };
