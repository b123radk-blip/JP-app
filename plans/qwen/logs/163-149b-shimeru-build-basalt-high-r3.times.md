Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 163-149b-shimeru-build-basalt-high.md

Wall time 3.6 min: the model's own turns 1.2 min (32%), tools 2.5 min (68%).
48 model turns, 26763 tokens written (386/s over its turns, prompt reading included); thinking 63198 characters vs 7311 of text and code; largest prompt 93469 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 48 | 1.2 min | 32% |
| inspect (whole run) | 4 | 1.1 min | 31% |
| try_value | 4 | 0.7 min | 20% |
| own node scripts (measuring) | 5 | 0.1 min | 4% |
| orbit render | 1 | 0.1 min | 4% |
| seat | 3 | 0.1 min | 3% |
| check_goals | 1 | 0.1 min | 3% |
| npm test | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| other shell | 16 | 0.0 min | 1% |
| read a picture | 4 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.1 min, after other shell: 4900 tokens written, prompt 46832
- 0.1 min at 0.4 min, after read a file: 2592 tokens written, prompt 53540
- 0.1 min at 0.5 min, after seat: 2802 tokens written, prompt 58577
- 0.1 min at 0.8 min, after try_value: 1574 tokens written, prompt 61710
- 0.1 min at 0.3 min, after other shell: 1369 tokens written, prompt 51882
- 0.1 min at 1.9 min, after own node scripts (measuring): 184 tokens written, prompt 80448
- 0.1 min at 1.7 min, after own node scripts (measuring): 1230 tokens written, prompt 78449
- 0.0 min at 1.3 min, after seat: 1099 tokens written, prompt 71189

## Timeline (tool runs over 10 s)

- 0.6 min: try_value, 11 s ()
- 0.9 min: try_value, 10 s ()
- 1.1 min: try_value, 10 s ()
- 1.4 min: try_value, 11 s ()
- 2.3 min: inspect (whole run), 32 s (cd /g/AI/JP-app && timeout 400 node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans)
- 3.0 min: inspect (whole run), 32 s (cd /g/AI/JP-app && timeout 400 node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans)
