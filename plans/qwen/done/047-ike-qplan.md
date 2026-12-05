# Report: 047-ike-qplan.md (plan 042, 池 / pond, card w1421700, scene `q-pond-qp`)

## What I changed

- **`src/effects/vignettes/q-pond-qp.js`** (was a stub): the whole scene, built exactly as the plan describes, with the
  beat-by-beat comment on top.
  - the pond: one `solidProp` — a water disc (r 0.42, #2f6fa8) over a darker full-radius underside (#1d3f5e) filling the
    0.07 thickness, plus the stone rim (`G.torus(0.42, 0.022).rotateX(π/2)` at the top edge, #8d8577) merged into it;
    base centre (0.62, 0.215, 0), `rotation.x = 30°`. Measured: bottom 0 (touches the ground line), top 0.51.
  - the water's top face from the plan's formula (`water(z) = 0.276 − 0.577·(z − 0.035)`), used for the duck's feet,
    the fish's lane and every ring's centre — no hand-picked heights.
  - the duck: `createModel('duck', { height: 0.22u })`, feet at (0.45, 0.355, −0.12) (0.01u under the surface at 0.365),
    `rotation.y = 20°`; the breath (3 s period, +0.01u max) and the startle (`bump(v, 2, 0.6)`, +0.015u and 10°) only
    ever lift it, so its lowest point stays between 0.01u under and 0.015u over the water.
  - the fish: `createModel('fishOrange', { height: 0.14u })` inside two groups — `leap` (the arc's position, yaw −90°)
    and `pitch` (nose up/down), with the model offset −0.07u so the pivot is its body's centre. It grows out of the
    surface (`pop`, k 0→1), runs the plan's arc keys, dives nose first, shrinks away and is hidden (`visible = k > 0.01`)
    the rest of the loop; `fish.group.userData.flies` is true only while it is out (0.68-2.0).
  - five rings, each `G.torus(0.3u, 0.012u)` in a group at its centre on the water turned 30°, grown by `scale(k, k, 1)`
    and faded by `material.opacity`; the three always-on lives 0-2 / 2-4 / 4-6 s (the loop closes), the two landing rings
    1.8-3.4 / 2.1-3.7 s. All five and the splash pool carry `userData.flies`.
  - the splash: `many(DROP(u, 0x9fd8f0), 12)`, each drop with `rand(i, 0/1/2)` for its angle, height and reach, up and
    back on a parabola out of (0.48, 0.28, 0.08), all back at the water and scaled to 0 by 2.6 s.
  - the reeds: one `solidProp` of three capsules (0.30 / 0.36 / 0.26 tall, splayed 8° / 12° / 5°, #5f8f3a / #4e7a30 /
    #6fa648) standing on the ground line at (1.14, 0, 0.02).
- **`src/effects/vcat-qw.js`**: the `q-pond-qp` line set to the plan's text. The cost stayed `pdc('fishOrange') + 12`
  (`check-piece-costs` measures 0 mismatches).
- Nothing else: the recipe, the registration (`qwen-batch.js`) and the glyph are untouched, and the scene never touches
  `stage.glyph`.

### Numbers I had to change from the plan (three, all sizes inside the code the plan gave me)

1. **The rings' radius: R 0.08→0.22 (was →0.36) and 0.05→0.20 (was →0.30).** With R 0.36 a ripple band sweeps past the
   duck's feet about every 2 s; the ripple is then the nearest surface under them and the inspection reports
   `duck: touches T1 mesh ripple1`, which fails the goal "the duck floats on the water, never in it" (`rests duck on
   pond`) at t+1.27. The duck sits 0.247u (in the water's plane) from the rings' centre, so any band reaching past
   R ≈ 0.235 will do it. `flies` does not help here: the rests raycast does not look at it. Capping at 0.22 / 0.20 made
   the goal pass (it now reads `duck: touches T2 mesh pond`) and "the rings spread over the water" still passes at 6%
   (needs 4). The rings still spread over the middle of the pond; they just fade before the rim instead of near it.
2. **The fish's arc x keys, nudged 0.01-0.02u** ([1.1, 0.80→0.82], [1.25, 0.70→0.72], [1.45, 0.60→0.58],
   [1.7, 0.53→0.49], [1.8, 0.50→0.48]). The plan's keys give 0.28u of pivot travel over 1.0-1.7 s, but the goal
   measures the fish's own body and read only 0.22u of left (needs 0.25) — the pitch shifts the measured centre. With
   the nudge the goal reads `moves left 0.27u`. The apex moved from (0.70, 0.63) to (0.72, 0.63); the y keys are the
   plan's.
3. **The dive's fade is 0.2 s (1.8→2.0), not 0.1 s (1.8→1.9), and the pop starts at 0.68, not 0.7.** A 3-frame shrink
   was reported as a snap (`t+1.8: fishOrange changes size by 33% in one frame`, its neighbours 0%), which fails
   "moves smoothly". Over 6 frames there is no snap. While the fish shrinks its middle now follows
   `0.25 + 0.135·k`, so its nose stays on the surface as it goes (the plan's own reasoning; the endpoint (0.47, 0.25) is
   the same). The 0.02 s earlier start is so the fish is already out of the water when the "leaps up" window opens at
   0.7 (it was reported `fishOrange is hidden at t+0.7`).

## Where I left the plan, and why

Nowhere else. Every piece, position, tilt and beat is the plan's, except the three numbers above (and the header
comment, which says the fade runs to 2.0 and the apex is at 0.72).

## Checks (the real last lines of each)

- `node --check src/effects/vignettes/q-pond-qp.js` and `node --check src/effects/vcat-qw.js`: nothing.
- `npm test`: `ℹ tests 75 / ℹ pass 74 / ℹ fail 0 / ℹ skipped 1`, `content check ok: 855 cards (282 kanji, 573 words)`,
  `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-pond-qp$"`: `707 recipes, 0 cost mismatches`.
- `node scripts/motion.mjs w1421700 --goals plans/qwen/goals/047-ike-qplan.json --loop 6`:
  ```
  ## Snaps ...
    none: everything moves smoothly, through the wrap and the strokes finishing
  ## Beat timeline, t+0 to t+6
    pond, reeds: still
    duck: t+2-2.6: moves out and back (up to 0.01u, 11°)
    fishOrange: appears at t+0.7 | disappears at t+2 | t+0.7-1.97: moves left (toward the kanji) 0.35; rolls (about the front-back axis) 90°
  ## Motion goals: 7 of 7 PASS
    PASS moves smoothly ... PASS the fish leaps up out of the water (t+0.7 to t+1.1): fishOrange moves up 0.27u (needs ≥ 0.2)
    PASS the fish arcs across the pond (t+1 to t+1.7): fishOrange moves left 0.27u (needs ≥ 0.25)
    PASS the fish dives back into the water (t+1.45 to t+1.8): fishOrange moves down 0.17u (needs ≥ 0.15)
  ```
  Against the plan's beats: the fish up at 0.7-1.1 (0.27u; the plan said "about 0.35", which was the pivot's travel —
  the same move measured on the body), left 1.0-1.7 (0.27 against "about 0.28"), down 1.45-1.8 (0.17 against 0.175),
  Snaps `none`. The duck's breath (0.01u) is under the timeline's reporting floor, so only the startle shows; the rings
  do not appear in the timeline because they are `flies`.
- `node scripts/seat.mjs w1421700 --goals ... --times 0.5,1.25,2.6`: the pond shows 114.6% of the kanji's width /
  79.2% box area, its top turned 23°; the duck 28.8% of the kanji's height, 96-100% seen, covered only by 1 ray of the
  pond; the fish at the apex 17.8%; the reeds 100% visible at x 76-78; the kanji 100%.
- `node scripts/inspect.mjs w1421700 --goals ... --loop 6 --times 0.5,1.25,1.8,2.2,2.6,4 --out plans/qwen/renders/042-ike`
  and `node scripts/orbit.mjs w1421700 --times 0.5,1.25,2.2 --out plans/qwen/renders/042-ike.jpg`: both done, committed.

## What I see in the render (six views of `plans/qwen/renders/042-ike.jpg`, plus the inspection's sheets)

- **front**: a blue disc with a grey stone rim, tilted toward you, a white ripple ring on it, the duck standing on the
  water at the back left and the green reeds at the right edge; at 1.25 the orange fish is above it, level, nose to the
  left; at 1.8 the fish is nose down over the left half; at 2.2 the splash drops and the two landing rings.
- **right side**: the pond edge-on as a thin tilted slab with the duck on its back edge and the reeds in front — the
  tilt reads, nothing floats.
- **top**: a circle of water with the ring inside it and the fish over the middle; the duck and the reeds at the edge.
- **back-left**: the pond from behind, the duck's white back against the rim, the fish above it at 1.25; the kanji is
  behind the scene from here (the learner's view is the front).
- **front-right**: the whole card, the pond clear of the kanji, the fish over the water.
- **low front**: the pond seen from below its tilt, still reading as a basin (the dark underside shows under the rim).
- Faults left: none that I can see. One thing to note, not a fault: at t+1.8 the diving fish passes in front of the duck
  (the inspection: the duck 71% visible, 29% behind the fish) because the plan's landing at x 0.48 is beside the duck at
  x 0.45. It lasts about 0.2 s and reads as the fish going in past the duck.

## Inspection (the last run: `plans/qwen/renders/042-ike/report.txt`)

`## Goals: 10 of 10 PASS` — the pond shows big 170%, its water faces the learner 23°, the duck touches the pond at every
moment, 0u from it and at the back left, the kanji 100% visible, the pond 98% visible, the fish 0.27u above the water at
the top of its leap, the reeds 0u from their place, the rings 6% as big as the kanji.

`## The whole loop, every 0.5 s from t+0 to t+5.5` — **no measured faults at any moment**. There is no POSSIBLE FAULTS
section in this run, so there is nothing to explain: no FLOATS ABOVE, no SUNK INTO, no PASSES INTO (the pond touches the
ground line at 0u, the reeds 0.01u, the duck touches the pond, and every ring and the leaping fish is listed "in the air
on purpose").

Two things I checked by eye because no number answers them: which end of the fish is its nose, and whether the tail
reaches past the rim at the start of the leap (`inspect --look 0.84,0.43,0.08 --t 0.9 --zoom 4` and
`--look 0.72,0.63,0.08 --t 1.25 --zoom 4`). The nose (the blunt green head) leads to the left at both moments and the
tail stays inside the rim, so the fish is not swimming tail-first.

**Not checked:** anything in a headset. What the user should check: that the fish reads as a fish leaving *out* of the
water at speed on the real card, and that the rings do not read as white hoops lying on a table top.