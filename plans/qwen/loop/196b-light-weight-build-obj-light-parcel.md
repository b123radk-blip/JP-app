# Loop: 196b-light-weight-build-obj-light-parcel.md

Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking low; repair rounds --thinking high.

Started 2026-12-22T02:25:32.561Z at 0d84a34.

## Round 1: Qwen makes the light-parcel
pi (glimmer-basalt-mix): 0 after 0.3 min.
```
## Object light-parcel: length 0.199u (x), height 0.163u (y), depth 0.157u (z); 3 meshes (draw calls), 98 triangles; about 66 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #cc9966 74.6%, #cc3333 19.2%, #ffffcc 3%, #999999 1.4%, #666666 0.7%, #cccccc 0.3%
Colours from the back: #cc9966 89.7%, #cc3333 10.3%

  PASS has something to see: 3 meshes
  PASS length about 0.191u: 0.199u
  PASS height about 0.159u: 0.163u
  PASS depth about 0.148u: 0.157u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0.001u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 3: 3
  PASS triangles at most 8000: 98
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 19.2%

Pictures: .cache/object/light-parcel/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)
  PASS reads as a parcel: answered "a cardboard parcel tied with ribbon" all 2 times, choices shuffled (plans/qwen/objects/out/light-parcel-r1-view1/probe-1.png)
  PASS ribbon cross shows: answered "yes" all 2 times, choices shuffled (plans/qwen/objects/out/light-parcel-r1-view1/probe-2.png)
```
picture question: ## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture) (view group 1)
```
## Describe it: PASS (a fresh model described the five views without the brief: "brown cardboard box with red ribbon")
  seen: main body: large roughly cubic rectangular box, flat tan/light-brown cardboard, filling most of each panel
  seen: red bands: bright red flat bands wrapping vertically and horizontally around the box, crossing in a plus on front and back, short ends sticking out past the sides
  seen: label: small white rectangle on lower-left of front face with dark grey horizontal lines and a black barcode strip along the bottom
  seen: base edge: very thin dark brown strip along the bottom of the box
  odd: ribbon bands stick out past the sides instead of sitting flush
  odd: no lid, handle, tape, opening or other detail on the box
  odd: label only on the front; all other faces plain
```
Describe it: PASS (a fresh model described the five views without the brief: "brown cardboard box with red ribbon")
## Outcome: OBJECT DONE (round 1) (0.6 min, 0 Opus calls)
