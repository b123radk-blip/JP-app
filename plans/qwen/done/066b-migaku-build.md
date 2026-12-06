# Report: 066b-migaku-build.md

## What I changed

- `src/effects/vignettes/q-polish.js`: replaced the stub with the built scene, exactly the plan's kit calls —
  `gal3` at `B.maxX + 0.55u` facing the learner, the wooden stand and the big shoe on it, the white cloth in her left
  palm (one `grip` with k = 1, the palm on its edge for the whole loop), the bow / head-down / nod beats, the three
  cosine-eased strokes, the dull→shiny material lerp, the three staggered `burst` sparkles with `pop`, and the loop
  closing on its start. The file starts with the beat-by-beat comment the plan asks for.
- `src/effects/vcat-qw.js` line 25: the stub catalog line replaced by
  `'q-polish': VM(pdc('gal3') + 6, '磨く (gal3): a girl bends over a big brown shoe on a little wooden stand and
  polishes it with a white cloth, three strokes back and forth; the shoe turns shiny and golden sparkles rise off it
  while she looks at it and nods; the shine fades and the loop begins again', ['gal3'])`.

Rounds:
- Round 1 — built the plan's kit calls as written: **16 of 17 PASS**. The one FAIL was the `strokes` goal: "cloth makes
  1 back-and-forth stroke (legs 0.38, 0.23u; needs ≥ 3, each 0.08-0.45u)". Cause: the plan text's amplitude (x
  0.855 → 0.935) makes each leg exactly 0.08u, the strokes counter's minimum, and at that exact value the counter
  reads the zigzag as jitter and merges it.
- Round 2 — one number: the stroke amplitude 0.08 → **0.09** (x 0.855 → 0.945), the amplitude of the plan's own
  checked layout `plans/qwen/qplans/066-migaku/layout.json` (its cloth keys run 0.855 → 0.945), and the plan calls
  those numbers "the checked layout". Result: **17 of 17 PASS**, legs 0.39, 0.09, 0.09, 0.09, 0.09, 0.24 — exactly the
  merged legs (0.39 and 0.24) the plan's "Why the `strokes` goal's len is 0.08 – 0.45" note predicted. The plan text's
  0.935 / "6 legs of 0.08u" is inconsistent with its own layout; I built the layout's number.

## Where I left the plan, and why

Three small departures, all forced by the plan's own checked numbers or by the repo's conventions:
1. **Stroke amplitude 0.09u, not the plan text's 0.08u** (round 2 above). With 0.08 the `strokes` goal cannot pass:
   the legs sit exactly on its 0.08 minimum and the counter merges them into one stroke. The plan's checked layout
   uses 0.945.
2. **`B.maxX` / `floor` added to the prop positions.** The plan's snippet writes the cloth, sparkles and (by the table)
   stand and shoe positions without `B.maxX`, while its table says every x is "from the kanji's right edge", the girl's
   own line adds `B.maxX`, and the checked blockout places things at `B.maxX + x*u`, `B.minY + y*u`
   (`blockout.js`). Without the offset the cloth would sit over the kanji instead of at her chest. Same convention as
   `q-stick-up.js` / `q-photo.js`.
3. **`group.localToWorld(MID)` before the grip** (the plan's snippet passes the local cloth middle straight to
   `a.grip`). Grip takes world space; `q-stick-up`, `q-photo` and `q-put-down` all convert first. On this card's
   default spec the holder is the identity, so the numbers are identical — the conversion is only correct in general.

One thing I did not change, as the plan forbids it: the shoe renders **darker** than the layout's vertex colours.
`solidProp` merges its boxes with vertex colours and the kit material multiplies them, so the plan's material colours
(dull `0x8a5a30`) tint the `0x8a5a30` heel/toe vertices twice; the shoe reads dark chocolate at rest and darker when
"shiny". The dull→shiny change is still clearly visible, and the sparkles carry the "shines" read, but the resting
shoe is not the layout's medium brown. The plan says "Keep the two colours exactly as above", so I kept them; if Opus
wants the layout's brown at rest, the fix is to lerp the material between `0xffffff` and a dark tint, or to give the
heel/toe vertices white — a change to the plan's numbers, so it is reported, not made.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-polish.js && node --check src/effects/vcat-qw.js` → printed nothing (`SYNTAX-OK`).
- `npm test` → `ℹ fail 0`; last lines:
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`
  `deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)`
  `  0 pair(s) at or above 0.72`
  `recipe check ok`
- `node scripts/check-piece-costs.mjs vignette "^q-polish$"` → `718 recipes, 0 cost mismatches`
- `check_goals` (goals `plans/qwen/qplans/066-migaku/goals.json`, loop 8), final run →
  `All checks: 17 of 17 PASS (with motion, seat and code checks)`; Snaps: `none: everything moves smoothly, through the wrap and the strokes finishing`; whole-loop faults: `no measured faults at any moment`.
- `motion` (loop 8): beats against the plan's list — head tips in 1.03-1.4 and back 3.7-4.07 (bow in/out), cloth
  1.2-3.87 out along the shoe and 4.3-4.7 back (strokes inside the window; the `strokes` goal counts 3 out-and-back),
  head nod 5.5-6.2 (tips out and back, 9°), hand-cloth touching at every moment; Snaps `none`.
- `seat` (t+0.5, 1.7, 3.3, 5.0): `gal3 left hand to cloth: touching` at all four moments (64/32/21/64 of 475 skin
  points within 0.01u); girl 100% of the kanji's height, kanji 100% visible; at t+5 the three sparkles show over the
  shoe at 100%.
- `node scripts/orbit.mjs w1523940 --times 1.7,3.3,5.0 --out plans/qwen/renders/066-migaku.jpg` → written.
- `node scripts/inspect.mjs w1523940 --goals ... --loop 8 --times 0.5,1.7,3.3,5.0 --out plans/qwen/renders/066-migaku`
  → `## Goals: 9 of 9 PASS`; whole loop: `no measured faults at any moment`; `Bodies passing into things: none`.

Last Goals lines (inspect):
```
  PASS the shoe being polished shows big: 18 moments, e.g. t+0: shows 14% as big as the kanji (needs ≥ 12)
  PASS the stand it rests on shows: 18 moments, e.g. t+0: shows 25% as big as the kanji (needs ≥ 8)
  PASS the learner sees the girl: 18 moments, e.g. t+0: 97% visible (needs ≥ 85)
  PASS the learner sees the word: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the shoe rests on the stand (t+5 to t+8): 6 moments, e.g. t+5: shoe (brown/dark brown #8a5a30/#3a2a1a): touches T2 mesh stand (brown/brown #8a6a4a/#9a7a56)
  PASS sparkles shine over the shoe once it is polished (t+4.2 to t+6.2): 4 moments, e.g. t+4.5: 3 of 3 spark within 0.4u of shoe (needs ≥ 2)
  PASS the sparkles show (t+4.2 to t+6.2): 4 moments, e.g. t+4.5: 100% visible (needs ≥ 40)
  PASS her fist never sinks into the shoe, the stand or the cloth: 18 moments, e.g. t+0: nothing passes into it
  PASS she never leaves her spot: her foot stays on it: 18 moments, e.g. t+0: 0.1u apart (needs ≤ 0.18)
```

## What I see in the render (each of the six views, one line each, and any fault left)

- front: at t+0.5 she stands with the cloth in her left palm at her chest; t+1.7 and t+3.3 she is bent over the shoe
  with the white cloth on the heel; t+5 she stands upright with three golden sparkles over the darker (shiny) shoe.
- right side: the same beats from the side — the bow and the arm reaching over the heel read clearly, the cloth flat
  on the heel mid-stroke, sparkles rising above the shoe at t+5.
- top: the kanji stroke, the girl's head, the stand and shoe in a row; the cloth on the heel at t+1.7/3.3, back at her
  chest at t+5; nothing overlaps wrongly.
- back-left: seen from behind her left shoulder — stand and shoe in front of her, the bow over the shoe, sparkles at
  t+5; her body hides none of the shoe.
- front-right: the kanji 磨 at the left, the girl bending over the shoe on its stand at her right; at t+5 upright with
  sparkles; the meaning label clear of her.
- low front (near the learner's view): girl, stand and shoe all in frame beside the word; cloth on the heel while she
  rubs; at t+5 the three sparkles over the shiny shoe.
- Fault left: none measured. The only visual note is the shoe's darker-than-design colour (see "Where I left the
  plan"): it still reads as a brown shoe on the stand, and the dull→shiny darkening plus the sparkles carry the read.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last run lists no possible faults: `No measured faults. Still look at the pictures: the numbers cannot see
everything.` and `(no fault close-ups: no measured faults)`. The held close-ups (`held.jpg`) confirm the contact the
goals ask for: the palm's surface rests on the cloth's edge at her chest (t+0.5, from front/left/right) and rides the
cloth on the heel while she rubs (t+1.7, from front/left/right); the cloth never sits inside the fist. The cloth's
0.015u over the heel top is the rub, as the plan says, and the fault scan does not ask for more.

The plan's closing ask: would a child who has never seen 磨く guess "polish; shine"? Yes — a cloth rubbed back and
forth over a shoe, then the shoe darker and golden sparkles rising off it while the girl nods at her work. The
strokes are 0.4 s a leg with a cosine ease, so they read as three distinct rubs, not one wave; the plan's fallback
(abdomen riding each stroke) was not needed and not added.
## Round 2

Fixed F1, the reviewer's one finding. In `src/effects/vignettes/q-polish.js` the shine lerp was a second colour, but
`kitMaterial` sets the material colour to `0xffffff` with `vertexColors: true`, so the material colour *multiplies* the
heel/toe vertex colour `0x8a5a30`: the albedo became `0x8a5a30²` ≈ `#481a03` at rest and `#2d0c01` when shiny — the
plan's "big brown shoe" read black, and the shine step was only a darkening of black. The lerp is now a multiplier on
the vertex colours:

```js
const DULL = new THREE.Color(0xffffff), SHINE = new THREE.Color(0xa8a094);
// step(t), the lerp line itself unchanged:
shoe.material.color.lerpColors(DULL, SHINE, between(v, 3.9, 4.4) * (1 - between(v, 6.6, 7.4)));
```

`0xa8a094`'s linear channels (0.40 / 0.35 / 0.30) are exactly the plan's dull→shine ratios, so at rest the shoe shows
its designed `0x8a5a30` brown and at shine it darkens to the plan's `0x5a3418`; the vertex colours stay untouched, so
the rests and the colour reading are unchanged. I also updated the file's two comments (the beat line and the lerp's
comment) so they describe the multiplier, not the old tinted lerp. Nothing else changed — the stroke amplitude, the
grip, the timing and every other number are exactly as round 1 left them. This closes the "one thing I did not change"
note from the round-1 report: the shoe now rests at the layout's medium brown (round 1 had kept the plan's colours
because the plan said to; the reviewer has now directed the multiplier fix, so it is made).

Checks after the change:
- `node --check src/effects/vignettes/q-polish.js` → printed nothing (`SYNTAX-OK`).
- `npm test` → `ℹ fail 0`, last lines `recipe check ok` / `deck n5: 855 recipes ... 0 pair(s) at or above 0.72`.
- `node scripts/check-piece-costs.mjs vignette "^q-polish$"` → `718 recipes, 0 cost mismatches`.
- `check_goals` (goals `plans/qwen/qplans/066-migaku/goals.json`, loop 8) → `All checks: 17 of 17 PASS (with motion,
  seat and code checks)`; Snaps `none`; whole-loop faults `no measured faults at any moment`.
- `motion` (loop 8): shoe still, cloth out 1.2-3.87 (the strokes inside the window) and back 4.3-4.7; Snaps `none`.
- `node scripts/orbit.mjs w1523940 --times 1.7,3.3,5.0 --out plans/qwen/renders/066-migaku.jpg` → written.
- `node scripts/inspect.mjs w1523940 --goals ... --loop 8 --times 0.5,1.7,3.3,5.0 --out plans/qwen/renders/066-migaku`
  → exit 0, `## Goals: 9 of 9 PASS`, `No measured faults` at every moment, `(no fault close-ups: no measured faults)`.

I looked at the new learner renders the fix names: at t+0.5 the shoe on the stand is a medium brown heel-and-toe shoe
(the reviewer's sampled box now averages warm brown, not the old near-black), and at t+5 the shoe is visibly the darker
polished brown with the three golden sparkles rising off it — the "big brown shoe turns shiny" read the plan asks for.

Last inspect run's real Goals lines:
```
  PASS the shoe being polished shows big: 18 moments, e.g. t+0: shows 14% as big as the kanji (needs ≥ 12)
  PASS the stand it rests on shows: 18 moments, e.g. t+0: shows 25% as big as the kanji (needs ≥ 8)
  PASS the learner sees the girl: 18 moments, e.g. t+0: 97% visible (needs ≥ 85)
  PASS the learner sees the word: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the shoe rests on the stand (t+5 to t+8): 6 moments, e.g. t+5: shoe (brown/dark brown #8a5a30/#3a2a1a): touches T2 mesh stand (brown/brown #8a6a4a/#9a7a56)
  PASS sparkles shine over the shoe once it is polished (t+4.2 to t+6.2): 4 moments, e.g. t+4.5: 3 of 3 spark within 0.4u of shoe (needs ≥ 2)
  PASS the sparkles show (t+4.2 to t+6.2): 4 moments, e.g. t+4.5: 100% visible (needs ≥ 40)
  PASS her fist never sinks into the shoe, the stand or the cloth: 18 moments, e.g. t+0: nothing passes into it
  PASS she never leaves her spot: her foot stays on it: 18 moments, e.g. t+0: 0.1u apart (needs ≤ 0.18)
```
