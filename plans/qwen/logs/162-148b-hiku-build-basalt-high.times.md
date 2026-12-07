Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 162-148b-hiku-build-basalt-high.md

Wall time 6.4 min: the model's own turns 2.7 min (42%), tools 3.7 min (58%).
71 model turns, 72133 tokens written (448/s over its turns, prompt reading included); thinking 165175 characters vs 26010 of text and code; largest prompt 176762 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 71 | 2.7 min | 42% |
| check_goals | 4 | 1.9 min | 30% |
| try_value | 3 | 0.8 min | 13% |
| inspect (whole run) | 1 | 0.4 min | 7% |
| orbit render | 1 | 0.1 min | 2% |
| measure | 4 | 0.1 min | 2% |
| seat | 2 | 0.1 min | 1% |
| npm test | 1 | 0.0 min | 1% |
| own node scripts (measuring) | 8 | 0.0 min | 0% |
| cost check | 3 | 0.0 min | 0% |
| other shell | 21 | 0.0 min | 0% |
| motion | 2 | 0.0 min | 0% |
| node --check | 4 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| read a file | 17 | 0.0 min | 0% |
| edit / write code | 8 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 2.3 min, after check_goals: 10231 tokens written, prompt 82645
- 0.2 min at 0.3 min, after other shell: 4500 tokens written, prompt 68201
- 0.2 min at 4.3 min, after own node scripts (measuring): 5294 tokens written, prompt 130584
- 0.2 min at 0.5 min, after other shell: 6028 tokens written, prompt 74230
- 0.1 min at 3.1 min, after measure: 4016 tokens written, prompt 98288
- 0.1 min at 6.0 min, after other shell: 4431 tokens written, prompt 169149
- 0.1 min at 5.8 min, after read a picture: 2950 tokens written, prompt 160597
- 0.1 min at 3.4 min, after other shell: 3589 tokens written, prompt 107456

## Timeline (tool runs over 10 s)

- 0.7 min: check_goals, 91 s ()
- 2.8 min: try_value, 17 s ()
- 3.5 min: try_value, 17 s ()
- 4.5 min: try_value, 17 s ()
- 5.2 min: inspect (whole run), 27 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1419370 --goals plans/qwen/qplans/148-hiku/go)
