Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 092b-abiru-build.md

Wall time 6.2 min: the model's own turns 4.3 min (70%), tools 1.7 min (28%).
75 model turns, 115259 tokens written (442/s over its turns, prompt reading included); thinking 278295 characters vs 28859 of text and code; largest prompt 177873 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 75 | 4.3 min | 70% |
| try_value | 2 | 0.5 min | 8% |
| npm test | 6 | 0.3 min | 4% |
| check_goals | 2 | 0.2 min | 4% |
| inspect (whole run) | 5 | 0.2 min | 3% |
| review_numbers | 1 | 0.2 min | 3% |
| measure | 4 | 0.1 min | 2% |
| orbit render | 2 | 0.1 min | 1% |
| seat | 2 | 0.1 min | 1% |
| cost check | 2 | 0.0 min | 1% |
| own node scripts (measuring) | 11 | 0.0 min | 1% |
| other shell | 18 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| read a file | 21 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| edit / write code | 7 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.7 min at 0.1 min, after other shell: 20238 tokens written, prompt 49538
- 0.5 min at 1.1 min, after other shell: 14568 tokens written, prompt 81539
- 0.3 min at 3.3 min, after seat: 8574 tokens written, prompt 157928
- 0.3 min at 2.5 min, after other shell: 6700 tokens written, prompt 128049
- 0.2 min at 2.1 min, after inspect (whole run): 5140 tokens written, prompt 113527
- 0.1 min at 2.8 min, after inspect (whole run): 2729 tokens written, prompt 138146
- 0.1 min at 4.3 min, after motion: 2977 tokens written, prompt 172521
- 0.1 min at 5.9 min, after edit / write code: 4025 tokens written, prompt 58983

## Timeline (tool runs over 10 s)

- 3.6 min: try_value, 14 s ()
- 3.9 min: try_value, 14 s ()
