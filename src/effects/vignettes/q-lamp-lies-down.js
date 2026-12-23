// 横 horizontal (w1180570): 疲れたので、横になりました. Dry and calm: four tall, identical, curved street lamps by a canal at
// night. 10 s: 1.0 the third one sways, its head sinks and its light flutters like heavy eyelids; 2.3 it yawns; 3.1 it bends in
// the middle and by 5.0 lies flat along the paving, its head on a doorstep, breathing a low glow; the others turn, look down and
// at each other, and stand straight; a cat walks up, jumps on and curls up. 6.6..8.4 held: three upright, one flat. 8.8 it gets up.
import * as THREE from 'three';
import { acts, timeline, inOut, bump, wobble, lerp } from './timeline.js';
import { places } from './helpers.js';
import { mat, shadow, glow } from './scene-kit.js';
import { LAMP, lamp, quay, canal, doorway, cat } from './q-lamp-lies-down-parts.js';

const LOOP = 10, TAU = Math.PI * 2, XS = [0.48, 0.79, 1.12, 1.41], Z = -0.1, SLEEP = 2;
const sm = (x) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const CROOK = (s, curl) => curl * sm((s - LAMP.straight + 0.04) / (LAMP.len - LAMP.straight + 0.02));

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const street = new THREE.Group(); street.name = 'night-street'; street.position.copy(L(0, 0.09, 0)); street.scale.setScalar(u); group.add(street);
  const far = canal(XS); street.add(far);
  const top = new THREE.Group(); top.name = 'pavement'; top.rotation.x = 0.17; street.add(top);
  top.add(quay(), doorway());
  const iron = mat.metal(0x7f9cb8);
  const own = mat.metal(0x7f9cb8);
  const lamps = XS.map((x, i) => { const l = lamp(i === SLEEP ? own : iron); l.position.set(x, 0, i === SLEEP ? -0.04 : Z); top.add(l); return l; });
  const under = shadow(1, { w: 1.05, d: 0.13 }); under.position.set(0.66, 0.008, 0.18); top.add(under);
  const lit = glow(1, { color: 0xffa850, w: 1.15, h: 0.2, power: 1.2 }); lit.rotation.x = -Math.PI / 2; lit.position.set(0.63, 0.01, 0.2); top.add(lit);
  const puss = cat(), C = puss.userData; top.add(puss);
  const catShade = shadow(1, { w: 0.2, d: 0.1 }); top.add(catShade);

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    far.getObjectByName('water').userData.U.ph.value = v / LOOP;
    const T = timeline(v, { bend: [3.1, 1.1], lie: [3.9, 1.1], rise: [8.75, 1.15, 'smooth'] });
    const bend = T.bend * (1 - sm(T.rise * 1.5)), lie = T.lie * (1 - T.rise);
    const sink = inOut(v, 1.0, 0.9, 2.3, 0.4), yawn = inOut(v, 2.3, 0.45, 2.9, 0.35), stretch = bump(v, 8.9, 1.0);
    const sway = wobble(v, 1.0, 1.5, 1.1) + Math.sin((v - 1) * TAU * 0.9) * inOut(v, 1, 0.4, 2, 0.4);
    const blink = bump(v, 1.35, 0.4) * 0.55 + bump(v, 1.95, 0.55) * 0.7;
    const breath = Math.sin((v - 5) * TAU / 1.7) * lie;
    const curl = 2.75 + 0.55 * sink - 1.6 * yawn - 1.2 * stretch;
    const light = lerp(1 - blink + 0.1 * yawn, 0.62 + 0.14 * breath, lie);
    lamps[SLEEP].userData.shape((s) => {
      const stand = CROOK(s, curl) + (0.07 * sway + 0.16 * sink - 0.2 * yawn - 0.13 * stretch) * sm(s / 0.6);
      const folded = stand * (1 - bend) + (2.15 * sm((s - 0.36) / 0.2) + 0.35 * sm((s - 0.6) / 0.25) - 0.12 * sm(s / 0.3)) * bend;
      const flat = Math.PI / 2 * sm(s / 0.07);
      return lerp(folded, flat, lie);
    }, 0, 0.23 * lie, light, yawn + stretch * 0.6 + 0.12 * breath);

    // the others: turn to the sleeper, bend over it, look at each other, stand straight
    const turn0 = inOut(v, 4.1, 0.8, 6.15, 0.65), turn1 = inOut(v, 4.3, 0.8, 5.5, 0.6);
    const over = inOut(v, 4.4, 0.8, 5.9, 0.7), peek = inOut(v, 5.55, 0.4, 6.45, 0.45);
    [0, 1, 3].forEach((i, n) => {
      const yaw = i === 0 ? Math.PI * turn0 - 1.15 * peek : i === 1 ? Math.PI * turn1 + 1.15 * peek : 0;
      const lean = (i === 0 ? 0.34 : 0.52) * over * (i === 3 ? 1 : 1 - peek * 0.85), tip = 0.25 * over * bump(v, 4.9 + n * 0.12, 0.7) + peek * (i === 0 ? -0.35 : i === 1 ? 0.35 : -0.2);
      lamps[i].userData.shape((s) => CROOK(s, 2.75 + tip) + lean * sm((s - 0.2) / 0.5), yaw, 0, 1);
    });
    under.set(lie); lit.set(1.0 * lie); own.emissiveIntensity = 0.12 + 0.65 * lie;

    // the cat: walks up, jumps onto the lying post, curls; hops off and leaves before the lamp stirs
    const c = timeline(v, { come: [5.0, 1.15, 'linear'], up: [6.15, 0.45, 'linear'], curl: [6.65, 0.55], off: [8.2, 0.55], down: [8.45, 0.4, 'linear'], go: [8.85, 0.9, 'linear'] });
    const seatX = 0.66, seatY = LAMP.rest + 0.036, gy = 0.075;
    let x = lerp(1.46, 0.9, c.come), y = gy, z = 0.31;
    if (c.up > 0) { x = lerp(0.9, seatX, c.up); y = lerp(gy, seatY + 0.075, c.up) + 0.11 * Math.sin(Math.PI * c.up); z = lerp(0.31, 0.19, c.up); }
    const curled = c.curl * (1 - c.off);
    y -= 0.042 * curled;
    if (c.down > 0) { x = lerp(seatX, 0.9, c.down); y = lerp(seatY + 0.075, gy, c.down) + 0.09 * Math.sin(Math.PI * c.down); z = lerp(0.19, 0.31, c.down); }
    if (c.go > 0) x = lerp(0.9, 1.46, c.go);
    const size = Math.min(1, inOut(v, 5.0, 0.3, 9.45, 0.35)) * 1.15;
    puss.position.set(x, y, z); puss.scale.setScalar(Math.max(1e-4, size)); puss.visible = size > 0.01;
    puss.rotation.y = -Math.PI * sm((v - 8.45) / 0.3) * (1 - curled);
    const walk = inOut(v, 5.0, 0.2, 6.0, 0.15) + inOut(v, 8.9, 0.15, 9.75, 0.15), air = Math.sin(Math.PI * c.up) + Math.sin(Math.PI * c.down);
    C.legs.forEach((l, i) => { l.rotation.z = 0.55 * Math.sin(v * TAU * 2.3 + (i % 3 ? Math.PI : 0)) * walk + (i < 2 ? -0.8 : 0.8) * air; l.scale.set(1, 1 - 0.8 * curled, 1); });
    C.body.scale.set(1 - 0.08 * curled, 1 + 0.06 * curled + 0.025 * Math.sin(v * TAU / 1.7) * curled, 1 + 0.25 * curled);
    C.head.position.set(-0.085 + 0.012 * curled, 0.045 - 0.04 * curled, 0.028 * curled); C.head.rotation.set(0, 0.5 * curled, 0.25 * curled);
    C.eyes.scale.y = 1 - 0.82 * curled; C.eyes.position.y = 0.01 * 0.82 * curled;
    C.tail.rotation.set(1.35 * curled, -2.4 * curled, -0.6 * curled + 0.14 * Math.sin(v * TAU * 0.8) * (1 - curled));
    catShade.position.set(x, 0.009, z); catShade.set(size * (c.up > 0.5 && c.down < 0.5 ? 0 : 0.9));
  } };
}
export const SCENES = { 'q-lamp-lies-down': make };
