// 毎朝 every morning (w1524700): a man in striped pyjamas brushes his teeth at a washbasin with an empty round mirror
// frame, the sun coming up in the window beside him; behind him the same man at the same basin with the same sunrise,
// again and again into the distance. Loop 10 s: all brush left right (0-4.4), all bend and spit (4.4-5.4), all look up
// and smile (5.4-8.5, held), the front morning turns away like a page (8.6-9.2) and the line moves up one (9-9.85).
import * as THREE from 'three';
import { acts, lerp, EASE, bump, inOut } from './timeline.js';
import { places, between } from './helpers.js';
import { glow, fader } from './scene-kit.js';
import { toy } from './toy-people.js';
import { BLUE, striped, basin, windowParts, brushGeo, copyParts } from './q-every-morning-parts.js';

const LOOP = 10, N = 10;
const P0 = [0.54, 0, 0.12], VP = [1.5, 1.1, -0.34];      // the front place and the vanishing point
const WIN = [-0.3, 0.71, -0.04];
const smooth = EASE.smooth;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const root = new THREE.Group(); root.name = 'mornings'; root.position.copy(L(0, 0, 0)); root.scale.setScalar(u); group.add(root);
  const scaleAt = (p) => 1 / (1 + 0.72 * p);
  const posAt = (p, out = new THREE.Vector3()) => { const s = scaleAt(p); return out.set(...VP).addScaledVector(new THREE.Vector3(P0[0] - VP[0], P0[1] - VP[1], P0[2] - VP[2]), s); };

  // the floor the line stands on, narrowing into the gold light
  {
    const g = new THREE.BufferGeometry(), pos = [], col = [], idx = [];
    for (let i = 0; i <= 24; i++) {
      const p = i * 0.6, s = scaleAt(p), c = posAt(p), k = i / 24;
      const shade = new THREE.Color(0xb57a3a).lerp(new THREE.Color(0xffdc8a), Math.sqrt(k));
      if (i % 2) shade.multiplyScalar(0.86);
      for (const dx of [-0.2, 0.2]) { pos.push(c.x + dx * s, c.y - 0.004, c.z - 0.06 * s); col.push(shade.r, shade.g, shade.b); }
      if (i) { const a = i * 2 - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const floor = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); floor.name = 'floor'; root.add(floor);
  }
  const light = glow(1, { color: 0xffc456, w: 0.8, h: 0.6 }); light.position.set(1.28, 0.98, -0.45); root.add(light);

  const many = (mesh, name, mat) => { const m = new THREE.InstancedMesh(mesh.geometry, mat ?? mesh.material, N); m.name = name; m.frustumCulled = false; root.add(m); return m; };
  const c = copyParts(), win = windowParts(), inst = {};
  for (const [k, m] of Object.entries(c)) inst[k] = many(m, m.name, ['lower', 'upper', 'armA', 'armB'].includes(k) ? striped(m.material) : null);
  inst.basin = many(basin(), 'basins'); inst.sky = many(win.sky, 'skies'); inst.frame = many(win.frame, 'windows'); inst.sun = many(win.sun, 'suns');

  // the two real men
  const brush = brushGeo(), tools = many(brush, 'copy brushes');
  const men = [0, 1].map((i) => {
    const unit = new THREE.Group(); unit.name = `man ${i}`; root.add(unit);
    const t = toy(1, { age: 'adult', hair: 'sidepart', hairColor: 'black', mustache: true, outfit: 'pyjamas', top: BLUE, bottom: BLUE, shoes: 0x7a4a30 });
    unit.add(t.group);
    t.group.traverse((o) => { if (o.name === 'toy-torso' || o.name === 'toy-limbs') o.material = striped(o.material); });
    const tooth = new THREE.Mesh(brush.geometry, brush.material); tooth.name = 'toothbrush'; unit.add(tooth);
    const foam = new THREE.Mesh(c.foam.geometry, c.foam.material); foam.name = 'foam'; foam.position.y = 0.004; t.head.add(foam);
    const drop = new THREE.Mesh(c.drop.geometry, c.drop.material); drop.name = 'spit'; unit.add(drop);
    return { unit, t, tooth, foam, drop, fade: fader(unit) };
  });

  // the pose everyone shares, as a little skeleton
  const hip = new THREE.Group(); hip.position.y = 0.32;
  const neck = new THREE.Group(); neck.position.y = 0.255; neck.rotation.order = 'YXZ'; hip.add(neck);
  const mouthPt = new THREE.Object3D(); mouthPt.position.set(0, 0.082, 0.14); neck.add(mouthPt);
  const V = () => new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const mouth = V(), hand = V(), shoulder = V(), elbow = V(), tipAt = V(), d = V(), pos = V(), sc = V(), q = new THREE.Quaternion(), qi = new THREE.Quaternion();
  const base = new THREE.Matrix4(), m = new THREE.Matrix4(), local = new THREE.Matrix4(), dropAt = V();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const seg = (out, a, b) => { d.copy(b).sub(a); const l = d.length(); return out.compose(a, q.setFromUnitVectors(Y, d.divideScalar(l)), sc.set(1, l, 1)); };

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const spit = inOut(v, 4.4, 0.45, 5.15, 0.45), happy = inOut(v, 5.45, 0.5, 8.6, 0.5);
    const brushing = 1 - inOut(v, 4.2, 0.35, 8.8, 0.5), swing = Math.sin(Math.PI * 2 * 2 * v) * brushing;
    const lean = 0.5 * spit - 0.02 * happy, pitch = -0.34 * spit + 0.17 * happy, foamK = Math.max(1 - between(v, 4.7, 5.0), between(v, 9.0, 9.4));
    hip.rotation.x = lean; neck.rotation.x = -pitch; hip.updateMatrixWorld(true);
    mouthPt.getWorldPosition(mouth);
    // the brushing hand: at the mouth's side, down to the basin while spitting or smiling
    const down = Math.max(spit, happy);
    hand.set(-0.15 + swing * 0.032, mouth.y - 0.06, mouth.z + 0.025).lerp(d.set(-0.155, 0.49, 0.17), down);
    tipAt.set(mouth.x - 0.004 + swing * 0.032, mouth.y - 0.004, mouth.z + 0.012).lerp(d.set(-0.07, 0.56, 0.2), down);
    shoulder.set(-0.092, 0.21, 0).applyMatrix4(hip.matrixWorld);
    elbow.copy(shoulder).lerp(hand, 0.5); elbow.x -= 0.07; elbow.y -= 0.055;
    const fall = between(v, 4.75, 5.2);
    dropAt.set(0, mouth.y - 0.03 - fall * fall * 0.18, mouth.z + 0.015);
    const dropK = fall > 0 && fall < 1 ? Math.min(1, fall * 3, (1 - fall) * 3) : 0;

    const turn = smooth(between(v, 8.6, 9.15)), shift = smooth(between(v, 9.0, 9.85));
    const sunY = lerp(-0.075, 0.075, EASE.out(between(v, 0, 7.5)) * (1 - smooth(between(v, 8.9, 9.9))));
    for (let i = 0; i < N; i++) {
      const p = i === 0 ? 0 : i - shift, s = scaleAt(p) * (i === N - 1 ? shift : 1);
      posAt(p, pos);
      if (i === 0) { pos.x -= 0.2 * turn; base.compose(pos, qi.setFromAxisAngle(Y, -1.3 * turn), sc.set(s * (1 - turn), s, s * (1 - turn))); }
      else base.compose(pos, qi.identity(), sc.set(s, s, s));
      const set = (mesh, mat) => mesh.setMatrixAt(i, mat ? m.multiplyMatrices(base, mat) : zero);
      const at = (x, y, z, k = 1) => local.compose(d.set(x, y, z), q.identity(), sc.set(k, k, k));
      set(inst.basin, at(0, 0, 0.09));
      set(inst.sky, at(...WIN)); set(inst.frame, at(...WIN)); set(inst.sun, at(WIN[0] + 0.012, WIN[1] + sunY, WIN[2] + 0.006));
      const copy = i >= 2 && !(i === 2 && v > 9.93);
      set(inst.lower, copy ? local.identity() : null);
      set(inst.upper, copy ? hip.matrixWorld : null);
      set(inst.head, copy ? neck.matrixWorld : null);
      set(inst.foam, copy ? local.copy(neck.matrixWorld).multiply(new THREE.Matrix4().compose(d.set(0, 0.08 * (1 - foamK), 0.1 * (1 - foamK)), q.identity(), sc.set(foamK, foamK, foamK))) : null);
      set(inst.smile, copy && happy > 0.3 ? neck.matrixWorld : null);
      set(inst.armA, copy ? seg(local, shoulder, elbow) : null);
      set(inst.armB, copy ? seg(local, elbow, hand) : null);
      set(inst.hand, copy ? local.makeTranslation(hand.x, hand.y, hand.z) : null);
      set(inst.drop, copy && dropK > 0 ? at(dropAt.x, dropAt.y, dropAt.z, dropK) : null);
    }
    for (const mesh of Object.values(inst)) mesh.instanceMatrix.needsUpdate = true;
    d.copy(tipAt).sub(hand); const len = d.length();
    const bq = q.setFromUnitVectors(X, d.divideScalar(len)).clone();

    men.forEach((man, i) => {
      // man 0 leaves with the turning page and comes back in second place; man 1 steps up to the front
      let p = i === 1 ? 1 - shift : 0, gone = 0, fold = 0, k = 1;
      if (i === 0) { if (v < 9.3) { fold = turn; k = 1 - smooth(between(v, 8.6, 9.1)); } else { p = 2 - shift; k = smooth(between(v, 9.4, 9.93)); } gone = fold; }
      const s = scaleAt(p);
      posAt(p, man.unit.position); man.unit.position.x -= 0.2 * gone;
      man.unit.rotation.y = -1.3 * fold; man.unit.scale.set(s * (1 - fold * 0.9), s, s * (1 - fold * 0.9));
      man.fade(k);
      const toyMan = man.t;
      toyMan.reset(); toyMan.lean(lean, 0); toyMan.look(0, pitch);
      toyMan.face(happy > 0.3 ? 'smile' : 'neutral', 1); toyMan.blink(bump(v, 2.1, 0.2) + bump(v, 7.2, 0.2));
      toyMan.arm('R', [hand.x, hand.y, hand.z], 1);
      toyMan.arm('L', [0.13, 0.475, 0.15], 1);
      man.tooth.position.copy(hand); man.tooth.quaternion.copy(bq); man.tooth.scale.set(len, 1, 1);
      man.foam.visible = foamK > 0.02 && k > 0.5; man.foam.scale.setScalar(Math.max(0.001, foamK));
      man.drop.visible = dropK > 0; man.drop.position.copy(dropAt); man.drop.scale.setScalar(Math.max(0.001, dropK));
    });
    // the copies' toothbrushes
    for (let i = 0; i < N; i++) {
      const p = i - shift, s = scaleAt(p) * (i === N - 1 ? shift : 1);
      const show = i >= 2 && !(i === 2 && v > 9.93);
      if (show) { posAt(p, pos); base.compose(pos, qi.identity(), sc.set(s, s, s)); m.multiplyMatrices(base, local.compose(hand, bq, sc.set(len, 1, 1))); }
      tools.setMatrixAt(i, show ? m : zero);
    }
    tools.instanceMatrix.needsUpdate = true;
    light.set(0.6 + 0.4 * happy, v / LOOP);
  } };
}
export const SCENES = { 'q-every-morning': make };
