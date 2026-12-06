Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 074-plan-toru.md

Wall time 4.2 min: the model's own turns 2.6 min (63%), tools 1.5 min (37%).
39 model turns, 75979 tokens written (483/s over its turns, prompt reading included); thinking 146201 characters vs 38338 of text and code; largest prompt 147468 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 39 | 2.6 min | 63% |
| plan_check | 5 | 1.4 min | 34% |
| kit_try | 3 | 0.1 min | 2% |
| other shell | 10 | 0.0 min | 0% |
| read a file | 14 | 0.0 min | 0% |
| own node scripts (measuring) | 3 | 0.0 min | 0% |
| plan_lint | 2 | 0.0 min | 0% |
| edit / write code | 11 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.7 min at 0.2 min, after own node scripts (measuring): 18373 tokens written, prompt 57253
- 0.4 min at 1.2 min, after plan_check: 11772 tokens written, prompt 82980
- 0.4 min at 2.0 min, after plan_check: 11463 tokens written, prompt 99557
- 0.3 min at 3.4 min, after kit_try: 10027 tokens written, prompt 130798
- 0.2 min at 2.6 min, after plan_check: 6325 tokens written, prompt 113880
- 0.1 min at 0.1 min, after other shell: 1892 tokens written, prompt 49793
- 0.1 min at 3.1 min, after plan_check: 1491 tokens written, prompt 124824
- 0.1 min at 0.9 min, after other shell: 2619 tokens written, prompt 77252

## Timeline (tool runs over 10 s)

- 1.0 min: plan_check, 17 s ()
- 1.7 min: plan_check, 17 s ()
- 2.3 min: plan_check, 17 s ()
- 2.9 min: plan_check, 16 s ()
- 3.7 min: plan_check, 17 s ()
