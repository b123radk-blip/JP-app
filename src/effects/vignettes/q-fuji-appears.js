// 見える to be seen (w1259140): from a dark inn room, a wide open window full of white fog: nothing to see. The fog
// thins from below (reeds 1.0 s, firs 2.2 s), a pink snow tip shows high up (3.1 s), the last veil slides away (4.0 s)
// and the whole of Fuji stands there with its mirror image; the cat lifts its head (4.6 s), the sun gilds the snow
// (5.2 s). Held clear until 8.1 s, then new fog rolls in from the right and by 10 s all is white again.
import * as THREE from 'three';
import { acts, timeline, lerp } from './timeline.js';
import { places } from './helpers.js';
import { steam } from './scene-kit.js';
import { view, room, bowl, cat } from './q-fuji-appears-parts.js';

const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const pane = view(u); pane.position.copy(L(0.82, 0.25 + 0.43, -0.025)); group.add(pane);
  const inn = room(u); inn.position.copy(L(0.82, 0, 0)); group.add(inn);
  const tea = bowl(u); tea.position.copy(L(0.46, 0.247, 0.085)); tea.scale.setScalar(1.15); group.add(tea);
  const air = steam(u, { w: 0.07, h: 0.17, n: 2 }); air.position.copy(L(0.46, 0.32, 0.09)); group.add(air);
  const kitty = cat(u); kitty.group.position.copy(L(1.16, 0.244, 0.085)); kitty.group.scale.setScalar(1.3); group.add(kitty.group);
  const U = pane.material.uniforms;
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const T = timeline(v, { low: [0.9, 1.3], mid: [2.2, 1.0], tip: [3.0, 0.8], veil: [3.9, 1.3], gold: [5.2, 1.3],
      back: [8.1, 1.7], wake: [4.5, 0.8], look: [4.8, 0.8], doze: [8.5, 1.1] });
    U.uT.value = v;
    U.uLevel.value = lerp(lerp(-0.16, 0.2, T.low), 0.37, T.mid);
    U.uVeil.value = lerp(-1.0, 0.85, T.veil);
    U.uTip.value = T.tip;
    U.uNew.value = lerp(0.82, -0.86, T.back);
    U.uGold.value = T.gold * (v < 9.9 ? 1 : 0);
    const up = T.wake - T.doze, turn = T.look - T.doze, breath = Math.sin(v / LOOP * Math.PI * 6);
    kitty.head.position.set(-0.084 * u, (lerp(0.056, 0.128, up) + 0.002 * breath * (1 - up)) * u, lerp(0.045, 0.028, up) * u);
    kitty.head.rotation.set(lerp(0.2, -0.32, up), lerp(-0.15, -1.75, turn), lerp(0.16, 0, up), 'YXZ');
    kitty.eyesShut.visible = up < 0.45; kitty.eyesOpen.visible = up >= 0.45;
    air.set(0.8, v / LOOP);
  } };
}
export const SCENES = { 'q-fuji-appears': make };
