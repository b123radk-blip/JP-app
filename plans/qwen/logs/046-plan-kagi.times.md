Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 046-plan-kagi.md

Wall time 11.9 min: the model's own turns 8.7 min (73%), tools 3.2 min (27%).
69 model turns, 90268 tokens written (172/s over its turns, prompt reading included); thinking 200041 characters vs 34070 of text and code; largest prompt 167900 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 69 | 8.7 min | 73% |
| own node scripts (measuring) | 34 | 3.2 min | 27% |
| other shell | 14 | 0.0 min | 0% |
| read a picture | 6 | 0.0 min | 0% |
| read a file | 10 | 0.0 min | 0% |
| edit / write code | 13 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.4 min at 0.2 min, after other shell: 16618 tokens written, prompt 39877
- 0.8 min at 6.4 min, after own node scripts (measuring): 8292 tokens written, prompt 117152
- 0.5 min at 10.4 min, after read a picture: 5360 tokens written, prompt 149834
- 0.5 min at 3.5 min, after own node scripts (measuring): 6093 tokens written, prompt 74464
- 0.5 min at 5.1 min, after read a picture: 5252 tokens written, prompt 99989
- 0.5 min at 2.4 min, after own node scripts (measuring): 5324 tokens written, prompt 61300
- 0.4 min at 9.3 min, after other shell: 4205 tokens written, prompt 141409
- 0.3 min at 2.8 min, after own node scripts (measuring): 3648 tokens written, prompt 69111

## Timeline (tool runs over 10 s)

- 8.0 min: own node scripts (measuring), 17 s (cd /g/AI/JP-app && node scripts/plan-check.mjs w1260490 plans/qwen/qplans/046-kagi/layout.)
