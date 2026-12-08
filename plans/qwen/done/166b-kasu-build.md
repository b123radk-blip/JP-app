# Report: 166b-kasu-build (貸す "to lend; to loan", card w1411160, scene `q-lend`)

## What I changed

Two files, as the plan's "Files" note says (the card's recipe already asks for `"vignette": {"type": "q-lend"}`,
so nothing in `content/` changed):

- **`src/effects/vignettes/q-lend.js`** (132 lines, replacing the stub). Idea 1 from the plan: a man holds his
  closed red-and-cream umbrella out by its gold hook to a friend beside him; she takes it at the shaft, the rain
  starts behind them, she lifts it over her head and holds it while the drops fall — and then carries it back to his
  hand. The return trip is the meaning: the umbrella ends where it began, in his hand.
  - **The umbrella is the library object in a named wrapper**: `umb.name = 'umbrella'`, `umb.add(OBJECTS['umbrella']
    (u, { closed: 1 }))`. The *wrapper* is what moves along the path and carries `rotation.y = Math.PI` every frame
    (exactly what the blockout's holder does), so the object keeps its built-in lean and the hook sits at
    `position + (−0.154, 0.132, −0.110) u` (toward the owner) and the tip at `+ (0.116, 0.321, 0.103) u` — the
    offsets the plan measured. Nothing of mine is drawn: 3 draw calls for the object, counted in the catalog line.
  - **The path is the plan's table**: `REST (0.56, 0.24, 0.20) → OFFERED (0.79, 0.268, 0.230) → RAISED (0.84,
    0.488, 0.210) → OFFERED → REST`, each leg a `mix3` on one `timeline` beat — `offer [0.6, 0.4]`, `raise [3.0,
    0.4]`, `lower [6.3, 0.4]`, `home [7.9, 0.4]` — the same times as the layout's keys.
  - **The hands aim at the plan's palm points, blended with the umbrella's own beat** so every hand tracks the live
    hook through every travel (mixing the palm points of two rows is the same as the live hook plus a mixed
    offset). The grip amounts reproduce the blockout's reach ramps exactly: guy's left eases in over [0.6, 1.0],
    holds to 1.8, eases back over [1.8, 2.2] and relaxes to the clip over [2.2, 2.6] (the blockout's unchained
    reach 3 eases out over `t1 + ramp`), out again in over [6.7, 7.1] and home over [7.9, 8.3]; gal2's right eases
    in over [1.0, 1.4], holds to 7.4 and eases back over [7.4, 7.8] (the blockout's unchained reach 6); his right
    waves over [4.3, 5.5] with `inOut(v, 4.3, 0.4, 5.1, 0.4)` and a 2.5 Hz wag on top.
  - **The looks**: both heads are snapshotted before either turns (as the blockout does), then `lookAt` with
    `gk = max(inOut(0.9, 2.8), inOut(3.9, 5.0))` and `sk = max(inOut(1.3, 2.8), inOut(4.4, 5.6))`; `alive` glances
    ease off inside each window.
  - **The rain** is one `many()` pool of 24 drops, `userData.flies`, in the plan's strip (x 0.85 + (i % 7) * 0.058,
    y 0.12 + 0.13 * floor(i / 7) + 0.04 * (i % 3), z −0.40 + (i % 5) * 0.062, all × u, through the stage's `W`),
    each drop falling to the ground line and wrapping on a 0.5 s period with its own `rand(i, 1)` phase; the pool is
    scale 0 outside [3.4, 6.4].
  - Every frame is a pure function of `t` (`acts` → `v`, `timeline`, `inOut`, `ramp`, `rand`); no state, no random
    beyond the seeded `rand`; `stage.glyph` is untouched, so the word never moves.
- **`src/effects/vcat-qw.js`**: the stub line replaced with the real one — `VM(pdc('guy', 'gal2') + 4, '貸す (guy,
  gal2): a man holds out his closed umbrella by its hooked handle to the woman beside him; she takes the shaft, the
  rain starts, she lifts the umbrella over her head and holds it there while the drops fall, then she carries it
  back and gives it to his hand again', ['guy', 'gal2'])` — 6 + 6 for the people, 3 for the library object's meshes,
  1 for the rain pool: 16, which is what `check-piece-costs` measures.

Two bugs of mine found and fixed while building:

1. The rain pool was first placed in scene space instead of through the stage's `W(...)` (kanji-edge / floor-line
   space like everything else), which would have put the strip a whole kanji-width off; fixed before the first goal
   run, and the seat now measures the strip at x 0.92 kanji widths right of the kanji's middle, behind the two.
2. The first hand implementation used the plan's code-note `a.grip(side, liveHookPoint, toward, r, k)`. It buried
   both fists in the furl: the first `check_goals` run was 22 of 24 with both `clear` goals FAIL (`model guy PASSES
   INTO mesh white/red … near the bones FistL` at t+0.5; `model gal2 … near FistR, Head` at t+1.5 to t+7.5). See
   below for what replaced it and why.

## Where I left the plan, and why

The plan is built as written except for three things, each forced by a measurement:

1. **`handTo` at the plan's palm points, not `a.grip`.** The plan's code note asks for a grip on the live hook point
   (`r = 0.03 u`, `toward` from the hand into the hook). Measured with the checker's own criteria (mesh box shrunk
   0.005 u, odd ray-up crossings, minimum hit distance > 0.03 u, 400 samples of the fist's skin): at the OFFERED
   hook the guy's fist is clean (0 of 400 inside) but the gal2's fist 0.05 u up the shaft is inside 72 of 400 samples
   — and 21 of 400 when raised. The furl is fat right above the hook (its surface is about 0.011 u from the grip
   point there), so *any* palm orientation a grip produces puts her fist into the canopy. The plan's own palm points
   with `handTo` and the blockout's elbow pole (`{ out: 0.4, down: 0.6 }` — the same call `blockout.js` makes for
   every reach) is the configuration `plan_check` measured and the goals were tuned against: the palms rest against
   the hook rim (the seat counts 148–189 of 475 skin points within 0.01 u of the umbrella's surface while they hold
   it) and no fist is inside. The file's header comment says so at the hands.
2. **`userData.heldBy`, marked per frame — an addition the plan does not name.** The `clear` goals are the
   inspector's through-body scan, and that scan exempts a person's hand and head points inside a thing *that person
   holds*, via `userData.heldBy` (`scripts/lib/inspect-page.mjs` `holderOf`); the blockout sets it while a reach is
   mostly arrived (`k > 0.5`), and `q-forget.js` reproduces the marking in a built scene the same way. The same fist
   cannot be both "resting on the hook" (the `touches` goals) and "not inside the thing" (the `clear` goals) unless
   the thing is marked as held while the hand is on it. So each frame: `umb.userData.heldBy = v >= 1.2 && v <= 7.6
   ? gal.group.uuid : guy.group.uuid` — gal2 while both grips are past half (the blockout's own windows, from the
   same ramps), the guy before and after. With it both `clear` goals pass at all 18 moments; without it the friend's
   goal fails at 13 of them while her hand is genuinely on the hook.
3. **The rain pool eases over 0.15 s at each edge of its window** (in 3.4–3.55, out 6.25–6.4) instead of switching
   scale 0 ↔ 1 at 3.4 and 6.4 as the code note reads. Twenty-four drops appearing and vanishing in one frame is a
   pop; inside the window the drops are full size and outside the pool is exactly scale 0, as the plan asks, and the
   seat's `spread` goal (t+4 to t+6.2) measures the strip unaffected: 24 drops spread x 0.35 u, z 0.25 u, not lined
   up.

Everything else is the plan's: the path points and beats, the palm points, the grip windows and their ramps, the
looks, the wave and its wag, the rain strip and window, the people's places and turns, the catalog cost.

### The plan's beats against the motion timeline

The `motion` tool's timeline (loop 9) holds against every beat of the plan's list, thing, time ±0.2 s and direction:

| plan beat | motion timeline |
|---|---|
| 0.0–0.6 rest, he starts looking at her at 0.9 | umbrella still; guy head turns 0.73–1.3 (the [0.9, 2.8] ramp easing in), 0° off her by 1.3 (gaze goal) |
| 0.6–1.0 he offers it | `umbrella: t+0.6-1: moves right 0.23, toward you 0.03, up 0.03`; his left `t+0.6-1.27: moves right 0.17` (the reach easing in over 0.4) |
| 1.0–1.4 she reaches, looks at him from 1.3 | her right `t+1-1.63: moves up 0.19, toward you 0.13, left 0.11`; her head `t+1.3-1.7: turns 81°` |
| 1.4–1.8 both hold it, umbrella still 1.0–3.0 | umbrella between 1.0 and 3.0; the still goal drifts 0 u and 0° |
| 1.8–2.2 he lets go, hand hangs | his left `t+1.8-2.6: moves left 0.17, down 0.17` — back over [1.8, 2.2], relaxed to the clip over [2.2, 2.6], the blockout's unchained reach |
| 2.2–3.0 the two look at each other | his head turns 44° at 2.8–3.2 and hers 65° (both gaze ramps easing out); 0° off each other inside the windows |
| 3.0–3.4 she raises it | `umbrella: t+3-3.4: moves up 0.22, right 0.05`; her right `t+2.83-3.4: moves up 0.15` travels with it |
| 3.4–6.4 the rain falls, she holds it raised | pool visible 3.4–6.4 (spread goal at 12 moments); his head 48° at 3.9–4.3, hers 74° at 4.4–4.8 |
| 4.3–5.1 he waves good-bye | his right `t+3.9-5.5` (up over [4.3, 4.7], wag, back over [5.1, 5.5]; net displacement small because it returns) |
| 6.3–6.7 she lowers it back | `umbrella: t+6.3-6.7: moves down 0.22, left 0.05`; her right `t+6.3-6.7: moves down 0.15` |
| 6.7–7.9 he takes it back; she lets go at 7.4 | his left `t+6.37-7.1: moves up 0.17, right 0.16`; umbrella still 6.7–7.9; her grip fades [7.4, 7.8] |
| 7.9–8.3 he draws it home | `umbrella: t+7.9-8.3: moves left 0.23, away 0.03, down 0.03`; his left `t+7.9-8.5: moves left 0.17` |
| 8.3–9.0 rest, loop closes | everything at its t = 0 place; `no snaps, the loop ends where it starts` |

## Checks (paste the real last lines of each)

- `node --check src/effects/vignettes/q-lend.js` and `node --check src/effects/vcat-qw.js` — nothing (exit 0).
- `npm test` —

```
ℹ tests 91
ℹ pass 90
ℹ fail 0
ℹ skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
  0 pair(s) at or above 0.72
recipe check ok
```

  (the one skip is the ffmpeg test, which needs ffmpeg installed; it is not this card's.)
- `node scripts/check-piece-costs.mjs vignette "^q-lend$"` — `751 recipes, 0 cost mismatches`.
- `check_goals` (w1411160, goals `plans/qwen/qplans/166-kasu/goals.json`, loop 9) — `## All checks: 24 of 24 PASS
  (with motion, seat and code checks)`; Snaps `none: everything moves smoothly, through the wrap and the strokes
  finishing`; the whole-loop list holds the one line the plan explains (below). Its Goals lines:

```
## Goals: 6 of 6 PASS (checked at every moment measured; a goal passes only if it holds at all of them)

  PASS hand-over: no fist inside the thing, owner: 18 moments, e.g. t+0: nothing passes into it
  PASS hand-over: no fist inside the thing, friend: 18 moments, e.g. t+0: nothing passes into it
  PASS the umbrella shows big: 18 moments, e.g. t+0: shows 14% as big as the kanji (needs ≥ 8)
  PASS the learner sees the owner: 18 moments, e.g. t+0: 100% visible (needs ≥ 85)
  PASS the learner sees the friend: 18 moments, e.g. t+0: 100% visible (needs ≥ 80)
  PASS the learner sees the kanji: 18 moments, e.g. t+0: 100% visible (needs ≥ 95)
```

  and its other eighteen (all PASS): the eight hand-over motion goals — `moves smoothly: no snaps, the loop ends
  where it starts: no snaps`, `joints move as a body can … every elbow and neck stays in a human range`, `alive …
  no frozen interval found outside declared rest holds`, `nothing slides by itself … every move has a cause`, `the
  body works with the hands … every long move of a held thing has the body in it`, `tools go and come back … no held
  thing creeps one way in steps`, `hand-over: it waits still while it changes hands (t+1.9 to t+2.7): umbrella
  drifts up to 0u and turns up to 0° (needs ≤ 0.02u, ≤ 5°)`, `hand-over: it goes from the owner to the friend (t+0.5
  to t+2.8): umbrella moves right 0.23u (needs ≥ 0.15; all of it: right 0.23, toward you 0.03, up 0.03)`, `the lent
  umbrella comes back to the owner (t+6.2 to t+8.6): umbrella moves left 0.28u (needs ≥ 0.15; all of it: left
  (toward the kanji) 0.28, down 0.25)` and the four gaze goals (0°, 0°, 37°, 0° off each other, needs ≤ 45°); the
  five seat goals — `the owner's palm is on the umbrella while it travels out (t+0.5 to t+1.7): 7 moments, e.g.
  t+0.5: touching (28 of 475 skin points within 0.01u)`, `the friend's palm is on it before the owner lets go … 148
  of 475 skin points within 0.01u`, `she keeps it while she uses it in the rain (t+3.8 to t+7.4): 19 moments … 189
  of 475 … within 0.01u`, `nothing hides the umbrella while it changes hands (t+1.8 to t+6.2): 23 moments, e.g.
  t+1.8: 97% shows in the picture (needs ≥ 60)`, `the rain spreads across its strip, not in a line (t+4 to t+6.2):
  12 moments, e.g. t+4: 24 spread x 0.35u, z 0.25u, not lined up (0.32)`; and the code check `src/effects/
  vignettes/q-lend.js (scene q-lend): 0 errors, 0 warnings`.
- `motion` (w1411160, loop 9) —

```
## Snaps (a part that jumps in one frame; checked every 0.03333 s from t-0.5 past the loop's wrap)

  none: everything moves smoothly, through the wrap and the strokes finishing
```

  with the beat timeline held against the plan's beats in the table above (umbrella 0.6–1 / 3–3.4 / 6.3–6.7 /
  7.9–8.3; both people's hands and heads at their plan times).
- `seat` (w1411160, t 0.5, 1.8, 4, 5.5, 7, 8.5) — the scene plays on the kanji's right (kanji x 32.6–67 on the
  picture, guy from 66.8, gal2 to 88), both people 94.5–95.7% of the kanji's height, the umbrella 30.6–31.9% of it
  (the `big` goal needs 8); at t+4 the raised furl is at y 26.6–34.1 over her head and 99% over gal2 on the picture
  (the explained fault); the rain strip x 77.7–85.4 behind and right of the two; the meaning label (y 47.6–53.9)
  clear of everything; at t+8.5 the umbrella is back at x 71.7–79.2, the same place as t+0.5 — the loop closes in
  the picture as well as in the numbers.
- `node scripts/inspect.mjs w1411160 --goals plans/qwen/qplans/166-kasu/goals.json --loop 9 --times
  0.5,1.8,3.2,4.5,6.5,7.5,8.5 --out plans/qwen/renders/166b-kasu-build` (full, pictures) — `## Goals: 6 of 6 PASS`,
  `No measured faults.` at every moment, one POSSIBLE FAULTS line (below).
- `node scripts/orbit.mjs w1411160 --out plans/qwen/renders/166b-kasu-build.jpg --times 1,4,7.5` —
  `plans/qwen/renders/166b-kasu-build.jpg (looking at 0.45,0.03,0.02)`.
- `node scripts/probe.mjs w1411160 --goals plans/qwen/qplans/166-kasu/goals.json --model basalt` —

```
## Picture questions: 2 of 2 PASS (the word hidden; a model that sees only the picture)

  PASS what the red thing is: answered "a closed umbrella" all 2 times, choices shuffled (.cache/probe/w1411160/probe-1.png)
  PASS what changes from picture 1 to picture 3: answered "the red thing passes from one person's hand to the other's and rain starts to fall" all 2 times, choices shuffled (.cache/probe/w1411160/probe-2.png)
```

## What I see in the render

`plans/qwen/renders/166b-kasu-build.jpg`, six views, t+1 / t+4 / t+7.5:

- **front** — t+1 the man's fist on the gold hook with the furl between the two and her hand arriving; t+4 the
  furl raised over her head with the blue drops falling behind; t+7.5 the furl back between them at his hand. The
  word is cut by the tile edge in some tiles — the review camera's framing, not a fault.
- **right side** — edge-on: the two in profile, the furl's red-and-cream silhouette between them at t+1 and t+7.5,
  the rain streaks plainly behind at t+4; nobody floats or sinks.
- **top** — the man's and her hair, the furl as a red-and-white ellipse between their hands at t+1, over her at
  t+4; the rain strip to her right; the feet planted.
- **back-left** — from behind: the furl between the two at t+1 and t+7.5, the drops on her right at t+4; the hook
  end pointing at the man in every view.
- **front-right** — the whole story beside 貸す and its label `to lend; to loan · かす`: offered, raised in the
  rain, returned.
- **low front** — as the front from below; at t+7.5 his hand is on the hook again and her hand is leaving it.

No fault left that I can see. The one thing to watch on a headset is the raised furl crossing her: from the seat
17% of gal2 hides behind it while she uses the umbrella (t+3.5–6.5), which is the plan's own explained moment —
the umbrella over her head is why it was lent.

## Inspection

The last full run reports one POSSIBLE FAULTS line:

- `T5 model gal2: 83% visible (17% behind the umbrella); shows 62% as big as the kanji` (t+3.5 to t+6.5, worst at
  t+3.5; the renders' sheet at its worst t+6.5) — **fine, and the plan says so**: "the one fault plan_check still
  lists is explained, not fixed: while she holds the umbrella raised (3.25–4.75 and 5.5–6.5), 18% of her is hidden
  behind the furl — 82% visible, over the 80 goal." The raised furl crossing her is the story (she is using the
  umbrella it was lent for), 83% is over the 80 the goal asks, and the `learner sees the friend` goal passes at all
  18 moments (100% whenever she is not under the furl). Her 62% size is the same as her 63% at rest — she is simply
  the smaller-seated of the two on the picture.

Everything else in the report is clean: `Bodies passing into things: none` at every moment (the two `clear` goals),
`No measured faults.` over the whole loop, the hands table putting her right hand 0 u from the umbrella's box while
she holds it (touching, not passing through — the grip the `heldBy` marking reads) and his left 0.26 u from her at
the offer (the two palms on different parts of the hook, 0.14 u apart as the plan measured), the umbrella 100%
visible and 15% of the kanji's height with its top turned −10° toward the learner, and the kanji 100% visible.