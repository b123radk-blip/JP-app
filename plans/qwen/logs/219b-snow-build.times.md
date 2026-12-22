Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 219b-snow-build.md

Wall time 5.7 min: the model's own turns 1.7 min (30%), tools 4.0 min (70%).
46 model turns, 20353 tokens written (201/s over its turns, prompt reading included); thinking 28195 characters vs 14092 of text and code; largest prompt 94291 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 46 | 1.7 min | 30% |
| npm test | 1 | 1.9 min | 33% |
| try_value | 12 | 1.0 min | 18% |
| inspect (whole run) | 1 | 0.8 min | 15% |
| check_goals | 2 | 0.2 min | 3% |
| cost check | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 0% |
| other shell | 4 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 4 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.5 min, after own node scripts (measuring): 1992 tokens written, prompt 51692
- 0.2 min at 1.8 min, after measure: 1897 tokens written, prompt 68889
- 0.1 min at 0.1 min, after read a file: 878 tokens written, prompt 32617
- 0.1 min at 5.5 min, after git: 1575 tokens written, prompt 92488
- 0.1 min at 0.2 min, after other shell: 2662 tokens written, prompt 37280
- 0.1 min at 0.9 min, after check_goals: 1356 tokens written, prompt 55160
- 0.1 min at 1.2 min, after try_value: 1095 tokens written, prompt 59302
- 0.1 min at 2.0 min, after try_value: 824 tokens written, prompt 71975

## Timeline (tool runs over 10 s)

- 2.6 min: npm test, 112 s (node --check src/effects/vignettes/q-snow.js && echo CHECK_OK; node scripts/check-piece-co)
- 4.6 min: inspect (whole run), 50 s (node scripts/orbit.mjs w1386500 --out plans/qwen/renders/219b-snow-build.jpg 2>&1 / tail -)
