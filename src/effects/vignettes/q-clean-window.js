// 綺麗 clean; beautiful (w1591900), 窓がとても綺麗になりました: a tall old window in a dim room, blind with grey dirt. A right
// hand wipes it with a yellow cloth; where the cloth passes, a sunny garden (pond, red bridge, cherry blossom) shows.
// Loop 10 s: dirty 0-0.9, three sweeps on the right 0.9-3.55, half and half held to 4.5, two sweeps on the left
// 4.5-6.35, the clean window with light on the floor, petals and a glint 6.6-9.0, the dirt grows back 9.0-10.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { glow, fader } from './scene-kit.js';
import { PW, PH, PX, PY, PZ, SPANS, pane, window_, cloth, floor } from './q-clean-window-parts.js';

const LOOP = 10;
const smooth = (k) => k * k * (3 - 2 * k);
// where the cloth is at second v (pane coords) and how far it is off the glass (0..1)
function clothAt(v) {
  const home = [0.47, 0.06], keys = [{ t: 0.15, p: home }];
  for (const s of SPANS) keys.push({ t: s.t0, p: [s.list[0].a.x, s.list[0].a.y], sweep: s }, { t: s.t1, p: [s.list.at(-1).b.x, s.list.at(-1).b.y] });
  keys.splice(7, 0, { t: 3.95, p: [0.44, 0.1] });       // out of the way while half and half is looked at
  keys.push({ t: 7.0, p: home });
  for (const s of SPANS) if (v >= s.t0 && v <= s.t1) { const g = s.list.find((g) => v <= g.t1) ?? s.list.at(-1), k = between(v, g.t0, g.t1); return { x: lerp(g.a.x, g.b.x, k), y: lerp(g.a.y, g.b.y, k), off: 0 }; }
  let i = 0; while (i < keys.length - 2 && v > keys[i + 1].t) i++;
  const a = keys[i], b = keys[i + 1], k = smooth(between(v, a.t, b.t));
  return { x: lerp(a.p[0], b.p[0], k), y: lerp(a.p[1], b.p[1], k), off: Math.sin(Math.PI * k) * 0.8 + (a.p === home || b.p === home ? 0.2 : 0) };
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const glass = pane(u); glass.position.copy(L(PX, PY + PH / 2, PZ + 0.006)); group.add(glass);
  const win = window_(u); win.g.position.copy(L(0, 0, 0)); group.add(win.g);
  const fl = floor(u); fl.g.position.copy(L(0.8, 0.075, 0.12)); fl.g.rotation.x = 0.3; group.add(fl.g);
  const hand = realHand(u, { side: 'R', size: 0.27, skin: 'light', sleeve: 0x2f4a6e, cuff: 0xe8e4da, arm: 0.42 }); group.add(hand.group);
  const rag = cloth(u); group.add(rag);
  const halo = glow(u, { color: 0xffe3b0, w: 1.05, h: 1.1 }); halo.position.copy(L(PX, PY + PH / 2, PZ + 0.07)); group.add(halo);
  const showHand = fader(hand.group), showRag = fader(rag);
  const dim = new THREE.Color(0x9a988f), bright = new THREE.Color(0xf4efe2), wallDim = new THREE.Color(0x3c3e48), wallLit = new THREE.Color(0x6a6058);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const m = glass.material.uniforms, back = smooth(between(v, 9.0, 9.95));
    m.v.value = v; m.back.value = back; m.rest.value = smooth(between(v, 6.35, 6.9));
    const lit = (0.45 * between(v, 1, 3.5) + 0.55 * between(v, 4.6, 6.6)) * (1 - back);
    fl.light.uniforms.k.value = lit * lit; win.paint.color.copy(dim).lerp(bright, lit); win.wallMat.uniforms.c.value.copy(wallDim).lerp(wallLit, lit);
    halo.set(0.16 * EASE.smooth(between(v, 6, 7.2)) * (1 - back), v / LOOP);
    const c = clothAt(v), at = L(PX + c.x, PY + c.y, PZ + 0.05 + c.off * 0.09);
    rag.position.copy(at); rag.rotation.z = 0.3 + c.x * 1.2;
    const elbow = at.clone().add(new THREE.Vector3(0.2 * u, -0.34 * u, 0.17 * u));
    hand.pose('flat', 'relaxed', 0.3);
    hand.place({ at: at.clone().add(new THREE.Vector3(0.03 * u, -0.035 * u, 0.034 * u)), by: 'palm', fingers: [-0.45 + c.x * 0.3, 0.86, -0.12], palm: [0, 0, -1], elbow });
    const see = smooth(between(v, 0.15, 0.6)) * (1 - smooth(between(v, 6.55, 7.05)));
    showHand(see); showRag(see);
  } };
}
export const SCENES = { 'q-clean-window': make };
