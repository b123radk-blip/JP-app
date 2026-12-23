// Props of q-moon-tonight: the evening sky, the black hills, the moon, silver grass, stone lamps, the veranda and the
// moon-viewing stand with its dumplings and cups.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, ball, lathe, ring } from './toy-people-kit.js';
import { mat, solid, rbox } from './scene-kit.js';
import { rand } from './timeline.js';

// a soft-edged sky of its own: three colours that the evening changes, plus a low band of afterglow
export function sky(u) {
  const uni = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.34 * u, 1.14 * u), new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 top, mid, low; varying vec2 q;
      void main(){ vec3 c = mix(low, mid, smoothstep(0.18, 0.5, q.y)); c = mix(c, top, smoothstep(0.45, 0.9, q.y));
        vec2 d = (q - vec2(0.5, 0.34)) / vec2(0.5, 0.66); float a = 1.0 - smoothstep(0.55, 1.0, length(d));
        gl_FragColor = vec4(c, a * smoothstep(0.0, 0.14, q.y));
        #include <colorspace_fragment>
      }` }));
  m.name = 'sky'; m.renderOrder = -2;
  return { mesh: m, uni };
}

// a rounded range of hills as one flat silhouette; its foot is at y = 0
export function hills(u, color, pts, z) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0] * u, 0.05 * u);
  s.lineTo(pts[0][0] * u, pts[0][1] * u);
  s.splineThru(pts.slice(1).map(([x, y]) => new THREE.Vector2(x * u, y * u)));
  s.lineTo(pts[pts.length - 1][0] * u, 0.05 * u);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 40), new THREE.MeshBasicMaterial({ color })); m.name = 'hills'; m.position.z = z * u;
  return m;
}

export function moon(u, r) {
  const geo = new THREE.CircleGeometry(r * u, 72, 0, Math.PI * 2), rings = new THREE.RingGeometry(0.0001, r * u, 72, 30), p = rings.attributes.position, col = [];
  geo.dispose();
  const c = new THREE.Color(), dark = new THREE.Color(0xe0a548);
  const seas = [[-0.3, 0.35, 0.3], [0.05, 0.45, 0.2], [0.28, 0.2, 0.22], [0.35, -0.1, 0.17], [-0.45, 0.02, 0.2], [-0.12, 0.1, 0.16], [0.1, -0.45, 0.13]];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (r * u), y = p.getY(i) / (r * u), edge = Math.hypot(x, y);
    let k = 0;
    for (const [a, b, s] of seas) k = Math.max(k, 1 - Math.min(1, Math.max(0, (Math.hypot(x - a, y - b) / s + 0.16 * Math.sin(x * 19 + y * 13) - 0.45) / 0.8)));
    c.set(0xfff0b4).lerp(dark, k * 0.62).lerp(new THREE.Color(0xf6b850), Math.max(0, edge - 0.7) * 1.6); col.push(c.r, c.g, c.b);
  }
  rings.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  // cut off below the hills' foot, so that the rising moon never shows under the veranda
  const uni = { tint: { value: new THREE.Color() }, cut: { value: 0 } };
  const m = new THREE.Mesh(rings, new THREE.ShaderMaterial({ uniforms: uni, vertexColors: true,
    vertexShader: 'varying vec3 c; varying float y; void main(){ c = color; y = position.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 tint; uniform float cut; varying vec3 c; varying float y;
      void main(){ if (y < cut) discard; gl_FragColor = vec4(c * tint, 1.0);
        #include <colorspace_fragment>
      }` }));
  m.name = 'moon';
  return { mesh: m, uni };
}

// silver grass: clumps of bent blades and pale plumes, swaying in the shader; moonlight runs over it from the moon outward
export function grass(u, clumps) {
  const pos = [], col = [], w = [], idx = [], c = new THREE.Color();
  const strip = (pts, width, color) => {
    const base = pos.length / 3;
    pts.forEach(([x, y, z, k], i) => {
      const half = width(i / (pts.length - 1)) / 2; c.set(color);
      for (const s of [-1, 1]) { pos.push((x + s * half) * u, y * u, z * u); col.push(c.r, c.g, c.b); w.push(k); }
      if (i) { const a = base + 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    });
  };
  clumps.forEach(([cx, cz, h, n], j) => {
    for (let i = 0; i < n; i++) {
      const s = j * 40 + i, lean = (rand(s, 1) - 0.5) * 0.9, H = h * (0.55 + 0.45 * rand(s, 2)), x0 = cx + (rand(s, 3) - 0.5) * 0.09, z = cz + (rand(s, 4) - 0.5) * 0.03;
      const plume = i % 3 === 0, at = k => [x0 + lean * H * k * k * 0.7, 0.1 + H * (k - (plume ? 0.05 : 0.3 * Math.abs(lean)) * k * k), z, k * k * H];
      const pts = Array.from({ length: 8 }, (_, q) => at(q / 7));
      strip(pts, k => (plume ? 0.0045 : 0.011) * (1 - 0.8 * k), plume ? 0x8a8478 : i % 2 ? 0x56603c : 0x6e7048);
      if (!plume) continue;
      const [tx, ty, , tw] = pts[7], side = lean < 0 ? -1 : 1;
      for (let q = 0; q < 6; q++) {                             // the plume: drooping silver threads
        const spread = (q - 2.5) * 0.008, len = 0.075 + 0.035 * rand(s, 10 + q);
        strip(Array.from({ length: 6 }, (_, m) => { const k = m / 5; return [tx + side * len * 0.55 * k + spread * k, ty + len * (0.95 * k - 0.85 * k * k) - 0.004 * q, z + 0.001 * q, tw + 0.02 * k]; }),
          k => 0.0085 * Math.sin(Math.PI * (0.12 + 0.86 * k)), q % 2 ? 0xe8e2d2 : 0xcfc8b8);
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('sway', new THREE.Float32BufferAttribute(w, 1)); geo.setIndex(idx);
  const uni = { phase: { value: 0 }, amb: { value: new THREE.Color() }, lit: { value: 0 }, reach: { value: 0 }, mid: { value: 0 }, size: { value: u } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: uni, vertexColors: true, side: THREE.DoubleSide,
    vertexShader: `uniform float phase, size, mid; attribute float sway; varying vec3 c; varying float d;
      void main(){ vec3 p = position; p.x += sway * 0.09 * sin(6.2831853 * phase + p.x / size * 7.0 + p.z / size * 13.0);
        c = color; d = abs(p.x / size - mid); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform vec3 amb; uniform float lit, reach; varying vec3 c; varying float d;
      void main(){ float m = lit * (1.0 - smoothstep(reach - 0.18, reach, d));
        gl_FragColor = vec4(c * amb + c * vec3(1.0, 0.86, 0.55) * m, 1.0);
        #include <colorspace_fragment>
      }` }));
  m.name = 'grass'; m.frustumCulled = false;
  return { mesh: m, uni };
}

// a stone lantern; the lit window is returned apart so that it can be switched on
export function lamp(u) {
  const g = new THREE.Group(), stone = mat.stone(u, 0x6c6a68);
  g.add(solid(u, stone, 'lantern', new THREE.CylinderGeometry(0.035, 0.045, 0.025, 20).translate(0, 0.012, 0), new THREE.CylinderGeometry(0.018, 0.023, 0.13, 16).translate(0, 0.085, 0),
    rbox(0.085, 0.018, 0.07, 0.006).translate(0, 0.158, 0), rbox(0.062, 0.058, 0.05, 0.006).translate(0, 0.195, 0),
    new THREE.LatheGeometry([[0, 0.262], [0.015, 0.258], [0.04, 0.24], [0.068, 0.228], [0.064, 0.22], [0, 0.222]].map(([r, y]) => new THREE.Vector2(r, y)).reverse(), 28),
    new THREE.SphereGeometry(0.012, 12, 8).translate(0, 0.27, 0)));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.036 * u, 0.036 * u), new THREE.MeshBasicMaterial({ color: 0x2a2420 })); pane.position.set(0, 0.195 * u, 0.027 * u); pane.name = 'pane';
  g.add(pane);
  return { group: g, pane };
}

// floor of planks, its front edge at z = +d/2; top surface through the origin
export function veranda(u) {
  const g = new THREE.Group(), list = [], list2 = [];
  for (let i = 0; i < 5; i++) (i % 2 ? list2 : list).push(rbox(1.36, 0.026, 0.064, 0.006).translate(0, -0.013, -0.135 + i * 0.067));
  g.add(solid(u, mat.wood(u, 0x8a5a38, { along: 'x' }), 'planks', ...list), solid(u, mat.wood(u, 0x7a4c30, { along: 'x' }), 'planks2', ...list2));
  g.add(solid(u, mat.wood(u, 0x4c3022, { along: 'x' }), 'fascia', rbox(1.37, 0.05, 0.022, 0.006).translate(0, -0.05, 0.166), rbox(1.36, 0.02, 0.33, 0.004).translate(0, -0.04, 0)));
  return g;
}

export function stand(u) {
  const g = new THREE.Group(), list = [], W = 0xc79c68;
  list.push([pillow(0.1, 0.055, 0.08, 0.3).translate(0, 0.028, 0), W], [G.sphere(0.014, 0, 0.028, 0.041, 1, 1, 0.3), 0x4a2c1a],
    [pillow(0.155, 0.016, 0.11, 0.3).translate(0, 0.064, 0), 0xd8b07c], [pillow(0.12, 0.003, 0.09, 0.3).translate(0, 0.073, 0), 0xf4f0e6]);
  const R = 0.019, put = (x, y, z) => list.push([ball(R, x, y, z, 1, 0.92, 1), 0xf6f2e8]);
  for (let i = -1; i <= 1; i++) for (const z of [-0.018, 0.018]) put(i * 0.037, 0.091, z);
  for (const x of [-0.019, 0.019]) put(x, 0.121, 0);
  put(0, 0.152, 0);
  g.add(still(u, list, 'dumplings', { glow: 0.36 }));
  const cups = [];
  for (const s of [-1, 1]) cups.push([lathe([[0, 0], [0.022, 0], [0.028, 0.012], [0.03, 0.058], [0.025, 0.058], [0.023, 0.014], [0, 0.014]]).translate(s * 0.135, 0, 0.02), 0x5d7f8c],
    [ring(0.0255, 0.003, s * 0.135, 0.058, 0.02), 0xd8d4c8], [G.sphere(0.023, s * 0.135, 0.045, 0.02, 1, 0.12, 1), 0x9a8a40]);
  g.add(still(u, cups, 'cups', { glow: 0.22 }));
  return g;
}
