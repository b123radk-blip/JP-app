Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high)

# Where the time went: 199b-light-weight-build.md

Wall time 1.6 min: the model's own turns 0.8 min (53%), tools 0.8 min (47%).
31 model turns, 26762 tokens written (527/s over its turns, prompt reading included); thinking 61921 characters vs 5055 of text and code; largest prompt 68232 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 31 | 0.8 min | 53% |
| own node scripts (measuring) | 5 | 0.3 min | 19% |
| npm test | 5 | 0.2 min | 10% |
| inspect (whole run) | 1 | 0.2 min | 10% |
| orbit render | 1 | 0.1 min | 5% |
| check_goals | 1 | 0.0 min | 3% |
| other shell | 9 | 0.0 min | 1% |
| read a picture | 4 | 0.0 min | 0% |
| read a file | 7 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.2 min, after own node scripts (measuring): 11601 tokens written, prompt 39314
- 0.1 min at 0.1 min, after read a file: 2816 tokens written, prompt 31564
- 0.1 min at 0.5 min, after other shell: 2008 tokens written, prompt 51298
- 0.1 min at 0.6 min, after other shell: 2016 tokens written, prompt 53717
- 0.0 min at 0.0 min, after read a file: 1410 tokens written, prompt 27691
- 0.0 min at 1.5 min, after other shell: 1910 tokens written, prompt 66005
- 0.0 min at 0.2 min, after read a picture: 1270 tokens written, prompt 36190
- 0.0 min at 1.0 min, after own node scripts (measuring): 352 tokens written, prompt 57175

## Timeline (tool runs over 10 s)

- 0.7 min: own node scripts (measuring), 17 s (cd G:/AI/JP-app && node scripts/probe.mjs w1252560 --goals plans/qwen/goals/199b-light-wei)
