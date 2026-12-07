Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 164-150b-fuku-build-basalt-high.md

Wall time 6.5 min: the model's own turns 5.4 min (83%), tools 1.0 min (16%).
87 model turns, 148087 tokens written (457/s over its turns, prompt reading included); thinking 444731 characters vs 21175 of text and code; largest prompt 178271 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 87 | 5.4 min | 83% |
| own node scripts (measuring) | 17 | 0.6 min | 9% |
| measure | 12 | 0.3 min | 4% |
| check_goals | 1 | 0.1 min | 2% |
| other shell | 29 | 0.1 min | 1% |
| read a file | 23 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| inspect (whole run) | 1 | 0.0 min | 0% |
| edit / write code | 11 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 4.4 min, after own node scripts (measuring): 9504 tokens written, prompt 165813
- 0.3 min at 3.1 min, after measure: 9606 tokens written, prompt 131865
- 0.2 min at 3.9 min, after measure: 5563 tokens written, prompt 154496
- 0.2 min at 4.1 min, after read a file: 4844 tokens written, prompt 160786
- 0.2 min at 2.2 min, after own node scripts (measuring): 5464 tokens written, prompt 106737
- 0.2 min at 6.0 min, after measure: 5645 tokens written, prompt 48787
- 0.2 min at 3.7 min, after other shell: 5383 tokens written, prompt 148902
- 0.2 min at 2.8 min, after read a file: 4919 tokens written, prompt 123435

## Timeline (tool runs over 10 s)

- 5.4 min: own node scripts (measuring), 10 s (cd /g/AI/JP-app && for tt in 0.4 2.0 4.4 7.4 12.0; do echo "=== t=$tt"; node scripts/kit-t)
