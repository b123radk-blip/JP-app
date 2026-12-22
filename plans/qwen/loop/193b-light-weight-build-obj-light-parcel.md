# Loop: 193b-light-weight-build-obj-light-parcel.md

Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking low; repair rounds --thinking high.

Started 2026-12-22T01:17:45.745Z at b25d009.

## Round 1: Qwen makes the light-parcel
pi (glimmer-basalt-mix): 0 after 0.6 min.
```
## Object light-parcel: length 0.162u (x), height 0.159u (y), depth 0.132u (z); 3 meshes (draw calls), 940 triangles; about 67 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #ffffff 66.7%, #cc3333 29.7%, #9999cc 3.3%, #cc9966 0.2%
Colours from the back: #ffffff 68.5%, #cc3333 30.5%, #9999cc 0.8%, #cc9966 0.2%

  PASS has something to see: 3 meshes
  PASS length about 0.16u: 0.162u
  PASS height about 0.13u: 0.159u
  PASS depth about 0.13u: 0.132u
  PASS rests on y = 0: bottom at -0.001u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 940
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 29.7%

Pictures: .cache/object/light-parcel/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
```
## Picture questions: 2 of 3 PASS (the word hidden; a model that sees only the picture)
  PASS reads as a parcel: answered "a gift parcel" all 2 times, choices shuffled (plans/qwen/objects/out/light-parcel-r1-view1/probe-1.png)
  PASS ribbon shows: answered "yes" all 2 times, choices shuffled (plans/qwen/objects/out/light-parcel-r1-view1/probe-2.png)
  FAIL feather sticks out: asked "Is there a feather sticking out of the top?" with the word hidden, the model said "yes" (A thin light-colored feather-like protrusion sticks up above the top-right edge of the white box.); then "unclear: I cannot tell from the picture" (There is a tiny grey shape with a small protrusion at the top right, but it is too small and blurry to tell whether it is a feather.); then "unclear: I cannot tell from the picture" (A tiny indistinct grey shape with a thin tip peeks behind the top-right corner, but it does not clearly show feather features.); wanted "yes" (look at plans/qwen/objects/out/light-parcel-r1-view1/probe-3.png: at the learner's seat this does not show (feather sticks out): make that part bigger, prouder of the body, in a stronger colour, and on every side the picture shows, then run probe again)
```
picture question: ## Picture questions: 2 of 3 PASS (the word hidden; a model that sees only the picture) (view group 1)
```
## Picture questions: 0 of 1 PASS (the word hidden; a model that sees only the picture)
  FAIL feather sticks out: asked "Is there a feather sticking out of the top?" with the word hidden, the model said "no" (Views 1, 2, 5 and 6 show only a small grey lump and a thin stick on top, with no feather-like shape sticking up.); then "no" (View 1, view 2, and view 6 show only a small grey lump on top, with no feather sticking out.); wanted "yes" (look at plans/qwen/objects/out/light-parcel-r1-six-1/probe-1.png: at the learner's seat this does not show (feather sticks out): make that part bigger, prouder of the body, in a stronger colour, and on every side the picture shows, then run probe again)
```
six views of "feather sticks out": no view shows it
