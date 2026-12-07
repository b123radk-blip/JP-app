Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 147b-noboru-build.md

Wall time 2.7 min: the model's own turns 2.2 min (81%), tools 0.5 min (18%).
43 model turns, 59683 tokens written (453/s over its turns, prompt reading included); thinking 164402 characters vs 18765 of text and code; largest prompt 109947 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 43 | 2.2 min | 81% |
| try_value | 1 | 0.1 min | 4% |
| inspect (whole run) | 1 | 0.1 min | 3% |
| orbit render | 1 | 0.1 min | 3% |
| motion | 2 | 0.1 min | 3% |
| check_goals | 1 | 0.1 min | 2% |
| cost check | 3 | 0.0 min | 2% |
| other shell | 16 | 0.0 min | 1% |
| measure | 1 | 0.0 min | 1% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| node --check | 2 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |
| npm test | 1 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 2.1 min, after read a picture: 7229 tokens written, prompt 93080
- 0.2 min at 1.5 min, after seat: 5137 tokens written, prompt 76620
- 0.2 min at 2.4 min, after read a picture: 4613 tokens written, prompt 101235
- 0.1 min at 1.3 min, after edit / write code: 4172 tokens written, prompt 67398
- 0.1 min at 1.2 min, after read a file: 4021 tokens written, prompt 63342
- 0.1 min at 0.7 min, after cost check: 3431 tokens written, prompt 52509
- 0.1 min at 0.8 min, after other shell: 3218 tokens written, prompt 56363
- 0.1 min at 0.2 min, after own node scripts (measuring): 3230 tokens written, prompt 35094

## Timeline (tool runs over 10 s)

