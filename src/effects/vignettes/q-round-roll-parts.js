// Props of q-round-roll: a cube that can become a sphere, flat shapes that go from square to circle, the stage.
// Everything is one rounded box: a core of half size (1 - k) inside a skin k thick. k near 0: a box; k = 1: a ball or circle.
import * as THREE from 'three';

export const WHITE = 0xf3ebdb, VERM = 0xe2432a, INK = 0x22386e;
export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: 0.16, ...o });

// half size 1. Six faces, each a grid whose normals run over the face's share of the sphere, so positions and normals are
// exact at every k. The seam in the middle of a grid is the flat part (it has width 0 in the ball).
export function morphSolid(color, stripe) {
  const N = 9, M = 2 * N + 2, side = [], nor = [], idx = [];
  const at = (i) => (i <= N ? [-1, (i / N - 1) * Math.PI / 4] : [1, ((i - N - 1) / N) * Math.PI / 4]);
  const faces = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  for (const [a, b, c, s] of faces) {
    const off = side.length / 3;
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
      const [si, al] = at(i), [sj, be] = at(j), d = [0, 0, 0], g = [0, 0, 0];
      d[a] = Math.tan(al); d[b] = Math.tan(be); d[c] = s; g[a] = si; g[b] = sj; g[c] = s;
      const l = Math.hypot(...d);
      side.push(...g); nor.push(d[0] / l, d[1] / l, d[2] / l);
    }
    for (let j = 0; j < M - 1; j++) for (let i = 0; i < M - 1; i++) {
      const p = off + j * M + i, q = p + 1, r = p + M, w = r + 1;
      if (s > 0) idx.push(p, q, w, p, w, r); else idx.push(p, w, q, p, r, w);
    }
  }
  const geo = new THREE.BufferGeometry(), pos = new Float32Array(side.length);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setIndex(idx);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1.75);
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.18, emissive: color, emissiveIntensity: 0.12 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.stripeColor = { value: new THREE.Color(stripe) };
    sh.vertexShader = 'varying vec3 vLoc;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position;');
    const band = 'float band = 1.0 - smoothstep(0.17 - fwidth(vLoc.z), 0.17 + fwidth(vLoc.z), abs(vLoc.z));\n';
    sh.fragmentShader = 'varying vec3 vLoc;\nuniform vec3 stripeColor;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + band + 'diffuseColor.rgb = mix(diffuseColor.rgb, stripeColor, band);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = mix(totalEmissiveRadiance, stripeColor * 0.14, band);');
  };
  m.customProgramCacheKey = () => 'round-roll-stripe';
  const mesh = new THREE.Mesh(geo, m);
  let last = -1;
  mesh.userData.set = (k) => {
    if (Math.abs(k - last) < 1e-4) return;
    last = k;
    for (let i = 0; i < pos.length; i++) pos[i] = side[i] * (1 - k) + nor[i] * k;
    geo.attributes.position.needsUpdate = true; geo.boundingBox = null;
  };
  mesh.userData.set(0.1);
  return mesh;
}

// a flat thing turned on a "square lathe": profile [[size, z]...] (size 1 = the outline), each loop a rounded square
export function morphFlat(profile, material) {
  const N = 9, loop = [];
  for (let q = 0; q < 4; q++) for (let i = 0; i <= N; i++) {
    const a = (q + i / N) * Math.PI / 2;
    loop.push([q === 0 || q === 3 ? 1 : -1, q < 2 ? 1 : -1, Math.cos(a), Math.sin(a)]);
  }
  const L = loop.length, pos = new Float32Array(profile.length * L * 3), idx = [];
  for (let p = 0; p < profile.length - 1; p++) for (let i = 0; i < L; i++) {
    const a = p * L + i, b = p * L + ((i + 1) % L), c = a + L, d = b + L;
    idx.push(a, b, d, a, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, material);
  let last = -1;
  mesh.userData.set = (k) => {
    if (Math.abs(k - last) < 1e-4) return;
    last = k; let n = 0;
    for (const [s, z] of profile) for (const [sx, sy, cx, cy] of loop) {
      pos[n++] = s * (sx * (1 - k) + cx * k); pos[n++] = s * (sy * (1 - k) + cy * k); pos[n++] = z;
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
  };
  mesh.userData.set(0.1);
  return mesh;
}
// profiles from the back to the front (repeated points keep an edge crisp)
export const ringProfile = (t) => {
  const out = [];
  for (let i = 0; i <= 10; i++) { const a = -(i / 10) * Math.PI * 2; out.push([1 + t * Math.cos(a), t * Math.sin(a)]); }
  return out;
};
export const plateProfile = [[1, -0.06], [1.02, 0.06], [0.98, 0.14], [0.86, 0.14], [0.86, 0.14], [0.68, 0.04], [0.68, 0.04], [0.001, 0.04]];
export const coinProfile = [[1, -0.1], [1, 0.1], [0.95, 0.16], [0.84, 0.16], [0.84, 0.16], [0.78, 0.09], [0.78, 0.09], [0.001, 0.09]];

// a rounded slab of w x h x d with its front face at z = 0
export function slab(w, h, r, d, material) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const b = Math.min(d * 0.3, r * 0.3);
  const geo = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: 10 });
  geo.translate(0, 0, -(d - b));
  return new THREE.Mesh(geo, material);
}
// a soft round shadow lying on the stage
export function shadow(r) {
  const c = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 v; void main(){ gl_FragColor = vec4(0.07, 0.06, 0.14, 0.42 * (1.0 - smoothstep(0.35, 1.0, length(v)))); }' });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * r, 2 * r), c);
  m.rotation.x = -Math.PI / 2;
  return m;
}
