Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 194b-busy-build.md

Wall time 6.6 min: the model's own turns 1.1 min (17%), tools 5.4 min (83%).
46 model turns, 16002 tokens written (238/s over its turns, prompt reading included); thinking 15907 characters vs 14439 of text and code; largest prompt 89027 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 46 | 1.1 min | 17% |
| try_value | 9 | 3.9 min | 59% |
| check_goals | 2 | 0.9 min | 14% |
| inspect (whole run) | 1 | 0.4 min | 7% |
| seat | 1 | 0.1 min | 2% |
| npm test | 1 | 0.1 min | 1% |
| measure | 1 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| other shell | 8 | 0.0 min | 0% |
| git | 3 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |
| run | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 6.3 min, after git: 1696 tokens written, prompt 86763
- 0.1 min at 0.2 min, after other shell: 2823 tokens written, prompt 44943
- 0.1 min at 0.8 min, after check_goals: 1431 tokens written, prompt 51039
- 0.1 min at 1.8 min, after measure: 1306 tokens written, prompt 57384
- 0.1 min at 2.4 min, after try_value: 849 tokens written, prompt 60677
- 0.1 min at 0.1 min, after other shell: 561 tokens written, prompt 42344
- 0.0 min at 3.3 min, after try_value: 671 tokens written, prompt 65809
- 0.0 min at 6.5 min, after read a file: 486 tokens written, prompt 89027

## Timeline (tool runs over 10 s)

- 0.3 min: check_goals, 27 s ()
- 0.9 min: check_goals, 26 s ()
- 1.4 min: try_value, 25 s ()
- 1.9 min: try_value, 26 s ()
- 2.4 min: try_value, 26 s ()
- 2.9 min: try_value, 26 s ()
- 3.4 min: try_value, 25 s ()
- 3.8 min: try_value, 26 s ()
- 4.3 min: try_value, 26 s ()
- 4.7 min: try_value, 26 s ()
- 5.4 min: inspect (whole run), 27 s (node scripts/inspect.mjs w1519290 --loop 8 --times 1,4,5.5 --goals plans/qwen/qplans/194-b)
- 5.9 min: try_value, 26 s ()
