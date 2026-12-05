# Report: 033-kasa-umbrella-qwen4-tools

Blind rerun of plan 021 for card w1301940 (傘), scene `q-umbrella`, model qwen4, tag "tools". Built from the plan
alone; earlier runs' files were not opened.

## What I changed

- `src/effects/vignettes/q-umbrella.js` (the stub, replaced): girl `gal2` (ADULT*u) at x 0.62 facing the learner; one
  `THREE.Group` named `umbrella`, pivot the shaft's bottom, holding three named solidProps — `handle` (half-torus
  J hook #4a2a18), `shaft` (thin cylinder #303030), `canopy` (red #d03040 cone, radius 0.38u, height 0.12u, pivot its
  middle at 0.58 up the shaft so its rim sits 0.1 below the top; closed = radius 0.12x, height 2.5x); right hand
  `grip('R', …)` on the hook every frame with the palm against its inside; `many(DROP(u), 60)` named `rain`, every
  drop a pure function of t (its own x 0.05-1.15, z -0.2-0.3, phase; fall 1.5 -> 0 in ~0.6 s), drops over the open
  canopy stop at its top and splash. Beats exactly as the plan lists them (rain in 0.5-0.8, hunch + left hand over
  head 0.5-1.8, lift 1.0-1.8, open 1.8-2.4, sway 2.4-6.4, rain out 6.4-6.9, close 6.9-7.4, lower 7.4-8.0), loop 8.
- `src/effects/vcat-qw.js`: unchanged — the catalog line's cost `pdc('gal2') + 4` was already right (0 mismatches).

Rounds:
- Round 1: built the scene as planned. `check_goals`: **6 of 9 PASS**. Fails: right hand 0.12u (t+0) / 0.22u (t+2)
  from the handle — the grip centre was computed in group space but `grip` works in world space, so the hand never
  reached it; and the shaft passed through her head at t+5.5/6.5 — the plan's up-lean put the shaft inside the
  measured head (centre x 0.64, half-width ~0.14).
- Round 2 (fixes, measured first): grip centre/toward now through `group.localToWorld` / `transformDirection`;
  up-lean made steeper, `DIR_U (0.12, 0.975, -0.18)` (canopy middle (0.48, 1.11, -0.03), rim 0.08u above the head as
  the plan words it, shaft ~0.05u clear of the head); down-lean `DIR_D (0, -0.46, 0.888)`; canopy pivot re-centred to
  0.58 so the closed bundle hugs the shaft top instead of sticking past it into the floor. `check_goals`: **9 of 9
  PASS**, all checks 10 of 10. No further changes after that.

## Where I left the plan, and why

Three places where the plan's numbers could not all hold at once; each is a lean/anchor choice inside the code the
plan gave me, nothing new was built:

1. **Up pose.** The plan's canopy middle (0.52, 1.07, 0.0) with "the shaft leaning a little in" put the shaft
   through her head (round-1 fault: 4 skin points inside the shaft at t+5.5/6.5). A steeper lean (0.12, 0.975, -0.18)
   keeps the canopy over her head (goal: covers it, 0.07u gap) and the rim ~0.08u above the head (the plan's own
   "about 0.09u"), with the shaft passing beside the head as the plan demands.
2. **Down pose.** Hand at y 0.40 with a 0.62u shaft cannot point straight down and keep "the tip a little off the
   floor" (the tip would be 0.22u below it). The umbrella leans ~27° toward the viewer instead: tip 0.11u above the
   floor, closed bundle 0.06u above it. Side effect: the closed bundle hangs a little in front of her hip and passes
   in front of the meaning label's right edge on screen during t+0..1 and t+7.4..8 (it is in front of the label, both
   stay readable; inspect lists no label fault).
3. **Output paths.** The plan's inspect command names `plans/qwen/renders/030-kasa-umbrella-qwen4-high` (left over
   from the earlier run of this plan). Writing there would have overwritten that run's renders, which the plan forbids
   me to use; this run's orbit and inspect output are under `plans/qwen/renders/033-kasa-umbrella-qwen4-tools…`
   instead, as the README's `<plan name>` rule says.

The three whole-loop faults inspect lists are all the plan's design (see Inspection).

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-umbrella.js` — printed nothing.
- `npm test` — last lines:
  `ℹ tests 72` / `ℹ pass 71` / `ℹ fail 0` / `ℹ skipped 1` /
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips` /
  `deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)` /
  `  0 pair(s) at or above 0.72` / `recipe check ok`
- `node scripts/check-piece-costs.mjs vignette '^q-umbrella$'` — `701 recipes, 0 cost mismatches`
- `node scripts/motion.mjs w1301940 --goals plans/qwen/goals/033-kasa-umbrella-qwen4-tools.json` — Snaps:
  `none: everything moves smoothly, through the wrap and the strokes finishing`; motion goal
  `PASS moves smoothly: no snaps, the loop ends where it starts: no snaps`. Beat timeline held against the plan:
  still before t+0.47; hunch (head tips) 0.53-0.83 and back 1.27-1.67; left hand up 0.47-0.9, down 1.2-1.8;
  umbrella/handle/shaft up 1.03-1.77, down 7.43-8.0 (tip 127°/128°, mirror images); canopy scale measured closed at
  t+1.8, opening at t+2.1 (0.66 wide), open at t+2.5 (0.74), closing at t+7.2 (0.32), closed at t+7.5 — open
  1.8-2.4, close 6.9-7.4 as planned; chest sway 0.01u at 5.67-5.87 (the plan's "small, slow" sway); rain window
  0.6-6.4 per the goals.
- `node scripts/orbit.mjs w1301940 --out plans/qwen/renders/033-kasa-umbrella-qwen4-tools.jpg` — rendered.
- `node scripts/inspect.mjs w1301940 --goals … --loop 8 --times 0.4,1.4,3.5,7.6 --out plans/qwen/renders/033-kasa-umbrella-qwen4-tools`
  — `## Goals: 9 of 9 PASS`, lines pasted below.
- `seat` at t+0.4/3.5/7.6 and `review_numbers` — `All checks: 10 of 10 PASS (with motion, seat and code checks)`;
  code check on the scene file: `0 errors, 0 warnings`.

Goals, last run (all nine):
```
  PASS her right hand holds the umbrella's handle at first (t+0 to t+1): 4 moments, e.g. t+0: 0.04u apart (needs ≤ 0.04)
  PASS her right hand holds the handle while it is up (t+1.8 to t+7.5): 12 moments, e.g. t+2: 0.02u apart (needs ≤ 0.04)
  PASS the open canopy is just above her head (t+2.5 to t+6.9): 9 moments, e.g. t+2.5: 0.07u apart (needs ≤ 0.25)
  PASS the open canopy covers her head (t+2.5 to t+6.9): 9 moments, e.g. t+2.5: 0.07u apart (needs ≤ 0.2)
  PASS nothing passes through her (shaft, canopy and handle outside her; her hand against the handle, not in it): 19 moments, e.g. t+0: nothing passes into it
  PASS the learner sees her: 19 moments, e.g. t+0: 98% visible (needs ≥ 75)
  PASS the learner sees the kanji: 19 moments, e.g. t+0: 100% visible (needs ≥ 95)
  PASS the open umbrella shows big (t+2.5 to t+6.9): 9 moments, e.g. t+2.5: shows 83% as big as the kanji (needs ≥ 25)
  PASS rain falls (t+0.6 to t+6.4): 12 moments, e.g. t+1: 1 of 1 rain within 1.5u of gal2 (needs ≥ 1)
```

## What I see in the render (each of the six views, one line each, and any fault left)

- front: t+0.5 the girl stands right of the kanji holding the closed umbrella at her side (red bundle pointing
  down-forward); t+1.5 mid-lift with rain drops all around; the kanji is clear.
- right side: the girl edge-on, the lowered bundle pointing down-forward in front of her; t+1.5 rain around her;
  nothing floats or sinks.
- top: head and shaft from above, the closed bundle below pointing down-forward; t+1.5 the review camera sits inside
  the rain pool so drops read as big spheres — a camera artefact, not a scene fault.
- back-left: from behind she holds the umbrella at her side, t+1.5 rain all around her; no hidden fault.
- front-right: the closed bundle tilts toward the viewer and crosses the meaning label's right edge on screen at
  t+0.5 (the one fault left, see below); t+1.5 the lift reads well with rain.
- low front: t+0.5 the girl with the closed bundle at her side, face clear; t+1.5 the raised umbrella and rain read
  instantly — a child sees rain, an umbrella opening over a girl who stays dry.

`held.jpg` (handle close up from front/left/right at t+0.4): the palm is against the J hook, the fist is not round
it; the hook and shaft sit right in the hand from all three sides.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

Last run (the t+0.4 and t+3.5 sections; the whole-loop list carries the same three faults, at 0.11 / -0.13 / 0.07u):
```
  - T3 mesh shaft (dark brown #303030): FLOATS ABOVE the ground line (bottom of the kanji) (gap 0.11u)
  - T4 mesh canopy (red #d03040): SUNK INTO T3 mesh shaft (dark brown #303030) (gap -0.09u)
  - T3 mesh shaft (dark brown #303030): FLOATS ABOVE T1 model gal2 (gap 0.07u)
  - T4 mesh canopy (red #d03040): SUNK INTO T3 mesh shaft (dark brown #303030) (gap -0.13u)
```
- shaft FLOATS ABOVE the ground (0.11u, t+0..1): the umbrella is in her hand, lowered by the plan with "the tip a
  little off the floor" — it is held, not resting. Fine.
- canopy SUNK INTO shaft (-0.09..-0.13u): the shaft goes through the canopy by design (the plan: canopy at the
  shaft's top, its rim 0.1 below the top). Fine.
- shaft FLOATS ABOVE gal2 (0.06-0.07u, t+2..7.5): the plan wants "the shaft passes beside her head, never through
  it", and the goal `clear: gal2` needs that gap. Fine.
- What is left: the closed bundle crossing the meaning label's right edge on screen for the first second and the
  last half second (the down-lean, see "Where I left the plan"). Nothing else.