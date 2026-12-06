Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 056-plan-kariru.md

Wall time 7.0 min: the model's own turns 6.5 min (92%), tools 0.4 min (6%).
46 model turns, 190713 tokens written (492/s over its turns, prompt reading included); thinking 414841 characters vs 33249 of text and code; largest prompt 177872 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 46 | 6.5 min | 92% |
| plan_check | 1 | 0.2 min | 4% |
| kit_try | 6 | 0.1 min | 2% |
| own node scripts (measuring) | 13 | 0.0 min | 0% |
| other shell | 7 | 0.0 min | 0% |
| read a file | 22 | 0.0 min | 0% |
| plan_lint | 4 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.9 min at 1.0 min, after read a file: 24781 tokens written, prompt 82875
- 0.7 min at 3.0 min, after kit_try: 24637 tokens written, prompt 138038
- 0.7 min at 6.3 min, after read a file: 24878 tokens written, prompt 94231
- 0.6 min at 5.7 min, after plan_check: 16710 tokens written, prompt 76342
- 0.5 min at 4.6 min, after read a file: 17247 tokens written, prompt 43696
- 0.4 min at 0.6 min, after read a file: 9932 tokens written, prompt 71429
- 0.4 min at 0.1 min, after own node scripts (measuring): 9369 tokens written, prompt 46962
- 0.4 min at 2.3 min, after other shell: 11113 tokens written, prompt 118793

## Timeline (tool runs over 10 s)

- 5.4 min: plan_check, 15 s ()
