Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 197b-busy-build.md

Wall time 2.6 min: the model's own turns 1.2 min (47%), tools 1.4 min (53%).
46 model turns, 17037 tokens written (238/s over its turns, prompt reading included); thinking 19226 characters vs 17813 of text and code; largest prompt 93273 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 46 | 1.2 min | 47% |
| inspect (whole run) | 1 | 0.8 min | 30% |
| check_goals | 5 | 0.3 min | 11% |
| own node scripts (measuring) | 1 | 0.1 min | 5% |
| npm test | 1 | 0.1 min | 3% |
| try_value | 1 | 0.1 min | 2% |
| cost check | 1 | 0.0 min | 1% |
| git | 6 | 0.0 min | 1% |
| other shell | 7 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |
| read a file | 12 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.7 min, after check_goals: 3027 tokens written, prompt 62635
- 0.2 min at 0.4 min, after other shell: 4139 tokens written, prompt 54887
- 0.1 min at 2.4 min, after git: 1209 tokens written, prompt 91239
- 0.1 min at 1.1 min, after check_goals: 959 tokens written, prompt 72865
- 0.1 min at 0.3 min, after other shell: 779 tokens written, prompt 53303
- 0.1 min at 1.2 min, after check_goals: 841 tokens written, prompt 75885
- 0.1 min at 1.0 min, after check_goals: 567 tokens written, prompt 68235
- 0.0 min at 1.0 min, after read a file: 847 tokens written, prompt 69767

## Timeline (tool runs over 10 s)

- 1.5 min: inspect (whole run), 46 s (node scripts/inspect.mjs w1519290 --goals plans/qwen/qplans/197-busy/goals.json --loop 9 -)
