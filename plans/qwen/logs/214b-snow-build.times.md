Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 214b-snow-build.md

Wall time 5.5 min: the model's own turns 2.0 min (37%), tools 3.4 min (62%).
38 model turns, 13989 tokens written (115/s over its turns, prompt reading included); thinking 12054 characters vs 17069 of text and code; largest prompt 68726 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 38 | 2.0 min | 37% |
| npm test | 1 | 2.4 min | 44% |
| try_value | 3 | 0.3 min | 5% |
| check_goals | 3 | 0.2 min | 4% |
| inspect (whole run) | 1 | 0.2 min | 4% |
| measure | 1 | 0.1 min | 1% |
| other shell | 6 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| edit / write code | 8 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.6 min, after other shell: 3016 tokens written, prompt 41056
- 0.2 min at 1.0 min, after read a file: 821 tokens written, prompt 46539
- 0.2 min at 0.3 min, after other shell: 570 tokens written, prompt 38938
- 0.2 min at 5.2 min, after git: 1335 tokens written, prompt 67188
- 0.2 min at 1.7 min, after check_goals: 1308 tokens written, prompt 51471
- 0.1 min at 1.4 min, after try_value: 1111 tokens written, prompt 49192
- 0.1 min at 2.0 min, after check_goals: 613 tokens written, prompt 54020
- 0.1 min at 1.3 min, after measure: 641 tokens written, prompt 47651

## Timeline (tool runs over 10 s)

- 2.4 min: npm test, 145 s (node --check src/effects/vignettes/q-snow.js && npm test 2>&1 / tail -5; node scripts/chec)
- 4.9 min: inspect (whole run), 14 s (node scripts/inspect.mjs w1386500 --loop 8 --times 1,2.5,4.3,5.5 --goals plans/qwen/qplans)
