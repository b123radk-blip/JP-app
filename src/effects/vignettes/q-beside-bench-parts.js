// Props of q-beside-bench: the long park bench (wood slats, cast-iron ends), the path with fallen leaves, the long evening
// shadows and the man's book with its turning page. Unit space (u = 1), still() scales.
import * as THREE from 'three';
import { still, pillow, tube, ball, lathe } from './toy-people-kit.js';

export const SEAT = 0.15, X0 = 0.21, X1 = 1.37;                  // seat height and the bench's two ends (plan x)
const IRON = 0x25342f, IRON_HI = 0x55685c, WOOD = [0xa8622f, 0xb87038, 0x9c5829], BRASS = 0xd9a84a;
const slat = (w, h, d, x, y, z, rx = 0) => pillow(w, h, d, 0.12).rotateX(rx).translate(x, y, z);

// the bench, built round its own middle (x = 0), standing on y = 0
export function bench(u) {
  const W = X1 - X0, list = [];
  // four seat slats with small gaps, three back slats leaning back
  [-0.098, -0.042, 0.014, 0.07].forEach((z, i) => list.push([slat(W, 0.022, 0.05, 0, SEAT - 0.011, z + 0.012), WOOD[i % 3]]));
  [[0.232, -0.14], [0.298, -0.153], [0.364, -0.166]].forEach(([y, z], i) => list.push([slat(W, 0.052, 0.018, 0, y, z, -0.2), WOOD[(i + 1) % 3]]));
  for (const s of [-1, 1]) {
    const x = s * (W / 2 + 0.008), p = (pts) => pts.map(([y, z]) => [x, y, z]);
    // rear leg running up into the back, front leg with an out-turned foot, the armrest with its scroll, a brace
    list.push([tube(p([[0.012, -0.19], [0.09, -0.135], [SEAT, -0.12], [0.26, -0.163], [0.39, -0.19], [0.415, -0.2]]), 0.017), IRON]);
    list.push([tube(p([[0.012, 0.15], [0.05, 0.105], [SEAT - 0.02, 0.1], [0.215, 0.11]]), 0.017), IRON]);
    list.push([tube(p([[0.262, -0.15], [0.236, -0.05], [0.228, 0.07], [0.234, 0.125], [0.21, 0.145], [0.188, 0.122], [0.203, 0.104]]), 0.015), IRON]);
    list.push([tube(p([[SEAT - 0.025, -0.12], [SEAT - 0.03, 0], [SEAT - 0.025, 0.1]]), 0.014), IRON]);
    list.push([tube(p([[0.075, -0.13], [0.11, -0.04], [0.075, 0.03], [0.05, -0.02], [0.075, -0.045]]), 0.008), IRON_HI]);
    for (const [y, z] of [[0.012, -0.19], [0.012, 0.15]]) list.push([ball(0.022, x, y, z, 1.1, 0.55, 1.3), IRON]);
    list.push([ball(0.013, x + s * 0.012, 0.228, 0.07), BRASS], [ball(0.022, x, 0.418, -0.2), IRON_HI]);
    for (const [y, z] of [[0.232, -0.129], [0.298, -0.142], [0.364, -0.155]]) list.push([ball(0.007, s * (W / 2 - 0.035), y, z), BRASS]);
  }
  list.push([slat(0.09, 0.022, 0.008, -0.01, 0.364, -0.152, -0.2), BRASS]);      // a little maker's plate
  return still(u, list, 'bench', { glow: 0.2, roughness: 0.6 });
}

// the path: a rounded paved strip with seams, a grass edge behind, fallen leaves
export function ground(u) {
  const list = [[pillow(1.34, 0.03, 0.62, 0.12).translate(0.81, -0.016, 0.03), 0xb9977c]];
  list.push([pillow(1.34, 0.04, 0.09, 0.4).translate(0.81, -0.012, -0.29), 0x6f8a3a]);
  for (let i = 0; i < 5; i++) list.push([pillow(0.008, 0.004, 0.5, 0.3).translate(0.3 + i * 0.26, 0, 0.05), 0x9a7a64]);
  [[0.3, 0.24, 0xd2602a], [0.42, 0.29, 0xe8a530], [0.92, 0.3, 0xb8401f], [1.3, 0.13, 0xe8a530], [1.12, -0.22, 0xd2602a], [0.6, -0.23, 0xb8401f]]
    .forEach(([x, z, c], i) => list.push([ball(0.024, 0, 0, 0, 1.4, 0.16, 0.85).rotateY(i * 1.7).translate(x, 0.006, z), c]));
  for (let i = 0; i < 26; i++) list.push([ball(0.022, 0.18 + i * 0.05, 0.008, -0.29 + 0.02 * Math.sin(i * 2.3), 0.8, 1 + 0.5 * Math.sin(i * 5), 0.8), i % 2 ? 0x84a043 : 0x6f8a3a]);
  return still(u, list, 'ground', { glow: 0.22, roughness: 0.9 });
}

// a soft flat shadow (an ellipse lying on the path), unit radius; scale and move it
export function shadow(opacity = 0.24) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(1, 36).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x3a1c28, transparent: true, opacity, depthWrite: false }));
  m.name = 'shadow'; return m;
}

// the open book, spine toward the viewer (+z), its middle at the origin; the page turns about the spine
export function book(u) {
  const g = new THREE.Group(); g.name = 'book';
  const list = [];
  for (const s of [-1, 1]) {
    const side = (geo, dy, dz) => geo.translate(s * 0.047, dy, dz).rotateY(s * 0.3);
    list.push([side(pillow(0.096, 0.128, 0.012, 0.16), 0, 0), 0x8e2f3c]);
    list.push([side(pillow(0.084, 0.116, 0.014, 0.16), 0.005, -0.011), 0xfff3da]);
    list.push([side(pillow(0.05, 0.022, 0.004, 0.3), 0.022, 0.007), BRASS]);
  }
  list.push([lathe([[0, -0.066], [0.009, -0.062], [0.009, 0.062], [0, 0.066]]), 0x6e1f2c]);
  g.add(still(u, list, 'book-covers'));
  const leaf = new THREE.Group(); leaf.name = 'page'; g.add(leaf);
  leaf.add(still(u, [[pillow(0.084, 0.118, 0.004, 0.14).translate(0.044, 0.008, 0), 0xfffaf0]], 'book-page', { glow: 0.4 }));
  leaf.position.z = -0.036 * u;
  // a flat page turn above the top edge: it lifts, narrows to the spine and opens out on the other side
  return { group: g, turn(k) {
    const h = Math.sin(Math.PI * k), c = Math.cos(Math.PI * k);
    leaf.visible = k > 0.001 && k < 0.999; leaf.scale.x = Math.abs(c) < 0.06 ? 0.06 : c;
    leaf.position.y = 0.08 * u * h; leaf.rotation.z = 0.16 * c * h;
  } };
}
