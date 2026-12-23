// ボタン button (w1123880): the front of a blue-and-white striped shirt, very close. One place has no button, only two loose
// threads. Loop 10 s: a big mother-of-pearl button rolls in (0.3-1.5), spins and lies down (1.5-2.3), a needle with white
// thread sews a cross through its four holes (2.4-4.9), winds round once and pulls tight (4.9-5.85), the other edge of the
// shirt comes over (5.85-6.6) and the buttons slip through their buttonholes (6.55-7.25), held closed (7.25-9.2), opens (9.2-10).
import * as THREE from 'three';
import { acts, lerp, EASE, bump } from './timeline.js';
import { places, between } from './helpers.js';
import { joined } from './scene-kit.js';
import { R, HOLE, clothMat, sheet, tubeOf, stitches, collar, pearlMat, buttonMesh, softDot, needle } from './q-sew-button-parts.js';

const LOOP = 10, AT0 = 2.45, PER = 0.6;
const bx = (y) => 0.67 + (y - 0.585) * 0.1;              // the button line leans a little
const AT = [0.165, 0.585, 1.005];                         // bottom, the empty place, top
const Y = new THREE.Vector3(0, 1, 0), V = (a) => new THREE.Vector3(...a);

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'shirt'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const put = (o, x = 0, y = 0, z = 0, name = 'part') => { o.position.set(x, y, z); o.name = name; root.add(o); return o; };
  const cloth = clothMat(1), band = clothMat(1.07), flapCloth = clothMat(0.97), flapBand = clothMat(1.08);
  const seam = new THREE.MeshStandardMaterial({ color: 0xf6f3e8, emissive: 0x55534c, roughness: 0.8 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x101a35, roughness: 1 });
  const hem = (x) => 0.015 + 0.03 * Math.sin((x - 0.16) * 2.4) ** 2;
  const neck = (x) => 1.17 - 0.05 * Math.max(0, 1 - Math.abs(x - 0.68) / 0.4);
  put(sheet(cloth, 0.16, 1.4, hem, neck, (x, y) => -0.035 + 0.012 * Math.sin(x * 11 + y * 3) * Math.sin(y * 5)), 0, 0, 0, 'back');
  // the button placket with its two stitched seams
  const seams = new THREE.Group(); seams.name = 'seams'; root.add(seams);
  const lean = (dx) => [[bx(0.04) + dx, 0.04], [bx(1.13) + dx, 1.13]];
  const placket = sheet(band, -0.23, 0.23, () => 0.025, () => 1.14, () => 0, 6, 8);
  { const p = placket.geometry.attributes.position, uv = placket.geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + bx(p.getY(i)); p.setX(i, x); uv.setXY(i, x + 0.05, p.getY(i)); } }
  put(placket, 0, 0, -0.012, 'placket');
  for (const dx of [-0.208, 0.208]) { const [a, b] = lean(dx); stitches(seams, seam, [a[0], a[1], -0.004], [b[0], b[1], -0.004], 44); }
  const C = [[0.17, 1.17], [0.55, 1.18], [0.29, 0.83]];
  put(collar(band, C), 0, 0, -0.008, 'collar');
  for (let i = 0; i < 3; i++) { const a = C[i], b = C[(i + 1) % 3]; stitches(seams, seam, [a[0], a[1], 0.016], [b[0], b[1], 0.016], 20, 0.006); }
  joined(seams);

  // the other edge: a gathered body and a rigid buttonhole band that leads it
  const flap = new THREE.Group(); flap.name = 'flap'; root.add(flap);
  const body = sheet(flapCloth, 0, 1, (x) => 0.02 + 0.035 * x * x, () => 1.14, (x) => 0.016 * Math.sin(x * 19) * Math.min(1, x * 5), 70, 4);
  body.name = 'flap body'; flap.add(body);
  const lead = new THREE.Group(); lead.name = 'flap band'; flap.add(lead);
  lead.add(sheet(flapBand, -0.25, 0.25, () => 0.022, () => 1.142, () => 0.004, 6, 4));
  for (const x of [-0.232, -0.205, 0.232]) stitches(lead, seam, [x, 0.04, 0.012], [x, 1.125, 0.012], 44);
  for (const y of AT) {
    const dx = bx(y) - bx(0.585), slit = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.47, 3, 8), dark);
    slit.rotation.z = Math.PI / 2; slit.position.set(dx, y, 0.006); slit.scale.z = 0.4; lead.add(slit);
    for (const s of [-1, 1]) stitches(lead, seam, [dx - 0.248, y + s * 0.023, 0.014], [dx + 0.248, y + s * 0.023, 0.014], 30, 0.005);
    for (const s of [-1, 1]) stitches(lead, seam, [dx + s * 0.256, y - 0.03, 0.014], [dx + s * 0.256, y + 0.03, 0.014], 1, 0.009);
  }
  const D = [[0.02, 1.18], [0.42, 1.17], [0.31, 0.83]], fold = collar(flapBand, D); fold.name = 'collar'; fold.position.z = 0.008; lead.add(fold);
  for (let i = 0; i < 3; i++) { const a = D[i], b = D[(i + 1) % 3]; stitches(lead, seam, [a[0], a[1], 0.032], [b[0], b[1], 0.032], 20, 0.006); }
  joined(lead);

  // buttons, each with its sewn cross (the two old ones) and a shadow
  const phase = { value: 0 }, white = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x999999, roughness: 0.5, transparent: true });
  const under = new THREE.MeshStandardMaterial({ color: 0x3b3550, roughness: 0.9, transparent: true });
  const H = [[-1, 1], [1, -1], [1, 1], [-1, -1]].map(([i, j]) => [i * HOLE, j * HOLE]);
  const strand = (k) => {                                  // stitch k: 0, 2 one diagonal; 1, 3 the other
    const [a, b] = k % 2 ? [H[2], H[3]] : [H[0], H[1]], o = (k < 2 ? -1 : 1) * 0.008, ox = k % 2 ? o : -o, oy = -o;
    return [[a[0], a[1], -0.01], [a[0] + ox, a[1] + oy, 0.034], [ox, oy, 0.042 + (k % 2) * 0.008], [b[0] + ox, b[1] + oy, 0.034], [b[0], b[1], -0.01]];
  };
  const makeButton = (mat, thread, shade, name) => {
    const g = new THREE.Group(); g.name = name; const disc = buttonMesh(mat); g.add(disc);
    const cross = new THREE.Group(); cross.name = 'cross'; g.add(cross);
    for (const k of [0, 1, 2, 3]) {
      const pts = strand(k);
      cross.add(new THREE.Mesh(tubeOf(pts.map(([x, y, z]) => [x + 0.004, y - 0.006, z - 0.006]), 0.011, 30), shade), new THREE.Mesh(tubeOf(pts, 0.0095, 30), thread));
    }
    joined(cross); root.add(g); return { g, cross };
  };
  const old = [AT[0], AT[2]].map((y, i) => ({ y, b: makeButton(pearlMat(phase), white, under, 'button ' + i), sh: put(softDot(0.5), 0, 0, 0, 'shade') }));
  const mine = pearlMat(phase), thread = white.clone(), shade = under.clone();
  const hero = makeButton(mine, thread, shade, 'the button'), heroShade = put(softDot(0.55), 0, 0, 0, 'shade');
  // two loose threads where the button came off
  const loose = new THREE.Group(); loose.name = 'loose threads'; root.add(loose);
  const limp = white.clone(), mx = bx(0.585);
  for (const [sx, pts] of [[-1, [[0, 0, 0], [-0.03, 0.04, 0.035], [-0.085, 0.025, 0.02], [-0.1, -0.05, 0.015], [-0.07, -0.085, 0.012]]],
    [1, [[0, 0, 0], [0.035, -0.02, 0.04], [0.04, -0.08, 0.025], [0.09, -0.11, 0.012], [0.125, -0.085, 0.01]]]]) {
    const p = pts.map(([x, y, z]) => [mx + sx * HOLE + x, 0.585 + y, z - 0.008]);
    loose.add(new THREE.Mesh(tubeOf(p, 0.0085, 30), limp), new THREE.Mesh(tubeOf(p.map(([x, y, z]) => [x + 0.008, y - 0.01, z - 0.008]), 0.009, 30), dark));
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.018, 20), dark); hole.position.set(mx + sx * HOLE, 0.585, -0.004); loose.add(hole);
  }
  joined(loose);
  // the needle and the thread that follows it
  const pin = needle(); pin.name = 'needle'; root.add(pin);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 1, 8), thread); tail.name = 'thread'; root.add(tail);
  const wrap = new THREE.Mesh(new THREE.TorusGeometry(R + 0.022, 0.011, 8, 90), thread); wrap.name = 'wound thread'; root.add(wrap);
  const wrapN = wrap.geometry.index.count, q = new THREE.Quaternion(), d = new THREE.Vector3(), tip = new THREE.Vector3(), eye = new THREE.Vector3();

  const IN = [-0.3, -0.5, -0.81], OUT = [0.42, 0.55, 0.72];
  const holeAt = (k, end) => { const [a, b] = k % 2 ? [H[2], H[3]] : [H[0], H[1]]; const h = end ? b : a; return [mx + h[0], 0.585 + h[1]]; };
  // needle keys [time, tip, direction]: each stitch dives at one hole and rises at the other
  const SIDE = [-0.8, 0.6, 0], keys = [[2.2, [1.12, 0.98, 0.3], IN]];
  for (let k = 0; k < 4; k++) {
    const t0 = AT0 + k * PER, [ax, ay] = holeAt(k, 0), [cx, cy] = holeAt(k, 1);
    keys.push([t0, [ax - IN[0] * 0.14, ay - IN[1] * 0.14, 0.2], IN], [t0 + 0.17, [ax + IN[0] * 0.13, ay + IN[1] * 0.13, -0.1], IN],
      [t0 + 0.25, [mx, 0.585, -0.12], SIDE], [t0 + 0.33, [cx - OUT[0] * 0.07, cy - OUT[1] * 0.07, -0.08], OUT], [t0 + 0.49, [cx + OUT[0] * 0.18, cy + OUT[1] * 0.18, 0.27], OUT]);
    if (k < 3) keys.push([t0 + 0.55, [mx - 0.02, 0.74, 0.3], SIDE]);
  }
  for (let i = 0; i <= 8; i++) {                           // once round the button's neck
    const a = 0.8 - i / 8 * Math.PI * 2;
    keys.push([4.93 + i * 0.075, [mx + Math.cos(a) * 0.235, 0.585 + Math.sin(a) * 0.235, 0.09], [Math.sin(a), -Math.cos(a), 0.15]]);
  }
  keys.push([5.8, [1.18, 0.92, 0.32], [0.75, 0.6, 0.28]], [6.2, [1.55, 1.05, 0.35], [0.75, 0.6, 0.28]]);
  const q1 = new THREE.Quaternion();

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    phase.value = v / LOOP;
    const gone = between(v, 9.5, 9.95), here = between(v, 0.3, 0.5) * (1 - gone);
    // roll in from the upper right, spin like a coin, lie down
    const roll = EASE.out(between(v, 0.3, 1.5)), spin = between(v, 1.45, 2.3), tight = EASE.back(between(v, 5.55, 5.85));
    const through = EASE.smooth(between(v, 6.55, 7.25)) * (1 - EASE.smooth(between(v, 9.25, 9.75)));
    const tilt = Math.sin(Math.PI * Math.min(1, through)) * 1.15;
    const lift = 0.045 - 0.03 * tight;
    const g = hero.g;
    g.position.set(lerp(1.22, mx, roll), lerp(0.98, 0.585, roll) + 0.09 * bump(v, 0.95, 0.4) + 0.03 * bump(v, 1.5, 0.7),
      lerp(0.16, lift, EASE.smooth(spin)) + through * 0.11 * (1 - gone));
    g.rotation.set(0.35 * (1 - spin) * Math.sin(spin * 9), Math.sin(spin * Math.PI * 3) * (1 - spin) * 1.45 + tilt, (1 - roll) * 6.6);
    g.visible = here > 0.01; mine.opacity = here;
    g.scale.setScalar(1 + 0.035 * bump(v, 7.25, 0.5));
    thread.opacity = shade.opacity = 1 - gone;
    let sewn = 0; for (let k = 0; k < 4; k++) sewn += Math.floor(between(v, AT0 + k * PER + 0.33, AT0 + k * PER + 0.55) * 30) * 36;
    for (const m of hero.cross.children) m.geometry.setDrawRange(0, sewn);
    hero.cross.visible = sewn > 0;
    heroShade.position.set(g.position.x + 0.028, g.position.y - 0.038, through * 0.083 - 0.001);
    heroShade.material.opacity = 0.55 * here; heroShade.scale.setScalar(1.04 - 0.08 * tight + 0.04 * bump(v, 5.55, 0.3));
    for (const o of old) {
      o.b.g.position.set(bx(o.y), o.y, 0.015 + through * 0.13); o.b.g.rotation.y = tilt;
      o.sh.position.set(bx(o.y) + 0.026, o.y - 0.034, through * 0.083 - 0.001);
    }
    loose.visible = v < 1.6 || v > 9.5; limp.opacity = v > 9.5 ? gone : 1 - between(v, 1.2, 1.5);
    // the shirt's other edge
    const shut = EASE.smooth(between(v, 5.85, 6.6)) * (1 - EASE.smooth(between(v, 9.2, 9.85)));
    const fx = lerp(1.2, mx, shut);
    flap.position.z = 0.074; lead.position.x = fx;
    lead.scale.x = lerp(0.42, 1, shut); lead.position.x = lerp(1.05 + 0.25 * 0.42, mx, shut);
    body.position.set(lead.position.x + 0.24 * lead.scale.x, 0, 0); body.scale.x = Math.max(0.05, 1.43 - body.position.x);
    // needle
    let i = 1; while (i < keys.length - 1 && v > keys[i][0]) i++;
    const [t0, p0, d0] = keys[i - 1], [t1, p1, d1] = keys[i], f = EASE.smooth(between(v, t0, t1));
    const round = v > 4.93 && v < 5.54;
    tip.copy(V(p0)).lerp(V(p1), round ? between(v, t0, t1) : f);
    q.setFromUnitVectors(Y, d.copy(V(d0).normalize()));
    pin.quaternion.copy(q.slerp(q1.setFromUnitVectors(Y, d.copy(V(d1).normalize())), round ? between(v, t0, t1) : f));
    d.copy(Y).applyQuaternion(pin.quaternion); pin.position.copy(tip);
    pin.visible = v > 2.2 && v < 6.15;
    // thread from the needle's eye back to the button
    eye.copy(tip).addScaledVector(d, -0.42);
    const from = V([mx, 0.585, v > 4.9 ? 0.05 : 0.04]);
    d.copy(eye).sub(from);
    tail.visible = v > 2.6 && v < 5.6 && d.length() > 0.12;
    tail.position.copy(from).addScaledVector(d, 0.5); tail.scale.y = d.length(); tail.quaternion.copy(q.setFromUnitVectors(Y, d.normalize()));
    const w = between(v, 4.93, 5.55);
    wrap.visible = w > 0 && v < 5.8; wrap.geometry.setDrawRange(0, Math.floor(w * 90) * 48);
    wrap.position.set(mx, 0.585, lift + 0.004); wrap.rotation.set(0, Math.PI, 0); wrap.scale.setScalar(1 - 0.22 * between(v, 5.55, 5.8));
  } };
}
export const SCENES = { 'q-sew-button': make };
