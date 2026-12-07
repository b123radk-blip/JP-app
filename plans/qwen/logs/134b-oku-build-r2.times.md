Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 134b-oku-build.md

Wall time 0.6 min: the model's own turns 0.3 min (50%), tools 0.3 min (50%).
15 model turns, 7486 tokens written (403/s over its turns, prompt reading included); thinking 13865 characters vs 2206 of text and code; largest prompt 44127 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 15 | 0.3 min | 50% |
| npm test | 4 | 0.2 min | 27% |
| other shell | 3 | 0.1 min | 22% |
| git | 1 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| read a file | 5 | 0.0 min | 0% |
| check_goals | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.1 min, after other shell: 1756 tokens written, prompt 29097
- 0.0 min at 0.6 min, after other shell: 1202 tokens written, prompt 42833
- 0.0 min at 0.0 min, after read a file: 997 tokens written, prompt 20965
- 0.0 min at 0.4 min, after read a file: 509 tokens written, prompt 41588
- 0.0 min at 0.1 min, after own node scripts (measuring): 490 tokens written, prompt 30973
- 0.0 min at 0.2 min, after node --check: 386 tokens written, prompt 33452
- 0.0 min at 0.3 min, after check_goals: 333 tokens written, prompt 35535
- 0.0 min at 0.2 min, after own node scripts (measuring): 458 tokens written, prompt 31704

## Timeline (tool runs over 10 s)

