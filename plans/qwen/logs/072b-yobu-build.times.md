Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 072b-yobu-build.md

Wall time 4.0 min: the model's own turns 1.4 min (36%), tools 2.6 min (64%).
47 model turns, 39045 tokens written (451/s over its turns, prompt reading included); thinking 74703 characters vs 18949 of text and code; largest prompt 110408 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 47 | 1.4 min | 36% |
| try_value | 3 | 1.9 min | 47% |
| inspect (whole run) | 1 | 0.2 min | 4% |
| orbit render | 1 | 0.1 min | 3% |
| seat | 1 | 0.1 min | 2% |
| inspect --look (close-up) | 2 | 0.1 min | 2% |
| check_goals | 1 | 0.1 min | 2% |
| measure | 3 | 0.1 min | 2% |
| npm test | 1 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| cost check | 2 | 0.0 min | 1% |
| other shell | 15 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| own node scripts (measuring) | 3 | 0.0 min | 0% |
| read a file | 12 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.3 min, after other shell: 7897 tokens written, prompt 56721
- 0.1 min at 3.9 min, after other shell: 3497 tokens written, prompt 106652
- 0.1 min at 2.7 min, after own node scripts (measuring): 3704 tokens written, prompt 81640
- 0.1 min at 2.6 min, after other shell: 2069 tokens written, prompt 77415
- 0.1 min at 0.2 min, after other shell: 2062 tokens written, prompt 53887
- 0.1 min at 0.1 min, after read a file: 1957 tokens written, prompt 51420
- 0.1 min at 0.5 min, after other shell: 1538 tokens written, prompt 66710
- 0.1 min at 0.6 min, after cost check: 2572 tokens written, prompt 70461

## Timeline (tool runs over 10 s)

- 0.8 min: try_value, 95 s ()
- 3.4 min: inspect (whole run), 11 s (cd G:/AI/JP-app; node scripts/inspect.mjs w1266440 --goals plans/qwen/qplans/072-yobu/goal)
