Model: basalt-mix (Qwen 4 35B A3B NVFP4 (Basalt), first round low thinking, repairs high)

# Where the time went: 200b-busy-build.md

Wall time 10.3 min: the model's own turns 3.9 min (38%), tools 6.3 min (61%).
182 model turns, 151758 tokens written (652/s over its turns, prompt reading included); thinking 428252 characters vs 22031 of text and code; largest prompt 177569 tokens.

| kind | runs | time | share |
|---|---|---|---|
| the model's own turns | 182 | 3.9 min | 38% |
| check_goals | 4 | 1.9 min | 18% |
| inspect (whole run) | 2 | 1.6 min | 16% |
| own node scripts (measuring) | 22 | 1.6 min | 15% |
| look.mjs | 2 | 0.5 min | 5% |
| npm test | 3 | 0.2 min | 2% |
| try_value | 2 | 0.2 min | 1% |
| other shell | 107 | 0.1 min | 1% |
| seat | 4 | 0.1 min | 1% |
| orbit render | 1 | 0.1 min | 1% |
| motion | 3 | 0.1 min | 0% |
| node --check | 5 | 0.0 min | 0% |
| cost check | 5 | 0.0 min | 0% |
| git | 3 | 0.0 min | 0% |
| read a file | 24 | 0.0 min | 0% |
| edit / write code | 8 | 0.0 min | 0% |

## Slowest model turns (what it had just done)

- 0.2 min at 9.2 min, after motion: 7857 tokens written, prompt 86905
- 0.2 min at 9.5 min, after other shell: 6984 tokens written, prompt 100158
- 0.1 min at 0.3 min, after read a file: 5001 tokens written, prompt 54420
- 0.1 min at 8.5 min, after read a file: 5269 tokens written, prompt 56099
- 0.1 min at 9.4 min, after read a file: 4677 tokens written, prompt 95115
- 0.1 min at 7.6 min, after seat: 3471 tokens written, prompt 168765
- 0.1 min at 8.6 min, after other shell: 3456 tokens written, prompt 66503
- 0.1 min at 0.2 min, after read a file: 3401 tokens written, prompt 49620

## Timeline (tool runs over 10 s)

- 0.6 min: check_goals, 100 s ()
- 2.3 min: look.mjs, 31 s (cd /g/AI/JP-app && timeout 120 node scripts/look.mjs w1519290 --times 1 2>&1 / tail -20)
- 3.0 min: own node scripts (measuring), 11 s (cd /g/AI/JP-app && cat > .cache/errcheck.mjs <<'EOF'
import { chromium } from 'playwright')
- 3.2 min: inspect (whole run), 97 s (cd /g/AI/JP-app && timeout 180 node scripts/inspect.mjs w1519290 --goals plans/qwen/qplans)
- 5.0 min: own node scripts (measuring), 31 s (cd /g/AI/JP-app && cat > .cache/errcheck3.mjs <<'EOF'
import { launch, serve } from '../sc)
