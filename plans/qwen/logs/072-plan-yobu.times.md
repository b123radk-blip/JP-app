Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 072-plan-yobu.md

Wall time 5.3 min: the model's own turns 2.9 min (55%), tools 2.4 min (45%).
52 model turns, 78782 tokens written (453/s over its turns, prompt reading included); thinking 156190 characters vs 49121 of text and code; largest prompt 160721 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 52 | 2.9 min | 55% |
| own node scripts (measuring) | 18 | 2.2 min | 42% |
| kit_try | 2 | 0.1 min | 1% |
| npm test | 1 | 0.0 min | 1% |
| look.mjs | 1 | 0.0 min | 1% |
| other shell | 15 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |
| read a picture | 2 | 0.0 min | 0% |
| edit / write code | 17 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.5 min at 0.7 min, after other shell: 15131 tokens written, prompt 75898
- 0.3 min at 0.5 min, after other shell: 6457 tokens written, prompt 66394
- 0.2 min at 1.2 min, after own node scripts (measuring): 6938 tokens written, prompt 92065
- 0.2 min at 3.4 min, after own node scripts (measuring): 6343 tokens written, prompt 115210
- 0.1 min at 0.2 min, after other shell: 3166 tokens written, prompt 54129
- 0.1 min at 3.8 min, after kit_try: 3961 tokens written, prompt 129355
- 0.1 min at 0.3 min, after other shell: 2956 tokens written, prompt 58951
- 0.1 min at 4.9 min, after read a picture: 956 tokens written, prompt 155037

## Timeline (tool runs over 10 s)

- 1.5 min: own node scripts (measuring), 91 s (cd G:/AI/JP-app; node scripts/plan-lint.mjs plans/qwen/qplans/072-yobu/plan.md 2>&1 / tail)
