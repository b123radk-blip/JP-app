Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 200-plan-busy.md

Wall time 3.2 min: the model's own turns 2.0 min (65%), tools 1.1 min (35%).
71 model turns, 70221 tokens written (575/s over its turns, prompt reading included); thinking 118795 characters vs 48109 of text and code; largest prompt 142281 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 71 | 2.0 min | 65% |
| own node scripts (measuring) | 38 | 1.1 min | 33% |
| kit_try | 1 | 0.0 min | 1% |
| other shell | 15 | 0.0 min | 1% |
| read a picture | 3 | 0.0 min | 0% |
| edit / write code | 13 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.3 min, after other shell: 7202 tokens written, prompt 59388
- 0.1 min at 1.4 min, after own node scripts (measuring): 3831 tokens written, prompt 104466
- 0.1 min at 1.2 min, after own node scripts (measuring): 4477 tokens written, prompt 96757
- 0.1 min at 0.6 min, after other shell: 3456 tokens written, prompt 67496
- 0.1 min at 0.2 min, after other shell: 2598 tokens written, prompt 49251
- 0.1 min at 2.5 min, after own node scripts (measuring): 618 tokens written, prompt 130403
- 0.1 min at 0.7 min, after other shell: 2832 tokens written, prompt 71021
- 0.1 min at 0.1 min, after other shell: 2157 tokens written, prompt 38025

## Timeline (tool runs over 10 s)

- 2.2 min: own node scripts (measuring), 20 s (cd G:/AI/JP-app; timeout 900 node scripts/guess.mjs w1519290 --model basalt --ideas plans/)
