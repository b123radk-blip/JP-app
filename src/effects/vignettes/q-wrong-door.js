// 間違える to make a mistake (w1215330): a hotel corridor, three equal green doors. A man in striped pyjamas (towel,
// toothbrush, key) walks in from the right and opens the middle door: three bears at tea. Silence, a spoon clinks; the
// biggest bear sets down its cup and points to the next door. He bows, shuts the door, looks at his key, opens the left
// one: his bed. Held: he stands in his door, the bears in theirs holding out his lost slipper.
// Loop 10 s: walk 0-1.4, open 1.6-2.1, silence to 3.3, point 3.7, bow 4.4, shut 5.1-5.7, left door 6.5-7.0,
// hold 7.2-9.2, doors shut 9.2-9.8, he steps back into his room.
import * as THREE from 'three';
import { acts, inOut, bump, wobble, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { fader } from './scene-kit.js';
import { toy } from './toy-people.js';
import { AGES } from './toy-people-body.js';
import * as P from './q-wrong-door-parts.js';

const LOOP = 10, PJ = 0x4a86c0;
// still meshes of one material, placed where they are now, become one mesh in `root`
function bake(root, meshes) {
  root.updateMatrixWorld(true);
  const back = root.matrixWorld.clone().invert(), geos = meshes.map((m) => m.geometry.clone().applyMatrix4(new THREE.Matrix4().multiplyMatrices(back, m.matrixWorld)));
  const all = new THREE.BufferGeometry(), index = [];
  for (const k of ['position', 'normal', 'color']) all.setAttribute(k, new THREE.Float32BufferAttribute(geos.flatMap((g) => Array.from(g.attributes[k].array)), 3));
  geos.reduce((n, g) => { index.push(...Array.from(g.index ? g.index.array : g.attributes.position.array.keys()).slice(0, g.index ? undefined : g.attributes.position.count).map((i) => i + n)); return n + g.attributes.position.count; }, 0);
  all.setIndex(index);
  const one = new THREE.Mesh(all, meshes[0].material); one.name = 'tea-things';
  meshes.forEach((m) => m.removeFromParent()); root.add(one);
}
// pyjama stripes, painted on wherever the cloth has the pyjama colour
function stripes(root, u) {
  const c = new THREE.Color(PJ);
  root.traverse((o) => {
    if (!o.isMesh || !o.material.vertexColors) return;
    const m = o.material, base = m.onBeforeCompile;
    m.onBeforeCompile = (s, r) => {
      base.call(m, s, r);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;').replace('#include <color_fragment>',
        `#include <color_fragment>\nif (distance(vColor.rgb, vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})) < 0.02 && fract(vAt.x / ${(0.03 * u).toFixed(6)}) < 0.36) diffuseColor.rgb = vec3(0.82, 0.83, 0.8);`);
    };
    m.customProgramCacheKey = () => 'kit-glow-stripes';
  });
}
function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const { DOOR, floorY } = P, Y0 = floorY(DOOR.z);
  const V = (x, y, z) => new THREE.Vector3(x * u, y * u, z * u);
  const UP = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), from = new THREE.Vector3();
  const point = (m, at, to) => { m.position.copy(at); m.quaternion.setFromUnitVectors(UP, dir.copy(to).sub(at).normalize()); };
  const add = (o, x, y, z) => { if (x !== undefined) o.position.copy(L(x, y, z)); group.add(o); return o; };
  add(P.corridor(u, L));
  const doors = DOOR.x.map((x) => add(P.door(u), x - DOOR.w / 2 + 0.002, Y0, DOOR.z - 0.012));
  // the two rooms, shown only while their door is open
  const bedroom = add(P.inside(u, L, DOOR.x[0], 'bedroom', 0xf0c88a)); const bed = P.bed(u); bed.scale.set(1.05, 1.35, 1.05); bed.position.y = -0.35 * Y0 * u; bedroom.add(bed); bedroom.position.x += 0.02 * u;
  const tea = add(P.inside(u, L, DOOR.x[1], 'tearoom', 0xe9a860));
  const party = new THREE.Group(); party.name = 'party'; party.position.z = -0.085 * u; tea.add(party);   // behind the door's plane
  const table = P.teaTable(u); table.position.set(0, 0, -0.245 * u); party.add(table);
  const spoon = P.spoon(u); party.add(spoon);
  const seat = (b, x, y, z) => { b.g.position.set(x * u, (Y0 + y) * u, z * u); party.add(b.g); return b; };
  const big = seat(P.bear(u, 1.55, 'bear-big'), 0.02, 0.24, -0.39);
  const small = [seat(P.bear(u, 1.18, 'bear-left'), -0.115, 0.15, -0.285), seat(P.bear(u, 1.18, 'bear-right'), 0.115, 0.15, -0.285)];
  const cups = small.map((b, i) => { const c = P.teacup(u, 'cup-' + i); party.add(c); return c; });
  const bigCup = P.teacup(u, 'cup-big'); party.add(bigCup);
  const arm = P.paw(u, 0.15, 'arm-point'), other = P.paw(u, 0.09, 'arm-rest'); party.add(arm, other);
  const smallArms = small.map((b, i) => { const a = P.paw(u, 0.075, 'arm-small-' + i); party.add(a); return a; });
  small.forEach((b, i) => {
    const s = i ? 1 : -1;
    point(smallArms[i], V(s * 0.165, Y0 + 0.28, -0.27), V(s * 0.1, Y0 + 0.35, -0.2));
    cups[i].position.copy(V(s * 0.066, Y0 + 0.33, -0.168)); cups[i].rotation.y = i ? 0 : Math.PI;
  });
  point(other, V(0.095, Y0 + 0.42, -0.33), V(0.09, Y0 + 0.34, -0.25));
  bake(party, [table, ...smallArms, ...cups, other, big.g.children[0], ...small.map((b) => b.g.children[0])]);
  const slip = P.slipper(u); party.add(slip);

  const man = toy(u, { age: 'adult', hair: 'sidepart', hairColor: 'brown', outfit: 'pyjamas', top: PJ, bottom: PJ, trim: PJ, shoes: 0xc8282e, mustache: 'brown', skin: 'light' });
  add(man.group); stripes(man.group, u);
  const tw = P.towel(u, AGES.adult.chest); tw.position.y = (AGES.adult.neck - AGES.adult.hip - 0.008) * u; man.head.parent.add(tw);
  const key = P.key(u), brush = P.toothbrush(u); man.group.add(key, brush);
  const fade = fader(man.group);

  // a plan point seen from the man (his group's own frame)
  const rel = (x, y, z) => L(x, y, z).sub(man.group.position).applyAxisAngle(UP, -man.group.rotation.y);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const E = (a, b, e = EASE.smooth) => e(between(v, a, b));
    const mid = E(1.7, 2.2) - E(5.15, 5.7) + E(7.15, 7.65, EASE.out) - E(9.2, 9.65);
    const left = E(6.5, 6.95) - E(9.25, 9.75);
    [left, mid].forEach((k, i) => { doors[i].rotation.y = 0.22 * k; doors[i].scale.x = 1 - 0.91 * Math.min(1, k); });   // foreshortened, so no leaf cuts through the room
    tea.visible = mid > 0.005; bedroom.visible = left > 0.005;

    // the man: where he stands and which way he faces
    const come = E(0, 1.35, (k) => k * (1.6 - 0.6 * k)), go = E(5.75, 6.4), inn = E(6.85, 7.25), back = E(9.0, 9.4);
    let x = lerp(1.46, 1.11, come), z = lerp(0.04, 0.015, come), yaw = -Math.PI / 2 + 0.2 * E(1.0, 1.5);
    x = lerp(x, 0.6, go); z = lerp(z, -0.02, go);
    yaw = lerp(yaw, -1.45, go); yaw = lerp(yaw, -2.45, E(6.3, 6.6)); yaw = lerp(yaw, 0.3, inn);
    x = lerp(x, 0.52, inn); z = lerp(z, -0.05, inn);
    z = lerp(z, -0.3, back); x = lerp(x, 0.47, back); yaw = lerp(yaw, 2.9, E(8.95, 9.15));
    man.reset(); man.idle(t, LOOP);
    man.group.position.copy(L(x, floorY(z), z)); man.group.rotation.y = yaw;
    fade(Math.min(between(v, 0, 0.35), 1 - between(v, 9.3, 9.45)));
    const walk = inOut(v, 0, 0.2, 1.1, 0.3) + inOut(v, 5.75, 0.15, 6.2, 0.2) + inOut(v, 6.85, 0.1, 7.05, 0.15) * 0.6 + inOut(v, 9.0, 0.1, 9.3, 0.1);
    man.legs(v * 1.7, Math.min(1, walk));
    man.blink(bump(v, 0.8, 0.18) + bump(v, 2.55, 0.2) + bump(v, 3.0, 0.18) + bump(v, 8.3, 0.2));
    const bow = inOut(v, 4.4, 0.45, 4.95, 0.35);
    man.lean(0.75 * bow, 0);
    man.face(v > 6.95 ? 'smile' : v > 2.2 && v < 5.9 ? 'neutral' : v > 5.9 ? 'thinking' : 'smile', 1);
    // head: at the bears, down at the key, up at the door, over to the bears
    man.look(0.55 * inOut(v, 1.7, 0.3, 5.3, 0.3) * (1 - bow) * 0.4 + 0.35 * E(7.2, 7.6) * (1 - E(8.9, 9.1)) + 0.5 * inOut(v, 5.8, 0.2, 6.0, 0.2),
      -0.38 * inOut(v, 5.9, 0.2, 6.2, 0.2) - 0.3 * bow, 0.1 * E(7.4, 7.9) * (1 - E(8.9, 9.1)));
    if (v > 6.2 && v < 6.6) man.lean(0, 0), man.hop(-0.008 * u * bump(v, 6.2, 0.4));
    // left hand: the key (held up to be looked at). right hand: the door, else the toothbrush
    const show = inOut(v, 5.85, 0.25, 6.3, 0.2), turnKey = inOut(v, 6.35, 0.2, 6.55, 0.2);
    const tl = V(0.11, 0.34 + 0.1 * Math.max(show, E(0.2, 0.8) - E(1.4, 1.7)), 0.16).lerp(rel(x - 0.17, 0.6, z + 0.13), turnKey);
    man.arm('L', tl, 1);
    const opening = inOut(v, 1.4, 0.3, 1.8, 0.35), shutting = inOut(v, 4.95, 0.25, 5.45, 0.3);
    const tr = V(-0.15, 0.37, 0.1);
    if (opening > 0) tr.lerp(rel(0.99, 0.5, -0.12), opening);
    if (shutting > 0) tr.lerp(rel(0.96, 0.48, -0.12), shutting);
    man.arm('R', tr, 1);
    const hr = man.handPos('R'), hl = man.handPos('L');
    brush.position.copy(hr).add(V(0, 0.005, 0.038)); brush.rotation.set(0, 0, 0.25); 
    key.position.copy(hl).add(V(0, 0.072, 0.03)); key.rotation.set(0, -yaw * 0.8, 0.15 * wobble(v, 6.0, 0.8, 4)); key.scale.setScalar(1.15 + 0.55 * Math.max(show, turnKey));

    // the bears: at tea, then every eye on him
    const see = E(1.95, 2.35) * (1 - E(5.3, 5.7)) + E(7.2, 7.6) * (1 - E(9.2, 9.6));
    const to = v < 6 ? 0.55 : -0.75;
    big.head.rotation.set(0.06 * inOut(v, 4.6, 0.25, 4.9, 0.3), to * see - 0.2 * inOut(v, 3.75, 0.3, 4.3, 0.3), 0.08 * E(7.8, 8.2) * see);
    small.forEach((b, i) => b.head.rotation.set(0, to * see * (i ? 1 : 0.9) + (i ? -0.25 : 0.25) * (1 - see), 0));
    // the big bear: cup to the table, then the paw points to the next door; later it holds out the slipper
    const down = E(2.95, 3.65), pt = E(3.7, 4.15, EASE.back) * (1 - E(5.4, 5.7)), give = E(7.35, 7.8, EASE.back) * (1 - E(9.2, 9.6));
    const sh = V(-0.055, Y0 + 0.42, -0.33), held = V(-0.075, Y0 + 0.41, -0.2), rest = V(-0.085, Y0 + 0.256, -0.19);
    const pawAt = held.clone().lerp(rest, down);
    pawAt.lerp(V(-0.19, Y0 + 0.53 + 0.015 * bump(v, 4.2, 0.35), -0.18), Math.max(0, pt));
    pawAt.lerp(V(-0.105, Y0 + 0.49, -0.1), Math.max(0, give));
    const reach = from.copy(pawAt).sub(sh).length() / (0.15 * u);
    point(arm, sh, pawAt); arm.scale.set(1, reach, 1);
    bigCup.position.copy(held.lerp(rest, down)).add(V(0, -0.008, 0.026));
    slip.visible = v > 6; slip.position.copy(pawAt).add(V(-0.012, 0.035, 0.025)); slip.rotation.set(0.5, -1.25, 0.15); slip.scale.setScalar(1.35);
    const clink = bump(v, 2.7, 0.3);
    spoon.position.copy(V(0.07, Y0 + 0.256 + 0.035 * clink, -0.17)); spoon.rotation.set(0, 0.5, 0.6 * wobble(v, 2.95, 0.6, 7) + 0.5 * clink);
  } };
}
export const SCENES = { 'q-wrong-door': make };
