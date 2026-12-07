# Report: 133-plan-toru

I am the planner here, not the builder: no scene code was written. The four files are in
`plans/qwen/qplans/133-toru/` — `plan.md`, `goals.json`, `layout.json`, `objects.json` — and are checked.

## The idea in one sentence

A woman stands beside a low garden wall where a shiba sits, holds a camera up at her eye pointed down at it, presses
the shutter (a white flash pops at the lens at t+1.6), the dog turns toward her, and a printed snapshot of the dog pops
up in the air beside it and stays for 4.8 s while she lowers the camera and looks at the picture.

## Why a child gets it

Everything on screen is the action the word names: a camera in her hand at her eye, its lens turned at the dog, her
thumb on its red shutter button, a flash where a flash goes, and a **picture of the very animal that was photographed**
coming out of it. The result is not a light or a sound but a thing you can point at, and it stays on screen long enough
to be read (2.00 to 6.80 s of the 8 s loop). The dog on the wall gives the camera something to be aimed *at*, which is
what separates 撮る from merely holding a camera.

## What could still look unnatural (for the builder and for Opus)

- **The camera's aim is steep**: the shiba's head is 0.25u below the camera's lens and 0.40u away, so the camera tips
  34° down (turn −52°, pitch 34°). The layout's numbers say the lens still faces 62% toward the learner, so the round
  lens reads, but a builder who raises or lowers the camera should re-check that with `seat`.
- **The library `camera` object is small** (0.124u across at 1.8x, about 1% of the kanji's box), so nothing in the
  scene proves it is big enough to read; the plan says so and measures the camera by `visible` and by a picture
  question instead of by `big`. If the built scene reads as "a woman with a small dark thing at her face", the fix is
  the object's size (or a phone-sized silhouette is worse), not the goals.
- **The snapshot object `photo1` does not exist yet**: an object task must make it (a white-bordered print with the
  shiba printed on it, twice real size). Until then the blockout stands in as a grey box, and its `big` (9%) and
  `visible` (100%) are measured on that box; a built print with a wide white border may read slightly smaller.
- **The flash is one white `burst`** (s·u 0.05) in front of the lens for 0.45 s. On a light sky (`sky:day` is the
  card's recipe) a white puff may be faint; if it is, the builder may tint it warm white (#fff4d0) — the plan does not
  fix the colour beyond `0xffffff`.
- **The shiba is a static-clip animal**: its only life is the whole-body turn (8° → 26° → 8°) and `Idle`. A head turn
  would be better but the model gives no Head bone to the kit (`actor('shiba')` has no rig landmarks), so the plan
  does not ask for one.
- **Her left hand** only lifts once (4.0-4.8, to point at the snapshot); the rest of the loop it hangs and `a.alive`
  breathes it. If it looks stiff, that gesture is the one to lengthen.

## Checks (the real last lines)

`node scripts/plan-lint.mjs plans/qwen/qplans/133-toru/plan.md`:

```
WARN flies: flash (flies) is inside camera's box at 0 s: flies only skips the floating check, PASSES INTO still counts
plan-lint: 0 errors, 1 warning
```

(The one warning is answered under `## Lint notes` in plan.md: the flash is out of sight except 1.60-2.05 s and then
sits in front of the lens it came out of; the lint check does not read `hidden`.)

`node scripts/plan-check.mjs w1298790 plans/qwen/qplans/133-toru/layout.json --goals plans/qwen/qplans/133-toru/goals.json`:

```
## Goals the layout can check: 19 of 19 PASS (2 more only once built)
## Faults measured over the whole loop
  - t+1.25 to t+2.5 (worst at t+1.25): mesh lens-glass (white/black #ffffff/#1b3a6b): SUNK INTO mesh camera (beige/black #b9c2cc/#17181c) (gap -0.05u)
```

The two BUILD lines are the picture questions. The one fault is the library `camera` object's own lens disc against its
own body when the camera is tilted to aim (tested at pitch 20° and 34°: it appears at both) — explained in the plan's
Lint notes, not a placement error.

The goals line, in full:

```
  PASS the learner sees the woman: 97% visible (needs ≥ 85)
  PASS the learner sees the shiba: 96% visible (needs ≥ 60)
  PASS the learner sees the camera: 100% visible (needs ≥ 70)
  PASS the learner sees the kanji: 100% visible (needs ≥ 95)
  PASS the snapshot shows big enough to read (t+2.4 to t+6): shows 9% as big as the kanji (needs ≥ 5)
  PASS her hand is on the camera while she aims it (t+0.4 to t+2.4): 0.005u from skin to surface (needs ≤ 0.02)
  PASS the camera is steady while she aims it (t+0.4 to t+1.2): 0u drift (needs ≤ 0.02)
  PASS the shiba turns as the flash goes off (t+1.7 to t+2.4): turns 18° (needs ≥ 15)
  PASS her hand lifts the camera up to her eye again at the end (t+6.9 to t+7.7): moves up 0.15u (needs ≥ 0.08)
  PASS she turns the camera back to aim at the shiba (t+6.9 to t+7.7): turns 48° (needs ≥ 25)
  PASS nothing passes through the woman / through the shiba
  PASS she watches the snapshot after it appears (t+3.6 to t+6): 24° off (needs ≤ 60)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can; PASS alive: nobody stands frozen; PASS nothing slides by itself;
  PASS the body works with the hands; PASS tools go and come back
  BUILD the camera reads as a camera (picture question)
  BUILD the payoff: a flash and a printed picture of the dog (picture question)
```

Reaches (from the same run, no TOO FAR): right hand 0.27u, 0.23u and 0.28u, left hand 0.18u, arm 0.28u.

`kit_try` on the real model (`gal` at 0.80, 0, −0.12 turned −18°, `a.bow(0.12)`): `a.grip('R', W(0.735, 0.64, 0.06),
(-0.79, 0, -0.62), 0.05 * u, 1)` puts her right hand at (0.779, 0.627, 0.069) — the fist's centre 0.045u outside the
point, palm against the camera's side — and the arm makes it. That number is now in plan.md so the builder knows the
reach point is where the palm rests.

`seat.jpg` (the blockout's own learner's view at t+1, t+3, t+5): the word 撮る on the left, the shiba on its low wall
beside it, the woman at the right holding the camera up at her face at t+1 and lowered at t+5, and the grey
snapshot box standing in the air above and left of the dog. Nothing is cut off; the word is clear.

## Where I left the plan

Nowhere: every goal the blockout can measure passes, there is no TOO FAR reach, no snap and no fault the plan has not
explained. The two picture questions can only be asked once the scene is built.