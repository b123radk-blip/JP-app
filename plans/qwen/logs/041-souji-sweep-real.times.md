Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 041-souji-sweep-real.md

Wall time 29.9 min: the model's own turns 27.2 min (91%), tools 1.9 min (6%).
148 model turns, 280947 tokens written (172/s over its turns, prompt reading included); thinking 700690 characters vs 41282 of text and code; largest prompt 180110 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 148 | 27.2 min | 91% |
| check_goals | 5 | 1.1 min | 4% |
| own node scripts (measuring) | 46 | 0.3 min | 1% |
| try_value | 1 | 0.2 min | 1% |
| seat | 4 | 0.1 min | 0% |
| measure | 3 | 0.1 min | 0% |
| other shell | 45 | 0.0 min | 0% |
| read a file | 29 | 0.0 min | 0% |
| node --check | 5 | 0.0 min | 0% |
| git | 2 | 0.0 min | 0% |
| inspect (whole run) | 2 | 0.0 min | 0% |
| edit / write code | 18 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.7 min at 18.3 min, after measure: 16607 tokens written, prompt 121124
- 1.6 min at 9.2 min, after check_goals: 14564 tokens written, prompt 164952
- 1.6 min at 2.6 min, after other shell: 16500 tokens written, prompt 89762
- 1.6 min at 4.2 min, after other shell: 16497 tokens written, prompt 109079
- 1.6 min at 16.7 min, after read a file: 16514 tokens written, prompt 103738
- 1.5 min at 15.1 min, after other shell: 16638 tokens written, prompt 82528
- 1.2 min at 22.9 min, after measure: 11316 tokens written, prompt 171050
- 1.2 min at 1.4 min, after own node scripts (measuring): 12138 tokens written, prompt 75040

## Timeline (tool runs over 10 s)

- 6.1 min: check_goals, 11 s ()
- 9.0 min: check_goals, 12 s ()
- 13.7 min: check_goals, 12 s ()
- 21.6 min: check_goals, 16 s ()
- 24.1 min: try_value, 13 s ()
- 28.4 min: check_goals, 16 s ()
