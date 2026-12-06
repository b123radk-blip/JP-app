# Report: 093b-abiru-build-obj-shower-column

## What I changed
`src/effects/pieces/objects/shower-column.js` only (the stub replaced). Nothing else in the repo.

What the object is made of (3 draw calls, 3772 triangles, one `solidProp` each):
- **silver** (`0xe6ebf1`, roughness 0.2, metalness 0.5): the thin pipe (`G.cyl` r 0.015u, from y 0.05 to 0.99), one smooth
  gooseneck arc (`G.tube` r 0.015u through 5 points, from y 0.7 on the pipe forward to y 1.062 over the head), a bright
  collar torus where the arm leaves the pipe, and the neck cylinder down into the head.
- **head**: a wide flat drum facing straight down, 0.30u across and only 0.087u thick, in three lathe pieces — a bright
  coned underside face (`0xdfe7ef`) rising to the rim, a dark band round the edge (`0x2b2f35`), a shallow steel-blue
  domed back (`0x7f93a8`).
- **dark** (`0x2b2f35`): the round base plate on the floor (flat, 0.27u across, with a short collar where the pipe rises
  out of it), the head's rim band, a dark ring low on the pipe, and the 21 nozzle holes (one centre + rings of 7 and 13)
  standing 0.008u out of the downward face.

Five look-and-fix rounds (each one ended with me opening `.cache/object/shower-column/views.png`):
1. first build — read as a **floor lamp / mic stand** (a probe distractor): the head was a small thin disc and the arm a
   right-angle elbow. Fixed: a drum-shaped head in two tones, a thinner pipe, one smooth gooseneck arc.
2. side view then read as a shower column, the front still said "pole with a brim". Fixed: flatter head (domed back
   0.034u -> 0.022u), brighter downward face so the holes read dark-on-light.
3. fixed the base (it was a trumpet-shaped foot, now a flat plate) and made the collar ring read (a dark ring at y 0.83
   under the bright collar torus at y 0.9).
4. tried a thinner pipe (0.013u): no visible gain and it made the pipe and the arm disagree in width, so I put it back.
5. last round was the restored file: same picture, all checks pass.

## Where I left the plan, and why
Nowhere — every line of the check passes. Two things I chose not to do:
- The head cannot get wider: x is already 0.298u of the 0.30u ceiling (0.24 + 25%), and the base plate is what the
  ceiling binds first if the head shrinks. If the watcher still calls it a street lamp at the seat, the way out is a
  bigger `size` for x (say 0.3) so the head can grow, or turning the object in the scene so the arm's curve shows.
- I did not write `plans/qwen/objects/out/shower-column-angles.json`: the probe's two questions are "what is this
  object?" and "does a wide round head face down at the top of the pipe?", and the head and its holes both show in the
  front view already (the learner's camera sits below the head, so its underside is what we see).

## Checks (the real last lines)
`node --check src/effects/pieces/objects/shower-column.js` — printed nothing.

`node scripts/object-check.mjs shower-column --card w1547450 --yaw 0 --budget 3 --size "0.24 1.08 0.66"`:

```
## Object shower-column: length 0.298u (x), height 1.079u (y), depth 0.645u (z); 3 meshes (draw calls), 3772 triangles; about 44 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333333 40%, #ffffff 35.2%, #ccffff 22.2%, #669999 2.7%
Colours from the back: #ffffff 47%, #333333 36.7%, #ccffff 13.9%, #669999 2.5%

  PASS has something to see: 3 meshes
  PASS length about 0.24u: 0.298u
  PASS height about 1.08u: 1.079u
  PASS depth about 0.66u: 0.645u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.017u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 3772
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 35.2%
```

I did not run `npm test` (the object is not in any card yet; the scene comes in 093b) and I ran no scene, motion or
seat check: there is no scene.

## What I see in the render (`.cache/object/shower-column/views.png`, and the same tiles cropped 3x with PIL)
- **as the card shows it**: a wide flat disc with a ring of dark nozzle dots on its bright underside, on a dark rim, at
  the top of a thin white pipe with a dark plate at the bottom. Reads as a shower head; the arm is hidden behind the
  pipe (it runs toward the viewer), so this is the view closest to "a lamp on a pole" — the dots and the dark rim are
  what keep it a shower head.
- **three-quarter**: clearly a shower column — the gooseneck arm reaching forward, the wide head's underside and holes
  showing, the base plate on the floor.
- **side**: the best view: thin pipe, one smooth curve forward, wide flat head facing straight down.
- **back**: the pipe's top ends just under the head and reads as a small bright nub; the head's underside ring shows.
  Acceptable, nothing broken.
- **from above**: the head's back is a plain blue-grey dome with the neck and arm coming into it; the base plate and the
  two collar rings read. Nothing looks like a box anywhere.

Faults left: none measured. The two things I would still improve, both small: the front view's dark rim reads a little
like a hat brim, and from directly above the head's back is plain.

## Inspection
Not run: this task has no scene (`object-check` is its inspection, pasted above).