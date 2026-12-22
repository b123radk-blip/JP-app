# NOT DONE (written by qwen-watch)

pi ended (0) after 34.8 min without a report. Last lines of its output:

```
Done. Plan 203 (早い, `w1404975`, vignette `q-early`) is committed (`a60e4980`, not pushed).

**Files** — all in `plans/qwen/qplans/203-early/`: `plan.md`, `goals.json`, `layout.json`, `objects.json`.

**The scene:** idea 3, strengthened — a `guy2` boy at KID height waits alone outside a school gate (empty street), walks through it with his bag in his left hand, turns to face the learner, and only then (3.9) does the bell swing; he cheers with `Victory` at 4.2, already inside, then walks back out to close the 7 s loop.

**Checks:**
- `plan_lint`: **0 errors** (1 documented `rests` warning — gate keys are static at y = 0).
- `plan_check`: **24 of 25 PASS**, no TOO FAR reach. The only FAIL is the clip-switch foot snap (0.12u at Idle/Walk_Carry/Victory changes) — the blockout has no clip blending; the build switches with `poseBlend` 0.15 s, as documented in `plan.md` (same convention as `139-sanpo`). The two picture-question probes are BUILD-only (checked once built).
- The last visibility FAIL (boy 75% at t+3.75) was fixed by staging, not nudging: the turn sweep drops to hip height (y 0.22) and shifts right, so the bag crosses in front of his legs, not his torso; `nudge` confirmed no small move could clear it.

**For the builder:** replace the `q-early.js` stub and the stub catalog line in `src/effects/vcat-qw.js` with a real `VM(dc, desc, ['guy2'])`. Two new objects (`school-gate`, `school-bag`, `library: false`) are briefed in `objects.json` and must be made first, placed at scale 1.

```
