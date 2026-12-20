Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 183-166b-kasu-build-glimmer-mix-glimmer2.md

Wall time 9.2 min: the model's own turns 4.0 min (43%), tools 5.2 min (57%).
28 model turns, 17049 tokens written (71/s over its turns, prompt reading included); thinking 35783 characters vs 8065 of text and code; largest prompt 66817 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 28 | 4.0 min | 43% |
| try_value | 5 | 3.1 min | 34% |
| check_goals | 6 | 2.0 min | 22% |
| measure | 2 | 0.1 min | 1% |
| git | 4 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| other shell | 1 | 0.0 min | 0% |
| npm test | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 1.4 min, after git: 2557 tokens written, prompt 39354
- 0.3 min at 7.5 min, after measure: 1602 tokens written, prompt 59835
- 0.3 min at 5.9 min, after check_goals: 1464 tokens written, prompt 53780
- 0.2 min at 1.2 min, after check_goals: 1435 tokens written, prompt 37576
- 0.2 min at 8.7 min, after git: 994 tokens written, prompt 65456
- 0.2 min at 0.7 min, after check_goals: 1055 tokens written, prompt 34866
- 0.2 min at 8.6 min, after npm test: 371 tokens written, prompt 64978
- 0.2 min at 9.1 min, after git: 351 tokens written, prompt 66817

## Timeline (tool runs over 10 s)

- 0.4 min: check_goals, 19 s ()
- 0.9 min: check_goals, 16 s ()
- 1.8 min: try_value, 37 s ()
- 2.5 min: try_value, 38 s ()
- 3.3 min: try_value, 38 s ()
- 4.1 min: check_goals, 19 s ()
- 4.8 min: try_value, 37 s ()
- 5.6 min: check_goals, 18 s ()
- 6.2 min: try_value, 37 s ()
- 7.0 min: check_goals, 19 s ()
- 8.1 min: check_goals, 32 s ()
