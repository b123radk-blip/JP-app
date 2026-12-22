# NOT DONE (written by qwen-watch)

pi ended (0) after 15.0 min without a report. Last lines of its output:

```
Plan for card 216 (難しい, `w1460850`) is done and committed (`cbea0274`, not pushed). No scene code was written.

**Files in `plans/qwen/qplans/216-difficult/`:**
- `plan.md` — Ideas kept verbatim (pick: idea 3, the fresh model GUESSED it), plus beats for the 8 s loop, layout, goals, build notes, and a "Known misses" section.
- `layout.json` — gal2 at [0.45, 0, 0] holding a 0.34 u three-layer mixed cube at her chest (layers at y 0.355 / 0.47 / 0.585, z 0.24); twists stick (top 20→68°, middle 20→−14°, then 68→20°, −14→26°); question marks pop at 5.4/5.7 s beside her head; sweat drops from 5.0 s; head rolls 9° at the payoff.
- `goals.json` — 26 goals; `objects.json` — briefs for `mixed-cube` and `qmark`.

**Checks:**
- `plan-lint`: **0 errors** (4 warnings, all answered in `## Lint notes`).
- `plan-check`: **24 of 26 PASS**, no snaps, loop closes. The 2 failures are documented in the plan as blockout artefacts no small move clears (`nudge` was run twice; it only shifted a question mark by 0.04 u):
  1. `every hand can reach…` — the far front-face grip is 0.44–0.46 u straight-line from the shoulder (arm 0.28 u). Any chest-held cube's front face sits that far ahead, so the straight-line test can never pass; `kit_try` showed the real grip IK stops 0.033 u short of a front-face target. A forward lean (pitch 18) improved reach by only 0.05 u and embedded her abdomen, so the upright grip was kept.
  2. `clear: gal2` — the blockout drops the fist exactly on its target point inside the cube volume, plus a 4-point abdomen graze at t 0 (pushing the cube to z 0.26 cleared the graze but buried both fists deeper).

```
