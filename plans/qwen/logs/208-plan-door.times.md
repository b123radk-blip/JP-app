Model: glimmer-basalt (Muse Glimmer 1.5 Unbound (Basalt), first round high thinking, repairs high)

# Where the time went: 208-plan-door.md

Wall time 12.3 min: the model's own turns 10.6 min (86%), tools 0.7 min (6%).
75 model turns, 40198 tokens written (63/s over its turns, prompt reading included); thinking 61645 characters vs 36242 of text and code; largest prompt 113758 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 75 | 10.6 min | 86% |
| other shell | 23 | 0.3 min | 3% |
| plan_check | 5 | 0.3 min | 3% |
| own node scripts (measuring) | 20 | 0.1 min | 1% |
| edit / write code | 18 | 0.0 min | 0% |
| read a file | 8 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.5 min at 6.9 min, after other shell: 4200 tokens written, prompt 106224
- 1.0 min at 3.8 min, after plan_check: 4361 tokens written, prompt 84431
- 0.9 min at 2.7 min, after other shell: 3236 tokens written, prompt 78469
- 0.7 min at 1.7 min, after own node scripts (measuring): 2707 tokens written, prompt 71866
- 0.7 min at 5.4 min, after other shell: 2946 tokens written, prompt 93355
- 0.6 min at 10.4 min, after own node scripts (measuring): 1511 tokens written, prompt 28861
- 0.4 min at 5.0 min, after plan_check: 861 tokens written, prompt 90676
- 0.4 min at 2.4 min, after other shell: 1897 tokens written, prompt 75513

## Timeline (tool runs over 10 s)

- 0.6 min: other shell, 10 s (sed -n '1,120p' src/effects/vignettes/blockout.js; echo ===EXAMPLES===; ls plans/qwen/layo)
