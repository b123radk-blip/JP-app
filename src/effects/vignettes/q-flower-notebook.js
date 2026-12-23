// ノート notebook (w1093450): a slanted wooden desk by an afternoon window, a cup of pencils, one blue flower in a vase, and
// a big open spiral notebook (left page full of small sketches). A right hand draws the flower on the right page at the
// pencil's tip: stem 0.45, leaves 1.3, five petals 2.45, centre 4.6-5.0; it moves aside and blue flows into the petals
// 5.2-6.2; held 6.2-8.1; the hand turns the page over (8.3-9.5), a fresh ruled page lies ready and the loop begins again.
import * as THREE from 'three';
import { acts, lerp, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { mat, solid, rbox, beam, shadow } from './scene-kit.js';
import { textures, paperMat, sheet, book, pencil, vase, cup, windowFrame, STROKES, DRAWN, W, rise } from './q-flower-notebook-parts.js';

const LOOP = 10, TILT = 0.92, K = 1.09, smooth = (k) => k * k * (3 - 2 * k);
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const pad = new THREE.Group(); pad.position.copy(L(0.79, 0.425, 0.03)); pad.rotation.x = TILT - Math.PI / 2; pad.scale.setScalar(K); group.add(pad);
  const X = new THREE.Vector3(1, 0, 0), U = new THREE.Vector3(0, Math.sin(TILT), -Math.cos(TILT)), N = new THREE.Vector3(0, Math.cos(TILT), Math.sin(TILT));
  const P = (s, b, h = 0) => pad.position.clone().addScaledVector(X, s * u * K).addScaledVector(U, b * u * K).addScaledVector(N, h * u * K);

  const desk = solid(u, mat.wood(u, 0x9a6436, { along: 'x' }), 'desktop', rbox(1.14, 0.8, 0.045, 0.012)); desk.position.set(0.01 * u, 0.035 * u, -0.062 * u); pad.add(desk);
  const legs = solid(u, mat.wood(u, 0x6e4426, { along: 'y' }), 'deskfeet', rbox(0.06, 0.13, 0.06, 0.012).translate(-0.5, 0.065, 0.18), rbox(0.06, 0.13, 0.06, 0.012).translate(0.5, 0.065, 0.18));
  legs.position.copy(L(0.8, 0, 0)); group.add(legs);
  const T = textures(), uni = { uDraw: { value: 0 }, uColour: { value: 0 } };
  pad.add(book(u));
  const still = (name, U2, lift) => { const s = sheet(u, paperMat(T, U2), lift); s.mesh.name = name; pad.add(s.mesh); return s; };
  const off = { uDraw: { value: 0 }, uColour: { value: 0 } };
  still('rightpage', off, 0);
  const left = still('leftpage', off, 0); left.bend(1);
  const turning = still('turningpage', uni, 0.0022);

  const stand = (thing, s, b, k = 1) => { thing.position.copy(P(s, b, -0.045)); thing.scale.setScalar(k); group.add(thing); };
  stand(vase(u), -0.4, 0.375, 1.05); stand(cup(u), 0.42, 0.37);
  const win = windowFrame(u); win.position.copy(L(0.86, 0.82, -0.4)); group.add(win);
  const sun = beam(u, { len: 0.8, r0: 0.08, r1: 0.22, color: 0xffd088 }); sun.position.copy(L(1.16, 1.05, -0.3)); sun.rotation.z = Math.PI + 0.75; group.add(sun);

  const h = realHand(u, { side: 'R', size: 0.29, skin: 'light', sleeve: 0x44617e, cuff: 0xf2f2ee, arm: 0.5 }); group.add(h.group);
  let lead = null;
  const nib = new THREE.Vector3(), REST = [0.4, -0.19, 0.012];
  const F = new THREE.Vector3().addScaledVector(X, -0.62).addScaledVector(U, 0.78).normalize();
  const reach = new THREE.Vector3().addScaledVector(X, 0.42).addScaledVector(U, -0.36).addScaledVector(N, 0.26).multiplyScalar(u);

  // where the nib is at v: [s, b, h]
  const at = (v) => {
    const mix = (a, b, k, up) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k) + up * Math.sin(Math.PI * k)];
    const on = ([s, b]) => [s, b, rise(s) + 0.004];
    let from = REST, since = 0;
    for (const [a, b, pts] of STROKES) {
      if (v < a) return mix(from, on(pts[0]), smooth(between(v, since, a)), 0.035);
      if (v <= b) { const k = (v - a) / (b - a) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)); return mix(on(pts[i]), on(pts[i + 1]), k - i, 0); }
      from = on(pts[pts.length - 1]); since = b;
    }
    return mix(from, REST, smooth(between(v, since, since + 0.55)), 0.05);
  };
  // the page turn: the hand takes the lower right corner over and lets go past the top of the arc
  const corner = (p) => { const th = Math.PI * p; return [W * 0.93 * Math.cos(th), -0.2, W * 0.7 * Math.sin(th) + 0.03]; };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const p = smooth(between(v, 8.45, 9.5));
    turning.bend(p);
    const fresh = v >= 9.5;                                                // the turned sheet now is the old left page
    turning.mesh.visible = !fresh;
    uni.uDraw.value = fresh ? 0 : Math.min(1, v / (DRAWN + 0.1));
    uni.uColour.value = fresh ? 0 : smooth(between(v, 5.25, 6.35));

    let q = at(v);
    if (v > 8.05) {
      const grab = smooth(between(v, 8.05, 8.45)), go = between(v, 8.45, 9.5), home = smooth(between(v, 9.12, 9.95));
      const c = corner(Math.min(p, 0.62));
      q = [0, 1, 2].map((i) => lerp(lerp(REST[i], c[i], grab), REST[i], home) + (i === 2 ? 0.09 * Math.sin(Math.PI * home) : 0));
      if (go <= 0 && grab < 1) q[2] += 0.04 * Math.sin(Math.PI * grab);
    }
    nib.copy(P(q[0], q[1], q[2]));
    h.pose(h.pen());
    h.placePen({ at: nib, fingers: F, up: N, elbow: nib.clone().add(reach) });
    const line = h.penLine();
    if (!lead) { lead = pencil(u, line.from.distanceTo(line.to) / u); group.add(lead); }
    lead.position.copy(line.to); lead.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), line.from.clone().sub(line.to).normalize());
    sun.set(0.16 + 0.03 * bump(v, 5.2, 2.4), v / LOOP);
  } };
}
export const SCENES = { 'q-flower-notebook': make };
