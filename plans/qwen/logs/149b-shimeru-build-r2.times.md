Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 149b-shimeru-build.md

Wall time 2.5 min: the model's own turns 0.9 min (37%), tools 1.6 min (63%).
24 model turns, 23002 tokens written (424/s over its turns, prompt reading included); thinking 53613 characters vs 7500 of text and code; largest prompt 67081 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 24 | 0.9 min | 37% |
| inspect (whole run) | 2 | 0.6 min | 23% |
| try_value | 2 | 0.5 min | 20% |
| check_goals | 1 | 0.1 min | 6% |
| orbit render | 1 | 0.1 min | 5% |
| npm test | 1 | 0.1 min | 3% |
| own node scripts (measuring) | 2 | 0.1 min | 3% |
| inspect --look (close-up) | 2 | 0.0 min | 2% |
| measure | 1 | 0.0 min | 1% |
| other shell | 3 | 0.0 min | 0% |
| read a picture | 3 | 0.0 min | 0% |
| read a file | 7 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 1.1 min, after read a picture: 4624 tokens written, prompt 54466
- 0.1 min at 0.4 min, after inspect (whole run): 3779 tokens written, prompt 41865
- 0.1 min at 0.2 min, after measure: 3020 tokens written, prompt 35122
- 0.1 min at 0.9 min, after read a picture: 2447 tokens written, prompt 50117
- 0.1 min at 0.8 min, after try_value: 2404 tokens written, prompt 46973
- 0.1 min at 0.1 min, after read a file: 1766 tokens written, prompt 32076
- 0.0 min at 2.4 min, after other shell: 1406 tokens written, prompt 65081
- 0.0 min at 0.0 min, after read a file: 843 tokens written, prompt 29163

## Timeline (tool runs over 10 s)

- 0.6 min: try_value, 15 s ()
- 1.3 min: try_value, 15 s ()
- 1.6 min: inspect (whole run), 34 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru)
