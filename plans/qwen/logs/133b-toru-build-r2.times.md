Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 133b-toru-build.md

Wall time 3.3 min: the model's own turns 1.5 min (44%), tools 1.9 min (56%).
37 model turns, 33362 tokens written (379/s over its turns, prompt reading included); thinking 102751 characters vs 6671 of text and code; largest prompt 80954 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 37 | 1.5 min | 44% |
| inspect (whole run) | 3 | 0.6 min | 18% |
| try_value | 1 | 0.3 min | 9% |
| check_goals | 2 | 0.3 min | 9% |
| own node scripts (measuring) | 4 | 0.2 min | 7% |
| orbit render | 1 | 0.2 min | 5% |
| node --check | 1 | 0.2 min | 5% |
| npm test | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| other shell | 10 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| read a picture | 3 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.6 min, after check_goals: 4805 tokens written, prompt 48382
- 0.1 min at 0.8 min, after measure: 3801 tokens written, prompt 53342
- 0.1 min at 1.4 min, after other shell: 3358 tokens written, prompt 66305
- 0.1 min at 0.9 min, after own node scripts (measuring): 2732 tokens written, prompt 58280
- 0.1 min at 1.3 min, after read a picture: 2780 tokens written, prompt 62692
- 0.1 min at 1.2 min, after own node scripts (measuring): 1215 tokens written, prompt 61346
- 0.1 min at 0.3 min, after read a file: 1855 tokens written, prompt 45441
- 0.1 min at 0.2 min, after read a file: 1817 tokens written, prompt 39888

## Timeline (tool runs over 10 s)

- 1.1 min: own node scripts (measuring), 10 s (cd G:/AI/JP-app && timeout 300 node scripts/probe.mjs w1298790 --goals plans/qwen/qplans/1)
- 1.5 min: try_value, 18 s ()
- 2.4 min: inspect (whole run), 19 s (cd G:/AI/JP-app && node scripts/inspect.mjs w1298790 --times 1.9,3.0,5.0,7.3 --goals plans)
- 2.8 min: inspect (whole run), 18 s (cd G:/AI/JP-app && node scripts/inspect.mjs w1298790 --times 1.9,3.0,5.0,7.3 --goals plans)
