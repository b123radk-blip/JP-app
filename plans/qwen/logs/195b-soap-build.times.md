Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 195b-soap-build.md

Wall time 4.0 min: the model's own turns 1.4 min (36%), tools 2.5 min (63%).
81 model turns, 23766 tokens written (273/s over its turns, prompt reading included); thinking 18206 characters vs 12903 of text and code; largest prompt 108512 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 81 | 1.4 min | 36% |
| try_value | 26 | 1.7 min | 44% |
| inspect (whole run) | 1 | 0.3 min | 7% |
| check_goals | 4 | 0.2 min | 4% |
| orbit render | 1 | 0.2 min | 4% |
| cost check | 2 | 0.0 min | 1% |
| measure | 2 | 0.0 min | 1% |
| npm test | 1 | 0.0 min | 1% |
| other shell | 18 | 0.0 min | 1% |
| node --check | 2 | 0.0 min | 0% |
| git | 4 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| run | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 3.8 min, after git: 1280 tokens written, prompt 105867
- 0.1 min at 0.1 min, after other shell: 1328 tokens written, prompt 40865
- 0.1 min at 0.2 min, after other shell: 2185 tokens written, prompt 43325
- 0.0 min at 0.6 min, after try_value: 907 tokens written, prompt 50363
- 0.0 min at 0.7 min, after measure: 600 tokens written, prompt 54325
- 0.0 min at 0.5 min, after measure: 543 tokens written, prompt 47838
- 0.0 min at 0.1 min, after other shell: 320 tokens written, prompt 39993
- 0.0 min at 1.9 min, after try_value: 582 tokens written, prompt 77164

## Timeline (tool runs over 10 s)

- 3.4 min: inspect (whole run), 17 s (node scripts/seat.mjs w1382590 --times 3.5,5 2>&1 / head -25; node scripts/inspect.mjs w13)
