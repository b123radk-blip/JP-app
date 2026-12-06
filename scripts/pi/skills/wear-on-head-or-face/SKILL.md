---
name: wear-on-head-or-face
description: Put a hat, cap, helmet, glasses or mask on a person in a card scene, or fix a "fits" goal. Use whenever anything is worn on a head or face.
---

# Worn on a head or face

Never size or place a worn thing by eye or by hand-typed numbers. The kit measures the real head and hair.

## Hats, caps, helmets
- Rim size from the head: `const r = a.headR(depth) + 0.01;` (heights; `depth` = how far below the top of the head the
  rim sits). Cap that sits high: `a.headR(0.11) + 0.01`. Big hat down to the eyebrows: `a.headR(0.21) + 0.012`.
- Build the hat with its pivot at the middle of its rim (rim at y 0, crown above). World size = heights x `ADULT * u`.
- Every frame, after the pose: `a.wear(hat, group, r)`. It slides the hat down until it fits, centres it on the crown and
  turns it with the head. Don't set the hat's position yourself.
- A `fits` goal FAIL: change `r` (bigger r sits lower) or the hat's height. Never shrink the head or move the hat by hand.

## Glasses, masks
- Glasses: `import { spectacles } from './kit-worn.js'`; `const gl = spectacles(a)` (rings round his measured eyes,
  see-through panes, hinges, arms; parts lensL lensR rims hingeL hingeR arms; eyes show ~65%, about 2-3% of the kanji
  from the seat; `{ size: 1.2 }` at most). Then `a.onEyes(gl, group, { out: 0.024 })` every frame. Hold it by hingeL / hingeR.
- By hand (a mask, other shapes): `const e = a.shape().eyes;` (heights): `half` = half the face's width at the eyes, `z` = front of the face.
  `e.apart` can be tiny on some models: don't space lenses from it.
- Lenses: centres about +-0.06 heights, radius about 0.045, thin wire (tube 0.008). They must not overlap: each eye
  shows through its own ring. End pieces stop at `e.half`; temples run back to the ears.
- Every frame: `a.onEyes(glasses, group, { out: 0.01 })` (pivot = middle between the lenses).
- Order matters: pose and every head move (`nod`, `bow`, `face`, head turns) first, THEN `onEyes` / `wear`, in the same
  frame. Called before a nod, the glasses stay where the head was and come off his face while he nods (027-029 did this).

## Check it (numbers)
- Hats: the `fits` goal (coverage, hair poking out, centring).
- Glasses and masks: `seat` with `sees: "<who> eyes"` (rendered; a bare face shows about 80%): the eyes must show 60%+ while worn (a thick rim or overlapping
  rings read as a black mask: plan 020 round 1 measured 11%, the clean version 93%). End pieces: `measure` their x against the face's `e.half`.
- Glass in the lenses dims the eyes: `seat` counts a see-through pane by its opacity (a two-sided disc twice), so a
  milky pane at 0.22 takes ~40% off (plan 034). Leave the lenses empty, or keep the glass at opacity 0.08 or less.
- `held.jpg` (inspect without `--quick`) only if a number above can't settle it.
