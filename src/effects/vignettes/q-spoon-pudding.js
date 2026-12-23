// スプーン spoon (w1072590), スプーンでプリンを食べます: a large silver spoon and a custard pudding on white marble. Loop 10 s:
// 0.5-1.4 the spoon rises and stands, 1.4-2.8 turns so the window slides upside down through its bowl, 2.8-3.7 goes
// over the pudding, 3.8 taps it with its back (it wobbles from head to foot), 4.9-5.8 dips in, 5.8-6.8 lifts a smooth
// scoop, 6.8-9.0 held: the spoon and its golden spoonful in front, a drop of caramel falls, 9.0-10 all closes softly.
import * as THREE from 'three';
import { acts, bump, lerp } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, shadow } from './scene-kit.js';
import { PH, CUT, spoon, custard, piece, cherry, dish, marble } from './q-spoon-pudding-parts.js';
const LOOP = 10, TILT = 0.29, smooth = (k) => k * k * (3 - 2 * k);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PIVOT = V(0.83, 0.14, 0), PUD = V(0.09, 0, -0.07);
const tray = (x, y, z) => V(x, y, z).applyAxisAngle(V(1, 0, 0), TILT).add(PIVOT);
// a way of holding the spoon: where the bowl is, where the handle points, where the hollow looks
function pose(p, handle, face) {
  const y = handle.clone().normalize().negate(), z = face.clone().addScaledVector(y, -face.dot(y)).normalize(), x = y.clone().cross(z);
  return { p, q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)) };
}
const UP = V(0, 1, 0).applyAxisAngle(V(1, 0, 0), TILT);
const REST = pose(tray(0.14, 0.047, 0.37), V(-1, 0, 0), UP);
const STAND = pose(V(0.43, 0.8, 0.26), V(0.04, -1, 0), V(0, 0, 1));
const top = tray(PUD.x + 0.045, PH + 0.075, PUD.z + 0.05);
const OVER = pose(top.clone().add(V(0, 0.13, 0)), V(-1, 0.4, 0.2), V(0.1, 1, 0.55));
const TAP = pose(top, V(-1, 0.28, 0.2), V(0.05, 1, 0.55));
const BEFORE = pose(tray(PUD.x + CUT.x + 0.09, PH + 0.12, PUD.z + CUT.z + 0.04), V(-0.75, 0.6, 0.3), V(-0.45, 0.6, 0.65));
const IN = pose(tray(PUD.x + CUT.x + 0.02, PH - 0.055, PUD.z + CUT.z), V(-0.95, 0.4, 0.3), V(-0.1, 1, 0.25));
const SCOOP = pose(tray(PUD.x + CUT.x - 0.05, PH - 0.04, PUD.z + CUT.z + 0.02), V(-1, 0.05, 0.3), V(0.1, 1, 0.3));
const SHOW = pose(V(0.78, 0.73, 0.34), V(-0.87, -0.47, 0.12), V(-0.12, 0.78, 0.62));
const KEYS = [[0, REST], [0.45, REST], [1.45, STAND], [2.8, STAND], [3.45, OVER], [3.8, TAP], [3.9, TAP], [4.25, OVER], [4.7, OVER], [5.3, BEFORE], [5.75, IN], [6.15, SCOOP], [6.9, SHOW], [9.0, SHOW], [9.9, REST], [10, REST]];

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const room = new THREE.Group(); room.position.copy(L(0.74 * -0.14, 0, 0)); room.scale.setScalar(1.14); group.add(room);
  const table = new THREE.Group(); table.name = 'tray'; table.position.copy(PIVOT).multiplyScalar(u); table.rotation.x = TILT; room.add(table);
  const top_ = marble(u); top_.position.set(-0.02 * u, -0.012 * u, 0.08 * u); table.add(top_);
  const bowl = dish(u); bowl.position.copy(PUD).multiplyScalar(u); bowl.position.y = -0.012 * u; table.add(bowl);
  const pud = custard(u); pud.mesh.position.copy(PUD).multiplyScalar(u); table.add(pud.mesh);
  const red = cherry(u); table.add(red);
  const sh = shadow(u, { w: 0.82, d: 0.66 }); sh.position.set(PUD.x * u, -0.007 * u, PUD.z * u); table.add(sh);
  const sh2 = shadow(u, { w: 0.9, d: 0.2 }); sh2.position.set(-0.12 * u, -0.008 * u, 0.37 * u); table.add(sh2);
  const sp = spoon(u); room.add(sp);
  const bit = piece(u); bit.rotation.x = Math.PI / 2; sp.add(bit);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.018 * u, 20, 16), new THREE.MeshPhysicalMaterial({ color: 0x8a3806, roughness: 0.06, clearcoat: 1, emissive: 0x2a1000 })); drop.name = 'drop'; drop.userData.flies = true; room.add(drop);
  const light = glow(u, { color: 0xffe4bc, w: 1.1, h: 0.9 }); light.position.set(0.75 * u, 0.6 * u, -0.38 * u); room.add(light);
  const lip = V(0, 0, 0);
  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    let i = 0; while (i < KEYS.length - 2 && v > KEYS[i + 1][0]) i++;
    const [t0, a] = KEYS[i], [t1, b] = KEYS[i + 1], k = smooth(between(v, t0, t1));
    sp.position.copy(a.p).lerp(b.p, k); sp.quaternion.copy(a.q).slerp(b.q, k);
    if (v > 0.45 && v < 1.45) sp.position.y += Math.sin(Math.PI * k) * 0.08;
    if (v > 9.0 && v < 9.9) { sp.position.z += Math.sin(Math.PI * k) * 0.16; sp.position.y += Math.sin(Math.PI * k) * 0.05; }
    // standing, it turns about its own handle
    const turn = v > 1.45 && v < 2.8 ? Math.sin((v - 1.45) / 1.35 * Math.PI * 2) * 0.75 * Math.sin(Math.PI * between(v, 1.45, 2.8)) ** 0.3 : 0;
    if (turn) sp.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), turn));
    sp.position.multiplyScalar(u);
    // the wobble: the tap, then the cut, then the spoon leaving
    const ring = (at, amp, hz, decay) => (v > at ? amp * Math.exp(-(v - at) * decay) * Math.sin((v - at) * hz * Math.PI * 2) * (1 - between(v, at + 2, at + 2.6)) : 0);
    const sx = ring(3.82, 0.055, 2.6, 1.7) + ring(6.3, 0.03, 2.5, 1.0), sq = -ring(3.82, 0.11, 3.3, 2.2) - ring(6.3, 0.04, 3, 1.4);
    const cut = smooth(between(v, 5.5, 6.1)) * (1 - smooth(between(v, 9.1, 9.85)));
    pud.U.sway.value.set(sx, sx * 0.35); pud.U.sq.value = sq; pud.U.cut.value = cut;
    red.position.set((PUD.x - 0.07 + sx) * u, (PH + 0.004) * (1 + sq) * u, (PUD.z - 0.055 + sx * 0.35) * u); red.rotation.z = -sx * 2.5;
    // the spoonful rides in the bowl and trembles
    const has = smooth(between(v, 5.72, 5.95)) * (1 - smooth(between(v, 9.0, 9.4)));
    const jig = v > 6.2 && v < 9.2 ? Math.sin((v - 6.2) * 19) * (0.05 * Math.exp(-(v - 6.2) * 1.2) + 0.012) : 0;
    bit.visible = has > 0.02; bit.scale.set(has * (1 - jig * 0.5), has * (1 + jig), has * (1 - jig * 0.5)); bit.position.set(0, 0.005 * u, -0.006 * u); bit.rotation.z = jig * 0.8;
    // a drop of caramel gathers at the near edge and falls
    const grow = smooth(between(v, 7.0, 7.75)), fall = Math.max(0, v - 7.75);
    sp.updateMatrix(); lip.set(0.11 * u, -0.045 * u, 0.004 * u).applyMatrix4(sp.matrix);
    const floorY = 0.12 * u, y = lip.y - grow * 0.022 * u - fall * fall * 2.4 * u;
    drop.visible = v > 7.0 && v < 9.3; drop.position.set(lip.x, Math.max(floorY, y), lip.z);
    if (y > floorY) drop.scale.set(grow * (1 - 0.15 * between(v, 7.4, 7.75)), grow * (1 + 0.6 * bump(v, 7.45, 0.6)), grow);
    else { const s = 1 - smooth(between(v, 8.7, 9.3)); drop.scale.set(1.8 * s, 0.35 * s, 1.8 * s); }
    sh2.set(lerp(0.15, 0.75, v < 5 ? 1 - between(v, 0.45, 1.2) : between(v, 9.4, 9.9)), 0);
    sh.set(0.7, 0); light.set(0.2, v / LOOP);
  } };
}
export const SCENES = { 'q-spoon-pudding': make };
