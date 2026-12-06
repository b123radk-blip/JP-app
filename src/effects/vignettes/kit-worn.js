// Things worn on a person, sized from the person's measured face (a.shape().eyes), so a plan or a scene never has to guess
// their numbers. Used by scenes and by layouts (blockout `make`: `spectacles(who('grandpa'))`).
import * as THREE from 'three';
import { solidProp } from '../pieces/kit-rig.js';
import { G } from '../pieces/shape-kit.js';

// Spectacles for actor a: two thin rings round the eyes (sized so about 70% of the eyes show through them from the seat: goal `sees` min 60), a bridge, hinges at the sides of the face and arms back to the
// ears, and a pale see-through pane in each ring (so the eyes show). Pivot: the middle between the lenses, on the eyes,
// facing +z like the person. Wear them every frame with a.onEyes(glasses, space, { out: 0.024 }).
// Named parts: 'glasses' (the group), 'lensL' / 'lensR' (each ring with its pane: goals `apart`), 'rims', 'arms',
// 'hingeL' / 'hingeR' (where a hand holds them). Real size: about 3% of the kanji from the seat (a `big` goal: min 3).
// Options: size (1 = fits the face; up to about 1.2 still sits on it), rim (colour), lens (pane colour), opacity (pane).
export function spectacles(a, { size = 1, rim = 0x202020, lens = 0xcfe4f2, opacity = 0.1 } = {}) {
  const e = a.shape().eyes, h = a.h, k = size;
  const lr = 0.21 * e.apart * h * k, lx = 0.29 * e.apart * h * k, hx = Math.max(e.half * h, lx + lr + 0.01 * h), wr = 0.016 * h;
  const arm = Math.max(0.05, e.z - a.shape().mid.z + 0.02) * h;
  const g = new THREE.Group(); g.name = 'glasses';
  const ring = (x, name) => {
    const r = solidProp([[G.torus(lr, 0.008 * h, Math.PI * 2, x, 0, 0), rim]], 0.4); r.name = name;
    // (one flat face, so a look through it crosses the pane once)
    const pane = new THREE.Mesh(new THREE.CircleGeometry(lr, 32).translate(x, 0, 0), new THREE.MeshBasicMaterial({ color: lens, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
    pane.name = name;
    const one = new THREE.Group(); one.name = name; one.add(r, pane); return one;
  };
  const rims = solidProp([[G.box(2 * (lx - lr) + wr, wr, wr, 0, 0.6 * lr, 0), rim]], 0.4); rims.name = 'rims';
  // (the hinge piece runs from the ring's outer edge to the side of the face, set back so it never crosses an eye)
  const hinge = (s, name) => { const m = solidProp([[G.box(hx - lx - lr, wr * 0.8, wr * 0.8, s * (hx + lx + lr) / 2, 0.25 * lr, -0.03 * h), rim]], 0.4); m.name = name; return m; };
  const arms = solidProp([[G.box(wr, wr, arm, hx, 0, -arm / 2), rim], [G.box(wr, wr, arm, -hx, 0, -arm / 2), rim]], 0.4); arms.name = 'arms';
  g.add(ring(lx, 'lensL'), ring(-lx, 'lensR'), rims, hinge(1, 'hingeL'), hinge(-1, 'hingeR'), arms);
  g.userData.dc = 8;
  return g;
}
