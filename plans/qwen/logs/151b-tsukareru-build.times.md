Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 151b-tsukareru-build.md

Wall time 1.4 min: the model's own turns 0.8 min (58%), tools 0.6 min (42%).
43 model turns, 18964 tokens written (405/s over its turns, prompt reading included); thinking 31689 characters vs 15591 of text and code; largest prompt 70653 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 43 | 0.8 min | 58% |
| cost check | 2 | 0.2 min | 12% |
| orbit render | 3 | 0.2 min | 12% |
| inspect (whole run) | 1 | 0.1 min | 8% |
| npm test | 1 | 0.1 min | 4% |
| other shell | 21 | 0.0 min | 3% |
| edit / write code | 9 | 0.0 min | 2% |
| seat | 2 | 0.0 min | 2% |
| read a file | 7 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a picture | 3 | 0.0 min | 0% |
| own node scripts (measuring) | 1 | 0.0 min | 0% |
| check_goals | 2 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.1 min, after other shell: 2412 tokens written, prompt 38363
- 0.1 min at 1.2 min, after other shell: 2348 tokens written, prompt 66691
- 0.1 min at 0.5 min, after seat: 1902 tokens written, prompt 51999
- 0.0 min at 0.4 min, after check_goals: 952 tokens written, prompt 47062
- 0.0 min at 0.2 min, after other shell: 1504 tokens written, prompt 41847
- 0.0 min at 0.1 min, after other shell: 567 tokens written, prompt 35737
- 0.0 min at 0.5 min, after own node scripts (measuring): 573 tokens written, prompt 48485
- 0.0 min at 1.3 min, after other shell: 588 tokens written, prompt 70653

## Timeline (tool runs over 10 s)

