Model: basalt-low (Qwen 4 35B A3B NVFP4 (Basalt), thinking low)

# Where the time went: 150b-fuku-build.md

Wall time 2.5 min: the model's own turns 1.3 min (53%), tools 1.2 min (47%).
56 model turns, 30614 tokens written (385/s over its turns, prompt reading included); thinking 67706 characters vs 18246 of text and code; largest prompt 98244 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 56 | 1.3 min | 53% |
| inspect (whole run) | 1 | 0.3 min | 11% |
| own node scripts (measuring) | 9 | 0.2 min | 10% |
| try_value | 1 | 0.2 min | 8% |
| orbit render | 1 | 0.1 min | 5% |
| node --check | 1 | 0.1 min | 4% |
| cost check | 5 | 0.1 min | 4% |
| measure | 2 | 0.1 min | 2% |
| npm test | 1 | 0.0 min | 2% |
| other shell | 22 | 0.0 min | 1% |
| read a picture | 3 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 2.4 min, after other shell: 3276 tokens written, prompt 94740
- 0.1 min at 0.9 min, after other shell: 2099 tokens written, prompt 63295
- 0.1 min at 1.8 min, after inspect (whole run): 1228 tokens written, prompt 78360
- 0.1 min at 0.5 min, after own node scripts (measuring): 1237 tokens written, prompt 56068
- 0.1 min at 0.4 min, after own node scripts (measuring): 1396 tokens written, prompt 51322
- 0.1 min at 0.1 min, after other shell: 1985 tokens written, prompt 36634
- 0.1 min at 1.1 min, after own node scripts (measuring): 1065 tokens written, prompt 67478
- 0.0 min at 0.5 min, after own node scripts (measuring): 1156 tokens written, prompt 53827

## Timeline (tool runs over 10 s)

- 0.6 min: try_value, 13 s ()
- 1.5 min: inspect (whole run), 16 s (cd G:/AI/JP-app; node scripts/inspect.mjs w1370760 --goals plans/qwen/qplans/150-fuku/goal)
