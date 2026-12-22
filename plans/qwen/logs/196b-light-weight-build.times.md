Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 196b-light-weight-build.md

Wall time 4.4 min: the model's own turns 1.8 min (41%), tools 2.6 min (58%).
72 model turns, 27122 tokens written (250/s over its turns, prompt reading included); thinking 34920 characters vs 19943 of text and code; largest prompt 101199 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 72 | 1.8 min | 41% |
| npm test | 1 | 0.9 min | 21% |
| inspect (whole run) | 2 | 0.6 min | 14% |
| check_goals | 10 | 0.6 min | 14% |
| try_value | 3 | 0.2 min | 4% |
| cost check | 3 | 0.1 min | 2% |
| kit_try | 2 | 0.1 min | 2% |
| measure | 2 | 0.0 min | 1% |
| other shell | 12 | 0.0 min | 0% |
| git | 7 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| run | 3 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 15 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.7 min, after try_value: 2973 tokens written, prompt 50931
- 0.1 min at 0.1 min, after read a file: 1846 tokens written, prompt 36508
- 0.1 min at 1.7 min, after check_goals: 1338 tokens written, prompt 76178
- 0.1 min at 4.2 min, after run: 1230 tokens written, prompt 99290
- 0.1 min at 1.4 min, after check_goals: 1246 tokens written, prompt 67000
- 0.1 min at 1.5 min, after check_goals: 901 tokens written, prompt 70397
- 0.1 min at 0.6 min, after kit_try: 1447 tokens written, prompt 46863
- 0.1 min at 1.9 min, after check_goals: 1247 tokens written, prompt 79630

## Timeline (tool runs over 10 s)

- 2.4 min: npm test, 56 s (node --check src/effects/vignettes/q-light-weight.js && node scripts/check-piece-costs.mjs)
- 3.5 min: inspect (whole run), 36 s (node scripts/orbit.mjs w1252560 --out plans/qwen/renders/196b-light-weight-build.jpg 2>&1 )
