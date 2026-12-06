Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 065b-haru-build.md

Wall time 3.2 min: the model's own turns 2.1 min (65%), tools 1.1 min (35%).
49 model turns, 57277 tokens written (454/s over its turns, prompt reading included); thinking 138130 characters vs 20357 of text and code; largest prompt 125112 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 49 | 2.1 min | 65% |
| check_goals | 3 | 0.3 min | 9% |
| try_value | 1 | 0.2 min | 6% |
| inspect (whole run) | 2 | 0.2 min | 6% |
| npm test | 3 | 0.2 min | 5% |
| orbit render | 1 | 0.1 min | 3% |
| measure | 2 | 0.1 min | 2% |
| motion | 1 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| other shell | 10 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| own node scripts (measuring) | 1 | 0.0 min | 0% |
| read a file | 18 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 0.8 min, after check_goals: 10752 tokens written, prompt 66685
- 0.3 min at 1.4 min, after measure: 8282 tokens written, prompt 81355
- 0.3 min at 1.8 min, after other shell: 7494 tokens written, prompt 92314
- 0.2 min at 0.3 min, after read a file: 4518 tokens written, prompt 52523
- 0.1 min at 0.5 min, after read a file: 5709 tokens written, prompt 58781
- 0.1 min at 3.1 min, after other shell: 4271 tokens written, prompt 120047
- 0.1 min at 0.1 min, after read a file: 2938 tokens written, prompt 40363
- 0.1 min at 0.2 min, after read a file: 1966 tokens written, prompt 44891

## Timeline (tool runs over 10 s)

- 2.0 min: try_value, 12 s ()
