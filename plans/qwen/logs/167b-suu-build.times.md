Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high)

# Where the time went: 167b-suu-build.md

Wall time 2.8 min: the model's own turns 2.0 min (69%), tools 0.9 min (31%).
51 model turns, 48976 tokens written (416/s over its turns, prompt reading included); thinking 122350 characters vs 19993 of text and code; largest prompt 111983 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 51 | 2.0 min | 69% |
| check_goals | 3 | 0.3 min | 11% |
| try_value | 1 | 0.2 min | 7% |
| inspect (whole run) | 1 | 0.1 min | 4% |
| npm test | 2 | 0.1 min | 3% |
| orbit render | 1 | 0.1 min | 3% |
| other shell | 26 | 0.0 min | 1% |
| seat | 1 | 0.0 min | 1% |
| motion | 1 | 0.0 min | 1% |
| read a picture | 3 | 0.0 min | 0% |
| own node scripts (measuring) | 2 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 8 | 0.0 min | 0% |
| read a file | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 0.3 min, after other shell: 5667 tokens written, prompt 51968
- 0.2 min at 1.7 min, after check_goals: 4408 tokens written, prompt 88573
- 0.1 min at 0.9 min, after check_goals: 3745 tokens written, prompt 69096
- 0.1 min at 1.1 min, after edit / write code: 3134 tokens written, prompt 72880
- 0.1 min at 0.2 min, after other shell: 2785 tokens written, prompt 45269
- 0.1 min at 2.7 min, after other shell: 2875 tokens written, prompt 108487
- 0.1 min at 1.3 min, after other shell: 2282 tokens written, prompt 80035
- 0.1 min at 0.7 min, after other shell: 2363 tokens written, prompt 63648

## Timeline (tool runs over 10 s)

- 2.0 min: try_value, 12 s ()
