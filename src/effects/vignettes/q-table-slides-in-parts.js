// Props for テーブル: the oak table (top, apron, four turned legs), a dinner for four that hangs in the air, a cat's paw,
// the checked kitchen floor, the wall with its window and the hanging lamp. Unit space (u = 1) unless said.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, ball, tube, pillow } from './toy-people-kit.js';
import { mat, rbox, solid, glow, steam } from './scene-kit.js';

export const TOP = { w: 1.04, d: 0.46, t: 0.07 };
export const LEG = 0.4;                                   // the legs are built this long, then scaled to reach the floor

export function makeTable(u) {
  const oak = mat.wood(u, 0xb0703a, { along: 'x', gloss: 0.5 }), legWood = mat.wood(u, 0x9a5c2c, { along: 'y', gloss: 0.5 });
  const top = new THREE.Group(); top.name = 'tabletop';
  top.add(solid(u, oak, 'top', rbox(TOP.w, TOP.t, TOP.d, 0.022).translate(0, -TOP.t / 2, 0)));
  top.add(solid(u, legWood, 'apron', rbox(TOP.w - 0.16, 0.06, 0.025, 0.006).translate(0, -0.095, 0.175), rbox(TOP.w - 0.16, 0.06, 0.025, 0.006).translate(0, -0.095, -0.175),
    rbox(0.025, 0.06, 0.32, 0.006).translate(0.43, -0.095, 0), rbox(0.025, 0.06, 0.32, 0.006).translate(-0.43, -0.095, 0)));
  // a turned leg, hanging from its hip at y = 0: square block, neck, collar, vase, ankle, bun foot
  const prof = [[0.001, -0.4], [0.03, -0.398], [0.043, -0.378], [0.038, -0.356], [0.02, -0.342], [0.028, -0.33], [0.019, -0.318], [0.024, -0.27], [0.038, -0.2], [0.05, -0.155], [0.046, -0.128], [0.026, -0.108], [0.04, -0.096], [0.027, -0.082], [0.03, -0.07]];
  const legs = [0, 1, 2, 3].map((i) => {
    const g = new THREE.Group(); g.name = `leg${i}`;
    g.add(solid(u, legWood, 'leg', G.lathe(prof, 0, 0, 0), rbox(0.082, 0.1, 0.082, 0.012).translate(0, -0.035, 0)));
    return g;
  });
  return { top, legs };
}

// ---- the dinner ----
const china = 0xf7f3ea, rim = 0x3f6ea8;
const plate = () => [[G.lathe([[0.001, 0], [0.066, 0.001], [0.082, 0.008], [0.11, 0.024], [0.112, 0.03], [0.096, 0.025], [0.072, 0.014], [0.001, 0.012]], 0, 0, 0), china],
  [new THREE.TorusGeometry(0.102, 0.0032, 6, 40).rotateX(Math.PI / 2).translate(0, 0.0255, 0), rim]];
const peas = (x, z) => [0, 1, 2, 3, 4, 5, 6].map((i) => [ball(0.011, x + 0.022 * Math.cos(i * 2.4) * (i % 3) / 1.6, 0.023 + (i === 0) * 0.012, z + 0.022 * Math.sin(i * 2.4) * (i % 3) / 1.6), 0x6fae3a]);
const FOOD = [
  () => [[pillow(0.085, 0.05, 0.062, 0.8).translate(-0.022, 0.04, 0.005), 0xb8651f], [G.capsule(0.009, 0.04, -0.072, 0.05, 0.005, 1.2), 0xf1e6cc], [ball(0.013, -0.092, 0.058, 0.005), 0xf1e6cc],
    [ball(0.026, 0.04, 0.03, 0.022, 1.2, 0.8, 1), 0xe6b552], [ball(0.022, 0.058, 0.028, -0.022, 1, 0.85, 1.1), 0xd9a441], ...peas(0.008, -0.035)],
  () => [[G.dome(0.064, 0.04, 0, 0.012, 0), 0xf0cf6a], ...[0, 1, 2, 3, 4].map((i) => [new THREE.TorusGeometry(0.026 + 0.006 * (i % 3), 0.005, 6, 24).rotateX(Math.PI / 2 + 0.25 * (i - 2)).rotateY(i).translate((i - 2) * 0.012, 0.038 + 0.004 * (i % 2), (i % 2) * 0.016 - 0.008), 0xf5d77c]),
    [ball(0.032, 0, 0.052, 0, 1.2, 0.55, 1.1), 0xc23b25], [ball(0.012, 0.012, 0.07, 0.008, 1.6, 0.4, 0.9), 0x3f8a32]],
  () => [[pillow(0.1, 0.03, 0.055, 0.7).translate(-0.012, 0.03, 0.02), 0xf0915f], [pillow(0.008, 0.004, 0.056, 0.4).rotateY(0.3).translate(-0.032, 0.046, 0.02), 0xfbc7a4], [pillow(0.008, 0.004, 0.056, 0.4).rotateY(0.3).translate(0.008, 0.046, 0.02), 0xfbc7a4],
    [G.dome(0.038, 0.03, -0.02, 0.014, -0.038), 0xfaf6ea], [G.dome(0.02, 0.01, 0.052, 0.014, 0.012), 0xf6d642], [ball(0.022, 0.045, 0.032, -0.028), 0x4e9a38], [ball(0.019, 0.066, 0.028, -0.004), 0x60ad3e], [ball(0.017, 0.03, 0.028, -0.05), 0x60ad3e]],
  () => [[pillow(0.08, 0.035, 0.07, 0.75).translate(-0.02, 0.03, 0), 0x8a4a2a], [ball(0.028, -0.02, 0.048, 0, 1.3, 0.35, 1.1), 0x5a2a18], [G.capsule(0.011, 0.055, 0.048, 0.03, 0.015, 1.35), 0xe8792a], [G.capsule(0.01, 0.045, 0.045, 0.028, -0.014, 1.75), 0xf08a30],
    ...peas(0.012, -0.045), [ball(0.022, 0.03, 0.03, 0.05, 1.3, 0.7, 1), 0xf2dc9a]],
];
const jugShape = () => [[G.lathe([[0.001, 0], [0.05, 0.002], [0.066, 0.04], [0.063, 0.085], [0.038, 0.13], [0.036, 0.16], [0.05, 0.19], [0.043, 0.188], [0.03, 0.162], [0.001, 0.16]], 0, 0, 0), 0x2f7f8c],
  [tube([[0.034, 0.165, 0], [0.09, 0.15, 0], [0.095, 0.09, 0], [0.06, 0.055, 0]], 0.011), 0x2f7f8c], [new THREE.TorusGeometry(0.064, 0.0045, 6, 40).rotateX(Math.PI / 2).translate(0, 0.075, 0), 0xf2ead8]];
const potShape = () => [[G.lathe([[0.001, 0], [0.09, 0.002], [0.115, 0.03], [0.118, 0.11], [0.124, 0.12], [0.108, 0.122], [0.001, 0.122]], 0, 0, 0), 0xc23a2e],
  [G.lathe([[0.118, 0.118], [0.11, 0.134], [0.06, 0.153], [0.001, 0.158]], 0, 0, 0), 0xd6483a], [ball(0.022, 0, 0.17, 0, 1, 0.8, 1), 0x2a2224],
  ...[-1, 1].map((s) => [tube([[s * 0.11, 0.1, 0.03], [s * 0.16, 0.098, 0.02], [s * 0.16, 0.098, -0.02], [s * 0.11, 0.1, -0.03]], 0.011), 0x2a2224])];
const basket = () => [[G.lathe([[0.001, 0], [0.085, 0.002], [0.115, 0.055], [0.108, 0.06], [0.082, 0.012], [0.001, 0.01]], 0, 0, 0).scale(1.15, 1, 0.8), 0xb98a48],
  ...[0.022, 0.042, 0.058].map((y, i) => [new THREE.TorusGeometry(0.096 + i * 0.01, 0.006, 6, 44).rotateX(Math.PI / 2).scale(1.15, 1, 0.8).translate(0, y, 0), 0x96682f]),
  ...[[-0.05, 0.0, 0.5], [0.04, 0.02, -0.4], [0.005, -0.03, 0.15]].flatMap(([x, z, a], i) => [[pillow(0.11, 0.055, 0.058, 0.85).rotateY(a).translate(x, 0.055 + 0.018 * (i === 2), z), 0xd99a45], [pillow(0.05, 0.01, 0.012, 0.8).rotateY(a + 0.9).translate(x, 0.083 + 0.018 * (i === 2), z), 0xf3d296]])];
const candle = () => [[G.lathe([[0.001, 0], [0.042, 0.002], [0.045, 0.012], [0.014, 0.022], [0.011, 0.048], [0.022, 0.058], [0.001, 0.058]], 0, 0, 0), 0xc9a24a],
  [G.cyl(0.013, 0.014, 0.12, 0, 0.115, 0, 0, 0, 0, 16), 0xf6ecd2], [G.cyl(0.0025, 0.0025, 0.016, 0, 0.183, 0, 0, 0, 0, 6), 0x2a2020]];

// each: [x, z] on the table's top plane, its own mesh, so that it can bob on its own
export function makeDinner(u) {
  const items = [], add = (obj, x, z, r) => { obj.userData.flies = true; items.push({ obj, x, z, r }); return obj; };
  const stillOf = (list, name) => still(u, list, name, { glow: 0.32, roughness: 0.4 });
  [[-0.385, 0.1], [-0.13, 0.11], [0.13, 0.11], [0.385, 0.1]].forEach(([x, z], i) => add(stillOf([...plate(), ...FOOD[i]()], `plate${i}`), x, z, 0.125));
  const pot = new THREE.Group(); pot.name = 'pot'; pot.add(stillOf(potShape(), 'pot-body'));
  const st = steam(u, { w: 0.2, h: 0.26, n: 2 }); st.position.y = 0.16 * u; pot.add(st); add(pot, -0.1, -0.09, 0.14);
  add(stillOf(jugShape(), 'jug'), 0.13, -0.11, 0.07);
  add(stillOf(basket(), 'bread'), 0.335, -0.09, 0.12);
  const flames = [];
  [[-0.34, -0.11], [0.47, -0.02]].forEach(([x, z], i) => {
    const c = new THREE.Group(); c.name = `candle${i}`; c.add(stillOf(candle(), 'stick'));
    const f = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0], [0.01, 0.008], [0.012, 0.018], [0.007, 0.034], [0.001, 0.05]].map(([r, y]) => new THREE.Vector2(r * u, y * u)), 14), new THREE.MeshBasicMaterial({ color: 0xffc04a }));
    f.name = 'flame'; f.position.y = 0.188 * u; c.add(f);
    const g = glow(u, { color: 0xffa040, w: 0.14 }); g.position.y = 0.212 * u; c.add(g); flames.push({ f, g }); add(c, x, z, 0.045);
  });
  const glass = mat.glass(0xd8eef4, 0.34), wine = new THREE.MeshStandardMaterial({ color: 0x9c2440, emissive: 0x9c2440, emissiveIntensity: 0.3, roughness: 0.3 });
  [[-0.255, 0.0], [0.245, 0.0]].forEach(([x, z], i) => {
    const g = new THREE.Group(); g.name = `glass${i}`;
    g.add(solid(u, wine, 'drink', G.lathe([[0.001, 0.069], [0.02, 0.074], [0.03, 0.092], [0.031, 0.1], [0.001, 0.1]], 0, 0, 0)));
    g.add(solid(u, glass, 'glass', G.lathe([[0.001, 0.003], [0.034, 0.003], [0.005, 0.01], [0.004, 0.06], [0.022, 0.07], [0.036, 0.096], [0.031, 0.14]], 0, 0, 0)));
    add(g, x, z, 0.04);
  });
  return { items, flames, st };
}

export function makePaw(u) {
  const fur = 0x77727e, stripe = 0x45414e, sock = 0xf6f1ea, pad = 0xe8808c;
  const list = [[tube([[0.075, 0.3, -0.01], [0.05, 0.2, 0], [0.014, 0.11, 0.004], [0, 0.06, 0.008]], 0.042), fur], [ball(0.042, 0.075, 0.3, -0.01), fur],
    ...[[0.063, 0.252], [0.045, 0.19], [0.022, 0.135]].map(([x, y]) => [new THREE.TorusGeometry(0.042, 0.009, 6, 24).rotateX(Math.PI / 2).rotateZ(-0.35).translate(x, y, 0.002), stripe]),
    [ball(0.066, 0, 0.042, 0.012, 1.05, 1, 0.72), sock],
    ...[-1.5, -0.5, 0.5, 1.5].map((i) => [ball(0.026, i * 0.033, -0.008 + Math.abs(i) * 0.014, 0.028, 1, 1.1, 0.85), sock]),
    ...[-1.5, -0.5, 0.5, 1.5].map((i) => [ball(0.0125, i * 0.034, -0.008 + Math.abs(i) * 0.015, 0.05, 1, 1.2, 0.6), pad]),
    [ball(0.027, 0, 0.042, 0.055, 1.15, 0.9, 0.45), pad], ...[-1, 1].map((i) => [ball(0.017, i * 0.021, 0.031, 0.055, 1, 1, 0.45), pad])];
  const m = still(u, list, 'paw', { glow: 0.35 }); m.userData.flies = true; return m;
}

// ---- the room ----
export const FLOOR = (z) => (0.32 - z) * 0.2;              // the floor leans toward the viewer so that its tiles show
export function makeRoom(u) {
  const g = new THREE.Group(); g.name = 'kitchen';
  const tiles = [], S = 0.13;
  for (let i = 0; i < 11; i++) for (let j = 0; j < 6; j++) {
    const x = 0.17 + S * (i + 0.5), z = -0.44 + S * (j + 0.5);
    tiles.push([rbox(S - 0.004, 0.02, S - 0.004, 0.004, 1).rotateX(Math.atan(0.2)).translate(x, FLOOR(z) - 0.012, z), (i + j) % 2 ? 0xe9dcc0 : 0xa9503a]);
  }
  g.add(still(u, tiles, 'floor', { glow: 0.2, roughness: 0.55 }));
  g.add(solid(u, mat.china(0xf2ead8), 'skirting', rbox(1.25, 0.06, 0.02, 0.005).translate(0.975, FLOOR(-0.45) + 0.03, -0.435)));
  g.add(solid(u, mat.plaster(u, 0x8fae9a), 'wall', rbox(1.25, 1.06, 0.02, 0.008).translate(0.975, FLOOR(-0.45) + 0.53, -0.455)));
  const wx = 0.54, wy = 0.95, frame = 0xf5efe0;
  g.add(still(u, [[rbox(0.34, 0.34, 0.012, 0.003).translate(wx, wy, -0.44), 0xbfe0f2], [ball(0.11, wx - 0.05, wy - 0.15, -0.438, 1.3, 0.75, 0.05), 0x7fb46a], [ball(0.09, wx + 0.08, wy - 0.16, -0.437, 1.2, 0.8, 0.05), 0x5f9c58],
    ...[[0, 0.175, 0.37, 0.03], [0, -0.175, 0.4, 0.035], [-0.175, 0, 0.03, 0.37], [0.175, 0, 0.03, 0.37], [0, 0, 0.016, 0.34], [0, 0.02, 0.34, 0.016]].map(([x, y, w, h]) => [rbox(w, h, 0.035, 0.007).translate(wx + x, wy + y, -0.43), frame]),
    [tube([[wx - 0.23, wy + 0.21, -0.405], [wx + 0.23, wy + 0.21, -0.405]], 0.007), 0x6a4a32],
    ...[-1, 1].flatMap((s) => [0, 1, 2].map((k) => [G.capsule(0.017, 0.34 - k * 0.02, wx + s * (0.168 + k * 0.026), wy + 0.02 + k * 0.01, -0.41, -s * 0.05), k % 2 ? 0xd9543f : 0xc4432f]))], 'window', { glow: 0.42 }));
  // the lamp: a cord from above, an enamel shade, a warm bulb
  g.add(still(u, [[G.cyl(0.004, 0.004, 0.4, 0.93, 1.29, -0.2, 0, 0, 0, 6), 0x2c2622], [G.lathe([[0.125, 0], [0.12, 0.022], [0.088, 0.07], [0.035, 0.098], [0.02, 0.125], [0.001, 0.128]], 0.93, 0.98, -0.2), 0xe0a030],
    [new THREE.TorusGeometry(0.125, 0.006, 6, 40).rotateX(Math.PI / 2).translate(0.93, 0.98, -0.2), 0xf5e2b0], [ball(0.038, 0.93, 0.982, -0.2), 0xfff0c0]], 'lamp', { glow: 0.4, roughness: 0.4 }));
  const gl = glow(u, { color: 0xffc070, w: 0.66, h: 0.5 }); gl.position.set(0.93 * u, 0.93 * u, -0.19 * u); g.add(gl);
  return { group: g, lampGlow: gl };
}

// soft shadows as one mesh: quads lying on the leaning floor, one strength for all
export function makeShadows(u, list) {
  const geos = list.map(([x, z, w, d]) => new THREE.PlaneGeometry(w * u, d * u).rotateX(-Math.PI / 2 + Math.atan(0.2)).translate(x * u, (FLOOR(z) + 0.003) * u, z * u));
  const pos = [], uv = [], idx = [];
  geos.forEach((g, i) => { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); idx.push(...[...g.index.array].map((n) => n + i * 4)); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const U = { k: { value: 1 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k; varying vec2 q; void main(){ gl_FragColor = vec4(.09, .04, .03, .55 * k * (1. - smoothstep(.35, 1., length(q - .5) * 2.))); }' }));
  m.name = 'shadows'; m.renderOrder = 1; m.userData.flies = true;
  m.set = (k) => { U.k.value = k; m.visible = k > 0.01; return m; };
  return m;
}
