Model: glimmer-basalt-mix (Muse Glimmer 1.5 Unbound (Basalt), first round low thinking, repairs high)

# Where the time went: 214b-snow-build.md

Wall time 1.0 min: the model's own turns 0.4 min (40%), tools 0.6 min (60%).
21 model turns, 4148 tokens written (171/s over its turns, prompt reading included); thinking 3764 characters vs 3839 of text and code; largest prompt 39530 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 21 | 0.4 min | 40% |
| inspect (whole run) | 2 | 0.3 min | 33% |
| orbit render | 1 | 0.1 min | 8% |
| npm test | 1 | 0.1 min | 7% |
| check_goals | 1 | 0.1 min | 6% |
| motion | 1 | 0.0 min | 2% |
| cost check | 1 | 0.0 min | 2% |
| git | 3 | 0.0 min | 1% |
| read a picture | 1 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| read a file | 6 | 0.0 min | 0% |
| edit / write code | 2 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.1 min at 0.2 min, after check_goals: 132 tokens written, prompt 30579
- 0.0 min at 0.9 min, after read a picture: 330 tokens written, prompt 37320
- 0.0 min at 0.9 min, after git: 1120 tokens written, prompt 38059
- 0.0 min at 0.1 min, after read a file: 708 tokens written, prompt 28223
- 0.0 min at 1.0 min, after git: 219 tokens written, prompt 39530
- 0.0 min at 0.4 min, after motion: 212 tokens written, prompt 31656
- 0.0 min at 0.8 min, after inspect (whole run): 125 tokens written, prompt 34708
- 0.0 min at 0.9 min, after git: 177 tokens written, prompt 37774

## Timeline (tool runs over 10 s)

- 0.5 min: inspect (whole run), 11 s (node scripts/inspect.mjs w1386500 --loop 8 --times 1,2.5,4.3,5.5,6.5 --goals plans/qwen/qp)
