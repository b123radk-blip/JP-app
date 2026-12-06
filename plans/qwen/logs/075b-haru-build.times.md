Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 075b-haru-build.md

Wall time 3.3 min: the model's own turns 1.7 min (52%), tools 1.6 min (48%).
65 model turns, 40412 tokens written (396/s over its turns, prompt reading included); thinking 89425 characters vs 17055 of text and code; largest prompt 112853 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 65 | 1.7 min | 52% |
| try_value | 4 | 0.7 min | 22% |
| check_goals | 2 | 0.2 min | 6% |
| kit_try | 6 | 0.2 min | 5% |
| inspect (whole run) | 1 | 0.1 min | 4% |
| orbit render | 1 | 0.1 min | 3% |
| npm test | 2 | 0.1 min | 3% |
| measure | 3 | 0.1 min | 2% |
| other shell | 21 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| cost check | 4 | 0.0 min | 1% |
| read a picture | 5 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.9 min, after read a file: 3950 tokens written, prompt 51297
- 0.1 min at 1.1 min, after kit_try: 3024 tokens written, prompt 69949
- 0.1 min at 1.2 min, after other shell: 2169 tokens written, prompt 77167
- 0.1 min at 3.2 min, after other shell: 2277 tokens written, prompt 109796
- 0.1 min at 0.7 min, after kit_try: 2065 tokens written, prompt 45727
- 0.1 min at 0.6 min, after measure: 1974 tokens written, prompt 43394
- 0.1 min at 0.8 min, after kit_try: 1690 tokens written, prompt 48151
- 0.1 min at 3.0 min, after read a picture: 120 tokens written, prompt 105292

## Timeline (tool runs over 10 s)

- 1.4 min: try_value, 11 s ()
- 1.6 min: try_value, 11 s ()
- 1.8 min: try_value, 11 s ()
- 2.0 min: try_value, 11 s ()
