# Report: 133-plan-toru

I am the planner here, not the builder: no scene code was written. The four files are in
`plans/qwen/qplans/133-toru/` — `plan.md`, `goals.json`, `layout.json`, `objects.json` — and are checked.

Round 2 (after the idea judge and the plan-check fault came back): idea 1 was improved where the judge found it weak
and the lens-glass fault was fixed by restaging, not by explanation.

## The idea in one sentence

A woman stands beside a low garden wall where a shiba sits, holds a camera up at her eye pointed down at it, presses
the shutter (a white flash pops at the lens at t+1.6), and the camera **hands up its picture**: a printed snapshot of
the dog pops out of the camera's top, arcs through the air and settles hovering beside the dog for 4.4 s while the
shiba turns toward her at the click and she lowers the camera and looks at the print.

## Why a child gets it

Everything on screen is the action the word names: a camera in her hand at her eye, its lens turned at the dog, her
thumb on its red shutter button, a flash where a flash goes, and a **picture of the very animal that was photographed
coming out of the camera** — the surprise the judge asked for, and the cause-and-result chain (press → flash → print
out → dog turns → she checks it) that turns "a person with a camera" into a story. The result stays on screen long
enough to be read (2.38 to 6.80 s of the 8 s loop). The dog on the wall gives the camera something to be aimed *at*,
which is what separates 撮る from merely holding a camera.

## What could still look unnatural (for the builder and for Opus)

- **The camera's aim is steep**: the shiba's head is 0.25u below the camera's lens and 0.35u away, so the camera tips
  36° down (turn −31°, pitch 36°). The layout's numbers say the lens still faces 86% toward the learner, so the round
  lens reads, but a builder who raises or lowers the camera should re-check that with `seat`.
- **The camera's yaw must stay at about −31°.** The old fault (the library camera's own lens glass reading SUNK INTO
  its body) came of the yaw, not the pitch: measured clean at −31° and −35°, faulted at −40°, −45°, −52° at every
  pitch from 0° to 34°. The dog and wall were staged where the aim needs only −31°; pushing the dog further left to
  "aim better" would bring the fault back. The plan says this in its aim note.
- **The library `camera` object is small** (0.124u across at 1.8x, about 2% of the kanji's box), so nothing in the
  scene proves it is big enough to read; the plan measures the camera by `visible` and by a picture question instead
  of by `big`. If the built scene reads as "a woman with a small dark thing at her face", the fix is the object's
  size (or a phone-sized silhouette is worse), not the goals.
- **The snapshot object `photo1` does not exist yet**: an object task must make it (a white-bordered print with the
  shiba printed on it, twice real size — `objects.json` now describes the dog, not a cat). Until then the blockout
  stands in as its box; its `big` (10%) and `visible` (100%) are measured on that box.
- **The print's flight is straight-line keyed** (pop out at the camera's top → (0.48, 0.62, 0.24) → settle): a builder
  may ease the arc with `inOut` per segment; it must not let the print pass through the woman or the shiba (the
  layout's flight clears both, and `clear gal` / `clear shiba` pass over the whole loop).
- **The flash is one white `burst`** (s·u 0.05) in front of the lens for 0.45 s. On a light sky a white puff may be
  faint; if it is, the builder may tint it warm white (#fff4d0) — the plan does not fix the colour beyond `0xffffff`.
- **The shiba is a static-clip animal**: its only life is the whole-body turn (8° → 26° → 8°, back to 8° by 3.4 on
  purpose: at 26° its body covers the lowered camera in the learner's picture) and `Idle`. A head turn would be
  better but the model gives no Head bone to the kit (`actor('shiba')` has no rig landmarks), so the plan does not
  ask for one. The flying print and her following glance carry the life now.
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
## Goals the layout can check: 20 of 20 PASS (2 more only once built)
## Faults measured over the whole loop
  no measured faults at any moment
```

The two BUILD lines are the picture questions. The fault list is now empty: the lens-glass fault is gone because the
staging changed (yaw −31°), not because it was explained away.

The goals line, in full:

```
  PASS the learner sees the woman: 91% visible (needs ≥ 85)
  PASS the learner sees the shiba: 95% visible (needs ≥ 60)
  PASS the learner sees the camera: 100% visible (needs ≥ 70)
  PASS the learner sees the kanji: 100% visible (needs ≥ 95)
  PASS the snapshot shows big enough to read (t+2.4 to t+6): shows 10% as big as the kanji (needs ≥ 5)
  PASS her hand is on the camera while she aims it (t+0.4 to t+2.4): 0.006u from skin to surface (needs ≤ 0.02)
  PASS the camera is steady while she aims it (t+0.4 to t+1.2): 0u drift (needs ≤ 0.02)
  PASS the print comes out of the camera (t+1.8 to t+2): 0.13u apart (needs ≤ 0.15)
  PASS the shiba turns as the flash goes off (t+1.7 to t+2.4): turns 18° (needs ≥ 15)
  PASS her hand lifts the camera up to her eye again at the end (t+6.9 to t+7.7): moves up 0.16u (needs ≥ 0.08)
  PASS she turns the camera back to aim at the shiba (t+6.9 to t+7.7): turns 42° (needs ≥ 25)
  PASS nothing passes through the woman / through the shiba
  PASS she watches the snapshot after it appears (t+3.6 to t+6): 20° off (needs ≤ 60)
  PASS moves smoothly: no snaps, the loop ends where it starts: no snaps
  PASS joints move as a body can; PASS alive: nobody stands frozen; PASS nothing slides by itself;
  PASS the body works with the hands; PASS tools go and come back
  BUILD the camera reads as a camera (picture question)
  BUILD the payoff: a flash and a printed picture of the dog (picture question)
```

Reaches (from the same run, no TOO FAR): right hand 0.26u, 0.20u and 0.27u, left hand 0.19u, arm 0.28u.

`kit_try` on the real model (`gal` at 0.80, 0, −0.12 turned −18°, `a.bow(0.12)`): `a.grip('R', W(0.75, 0.645, 0.05),
(-0.81, 0, -0.59), 0.05 * u, 1)` puts her right hand at (0.793, 0.632, 0.058) — the fist's centre about 0.05u outside
the point, palm against the camera's side (the side point (0.733, 0.643, 0.032), normal (0.857, 0, 0.515)) — and the
arm makes it. That number is in plan.md so the builder knows the reach point is where the palm rests.

`seat.jpg` (the blockout's own learner's view at t+1, t+3, t+5): the word 撮る on the left, the shiba on its low wall
beside it, the woman at the right holding the camera up at her face at t+1 and lowered at t+3 and t+5, and the grey
snapshot box standing in the air above and left of the dog after the flash. Nothing is cut off; the word is clear.

## Where I left the plan

Nowhere: every goal the blockout can measure passes, there is no TOO FAR reach, no snap and no fault at all. The two
picture questions can only be asked once the scene is built.