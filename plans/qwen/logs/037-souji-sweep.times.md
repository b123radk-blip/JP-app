Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 037-souji-sweep.md

Wall time 30.0 min: the model's own turns 17.1 min (57%), tools 11.8 min (39%).
189 model turns, 208845 tokens written (203/s over its turns, prompt reading included); thinking 555166 characters vs 8351 of text and code; largest prompt 114623 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 189 | 17.1 min | 57% |
| own node scripts (measuring) | 45 | 4.6 min | 15% |
| inspect (whole run) | 25 | 3.7 min | 12% |
| try_value | 6 | 1.7 min | 6% |
| check_goals | 6 | 1.0 min | 3% |
| review_numbers | 1 | 0.2 min | 1% |
| measure | 8 | 0.2 min | 1% |
| orbit render | 1 | 0.1 min | 0% |
| node --check | 7 | 0.1 min | 0% |
| other shell | 54 | 0.1 min | 0% |
| npm test | 1 | 0.0 min | 0% |
| seat | 2 | 0.0 min | 0% |
| inspect --look (close-up) | 1 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| read a picture | 5 | 0.0 min | 0% |
| read a file | 31 | 0.0 min | 0% |
| edit / write code | 3 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 1.0 min at 1.5 min, after other shell: 12134 tokens written, prompt 61698
- 0.6 min at 3.1 min, after other shell: 8620 tokens written, prompt 84671
- 0.6 min at 0.1 min, after other shell: 8039 tokens written, prompt 32171
- 0.6 min at 0.9 min, after own node scripts (measuring): 7837 tokens written, prompt 48302
- 0.5 min at 27.6 min, after try_value: 7010 tokens written, prompt 58575
- 0.5 min at 18.9 min, after read a picture: 6701 tokens written, prompt 26486
- 0.4 min at 2.4 min, after other shell: 5689 tokens written, prompt 74759
- 0.4 min at 26.0 min, after other shell: 5957 tokens written, prompt 40440

## Timeline (tool runs over 10 s)

- 5.2 min: try_value, 19 s ()
- 6.7 min: own node scripts (measuring), 91 s (cd G:/AI/JP-app && node -e "
const fs=require('fs');const p='src/effects/vignettes/q-sweep)
- 8.7 min: own node scripts (measuring), 91 s (cd G:/AI/JP-app && node -e "
const fs=require('fs');const p='src/effects/vignettes/q-sweep)
- 10.4 min: own node scripts (measuring), 91 s (cd G:/AI/JP-app && node -e "
const fs=require('fs');const p='src/effects/vignettes/q-sweep)
- 12.2 min: inspect (whole run), 91 s (cd G:/AI/JP-app && node -e "
const fs=require('fs');const p='src/effects/vignettes/q-sweep)
- 16.2 min: check_goals, 10 s ()
- 16.8 min: try_value, 21 s ()
- 17.5 min: try_value, 21 s ()
- 18.5 min: inspect (whole run), 19 s (cd G:/AI/JP-app && node scripts/inspect.mjs w1399790 --times 1.5 --loop 8 2>&1 / tail -8 &)
- 19.4 min: check_goals, 11 s ()
- 23.3 min: check_goals, 11 s ()
- 24.2 min: check_goals, 10 s ()
- 26.8 min: try_value, 20 s ()
- 27.2 min: try_value, 21 s ()
- 28.3 min: check_goals, 10 s ()
- 29.1 min: inspect (whole run), 24 s (cd G:/AI/JP-app && node scripts/inspect.mjs w1399790 --times 0.5,1.5,2.5,3.5,4.5,5.8,6.5 -)
- 29.7 min: review_numbers, 13 s ()
