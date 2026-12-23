// Props of ちょっと: the two great wine glasses, the wine in them, the bottle, the stream and the laid table.
import * as THREE from 'three';
import { still, lathe, V3 } from './toy-people-kit.js';
import { mat, solid, rbox, joined } from './scene-kit.js';
import { lerp } from './timeline.js';

// the bowl's inside: [radius, height] above the table
export const BOWL = [[0.004, 0.262], [0.062, 0.268], [0.108, 0.287], [0.143, 0.325], [0.163, 0.385], [0.167, 0.44], [0.158, 0.53], [0.144, 0.62], [0.134, 0.7]];
export const bowlR = (y) => { let i = 1; while (i < BOWL.length - 1 && BOWL[i][1] < y) i++; const [a, b] = [BOWL[i - 1], BOWL[i]]; return lerp(a[0], b[0], Math.min(1, Math.max(0, (y - a[1]) / (b[1] - a[1])))); };
export const FLOOR = BOWL[0][1];

const glassSkin = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: 'varying vec3 n, e; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = -p.xyz; gl_Position = projectionMatrix * p; }',
  fragmentShader: `varying vec3 n, e; void main(){ vec3 N = normalize(n), V = normalize(e); if (dot(N, V) < 0.) N = -N; float rim = pow(1. - dot(N, V), 2.2);
    float a = exp(-pow((N.x + .62) / .07, 2.)) * .75 + exp(-pow((N.x - .5) / .035, 2.)) * .5 + exp(-pow((N.x - .72) / .12, 2.)) * .18; a *= smoothstep(.75, .3, abs(N.y));
    vec3 c = mix(vec3(.72, .8, .9), vec3(1., .9, .74), smoothstep(-.3, .8, N.x)); gl_FragColor = vec4(mix(c, vec3(1.), a), clamp(.05 + rim * .62 + a, 0., .92));
    #include <colorspace_fragment>
  }` });
export function glass(u) {
  const g = new THREE.Group(); g.name = 'glass';
  const skin = glassSkin();
  const shell = solid(u, skin, 'glass-shell', lathe([[0, 0.012], [0.05, 0.012], [0.132, 0.004], [0.134, 0.008], [0.05, 0.022], [0.016, 0.04], [0.011, 0.08], [0.011, 0.22], [0.016, 0.248], ...BOWL.map(([r, y]) => [r + 0.004, y - 0.004])], 1, 56));
  shell.renderOrder = 6; g.add(shell);
  const bright = new THREE.MeshBasicMaterial({ color: 0xfff1da, transparent: true, opacity: 0.85 });
  for (const [r, y, t] of [[0.1365, 0.7, 0.0035], [0.133, 0.006, 0.003]]) { const o = solid(u, bright, 'glass-rim', new THREE.TorusGeometry(r, t, 8, 72).rotateX(Math.PI / 2).translate(0, y, 0)); o.renderOrder = 7; g.add(o); }
  return joined(g);
}

// wine in a bowl, rewritten for a level y (above FLOOR), ripple amplitude amp and phase ph
export function wine(u) {
  const N = 20, M = 48, pos = new Float32Array((N + 8 + 1) * (M + 1) * 3), idx = [];
  for (let i = 0; i < N + 8; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0x8c0a22, emissive: 0x70051c, emissiveIntensity: 0.55, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide }));
  m.name = 'wine'; m.frustumCulled = false; m.renderOrder = 1;
  let last = '';
  m.fill = (y, amp = 0, ph = 0) => {
    m.visible = y > FLOOR + 0.004; const key = `${y.toFixed(4)} ${amp.toFixed(4)} ${ph.toFixed(2)}`; if (!m.visible || key === last) return; last = key;
    const R = bowlR(y) - 0.003; let o = 0;
    for (let i = 0; i <= N + 8; i++) for (let j = 0; j <= M; j++) {
      const a = j / M * Math.PI * 2; let r, h;
      if (i <= N) { h = lerp(FLOOR, y, i / N); r = i === 0 ? 0 : bowlR(h) - 0.003; } else { r = R * (1 - (i - N) / 8); h = y; }
      if (i >= N) h += amp * (r / R) * (Math.cos(a - ph) * 0.75 + 0.25 * Math.sin(3 * a + ph * 2));
      pos.set([Math.cos(a) * r * u, h * u, Math.sin(a) * r * u], o); o += 3;
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.boundingSphere = null; geo.boundingBox = null;
  };
  // a bright line where the surface meets the glass
  const line = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 6, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xe0405a })); line.name = 'wine-line';
  const fill = m.fill;
  m.line = line;
  m.fill = (y, amp, ph) => { fill(y, amp, ph); line.visible = m.visible; const R = bowlR(y) - 0.004; line.scale.set(R * u, R * u * 0.18, R * u); line.position.y = y * u; };
  return m;
}

// a thread of wine along points (plan u), from part a0 to a1 of the way
export function stream(u, material) {
  const N = 26, M = 8, pos = new Float32Array((N + 1) * (M + 1) * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, material); m.name = 'stream'; m.frustumCulled = false; m.userData.flies = true;
  const P = V3(), T = V3(), A = V3(), B = V3(), Z = V3(0, 0, 1);
  m.run = (curve, a0, a1, r, ph) => {
    m.visible = a1 - a0 > 0.02; if (!m.visible) return;
    for (let i = 0; i <= N; i++) {
      const s = lerp(a0, a1, i / N); curve(s, P); curve(Math.min(1, s + 0.02), T); curve(Math.max(0, s - 0.02), A); T.sub(A).normalize(); A.crossVectors(Z, T).normalize(); B.crossVectors(T, A);
      const w = r * (1 + 0.18 * Math.sin(s * 30 - ph)) * Math.min(1, 0.35 + 4 * Math.min(i / N, 1 - i / N));
      for (let j = 0; j <= M; j++) { const c = j / M * Math.PI * 2, x = Math.cos(c) * w, y = Math.sin(c) * w; pos.set([(P.x + A.x * x + B.x * y) * u, (P.y + A.y * x + B.y * y) * u, (P.z + A.z * x + B.z * y) * u], (i * (M + 1) + j) * 3); }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.boundingSphere = null; geo.boundingBox = null;
  };
  return m;
}

export const BL = 0.58;
export function bottle(u) {                        // mouth at the origin, the body hangs down -y
  const g = new THREE.Group(); g.name = 'bottle';
  const dark = mat.lacquer(0x0f2a1a); dark.roughness = 0.2;
  g.add(solid(u, dark, 'bottle-glass', lathe([[0, -0.555], [0.045, -0.575], [0.068, -0.578], [0.076, -0.56], [0.077, -0.3], [0.074, -0.245], [0.05, -0.19], [0.027, -0.15], [0.024, -0.04], [0.029, -0.025], [0.028, -0.004], [0.018, 0], [0, -0.004]], 1, 40)));
  g.add(solid(u, mat.lacquer(0x4a0c14), 'foil', lathe([[0.0265, -0.11], [0.0262, -0.04], [0.031, -0.027], [0.0305, 0], [0.019, 0.003]], 1, 32)));
  g.add(still(u, [[lathe([[0.0778, -0.48], [0.079, -0.475], [0.079, -0.325], [0.0778, -0.32]], 1, 40), 0xe9ddc0], [lathe([[0.0795, -0.458], [0.0795, -0.452]], 1, 40), 0xc79a42], [lathe([[0.0795, -0.348], [0.0795, -0.342]], 1, 40), 0xc79a42]], 'label'));
  return g;
}

export function cloth(u) {                          // top at y = 0, x 0.17..1.5
  const g = new THREE.Group(); g.name = 'table';
  const linen = mat.cloth(u, 0xe6ded2); linen.emissiveIntensity = 0.1;
  g.add(solid(u, linen, 'table-top', rbox(1.34, 0.04, 0.62, 0.016).translate(0.84, -0.02, -0.02)));
  const skirt = new THREE.PlaneGeometry(1.33, 0.17, 100, 8), p = skirt.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), k = (0.085 - y) / 0.17; p.setXYZ(i, x + 0.84, y - 0.105 - 0.008 * k * Math.sin(x * 27), 0.285 + k * (0.022 * Math.sin(x * 27) + 0.009 * Math.sin(x * 61)) + 0.004); }
  skirt.computeVertexNormals(); const s = solid(u, linen.clone(), 'skirt', skirt); s.material = linen; linen.side = THREE.DoubleSide; g.add(s);
  return joined(g);
}
