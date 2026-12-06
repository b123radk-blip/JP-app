Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 077b-saku-build.md

Wall time 1.9 min: the model's own turns 1.1 min (57%), tools 0.8 min (43%).
59 model turns, 28156 tokens written (425/s over its turns, prompt reading included); thinking 49616 characters vs 20119 of text and code; largest prompt 89354 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 59 | 1.1 min | 57% |
| inspect (whole run) | 2 | 0.2 min | 13% |
| check_goals | 2 | 0.1 min | 5% |
| try_value | 1 | 0.1 min | 5% |
| npm test | 3 | 0.1 min | 5% |
| orbit render | 1 | 0.1 min | 4% |
| cost check | 6 | 0.1 min | 4% |
| motion | 2 | 0.1 min | 4% |
| other shell | 22 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| read a picture | 3 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.7 min, after other shell: 4245 tokens written, prompt 61570
- 0.1 min at 1.8 min, after other shell: 3550 tokens written, prompt 85532
- 0.1 min at 0.1 min, after read a file: 2014 tokens written, prompt 39655
- 0.1 min at 0.4 min, after other shell: 1381 tokens written, prompt 51850
- 0.0 min at 0.4 min, after cost check: 1086 tokens written, prompt 50330
- 0.0 min at 0.5 min, after own node scripts (measuring): 1754 tokens written, prompt 53648
- 0.0 min at 0.5 min, after other shell: 1987 tokens written, prompt 56549
- 0.0 min at 0.6 min, after check_goals: 862 tokens written, prompt 59857

## Timeline (tool runs over 10 s)

