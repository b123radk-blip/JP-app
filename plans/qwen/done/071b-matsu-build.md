# Report: 071b-matsu-build

## What I changed

- `src/effects/vignettes/q-wait2.js` — replaced the stub with the 待つ scene, built exactly as the plan describes:
  the traffic light as one merged mesh (base + post + housing, `solid(0x46505c, 0.4)`, named `light`), three separate
  lamp spheres (`lampRed` / `lampAmber` / `lampGreen`, `userData.flies = true`, emissive set at build and driven only by
  `v`), the `gal2` schoolkid (`TEEN * u`) at the kerb turned −15°, the kit `burst` named `sparkle`, and the hops / head
  shake / glances / the raised left hand from the plan's kit-call list. Loop 7 s.
- `src/effects/vcat-qw.js` — the `q-wait2` catalog line, now `VM(pdc('gal2') + 5, …, ['gal2'])` with the plan's description.

One deviation from the plan's literal code, explained under "Where I left the plan".

## Where I left the plan, and why

Nowhere on the design. One number in the plan's star-burst snippet could not be used as written, for two reasons:

1. The plan writes `pop(sparkle, between(v, 3.25, 0.25) * (1 - between(v, 3.85, 0.25)), …)`. `between(v, a, b)` takes a
   **start and an end** (`clamp01((v - a) / (b - a))`, as `q-pour.js` uses it: `between(v, 2.0, 2.2)`), not a duration.
   Passing `0.25` as the end collapses the rise to 0 everywhere, so the burst never showed at the payoff — the goal
   `the star burst pops above the light` FAILED on the first build.
2. Even read as the plan's timing table intends (rise 3.25→3.5, fall 3.85→4.1, "gone by 4.1"), the burst is only ~2% of
   the kanji at the goal's second sampled moment, t+4.0 (the whole-loop scan samples every 0.5 s, so it checks t+3.5 and
   t+4.0), and the goal needs ≥ 5% there. The plan's fall start (3.85) is incompatible with its own goal window [3.4, 4.0].

So I kept the plan's rise at the payoff (`between(v, 3.25, 3.5)`) and moved the fade to `4.0 → 4.25`: the burst rises as
the light turns green, stays full size through the jump and the goal window, and fades just after. Size `s: 0.20` and the
position are unchanged. The header comment now says "3.25-4.25". This is the only change from the plan's numbers; the
light, the lamps, the girl and every other beat are exactly as written.

Also kept as the plan wrote them (a benign code-check **warning**, not an error): the amber glance
`inOut(v, 2.4, 0.4, 2.7, 0.4)` starts going back (2.7) before it is all the way up (2.8). It is the plan's explicit value
for a brief glance at the amber, and the `looks` goals only measure the red and green glances, which pass.

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-wait2.js` → `syntax OK` (prints nothing but my echo).
- `npm test` →
  `ℹ tests 80 / ℹ pass 79 / ℹ fail 0 / ℹ cancelled 0 / ℹ skipped 1`,
  `content check ok: 855 cards …`, `deck n5: 855 recipes … 0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-wait2$"` → `728 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1410590 --goals …` → `11 of 11 PASS`, Snaps `none`, beat timeline matches the plan (see below).
- `node scripts/inspect.mjs w1410590 --goals … --loop 7 --times 0.5,1.7,2.8,3.6,5.0` → `## Goals: 8 of 8 PASS`,
  `no measured faults at any moment`, and the orbit render written.

Goals, last run (`check_goals`, loop 7) — 19 of 19 PASS overall:

```
  PASS the traffic light shows big: 14 moments, e.g. t+0: shows 46% as big as the kanji (needs ≥ 15)
  PASS the green lamp reads as a lamp of its own: 14 moments, e.g. t+0: shows 6% as big as the kanji (needs ≥ 5)
  PASS the star burst pops above the light (t+3.4 to t+4): 2 moments, e.g. t+3.5: shows 8% as big as the kanji (needs ≥ 5)
  PASS she stands beside the light, not in it: 14 moments, e.g. t+0: 0.29u apart (needs ≥ 0.05)
  PASS the learner sees the girl: 14 moments, e.g. t+0: 99% visible (needs ≥ 85)
  PASS the word is in view: 14 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS nothing passes into her: 14 moments, e.g. t+0: nothing passes into it
  PASS nothing passes into the light: 14 moments, e.g. t+0: nothing passes into it
```

Motion goals (11 of 11 PASS), including the two `looks` and the two jumps:

```
  PASS she stays at the kerb while the light is red (t+0.4 to t+1.2): gal2 drifts up to 0u and turns up to 0°
  PASS she fidgets at the red light: a little hop (t+1.35 to t+1.53): gal2 moves up 0.02u (needs ≥ 0.01)
  PASS she jumps for joy when the light turns green (t+3.3 to t+3.62): gal2 moves up 0.03u (needs ≥ 0.02)
  PASS she watches the red light while she waits (t+0.6 to t+1): gal2's face is up to 8° off lampRed
  PASS she watches the green lamp when it comes on (t+3.6 to t+4.4): gal2's face is up to 23° off lampGreen
```

Rounds (what I changed → N of M PASS):
- Round 1: built the scene exactly from the plan → **18 of 19** (the star-burst goal FAILED; see above).
- Round 2: corrected the burst `between` args and moved the fade to 4.0→4.25 → **19 of 19**.

Beat timeline vs the plan (`motion`): red glance turns the head at t+0.3–0.7; the two fidget hops move the hips
t+1.37–2.2 with the head shake over t+1–3.1; the joyful jump moves up t+3.37–3.5 and back down t+3.7–3.83; the left hand
rises t+3.33–3.83 (0.34u) and returns t+4.6–5; the final glance at the red returns the head t+5.33–6.4; `light: still`
(only the lamps' emissive changes). No snap anywhere, and the loop's end meets its start.

## What I see in the render (each of the six views, one line each, and any fault left)

Orbit at t+1.7 / t+2.8 / t+3.6 (`plans/qwen/renders/071-matsu.jpg`):

- front: the traffic light with its three lamps and the girl at the kerb beside it; at t+3.6 her arm is out and a star
  pops above the light.
- right side: the post and the girl in profile; the lamps read as three separate discs, none sunk into the housing.
- top: the housing from above with the lamps as circles; at t+3.6 the green star burst is visible over the housing.
- back-left: the girl and the light from behind-left; nothing floating or sunk.
- front-right: the kanji 待つ with the light and girl to its right, the meaning label under the kanji.
- low front: the girl and the light from a low angle; she stands on the ground except during the jump.

The emissive cycles read clearly in close-ups: at t+0.5 the red lamp glows and the amber/green are muted; at t+3.6 the
green lamp glows and the red is muted. A child would read "waiting at a red light, then it goes green and she jumps".

Fault left: only the intended jump (below). No other fault in any view.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

```
POSSIBLE FAULTS (each has close-ups on the faults sheet, at its worst moment):
  - T1 model gal2: FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.03u)
```

This is the joyful jump at t+3.6 (her bottom is 0.03u above the ground line at the peak of `0.03 * bump(v, 3.35, 0.5)`).
The plan calls for it: "she jumps for joy … feet leave the floor on purpose". It is the biggest of her hops and it is
back on the ground by t+3.9, so it is the fault the plan wants, not one to fix. The whole-loop scan (every 0.5 s) reports
no measured faults, and there are no snaps.

Everything else is as the plan asked: the light is 46% of the kanji, the green lamp reads as its own disc, the burst pops
above the light at the payoff, she stands 0.29u clear of it, she is 99% visible and the word 100%, and nothing passes into
her or into the light at any moment.