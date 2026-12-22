# Loop: 194b-busy-build-obj-parcel.md

Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking low; repair rounds --thinking high.

Started 2026-12-22T01:30:17.854Z at d610d32.

## Round 1: Qwen makes the parcel
pi (glimmer-basalt-mix): 0 after 0.3 min.
```
## Object parcel: length 0.327u (x), height 0.245u (y), depth 0.264u (z); 1 mesh (draw calls), 1308 triangles; about 46 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9966 73.8%, #cc3333 15.4%, #ffffcc 10.8%
Colours from the back: #cc9966 84.7%, #cc3333 15.3%

  PASS has something to see: 1 meshes
  PASS length about 0.29u: 0.327u
  PASS height about 0.2u: 0.245u
  PASS depth about 0.24u: 0.264u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0.019u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 2: 1
  PASS triangles at most 8000: 1308
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 15.4%

Pictures: .cache/object/parcel/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
```
## Picture questions: 2 of 3 PASS (the word hidden; a model that sees only the picture)
  PASS reads as a parcel box: answered "a cardboard box" all 2 times, choices shuffled (plans/qwen/objects/out/parcel-r1-view1/probe-1.png)
  FAIL ribbon band shows on the front: asked "Can you see a red ribbon band down the front face?" with the word hidden, the model said "no" (The vertical red band is at the box's right edge, not across the plain brown front face.); then "yes" (A vertical red band runs down the right edge of the box's front-facing face, continuing the red ribbon on top.); then "no" (A red band runs down the right side face with a bow on top, while the front face is plain tan with only a grey label.); wanted "yes" (look at plans/qwen/objects/out/parcel-r1-view1/probe-2.png: at the learner's seat this does not show (ribbon band shows on the front): make that part bigger, prouder of the body, in a stronger colour, and on every side the picture shows, then run probe again)
  PASS label shows on the front: answered "yes" all 2 times, choices shuffled (plans/qwen/objects/out/parcel-r1-view1/probe-3.png)
```
picture question: ## Picture questions: 2 of 3 PASS (the word hidden; a model that sees only the picture) (view group 1)
```
## Picture questions: 1 of 1 PASS (the word hidden; a model that sees only the picture)
  PASS ribbon band shows on the front: answered "yes" all 2 times, choices shuffled (plans/qwen/objects/out/parcel-r1-six-1/probe-1.png) "View 1 and view 6 show a red vertical ribbon band running down the right side of the front face, with a bow on top."; "View 1 shows a vertical red ribbon band running down the right side of the front face, also visible in views 2 and 6."
```
six views of "ribbon band shows on the front": shows (three-quarter, from low in front), not from the card view
```
## Describe it: PASS (a fresh model described the five views without the brief: "plain tan box with red strap and bow")
  seen: main box: large matte tan rectangular cuboid, wider than tall, darker brown strip along the bottom
  seen: red strap: flat vertical red band wrapping over the top and down the sides, near one end of the box
  seen: bow/knot: small lumpy red three-lobed form on top of the box at the strap, with two side lobes
  seen: label: flat off-white/grey rectangular patch on a lower face of the box
  seen: mark: short thin dark horizontal line on the red strap
  seen: top line: thin dark horizontal line across the top face in the from-above view
  odd: no lid seam, handle, opening or text is visible
  odd: bow is small and bulbous rather than a neat ribbon bow with tails
  odd: pale label looks white from the front but grey and on a side face from other angles
  odd: dark line on the top face is only visible from above
```
Describe it: PASS (a fresh model described the five views without the brief: "plain tan box with red strap and bow")
## Outcome: OBJECT DONE (round 1) (0.8 min, 0 Opus calls)
