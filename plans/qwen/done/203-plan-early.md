# Qwen report: 203-plan-early.md (round 2)

Card: w1404975 早い "early; soon". Idea 3: a boy stands alone at a school gate with his bag while the street stays empty; he walks through the gate and heads inside, and only then does the bell ring — he cheers, already through.

**Why a child gets it:** the emptiness is the point — one boy, no one else anywhere, and the bell rings *after* he is already inside the gate. He is first; he got there before the start.

**Round 2 fix:** the watcher reported one snap (`Victory`→`Idle` at 4.6, arms still up). Re-timed the loop from 7 s to 9.2 s: `Idle` 0–4.2, full-length `Victory` 4.2–6.1 (arms return to the `Idle` pose by its own end), `Idle` 6.1–9.2; the walk is blended in the built scene over `Idle` (no `Walk_Carry` in the layout — its foot is always lifted, so hard switches snap). The walk-back now turns stationary (6.1–7.0) before walking (7.0–8.8), and the bag was re-staged beside the boy (x offset ±0.19, z 0.34) so it never passes through his body or covers him from the seat. `plan.md` was rewritten to agree with the layout and goals.

**What could still look unnatural:** the blockout's `Idle`-based walk is a blend in the built scene, so the stride may look soft; the bag's hip-height sweep (3.45–4.0) and the raised cheer pose rely on `grip`/`hold` in the built scene to keep the hand on the bag; the gate `rests` goal keeps one harmless plan-lint warning (the boy passing through the opening, not the gate moving).

**Last plan-check:** Goals the layout can check: **25 of 25 PASS** (2 more only once built — the two probes). No measured faults, no snaps. plan-lint: 0 errors, 1 warning.
