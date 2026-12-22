Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 193b-light-weight-build.md

Wall time 0.8 min: the model's own turns 0.3 min (35%), tools 0.5 min (65%).
26 model turns, 4393 tokens written (261/s over its turns, prompt reading included); thinking 2225 characters vs 5666 of text and code; largest prompt 45817 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 26 | 0.3 min | 35% |
| inspect (whole run) | 1 | 0.3 min | 32% |
| try_value | 1 | 0.1 min | 12% |
| orbit render | 1 | 0.1 min | 10% |
| npm test | 1 | 0.0 min | 4% |
| motion | 1 | 0.0 min | 3% |
| cost check | 1 | 0.0 min | 3% |
| git | 3 | 0.0 min | 1% |
| other shell | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| check_goals | 1 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.7 min, after git: 1375 tokens written, prompt 44229
- 0.0 min at 0.7 min, after read a picture: 130 tokens written, prompt 43808
- 0.0 min at 0.1 min, after read a file: 238 tokens written, prompt 29448
- 0.0 min at 0.2 min, after try_value: 170 tokens written, prompt 31408
- 0.0 min at 0.2 min, after read a file: 235 tokens written, prompt 34463
- 0.0 min at 0.8 min, after git: 250 tokens written, prompt 45817
- 0.0 min at 0.7 min, after inspect (whole run): 118 tokens written, prompt 39319
- 0.0 min at 0.3 min, after motion: 178 tokens written, prompt 36670

## Timeline (tool runs over 10 s)

- 0.4 min: inspect (whole run), 15 s (node scripts/inspect.mjs w1252560 --times 0,1.5,3,5.5 --loop 8 --goals plans/qwen/goals/19)
