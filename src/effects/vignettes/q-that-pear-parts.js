// Shared by それ あれ どれ (and built on これ's pear, table and light): the set, pears laid on the sloping table, the two
// people's hands, and for あれ a table that runs far back to an arched window niche.
import * as THREE from 'three';
import { places } from './helpers.js';
import { realHand } from '../pieces/real-hand.js';
import { mat, solid, rbox } from './scene-kit.js';
import { TABLE, tableY, pear, table, softDisc } from './q-this-pear-parts.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), ss = (x) => x * x * (3 - 2 * x);
const col = (h) => new THREE.Color(h);

// group + set (origin at the plan's zero) with the dim wall; table: これ's own unless another is given
export function stillSet(ctx, stage, { top = table, wall = 0x21150e } = {}) {
  const u = stage.u, group = new THREE.Group(), { L } = places(stage, group);
  const set = new THREE.Group(); set.name = 'set'; set.position.copy(L(0, 0, 0)); group.add(set);
  if (wall != null) { const w = softDisc(1.75 * u, 1.35 * u, wall, 'wall', { core: 0.35, opacity: 0.93 }); w.position.set(0.87 * u, 0.55 * u, -0.46 * u); set.add(w); }
  set.add(top(u));
  const tilt = -Math.PI / 2 + Math.atan((TABLE.yB - TABLE.yF) / (TABLE.zF - TABLE.zB));
  const disc = (x, z, w, d, color, o, lift, name) => { const m = softDisc(w * u, d * u, color, name, o); m.rotation.x = tilt; m.position.set(x * u, (tableY(z) + lift) * u, z * u); set.add(m); return m; };
  return { u, group, set, L, disc };
}

// a pear standing on the table at (x, z), h tall (u); it is a child of `to` so a hand can take it
export function laid(S, to, x, z, h, name) {
  const { u, L } = S, p = pear(h * u, name); p.position.copy(L(x, tableY(z) - 0.018, z)).sub(to === S.group ? V(0, 0, 0) : to.position); to.add(p);
  p.userData.shadow = S.disc(x + 0.03, z + 0.01, h * 1.05, h * 0.66, 0x050201, { core: 0.25, opacity: 0.85 }, 0.006, `${name}-shadow`);
  return p;
}

export const speaker = (u, o = {}) => realHand(u, { side: 'R', size: 0.38, skin: 'light', sleeve: 0x24385e, cuff: null, arm: 0.6, glow: 0.08, ...o });
export const listener = (u, o = {}) => realHand(u, { side: 'L', size: 0.34, skin: 'brown', sleeve: 0xbfae8a, cuff: 0xe6ddc6, arm: 0.6, glow: 0.08, ...o });

// the far table of あれ: it narrows and rises toward the window, so the far end reads as a long way off
export const FAR = { x: 0.58, y: 0.665, z: -0.38 };
export function longTable(u) {
  const NX = 60, NZ = 90, pos = [], c = [], idx = [], dark = col(0x140a05), mid = col(0x3e2110), warm = col(0x64391a), k = col(0);
  const zF = TABLE.zF, zB = -0.37, yF = TABLE.yF, yB = 0.6, xF = [0.14, 1.52], xB = [0.44, 0.74];
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const s = i / NX, d = j / NZ, x0 = xF[0] + (xB[0] - xF[0]) * d, x1 = xF[1] + (xB[1] - xF[1]) * d;
    pos.push((x0 + (x1 - x0) * s) * u, (yF + (yB - yF) * d) * u, (zF + (zB - zF) * d) * u);
    const plank = Math.floor(s * 5), e = s * 5 - plank, grain = 0.5 + 0.3 * Math.sin((e * 9 + 1.6 * Math.sin(d * 9 + plank * 2.3)) * 2.2 + plank * 4) + 0.18 * Math.sin(e * 31 + Math.sin(d * 17 + plank) * 2);
    k.copy(dark).lerp(mid, Math.min(1, Math.max(0, grain))).lerp(warm, 0.6 * Math.exp(-(((s - 0.4) / 0.35) ** 2) - (((d - 0.15) / 0.35) ** 2)));
    k.multiplyScalar((e < 0.035 || e > 0.97 ? 0.3 : 1) * (1 - 0.55 * d));
    c.push(k.r, k.g, k.b);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = new THREE.Group(); g.name = 'long-table';
  const top = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: 0x100804, side: THREE.DoubleSide })); top.name = 'long-table-top'; g.add(top);
  g.add(solid(u, mat.wood(u, 0x5c3318), 'long-table-edge', rbox(1.38, 0.045, 0.045, 0.02).translate(0.83, yF - 0.022, zF)));
  g.add(solid(u, mat.wood(u, 0x2c180a, { along: 'y' }), 'long-table-legs', ...[0.21, 1.45].map((x) => rbox(0.05, yF - 0.04, 0.05, 0.012).translate(x, (yF - 0.04) / 2, zF - 0.05))));
  return g;
}

// an arched niche in an old wall, evening behind it, a stone sill (its top at FAR.y)
export function niche(u) {
  const g = new THREE.Group(); g.name = 'niche';
  const W = 0.17, H = 0.21, arch = (p, w, h, y0) => { p.moveTo(-w, y0); p.lineTo(w, y0); p.lineTo(w, h); p.absarc(0, h, w, 0, Math.PI, false); p.lineTo(-w, y0); return p; };
  const frame = arch(new THREE.Shape(), W + 0.05, H, -0.07); frame.holes.push(arch(new THREE.Path(), W, H, 0));
  const fg = new THREE.ExtrudeGeometry(frame, { depth: 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 28 });
  g.add(solid(u, mat.stone(u, 0x5a4a44), 'niche-frame', fg.translate(FAR.x, FAR.y, FAR.z - 0.055)));
  g.add(solid(u, mat.stone(u, 0x7a6a5e), 'niche-sill', rbox(2 * W + 0.13, 0.04, 0.11, 0.008).translate(FAR.x, FAR.y - 0.02, FAR.z)));
  const U = { uK: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.ShapeGeometry(arch(new THREE.Shape(), W, H, 0), 28).translate(FAR.x, FAR.y, FAR.z - 0.04).scale(u, u, u), new THREE.ShaderMaterial({ uniforms: U,
    vertexShader: 'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uK; varying vec3 p; void main(){ float y = (p.y / ${u.toFixed(5)} - ${FAR.y.toFixed(3)}) / ${(H + W).toFixed(3)}, x = (p.x / ${u.toFixed(5)} - ${FAR.x.toFixed(3)}) / ${W.toFixed(3)};
      vec3 c = mix(vec3(.62, .27, .13), vec3(.30, .14, .22), smoothstep(.05, .5, y)); c = mix(c, vec3(.07, .07, .17), smoothstep(.4, .95, y));
      float hill = .15 + .05 * sin(x * 4. + 1.) + .025 * sin(x * 11.); c = mix(vec3(.09, .045, .08), c, smoothstep(hill - .01, hill + .01, y));
      c *= .85 + .3 * uK * exp(-x * x * 1.5 - pow((y - .25) * 2.5, 2.));
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
    }` }));
  sky.name = 'niche-sky'; g.add(sky);
  g.userData.U = U;
  return g;
}
