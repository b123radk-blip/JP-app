Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 184-167b-suu-build-glimmer-mix-glimmer2.md

Wall time 3.3 min: the model's own turns 1.7 min (52%), tools 1.6 min (48%).
19 model turns, 6536 tokens written (63/s over its turns, prompt reading included); thinking 4080 characters vs 6287 of text and code; largest prompt 48567 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 19 | 1.7 min | 52% |
| try_value | 3 | 0.7 min | 20% |
| npm test | 1 | 0.5 min | 15% |
| orbit render | 1 | 0.1 min | 4% |
| inspect (whole run) | 1 | 0.1 min | 4% |
| check_goals | 1 | 0.1 min | 3% |
| own node scripts (measuring) | 1 | 0.0 min | 1% |
| git | 3 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| other shell | 2 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 2.9 min, after git: 1506 tokens written, prompt 46777
- 0.1 min at 3.2 min, after git: 324 tokens written, prompt 48567
- 0.1 min at 0.5 min, after other shell: 735 tokens written, prompt 35036
- 0.1 min at 1.1 min, after try_value: 604 tokens written, prompt 37885
- 0.1 min at 2.8 min, after read a picture: 199 tokens written, prompt 46463
- 0.1 min at 3.1 min, after edit / write code: 113 tokens written, prompt 48331
- 0.1 min at 2.7 min, after orbit render: 125 tokens written, prompt 45312
- 0.1 min at 0.4 min, after check_goals: 410 tokens written, prompt 33882

## Timeline (tool runs over 10 s)

- 0.6 min: try_value, 14 s ()
- 0.9 min: try_value, 14 s ()
- 1.3 min: try_value, 13 s ()
- 1.6 min: npm test, 30 s (node --check src/effects/vignettes/q-inhale.js && npm test 2>&1 / tail -20; node scripts/c)
