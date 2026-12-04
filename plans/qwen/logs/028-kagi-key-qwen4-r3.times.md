Model: qwen4 (Qwen 4 35B A3B (qwen4-local))

# Where the time went: 028-kagi-key-qwen4.md

Wall time 13.3 min: the model's own turns 8.4 min (63%), tools 4.5 min (34%).
94 model turns, 103920 tokens written (206/s over its turns, prompt reading included); thinking 249730 characters vs 11653 of text and code; largest prompt 110766 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 94 | 8.4 min | 63% |
| inspect (whole run) | 10 | 1.7 min | 13% |
| try_value | 15 | 1.6 min | 12% |
| own node scripts (measuring) | 12 | 0.6 min | 5% |
| check_goals | 3 | 0.2 min | 1% |
| orbit render | 1 | 0.1 min | 1% |
| npm test | 2 | 0.1 min | 1% |
| measure | 3 | 0.1 min | 1% |
| other shell | 22 | 0.0 min | 0% |
| cost check | 1 | 0.0 min | 0% |
| read a picture | 9 | 0.0 min | 0% |
| node --check | 1 | 0.0 min | 0% |
| edit / write code | 9 | 0.0 min | 0% |
| read a file | 11 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 5.4 min, after other shell: 5138 tokens written, prompt 105020
- 0.4 min at 1.3 min, after read a file: 5559 tokens written, prompt 47784
- 0.4 min at 5.9 min, after try_value: 4824 tokens written, prompt 110766
- 0.4 min at 2.1 min, after own node scripts (measuring): 5065 tokens written, prompt 62565
- 0.3 min at 3.0 min, after check_goals: 3818 tokens written, prompt 75167
- 0.3 min at 0.3 min, after measure: 3751 tokens written, prompt 27313
- 0.3 min at 4.9 min, after read a picture: 3440 tokens written, prompt 98824
- 0.3 min at 4.3 min, after read a picture: 3120 tokens written, prompt 88808

## Timeline (tool runs over 10 s)

- 4.0 min: inspect (whole run), 16 s (cd /g/AI/JP-app && node scripts/inspect.mjs w1260490 --times 2.5,4 --loop 8 --goals plans/)
- 6.9 min: own node scripts (measuring), 31 s (cd G:/AI/JP-app && cat > .cache/probe-occ.mjs <<'EOF'
import pw from 'playwright';
const b)
- 7.6 min: inspect (whole run), 17 s (cd G:/AI/JP-app && node scripts/inspect.mjs w1260490 --times 1.5,2.5,4 --loop 8 --goals pl)
- 9.5 min: inspect (whole run), 14 s (cd G:/AI/JP-app && node --check src/effects/vignettes/q-key-door.js && node scripts/inspec)
- 11.9 min: inspect (whole run), 17 s (cd G:/AI/JP-app && node scripts/inspect.mjs w1260490 --goals plans/qwen/goals/028-kagi-key)
- 12.4 min: inspect (whole run), 25 s (cd G:/AI/JP-app && node scripts/orbit.mjs w1260490 --out plans/qwen/renders/028-kagi-key-q)
