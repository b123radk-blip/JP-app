Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 173-168b-asobu-build-glimmer-mix-glimmer.md

Wall time 9.8 min: the model's own turns 5.8 min (59%), tools 4.0 min (41%).
24 model turns, 9913 tokens written (28/s over its turns, prompt reading included); thinking 13062 characters vs 7719 of text and code; largest prompt 61431 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 24 | 5.8 min | 59% |
| check_goals | 3 | 1.9 min | 19% |
| try_value | 3 | 1.0 min | 11% |
| cost check | 1 | 0.6 min | 6% |
| npm test | 1 | 0.5 min | 5% |
| measure | 1 | 0.0 min | 0% |
| other shell | 10 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |
| read a file | 5 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.1 min at 0.3 min, after other shell: 2561 tokens written, prompt 41931
- 1.0 min at 5.3 min, after other shell: 1990 tokens written, prompt 51965
- 0.6 min at 7.6 min, after try_value: 448 tokens written, prompt 58323
- 0.5 min at 6.8 min, after check_goals: 556 tokens written, prompt 56064
- 0.4 min at 8.2 min, after other shell: 603 tokens written, prompt 59189
- 0.3 min at 4.5 min, after check_goals: 325 tokens written, prompt 48155
- 0.3 min at 5.1 min, after other shell: 284 tokens written, prompt 50229
- 0.3 min at 9.6 min, after try_value: 0 tokens written, prompt 0

## Timeline (tool runs over 10 s)

- 1.5 min: cost check, 34 s (node --check src/effects/vignettes/q-play.js && node scripts/check-piece-costs.mjs vignett)
- 2.1 min: npm test, 28 s (timeout 120 npm test 2>&1 / tail -20)
- 2.7 min: check_goals, 94 s ()
- 4.3 min: check_goals, 10 s ()
- 6.6 min: check_goals, 11 s ()
- 7.3 min: try_value, 21 s ()
- 8.6 min: try_value, 21 s ()
- 9.2 min: try_value, 21 s ()
