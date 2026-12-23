// Props of 一緒: the petrol-and-wood sofa, its floor shadow, and the empty room of a moving day. Built in unit space.
import * as THREE from 'three';
import { still, pillow, tube, lathe, ball } from './toy-people-kit.js';

export const HALF = 0.26, DEEP = 0.22;                 // sofa: half length and depth, in u
const FAB = 0x177f86, DARK = 0x12666d, SEAT = 0x1c8d94, PIPE = 0x6fc0c2, WOOD = 0x8a5a2e;

export function sofa(u) {
  const P = [], add = (g, c) => P.push([g, c]);
  const box = (w, h, d, x, y, z, c, e = 0.22) => add(pillow(w, h, d, e).translate(x, y, z), c);
  box(0.46, 0.085, DEEP, 0, 0.095, 0, DARK, 0.15);                                   // base
  box(0.47, 0.25, 0.065, 0, 0.245, -0.085, FAB, 0.28);                               // back
  for (const s of [-1, 1]) {
    box(0.063, 0.14, DEEP + 0.012, s * 0.229, 0.145, 0, FAB, 0.3);                   // arm and its roll
    add(new THREE.CapsuleGeometry(0.038, DEEP - 0.06, 8, 24).rotateX(Math.PI / 2).translate(s * 0.232, 0.215, 0.004), FAB);
    add(new THREE.TorusGeometry(0.031, 0.0035, 8, 32).translate(s * 0.232, 0.215, DEEP / 2 + 0.008), PIPE);
    box(0.19, 0.058, 0.17, s * 0.098, 0.162, 0.022, SEAT, 0.3);                      // seat cushion, piped
    add(tube([[s * 0.006, 0.182, 0.102], [s * 0.098, 0.184, 0.107], [s * 0.19, 0.182, 0.102]], 0.0035), PIPE);
    box(0.19, 0.155, 0.065, s * 0.098, 0.27, -0.045, SEAT, 0.45);                    // back cushion
    add(ball(0.008, s * 0.098, 0.275, -0.011), DARK);
    for (const z of [-0.075, 0.08]) {                                                // turned wooden feet
      add(lathe([[0, 0], [0.011, 0], [0.013, 0.008], [0.023, 0.058], [0, 0.058]]).translate(s * 0.2, 0, z), WOOD);
    }
  }
  return still(u, P, 'sofa', { glow: 0.22, roughness: 0.92 });
}

// a soft round shadow lying on the floor
export function shadow(u, w, d) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), f = g.createRadialGradient(32, 32, 4, 32, 32, 32);
  f.addColorStop(0, 'rgba(25,12,4,1)'); f.addColorStop(0.65, 'rgba(25,12,4,0.7)'); f.addColorStop(1, 'rgba(25,12,4,0)');
  g.fillStyle = f; g.fillRect(0, 0, 64, 64);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * u, d * u).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.name = 'shadow'; return m;
}

// the wall fades out at its top and sides, so the room has no hard edge against the sky
function wall(u) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 192;
  const g = c.getContext('2d');
  g.fillStyle = '#d9c7ad'; g.fillRect(0, 0, 256, 192);
  g.globalCompositeOperation = 'destination-out';
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of [[0, 0, 0, 56, 0, 0, 256, 56], [0, 0, 26, 0, 0, 0, 26, 192], [256, 0, 230, 0, 230, 0, 26, 192]]) {
    const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = f; g.fillRect(rx, ry, rw, rh);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.3 * u, 0.98 * u), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.name = 'wall'; m.renderOrder = -1; return m;
}

export function room(u, L) {
  const g = new THREE.Group(); g.name = 'room';
  const back = wall(u); back.position.copy(L(0.78, 0.49, -0.38)); g.add(back);
  const P = [], add = (geo, c) => P.push([geo, c]);
  const TONES = [0xb98552, 0xaa7746, 0xc29160, 0xb07d4b];
  for (let r = 0; r < 8; r++) {                                                       // planks with staggered joints
    const z = -0.34 + r * 0.088, cut = 0.35 + ((r * 0.37) % 0.6), ends = [0.14, 0.14 + cut, 1.42];
    for (let k = 0; k < 2; k++) add(pillow(ends[k + 1] - ends[k] - 0.004, 0.024, 0.085, 0.08).translate((ends[k] + ends[k + 1]) / 2, -0.012, z), TONES[(r * 3 + k) % 4]);
  }
  add(pillow(1.2, 0.045, 0.02, 0.15).translate(0.78, 0.022, -0.372), 0xf3eee2);       // skirting
  const carton = (x, y, z, w, h, d) => {                                              // cardboard box, taped shut
    add(pillow(w, h, d, 0.1).translate(x, y + h / 2, z), 0xc99a62);
    add(pillow(w * 0.2, 0.008, d * 1.01, 0.1).translate(x, y + h, z), 0xe8cf9a);
    add(pillow(w * 0.2, h * 0.3, 0.008, 0.1).translate(x, y + h * 0.85, z + d / 2), 0xe8cf9a);
    add(pillow(w * 0.3, 0.014, 0.008, 0.3).translate(x, y + h * 0.4, z + d / 2), 0x8a6238);
  };
  carton(0.33, 0, -0.27, 0.2, 0.16, 0.14); carton(0.31, 0.16, -0.275, 0.15, 0.12, 0.12);
  add(lathe([[0, 0], [0.065, 0], [0.06, 0.012], [0.012, 0.022], [0, 0.022]]).translate(0.23, 0, -0.34), 0x2e2a28);   // floor lamp
  add(new THREE.CylinderGeometry(0.007, 0.007, 0.92, 16).translate(0.23, 0.47, -0.34), 0x2e2a28);
  const props = still(u, P, 'floor-and-boxes', { glow: 0.2, roughness: 0.8 }); props.position.copy(L(0, 0, 0)); g.add(props);
  const shade = still(u, [[new THREE.CylinderGeometry(0.055, 0.092, 0.11, 40, 1, true).translate(0.23, 0.95, -0.34), 0xfff0cc]], 'lamp-shade', { glow: 0.75 });
  shade.position.copy(L(0, 0, 0)); g.add(shade);
  return g;
}
