// Props of q-museum-toilet: the porcelain toilet, the museum wall and floor, velvet ropes, paper roll and the water.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, pillow, lathe, tube, ball } from './toy-people-kit.js';
import { mat, solid } from './scene-kit.js';

// Egg-shaped cross sections stacked into one smooth skin: [y, halfWidth, front, back, middleZ].
export function loft(u, rings, N = 56) {
  const p = [], idx = [];
  for (const [y, a, f, b, cz] of rings) for (let i = 0; i < N; i++) {
    const s = Math.sin(i / N * Math.PI * 2), c = Math.cos(i / N * Math.PI * 2);
    p.push(a * s * u, y * u, (cz + (c > 0 ? f : b) * c) * u);
  }
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) {
    const a = j * N + i, b = j * N + (i + 1) % N;
    idx.push(a, b, a + N, b, b + N, a + N);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const porcelain = () => new THREE.MeshPhysicalMaterial({ color: 0xf4f7fa, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x4a5058, side: THREE.DoubleSide });

export function toilet(u) {
  const g = new THREE.Group(); g.name = 'toilet';
  const white = porcelain(), add = (geo, name, to = g) => { const m = new THREE.Mesh(geo, white); m.name = name; to.add(m); return m; };
  const fixed = [loft(1, [[0, 0.01, 0.01, 0.01, 0], [0.002, 0.11, 0.14, 0.12, -0.01], [0.02, 0.115, 0.145, 0.125, -0.01], [0.06, 0.1, 0.125, 0.115, -0.01], [0.13, 0.11, 0.145, 0.115, 0],
    [0.2, 0.15, 0.2, 0.125, 0.015], [0.27, 0.176, 0.235, 0.135, 0.02], [0.31, 0.18, 0.242, 0.14, 0.02], [0.325, 0.173, 0.235, 0.134, 0.02], [0.327, 0.14, 0.19, 0.1, 0.035],
    [0.3, 0.125, 0.17, 0.085, 0.035], [0.25, 0.095, 0.125, 0.065, 0.035], [0.22, 0.05, 0.06, 0.035, 0.035], [0.215, 0.005, 0.005, 0.005, 0.035]]),
  loft(1, [[0.329, 0.165, 0.228, 0.11, 0.025], [0.34, 0.178, 0.245, 0.125, 0.025], [0.355, 0.172, 0.238, 0.12, 0.025], [0.36, 0.15, 0.205, 0.1, 0.03], [0.353, 0.125, 0.17, 0.08, 0.035], [0.336, 0.122, 0.165, 0.078, 0.035], [0.329, 0.165, 0.228, 0.11, 0.025]]),
  // the slim electronics unit at the back, tankless and rounded
  loft(1, [[0.02, 0.005, 0.005, 0.005, -0.15], [0.025, 0.09, 0.05, 0.05, -0.14], [0.2, 0.13, 0.07, 0.07, -0.14], [0.33, 0.18, 0.075, 0.085, -0.145], [0.4, 0.178, 0.07, 0.082, -0.15], [0.425, 0.16, 0.055, 0.068, -0.152], [0.432, 0.005, 0.005, 0.005, -0.152]])];
  g.add(solid(u, white, 'porcelain body', ...fixed));
  const lid = new THREE.Group(); lid.name = 'lid'; lid.position.set(0, 0.372 * u, -0.095 * u); g.add(lid);
  add(loft(u, [[-0.006, 0.005, 0.005, 0.005, 0.16], [-0.008, 0.14, 0.15, 0.12, 0.16], [0, 0.172, 0.188, 0.155, 0.16], [0.014, 0.17, 0.186, 0.153, 0.16], [0.026, 0.13, 0.145, 0.115, 0.16], [0.03, 0.005, 0.005, 0.005, 0.16]]), 'lid skin', lid);
  const trim = still(u, [[ball(0.007, 0, 0.385, -0.068), 0x6fd8ff], [pillow(0.2, 0.008, 0.008, 0.9).translate(0, 0.3, -0.068), 0xc9b37a]], 'trim', { glow: 0.5 }); g.add(trim);
  // side panel with coloured buttons, its face turned up and out
  const panel = new THREE.Group(); panel.name = 'panel'; panel.position.set(0.225 * u, 0.365 * u, -0.03 * u); panel.rotation.z = -0.75; g.add(panel);
  panel.add(still(u, [[pillow(0.085, 0.036, 0.22, 0.45), 0xdfe5ec], [pillow(0.066, 0.006, 0.19, 0.4).translate(0, 0.019, 0), 0x3b4452], [pillow(0.07, 0.03, 0.05, 0.6).translate(-0.04, -0.012, -0.04), 0xdfe5ec]], 'panel body', { glow: 0.12 }));
  panel.add(still(u, [[ball(0.019, -0.008, 0.022, 0.06, 1, 0.45, 1), 0x2f9bff], [ball(0.014, 0.014, 0.022, 0.012, 1, 0.45, 1), 0x45d37a], [ball(0.014, -0.014, 0.022, -0.022, 1, 0.45, 1), 0xffa23a], [ball(0.014, 0.012, 0.022, -0.064, 1, 0.45, 1), 0xff6a86]], 'buttons', { glow: 0.55 }));
  panel.scale.setScalar(1.15);
  return { group: g, lid };
}

// Museum wall (dark red, gold rail and two framed dim landscapes) from x = x0 to x1, its floor line at y = 0.
export function wall(u, w, h) {
  const g = new THREE.Group(); g.name = 'wall';
  const back = new THREE.PlaneGeometry(w * u, h * u, 24, 20); back.translate(0, h / 2 * u, 0);
  const P = back.attributes.position, col = [], c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i) / u, y = P.getY(i) / u, d = Math.hypot(x * 1.3, y - 0.45);
    c.set(0x681a22).multiplyScalar(Math.max(0.32, 1.25 - d * 0.95)); col.push(c.r, c.g, c.b);
  }
  back.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const bm = new THREE.Mesh(back, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); bm.name = 'plaster'; g.add(bm);
  const gold = 0xc59a45, dk = 0x8a6628, bits = [[pillow(w + 0.03, 0.035, 0.035, 0.5).translate(0, h, 0.01), gold], [pillow(w + 0.01, 0.014, 0.02, 0.5).translate(0, h - 0.045, 0.01), dk], [pillow(w, 0.06, 0.02, 0.2).translate(0, 0.03, 0.01), 0x2c0d11], [pillow(w, 0.012, 0.028, 0.5).translate(0, 0.064, 0.012), dk]];
  const art = [];
  const frame = (x, y, fw, fh, seed) => {
    for (const [s, t, z] of [[1, 0.028, 0.02], [0.86, 0.01, 0.034]]) {
      bits.push([pillow(fw * s + t, t, t, 0.6).translate(x, y + fh * s / 2, z), gold], [pillow(fw * s + t, t, t, 0.6).translate(x, y - fh * s / 2, z), gold], [pillow(t, fh * s + t, t, 0.6).translate(x - fw * s / 2, y, z), gold], [pillow(t, fh * s + t, t, 0.6).translate(x + fw * s / 2, y, z), gold]);
    }
    bits.push([pillow(fw, fh, 0.008, 0.2).translate(x, y, 0.008), dk]);
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) bits.push([ball(0.02, x + sx * fw / 2, y + sy * fh / 2, 0.036, 1, 1, 0.6), gold]);
    const pw = fw * 0.82, ph = fh * 0.8, plane = new THREE.PlaneGeometry(pw, ph, 30, 24), Q = plane.attributes.position, cc = [];
    for (let i = 0; i < Q.count; i++) {
      const px = Q.getX(i) / pw + 0.5, py = Q.getY(i) / ph + 0.5;
      const far = 0.5 + 0.09 * Math.sin(px * 7 + seed) + 0.05 * Math.sin(px * 17 + seed * 3), near = 0.26 + 0.1 * Math.sin(px * 4 + seed * 2);
      if (py < near) c.set(0x1d2c1c); else if (py < far) c.set(0x34493f); else c.set(0x77867f).lerp(new THREE.Color(0xc2a272), Math.max(0, 1 - (py - far) * 2.4));
      c.multiplyScalar(1.05); cc.push(c.r, c.g, c.b);
    }
    plane.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); plane.translate(x, y, 0.015);
    art.push(plane);
  };
  frame(-0.36, 0.66, 0.27, 0.21, 1); frame(0.37, 0.6, 0.23, 0.3, 4);
  const am = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  art.forEach((a, i) => { a.scale(u, u, u); const m = new THREE.Mesh(a, am); m.name = `painting ${i}`; g.add(m); });
  g.add(still(u, bits, 'gilding', { glow: 0.16 }));
  return g;
}

// Marble floor of big polished tiles, and the low round pedestal.
export function floor(u, w, d) {
  const g = new THREE.Group(); g.name = 'floor';
  const nx = 6, nz = 4, sets = [[], []];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) sets[(i + j) % 2].push(pillow(w / nx - 0.003, 0.024, d / nz - 0.003, 0.15).translate(-w / 2 + (i + 0.5) * w / nx, -0.012, -d / 2 + (j + 0.5) * d / nz));
  [0xcfc8bc, 0x4e4a4c].forEach((c, k) => g.add(solid(u, mat.stone(u, c), `tiles ${k}`, ...sets[k])));
  return g;
}
// The low round pedestal, the brass posts and the velvet ropes between them: all still, one mesh.
export function exhibit(u, posts) {
  const bits = [[lathe([[0, 0], [0.375, 0], [0.38, 0.012], [0.36, 0.02], [0.355, 0.055], [0.37, 0.064], [0.365, 0.075], [0.34, 0.08], [0, 0.08]]).translate(-0.02, 0, -0.02), 0x2b2a30],
    [G.torus(0.368, 0.007, Math.PI * 2, 0, 0, 0).rotateX(Math.PI / 2).translate(-0.02, 0.066, -0.02), 0xc59a45], [G.cyl(0.33, 0.33, 0.003, -0.02, 0.081, -0.02, 0, 0, 0, 48), 0x6d6a72]];
  for (const [x, z] of posts) for (const [geo, c] of [[lathe([[0, 0], [0.042, 0], [0.04, 0.012], [0.015, 0.024], [0.01, 0.04], [0.01, 0.2], [0.018, 0.212], [0.01, 0.222], [0, 0.224]]), 0xd2a84e], [ball(0.021, 0, 0.238, 0), 0xe0bb62]]) bits.push([geo.translate(x, 0, z), c]);
  for (let k = 0; k + 1 < posts.length; k++) {
    const [a, b] = [posts[k], posts[k + 1]], pts = [];
    for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push([a[0] + (b[0] - a[0]) * s, 0.21 - Math.sin(s * Math.PI) * 0.07, a[1] + (b[1] - a[1]) * s]); }
    bits.push([tube(pts, 0.015), 0xa31534]);
  }
  return still(u, bits, 'exhibit', { glow: 0.16 });
}

// Paper roll on a brass stand; the sheet comes down in front and folds its end into a triangle. set(length, fold).
export function paper(u) {
  const g = new THREE.Group(); g.name = 'paper';
  g.add(still(u, [[lathe([[0, 0], [0.07, 0], [0.066, 0.014], [0.018, 0.028], [0, 0.03]]), 0xd2a84e], [tube([[0, 0.02, -0.03], [0, 0.34, -0.03], [0, 0.375, -0.02], [-0.02, 0.38, 0], [-0.08, 0.38, 0]], 0.011), 0xd2a84e], [ball(0.018, -0.085, 0.38, 0), 0xe0bb62]], 'stand', { glow: 0.2 }));
  g.add(still(u, [[G.cyl(0.062, 0.062, 0.11, -0.015, 0.38, 0, 0, 0, Math.PI / 2, 32), 0xf7f5ef], [G.torus(0.024, 0.007, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).translate(-0.071, 0.38, 0), 0xb59a78], [G.cyl(0.022, 0.022, 0.002, -0.0705, 0.38, 0, 0, 0, Math.PI / 2, 24), 0x4a3a2c], [G.torus(0.045, 0.0015, Math.PI * 2, 0, 0, 0).rotateY(Math.PI / 2).translate(-0.0705, 0.38, 0), 0xcfcabb]], 'roll', { glow: 0.2 }));
  const W = 0.12, pm = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, emissive: c, emissiveIntensity: 0.5, side: THREE.DoubleSide });
  const tri = pts => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(p => [p[0] * u, p[1] * u, 0]), 3)); b.computeVertexNormals(); return b; };
  const main = pm(0xf4f2ec), under = pm(0xc9d3e0);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(W * u, u).translate(0, -u / 2, 0), main); strip.name = 'sheet'; strip.position.set(-0.015 * u, 0.385 * u, 0.064 * u); g.add(strip);
  const end = new THREE.Group(); end.name = 'sheet end'; g.add(end);
  const mid = new THREE.Mesh(tri([[-W / 2, 0], [0, -W / 2], [W / 2, 0]]), main); mid.name = 'point'; end.add(mid);
  const flaps = [-1, 1].map(s => {
    const h = new THREE.Group(); h.name = `flap ${s}`; h.position.set(s * W / 2 * u, 0, 0);
    const m = new THREE.Mesh(tri([[0, 0], [0, -W / 2], [-s * W / 2, -W / 2]]), under); m.name = `flap paper ${s}`; h.add(m); end.add(h);
    return { h, s, axis: new THREE.Vector3(-s, -1, 0).normalize() };
  });
  return { group: g, set(len, fold) {
    const top = len - W / 2 * 0.99;
    strip.scale.y = Math.max(0.001, top);
    end.position.set(-0.015 * u, (0.385 - Math.max(0.001, top)) * u, 0.065 * u);
    for (const f of flaps) { f.h.quaternion.setFromAxisAngle(f.axis, fold * Math.PI * 0.995 * f.s); f.h.position.z = fold * 0.003 * u; }
  } };
}

// The arc of water: grows from its start (head), leaves from its start (tail); bright beads run along it.
export function fountain(u, a, b, height) {
  const pts = [];
  for (let i = 0; i <= 30; i++) { const s = i / 30; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + 4 * height * s * (1 - s), a[2] + (b[2] - a[2]) * s).multiplyScalar(u)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  const uni = { head: { value: 0 }, tail: { value: 0 }, ph: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vU; varying vec3 vN; void main(){ vU = uv; vN = normalize(normalMatrix*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float head, tail, ph; varying vec2 vU; varying vec3 vN; void main(){ if (vU.x > head || vU.x < tail) discard; float w = pow(0.5+0.5*sin((vU.x*5.0-ph)*6.2832),4.0); float rim = 1.0-abs(vN.z); vec3 c = mix(vec3(0.12,0.55,0.95), vec3(0.85,0.98,1.0), clamp(w*0.35+rim*rim*0.75,0.0,1.0)); gl_FragColor = vec4(c, 0.9); }' });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.0075 * u, 10), m); mesh.name = 'water arc'; mesh.renderOrder = 3;
  return { mesh, curve, set(head, tail, ph) { uni.head.value = head; uni.tail.value = tail; uni.ph.value = ph; mesh.visible = head > tail; } };
}

// The water lying in the bowl: clear blue, lit from inside, with a spiral that turns when it swirls.
export function pool(u) {
  const uni = { turn: { value: 0 }, swirl: { value: 0 }, light: { value: 0 } };
  const geo = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2); geo.scale(0.108 * u, 1, 0.13 * u);
  const m = new THREE.ShaderMaterial({ uniforms: uni,
    vertexShader: 'varying vec2 vP; void main(){ vP = uv*2.0-1.0; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader: 'uniform float turn, swirl, light; varying vec2 vP; void main(){ float r = length(vP), a = atan(vP.y, vP.x); float s = pow(0.5+0.5*sin(a*3.0 + r*9.0 - turn*6.2832),4.0)*smoothstep(0.08,0.4,r); vec3 c = mix(vec3(0.45,0.62,0.74), vec3(0.08,0.6,1.0), light); c += vec3(0.5,0.7,0.7)*s*swirl + vec3(0.25,0.4,0.45)*light*(1.0-r); gl_FragColor = vec4(c,1.0); }' });
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'pool';
  return { mesh, set(turn, swirl, light) { uni.turn.value = turn; uni.swirl.value = swirl; uni.light.value = light; } };
}
export function starShape(r) {
  const s = new THREE.Shape(); s.moveTo(0, r);
  for (const [x, y] of [[r, 0], [0, -r], [-r, 0], [0, r]]) s.quadraticCurveTo(0, 0, x, y);
  return s;
}
