// Props of 点く q-tree-lights-up: the fir, its bulbs and star, the snowy houses, the fountain, the switch box.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, lathe, sheet } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

export const TREE = { x: 0.8, z: -0.1, base: 0.05, top: 1.0 };
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b).scale(sx, sy, sz).translate(x, y, z);
export const radiusAt = (y) => 0.02 + 0.31 * Math.max(0, (TREE.top - y) / (TREE.top - 0.14)) ** 0.92;

// eleven scalloped, drooping skirts of needles, a short trunk, a little snow on the tips
export function fir(u) {
  const list = [[G.cyl(0.035, 0.05, 0.2, 0, 0.1, 0), 0x2a1a12]];
  const N = 11;
  for (let i = 0; i < N; i++) {
    const y = 0.13 + i * 0.075, R = radiusAt(y) * 1.05, h = 0.17 - i * 0.006, teeth = 17 - i, ph = i * 1.9;
    const edge = (a) => R * (0.8 + 0.22 * Math.abs(Math.sin((a * teeth) / 2 + ph)) ** 0.6 + 0.04 * Math.sin(a * 5 + ph));
    list.push([sheet(80, 5, (s, t) => { const a = s * Math.PI * 2, r = t * edge(a); return [Math.sin(a) * r, y + h * (1 - t) ** 1.25 - 0.02 * t * t, Math.cos(a) * r]; }), i % 2 ? 0x143a2c : 0x17432f]);
    for (let k = 0; k < teeth; k += 2) {
      const a = ((k + 0.5) * Math.PI * 2 - ph * 2) / teeth + 0.02, r = edge(a) * 0.93;
      if (Math.cos(a) > -0.3) list.push([orb(0.017, Math.sin(a) * r, y - 0.006, Math.cos(a) * r, 1.3, 0.45, 1.3, 8, 6), 0xa9bbd8]);
    }
  }
  list.push([lathe([[0.04, 0.9], [0.022, 0.96], [0.003, 1.03]]), 0x17432f]);
  const m = still(u, list, 'fir', { glow: 0.14 });
  m.material = m.material.clone(); m.material.side = THREE.DoubleSide;
  return m;
}

// the chain: N bulbs on a spiral, their wire, their halos
export function chain(u, N = 96) {
  const at = [], wire = [];
  for (let i = 0; i < N; i++) {
    const s = i / (N - 1), a = s * Math.PI * 2 * 5.6 - 0.4, y = 0.15 + 0.76 * s, r = radiusAt(y) * 1.04 + 0.012;
    at.push([Math.sin(a) * r, y + 0.012 * Math.sin(i * 2.1), Math.cos(a) * r]);
  }
  for (let i = 0; i <= 300; i++) { const s = i / 300, a = s * Math.PI * 2 * 5.6 - 0.4, y = 0.15 + 0.76 * s, r = radiusAt(y) * 1.04 + 0.004; wire.push(new THREE.Vector3(Math.sin(a) * r * u, (y + 0.008) * u, Math.cos(a) * r * u)); }
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(wire), 420, 0.0022 * u, 5), new THREE.MeshStandardMaterial({ color: 0x0b1410, roughness: 0.8 }));
  line.name = 'wire';
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0125 * u, 8, 6).scale(1, 1.3, 1), new THREE.MeshBasicMaterial(), N); bulbs.name = 'bulbs';
  const geo = new THREE.PlaneGeometry(0.1 * u, 0.1 * u), ks = new THREE.InstancedBufferAttribute(new Float32Array(N), 1); geo.setAttribute('aK', ks);
  const halos = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float aK; varying float k; varying vec2 q; void main(){ k = aK; q = uv; vec4 m = modelViewMatrix * instanceMatrix * vec4(0.,0.,0.,1.); m.xyz += normalize(-m.xyz) * length(position) * .0; m.xy += position.xy * length(modelMatrix[0].xyz); m.z += .02 * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: 'varying float k; varying vec2 q; void main(){ float a = pow(max(0., 1. - length(q - .5) * 2.), 2.2); gl_FragColor = vec4(1., .68, .25, a * k * .7);\n#include <colorspace_fragment>\n}' }), N);
  halos.name = 'halos';
  const m = new THREE.Matrix4();
  at.forEach((p, i) => { m.makeTranslation(p[0] * u, p[1] * u, p[2] * u); bulbs.setMatrixAt(i, m); halos.setMatrixAt(i, m); });
  bulbs.frustumCulled = halos.frustumCulled = false; bulbs.userData.flies = halos.userData.flies = true;
  const g = new THREE.Group(); g.name = 'chain'; g.add(line, bulbs, halos);
  const off = new THREE.Color(0x3a4258), warm = [0xffc24a, 0xffdc8a, 0xffa838].map((c) => new THREE.Color(c)), c = new THREE.Color();
  return { group: g, N, set(fn) { for (let i = 0; i < N; i++) { const k = fn(i); bulbs.setColorAt(i, c.copy(off).lerp(warm[i % 3], k)); ks.array[i] = k; } bulbs.instanceColor.needsUpdate = true; ks.needsUpdate = true; } };
}

export function star(u) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r = (i % 2 ? 0.028 : 0.065) * u; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); }
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012 * u, bevelThickness: 0.008 * u, bevelSize: 0.006 * u, bevelSegments: 3 }), new THREE.MeshBasicMaterial());
  m.name = 'star';
  return m;
}

// houses at the back: walls, snow roofs, chimneys (one mesh), the windows (one mesh, lit by the scene), icicles
export function village(u, gy, extra) {
  const walls = [...extra], win = [], ice = [];
  const H = [[0.43, 0.3, 0.4, 0x3b3552], [1.21, 0.38, 0.45, 0x46323f]];
  H.forEach(([x, w, h, col], j) => {
    const z = -0.38, y = gy(z), rh = 0.15;
    walls.push([rbox(w, h, 0.07, 0.008).translate(x, y + h / 2, z), col]);
    const tri = (W, T) => { const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(0, T); s.lineTo(W / 2, 0); s.closePath(); return s; };
    walls.push([G.slab(tri(w - 0.02, rh - 0.02), 0.07, 0.004).translate(x, y + h, z), col]);
    for (const d of [-1, 1]) {
      const len = Math.hypot(w / 2 + 0.03, rh);
      walls.push([rbox(len, 0.04, 0.11, 0.018).rotateZ(-d * Math.atan2(rh, w / 2 + 0.03)).translate(x + (d * (w / 2 + 0.03)) / 2, y + h + rh / 2 + 0.008, z + 0.01), 0xc9d6ee]);
    }
    walls.push([rbox(0.04, 0.1, 0.04, 0.006).translate(x + w * 0.24, y + h + rh * 0.8, z), 0x33242a], [orb(0.028, x + w * 0.24, y + h + rh * 0.8 + 0.055, z, 1.2, 0.5, 1.1), 0xc9d6ee]);
    for (let r = 0; r < 3; r++) for (const d of [-1, 1]) {
      const wx = x + d * w * 0.22, wy = y + 0.085 + r * 0.125;
      win.push([new THREE.BoxGeometry(0.06, 0.075, 0.006).translate(wx, wy, z + 0.038), 0xffffff]);
      walls.push([new THREE.BoxGeometry(0.006, 0.075, 0.006).translate(wx, wy, z + 0.043), 0x17141f], [new THREE.BoxGeometry(0.06, 0.006, 0.006).translate(wx, wy, z + 0.043), 0x17141f], [rbox(0.078, 0.016, 0.02, 0.006).translate(wx, wy - 0.045, z + 0.044), 0xc9d6ee]);
    }
    for (let i = 0; i < 11; i++) {
      const l = 0.02 + 0.04 * ((i * 0.7549 + j * 0.3) % 1);
      ice.push([G.cyl(0.006, 0.0008, l, x - w / 2 + 0.02 + (i * (w - 0.04)) / 10, y + h - l / 2 + 0.004, z + 0.064, 0, 0, 0, 6), 0xbfe0ff]);
    }
  });
  return { walls: still(u, walls, 'houses', { glow: 0.18 }), win: still(u, win, 'windows', { glow: 0 }), ice: still(u, ice, 'icicles', { glow: 0.5, roughness: 0.2 }) };
}

export function fountain(x, y, z) {
  const stone = 0x5a5f70, snow = 0xc9d6ee;
  return [
    [lathe([[0.001, 0], [0.11, 0], [0.125, 0.03], [0.12, 0.075], [0.138, 0.085], [0.135, 0.1], [0.1, 0.1], [0.09, 0.07], [0.001, 0.07]]), stone],
    [G.torus(0.118, 0.018, Math.PI * 2, 0, 0.103, 0).rotateX(0), snow],
    [lathe([[0.03, 0.07], [0.022, 0.13], [0.03, 0.17], [0.015, 0.19], [0.07, 0.215], [0.075, 0.23], [0.001, 0.22]]), stone],
    [orb(0.07, 0, 0.232, 0, 1, 0.34, 1, 24, 10), snow],
    [lathe([[0.012, 0.23], [0.01, 0.29], [0.02, 0.3], [0.001, 0.32]]), stone],
    [orb(0.022, 0, 0.318, 0, 1, 0.6, 1), snow], [orb(0.1, 0, 0.07, 0, 1, 0.22, 1, 24, 10), snow],
  ].map(([g, c]) => [g.translate(x, y, z), c]);
}

// the wooden switch box on its short post; the lever turns about its pin
export function boxParts(x, y, z) {
  return [
    [rbox(0.05, 0.12, 0.05, 0.008).translate(0, 0.06, 0), 0x3a2415],
    [rbox(0.13, 0.13, 0.11, 0.012).translate(0, 0.175, 0), 0x8a5a30],
    [rbox(0.145, 0.018, 0.125, 0.007).translate(0, 0.248, 0), 0x6a4020],
    [rbox(0.1, 0.085, 0.008, 0.003).translate(0, 0.175, 0.058), 0x6a4020],
    [rbox(0.034, 0.012, 0.075, 0.004).translate(0, 0.262, 0), 0x2b2b30],
    [orb(0.008, -0.05, 0.215, 0.062), 0xc9a060], [orb(0.008, 0.05, 0.215, 0.062), 0xc9a060], [orb(0.03, 0.02, 0.262, -0.03, 1.4, 0.4, 1), 0xc9d6ee],
  ].map(([g, c]) => [g.translate(x, y, z), c]);
}
export function switchBox(u) {
  const g = new THREE.Group(); g.name = 'switch';
  const lever = new THREE.Group(); lever.name = 'lever'; lever.position.y = 0.262 * u;
  lever.add(still(u, [[G.cyl(0.009, 0.009, 0.085, 0, 0.042, 0), 0xaab0ba], [orb(0.026, 0, 0.092, 0, 1, 1, 1, 20, 14), 0xd0352c]], 'handle', { glow: 0.35 }));
  g.add(lever);
  return { group: g, lever };
}
