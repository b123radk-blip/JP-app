# NOT DONE (written by qwen-watch)

pi ended (0) after 18.1 min without a report. Last lines of its output:

```
Plan 179 committed (`9f70e2d6`), not pushed.

**Files** — `plans/qwen/qplans/179-kaburu/`:
- `plan.md` — gal2 holds a library `straw-hat` in front of her, raises it over her head (hands stay under the brim, arms can't reach higher), sets it on via `wear(..., 0.137)`, bounces/nods, then lifts it off and returns to the hold. 7 s loop.
- `layout.json` — checked blockout: gal2 at feet x 0.50, z 0.10; hat keys 0 → 1.4 → 1.8 → 2.2 → 3.2 (worn) → 6.0 → 6.2 → 6.5 → 6.8; eight chained hand reaches per side.
- `goals.json` — 17 goals (wear-head template: `fits` 90, `touches` right hand, `moves` down, `still`, `big` 8; plus `sees` eyes/hat, whole-loop `clear`, `visible` gal2/kanji, two `probe` questions).
- `objects.json` — `straw-hat` as a library object.

**Checks:**
- `plan-lint`: **0 errors**, 1 warning (no `looks` goal — deliberate: the hat is below/above head level, needs a 50°+ neck turn; documented in `## Lint notes`).
- `plan-check`: **17/17 goals PASS, no TOO FAR reach, no snap** (`fits` 100%, `big` 14.8%, `visible gal2` 83%, `visible kanji` 100%). One residual fault line: FLOATS ABOVE at t+2–2.25 — a blockout artifact (wrist points sit 0.18u below the brim); the built scene grips the brim from below, so the hat is held. Documented in the plan.

**For the builder** (`179b-kaburu-build.md`): use `OBJECTS['straw-hat'](u)` in a `sun-hat` group, two `grip`s from below at the Timing hand points, `wear` 3.2–6.0, `alive` with `glanceK: 0`, catalog cost `pdc('gal2') + pdc(2)`.

```
