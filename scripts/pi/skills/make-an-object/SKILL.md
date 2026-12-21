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
   object is only 50-130 px wide: a part shows only if it is at least about a tenth of the object's size, a line (a lace, a seam) at least 0.014u thick at Show 1 (divide by Show for a small thing), standing 0.008u out of the body. Judge thin lines by their width in pixels in the named view; log it.
3. **The tell:** the one feature that says what it is and nothing else (laces and a heel; sleeves and buttons; a row of
   windows and wheels; a screen with a stand). Make it big and bright.
4. **Depth:** parts sit slightly in front of the body (+0.005 u), never inside it; round the edges (bevel 0.15-0.3).
5. **Every side:** the pictures turn it (card view, three-quarter, side, back). Side details on the far side too
   (`P.mirror`), unless the real back is plain (a TV, a coat's back). object-check prints the back's colours.
6. **States.** Read the named option, its moving part, fixed support and physical bounds. A state may change the outline. Only legacy tasks use the global 8% palette rule. Preserve the rigid dimensions of the moving parts.

## Build and inspect

1. Write down the default dimensions, fixed support and the one feature each question can see in its named view.
2. Build once. From the project root run `node scripts/object-verify.mjs "<task path>"`. It checks geometry in both states when the task supplies options.
3. Open the generated plain and option views after the last edit. Check the outline from the card camera and the placement of each detail from the declared view. Keep one-sided decoration on its intended surface.
4. For a measured defect, fix its named part and repeat the check. Stop editing once the numbers and views meet the brief. Record the last results and any unresolved issue in the report.

The watcher repeats the measurements and asks the anonymous picture questions twice with different choice orders; two answers that disagree are settled by a third. **What it is** must read from the card view alone. **A part** (a yes/no question) that the card view does not show is asked again on one picture of six sides: front, three-quarter, side, back, from above, from low in front. It passes when any one side shows it plainly at that size. A tool failure calls for an evaluator rerun on the same source.

**Which problem first:** being recognised beats every part. A part that no side shows gets one repair round, then the
card goes ahead without it, and the watcher keeps the best version, not the last. So never trade a shape that already
reads for a louder detail: put the part where its side is
seen, in a contrasting colour, and leave the outline alone.
