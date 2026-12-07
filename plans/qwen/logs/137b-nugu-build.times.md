Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 137b-nugu-build.md

Wall time 7.2 min: the model's own turns 2.7 min (37%), tools 4.6 min (63%).
71 model turns, 66899 tokens written (417/s over its turns, prompt reading included); thinking 158327 characters vs 20960 of text and code; largest prompt 158386 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 71 | 2.7 min | 37% |
| check_goals | 4 | 2.0 min | 28% |
| try_value | 4 | 1.3 min | 18% |
| inspect (whole run) | 2 | 0.5 min | 7% |
| own node scripts (measuring) | 5 | 0.2 min | 3% |
| inspect --look (close-up) | 3 | 0.2 min | 2% |
| orbit render | 1 | 0.1 min | 2% |
| seat | 1 | 0.1 min | 1% |
| cost check | 3 | 0.1 min | 1% |
| npm test | 1 | 0.0 min | 1% |
| other shell | 22 | 0.0 min | 0% |
| measure | 1 | 0.0 min | 0% |
| motion | 1 | 0.0 min | 0% |
| read a picture | 9 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 13 | 0.0 min | 0% |
| edit / write code | 6 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 3.1 min, after measure: 10894 tokens written, prompt 94612
- 0.3 min at 0.5 min, after other shell: 6881 tokens written, prompt 60661
- 0.2 min at 5.1 min, after read a picture: 6306 tokens written, prompt 126992
- 0.2 min at 4.7 min, after read a picture: 5888 tokens written, prompt 118477
- 0.2 min at 0.7 min, after other shell: 5972 tokens written, prompt 73488
- 0.2 min at 0.3 min, after other shell: 4210 tokens written, prompt 55893
- 0.1 min at 7.0 min, after other shell: 4048 tokens written, prompt 153966
- 0.1 min at 3.7 min, after check_goals: 1706 tokens written, prompt 108115

## Timeline (tool runs over 10 s)

- 0.9 min: check_goals, 91 s ()
- 3.8 min: try_value, 20 s ()
- 4.1 min: try_value, 20 s ()
- 4.4 min: inspect (whole run), 15 s (cd "G:/AI/JP-app"; node scripts/inspect.mjs w1416400 --goals plans/qwen/qplans/137-nugu/go)
- 5.4 min: try_value, 20 s ()
- 5.8 min: try_value, 19 s ()
- 6.2 min: check_goals, 10 s ()
- 6.7 min: inspect (whole run), 15 s (cd "G:/AI/JP-app"; node scripts/inspect.mjs w1416400 --goals plans/qwen/qplans/137-nugu/go)
