// Props for カレー: dark table, oval plate, rice, pickles, spoon, enamel pot, steel ladle, and the curry itself (shader).
import * as THREE from 'three';
import { G } from '../pieces/shape-kit.js';
import { still, tube, pillow, lathe } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';
import { rand } from './timeline.js';

export const CURRY = 0xb4630c;
export const POUR = [0.19, 0.01];                                   // where the sauce lands, plate coordinates
const RICE_GLSL = `float riceH(vec2 p){ vec2 q=(p-vec2(-.2,-.005))/vec2(.225,.235); float s=max(0.,1.-dot(q,q)); return .014+.135*pow(s,.6); }`;
export const riceH = (x, z) => 0.014 + 0.135 * Math.max(0, 1 - ((x + 0.2) / 0.225) ** 2 - ((z + 0.005) / 0.235) ** 2) ** 0.6;

export function setting(u) {
  const g = new THREE.Group(); g.name = 'setting';
  g.add(solid(u, mat.wood(u, 0x52301c, { along: 'x' }), 'table', rbox(1.24, 0.07, 0.8, 0.025).translate(0, -0.038, 0)));
  const white = new THREE.MeshPhysicalMaterial({ color: 0xe9ecef, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.15, side: THREE.DoubleSide });
  const prof = [[0, 0.015], [0.34, 0.016], [0.395, 0.03], [0.435, 0.066], [0.455, 0.08], [0.472, 0.079], [0.478, 0.07], [0.455, 0.052], [0.41, 0.012], [0.35, 0], [0, 0]];
  const plate = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r * u, y * u)), 80), white);
  plate.scale.z = 0.69; plate.name = 'plate'; g.add(plate);
  const line = new THREE.Mesh(new THREE.TorusGeometry(0.447 * u, 0.0045 * u, 6, 90).rotateX(Math.PI / 2).translate(0, 0.078 * u, 0), new THREE.MeshStandardMaterial({ color: 0x2c4a7c, roughness: 0.3 }));
  line.scale.z = 0.69; line.name = 'rim-line'; g.add(line);
  g.add(rice(u)); g.add(pickles(u)); g.add(spoon(u));
  return g;
}

function rice(u) {
  const g = new THREE.Group(); g.name = 'rice';
  const m = new THREE.MeshStandardMaterial({ color: 0xf6f2e4, roughness: 0.55, emissive: 0x3a3830 });
  const geo = new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = -0.2 + p.getX(i) * 0.224, z = -0.005 + p.getZ(i) * 0.234;
    p.setXYZ(i, x * u, (riceH(x, z) - 0.006) * u, z * u);
  }
  geo.computeVertexNormals();
  const base = new THREE.Mesh(geo, m); base.name = 'rice-mound'; g.add(base);
  const N = 850, grains = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 7, 5), m, N), d = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt((i + 0.5) / N) * 0.99, a = i * 2.39996, x = -0.2 + Math.cos(a) * r * 0.225, z = -0.005 + Math.sin(a) * r * 0.235;
    d.position.set(x * u, (riceH(x, z) - 0.002 + rand(i, 1) * 0.005) * u, z * u);
    d.rotation.set((rand(i, 2) - 0.5) * 0.9, rand(i, 3) * 7, (rand(i, 4) - 0.5) * 0.9);
    d.scale.set(0.017 * u, 0.0085 * u, 0.009 * u); d.updateMatrix(); grains.setMatrixAt(i, d.matrix);
  }
  grains.name = 'rice-grains'; g.add(grains);
  return g;
}

function pickles(u) {
  const list = [];
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4, r = Math.sqrt(i / 34) * 0.058, x = -0.355 + Math.cos(a) * r, z = 0.085 + Math.sin(a) * r * 0.8;
    const y = Math.max(riceH(x, z), 0.03) + 0.008 + (1 - r / 0.06) * 0.028;
    list.push([new THREE.SphereGeometry(1, 9, 7).scale(0.018, 0.011, 0.014).rotateY(i * 1.7).rotateZ((rand(i, 5) - 0.5)).translate(x, y, z), [0xb3161f, 0xd3262b, 0x93101c][i % 3]]);
  }
  return still(u, list, 'pickles', { glow: 0.12 });
}

function spoon(u) {
  const steel = new THREE.MeshStandardMaterial({ color: 0xd7dade, roughness: 0.25, metalness: 0.5 });
  const bowl = new THREE.SphereGeometry(1, 28, 14).scale(0.038, 0.011, 0.062).translate(0.545, 0.014, 0.13);
  const neck = tube([[0.545, 0.014, 0.08], [0.55, 0.026, 0.02], [0.556, 0.016, -0.09], [0.56, 0.012, -0.2]], 0.01);
  const end = new THREE.SphereGeometry(1, 16, 10).scale(0.018, 0.007, 0.05).translate(0.56, 0.012, -0.19);
  return solid(u, steel, 'spoon', bowl, neck, end);
}

export function pot(u) {
  const g = new THREE.Group(); g.name = 'pot';
  const enamel = new THREE.MeshPhysicalMaterial({ color: 0x1f5c66, roughness: 0.22, clearcoat: 1, side: THREE.DoubleSide });
  g.add(solid(u, enamel, 'pot-body',
    lathe([[0, 0], [0.13, 0], [0.162, 0.025], [0.17, 0.08], [0.17, 0.22], [0.158, 0.22], [0.155, 0.08], [0.0, 0.05]]),
    G.torus(0.04, 0.012, Math.PI, -0.175, 0.16, 0, Math.PI / 2), G.torus(0.04, 0.012, Math.PI, 0.175, 0.16, 0, -Math.PI / 2)));
  g.add(still(u, [[G.torus(0.165, 0.01, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2).translate(0, 0.22, 0), 0xf1ece0]], 'pot-rim'));
  g.add(still(u, [[new THREE.CircleGeometry(0.158, 40).rotateX(-Math.PI / 2).translate(0, 0.17, 0), CURRY],
    [pillow(0.06, 0.035, 0.05, 0.7).translate(-0.05, 0.175, 0.05), 0xe4671a], [pillow(0.065, 0.035, 0.055, 0.7).translate(0.06, 0.175, -0.02), 0xe8b23a]], 'pot-curry', { glow: 0.1 }));
  return g;
}

export function sauceMaterial(extra = {}) {
  return new THREE.MeshPhysicalMaterial({ color: CURRY, emissive: 0x3a1a00, roughness: 0.24, clearcoat: 0.8, clearcoatRoughness: 0.12, side: THREE.DoubleSide, ...extra });
}

export function ladle(u) {
  const g = new THREE.Group(); g.name = 'ladle';
  const steel = new THREE.MeshStandardMaterial({ color: 0xcfd4da, roughness: 0.22, metalness: 0.55, side: THREE.DoubleSide });
  const bowl = new THREE.SphereGeometry(0.095, 36, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.85, 1);
  g.add(solid(u, steel, 'ladle-steel', bowl, G.torus(0.095, 0.007, Math.PI * 2, 0, 0, 0, 0).rotateX(Math.PI / 2),
    tube([[0.09, -0.005, 0], [0.125, 0.05, -0.005], [0.18, 0.17, -0.02], [0.24, 0.3, -0.035]], 0.014),
    tube([[0.24, 0.3, -0.035], [0.262, 0.335, -0.04], [0.29, 0.325, -0.045], [0.295, 0.29, -0.046]], 0.014)));
  const inside = new THREE.Group(); inside.name = 'ladle-fill';
  inside.add(solid(u, sauceMaterial(), 'ladle-curry', new THREE.SphereGeometry(0.089, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.28, 1)));
  inside.add(still(u, [[pillow(0.045, 0.035, 0.04, 0.7).translate(-0.025, 0.025, 0.02), 0xe4671a], [pillow(0.045, 0.035, 0.04, 0.7).translate(0.035, 0.022, -0.02), 0xe8b23a]], 'ladle-chunks', { glow: 0.12 }));
  g.add(inside); g.userData.fill = inside;
  return g;
}

// The curry on the plate: a flat grid lifted in the vertex shader into a thick pool with a rounded edge.
export function pool(u) {
  const U = { uR: { value: 0 }, uHeap: { value: 0 }, uPour: { value: 0 }, uPh: { value: 0 }, uS: { value: u } };
  const geo = new THREE.PlaneGeometry(0.56, 0.62, 128, 128).rotateX(-Math.PI / 2).translate(0.17, 0, 0);
  const m = sauceMaterial();
  const fn = `uniform float uR,uHeap,uPour,uPh,uS; varying float vM; varying vec2 vP;
  ${RICE_GLSL}
  float hgt(vec2 p, out float inside){
    vec2 q=p-vec2(${POUR[0]},${POUR[1]}); float a=atan(q.y,q.x);
    float d=length(q)*(1.+.09*sin(a*5.+1.3)+.055*sin(a*9.+.4));
    float wall=(1.-length(p/vec2(.432,.296)))*.3;
    float left=p.x-(-.062+.024*sin(p.y*27.)+.012*sin(p.y*61.));
    inside=min(uR-d,min(wall,left));
    float e=clamp(inside/.052,0.,1.);
    float th=max(.046,riceH(p)-.004);
    th+=uHeap*exp(-d*d/.0035)+.0045*sin(d*95.-uPh)*uPour*exp(-d*7.);
    th+=.004*sin(p.x*31.+p.y*17.)*sin(p.y*39.-p.x*11.);
    return .017+th*sqrt(e*(2.-e));
  }`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = fn + '\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', `float k0,k1,k2; vec2 P=position.xz; float h0=hgt(P,k0);
        vec3 objectNormal=normalize(vec3(h0-hgt(P+vec2(.005,0.),k1), .005, h0-hgt(P+vec2(0.,.005),k2)));`)
      .replace('#include <begin_vertex>', 'vM=k0; vP=P; vec3 transformed=vec3(P.x,h0,P.y)*uS;');
    s.fragmentShader = 'varying float vM; varying vec2 vP;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if(vM<=0.0005) discard;
      float sw=sin(vP.x*44.+3.*sin(vP.y*29.))*sin(vP.y*37.+2.*sin(vP.x*23.));
      diffuseColor.rgb*=.93+.17*sw; diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,.03,vM));`);
  };
  m.customProgramCacheKey = () => 'curry-pool';
  geo.scale(1, 1, 1);
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'curry-pool'; mesh.frustumCulled = false;
  return { mesh, U };
}

// The falling thread of sauce from A to B (group positions).
export function stream(u) {
  const U = { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uHead: { value: 0 }, uTail: { value: 0 }, uW: { value: 0 }, uPh: { value: 0 } };
  const geo = new THREE.CylinderGeometry(1, 1, 1, 14, 40, true).translate(0, 0.5, 0), m = sauceMaterial();
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = 'uniform vec3 uA,uB; uniform float uHead,uTail,uW,uPh;\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(position.x,0.,position.z));')
      .replace('#include <begin_vertex>', `float t=mix(uTail,uHead,position.y);
        vec3 c=mix(uA,uB,t); c.y=mix(uA.y,uB.y,.3*t+.7*t*t); c.x+=sin(t*9.-uPh)*uW*.18*t;
        float r=uW*(1.15-.5*t)*(1.+.14*sin(t*26.-uPh*2.))*sqrt(clamp(min(position.y,1.-position.y)*14.,0.,1.));
        vec3 transformed=c+vec3(position.x*r,0.,position.z*r);`);
  };
  m.customProgramCacheKey = () => 'curry-stream';
  const mesh = new THREE.Mesh(geo, m); mesh.name = 'curry-stream'; mesh.frustumCulled = false; mesh.userData.flies = true;
  return { mesh, U };
}

// Chunks: carrot, potato, meat (one instanced mesh each).
export function chunks(u) {
  const kinds = [[pillow(0.074, 0.046, 0.06, 0.6), 0xe25a12, 0.3], [pillow(0.082, 0.056, 0.068, 0.75), 0xe9ae2c, 0.25], [pillow(0.076, 0.052, 0.064, 0.5), 0x6a2e12, 0.35]];
  return kinds.map(([geo, color, rough], k) => {
    const m = new THREE.MeshPhysicalMaterial({ color, emissive: new THREE.Color(color).multiplyScalar(0.12), roughness: rough, clearcoat: 0.6 });
    const mesh = new THREE.InstancedMesh(geo.scale(u, u, u), m, 4); mesh.name = `chunks-${k}`; mesh.frustumCulled = false; mesh.userData.flies = true;
    return mesh;
  });
}
