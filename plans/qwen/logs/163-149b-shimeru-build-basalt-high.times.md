Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 163-149b-shimeru-build-basalt-high.md

Wall time 5.3 min: the model's own turns 3.3 min (62%), tools 2.0 min (38%).
55 model turns, 87825 tokens written (444/s over its turns, prompt reading included); thinking 225840 characters vs 17701 of text and code; largest prompt 178965 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 55 | 3.3 min | 62% |
| try_value | 3 | 0.7 min | 14% |
| inspect (whole run) | 1 | 0.6 min | 11% |
| check_goals | 2 | 0.2 min | 5% |
| orbit render | 1 | 0.2 min | 3% |
| seat | 3 | 0.1 min | 2% |
| npm test | 1 | 0.0 min | 1% |
| measure | 2 | 0.0 min | 1% |
| other shell | 18 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| read a picture | 5 | 0.0 min | 0% |
| read a file | 15 | 0.0 min | 0% |
| own node scripts (measuring) | 6 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 5 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 2.6 min, after measure: 11138 tokens written, prompt 117898
- 0.4 min at 0.9 min, after own node scripts (measuring): 9612 tokens written, prompt 80589
- 0.3 min at 0.4 min, after own node scripts (measuring): 8103 tokens written, prompt 63937
- 0.3 min at 0.1 min, after read a file: 7905 tokens written, prompt 38638
- 0.2 min at 3.2 min, after try_value: 5902 tokens written, prompt 130384
- 0.2 min at 2.1 min, after try_value: 4876 tokens written, prompt 109830
- 0.2 min at 1.3 min, after other shell: 3941 tokens written, prompt 91294
- 0.1 min at 5.1 min, after other shell: 3508 tokens written, prompt 174786

## Timeline (tool runs over 10 s)

- 1.9 min: try_value, 14 s ()
- 2.3 min: try_value, 14 s ()
- 3.0 min: try_value, 14 s ()
- 3.6 min: inspect (whole run), 35 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1436570 --goals plans/qwen/qplans/149-shimeru)
