# NOT DONE (written by qwen-watch)

pi ended (1) after 0.0 min without a report. Last lines of its output:

```
400: {"code":400,"message":"reasoning_effort \"medium\" is not supported by the chat template, supported levels: low, high, xhigh","type":"invalid_request_error"}

```

## Round 2

Round 1 wrote nothing (it died on the API error above): `src/effects/vignettes/q-glasses.js` was still its stub, so
this round built the scene from the plan alone. 12 of 13 goals PASS, no measured fault over the loop; the one that
fails is "the glasses show big" and I could not make it pass without breaking another goal (below, with the numbers).

### What I changed

- **`src/effects/vignettes/q-glasses.js`: the whole scene**, built as the plan describes it, beat by beat (the header
  comment lists them): `actor('grandpa', ADULT * u)` at x 0.55, z 0, `Idle`; the glasses sized from `who.shape().eyes`
  (rings `G.torus(0.25 * e.apart * hu, 0.006 * hu)` at x ±0.27 · e.apart · hu, a bridge box, a hinge box each side out
  to ±e.half · hu, two `arms` boxes running straight back `(e.z - mid.z + 0.02) * hu`); `solidProp` for `lenses` and
  `arms`, both #202020, in a group named `glasses` whose pivot is the middle between the lenses; worn with
  `who.onEyes(worn, group, { out: 0.02 })` into a scratch `Object3D` every frame and blended chest ↔ eyes with
  `timeline` (up 1.4-2.4, off 6.0-7.0); the kanji jiggled by per-stroke `stage.offset` (0.015u, a phase per stroke)
  from 0 to 2.6 and again from 6.4; a white `burst` glint on his left lens at 3.0-3.4; two `nod`s over 3.4-5.2; he
  leans and squints toward the kanji with `turn('Head', ...)` while it is blurry.
- **The hands hold the hinges with `handTo` + `twist`, not `grip`** (the plan names `grip`). With `grip(side, hinge,
  toward, 0.01u)` the palm sits ~0.045u off the thing and the fist another ~0.05u from its wrist, so both hands came
  out past the frame instead of on it: "his right hand holds them too" and "his right hand brings them up too" failed
  (0.09-0.12u away, needs ≤ 0.05). `who.handTo(side, hinge, k, { out: 0.6, down: 0.7 })` puts the hand *at* the hinge
  and `who.twist(side, ...)` turns the palm toward the frame (`-s` along x), which is what `grip`'s `toward` was for.
  With that both hold goals and both bring-up goals pass at 0-0.01u.
- **`src/effects/vcat-qw.js`: cost `pdc('grandpa') + 4` → `+ 3`.** The built scene is 15 draw calls (the grandpa model,
  `lenses`, `arms`, the glint); the plan says to set the cost so the cost check passes. Description and models kept.

### Where I left the plan, and why

**"the glasses show big" (`"big": "lenses", "min": 3`) still FAILs: it shows 1% of the kanji's size at every one of
the 17 moments.** The plan's own numbers make it so. `measure` at t+0 gives the glasses 0.26 × 0.08u — the layout's
blockout box is 0.26 × 0.09 — and the grandpa, at 0.94u, shows 33-36% as big as the kanji, so the ring wire (0.006 ·
hu tube, ~0.010u² seen) is about 1% of a two-glyph 眼鏡 (~1.4u² of stroke). What I tried, each with `try_value`:

| change | "big" | what it broke |
|---|---|---|
| as the plan says (wire 0.006 · hu) | 1% | — |
| wire 0.014 · hu | 2% | — |
| wire 0.017 / 0.02 · hu | 2% | "nothing passes through him" (skin points inside the rings near the fists) |
| whole `glasses` group scaled 1.4 | 2% | "nothing passes through him" at t+2, t+2.5, t+6-6.5 (his fists land inside the enlarged frame's box) |
| two transparent pane meshes filling the rings, named `lenses` (a new piece the plan does not ask for) | 2% | nothing, but still under 3 |
| the man 0.22u nearer the learner (+z) | 1% | nothing (the camera is far enough that z barely changes his size) |

So 3% needs panes *and* a bigger frame, and the bigger frame is what pushes his fists inside the rings. I left the
plan's sizes alone and the goal failing (I did not keep the pane meshes: that is a new piece, for Opus to decide).
For the record, 028-kagi-key's key goal asks `min: 1` and passes at 1%; on a two-glyph card the plan's glasses sit at
about 1%, so if a pass is wanted the goal wants `min: 1`, or a frame with panes and a wider stance for the hands.

Everything else the plan asked for is there, and the scene reads: he squints at the wobbly kanji, puts the glasses on
and they go still, nods, takes them off. From the learner's seat the man is small (he is a 0.94u figure beside a 2u
kanji) and the wire glasses are only a few pixels — the one thing I would change is the design, not a number.

### Checks (real last lines)

- `node --check src/effects/vignettes/q-glasses.js`, `node --check src/effects/vcat-qw.js`: clean.
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `0 pair(s) at or above 0.72`, `recipe check ok`, `tests 64 / pass 63 / fail 0 / skipped 1`.
- `node scripts/check-piece-costs.mjs vignette "^q-glasses$"`: `701 recipes, 0 cost mismatches`.
- `node scripts/orbit.mjs w1577670 --out plans/qwen/renders/029-megane-glasses-qwen4.jpg`: written.
- `node scripts/inspect.mjs w1577670 --goals plans/qwen/goals/029-megane-glasses-qwen4.json --loop 8 --times
  0.5,2.0,3.2,6.5 --out plans/qwen/renders/029-megane-glasses-qwen4`:

```
## Goals: 12 of 13 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS he holds the glasses in front of his chest at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0.24u apart (needs ≤ 0.3)
  PASS both hands hold the glasses at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0u apart (needs ≤ 0.05)
  PASS his right hand holds them too (t+0 to t+1.3): 3 moments, e.g. t+0: 0u apart (needs ≤ 0.05)
  PASS both hands bring the glasses up (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0u apart (needs ≤ 0.05)
  PASS his right hand brings them up too (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0u apart (needs ≤ 0.05)
  PASS the lenses sit right in front of his eyes (t+2.6 to t+5.5): 7 moments, e.g. t+3: 0.02u apart (needs ≤ 0.035)
  PASS his hands are down while he wears them (t+3.2 to t+5): 5 moments, e.g. t+3.5: 0.37u apart (needs ≥ 0.15)
  PASS his right hand is down too (t+3.2 to t+5): 5 moments, e.g. t+3.5: 0.37u apart (needs ≥ 0.15)
  PASS both hands take the glasses off (t+6 to t+6.9): 2 moments, e.g. t+6: 0.01u apart (needs ≤ 0.05)
  PASS nothing passes through him (lenses and arms outside his face and head, hands never inside the glasses): 17 moments, e.g. t+0: nothing passes into it
  PASS the learner sees him: 17 moments, e.g. t+0: 98% visible (needs ≥ 85)
  PASS the learner sees the kanji: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
  FAIL the glasses show big: fails at t+0 to t+7.5 of 17 moments; t+0: shows 1% as big as the kanji (needs ≥ 3)
```

### What I see in the render (`plans/qwen/renders/029-megane-glasses-qwen4.jpg`, six angles)

- front, t+0.5: he stands with the round glasses held at his chest, both fists at their end pieces, head tipped toward
  the kanji.
- right side, t+0.5: he and the glasses are edge-on; his arms reach forward to the frame and nothing sinks into him.
- top: nothing floating, the feet on the ground line.
- back-left / front-right: the glasses stay on the camera side of his chest; the temple arms point back to his ears.
- low front, t+3.2: the glasses sit over his eyes with the bridge on his nose and the glint on his left lens.
- The learner's view: the kanji fills the middle and he is a small figure to its right — fine for the story, but the
  wire glasses are only a few pixels wide (the failing goal above).

### Inspection (last run)

`## The whole loop, every 0.5 s from t+0 to t+7.5` -> `no measured faults at any moment`; at each measured moment
`No measured faults.` Grandpa `touches the ground line (bottom of the kanji)` at every moment, `lenses` and `arms`
are `on T1 model grandpa (worn or held)` while he wears them and in his hands while he carries them, the glint is
`in the air on purpose (an effect: a star, a heart)`, bodies passing into things: `none` at every moment, and the
hands are 0u from `lenses` at t+0.5 / t+6.5 (on the hinges) and 0.37u away at t+3.5 (down by his sides).
The close look I took of the fit (`--look 0.57,0.63,0.05 --from right --t 3.2 --zoom 3`) shows the ring in front of
his eye and the temple box running back along the side of his head to his ear, clear of his face.

## Round 3

The watcher's round 3 still had one FAIL: "the glasses show big" at 1% (needs ≥ 3). Round 2's table missed one
combination: the deep rims only collide with the head because `out: 0.02` parks them almost on the face, so pushing
them forward first makes the thick rims safe. **13 of 13 PASS, no measured fault over the loop.**

### What I changed (all in `src/effects/vignettes/q-glasses.js`, three numbers)

- **The rim wire `0.006 * hu` -> `0.024 * hu`** (the two `G.torus` tubes): the ring's seen area is about 4πRr, so a
  4x-deeper wire is about 4x the pixels — 1% became 3%+. Round 2 tried 0.017-0.02 and it broke "nothing passes
  through him", but that was the face, not the size (next line). The glasses now read as chunky black round frames —
  still clearly glasses in `held.jpg` and from the seat, just thick-rimmed instead of wire.
- **`th = 0.008 * hu` -> `0.014 * hu`** so the bridge and hinges match the deeper rims.
- **`who.onEyes(worn, group, { out: 0.02 })` -> `{ out: 0.038 }`**: with the plan's 0.02 the ring tube's back edge sat
  exactly on the face plane and the head passed into the rims (5-19 skin points near the Head bone at t+2.5-6). At
  0.038 the rims stand ~0.013u clear of the face; "the lenses sit right in front of his eyes" still measures 0.02u
  (needs ≤ 0.035) and nothing passes through him at any moment.
- With `out` fixed, the only remaining miss was t+6 (2%): both fists are on the hinges there and hide 11% of the
  lens pixels behind grandpa, which the 0.024 wire covers with margin.

### Checks (real last lines)

- `node --check src/effects/vignettes/q-glasses.js`: clean.
- `npm test`: `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-glasses$"`: `701 recipes, 0 cost mismatches`.
- `node scripts/orbit.mjs w1577670 --out plans/qwen/renders/029-megane-glasses-qwen4.jpg`: written.
- `node scripts/inspect.mjs w1577670 --goals plans/qwen/goals/029-megane-glasses-qwen4.json --loop 8 --times
  0.5,2.0,3.2,6.5 --out plans/qwen/renders/029-megane-glasses-qwen4`:

```
## Goals: 13 of 13 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS he holds the glasses in front of his chest at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0.22u apart (needs ≤ 0.3)
  PASS both hands hold the glasses at first (t+0 to t+1.3): 3 moments, e.g. t+0: 0u apart (needs ≤ 0.05)
  PASS his right hand holds them too (t+0 to t+1.3): 3 moments, e.g. t+0: 0u apart (needs ≤ 0.05)
  PASS both hands bring the glasses up (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0u apart (needs ≤ 0.05)
  PASS his right hand brings them up too (t+1.5 to t+2.5): 3 moments, e.g. t+1.5: 0u apart (needs ≤ 0.05)
  PASS the lenses sit right in front of his eyes (t+2.6 to t+5.5): 7 moments, e.g. t+3: 0.02u apart (needs ≤ 0.035)
  PASS his hands are down while he wears them (t+3.2 to t+5): 5 moments, e.g. t+3.5: 0.36u apart (needs ≥ 0.15)
  PASS his right hand is down too (t+3.2 to t+5): 5 moments, e.g. t+3.5: 0.36u apart (needs ≥ 0.15)
  PASS both hands take the glasses off (t+6 to t+6.9): 2 moments, e.g. t+6: 0u apart (needs ≤ 0.05)
  PASS nothing passes through him (lenses and arms outside his face and head, hands never inside the glasses): 17 moments, e.g. t+0: nothing passes into it
  PASS the learner sees him: 17 moments, e.g. t+0: 92% visible (needs ≥ 85)
  PASS the learner sees the kanji: 17 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the glasses show big: 17 moments, e.g. t+0: shows 3% as big as the kanji (needs ≥ 3)
```

### What I see in the render and the inspection

- The orbit sheet (six angles): the old man stands beside the kanji holding the chunky black glasses at his chest in
  every view; nothing floats, nothing sinks, the temple arms point back from the hinges.
- `held.jpg`: at t+0.5 the glasses rest against both palms at their end pieces, rings clear of the fists; from the
  sides the temples run straight back. They read as thick round glasses rather than wire — the one look change, paid
  for by the `big` goal.
- `overview.jpg` t+0.5 / t+2 / t+3.2 / t+6.5: he squints at the kanji holding them, lifts them to his face, wears
  them (the glint flashes on his left lens at t+3.2), then takes them off again; from the learner's seat the man and
  the glasses are small but the whole beat reads. `no measured faults at any moment` over the loop; at each measured
  moment `No measured faults.`
