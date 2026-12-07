Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 149-plan-shimeru.md

Wall time 4.7 min: the model's own turns 3.5 min (75%), tools 1.2 min (25%).
55 model turns, 97015 tokens written (457/s over its turns, prompt reading included); thinking 183029 characters vs 66585 of text and code; largest prompt 167979 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 55 | 3.5 min | 75% |
| own node scripts (measuring) | 19 | 1.0 min | 21% |
| kit_try | 5 | 0.2 min | 4% |
| other shell | 12 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 13 | 0.0 min | 0% |
| edit / write code | 16 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.6 min at 2.4 min, after own node scripts (measuring): 17893 tokens written, prompt 115711
- 0.6 min at 0.5 min, after own node scripts (measuring): 13848 tokens written, prompt 59690
- 0.4 min at 0.1 min, after read a file: 8379 tokens written, prompt 50727
- 0.4 min at 1.2 min, after own node scripts (measuring): 11834 tokens written, prompt 81194
- 0.2 min at 3.8 min, after read a picture: 5242 tokens written, prompt 146769
- 0.1 min at 1.7 min, after edit / write code: 4557 tokens written, prompt 95100
- 0.1 min at 1.8 min, after own node scripts (measuring): 3721 tokens written, prompt 100127
- 0.1 min at 1.1 min, after own node scripts (measuring): 2961 tokens written, prompt 77463

## Timeline (tool runs over 10 s)

- 2.2 min: own node scripts (measuring), 12 s (cd G:/AI/JP-app; node scripts/plan-check.mjs w1436570 plans/qwen/qplans/149-shimeru/layout)
- 3.0 min: own node scripts (measuring), 11 s (cd G:/AI/JP-app; node scripts/plan-check.mjs w1436570 plans/qwen/qplans/149-shimeru/layout)
- 3.3 min: own node scripts (measuring), 12 s (cd G:/AI/JP-app; node scripts/plan-check.mjs w1436570 plans/qwen/qplans/149-shimeru/layout)
- 3.6 min: own node scripts (measuring), 12 s (cd G:/AI/JP-app; node scripts/plan-check.mjs w1436570 plans/qwen/qplans/149-shimeru/layout)
- 4.4 min: own node scripts (measuring), 11 s (cd G:/AI/JP-app; node scripts/plan-lint.mjs plans/qwen/qplans/149-shimeru/plan.md 2>&1 / t)
