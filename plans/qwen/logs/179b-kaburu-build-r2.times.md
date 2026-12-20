Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 179b-kaburu-build.md

Wall time 14.9 min: the model's own turns 7.9 min (53%), tools 6.9 min (47%).
45 model turns, 21472 tokens written (45/s over its turns, prompt reading included); thinking 47502 characters vs 5217 of text and code; largest prompt 95940 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 45 | 7.9 min | 53% |
| try_value | 11 | 5.8 min | 39% |
| check_goals | 2 | 0.5 min | 3% |
| inspect (whole run) | 3 | 0.5 min | 3% |
| measure | 5 | 0.2 min | 1% |
| kit_try | 1 | 0.0 min | 0% |
| other shell | 6 | 0.0 min | 0% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| read a file | 19 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |
| git | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 6.8 min, after inspect (whole run): 2296 tokens written, prompt 71815
- 0.3 min at 1.7 min, after measure: 1898 tokens written, prompt 54384
- 0.3 min at 7.4 min, after other shell: 1073 tokens written, prompt 77245
- 0.3 min at 2.0 min, after other shell: 1619 tokens written, prompt 58428
- 0.3 min at 4.8 min, after try_value: 1105 tokens written, prompt 65769
- 0.3 min at 11.4 min, after try_value: 767 tokens written, prompt 86924
- 0.3 min at 14.6 min, after try_value: 575 tokens written, prompt 95940
- 0.3 min at 9.2 min, after try_value: 813 tokens written, prompt 81653

## Timeline (tool runs over 10 s)

- 2.3 min: try_value, 33 s ()
- 3.1 min: check_goals, 14 s ()
- 3.7 min: try_value, 30 s ()
- 4.3 min: try_value, 30 s ()
- 5.1 min: try_value, 32 s ()
- 5.8 min: try_value, 30 s ()
- 8.6 min: try_value, 34 s ()
- 9.4 min: try_value, 29 s ()
- 10.1 min: try_value, 29 s ()
- 10.9 min: try_value, 32 s ()
- 11.7 min: try_value, 32 s ()
- 13.1 min: check_goals, 17 s ()
- 13.6 min: inspect (whole run), 10 s (node scripts/inspect.mjs w1484330 --quick --loop 7 --times 4,4.5,5 --goals plans/qwen/qpla)
- 14.0 min: try_value, 35 s ()
