# Report: 144-object-camera-lo

## What I changed
`src/effects/pieces/objects/camera-lo.js` (the stub only). Built a compact camera seen from the front (+z), lens facing
the viewer, at exactly its real size 0.069 x 0.048 x 0.042 u:

- body: a black (`#17181c`) rounded slab (roundRect 0.069 x 0.040, bevel 0.25, 0.030 deep) resting on y = 0, wider than tall;
- lens: a short thick grey cylinder (r 0.011 u = 0.55 of the body height across, 0.013 long) sticking out of the front middle, slightly tapered;
- glass: dark blue (`#1b3a6b`) centre disc with a small white glint sphere, in its own mesh with glow 0.35 and roughness 0.2;
- viewfinder: a small dark bump on top at the left (0.016 x 0.007 x 0.014 box);
- red shutter button (`#d0342c`) cylinder on top at the right;
- silver band (`#b9c2cc`, 0.0096 u tall) across the upper front, sitting 0.003 u out of the body face.

2 draw calls (body+details in one solidProp, lens glass in a second), 1312 triangles. No other file touched. The design
follows task 117's camera.js (same brief, ran on high); geometry is at the same numbers.

## Where I left the plan, and why
Nowhere. Done.

## Checks
`node scripts/object-verify.mjs "plans/qwen/queue/144-object-camera-lo.md"` (ran once, before any edit — no geometry
change was needed):

```
## Object camera-lo: length 0.069u (x), height 0.047u (y), depth 0.043u (z); 2 meshes (draw calls), 1312 triangles; about 69 px wide at the learner's seat
  PASS has something to see: 2 meshes
  PASS length about 0.069u: 0.069u
  PASS height about 0.048u: 0.047u
  PASS depth about 0.042u: 0.043u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.007u
  PASS draw calls at most 3: 2
  PASS triangles at most 8000: 1312
  PASS colours that show (3 or more, the second at least 4% of the object): 5 colours over 1.5%, the second 19.4%
VERIFY COMPLETE: geometry passed
```

Two BRIEF WARNs from the task text itself ("must-have 1/3 has no number") — they refer to the brief's own wording, not
my geometry; the task file is not mine to edit.

Views opened (`.cache/object/camera-lo/views.png`), all five: card view reads as a camera — black rounded box, silver
band, big round lens with grey ring, dark blue glass and white glint, red button top right, viewfinder bump top left.
Three-quarter and from-above show the band, bump, button and lens. Side shows the lens barrel sticking out of the
front. Back is plain black with the button and bump edges visible, which is right (a camera's back is plain from the
front view's turn). No named defect found, so no geometry edit was made after the check.

## What still looks wrong
Nothing measurable. The lens glass glint is a flattened sphere (0.4 in z), so from a pure side angle the glint is
nearly edge-on — fine at the card view where it is meant to show. The z-centre sits at 0.007 u (the lens sticks
forward), which the origin check accepts and matches the real object's look.