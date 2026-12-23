// Props for つまらない: the screen with its snail, red velvet seats, popcorn, cobweb, moth, curtain wall.
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { G } from '../pieces/shape-kit.js';
import { still, tube, pillow, lathe } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

// The screen: an empty grey wall and one snail. Unlit, so it is the light in the room. Origin in its middle.
export function screen(u) {
  const g = new THREE.Group(); g.name = 'screen';
  // flat colours painted into the vertices: one mesh for the wall, one for the snail
  const sheet = (list, name) => {
    const geos = list.map(([geo, color, z]) => {
      const n = geo.index ? geo.toNonIndexed() : geo, c = new THREE.Color(color), a = new Float32Array(n.attributes.position.count * 3);
      for (let i = 0; i < a.length; i += 3) c.toArray(a, i);
      n.translate(0, 0, z); n.setAttribute('color', new THREE.BufferAttribute(a, 3)); n.deleteAttribute('uv'); n.deleteAttribute('normal');
      return n;
    });
    const o = new THREE.Mesh(mergeGeometries(geos).scale(u, u, u), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: name === 'snail' }));
    o.name = name; return o;
  };
  const wall = sheet([[new THREE.PlaneGeometry(0.52, 0.36), 0xc3c9c6, 0], [new THREE.PlaneGeometry(0.52, 0.09).translate(0, -0.135, 0), 0x8f9693, 0.001]], 'screen-wall');
  g.add(wall);
  const body = new THREE.Shape();
  body.moveTo(-0.11, 0); body.quadraticCurveTo(-0.03, 0.042, 0.055, 0.032); body.quadraticCurveTo(0.075, 0.09, 0.105, 0.085);
  body.quadraticCurveTo(0.13, 0.075, 0.118, 0.035); body.quadraticCurveTo(0.11, 0, 0.08, -0.004); body.lineTo(-0.11, 0);
  const parts = [[new THREE.ShapeGeometry(body, 24), 0x565c59, 0], [new THREE.PlaneGeometry(0.15, 0.004).translate(-0.16, -0.002, 0), 0x767d7a, 0]];
  for (const [x, lean] of [[0.092, -0.35], [0.118, 0.2]]) {
    parts.push([new THREE.PlaneGeometry(0.008, 0.055).rotateZ(-lean).translate(x, 0.105, 0), 0x565c59, 0.001]);
    parts.push([new THREE.CircleGeometry(0.01, 14).translate(x + Math.sin(lean) * 0.028, 0.133, 0), 0x333836, 0.002]);
  }
  parts.push([new THREE.CircleGeometry(0.066, 40).translate(-0.012, 0.085, 0), 0x3d423f, 0.003]);
  const spiral = [];
  for (let i = 0; i <= 60; i++) { const k = i / 60, a = k * Math.PI * 4.6 - 1.4, r = 0.055 * (1 - k * 0.9); spiral.push([-0.012 + Math.cos(a) * r, 0.085 + Math.sin(a) * r, 0]); }
  parts.push([tube(spiral, 0.0055), 0x9aa19d, 0.004]);
  const snail = sheet(parts, 'snail'); snail.position.set(0, -0.082 * u, 0.004 * u); g.add(snail);
  g.add(still(u, [[tube([[-0.28, 0.2, 0], [0.28, 0.2, 0]], 0.02), 0x2a1a20], [tube([[-0.28, -0.2, 0], [0.28, -0.2, 0]], 0.02), 0x2a1a20],
    [tube([[-0.28, -0.2, 0], [-0.28, 0.2, 0]], 0.02), 0x2a1a20], [tube([[0.28, -0.2, 0], [0.28, 0.2, 0]], 0.02), 0x2a1a20]], 'screen-frame'));
  return { group: g, snail, shade(k, seen) { wall.material.color.setScalar(k); snail.material.color.setScalar(k); snail.material.opacity = seen; snail.visible = seen > 0.04; } };
}

// Red velvet seats, all in two meshes. spots: [x, floorY, z, seatHeight] in u.
export function seats(u, L, spots) {
  const velvet = [], wood = [];
  for (const [x, y, z, h] of spots) {
    const at = (geo, dx, dy, dz) => geo.translate(x + dx, y + dy, z + dz);
    velvet.push(at(rbox(0.25, 0.06, 0.2, 0.028), 0, h - 0.03, 0.01));
    velvet.push(at(pillow(0.25, 0.3, 0.075, 0.55).rotateX(-0.1), 0, h + 0.15, -0.14));
    for (const s of [-1, 1]) {
      wood.push(at(G.capsule(0.02, 0.18, 0, 0, 0).rotateX(Math.PI / 2), s * 0.15, h + 0.09, -0.01));
      wood.push(at(G.cyl(0.016, 0.02, h + 0.08, 0, 0, 0, 0, 0, 0, 10), s * 0.15, (h + 0.08) / 2, -0.03));
    }
  }
  const g = new THREE.Group(); g.name = 'seats';
  g.add(solid(u, mat.cloth(u, 0x9c1626), 'velvet', ...velvet));
  g.add(solid(u, mat.wood(u, 0x3a2216, { along: 'z' }), 'arm-rests', ...wood));
  g.position.copy(L(0, 0, 0));
  return g;
}

// Popped corn, seven of them in one draw call.
export function popcorn(u) {
  const geo = mergeGeometries([[0.022, 0, 0, 0], [0.018, 0.018, 0.009, 0.004], [0.017, -0.017, 0.006, -0.004], [0.016, 0.002, 0.015, 0.01]]
    .map(([r, x, y, z]) => new THREE.SphereGeometry(r, 12, 9).translate(x, y, z))).scale(u, u, u);
  const o = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: 0xfbeab0, roughness: 0.8, emissive: 0x3a3424 }), 7);
  o.name = 'popcorn'; o.frustumCulled = false; o.userData.flies = true;
  return o;
}

export function bucket(u) {
  const list = [[lathe([[0, 0], [0.045, 0], [0.066, 0.12], [0.058, 0.12], [0.04, 0.01]]), 0xf1ece2]];
  for (let i = 0; i < 6; i++) list.push([new THREE.CylinderGeometry(0.0675, 0.0465, 0.118, 8, 1, true, i * Math.PI / 3, Math.PI / 6).translate(0, 0.06, 0), 0xb51c25]);
  for (let i = 0; i < 16; i++) list.push([G.sphere(0.022, Math.cos(i * 2.4) * 0.04 * Math.sqrt(i / 16), 0.118 + (i % 3) * 0.008, Math.sin(i * 2.4) * 0.04 * Math.sqrt(i / 16)), 0xfbeab0]);
  return still(u, list, 'bucket', { glow: 0.12 });
}

export function cobweb(u) {
  const list = [], R = 0.105, ang = [0, 0.85, 1.7, 2.45, 3.14, 3.9, 4.75, 5.55];
  const line = (a, b, w) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return new THREE.PlaneGeometry(Math.hypot(dx, dy), w).rotateZ(Math.atan2(dy, dx)).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0); };
  const pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
  for (const a of ang) list.push([line([0, 0], pt(a, R * 1.25), 0.0036), 0xd5dbe6]);
  for (const r of [0.3, 0.55, 0.8, 1.05]) for (let i = 0; i < ang.length; i++) {
    const a = ang[i], b = i === ang.length - 1 ? Math.PI * 2 : ang[i + 1], m = pt((a + b) / 2, R * r * 0.82);
    list.push([line(pt(a, R * r), m, 0.003), 0xd5dbe6], [line(m, pt(b, R * r), 0.003), 0xd5dbe6]);
  }
  return still(u, list, 'cobweb', { glow: 0.25 });
}

export function moth(u) {
  const g = new THREE.Group(); g.name = 'moth';
  g.add(still(u, [[G.capsule(0.008, 0.028, 0, 0, 0, Math.PI / 2), 0xb9a98a]], 'moth-body', { glow: 0.35 }));
  const wings = [-1, 1].map((s) => {
    const w = still(u, [[G.sphere(1).scale(0.024, 0.003, 0.033).translate(0, 0, s * 0.03), 0xe8dcc0]], `moth-wing${s}`, { glow: 0.4 });
    g.add(w); return w;
  });
  g.userData.wings = wings;
  return g;
}

export function room(u) {
  const g = new THREE.Group(); g.name = 'room';
  const wall = new THREE.PlaneGeometry(1.3, 1.34, 130, 1).translate(0.98, 0.67, -0.66), p = wall.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.022 * Math.sin(p.getX(i) * 48) + 0.008 * Math.sin(p.getX(i) * 113));
  wall.computeVertexNormals();
  g.add(solid(u, new THREE.MeshStandardMaterial({ color: 0x262b3d, roughness: 0.95 }), 'curtain', wall));
  g.add(solid(u, mat.wood(u, 0x2a1b16, { along: 'x' }), 'steps',
    rbox(1.3, 0.05, 0.9, 0.012).translate(0.82, -0.025, -0.08), rbox(1.02, 0.22, 0.24, 0.012).translate(0.99, 0.11, -0.22), rbox(1.02, 0.42, 0.22, 0.012).translate(0.99, 0.21, -0.47)));
  return g;
}
