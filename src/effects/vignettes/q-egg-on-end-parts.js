// Props of 立てる: the dark table, the white egg with its freckles, its crisp shadow, and the fly. Lengths x u.
import * as THREE from 'three';
import { still, ball } from './toy-people-kit.js';
import { mat, rbox, solid } from './scene-kit.js';

export const HH = 0.105, R = 0.077;                          // the egg: half its height and its half width
const radius = (k) => R * Math.sqrt(Math.max(0, 1 - k * k)) * (1 - 0.11 * k);   // k: -1 blunt end .. 1 sharp end

export function egg(u) {
  const g = new THREE.Group(); g.name = 'egg';
  const pts = Array.from({ length: 41 }, (_, i) => { const k = -Math.cos(i / 40 * Math.PI); return new THREE.Vector2(Math.max(1e-4, radius(k)) * u, k * HH * u); });
  const shell = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: 0xf3eee4, roughness: 0.42, metalness: 0, emissive: 0x6a5a48, emissiveIntensity: 0.16 }));
  shell.name = 'egg-shell';
  const dots = Array.from({ length: 26 }, (_, i) => { const k = -0.82 + ((i * 0.7549) % 1) * 1.64, a = ((i * 0.5698) % 1) * Math.PI * 2, r = radius(k) - 0.0006;
    return [ball(0.0014 + (i % 3) * 0.0006, Math.cos(a) * r, k * HH, Math.sin(a) * r, 1, 1, 1, 6), 0xb49a7c]; });
  g.add(shell, still(u, dots, 'egg-freckles', { glow: 0.2 }));
  return g;
}

export function table(u, x0, x1) {
  const g = new THREE.Group(); g.name = 'table';
  const w = x1 - x0, m = (x0 + x1) / 2, wood = mat.wood(u, 0x4a2c18, { gloss: 0.55, light: 0.12 });
  g.add(solid(u, wood, 'table-top', rbox(w, 0.045, 0.52, 0.012).translate(m, -0.0225, 0)));
  g.add(solid(u, mat.wood(u, 0x2e1b0f, { along: 'y' }), 'table-legs', rbox(w - 0.14, 0.05, 0.025, 0.006).translate(m, -0.07, 0.2),
    rbox(0.055, 0.25, 0.055, 0.01).translate(x0 + 0.07, -0.165, 0.2), rbox(0.055, 0.25, 0.055, 0.01).translate(x1 - 0.07, -0.165, 0.2),
    rbox(0.045, 0.21, 0.045, 0.008).translate(x0 + 0.08, -0.145, -0.2), rbox(0.045, 0.21, 0.045, 0.008).translate(x1 - 0.08, -0.145, -0.2)));
  return g;
}

export function eggShadow(u) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.062 * u, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x060302, transparent: true, opacity: 0.78, depthWrite: false }));
  m.name = 'egg-shadow'; m.renderOrder = 1;
  return m;
}

export function fly(u) {
  const g = new THREE.Group(); g.name = 'fly';
  g.add(still(u, [[ball(0.011, -0.006, 0.011, 0, 1.35, 1, 1, 14), 0x23242a], [ball(0.0075, 0.009, 0.013, 0, 1, 1, 1, 12), 0x33343c], [ball(0.0045, 0.015, 0.0145, 0.0045, 1, 1, 1, 8), 0x9a2c20], [ball(0.0045, 0.015, 0.0145, -0.0045, 1, 1, 1, 8), 0x9a2c20],
    ...[-1, 1].flatMap((s) => [0.008, 0, -0.009].map((x) => [new THREE.CylinderGeometry(0.0012, 0.0012, 0.016, 5).rotateX(s * 0.75).translate(x, 0.0055, s * 0.009), 0x55565c]))], 'fly-body', { glow: 0.35, roughness: 0.35 }));
  const wing = new THREE.MeshBasicMaterial({ color: 0xcfe0f0, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const wings = [-1, 1].map((s) => { const j = new THREE.Group(); j.name = 'fly-wing-' + s; j.position.set(0, 0.021 * u, s * 0.004 * u);
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.009 * u, 16).scale(1.7, 0.75, 1).rotateX(-Math.PI / 2).translate(-0.01 * u, 0, s * 0.008 * u), wing); m.name = 'fly-wing'; j.add(m); g.add(j); return j; });
  return { g, wings };
}
