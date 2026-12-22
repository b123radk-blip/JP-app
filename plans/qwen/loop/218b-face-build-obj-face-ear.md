# Loop: 218b-face-build-obj-face-ear.md

Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking low; repair rounds --thinking high.

Started 2026-12-22T08:25:45.173Z at 06cfc62.

## Round 1: Qwen makes the face-ear
pi (glimmer-basalt-mix): 0 after 1.5 min.
```
## Object face-ear: length 0.22u (x), height 0.24u (y), depth 0.113u (z); 1 mesh (draw calls), 1936 triangles; about 54 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #333300 71.6%, #333333 21.6%, #330000 6.8%
Colours from the back: #333300 100%

  PASS has something to see: 1 meshes
  PASS length about 0.24u: 0.22u
  PASS height about 0.22u: 0.24u
  PASS depth about 0.11u: 0.113u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.001u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 1: 1
  PASS triangles at most 8000: 1936
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 21.6%

Pictures: .cache/object/face-ear/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)
  PASS reads as an ear: answered "an ear" all 2 times, choices shuffled (plans/qwen/objects/out/face-ear-r1-view1/probe-1.png)
  PASS taller than wide: answered "yes" all 2 times, choices shuffled (plans/qwen/objects/out/face-ear-r1-view1/probe-2.png)
```
picture question: ## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture) (view group 1)
```
## Describe it: FAIL (a fresh model described the five views without the brief: "dark round disc with C-shaped rings on one face")
  seen: main body: thick flat circular/oval disc, dark brown to near-black, glossy, plain smooth back
  seen: outer ring: lighter brown tubular C-shaped band, lying flat on the front face, gap on the right
  seen: inner arc: thinner dark C-shaped arc inside the outer ring, gap on the right
  seen: centre: flat dark circular recessed area inside the arcs
  odd: rings appear only on one face, back is completely blank
  odd: inner arc duplicates the outer ring at a smaller size
  odd: both arcs are open on the right side
  FAIL looks like something else: round disc, not a taller-than-wide ear shape
  FAIL has what a real one doesn't: C-shaped outer ring on the front face
  FAIL has what a real one doesn't: inner C-shaped arc on the front face
  FAIL missing: smooth dome front 0.18u across
```
Describe it: FAIL (a fresh model described the five views without the brief: "dark round disc with C-shaped rings on one face")
