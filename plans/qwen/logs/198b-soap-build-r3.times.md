Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high)

# Where the time went: 198b-soap-build.md

Wall time 1.3 min: the model's own turns 0.2 min (16%), tools 1.1 min (84%).
23 model turns, 6141 tokens written (511/s over its turns, prompt reading included); thinking 6181 characters vs 2467 of text and code; largest prompt 46465 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 23 | 0.2 min | 16% |
| inspect (whole run) | 3 | 0.8 min | 60% |
| orbit render | 1 | 0.2 min | 12% |
| check_goals | 1 | 0.1 min | 5% |
| npm test | 1 | 0.1 min | 4% |
| own node scripts (measuring) | 1 | 0.0 min | 2% |
| other shell | 7 | 0.0 min | 1% |
| read a picture | 2 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 7 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.0 min at 1.2 min, after read a file: 1551 tokens written, prompt 44866
- 0.0 min at 0.0 min, after read a file: 926 tokens written, prompt 32223
- 0.0 min at 1.3 min, after inspect (whole run): 664 tokens written, prompt 46465
- 0.0 min at 0.0 min, after read a file: 400 tokens written, prompt 28257
- 0.0 min at 1.2 min, after other shell: 325 tokens written, prompt 44047
- 0.0 min at 0.2 min, after own node scripts (measuring): 272 tokens written, prompt 38002
- 0.0 min at 0.0 min, after read a file: 212 tokens written, prompt 25781
- 0.0 min at 0.0 min, after other shell: 239 tokens written, prompt 28823

## Timeline (tool runs over 10 s)

- 0.4 min: inspect (whole run), 44 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1382590 --loop 8 --goals plans/qwen/goals/198)
