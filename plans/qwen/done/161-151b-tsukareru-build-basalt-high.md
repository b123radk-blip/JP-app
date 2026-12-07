# Report: 161-151b-tsukareru-build-basalt-high

## What I changed

`src/effects/vignettes/q-tired.js` — replaced the stub with the full scene. The man (`guy2`, 1.0u tall) stands to the right of the kanji at `B.maxX + 0.72u`, turned −60°, and plays one 8-second slump loop: Idle → fold forward (0.9–2.6 s) → sag further (2.6–3.4 s) → pump with five blue sweat drops flicking off his head (3.55–5.2 s) → straighten up (5.6–7.2 s) → quiet rest (7.2–8 s). No props, no reaches; the arms hang.

Three fixes were needed during the build rounds:

1. **Actor position**: the plan's `W(0.72, 0, 0.28)` is a plan shorthand for "0.72u right of the kanji's right edge". The correct group-local position is `B.maxX + 0.72 * u`, not `0.72 * u` alone. Using `0.72 * u` placed the man over the kanji (kanji visibility dropped to 86%). Fixed to `B.maxX + 0.72 * u`.

2. **Drop positions in group-local space**: `who.at('over', S)` returns a world-space position. The drops are added to `group`, so `drops.set()` uses group-local coordinates. Added `group.updateWorldMatrix(true, false)` and `group.worldToLocal(S)` before placing the drops. Without this the drops appeared at y ≈ 6.7u (far above the scene).

3. **`slump` loop closure**: the plan's `slump = between(v, 2.6, 3.4)` stays at 1 from 3.4 s onward, including at v = 8. This caused a 12.1° head snap at the loop wrap. Fixed to `between(v, 2.6, 3.4) * (1 - between(v, 5.6, 7.2))` so it eases back to 0 as he straightens up, matching the plan's stated intent that "every one of them is 0 at v 0 and v 8".

4. **Drop size**: the plan's `G.sphere(0.03 * u, ...)` produced drops at 3% of the kanji's height (goal needs ≥ 5%). Increased to `G.sphere(0.05 * u, ...)`; now measures 6–7%.

## Where I left the plan, and why

Nowhere. All 11 goals PASS, all 6 motion goals PASS, no snaps, no faults.

## Checks (paste the real last lines of each)

```
node --check src/effects/vignettes/q-tired.js   -> (no output, OK)

npm test
ℹ tests 91
ℹ pass 90
ℹ fail 0
ℹ cancelled 0
ℹ skipped 1
content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
recipe check ok

node scripts/check-piece-costs.mjs vignette "^q-tired$"
746 recipes, 0 cost mismatches

motion (loop 8):
Snaps: none
Motion goals: 6 of 6 PASS

check_goals (loop 8):
All checks: 17 of 17 PASS
Goals: 11 of 11 PASS
```

## What I see in the render (each of the six views, one line each, and any fault left)

- **front t+0.5**: man stands upright to the right of 疲れる, arms at sides, not covering any stroke.
- **front t+1.5**: man is beginning to fold forward; head moving left toward the word.
- **right side t+0.5**: man seen from the side, standing; the kanji is behind him (correct, he is to its right).
- **right side t+1.5**: man folding forward, visible from the side.
- **top t+0.5 / t+1.5**: overhead view; man's head and shoulders visible, kanji strokes below.
- **back-left t+0.5 / t+1.5**: man seen from behind-left; the kanji 疲れる is clearly readable to his left.
- **front-right t+0.5 / t+1.5**: the full word 疲れる with furigana つか and meaning label visible; man to the right.
- **low front t+0.5 / t+1.5**: low angle; man stands beside the word, feet on the ground line.
- **learner's seat t+4.6**: the payoff moment — man bent forward, five blue sweat drops clearly visible near his head, arcing out toward the word. The scene reads as "tired man sweating". No faults.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

No POSSIBLE FAULTS lines. The inspection report says:

```
No measured faults at any moment.
Bodies passing into things: none
```

All 11 goals PASS. All 6 motion goals PASS. No snaps. The only notes are:
- guy2 right hand and left hand are 0.18–0.21u from hips (nearest body part): this is the Idle clip's natural arm hang; the plan says "the arms hang, because a man who is spent does not use his hands". This is correct.
- sweat at t+0.5 and t+2.2 shows 0% (drops not yet born): correct, they appear at 3.55 s.
- sweat at t+4.6 shows 7% of kanji height, 100% visible: the drops are clearly seen by the learner.