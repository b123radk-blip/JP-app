Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 069-plan-abiru.md

Wall time 2.3 min: the model's own turns 1.9 min (80%), tools 0.5 min (19%).
45 model turns, 49977 tokens written (443/s over its turns, prompt reading included); thinking 104065 characters vs 32217 of text and code; largest prompt 114765 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 45 | 1.9 min | 80% |
| own node scripts (measuring) | 13 | 0.2 min | 10% |
| other shell | 19 | 0.2 min | 9% |
| git | 1 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 12 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 0.7 min, after other shell: 15519 tokens written, prompt 71215
- 0.2 min at 0.4 min, after own node scripts (measuring): 5568 tokens written, prompt 59552
- 0.1 min at 1.8 min, after other shell: 4239 tokens written, prompt 104200
- 0.1 min at 0.2 min, after other shell: 2917 tokens written, prompt 52310
- 0.1 min at 1.7 min, after own node scripts (measuring): 2725 tokens written, prompt 98693
- 0.1 min at 0.6 min, after other shell: 2622 tokens written, prompt 66143
- 0.1 min at 0.1 min, after other shell: 1031 tokens written, prompt 37322
- 0.0 min at 1.3 min, after own node scripts (measuring): 1189 tokens written, prompt 88617

## Timeline (tool runs over 10 s)

- 1.5 min: other shell, 11 s (cd /g/AI/JP-app && git add plans/qwen/qplans/069-abiru && git commit -m "Qwen plans 浴びる (t)
- 2.0 min: own node scripts (measuring), 13 s (node scripts/plan-lint.mjs plans/qwen/qplans/069-abiru/plan.md 2>&1 / tail -6 && node scri)
