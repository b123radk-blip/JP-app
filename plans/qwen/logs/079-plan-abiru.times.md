Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 079-plan-abiru.md

Wall time 5.2 min: the model's own turns 3.7 min (70%), tools 1.5 min (30%).
54 model turns, 100879 tokens written (458/s over its turns, prompt reading included); thinking 271921 characters vs 36102 of text and code; largest prompt 166537 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 54 | 3.7 min | 70% |
| own node scripts (measuring) | 17 | 1.5 min | 29% |
| other shell | 12 | 0.0 min | 0% |
| read a file | 14 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| inspect (whole run) | 1 | 0.0 min | 0% |
| edit / write code | 17 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 1.5 min, after own node scripts (measuring): 11196 tokens written, prompt 85587
- 0.4 min at 0.2 min, after read a file: 10571 tokens written, prompt 50710
- 0.4 min at 3.1 min, after own node scripts (measuring): 9974 tokens written, prompt 133853
- 0.3 min at 2.6 min, after other shell: 10598 tokens written, prompt 121460
- 0.3 min at 0.8 min, after own node scripts (measuring): 9427 tokens written, prompt 69124
- 0.2 min at 2.0 min, after other shell: 6805 tokens written, prompt 104534
- 0.1 min at 3.8 min, after own node scripts (measuring): 3857 tokens written, prompt 147394
- 0.1 min at 2.4 min, after own node scripts (measuring): 4477 tokens written, prompt 114552

## Timeline (tool runs over 10 s)

- 1.3 min: own node scripts (measuring), 12 s (cd "G:/AI/JP-app"; node scripts/plan-check.mjs w1547450 plans/qwen/qplans/079-abiru/layout)
- 2.2 min: own node scripts (measuring), 11 s (cd "G:/AI/JP-app"; node scripts/plan-check.mjs w1547450 plans/qwen/qplans/079-abiru/layout)
- 2.9 min: own node scripts (measuring), 10 s (cd "G:/AI/JP-app"; node scripts/plan-check.mjs w1547450 plans/qwen/qplans/079-abiru/layout)
- 4.7 min: own node scripts (measuring), 10 s (cd "G:/AI/JP-app"; echo "=== plan_lint ==="; node scripts/plan-lint.mjs plans/qwen/qplans/)
