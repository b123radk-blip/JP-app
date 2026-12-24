// 食事 meal (w1358490): a low round table in lamplight, seen from above, four people's hands only. 0.1..2.4 the bare table
// is laid: rice, red bowls of miso soup, a grilled fish, pumpkin, rolled omelette, pickles, a teapot. 2.4..3.2 every pair
// of hands is laid together (thanks). 3.3..6 the key picture: the full steaming table, chopsticks from all four sides.
// 6..8.3 they eat: rice bowls are lifted and put back, fish and pumpkin go, grandfather and child reach for the last slice
// of omelette, he lets the child have it. 8.4 hands together again, 9.05..10 everything is carried off.
import * as THREE from 'three';
import { acts, bump, inOut, lerp, EASE } from './timeline.js';
import { places, between } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { fader, glow, steam } from './scene-kit.js';
import { setting, fish, pumpkin, omelette, pickles, teapot, sticks, riceBowls, soupBowls, morsels } from './q-family-meal-parts.js';

const LOOP = 10, TILT = 0.82, CY = 0.55, CX = 0.8, BIG = 1.1, DISH = 1.22;
const smooth = EASE.smooth, V = (x, y, z) => new THREE.Vector3(x, y, z);
// near (the child), left (father), far (mother), right (grandfather): o = the way out to that person
const PEOPLE = [
  { o: [-0.45, 0.89], size: 0.17, sleeve: 0xffffff, stripe: true, skin: 'light', stick: 0xd8343a },
  { o: [-1, 0], size: 0.22, sleeve: 0xe4e8ee, skin: 'warm', stick: 0xd8a868 },
  { o: [0, -1], size: 0.205, sleeve: 0x3f8a55, skin: 'light', stick: 0xc0321e },
  { o: [1, 0], size: 0.23, sleeve: 0x70747e, skin: 'tan', stick: 0xc88c48 },
];
// the sticks' tips: [second, x, y, z, carrying] in the table's frame
const PATHS = [
  [[3.6, -0.03, 0.15, 0.2], [4.5, 0.01, 0.11, 0.17], [5.2, -0.04, 0.15, 0.2], [6, -0.02, 0.14, 0.19], [6.45, 0.11, 0.07, 0.16], [6.95, 0.02, 0.17, 0.34, 1], [7.3, 0.1, 0.13, 0.17], [7.6, 0.14, 0.08, 0.18], [7.95, 0.155, 0.075, 0.18], [8.3, -0.08, 0.19, 0.36, 1]],
  [[3.6, -0.11, 0.14, 0.01], [4.2, -0.15, 0.15, -0.12], [4.9, -0.1, 0.11, 0.0], [6, -0.12, 0.14, 0.0], [6.4, -0.17, 0.085, -0.15], [7.0, -0.37, 0.17, 0, 1], [7.5, -0.05, 0.075, 0.0], [8.1, -0.35, 0.17, 0, 1], [8.3, -0.3, 0.17, 0]],
  [[3.6, -0.06, 0.14, -0.13], [4.6, -0.14, 0.1, -0.15], [5.3, -0.05, 0.15, -0.11], [6, -0.08, 0.13, -0.12], [6.55, -0.03, 0.075, -0.02], [7.1, -0.05, 0.17, -0.34, 1], [7.55, -0.17, 0.085, -0.15], [8.15, -0.08, 0.18, -0.33, 1], [8.3, -0.07, 0.17, -0.28]],
  [[3.6, 0.12, 0.15, 0.03], [4.4, 0.18, 0.14, 0.13], [5.1, 0.1, 0.11, 0.0], [6, 0.12, 0.14, 0.02], [6.4, 0.05, 0.075, 0.0], [6.95, 0.35, 0.17, 0, 1], [7.45, 0.23, 0.13, 0.15], [7.6, 0.205, 0.085, 0.175], [7.8, 0.205, 0.085, 0.175], [8.3, 0.34, 0.18, 0.08]],
];
function track(path, v, out) {
  let i = 0; while (i < path.length - 2 && v > path[i + 1][0]) i++;
  const a = path[i], b = path[i + 1], k = smooth(between(v, a[0], b[0]));
  return out.set(lerp(a[1], b[1], k), lerp(a[2], b[2], k) + 0.035 * Math.sin(Math.PI * k), lerp(a[3], b[3], k));
}

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const lamp = glow(u, { color: 0xffb45a, w: 1.5, h: 1.3, power: 1.6 }); lamp.position.copy(L(CX, 0.58, -0.42)); group.add(lamp);
  const table = new THREE.Group(); table.name = 'table'; table.position.copy(L(CX, CY, -0.02)); table.rotation.x = TILT; table.scale.setScalar(BIG); group.add(table);
  table.add(setting(u));
  // every dish: where it stands, when it is set down (and by which hand), who carries it off
  const [bowlsR, riceIn] = riceBowls(u), [bowlsS, misoIn] = soupBowls(u); table.add(bowlsR, riceIn, bowlsS, misoIn);
  const bowl = () => ({ g: new THREE.Group() }), rices = [0, 1, 2, 3].map(bowl), soups = [0, 1, 2, 3].map(bowl);
  const F = fish(u), P = pumpkin(u), O = omelette(u), K = pickles(u), T = teapot(u);
  const dishes = [];
  const lay = (d, x, z, t0, p, side) => { dishes.push({ d, x, z, t0, p, side }); table.add(d.g); return dishes[dishes.length - 1]; };
  const RICE = [[-0.085, 0.33], [-0.35, 0.075], [0.085, -0.33], [0.35, -0.075]], SOUP = [[0.075, 0.33], [-0.35, -0.075], [-0.075, -0.33], [0.35, 0.075]];
  RICE.forEach(([x, z], i) => lay(rices[i], x, z, 0.15 + i * 0.1, i, 'L'));
  SOUP.forEach(([x, z], i) => lay(soups[i], x, z, 0.35 + i * 0.1, i, 'R'));
  lay(F, -0.01, 0, 1.2, 3, 'R'); lay(P, -0.18, -0.19, 1.35, 2, 'L'); lay(O, 0.17, 0.18, 1.5, 0, 'R'); lay(K, -0.19, 0.18, 1.6, 1, 'R'); lay(T, 0.2, -0.19, 1.45, 1, 'L');

  const hands = PEOPLE.map((p, i) => ['L', 'R'].map((side) => {
    const h = realHand(u, { side, size: p.size, skin: p.skin, sleeve: p.sleeve, arm: 0.4 });
    if (p.stripe) h.group.traverse((o) => {                        // the child's striped sleeve
      if (!o.isMesh || !o.name.startsWith('sleeve')) return;
      const pos = o.geometry.attributes.position, col = o.geometry.attributes.color;
      for (let k = 0; k < pos.count; k++) if (Math.floor(-pos.getY(k) / 0.22) % 2 === 0) col.setXYZ(k, 0.75, 0.09, 0.07); else col.setXYZ(k, 0.95, 0.9, 0.82);
      o.material.emissive.setHex(0x301410); o.material.emissiveIntensity = 0.6;
    });
    table.add(h.group);
    return { h, f: fader(h.group), side, p, i };
  }));
  const chop = PEOPLE.map((p, i) => { const s = sticks(u, p.stick, `sticks${i}`); table.add(s.mesh); return s; });
  const bits = morsels(u), BIT = [0xffd040, 0xd8a866, 0xf08a1c, 0xfbf6e8]; table.add(bits); bits.userData.flies = true;
  BIT.forEach((c, i) => bits.setColorAt(i, new THREE.Color(c)));

  const vapour = [[0, 0.33], [-0.35, 0], [0, -0.33], [0.35, 0]].map(([x, z]) => {
    const s = steam(u, { w: z ? 0.24 : 0.14, h: 0.2, n: z ? 2 : 1 }), y = 0.11, k = 1;
    s.position.copy(L(CX + BIG * x, CY + BIG * (y * Math.cos(TILT) - z * Math.sin(TILT)), -0.02 + BIG * (y * Math.sin(TILT) + z * Math.cos(TILT)))); group.add(s); return { s, k };
  });

  const tip = V(0, 0, 0), at = V(0, 0, 0), dish = V(0, 0, 0);
  const dishAt = (e, v, out) => {
    const [ox, oz] = PEOPLE[e.p].o, k = smooth(between(v, e.t0, e.t0 + 0.65)), gone = smooth(between(v, 9.12, 9.85)), far = 0.3 * (1 - k) + 0.32 * gone;
    const i = rices.indexOf(e.d), up = i >= 0 ? inOut(v, 6.05 + i * 0.14, 0.5, 7.25 + i * 0.14, 0.5) : 0;
    return out.set(e.x + ox * (far + 0.11 * up), 0.11 * Math.sin(Math.PI * k) + 0.06 * Math.sin(Math.PI * gone) + 0.14 * up, e.z + oz * (far + 0.11 * up));
  };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    lamp.set(0.62, v / LOOP);
    for (const e of dishes) {
      dishAt(e, v, dish); e.d.g.position.copy(dish).multiplyScalar(u);
      const s = Math.min(between(v, e.t0, e.t0 + 0.25), 1 - smooth(between(v, 9.6, 9.95)));
      e.d.g.visible = s > 0.01; e.d.g.scale.setScalar(Math.max(0.001, s) * (e.d === F ? 1.15 : DISH));
    }
    // the meal goes: rice and soup sink, fish to bones, pumpkin and omelette leave piece by piece
    const fresh = v > 9.95;
    for (let i = 0; i < 4; i++) {                                   // the bowls and what is in them
      for (const [d, set, full, level, from, to] of [[rices[i], bowlsR, riceIn, 0.056, 6.5 + i * 0.22, 7.7 + i * 0.22], [soups[i], bowlsS, misoIn, 0.051, 6.9 + i * 0.15, 8.1]]) {
        const p = d.g.position, size = d.g.visible ? d.g.scale.x : 0, eat = fresh ? 0 : smooth(between(v, from, to)), rice_ = set === bowlsR;
        set.set(i, p.x, p.y, p.z, size, 0);
        full.set(i, p.x, p.y + (level - (rice_ ? 0.024 : 0.013) * eat) * size * u, p.z, size * (rice_ ? 1 - smooth(between(eat, 0.6, 1)) * 0.999 - 0.2 * eat * (1 - eat) : eat > 0.95 ? 0 : 1 - 0.18 * eat), 0);
      }
    }
    for (const m of [bowlsR, riceIn, bowlsS, misoIn]) m.commit();
    const gnaw = fresh ? 0 : smooth(between(v, 6.4, 8.0));
    F.meat.visible = gnaw < 0.97; F.meat.scale.set(1 - 0.4 * gnaw, 1 - 0.7 * gnaw, 1 - 0.85 * gnaw); F.skeleton.visible = gnaw > 0.4;
    P.show((k) => fresh || v < [7.55, 6.4, 7.9, 7.2, 6.3][k]);
    O.show((k) => fresh || v < [6.45, 6.8, 7.95, 7.2, 7.6][k]);
    hands.forEach((pair, i) => pair.forEach(({ h, f, side, p }) => {
      const [ox, oz] = p.o, o = V(ox, 0, oz), r = V(oz, 0, -ox), s = side === 'R' ? 1 : -1, toward = V(-ox, 0, -oz);
      let fade = 0, chopping = false;
      const reach = (from, to) => Math.min(between(v, from, from + 0.3), 1 - between(v, to - 0.3, to));
      const thanks = v < 5 ? reach(2.3, 3.4) : reach(8.35, 9.25);
      const mine = dishes.find((e) => e.p === i && e.side === side);
      if (mine && (v < mine.t0 + 0.95 || v > 9.05)) {              // sets the dish down, later takes it away
        fade = v < 5 ? reach(mine.t0, mine.t0 + 0.95) : reach(9.05, 9.95);
        dishAt(mine, Math.min(v, 9.95), at);
        const back = v < 5 ? smooth(between(v, mine.t0 + 0.65, mine.t0 + 0.95)) : 0;
        at.addScaledVector(o, 0.075 + 0.12 * back).y += 0.045 + 0.04 * back;
        h.pose(h.pinch(0.014 * u)); h.place({ by: 'pinch', at: at.multiplyScalar(u), fingers: toward.clone().setY(-0.45), palm: r.clone().multiplyScalar(-s).setY(-0.5) });
      } else if (thanks > 0) {                                      // palm to palm
        fade = thanks;
        at.copy(o).multiplyScalar(0.43 + 0.12 * (1 - smooth(thanks))).addScaledVector(r, s * 0.011).setY(0.13);
        h.pose('flat'); h.place({ by: 'palm', at: at.multiplyScalar(u), fingers: toward.clone().multiplyScalar(0.55).setY(0.85), palm: r.clone().multiplyScalar(-s) });
      } else if (side === 'R' && v > 3.3 && v < 8.35) {              // chopsticks
        fade = reach(3.3, 8.35); chopping = true;
        track(PATHS[i], Math.max(3.6, v), tip); tip.addScaledVector(o, 0.14 * (1 - smooth(between(v, 3.3, 3.8))));
        tip.y += 0.007 * Math.sin((2 * Math.PI * 9 * v) / LOOP + i * 1.7) * (v < 6 ? 1 : 0);
        const along = toward.clone().addScaledVector(r, -0.12).setY(-0.55).normalize();
        h.pose(h.sticks((0.035 - 0.022 * (v > 6 ? 1 : bump(v, 4.4 + i * 0.25, 0.8))) * u));
        h.placeSticks({ at: at.copy(tip).multiplyScalar(u), along, up: [0, 1, 0] });
      } else if (side === 'L') {                                    // lifts the rice bowl
        const a = 6.05 + i * 0.14; fade = reach(a - 0.35, Math.min(a + 1.95, 8.35));
        if (fade > 0) {
          const e = dishes[i]; dishAt(e, v, at);
          at.addScaledVector(o, 0.042 + 0.1 * (1 - smooth(Math.min(1, fade * 1.0)))).y += 0.012;
          h.pose(h.grip(0.07 * u)); h.place({ by: 'palm', at: at.multiplyScalar(u), fingers: toward.clone().addScaledVector(r, 0.5).setY(0.15), palm: [ox * -0.2, 1, oz * -0.2] });
        }
      }
      f(smooth(fade));
      if (side === 'R') {
        chop[i].set(h, chopping ? smooth(fade) : 0);
        // the morsel rides at the tips on the way out
        const path = PATHS[i]; let trip = -1, n = 0;
        for (let k = 1; k < path.length; k++) if (path[k][4]) { if (v > path[k - 1][0] && v <= path[k][0]) trip = n; n++; }
        const on = chopping && trip >= 0;
        bits.set(i, tip.x * u, tip.y * u, tip.z * u, on ? smooth(fade) : 0, i); bits.commit();
      }
    }));
    vapour.forEach(({ s, k }, i) => s.set(k * between(v, 1.3, 2.6) * (1 - between(v, 6.6, 8.0)), (v / LOOP) * 3 + i * 0.37));
  } };
}
export const SCENES = { 'q-family-meal': make };
