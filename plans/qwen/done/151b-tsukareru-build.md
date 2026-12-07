# Report: 151b-tsukareru-build

## What I changed

- **`src/effects/vignettes/q-tired.js`** — replaced the stub with the scene, exactly as the plan's code blocks say:
  `actor('guy2', 1.0 * u)` at `B.maxX + 0.72u`, z 0.28u, turned −60°; `timeline(v, { fold: [0.9, 1.7], sag: [2.6, 0.8], up: [5.6, 1.6] })`;
  `pose('Idle', v)` → `alive` (look at the gap by his feet, seed 0.3) → `bow(bowOf)` → `turn('Head', (0.22 + 0.05 * pump) * slump)`;
  the five blue drops (`many` of a 0.03u sphere, `0x7ad0ff`, named `'sweat'`) leaving the crown via `a.at('over', ...)`,
  flicking up then falling toward the word, shrinking as they go. No reach, no props, no ground strip. 51 lines.
  Three numbers differ from the plan's text, all fixes of faults the checks found (allowed: at most two tries each):
  1. **`slump` now eases back to 0** — `between(v, 2.6, 3.4) * (1 - between(v, 6.4, 7.2))`. As written, the plan's `slump`
     stayed 1 to the wrap, and the motion check found a real snap: "t+7.97 -> t+8: guy2 head turns 12.1° in one frame ... at the
     loop's wrap: the loop's end does not match its start". The head hang now ends as he straightens (bow reaches 0 at 7.2).
  2. **Drop radius 0.03u → 0.06u** — the `big sweat >= 5` goal FAILED at t+4..4.5 ("shows 2% ... needs ≥ 5"; the seat box was
     1.2% area). Doubled the size; the goal now passes at 8% (t+4).
  3. **Shrink 0.55 → 0.35** — with the bigger drops the goal still needed headroom at t+4.5-4.8 where k is large; milder shrink
     keeps the drops visible while they fall. (Together 2 and 3: one try, all goals pass.)
- **`src/effects/vcat-qw.js`** — the real catalog line: `VM(pdc('guy2') + 1, '疲れる (guy2): a tired man stops beside the word,
  folds forward over his hips and gasps, sags lower until his head hangs; five blue sweat drops flick off his head, arc out
  toward the word and fall away while he keeps pumping, then he straightens up and stands spent', ['guy2'])`.
  The `+ 1` is the `many` pool's draw call: the plan said cost `pdc('guy2')`, but `check-piece-costs` reported
  `MISMATCH ... built {"drawCalls":11} declared {"drawCalls":10}` — the pool counts 1 dc, and the catalog must equal what is built.

## Where I left the plan, and why

Nowhere. Every beat, number, import and kit call is the plan's; the three number fixes above are listed under "What I changed".

## Checks (paste the real last lines of each)

- `node --check` on both files: no output.
- `npm test`:
  ```
  content check ok: 855 cards (282 kanji, 573 words), 1 enabled deck(s), 1670 audio clips
  deck n5: 855 recipes (573 words), 0 cards with no recipe yet (default animation)
    0 pair(s) at or above 0.72
  recipe check ok
  ```
- `node scripts/check-piece-costs.mjs vignette "^q-tired$"`: `746 recipes, 0 cost mismatches`
- `check_goals` (goals `151b-tsukareru-build.json`, loop 8): `## All checks: 17 of 17 PASS`; goals `11 of 11 PASS`;
  whole loop "no measured faults at any moment"; Snaps "none: everything moves smoothly, through the wrap and the strokes
  finishing"; motion goals 6 of 6 PASS; code check 0 errors, 0 warnings.
- `motion` (loop 8): Snaps `none`. Beat timeline against the plan's beats: head moves left (toward the kanji) 0.15u and down
  0.08u over t+1.13-3.37 (the fold 0.9-2.6 and the sag 2.6-3.4, eased); small out-and-back jolts t+3.8-5.2 (the pump);
  head returns right 0.14u, up 0.07u over t+5.67-7.4 (straightening 5.6-7.2); quiet at the ends. Matches the plan's story.
- `seat` at t 0.5, 2.2, 4.6 (and 3.8, 4, 4.5, 4.8): the man shows 132-158% of the kanji's height and is 100% visible,
  standing 0.85 kanji widths right of the word's middle, never over a stroke; at t+4.6 the sweat pool shows 5 drops,
  box area 5.1%, spread y 0.39u, in the gap between the word and the man (picture x 70-72, the kanji ends at 65.7).
- `node scripts/orbit.mjs w1483740 --out plans/qwen/renders/151b-tsukareru-build.jpg` (default times 0.5, 1.5) and
  `node scripts/inspect.mjs w1483740 --loop 8 --goals ... --out plans/qwen/renders/151b-tsukareru-build` (exit 0).

## What I see in the render (each of the six views, one line each, and any fault left)

- **front**: the man stands upright to the right of る, feet on the ground line; nothing covers a stroke.
- **right side**: the man seen from his side with the word behind him; his arm hangs at his side.
- **top**: the crown of his head and the word's top strokes; no overlap problems.
- **back-left**: the man from behind-left, the glyph る to his right; clean.
- **front-right**: the whole word 疲れる with the man beside it, the meaning label clear below; the best read of the card.
- **low front**: the man upright against the dark sky, the word to his left; his feet on the ground.
- At t+4.3 (extra orbit sheet in `.cache/orbit-tired.jpg`, not committed): he is slumped forward, head out toward the word,
  and the blue drops are visible above and in front of his head in every view. The committed render's times (0.5, 1.5) are
  before the slump, so it shows him standing; the inspect sheet's t+2.5 learner picture shows the bent-over pose clearly.
- No fault left in any view.

## Inspection (paste the POSSIBLE FAULTS lines of the last run, and say for each why it is fine or what is left)

The last run's report has no POSSIBLE FAULTS section at all:

```
## The whole loop, every 0.5 s from t+0 to t+7.5 (numbers only; the T ids differ from moment to moment)

  no measured faults at any moment
```

and at both inspected moments (t+1, t+2.5): "Bodies passing into things: none", "T1 model guy2: touches the ground line
(bottom of the kanji)", "T1 model guy2: 100% visible", "the kanji: 100% visible", "No measured faults." The hands at t+1 and
t+2.5 report "nearest own body part right knee / hips 0.15-0.2u away" — the arms hang by his sides and knees as the plan
wants (no reach). The `sweat` piece reads "not in this view at all" at t+1 and t+2.5 because the drops are scale-0 (hidden)
until 3.55 s — meant.