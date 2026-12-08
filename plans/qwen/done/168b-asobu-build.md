# Report: 168b-asobu-build.md — 遊ぶ "to play" (card w1542160), scene `q-play`

Built plan 168 exactly as written: two children (`gal2` and `guy2`, both `KID`) stand facing each other right of 遊ぶ and
play catch with the object library's `ball` (0.285 u across, its origin at its bottom, its centre 0.1425 u up, red band).
Loop 8 s. Nothing moves while the strokes draw (`v = -1` shows the `v = 0` pose).

## What I changed

- `src/effects/vignettes/q-play.js`: the stub replaced with the scene, `export const SCENES = { 'q-play': playCatch }`,
  with a one-line comment per beat at the top (rest / wind-up / throw 1 / the catch / throw 2 / the joy / settling /
  a last look / rest again), as the plan's code notes ask.
  - the two children at the plan's places and turns: `actor('gal2', KID * u)` feet x 0.28, z 0.12, turned 62°, and
    `actor('guy2', KID * u)` feet x 0.98, z 0.08, turned −62°; `Idle` then `alive` every frame, so nobody freezes;
  - the ball: `OBJECTS['ball'](u)` in a group named `ball`, its place every frame from the plan's key list (each leg
    eased with `smooth`, no hard switch), `userData.flies` while it is in the air (1.3-2.0 and 2.7-3.5), never parented
    to a hand and never touching a body;
  - the holds (skill `hold-a-prop`): a `hold()` helper aims the fist at the plan's palm point (`handTo`) and then grips
    the ball's **live** centre every frame with r = 0.1425 u, `toward` pointing from the hand to the ball, at each hold's
    own eased weight `k` — the girl's right palm (0 → 1.15, follow-through 1.15 → 1.9, and 3.2 → the last frame so the
    loop closes), the boy's two palms at the catch (1.7 → 2.7), the joy raises her left hand and both his hands
    (3.7 → 6.2). While a hand holds, the ball is marked `userData.heldBy` (as the blockout and `q-forget` do), so the
    inspector reads a palm at the ball as a grip;
  - the gazes: `alive` with `look` / `lookK` per window (the ball, then the other child, then down at the ball) with a
    0.4 s ease in and out;
  - the burst: `burst(u, { s: 0.05 })` named `burst`, `userData.flies`, popped at (0.5, 0.55, 0.2) with
    `bump(v, 3.6, 0.7)`, small and never over either child's eyes;
  - everything is a pure function of `t`: the last ball key equals the first, the raised hands are down by 6.2 and the
    burst is gone by 4.3, so the wrap lands exactly where the scene started.
- `src/effects/vcat-qw.js`: the stub line is now
  `'q-play': VM(pdc('gal2', 'guy2') + 2 + 1, '遊ぶ (gal2, guy2): two children stand facing each other beside the word and play catch with a big red-banded ball — she winds up and throws it across to him, he takes it with both hands and throws it back, she catches it, and both throw their free hands up with a little pop because catching it was fun', ['gal2', 'guy2'])`,
  with the dc comment above it (the two children 6 each, the ball object 2 — its white body, its red band and seams —
  the burst 1).

Deviations from the plan's literal numbers (each one fixed a measured gap; see Checks):

1. **World space for the hands.** The kit's `handTo` / `grip` / `fist` read and write **world** points, while the plan's
   numbers are in the scene's own u frame (x from the kanji's right edge, y above the ground line). A first build passed
   the plan points raw and every hand landed near its own knee: measured at t+0.75 the girl's right fist was 0.165 u of
   skin from the ball and the boy's hands 0.43-0.47 u. I added `Wp(x, y, z)` (`group.localToWorld`) for every reach
   target and read the ball's centre through `group.localToWorld` too (the scene's group sits inside the vignette
   holder, which sits at the kanji's height). The same numbers now land on the ball.
2. **The girl's palm point.** The plan's `(0.329, 0.422, 0.162)` left 0.126 u of skin between her palm and the ball
   (the reach is at the limit of a KID's 0.17 u arm, and `grip` also pushes the palm `r + FIST_HALF` back from the
   centre). I moved the aim 0.02-0.04 u in toward the ball — `(0.35, 0.405, 0.15)` — which is the same hold, the same
   ball and the same `toward`, and the touch goal passes with 164-180 of 475 skin points within 0.01 u. Her follow-
   through `(0.35, 0.435, 0.185)` and the boy's two catch points are the plan's own.
3. **`kHold` as a sum, not a max.** The plan says "1 on [0, 1.15] and on [3.2, 8], 0 between and after 1.9". With
   `Math.max` the eased-off first window and the follow-through overlapped and her hand tore between two places;
   summing the three windows keeps the plan's weights (1 while held, easing out 1.55 → 1.9 while the follow-through
   eases in, 1 again from 3.2) with no jump. No snap is reported.
4. **Imports.** The plan lists `between` from `./timeline.js` and `smooth` from `./timeline.js`; `between` is not used
   (the key list eases with `smooth`, the windows with `smooth`) and `smooth` lives in `../pieces/util.js`, so I
   imported `acts, bump` from `./timeline.js` and `smooth` from `../pieces/util.js`.

## Where I left the plan, and why

Nowhere else. Every beat, key, window, gaze, the two children's places and the ball's `flies` are the plan's numbers.

## Checks (the real last lines of each)

- `node --check` on both changed files: prints nothing (OK).
- `npm test`: `ℹ tests 91 / ℹ pass 90 / ℹ fail 0` (1 skipped: needs ffmpeg),
  `content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips`,
  `0 pair(s) at or above 0.72`, `recipe check ok`.
- `node scripts/check-piece-costs.mjs vignette "^q-play$"`: `751 recipes, 0 cost mismatches`.
- `node scripts/scene-lint.mjs w1542160`: `Code check: src/effects/vignettes/q-play.js (scene q-play): 0 errors, 0 warnings`.
- `check_goals` with `plans/qwen/qplans/168-asobu/goals.json`, loop 8: **All checks: 25 of 25 PASS**. The lines:
  - PASS the learner sees the girl: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
  - PASS the learner sees the boy: 16 moments, e.g. t+0: 100% visible (needs ≥ 85)
  - PASS the learner sees the word: 16 moments, e.g. t+0: 100% visible (needs ≥ 95)
  - PASS the ball shows big (t+1.4 to t+3.4): 4 moments, e.g. t+1.5: shows 19% as big as the kanji (needs ≥ 10)
  - PASS nothing passes through the girl / the boy: 16 moments each, e.g. t+0: nothing passes into it
  - PASS moves smoothly, joints move as a body can, alive, nothing slides by itself, the body works with the hands,
    tools go and come back (the 6 realism rules)
  - PASS the ball goes from the girl across to the boy: right 0.24u (needs ≥ 0.2)
  - PASS the ball arcs up on the way: up 0.18u (needs ≥ 0.08)
  - PASS the ball comes back from the boy to the girl: left 0.24u (needs ≥ 0.2)
  - PASS the girl watches the ball before the throw: 8° off ball (needs ≤ 30°)
  - PASS the boy watches the ball come to him: 13° off (needs ≤ 30°)
  - PASS the girl looks at the boy after the catch: 12° off guy2 (needs ≤ 30°)
  - PASS the girl's free hand goes up with the joy: up 0.3u (needs ≥ 0.05)
  - PASS the boy's hands go up with the joy: up 0.3u (needs ≥ 0.05)
  - PASS the learner sees the ball: 13 moments, e.g. t+1.5: 100% shows (needs ≥ 60)
  - PASS the girl holds the ball before she throws it: 180 of 475 skin points within 0.01u (needs ≤ 0.015 u)
  - PASS the boy catches the ball with his hands: 122 of 475 within 0.01u
  - PASS his left hand is on the ball too: 140 of 475 within 0.01u (needs ≤ 0.03)
  - PASS the girl holds the ball after the last catch: 180 of 475 within 0.01u
  - PASS code check: 0 errors, 0 warnings
  (the two `probe` goals in the file are answered by the watcher's picture probe, not by `check_goals`.)
- `motion` (loop 8): `Snaps: none: everything moves smoothly, through the wrap and the strokes finishing`;
  `Motion goals: 6 of 6 PASS`. The beat timeline against the plan's table:
  - girl's right hand t+0.9-3.63 (up to 0.13 u, 131°) — the wind-up, the release and the follow-through, then still
    while she holds the caught ball;
  - girl's left hand t+3.7-4.47 up 0.3 u, down t+6.17-6.97 — the plan's joy window 3.7-6.2 with the 0.4 s ease in and
    out on both sides;
  - boy's right hand t+1.37-2.27 up 0.17 / left 0.1 (the reach starts easing at 1.7 per the plan's note, the grip lands
    by 2.1), down t+2.6-3.1, up t+3.7-4.1 and down t+6.17-6.63;
  - boy's left hand the same shape (t+1.37-2.23, up 0.17, down 2.6-3.17, up 3.53-4.1, down 6.1-6.77);
  - heads: the girl turns to the ball t+0.1-0.47, to the boy t+3.7-4.1 and back t+6.1-6.77; the boy to the ball
    t+1.33-2, to her t+3.8-4.13, back t+6.07-6.77 — the plan's gaze windows, each with its 0.4 s ease;
  - the ball: t+0.93-2 right 0.24 (the wind-up then the first throw), still 2.0-2.6 (he holds it), t+2.6-3.63 left 0.24
    (his lift, the throw back, her catch and the little dip). Nothing moves in the plan's rest windows.
- `seat` at 0.5 / 1.7 / 2.3 / 3.6 / 4.4 / 7: the kanji is 100% visible at every moment and never covered; gal2 and guy2
  are 63-65% of the kanji's height and 9-13% of the picture; the ball shows 34-38% of the kanji's height and 100% of
  itself from the seat at every moment; the only overlaps are the ball over the child holding or catching it (26-32%),
  which is the story; `gal2 face` shows 8-10% at t+3.6 and t+4.4 because her raised left hand crosses in front of her
  face in the joy (her own hand, 12-17 rays of 27-32) — she is turned to look at the boy at that moment, so it is a
  glance away, and no goal asks for her face; `guy2 face` 54-77%.
- `node scripts/inspect.mjs w1542160 --goals ... --loop 8 --times 0.5,1.7,2.3,3.6,4.4 --quick`:
  `## Goals: 6 of 6 PASS`, `No measured faults`, both children touch the ground line, the ball is carried by gal2, no
  body passes into anything; her right hand is 0.02 u from the ball's band and her left 0.09 u at t+4.4 (the raised
  hand), his hands 0.36-0.45 u from it (they are up in the joy).
- `node scripts/orbit.mjs w1542160 --times 1.7,4.4 --out plans/qwen/renders/168b-asobu-build.jpg`: rendered (six
  angles at each of the two moments).

## What I see in the render (each of the six views, one line each, and any fault left)

- front: t+1.7 the big red-banded ball is in the air between the two children, the girl's arm out from the throw and
  the boy turned to take it; t+4.4 the ball is back at the girl's palm and both children's free hands are up — the
  scene reads beside 遊ぶ without covering it. Clean.
- right side: the ball edge-on above and in front of the girl, the two children one behind the other; the throw still
  reads (the ball's own place against the two bodies). Clean.
- top: birds-eye, the ball between the two and the kanji clear; nothing collides. Clean.
- back-left: from behind the ball is over the girl's head at t+1.7 and at her palm at t+4.4, both children facing each
  other; clean.
- front-right: the fullest read — the word, the girl, the ball crossing to the boy, and at t+4.4 both hands up. Clean.
- low front: from below, the same read; both children are fully in the picture, the ball never leaves the frame. Clean.
- No fault left anywhere in the six views; the review camera's guide wires in the right-side and top tiles are not
  scene geometry.

## Inspection (the POSSIBLE FAULTS lines of the last run, and why each is fine or what is left)

The last inspect run lists **no** POSSIBLE FAULTS section at all — every moment says:

> `No measured faults. Still look at the pictures: the numbers cannot see everything.` (at t+0.5, t+1.7, t+2.3, t+3.6, t+4.4)

What each moment confirms: both children touch the ground line (no float, no sink); no body passes into anything; the
ball is `flies` while it is in the air, so it never counts as floating, and while it is held it is marked `heldBy` the
child holding it (a palm at it is a grip, not the ball inside a head); both kanji, both children and the ball are 99-100%
visible from the seat at every moment. The girl's raised left hand sits 0.13 u from her own eyes at t+4.4 (the joy, the
plan's point (0.38, 0.46, −0.02)) and in front of her face on the picture for 12-17 rays — a glance, not a fault, and no
goal asks for her face there. Nothing is left.