# Loop: 206b-face-build-obj-hood.md

Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high): pi --provider glimmer-basalt --model glimmer-unbound --thinking low; repair rounds --thinking high.

Started 2026-12-22T06:23:31.995Z at 3e996c4.

## Round 1: Qwen makes the hood
pi (glimmer-basalt-mix): 0 after 0.4 min.
```
## Object hood: length 0.53u (x), height 0.45u (y), depth 0.572u (z); 1 mesh (draw calls), 952 triangles; about 90 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #006666 83.6%, #003333 10.2%, #339999 6.2%
Colours from the back: #006666 83.6%, #003333 10.2%, #339999 6.2%

  PASS has something to see: 1 meshes
  PASS length about 0.5u: 0.53u
  PASS height about 0.45u: 0.45u
  PASS depth about 0.54u: 0.572u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 952
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 10.2%

Pictures: .cache/object/hood/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
```
## Picture questions: 1 of 2 PASS (the word hidden; a model that sees only the picture)
  FAIL reads as a hood: asked "What is this object?" with the word hidden, the model said "a metal helmet" (A smooth domed teal cap with a band and flat base looks like a metal helmet, with no brim, folds, or hood opening visible.); then "a metal helmet" (The rigid domed shape with a band and flat base resembles a metal helmet rather than a hat, hood, towel, or bag.); wanted "a hood" (look at plans/qwen/objects/out/hood-r1-view1/probe-1.png: make the hood unmistakable from the learner's seat: its outline, its size, what it does, then run probe again)
  PASS no front hole: answered "no" all 2 times, choices shuffled (plans/qwen/objects/out/hood-r1-view1/probe-2.png)
```
picture question: ## Picture questions: 1 of 2 PASS (the word hidden; a model that sees only the picture) (view group 1)
## Round 2: Qwen fixes the hood
pi (glimmer-basalt-mix): 0 after 1.3 min.
```
## Object hood: length 0.544u (x), height 0.52u (y), depth 0.588u (z); 1 mesh (draw calls), 2132 triangles; about 93 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #009999 87.4%, #003333 9.6%, #33cccc 3%
Colours from the back: #009999 87.4%, #003333 9.6%, #33cccc 3%

  PASS has something to see: 1 meshes
  PASS length about 0.5u: 0.544u
  PASS height about 0.45u: 0.52u
  PASS depth about 0.54u: 0.588u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 2132
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 9.6%

Pictures: .cache/object/hood/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)
  PASS reads as a hood: answered "a hood" 2 of 3 times (split, settled by a third), choices shuffled (plans/qwen/objects/out/hood-r2-view1/probe-1.png)
  PASS no front hole: answered "no" all 2 times, choices shuffled (plans/qwen/objects/out/hood-r2-view1/probe-2.png)
```
picture question: ## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture) (view group 1)
```
## Describe it: FAIL (a fresh model described the five views without the brief: "teal pleated bell-shaped dome / cap")
  seen: wide flared pleated lower body: bell/truncated-cone shape, teal-green, vertical ridges, widest at bottom
  seen: thin flat dark navy/black rim: horizontal underside along the bottom edge
  seen: smooth hemispherical dome cap: teal-green, centred on top
  seen: thin light teal ring/band: horizontal line separating dome from pleated body, with small dark dashes/notches along it
  odd: no handle, opening, or other feature — just pleats and a dome
  odd: dark underside suggests a hollow interior but no opening is visible from the side
  odd: from above the object looks tilted, showing side and underside
  FAIL looks like something else: skirt is a flared bell/truncated cone widest at the bottom instead of a straight cylinder, reading as a cap/dome rather than a tall baggy hood
  FAIL has what a real one doesn't: vertical pleats/ridges on the skirt body
```
Describe it: FAIL (a fresh model described the five views without the brief: "teal pleated bell-shaped dome / cap")
## Round 3: Qwen fixes the hood
pi (glimmer-basalt-mix): 0 after 0.9 min.
```
## Object hood: length 0.516u (x), height 0.52u (y), depth 0.557u (z); 1 mesh (draw calls), 1024 triangles; about 87 px wide at the learner's seat
Colours as the card shows it (share of the object's pixels, drawn flat): #009999 87.8%, #003333 8.8%, #33cccc 3.4%
Colours from the back: #009999 87.8%, #003333 8.8%, #33cccc 3.4%

  PASS has something to see: 1 meshes
  PASS length about 0.5u: 0.516u
  PASS height about 0.45u: 0.52u
  PASS depth about 0.54u: 0.557u
  PASS rests on y = 0: bottom at 0u
  PASS centred on its origin (x and z): middle at x 0u, z 0u
  PASS its own place and turn are zero: a scene can set them safely
  PASS draw calls at most 3: 1
  PASS triangles at most 8000: 1024
  PASS colours that show (3 or more, the second at least 4% of the object): 3 colours over 1.5%, the second 8.8%

Pictures: .cache/object/hood/views.png (open it and look: does each view show the thing, not a box?)
VERIFY COMPLETE: geometry passed
```
```
## Picture questions: 1 of 2 PASS (the word hidden; a model that sees only the picture)
  FAIL reads as a hood: asked "What is this object?" with the word hidden, the model said "a metal helmet" (The object is a smooth teal domed cylinder with a curved top and a dark base, matching a helmet rather than a bag, towel, hat with a brim, or hood.); then "a metal helmet" (The solid rounded-top, straight-sided dome with a band near the top looks like a metal helmet, not a wide-brimmed hat, hood, towel, or bag.); wanted "a hood" (look at plans/qwen/objects/out/hood-r3-view1/probe-1.png: make the hood unmistakable from the learner's seat: its outline, its size, what it does, then run probe again)
  PASS no front hole: answered "no" all 2 times, choices shuffled (plans/qwen/objects/out/hood-r3-view1/probe-2.png)
```
picture question: ## Picture questions: 1 of 2 PASS (the word hidden; a model that sees only the picture) (view group 1)
Watcher: kept round 2's version (the best of 3)
## Outcome: NOT DONE: 1 problems after 3 rounds (4.5 min, 0 Opus calls)
