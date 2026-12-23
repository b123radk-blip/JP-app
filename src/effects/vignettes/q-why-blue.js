// なぜ "why" (w1577120): 空はなぜ青いのですか. A green hilltop under an immense blue sky with one small cloud. A girl in red
// points straight up and turns to her grandfather: why? He looks up, lifts a finger, stops, scratches his head, pushes his hat
// back, looks from the side, shrugs and smiles; she laughs and points again. Sunlight opens into a fan of faint colours of
// which only the blue stays and spreads over the sky, while he scratches his head again (held 6.9-9.3). 10 s.
import * as THREE from 'three';
import { acts, inOut, bump, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { toy, SKINS } from './toy-people.js';
import { glow, mat } from './scene-kit.js';
import { bigHand, onHand, segment, shoulder } from './q-how-look-parts.js';
import { hill, hillY, cloud, hat, fan, sunDot, butterflies } from './q-why-blue-parts.js';

const LOOP = 10, RED = 0xe02a30;
const ease = (v, a, b) => EASE.smooth(between(v, a, b));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const land = hill(u, L); group.add(land.group);
  const puff = cloud(u); group.add(puff);
  const bugs = butterflies(u, L); group.add(bugs.mesh);
  const sun = sunDot(u); sun.position.copy(L(1.3, 1.08, -0.45)); group.add(sun);
  const halo = glow(u, { color: 0xffe9a0, w: 0.3 }); halo.position.copy(L(1.3, 1.08, -0.44)); group.add(halo);
  const light = fan(u); light.position.copy(L(0.85, 0.66, -0.46)); group.add(light);

  const girl = toy(u, { age: 'child', hair: 'ponytail', hairColor: 'chestnut', outfit: 'dress', top: RED, bottom: RED, shoes: 0x5a2418 });
  const old = toy(u, { age: 'elder', hair: 'bald-with-sides', hairColor: 'white', outfit: 'sweater', top: 0xc89a54, bottom: 0x4a4440, mustache: true, glasses: true, trim: 0xf4ead4 });
  group.add(girl.group, old.group); girl.group.scale.setScalar(1.12); old.group.scale.setScalar(1.1);
  const straw = hat(u); old.head.add(straw);
  // long arms for pointing: the toys' own are too short to be read against the sky
  const skin = new THREE.MeshStandardMaterial({ color: SKINS.light, emissive: SKINS.light, emissiveIntensity: 0.25, roughness: 0.75 });
  const redCloth = mat.cloth(u, RED, { light: 0.25 }), knit = mat.cloth(u, 0xc89a54, { light: 0.25 });
  const reach = (who, material, r, name) => { const g = { sleeve: segment(u, material, r, r * 0.75, `${name}-sleeve`), arm: segment(u, skin, r * 0.62, r * 0.52, `${name}-arm`), hand: bigHand(u, 'point', 'light', 1) }; who.group.add(g.sleeve, g.arm, g.hand); return g; };
  const hers = reach(girl, redCloth, 0.034, 'girl'), his = reach(old, knit, 0.037, 'old');
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  // stretches the long arm from the shoulder toward `dir`, k 0..1 from the toy's own short arm
  const point = (who, age, g, s, dir, len, k, whole) => {
    const side = s > 0 ? 'L' : 'R', show = k > 0.02;
    g.sleeve.visible = g.arm.visible = g.hand.visible = show;
    shoulder(u, who, s, age, a); c.set(...dir).normalize();
    who.arm(side, b.copy(a).addScaledVector(c, 0.3 * u), k);
    if (!show) { g.sleeve.span(a, a); g.arm.span(a, a); return; }
    who.handPos(side, b); c.multiplyScalar(len * u).add(a); b.lerp(c, EASE.smooth(k));
    c.lerpVectors(a, b, whole); g.sleeve.span(a, c); g.arm.span(c, b);
    g.hand.position.copy(b); g.hand.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP, c.subVectors(b, a).normalize()); g.hand.scale.setScalar(1.35);
  };
  const GX = 0.53, OX = 1.07, Z = 0.06;

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v, f = v / LOOP;
    land.step(f); bugs.step(f);
    puff.position.copy(L(0.93 + 0.035 * Math.sin(f * Math.PI * 2), 0.98, -0.42));
    halo.set(0.55 + 0.25 * inOut(v, 6.6, 0.5, 9.2, 0.6));
    light.set(ease(v, 6.3, 7.0), ease(v, 7.15, 7.7), ease(v, 7.5, 8.3), inOut(v, 6.25, 0.4, 9.35, 0.65));

    const p1 = inOut(v, 0.5, 0.55, 5.4, 0.45), p2 = inOut(v, 6.35, 0.45, 9.35, 0.5), up = Math.max(p1, p2);
    const toHim = Math.max(inOut(v, 1.3, 0.4, 2.3, 0.4), inOut(v, 3.6, 0.5, 5.3, 0.4), inOut(v, 7.2, 0.5, 9.3, 0.5)), laugh = inOut(v, 5.95, 0.3, 6.6, 0.4);
    girl.reset(); girl.idle(t, LOOP);
    girl.group.position.copy(L(GX, hillY(GX, Z) - 0.012, Z)); girl.group.rotation.y = 0.32;
    girl.sit(1, 0); girl.lean(-0.06 * up, 0);
    girl.face(laugh > 0.3 ? 'happy' : toHim > 0.3 ? 'thinking' : 'smile', laugh > 0.3 ? laugh : toHim > 0.3 ? toHim * 0.5 : 1);
    girl.blink(bump(v, 2.6, 0.16) + bump(v, 7.9, 0.16));
    girl.look(lerp(-0.1, 0.72, Math.max(toHim, laugh)), lerp(0.36, 0.1, Math.max(toHim, laugh)), 0.22 * toHim);
    point(girl, 'child', hers, -1, [-0.55, 1, 0.14], 0.38, up, 0.42);
    girl.arm('L', [0.13 * u, 0.09 * u, 0.06 * u], 1);

    // grandfather: looks up, a finger, stops, scratches, pushes back the hat, looks askew, shrugs, scratches again
    const lookUp = inOut(v, 2.0, 0.5, 5.5, 0.4), finger = inOut(v, 2.45, 0.4, 3.35, 0.35);
    const scratch = Math.max(inOut(v, 3.45, 0.4, 4.25, 0.25), inOut(v, 6.9, 0.45, 9.25, 0.45)), pushHat = inOut(v, 4.3, 0.35, 4.75, 0.3);
    const askew = inOut(v, 4.9, 0.4, 5.5, 0.4), shrug = inOut(v, 5.65, 0.35, 6.55, 0.4), back = Math.max(inOut(v, 4.4, 0.4, 9.2, 0.5), scratch * 0.6);
    old.reset(); old.idle(t + 1.3, LOOP);
    old.group.position.copy(L(OX, hillY(OX, Z) - 0.012, Z)); old.group.rotation.y = -0.34;
    old.sit(1, 0); old.lean(-0.1 * lookUp, -0.16 * askew);
    const open = inOut(v, 2.2, 0.35, 2.95, 0.3);
    old.face(shrug > 0.2 ? 'happy' : open > 0.2 ? 'surprised' : 'thinking', shrug > 0.2 ? shrug : open > 0.2 ? open * 0.6 : Math.max(scratch, askew));
    old.blink(bump(v, 1.1, 0.16) + bump(v, 8.4, 0.18));
    const atHer = Math.max(inOut(v, 0.9, 0.4, 1.9, 0.4), shrug, laugh);
    const skyward = Math.max(lookUp, scratch);
    old.look(-0.6 * atHer + 0.1 * skyward - 0.35 * askew, 0.34 * skyward * (1 - atHer), 0.45 * askew + 0.22 * scratch - 0.15 * shrug);
    point(old, 'elder', his, 1, [0.55, 0.8, 0.35], 0.24, finger, 0.82);
    if (scratch > 0.001) old.arm('L', [0.17 * u, (0.56 + 0.008 * Math.sin(v * 20)) * u, 0.03 * u], scratch);
    else if (pushHat > 0.001) old.arm('L', [0.12 * u, 0.56 * u, 0.13 * u], pushHat);
    if (shrug > 0.001) { old.arm('L', [0.3 * u, 0.33 * u, 0.14 * u], shrug); old.arm('R', [-0.3 * u, 0.33 * u, 0.14 * u], shrug); }
    else old.arm('R', [-0.14 * u, 0.1 * u, 0.08 * u], 1);
    const H = old.dims.headY, R = old.dims.headR;
    straw.position.set(-0.012 * u * scratch, H + R * (0.72 - 0.05 * back), -R * 0.22 * back);
    straw.rotation.set(-0.12 - 0.34 * back, 0, -0.04 - 0.16 * scratch);
  } };
}
export const SCENES = { 'q-why-blue': make };
