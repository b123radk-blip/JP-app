// Props for q-cookies-zero: a blue lacquered table, a white china plate with a raised rim and blue-grey well line,
// chocolate chip cookies (whole, or two halves with a broken edge) and crumbs. All in the table's own frame:
// x right, y up the table, z out of the table top.
import * as THREE from 'three';
import { mergeGeometries } from '../../../vendor/three/addons/utils/BufferGeometryUtils.js';
import { rand } from './timeline.js';

export function tableTop(u) {
  const s = new THREE.Shape(), w = 0.54, h = 0.57, r = 0.09;
  s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.quadraticCurveTo(w, -h, w, -h + r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, -h + r); s.quadraticCurveTo(-w, -h, -w + r, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -0.075); g.scale(u, u, u);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x1f57a8, roughness: 0.55 })); m.name = 'table'; return m;
}

export function plate(u, R = 0.36) {
  const group = new THREE.Group(); group.name = 'plate';
  const lathe = (pts, color, rough, name) => {
    const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 72); g.rotateX(Math.PI / 2); g.scale(u, u, u);
    const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.7, clearcoatRoughness: 0.2, emissive: color, emissiveIntensity: 0.16, side: THREE.DoubleSide })); m.name = name; group.add(m); return m;
  };
  // well, sloping wall, broad rim with a rolled lip
  lathe([[0.001, -0.014], [R * 0.64, -0.013], [R * 0.7, -0.008], [R * 0.77, 0.008], [R * 0.95, 0.016], [R * 0.99, 0.02], [R, 0.012], [R * 0.96, 0.0], [R * 0.7, -0.03], [0.001, -0.032]], 0xf4f1ea, 0.22, 'china');
  const line = (r, z, t, color) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r * u, t * u, 8, 96), new THREE.MeshStandardMaterial({ color, roughness: 0.3 })); m.position.z = z * u; m.name = 'line'; group.add(m); };
  line(R * 0.71, -0.006, 0.004, 0x8fa6c8);
  const shine = new THREE.Mesh(new THREE.TorusGeometry(R * 0.97 * u, 0.008 * u, 8, 96), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 }));
  shine.position.z = 0.022 * u; shine.name = 'shine'; group.add(shine);
  const halo = new THREE.Mesh(new THREE.RingGeometry(R * 0.9 * u, R * 1.2 * u, 96, 8), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, r: { value: R * u } },
    vertexShader: 'varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float k, r; varying vec2 p; void main(){ float d = (length(p) - r * 1.02) / (r * .08); gl_FragColor = vec4(1., .97, .88, k * exp(-d * d)); }' }));
  halo.position.z = 0.03 * u; halo.name = 'halo'; group.add(halo);
  return { group, set(k) { shine.material.opacity = 0.75 * k; halo.material.uniforms.k.value = 0.65 * k; } };
}

// a cookie, or one half of it (half = -1 left, 1 right): knobbly outline, browned rim, chips
export function cookie(u, seed, half = 0, R = 0.1) {
  const pts = [], rr = (a) => R * (1 + 0.035 * Math.sin(5 * a + seed) + 0.025 * Math.sin(9 * a + 2 * seed));
  const arc = (a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pts.push(new THREE.Vector2(Math.cos(a) * rr(a), Math.sin(a) * rr(a))); } };
  if (!half) arc(0, Math.PI * 2 * (47 / 48), 47);
  else {
    const A = Math.PI / 2; if (half < 0) arc(A, 3 * A, 24); else arc(-A, A, 24);
    for (let i = 1; i < 8; i++) { const y = (half < 0 ? -1 : 1) * R - (half < 0 ? -1 : 1) * 2 * R * i / 8; pts.push(new THREE.Vector2((i % 2 ? 0.014 : -0.01) * (0.6 + rand(i, seed)), y)); }
  }
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: 0.014, bevelThickness: 0.014, bevelSize: 0.008, bevelOffset: -0.008, bevelSegments: 4, curveSegments: 4 });
  g.translate(0, 0, -0.007);
  const p = g.attributes.position, col = [], base = new THREE.Color(0xd9963f), edge = new THREE.Color(0xa9621f), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i)) / R, broken = half && Math.abs(p.getX(i)) < 0.022;
    c.copy(base).lerp(edge, broken ? 0 : Math.max(0, r - 0.55) * 1.8); if (broken) c.offsetHSL(0, 0, 0.08);
    c.offsetHSL(0, 0, (rand(Math.round(p.getX(i) * 300), Math.round(p.getY(i) * 300)) - 0.5) * 0.07); col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.scale(u, u, u);
  const group = new THREE.Group(), mats = [new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, transparent: true }), new THREE.MeshStandardMaterial({ color: 0x3b1d0e, roughness: 0.4, transparent: true })];
  const body = new THREE.Mesh(g, mats[0]); body.name = 'cookie'; group.add(body);
  const chip = new THREE.SphereGeometry(1, 10, 8), spots = [[-0.053, 0.03], [0.041, 0.053], [0.059, -0.024], [-0.024, -0.056], [-0.065, -0.024], [0.024, -0.006], [-0.018, 0.059], [0.045, -0.061]];
  const geos = [];
  spots.forEach(([x, y], i) => { if (half && x * half < 0.01) return; const s = 0.014 + 0.007 * rand(i, seed);
    geos.push(chip.clone().scale(s, s * (0.7 + 0.5 * rand(i, 3)), s * 0.6).rotateZ(rand(i, seed + 1) * 3).translate(x, y, 0.019).scale(u, u, u)); });
  const chips = new THREE.Mesh(mergeGeometries(geos), mats[1]); chips.name = 'chips'; group.add(chips);
  group.userData.fade = (k) => { group.visible = k > 0.01; for (const m of mats) m.opacity = k; };
  return group;
}

export function crumb(u, i) {
  const g = new THREE.IcosahedronGeometry((0.011 + 0.006 * rand(i, 7)) * u, 1); g.scale(1.2, 0.9, 0.6);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xb8742c, roughness: 0.9 })); m.name = 'crumb'; return m;
}
