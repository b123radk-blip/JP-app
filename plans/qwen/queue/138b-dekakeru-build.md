> **Build from Qwen's own plan** (planning task 138-plan-dekakeru.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `bag3` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['bag3'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

# Plan 138: 出かける "to go out; to leave" (card w1598550), new scene `q-go-out`

Card: w1598550
Model: basalt
Reviewer: local
Inspect: --loop 7

A new word card: 出かける (でかける), "to go out; to leave". This plan is in words, with **goals** in
`plans/qwen/qplans/138-dekakeru/goals.json`, the checked blockout in `plans/qwen/qplans/138-dekakeru/layout.json` and the
objects in `plans/qwen/qplans/138-dekakeru/objects.json`. Read `plans/qwen/CHEATSHEET.md` first and the skills on the
`Skills:` line below. You write the code; the plan gives the numbers.

**The idea a child should get:** a morning. A woman with a **handbag** stands before her **front door**. Her hand goes to
the knob, **the door swings open** — warm morning light shows through the doorway — she **turns around, waves once**, and
**walks out through the doorway** and away (she shrinks into the doorway as she goes, the way a diver shrinks). The door
swings shut; a moment later she is standing before the door again and the loop starts over. The thing everyone cares
about is the door opening and her walking out through it: that *is* 出かける.

## Ideas

1. A woman with a handbag at her front door turns the knob, the door swings open into the morning light, she waves once
   and walks out through the doorway; the door shuts and she is back before it. Scores: instant 3, story 3, life 3,
   new 2, sense 3 = 14
2. [no person] A shiba dog waits before a closed door; the door opens, the dog trots out through the doorway into the
   light, the door shuts and the dog is back waiting at the door. Scores: instant 3, story 2, life 3, new 2, sense 2 = 12
3. A child with a schoolbag runs out through the open door while a dog trots after, down a morning path. Scores:
   instant 3, story 2, life 3, new 2, sense 3 = 13

**Pick: idea 1**

Payoff: 1.7 s: the door has swung fully open and the warm morning light shows through the doorway (it stays lit and open
until the door swings shut at 3.6 s); 0.4 s after the payoff (2.1 s) she turns toward it and walks out through it
(2.45 to 2.85 s), so the meaning (her leaving through the open door) lands on screen from 1.7 s to 3.0 s.

Child test, one sentence: what is on screen *is* the meaning — a woman with her handbag opens her front door, waves, and
walks out through it into the morning.

No verb template in `plans/qwen/verbs/index.json` fits this card: nothing is swept, handed over, worn, unlocked, leapt
at or eaten here — 出かける is a sequence (turn the knob, the door opens, she walks out), not one repeated gesture, so
no template's goals apply.

Skills: pose-a-person, hold-a-prop, animate-beats, read-from-the-seat

**Why the door is kit shapes, not the library `door` object.** The library `door` bakes `opts.open` in when it is built
(`door.js` reads `opts.open` once, at build time), so it cannot swing during the loop, and the whole meaning rests on
the swing. Both shipped 鍵 scenes (`q-key-door.js`, `q-key-door-qp.js`) build their swinging door from kit shapes on a
hinge group for exactly this reason; this plan does the same (a slab in a frame with a gold knob — a box is not what
ruins a door here). The handbag, the one thing she carries, **is** a library object (`bag3`).

## Code

- `src/effects/vignettes/q-go-out.js` is a stub: replace it with the scene `q-go-out`, exported as `SCENES`. Start the
  file with a comment describing the scene beat by beat. It is already registered (`qwen-batch.js`) and the card already
  uses it (`"vignette": {"type": "q-go-out"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-go-out': VM(...)`): keep the type, list the model (`['gal2']`)
  and set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the handbag is `pdc('bag3')`, the door,
  walls, lintel and light are about `pdc(4)`; nothing else in the scene is drawn.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT` from `./q-common.js`; `acts`,
  `timeline`, `inOut` from `./timeline.js`; `THREE` from `three`; `G`, `solidProp` from `../pieces/shape-kit.js`,
  `../pieces/kit-rig.js`; `OBJECTS` from `../pieces/objects/index.js`.
- **The door and its wall** (all world positions, u): a hinge `THREE.Group` at `B.maxX + 0.30*u`, on the floor; the leaf
  is `solidProp([[G.box(0.48*u, 0.95*u, 0.06*u, 0.24*u, 0.475*u, 0), 0x8a5a30]], 0.15)` (its origin at the hinge, so
  `hinge.rotation.y` swings it) with the knob `solidProp([[G.sphere(0.02*u, 0.43*u, 0.52*u, 0.12*u), 0xf4c445]], 0.3)`
  on the same hinge; the wall pieces (`wallL`, `wallR`, `lintel`, 0x5b6470) and the warm light (`light`, 0xffd27a,
  emissive 1) are static boxes at the places in the table below. `hinge.rotation.y = +75 * (T.open - T.shut) * Math.PI /
  180` with `timeline(v, { open: [1.3, 0.4, 'out'], shut: [3.0, 0.6] })`: the leaf swings **away from the learner, into
  the house** (its free end sweeps to x 0.53, z −0.38), out of her path, and the doorway stays clear for her to walk
  out through — she passes to the open leaf's right (her line x 0.63..0.92 against the leaf's free end x 0.53). The door
  swings away, not toward the learner, on purpose: with the leaf sweeping to −z and her hand withdrawing at +z the two
  diverge, so the fist never meets the slab (a toward-the-learner swing swept the stopped hand through the door).
- **The handbag** is the `bag3` object: `const bag = OBJECTS['bag3'](u * 1); bag.name = 'bag';` added to `who.group`
  (so it shrinks and turns with her). She carries it in her **left** hand: every frame `who.grip('L', strapCrown,
  toward, 0.02 * u, k)` with `strapCrown` the bag's **live** strap-crown point (0.18 u above the bag's origin) and
  `toward` from the hand down to the crown (the fist rests on the crown from above, never inside the bag), then
  `who.hold(bag, 'L', who.group, 0.02 * u)`. `k = 1 - inOut(v, 2.5, 0.3, 4.6, 0.3)` — on at the loop's start (she
  already holds it at v 0), off while she is out and back in (2.8 to 4.6), on again from 4.9 through the wrap, so the
  grip never jumps at the seam. Skill `hold-a-prop`: the bag rests against her palm, never inside the fist. The
  blockout keeps the bag at its grip place and hides it from 2.1 s (it cannot follow her walk); the built scene carries
  it out with her — it is her child.
- **Her scale is the leaving**: `who.group.scale.setScalar(s)` every frame with `s` = 1 until 2.5, easing to 0 by 2.85,
  0 until 4.3, easing back to 1 by 4.75 (the blockout stands in for this with its `hidden` window 2.8 to 4.3). The bag is her child, so it
  leaves and returns with her; nothing else in the scene scales.
- **Alive:** right after `who.pose(...)` every frame call `who.alive(v, { loop: 7, seed: 7, glanceK: 0 })`: breath and
  weight shift all loop. `glanceK: 0` is deliberate — with the eyes wandering on their own the `looks` goals (her glances
  at the door) would be noisy; her two door-glances are the explicit `looks` below.
- **The glances at the door** (the `looks` windows): during `[0.35, 1.85]` and `[5.0, 6.5]` ease her head toward the
  door's middle `(B.maxX + 0.54*u, floor + 0.475*u, 0)` — the cleanest way is `who.alive(v, { ..., look: doorPoint,
  lookK: inOut(v, 0.35, 0.4, 1.85, 0.4) })` in the first window and the same with `[5.0, 0.4, 6.5, 0.4]` in the second,
  or an equivalent `who.turn('Head', ...)` toward the point, clamped like the neck's 70°. She stands 40° turned toward
  the door, so the glance is a comfortable head turn (the blockout measures her face within about 20° of the door).
- **The walk**: `who.poseBlend('Idle', t, 'Walk', tw, k)` with `tw = 0.3`: k up from 2.15 to Walk, back to Idle from
  4.25 (never a hard switch — a hard Idle/Walk cut jumps the feet 0.2u in one frame, which the motion check flags as a
  snap; the blockout therefore plays Idle only and its keys say where she is). The Walk clip plays while she goes out
  (2.15 to 2.9) and while she is invisible and walks back to her place (2.9 to 4.25); the clip only moves her legs.
- **The wave**: after the knob she raises her right hand and waves once as she turns away:
  `who.wave('R', inOut(v, 2.45, 0.2, 2.72, 0.18), v)` (up 2.45 to 2.65, down by 2.9 — the hand swings beside her head,
  seen from behind: the last thing she does before she is out of sight).
- **The position and turn are pure functions of t** from the beat table below (her keys in `layout.json`): set
  `who.group.position` and `who.group.rotation.y` every frame; the turn goes −40° → −90° → −150° → −180° as she steps
  into the doorway and turns her back, and −180° → −40° while she is out (the walk back happens out of sight), so she
  grows back already facing the learner.

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the woman | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.92, z 0.30, turned −40° (facing the learner, angled toward the door; measured in the blockout: shoulders y 0.55, arm 0.28u, body about 0.37 wide). Her right hand reaches the knob (0.73, 0.52, 0.12) about 0.21u from the shoulder, her left hand the bag's strap crown (1.08, 0.29, 0.44) about 0.27u — both well inside the 0.28u arm. She stands 0.30 forward of the door plane so her back never touches the leaf (z ≤ 0.03) or the wall |
| the door | `door` — a slab 0.48 wide, 0.95 tall, 0.06 thick, warm brown 0x8a5a30, on a hinge at its **left** edge (x 0.30), opening **away from the learner, into the house** | closed at x 0.30..0.78, z 0; open (+75°) its free end stands at (0.53, −0.38), swung into the house, leaving the doorway clear for her to walk out through |
| the knob | `knob` — a gold ball r 0.02 (0xf4c445) on the leaf's free end (a real doorknob is about 3% of the leaf's height; a small ball also keeps her fist's skin clear of the knob's box while the hand rides it) | (0.73, 0.52, 0.12) when shut; it swings with the leaf (same hinge, away): (0.746, 0.52, −0.025) at +18.75°, (0.527, 0.52, −0.384) at +75° |
| the wall | `wallL` (0.10 wide, x 0.20..0.30), `wallR` (0.24 wide, x 0.84..1.08), `lintel` (0.54 wide over the opening, x 0.30..0.84, y 0.95..1.10), slate 0x5b6470, 0.06 deep at z −0.06 | the doorway opening is x 0.30..0.84, y 0..0.95 (the 0.48 leaf covers x 0.30..0.78) |
| the morning light | `light` — a warm slab 0.50 wide, 0.95 tall (0xffd27a, emissive), 0.02 deep at z −0.55, x 0.32..0.82 | seen only through the doorway when the door is open; it stands well behind the wall plane so her swinging arm never reaches it, and the open leaf (swept into the house) never crosses it |
| the handbag | `bag` — the `bag3` library object at scale 1 (body 0.21 x 0.085 u, its strap loop crowning 0.18 u above the origin), real size | origin (bottom-middle) at (1.08, 0.12, 0.44): the strap crown at y 0.30, just outside her left hip and a little forward; her left hand grips the strap crown at (1.08, 0.29, 0.44) (fist on the crown, never inside the bag body hanging below); a child of `who.group` |

## Timing (loop 7 s; nothing moves while the strokes draw)

- **0.0 to 0.7 — rest**: `Idle` (blended), facing the learner at −20°, the bag in her left hand, her right hand at her
  side; she breathes and shifts her weight (`alive`). From 0.35 her head eases toward the door (looks window 1).
- **0.7 to 1.1 — the hand to the knob**: her right hand eases from her side to the knob at (0.73, 0.52, 0.12)
  (reach [0.7, 1.7], arrived by 1.1; about 0.21u from her shoulder, inside the arm).
- **1.1 to 1.3 — the hand on the knob**: she holds it there (the `touches` goal window), looking at the door.
- **1.3 to 1.7 — the door swings open**: the hinge turns 0 → +75° (away from the learner, into the house). Her hand
  rides the knob (the grip tracks the knob's live middle, the fist resting on it from outside) until 1.7, then eases
  back to her side by 2.1. **Payoff at 1.7: the door is fully open and the warm light shows through the doorway; it
  stays open and lit until 3.0.**
- **1.7 to 1.9 — the beat before leaving**: she looks at the lit doorway (looks window 1 runs to 1.85), still at her
  place.
- **1.9 to 2.45 — she turns and steps to the doorway**: position (0.92, 0.30) → (0.80, 0.22) → (0.70, 0.0), turn
  −40° → −90° → −150°; the Walk clip blends in from 2.15.
- **2.45 to 2.85 — she walks out**: (0.70, 0.0) → (0.63, −0.12), turn −150° → −180° (her back to the learner); her
  scale eases 1 → 0 from 2.5 to 2.85 (the bag is her child and shrinks with her; the blockout hides her from 2.8 and
  the bag from 2.1); her right hand waves once (2.45 to 2.85). Her walk line passes to the right of the open leaf
  (free end x 0.53) and clears the right wall post (x 0.84).
- **2.85 to 3.0 — the doorway holds**: she is gone (scale 0 / hidden); the light still shows through the open doorway.
- **3.0 to 3.6 — the door swings shut**: the hinge turns +75° → 0 (the blockout hides the knob 2.95 to 3.65 while no
  hand can cover its closing arc; in the built scene the knob is a child of the hinge and never hides).
- **3.6 to 4.3 — quiet**: the closed door, the quiet morning.
- **4.3 to 4.75 — she is back**: at her place (0.92, 0.30), already facing −40° (the −180° → −40° turn happened while
  she was out, 2.85 to 4.3), her scale eases 0 → 1 (she grows where she started; the bag is her child and grows with
  her).
- **4.6 to 4.9 — her left hand takes the bag again** (grip k back on).
- **5.0 to 6.5 — she glances at the door once more** (looks window 2, head eased in over 0.4 s; the goal window is
  5.5 to 6.05).
- **6.2 to 6.9 — the settling turn**: −40° → −52° → −40°, a small turn toward the door as if about to go out again, then
  settling.
- **6.9 to 7.0 — rest**: `Idle`, breathing: the loop ends exactly where it started (place, turn, scale 1, bag in hand,
  door shut, light hidden behind it).

## Goals and checks

- After every change: `check_goals` with card w1598550, goals `plans/qwen/qplans/138-dekakeru/goals.json`, loop 7.
- The layout is checked with `node scripts/plan-check.mjs w1598550 plans/qwen/qplans/138-dekakeru/layout.json --goals
  plans/qwen/qplans/138-dekakeru/goals.json`: read the whole report and `seat.jpg`; every reach is inside her arm (the
  knob 0.21u, the bag's strap crown 0.27u against an arm of 0.28u), no snaps, the loop closes.
- The `visible gal2` goals have windows (0.2 to 1.9 and 4.9 to 6.8) on purpose: between 2.0 and 4.8 she is out and back
  in — shrunk to nothing at the doorway, invisible while she walks back, growing at her place — so "sees her" is only
  asked while she is meant to be seen.
- There is **no `clear` goal** ("nothing passes through the woman"), on purpose: a `clear` goal must cover the whole
  loop (plan-lint rejects a windowed one), but the woman is `hidden` from 2.8 to 4.3 while she is out of sight, and a
  hidden body reads as "not in the scene", which fails a whole-loop clear. The whole-loop fault scan (PASSES INTO /
  FLOATS / SUNK, which plan-check runs at every moment) gates intersections instead, and it measures clear at every
  visible moment. If the built scene shows her body or hand inside the door, wall or bag, move the grip point or the
  walk line out — the away-swinging door and the lowered bag are the numbers that measured clear.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed, `npm test`,
  `node scripts/check-piece-costs.mjs vignette "^q-go-out$"`. Then one full inspect run and look at it:
  `node scripts/inspect.mjs w1598550 --goals plans/qwen/qplans/138-dekakeru/goals.json --loop 7 --times 0.5,1.5,1.8,2.7,3.3,5.2
  --out plans/qwen/renders/138-dekakeru`, then `node scripts/orbit.mjs w1598550 --times 0.5,1.8,2.7 --out
  plans/qwen/renders/138-dekakeru.jpg`. Ask yourself: would a child see a woman with her bag open the door and walk out?

## Lint notes

- objects: the door is kit shapes on a hinge group, not the library `door` object: `door.js` bakes `opts.open` at build
  time, so a library door cannot swing during the loop, and the swing is the whole meaning; both shipped 鍵 scenes
  (`q-key-door.js`, `q-key-door-qp.js`) build their swinging door the same way. The handbag (the one carried thing) is
  the library `bag3` at its real size.
- looks: both looks goals start 0.4 s after their window opens (the head eases in over the ramp), and she is only meant
  to glance at the door while she stands at her place — the two windows are the two moments the story asks for (before
  leaving, after coming back). The windows are wide (to 1.85 and 6.5) so the goals sit inside the fully-turned part.
- unheld (the knob): the knob swings with the door, and her hand rides it while the door opens (reach 0.7 to 1.7 covers
  the knob's whole opening arc; on the far arc the fist stops short of the knob but stays about 0.2u clear of the
  away-swinging leaf). While the door shuts (3.0 to 3.6) she is out of sight and no hand can cover the
  knob's closing arc (it travels 0.5u, the arm is 0.28u), so the blockout hides the knob 2.95 to 3.65; in the built
  scene the knob is a child of the hinge and is never hidden. The bag never moves in the blockout (it is hidden from
  2.1 while she is out; the built scene carries it as her child).
- idle: the longest quiet run is about 1.1 s (5.05 to 6.2, the second glance); the settling turn at 6.2 keeps the end
  of the loop alive.

## Commit

`出かける: a woman with her handbag opens the door, waves and walks out (plan 138)`, then the report as the README says.