Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 043-plan-kariru.md

Wall time 1.0 min: the model's own turns 0.8 min (76%), tools 0.2 min (24%).
12 model turns, 9712 tokens written (215/s over its turns, prompt reading included); thinking 12137 characters vs 11855 of text and code; largest prompt 37915 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 12 | 0.8 min | 76% |
| own node scripts (measuring) | 1 | 0.2 min | 23% |
| other shell | 2 | 0.0 min | 0% |
| read a picture | 1 | 0.0 min | 0% |
| read a file | 9 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.3 min at 0.1 min, after read a file: 4071 tokens written, prompt 26921
- 0.1 min at 0.7 min, after other shell: 1803 tokens written, prompt 33662
- 0.1 min at 0.8 min, after read a file: 1605 tokens written, prompt 36013
- 0.1 min at 0.0 min, after read a file: 686 tokens written, prompt 18341
- 0.0 min at 1.0 min, after other shell: 493 tokens written, prompt 37915
- 0.0 min at 0.7 min, after read a picture: 322 tokens written, prompt 33158
- 0.0 min at 0.0 min, after the prompt: 141 tokens written, prompt 12615
- 0.0 min at 0.4 min, after edit / write code: 262 tokens written, prompt 31075

## Timeline (tool runs over 10 s)

- 0.4 min: own node scripts (measuring), 14 s (cd /g/AI/JP-app && node scripts/plan-check.mjs w1323560 plans/qwen/qplans/043-kariru/layou)
