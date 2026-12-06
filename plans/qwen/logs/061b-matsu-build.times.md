Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 061b-matsu-build.md

Wall time 3.3 min: the model's own turns 2.3 min (72%), tools 0.9 min (28%).
66 model turns, 59701 tokens written (427/s over its turns, prompt reading included); thinking 136631 characters vs 21589 of text and code; largest prompt 143582 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 66 | 2.3 min | 72% |
| kit_try | 7 | 0.2 min | 7% |
| inspect (whole run) | 2 | 0.2 min | 5% |
| measure | 6 | 0.1 min | 5% |
| check_goals | 2 | 0.1 min | 4% |
| orbit render | 1 | 0.1 min | 2% |
| npm test | 1 | 0.1 min | 2% |
| own node scripts (measuring) | 5 | 0.0 min | 1% |
| other shell | 24 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| read a file | 14 | 0.0 min | 0% |
| read a picture | 4 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.4 min, after check_goals: 7268 tokens written, prompt 48456
- 0.1 min at 0.1 min, after other shell: 4137 tokens written, prompt 36156
- 0.1 min at 2.1 min, after other shell: 4672 tokens written, prompt 105622
- 0.1 min at 3.1 min, after other shell: 4718 tokens written, prompt 138294
- 0.1 min at 1.3 min, after kit_try: 2649 tokens written, prompt 75828
- 0.1 min at 0.8 min, after kit_try: 2361 tokens written, prompt 61265
- 0.1 min at 2.9 min, after read a picture: 246 tokens written, prompt 133160
- 0.1 min at 1.2 min, after kit_try: 2248 tokens written, prompt 72865

## Timeline (tool runs over 10 s)

