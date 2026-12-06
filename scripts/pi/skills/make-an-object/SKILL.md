---
name: make-an-object
description: Make one object for the object library (a shoe, a coat, a bus) that a child names at a glance from the learner's seat. Use for object tasks (Task: object) and whenever a scene needs a thing that must not read as a box.
---

# Making an object

A thing reads by its **outline** first, then by a few parts in **different colours**. Boxes read as boxes.

## The file
`src/effects/pieces/objects/<name>.js`: `export default function build(u, opts = {})` returns an Object3D.
- **Read the brief as a picture book draws the real thing, never word by word.** A clock's "hands" are thin bars, not
  human hands; "tea inside a cup" is a flat surface just below the rim, not a dome above it; a "shoulder bag" is soft
  with a long thin strap, not a box with a handle. When a word could mean two things, build the one you would see on
  the real object. After the checks, a fresh model describes your five views in its own words and that is compared
  with the brief: anything it would describe as strange is a fault.
- Sizes in u (the kanji's height): `0.3 * u`. Origin at the bottom middle: it rests on y = 0, centred on x and z.
- **Real size:** the task's `Size` is the thing's real size (`Real:` in metres x 0.53: an adult, 1.7 m, is 0.9u). Build
  it at exactly that size, never "bigger so it shows": scenes place it beside people at that size. A small thing (a
  cup) is drawn bigger in your pictures and questions (`Show:`, object-check `--show`), so make its parts read at that
  size; the numbers stay its real size.
- Length along x, height along y, the side the learner should see toward +z.
- Each `solidProp([[geometry, colour], ...], glow, { roughness })` is ONE mesh (one draw call) with a colour per part;
  keep to the task's budget and under 8000 triangles. Several solidProps in a `new THREE.Group()` when a part must
  move (a lid, a door: give it a `.name`), shines differently (roughness 0.85 cloth and wood, 0.2 glass and metal), or
  is a `decal`.

## Shapes (`G` from '../shape-kit.js'; `S`, `P`, `decal` from '../object-parts.js'; every geometry also has
.rotateX/.rotateY/.rotateZ/.translate/.scale)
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
  A hole (a window, an opening): `s.holes.push(holeShape)`, or a darker slab on top. Keep bevel at most 0.2 on an
  outline with an inward curve (a shoe's instep, a coat's armpit, a mug's handle): more folds the edge over itself.
- Outlines without working out curves: `S.poly([[x, y], ...], r)` (6-10 points of the profile, every corner rounded
  by r), `S.roundRect(w, h, r, cx, cy)` (panels, windows, screens, doors), `S.arch(w, h, cx, y0)` (a toe cap, an
  arched window, a dome). The iron above as `S.poly([[-0.12*u, 0], [0.16*u, 0], [-0.02*u, 0.07*u], [-0.12*u, 0.07*u]], 0.02*u)`.
- Many of one part: `P.row(n, [x0, y0, z0], [x1, y1, z1], (x, y, z, i) => [geometry, colour])` (windows, buttons,
  eyelets). The far side too: `P.mirror(parts, 'z')` copies parts to -z (a bus has windows on BOTH sides; the
  watcher's pictures and the scenes turn the object). `P.wheel(r, width, x, y, z)` (tyre + hub), `P.laces(pts, hw, r)`.
  All return `[[geometry, colour], ...]`: spread them into solidProp: `solidProp([[body, RED], ...P.mirror(wins)])`.
- A flat painted face (a TV picture, a clock face, a sign): `decal(w, h, (ctx, W, H) => { ctx.fillStyle = '#8cf';
  ctx.fillRect(0, 0, W, H); ... })` is a mesh (one more draw call) facing +z; set its `.position` just in front of
  the surface (+0.002u) and add it to a Group with the rest.
- `G.lathe([[r, y], ...], x, y, z, rx, ry, rz)`: round things turned from a profile, bottom to top (cup, vase, lamp
  shade, shower head). `G.tube([[x, y, z], ...], r)` (smooth; z optional), `G.poly(pts, r)` (straight segments):
  laces, handles, cords, piping. `G.capsule`, `G.sphere(r, x, y, z, sx, sy, sz)` (squashed), `G.torus`, `G.cone`,
  `G.dome`, `G.cyl(r1, r2, h, ...)`, `G.box` only for things that really are boxes.

## What makes it read
1. **Outline:** the one view a child knows (a shoe from the side, a coat from the front, a bus from the side). Curves
   where the real thing curves; nothing important is a right angle unless the real thing is.
2. **Three to five parts in contrasting colours:** sole dark / upper brown / laces white; coat red / buttons gold /
   sleeves separated by a dark gap; bus yellow / windows pale blue / wheels black. object-check prints each colour's
   share of the pixels as the card shows it: three colours must show, the second at least 4%. At the seat the whole
   object is only 50-130 px wide: a part shows only if it is at least about a tenth of the object's size, a line
   (a lace, a seam) at least 0.014u thick, standing 0.008u out of the body.
3. **The tell:** the one feature that says what it is and nothing else (laces and a heel; sleeves and buttons; a row of
   windows and wheels; a screen with a stand). Make it big and bright.
4. **Depth:** parts sit slightly in front of the body (+0.005 u), never inside it; round the edges (bevel 0.15-0.3).
5. **Every side:** the pictures turn it (card view, three-quarter, side, back). Side details on the far side too
   (`P.mirror`), unless the real back is plain (a TV, a coat's back). object-check prints the back's colours.
6. **States:** if the task has `Opts:` (a TV switched on), run the check with `--opts '{"on":1}'` and look at that
   picture too; the state must change at least 8% of how it looks.

## The loop (at least 3 times)
1. Build. 2. Run the task's `object-check` command. 3. **Open the picture it names with your read tool** and look at
every view. 4. Write in one line what a child would call it in each view, and what still looks like a box or a blob.
5. Fix the biggest of those. Numbers come last: size within 25%, resting on y = 0, draw calls within the budget.
## Tell and details, fair angles
The task says which part is the **tell** (what the card depends on: it must read at the learner's seat, 50-130 px, from
every side; exaggerate it like a picture book if needed) and which are **details** (right when seen up close, and seen
from where a person would really notice them). When a yes/no picture question about a part fails, the watcher asks it
again on a 2x close-up: still "no" means the part is missing or wrong (fix it). "Yes" up close means it is only too
small at the seat. For a tell: make it bigger, bolder, prouder of the body. For a detail, ask yourself honestly: would a
person notice this on the real thing from those angles? If yes, make it bigger. If no (laces from straight beside a
shoe, a TV's buttons from the front), write `plans/qwen/objects/out/<name>-angles.json`:
`{ "<the question's goal>": { "yaw": 30, "tilt": 45, "why": "laces sit on top: seen from above and in front" } }`
(yaw in degrees from the card's view, tilt 0-60 looking down). The watcher then asks that question from there, at seat
size, and it must show. It is not a way out: from the angle you name, the part must be plain.

The watcher checks that you opened the picture after your last change. Then it asks a model that sees only the
picture, at the learner's seat size, from the front, three-quarter and back-three-quarter, "what is this object?"
(the choices include look-alikes: a slipper for a shoe, a van for a bus) and yes/no questions about the tells ("can
you see laces?"). Write your report from what you really did: the real last check lines, pasted.
