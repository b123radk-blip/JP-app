// しっかり tightly; firmly (w1594400): a koala on a eucalyptus limb with her young clinging to her back. Loop 10 s:
// 0-1.8 she climbs calmly along the limb; 1.8-2.6 the wind gets up (racing clouds, leaves, the limb sways); 2.6-6.0 the baby's
// hind legs stand straight out like a flag, its hands stay deep in the fur (the hold); 6.0-6.9 the limb turns upside down;
// 6.9-8.8 she chews a leaf, the baby hangs on beneath, the wind drops, she reaches back and pats it; 8.9-9.9 back round.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, rand, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { merge as mergeGeometries } from '../pieces/shape-kit.js';
import { many } from '../pieces/kit-things.js';
import { MOM, BABY, body, head, leg, pawList, paws, tuftList, tufts, trunk, limb, clump, clouds, leafGeo, hills } from './q-koala-holds-tight-parts.js';

const LOOP = 10, N = 500, AX = 0.585, BIG = 1.1;
const windAt = (v) => EASE.smooth(between(v, 1.5, 2.7)) * (1 - EASE.smooth(between(v, 7.3, 8.2)));
const WAY = (() => { const a = [0]; for (let i = 1; i <= N; i++) a.push(a[i - 1] + 0.12 + windAt((i - 0.5) / N * LOOP)); return a.map((x) => x / a[N]); })();
const way = (v) => { const x = Math.min(N - 1e-6, Math.max(0, v / LOOP * N)), i = Math.floor(x); return lerp(WAY[i], WAY[i + 1], x - i); };
const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'ground'; root.position.copy(L(0, 0, 0)); group.add(root);
  const set = (o, x, y, z) => { o.position.set(x * u, y * u, z * u); return o; };
  const land = hills(u); land.scale.y = 1.3; root.add(land, trunk(u));
  const sky = clouds(u); root.add(sky);
  const top = set(clump(u, 46, 0.42, 'leaves-top', 3), 1.3, 1.08, -0.2); root.add(top);
  // the limb hangs out from the trunk; `roll` turns round its own axis with the koalas on it
  const sway = set(new THREE.Group(), 1.34, AX - 0.13, -0.05); sway.name = 'sway'; root.add(sway);
  const axis = new THREE.Group(); axis.name = 'limb-axis'; sway.add(axis);
  const roll = new THREE.Group(); roll.name = 'roll'; axis.add(roll);
  roll.add(limb(u));
  const tip = set(clump(u, 30, 0.24, 'leaves-tip', 40), -1.02, 0.03, -0.09); roll.add(tip);
  const all = new THREE.Group(); all.name = 'koalas'; roll.add(all); all.scale.setScalar(BIG);       // its origin: the limb under the mother's middle
  // the mother
  const mom = body(u, 'mom-body', [0.06, 0.17, 0], [0.26, 0.165, 0.15], 900, 0.042, MOM, false); all.add(mom);
  const mhead = head(u, 0.135, MOM, 'mom-head'); all.add(mhead);
  const legs = [[-0.13, -0.2, 1], [-0.13, -0.2, -1], [0.22, 0.2, 1], [0.22, 0.2, -1]].map(([sx, fx, s], i) => {
    const l = leg(u, 0.07, 0.044, 0.17, MOM, `mom-leg${i}`), foot = paws(u, pawList(0.8, s, 0x66606c), `mom-paw${i}`); all.add(l, foot); return { l, foot, sx, fx, s, i };
  });
  const sprig = new THREE.Mesh(mergeGeometries([[-0.5, 0.75], [0.15, 0.85], [0.75, 0.65]].map(([a, k]) => leafGeo.clone().scale(k * u, k * u, u).rotateZ(a))), new THREE.MeshStandardMaterial({ color: 0x78b060, emissive: 0x3c6830, emissiveIntensity: 0.5, side: THREE.DoubleSide }));
  sprig.name = 'sprig';
  mhead.add(sprig);
  // the young one: its body swings about the shoulders, its hands never move
  const kid = new THREE.Group(); kid.name = 'baby'; all.add(kid);
  kid.add(body(u, 'baby-body', [0.085, 0.0, 0], [0.12, 0.083, 0.083], 330, 0.03, BABY, false));
  const bhead = head(u, 0.093, BABY, 'baby-head'); set(bhead, -0.04, 0.078, 0.02); kid.add(bhead);
  const hands = [1, -1].map((s) => {
    const H = [-0.075, 0.24, s * 0.178], arm = leg(u, 0.043, 0.033, 0.11, BABY, `baby-arm${s}`), fore = leg(u, 0.034, 0.024, 0.12, BABY, `baby-fore${s}`);
    all.add(arm, fore); return { H, arm, fore, s };
  });
  all.add(paws(u, hands.flatMap(({ H, s }) => pawList(1.18, s, 0x3a2c30).map(([g, c]) => [g.rotateZ(0.7).translate(H[0], H[1], H[2] + s * 0.008), c])), 'baby-hands'), tufts(u, hands.flatMap(({ H, s }) => tuftList(MOM, [H[0] + 0.01, H[1] - 0.012, H[2] - s * 0.028]))));
  const hind = [1, -1].map((s) => { const l = leg(u, 0.05, 0.026, 0.16, BABY, `baby-leg${s}`), foot = paws(u, pawList(0.75, s), `baby-foot${s}`); all.add(l, foot); return { l, foot, s }; });
  const flying = many([[leafGeo.clone().scale(0.55 * u, 0.55 * u, u), 0x86ac6c]], 16, 0.55); flying.userData.flies = true; root.add(flying);
  const Q = new THREE.Quaternion(), Qr = new THREE.Quaternion(), Qy = new THREE.Quaternion(), Xa = new THREE.Vector3(1, 0, 0), Ya = new THREE.Vector3(0, 1, 0), Za = new THREE.Vector3(0, 0, 1);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP, T = ph * Math.PI * 2;
    const seg = (a, b) => EASE.smooth(between(v, a, b));
    const wind = windAt(v), w = way(v);
    const flag = seg(2.5, 3.1) * (1 - seg(6.0, 6.7)), over = seg(6.0, 6.95) * (1 - seg(8.95, 9.85)), hang = over;
    const flut = Math.sin(T * 34) * flag, flut2 = Math.sin(T * 27 + 1.3) * flag;
    // tree in the wind
    sway.rotation.z = -0.16 + wind * (0.075 * Math.sin(T * 8) + 0.025 * Math.sin(T * 19));
    const near = 1 + 0.14 * EASE.smooth(between(v, 2.7, 3.6)) * (1 - EASE.smooth(between(v, 5.4, 6.3)));   // come close, about the hands, for the hold
    set(sway, 0.62 + (1.34 - 0.62) * near, 0.7 + (AX - 0.13 - 0.7) * near, -0.05); sway.scale.setScalar(near);
    roll.rotation.x = Math.PI * over;
    top.rotation.z = -wind * (0.22 + 0.1 * Math.sin(T * 14)) + 0.03 * Math.sin(T * 3); tip.rotation.z = wind * (0.3 + 0.16 * Math.sin(T * 21));
    sky.userData.U.ph.value = w * 3;
    for (let i = 0; i < 16; i++) {
      const f = (rand(i, 1) + w * (6 + (i % 3) * 2)) % 1, k = wind * Math.min(1, f * 7, (1 - f) * 7);
      flying.set(i, (0.2 + f * 1.2) * u, (0.1 + rand(i, 2) * 0.98 + 0.06 * Math.sin(f * 11 + i)) * u, (i % 4 ? -0.24 : 0.24) * u * (i % 4 ? 1 : 0.6 + 0.4 * (rand(i, 2) < 0.3)), Math.max(0.001, k * (i % 4 ? 1 : 0.7)), f * 19 + i);
    }
    flying.commit();
    // the climb: up the limb at the start, back down while it swings round
    const up = seg(0.1, 1.9), down = seg(8.95, 9.9), climb = up * (1 - down);
    all.position.set((-0.65 + 0.14 * (1 - climb)) * u, 0, 0);
    const stepping = inOut(v, 0.1, 0.3, 1.6, 0.3) + inOut(v, 9.0, 0.25, 9.6, 0.3);
    const breath = 1 + 0.012 * Math.sin(T * 4);
    mom.scale.set(1, breath, breath);
    // her head: toward us and the word; upside down with her
    const chew = inOut(v, 6.9, 0.3, 8.0, 0.3), look = inOut(v, 8.0, 0.35, 8.8, 0.3);
    set(mhead, -0.29, 0.232, 0.03);
    Qr.setFromAxisAngle(Xa, -Math.PI * over); Q.setFromAxisAngle(Za, Math.PI * over * 0.86 + 0.04 * Math.sin(v * 14) * chew); Qy.setFromAxisAngle(Ya, lerp(-0.5, 0.5, over) + 0.3 * look);
    mhead.quaternion.copy(Qr).multiply(Q).multiply(Qy);
    sprig.visible = chew > 0.02; sprig.scale.setScalar(Math.max(0.001, chew));
    set(sprig, -0.02 + 0.006 * Math.sin(v * 16), -0.072 + 0.009 * Math.sin(v * 16), 0.142);
    // her legs round the limb; the near front one (the far one before the turn) reaches back to pat
    const pat = inOut(v, 7.7, 0.45, 8.7, 0.35), tap = Math.abs(Math.sin((v - 8.15) * 9)) * between(v, 8.1, 8.2) * (1 - between(v, 8.6, 8.75));
    for (const q of legs) {
      const stride = Math.sin(v * 7 + (q.i === 0 || q.i === 3 ? 0 : Math.PI)) * 0.055 * stepping;
      let shoulder = [q.sx, 0.12, q.s * 0.1], end = [q.fx + stride, 0.0 + Math.max(0, stride) * 0.6, q.s * 0.1];
      if (q.i === 1) { end = mix(end, [0.07, 0.4 + tap * 0.035, -0.13], pat); end[2] -= Math.sin(Math.PI * pat) * 0.18; }
      q.l.span(shoulder, end); set(q.foot, end[0] - 0.005, end[1], end[2] + q.s * 0.03);
      q.foot.rotation.z = q.i === 1 ? lerp(0.25, -1.4, pat) : 0.25;
    }
    // the young one
    const S = [lerp(0.01, 0.04, flag) - 0.015 * hang, lerp(0.355, 0.39, flag) + 0.025 * hang, 0];
    const ang = -0.1 + flag * (0.17 + 0.05 * flut) + hang * (0.42 + 0.03 * Math.sin(T * 12)) + (wind - flag) * 0.04 * Math.sin(T * 25);
    set(kid, S[0], S[1], S[2]); kid.rotation.z = ang;
    const c = Math.cos(ang), s = Math.sin(ang), at = (x, y, z) => [S[0] + x * c - y * s, S[1] + x * s + y * c, z];
    Qr.setFromAxisAngle(Xa, -Math.PI * over); Q.setFromAxisAngle(Za, Math.PI * over * 0.86 - ang); Qy.setFromAxisAngle(Ya, lerp(-0.45, 0.45, over));
    bhead.quaternion.copy(Qr).multiply(Q).multiply(Qy);
    const squeeze = v > 2.2 && v < 8.0 || v > 8.5 && v < 9.6;      // shut tight in the wind, and once more, to be sure
    bhead.userData.shut.visible = squeeze; bhead.userData.open.visible = !squeeze;
    for (const h of hands) {                                      // shoulder, elbow out over her back, down to the hand that stays
      const sh = at(0.005, -0.005, h.s * 0.065), el = [lerp(sh[0], h.H[0], 0.45) + 0.012, lerp(sh[1], h.H[1], 0.35) + 0.028 * (1 - 0.7 * flag), h.s * 0.18];
      h.arm.span(sh, el); h.fore.span(el, [h.H[0] + 0.018, h.H[1] + 0.012, h.H[2]]);
    }
    for (const h of hind) {
      const hip = at(0.15, -0.02, h.s * 0.055), rest = [0.2, 0.29, h.s * 0.135];
      const out = [hip[0] + 0.19, hip[1] + 0.012 + 0.04 * (h.s > 0 ? flut : flut2), h.s * 0.09];
      const down2 = [hip[0] + 0.07 + 0.015 * Math.sin(T * 12 + h.s), hip[1] + 0.13, h.s * 0.07];
      const end = mix(mix(rest, out, flag), down2, hang);
      h.l.span(hip, end); set(h.foot, end[0], end[1], end[2] + h.s * 0.012);
      h.foot.rotation.z = Math.PI * flag * (1 - hang) - 1.5 * hang + 0.5 * (1 - flag);
    }
  } };
}
export const SCENES = { 'q-koala-holds-tight': make };
