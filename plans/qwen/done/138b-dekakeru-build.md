# Report: 138b-dekakeru-build.md

## What I changed
Two files, the ones the plan names.

**`src/effects/vignettes/q-go-out.js`** — the stub replaced by the scene (plan 138, card w1598550 出かける, loop 7 s).
Built to the plan's numbers:
- **the door and its wall**: a `hinge` group at `B.maxX + 0.30*u` on the floor; the leaf `solidProp(G.box(0.48, 0.95, 0.06,
  0.24, 0.475, 0), 0x8a5a30)` with its origin at the hinge so `hinge.rotation.y` swings it, and the gold knob
  `solidProp(G.sphere(0.02*u, 0.43*u, 0.52*u, 0.12*u), 0xf4c445)` on the same hinge. The wall pieces and the warm light
  (`0xffd27a`, emissive 1) are static boxes at the plan's places. `hinge.rotation.y = 75 * (T.open - T.shut)` deg.
- **the woman**: `actor('gal2', ADULT * u)`; her place and turn are a pure function of the plan's key table (linear
  between keys), her scale is `1 - inOut(v, 2.5, 0.35, 4.3, 0.45)` (leave by 2.85, back by 4.75), kept off zero
  (`Math.max(0.05, s)`) and the group hidden while it is too small to read, so the bones never go degenerate and the
  size never snaps 100% in one frame.
- **the handbag**: the library `OBJECTS['bag3'](u)` at its real size, named `bag`, a **child of her group** at the place
  that puts its origin at (1.08, 0.12, 0.44) when she stands at (0.92, 0.30) turned -40°, so it leaves and returns with
  her (the plan's "the bag is her child").
- **the beats**: `timeline(v, { reach, back, open, shut, walk, idle })`; `poseBlend('Idle', t, 'Walk', 0.3, T.walk - T.idle)`
  (never a hard clip switch); `alive` all loop with the two door-glances (`inOut` look windows 0.35-1.85 and 5.0-6.5 at
  the door's middle); the right hand grips the knob's live middle from 0.7 (rides it while the door opens, eases back by
  2.1) then one wave beside her head as she turns away; the left hand grips the bag's strap crown, off while she is out
  and back on from 4.6.

**`src/effects/vcat-qw.js`** — the stub catalog line replaced by the real one:
`'q-go-out': VM(pdc('gal2') + 3 + 4, '出かける (gal2): ...', ['gal2'])` (model listed, dc counted: gal2 + door/knob/wall/
light meshes).

## Where I left the plan, and why
One deliberate deviation, everything else is the plan as written.

1. **The door's open ease: the plan's `'out'` became the default `'smooth'`.** The plan gives
   `timeline(v, { open: [1.3, 0.4, 'out'], shut: [3.0, 0.6] })`. `'out'` (easeOutCubic) is *fastest at its start*, so the
   hinge's angular speed jumps 0 -> max in a single frame at t+1.3; the knob rides that hinge and the right hand grips
   the knob's live middle, so the hand inherited a 0.09u jump in one frame against ~0.02u on the frames around it — the
   motion check's `moves smoothly: no snaps` goal (which the plan's check order requires to say `none`) failed there.
   The default `'smooth'` (smoothstep: zero speed at both ends — the same ease the plan's own `shut` beat already uses)
   keeps exactly the plan's shape otherwise: 0 -> +75° over 1.3 -> 1.7, held open and lit until 3.0, shut 3.0 -> 3.6.
   With it the snap is gone and the hand still rides the knob (the seat `touches` goal passes at all four moments of its
   window, 0.013u at t+1.1). If Opus wants the `'out'` character back, the hand would have to stop tracking the knob's
   first frames (or the snap goal has to be waived); I chose the smooth ease because the plan's own goals demand no snaps.

Conventions the build follows (not deviations, but worth stating because the plan's numbers are scene-local):
- Every point handed to the kit (`look`, grip targets, grip radii) goes through `group.localToWorld(...)` /
  `group.getWorldScale(...)`, because the vignette group carries the kanji's place, turn and scale — the same convention
  as every other scene (`q-key-door.js`, `food-toast.js`, `h-correct.js`). Grip **radii are world units** (`0.02 * u * ws`).
- The knob's geometry is **baked** at its offset (`G.sphere` bakes x,y,z into the vertex data), so `knob.getWorldPosition()`
  returns the hinge origin, not the ball. The grip therefore targets `hinge.localToWorld(KNOB)` (the baked ball centre).
- The knob carries `userData.flies = true`: it is on the leaf, in the air on the door, and the fault scan reads each mesh
  on its own, so without the marker it reads as FLOATS ABOVE (precedent: `q-hang-up.js`, `q-call2.js`).

Two numbers I fixed mid-build against the plan's own beat list (final state matches the plan):
- The settling-turn keys first drifted -40° -> -52° across all of 4.3-6.2 (a turn the plan never asks for) and made the
  6.2-6.9 beat only the return half. Corrected to hold -40° until 6.2, peak -52° at 6.55, settle to -40° at 6.9 — the
  plan's "6.2 to 6.9 — the settling turn: -40° -> -52° -> -40°" with her "already facing -40°" from 4.3. The motion
  timeline now reads the settling as an out-and-back of 11° at 6.2-6.9, and the left hand's odd 163° roll (a side effect
  of the drift) is gone (a stable 17° follow).
- The two `looks` goals first failed (~111° off) because `lookAt` treats `look` as a **world** point while I had passed a
  scene-local vector; fixed by `group.localToWorld(...)`. Both now pass (16° and 13° off the door, needs <= 35°).

## Checks (paste the real last lines of each)
`node --check src/effects/vignettes/q-go-out.js` and `... src/effects/vcat-qw.js` — printed nothing.

`npm test`:
```
tests 91 / pass 90 / fail 0 / cancelled 0 / skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```
(the one skip is "with ffmpeg: mp3 files ... # ffmpeg not installed", unrelated.)

`node scripts/check-piece-costs.mjs vignette "^q-go-out$"`: `741 recipes, 0 cost mismatches`.

`check_goals` (card w1598550, goals `plans/qwen/qplans/138-dekakeru/goals.json`, loop 7), last run:
```
## All checks: 19 of 19 PASS (with motion, seat and code checks)
## Goals: 7 of 7 PASS
  PASS the door shows big ...  PASS the handbag shows ...  PASS the learner sees the woman ...
  PASS the learner sees the woman again when she is back ...  PASS the learner sees the kanji ...
  PASS the learner sees the door ...  PASS she steps out through the doorway, away from the learner ...
## The whole loop ...   no measured faults at any moment
## Snaps ...   none: everything moves smoothly, through the wrap and the strokes finishing
## Motion goals: 10 of 10 PASS   (incl. moves smoothly: no snaps; the two door-glance looks goals)
## Seat goals: 2 of 2 PASS   (right hand on the knob 0.013u at t+1.1; left hand carrying the bag, touching)
## Code check: src/effects/vignettes/q-go-out.js (scene q-go-out): 0 errors, 0 warnings
```

`motion` tool (loop 7): `Snaps: none`; `Motion goals: 6 of 6 PASS`. Beat timeline held against the plan: door turns 75°
at 1.3-1.7 and 75° at 3.0-3.6; she disappears at 2.83 / appears at 4.37; walk-out turn 140° at 1.9-2.7; head glance turns
78° at 0.37-0.73 and 79° at 5.0-5.4; settling turn out-and-back 11° at 6.2-6.9; bag leaves and returns with her.

`seat` tool (t+0.5, 1.5, 1.8, 2.7, 5.2): the whole door scene plays to the **right** of the kanji (x 68-88 vs kanji
x 33-66), never covering the kanji or the meaning label (the label sits below at y 47-54, no overlap); door 100% visible
and 178-184% as big as the kanji; woman and bag show; at t+2.7 her face is 0% visible because her back is to the learner
as she walks out (meant).

## What I see in the render (each of the six views, one line each, and any fault left)
`plans/qwen/renders/138-dekakeru.jpg` (front, right side, top, back-left, front-right, low front; t+0.5/1.8/2.7):
- **front**: the woman at the doorway with her bag, her hand to the knob; at 1.8 the leaf is open and the warm light
  fills the doorway; at 2.7 she is a small figure walking out through the lit doorway, back to the learner.
- **right side**: the leaf swung into the house edge-on, the light plane standing behind the wall, the woman beside it.
- **top**: the woman's head and hair from above at the doorway with the door and wall around her; nothing floating.
- **back-left**: the warm light slab seen from behind the wall (expected from this side; the card is read from the front),
  the wall and door coherent behind it.
- **front-right**: the door, the woman reaching to it, the light through the opening.
- **low front**: the door and the woman from a low angle with the light spilling through the doorway.
- Faults left: none I would call one. The learner views (t+1.5, 1.8, 2.7) read the story plainly: a woman with her
  handbag turns the knob, the door opens into the morning light, she waves and walks out — 出かける without being told.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
`node scripts/inspect.mjs w1598550 --goals ... --loop 7 --times 0.5,1.5,1.8,2.7,3.3,5.2 --out plans/qwen/renders/138-dekakeru`
(plus the `check_goals` whole-loop scan): **no measured faults at any moment**; `Bodies passing into things: none` at
every measured moment. The per-thing rest verdicts are all correct:
- `model gal2`, `door`, `wall`, `light`: "touches the ground line (bottom of the kanji)" — correct, they stand on it.
- `bag` parts (`red/brown #c08a4e/#7c4a24`, `brown/skin #7c4a24/#e8d0a6`, `yellow #f2c14e`): "carried or worn by model
  gal2 (it moves with them)" — correct, the bag is her child and leaves/returns with her.
- `knob (yellow #f4c445)`: "in the air on purpose (an effect)" — correct by the plan (it is on the leaf, above the floor);
  the `userData.flies` marker is what makes the scan read it this way instead of FLOATS ABOVE.

One note the report raises that is **not** a fault: at t+1.5 the right hand is "0u from the wall (inside its box)". That
is the wall's *bounding* box, which includes the doorway hole; the hand is reaching to the swung knob at the doorway, in
front of the wall, not inside a wall slab — the authoritative fault scan (`Bodies passing into things`) says none, and the
t+1.5 learner picture shows the hand in front at the door. The plan's lint note already expects the fist to stop short of
the knob on the far arc ("on the far arc the fist stops short of the knob but stays about 0.2u clear of the away-swinging
leaf"), which is what a saturated reach does.

Nothing is left failing. Commits: the code and render as
`出かける: a woman with her handbag opens the door, waves and walks out (plan 138)`, then this report as
`Qwen report: 138b-dekakeru-build.md`. Not pushed (the watcher pushes).