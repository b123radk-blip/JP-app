Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 148b-hiku-build.md

Wall time 12.2 min: the model's own turns 10.5 min (86%), tools 1.5 min (13%).
81 model turns, 325167 tokens written (517/s over its turns, prompt reading included); thinking 851754 characters vs 25246 of text and code; largest prompt 179913 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 81 | 10.5 min | 86% |
| check_goals | 4 | 0.6 min | 5% |
| inspect (whole run) | 2 | 0.5 min | 4% |
| measure | 6 | 0.1 min | 1% |
| own node scripts (measuring) | 11 | 0.1 min | 1% |
| other shell | 37 | 0.1 min | 1% |
| kit_try | 3 | 0.1 min | 1% |
| npm test | 1 | 0.1 min | 0% |
| read a file | 16 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| read a picture | 3 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.8 min at 3.5 min, after other shell: 25276 tokens written, prompt 154598
- 0.8 min at 7.9 min, after read a picture: 24961 tokens written, prompt 125011
- 0.5 min at 6.0 min, after measure: 19364 tokens written, prompt 69955
- 0.5 min at 9.5 min, after check_goals: 17557 tokens written, prompt 169664
- 0.5 min at 8.8 min, after check_goals: 16019 tokens written, prompt 151494
- 0.4 min at 1.8 min, after own node scripts (measuring): 13719 tokens written, prompt 95008
- 0.4 min at 10.1 min, after read a file: 13386 tokens written, prompt 36238
- 0.4 min at 4.9 min, after check_goals: 11414 tokens written, prompt 28019

## Timeline (tool runs over 10 s)

- 6.5 min: inspect (whole run), 28 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1419370 --goals plans/qwen/goals/148b-hiku-bu)
