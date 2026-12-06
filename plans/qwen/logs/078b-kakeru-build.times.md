Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 078b-kakeru-build.md

Wall time 2.3 min: the model's own turns 0.8 min (36%), tools 1.5 min (63%).
63 model turns, 22308 tokens written (440/s over its turns, prompt reading included); thinking 0 characters vs 52080 of text and code; largest prompt 95484 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 63 | 0.8 min | 36% |
| check_goals | 6 | 0.6 min | 27% |
| try_value | 1 | 0.2 min | 9% |
| inspect (whole run) | 1 | 0.2 min | 7% |
| orbit render | 1 | 0.1 min | 5% |
| measure | 3 | 0.1 min | 4% |
| seat | 1 | 0.1 min | 3% |
| cost check | 3 | 0.1 min | 3% |
| npm test | 1 | 0.0 min | 2% |
| motion | 2 | 0.0 min | 2% |
| other shell | 17 | 0.0 min | 1% |
| own node scripts (measuring) | 3 | 0.0 min | 1% |
| node --check | 3 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| read a file | 17 | 0.0 min | 0% |
| edit / write code | 11 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 2.2 min, after cost check: 2194 tokens written, prompt 92952
- 0.1 min at 0.1 min, after other shell: 2686 tokens written, prompt 51288
- 0.0 min at 0.6 min, after read a file: 1231 tokens written, prompt 62503
- 0.0 min at 0.9 min, after check_goals: 1478 tokens written, prompt 68798
- 0.0 min at 1.0 min, after edit / write code: 1359 tokens written, prompt 70316
- 0.0 min at 0.8 min, after read a file: 1348 tokens written, prompt 65916
- 0.0 min at 2.3 min, after other shell: 645 tokens written, prompt 95484
- 0.0 min at 0.4 min, after measure: 637 tokens written, prompt 58183

## Timeline (tool runs over 10 s)

- 1.4 min: try_value, 12 s ()
