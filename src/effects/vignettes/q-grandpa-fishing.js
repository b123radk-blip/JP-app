// おじいさん grandfather (w1002320): on a jetty over a misty lake at sunrise a big broad grandfather and his small grandson
// fish side by side. 10 s: 0.6 grandfather scratches his chin, 1.2 the boy does too; 2.0 he pushes his straw hat up, 2.5 so
// does the boy; 3.4 the float dips, grandfather lays his big hand over the small one; 4.3 they pull and a silver fish leaps
// over both heads and splashes back; 6.2 they look after it, then at each other; side by side until the loop starts again.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { toy } from './toy-people.js';
import { shadow, glow } from './scene-kit.js';
import { V3, hand, reachTo, span, stick, strawHat, lake, jetty, reeds, fish, bobber, waterY } from './q-grandpa-fishing-parts.js';

const LOOP = 10, DECK = 0.28;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const water = lake(u, L); group.add(water.group);
  const deck = jetty(u, 0.24, 1.14, -0.25, 0.05, DECK); deck.position.copy(L(0, 0, 0)); group.add(deck);
  const beds = [[1.34, -0.16, 1], [0.22, -0.2, 9]].map(([x, z, s], i) => { const r = reeds(u, 14, s); r.position.copy(L(x, waterY(z) - 0.01, z)); if (i === 1) r.scale.setScalar(0.8); group.add(r); return r; });

  const gp = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', mustache: 0xf4f2ee, outfit: 'sweater', top: 0x2d5f9e, bottom: 0x6a5c48, shoes: 0x3a2a20, skin: 'warm', glasses: 0x5a4632 });
  const boy = toy(u, { age: 'child', hair: 'short', hairColor: 'brown', outfit: 'tee', top: 0xc8452f, bottom: 0x31405c, shorts: true, skin: 'warm' });
  gp.group.scale.setScalar(1.14); boy.group.scale.setScalar(0.86); group.add(gp.group, boy.group);
  for (const [t, k] of [[gp, 1], [boy, 0.98]]) {
    const h = strawHat(u, t.dims.headR * k, t === gp ? 0x35506e : 0x8a2e22);
    h.position.set(0, t.dims.headY + t.dims.headR * 0.62, -t.dims.headR * 0.12); h.rotation.x = -0.24; t.head.add(h); t.hat = h; h.userData.y = h.position.y;
  }
  const rods = [gp, boy].map((t, i) => { const r = stick(u, i ? 0.008 : 0.011, 0.003, 0x8a5a2c, 'rod'); const l = stick(u, 0.0018, 0.0018, 0xf4f0e6, 'line'); group.add(r, l); return { r, l, len: (i ? 0.36 : 0.56) * u }; });
  const floats = [bobber(u), bobber(u)]; group.add(...floats); floats[1].scale.setScalar(0.85);
  const salmon = fish(u); group.add(salmon); salmon.scale.setScalar(1.35);
  const drops = many([[new THREE.SphereGeometry(0.011 * u, 8, 6), 0xeaf6ff]], 40, 0.8); drops.userData.flies = true; drops.name = 'splash'; group.add(drops);
  const ring = (() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.06 * u, 0.0035 * u, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf6e4da, transparent: true, depthWrite: false })); m.name = 'ring'; group.add(m); return m; })();
  const warm = glow(u, { color: 0xffa860, w: 0.75, h: 0.8 }); warm.position.copy(L(0.87, 0.52, -0.21)); warm.set(0.3); group.add(warm);
  const under = shadow(u, { w: 0.72, d: 0.19 }); under.position.copy(L(0.7, DECK + 0.003, -0.07)); under.set(0.6); group.add(under);

  const BITE = V3(1.02, 0, 0.36), LAND = V3(0.32, 0, 0.28), REST = V3(1.28, 0, 0.16);
  const at = (p, dy = 0) => L(p.x, waterY(p.z) + dy, p.z);
  const splash = (v, t0, p, first) => {
    const k = between(v, t0, t0 + 0.7), c = at(p);
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4, r = (0.02 + 0.09 * rand(i, 1)) * k * u, up = (0.08 + 0.14 * rand(i, 2)) * 4 * k * (1 - k) * u;
      drops.set(first + i, c.x + Math.cos(a) * r, c.y + up, c.z + Math.sin(a) * r * 0.5, k > 0 && k < 1 ? 1 - 0.5 * k : 0, 0);
    }
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    water.step(v, LOOP);
    beds.forEach((r, i) => { r.rotation.z = 0.035 * Math.sin(6.2832 * (2 * v / LOOP + i * 0.3)); });
    const chinG = inOut(v, 0.5, 0.4, 1.7, 0.35), chinB = inOut(v, 1.15, 0.35, 2.15, 0.35);
    const hatG = inOut(v, 2.0, 0.35, 2.7, 0.35), hatB = inOut(v, 2.55, 0.35, 3.2, 0.3);
    const over = inOut(v, 3.55, 0.45, 5.5, 0.5), pull = inOut(v, 4.1, 0.35, 5.0, 0.7);
    const follow = inOut(v, 4.35, 0.3, 5.9, 0.5), each = inOut(v, 6.3, 0.5, 9.2, 0.6), dip = inOut(v, 3.3, 0.15, 4.2, 0.2);
    const k = between(v, 4.35, 5.75), fx = BITE.x + (LAND.x - BITE.x) * k, fz = BITE.z + (LAND.z - BITE.z) * k;
    const fy = waterY(fz) + Math.sqrt(Math.max(0, 4 * k * (1 - k))) * 0.98 - 0.02;

    for (const [p, x, sc] of [[gp, 0.85, 1.14], [boy, 0.46, 0.86]]) {
      p.reset(); p.idle(t + (p === boy ? 1.3 : 0), LOOP);
      p.group.position.copy(L(x, p === gp ? -0.012 : 0, -0.07)); p.group.rotation.y = 0.34;
      p.sit(1, DECK * u / sc - (p === gp ? -0.01 : 0));
      p.face('smile', p === gp ? 0.6 : 0.5); p.blink(Math.max(bump(v, p === gp ? 2.9 : 3.0, 0.22), bump(v, 7.9, 0.22), bump(v, p === gp ? 9.4 : 8.8, 0.22)));
      p.lean(0.05 - 0.2 * pull, p === gp ? 0.1 * over + 0.05 * each : -0.07 * each);
    }
    // where each looks: the float, the leaping fish (up and left), then each other
    for (const [p, side, chin, hat] of [[gp, -1, chinG, hatG], [boy, 1, chinB, hatB]]) {
      const lift = follow * Math.sin(Math.PI * between(v, 4.35, 5.9)) , after = follow * between(v, 4.5, 5.5);
      p.look((0.15 - chin * 0.25) * (1 - each) - 0.55 * after * (1 - each) + side * 0.62 * each,
        -0.14 * (1 - follow) * (1 - each) + 0.45 * lift + chin * 0.18 + (p === boy ? 0.16 : -0.14) * each, 0.06 * chin + 0.07 * side * each + (p === boy ? -0.14 * chin : 0));
      if (hat) p.hat.position.y = p.hat.userData.y + 0.018 * u * hat;
      p.hat.rotation.x = -0.24 - 0.22 * hat;
    }
    // the free hand (their right): chin, then the brim; grandfather's then closes over the boy's
    const gm = V3(0, 0, 0).copy(gp.group.position), R = gp.dims.headR;
    gp.arm('R', [-0.015 * u + 0.012 * u * wobble(v, 0.9, 0.9, 5), gp.dims.neck + gp.dims.headY * 0.34, R * 1.3], chinG);
    boy.arm('R', [-boy.dims.headR * 1.35 + 0.016 * u * wobble(v, 1.5, 0.8, 5), boy.dims.neck + boy.dims.headY * 1.2, boy.dims.headR * 1.1], chinB);
    if (hatG > 0) gp.arm('R', [-R * 1.25, gp.dims.neck + gp.dims.headY * 1.55, R * 1.15], hatG);
    if (hatB > 0) boy.arm('R', [-boy.dims.headR * 1.3, boy.dims.neck + boy.dims.headY * 1.5, boy.dims.headR * 1.1], hatB);
    // the rods
    gp.arm('L', [0.13 * u, (0.34 + 0.05 * pull) * u, 0.17 * u], 1);
    boy.arm('L', [0.085 * u, (0.3 + 0.05 * pull) * u, 0.14 * u], 1);
    const bh = hand(boy, 'L');
    if (over > 0) reachTo(gp, 'R', bh.clone().add(V3(0.012 * u, 0.022 * u, 0.02 * u)), over);

    floats[1].position.copy(at(BITE, 0.004 * Math.sin(6.2832 * 3 * v / LOOP) - 0.045 * dip * (0.6 + 0.4 * Math.sin(v * 22))));
    const flying = k > 0 && k < 1;
    floats[0].position.copy(at(REST, 0.004 * Math.sin(6.2832 * 3 * v / LOOP + 2)));
    [gp, boy].forEach((p, i) => {
      const h = hand(p, 'L'), o = rods[i];
      const dir = V3(i ? 0.66 : 0.6, (i ? 0.42 : 0.62) + 0.55 * pull - (i ? 0.2 * dip : 0), i ? 0.36 : 0.3).normalize();
      const butt = h.clone().addScaledVector(dir, -0.05 * u), tip = h.clone().addScaledVector(dir, o.len);
      span(o.r, butt, tip);
      span(o.l, tip, floats[i ? 1 : 0].position);
    });

    salmon.visible = flying;
    if (flying) {
      salmon.position.copy(L(fx, fy, fz));
      const dy = 2 * (1 - 2 * k) * 0.98 / Math.max(0.3, Math.sqrt(4 * k * (1 - k))), dx = LAND.x - BITE.x;
      salmon.rotation.set(0, Math.PI, Math.atan2(dy, -dx)); salmon.rotateX(0.12 * Math.sin(v * 24));
    }
    splash(v, 4.33, BITE, 0); splash(v, 5.72, LAND, 20); drops.commit();
    const second = v >= 5.75, q = between(v, second ? 5.75 : 4.35, second ? 7.15 : 5.75);
    ring.position.copy(at(second ? LAND : BITE, 0.006)); ring.scale.setScalar(0.4 + 2 * q); ring.material.opacity = q > 0 && q < 1 ? 0.8 * (1 - q) : 0;
  } };
}
export const SCENES = { 'q-grandpa-fishing': make };
