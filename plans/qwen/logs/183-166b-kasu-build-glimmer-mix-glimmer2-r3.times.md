Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 183-166b-kasu-build-glimmer-mix-glimmer2.md

Wall time 14.6 min: the model's own turns 8.2 min (56%), tools 6.4 min (44%).
47 model turns, 24644 tokens written (50/s over its turns, prompt reading included); thinking 46832 characters vs 9622 of text and code; largest prompt 90593 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 47 | 8.2 min | 56% |
| try_value | 8 | 3.0 min | 21% |
| check_goals | 9 | 2.7 min | 18% |
| npm test | 1 | 0.5 min | 3% |
| measure | 5 | 0.1 min | 1% |
| seat | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 1 | 0.0 min | 0% |
| other shell | 3 | 0.0 min | 0% |
| read a file | 14 | 0.0 min | 0% |
| edit / write code | 10 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 8.9 min, after check_goals: 2427 tokens written, prompt 74073
- 0.4 min at 1.2 min, after other shell: 2752 tokens written, prompt 48272
- 0.3 min at 7.5 min, after measure: 1738 tokens written, prompt 68314
- 0.3 min at 2.8 min, after check_goals: 2074 tokens written, prompt 54205
- 0.3 min at 11.7 min, after measure: 913 tokens written, prompt 84426
- 0.3 min at 9.8 min, after check_goals: 1008 tokens written, prompt 78059
- 0.3 min at 10.7 min, after measure: 939 tokens written, prompt 81667
- 0.3 min at 3.7 min, after try_value: 1731 tokens written, prompt 57321

## Timeline (tool runs over 10 s)

- 1.6 min: try_value, 37 s ()
- 2.5 min: check_goals, 19 s ()
- 3.1 min: try_value, 37 s ()
- 4.0 min: try_value, 37 s ()
- 4.8 min: check_goals, 18 s ()
- 5.3 min: try_value, 35 s ()
- 6.1 min: try_value, 35 s ()
- 7.0 min: check_goals, 18 s ()
- 8.6 min: check_goals, 18 s ()
- 9.5 min: check_goals, 18 s ()
- 10.2 min: check_goals, 18 s ()
- 11.2 min: check_goals, 18 s ()
- 12.7 min: check_goals, 18 s ()
- 13.4 min: check_goals, 17 s ()
- 13.9 min: npm test, 30 s (node --check src/effects/vignettes/q-lend.js && npm test 2>&1 / tail -5; node scripts/chec)
