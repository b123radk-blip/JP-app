Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 030-kasa-umbrella-qwen4-high.md

Wall time 1.7 min: the model's own turns 0.7 min (41%), tools 1.0 min (59%).
22 model turns, 7983 tokens written (192/s over its turns, prompt reading included); thinking 11550 characters vs 2516 of text and code; largest prompt 40340 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 22 | 0.7 min | 41% |
| try_value | 2 | 0.3 min | 21% |
| inspect (whole run) | 2 | 0.3 min | 16% |
| check_goals | 2 | 0.1 min | 8% |
| orbit render | 1 | 0.1 min | 7% |
| measure | 2 | 0.0 min | 3% |
| npm test | 1 | 0.0 min | 3% |
| cost check | 2 | 0.0 min | 1% |
| git | 1 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| other shell | 1 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 1.5 min, after git: 1744 tokens written, prompt 38519
- 0.1 min at 0.4 min, after measure: 1113 tokens written, prompt 27357
- 0.1 min at 0.2 min, after measure: 680 tokens written, prompt 23943
- 0.1 min at 1.4 min, after read a picture: 531 tokens written, prompt 36931
- 0.0 min at 0.7 min, after try_value: 595 tokens written, prompt 29149
- 0.0 min at 0.1 min, after read a file: 504 tokens written, prompt 22599
- 0.0 min at 0.3 min, after check_goals: 422 tokens written, prompt 25219
- 0.0 min at 1.7 min, after inspect (whole run): 466 tokens written, prompt 40340

## Timeline (tool runs over 10 s)

- 0.5 min: try_value, 10 s ()
- 0.7 min: try_value, 11 s ()
- 1.2 min: inspect (whole run), 16 s (node scripts/inspect.mjs w1301940 --goals plans/qwen/goals/030-kasa-umbrella-qwen4-high.js)
