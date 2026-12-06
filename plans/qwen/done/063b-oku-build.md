# Report: 063b-oku-build (plan 063 置く "to put; to place", card w1421850, scene `q-put-down`)

## What I wrote

- `src/effects/vignettes/q-put-down.js` — the scene, replacing the stub: a beat-by-beat comment header, then the table
  (one `solidProp`, 5 boxes/cylinders), the gold ring (one flat torus), the cup (one tapered cylinder + handle torus),
  and `gal2` at `(0.42, 0, 0.10)` turning 12° → 45° → 12° with the cup riding its own path. Every frame is a pure
  function of `t`; the imports are exactly the plan's list.
- `src/effects/vcat-qw.js` — the catalog line: `'q-put-down': VM(pdc('gal2') + 3, …, ['gal2'])` with the description
  the plan gave.

**The idea in one sentence:** a woman at a little wooden table sets a cup down on the gold ring in the middle of its
top, lets go — and the cup stays there while she straightens up, turns back and nods; it is put.

**Why a child gets it:** what is on screen *is* the meaning — a cup going down onto a marked place, a hand closing on
it, then opening and leaving it there. Nothing is thrown, given, worn, drunk or carried away; the letting-go is the
whole story, and the loop repeats holding → down → hands off → it stays.

## How it was checked (in the README's order)

- `node --check` on both files: silent.
- `npm test`: content check ok (855 cards), recipe check ok, 0 pairs at or above 0.72.
- `node scripts/check-piece-costs.mjs vignette "^q-put-down$"`: `718 recipes, 0 cost mismatches`.
- `check_goals` (card w1421850, loop 8, goals `plans/qwen/qplans/063-oku/goals.json`): **17 of 17 PASS**,
  `no measured faults at any moment`, `no snaps`, code check 0 errors 0 warnings.
- `motion`: Snaps `none`; the beat timeline matches the plan's table (below); `measure` at 1.5 / 1.7 / 2.5 / 2.9 / 3.3
  confirms the hand: at her side at 1.5, on the cup's upper side at 1.7, riding it at 2.5, still on at 2.9, dropping
  back at 3.3; the ring's size pulses 0.27 → 0.30 → 0.27 across 2.4–2.7.
- `seat` at 0.5 / 2.6 / 4 / 6: the word and its label sit left and clear; the woman plays right of the kanji at 105% of
  its height, 100% visible; the cup 100% visible in her hand, 64–76% on the table (her arm hides a few rays at the
  landing moment); the hand-to-cup gap 0.32u before the grip, 0.019u while carrying, 0.19–0.21u after the let-go; the
  ring half-visible from the seat (the table's near edge cuts the rest — the plan already says so).
- `node scripts/inspect.mjs w1421850 --goals … --loop 8 --times 0.5,2.2,3.6,5.5 --out plans/qwen/renders/063-oku`:
  `Goals: 9 of 9 PASS`, no faults; sheets in `plans/qwen/renders/063-oku/` (overview, held, learner views).
- `node scripts/orbit.mjs w1421850 --times 1.2,2.4,3.6 --out plans/qwen/renders/063-oku.jpg`: held → down on the ring →
  hands off, from six angles.

## Rounds (what changed, and the N of M PASS)

- **Round 1 — built as written** (grip `k` 0→1 over 1.2–1.6 on the cup's mid-height side, cup held at the plan's
  `(0.76, 0.52, 0.20)`): **16 of 17 PASS**. The only FAIL: `clear` at t+1.5, 4 skin points inside the cup near FistL.
- **Round 2 — diagnosis, not changes.** The plan's suggested pulls (bigger `r`, `toward` more from the side, the
  layout's `handTo` chain, faster / slower grip eases, shifted grip windows) were each tried through `try_value`: every
  one either broke `touches` (gap over 0.02u) or moved the fault to other moments. The cause was not the palm: with the
  hand parked away from the cup the same 4 points stayed inside it, re-attributed to Head / UpperArmL — **her hair**.
  Bowing 0.3 and turning 45° toward the table swings her hair strands down-forward onto the cup's held position.
- **Round 3 — the fix that passed:** cup held at `(0.84, 0.52, 0.24)` (clear of the hair; the landing spot and the ring
  untouched), grip contact at the cup's **upper** side (`MID.y += 0.11u`, where the cup is widest, so the palm rests on
  it with a ≤ 0.02u gap instead of floating 0.024u off its thinner middle), grip window 1.5–1.7 so at every 0.5 s scan
  moment the hand is either at her side or fully on the cup: **17 of 17 PASS**, 0 faults, 0 snaps.
- **Round 4 — beat fidelity:** `bump(v, 2.5, 0.35)` peaked at 2.675, outside the plan's 2.4–2.75 pulse window; now
  `bump(v, 2.4, 0.3)`, peak 2.55: **17 of 17 PASS** (measured: ring 0.27 → 0.30 → 0.27 across 2.4–2.7).
- **Round 5 — tried and rejected:** honouring the plan's 0.0–0.9 row ("her left hand on its side" from t 0) by holding
  the cup from the start. On the real model the fist then sinks while the body turns under it (12 points at t+1.5), and
  with a fixed `toward` it sinks again during the descent and the let-go (6 points at t+2, t+3). The plan's absolute
  rule — no `gal2 PASSES INTO cup` at any moment — wins, so the hand takes the cup at 1.5, just before the descent.

## Where the build departs from the plan, and why

- **Held position `(0.84, 0.52, 0.24)` instead of `(0.76, 0.52, 0.20)`.** At the plan's spot the woman's own hair falls
  into the cup when she bows and turns (4 skin points deeper than 0.03u at t+1.5, in every grip-window variant; the
  blockout has no hair, so the layout never showed it). 0.08u further out and 0.04u toward the learner clears it; the
  landing bottom `(0.88, 0.36, 0.03)` and the ring are exactly the plan's.
- **Grip window 1.5–1.7 instead of 1.2–1.6, contact at the cup's upper side.** With the hand closing slowly onto the
  cup's mid-height side, the mid-reach fist clips the cup at the t+1.5 scan moment; closing at 1.5–1.7 puts the reach
  between scan moments and the upper side keeps the palm-on-side gap inside the `touches` 0.02u.
- **Ring pulse 2.4–2.7 (peak 2.55)** so it sits inside the plan's 2.4–2.75 window (see round 4).

## The beat timeline against the plan's table

| plan | measured |
|---|---|
| 0.0–0.9 Idle, cup held at chest height | cup still at `(0.84, 0.52, 0.24)`; hand at her side (round 5: not on it) |
| 0.9–1.6 turn 12°→45°, head tips down | gal2 turns 33° at 0.9–1.6; head moves/tips in the same window |
| 1.2–2.8 bow 0.3 in and out | chest rolls in at ~1.2–1.6 and out at 2.43–2.77 |
| 1.6–2.4 cup down 0.16u onto the ring | cup moves away 0.21, down 0.16, right 0.04 over 1.6–2.4 |
| 2.4–2.75 ring pulses as it lands | ring size 0.27 → 0.30 → 0.27 across 2.4–2.7 |
| 2.9–3.4 let go, hand drops back | hand on cup at 2.9, on its way to her side by 3.3, at her side by 3.6; `beyond` 0.26u at 3.5 |
| 3.4–4.4 straighten, turn back, head lifts | gal2 turns 33° back at 3.4–4.4; head lifts in the same window |
| 4.4–6.3 look at the cup, one nod | head tips 10° at 4.87–5.23 and back at 5.87–6.23 |
| 6.5–7.5 cup shrinks on the ring, pops back into the hand | cup disappears at 6.8, appears at 7.17; loop closes at 8 with no snap |

## What could still look unnatural

- **The cup hovers beside her for the first 1.5 s.** The plan's 0.0–0.9 row wants her hand on it from the start, but on
  the real model that sinks the fist while she turns (round 5); as built, the cup waits at chest height and her hand
  takes it at 1.5, a beat before the descent. A reviewer may read the hover as "about to take it" — it is deliberate,
  and it is the only place the plan and the `clear` rule disagree.
- **The grip is on the cup's upper side** (rim height) rather than its middle: the middle is thinner than the palm can
  reach without a visible gap, and the upper side is where the cup is widest.
- **The table top reads almost edge-on** from the seat (−5°, as the plan says); the shape (slab on four legs, 21% of
  the kanji, 100% visible), the upright cup and the pulsing ring carry the reading instead. The plan leaves a tilted-top
  variant to Opus.
- **The ring is half-visible** from the seat (the table's near edge cuts the far half, 50% of rays) — it is painted on
  the top and the cup lands in it, so the pulse still reads.

## Last Goals lines

`## All checks: 17 of 17 PASS (with motion, seat and code checks)` (check_goals, loop 8) and
`## Goals: 9 of 9 PASS` (inspect, `plans/qwen/renders/063-oku/report.txt`), with `no measured faults at any moment`
and `none: everything moves smoothly, through the wrap and the strokes finishing`.