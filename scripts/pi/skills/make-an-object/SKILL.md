---
name: make-an-object
description: Make one object for the object library (a shoe, a coat, a bus) that a child names at a glance from the learner's seat. Use for object tasks (Task: object) and whenever a scene needs a thing that must not read as a box.
---

# Making an object

A thing reads by its **outline** first, then by a few parts in **different colours**. Boxes read as boxes.

## The file
`src/effects/pieces/objects/<name>.js`: `export default function <name>(u, opts = {})` returns an Object3D.
- Sizes in u (the kanji's height): `0.3 * u`. Origin at the bottom middle: it rests on y = 0, centred on x and z.
- Length along x, height along y, the side the learner should see toward +z.
- Each `solidProp([[geometry, colour], ...])` is ONE mesh (one draw call) with a colour per part; keep to the task's
  budget. Several solidProps in a `new THREE.Group()` when a part must move (a lid, a door: give it a `.name`).

## Shapes (`G` from '../shape-kit.js'; every geometry also has .rotateX/.rotateY/.rotateZ/.translate/.scale)
- `G.slab(shape, depth, bevel)`: an **outline** pushed out along z, edges rounded. This is the main tool. Draw the side
  profile of a shoe, the front of a coat with its sleeves, the side of a bus as a `THREE.Shape` (example: a clothes
  iron seen from the side, pointed at +x):
  ```js
  const s = new THREE.Shape();
  s.moveTo(-0.12 * u, 0); s.lineTo(0.16 * u, 0);                       // flat bottom plate
  s.quadraticCurveTo(0.10 * u, 0.05 * u, -0.02 * u, 0.07 * u);          // the body curves up from the point
  s.lineTo(-0.12 * u, 0.07 * u); s.quadraticCurveTo(-0.14 * u, 0.03 * u, -0.12 * u, 0);   // round back
  const body = G.slab(s, 0.10 * u, 0.25);                                 // 0.10 u thick, edges rounded
  ```
  A hole (a window, an opening): `s.holes.push(holeShape)`, or a darker slab on top.
- `G.lathe([[r, y], ...])`: round things turned from a profile (cup, vase, lamp shade, shower head).
- `G.tube([[x, y], ...], r)` (smooth, in the x-y plane; rotate it), `G.poly(pts, r)` (straight segments): laces,
  handles, cords, piping. `G.capsule`, `G.sphere(r, x, y, z, sx, sy, sz)` (squashed), `G.torus`, `G.cone`, `G.dome`,
  `G.cyl(r1, r2, h, ...)`, `G.box` only for things that really are boxes.

## What makes it read
1. **Outline:** the one view a child knows (a shoe from the side, a coat from the front, a bus from the side). Curves
   where the real thing curves; nothing important is a right angle unless the real thing is.
2. **Three to five parts in contrasting colours:** sole dark / upper brown / laces white; coat red / buttons gold /
   sleeves separated by a dark gap; bus yellow / windows pale blue / wheels black. A part shows at the seat only if it
   is at least about a tenth of the object's size.
3. **The tell:** the one feature that says what it is and nothing else (laces and a heel; sleeves and buttons; a row of
   windows and wheels; a screen with a stand). Make it big and bright.
4. **Depth:** parts sit slightly in front of the body (+0.005 u), never inside it; round the edges (bevel 0.15-0.3).

## The loop (at least 3 times)
1. Build. 2. Run the task's `object-check` command. 3. **Open the picture it names with your read tool** and look at
every view. 4. Write in one line what a child would call it in each view, and what still looks like a box or a blob.
5. Fix the biggest of those. Numbers come last: size within 25%, resting on y = 0, draw calls within the budget.
The watcher then asks a model that sees only the picture, from three sides, "what is this object?".
