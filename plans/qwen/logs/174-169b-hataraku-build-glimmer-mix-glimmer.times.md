Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 174-169b-hataraku-build-glimmer-mix-glimmer.md

Wall time 13.0 min: the model's own turns 7.2 min (55%), tools 5.8 min (45%).
44 model turns, 16417 tokens written (38/s over its turns, prompt reading included); thinking 16650 characters vs 14237 of text and code; largest prompt 92497 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 44 | 7.2 min | 55% |
| check_goals | 4 | 2.0 min | 15% |
| try_value | 6 | 1.7 min | 13% |
| cost check | 4 | 1.2 min | 9% |
| npm test | 1 | 0.5 min | 4% |
| inspect (whole run) | 1 | 0.3 min | 2% |
| orbit render | 1 | 0.1 min | 1% |
| kit_try | 2 | 0.1 min | 1% |
| measure | 2 | 0.0 min | 0% |
| other shell | 9 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 1 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| edit / write code | 7 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 0.5 min, after other shell: 4009 tokens written, prompt 48704
- 0.4 min at 12.2 min, after git: 1280 tokens written, prompt 90931
- 0.3 min at 12.8 min, after git: 215 tokens written, prompt 92497
- 0.2 min at 12.0 min, after read a picture: 224 tokens written, prompt 90584
- 0.2 min at 12.6 min, after edit / write code: 108 tokens written, prompt 92259
- 0.2 min at 8.8 min, after try_value: 595 tokens written, prompt 81133
- 0.2 min at 5.9 min, after read a file: 625 tokens written, prompt 67720
- 0.2 min at 6.5 min, after other shell: 781 tokens written, prompt 71433

## Timeline (tool runs over 10 s)

- 1.0 min: cost check, 34 s (node --check src/effects/vignettes/q-work.js && node scripts/check-piece-costs.mjs vignett)
- 1.7 min: cost check, 34 s (node scripts/check-piece-costs.mjs vignette "^q-work$" 2>&1 / head -20)
- 2.4 min: check_goals, 94 s ()
- 6.1 min: try_value, 16 s ()
- 7.2 min: try_value, 17 s ()
- 7.6 min: try_value, 17 s ()
- 8.1 min: try_value, 17 s ()
- 8.6 min: try_value, 17 s ()
- 9.1 min: try_value, 17 s ()
- 9.7 min: npm test, 30 s (node --check src/effects/vignettes/q-work.js && npm test 2>&1 / tail -15)
- 11.2 min: inspect (whole run), 17 s (timeout 300 node scripts/inspect.mjs w1451150 --goals plans/qwen/qplans/169-hataraku/goals)
