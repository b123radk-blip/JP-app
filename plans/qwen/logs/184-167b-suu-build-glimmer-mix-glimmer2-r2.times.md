Model: glimmer-mix (Muse Glimmer 1.5 30B NVFP4, first round low thinking, repairs high)

# Where the time went: 184-167b-suu-build-glimmer-mix-glimmer2.md

Wall time 2.0 min: the model's own turns 1.0 min (50%), tools 1.0 min (50%).
14 model turns, 3692 tokens written (63/s over its turns, prompt reading included); thinking 2120 characters vs 4198 of text and code; largest prompt 38689 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 14 | 1.0 min | 50% |
| npm test | 1 | 0.5 min | 24% |
| inspect (whole run) | 2 | 0.3 min | 15% |
| node --check | 1 | 0.1 min | 6% |
| orbit render | 1 | 0.1 min | 4% |
| cost check | 1 | 0.0 min | 2% |
| git | 3 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |
| check_goals | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 1.7 min, after git: 922 tokens written, prompt 37393
- 0.1 min at 1.6 min, after inspect (whole run): 317 tokens written, prompt 36931
- 0.1 min at 1.9 min, after git: 325 tokens written, prompt 38689
- 0.1 min at 0.1 min, after read a file: 341 tokens written, prompt 31133
- 0.1 min at 1.4 min, after inspect (whole run): 158 tokens written, prompt 36640
- 0.1 min at 1.8 min, after edit / write code: 111 tokens written, prompt 38376
- 0.1 min at 0.2 min, after edit / write code: 249 tokens written, prompt 31814
- 0.1 min at 0.4 min, after check_goals: 109 tokens written, prompt 33027

## Timeline (tool runs over 10 s)

- 0.5 min: npm test, 28 s (npm test 2>&1 / tail -20)
