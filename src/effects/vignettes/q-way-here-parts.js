// The four direction words (こちら そちら あちら どちら): what they share. An open hand, palm up, that shows a way; a soft
// path of light on the floor that runs that way; a floor that rises toward the back so that it can be seen.
import * as THREE from 'three';
import { still, pillow, ball } from './toy-people-kit.js';
import { G } from '../pieces/shape-kit.js';

export const FRONT = 0.4;
export const fy = (z, rise) => (FRONT - z) * rise;                 // height of the sloping ground at depth z

// A flat open hand: fingers along +x, palm up (+y), thumb on the side `thumb` (+1 = +z). Covers a toy's mitten.
export function openHand(u, color = 0xf3c9a8, thumb = 1, size = 1) {
  const list = [[ball(1, -0.004, 0, 0, 0.042 * size, 0.029 * size, 0.038 * size, 24), color]];
  [-0.027, -0.009, 0.009, 0.027].forEach((z, i) => {
    const len = [0.042, 0.054, 0.058, 0.048][thumb > 0 ? i : 3 - i] * size;
    list.push([G.capsule(0.0098 * size, len, 0.03 * size + len / 2, 0.006 * size, z * size, Math.PI / 2), color]);
  });
  list.push([G.capsule(0.012 * size, 0.04 * size, 0, 0, 0, Math.PI / 2).rotateY(-thumb * 0.75).translate(0.018 * size, 0.008 * size, thumb * 0.047 * size), color]);
  return still(u, list, 'way-hand', { glow: 0.45 });
}
const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4();
// lay a hand (child of the toy's group) on the toy's palm, fingers along dir (in the toy's frame), palm up
export function showHand(t, side, hand, dir, k = 1, tilt = 0.7) {
  hand.visible = k > 0.02;
  if (!hand.visible) return;
  t.handPos(side, hand.position);
  X.set(...dir).normalize(); Y.set(0, 1, tilt).normalize().addScaledVector(X, -X.y).normalize(); Z.crossVectors(X, Y);
  hand.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
  hand.scale.setScalar(0.6 + 0.4 * Math.min(1, k * 1.6));
}
// a position of the parent group, seen in the frame of a turned and scaled child (for arm targets)
export const localOf = (obj, p) => p.clone().sub(obj.position).applyAxisAngle(new THREE.Vector3(0, 1, 0), -obj.rotation.y).divide(obj.scale);

// the path of light: a soft ribbon through `pts` (group positions), pulses running toward its end.
// set(on 0..1, reach 0..1 of its length, phase 0..1 over the loop)
export function lightPath(u, pts, { color = 0xffd98a, width = 0.11, pulses = 6, cycles = 8, taper = 0.5 } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts), N = 80, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) {
    const f = i / N, p = curve.getPointAt(f), d = curve.getTangentAt(f), w = (width * u * (1 - taper * f)) / 2;
    const sx = -d.z, sz = d.x, l = Math.hypot(sx, sz) || 1;
    for (const s of [-1, 1]) { pos.push(p.x + (s * w * sx) / l, p.y + 0.006 * u, p.z + (s * w * sz) / l); uv.push(f, (s + 1) / 2); }
    if (i) { const a = 2 * i - 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const uni = { on: { value: 0 }, reach: { value: 1 }, phase: { value: 0 }, col: { value: new THREE.Color(color) } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float on, reach, phase; uniform vec3 col; varying vec2 vUv;
      void main(){ float x = abs(vUv.y - 0.5) * 2.0; float edge = 1.0 - smoothstep(0.55, 1.0, x);
        float p = pow(0.5 + 0.5 * cos(6.2832 * (vUv.x * ${pulses}.0 + x * 0.35 - phase * ${cycles}.0)), 3.0);
        float a = on * edge * (0.66 + 0.34 * p) * (1.0 - smoothstep(reach - 0.08, reach, vUv.x)) * smoothstep(0.0, 0.06, vUv.x);
        gl_FragColor = vec4(mix(col, vec3(1.0), p * 0.35 * (1.0 - x)), a); }` }));
  mesh.name = 'light-path'; mesh.renderOrder = 2;
  return { mesh, curve, set(on, reach, phase) { mesh.visible = on > 0.005; uni.on.value = on; uni.reach.value = reach * 1.08; uni.phase.value = phase; } };
}

// the sloping ground, in plan units (put its parent at plan 0, 0, 0): x0..x1, from the front back to z = back
export function ground(u, material, { x0 = 0.18, x1 = 1.44, back = -0.3, front = FRONT, rise = 0.25, bumps = 0 } = {}) {
  const p = new THREE.PlaneGeometry(1, 1, 36, 28), a = p.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = x0 + (a.getX(i) + 0.5) * (x1 - x0), z = front + (0.5 - a.getY(i)) * (back - front);
    a.setXYZ(i, x * u, (fy(z, rise) + bumps * Math.sin(x * 17 + z * 9) * Math.sin(z * 23)) * u, z * u);
  }
  p.computeVertexNormals();
  if (p.attributes.normal.getY(0) < 0) { p.index.array.reverse(); p.computeVertexNormals(); }
  const mesh = new THREE.Mesh(p, material); mesh.name = 'ground';
  return mesh;
}
export { pillow };
