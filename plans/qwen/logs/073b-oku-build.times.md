Model: basalt (Qwen 4 35B A3B NVFP4 (Basalt))

# Where the time went: 073b-oku-build.md

Wall time 9.3 min: the model's own turns 4.6 min (50%), tools 4.6 min (49%).
142 model turns, 124025 tokens written (445/s over its turns, prompt reading included); thinking 286968 characters vs 34976 of text and code; largest prompt 178878 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 142 | 4.6 min | 50% |
| try_value | 9 | 1.9 min | 20% |
| own node scripts (measuring) | 17 | 0.7 min | 8% |
| inspect (whole run) | 2 | 0.6 min | 6% |
| check_goals | 5 | 0.4 min | 4% |
| measure | 5 | 0.1 min | 1% |
| kit_try | 4 | 0.1 min | 1% |
| seat | 2 | 0.1 min | 1% |
| npm test | 2 | 0.1 min | 1% |
| orbit render | 1 | 0.1 min | 1% |
| inspect --look (close-up) | 3 | 0.1 min | 1% |
| other shell | 40 | 0.1 min | 1% |
| node --check | 7 | 0.1 min | 1% |
| cost check | 3 | 0.0 min | 0% |
| motion | 2 | 0.0 min | 0% |
| read a picture | 9 | 0.0 min | 0% |
| read a file | 24 | 0.0 min | 0% |
| edit / write code | 13 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.4 min at 0.3 min, after other shell: 10549 tokens written, prompt 64348
- 0.3 min at 1.1 min, after other shell: 9471 tokens written, prompt 95362
- 0.2 min at 4.2 min, after try_value: 5535 tokens written, prompt 155307
- 0.2 min at 1.9 min, after measure: 5543 tokens written, prompt 115903
- 0.2 min at 9.0 min, after other shell: 5591 tokens written, prompt 90186
- 0.2 min at 0.8 min, after other shell: 5454 tokens written, prompt 87002
- 0.1 min at 3.9 min, after measure: 4207 tokens written, prompt 149883
- 0.1 min at 8.8 min, after seat: 4090 tokens written, prompt 83117

## Timeline (tool runs over 10 s)

- 2.0 min: try_value, 12 s ()
- 2.6 min: own node scripts (measuring), 31 s (cd /g/AI/JP-app && cat > .cache/dbg2.mjs <<'EOF'
import { launch, serve, watchPage } from )
- 4.0 min: try_value, 13 s ()
- 4.4 min: try_value, 13 s ()
- 4.7 min: try_value, 13 s ()
- 5.0 min: try_value, 13 s ()
- 5.2 min: try_value, 13 s ()
- 5.5 min: try_value, 13 s ()
- 6.7 min: try_value, 12 s ()
- 7.0 min: inspect (whole run), 16 s (cd /g/AI/JP-app && ls plans/qwen/renders/ 2>/dev/null / head -20 && node scripts/inspect.m)
- 7.7 min: try_value, 12 s ()
- 8.1 min: inspect (whole run), 19 s (cd /g/AI/JP-app && npm test 2>&1 / grep -E "^ℹ (tests/pass/fail)" && node scripts/inspect.)
