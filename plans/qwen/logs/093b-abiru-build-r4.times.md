Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 093b-abiru-build.md

Wall time 9.1 min: the model's own turns 1.3 min (14%), tools 7.8 min (86%).
59 model turns, 41797 tokens written (538/s over its turns, prompt reading included); thinking 0 characters vs 16676 of text and code; largest prompt 114459 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 59 | 1.3 min | 14% |
| try_value | 12 | 7.1 min | 78% |
| check_goals | 2 | 0.6 min | 6% |
| npm test | 1 | 0.0 min | 1% |
| measure | 2 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| own node scripts (measuring) | 17 | 0.0 min | 0% |
| other shell | 9 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| read a file | 14 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.6 min, after read a file: 4113 tokens written, prompt 46682
- 0.1 min at 0.8 min, after read a file: 3424 tokens written, prompt 54868
- 0.1 min at 1.1 min, after own node scripts (measuring): 3096 tokens written, prompt 69732
- 0.1 min at 0.9 min, after own node scripts (measuring): 2165 tokens written, prompt 61857
- 0.1 min at 1.0 min, after own node scripts (measuring): 2182 tokens written, prompt 67193
- 0.1 min at 0.5 min, after own node scripts (measuring): 2286 tokens written, prompt 40129
- 0.1 min at 1.0 min, after own node scripts (measuring): 2530 tokens written, prompt 64446
- 0.0 min at 3.7 min, after try_value: 1068 tokens written, prompt 82542

## Timeline (tool runs over 10 s)

- 0.1 min: check_goals, 20 s ()
- 1.2 min: try_value, 39 s ()
- 1.9 min: try_value, 36 s ()
- 2.5 min: try_value, 35 s ()
- 3.1 min: try_value, 35 s ()
- 3.7 min: try_value, 35 s ()
- 4.3 min: try_value, 36 s ()
- 5.0 min: try_value, 36 s ()
- 5.6 min: try_value, 35 s ()
- 6.3 min: try_value, 35 s ()
- 6.9 min: try_value, 35 s ()
- 7.5 min: try_value, 34 s ()
- 8.1 min: try_value, 35 s ()
- 8.8 min: check_goals, 15 s ()
