Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 077-plan-saku.md

Wall time 2.5 min: the model's own turns 2.1 min (83%), tools 0.4 min (17%).
37 model turns, 57688 tokens written (460/s over its turns, prompt reading included); thinking 117109 characters vs 28756 of text and code; largest prompt 121652 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 37 | 2.1 min | 83% |
| plan_check | 3 | 0.3 min | 13% |
| kit_try | 2 | 0.1 min | 3% |
| other shell | 12 | 0.0 min | 0% |
| own node scripts (measuring) | 6 | 0.0 min | 0% |
| git | 3 | 0.0 min | 0% |
| read a file | 14 | 0.0 min | 0% |
| plan_lint | 3 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 0.4 min, after other shell: 14071 tokens written, prompt 60394
- 0.3 min at 1.5 min, after own node scripts (measuring): 11823 tokens written, prompt 96491
- 0.2 min at 1.0 min, after kit_try: 8453 tokens written, prompt 79151
- 0.2 min at 0.1 min, after read a file: 5263 tokens written, prompt 48856
- 0.2 min at 2.0 min, after read a picture: 5533 tokens written, prompt 110284
- 0.1 min at 1.3 min, after plan_check: 3270 tokens written, prompt 89005
- 0.0 min at 2.2 min, after edit / write code: 963 tokens written, prompt 115854
- 0.0 min at 2.5 min, after git: 686 tokens written, prompt 120476

## Timeline (tool runs over 10 s)

