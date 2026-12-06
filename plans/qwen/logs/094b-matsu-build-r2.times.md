Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 094b-matsu-build.md

Wall time 2.0 min: the model's own turns 1.1 min (55%), tools 0.9 min (45%).
36 model turns, 27621 tokens written (428/s over its turns, prompt reading included); thinking 74236 characters vs 4336 of text and code; largest prompt 71600 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 36 | 1.1 min | 55% |
| inspect (whole run) | 4 | 0.4 min | 18% |
| try_value | 1 | 0.2 min | 8% |
| npm test | 2 | 0.1 min | 6% |
| check_goals | 1 | 0.1 min | 4% |
| orbit render | 1 | 0.1 min | 3% |
| seat | 2 | 0.0 min | 2% |
| own node scripts (measuring) | 9 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| other shell | 4 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| edit / write code | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.6 min, after seat: 8063 tokens written, prompt 49876
- 0.1 min at 1.0 min, after check_goals: 2649 tokens written, prompt 58988
- 0.1 min at 1.7 min, after inspect (whole run): 2487 tokens written, prompt 66082
- 0.1 min at 0.5 min, after own node scripts (measuring): 1870 tokens written, prompt 46234
- 0.1 min at 1.9 min, after other shell: 1907 tokens written, prompt 69500
- 0.1 min at 0.4 min, after read a file: 1400 tokens written, prompt 40387
- 0.0 min at 0.2 min, after try_value: 1205 tokens written, prompt 32949
- 0.0 min at 1.1 min, after node --check: 796 tokens written, prompt 61652

## Timeline (tool runs over 10 s)

