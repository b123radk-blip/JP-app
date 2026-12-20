# Plan 181: 困る (komaru) — done (Round 2)

Round 2 fix: `plan.md`'s Card line wrapped the id in backticks (`Card: \`w1289590\``), so it did not
match `w1289590`. The header is now plain, as the task requires:

```
Card: w1289590
Model: glimmer
Reviewer: local
Inspect: --loop 8
```

No scene code was written; `goals.json`, `layout.json` and `objects.json` were unchanged (all three
still agree).

**Idea (one sentence):** a man steps up to a big house door and pulls its gold knob three times —
the door never moves — then a "?" pops up, he scratches his head and shrugs.

**Why a child gets it:** trying and failing at one clear action, with the give-up reaction, is the
meaning at a glance: he wants in, he cannot, and he looks troubled. The door stays put while his
hand works on the knob, so the failure — not just the pulling — is what is on screen.

**What could still look unnatural:** the left hand sits exactly at arm's length (0.28u vs arm 0.28u),
so the builder must keep the step-in staging and a gentle `a.alive` or the hand or hair will clip;
the three pulls are hand-driven in the blockout, so the built `a.alive` / pull motion must not
introduce a snap at the beat edges. The two `probe` goals are `blockout: true`, asked once built.

**Checks (re-run in Round 2):**
- `plan_lint`: 0 errors, 1 warning (`looks` — answered in the plan's Lint notes: at turn 15 his face
  is ~75° off the door by geometry).
- `plan_check`: 17 of 17 goals PASS (2 more only once built), all 4 reaches OK, no snaps. The only
  faults listed are the door's own sub-meshes measuring each other (the door passes
  `object-check` alone) — explained in the plan.

Last plan-check Goals line: `Goals the layout can check: 17 of 17 PASS (2 more only once built)`
