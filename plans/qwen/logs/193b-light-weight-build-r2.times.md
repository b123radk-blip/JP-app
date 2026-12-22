Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 193b-light-weight-build.md

Wall time 2.0 min: the model's own turns 1.0 min (53%), tools 0.9 min (47%).
63 model turns, 12438 tokens written (201/s over its turns, prompt reading included); thinking 21519 characters vs 7998 of text and code; largest prompt 79086 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 63 | 1.0 min | 53% |
| inspect (whole run) | 1 | 0.3 min | 13% |
| try_value | 2 | 0.2 min | 12% |
| check_goals | 2 | 0.2 min | 10% |
| orbit render | 1 | 0.1 min | 4% |
| run | 9 | 0.1 min | 3% |
| npm test | 1 | 0.0 min | 2% |
| motion | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| other shell | 12 | 0.0 min | 0% |
| own node scripts (measuring) | 3 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| git | 3 | 0.0 min | 0% |
| read a file | 20 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 1.8 min, after read a file: 1321 tokens written, prompt 77273
- 0.1 min at 0.8 min, after own node scripts (measuring): 889 tokens written, prompt 61158
- 0.1 min at 0.6 min, after read a file: 584 tokens written, prompt 49584
- 0.1 min at 0.5 min, after try_value: 541 tokens written, prompt 39985
- 0.1 min at 0.3 min, after check_goals: 580 tokens written, prompt 36962
- 0.0 min at 0.7 min, after read a file: 525 tokens written, prompt 52857
- 0.0 min at 0.5 min, after read a file: 525 tokens written, prompt 47225
- 0.0 min at 0.8 min, after other shell: 395 tokens written, prompt 56140

## Timeline (tool runs over 10 s)

- 1.3 min: inspect (whole run), 15 s (node scripts/inspect.mjs w1252560 --times 0,1.5,3,5.5 --loop 8 --goals plans/qwen/goals/19)
