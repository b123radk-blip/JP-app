// 顔 face (w1217730): one big face beside the word gets its parts one by one, then comes alive. Loop 8.5 s.
// 0-0.15 blank head; 0.15-1.8 eyes, brows, nose and mouth fly in and stick (the head squashes at each); 1.95 blinks;
// 2.5-4.4 looks left, then right; 4.45-5.4 surprised (brows up, mouth "O"); 5.4-7.8 a big grin, happy closed eyes,
// pink cheeks, a head tilt each way, glints, then one wink; 7.85-8.2 the parts pop off and the head is blank again.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { headShell, hair, band, eye, nose, cheek, glint, surfaceZ } from '../pieces/face-kit.js';

const EX = 0.165, EY = 0.04, BY = 0.21, MY = -0.23;                     // eyes, brows, mouth on the head (u)
// each part's flight: [leaves at, lands at, where it comes from (u)]
const FLY = {
  eyeL: [0.15, 0.62, [-0.2, 0.55, 0.45]], eyeR: [0.4, 0.87, [0.42, 0.45, 0.4]],
  brows: [0.7, 1.17, [0, 0.55, 0.3]], nose: [1.0, 1.47, [0.6, 0.05, 0.45]], mouth: [1.3, 1.82, [0.3, -0.25, 0.7]],
};
const GONE = 7.85;

function face(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const head = new THREE.Group(); head.name = 'head'; head.userData.flies = true; group.add(head);
  head.add(headShell(u), hair(u));
  const part = (name) => { const g = new THREE.Group(); g.name = name; head.add(g); return g; };
  // the eyes: each in a holder turned a little with the head's curve
  const eyes = [-1, 1].map((s) => {
    const holder = part(s < 0 ? 'eyeL' : 'eyeR'), open = eye(u), shut = band(u, 0x45231a, { lift: 0.016 });
    open.group.position.set(s * EX * u, EY * u, (surfaceZ(EX, EY) + 0.004) * u);
    open.group.rotation.y = s * 0.3;
    holder.add(open.group, shut);
    return { s, holder, open, shut };
  });
  const browPart = part('brows'), brows = [-1, 1].map(() => band(u, 0x5a2e1a, { lift: 0.022 }));
  browPart.add(...brows);
  const nosePart = part('nose'), theNose = nose(u);
  theNose.position.set(0, -0.085 * u, (surfaceZ(0, -0.085) + 0.012) * u); nosePart.add(theNose);
  const mouthPart = part('mouth'), inside = band(u, 0x8c1f30, { lift: 0.014, m: 10 });
  const teeth = band(u, 0xffffff, { lift: 0.019, glow: 0.45 }), tongue = band(u, 0xff7d86, { lift: 0.021, glow: 0.4 });
  mouthPart.add(inside, teeth, tongue);
  const cheeks = [-1, 1].map((s) => cheek(u, s * 0.28, -0.12)); head.add(...cheeks);
  const glints = [[-0.53, 0.36], [0.55, 0.28], [0.5, -0.36]].map(([x, y]) => {
    const m = glint(u); m.name = 'glint'; m.userData.flies = true; m.position.copy(L(0.8 + x, 0.55 + y, 0.25)); group.add(m); return m;
  });

  // a part in flight: an arc from `from` to its place, growing, with a little spin
  function fly(obj, key, v, gone) {
    const [a, b, from] = FLY[key], k = between(v, a, b), e = 1 - (1 - k) ** 2;
    const away = between(v, GONE + gone, GONE + gone + 0.22);
    obj.visible = v > a && away < 1;
    obj.position.set(from[0] * u * (1 - e), from[1] * u * (1 - e) + 0.12 * u * Math.sin(Math.PI * e), from[2] * u * (1 - e));
    obj.userData.flies = k < 1 || away > 0;
    return { k, away };
  }
  // shrink a part about its own middle (x, y on the head)
  function sizeAbout(obj, x, y, s) {
    obj.scale.setScalar(s);
    obj.position.x += x * u * (1 - s); obj.position.y += y * u * (1 - s); obj.position.z += surfaceZ(x, y) * u * (1 - s);
  }

  const loop = 8.5;
  return { group, step(t) {
    const A = acts(ctx, t, loop), v = A.u < 0 ? -1 : A.v;
    const T = timeline(v, { left: [2.5, 0.45], right: [3.3, 0.6], mid: [4.1, 0.35] });
    const look = -T.left + 2 * T.right - T.mid;                          // -1 left, 1 right
    const wow = inOut(v, 4.45, 0.25, 5.15, 0.3);
    const grin = inOut(v, 5.4, 0.35, 7.5, 0.35);
    const happy = inOut(v, 5.55, 0.25, 6.65, 0.3);                       // both eyes closed in a smile
    const wink = inOut(v, 7.0, 0.2, 7.4, 0.24);
    const blink = Math.max(bump(v, 1.95, 0.4), bump(v, 2.33, 0.4));

    // the head: floats gently, turns to look, squashes as each part lands, tilts and hops when it grins
    let squash = 0;
    for (const [, b] of Object.values(FLY)) squash += wobble(v, b - 0.04, 0.34, 3.2);
    const hop = bump(v, 5.4, 0.4) * 0.07 + bump(v, 4.47, 0.3) * 0.04;
    const bob = 0.012 * Math.sin((2 * Math.PI * 3 * Math.max(0, v)) / loop);
    const born = A.u < 0 ? Math.min(1, A.setup * 1.6) : 1;
    const sq = 0.04 * squash;
    head.visible = born > 0.02;
    head.position.copy(L(0.8, 0.55 + bob + hop - 0.5 * sq, 0));
    head.scale.set(born * (1 + sq), born * (1 - sq), born);
    head.rotation.set(
      -0.06 * wow + 0.05 * inOut(v, 0.3, 0.4, 1.8, 0.4),
      0.34 * look - 0.08,
      0.13 * Math.sin((v - 5.5) * Math.PI * 1.35) * inOut(v, 5.5, 0.4, 6.8, 0.5) - 0.02 * look);

    for (const { s, holder, open, shut } of eyes) {
      const key = s < 0 ? 'eyeL' : 'eyeR', { away } = fly(holder, key, v, s < 0 ? 0 : 0.04);
      sizeAbout(holder, s * EX, EY, (v < FLY[key][1] ? lerp(0.5, 1, between(v, FLY[key][0], FLY[key][1])) : 1) * (1 - away));
      const close = Math.max(blink, happy, s > 0 ? wink : 0);
      const lid = Math.min(1, close / 0.8), isShut = close > 0.8;
      open.group.visible = !isShut;
      open.group.scale.set(1 + 0.1 * wow, (1 + 0.12 * wow) * (1 - 0.88 * lid), 1);
      open.pupil.position.x = 0.032 * u * look;
      open.pupil.scale.setScalar(1 - 0.22 * wow);
      shut.visible = isShut;
      const up = happy > 0.5 || (s > 0 && wink > 0.5) ? 1 : -0.6;        // smiling eyes curve up, a blink down
      const curve = (x) => EY - 0.02 * up + 0.055 * up * (1 - x * x), thick = (x) => 0.019 * Math.sqrt(1 - x ** 8) + 0.002;
      shut.set(s * EX - 0.095, s * EX + 0.095, (x) => curve(x) + thick(x), (x) => curve(x) - thick(x));
    }

    const { away: bAway } = fly(browPart, 'brows', v, 0.08);
    sizeAbout(browPart, 0, BY, 1 - bAway);
    brows.forEach((b, i) => {
      const s = i ? 1 : -1, lift = 0.055 * wow + 0.015 * grin + 0.012 * bump(v, 2.0, 0.5);
      const y = (x) => BY + lift + (0.028 + 0.012 * wow) * (1 - x * x) - 0.012 * x * s;
      const thick = (x) => 0.021 * Math.sqrt(1 - x ** 6) + 0.002;
      b.set(s * EX - 0.095, s * EX + 0.095, (x) => y(x) + thick(x), (x) => y(x) - thick(x));
    });

    const { away: nAway } = fly(nosePart, 'nose', v, 0.12);
    sizeAbout(nosePart, 0, -0.085, 1 - nAway);

    // the mouth: a smile line, a round "O", a wide open grin with teeth and tongue
    const { away: mAway } = fly(mouthPart, 'mouth', v, 0.16);
    sizeAbout(mouthPart, 0, MY, 1 - mAway);
    const w = lerp(lerp(0.15, 0.2, grin), 0.078, wow);
    const lift = lerp(0.065, 0, wow), my = MY + 0.02 * grin * (1 - wow);
    const upper = 0.078 * wow - 0.002 * grin, lower = lerp(0.15 * grin, 0.09, wow), line = 0.018 * (1 - wow) + 0.008 * wow;
    const round = (x) => Math.sqrt(Math.max(0, 1 - x * x)), tip = (x) => Math.sqrt(Math.max(0, 1 - x ** 8));
    const base = (x) => my + lift * (x * x - 0.4);
    const top = (x) => base(x) + upper * round(x) + line * tip(x) + 0.001;
    const bot = (x) => base(x) - lower * round(x) - line * tip(x) - 0.001;
    inside.set(-w, w, top, bot);
    teeth.visible = grin > 0.15;
    const th = 0.042 * grin;
    teeth.set(-w * 0.74, w * 0.74, (x) => top(x * 0.74) - 0.008, (x) => top(x * 0.74) - 0.008 - th * (0.5 + 0.5 * round(x)));
    const tongueK = Math.max(grin * (1 - wow), 0);
    tongue.visible = tongueK > 0.15;
    tongue.set(-w * 0.55, w * 0.55, (x) => bot(x * 0.55) + 0.012 + 0.052 * tongueK * round(x), (x) => bot(x * 0.55) + 0.012);

    const blush = Math.max(0.3 * between(v, 1.85, 2.35), grin) * (1 - between(v, GONE, GONE + 0.3));
    for (const c of cheeks) { c.visible = blush > 0.01; c.material.opacity = 0.85 * blush; }
    glints.forEach((m, i) => {
      const k = bump(v, 5.55 + i * 0.22, 0.6) + bump(v, 6.45 + i * 0.22, 0.6);
      m.visible = k > 0.02; m.scale.setScalar(Math.max(0.01, k)); m.rotation.z = 0.8 * (v - i);
    });
  } };
}
export const SCENES = { 'q-face': face };
