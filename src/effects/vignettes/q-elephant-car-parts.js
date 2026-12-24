// Props for q-elephant-car: a wrinkled elephant (body, head, ears, and bendable tubes for legs, trunk and tusks),
// a tiny round cream car with a front door, its suitcase, the street lamp and the kerb.
import * as THREE from 'three';
import { still, ball, pillow, tube, lathe } from './toy-people-kit.js';
import { rbox } from './scene-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// grey skin with creases, drawn from each vertex's rest place (u = 1)
export function skin(u) {
  const m = new THREE.MeshStandardMaterial({ color: 0x8d8884, roughness: 0.9, emissive: 0x2a2624, transparent: true });
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec3 aRest; varying vec3 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = aRest;');
    s.fragmentShader = `varying vec3 vR;
float hs(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float crease(){ float a = abs(sin(vR.y*170. + ns(vR*17.)*14. + ns(vR*45.)*5.)); float b = abs(sin((vR.x+vR.z*.7)*80. + ns(vR*24.)*18.));
return smoothstep(0.,.35,a)*.82 + smoothstep(0.,.3,b)*.18; }
` + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat cr = crease(); diffuseColor.rgb *= (0.72 + 0.28*cr) * (0.85 + 0.3*ns(vR*9.));')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float h = (crease() + ns(vR*70.)*.8) * ${(0.0035 * u).toFixed(6)};
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
  float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); normal = normalize(abs(det) * normal - g); }`);
  };
  return m;
}

const rest = (geo, u) => { const p = geo.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < a.length; i++) a[i] = p.array[i] / u; geo.setAttribute('aRest', new THREE.BufferAttribute(a, 3)); return geo; };

// a sphere pushed into shape
export function blob(u, mat, rx, ry, rz, warp, seg = 56) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), p = g.attributes.position, v = V(0, 0, 0);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone(); v.set(v.x * rx, v.y * ry, v.z * rz); warp?.(v, n); p.setXYZ(i, v.x * u, v.y * u, v.z * u); }
  g.computeVertexNormals();
  return new THREE.Mesh(rest(g, u), mat);
}

// a tube bent anew each frame through points (u = 1), with its own radius along the way
export function bend(u, mat, ns, nr, radius, restOff = 0) {
  const g = new THREE.BufferGeometry(), n = (ns + 1) * (nr + 1), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), rs = new Float32Array(n * 3), idx = [];
  for (let i = 0; i < ns; i++) for (let j = 0; j < nr; j++) { const a = i * (nr + 1) + j, b = a + nr + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  for (let i = 0; i <= ns; i++) for (let j = 0; j <= nr; j++) { const k = (i * (nr + 1) + j) * 3, an = (j / nr) * Math.PI * 2, r = radius(i / ns); rs[k] = Math.cos(an) * r + restOff; rs[k + 1] = (i / ns) * 0.55; rs[k + 2] = Math.sin(an) * r; }
  g.setIndex(idx);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('aRest', new THREE.BufferAttribute(rs, 3));
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false;
  const curve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 1, 0)], false, 'centripetal'), c = V(0, 0, 0), t = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), ref = V(0, 0, 1);
  return { mesh, set(points) {
    curve.points = points;
    a.set(0, 0, 1);
    for (let i = 0; i <= ns; i++) {
      const s = i / ns; curve.getPoint(s, c); curve.getTangent(Math.min(0.999, Math.max(0.001, s)), t);
      a.copy(ref).addScaledVector(t, -ref.dot(t)); if (a.lengthSq() < 0.01) a.set(1, 0, 0).addScaledVector(t, -t.x); a.normalize(); b.crossVectors(t, a);
      const r = radius(s);
      for (let j = 0; j <= nr; j++) {
        const k = (i * (nr + 1) + j) * 3, an = (j / nr) * Math.PI * 2, cs = Math.cos(an), sn = Math.sin(an);
        const nx = a.x * cs + b.x * sn, ny = a.y * cs + b.y * sn, nz = a.z * cs + b.z * sn;
        nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz;
        pos[k] = (c.x + nx * r) * u; pos[k + 1] = (c.y + ny * r) * u; pos[k + 2] = (c.z + nz * r) * u;
      }
    }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
  } };
}

// a flat fan of an ear, hinged at its front edge (x = 0), spreading toward +x
export function ear(u, mat) {
  const sh = new THREE.Shape(); sh.moveTo(0, 0.09);
  sh.bezierCurveTo(0.06, 0.17, 0.2, 0.15, 0.21, 0.03); sh.bezierCurveTo(0.22, -0.07, 0.16, -0.09, 0.14, -0.17);
  sh.bezierCurveTo(0.11, -0.24, 0.05, -0.19, 0.04, -0.12); sh.bezierCurveTo(0.02, -0.08, 0, -0.07, 0, -0.04); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 24 });
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + 0.9 * (p.getX(i) - 0.1) ** 2);
  g.scale(u, u, u); g.computeVertexNormals();
  return new THREE.Mesh(rest(g, u), mat);
}

const CREAM = 0xf2e3bb, TRIM = 0xc9ced6;
const rb = (w, h, d, x, y, z, r) => rbox(w, h, d, r, 3).translate(x, y, z);
// the car: nose and door toward +x; body (pitches on its springs) and two wheel pairs
export function car(u) {
  const g = new THREE.Group(); g.name = 'car';
  const body = new THREE.Group(); body.name = 'car-body'; g.add(body);
  const paint = [
    [pillow(0.34, 0.13, 0.2, 0.55).translate(0, 0.098, 0), CREAM],
    [pillow(0.28, 0.17, 0.18, 0.72).translate(-0.005, 0.152, 0), CREAM],
    [ball(0.024, -0.14, 0.092, 0.082, 0.7, 1, 0.6), 0xd9483a],
    [tube([[-0.165, 0.1, 0.06], [-0.11, 0.1, 0.101], [0.0, 0.1, 0.108], [0.11, 0.1, 0.1], [0.16, 0.1, 0.06]], 0.005, 40), TRIM],
    [rb(0.02, 0.022, 0.17, -0.175, 0.055, 0, 0.009), TRIM], [rb(0.02, 0.022, 0.17, 0.168, 0.05, 0, 0.009), TRIM],
  ];
  for (const x of [-0.065, 0.06]) paint.push([tube([[x, 0.232, -0.065], [x, 0.25, -0.05], [x, 0.25, 0.05], [x, 0.232, 0.065]], 0.0045, 20), TRIM]);
  for (const z of [-0.045, 0, 0.045]) paint.push([tube([[-0.075, 0.25, z], [0.07, 0.25, z]], 0.004, 6), TRIM]);
  paint.push([lathe([[0.008, 0], [0.01, 0.022], [0.027, 0.045]], 1, 20).rotateZ(Math.PI / 2).translate(-0.158, 0.085, 0.108), 0xe0ac40], [ball(0.018, -0.14, 0.085, 0.108), 0x23181a]);
  body.add(still(u, paint, 'car-paint', { glow: 0.25, roughness: 0.3 }));
  // windows and the dark door opening
  const dark = [];
  for (const s of [-1, 1]) dark.push([pillow(0.11, 0.075, 0.012, 0.45).translate(-0.045, 0.168, s * 0.087), 0x263650], [tube([[-0.02, 0.2, s * 0.094], [-0.07, 0.17, s * 0.095]], 0.004, 6), 0x9fbfe0]);
  dark.push([pillow(0.095, 0.142, 0.016, 0.45).translate(0.062, 0.12, 0.095), 0x140e12], [ball(0.036, -0.135, 0.165, 0, 0.45, 0.9, 1.3), 0x1a1418]);
  body.add(still(u, dark, 'car-windows', { glow: 0.15, roughness: 0.2 }));
  const door = new THREE.Group(); door.name = 'door'; door.position.set(0.012 * u, 0.12 * u, 0.102 * u); body.add(door);
  door.add(still(u, [[pillow(0.098, 0.145, 0.022, 0.45).translate(0.049, 0, 0), CREAM], [pillow(0.068, 0.05, 0.008, 0.45).translate(0.049, 0.035, 0.012), 0x35486a], [pillow(0.07, 0.1, 0.006, 0.45).translate(0.049, -0.005, -0.011), 0x8a3f3a], [rb(0.025, 0.009, 0.01, 0.075, -0.012, 0.015, 0.004), TRIM]], 'car-door', { glow: 0.3, roughness: 0.3 }));
  const wheels = [], tyre = (x = 0, y = 0, z = 0) => [[new THREE.TorusGeometry(0.033, 0.014, 12, 28).translate(x, y, z), 0x1c1a1e], [new THREE.CylinderGeometry(0.027, 0.027, 0.018, 24).rotateX(Math.PI / 2).translate(x, y, z), 0x8d929c]];
  g.add(still(u, [-0.11, 0.11].flatMap((x) => tyre(x, 0.046, -0.092)), 'far-wheels', { glow: 0.1 }));
  for (const x of [-0.11, 0.11]) {
    const w = new THREE.Group(); w.name = 'wheel'; w.position.set(x * u, 0.046 * u, 0.092 * u); g.add(w);
    w.add(still(u, tyre(), 'wheel-tyre', { glow: 0.1 }));
    wheels.push(w);
  }
  const caps = wheels.map((w) => {
    const c = still(u, [[ball(0.024, 0, 0, 0, 1, 1, 0.35), 0xe8ecf2], [new THREE.TorusGeometry(0.019, 0.003, 8, 24).translate(0, 0, 0.005), 0x9aa0aa], [ball(0.007, 0, 0, 0.01), 0x70757f]], 'hubcap', { glow: 0.3, roughness: 0.25 });
    c.position.set(w.position.x, w.position.y, w.position.z + 0.016 * u); g.add(c); return c;
  });
  return { g, body, door, wheels, caps };
}

export function suitcase(u) {
  const g = new THREE.Group(); g.name = 'suitcase';
  const list = [[rb(0.14, 0.092, 0.06, 0, 0, 0, 0.016), 0x8a3f24], [tube([[-0.028, 0.045, 0], [-0.02, 0.07, 0], [0.02, 0.07, 0], [0.028, 0.045, 0]], 0.007, 16), 0x3a2016]];
  for (const x of [-0.042, 0.042]) list.push([rb(0.016, 0.096, 0.064, x, 0, 0, 0.004), 0xd0a24e]);
  g.add(still(u, list, 'case', { glow: 0.35, roughness: 0.6 })); return g;
}

export function street(u) {
  const list = [];
  for (let i = 0; i < 9; i++) {
    const x = 0.17 + i * 0.146 + 0.073;
    list.push([rb(0.143, 0.05, 0.42, x, -0.025, -0.03, 0.008), i % 2 ? 0x8f8894 : 0x99929d]);
    list.push([rb(0.143, 0.06, 0.06, x, -0.035, 0.205, 0.016), 0xc3bcc0]);
  }
  list.push([rb(1.31, 0.04, 0.12, 0.825, -0.09, 0.28, 0.01), 0x3b3844]);
  const p = still(u, list, 'pavement', { glow: 0.12, roughness: 0.9 });
  const iron = 0x23303a, lamp = still(u, [
    [lathe([[0.04, 0], [0.038, 0.02], [0.02, 0.04], [0.016, 0.12], [0.011, 0.14], [0.01, 0.98], [0.015, 0.99], [0.008, 1.0]], 1, 20), iron],
    [tube([[0, 0.96, 0], [0.02, 1.06, 0], [0.09, 1.075, 0], [0.13, 1.04, 0]], 0.008, 20), iron],
    [lathe([[0.001, 0.05], [0.025, 0.045], [0.06, 0.005], [0.062, -0.004]], 1, 28).translate(0.13, 0.98, 0), iron],
  ], 'lamp', { glow: 0.15, roughness: 0.5 });
  const bulb = still(u, [[ball(0.032, 0.13, 0.975, 0, 1, 0.9, 1), 0xffe3a0]], 'bulb', { glow: 1.4 });
  return { pavement: p, lamp, bulb };
}
