Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 091b-matsu-build.md

Wall time 0.4 min: the model's own turns 0.2 min (49%), tools 0.2 min (50%).
18 model turns, 5124 tokens written (412/s over its turns, prompt reading included); thinking 5449 characters vs 5741 of text and code; largest prompt 36255 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 18 | 0.2 min | 49% |
| npm test | 2 | 0.1 min | 21% |
| node --check | 1 | 0.1 min | 15% |
| inspect (whole run) | 2 | 0.1 min | 12% |
| git | 3 | 0.0 min | 1% |
| other shell | 4 | 0.0 min | 0% |
| read a file | 7 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |
| check_goals | 1 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.0 min at 0.3 min, after git: 1123 tokens written, prompt 32516
- 0.0 min at 0.4 min, after other shell: 1118 tokens written, prompt 34772
- 0.0 min at 0.2 min, after npm test: 569 tokens written, prompt 30673
- 0.0 min at 0.0 min, after other shell: 257 tokens written, prompt 25396
- 0.0 min at 0.0 min, after the prompt: 112 tokens written, prompt 14135
- 0.0 min at 0.4 min, after git: 396 tokens written, prompt 36255
- 0.0 min at 0.0 min, after read a file: 212 tokens written, prompt 19942
- 0.0 min at 0.0 min, after other shell: 192 tokens written, prompt 26487

## Timeline (tool runs over 10 s)

