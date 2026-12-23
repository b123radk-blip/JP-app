// 涼しい cool (w1554370): the deep shade of an old veranda, the garden outside in hot sun. 9 s: 0-1.6 all still and warm,
// 1.6-2.8 a breeze comes in (streaks, maple leaves turn over, blind, then chime and strip), 2.8-6.8 held: the strip streams,
// the glass bowl swings, a glint at each touch of the clapper (every 0.8 s), the light cools blue-green; 6.8-8.8 it rests.
import * as THREE from 'three';
import { acts, bump, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { shadow } from './scene-kit.js';
import { veranda, garden, bowl, cord, clapperBead, strip, blindPiece, maple, teaGlass, fan, streaks, glint, floorAt, TILT } from './q-windchime-shade-parts.js';
const LOOP = 9, FIRST = 2.8, HALF = 0.8;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const w = new THREE.Group(); w.name = 'veranda-scene'; w.position.copy(L(0, 0, 0)); group.add(w);
  const at = (o, x, y, z, parent = w) => { o.position.set(x * u, y * u, z * u); parent.add(o); return o; };
  const house = veranda(u), sky = garden(u); w.add(house.g, sky.mesh);

  // the chime: cord from the beam, bowl, inside it the clapper's cord, and below that the paper strip
  const chime = at(new THREE.Group(), 0.6, 1.075, 0.12); chime.name = 'wind-chime';
  chime.add(cord(u, 0.2, 'hang-cord'));
  const bell = at(bowl(u), 0, -0.315, 0, chime);
  const pend = at(new THREE.Group(), 0, 0.11, 0, bell); pend.name = 'clapper-swing';
  pend.add(cord(u, 0.31, 'clapper-cord'));
  at(clapperBead(u), 0, -0.175, 0, pend);
  const paper = strip(u, 0.31, 0.088); at(paper.mesh, 0, -0.3, 0, pend);
  const glints = [-1, 1].map((s) => { const g = glint(u); at(g.mesh, s * 0.082, -0.062, 0.08, bell); return g; });

  const blind = []; let hang = w;
  for (let i = 0; i < 3; i++) { const p = blindPiece(u, 0.36, 0.19, 8, i === 0); at(p, i ? 0 : 1.2, i ? -0.19 : 1.08, i ? 0 : -0.18, hang); blind.push(p); hang = p; }

  const tree = maple(u, [
    [[0.14, 1.04, -0.24], [0.26, 0.96, -0.2], [0.4, 0.95, -0.18], [0.5, 0.86, -0.17]],
    [[1.14, 0.76, -0.3], [0.98, 0.72, -0.27], [0.86, 0.79, -0.25], [0.76, 0.73, -0.23]],
    [[0.14, 0.52, -0.3], [0.22, 0.6, -0.27], [0.33, 0.62, -0.26], [0.4, 0.7, -0.25]]]);
  w.add(tree.g);

  const tea = teaGlass(u); at(tea.g, 0.93, floorAt(0.17) - 0.004, 0.17); tea.g.scale.setScalar(1.12);
  const uchiwa = at(fan(u), 1.22, floorAt(0.17) + 0.035, 0.17); uchiwa.rotation.set(-1.1, 0, -1.15);
  for (const [x, z, sw, sd] of [[0.93, 0.17, 0.27, 0.18], [1.2, 0.17, 0.3, 0.2]]) { const s = shadow(u, { w: sw, d: sd }); at(s, x, floorAt(z) + 0.002, z); s.rotation.x += TILT; s.set(0.7, 0); }

  const air = streaks(u); w.add(air.mesh);
  const cool = new THREE.Color(0x06302e), k = EASE.smooth;
  // wind felt by a thing that the breeze reaches d seconds after the first
  const wind = (v, d) => k(between(v, 1.5 + d, 2.5 + d)) * (1 - k(between(v, 6.8 + d * 0.5, 8.3 + d * 0.8)));

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const air0 = wind(v, 0), leaves = wind(v, 0.15), bl = wind(v, 0.4), ch = wind(v, 0.65), shade = wind(v, 0.4);
    air.uni.uK.value = air0; air.uni.uT.value = v;
    tree.move(leaves, v);
    blind.forEach((p, i) => {
      const s = Math.sin(v * Math.PI / HALF - i * 0.8);
      p.rotation.z = -bl * (0.055 + 0.04 * s); p.rotation.x = -bl * (0.09 + 0.07 * s);
    });
    const ph = (v - FIRST) * Math.PI / HALF + Math.PI / 2, s = Math.sin(ph);
    const swing = ch * (-0.1 + 0.11 * Math.sin(ph - 1));
    chime.rotation.z = swing; chime.rotation.x = -ch * 0.08 * Math.sin(ph - 0.5);
    bell.rotation.z = ch * 0.17 * Math.sin(ph - 0.7);
    pend.rotation.z = ch * 0.43 * s;
    paper.mesh.rotation.z = -(swing + bell.rotation.z + pend.rotation.z);
    paper.bend(ch * (1.22 + 0.1 * Math.sin(v * 3.3)), ch * 0.34, v * 10);
    glints.forEach((g, side) => {
      let lit = 0;
      for (let i = side ? 0 : 1; i < 6; i += 2) lit = Math.max(lit, bump(v, FIRST + i * HALF - 0.08, 0.4));
      g.uni.uK.value = lit * ch; g.mesh.visible = lit > 0.01; g.mesh.scale.setScalar(0.6 + 0.6 * lit);
    });
    sky.uni.uCool.value = shade; sky.uni.uSway.value = leaves * Math.sin(v * 3);
    for (const m of house.woods) { m.emissive.copy(cool).multiplyScalar(shade); }
    const d = (t / LOOP * 3) % 1; // a drop runs down the glass, three to a loop
    const y = 0.25 - 0.2 * d * d;
    tea.run.position.set(0.028 * u, y * u, Math.sqrt((0.065 + 0.011 * (y - 0.015) / 0.29) ** 2 - 0.028 ** 2) * u);
    tea.run.scale.setScalar(Math.sin(Math.PI * d));
  } };
}
export const SCENES = { 'q-windchime-shade': make };
