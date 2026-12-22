# Report: 215b-door-build.md

## What I changed
- Wrote the body of `src/effects/vignettes/q-door-to.js` (was a stub): a shiba (`actor('shiba', 0.36u)`) follows the plan's DOG keys linearly, the `panel-door` library object swings on the plan's DOOR keys about a hinge wrapper at (0.73, 0, 0), and clips switch hard from the plan's CLIP table, with `dog.alive(v, { loop: 10 })` every frame. `acts(ctx, t, 10)`, `v = 0` while the strokes draw.
- The object file's origin is its bottom middle, not the hinge, so the leaf sits 0.27u right inside a `door`-named hinge group (leaf +x, front +z) that rotates.
- Frame built as three separate named pieces (`postL`, `postR`, `lintel`), not one merged mesh: a merged frame's bounding box contains the door and the whole-loop scan flagged `frame SUNK INTO` the leaf at every closed moment. Posts sit at ±0.31 (0.015u clear of the leaf edges instead of overlapping 0.005u) and the lintel is 0.01u above the leaf top.
- `src/effects/vcat-qw.js`: `q-door-to` line now describes the scene, models `['shiba']`, cost 10 (built 14 draw calls total with the card's recipe base).

## Where I left the plan, and why (or "Nowhere")
Nowhere on staging, timing, or clip choices. Only construction details above: the hinge wrapper (the object's origin differs from the plan's note), separate frame pieces (bbox fault), and the 0.01–0.015u frame clearances.

## Checks (paste the real last lines of each)
- `node --check src/effects/vignettes/q-door-to.js` — no output.
- `npm test` — `content check ok: 855 cards ... recipe check ok`, `0 pair(s) at or above 0.72` (no FAILED).
- `node scripts/check-piece-costs.mjs vignette "^q-door-to$"` — `764 recipes, 0 cost mismatches`.
- `check_goals` (w1266970, goals, loop 10) — `All checks: 13 of 13 PASS`; `no measured faults at any moment`; `Snaps: none`.
  Goals: shiba shows PASS (min 100%, needs 80); kanji clear PASS (100%, needs 95); nothing passes into the shiba PASS; door big when shut PASS (436.21%, needs 15). Motion: door turns 60° open and 60° shut; shiba away 0.91u, toward 0.6u; moves smoothly PASS. Seat: shut door 98% shows (needs 60).
- `motion` — Snaps none; timeline matches the plan: shiba right 0.6 and turn 90° t+0–2.8, door turns 60° t+3.6–4.6 and t+6–6.8, shiba away 0.61/right 0.4 and turn 180° t+4.6–6, back left 1/toward 0.6/turn 90° t+7.2–10; frame still.
- `seat` at t+1, 4.1, 5.1, 7 — shiba 99–100% visible, door 84–98% visible, door 113–115% of kanji height, nothing under the meaning label.
- `node scripts/inspect.mjs w1266970 --times 1,4.1,5.1,7 --loop 10 --goals ...` — `Goals: 4 of 4 PASS`, `no measured faults at any moment`. Per-moment "rests on" notes: all things touch the ground line; the lintel reads "high in the air" only when the door is open (it rests on the posts, not on the leaf — expected).

## What I see in the render (each of the six views, one line each, and any fault left)
- Front t+0.5/t+1.5: silver 戸, shiba trotting right toward a closed brown panel door in a wooden frame — reads instantly.
- Right side: shiba facing the camera at left, door leaf seen edge-on in frame — correct depth.
- Top: door leaf + frame from above, shiba lying along its path below — correct.
- Back-left: door back (plain warm brown) and the shiba beside it — correct; the leaf's back has no panels/knob, as the object defines.
- Front-right: shiba approaching the door at an angle, frame and leaf clear.
- Low front: shiba beside the closed door, kanji and label clear — correct.
No fault left in the render.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)
- Whole-loop scan: `no measured faults at any moment`.
- Per-moment resting notes: lintel "high in the air (gap 1.03u)" at t+4.1 and t+5.1 only — fine, it is carried by the two posts while the leaf is swung open; at t+1 it touches the leaf. No bodies passing into things at any moment.
