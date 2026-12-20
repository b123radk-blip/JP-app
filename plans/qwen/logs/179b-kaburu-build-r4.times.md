Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 179b-kaburu-build.md

Wall time 14.9 min: the model's own turns 8.6 min (58%), tools 6.2 min (42%).
42 model turns, 28595 tokens written (55/s over its turns, prompt reading included); thinking 65399 characters vs 3506 of text and code; largest prompt 103487 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 42 | 8.6 min | 58% |
| try_value | 10 | 5.3 min | 35% |
| check_goals | 2 | 0.5 min | 4% |
| inspect (whole run) | 1 | 0.3 min | 2% |
| measure | 3 | 0.1 min | 1% |
| kit_try | 1 | 0.0 min | 0% |
| other shell | 10 | 0.0 min | 0% |
| read a file | 20 | 0.0 min | 0% |
| own node scripts (measuring) | 3 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |
| git | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.8 min at 6.6 min, after other shell: 5296 tokens written, prompt 74741
- 0.6 min at 12.2 min, after read a picture: 2174 tokens written, prompt 97204
- 0.5 min at 9.0 min, after kit_try: 3111 tokens written, prompt 83819
- 0.5 min at 13.3 min, after try_value: 1847 tokens written, prompt 100287
- 0.4 min at 11.4 min, after other shell: 1168 tokens written, prompt 92761
- 0.3 min at 10.0 min, after try_value: 1071 tokens written, prompt 87816
- 0.3 min at 14.3 min, after try_value: 476 tokens written, prompt 102970
- 0.3 min at 10.9 min, after try_value: 699 tokens written, prompt 89773

## Timeline (tool runs over 10 s)

- 1.4 min: check_goals, 17 s ()
- 2.7 min: try_value, 32 s ()
- 3.5 min: check_goals, 15 s ()
- 4.4 min: try_value, 32 s ()
- 5.1 min: try_value, 31 s ()
- 5.8 min: try_value, 31 s ()
- 7.4 min: try_value, 31 s ()
- 8.2 min: try_value, 32 s ()
- 9.5 min: try_value, 32 s ()
- 10.3 min: try_value, 32 s ()
- 11.7 min: inspect (whole run), 16 s (node scripts/inspect.mjs w1484330 --goals plans/qwen/qplans/179-kaburu/goals.json --loop 7)
- 12.8 min: try_value, 31 s ()
- 13.8 min: try_value, 31 s ()
