// 声 voice (w1380440): a dark profile of an adult head rimmed with light speaks two short phrases. Its lips open and a
// speech waveform (slim mirrored bars in syllable groups) leaves them, travels right and fades. Loop 8 s:
// 0.35-2.75 first phrase (five syllables), 2.75-3.55 a breath, 3.55-5.75 second phrase (four), lips close,
// the last bars leave by 7.6 and a flat quiet line stays until it begins again.
import * as THREE from 'three';
import { acts, rand, inOut } from './timeline.js';
import { places } from './helpers.js';
import { silhouette, bars, backlight, quiet } from './q-voice-wave-parts.js';

const LOOP = 8, DT = 0.08, SPEED = 0.4, COUNT = 23, REACH = 0.69;
// syllables: [start, length, loudness]
const SYL = [
  [0.35, 0.34, 0.55], [0.73, 0.36, 1.0], [1.15, 0.30, 0.65], [1.55, 0.46, 0.92], [2.11, 0.62, 0.72],
  [3.55, 0.36, 0.8], [3.99, 0.32, 0.55], [4.41, 0.50, 1.0], [5.01, 0.74, 0.68],
];
const voice = (s) => SYL.reduce((m, [at, len, a]) => {
  const x = (s - at) / len;
  return x <= 0 || x >= 1 ? m : Math.max(m, a * Math.sin(Math.PI * x) ** 0.75);
}, 0);
const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'voice'; root.position.copy(L(0, 0, 0.02)); group.add(root);
  const head = silhouette(u), core = bars(u, 'wave', COUNT, 5), glow = bars(u, 'wave-glow', COUNT, 4, { blending: THREE.AdditiveBlending });
  glow.mesh.userData.flies = core.mesh.userData.flies = true;
  const X0 = head.mouth[0] + 0.045, Y = 0.424;
  const line = quiet(u, X0 - 0.015, X0 + REACH, Y, 0.0032, 0xffb255, 0.7); line.userData.flies = true;
  root.add(backlight(u, 0.66, 0.5, 0.62, 0.55, 0x2f7fb8, 0.55), head.group, line, glow.mesh, core.mesh);
  const near = new THREE.Color(0xfff0c8), mid = new THREE.Color(0xffc04e), far = new THREE.Color(0xff6a4a), c = new THREE.Color();
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    // lips: parted for the whole phrase, wider on every syllable, closed in between and after
    const talking = Math.max(inOut(v, 0.2, 0.2, 2.65, 0.25), inOut(v, 3.4, 0.2, 5.68, 0.3));
    const now = (voice(v + 0.03) + voice(v + 0.07) + voice(v + 0.11)) / 3;
    head.set(talking * (0.22 + 0.78 * now));
    const newest = Math.floor(v / DT);
    for (let j = 0; j < COUNT; j++) {
      const k = newest - j, born = k * DT, i = ((k % 100) + 100) % 100;
      const d = (v - born) * SPEED, loud = voice(((born % LOOP) + LOOP) % LOOP);
      const open = smooth(0, 0.19, d), fade = 1 - smooth(REACH * 0.55, REACH, d);
      const h = loud * (i % 2 ? 0.66 + 0.2 * rand(i, 1) : 0.84 + 0.26 * rand(i, 2)) * 0.2 * (0.16 + 0.84 * open) * (0.45 + 0.55 * fade);
      const a = loud > 0.02 && d <= REACH ? fade * smooth(0, 0.025, d) : 0;
      if (d < REACH * 0.4) c.copy(near).lerp(mid, d / (REACH * 0.4)); else c.copy(mid).lerp(far, smooth(REACH * 0.4, REACH * 0.9, d));
      core.set(j, X0 + d, Y, h, 0.0105, c, a);
      glow.set(j, X0 + d, Y, h, 0.024, c, a * 0.2);
    }
    core.commit(); glow.commit();
  } };
}
export const SCENES = { 'q-voice-wave': make };
