// Props of q-tape-recorder: seventies wallpaper, a teak sideboard, a lamp, a reel-to-reel recorder, a microphone, a parrot.
import * as THREE from 'three';
import { still, ball, lathe, tube, pillow } from './toy-people-kit.js';
import { mat, rbox, joined } from './scene-kit.js';

const std = (color, roughness, metalness = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const mesh = (name, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.name = name; o.position.set(x, y, z); return o; };
const cylZ = (r, d, seg = 32) => new THREE.CylinderGeometry(r, r, d, seg).rotateX(Math.PI / 2);
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// the wall: orange-brown rings on a repeat, fading out at its edges
export function wallpaper(u) {
  const map = canvasTex(640, 576, (g, w, h) => {
    g.fillStyle = '#8a4820'; g.fillRect(0, 0, w, h);
    for (let i = -1; i < 7; i++) for (let j = -1; j < 7; j++) {
      const x = i * 112 + 56, y = j * 112 + (i % 2 ? 56 : 0);
      for (const [r, c] of [[52, '#9c5422'], [39, '#5c2c14'], [27, '#b5762a'], [14, '#6a3216']]) { g.fillStyle = c; g.beginPath(); g.roundRect(x - r, y - r, r * 2, r * 2, r * 0.8); g.fill(); }
    }
    g.globalCompositeOperation = 'destination-in';
    g.save(); g.translate(w / 2, h * 0.52); g.scale(w / 2, h * 0.48);
    const f = g.createRadialGradient(0, 0, 0.66, 0, 0, 1); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = f; g.fillRect(-1, -1, 2, 2); g.restore();
  });
  return mesh('wall', new THREE.PlaneGeometry(1.45 * u, 1.3 * u), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, color: 0xd0c6bc }));
}

export function sideboard(u) {
  const g = new THREE.Group(); g.name = 'sideboard';
  const teak = mat.wood(u, 0x8e4c22, { along: 'x' }), dark = mat.wood(u, 0x54280f, { along: 'x' }), brass = std(0xc89c52, 0.3, 0.5);
  g.add(mesh('boardtop', rbox(1.34 * u, 0.035 * u, 0.4 * u, 0.012 * u), teak, 0, -0.017 * u, 0));
  g.add(mesh('boardbody', rbox(1.28 * u, 0.15 * u, 0.36 * u, 0.012 * u), dark, 0, -0.11 * u, 0));
  for (const x of [-0.42, 0, 0.42]) { g.add(mesh('door', rbox(0.4 * u, 0.12 * u, 0.012 * u, 0.005 * u), teak, x * u, -0.11 * u, 0.182 * u)); g.add(mesh('knob', rbox(0.09 * u, 0.012 * u, 0.014 * u, 0.005 * u), brass, x * u, -0.07 * u, 0.192 * u)); }
  for (const x of [-0.56, 0.56]) g.add(mesh('foot', new THREE.CylinderGeometry(0.022 * u, 0.012 * u, 0.08 * u, 14), dark, x * u, -0.22 * u, 0.12 * u));
  return joined(g);
}

export function lamp(u) {
  const g = new THREE.Group(); g.name = 'lamp'; g.scale.setScalar(u);
  g.add(still(1, [[lathe([[0, 0], [0.07, 0.004], [0.085, 0.08], [0.05, 0.17], [0.018, 0.2], [0.012, 0.56], [0, 0.56]]), 0xc2571f]], 'lampfoot', { glow: 0.15 }));
  g.add(mesh('shade', new THREE.LatheGeometry([[0.14, 0.5], [0.105, 0.64], [0.07, 0.7], [0, 0.71]].map((p) => new THREE.Vector2(...p)), 40), std(0xf0c878, 0.8, 0, { emissive: 0xa86a20, side: THREE.DoubleSide })));
  return g;
}

export const REEL = { x: 0.2, y: 0.43, r: 0.188 };
// the deck: origin at its bottom middle, front face at z = 0.1
export function recorder(u) {
  const g = new THREE.Group(); g.name = 'recorder'; g.scale.setScalar(u);
  const brushed = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9ccce'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.14)' : 'rgba(90,96,104,0.09)'; c.fillRect((i * 97) % w - 40, (i * 53) % h, 90, 1); } });
  const wood = mat.wood(1, 0x7a3c18, { along: 'y' }), alu = std(0xffffff, 0.34, 0.4, { map: brushed, emissive: 0x2c2c2a }), chrome = std(0xe8ecf2, 0.14, 0.55, { emissive: 0x30343c });
  const back = std(0x8d949c, 0.4, 0.45), black = std(0x17151a, 0.35, 0.2), cream = std(0xf4e8c8, 0.6, 0, { emissive: 0x7a6430 }), red = new THREE.MeshBasicMaterial({ color: 0xd8301c });
  const fix = new THREE.Group(); fix.name = 'case';
  const put = (name, geo, m, x, y, z) => fix.add(mesh(name, geo, m, x, y, z));
  for (const s of [-1, 1]) put('cheek', rbox(0.045, 0.66, 0.23, 0.018), wood, s * 0.402, 0.33, 0);
  put('topcap', rbox(0.77, 0.035, 0.21, 0.012), wood, 0, 0.642, -0.005);
  put('face', rbox(0.77, 0.625, 0.18, 0.008), alu, 0, 0.315, 0);
  put('plate', rbox(0.72, 0.012, 0.008, 0.003), black, 0, 0.166, 0.094);
  // tape guides and the head block
  put('headbase', rbox(0.2, 0.05, 0.022, 0.012), black, 0, 0.2, 0.102);
  for (const x of [-0.055, 0, 0.055]) put('head', rbox(0.04, 0.056, 0.034, 0.013), chrome, x, 0.203, 0.116);
  for (const x of [-REEL.x, REEL.x]) put('spindle', cylZ(0.02, 0.02), black, x, REEL.y, 0.1);
  for (const s of [-1, 1]) put('bezel', rbox(0.15, 0.1, 0.018, 0.02), chrome, s * 0.093, 0.107, 0.092);
  for (const s of [-1, 1]) put('dial', rbox(0.13, 0.08, 0.008, 0.012), cream, s * 0.093, 0.107, 0.102);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; const m = mesh('tick', rbox(0.003, i > 4 ? 0.016 : 0.009, 0.002, 0.001), black, s * 0.093 + Math.sin(a) * 0.056, 0.072 + Math.cos(a) * 0.056, 0.107); m.rotation.z = -a; fix.add(m); }
  for (const s of [-1, 1]) put('spframe', rbox(0.175, 0.13, 0.012, 0.03), chrome, s * 0.28, 0.092, 0.09);
  put('keywell', rbox(0.43, 0.03, 0.03, 0.006), black, 0, 0.024, 0.092);
  for (const s of [-1, 1]) put('rearflange', cylZ(REEL.r - 0.004, 0.006, 48), back, s * REEL.x, REEL.y, 0.105);
  g.add(joined(fix));
  const dummy = new THREE.Object3D();
  const inst = (name, geo, m, n) => { const o = new THREE.InstancedMesh(geo, m, n); o.name = name; o.frustumCulled = false; g.add(o); return o; };
  const set = (o, i, x, y, z, rz, sx = 1) => { dummy.position.set(x, y, z); dummy.rotation.z = rz; dummy.scale.set(sx, 1, 1); dummy.updateMatrix(); o.setMatrixAt(i, dummy.matrix); o.instanceMatrix.needsUpdate = true; };
  const needleMesh = inst('needles', rbox(0.0045, 0.062, 0.003, 0.0015).translate(0, 0.031, 0), red, 2);
  const needle = (i, a) => set(needleMesh, i, (i ? 1 : -1) * 0.093, 0.072, 0.11, a);
  const weave = canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#6a4a2c'; c.fillRect(0, 0, w, h); c.fillStyle = '#c29a62'; for (let y = 0; y < h; y += 8) for (let x = (y / 8 % 2) * 4; x < w; x += 8) c.fillRect(x, y, 5, 5); });
  const cloth = std(0xffffff, 0.95, 0, { map: weave, emissive: 0x1c140a });
  const pads = new THREE.Group(); for (const x of [-0.28, 0.28]) pads.add(mesh('speaker', pillow(0.152, 0.108, 0.02, 0.5), cloth, x, 0.092, 0));
  const speakers = joined(pads); speakers.name = 'speakers'; speakers.position.z = 0.095; g.add(speakers);
  // piano keys: rewind and play move, the other three are one mesh
  const ivory = std(0xf1ead8, 0.3, 0, { emissive: 0x2a281e }), orange = std(0xe06a20, 0.3, 0, { emissive: 0x3a1600 });
  const key = (i, m) => { const k = mesh('key', rbox(0.072, 0.038, 0.1, 0.01), m, (i - 2) * 0.08, 0.024, 0.14); return k; };
  const rest = new THREE.Group(); rest.name = 'keys'; for (const i of [2, 3, 4]) rest.add(key(i, ivory)); g.add(joined(rest));
  const rew = key(0, ivory), play = key(1, orange); g.add(rew, play);
  // reels
  const flange = new THREE.Shape(); flange.absarc(0, 0, REEL.r, 0, Math.PI * 2, false);
  for (let i = 0; i < 3; i++) { const a = i * 2.0944 + 0.3, h = new THREE.Path(); h.absarc(0, 0, 0.162, a, a + 1.55, false); h.absarc(0, 0, 0.062, a + 1.4, a + 0.15, true); h.closePath(); flange.holes.push(h); }
  const fg = new THREE.ExtrudeGeometry(flange, { depth: 0.006, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 40 });
  const brown = std(0x5e2c10, 0.28, 0.2, { emissive: 0x220c02 }), silver = std(0xf2f5f8, 0.2, 0.45, { emissive: 0x5a5e66 });
  const reels = [-1, 1].map((s) => {
    const r = new THREE.Group(); r.name = 'reel'; r.position.set(s * REEL.x, REEL.y, 0.105); g.add(r);
    const pack = mesh('pack', cylZ(1, 0.022, 48), brown, 0, 0, 0.014); r.add(pack);
    r.add(mesh('flange', fg, silver, 0, 0, 0.027));
    r.add(still(1, [[cylZ(0.04, 0.016).translate(0, 0, 0.044), 0x1a181c], [cylZ(0.014, 0.014).translate(0, 0, 0.056), 0xd8b060], ...[0, 1, 2].map((i) => [cylZ(0.008, 0.006).translate(Math.cos(i * 2.0944) * 0.027, Math.sin(i * 2.0944) * 0.027, 0.054), 0xe8ecf2])], 'hub', { glow: 0.2 }));
    return { group: r, pack };
  });
  const wheel = still(1, [[cylZ(0.028, 0.04), 0xdfe4ea], [cylZ(0.011, 0.046), 0x222026], [rbox(0.012, 0.012, 0.01, 0.003).translate(0.018, 0, 0.022), 0x222026]], 'wheel', { glow: 0.25 });
  const wheels = inst('rollers', wheel.geometry, wheel.material, 2);
  const roll = (a) => { for (const i of [0, 1]) set(wheels, i, (i ? 1 : -1) * 0.25, 0.2, 0.13, a); };
  // the tape: four lengths, each stretched between two points
  const tapeM = std(0xa04a12, 0.2, 0.2, { emissive: 0x4a1c02 });
  const tapes = inst('tape', rbox(1, 0.014, 0.02, 0.003).translate(0.5, 0, 0), tapeM, 4);
  const lay = (i, a, b) => set(tapes, i, a[0], a[1], 0.135, Math.atan2(b[1] - a[1], b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1]));
  return { group: g, reels, roll, needle, speakers, rew, play, lay };
}

export function microphone(u) {
  const g = new THREE.Group(); g.name = 'mic'; g.scale.setScalar(u);
  g.add(still(1, [[lathe([[0, 0], [0.055, 0.002], [0.052, 0.016], [0.012, 0.026], [0.008, 0.15], [0, 0.152]]), 0x2a282e],
    [tube([[0.004, 0.02, 0.04], [-0.05, 0.008, 0.06], [-0.11, 0.006, 0.02]], 0.005), 0x17151a],
    [lathe([[0, 0.14], [0.02, 0.145], [0.026, 0.19], [0.032, 0.2], [0, 0.2]]), 0xc8ccd4], [ball(0.038, 0, 0.228, 0, 1, 1.15, 1), 0x8a9098],
    ...[0.214, 0.232, 0.25].map((y) => [new THREE.TorusGeometry(y === 0.232 ? 0.0385 : 0.034, 0.003, 6, 32).rotateX(Math.PI / 2).translate(0, y, 0), 0xe4e8ee])], 'micbody', { glow: 0.15 }));
  return g;
}

// the parrot on its perch: origin at the perch bar; body sways about the feet, head nods
export function parrot(u) {
  const g = new THREE.Group(); g.name = 'parrot'; g.scale.setScalar(u);
  const stand = new THREE.Group(); g.add(stand);
  stand.add(still(1, [[new THREE.CylinderGeometry(0.014, 0.014, 0.22, 16).rotateZ(Math.PI / 2).translate(0, -0.014, 0), 0x9a6a3a], [new THREE.CylinderGeometry(0.01, 0.01, 0.25, 12).translate(0.06, -0.14, -0.02), 0xc89c52], [lathe([[0, -0.27], [0.08, -0.268], [0.07, -0.25], [0, -0.245]]).translate(0.04, 0, -0.02), 0xc89c52]], 'perch', { glow: 0.12 }));
  const body = new THREE.Group(); body.name = 'body'; g.add(body);
  body.add(still(1, [
    [ball(0.07, 0, 0.11, 0, 0.95, 1.4, 0.9), 0x1f9e4a], [ball(0.052, -0.008, 0.1, 0.028, 0.9, 1.35, 0.8), 0x5cc648],
    [ball(0.045, 0.04, 0.11, 0.035, 0.75, 1.6, 0.6).translate(0, 0, 0), 0x127a50],
    [tube([[0.02, 0.07, -0.01], [0.06, -0.04, -0.02], [0.09, -0.13, -0.02]], 0.017), 0x1763b0], [tube([[0.01, 0.06, 0.01], [0.035, -0.04, 0.01], [0.05, -0.1, 0.01]], 0.015), 0xc8342a],
    ...[-0.026, 0.026].flatMap((x) => [-0.012, 0.012].map((d) => [tube([[x + d, 0.028, 0.005], [x + d, 0.004, 0.026], [x + d, -0.016, 0.016]], 0.006), 0x6a6468]))], 'torso', { glow: 0.18 }));
  const head = new THREE.Group(); head.name = 'head'; head.position.set(-0.01, 0.2, 0.005); body.add(head);
  head.add(still(1, [
    [ball(0.058, 0, 0.035, 0), 0x2cb04e], [ball(0.034, -0.02, 0.067, 0.02, 1.1, 0.7, 1), 0xf2c524],
    [ball(0.022, -0.033, 0.042, 0.043, 1, 1, 0.45), 0xf4f0e4], [ball(0.01, -0.036, 0.043, 0.053), 0x120e10], [ball(0.003, -0.039, 0.047, 0.062), 0xffffff],
    [tube([[-0.045, 0.035, 0.02], [-0.083, 0.032, 0.026], [-0.092, 0.002, 0.028]], 0.017), 0xe8b23a], [ball(0.01, -0.092, -0.002, 0.028), 0x4a3a30], [ball(0.018, -0.06, 0.008, 0.024, 1.2, 0.7, 1), 0x6a5038]], 'face', { glow: 0.18 }));
  return { group: g, body, head };
}
