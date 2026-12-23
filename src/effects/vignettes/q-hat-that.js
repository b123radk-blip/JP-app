// その that (w1006830): in the hat shop the shopkeeper holds a red felt hat and brushes it. The woman, a clear gap away,
// points across the counter at the hat in HIS hands. He puts the brush down, looks at the hat, lifts it: this one? She
// nods, still pointing. Loop 9 s: 0 brushing, 1.6 she points, 2.4 brush down, 3.4 he looks, 4 lifts, 4.6 nod,
// 5..7.9 hold, 7.9..9 everything runs back.
import * as THREE from 'three';
import { acts, inOut, bump, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { G } from '../pieces/shape-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { glow } from './scene-kit.js';
import { shop, counter, lamp, hat, woman, keeper, inLocal, inScene, forefinger, BRASS } from './q-hat-this-parts.js';

const LOOP = 9, RED = 0xd4262c;
// an arched shop window with the evening outside
function shopWindow(u) {
  const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI, false); s.lineTo(-w / 2, 0); return s; };
  const g = new THREE.Group(); g.name = 'window';
  const sky = new THREE.ShapeGeometry(arch(0.4, 0.62), 32), p = sky.attributes.position, col = [], lo = new THREE.Color(0xffb45c), hi = new THREE.Color(0x70507c), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.copy(lo).lerp(hi, p.getY(i) / 0.62); col.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); sky.scale(u, u, u);
  const pane = new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true })); pane.name = 'window-sky'; g.add(pane);
  const frameShape = arch(0.45, 0.645); frameShape.holes.push(arch(0.39, 0.615).clone());
  const W = 0x3a1c10, list = [[new THREE.ExtrudeGeometry(frameShape, { depth: 0.02, bevelEnabled: false, curveSegments: 32 }).translate(0, -0.012, 0.004), W], [pillow(0.012, 0.6, 0.012, 0.2).translate(0, 0.305, 0.01), W], [pillow(0.4, 0.012, 0.012, 0.2).translate(0, 0.21, 0.01), W], [pillow(0.4, 0.012, 0.012, 0.2).translate(0, 0.41, 0.01), W],
    [pillow(0.49, 0.035, 0.06, 0.25).translate(0, -0.02, 0.02), W], [pillow(0.46, 0.008, 0.065, 0.3).translate(0, 0.0, 0.022), BRASS]];
  // roofs across the street
  for (const [x, w, h] of [[-0.14, 0.11, 0.13], [-0.02, 0.13, 0.19], [0.12, 0.15, 0.11]]) list.push([pillow(w, h, 0.004, 0.15).translate(x, h / 2, 0.003), 0x432a48], [pillow(0.022, 0.028, 0.004, 0.3).translate(x, h * 0.6, 0.006), 0xffd080]);
  g.add(still(u, list, 'window-frame', { glow: 0.2 }));
  return g;
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group), V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  group.add(shop(u, L, { panels: 2 }), counter(u, L, 0.83, 1.46));
  const win = shopWindow(u); win.position.copy(L(0.72, 0.45, -0.405)); group.add(win);
  for (const x of [0.43, 1.2]) { const l = lamp(u); l.position.copy(L(x, 0.95, -0.33)); group.add(l); }
  // hat boxes on the counter's far end
  const box = still(u, [[G.cyl(0.085, 0.085, 0.09, 0, 0.045, 0, 0, 0, 0, 40), 0x2e5a74], [G.cyl(0.091, 0.091, 0.024, 0, 0.094, 0, 0, 0, 0, 40), 0xd8c8a0], [G.cyl(0.062, 0.062, 0.07, 0.008, 0.141, 0, 0, 0, 0, 40), 0xb8866a], [G.cyl(0.067, 0.067, 0.02, 0.008, 0.18, 0, 0, 0, 0, 40), 0x6a3a4a]], 'hat-boxes', { glow: 0.14 });
  box.position.copy(L(1.36, 0.35, -0.06)); group.add(box);

  const her = woman(u), him = keeper(u); group.add(her.group, him.group);
  const tip = forefinger(u, her, 'L');
  const red = hat(u, 'fedora', RED); red.scale.setScalar(1.08); group.add(red);
  const brush = still(u, [[pillow(0.09, 0.028, 0.038, 0.45).translate(0, 0.012, 0), 0xd0a060], [pillow(0.078, 0.024, 0.032, 0.2).translate(0, -0.01, 0), 0x2a1a14]], 'brush', { glow: 0.3 }); group.add(brush);
  const halo = glow(u, { color: 0xffa060, w: 0.6, power: 1.8 }); group.add(halo);
  const REST = L(0.88, 0.374, 0.0);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const point = inOut(v, 1.5, 0.8, 7.9, 0.8), down = inOut(v, 2.3, 0.6, 8.1, 0.6), take = inOut(v, 2.9, 0.6, 7.6, 0.45), lift = inOut(v, 3.9, 0.6, 8.0, 0.8);
    const nod = bump(v, 4.6, 0.45) + bump(v, 5.15, 0.45);
    her.reset(); her.idle(t, LOOP); him.reset(); him.idle(t + 2.4, LOOP);
    her.group.position.copy(L(0.38, 0, 0.08)); her.group.rotation.y = 0.55;
    him.group.position.copy(L(1.1, 0, -0.23)); him.group.rotation.y = -0.4;
    her.face('smile', 0.4 + 0.6 * inOut(v, 4.4, 0.4, 7.9, 0.5)); her.blink(bump(v, 1.1, 0.2) + bump(v, 6.6, 0.2));
    her.look(0.3, -0.06 - 0.2 * nod, 0); her.lean(0.06 * point, 0);
    him.face(v > 4.6 && v < 8 ? 'smile' : 'neutral', inOut(v, 4.6, 0.5, 7.5, 0.5)); him.blink(bump(v, 2.6, 0.2) + bump(v, 6.0, 0.2));
    // he looks down at the hat, then up at her as he offers it
    const peer = inOut(v, 3.2, 0.4, 4.1, 0.5), ask = inOut(v, 4.1, 0.5, 8, 0.6);
    him.look(-0.1 - 0.35 * ask - 0.1 * inOut(v, 2.0, 0.3, 3.0, 0.4), -0.34 * (1 - ask) * (1 - 0.6 * inOut(v, 2.0, 0.3, 3.0, 0.4)) - 0.06 - 0.1 * peer, 0.08 * ask);

    const hp = inScene(him, V(-0.005 - 0.03 * lift, 0.43 + 0.045 * lift, 0.2 + 0.015 * lift));
    red.position.copy(hp); red.rotation.set(0.32 - 0.12 * lift, him.group.rotation.y, -0.05);
    const loc = inLocal(him, hp);
    him.arm('L', loc.clone().add(V(0.152, 0.012, -0.015)), 1);
    // the right hand: brushing over the crown, then it lays the brush on the counter and takes the other side
    const stroke = Math.sin((v / LOOP) * Math.PI * 2 * 9) * (1 - down);
    const brushing = loc.clone().add(V(-0.075 + 0.055 * stroke, 0.11, 0.09)), rest = inLocal(him, REST);
    const hand = brushing.clone().lerp(rest, down); hand.y += 0.05 * u * Math.sin(Math.PI * down);
    if (take > 0) hand.lerp(loc.clone().add(V(-0.152, 0.012, -0.015)), take);
    him.arm('R', hand, 1);
    if (down < 1 && take <= 0) { brush.position.copy(inScene(him, him.handPos('R'))).add(V(0.012, -0.012, 0.035)).lerp(REST, EASE.smooth(between(down, 0.6, 1))); }
    else brush.position.copy(REST);
    brush.rotation.set(0, 0, 0.12 * stroke);

    if (point > 0) her.arm('L', inLocal(her, hp.clone().add(V(0, 0.07, 0))), point);
    tip(point > 0.55 ? (point - 0.55) / 0.45 : 0, inLocal(her, hp.clone().add(V(-0.02, 0.05 + 0.006 * nod, 0))));
    halo.position.copy(hp).add(V(0, 0.06, -0.14)); halo.set(0.45 + 0.15 * ask);
  } };
}
export const SCENES = { 'q-hat-that': make };
