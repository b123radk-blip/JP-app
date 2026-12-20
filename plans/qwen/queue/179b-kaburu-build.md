> **Build from Qwen's own plan** (planning task 179-plan-kaburu.md). Build it exactly as written. Do not look at any other plan, report or loop record for this card.

> **Objects:** `straw-hat` come from the object library: `import { OBJECTS } from '../pieces/objects/index.js'`, then `OBJECTS['straw-hat'](u * scale, opts)` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.

Reviewer: local
Model: glimmer-mix
Card: w1484330
# Plan 179: かぶる "to put on (one's head); to wear" (card w1484330), new scene `q-put-on-head`

Inspect: --loop 7

A new word card, with **goals** in `plans/qwen/qplans/179-kaburu/goals.json`, the checked blockout in
`plans/qwen/qplans/179-kaburu/layout.json` and the objects in `plans/qwen/qplans/179-kaburu/objects.json`.
Read `plans/qwen/CHEATSHEET.md` first and the skills on the `Skills:` line below. You write the code; the plan
gives the numbers. The layout is checked with the real person (plan-check: **17 of 17 goals PASS, no TOO FAR
reach, no snap, and no FLOATS ABOVE / PASSES INTO / SUNK INTO fault**; the one whole-loop line it
still lists is the `visible gal2` 81% visibility note, explained in `## Lint notes`).

**The idea a child should get:** a girl holds a big **straw hat** in front of her with both hands, **raises it
up over her head** and **sets it on her head** — and it stays on. The thing everyone cares about is the hat
going from her hands to her head: that *is* かぶる.

## Ideas

1. A girl holds a straw hat in front of her with both hands, raises it up over her head and sets it on her head, then bounces happily wearing it. Scores: instant 3, story 3, life 3, new 2, sense 3 = 14
2. [no person] A straw hat hangs on a hook by a door, a gust of wind takes it off the hook and it lands on a wooden mannequin's head. Scores: instant 2, story 2, life 1, new 3, sense 1 = 9
3. A dad holds a cap by its edges and puts it on his little boy's head. Scores: instant 3, story 2, life 2, new 1, sense 3 = 11

**Pick: idea 1**

Payoff: 3.2 s: the hat comes down onto her head and stays there; 0.4 s later (3.6 s) it is worn and still, and
it stays on screen worn until 6.0 s (2.8 s of payoff).

Child test, one sentence: what is on screen *is* the meaning — a girl takes a straw hat out of her hands and
puts it on her head, and it stays on.

Verb: wear-head (the five template goals are copied into `goals.json` with this plan's own names and beats:
`fits` on `sun-hat` / `gal2` at 3.6–5.2, `touches` by `gal2 right hand` at 0.6–1.0, `moves` down at
1.8–3.2, `still` at 4.6–5.0, `big` min 8).

Skills: pose-a-person, hold-a-prop, wear-on-head-or-face, animate-beats, read-from-the-seat

## Code

- `src/effects/vignettes/q-put-on-head.js` is a stub: replace it with the scene `q-put-on-head`, exported as
  `SCENES`. Start the file with a comment describing the scene beat by beat. It is already registered
  (`qwen-batch.js`) and the card already uses it (`"vignette": {"type": "q-put-on-head"}`).
- Its catalog line is in `src/effects/vcat-qw.js` (`'q-put-on-head': VM(...)`): list the model (`['gal2']`) and
  set the cost so `check-piece-costs` passes: the woman is `pdc('gal2')`, the straw hat is `pdc(2)` (brim +
  crown + band, as in plan 137), nothing else is drawn.
- Imports (every helper, with its file): `actor` from `./model-kit.js`; `ADULT` from `./q-common.js`;
  `inOut`, `between`, `bump` from `./timeline.js`; `THREE` from `three`; `OBJECTS` from
  `../pieces/objects/index.js`.
- **The hat** is the library object `straw-hat` (`objects.json` lists it with `"library": true`):
  `const hat = new THREE.Group(); hat.add(OBJECTS['straw-hat'](u)); hat.name = 'sun-hat';` — 0.38 x 0.15 x
  0.38u, origin at the middle of the brim's underside (the goals and the `fits` goal look for `sun-hat`).
  Never resize it afterwards: `fits` measures it on her head as it is (the blockout measured 100% of the
  head and hair covered with `wear`'s rim radius 0.137).
- **Worn while it is on her head** (3.2 to 6.0, every frame): `who.wear(hat, group, 0.137)` on a helper
  `THREE.Object3D` added to `group`, then copy the helper's position and quaternion to the hat's group (the
  way `q-hat-wind.js` does it). 0.137 is the rim radius in her heights; the blockout measured that seat:
  100% of the head and hair covered, 0u sticking out, 0.02u off-centre. Ease in and out over 0.4 s
  (the layout's ramp) between the keyed path and the worn place. Do not pick another number without
  measuring `fits` again.
- **In her hands** (0 to 3.2 and 5.6 to 7.0): both hands `grip` the brim **from below**, every frame,
  at the hand points in `## Timing` (they follow the hat, staying 0.04u under the brim at the hold and
  0.14u under it at the 0.92 plateau above her head — her shoulder at y 0.54 and arm 0.28u cannot reach higher).
  `toward` from the hand to the hat's middle (up and inward, palm against the underside of the brim),
  `r = 0.02 * u`, `k = inOut(v, 0, 0.4, 3.2, 0.4)` (and again from 5.6 to 7.0). The hat itself follows
  the keyed path in `## Timing` — do **not** use `a.hold()` (it places a prop from one palm and would
  fight the two-hand path). The grip only turns the arms; the palm rests against the brim, never inside it.
- **Alive:** right after `who.pose('Idle', t)` every frame call
  `who.alive(v, { loop: 7, seed: 5, glanceK: 0 })`. She breathes and shifts weight all loop and faces the
  learner the whole loop (a wandering glance would turn the worn hat and break the `still` goal).
- **The lean while it goes on:** `who.bow(0.15 * inOut(v, 2.2, 0.4, 3.2, 0.4))`: she leans into the
  set-down and is back to 0 by 3.6 (the chest works while her hands move the hat).

## The people and the props (lengths in u: x from the kanji's right edge, y up, z toward the learner)

| Thing | Name | Where |
|---|---|---|
| the girl | `gal2` at `ADULT` height: `actor('gal2', ADULT * u)` | feet at x 0.50, z 0.10, facing the learner. Measured on the real model: hips y 0.27, chest y 0.45, shoulders y 0.54, head bone y 0.63, top y 0.93; arm 0.28u, so her hand reaches up to about y 0.82 and no further; her head and hair are 0.32 wide and 0.37 deep; her right side is at −x (her right hand's grip point is x 0.32, her left hand's x 0.68) |
| the straw hat | `sun-hat` — the `straw-hat` object of objects.json, 0.38 x 0.15 x 0.38 (2x real, sized from her head), origin at the middle of the brim's underside | in her hands at (0.50, 0.35, 0.22) from 0 to 1.0 and 6.8 to 7; worn on her head at (0.50, 0.88, 0.02) from 3.2 to 6.0; on the path below in between |

## Timing (loop 7 s; nothing moves while the strokes draw)

- **0.0 to 1.0 — the hold:** `Idle`, the hat held low in front of her at (0.50, 0.35, 0.22), both hands
  under the brim at (0.33, 0.31, 0.18) and (0.67, 0.31, 0.18) — 0.04u under the brim plane, 0.27u from the
  shoulder. Her face and eyes show.
- **1.0 to 2.2 — the lift and back over her head:** the hat rises to (0.50, 0.72, 0.20) at 1.4, then to
  (0.50, 0.96, 0.20) at 1.8, just over her head (top y 0.93), drops to (0.50, 0.92, 0.15) at 2.0 and
  to (0.50, 0.92, 0.10) at 2.2 — the 0.92 plateau keeps the brim's underside inside her model's box
  (top 0.93–0.94), so the support check sees it on her head, not floating over it. Both hands
  stay under the brim the whole time at (0.38, 0.78, 0.14) and (0.62, 0.78, 0.14) — her arms cannot
  follow the hat above y 0.78, so the hands stay below the brim while it passes them.
- **2.2 to 3.2 — it comes down onto the head:** (0.50, 0.92, 0.10) → (0.50, 0.88, 0.02); the 1.8–3.2
  descent from the 0.96 peak to the worn 0.88 is the template's `moves down` goal (0.08u), her hands going down with it to (0.30, 0.78, 0.10) and
  (0.70, 0.78, 0.10) (just outside the brim's edges, so the forearms never cross the disc), leaning
  (bow 0.15). From 3.2 `wear` seats it and it stays on her head.
- **3.2 to 3.4 — let go:** both grips ease to 0; **3.4 to 5.6** her hands rest low in front of her
  (0.33, 0.31, 0.18) and (0.67, 0.31, 0.18).
- **4.2 to 4.6 — one happy bounce:** her feet leave the floor by 0.04u once, up and down, the hat staying
  on (it is worn: `wear` every frame). **4.6 to 5.2** rest, worn and still. **5.2 to 5.6** she nods.
- **5.6 to 6.2 — hands back to the brim:** (0.30, 0.78, 0.10) and (0.70, 0.78, 0.10); the hat lifts off
  her head to (0.50, 0.95, 0.10) by 6.2. **6.2 to 6.5** the hat comes down in front of her to
  (0.50, 0.72, 0.20), hands to (0.30, 0.78, 0.12) and (0.70, 0.78, 0.12). **6.5 to 6.8** the
  hat comes down to the hold place (0.50, 0.35, 0.22) and her hands to (0.33, 0.33, 0.16) and
  (0.67, 0.33, 0.16); **6.8 to 7.0** the hold, exactly where the loop started (the hat is held at
  t = 0 and t = 7, the lean is back to 0 by 3.6, the nod is over by 5.6).

## Goals and checks

- After every change: `check_goals` with card w1484330, goals
  `plans/qwen/qplans/179-kaburu/goals.json`, loop 7.
- The plan-check of this layout: **17 of 17 goals PASS**, every reach inside the arm, no snaps, the loop
  closes, `fits` 100%, `big` 15%, `visible gal2` 82%, `visible kanji` 100%, and no FLOATS ABOVE /
  PASSES INTO / SUNK INTO fault. The one remaining whole-loop line is the `visible gal2` 81%
  visibility note, explained in `## Lint notes`.
- If `fits` FAILs after the change, `wear`'s rim radius (0.137) or the crown's radius is wrong; measure
  with `measure --what "gal2 head (middle),sun-hat"` and never shrink the head or resize the hat.
- If a hand misses the brim in the built scene, `measure` the hand and the hat at the failing moment and
  move the grip point (the hand points in `## Timing`), never the hat's path.
- When every goal passes, run the usual checks from the README: `node --check` on the files you changed,
  `npm test`, `node scripts/check-piece-costs.mjs vignette "^q-put-on-head$"`. Then one full inspect run
  and look at it: `node scripts/inspect.mjs w1484330 --goals plans/qwen/qplans/179-kaburu/goals.json
  --loop 7 --times 0.6,1.6,2.6,3.6,5.4 --out plans/qwen/renders/179-kaburu`, then
  `node scripts/orbit.mjs w1484330 --times 1.6,2.6,3.6 --out plans/qwen/renders/179-kaburu.jpg`.
  Ask yourself: would a child see a hat go from her hands onto her head?

## Lint notes

- FLOATS ABOVE (fixed in the layout): an earlier 0.96 plateau from 1.8 to 2.2 left the brim's
  underside 0.07u over the forehead surface under the hat's middle at t+2 to t+2.25 (the ray-down
  support check, the hands being 0.18u below the brim). The layout now drops the hat to a 0.92
  plateau at 2.0–2.2, inside her model's box, and plan-check reports no FLOATS ABOVE fault; the
  `still` / `fits` goals still cover only the worn windows, where the blockout measures 100% fit
  and 0.02u drift.
- visible: `visible gal2` is min 80, not 85. While she holds the hat in front of her (0 to 1.0 and 6.5 to
  7) the hat covers 18% of her body — that is the hold itself, and her face and eyes still show (74% at
  t+0.4). The hat cannot be held lower or further forward: her arm is 0.28u from a shoulder at y 0.54.
- looks: no `looks` goal, on purpose. The layout has no `looks` entry and `alive` runs with
  `glanceK: 0`, so she faces the learner all loop. Looking at the hat while it is in her hands needs a
  50°+ head turn down (measured), past what the neck does; looking at it above her head needs the same up.
- clear: checked over the whole loop (t 0 to 7) and PASS in the blockout — the set-down and reset hands
  sit just outside the brim's edges (x 0.30 / 0.70) so the forearms never cross the disc.

## Commit

`かぶる: she holds a straw hat, raises it and sets it on her head (plan 179)`, then the report as the README says.
