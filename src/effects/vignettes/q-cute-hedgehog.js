// 可愛い cute (w1577200): a baby hedgehog in a gold-rimmed teacup on a linen cloth, paws on the rim. 10 s loop: it dozes,
// nose between its paws; the nose twitches (0.2-0.9), it peeps up (0.8-1.7) and opens its eyes (1.2), looks left (1.7),
// right (2.5), then straight at the viewer with its head tilted (3.2, held to 5.3), gives a big slow yawn with a tiny pink
// tongue (5.4-6.9), wriggles deeper (6.9-7.9), tucks its nose between its paws and dozes, the back breathing (to 10.8).
import * as THREE from 'three';
import { acts, inOut, bump } from './timeline.js';
import { places } from './helpers.js';
import { ball, tube } from './toy-people-kit.js';
import { cupSet, table, mesh, solid, headMesh, headCoat, ear, eye, nose, mouth, paw, bodySpines } from './q-cute-hedgehog-parts.js';

// the small things on the cloth: soft contact shadows, a silver spoon, a sprig of green
function shadow(w, d, strength = 0.42) {
  const n = 64, px = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x - 31.5, y - 31.5) / 32, a = Math.max(0, 1 - r); px.set([40, 24, 14, 255 * Math.min(1, a * 1.8) * strength], (y * n + x) * 4); }
  const t = new THREE.DataTexture(px, n, n); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  return mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), 'shadow');
}
function spoon() {
  const m = new THREE.MeshStandardMaterial({ color: 0xc9ced6, roughness: 0.22, metalness: 0.58, emissive: 0x2c2f34 });
  const g = new THREE.Group(); g.name = 'spoon';
  const bowl = new THREE.SphereGeometry(1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.05, 0.022, 0.072).translate(0, 0.024, 0.15);
  g.add(mesh(bowl, m, 'spoon-bowl'));
  g.add(mesh(new THREE.TorusGeometry(1, 0.08, 8, 40).rotateX(Math.PI / 2).scale(0.05, 0.05, 0.072).translate(0, 0.024, 0.15), m, 'spoon-lip'));
  g.add(mesh(tube([[0, 0.022, 0.082], [0, 0.03, 0.04], [0, 0.016, -0.05], [0, 0.012, -0.18]], 0.01, 40), m, 'spoon-neck'));
  g.add(mesh(new THREE.SphereGeometry(1, 24, 14).scale(0.025, 0.01, 0.07).translate(0, 0.012, -0.19), m, 'spoon-end'));
  m.side = THREE.DoubleSide;
  return g;
}
function sprig() {
  const list = [[tube([[0, 0.012, 0], [0.04, 0.03, -0.05], [0.05, 0.085, -0.1], [0.03, 0.15, -0.13]], 0.007, 30), 0x5d7a3c],
    [tube([[0.03, 0.03, -0.045], [0.11, 0.05, -0.05], [0.17, 0.04, -0.03]], 0.005, 20), 0x5d7a3c]];
  const leaf = (x, y, z, len, yaw, pitch, col) => {
    const g = new THREE.SphereGeometry(1, 20, 12), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i), w = 1 - 0.45 * a * a; p.setXYZ(i, (a + 1) * len / 2, p.getY(i) * 0.004 + 0.012 * a * a + 0.008 * Math.abs(p.getZ(i)), p.getZ(i) * w * len * 0.27); }
    g.computeVertexNormals(); g.rotateZ(pitch).rotateY(yaw).translate(x, y, z);
    list.push([g, col]);
  };
  leaf(0.03, 0.15, -0.13, 0.09, 1.9, 0.7, 0x86a857); leaf(0.03, 0.15, -0.13, 0.08, -0.4, 0.5, 0x739650);
  leaf(0.05, 0.09, -0.1, 0.11, 0.2, 0.3, 0x6c8f48); leaf(0.05, 0.085, -0.1, 0.1, 2.9, 0.45, 0x80a355);
  leaf(0.04, 0.03, -0.05, 0.11, -2.6, 0.15, 0x739650); leaf(0.17, 0.04, -0.03, 0.09, -0.3, 0.2, 0x86a857);
  leaf(0.11, 0.05, -0.05, 0.09, 1.0, 0.35, 0x6c8f48); leaf(0.11, 0.05, -0.05, 0.08, -1.5, 0.1, 0x80a355);
  return solid(list, 'sprig', 0.18, 0.6);
}

function whiskers() {
  const list = [];
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = [s * 0.032, -0.022 - i * 0.008, 0.108 - i * 0.004];
    list.push([tube([a, [s * 0.085, a[1] - 0.002 - i * 0.008, 0.115], [s * 0.14, a[1] - 0.012 - i * 0.015, 0.09]], 0.0007, 14), 0xfff6e8]);
  }
  return solid(list, 'whiskers', 0.4);
}
const LOOP = 10, TOP = 0.17, CX = 0.73, S = 1.42, TILT = 0.3;

function make(ctx, spec, stage) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const scene = new THREE.Group(); scene.name = 'table-scene'; // the table is leaned toward the viewer about its own top, so the cloth, saucer and spoon show
  const lean = new THREE.Group(); lean.name = 'lean'; lean.position.copy(L(0, TOP, 0)); lean.rotation.x = TILT; group.add(lean);
  scene.position.set(0, -TOP * u, 0); lean.add(scene);
  scene.add(table(u, TOP));
  const world = new THREE.Group(); world.name = 'things'; world.scale.setScalar(u); scene.add(world);

  const put = (o, x, z, y = TOP) => { o.position.set(x, y, z); world.add(o); return o; };
  put(shadow(1.1, 0.95, 0.5), CX + 0.03, -0.03, TOP + 0.002);
  put(shadow(0.2, 0.46, 0.4), 1.3, 0.14, TOP + 0.002);
  put(shadow(0.34, 0.24, 0.3), 1.23, -0.22, TOP + 0.002);
  const set = put(cupSet(), CX, 0); set.scale.setScalar(S);
  const sp = put(spoon(), 1.33, 0.14); sp.rotation.y = 0.28; sp.scale.setScalar(1.05);
  const green = put(sprig(), 1.2, -0.1); green.scale.setScalar(1.4);

  // the hedgehog, in cup-local space (rim at y 0.32)
  const hog = new THREE.Group(); hog.name = 'hedgehog'; set.add(hog);
  const body = new THREE.Group(); body.name = 'body'; hog.add(body);
  body.add(solid([[ball(1, 0, 0, 0, 0.168, 0.168, 0.145, 40), 0x7a5a42]], 'back', 0.2, 0.9), bodySpines());
  body.add(solid([[ball(1, 0, -0.06, 0.04, 0.14, 0.11, 0.13, 32), 0xe8d5b6]], 'chest', 0.22, 0.9));
  const neck = new THREE.Group(); neck.name = 'neck'; hog.add(neck);
  const head = new THREE.Group(); head.name = 'face'; head.position.set(0, 0.025, 0.05); neck.add(head);
  const eyes = [eye(-1), eye(1)], sniffer = nose(), maw = mouth(), ears = [ear(-1), ear(1)];
  head.add(headMesh(), ...headCoat(), whiskers(), eyes[0].group, eyes[1].group, sniffer, maw.group, ...ears);
  for (const s of [-1, 1]) { const p = paw(s); p.position.set(s * 0.082, 0.326, 0.208); p.rotation.y = s * 0.22; hog.add(p); }

  return { group, step(t) {
    const A = acts(ctx, t, LOOP), v = A.u < 0 ? 0 : A.v;
    const up = inOut(v, 0.85, 0.9, 6.8, 1.1);                         // peeping out, over the rim
    const open = inOut(v, 1.15, 0.35, 5.6, 0.45);
    const left = inOut(v, 1.7, 0.45, 2.45, 0.55), right = inOut(v, 2.5, 0.55, 3.05, 0.5);
    const tilt = inOut(v, 3.2, 0.55, 5.15, 0.45);                     // the look at the viewer
    const yawn = inOut(v, 5.4, 0.75, 6.45, 0.55);
    const wriggle = bump(v, 6.85, 1.25);
    const twitch = bump(v, 0.2, 0.22) + bump(v, 0.5, 0.22) + bump(v, 0.8, 0.2) + bump(v, 1.45, 0.2) + bump(v, 1.68, 0.2)
      + bump(v, 4.6, 0.2) + bump(v, 4.83, 0.2) + bump(v, 8.9, 0.2);
    const blink = bump(v, 4.05, 0.3) + bump(v, 2.35, 0.24);
    const breath = Math.sin((v / LOOP) * Math.PI * 2 * 4);            // 2.5 s a breath
    const sway = Math.sin(v * Math.PI * 2 * 1.7) * wriggle;

    hog.rotation.z = 0.02 * sway;
    body.position.set(0.012 * sway, 0.365 - 0.012 * (1 - up) - 0.02 * wriggle + 0.012 * up, -0.045);
    body.scale.set(1 + 0.012 * breath, 1 + 0.04 * breath * (1 - 0.6 * up) + 0.025 * yawn, 1 + 0.012 * breath);
    body.rotation.y = 0.14 * sway;

    neck.position.set(0.012 * sway, 0.36 + 0.052 * up + 0.005 * breath * (1 - up) - 0.012 * wriggle + 0.006 * yawn, 0.04);
    neck.rotation.set(0.14 * (1 - up) - 0.05 * up - 0.42 * yawn - 0.03 * twitch,
      -0.5 * left + 0.5 * right + 0.1 * sway,
      0.3 * tilt - 0.1 * (1 - up) + 0.05 * left - 0.05 * right, 'YXZ');

    const e = open * (1 - Math.min(1, blink));
    for (const k of eyes) k.set(e);
    sniffer.position.set(0, -0.018 + 0.007 * twitch, 0.14);
    sniffer.scale.setScalar(1 + 0.12 * twitch);
    maw.set(yawn);
    ears.forEach((g, i) => { g.rotation.x = -0.1 - 0.25 * yawn + 0.18 * bump(v, i ? 2.75 : 1.9, 0.3); });
  } };
}
export const SCENES = { 'q-cute-hedgehog': make };
