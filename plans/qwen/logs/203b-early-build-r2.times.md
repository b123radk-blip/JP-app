Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 203b-early-build.md

Wall time 3.4 min: the model's own turns 1.6 min (47%), tools 1.8 min (53%).
41 model turns, 19588 tokens written (203/s over its turns, prompt reading included); thinking 24032 characters vs 4410 of text and code; largest prompt 85592 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 41 | 1.6 min | 47% |
| try_value | 9 | 1.0 min | 29% |
| inspect (whole run) | 2 | 0.4 min | 12% |
| measure | 3 | 0.1 min | 3% |
| check_goals | 1 | 0.1 min | 2% |
| orbit render | 1 | 0.1 min | 2% |
| npm test | 2 | 0.1 min | 2% |
| cost check | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| other shell | 3 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 12 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.2 min, after measure: 2077 tokens written, prompt 40602
- 0.2 min at 1.7 min, after try_value: 2507 tokens written, prompt 62032
- 0.2 min at 1.4 min, after try_value: 2303 tokens written, prompt 58198
- 0.1 min at 1.1 min, after measure: 1587 tokens written, prompt 53010
- 0.1 min at 3.3 min, after check_goals: 1073 tokens written, prompt 84383
- 0.1 min at 0.9 min, after try_value: 464 tokens written, prompt 51061
- 0.1 min at 2.3 min, after try_value: 1149 tokens written, prompt 70865
- 0.1 min at 0.1 min, after read a file: 298 tokens written, prompt 39185

## Timeline (tool runs over 10 s)

- 0.5 min: try_value, 14 s ()
- 2.7 min: inspect (whole run), 11 s (node scripts/inspect.mjs w1404975 --loop 9.2 --times 0.5,2,4.3,5 --goals plans/qwen/qplans)
- 2.9 min: inspect (whole run), 13 s (node scripts/inspect.mjs w1404975 --loop 9.2 --times 0.5,2,4.3,5 --goals plans/qwen/qplans)
