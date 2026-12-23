// Props for q-freezing-point: a house wall with a window, a glass thermometer on a wooden board, a tin tub with water that
// freezes (shader, frost ferns drawn once into a data texture), a brass tap with its drop, and a floating rose leaf.
import * as THREE from 'three';
import { rand } from './timeline.js';
import { G } from '../pieces/shape-kit.js';
import { still, pillow } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

// frost ferns: R = when a pixel freezes (0..1), G = how strongly it is a vein
function frostTexture(N, ferns) {
  const d = new Uint8Array(N * N * 4).fill(255); for (let i = 1; i < d.length; i += 4) d[i] = 0;
  const dot = (x, y, r, t, s) => { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
    if (i < 0 || j < 0 || i >= N || j >= N) continue; const c = s * Math.max(0, Math.min(1, r + 0.5 - Math.hypot(i - x, j - y))); if (c <= 0) continue;
    const k = (j * N + i) * 4; if (t * 255 < d[k]) d[k] = t * 255; if (c * 255 > d[k + 1]) d[k + 1] = c * 255; } };
  let n = 0;
  const fern = (x, y, a, len, t0, t1, w, depth, bend) => {
    const steps = Math.max(3, Math.round(len * N / 2.2));
    for (let i = 0; i <= steps; i++) {
      const k = i / steps, t = t0 + (t1 - t0) * k;
      dot(x * N, y * N, Math.max(0.6, w * (1 - 0.7 * k)), t, 0.95 - depth * 0.18);
      if (depth < 2 && i % Math.max(3, Math.round(steps / (depth ? 5 : 11))) === 2) for (const s of [-1, 1])
        fern(x, y, a + s * (0.9 + 0.2 * rand(++n, 1)), len * (depth ? 0.3 : 0.34) * (1 - 0.65 * k), t, Math.min(1, t + (t1 - t0) * 0.45), w * 0.62, depth + 1, -s * 0.05);
      a += bend / steps * 3 + (rand(++n, 2) - 0.5) * 0.06; x += Math.cos(a) * len / steps; y += Math.sin(a) * len / steps;
    }
  };
  for (const f of ferns) fern(...f);
  const tex = new THREE.DataTexture(d, N, N); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true; return tex;
}

const NOISE = 'float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }';

// frost flowers on the glass, growing from the lower corners and the sides
export function windowFrost(u, w, h) {
  const F = [[0.02, 0.02, 0.85, 0.7, 0.0, 0.7, 2.6, 0, 0.5], [0.98, 0.02, 2.2, 0.72, 0.05, 0.75, 2.6, 0, -0.45], [0.0, 0.35, 0.25, 0.45, 0.2, 0.8, 2.0, 0, 0.6],
    [1.0, 0.45, 2.9, 0.48, 0.25, 0.85, 2.0, 0, -0.6], [0.3, 0.0, 1.7, 0.42, 0.3, 0.9, 1.8, 0, -0.5], [0.72, 0.0, 1.35, 0.4, 0.35, 0.95, 1.8, 0, 0.6], [0.02, 0.98, -0.8, 0.35, 0.5, 1.0, 1.6, 0, -0.4], [0.98, 0.98, 3.9, 0.35, 0.5, 1.0, 1.6, 0, 0.4]];
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { map: { value: frostTexture(384, F) }, g: { value: 0 }, k: { value: 1 } },
    vertexShader: 'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D map; uniform float g, k; varying vec2 p; ${NOISE}
      void main(){ vec4 t = texture2D(map, p); float on = smoothstep(t.r - .04, t.r + .02, g);
        float edge = min(min(p.x, 1. - p.x), min(p.y * 1.3, 1. - p.y)); float haze = smoothstep(.22 * g, 0., edge) * (.35 + .4 * ns(p * 38.));
        float a = max(t.g * on * .92, haze * step(.001, g)); gl_FragColor = vec4(vec3(.86, .94, 1.), a * k); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), m); mesh.name = 'frost'; mesh.renderOrder = 2;
  return { mesh, set(g, k) { m.uniforms.g.value = g; m.uniforms.k.value = k; mesh.visible = g > 0.001 && k > 0.001; } };
}

// the water of the tub: small waves that stop, a needle of ice across it, feathers from the rim, then clear ice
export function water(u, r) {
  const F = [[0.02, 0.4, 0.14, 0.98, 0.0, 0.22, 4.6, 0, 0.0]];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3; F.push([0.5 + 0.49 * Math.cos(a), 0.5 + 0.49 * Math.sin(a), a + Math.PI + (rand(i, 4) - 0.5) * 0.6, 0.3 + 0.12 * rand(i, 5), 0.22 + 0.2 * rand(i, 6), 0.9, 2.4, 0, i % 2 ? 0.5 : -0.5]); }
  const m = new THREE.ShaderMaterial({ uniforms: { map: { value: frostTexture(384, F) }, g: { value: 0 }, amp: { value: 1 }, ph: { value: 0 }, warm: { value: 1 }, drop: { value: -1 }, R: { value: r * u } },
    vertexShader: `uniform float amp, ph, drop, R; varying vec2 p; varying float s;
      float wave(vec2 q){ float d = length(q - vec2(.55, 0.)); float w = .55 * sin(length(q - vec2(.5, .7)) * 17. - ph * 4.) + .25 * sin(q.x * 7. + q.y * 4. + ph * 2.) + .2 * sin(length(q + vec2(.8, .4)) * 12. - ph * 3.);
        return w * amp + (drop >= 0. ? 1.6 * sin(clamp((d - drop * 1.6) * 16., -6.28, 6.28)) * exp(-abs(d - drop * 1.6) * 5.) * (1. - drop) : 0.); }
      void main(){ vec2 q = position.xy / R; p = q; s = wave(q); vec3 v = position; v.z += s * R * .022; gl_Position = projectionMatrix * modelViewMatrix * vec4(v, 1.); }`,
    fragmentShader: `uniform sampler2D map; uniform float g, warm; varying vec2 p; varying float s; ${NOISE}
      void main(){ float d = length(p); vec3 sky = mix(vec3(.30, .44, .66), vec3(.55, .50, .50), warm);
        vec3 wat = mix(vec3(.045, .11, .17), sky, clamp(.35 + .35 * p.y + .42 * s, 0., 1.));
        vec4 t = texture2D(map, p * .5 + .5); float on = smoothstep(t.r - .03, t.r + .01, g);
        float iced = smoothstep(-.06, .06, d - (1.1 - 1.35 * smoothstep(.25, 1., g)));
        vec3 ice = mix(vec3(.34, .56, .72), vec3(.66, .82, .92), ns(p * 4.) * .6 + .4 * smoothstep(.6, 1., d));
        ice += .12 * smoothstep(.06, 0., abs(p.x * .8 - p.y + .35)) + .08 * smoothstep(.04, 0., abs(p.x * .8 - p.y + .1));
        vec3 c = mix(wat, ice, iced); c = mix(c, vec3(.97, .99, 1.), t.g * on);
        gl_FragColor = vec4(c, 1.); }` });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(0.0005 * u, r * u, 64, 20), m); mesh.name = 'water';
  return { mesh, uniforms: m.uniforms };
}

export function tub(u, r = 0.3) {
  const group = new THREE.Group(); group.name = 'tub';
  const tin = new THREE.MeshStandardMaterial({ color: 0x9aa4ac, roughness: 0.38, metalness: 0.55, side: THREE.DoubleSide, emissive: 0x20262c });
  const P = [[0.001, -0.15], [r * 0.8, -0.15], [r * 0.85, -0.13], [r * 0.93, -0.085], [r * 0.945, -0.072], [r * 0.93, -0.062], [r * 0.985, -0.005], [r * 1.015, 0.022], [r * 0.99, 0.022], [r * 0.97, -0.02]];
  const body = new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a, b)), 64);
  group.add(solid(u, tin, 'tin', body, new THREE.TorusGeometry(r * 1.005, 0.014, 10, 80).rotateX(Math.PI / 2).translate(0, 0.022, 0),
    ...[-1, 1].map((s) => new THREE.TorusGeometry(0.05, 0.011, 8, 24, Math.PI).rotateZ(-s * Math.PI / 2).translate(s * r * 0.98, -0.04, 0))));
  return group;
}

export function thermometer(u, { base, line, top }) {
  const group = new THREE.Group(); group.name = 'thermometer';
  const board = solid(u, mat.wood(u, 0x8a5128, { along: 'y' }), 'board', rbox(0.27, 0.92, 0.05, 0.035).translate(0, base + 0.36, -0.03));
  group.add(board);
  group.add(still(u, [[rbox(0.19, 0.8, 0.012, 0.006).translate(0, base + 0.37, 0), 0xf1ead8]], 'enamel', { glow: 0.22 }));
  const ticks = []; for (let y = base + 0.11, i = 0; y <= base + 0.74; y += 0.042, i++) if (Math.abs(y - line) > 0.028) for (const s of [-1, 1]) ticks.push([rbox(i % 3 ? 0.028 : 0.042, 0.007, 0.004, 0.002).translate(s * (i % 3 ? 0.052 : 0.059), y, 0.008), 0x2a2622]);
  group.add(still(u, ticks, 'ticks'));
  const blue = new THREE.MeshStandardMaterial({ color: 0x1763e8, roughness: 0.4, emissive: 0x1763e8, emissiveIntensity: 0.35 });
  group.add(solid(u, blue, 'blueline', ...[-1, 1].map((s) => rbox(0.1, 0.022, 0.012, 0.005).translate(s * 0.078, line, 0.012))));
  group.add(solid(u, mat.metal(0xb08a48), 'brass', new THREE.TorusGeometry(0.03, 0.008, 8, 24).translate(0, base + 0.85, -0.02),
    ...[[-0.1, 0.79], [0.1, 0.79], [-0.1, -0.06], [0.1, -0.06]].map(([x, y]) => new THREE.SphereGeometry(0.014, 12, 8).scale(1, 1, 0.5).translate(x, base + y, -0.002)),
    rbox(0.09, 0.014, 0.03, 0.005).translate(0, top + 0.01, 0.018), rbox(0.09, 0.014, 0.03, 0.005).translate(0, base + 0.075, 0.018)));
  const red = new THREE.MeshStandardMaterial({ color: 0xd8121c, roughness: 0.3, emissive: 0xd8121c, emissiveIntensity: 0.4 });
  const bulb = solid(u, red, 'bulb', new THREE.SphereGeometry(0.043, 24, 18).scale(1, 1.2, 0.8).translate(0, base + 0.03, 0.03));
  const column = solid(u, red, 'column', new THREE.CylinderGeometry(0.019, 0.019, 1, 16).translate(0, 0.5, 0));
  column.position.set(0, (base + 0.05) * u, 0.03 * u); column.scale.z = 0.7;
  const glass = new THREE.MeshStandardMaterial({ color: 0xdff0ff, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
  const len = top - base - 0.05;
  group.add(bulb, column, solid(u, glass, 'glass', new THREE.CylinderGeometry(0.031, 0.031, len, 20, 1, true).translate(0, base + 0.05 + len / 2, 0.03),
    new THREE.SphereGeometry(0.031, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, top, 0.03), new THREE.SphereGeometry(0.052, 24, 18).scale(1, 1.2, 0.85).translate(0, base + 0.03, 0.03)));
  group.add(still(u, [[rbox(0.006, len, 0.003, 0.0015).translate(-0.017, base + 0.05 + len / 2, 0.058), 0xffffff]], 'shine', { glow: 0.6 }));
  // level: the height the red reaches
  return { group, blue, set(level) { column.scale.y = level - base - 0.05; } };
}

// the wall, the window and the sill: x0..x1, y0..y1 is the glass
export function house(u, x0, x1, y0, y1) {
  const group = new THREE.Group(), w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; group.name = 'house';
  const boards = []; for (let i = 0; i < 9; i++) boards.push(rbox(1.2, 0.128, 0.05, 0.012).translate(0.95, 0.064 + i * 0.13, -0.08));
  group.add(solid(u, mat.wood(u, 0x3c3f46, { along: 'x' }), 'wall', ...boards));
  group.add(solid(u, mat.wood(u, 0xd9d2c4, { along: 'y' }), 'frame', ...[-1, 1].map((s) => rbox(0.05, h + 0.1, 0.06, 0.012).translate(cx + s * (w / 2 + 0.02), cy, -0.035)),
    rbox(w + 0.09, 0.055, 0.06, 0.012).translate(cx, y1 + 0.025, -0.035), rbox(0.026, h, 0.03, 0.006).translate(cx, cy, -0.035), rbox(w, 0.022, 0.026, 0.005).translate(cx, y0 + h * 0.62, -0.036),
    rbox(w + 0.14, 0.045, 0.15, 0.012).translate(cx, y0 - 0.025, 0.0)));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(w * u, h * u), new THREE.MeshStandardMaterial({ color: 0x1b2a40, roughness: 0.12, metalness: 0.2, emissive: 0x3a2a18, emissiveIntensity: 0.5 }));
  pane.position.set(cx * u, cy * u, -0.05 * u); pane.name = 'pane'; group.add(pane);
  group.add(still(u, [[pillow(w + 0.14, 0.035, 0.15, 0.8).translate(cx, y0 - 0.002, 0.0), 0xf2f6fc]], 'snow', { glow: 0.2 }));
  return { group, pane };
}

// a brass tap out of the wall; its mouth is at (x, y, z)
export function tap(u, x, y, z) {
  const curve = new THREE.CatmullRomCurve3([[x, y + 0.07, -0.07], [x, y + 0.075, z - 0.05], [x, y + 0.065, z - 0.005], [x, y + 0.012, z]].map((p) => new THREE.Vector3(...p)));
  return solid(u, mat.metal(0xc69a4a), 'tap', new THREE.TubeGeometry(curve, 30, 0.025, 14), new THREE.TorusGeometry(0.025, 0.008, 8, 20).rotateX(Math.PI / 2).translate(x, y + 0.012, z),
    new THREE.CylinderGeometry(0.05, 0.05, 0.02, 24).rotateX(Math.PI / 2).translate(x, y + 0.07, -0.05), new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10).translate(x, y + 0.11, z - 0.04),
    new THREE.CapsuleGeometry(0.012, 0.07, 4, 10).rotateZ(Math.PI / 2).translate(x, y + 0.135, z - 0.04));
}

export function drop(u) {
  const P = [[0.0005, -0.036], [0.014, -0.032], [0.022, -0.018], [0.019, -0.002], [0.01, 0.018], [0.0005, 0.038]];
  const g = new THREE.LatheGeometry(P.map(([a, b]) => new THREE.Vector2(a * u, b * u)), 24);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x9fd2ff, roughness: 0.08, transparent: true, opacity: 0.85, emissive: 0x3a6a90, emissiveIntensity: 0.7 })); m.name = 'drop'; return m;
}

export function leaf(u) {
  const s = new THREE.Shape(), n = 40, pt = (i) => { const a = i / n * Math.PI * 2, saw = 1 + 0.07 * ((i % 2) - 0.5), c = Math.cos(a);
    return [c * 0.085 * saw + (i === 0 ? 0.012 : 0), Math.sin(a) * 0.047 * saw * (1 - 0.25 * c)]; };
  s.moveTo(...pt(0)); for (let i = 1; i <= n; i++) s.lineTo(...pt(i % n));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelThickness: 0.003, bevelSize: 0.002, bevelSegments: 2 });
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 2.2 * p.getY(i) * p.getY(i));
  g.computeVertexNormals(); g.rotateX(-Math.PI / 2);
  const veins = [[G.tube([[-0.11, 0.012, 0], [-0.03, 0.01, 0], [0.075, 0.009, 0]], 0.0028), 0xb6cf72]];
  for (let i = 0; i < 4; i++) for (const z of [-1, 1]) veins.push([G.tube([[-0.045 + i * 0.028, 0.01, 0], [-0.022 + i * 0.028, 0.011, z * (0.032 - i * 0.003)]], 0.0017), 0xa5c066]);
  return still(u, [[g, 0x3f7d33], ...veins], 'leaf', { glow: 0.25 });
}
