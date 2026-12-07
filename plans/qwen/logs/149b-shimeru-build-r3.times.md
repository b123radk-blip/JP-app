Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 149b-shimeru-build.md

Wall time 2.3 min: the model's own turns 0.7 min (32%), tools 1.6 min (68%).
26 model turns, 18294 tokens written (410/s over its turns, prompt reading included); thinking 40485 characters vs 5581 of text and code; largest prompt 61183 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 26 | 0.7 min | 32% |
| inspect (whole run) | 2 | 0.6 min | 24% |
| try_value | 2 | 0.5 min | 21% |
| orbit render | 1 | 0.1 min | 5% |
| check_goals | 1 | 0.1 min | 5% |
| npm test | 2 | 0.1 min | 5% |
| own node scripts (measuring) | 2 | 0.1 min | 5% |
| measure | 1 | 0.0 min | 1% |
| other shell | 7 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.3 min, after read a file: 2370 tokens written, prompt 42200
- 0.1 min at 0.1 min, after other shell: 2086 tokens written, prompt 36446
- 0.1 min at 0.2 min, after other shell: 1489 tokens written, prompt 40223
- 0.0 min at 0.1 min, after read a file: 1261 tokens written, prompt 33129
- 0.0 min at 0.5 min, after check_goals: 1208 tokens written, prompt 46879
- 0.0 min at 1.1 min, after try_value: 948 tokens written, prompt 52675
- 0.0 min at 1.2 min, after edit / write code: 929 tokens written, prompt 53653
- 0.0 min at 1.2 min, after node --check: 1018 tokens written, prompt 54678

## Timeline (tool runs over 10 s)

- 0.5 min: try_value, 15 s ()
- 0.9 min: try_value, 15 s ()
- 1.5 min: inspect (whole run), 33 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru)
