// 開く to open (w1202440): a dusk garden with soft lights and a jasmine sprig. 0-1.6 two hands, closed to a hollow ball,
// gold light leaking between the fingers; 1.6-3.9 they open like a flower (thumbs part first) into a bowl; a blue
// butterfly sits in it, wings closed; 4.4-6.7 it opens its wings the same way, twice; 6.75-8.95 hold; 9-10 all closes.
import * as THREE from 'three';
import { acts, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import * as P from './q-open-hands-butterfly-parts.js';

const LOOP = 10, CX = 0.76;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const bokeh = P.bokeh(u); bokeh.position.copy(L(0, 0, 0)); group.add(bokeh);
  const sprig = P.jasmine(u); sprig.position.copy(L(1.24, 0.0, -0.16)); group.add(sprig);
  const rays = P.rays(u); rays.position.copy(L(CX, 0.6, -0.12)); group.add(rays);
  const core = P.core(u); core.position.copy(L(CX, 0.625, -0.05)); group.add(core);
  const dust = P.dust(u); dust.position.copy(L(CX, 0.57, 0.06)); group.add(dust);

  // the screen-left hand is 'L', the screen-right one 'R': open, their palms face us; turned in, the thumbs are in front
  const V = (x, y, z) => new THREE.Vector3(x, y, z).normalize();
  const basis = (f, n) => { const y = f.clone(), z = n.clone().addScaledVector(y, -n.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z), y, z)); };
  const hands = [[-1, 'L'], [1, 'R']].map(([s, side]) => {
    const h = realHand(u, { side, size: 0.4, skin: 'light', sleeve: 0xb9ad94, cuff: 0xe8dfca, arm: 0.36 }); group.add(h.group);
    return { s, h, shut: basis(V(-s * 0.23, 0.97, 0.04), V(-s, -0.3, 0.05)), open: basis(V(s * 0.4, 0.7, -0.55), V(-s * 0.16, 0.66, 0.73)) };
  });
  const q = new THREE.Quaternion(), f = new THREE.Vector3(), n = new THREE.Vector3();

  const fly = new THREE.Group(); fly.name = 'butterfly'; fly.rotation.order = 'YXZ'; group.add(fly);
  const wings = [1, -1].map((s) => { const g = new THREE.Group(); g.name = 'wing'; g.add(P.wing(u, s)); fly.add(g); return { s, g }; });
  fly.add(P.body(u));
  // gold light lying on the open palms (a scene adds no lamps of its own)
  const warm = P.core(u); warm.position.copy(L(CX, 0.5, 0.17)); warm.scale.set(1.9, 0.8, 1); group.add(warm);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    const shutting = EASE.smooth(between(v, 9.15, 9.98));
    const part = EASE.smooth(between(v, 1.6, 2.6)) * (1 - shutting), full = EASE.smooth(between(v, 2.4, 3.9)) * (1 - EASE.smooth(between(v, 9.1, 9.85)));
    const o = part * 0.28 + full * 0.72;
    const listen = (1 - o) * Math.sin(ph * 6.2832 * 3);

    for (const { s, h, shut, open } of hands) {
      h.pose(h.grip(0.12 * u), 'open', 0.04 + 0.7 * full + 0.05 * part);
      q.copy(shut).slerp(open, o); f.set(0, 1, 0).applyQuaternion(q); n.set(0, 0, 1).applyQuaternion(q);
      const x = CX + s * (lerp(0.15, 0.092, o) + 0.004 * listen), y = lerp(0.37, 0.34, o) + 0.006 * listen, z = lerp(0.02, 0.07, o);
      h.place({ at: L(x, y, z), by: 'wrist', fingers: f, palm: n, elbow: L(x + s * lerp(0.14, -0.05, o), y - 0.36, z + 0.12) });
    }

    // the wings: closed (seen from the side), open, half closed, open and held
    const w1 = EASE.smooth(between(v, 4.4, 5.4)), w2 = EASE.smooth(between(v, 5.45, 6.0)), w3 = EASE.smooth(between(v, 6.0, 6.75)), wc = EASE.smooth(between(v, 8.95, 9.55));
    const spread = (w1 - 0.62 * w2 + 0.62 * w3 - 0.06 * Math.max(0, Math.sin((v - 6.75) * 3.4)) * between(v, 6.75, 7.1)) * (1 - wc);
    const turn = EASE.smooth(between(v, 4.4, 5.4)) * (1 - wc);
    const size = lerp(0.55, 1.02, full) * EASE.smooth(between(full, 0.03, 0.4));
    fly.visible = full > 0.02; fly.scale.setScalar(size);
    fly.position.copy(L(CX - 0.05 * (1 - turn), 0.58 + 0.004 * Math.sin(ph * 6.2832 * 5), 0.09));
    fly.rotation.set(-0.12, lerp(-1.3, 0, turn), 0.04 * Math.sin(ph * 6.2832 * 2));
    const fold = lerp(1.5, 0.12, spread);
    for (const { s, g } of wings) g.rotation.y = s * fold;

    const glow = 1 - full;
    rays.userData.uni.uPh.value = ph; rays.userData.uni.uK.value = 0.9 * Math.pow(glow, 1.5) + 0.12 * spread;
    core.userData.uni.uK.value = glow * (0.85 + 0.12 * Math.sin(ph * 6.2832 * 4)); bokeh.userData.uni.uPh.value = ph; dust.userData.uni.uPh.value = ph; dust.userData.uni.uK.value = full * (0.45 + 0.55 * spread);
    warm.userData.uni.uK.value = full * (0.2 + 0.08 * spread);
  } };
}
export const SCENES = { 'q-open-hands-butterfly': make };
