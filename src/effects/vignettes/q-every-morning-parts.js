// Props for q-every-morning, all in unit space (u = 1): the washbasin with its empty mirror frame, the dawn window,
// the simplified copy of the man, and the striped pyjama cloth.
import * as THREE from 'three';
import { still } from './toy-people-kit.js';

export const SKIN = 0xf0c3a0, BLUE = 0x4d7fd0, HAIR = 0x2a2326;

// thin white stripes on anything pyjama blue (skin and hair are left alone)
export function striped(material) {
  const m = material.clone();
  m.onBeforeCompile = (s) => {
    s.vertexShader = 'varying vec3 vS;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = position;');
    s.fragmentShader = 'varying vec3 vS;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (diffuseColor.b > diffuseColor.r * 1.8) {
        float f = fract(vS.x / 0.034);
        float l = smoothstep(0.30, 0.34, f) - smoothstep(0.54, 0.58, f);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.85, 0.87, 0.9), l);
      }`);
  };
  m.customProgramCacheKey = () => 'pyjama-stripes';
  return m;
}

const turned = (pts, seg = 22) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const orb = (r, x, y, z, sx = 1, sy = 1, sz = 1, seg = 10) => new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.7)).scale(sx, sy, sz).translate(x, y, z);
const pipe = (pts, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 12, r, 7, false);
// basin on its pedestal, a tap, and the round mirror frame with no glass in it
export function basin() {
  const white = 0xf4f1ea, brass = 0xc9973f, steel = 0xaab4c0;
  return still(1, [
    [turned([[0.001, 0.36], [0.07, 0.362], [0.135, 0.4], [0.165, 0.445], [0.17, 0.462], [0.158, 0.47], [0.142, 0.462], [0.125, 0.428], [0.06, 0.4], [0.001, 0.398]]).scale(1, 1, 0.66), white],
    [turned([[0.001, 0], [0.085, 0], [0.085, 0.014], [0.05, 0.035], [0.034, 0.18], [0.04, 0.32], [0.07, 0.365], [0.001, 0.37]]).scale(1, 1, 0.75), white],
    [pipe([[0.11, 0.45, 0.06], [0.11, 0.505, 0.06], [0.085, 0.52, 0.04], [0.07, 0.5, 0.02]], 0.009), steel],
    [orb(0.016, 0.135, 0.478, 0.065), steel],
    [new THREE.TorusGeometry(0.205, 0.017, 8, 48).translate(0, 0.715, 0.09), brass], [new THREE.TorusGeometry(0.184, 0.006, 6, 48).translate(0, 0.715, 0.1), brass],
    [pipe([[0, 0.46, 0.1], [0, 0.5, 0.095]], 0.014), brass], [orb(0.022, 0, 0.928, 0.09), brass],
  ], 'basin', { glow: 0.22 });
}

// the window: a dawn sky, roofs in front of where the sun rises, a white frame; origin at its middle
export function windowParts() {
  const s = new THREE.PlaneGeometry(0.19, 0.3, 1, 8), p = s.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) {
    const k = p.getY(i) / 0.3 + 0.5, col = new THREE.Color(0xffc25a).lerp(new THREE.Color(0x8aa6e0), k);
    c.push(col.r, col.g, col.b);
  }
  s.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const sky = new THREE.Mesh(s, new THREE.MeshBasicMaterial({ vertexColors: true })); sky.name = 'window sky';
  const bar = (w, h, d) => {                                 // a bevelled bar, few triangles
    const r = new THREE.Shape(), e = 0.003; r.moveTo(-w / 2 + e, -h / 2 + e); r.lineTo(w / 2 - e, -h / 2 + e); r.lineTo(w / 2 - e, h / 2 - e); r.lineTo(-w / 2 + e, h / 2 - e);
    return new THREE.ExtrudeGeometry(r, { depth: d - 2 * e, bevelThickness: e, bevelSize: e, bevelSegments: 1 }).translate(0, 0, -d / 2 + e);
  };
  const roof = (pts) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); for (const q of pts.slice(1)) sh.lineTo(...q); return new THREE.ExtrudeGeometry(sh, { depth: 0.006, bevelEnabled: false }).translate(0, 0, 0.008); };
  const wood = 0xfffaf0;
  const frame = still(1, [
    [roof([[-0.095, -0.15], [-0.095, -0.07], [-0.05, -0.028], [-0.005, -0.07], [-0.005, -0.15]]), 0x8a3d4a],
    [roof([[-0.01, -0.15], [-0.01, -0.095], [0.045, -0.05], [0.095, -0.09], [0.095, -0.15]]), 0x55385a],
    [new THREE.CylinderGeometry(0.008, 0.008, 0.035, 8).translate(0.065, -0.06, 0.016), 0x55385a],
    [bar(0.226, 0.022, 0.035).translate(0, 0.156, 0.012), wood], [bar(0.25, 0.026, 0.055).translate(0, -0.158, 0.02), wood],
    [bar(0.022, 0.32, 0.035).translate(-0.102, 0, 0.012), wood], [bar(0.022, 0.32, 0.035).translate(0.102, 0, 0.012), wood],
    [bar(0.008, 0.3, 0.012).translate(0, 0, 0.022), wood], [bar(0.19, 0.008, 0.012).translate(0, 0.045, 0.022), wood],
  ], 'window frame', { glow: 0.3 });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(0.044, 32), new THREE.MeshBasicMaterial({ color: 0xfff0a0 })); sun.name = 'sun';
  return { sky, frame, sun };
}

export function brushGeo() {                                 // along +x from the hand (0) to the bristles at x = 1
  return still(1, [[new THREE.CylinderGeometry(0.009, 0.009, 0.92, 7).rotateZ(Math.PI / 2).translate(0.46, 0, 0), 0xe2475a], [orb(1, 0.91, 0.008, 0, 0.1, 0.014, 0.012, 10), 0xffffff]], 'toothbrush', { glow: 0.35 });
}

// the copy of the man: the same colours and shapes, merged by what moves together
export function copyParts() {
  const lower = still(1, [-1, 1].flatMap((s) => [[new THREE.CapsuleGeometry(0.042, 0.24, 4, 10).translate(s * 0.05, 0.17, 0), BLUE], [orb(0.047, s * 0.056, 0.022, 0.02, 1, 0.6, 1.4), 0x7a4a30]]), 'copy legs', { glow: 0.3 });
  const upper = still(1, [                                    // from the hips
    [turned([[0.001, -0.02], [0.088, -0.01], [0.08, 0.06], [0.1, 0.16], [0.088, 0.22], [0.035, 0.252], [0.001, 0.255]]).scale(1, 1, 0.84), BLUE],
    [pipe([[0.085, 0.205, 0], [0.135, 0.13, 0.03], [0.13, 0.135, 0.11]], 0.03), BLUE], [orb(0.033, 0.128, 0.14, 0.13), SKIN],
  ], 'copy body', { glow: 0.3 });
  const head = still(1, [                                     // from the neck
    [orb(0.128, 0, 0.138, 0, 1.04, 1, 0.98, 24), SKIN],
    [new THREE.SphereGeometry(0.134, 20, 6, 0, Math.PI * 2, 0, Math.PI * 0.36).scale(1.02, 1, 1).translate(0, 0.14, -0.008), HAIR], [orb(0.125, 0, 0.165, -0.03, 1.06, 0.95, 0.95, 20), HAIR],
    [orb(0.028, -0.132, 0.125, 0), SKIN], [orb(0.028, 0.132, 0.125, 0), SKIN],
    [orb(0.012, -0.045, 0.148, 0.12), HAIR], [orb(0.012, 0.045, 0.148, 0.12), HAIR],
    [orb(0.022, -0.022, 0.105, 0.124, 1.5, 0.6, 0.8), HAIR], [orb(0.022, 0.022, 0.105, 0.124, 1.5, 0.6, 0.8), HAIR],
  ], 'copy head', { glow: 0.25 });
  const foam = still(1, [[-0.036, 0.085, 0.022], [-0.012, 0.07, 0.024], [0.018, 0.074, 0.02], [0.038, 0.088, 0.016]].map(([x, y, r]) => [orb(r, x, y, 0.118), 0xffffff]), 'foam', { glow: 0.55 });
  const smile = still(1, [[pipe([[-0.04, 0.082, 0.116], [0, 0.064, 0.126], [0.04, 0.082, 0.116]], 0.006), 0x7a2830]], 'smile');
  const limb = (r, c, name) => still(1, [[new THREE.CylinderGeometry(r, r, 1, 10).translate(0, 0.5, 0), c], [orb(r, 0, 0, 0), c], [orb(r, 0, 1, 0, 1, 0.001, 1), c]], name, { glow: 0.3 });
  const hand = still(1, [[orb(0.034, 0, 0, 0), SKIN]], 'copy hand', { glow: 0.3 });
  const drop = still(1, [[orb(0.018, 0, 0, 0, 1, 1.4, 1), 0xffffff]], 'spit', { glow: 0.55 });
  return { lower, upper, head, foam, smile, armA: limb(0.033, BLUE, 'copy upper arm'), armB: limb(0.028, BLUE, 'copy forearm'), hand, drop };
}
