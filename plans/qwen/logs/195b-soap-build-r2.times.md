Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 195b-soap-build.md

Wall time 3.1 min: the model's own turns 1.2 min (40%), tools 1.9 min (60%).
54 model turns, 18727 tokens written (251/s over its turns, prompt reading included); thinking 26345 characters vs 6562 of text and code; largest prompt 89000 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 54 | 1.2 min | 40% |
| try_value | 22 | 1.3 min | 41% |
| inspect (whole run) | 1 | 0.3 min | 8% |
| orbit render | 1 | 0.1 min | 4% |
| check_goals | 1 | 0.1 min | 2% |
| cost check | 1 | 0.0 min | 1% |
| npm test | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| git | 5 | 0.0 min | 0% |
| other shell | 3 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 13 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.2 min, after measure: 1459 tokens written, prompt 37560
- 0.1 min at 1.3 min, after try_value: 1472 tokens written, prompt 58762
- 0.1 min at 3.0 min, after git: 1073 tokens written, prompt 87715
- 0.1 min at 0.9 min, after try_value: 862 tokens written, prompt 51379
- 0.0 min at 1.0 min, after try_value: 832 tokens written, prompt 53460
- 0.0 min at 0.5 min, after try_value: 650 tokens written, prompt 43572
- 0.0 min at 1.9 min, after other shell: 696 tokens written, prompt 69374
- 0.0 min at 1.7 min, after try_value: 553 tokens written, prompt 65989

## Timeline (tool runs over 10 s)

- 2.7 min: inspect (whole run), 16 s (node scripts/inspect.mjs w1382590 --loop 7 --times 1,3.5,5 --goals plans/qwen/qplans/195-s)
