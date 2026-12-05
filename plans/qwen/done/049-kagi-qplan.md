# Report: 049-kagi-qplan.md (鍵, word card w1260490, scene `q-key-door-qp`)

## What I changed

- **`src/effects/vignettes/q-key-door-qp.js`** — it was a stub (a one-line `SCENES` entry that built nothing), so I
  replaced it with the scene the plan describes. The beat-by-beat comment block is at the top of the file.
  - the actors and props, named exactly as the plan's table: `who = actor('guy3', ADULT * u)` with
    `group.position = (B.maxX + 1.16u, floor, 0.18u)`, `rotation.y = -20°`, `pose('Idle', t)` first every frame and
    `bow(0.15)` ramping in 1.2-1.8 and back out 3.2-3.4; one `frame` mesh (the wall left, the wall right and the lintel,
    `#5b6470`, standing on the ground line); `doorway` (`0.40 x 1.12 x 0.02`, `#ffcf7a`, glow 0.95, behind the door the
    whole loop); one **hinge** group at `(B.maxX + 0.46u, floor, 0)` — `hinge.userData.moves = 'its hinge swings it open
    and back'` — holding `door` (`0.40 x 1.12 x 0.05`, `#8a5a30`, offset +0.20u in x), `lock` (`0.06 x 0.10 x 0.02`,
    `#1a1208`, on the door's front face at x 0.81u, y 0.55u) and `knob` (`G.sphere(0.028u)`, `#c9a227`, x 0.82u under
    the lock); `hinge.rotation.y = -70 * (T.open - T.shut) * PI / 180`.
  - `key` is one `solidProp` (`#e8b32a`): a `G.torus` bow (outer r 0.075u) above, a shaft below and two teeth at the tip,
    **0.43u long with its own middle at its origin** so every beat can name the key by its middle. Its position is the
    plan's path as one lerp chain — `up (0.86, 0.70, 0.34) → inLock (0.81, 0.55, 0.25) → out (0.88, 0.55, 0.34) →
    shown (0.86, 0.68, 0.34) → up` — and its rotation is set every frame: `Rx(flat * 90°)` puts the shaft along −z for
    the insert, and a quarter turn about the key's **own shaft** (`Ry(-90° * T.turn)` inside the flat rotation, i.e.
    world −z while it is in the lock, the plan's `rotation.z → -90°`) while it is in the lock; the turn comes back with
    `T.pull`, so the key looks as it started at the wrap.
  - the hold: `who.grip('R', group.localToWorld(GRIP), TOWARD, r, 1)` with `GRIP = mid + BOW * (-0.04u)` (the fist on
    the shaft 0.04u below the key's middle, so the bow is beyond the fist and the ring never enters it), `TOWARD` from
    the hand to the key and `r = 0.03u`. `who.hold` is never called — the key's position and rotation are the plan's
    path, and `grip` puts the palm against the shaft.
  - `const T = timeline(v, { insert: [0.9, 0.9], turn: [1.8, 0.8], pull: [2.6, 0.6], show: [3.2, 0.6], open: [3.6, 1.0,
    'out'], bring: [5.6, 0.8], shut: [5.6, 1.0, 'out'] })` and `const v = A.u < 0 ? 0 : A.v`, so nothing moves while the
    strokes draw and the last frame is the first. `bring` is my name for the plan's "5.6 to 6.4 his hand brings the key
    back down"; it is the only beat name the plan does not give, and it is the 5.6-6.4 hand move.
- **`src/effects/vcat-qw.js`** — the `q-key-door-qp` line only: `pdc('guy3') + 8` → `+ 6`. The description and the model
  list are unchanged, as the plan says. The cost check wants the built cost: the scene builds 20 dc (guy3 14 + 6).

## Where I left the plan, and why

Three numbers differ from the plan's table. All three came from the fault list, and `try_value` measured each before I
kept it; every goal in the plan passes either way.

1. **the knob's height: y 0.42 → 0.475.** With the plan's 0.42 the ball's top is at 0.448 and the lock plate's bottom
   at 0.50, so the inspection calls the lock plate `FLOATS ABOVE mesh knob (gap 0.05u)` — the plan's own list of faults
   the built scene must not have. Raising the ball 0.055u makes `lock` **touch** `knob` (`gap 0u`), which is what a
   lock plate with its handle under it looks like. The plan says the knob is "not measured by any goal", so nothing else
   moves; `seat` and `held.jpg` still read it as a handle on the door.
2. **the shaft's cross-section: `0.05 x 0.035` → `0.036 x 0.03`.** With the plan's shaft the whole loop carried
   `guy3 PASSES INTO key: 20 skin points inside it, near the bones FistR` (and 21 at t+3.5) — the plan lists exactly
   this as a blockout fault the built scene must not have ("the fist inside the key … yours grips the shaft with the
   palm against it"). Measured with `try_value`: a thinner shaft with the corrected grip direction (3 below) takes the
   fist fault to **zero points at every moment**, and leaves 6 forearm points at t+3.5 only. The key is 10% of the
   kanji's size instead of 11% (goal ≥ 7), and a 0.036u shaft on a 0.43u key reads as a key, not a bar.
3. **which side of the shaft the fist is on, and therefore `grip`'s `toward`: +x, not −x.** My first build had
   `TOWARD = (-1, 0, 0)`, which puts the fist on the man's side of the shaft with its palm facing *away* from the key —
   the back of the paddle pressed into the shaft, hence fault 2 above. `grip`'s `toward` is the direction from the hand
   to the thing (`model-kit.js`: "the hand reaches so its palm faces `toward` … from the hand to the thing"), so the
   hand belongs on the door's side (−x of the shaft) and `TOWARD = (1, 0, 0)`. Measured, with the plan's shaft: 20 →
   5 points at t+1.5 and 21 → 9 at t+3.5; with the plan's shaft and the thin one: 0 at the fist, 6 at the forearm.
   The learner's view did not suffer: the key is 97% visible while held up (goal ≥ 70) and the man 97% (goal ≥ 85).

I tried and rejected, all reverted: `r` 0.035 / 0.045 / 0.06 (the palm moves off the shaft, `touches` fails at
t+3.25 at 0.031u against ≤ 0.03); `TOWARD = (0, 0, -1)` (the hand comes in front of the key: `big` 11% → 7%,
`sees the key` 97% → 64% FAIL, and the forearm and head cross the key); `grip` opts `{ out: -0.35, down: 1.3 }`
(the elbow out and low: 3 faults → 5, `big` 11% → 7%).

Nothing else in the file is my invention: every position, size, colour and beat is the plan's.

## Checks (the real last lines of each)

- `node --check src/effects/vignettes/q-key-door-qp.js` and `node --check src/effects/vcat-qw.js`: nothing printed.
- `npm test`:
```
ℹ tests 75
ℹ pass 74
ℹ fail 0
ℹ skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
- `node scripts/check-piece-costs.mjs vignette "^q-key-door-qp$"`:
```
707 recipes, 0 cost mismatches
```
- `node scripts/orbit.mjs w1260490 --times 0.5,2.2,5.0 --out plans/qwen/renders/046-kagi.jpg`: wrote the sheet.
- `node scripts/inspect.mjs w1260490 --goals plans/qwen/goals/049-kagi-qplan.json --loop 8 --times 0.5,2.2,5.0 --out
  plans/qwen/renders/046-kagi`: exit 0; report and pictures in `plans/qwen/renders/046-kagi/` (`overview.jpg`,
  `faults.jpg`, `people.jpg`, `held.jpg`), the learner's-seat tiles in it at t+0.5, t+2.2 and t+5.

### Goals (pasted from `check_goals`, the last run: 20 of 20 PASS)

```
## Goals: 10 of 10 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS the key shows big when he holds it up (t+0 to t+0.9): 2 moments, e.g. t+0: shows 10% as big as the kanji (needs ≥ 7)
  PASS the learner sees the key in his hand (t+0 to t+0.9): 2 moments, e.g. t+0: 97% visible (needs ≥ 70)
  PASS his right hand is at the lock while the key is in it (t+1.7 to t+2.7): 2 moments, e.g. t+2: 0.18u apart (needs ≤ 0.3)
  PASS the key is out of the lock before the door moves (t+3.4 to t+3.6): 1 moments, e.g. t+3.5: 0.12u apart (needs ≥ 0.1)
  PASS nothing passes into the man (the key in his hand is his, not a fault): 16 moments, e.g. t+0: nothing passes into it
  PASS nothing passes into the key: 16 moments, e.g. t+0: nothing passes into it
  PASS the learner sees the man: 16 moments, e.g. t+0: 97% visible (needs ≥ 85)
  PASS the warm doorway shows behind the open door (t+4.6 to t+5.6): 2 moments, e.g. t+5: 37% visible (needs ≥ 30)
  PASS the learner sees the kanji: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the door shows big: 16 moments, e.g. t+0: shows 128% as big as the kanji (needs ≥ 12)

## Snaps (a part that jumps in one frame; checked every 0.03333 s from t-0.5 past the loop's wrap)
  none: everything moves smoothly, through the wrap and the strokes finishing

## Motion goals: 9 of 9 PASS
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS nothing slides by itself: a thing lying on the ground moves along it only while something moving pushes it
  PASS the body works with the hands: a long move of a held thing comes with the hips or chest moving
  PASS tools go and come back: a held tool used in strokes returns between them
  PASS the key goes into the keyhole (t+0.9 to t+1.8): key moves away 0.09u (needs ≥ 0.08; all of it: down 0.15, away 0.09, left (toward the kanji) 0.05)
  PASS the key turns a quarter turn in the lock (t+1.8 to t+2.6): key turns 90° (needs ≥ 60)
  PASS the key stays in the lock while it turns (t+1.9 to t+2.5): key drifts up to 0u and turns up to 82° (needs ≤ 0.02u, ≤ 90°; worst near t+2.5)
  PASS the door swings open (t+3.6 to t+4.6): door turns 70° (needs ≥ 60)
  PASS the door swings shut again before the loop ends (t+5.6 to t+6.6): door turns 70° (needs ≥ 60)

## Seat goals: 1 of 1 PASS
  PASS his right hand holds the key the whole time (t+0 to t+8): 33 moments, e.g. t+0: 0.008u from skin to surface (8 of 475 skin points within 0.01u); to meet the hand the key would move 0.007u left (needs ≤ 0.03)

## Code check: src/effects/vignettes/q-key-door-qp.js (scene q-key-door-qp): 0 errors, 0 warnings
  nothing found
```

### The beat timeline against the plan's beat list (`motion`, loop 8)

```
  guy3, frame, doorway: still
  guy3 head: t+1.2-1.8: moves toward you 0.04; tips (about the left-right axis) 10° | t+3.2-3.4: moves away 0.03; tips 10°
  guy3 right hand: t+0.97-1.8: moves away 0.1, down 0.09; rolls 51° | t+2.63-3.77: moves toward you 0.1, up 0.07; rolls 53° | t+5.83-6.07: moves out and back (up to 0.01u)
  guy3 left hand: t+1.57-1.77 / t+2.17-2.73 / t+3.1-3.4 / t+6.43-6.77: idle breathing, up to 0.01u
  door, lock, knob: t+3.6-4.33: turns (about the up axis) 69° | t+5.6-6.37: turns (about the up axis) 69°
  key: t+0.93-3.8: moves out and back (up to 0.18u, 120°)
```

- **0-0.9 idle**: `guy3, frame, doorway: still`; the key's middle measures [0.86, 0.70, 0.34] at t+0.5 — the plan's
  start point exactly, bow up, shaft hanging down ✓
- **0.9-1.8 the key into the lock**: the right hand `t+0.97-1.8: moves away 0.1, down 0.09` and the key goal measures
  0.09u away / 0.15 down in the window ✓; at t+2.5 the key is flat (its box 0.05 x 0.15 x **0.43**, the shaft along z)
  with its middle at [0.81, 0.55, 0.25] — the plan's point — and its tip 0.015u into the lock's face, not through the
  door ✓
- **1.2-3.2 he leans in**: `guy3 head … tips 10°` at t+1.2-1.8 (the plan's `bow(0.15)`) ✓
- **1.8-2.6 the turn**: `the key turns 90°` (goal), the key `drifts 0u` while it turns, and from the seat its top is
  `72° toward you` at t+2.5 — the quarter turn is visible, not a spin the learner misses ✓
- **2.6-3.2 he pulls it out, the door not yet moving**: the hand `t+2.63-3.77: moves toward you 0.1` starts at 2.63,
  the door's first turn is at 3.6, and `the key is out of the lock before the door moves` PASSes at t+3.5 (0.12u apart)
  ✓
- **3.2-3.8 he shows the key and straightens up**: the head `t+3.2-3.4: moves away 0.03; tips 10°` back (un-bows) and
  the key reaches [0.87, 0.61, 0.33] on its way to (0.86, 0.68) ✓
- **3.6-4.6 the door swings open**: `door, lock, knob: t+3.6-4.33: turns 69°` (70° by goal; the lock and knob turn with
  it because they are children of the hinge — the blockout's "lock and door disagree mid-swing" fault cannot happen) ✓
- **4.6-5.6 hold**: no line for the door or the key in that window; only `Idle` breathes on the left hand ✓
- **5.6-6.6 the door swings shut**: `t+5.6-6.37: turns 69°` back, nobody touching it ✓
- **5.6-6.4 the hand brings the key down, 6.4-8 idle**: the right hand's last line is `t+5.83-6.07: up to 0.01u` — the
  plan's own path ends at (0.86, 0.70), 0.02u above the shown point (0.86, 0.68), so this beat is a small move by
  design; the key and the hand are back at their t 0 values at t 8 and the wrap has no snap ✓

### `seat` (what the learner sees, t+0.5 / 2.2 / 3.5 / 5)

- the kanji is 100% visible at every moment; the meaning label is under it and nothing of the scene is under it (the
  scene's left edge is x 61.7 of 100, the label ends at x 57.7).
- the man is 1.5 kanji widths right of the kanji's middle at 119% of its height (the plan's reach rule: within about
  1.5 glyph widths, actors about a glyph tall) and 97% visible; his face shows 85-88%.
- the door is 128% of the kanji's height and 92-97% visible; the warm `doorway` shows **1%** while the door is shut and
  **35%** at t+5 (goal ≥ 30) — the door hides it until it opens, as the plan wants.
- the key shows 50% of the kanji's height on the picture at t+0.5 (10% of the kanji's box area, goal ≥ 7) and 100%
  visible; at t+2.2 it is 72% visible (his arm crosses the lock as it goes in) and at t+2.5 its face is turned 72°
  toward the learner, so the quarter turn reads.
- `touches key: guy3 right hand`: 0.005-0.01u from skin to surface at all four moments — the key rests against the
  palm, never inside the fist (also `held.jpg` tiles 1-3 from three sides).

## What I see in the render (`plans/qwen/renders/046-kagi.jpg`, six angles at t+0.5, 2.2, 5)

- **front**: t+0.5 a man right of the big 鍵 at a closed brown door in a grey wall, holding a golden key up by its ring;
  t+2.2 he is leaned in, the key's bow at the lock on the door's front face; t+5 the door is swung open and the doorway
  is a warm yellow panel behind it. The story reads without the label: man, key, lock, open door, light.
- **right side**: he is turned −20° toward the door with the key in front of him; the wall's thickness and the lintel
  are visible, his feet are on the ground line, nothing floats. At t+5 the open door's edge and the light show.
- **top**: the key and the fist over the door's plane; at t+2.2 the key lies along −z into the lock and at t+5 the door
  has swung toward the learner, the light slab visible in the opening. No part inside another.
- **back-left**: the wall's back with the doorway light filling the opening (the light slab is behind the wall plane, so
  from behind it is in front of the door — only a review camera sees this; from the learner's seat the door hides it,
  1% until it opens). No fault in the learner's view.
- **front-right**: the kanji and the scene side by side, the key between him and the door; at t+5 the open door and the
  light. The scene does not reach past the preview's edge.
- **low front**: from below, the man, the door and the key; at t+5 the light spills through the opening. Feet on the
  ground line.
- The orbit sheet's framing cuts the kanji in some tiles (review camera only). The learner's tiles in `overview.jpg`
  are the ones that matter and they show 鍵 with the door scene to its right at all three moments.
- **Would a child say the word means "key"?** Yes: the only thing he can act out is a man with a key opening a locked
  door — the key is the biggest prop besides the man, it goes into a lock on the door, and the door opens onto light.

## Inspection (the last run's POSSIBLE FAULTS lines)

```
POSSIBLE FAULTS (each has close-ups on the faults sheet, at its worst moment):
  - T6 mesh knob (orange #c9a227): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.45u)
  - T1 model guy3 PASSES INTO mesh key (yellow #e8b32a): 6 skin points inside it, near the bones LowerArmR
  - T5 mesh lock (black #1a1208): SUNK INTO mesh key (yellow #e8b32a) (gap -0.03u)      (t+2.5 only)
```

- **`knob FLOATS ABOVE the ground line (gap 0.45u)`** — not a fault: the knob is a fitting on the *door's front face*,
  0.45u up, and the inspector only ever looks for something *under* a thing. It touches what it is on: at every moment
  `T5 mesh lock: touches T6 mesh knob` (the raise in deviation 1 above) and both are children of `hinge`, so they move
  with the door (`door, lock, knob: t+3.6-4.33: turns 69°` moves all three together). The plan's own note covers the
  lintel of the doorway the same way ("a 'high in the air' line for the lintel in an inspection is fine").
- **`guy3 PASSES INTO key: 6 skin points inside it, near the bones LowerArmR`** — one moment only (t+3.5, while the key
  is on its way up to the show pose), 6 points where the fault bar is 4: his forearm has to reach past the key to the
  fist on the door's side of the shaft, and it grazes the shaft's edge for that one moment. The fist itself is clean at
  every moment now (deviation 2/3), `Bodies passing into things: none` at t+0.5, t+2.5 and everywhere else but this,
  and the close-up (`faults.jpg` tile at t+3.5, `held.jpg`) shows the hand on the shaft, not in it. I could not clear
  the last 2 points without moving the hand to the front of the key, which costs the key 11% → 7% and breaks
  `the learner sees the key in his hand` (measured above).
- **`lock SUNK INTO key (gap -0.03u)` at t+2.5** — this one the plan *wants*: "the shaft points away from the learner
  (−z), level, at the lock's height, its tip at the lock's face (at most 0.02 inside)". The key's tip is 0.015u into
  the lock plate, and the inspector measures the plate's bottom edge against the key's solid, so it reports the plate
  as 0.03u sunk into the key. It is the picture of a key in a lock; the plan's goal `the key stays in the lock while it
  turns` measures the same contact as a PASS (drift 0u).
- Everything else in the report is clean: `T1 guy3`, `T2 frame`, `T3 doorway`, `T4 door` all `touch the ground line`;
  `T7 key: is on T1 model guy3 (worn or held)`; hands — the right hand 0-0.01u from the key and 0.18-0.21u from his
  shoulder (the plan's comfortable reach, arm 0.31u), the left hand at his side; `the kanji 100% visible` and
  `guy3 97-100% visible` from the seat at every measured moment.