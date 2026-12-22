# Report: 197b-busy-build.md

## What I changed
- Replaced the `q-busy` stub in `src/effects/vignettes/q-busy.js` with the full 9 s scene: gal2 writes at the desk, the 4x phone shakes and ring marks pop, she walks (Idle/Walk `poseBlend`) to the door, grips the live knob point, the hinged leaf swings to -70° while guy2 steps out, she waves, the door shuts, she walks back and writes again while the phone rings a second time. Library objects `phone`, `desk`, `wall-clock2`, `teacup3` (steam 1), segmented wall with doorway gap, made door leaf, paper, pen, knob and frame as specified.
- `src/effects/vcat-qw.js`: `q-busy` cost 32, description and models `['gal2', 'guy2']`.

## Where I left the plan, and why
- Woman's door position z 0.08 -> 0.16 and the friend x 0.88 -> 0.70, z -0.38 -> -0.28 to -0.08: the plan's positions put the friend inside the open leaf and the wall, and the woman's head into the leaf (`clear: gal2` / visibility FAILs). The friend now steps out clear of the leaf and reads at 100% visible at 4.3.
- Hand-to-knob point 0.03u further out in +z than the knob mesh (the plan's fix for a fist sinking into the leaf).
- Look points are blended paper -> phone/friend instead of switching, with `lookK` floored at 0.6: a hard look-point switch made the head snap 18° in one frame; blending gives `Snaps: none`. Friend-look window extended 4.8 -> 5.0 so the look still holds at the goal's 4.8 edge.
- Left-hand write ease-out starts at 1.9 instead of 1.8, so the hand is still on the paper at the touches goal's t+2 edge.

## Checks (paste the real last lines of each)
```
node --check src/effects/vignettes/q-busy.js && node --check src/effects/vcat-qw.js   (no output)
npm test: content check ok: 855 cards; 0 pair(s) at or above 0.72; recipe check ok
node scripts/check-piece-costs.mjs vignette "^q-busy$": 757 recipes, 0 cost mismatches
node scripts/motion.mjs: Snaps: none; Motion goals: 12 of 12 PASS
inspect: ## Goals: 7 of 7 PASS
check_goals: All checks: 25 of 25 PASS
```
Rounds: first build 19/25 (clear: gal2, head snap, two looks, paper touch at t+2); after knob/look/guy fixes 23/25 (friend visibility, door sees, friend look); after moving the friend clear of the leaf and blending looks 25/25.

Goals (last inspect run):
```
PASS the ringing phone shows big on the desk (minimum 15.48%, needs >= 8)
PASS the waiting cup shows big on the desk (minimum 12.55%, needs >= 8)
PASS the open door shows big (minimum 172.80%, needs >= 8)
PASS the learner sees the woman (minimum 96%, needs >= 85)
PASS the learner sees the friend in the doorway (minimum 100%, needs >= 85)
PASS the learner sees the kanji (minimum 100%, needs >= 95)
PASS nothing passes through the woman
```

## What I see in the render
- front t+1.6: woman at the desk writing, large black phone and steaming cup on the desk, wall clock behind. OK.
- front t+4.2: door swung open, friend standing in the doorway, woman turned to him. OK.
- front t+7.2: back at the desk writing, phone ringing again. OK.
- right side: desk and people in profile, door leaf visible swinging toward the learner at 4.2. OK.
- top: door leaf clear of both people at 4.2; desk/phone/cup layout readable. OK.
- back-left: only the wall back (as expected; the wall hides the scene from behind). OK.
- front-right / low front: woman, desk, phone and clock read well; at 4.2 the friend and open door read clearly. OK.

## Inspection (POSSIBLE FAULTS, last run)
- `tea FLOATS ABOVE teacup3 (gap 0.1u)` — steam from the `teacup3` library object (plan-expected).
- `wall-lintel SUNK INTO door-lintel` and `door-frame / door-frame-r SUNK INTO wall / wall-r`, `door-lintel SUNK INTO wall-lintel` — frame and lintel are mounted on the wall face (plan-expected).
- No person faults remained in the final inspect (the friend's single wall pass at t+3.5 in earlier rounds was fixed by the z move above; whole-loop faults in the final `check_goals` run: none for people).
