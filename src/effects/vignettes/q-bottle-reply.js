// 返事 reply (w1512220): a castaway on a tiny island draws himself waving (0..1.6), rolls it into a green bottle, kisses it
// and throws it far out (plop, 3.2), sits down to wait years (3.2..3.7). At once a blue bottle flies back out of the sea
// (3.8..4.4). He stares, pulls the cork, holds up the answer: a whale waving (6.0..9.2, the held picture), while the real
// whale surfaces behind the island and waves its fin; he waves back. 9.2..10 everything goes home.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, rand, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { many } from '../pieces/kit-things.js';
import { G } from '../pieces/shape-kit.js';
import { toy } from './toy-people.js';
import { fader } from './scene-kit.js';
import { sea, island, bottle, manSheet, whaleSheet, straw, beard, whale } from './q-bottle-reply-parts.js';
const LOOP = 10;
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const world = new THREE.Group(); world.name = 'world'; world.position.copy(L(0.85, 0.19, 0)); world.rotation.x = 0.22; world.scale.setScalar(1.12); group.add(world);
  const P = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const water = sea(u), isle = island(u), sent = bottle(u, 0x2fb45a), back = bottle(u, 0x2a66e8), mine = manSheet(u), reply = whaleSheet(u), moby = whale(u);
  const m = u * 0.82, man = toy(m, { age: 'adult', hair: 'long', hairColor: 'brown', skin: 'tan', outfit: 'tee', top: 0xc8b48c, bottom: 0x6a5038, shorts: true, shoes: 0xb47c54, mustache: 0x9a6a3c });
  const R = man.dims.headR / u;
  const hat = straw(u), hair = beard(u); hat.scale.setScalar(R * 1.02); hair.scale.setScalar(R); hat.position.set(0, man.dims.headY + man.dims.headR * 0.68, -man.dims.headR * 0.08); hat.rotation.x = -0.22; hair.position.y = man.dims.headY; man.head.add(hat, hair);
  const coal = new THREE.Mesh(new THREE.CapsuleGeometry(0.011 * u, 0.06 * u, 6, 12), new THREE.MeshStandardMaterial({ color: 0x1a1a1e, roughness: 0.9 })); coal.name = 'charcoal';
  man.group.add(coal, mine.group, reply.group);
  const drops = many([[G.sphere(0.016 * u), 0xeafcff]], 34, 0.7); drops.userData.flies = true;
  const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(u, 0.06 * u, 8, 48).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf2ffff, transparent: true, depthWrite: false })); r.name = 'ripple'; world.add(r); return r; });
  const foam = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 6, 72).rotateX(Math.PI / 2).scale(1, 0.25, 1), new THREE.MeshBasicMaterial({ color: 0xe8ffff, transparent: true, depthWrite: false })); foam.name = 'foam'; world.add(foam);
  world.add(water.mesh, isle.group, moby.group, man.group, sent.group, back.group, drops);
  const fades = { mine: fader(mine.group), reply: fader(reply.group), sent: fader(sent.group), back: fader(back.group) };
  const E = (v, a, b) => EASE.smooth(between(v, a, b));
  const mix = (a, b, k) => a.map((x, i) => lerp(x, b[i], k));
  const show = (obj, f, k) => { f(k); obj.visible = k > 0.01; };
  const OUT = [-0.47, -0.02, -0.04], FROM = [0.46, -0.06, 0.16], LAND = [0.19, 0.045, 0.13], HOME = [0.17, 0.04, 0.12];
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, ph = v / LOOP;
    water.U.ph.value = ph; isle.fronds.rotation.z = 0.02 * Math.sin(ph * Math.PI * 4);
    // the man
    const sit = E(v, 3.15, 3.7) - E(v, 9.15, 9.7);
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(P(-0.02, 0.052 - 0.006 * sit, 0.03)); man.group.rotation.set(-0.2, 0.05, 0);
    man.sit(sit, 0.012 * m); man.lean(0.1 * bump(v, 3.5, 0.9) - 0.1 * bump(v, 2.45, 0.2) + 0.2 * bump(v, 2.68, 0.35), 0);
    const turn = E(v, 6.9, 7.6) - E(v, 8.7, 9.3);
    const watching = inOut(v, 3.8, 0.2, 5.2, 0.4);
    const yaw = (v > 2.75 && v < 3.6 ? -0.45 * inOut(v, 2.75, 0.2, 3.3, 0.3) : 0) + 0.35 * watching + 0.75 * turn;
    const pitch = -0.3 * (v < 2 ? 1 - E(v, 1.6, 2) : E(v, 9.6, 10)) - 0.25 * bump(v, 3.35, 0.8) - 0.28 * watching + 0.22 * turn;
    man.look(yaw, pitch, 0); man.face(v > 7.8 && v < 9.4 ? 'smile' : v > 4.3 && v < 5.6 ? 'thinking' : 'neutral', 1); man.blink(bump(v, 0.9, 0.18) + bump(v, 3.6, 0.3) + bump(v, 4.8, 0.18) + bump(v, 8.3, 0.18));
    const hand = (side, p, k) => man.arm(side, [p[0] * m, p[1] * m, p[2] * m], k);
    // left hand: holds his sheet while drawing, later waves to the whale
    const holdL = 1 - E(v, 1.9, 2.2) + E(v, 9.5, 9.9), wave = E(v, 7.6, 8.0) - E(v, 8.9, 9.3);
    if (wave > 0) hand('L', [0.33 + 0.07 * Math.sin(v * 9), 0.68, 0.04], wave); else hand('L', [0.16, 0.4, 0.17], Math.min(1, holdL));
    // right hand: draws, takes the bottle, kisses, throws; later takes the reply and holds it up
    const mouth = [-0.03, 0.55, 0.19], wind = [-0.24, 0.66, -0.02], fling = [-0.3, 0.6, 0.18];
    let r = null, rk = 1;
    const scrib = [-0.08 + 0.025 * Math.sin(v * 13), 0.36 + 0.022 * Math.sin(v * 21), 0.21];
    if (v < 1.55) r = scrib;
    else if (v < 2.0) r = mix(scrib, [-0.02, 0.4, 0.2], E(v, 1.55, 2.0));
    else if (v < 2.45) r = mix([-0.02, 0.4, 0.2], mouth, E(v, 2.05, 2.35));
    else if (v < 2.62) r = mix(mouth, wind, E(v, 2.45, 2.62));
    else if (v < 3.3) { r = mix(wind, fling, EASE.out(between(v, 2.62, 2.82))); rk = 1 - E(v, 3.0, 3.3); }
    else if (v < 4.75) { r = fling; rk = 0; }
    else if (v < 9.2) { r = mix([0.0, 0.22, 0.22], [-0.27, 0.44, 0.17], E(v, 5.5, 6.1)); rk = E(v, 4.75, 5.15); }
    else if (v < 9.6) { r = [-0.27, 0.44, 0.17]; rk = 1 - E(v, 9.2, 9.6); }
    else { r = scrib; rk = E(v, 9.6, 9.95); }
    hand('R', r, rk);
    const hr = man.handPos('R'), hl = man.handPos('L');
    coal.visible = v < 1.6 || v > 9.65; coal.position.copy(hr).add(P(0.03, 0.022, 0.012)); coal.rotation.set(0.5, 0, -0.9);
    // his drawing
    const rolled = v > 9.5 ? 0 : E(v, 1.6, 1.95);
    mine.group.position.copy(P(...mix([0.0, 0.35, 0.165], [-0.01, 0.33, 0.19], rolled)));
    mine.group.scale.set(lerp(1.15, 0.08, rolled), lerp(1.15, 0.6, rolled), 1); mine.group.rotation.x = -0.12;
    mine.draw(v > 9.6 ? 0 : E(v, 0.1, 1.45));
    show(mine.group, fades.mine, v < 2.0 ? 1 : v > 9.55 ? E(v, 9.55, 9.95) : 0);
    // the green bottle: in the sand, in his hand, through the air, gone
    const inHand = v >= 2.0 && v < 2.75;
    const g = sent.group; let gk = 1; g.scale.setScalar(1.15); back.group.scale.setScalar(1.2);
    man.group.updateMatrix();
    const inWorld = (p) => p.clone().applyMatrix4(man.group.matrix);
    const palm = inWorld(hr.clone().add(P(0, -0.075, 0.035)));
    if (v < 2.0) { g.position.copy(P(...HOME)); g.rotation.set(0, 0, 0); if (v > 1.7) g.position.copy(P(...mix(HOME, [-0.02, 0.19, 0.2], E(v, 1.7, 2.0)))); }
    else if (inHand) { g.position.copy(P(-0.02, 0.19, 0.2)).lerp(palm, E(v, 2.0, 2.15)); g.rotation.set(-0.5 * bump(v, 2.3, 0.3), 0, 0.5 * E(v, 2.45, 2.65)); }
    else if (v < 3.25) { const k = between(v, 2.75, 3.25), from = [-0.27, 0.49, 0.14]; const p = mix(from, OUT, k); p[1] += 0.3 * Math.sin(Math.PI * k); g.position.copy(P(...p)); g.rotation.set(0, 0, 0.5 + k * 7.5); }
    else if (v < 9.3) gk = 0;
    else { g.position.copy(P(...HOME)); g.rotation.set(0, 0, 0); gk = E(v, 9.3, 9.9); }
    show(g, fades.sent, gk);
    // the blue bottle: out of the sea, into the sand, up into his hand, gone
    const b = back.group, take = E(v, 4.95, 5.2) - E(v, 6.2, 6.7); let bk = 0;
    if (v >= 3.8 && v < 4.4) { const k = between(v, 3.8, 4.4), p = mix(FROM, LAND, k); p[1] += 0.34 * Math.sin(Math.PI * k); b.position.copy(P(...p)); b.rotation.set(0, 0, 1.15 - (1 - k) * 7.4); bk = 1; }
    else if (v >= 4.4 && v < 9.6) {
      const lap = P(0.05, 0.085, 0.2);
      b.position.copy(P(...LAND)).lerp(lap, take); b.rotation.set(0, 0, lerp(1.15, 0.7, take) + 0.14 * wobble(v, 4.4, 0.6, 3)); bk = 1 - E(v, 9.2, 9.6);
    }
    show(b, fades.back, bk);
    const pop = between(v, 5.25, 5.65);
    back.cork.position.set(-0.13 * u * pop, (0.215 + 0.11 * pop + 0.12 * Math.sin(Math.PI * pop)) * u, 0); back.cork.rotation.z = pop * 6; back.cork.visible = pop < 1;
    back.paper.visible = v < 5.55;
    // the reply sheet: out of the neck, unrolls, held up to us
    const up = E(v, 5.5, 6.1), neck = man.group.worldToLocal ? b.position.clone().add(P(-0.11, 0.13, 0)).applyMatrix4(man.group.matrix.clone().invert()) : null;
    reply.group.position.copy(neck).lerp(hr.clone().add(P(-0.085, 0.07, 0.03)), up);
    reply.group.scale.set(lerp(0.08, 1.35, E(v, 5.8, 6.25)), lerp(0.55, 1.35, up), 1.2); reply.group.rotation.set(0.0, 0.1, 0.03);
    reply.draw(1); show(reply.group, fades.reply, v < 5.5 ? 0 : 1 - E(v, 9.2, 9.6));
    // the whale
    const rise = E(v, 5.9, 6.8) - E(v, 9.15, 9.95);
    moby.group.position.copy(P(0.32, lerp(-0.34, 0.135, rise) + 0.008 * Math.sin(ph * Math.PI * 8), -0.24)); moby.group.rotation.set(-0.1, -0.12, -0.05);
    moby.fin.rotation.z = lerp(-0.4, 0.95 + 0.38 * Math.sin((v - 6.6) * 7), E(v, 6.5, 7.0) - E(v, 9.0, 9.4));
    moby.clip(world); moby.group.visible = rise > 0.02;
    foam.position.copy(P(0.32, 0.006, -0.24)); foam.scale.set(0.235 * u * Math.min(1, rise * 1.6), u, 0.15 * u * Math.min(1, rise * 1.6)); foam.material.opacity = 0.75 * E(rise, 0, 0.3); foam.visible = rise > 0.02;
    // splashes (where the bottles go in and out, and where the whale comes up) and his spout
    const bursts = [[3.25, OUT, 1], [3.8, FROM, 0.9], [6.05, [0.32, 0, -0.1], 1.6]];
    for (let i = 0; i < 34; i++) {
      let p = [0, -1, 0], s = 0;
      if (i < 24) { const [at, c, size] = bursts[Math.floor(i / 8)], k = (v - at) / 0.65, a = (i % 8) * 0.785 + rand(i, 1);
        if (k > 0 && k < 1) { p = [c[0] + Math.cos(a) * 0.09 * size * k, 0.01 + size * (0.12 + 0.1 * rand(i, 2)) * 4 * k * (1 - k), c[2] + Math.sin(a) * 0.06 * size * k]; s = (1 - k * 0.6) * size; } }
      else { const k = (v - 6.75 - (i - 24) * 0.05) / 0.8, side = i % 2 ? 1 : -1; if (k > 0 && k < 1) { p = [0.32 + side * (0.02 + 0.09 * k) * (0.5 + rand(i, 3)), 0.32 + 0.2 * Math.sin(k * 2.2), -0.23]; s = (1 - k) * 1.1; } }
      drops.set(i, p[0] * u, p[1] * u, p[2] * u, s, 0);
    }
    drops.commit();
    [[3.25, OUT], [3.8, FROM]].forEach(([at, c], i) => { const k = between(v, at, at + 0.9); rings[i].position.copy(P(c[0], 0.006, c[2])); rings[i].scale.setScalar(0.03 + 0.09 * EASE.out(k)); rings[i].material.opacity = k > 0 && k < 1 ? 0.8 * (1 - k) : 0; rings[i].visible = k > 0 && k < 1; });
  } };
}
export const SCENES = { 'q-bottle-reply': make };
