Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 203b-early-build.md

Wall time 4.5 min: the model's own turns 1.3 min (29%), tools 3.2 min (71%).
36 model turns, 16033 tokens written (208/s over its turns, prompt reading included); thinking 16525 characters vs 14482 of text and code; largest prompt 85345 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 36 | 1.3 min | 29% |
| npm test | 2 | 1.7 min | 38% |
| try_value | 7 | 0.7 min | 15% |
| inspect (whole run) | 1 | 0.5 min | 10% |
| check_goals | 1 | 0.1 min | 2% |
| other shell | 8 | 0.1 min | 2% |
| cost check | 2 | 0.1 min | 2% |
| measure | 2 | 0.1 min | 1% |
| seat | 1 | 0.0 min | 1% |
| git | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| read a file | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 4.3 min, after git: 1618 tokens written, prompt 83494
- 0.2 min at 0.3 min, after other shell: 2758 tokens written, prompt 47554
- 0.1 min at 2.9 min, after try_value: 1928 tokens written, prompt 62827
- 0.1 min at 2.2 min, after check_goals: 1020 tokens written, prompt 52777
- 0.1 min at 2.5 min, after measure: 1117 tokens written, prompt 55793
- 0.1 min at 3.1 min, after try_value: 991 tokens written, prompt 66403
- 0.1 min at 3.4 min, after try_value: 611 tokens written, prompt 74197
- 0.1 min at 2.7 min, after measure: 1049 tokens written, prompt 60049

## Timeline (tool runs over 10 s)

- 0.4 min: npm test, 100 s (node --check src/effects/vignettes/q-early.js && npm test 2>&1 / tail -5; node scripts/che)
- 3.7 min: inspect (whole run), 27 s (node scripts/check-piece-costs.mjs vignette "^q-early$" 2>&1 / tail -2; node scripts/orbit)
