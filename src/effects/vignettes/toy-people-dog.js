// The toy dog: a round shiba with a curled, wagging tail, in the same style as toy-people.js. Stands on y = 0, faces +z.
//   const d = toyDog(u, { coat: 0xe39a4a });  step(t): d.reset(); d.idle(t, 8); d.wag(t * 2, 1); d.face('happy', k);
// About 0.41u tall (ears), 0.34u long. Options: coat, cream, collar (colours; collar: false = none)
// Returns { group, head, height } and: look(yaw, pitch, roll); face(name, k) 'neutral' 'happy' (closed arched eyes, tongue)
//   'surprised' 'sad' 'asleep'; blink(k); walk(phase, k) phase in cycles; wag(phase, k) phase in wags; sit(k); hop(y);
//   idle(t, loop); reset() (values stay until set again: call it first in every step).
// Draw calls: 5 (head, face, body, tail, legs). About 25k triangles.
import * as THREE from 'three';
import { still, live, limb, reach, frame, ball, ring, sheet, V3, clamp, lerp, smooth } from './toy-people-kit.js';

const INK = 0x2a1712, PINK = 0xf2707a;
const R = 0.092;                                                   // head radius

// a ball whose colour changes from coat to cream where paint(x, y, z) (in radii) says so
function twoTone(r, sx, sy, sz, coat, cream, paint) {
  const g = new THREE.SphereGeometry(r, 44, 32).scale(sx, sy, sz), p = g.attributes.position, a = new THREE.Color(coat), b = new THREE.Color(cream), c = new THREE.Color();
  const colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.copy(a).lerp(b, smooth(0.5 + 6 * paint(p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r))).toArray(colors, i * 3);
  return { g, colors };
}
function painted(u, toned, rest, name) {
  const first = toned.map((t) => [t.g, 0xffffff]), counts = toned.map((t) => t.g.attributes.position.count);
  const m = still(u, [...first, ...rest], name);
  let v = 0;
  toned.forEach((t, i) => { m.geometry.attributes.color.array.set(t.colors.subarray(0, counts[i] * 3), v * 3); v += counts[i]; });
  return m;
}

export function toyDog(u, opts = {}) {
  const coat = opts.coat ?? 0xe0913f, cream = opts.cream ?? 0xfff0d6, collar = opts.collar ?? 0xd8343a;
  const group = new THREE.Group(); group.name = 'toy-dog';
  const torso = new THREE.Group(); group.add(torso);              // pivot at the rump
  const RUMP = V3(0, 0.135, -0.08);
  const trunk = twoTone(0.09, 0.98, 0.96, 1.36, coat, cream, (x, y, z) => Math.max(-0.28 - y - 0.1 * x * x, (z - 0.75) * 0.6 - y * 0.5));
  trunk.g.translate(0, 0, 0.08);
  torso.add(painted(u, [trunk], collar === false ? [] : [
    [new THREE.TorusGeometry(0.067, 0.0125, 8, 36).rotateX(Math.PI / 2 - 0.5).translate(0, 0.07, 0.15), collar],
    [ball(0.017, 0, 0.033, 0.212, 1, 1, 1, 18), 0xffcb45],
  ], 'dog-body'));

  const head = new THREE.Group(); head.name = 'head'; head.rotation.order = 'YXZ'; head.position.set(0, 0.07 * u, 0.135 * u); torso.add(head);
  const HY = 0.074, HZ = 0.018;
  const skull = twoTone(R, 1.08, 0.98, 0.98, coat, cream, (x, y, z) => Math.min(z, Math.max(-0.2 - y + 0.12 * Math.cos(x * 5), 0.16 - Math.hypot(x * 1.0, y * 0.0) - y - 0.5)));
  skull.g.translate(0, HY, HZ);
  const muzzle = [ball(R * 0.5, 0, HY - R * 0.34, HZ + R * 0.82, 1.12, 0.78, 0.9), cream];
  const parts = [muzzle, [ball(R * 0.17, 0, HY - R * 0.2, HZ + R * 1.27, 1.25, 0.9, 0.8, 20), INK],
    [ball(R * 0.04, -R * 0.06, HY - R * 0.14, HZ + R * 1.4, 1.3, 0.8, 0.5, 10), 0xffffff]];
  for (const s of [-1, 1]) {
    // a rounded, pointed ear: a cone with a soft tip, pink inside
    const ear = (r, h, sz) => new THREE.LatheGeometry([[r, 0], [r * 0.93, h * 0.25], [r * 0.68, h * 0.55], [r * 0.36, h * 0.83], [r * 0.14, h * 0.97], [0.0001, h]].map(([a, b]) => new THREE.Vector2(a, b)), 24).scale(1, 1, sz);
    const place = (g, dz) => g.translate(0, 0, dz).rotateZ(-s * 0.42).translate(s * R * 0.6, HY + R * 0.62, HZ);
    parts.push([place(ear(R * 0.44, R * 0.86, 0.55), 0), coat], [place(ear(R * 0.27, R * 0.6, 0.4), R * 0.17), 0xf6a6a0]);
    parts.push([ball(R * 0.1, s * R * 0.44, HY + R * 0.42, HZ + R * 0.86, 1.2, 0.8, 0.5, 14), cream]);   // shiba's brow dots
  }
  head.add(painted(u, [skull], parts, 'dog-head'));

  // face: eyes, mouth and tongue on a live mesh
  const fm = live(u, 'dog-face', { glow: 0.2, roughness: 0.75 });
  const eyes = [-1, 1].map((s) => ({ s, eye: fm.grid(20, 6, INK), glint: fm.grid(10, 4, 0xffffff) }));
  const mouth = fm.grid(24, 3, INK), tongue = fm.grid(16, 8, PINK);
  const onHead = (x, y, lift) => {                                  // on the skull (x, y in radii from its middle)
    const nx = x / 1.08, ny = y / 0.98, z = 0.98 * Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));
    const n = V3(x / 1.17, y / 0.96, z / 0.96).normalize();
    return [x * R + n.x * lift * R, HY + y * R + n.y * lift * R, HZ + z * R + n.z * lift * R, n.x, n.y, n.z];
  };
  head.add(fm.build());

  const tail = new THREE.Group(); tail.position.set(0, 0.04 * u, -0.028 * u); torso.add(tail);
  const curl = [];
  for (let i = 0; i <= 28; i++) {
    const k = i / 28, a = -0.5 + k * 4.6, rr = 0.052 - 0.012 * k;
    curl.push([ball(0.031 * (1 - 0.35 * k) + 0.004 * Math.sin(Math.PI * k), 0.022 * k * k, 0.046 - Math.cos(a) * rr * 0.9 + 0.006, -0.014 - Math.sin(a) * rr, 1, 1, 1, 14), k > 0.62 ? cream : coat]);
  }
  tail.add(still(u, curl, 'dog-tail'));

  const lm = live(u, 'dog-legs');
  const legs = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([x, z]) => ({ x, z, leg: limb(lm, [{ from: 0, to: 1, color: coat, r0: z > 0 ? 0.031 : 0.038, r1: 0.025 }], { sides: 14, steps: 7 }),
    paw: lm.piece(ball(0.031, 0, -0.006, 0.012, 1, 0.66, 1.25, 20), cream) }));
  group.add(lm.build());

  const rest = () => ({ walk: 0, phase: 0, sit: 0, hop: 0, wag: 0, wp: 0, breath: 0, name: 'neutral', k: 1, blink: 0 });
  const st = rest();
  const pitch = () => -0.62 * smooth(st.sit);                      // sitting: the chest rises over the rump
  const rumpAt = () => V3(RUMP.x, lerp(RUMP.y, 0.078, smooth(st.sit)) + st.hop + st.walk * 0.006 * Math.abs(Math.sin(4 * Math.PI * st.phase)), RUMP.z);
  function pose() {
    torso.position.copy(rumpAt()).multiplyScalar(u);
    torso.rotation.set(pitch(), 0, 0.03 * st.walk * Math.sin(2 * Math.PI * st.phase));
    torso.scale.set(1 + 0.012 * st.breath, 1 + 0.018 * st.breath, 1);
    tail.rotation.set(-pitch() * 0.7, st.wag * 0.5 * Math.sin(2 * Math.PI * st.wp), st.wag * 0.25 * Math.sin(2 * Math.PI * st.wp), 'ZYX');
  }
  const m = new THREE.Matrix4();
  lm.writer(() => {
    const sit = smooth(st.sit), rump = rumpAt();
    for (const q of legs) {
      const front = q.z > 0;
      const H = V3(q.x * (front ? 0.048 : 0.056), front ? -0.02 : -0.012, front ? 0.14 : 0.01).applyAxisAngle(V3(1, 0, 0), pitch()).add(rump);
      const f = 2 * Math.PI * (st.phase + (q.x * q.z > 0 ? 0 : 0.5));       // trot: diagonal pairs together
      const T = V3(q.x * 0.052, 0.024 + st.hop + st.walk * 0.022 * Math.max(0, Math.cos(f)), RUMP.z + (front ? 0.145 : 0.005) + st.walk * 0.042 * Math.sin(f));
      if (!front) T.lerp(V3(q.x * 0.088, 0.024, RUMP.z + 0.095), sit);
      const len = front ? 0.053 + 0.028 * sit : 0.054;
      const { mid, end } = reach(H, T, len, len, V3(front ? 0 : q.x * sit, 0, front ? -0.4 : 1));
      q.leg.put(H, mid, end);
      q.paw.put(frame(end, V3(0, 1, 0), V3(0, 0, 1), m));
    }
  });
  fm.writer(() => {
    const k = clamp(st.k), is = (n) => (st.name === n ? k : 0);
    const happy = is('happy'), sleep = is('asleep'), wide = is('surprised'), sad = is('sad');
    const open = (1 - Math.max(happy, sleep)) * (1 - clamp(st.blink)), arc = happy - sleep * 0.8 - (1 - happy) * clamp(st.blink) * 0.4;
    const fill = (g, x0, x1, top, bot, lift) => g.fill((i, j) => { const s = (i / g.nu) * 2 - 1; return onHead(lerp(x0, x1, i / g.nu), lerp(bot(s), top(s), j / g.nv), lift); });
    for (const e of eyes) {
      const cx = e.s * 0.42, cy = 0.13, W = lerp(0.2, 0.12 * (1 + 0.25 * wide), open), H = 0.16 * (1 + 0.25 * wide);
      const oval = (s) => H * Math.sqrt(Math.max(0, 1 - s * s)), bend = (s) => arc * 0.11 * (1 - s * s) - arc * 0.05, thick = (s) => 0.035 * Math.sqrt(Math.max(0, 1 - s ** 6));
      const top = (s) => cy + lerp(bend(s) + thick(s), oval(s) - sad * 0.07 * (1 + e.s * s), open);
      fill(e.eye, cx - W, cx + W, top, (s) => Math.min(top(s), cy + lerp(bend(s) - thick(s), -oval(s), open)), 0.03);
      const g = clamp((open - 0.5) * 2) * 0.045, gx = cx + 0.035, gy = cy + 0.06 - sad * 0.04;
      fill(e.glint, gx - g, gx + g, (s) => gy + g * Math.sqrt(Math.max(0, 1 - s * s)), (s) => gy - g * Math.sqrt(Math.max(0, 1 - s * s)), 0.055);
    }
    // the mouth and tongue sit on the front of the muzzle
    const Mz = (x, y) => { const c = HY - R * 0.34, a = 0.56 * R, b = 0.39 * R, d = 0.45 * R, px = x * R, py = HY + y * R - c; return [px, c + py, HZ + R * 0.82 + d * Math.sqrt(Math.max(0.05, 1 - (px / a) ** 2 - (py / b) ** 2)) + 0.002, 0, 0, 1]; };
    const up = 1 - 2 * sad;
    mouth.fill((i, j) => { const s = (i / mouth.nu) * 2 - 1, y = -0.52 - up * 0.07 * Math.abs(Math.sin(s * Math.PI)) + (j / mouth.nv - 0.5) * 0.045; return Mz(s * 0.25, y); });
    const tg = Math.max(happy, wide);
    tongue.fill((i, j) => { const s = (i / tongue.nu) * 2 - 1, v = j / tongue.nv, w = 0.14 * tg, drop = 0.3 * tg * Math.sqrt(Math.max(0, 1 - s ** 4)); const p = Mz(s * w, -0.58 - drop * v); p[2] += 0.004 + 0.006 * tg * v; return p; });
  });

  const set = (patch) => { Object.assign(st, patch); pose(); lm.touch(); fm.touch(); };
  const api = {
    group, head, height: 0.36 * u,
    look(yaw = 0, up = 0, roll = 0) { head.rotation.set(-up - pitch() * 0.9, yaw, roll); },
    face(name, k = 1) { set({ name, k }); },
    blink(k) { set({ blink: k }); },
    walk(phase, k = 1) { set({ phase, walk: clamp(k) }); },
    wag(phase, k = 1) { set({ wp: phase, wag: k }); },
    sit(k) { set({ sit: clamp(k) }); head.rotation.x = -pitch() * 0.9; },
    hop(y) { set({ hop: Math.max(0, y / u) }); },
    idle(t, loop = 8) { const n = Math.max(1, Math.round(loop / 2)); set({ breath: 0.5 - 0.5 * Math.cos((2 * Math.PI * n * t) / loop) }); },
    reset() { set(rest()); head.rotation.set(0, 0, 0); },
    flush() { lm.flush(); fm.flush(); },
  };
  api.reset(); api.flush();
  return api;
}
