Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 041-souji-sweep-real.md

Wall time 14.7 min: the model's own turns 6.8 min (46%), tools 7.9 min (54%).
64 model turns, 67180 tokens written (165/s over its turns, prompt reading included); thinking 149823 characters vs 10492 of text and code; largest prompt 163319 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 64 | 6.8 min | 46% |
| try_value | 12 | 6.6 min | 45% |
| check_goals | 2 | 0.5 min | 4% |
| own node scripts (measuring) | 17 | 0.4 min | 3% |
| orbit render | 1 | 0.1 min | 1% |
| measure | 2 | 0.1 min | 1% |
| npm test | 1 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |
| other shell | 9 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| inspect (whole run) | 2 | 0.0 min | 0% |
| read a file | 15 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.9 min at 2.6 min, after other shell: 9297 tokens written, prompt 92896
- 0.6 min at 8.8 min, after try_value: 5659 tokens written, prompt 126232
- 0.5 min at 0.4 min, after measure: 5943 tokens written, prompt 39019
- 0.5 min at 7.1 min, after try_value: 4396 tokens written, prompt 118628
- 0.4 min at 11.9 min, after inspect (whole run): 3985 tokens written, prompt 146005
- 0.4 min at 10.6 min, after try_value: 3409 tokens written, prompt 134900
- 0.3 min at 4.8 min, after try_value: 2929 tokens written, prompt 106946
- 0.3 min at 13.6 min, after try_value: 2809 tokens written, prompt 153428

## Timeline (tool runs over 10 s)

- 1.2 min: check_goals, 16 s ()
- 3.5 min: try_value, 32 s ()
- 4.3 min: try_value, 33 s ()
- 5.1 min: try_value, 34 s ()
- 5.8 min: try_value, 33 s ()
- 6.6 min: try_value, 33 s ()
- 7.6 min: try_value, 33 s ()
- 8.3 min: try_value, 33 s ()
- 9.4 min: try_value, 33 s ()
- 10.1 min: try_value, 33 s ()
- 11.0 min: try_value, 33 s ()
- 12.3 min: try_value, 33 s ()
- 13.1 min: try_value, 33 s ()
- 14.2 min: check_goals, 16 s ()
