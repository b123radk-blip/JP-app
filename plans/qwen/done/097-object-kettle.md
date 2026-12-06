# Report: 097-object-kettle

## What I changed
One file: `src/effects/pieces/objects/kettle.js` (the stub, replaced). Nothing else.

What the object is made of (2 draw calls plain, 3 with steam, 1714 / 4090 triangles):
- **Shell mesh 1** (one `solidProp`, metal, roughness 0.24): a squat lathe body in enamel red (`#d23b2e`, belly
  r 0.0425 so the depth is exactly 0.085u) on a dark foot ring; a silver tapered cylinder spout rising out of the
  front shoulder leaning ~22° toward +x with a cream flared ring at the tip; a dark (`#2b2b33`) tube handle arched
  over the top, its ends sunk into the shoulders.
- **Lid mesh 2**: a silver disc + dome with a gold knob, sitting on the shoulders under the handle's arch
  (roughness 0.18, so the metal shines differently from the shell).
- **Steam mesh 3** (`opts.steam: 1` only): six soft white spheres in a wobbling column rising from the spout tip,
  shrinking away, transparent.

Rounds of look-and-fix (5 picture rounds, every view opened each time):
1. First version: spout was a fat white pipe, stubby and thick — replaced with a longer, thinner, more tilted
   tapered cylinder.
2. Tip looked ragged (the cone flare pointed the wrong way) — replaced with an upward-flaring ring.
3. Spout tip raised to near the handle's height so the tell is prouder in the card view; steam origin moved with it.
4. Steam as thin strands read as white "claws" — replaced with a puffy column of spheres (cartoon steam).
5. Puffs enlarged slightly so the steam state shows more.

## Where I left the plan, and why
Nowhere — the object is built to the task's size and budget. One honest note: from a pure side view (yaw ±90°,
the "side" tile) the spout points at or away from the camera and hides behind the body; the arched handle and lid
still read from there, and the watcher's three question angles (front, three-quarter, back-three-quarter) all show
the spout, so I did not write an angles file (the task forbids other files anyway).

## Checks (paste the real last lines of each)
Plain state (`--show 3.5`):
```
Colours from the back: #cc3333 53%, #cccccc 23%, #333333 21.8%, #cc9933 1.3%, #ffffcc 0.9%
  PASS has something to see: 2 meshes
  PASS length about 0.117u: 0.124u
  PASS height about 0.117u: 0.116u
  PASS depth about 0.085u: 0.085u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0.01u, z 0u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1714
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 23%
```
Steam state (`--opts '{"steam":1}'`):
```
Colours from the back: #cc3333 51.6%, #cccccc 22.2%, #333333 21.4%, #ffffff 2.7%, #cc9933 1.2%, #ffffcc 0.9%
  PASS has something to see: 3 meshes
  PASS length about 0.117u: 0.124u
  PASS height about 0.117u: 0.136u
  PASS depth about 0.085u: 0.085u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0.01u, z 0u
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 4090
  PASS colours that show (3 or more, the second at least 4% of the object): 4 colours over 1.5%, the second 22.3%
```

## What I see in the render (last run, steam state; the plain run looked the same minus the steam)
- as the card shows it: a red kettle, dark arched handle over a silver lid with a gold knob, tall silver spout
  toward +x with steam rising from its tip — says kettle at once.
- three-quarter: same, the body's round belly and the spout's taper read well; the handle's near leg lands on the shoulder.
- side: looking along the spout's axis, so the spout is hidden behind the body; the dark handle edge-on and the red
  dome still read as a kettle, not a box.
- back: the spout shows again leaning away, handle and lid fine; the back colour shares match the card view.
- from above: the arched handle, silver lid dome and gold knob read; the spout's tip with its cream flare points +x.

## What still looks wrong
- The steam is small: white is 2.7% of the object's pixels in the steam state (the spout tip sits near the top of
  the frame, so there is only ~0.03u of headroom; a taller plume failed the 25% height rule at 0.15u). It reads as
  steam, but if the watcher asks "can you see steam?" it may need bolder puffs than the height budget allows.
- The gold knob is 1.3% of pixels — a detail, fine up close; from straight beside it is partly behind the handle.
- The body lathe shows faint facets at 3.5x in the flat colour share picture; with the card's light it looks round.