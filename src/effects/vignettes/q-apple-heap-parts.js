// Props for 沢山 (w1415870): the apples, the old tree, the meadow, the baskets and the farmer's hat and checks.
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { mat, solid } from './scene-kit.js';
import { rand } from './timeline.js';
import { still, pillow } from './toy-people-kit.js';

export const R = 0.046;                                   // an apple's radius (u)
export const groundY = z => -0.15 * z;                    // the meadow leans toward the viewer

function appleGeo(u) {
  const prof = [[0.001, -0.72], [0.3, -0.93], [0.66, -0.83], [0.96, -0.3], [1.02, 0.22], [0.86, 0.7], [0.54, 0.9], [0.2, 0.8], [0.001, 0.62]];
  const body = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0] * R * u, p[1] * R * u)), 14);
  const stem = new THREE.CylinderGeometry(0.07 * R * u, 0.09 * R * u, 0.55 * R * u, 5, 1, true).rotateZ(-0.3).translate(0.08 * R * u, 0.9 * R * u, 0);
  const parts = [body, stem].map(g => g.toNonIndexed()), pos = [], nor = [], col = [];
  parts.forEach((g, k) => {
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i));
      const top = Math.max(0, p.getY(i) / (R * u));
      if (k) col.push(0.25, 0.35, 0.2); else col.push(1, 1 + 0.9 * Math.pow(top, 3), 1);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return geo;
}

// N shiny red apples in one draw call; set(i, x, y, z, scale, tiltZ, yaw) in u
export function apples(u, N) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.05 });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>',
    `#include <emissivemap_fragment>
     float shine = pow(max(dot(normal, normalize(vec3(-0.35, 0.55, 0.75))), 0.0), 38.0);
     totalEmissiveRadiance += diffuseColor.rgb * 0.22 + vec3(0.65, 0.55, 0.5) * shine;`); };
  const mesh = new THREE.InstancedMesh(appleGeo(u), m, N); mesh.name = 'apples'; mesh.frustumCulled = false;
  const c = new THREE.Color(), o = new THREE.Object3D(), tones = [0xc8141c, 0xd9251d, 0xb30f22, 0xe0381f, 0xc11a2b];
  for (let i = 0; i < N; i++) mesh.setColorAt(i, c.set(tones[Math.floor(rand(i, 31) * tones.length)]));
  mesh.set = (i, x, y, z, s, rz = 0, ry = 0) => { o.position.set(x * u, y * u, z * u); o.rotation.set(0.12, ry, rz); o.scale.setScalar(Math.max(s, 0.0001)); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); };
  mesh.commit = () => { mesh.instanceMatrix.needsUpdate = true; };
  mesh.userData.flies = true;
  return mesh;
}

// a limb of the old tree: a bent, tapering, knobbly tube
function branch(pts, r0, r1, seed) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const g = new THREE.TubeGeometry(curve, 28, 1, 12), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= 28; i++) {
    curve.getPointAt(i / 28, c);
    for (let j = 0; j <= 12; j++) {
      const k = i * 13 + j, a = j / 12 * Math.PI * 2;
      const r = (r0 + (r1 - r0) * i / 28) * (1 + 0.16 * Math.sin(a * 3 + i * 0.55 + seed) + 0.12 * Math.sin(i * 1.3 + seed * 2));
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c); p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeVertexNormals(); return g;
}

export const CROWN = [[0.55, 0.98, -0.3, 0.2], [0.82, 1.12, -0.32, 0.23], [1.12, 1.08, -0.3, 0.22], [1.32, 0.9, -0.28, 0.18], [0.95, 0.93, -0.36, 0.22], [0.42, 0.86, -0.3, 0.13]];
export function tree(u) {
  const g = new THREE.Group(); g.name = 'tree';
  const bark = mat.wood(u, 0x66452f, { along: 'y' });
  g.add(solid(u, bark, 'trunk',
    branch([[1.2, -0.02, -0.24], [1.16, 0.22, -0.26], [1.23, 0.45, -0.28], [1.14, 0.66, -0.3], [1.1, 0.82, -0.31]], 0.105, 0.055, 1),
    branch([[1.19, 0.5, -0.28], [0.98, 0.72, -0.3], [0.76, 0.82, -0.31], [0.56, 0.96, -0.3]], 0.055, 0.018, 2),
    branch([[1.15, 0.7, -0.3], [1.32, 0.82, -0.29], [1.38, 0.96, -0.28]], 0.045, 0.015, 3),
    branch([[1.1, 0.8, -0.31], [0.95, 0.96, -0.33], [0.85, 1.1, -0.33]], 0.045, 0.014, 4),
    branch([[0.78, 0.82, -0.31], [0.58, 0.82, -0.3], [0.43, 0.86, -0.3]], 0.022, 0.01, 5),
    branch([[1.18, 0.1, -0.25], [1.05, 0.015, -0.18], [0.98, -0.02, -0.14]], 0.04, 0.012, 6),
    branch([[1.21, 0.1, -0.25], [1.34, 0.01, -0.2], [1.42, -0.02, -0.18]], 0.04, 0.012, 7)));
  // the crown: clusters of rounded leaves in autumn greens and golds
  const shape = new THREE.Shape(); shape.moveTo(0, -1); shape.quadraticCurveTo(0.85, -0.3, 0, 1); shape.quadraticCurveTo(-0.85, -0.3, 0, -1);
  const N = 1100, leaf = new THREE.InstancedMesh(new THREE.ShapeGeometry(shape, 4).scale(0.042 * u, 0.042 * u, 1), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), N);
  leaf.name = 'leaves'; const o = new THREE.Object3D(), c = new THREE.Color(), tones = [0x5d7a2a, 0x7d9431, 0xa79a2c, 0x46642a, 0xc98a22, 0x6c8a2c];
  for (let i = 0; i < N; i++) {
    const [x, y, z, r] = CROWN[i % CROWN.length], a = rand(i, 1) * 6.283, h = rand(i, 2) * 2 - 1, q = Math.sqrt(1 - h * h), d = r * (0.45 + 0.6 * Math.sqrt(rand(i, 3)));
    o.position.set((x + Math.cos(a) * q * d * 1.15) * u, (y + h * d * 0.8) * u, (z + Math.sin(a) * q * d * 0.6) * u);
    o.rotation.set((rand(i, 4) - 0.5) * 1.6, (rand(i, 5) - 0.5) * 1.6, rand(i, 6) * 6.283); o.updateMatrix(); leaf.setMatrixAt(i, o.matrix);
    leaf.setColorAt(i, c.set(tones[Math.floor(rand(i, 7) * tones.length)]));
  }
  g.add(leaf); g.leaf = leaf;
  return g;
}

export function meadow(u) {
  const g = new THREE.Group(); g.name = 'meadow';
  const disc = new THREE.RingGeometry(0.001, 1, 56, 14), p = disc.attributes.position, col = [];
  const c = new THREE.Color(), a = new THREE.Color(0x8d9432), b = new THREE.Color(0xc39a35);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = -p.getY(i), r = Math.hypot(x, z), px = 0.82 + x * 0.68, pz = z * 0.42;
    c.lerpColors(a, b, 0.5 + 0.5 * Math.sin(px * 17 + pz * 9) * Math.sin(pz * 23)); col.push(c.r, c.g, c.b, r > 0.93 ? 0 : 1);
    p.setXYZ(i, px * u, (groundY(pz) - 0.004) * u, pz * u);
  }
  disc.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); disc.computeVertexNormals();
  const ground = new THREE.Mesh(disc, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, roughness: 1, side: THREE.DoubleSide })); ground.name = 'ground'; g.add(ground);
  const blade = new THREE.ConeGeometry(0.006 * u, 0.055 * u, 3, 1, true).translate(0, 0.026 * u, 0);
  const tufts = new THREE.InstancedMesh(blade, new THREE.MeshStandardMaterial({ roughness: 1 }), 420); tufts.name = 'grass';
  const o = new THREE.Object3D(), tones = [0x9aa23a, 0x747f2c, 0xd3ab45];
  for (let i = 0; i < 420; i++) {
    const t = Math.floor(i / 3), an = rand(t, 11) * 6.283, r = Math.sqrt(rand(t, 12)) * 0.93, x = 0.82 + Math.cos(an) * r * 0.68 + (rand(i, 13) - 0.5) * 0.025, z = Math.sin(an) * r * 0.42;
    o.position.set(x * u, groundY(z) * u, z * u); o.rotation.set(0, 0, (rand(i, 14) - 0.5) * 0.9); o.scale.setScalar(0.5 + rand(i, 15) * 0.8); o.updateMatrix();
    tufts.setMatrixAt(i, o.matrix); tufts.setColorAt(i, c.set(tones[i % 3]));
  }
  g.add(tufts);
  // far hills behind the tree
  const hill = (x, y, w, h, color, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(u, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color, roughness: 1 })); m.name = 'hill'; m.scale.set(w, h, 0.05); m.position.set(x * u, y * u, z * u); g.add(m); };
  hill(0.75, -0.01, 0.4, 0.17, 0x9b8a3c, -0.46); hill(1.15, -0.01, 0.42, 0.25, 0x7f7036, -0.5);
  return g;
}

// a woven basket, its foot at the origin; r = mouth radius
export function basket(u, r = 0.1) {
  const g = new THREE.Group(); g.name = 'basket';
  const wick = new THREE.MeshStandardMaterial({ color: 0xc08a45, roughness: 0.75, side: THREE.DoubleSide });
  const rings = [0, 1, 2, 3, 4].map(i => new THREE.TorusGeometry(r * (0.74 + i * 0.062), 0.009, 5, 28).rotateX(Math.PI / 2).translate(0, 0.012 + i * 0.02, 0));
  const stakes = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.283; return G.tube([[Math.cos(a) * r * 0.73, 0.006, Math.sin(a) * r * 0.73], [Math.cos(a) * r * 1.04, 0.105, Math.sin(a) * r * 1.04]], 0.007); });
  g.add(solid(u, wick, 'weave', G.lathe([[0.001, 0.006], [r * 0.7, 0.006], [r, 0.1]], 0, 0, 0), ...rings, ...stakes));
  const rim = new THREE.MeshStandardMaterial({ color: 0x8e5c2a, roughness: 0.7 });
  g.add(solid(u, rim, 'rim', new THREE.TorusGeometry(r * 1.04, 0.015, 8, 36).rotateX(Math.PI / 2).translate(0, 0.108, 0)));
  return g;
}

// straw hat, its brim at the origin
export function strawHat(u, R0) {
  const r = R0, s = still(u, [
    [G.lathe([[r * 1.62, -0.012], [r * 1.66, 0.004], [r * 1.02, 0.02], [r * 0.95, r * 0.62], [r * 0.72, r * 0.8], [0.001, r * 0.84]], 0, 0, 0), 0xe8c06a],
    [new THREE.CylinderGeometry(r * 1.0, r * 1.02, 0.032, 40, 1, true).translate(0, 0.045, 0), 0x6e3b24],
    ...[1.2, 1.4, 1.62].map(k => [new THREE.TorusGeometry(r * k, 0.004, 6, 48).rotateX(Math.PI / 2).translate(0, 0.02 - 0.03 * (k - 1), 0), 0xc99a45]),
  ], 'straw-hat', { glow: 0.3 });
  return s;
}

// a check pattern on whatever in the figure wears the shirt colour
export function checked(u, root, shirt) {
  root.traverse(m => {
    if (!m.isMesh || !/torso|limbs/.test(m.name)) return;
    const base = m.material, old = base.onBeforeCompile, n = base.clone(), want = new THREE.Color(shirt);
    n.onBeforeCompile = (s, r) => {
      old.call(n, s, r); s.uniforms.uShirt = { value: want };
      s.vertexShader = 'varying vec3 vCk;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vCk = position;');
      s.fragmentShader = 'varying vec3 vCk; uniform vec3 uShirt;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (distance(diffuseColor.rgb, uShirt) < 0.06) { vec3 q = vCk / ${(0.052 * u).toFixed(6)};
          float a = step(0.62, fract(q.x)), b = step(0.62, fract(q.y));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.07, 0.16), (a + b) * 0.42);
          diffuseColor.rgb += vec3(0.22) * step(0.46, fract(q.x + 0.3)) * step(fract(q.x + 0.3), 0.52); }`);
    };
    n.customProgramCacheKey = () => 'checked-' + base.customProgramCacheKey();
    m.material = n;
  });
}
