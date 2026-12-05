Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 048-megane-qplan.md

Wall time 14.5 min: the model's own turns 4.7 min (32%), tools 9.8 min (68%).
31 model turns, 50074 tokens written (177/s over its turns, prompt reading included); thinking 129431 characters vs 914 of text and code; largest prompt 113356 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 31 | 4.7 min | 32% |
| try_value | 11 | 9.0 min | 62% |
| check_goals | 1 | 0.4 min | 3% |
| orbit render | 1 | 0.2 min | 2% |
| npm test | 1 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 9 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| other shell | 7 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.8 min at 3.1 min, after own node scripts (measuring): 8706 tokens written, prompt 64993
- 0.7 min at 0.4 min, after seat: 8583 tokens written, prompt 43499
- 0.4 min at 4.7 min, after try_value: 4407 tokens written, prompt 74866
- 0.4 min at 5.9 min, after try_value: 4458 tokens written, prompt 80613
- 0.4 min at 9.4 min, after try_value: 3681 tokens written, prompt 94327
- 0.3 min at 8.2 min, after try_value: 3094 tokens written, prompt 90131
- 0.2 min at 7.1 min, after try_value: 2646 tokens written, prompt 86163
- 0.2 min at 0.1 min, after own node scripts (measuring): 2621 tokens written, prompt 38024

## Timeline (tool runs over 10 s)

- 1.1 min: try_value, 48 s ()
- 2.2 min: try_value, 48 s ()
- 3.9 min: try_value, 49 s ()
- 5.1 min: try_value, 49 s ()
- 6.3 min: try_value, 50 s ()
- 7.4 min: try_value, 51 s ()
- 8.5 min: try_value, 49 s ()
- 9.8 min: try_value, 49 s ()
- 10.7 min: try_value, 47 s ()
- 11.6 min: try_value, 51 s ()
- 12.6 min: try_value, 49 s ()
- 13.7 min: check_goals, 26 s ()
- 14.3 min: orbit render, 13 s (cd /g/AI/JP-app && node scripts/orbit.mjs w1577670 --times 0.5,2.6,3.4,5 --out plans/qwen/)
