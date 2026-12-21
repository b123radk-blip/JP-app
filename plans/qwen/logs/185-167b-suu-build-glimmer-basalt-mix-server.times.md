Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 185-167b-suu-build-glimmer-basalt-mix-server.md

Wall time 3.5 min: the model's own turns 1.1 min (31%), tools 2.4 min (69%).
47 model turns, 15636 tokens written (237/s over its turns, prompt reading included); thinking 20077 characters vs 12364 of text and code; largest prompt 75901 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 47 | 1.1 min | 31% |
| try_value | 5 | 1.1 min | 31% |
| npm test | 1 | 0.5 min | 15% |
| check_goals | 4 | 0.4 min | 13% |
| inspect (whole run) | 1 | 0.1 min | 4% |
| orbit render | 1 | 0.1 min | 3% |
| kit_try | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| other shell | 13 | 0.0 min | 1% |
| git | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 4 | 0.0 min | 0% |
| edit / write code | 7 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 3.4 min, after git: 1423 tokens written, prompt 74074
- 0.1 min at 0.7 min, after measure: 1087 tokens written, prompt 50812
- 0.1 min at 0.1 min, after other shell: 1752 tokens written, prompt 36103
- 0.1 min at 0.6 min, after check_goals: 741 tokens written, prompt 44499
- 0.1 min at 1.1 min, after check_goals: 758 tokens written, prompt 59604
- 0.1 min at 0.9 min, after other shell: 1116 tokens written, prompt 57384
- 0.1 min at 0.8 min, after kit_try: 642 tokens written, prompt 52335
- 0.0 min at 0.4 min, after check_goals: 697 tokens written, prompt 41093

## Timeline (tool runs over 10 s)

- 1.3 min: try_value, 13 s ()
- 1.5 min: try_value, 13 s ()
- 1.8 min: try_value, 13 s ()
- 2.1 min: try_value, 13 s ()
- 2.3 min: try_value, 13 s ()
- 2.5 min: npm test, 33 s (node --check src/effects/vignettes/q-inhale.js && npm test 2>&1 / tail -5; node scripts/ch)
