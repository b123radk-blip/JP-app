Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 043-plan-kariru.md

Wall time 0.8 min: the model's own turns 0.6 min (70%), tools 0.2 min (29%).
15 model turns, 7257 tokens written (204/s over its turns, prompt reading included); thinking 7579 characters vs 5262 of text and code; largest prompt 36549 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 15 | 0.6 min | 70% |
| own node scripts (measuring) | 3 | 0.2 min | 29% |
| other shell | 6 | 0.0 min | 1% |
| read a file | 7 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.7 min, after own node scripts (measuring): 1922 tokens written, prompt 34536
- 0.1 min at 0.2 min, after read a file: 1084 tokens written, prompt 29733
- 0.1 min at 0.1 min, after read a file: 761 tokens written, prompt 25386
- 0.1 min at 0.0 min, after read a file: 708 tokens written, prompt 16072
- 0.0 min at 0.8 min, after own node scripts (measuring): 603 tokens written, prompt 36549
- 0.0 min at 0.3 min, after other shell: 619 tokens written, prompt 32112
- 0.0 min at 0.1 min, after read a file: 465 tokens written, prompt 18384
- 0.0 min at 0.6 min, after own node scripts (measuring): 270 tokens written, prompt 34155

## Timeline (tool runs over 10 s)

- 0.4 min: own node scripts (measuring), 14 s (cd /g/AI/JP-app && node scripts/plan-check.mjs w1323560 plans/qwen/qplans/043-kariru/layou)
