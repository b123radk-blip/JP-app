Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high)

# Where the time went: 198b-soap-build.md

Wall time 11.1 min: the model's own turns 7.4 min (67%), tools 3.5 min (32%).
109 model turns, 263947 tokens written (596/s over its turns, prompt reading included); thinking 681618 characters vs 27220 of text and code; largest prompt 174492 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 109 | 7.4 min | 67% |
| check_goals | 7 | 1.9 min | 17% |
| inspect (whole run) | 1 | 0.6 min | 5% |
| try_value | 6 | 0.3 min | 3% |
| npm test | 2 | 0.2 min | 2% |
| measure | 9 | 0.2 min | 2% |
| plan_check | 1 | 0.1 min | 1% |
| kit_try | 2 | 0.1 min | 1% |
| other shell | 33 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |
| read a file | 28 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| cost check | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 6 | 0.0 min | 0% |
| node --check | 5 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| edit / write code | 14 | 0.0 min | 0% |
| orbit render | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.6 min at 7.1 min, after check_goals: 22767 tokens written, prompt 100842
- 0.5 min at 4.6 min, after read a file: 20663 tokens written, prompt 64439
- 0.5 min at 0.9 min, after check_goals: 16268 tokens written, prompt 81294
- 0.4 min at 8.2 min, after read a file: 16789 tokens written, prompt 145727
- 0.3 min at 4.3 min, after read a file: 12377 tokens written, prompt 46845
- 0.3 min at 0.5 min, after other shell: 10723 tokens written, prompt 65250
- 0.3 min at 2.1 min, after try_value: 10676 tokens written, prompt 125349
- 0.3 min at 0.2 min, after other shell: 9766 tokens written, prompt 53045

## Timeline (tool runs over 10 s)

- 5.4 min: check_goals, 97 s ()
- 9.7 min: npm test, 10 s (cd /g/AI/JP-app && npm test 2>&1 / tail -6)
- 10.2 min: inspect (whole run), 34 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1382590 --times 0.5,1.5,3.0,4.4,5.0,5.8,6.5 -)
