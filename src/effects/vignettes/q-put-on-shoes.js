// はく to put on (w1607260): in the entrance of a house in the morning, somebody sits on the step, bare feet wiggling
// (0-1.2). A striped red sock comes inching along, the foot slips in and it is pulled up to the calf (1.0-2.8), then
// the other (2.3-4.0). Two brown leather shoes slide up side by side, tongues lifting (4.0-4.8). Left foot in, heel
// down, stamp, the lace ties (4.8-6.1); the right foot slides in slowly and rests half way, then stamps and ties
// (6.1-8.5). Both bounce on their toes and turn the heels (8.5-9.6). Shoes and socks go back (9.7-11). Loop 11 s.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { shadow, glow } from './scene-kit.js';
import { loft, skinMat, footAt, movePoint, toeGeo, shoe, entrance, LEN } from './q-put-on-shoes-parts.js';
const LOOP = 10, FULL = 11.5, YAW = -0.62, WIDE = 0.175;   // the beats are counted in FULL, played in LOOP
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = (h) => new THREE.Color(h);
const SKIN = C(0xf0b48a), RED = C(0xd4303a), WHITE = C(0xf8efe4), BLUE = C(0x3f6db8), TURN = C(0x93b4e4);
const TOE = { x: [0.047, 0.012, -0.018, -0.043, -0.064], z: [0.245, 0.247, 0.238, 0.226, 0.21], k: [1.45, 1.05, 0.98, 0.9, 0.8] };
// [time, y, z, pitch] keys of a foot, eased between
function pose(v, keys, f) {
  let i = 1; while (i < keys.length - 1 && v > keys[i][0]) i++;
  const a = keys[i - 1], b = keys[i], k = EASE.smooth(THREE.MathUtils.clamp((v - a[0]) / (b[0] - a[0]), 0, 1));
  f.y = lerp(a[1], b[1], k); f.z = lerp(a[2], b[2], k); f.pitch = lerp(a[3], b[3], k);
}
const DOWN = [0, 0, 0], SOCK = [0.1, -0.02, 0.36], UP = [0.24, -0.09, 0.55], HALF = [0.135, -0.065, 0.58], IN = [0.022, 0.035, 0];
const k = (t, p) => [t, ...p];
const FEET = [
  { s: 1, hop: [1.0, 2.0], pull: [2.05, 2.8], keys: [k(0, DOWN), k(1.3, DOWN), k(1.9, SOCK), k(2.7, SOCK), k(3.1, DOWN), k(3.8, DOWN), k(4.3, UP), k(4.85, UP), k(5.3, HALF), k(5.6, IN), k(10.25, IN), k(10.65, UP), k(11.05, UP), k(11.5, DOWN)],
    stamp: 5.6, tie: 5.65 },
  { s: -1, hop: [2.2, 3.2], pull: [3.25, 4.0], keys: [k(0, DOWN), k(2.5, DOWN), k(3.1, SOCK), k(3.9, SOCK), k(4.4, UP), k(5.9, UP), k(6.4, HALF), k(7.85, HALF), k(8.2, IN), k(10.25, IN), k(10.65, UP), k(11.05, UP), k(11.5, DOWN)],
    stamp: 8.2, tie: 8.25 },
];
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const w = new THREE.Group(); w.name = 'set'; w.position.copy(L(0, 0, 0)); w.scale.setScalar(u); group.add(w);
  w.add(entrance());
  const sitter = new THREE.Group(); sitter.name = 'sitter'; sitter.position.set(0.8, 0, 0.02); sitter.rotation.y = YAW; sitter.scale.setScalar(1.3); w.add(sitter);
  const light = glow(1, { color: 0xffdc98, w: 0.8, h: 1.1 }); light.position.set(0.55, 0.55, -0.52); w.add(light);
  const skin = skinMat(), cloth = skinMat(0x300a0c, 0.9, THREE.DoubleSide), denim = skinMat(0x0c1832, 0.85);
  const feet = FEET.map((d) => {
    const f = { x: d.s * WIDE, y: 0, z: 0, pitch: 0 };
    const bare = loft(44, 22, skin, 'foot'), sock = loft(48, 22, cloth, 'sock'), loose = loft(32, 14, cloth, 'loose-sock'), leg = loft(32, 22, denim, 'trouser');
    const toes = many(toeGeo(), 5, 0.3), sh = shoe(); sh.group.scale.set(1.04, 1.04, 1.04);
    const shad = shadow(1, { w: 0.3, d: 0.46 }); sitter.add(bare.mesh, sock.mesh, loose.mesh, leg.mesh, toes, sh.group, shad);
    return { d, f, bare, sock, loose, leg, toes, sh, shad };
  });
  const knee = V(0, 0, 0), ank = V(0, 0, 0), hip = V(0, 0, 0), curve = new THREE.CatmullRomCurve3([ank, knee, hip], false, 'centripetal');
  const tmp = { c: V(0, 0, 0), t: V(0, 0, 0), rx: 0, ry: 0 };

  return { group, step(t) {
    const a = acts(ctx, t, LOOP), v = a.u < 0 ? 0 : a.v * FULL / LOOP;
    for (const q of feet) {
      const { d, f } = q, s = d.s;
      pose(v, d.keys, f); f.x = s * WIDE;
      // the stamp, then both bounce on their toes and turn their heels out and back
      f.y += wobble(v, d.stamp + 0.02, 0.45, 4) * 0.014;
      const bounce = bump(v, 9.05, 0.45) + bump(v, 9.5, 0.35) * 0.5;
      f.y += bounce * 0.055; f.pitch += bounce * 0.3; f.x += s * 0.028 * inOut(v, 9.55, 0.25, 9.9, 0.3);
      // bare foot and shin
      const key = `${f.x.toFixed(4)} ${f.y.toFixed(4)} ${f.z.toFixed(4)} ${f.pitch.toFixed(4)}`;
      q.bare.set((p, r) => { const sx = 0.03 + p * (LEN - 0.03); footAt(sx, f, r); const e = THREE.MathUtils.smoothstep(p, 0, 0.07); r.rx *= 0.93 * (0.4 + 0.6 * e); r.ry *= 0.93 * (0.4 + 0.6 * e); r.floor = f.y + 0.002 - Math.max(0, f.pitch) * 0.3; r.color.copy(SKIN); }, key);
      // toes: they wiggle while bare
      const on = between(v, d.pull[0], d.pull[1]) * (1 - between(v, 10.55, 11.1)), wig = inOut(v, 0.1, 0.25, 1.35, 0.3) * (s > 0 ? 1 : 0.9) + (s < 0 ? inOut(v, 1.6, 0.2, 2.6, 0.3) : 0);
      for (let i = 0; i < 5; i++) {
        const curl = Math.sin(v * 10 - i * 1.1 + s) * wig * 0.55, p = movePoint(V(-s * TOE.x[i], 0.0165 * TOE.k[i] + Math.max(0, curl) * 0.022, TOE.z[i]), f);
        q.toes.set(i, p.x, p.y, p.z, on > 0 ? 0 : TOE.k[i], 0, 0, f.pitch - curl);
      }
      q.toes.commit();
      // the worn sock: pulled from the toes up to the calf, its rolled mouth leading
      const S = lerp(0.07, LEN - 0.045, EASE.smooth(on));
      q.sock.mesh.visible = v >= d.pull[0] && v < 11.1;
      if (q.sock.mesh.visible) q.sock.set((p, r) => {
        const sx = p * S; footAt(sx, f, r); const roll = 0.012 * Math.exp(-(((1 - p) / 0.035) ** 2)) + 0.004;
        r.rx = r.rx * 1.02 + roll; r.ry = r.ry * 1.02 + roll; r.floor = f.y - Math.max(0, f.pitch) * 0.3;
        r.color.copy(sx < 0.075 || p > 0.965 || Math.floor(sx / 0.038) % 2 ? RED : WHITE);
      }, key + S.toFixed(4));
      // the empty sock inching toward the toes (and away again at the end)
      const come = between(v, d.hop[0], d.hop[1]), go = between(v, 10.95, 11.45), away = v > 10.5 ? go : 1 - come;
      q.loose.mesh.visible = (v >= d.hop[0] && v < d.pull[0]) || v >= 11.1;
      if (q.loose.mesh.visible) {
        const hops = away * 3, arch = Math.abs(Math.sin(Math.PI * hops)), step = (Math.floor(hops) + EASE.smooth(hops % 1)) / 3;
        const z0 = 0.245 + step * 0.2 + f.z, len = 0.19 - 0.07 * arch, fade = v > 10.5 ? 1 - between(v, 11.25, 11.49) : between(v, d.hop[0], d.hop[0] + 0.2);
        const base = v > 10.5 ? 0 : movePoint(V(0, 0.02, 0.262), f).y * THREE.MathUtils.smoothstep(come, 0.85, 1);
        q.loose.set((p, r) => {
          const bend = Math.sin(Math.PI * p);
          r.c.set(f.x * (1 + 0.25 * step), 0.022 + base + bend * arch * 0.11, z0 + p * len); r.t.set(0, Math.cos(Math.PI * p) * arch * 0.11 * Math.PI, len).normalize();
          r.rx = (0.058 - 0.008 * bend) * fade * (p < 0.04 || p > 0.96 ? 0.65 : 1); r.ry = 0.022 * fade;
          r.color.copy(p < 0.12 || p > 0.8 || Math.floor(p / 0.12) % 2 ? RED : WHITE);
        });
      }
      // trousers: rolled hem above the ankle, the knee, the seat on the step
      ank.set(0, 0.3, -0.04); movePoint(ank, f, 0);
      knee.set(f.x * 1.04, 0.6 + f.y * 0.55, -0.075 + f.z * 0.5); hip.set(s * 0.13, 0.41, -0.46);
      curve.updateArcLengths();
      q.leg.set((p, r) => {
        curve.getPoint(p, r.c); curve.getTangent(p, r.t);
        const hem = p < 0.11, rr = hem ? 0.082 + 0.008 * Math.sin((p / 0.11) * Math.PI * 2) ** 2 : 0.071 + 0.042 * p + 0.006 * Math.exp(-(((p - 0.5) / 0.07) ** 2));
        r.rx = r.ry = p < 0.005 ? 0.05 : rr; r.color.copy(hem ? TURN : BLUE);
      }, key);
      // the shoe comes along the floor, takes the foot, and leaves
      const inn = EASE.out(between(v, 4.0, 4.75)) - EASE.in(between(v, 10.6, 11.2));
      q.sh.group.visible = inn > 0.001; q.sh.group.position.set(s * WIDE + (f.x - s * WIDE), v > 8.8 && v < 10.3 && f.y > 0.03 && f.pitch < 0.35 ? f.y - IN[0] : 0, IN[1] + (1 - inn) * 0.3);
      q.sh.group.scale.setScalar(1.04 * Math.max(0.001, EASE.smooth(between(v, 4.0, 4.7)) * (1 - EASE.smooth(between(v, 10.65, 11.2)))));
      q.sh.group.rotation.x = v > 8.9 && v < 10.1 ? f.pitch * 0.8 : 0;
      q.sh.tongue.rotation.x = 0.75 * inOut(v, 4.3, 0.4, d.stamp - 0.1, 0.25) + 0.75 * between(v, 10.25, 10.5) * (1 - between(v, 11.2, 11.4));
      q.sh.tie(between(v, d.tie, d.tie + 0.6) * (1 - between(v, 10.2, 10.5)));
      const sp = movePoint(V(0, 0, 0.09), { ...f, y: 0, pitch: 0 }); q.shad.position.set(sp.x, 0.003, sp.z); q.shad.set(0.7 - f.y * 2, 0);
    }
    light.set(0.2, v / FULL);
  } };
}
export const SCENES = { 'q-put-on-shoes': make };
