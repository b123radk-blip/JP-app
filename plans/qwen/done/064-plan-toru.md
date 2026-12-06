# Report: 064-plan-toru (plan 撮る "to take (a photograph)", card w1298790)

Planner's report only: the plan, the goals and the blockout layout are written; no scene code (as the task says).

## The idea in one sentence

A woman stands beside the word with a camera, turns toward the little dog in front of her, raises the camera to her eye
and aims down at it — **click**, a flash pops at the lens — the dog is pleased and turns to look at her, and a
white-framed photograph of the dog appears in the air above it while she lowers the camera and turns back to you.

## Why a child gets it

The whole verb is one chain in a single look: **a camera at the eye → a subject being aimed at → the flash → a picture of
that very subject**. Nothing is inferred from the flash alone (that reads "bright") and nothing is worn, given or put
down; the print above the dog is the proof that a picture was *taken*, and it is the same dog the lens was pointed at.
The scene is unlike every other card in the batch: no cup or table (置く), no hand-over (借りる), no headwear (帽子,
眼鏡), no door or key (鍵), no broom (掃除) — the subject is an animal being photographed, not fed, walked or worn.

## What is in the plan

- `plans/qwen/qplans/064-toru/plan.md`: the story, distinctness, the code notes (the stub `src/effects/vignettes/q-photo.js`,
  the catalog line `VM(pdc('gal3') + 6, ...)` with models `['gal3', 'dog']` in `src/effects/vcat-qw.js`, the imports), a
  prop table with the measured sizes in u, an 8 s beat table, a kit-call sketch (`actor('gal3')`, `a.pose('Idle', t)` first
  every frame, `a.grip` for both hands on the camera, `pop` for the print and the flash, `poseBlend` between the dog's
  `idle` and `dance`), the goals/check notes and the commit line.
- `goals.json`: 21 goals — `big` on the camera (5 – 7%), the dog (53%) and the print (19%); `visible` on gal3 (84%+), the
  dog (100%) and the kanji (100%); `moves`/`turns` for the swing, her turn to the dog and the print's rise; `still` on the
  camera while she aims and on the dog while it is photographed; three `touches` goals (her right hand on the camera at
  her chest and at her eye, her left hand cupping it from under, all ≤ 0.02 u); `near` goals (the camera at her head
  middle, the flash at the lens, her hips on the spot); `clear dog`; `no snaps`.
- `layout.json`: the blockout — gal3 at `(0.80, 0, -0.02)` turning 0° → −45° → 0°, the dog model at `(0.38, 0, 0.30)`
  turning +20° → +70° → +20° with `idle` → `dance` → `idle`, the camera as one `solidProp` swinging from her chest
  `(0.68, 0.70, 0.16)` to her eye `(0.673, 0.76, 0.051)` (turn −45°, pitch 38° so the lens points down at the dog) with
  a small press at the click, the flash burst 3.30 – 3.70, the print popping in at 3.66 and shrinking away at 6.5.

## Last plan-check Goals line

`## Goals the layout can check: 25 of 25 PASS` — every reach OK (0.16 – 0.28 u against her measured 0.28 u arm),
**no snaps**, the loop closes on itself, nothing slides, every long move of the held camera has the body in it, and the
whole-loop fault list is **empty**. `plan-lint`: **0 errors**, 1 warning (the flash burst is inside the camera's box
while it is shown — on purpose, and answered in plan.md).

## Rounds

- **Round 1:** wrote the plan, goals and layout; 25 of 25 PASS but the blockout listed one fault, `gal3 PASSES INTO
  camera` at t 1.25 – 1.5 and 3.25 (13 skin points near FistL), explained but not fixed.
- **Round 2 (the watcher's fault):** fixed it in the layout instead of only explaining it. The left hand no longer
  crosses the camera while it swings — it stays at her side until the camera is still at her eye (reach 0 – 1.7 at her
  side, then 1.7 – 3.0 to the cup point, arriving ~2.1) — and on the click it **dips with the camera** (3.0 – 3.15 to
  `(0.708, 0.556, 0.086)`, like the right hand) instead of staying still under a dipping camera. The left `touches`
  goal window moved to t 2.2 – 5.6 (reach start + ramp), and plan.md's beat table, kit-call sketch (`a.grip('L', ...,
  between(v, 1.7, 2.1) ...)`) and notes were updated to match. plan-lint 0 errors; plan-check **25 of 25 PASS, no
  measured faults at any moment**.

## What could still look unnatural (for the builder)

1. **Hands on the camera** — the blockout's round-1 fault `gal3 PASSES INTO camera` is gone (the left hand cups only
   after the camera is still and dips with it on the click). The plan carries the three `touches` goals and no
   `clear gal3` because a `touches` goal (skin within 0.02 u of the surface) and a `clear` goal (no skin point inside
   the box) cannot both hold for one hand and one prop, and `plan-lint` refuses a `clear` goal over part of the loop.
   The built scene must keep it that way: `a.grip` rests the palm's surface on the camera and follows its live middle
   every frame, so the fault list must stay empty after building; if a line shows, pull the grip out (bigger `r`, or
   `toward` more from the side) — never sink the fist in — and look at `held.jpg`.
2. **The camera must read as a camera, not a phone or a box** at 7% of the kanji's size: keep the lens sticking out and
   the flash unit on top (that is what the layout's `make` does); if it does not read, make it chunkier rather than
   moving it.
3. **The dog has no `moves` goal** on purpose: its joy is the `dance` clip (the legs move, its root does not, so a
   `moves` goal reads 0) and a hop off the ground came back as `FLOATS ABOVE` in the layout — the measured beat for its
   joy is `turns` (it turns to look at her).
4. Headset-only things nobody can check from here: whether the two-hand `grip` fights itself while the camera swings (the
   plan says to set the camera's transform from its own path every frame and let the grips pose only the arms), and
   whether the dog's `dance` reads as delight rather than as a glitch at 0.25 s of blend.