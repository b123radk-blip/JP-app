Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high)

# Where the time went: 200b-busy-build.md

Wall time 4.0 min: the model's own turns 1.0 min (26%), tools 3.0 min (74%).
39 model turns, 24095 tokens written (394/s over its turns, prompt reading included); thinking 59739 characters vs 6801 of text and code; largest prompt 80941 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 39 | 1.0 min | 26% |
| own node scripts (measuring) | 7 | 1.7 min | 43% |
| inspect (whole run) | 2 | 0.6 min | 15% |
| try_value | 4 | 0.3 min | 7% |
| npm test | 3 | 0.1 min | 3% |
| orbit render | 1 | 0.1 min | 2% |
| check_goals | 1 | 0.1 min | 2% |
| read a file | 9 | 0.0 min | 1% |
| cost check | 1 | 0.0 min | 1% |
| other shell | 6 | 0.0 min | 0% |
| read a picture | 5 | 0.0 min | 0% |
| edit / write code | 4 | 0.0 min | 0% |
| seat | 1 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.2 min, after seat: 3176 tokens written, prompt 41426
- 0.1 min at 1.9 min, after own node scripts (measuring): 2174 tokens written, prompt 65988
- 0.1 min at 0.5 min, after try_value: 1924 tokens written, prompt 50814
- 0.1 min at 3.4 min, after own node scripts (measuring): 510 tokens written, prompt 75415
- 0.1 min at 2.7 min, after own node scripts (measuring): 569 tokens written, prompt 70926
- 0.0 min at 2.3 min, after own node scripts (measuring): 629 tokens written, prompt 68585
- 0.0 min at 1.6 min, after read a picture: 1488 tokens written, prompt 63963
- 0.0 min at 3.0 min, after own node scripts (measuring): 363 tokens written, prompt 71791

## Timeline (tool runs over 10 s)

- 0.9 min: inspect (whole run), 15 s (cd "G:\AI\JP-app" && node scripts/inspect.mjs w1519290 --loop 8 --times 1.15,2,6 --goals p)
- 1.2 min: own node scripts (measuring), 19 s (cd "G:\AI\JP-app" && node scripts/probe.mjs w1519290 --goals plans/qwen/qplans/200-busy/go)
- 1.6 min: own node scripts (measuring), 19 s (cd "G:\AI\JP-app" && node scripts/probe.mjs w1519290 --goals plans/qwen/qplans/200-busy/go)
- 2.0 min: own node scripts (measuring), 16 s (cd "G:\AI\JP-app" && node scripts/probe.mjs w1519290 --goals plans/qwen/qplans/200-busy/go)
- 2.4 min: own node scripts (measuring), 16 s (cd "G:\AI\JP-app" && node scripts/probe.mjs w1519290 --goals plans/qwen/qplans/200-busy/go)
- 2.7 min: own node scripts (measuring), 17 s (cd "G:\AI\JP-app" && node scripts/probe.mjs w1519290 --goals plans/qwen/qplans/200-busy/go)
- 3.2 min: own node scripts (measuring), 15 s (cd "G:\AI\JP-app" && node scripts/probe.mjs w1519290 --goals plans/qwen/qplans/200-busy/go)
- 3.5 min: inspect (whole run), 21 s (cd "G:\AI\JP-app" && node scripts/orbit.mjs w1519290 --out plans/qwen/renders/200b-busy-bu)
