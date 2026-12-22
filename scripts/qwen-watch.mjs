// Runs Opus's plans for Qwen on this PC, hands-off. Every minute: pull the Qwen branch; hand each plan in
// plans/qwen/queue/ that has no report yet in plans/qwen/done/ to pi (Qwen) together with the standing rules
// (plans/qwen/README.md); keep pi's output in plans/qwen/logs/; push what Qwen committed. Guide: docs/QWEN.md.
// After Qwen's round the watcher checks the work itself (npm test, and the plan's goals with inspect.mjs --quick): FAIL
// lines go back to Qwen for another round. When every goal passes, Opus (Claude Code on this PC, your subscription)
// reviews once and answers approve, fix (a list Qwen gets for the next round) or needs_opus (a design problem for the
// cloud). Each plan's rounds and the outcome go to plans/qwen/loop/<plan>.md.
// Usage (model running, from the repo): node scripts/qwen-watch.mjs [--once] [--every 60] [--minutes 30] [--fix-minutes 15]
//   [--rounds 4] [--reviews 2] [--plan-minutes 120] [--no-review] [--review-api] [--model 27b]
//   --model: which Qwen runs (a name in scripts/qwen-models.json: its pi flags, repair thinking and round minutes); a
//   plan's own line "Model: flash" wins for that plan. Every log, loop record and plans/qwen/results.md row names it.
//   --once: one pass, then exit; --every: seconds between pulls; --minutes: Qwen's first round; --fix-minutes: each later
//   round; --rounds: Qwen rounds in all; --reviews: Opus calls in all (a retry for a malformed answer is extra); --plan-minutes:
//   the whole plan; --no-review: no Opus; --review-api: allow Opus to run on ANTHROPIC_API_KEY (billed) when it is set.
//   REPAIR_THINKING: pi's --thinking for repair rounds (default: the model's repairThinking; empty: same as its pi flags);
//   PI_ARGS: pi's model flags (replaces the model's; its name in the logs becomes "custom"); PI_CMD: the pi command (default pi); CLAUDE_CMD (default
//   claude); REVIEW_MODEL (default opus); REVIEW_EFFORT (default high).
//   --reviewer local: a local model reviews instead of Opus (no Claude at all): pi with the model --review-model names in
//   scripts/qwen-models.json (default: the plan's own model), the rubric plans/qwen/REVIEW-RUBRIC.md, the same tools and
//   the same JSON verdict. A plan line "Reviewer: local" or "Reviewer: opus" wins for that plan.
//   A queue file with a line "Task: plan" is a planning task: Qwen writes the files its "Out:" line names (a plan, goals
//   and a layout), plan-check runs on them, and a "Blind:" line lists patterns of files Qwen may not open (direct matches blocked and logged).
//   --agents 8: up to 8 tasks at once (default: "agents" in scripts/qwen-models.json, else 1), each in its own copy of the
//   repo beside this one (<repo>-agents/1 ... 8), its commits merged back here when it is done; the model server must
//   answer that many requests at once. --task <file>: what such an agent runs: that one task, here, then exit.
//   --calibrate plans/qwen/calibrate.json [--review-model qwen4]: test the local reviewer on old builds Opus judged, then exit.
// A plan names its card on a line "Card: <id>" (or "(card <id>)" in its title) and may add inspect flags on a line
// "Inspect: --loop 9". Without a card or goals file the watcher can't check goals and goes straight to the review.
import { ideaVerdicts, settle, finalists, ideasSection, leaders, ACTORS, kindOf } from './lib/idea-stage.mjs';
import { roundNotes } from './lib/round-notes.mjs';
import { peeked, blindLines } from './lib/blind.mjs';
import { randomBytes } from 'node:crypto';
import { spawnLocal, launchSpec } from './lib/launch-local.mjs';
import { schedule, readyTasks, blindPatterns, validScores, taskFile, inspectArgs } from './lib/queue-policy.mjs';
import { goalShapes } from './lib/plan-shapes.mjs';
import { probeEvidence, describeEvidence } from './lib/object-review-io.mjs';
import { objectProbes } from './lib/object-probes.mjs';
import { verdict as objectVerdict, best, usable, passable, easeBig } from './lib/object-rounds.mjs';
import { execSync, execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync, unlinkSync, rmSync, symlinkSync, copyFileSync } from 'node:fs';
import { cpus } from 'node:os';
import { ideasOf } from './lib/plan-rules.mjs';
import { resolve as resolvePath, dirname, join } from 'node:path';

const BRANCH = process.env.QWEN_BRANCH || 'claude/project-thread-qtx77d', Q = 'plans/qwen/queue', D = 'plans/qwen/done', L = 'plans/qwen/logs', LOOP = 'plans/qwen/loop';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(k);
const once = has('--once'), every = Number(arg('--every', '60')) * 1000;
// agents share one model and one CPU, so each is slower: every time limit is stretched by this (set for each agent below)
const SLOW = Math.max(1, Number(process.env.QWEN_SLOW) || 1);
const ROUNDS = Number(arg('--rounds', '4')), REVIEWS = Number(arg('--reviews', '2')), PLAN = Number(arg('--plan-minutes', '120')) * 60000 * SLOW;
// the models brad can run (scripts/qwen-models.json): pi flags, repair-round thinking, minutes per round. Repair rounds
// (round 2 on: fixing what the checks or the Opus review found) think harder: the 2026-10-16 effort tests found medium
// as good as xhigh at building from numbers but weaker at judging faults. PI_ARGS / REPAIR_THINKING / --minutes /
// --fix-minutes override the model's own settings.
const MODELS = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')), DEFAULT_MODEL = arg('--model', MODELS.default);
function modelFor(name) {   // re-read each time: a model added after the watcher started (and pulled) is found
  let all = MODELS; try { all = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')); } catch {}
  const m = Object.hasOwn(all.models,name) && all.models[name];
  if (!m) return { error: `no model "${name}" in scripts/qwen-models.json (there: ${Object.keys(all.models).join(', ')})` };
  if (!process.env.PI_ARGS && /FILL-ME/.test(m.pi)) return { error: `model "${name}" has no pi flags yet (FILL-ME in scripts/qwen-models.json)` };
  const n = (k, d) => Number(arg(k, d));
  return { name, label: process.env.PI_ARGS ? `custom (PI_ARGS)` : m.label ?? name, pi: process.env.PI_ARGS ?? m.pi,
    repair: process.env.REPAIR_THINKING ?? m.repairThinking ?? 'xhigh', first: n('--minutes', m.minutes ?? 30) * 60000, later: n('--fix-minutes', m.fixMinutes ?? 15) * 60000 };
}
const planModel = (plan) => plan.match(/^Model:\s*(\S+)/m)?.[1] ?? DEFAULT_MODEL;
const REVIEWER = arg('--reviewer', process.env.REVIEWER || 'opus'), REVIEW_LOCAL_MODEL = arg('--review-model', null);
const planReviewer = (plan) => (plan.match(/^Reviewer:\s*(\S+)/m)?.[1] ?? REVIEWER).toLowerCase() === 'local' ? 'local' : 'opus';
const WIN = process.platform === 'win32', CLAUDE = process.env.CLAUDE_CMD || findClaude(), MODEL = process.env.REVIEW_MODEL || 'opus', EFFORT = process.env.REVIEW_EFFORT || 'high';
const runtime = ['qwen-watch.mjs','lib/queue-policy.mjs','lib/launch-local.mjs','lib/plan-shapes.mjs',
  'lib/plan-rules.mjs','lib/object-probes.mjs','lib/object-review-io.mjs','lib/idea-stage.mjs','lib/object-rounds.mjs'].map(f => new URL(f, import.meta.url));
const fingerprint = () => runtime.map(f => readFileSync(f,'utf8')).join('\0');
const SELF_TEXT = fingerprint();
// Existing calls use only space-separated switches and double-quoted literal arguments.
const gitArgs = (...args) => execFileSync('git', args, {encoding:'utf8', maxBuffer:32 << 20, stdio:['ignore','pipe','pipe']}).trim();
const git = c => gitArgs(...c.match(/"[^"]*"|[^ ]+/g).map(x => x.replace(/^"|"$/g, '')));
const connectionLost = r => r.code !== 0 && /ECONNREFUSED|ECONNRESET|Connection error|fetch failed|ENOTFOUND|model server is not answering/i.test(r.out);
const sessionSuffix = () => randomBytes(5).toString('hex');
const log = (m) => console.log(`[${new Date().toLocaleTimeString()}] ${m}`);
const tail = (s, n) => s.split(/\r?\n/).slice(-n).join('\n'), mins = (ms) => (ms / 60000).toFixed(1), bare = (n) => n.replace(/\.md$/, '');

// Claude Code: CLAUDE_CMD, else `claude` when the shell finds it, else where its installers put it on Windows (the native
// installer's %USERPROFILE%\.local\bin\claude.exe, npm's %APPDATA%\npm\claude.cmd), which a window opened by
// double-clicking may not have on its PATH.
function findClaude() {
  if (!WIN) return 'claude';
  try { const w = execSync('where claude', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().split(/\r?\n/).map((x) => x.trim()).filter(Boolean); const exe = w.find((x) => /\.exe$/i.test(x)); if (exe || w.length) return exe ?? 'claude'; } catch {}
  const home = process.env.USERPROFILE ?? '', app = process.env.APPDATA ?? '', local = process.env.LOCALAPPDATA ?? '';
  for (const c of [`${home}\\.local\\bin\\claude.exe`, `${local}\\Programs\\claude\\claude.exe`, `${app}\\npm\\claude.cmd`]) if (c.length > 12 && existsSync(c)) return c;
  return 'claude';
}
// One child process at a time; a timeout or Ctrl+C ends it and everything it started (on Windows, the tree under the
// child process for pi or claude). Prompts go through a file or stdin.
let child = null;
function run(cmd, args, { ms = 15 * 60000, input = null, env = process.env } = {}) {
  return new Promise((ok) => {
    const t0 = Date.now(), out = [];
    let timedOut = false, p;
    try { p = spawnLocal(cmd, args, { env, detached: !WIN, stdio: [input == null ? 'ignore' : 'pipe', 'pipe', 'pipe'] }); } catch (e) { ok({ code: null, out: e.message, error: e.message, ms: 0 }); return; }
    child = p;
    p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => out.push(d));
    if (input != null) { p.stdin.on('error', () => {}); p.stdin.end(input); }
    const timer = setTimeout(() => { timedOut = true; kill(p); }, ms * SLOW);
    p.on('error', (e) => out.push(Buffer.from(`\n${e.message}\n`)));
    p.on('close', (code, signal) => { clearTimeout(timer); child = null; ok({ code, signal, timedOut, out: Buffer.concat(out).toString('utf8'), ms: Date.now() - t0 }); });
  });
}
function kill(p) {
  if (!p?.pid || p.exitCode != null) return;
  try { if (WIN) execSync(`taskkill /pid ${p.pid} /T /F`, { stdio: 'ignore' }); else process.kill(-p.pid, 'SIGTERM'); } catch { try { p.kill(); } catch {} }
}
const agents = new Map();   // running agents: task name -> { proc, slot }
process.on('SIGINT', () => { for (const a of agents.values()) kill(a.proc); if (child) { log('Ctrl+C: stopping the running agent'); kill(child); } process.exit(130); });

// pi gets the prompt as an @file; the session (every turn and tool run, timed) goes to .cache/pi-sessions/<plan>[-rN]/
function runPi(name, round, prompt, ms, M) {
  mkdirSync('.cache', { recursive: true });
  writeFileSync('.cache/qwen-prompt.md', prompt);
  const sd = `.cache/pi-sessions/${bare(name).slice(0,40)}-${sessionSuffix()}`;
  const task = existsSync(`${Q}/${name}`) ? readFileSync(`${Q}/${name}`, 'utf8') : '';
  const blind = blindPatterns(task).map(p => p.source);
  const env = {...process.env, JP_BLIND:JSON.stringify(blind), JP_MODEL:M.name ?? ''};
  if (blind.length && !existsSync('scripts/pi/jp-tools.ts')) throw Error('blind guard extension absent');
  // the JP-app tools (check_goals, measure, try_value: scripts/pi/jp-tools.ts) ride along with every run
  const extra = M.pi.split(' ').filter(Boolean);
  if (round > 1 && M.repair) { const i = extra.indexOf('--thinking'); if (i >= 0) extra[i + 1] = M.repair; else extra.push('--thinking', M.repair); }
  const tools = existsSync('scripts/pi/jp-tools.ts') && !extra.some((a) => a.includes('jp-tools')) ? ['--extension', 'scripts/pi/jp-tools.ts'] : [];
  // the JP-app skills (scripts/pi/skills/*/SKILL.md): pi lists them by name and Qwen reads one when its job comes up
  const skills = existsSync('scripts/pi/skills') && !extra.some((a) => a.includes('pi/skills')) ? ['--skill', 'scripts/pi/skills'] : [];
  const args = [...extra, ...tools, ...skills, '--session-dir', sd, '-p', '@.cache/qwen-prompt.md', 'Go.'];
  // the loop breaker: while pi runs, read its session; the same check failing the same way 4 times in a row, or a crash
  // in our own code twice, ends the round at once (it was going nowhere), not 30 minutes later
  let stuck = null;
  const watch = setInterval(() => { try { stuck = stuck ?? stuckIn(sd); if (stuck && child) { log(`${name}: ${stuck.why}: stopping this round`); kill(child); } } catch {} }, 20000);
  return run(process.env.PI_CMD || 'pi', args, { ms, env }).then((r) => {
    clearInterval(watch); if (!stuck) { try { stuck = stuckIn(sd); } catch {} }
    if (connectionLost(r)) throw new Error(SERVER_DOWN);
    if (r.error || (r.code != null && r.code < 0)) throw new Error('pi launch failed: ' + r.out);
    const again = !!stuck && STUCK.get(name) === stuck.sig; if (stuck) STUCK.set(name, stuck.sig);
    return { ...r, sd, args: args.slice(0, -5), stuck: stuck?.why ?? null, stuckLines: stuck?.lines ?? [], stuckAgain: again };
  });
}
const STUCK = new Map();
const CHECK_TOOLS = /^(check_goals|plan_check|plan_lint|motion|seat|review_numbers|kit_try|nudge|guess_meaning)$/i, CHECK_CMD = /\bnode(\.exe)?\s+"?(\.[\\/])?scripts[\\/](inspect|plan-check|plan-lint|object-verify|object-check|motion|seat|qtool|probe)\.mjs/;
// a tool result that is a check: its FAIL / ERROR / SHAPE lines are its signature
function stuckIn(sd) {
  if (!existsSync(sd)) return null;
  const f = readdirSync(sd).filter((x) => x.endsWith('.jsonl')).sort().at(-1); if (!f) return null;
  const sigs = [], calls = {};
  for (const l of readFileSync(`${sd}/${f}`, 'utf8').split(/\r?\n/)) {
    let r; try { r = JSON.parse(l); } catch { continue; }
    const m = r?.message;
    if (m?.role === 'assistant') for (const c of m.content ?? []) if (c?.type === 'toolCall') calls[c.id] = c;
    if (m?.role !== 'toolResult') continue;
    // only results of checks count (a file read that shows an old report's FAIL lines is not a check)
    const call = calls[m.toolCallId] ?? {}, tool = call.name ?? m.toolName ?? '', cmd = String(call.arguments?.command ?? '');
    if (!(CHECK_TOOLS.test(tool) || (/^bash$/i.test(tool) && CHECK_CMD.test(cmd)))) continue;
    const text = typeof m.content === 'string' ? m.content : (m.content ?? []).map((c) => c.text ?? '').join('\n');
    const tc = toolCrash(text);
    if (tc) { sigs.push({ sig: `crash ${tc}`, lines: [tc], crash: true }); continue; }
    const lines = text.split(/\r?\n/).filter((x) => /^\s*(FAIL|FIX|ERROR|SHAPE|BRIEF ERROR)\b/.test(x)).map((x) => x.trim());
    const at = Date.parse(r.timestamp ?? '') || 0;
    if (lines.length) sigs.push({ sig: lines.sort().join('\n'), lines, at });
    else sigs.push({ sig: 'pass', lines: [] }); // any later checker ends the no-check timer
  }
  const last = sigs.at(-1); if (!last || last.sig === 'pass') return null;
  // after a failing check, 12 minutes with no check at all: it is reading our code or writing its own tools, not fixing
  if (!last.crash && last.at && Date.now() - last.at > 12 * 60000) return { sig: `quiet ${last.sig}`, lines: last.lines, why: `no check run for ${Math.round((Date.now() - last.at) / 60000)} min after a failing one (${last.lines[0].slice(0, 160)})` };
  const run = sigs.slice().reverse().findIndex((x) => x.sig !== last.sig), same = run < 0 ? sigs.length : run;
  if (last.crash && same >= 2) return { sig: last.sig, lines: last.lines, why: `the same crash in our code twice (${last.lines[0].slice(0, 160)})` };
  if (!last.crash && same >= 4) return { sig: last.sig, lines: last.lines, why: `the same ${last.lines.length} failing line${last.lines.length > 1 ? 's' : ''} ${same} checks in a row (${last.lines[0].slice(0, 160)})` };
  return null;
}
const skillsFor = (plan) => { const m = plan.match(/^Skills:\s*(.+)$/m); return m ? ` Before you start, read the SKILL.md of each skill the plan names (${m[1].trim()}); read any other listed skill when its job comes up.` : ' Read a listed skill (scripts/pi/skills) when its job comes up.'; };
const firstPrompt = (name, plan = '') => `Read plans/qwen/README.md (your standing rules), plans/qwen/CHEATSHEET.md (how to build a scene and use your tools check_goals, measure, try_value, motion, seat and review_numbers: numbers instead of pictures), your skill animate-beats (every scene moves: it says how to turn the plan's beats into code and keep the loop smooth) and then the plan plans/qwen/queue/${name}, and do exactly what the plan says.${skillsFor(plan)} Before your report, run the motion tool and check every beat of the plan against its timeline, and the seat tool for what the learner sees (skill read-from-the-seat). Finish with your report in plans/qwen/done/${name}, committed, as the rules say. Do not push.\n`;
const fixPrompt = (name, round, why, plan = '', notes = '') => `Read plans/qwen/README.md (your standing rules), plans/qwen/CHEATSHEET.md (your tools: measure the things a FAIL names before changing a number), your skill fix-a-failing-goal${/SNAP|moves smoothly|FAIL .*\b(moves|turns|still)\b/.test(why) ? ', your skill animate-beats (a snap or a motion goal failed)' : ''}${/FAIL (nothing slides|the body works|tools go and come back|joints move|alive:)|FAIL .*(above the floor \(lowest|back-and-forth stroke|over the [a-z]+ at worst)/.test(why) ? ', your skills act-it-out and pose-a-person (a realism or body check failed: how things are pushed, how the body joins in, strokes come back, a.alive, elbows and necks)' : ''}${/FAIL .*(% seen|apart on the picture|overlap on the picture|under the|lined up|spread [xyz]|flat sheet)/.test(why) ? ', your skill read-from-the-seat (a seat goal failed: use the seat tool)' : ''}, and the plan plans/qwen/queue/${name}.${skillsFor(plan)} You already worked on this plan (your commits and your report plans/qwen/done/${name}, if it is there). This is round ${round}. The watcher checked your work, and this is what is still wrong:\n\n${why}\n\n${notes ? `${notes}\n\n` : ''}Fix exactly these, in the files the plan lets you change, in the plan's style. Run the checks again as the rules say (with the goals file when the plan has one). Commit the code as "Qwen: ${bare(name)} round ${round}". Then add a section "## Round ${round}" at the end of your report (create the report as the rules say if it is missing): what you changed, and the real Goals lines of your last inspect run. Commit the report. Do not push, and never edit the goals file or the plan.\n`;

// the watcher's own checks, after Qwen stops: npm test, then the goals (numbers only)
// A planning task (a queue file with "Task: plan"): Qwen writes a plan, goals and a layout for a card, as Opus does
// (plans/haiku/PLANNING.md), and checks them with plan-check; nobody builds anything. Output: the files the task names.
const planTaskPrompt = (name, minutes = 30) => `Read plans/qwen/README.md (your standing rules), then the skill plan-a-card (how to plan, the checks, and the kit facts plans got wrong before), then the task plans/qwen/queue/${name}, and do exactly what it says: you are the planner this time, not the builder. Write no scene code. Work in the skill's four stages (story and beats; layout checked with the tool plan_check; goals from the checked numbers; code notes), each checked before the next. Try any kit call you are unsure of with the tool kit_try. Before you commit, the tool plan_lint must show 0 errors and plan_check no FAIL, no TOO FAR reach, no snap. You have about ${minutes} minutes: write every output file early (rough is fine) and commit, then improve them; never tune numbers by hand: once 4 goals or fewer fail, the tool nudge clears them, and what it cannot clear needs another staging or goal; say in plan.md what still fails and why. Finish with the files the task asks for, committed. Do not push.\n`;
const planFixPrompt = (name, why) => `Round 2 of the planning task plans/qwen/queue/${name} (read it again; the skill plan-a-card too). The watcher checked your files and found these problems:\n\n${why}\n\nFix the plan, goals and layout (all three must keep agreeing), run plan-lint and plan-check again until plan-lint shows 0 errors and plan-check no FAIL (once 4 goals or fewer fail, call the tool nudge instead of tuning numbers by hand), update your report, and commit. Write no scene code. Do not push.\n`;
// files a blind task may not open: each "Blind:" pattern (a regular expression) against every path or command Qwen used
function peeks(sd, plan, own = '') {
  const pats = blindPatterns(plan);
  if (!pats.length) return [];
  const files = existsSync(sd) ? readdirSync(sd).filter((x) => x.endsWith('.jsonl')) : [];
  if (!files.length) return ['missing audit log'];
  return [...new Set(files.flatMap((f) => peeked(readFileSync(`${sd}/${f}`, 'utf8'), pats, own)))];
}
// A fresh judge for the plan's ideas: a short pi session that sees only the card's word and meaning and the three
// ideas (no scores, no pick, no reasons), and scores each 0-3 on instant / story / life / new / sense. The planner
// grades its own ideas kindly (091: a dog waiting for a bus scored 3 on everything). Problems when the plan's pick is
// not the judge's best (by 2 or more) or the judge gives it sense 0-1.
async function judgeIdeas(md, card, M, say, rec, only = false) {
  const plan = readFileSync(md, 'utf8'), { pick, ideas } = ideasOf(plan);
  if (ideas.length < 3 || !Number.isFinite(pick)) return [];
  const c = existsSync(`content/cards/${card}.json`) ? JSON.parse(readFileSync(`content/cards/${card}.json`, 'utf8')) : {};
  const word = c.word ?? c.kanji ?? card;
  const text = `You judge ideas for a short looping 3D animation on a flash card that teaches a child the Japanese word ${word} (${c.primaryReading ?? ''}), meaning "${c.meaning ?? ''}". A child who has never seen the word must get the meaning from the animation alone, at a glance. Use no tool and read no file: judge only the text below.

${ideas.map((i) => `Idea ${i.n}: ${i.body.replace(/\s+/g, ' ')}`).join('\n\n')}

Score each idea 0-3 on:
- instant: a child gets the meaning at a glance
- story: something changes (a start, a turn, a payoff)
- life: someone or something reacts (a jump, a wag, a glance)
- new: not just a person standing and doing the plain action
- sense: every actor does what it would really do, for a reason a child knows (a cat does not read a newspaper; a fish does not climb a tree for an apple). 0 = the situation makes no sense in real life.
Be strict and honest; do not favour any idea for its position. End with one line of JSON:
{"scores": [{"idea": 1, "instant": 0, "story": 0, "life": 0, "new": 0, "sense": 0, "why": "<one sentence on its weakest point>"}, ...]}
`;
  const tok = Math.random().toString(36).slice(2, 10), pf = `.cache/judge-${tok}.md`, sd = `.cache/judge-session-${tok}`;
  mkdirSync('.cache', { recursive: true }); writeFileSync(pf, text);
  const r = await run(process.env.PI_CMD || 'pi', [...M.pi.split(' ').filter(Boolean), '--session-dir', sd, '-p', `@${pf}`, 'Go.'], { ms: 5 * 60000 });
  try { rmSync(pf, { force: true }); rmSync(sd, { recursive: true, force: true }); } catch {}
  let v = null;
  for (let end = r.out.lastIndexOf('}'); end >= 0 && !v; end = r.out.lastIndexOf('}', end - 1)) {
    let depth = 0;
    for (let i = end; i >= 0; i--) { if (r.out[i] === '}') depth++; else if (r.out[i] === '{' && --depth === 0) { try { const x = JSON.parse(r.out.slice(i, end + 1)); if (x?.scores) v = x; } catch {} break; } }
  }
  if (connectionLost(r)) throw Error(SERVER_DOWN);
  if (r.code !== 0 || r.timedOut || !validScores(v?.scores, ideas)) throw Error('idea judge incomplete, keep plan unchanged');
  const K = ['instant', 'story', 'life', 'new', 'sense'], tot = (x) => K.reduce((s, k) => s + (Number(x[k]) || 0), 0);
  const sc = v.scores.filter((x) => ideas.some((i) => i.n === Number(x.idea)));
  const lines = sc.map((x) => `idea ${x.idea}: ${K.map((k) => `${k} ${x[k]}`).join(', ')} = ${tot(x)} (${x.why ?? ''})`);
  rec.push('Idea judge (fresh session, ideas only):', ...lines.map((l) => `- ${l}`)); say(`idea judge: ${lines.join(' | ')}`);
  if (only) return sc;
  const mine = sc.find((x) => Number(x.idea) === pick), ok = sc.filter((x) => Number(x.sense) >= 2), best = ok.sort((a, b) => tot(b) - tot(a))[0];
  const probs = [];
  if (mine && Number(mine.sense) <= 1) probs.push(`idea judge: a fresh judge who saw only your three ideas gave your pick, idea ${pick}, sense ${mine.sense} ("${mine.why ?? ''}"): its actors do something they would not really do. Rework the idea so every actor has a real-life reason (or pick another), rescore it in ## Ideas, and change the plan to match`);
  else if (mine && mine.instant < 2) probs.push('idea judge: the chosen action is unclear. Show a visible before, change and result. ' + (mine.why ?? ''));
  else if (mine && best && Number(best.idea) !== pick && tot(best) >= tot(mine) + 2) probs.push(`idea judge: a fresh judge who saw only your three ideas scored idea ${best.idea} ${tot(best)} and your pick, idea ${pick}, ${tot(mine)} (${lines.join('; ')}). Plan idea ${best.idea}, or improve idea ${pick} where the judge found it weak and say how in ## Ideas`);
  return probs;
}
// "Task: object": Qwen makes ONE object for the library (src/effects/pieces/objects/<Object>.js), nothing else: it builds,
// looks at its own pictures (scripts/object-check.mjs) and refines; then the watcher measures it (size, resting, draw
// calls) and asks a picture question with the word hidden (scripts/probe.mjs, the object turning); up to 3 rounds.
// Lines: Object, Card (whose sky and light), Size "x y z" (u), Budget (draw calls), Yaw (as scenes will show it), Probe
// (picture questions: what it is, and yes/no questions about its tells), Opts (a state, e.g. {"on":1}: checked too and
// must change how it looks).
// Did Qwen open the views picture after its last change to the object? (pi's session: tool calls in order)
function looked(sd, obj) {
  if (!existsSync(sd)) return null;
  let lastEdit = -1, lastLook = -1, n = 0;
  const mine = new RegExp(`objects[\\\\/]+${obj}\\.js`), pic = new RegExp(`object[\\\\/]+${obj}[\\\\/]+views\\.png`);
  for (const f of readdirSync(sd).filter((x) => x.endsWith('.jsonl')).sort()) for (const l of readFileSync(`${sd}/${f}`, 'utf8').split(/\r?\n/)) {
    let r; try { r = JSON.parse(l); } catch { continue; }
    for (const c of Array.isArray(r?.message?.content) ? r.message.content : []) if (c?.type === 'toolCall') {
      n++; const a = String(c.arguments?.path ?? c.arguments?.file_path ?? '');   // the file the call names, not its text
      if (/^(write|edit)$/i.test(c.name ?? '') && mine.test(a)) lastEdit = n;
      if (/^read$/i.test(c.name ?? '') && pic.test(a)) lastLook = n;
    }
  }
  return { edited: lastEdit >= 0, ok: lastLook > lastEdit };
}
const objectPrompt = (name, obj, check, minutes) => `Read plans/qwen/README.md (your standing rules), then the skill make-an-object, then the task plans/qwen/queue/${name}. You make ONE object, ${obj}, in the file src/effects/pieces/objects/${obj}.js (a stub is there) and nothing else: no scene, no plan, no other file except your report. Read the task's probes. Sketch the silhouette, fixed support, and one measurable feature at the named view. Build, run \`${check}\` for the plain AND option state, and open the resulting views for each. Check the main outline at the card view and each detail at its assigned angle. Change geometry only for a named defect and record the measured before/after. After a clean final check, open the final pictures and stop editing. The watcher repeats that same measurement, then runs the blind shuffled questions (what it is: from the card view only; a part: from six sides if the card view does not show it), then a blind five-view description and comparison. A tool error needs a rerun on unchanged geometry. You have about ${minutes} minutes: get a first version committed early. Finish with a short report in plans/qwen/done/${name} (what the object is made of, the last check lines, what still looks wrong) and commit. Do not push.\n`;
const objectFixPrompt = (name, obj, check, why) => `Next round of the object task plans/qwen/queue/${name} (read it again, and the skill make-an-object). The watcher checked src/effects/pieces/objects/${obj}.js and found:\n\n${why}\n\nFix only what is named above and keep what already works (only that file), run \`${check}\` and look at the picture after each change, update your report plans/qwen/done/${name}, and commit. Do not push.\n`;
// a small real-size thing (a cup is 0.05u) is drawn bigger in its pictures and questions: its longest side about 0.4u
// and a big one (a bus is 5.8u) smaller, its longest side about 1u, or the picture questions crop it to a wheel
const showFor = (sz) => { const m = Math.max(...sz.filter((x) => x > 0)); return m > 0 && m < 0.25 ? Math.round(0.4 / m * 2) / 2 : m > 1.2 ? Math.max(0.05, Math.round(1 / m * 20) / 20) : 1; };
// -> { odd: [it looks like something else], parts: [a part left out, or drawn so it reads as something odd] }. Both
// halves of one badly drawn part ("missing: the handle", "has a fin on top") are about that part, not what the thing is.
async function describeObject(name, obj, M, n, rec, say) {
  const dr = await run(process.execPath, ['scripts/describe-object.mjs', obj, '--brief', `${Q}/${name}`, '--model', M.name, '--out', `plans/qwen/objects/out/${obj}-r${n}-describe`], { ms: 12 * 60000 });
  if (/not answering/.test(dr.out)) return SERVER_DOWN;
  const dl = dr.out.split(/\r?\n/).filter((l) => /^## Describe|^\s+(seen|odd|FAIL)/.test(l)); rec.push('```', ...dl, '```');
  say(dl[0]?.replace(/^## /, '') ?? `describe it: no result (exit ${dr.code})`);
  if (!describeEvidence(dr)) return { toolError: `NOT DONE: evaluation incomplete for ${obj}: rerun describe on the same views (${tail(dr.out, 4)})` };
  const said = (dl[0].match(/: "(.*)"\)$/) ?? [])[1] ?? '?', fails = dl.filter((l) => /^\s+FAIL/.test(l)).map((l) => l.trim().replace(/^FAIL /, ''));
  const line = (l) => `describe it: a fresh model looked at your five views without the brief, said "${said}", and comparing that with the brief found it ${l}. Make the part look like what the brief means, the way a picture book draws it (read the brief's words as a child would see the real thing, not literally)`;
  const other = (l) => /^looks like something else:/.test(l);
  return { odd: fails.filter(other).map(line), parts: fails.filter((l) => !other(l)).map(line) };
}
// What the checks learned about an object goes into the build that waits for it (its queue file is <build>-obj-<name>.md)
function noteForBuild(name, obj, soft, notes) {
  const f = `${Q}/${name.replace(/-obj-.*$/, '.md')}`, short = soft.map((l) => l.match(/FAIL (.*?): asked/)?.[1] ?? l.match(/found it (.*?)\. Make the part/)?.[1] ?? 'a part');
  const lines = [...notes, ...short.map((g) => `"${g}" is not right on it yet: don't build the action on that part.`)];
  if (!lines.length || !/-obj-/.test(name) || !existsSync(f)) return;
  writeFileSync(f, `${readFileSync(f, 'utf8').trimEnd()}\n\n## Notes from the ${obj} check\n\n${lines.map((l) => `- ${l}`).join('\n')}\n`);
  git(`add ${f}`); git(`commit -q -m "Notes from the ${obj} check for ${bare(f.split('/').pop())}"`);
}
async function objectTask(name, plan, M, t0, base, rec, say) {
  const val = (k) => plan.match(new RegExp(`^${k}:[ \\t]*(.+?)[ \\t]*$`, 'm'))?.[1]?.trim();
  const obj = val('Object'), card = val('Card') ?? 'w1523940', size = val('Size'), budget = val('Budget') ?? '4', yaw = val('Yaw') ?? '0', probe = val('Probe'), opts = val('Opts');
  // Real: its real size in metres (the library keeps it; scenes place it at 1 m = 0.53u, the size it is built at);
  // Show: small real-size things (a cup) are drawn k times bigger in the pictures and questions, never in the numbers
  const real = val('Real'), show = val('Show') ?? '1';
  if (!obj || /^(con|prn|aux|nul|com[1-9]|lpt[1-9]|constructor)$/i.test(obj) || !/^[a-z][a-z0-9-]*$/.test(obj)) return 'NOT DONE: the task needs "Object: <name>" (lowercase letters, digits, -)';
  if (opts) { try { JSON.parse(opts); } catch { return 'NOT DONE: the task\'s "Opts:" line is not JSON'; } }
  const verifyArgs = ['scripts/object-verify.mjs', `${Q}/${name}`];
  const preflight = await run(process.execPath, [...verifyArgs, '--lint'], { ms: 30000 });
  if (preflight.code !== 0) return `NOT DONE: fix the object task: ${tail(preflight.out, 4)}`;
  // read it back: a fresh model says what the brief makes it picture; words with two readings stop the task before
  // any building (scripts/read-back.mjs; only with a line "Readback: on" until it is calibrated; a read-back that can't
  // run only gets noted)
  if (/^Readback:\s*on\b/mi.test(plan)) {
    const rbk = await run(process.execPath, ['scripts/read-back.mjs', `${Q}/${name}`, '--model', M.name, '--out', `plans/qwen/objects/out/${obj}-readback`], { ms: 12 * 60000 });
    if (/not answering/.test(rbk.out)) return SERVER_DOWN;
    say(`Read back: ${rbk.code === 0 ? 'clear' : rbk.code === 1 ? 'BRIEF UNCLEAR' : `could not run (${tail(rbk.out, 1)})`}`);
    rec.push('```', rbk.out.trim(), '```');
    if (rbk.code === 1) {
      mkdirSync(D, { recursive: true }); writeFileSync(`${D}/${name}`, `# BRIEF UNCLEAR (written by qwen-watch)\n\nNothing was built: a fresh model read the brief back and found words with two readings. Fix the brief and requeue.\n\n\`\`\`\n${rbk.out.trim()}\n\`\`\`\n`);
      return `NOT DONE: brief unclear (${rbk.out.split(/\r?\n/).filter((l) => /^\s+FAIL /.test(l)).length} items; read-back in plans/qwen/objects/out/${obj}-readback)`;
    }
  }
  const file = `src/effects/pieces/objects/${obj}.js`, idx = 'src/effects/pieces/objects/index.js', fn = `obj_${obj.replace(/-/g, '_')}`;
  if (!existsSync(file) || !readFileSync(idx, 'utf8').includes(`OBJECTS['${obj}']`)) {
    if (!existsSync(file)) writeFileSync(file, `// ${obj}: made by the object task ${name} (replace this stub)\nimport * as THREE from 'three';\nimport { solidProp } from '../kit-rig.js';\nimport { G } from '../shape-kit.js';\nimport { S, P, decal } from '../object-parts.js';\n\nexport default function build(u, opts = {}) {\n  return solidProp([[G.box(0.3 * u, 0.1 * u, 0.1 * u, 0, 0.05 * u, 0), 0x888888]]);\n}\n`);
    const ix = readFileSync(idx, 'utf8');
    if (!ix.includes(`OBJECTS['${obj}']`)) writeFileSync(idx, `${ix.trimEnd()}\nimport ${fn} from './${obj}.js'; OBJECTS['${obj}'] = ${fn};\n`);
    git(`add ${file} ${idx}`); git(`commit -q -m "Object task ${bare(name)}: stub for ${obj}"`);
  }
  // into the library's list for planners (what it is, its size), when the task says what it is
  const library = () => {
    const what = val('What'), lf = 'src/effects/pieces/objects/library.json';
    if (what && size && existsSync(lf) && !/^Library:\s*no\b/m.test(plan)) { const lib = JSON.parse(readFileSync(lf, 'utf8')); lib[obj] = { what, size: size.split(/[\s,]+/).map(Number), ...(real ? { real: real.split(/[\s,]+/).map(Number), k: 1 } : {}), ...(opts ? { opts: JSON.parse(opts) } : {}) }; writeFileSync(lf, JSON.stringify(lib, null, 1) + '\n'); git(`add ${lf}`); if (git('diff --cached --name-only')) git(`commit -q -m "Object library: ${obj} (${bare(name)})"`); }
  };
  const check = `node scripts/object-verify.mjs "${Q}/${name}"`;
  let why = null, outcome = null; const blindO = [], tries = [];
  const goesAhead = (n, soft, notes) => { noteForBuild(name, obj, soft, notes); return `OBJECT DONE (round ${n})${soft.length ? ` (went ahead, ${soft.length} part${soft.length > 1 ? 's' : ''} not clear, see its notes)` : ''}`; };
  const describe = () => describeObject(name, obj, M, tries.length, rec, say);
  for (let round = 1; round <= 3 && !outcome; round++) {

    if (Date.now() - t0 > PLAN) { outcome = `NOT DONE: the task's ${mins(PLAN)} min are used`; break; }
    say(`## Round ${round}: Qwen ${round === 1 ? 'makes' : 'fixes'} the ${obj}`);
    const r = await runPi(name, round, round === 1 ? objectPrompt(name, obj, check, Math.round(M.first / 60000)) : objectFixPrompt(name, obj, check, why), round === 1 ? M.first : M.later, M);
    if (r.stuck) say(`Watcher: stopped Qwen's round early: ${r.stuck}`);
    // "Blind: <regex>": files this object task must not open (an A/B test's other version)
    const seenO = peeks(r.sd, plan, name); if (seenO.length) { blindO.push(...seenO); say(`Watcher: BLIND BROKEN: Qwen opened ${seenO.join(', ')}`); }
    if (r.stuckAgain) { commitLeftovers('Stuck task ' + name); guard(name,base); outcome = `NOT DONE: stuck twice on the same thing: ${r.stuckLines.join(' / ').slice(0, 300)}`; break; }
    mkdirSync(L, { recursive: true }); mkdirSync(D, { recursive: true });
    const status = r.timedOut ? 'timed out' : r.code ?? r.signal ?? r.error, sfx = round > 1 ? `-r${round}` : '';
    writeFileSync(`${L}/${bare(name)}${sfx}.log`, `model ${M.name} (${M.label}): pi ${r.args.join(' ')}\npi exit ${status} after ${mins(r.ms)} min\n\n${r.out.trim()}\n`);
    rec.push(`pi (${M.name}): ${status} after ${mins(r.ms)} min.`);
    if (!existsSync(`${D}/${name}`)) writeFileSync(`${D}/${name}`, `# NOT DONE (written by qwen-watch)\n\npi ended (${status}) after ${mins(r.ms)} min without a report.\n`);
    commitLeftovers(`Qwen (${M.name}): ${name}: round ${round} pi log and anything left uncommitted`);
    const g = guard(name, base); if (g) say(`Watcher: ${g}.`);
    if (r.code !== 0 && !r.stuck && !r.timedOut) return 'NOT DONE: object process failed';
    // the watcher's own checks: the numbers, then the picture question (the object turning, the word hidden)
    const t = { round, src: readFileSync(file, 'utf8'), measured: [], hard: [], soft: [], odd: [], notes: [], asked: false }; tries.push(t);
    const measured = await run(process.execPath, verifyArgs, { ms: 11 * 60000 });
    rec.push('```', measured.out.trim(), '```');
    t.measured = measured.out.split(/\r?\n/).filter(l => l.startsWith('FIX '));
    if (measured.timedOut || (measured.code !== 1 && measured.code !== 0) ||
        (measured.code === 1 && !t.measured.length) || (measured.code === 0 && !/^VERIFY COMPLETE:/m.test(measured.out)))
      return `NOT DONE: evaluation incomplete for ${obj}: ${tail(measured.out, 4)}`;
    // did it look at its own pictures after its last change? (said along with a real problem; no round of its own)
    const lk = looked(r.sd, obj); let lookProb = null;
    if (lk?.edited && !lk.ok) { say('Watcher: Qwen did not open views.png after its last change'); lookProb = `you did not open .cache/object/${obj}/views.png after your last change to ${file}: run \`${check}\`, open the picture with your read tool, and check every line of the task's "What it must have" against each view`; }
    if (!t.measured.length) {
      if (probe) {
        const pq = await objectProbes({ run, tail, SERVER_DOWN }, obj, card, yaw, probe, M, round, rec, say, Number(show) || 1, opts ? JSON.parse(opts) : null);
        if (pq === SERVER_DOWN) return SERVER_DOWN;
        if (pq.toolError) return `NOT DONE: evaluation incomplete for ${obj}: ${pq.toolError}`;
        Object.assign(t, pq);
      }
      t.asked = true;
    }
    // "describe it": a fresh model says in its own words what the five views show, a second one compares that with this
    // brief (a literal builder drew a clock's "hands" as human hands and every multiple-choice question still passed)
    if (objectVerdict(t, round) !== 'again') {
      const d = await describe(); if (d === SERVER_DOWN) return SERVER_DOWN; if (d.toolError) return d.toolError;
      t.odd = d.odd; t.soft.push(...d.parts); t.described = true;
    }
    const v = objectVerdict({ ...t, hard: [...t.hard, ...t.odd] }, round);
    const probs = [...t.measured, ...t.hard, ...t.odd, ...t.soft];
    if (lookProb && probs.length) probs.push(lookProb);
    commitLeftovers(`Object task ${name}: round ${round} checks`);
    if (v !== 'again' && blindO.length) return 'NOT DONE: blind broken, exclude this trial';
    if (v !== 'again') { outcome = goesAhead(round, t.soft, t.notes); library(); }
    else { why = probs.join('\n'); push(name, rec); }
  }
  // three rounds and still not clean: keep the best version tried, not the last; the card goes ahead with it when it is
  // recognised and only a part is unclear
  if (!outcome && tries.length) {
    const b = best(tries);
    if (b.src !== readFileSync(file, 'utf8')) {
      writeFileSync(file, b.src); say(`Watcher: kept round ${b.round}'s version (the best of ${tries.length})`);
      await run(process.execPath, verifyArgs, { ms: 11 * 60000 });   // its views again, for the description
    }
    if (usable(b) && !b.described) {
      const d = await describe(); if (d === SERVER_DOWN) return SERVER_DOWN; if (d.toolError) return d.toolError;
      b.odd = d.odd; b.soft.push(...d.parts);
    }
    commitLeftovers(`Object task ${name}: keep round ${b.round}'s version`);
    if (usable(b) && !blindO.length) { outcome = goesAhead(b.round, b.soft, b.notes); library(); }
    else if (passable(b) && !blindO.length) {
      const odd = [...b.hard, ...b.odd].map((l) => l.match(/the model said "([^"]+)"/)?.[1] ?? l.match(/found it (.*?)\. Make the part/)?.[1]).filter(Boolean).slice(0, 2);
      noteForBuild(name, obj, b.soft, [...b.notes, `alone, a fresh model did not recognise the ${obj}${odd.length ? ` (it said: ${odd.join('; ')})` : ''}: what happens in the scene must make clear what it is.`]);
      outcome = `OBJECT DONE (round ${b.round}) (went ahead, not recognised on its own, see its notes)`;
    }
  }
  return `${outcome ?? `NOT DONE: ${why?.split('\n').length ?? 0} problems after 3 rounds`}${blindO.length ? ` (blind broken: ${[...new Set(blindO)].join(', ')})` : ''}`;
}
// A plan's objects.json (beside plan.md): each new object becomes an object task that runs before the build (the build
// waits for them), with the plan's brief, tell, details and picture questions. Returns the queue files written.
function queueObjects(objs, plan, M, build, say, blind = '') {
  const card = plan.match(/^Card:\s*(\S+)/m)?.[1], lib = existsSync('src/effects/pieces/objects/library.json') ? JSON.parse(readFileSync('src/effects/pieces/objects/library.json', 'utf8')) : {};
  const T = [0.05, 0.85, 4.9], files = [];
  for (const o of objs.filter((x) => x && !x.library && /^[a-z][a-z0-9-]*$/.test(x.name ?? '') && !lib[x.name])) {
    const f = `${bare(build)}-obj-${o.name}.md`, pf = `plans/qwen/objects/${bare(f)}.probe.json`;
    if (!taskFile(f) || existsSync(`${Q}/${f}`) || existsSync(`${D}/${f}`)) throw Error('duplicate object task ' + f);
    const probes = (o.probes ?? []).map((p) => ({ ...p, t: p.t ?? (p.choices?.length === 2 ? 0.85 : T) }));
    mkdirSync('plans/qwen/objects', { recursive: true }); writeFileSync(pf, JSON.stringify(probes, null, 1) + '\n');
    const sz = (o.size ?? []).map(Number), dets = (o.details ?? []).filter(Boolean), show = showFor(sz);
    writeFileSync(`${Q}/${f}`, `# Object task: ${o.name} (for the card ${card}, planned in ${bare(build)})

Task: object
Object: ${o.name}
Card: ${card}
Model: ${M.name}
Size: ${sz.join(' ')}
${Array.isArray(o.real) ? `Real: ${o.real.join(' ')}\n` : ''}${show !== 1 ? `Show: ${show}\n` : ''}Budget: ${o.budget ?? 3}
Yaw: ${o.yaw ?? 0}
Probe: ${pf}
${blind}${o.opts ? `Opts: ${JSON.stringify(o.opts)}\n` : ''}${o.stateCheck ? `StateCheck: ${JSON.stringify(o.stateCheck)}\n` : ''}What: ${String(o.what ?? '').replace(/\n/g, ' ')}

**You make one object and nothing else**: \`src/effects/pieces/objects/${o.name}.js\` (skill make-an-object; parts kit
\`src/effects/pieces/object-parts.js\`). No scene, no plan. Focus everything on making it read at a glance from the learner's seat.

**What it is:** ${o.what}${o.role ? ` In the card's scene: ${o.role}.` : ''}

**What it must have** (the parts a child recognises it by):
${(o.mustHave ?? []).map((x) => `- ${x}`).join('\n')}

**Tell and details:** the tell is ${o.tell}: best in the card view; at least plain from one of six sides (see the skill).${dets.length ? ` Details (right up close, seen where a person would really notice them): ${dets.join('; ')}.` : ''}

**Size:** about ${sz[0]}u long (x), ${sz[1]}u tall (y), ${sz[2]}u deep (z), within 25%. At most ${o.budget ?? 3} draw calls.${o.opts ? ` Options: ${JSON.stringify(o.opts)} (checked by object-verify).` : ''}
**Check:** \`node scripts/object-verify.mjs "${Q}/${f}"\`, then open
\`.cache/object/${o.name}/views.png\` and look at every view. After you finish, the watcher shows the object (turning) to a
model that sees only the picture and asks what it is, and yes/no questions about its tell and details.
`);
    git(`add ${Q}/${f} ${pf}`); files.push(f);
  }
  if (files.length) say(`Watcher: queued ${files.length} object task${files.length > 1 ? 's' : ''} before the build: ${files.join(', ')}`);
  return files;
}
// The ideas come first, on their own: a short session writes nine, a fresh model guesses the word from each and a fresh
// judge scores them. The best three are STAGED (stageThem below), because an idea that reads in words often stops reading
// once it stands there (2026-12-22: 雪, 戸 and 難しい).  -> { ideas, scores, why } or null (task lines "Idea: ..." are staged as they are)
const IDEAS = 9, FINAL = 3;
const wordFacts = (card) => { const c = JSON.parse(readFileSync(`content/cards/${card}.json`, 'utf8')); return { c, kind: kindOf(c.pos) }; };
async function ideaStage(name, plan, md, card, M, say, rec) {
  if (process.env.QWEN_NO_IDEA_STAGE || !card || !md) return null;
  // ideas given in the task (plans/qwen/ideas.json, written by a person or Opus for a word that got stuck): straight to staging
  const given = [...plan.matchAll(/^Idea:[ \t]*(\S[^\r\n]*)/gm)].map((m, i) => ({ n: i + 1, body: m[1].trim() })).slice(0, FINAL);
  if (given.length) { mkdirSync(dirname(md), { recursive: true }); say(`Ideas from the task: staging ${given.length}`); return { ideas: given, scores: given.map((i) => ({ idea: i.n, instant: 3, story: 2, life: 2, new: 2, sense: 3 })), verdicts: {}, hits: given.length }; }
  const { c, kind } = wordFacts(card);
  let told = '', got = null;
  for (let n = 1; n <= 2; n++) {
    const r = await runPi(name, 1, `Do ONLY this now. A flash card teaches a child the Japanese word ${c.word ?? c.kanji} (${c.primaryReading ?? ''}), meaning "${c.meaning}"${kind ? `; the word is ${kind}` : ''}. A short looping 3D animation (7-9 seconds, no text, no sound) must make a child who has never seen the word think of its meaning at a glance.

Write ${IDEAS} really different ideas to the file ${md}, with nothing else in the file, in exactly this form:
## Ideas
1. <two or three sentences>. Scores: instant 0, story 0, life 0, new 0, sense 0 = 0
2. ...
**Pick: idea 1**
(the scores and the pick stay as they are: others will score them)

Each idea says who or what acts, what changes, and the LAST thing seen, which must be the meaning itself.
- Only these can act: ${ACTORS}. No cat, bird, mouse or insect: there is no good model. At most two people or animals, unless the word is about many (everyone, a family, a class): then four to six real people, never stand-ins made of shapes.
- Snow, rain, falling leaves or petals and wind are ready-made and fill the whole scene.
- At least three ideas have no person in them.
- Things are simple shapes (boxes, discs, cylinders): no soft cloth, no drawings, no tiny details, no writing.
- A naming word: that thing itself is big, in the middle, and does something only it does. A quality: the same thing twice, or before and after, so the difference is the point. Weather fills the whole scene, not a small spot.
- Think first of what everyone pictures at once for this word (busy: a phone at the ear, work piling up, a child pulling at a sleeve). The obvious picture beats a clever story.
- Do not write the word or its meaning in an idea.
No layout, no code, no report, no commit: write the file and stop. Read no other file.${told}`, Math.min(M.first, 8 * 60000), M);
    rec.push(`pi, ideas only (${M.name}): ${r.timedOut ? 'timed out' : r.code ?? r.signal ?? r.error} after ${mins(r.ms)} min.`);
    const { ideas } = existsSync(md) ? ideasOf(readFileSync(md, 'utf8')) : { ideas: [] };
    if (ideas.length < 3 || new Set(ideas.map((i) => i.n)).size !== ideas.length) { say('Ideas first: no usable list of ideas; planning goes on without it'); return got; }
    const g = await run(process.execPath, ['scripts/guess.mjs', card, '--ideas', md, '--model', M.name, '--quick', '--jobs', '3'], { ms: 15 * 60000 });
    if (/not answering/.test(g.out)) throw Error(SERVER_DOWN);
    const v = ideaVerdicts(g.out), scores = await judgeIdeas(md, card, M, say, rec, true), top = finalists(ideas, v, scores, FINAL), hits = ideas.filter((i) => v[i.n]?.verdict === 'GUESSED').length;
    say(`Ideas first (try ${n}): ${hits} of ${ideas.length} ideas say the word; staging ideas ${top.map((i) => i.n).join(', ')}`); rec.push(...settle(ideas, v, scores).why.map((w) => `- ${w}`));
    // (a second try that is no better doesn't replace the first)
    if (!got || hits > got.hits) got = { ideas: top, scores, verdicts: v, hits };
    if (hits) break;
    told = `\n\nThese ideas were tested on a fresh model and none says the word:\n${settle(ideas, v, scores).why.join('\n')}\nWrite ${IDEAS} NEW ones that avoid those readings.`;
  }
  return got;
}
// The best ideas, each built once as a rough layout (real people, boxes for new things), and the word guessed from its
// picture. Ties are settled by a fresh model comparing the two pictures. The winner's layout is where the plan starts.
// -> { n, body, text } for the planning prompt; { lost } when none says the word, even after one repair of the best
async function stageThem(name, plan, md, lay, card, M, got, say, rec) {
  const { c, kind } = wordFacts(card), dir = dirname(lay), versions = [];
  mkdirSync(dir, { recursive: true });
  const rough = async (k, idea, more = '') => {
    const f = `${dir}/rough-${k}.json`;
    const r = await runPi(name, 1, `Do ONLY this now: stage one idea as a rough layout, the file ${f}. It is for a flash card with the word ${c.word ?? c.kanji}, "${c.meaning}"${kind ? ` (${kind})` : ''}; a fresh model will look at its picture, without the word, and say what it teaches.

The idea: ${idea.body.replace(/\s+/g, ' ')}

Read the comment at the top of src/effects/vignettes/blockout.js (the layout format) and the finished example plans/qwen/qplans/201-busy/layout.json, and nothing else unless you need a model's name (docs/MODELS.md) or an object's (src/effects/pieces/objects/library.json).
Write the file as {"type": "blockout", "loop": 8, "ramp": 0.4, "payoff": <second when the meaning lands>, "things": [...]}. The word stands to the left: use x 0.2 to 1.4, y from 0, z -0.3 to 0.4.
How it must look, from the learner's seat straight in front:
- The thing the meaning rests on is the BIGGEST or brightest thing, in the middle, with nothing in front of it. A person is 0.9 tall; a thing that matters is at least 0.25 wide.
- People face the learner (turn within 40 degrees of 0) unless their back is the point; nobody stands in front of anybody; faces are free of hands, hair and props.
- Only what the idea needs: no markers on the ground, no walls or floors that add nothing.
- The action is large (moves of 0.3 or more) and the payoff stays on screen for at least 1.5 seconds.
- Snow, rain, leaves, petals, wind: { "weather": "snow", "name": "snow", "at": [0.65, 0, 0], "cover": [1, 4] } (see blockout.js), never balls or boxes of your own.
- People are models (several are fine for a word about many), never figures made of shapes.
- A new thing that is not in the library: "make" it from simple coloured shapes (kit code), so the picture shows it, not a grey box.
Then run: node scripts/plan-check.mjs ${card} ${f} --times 1,${'<payoff>'},7 and open .cache/plan-check/${card}/seat.jpg with your read tool. Look at it as a child would: is it plain what this is about? Fix what is hidden, small, sunk or turned away, and look again, at most three times. No goals, no plan, no code, no commit.${more}`, Math.min(M.first, 10 * 60000), M);
    rec.push(`pi, rough scene ${k} (idea ${idea.n}): ${r.timedOut ? 'timed out' : r.code ?? r.signal ?? r.error} after ${mins(r.ms)} min.`);
    try { JSON.parse(readFileSync(f, 'utf8')); } catch { say(`Rough scene ${k}: no usable layout`); return null; }
    const out = `.cache/guess/${card}/rough-${k}`, g = await run(process.execPath, ['scripts/guess.mjs', card, '--model', M.name, '--layout', f, '--out', out], { ms: 12 * 60000 });
    if (/not answering/.test(g.out)) throw Error(SERVER_DOWN);
    const l = g.out.split(/\r?\n/).find((x) => /^\s+(GUESSED|PICKED|LOST) /.test(x))?.trim(); if (!l) { say(`Rough scene ${k}: could not be judged (${tail(g.out, 1)})`); return null; }
    say(`Rough scene ${k} (idea ${idea.n}): ${l.slice(0, 260)}`);
    const v = { k, f, idea, img: `${out}/probe-1.png`, verdict: l.split(' ')[0], first: / first$/.test(l), text: l }; versions.push(v); return v;
  };
  const compare = async (a, b) => {
    const r = await run(process.execPath, ['scripts/compare-scenes.mjs', card, a.img, b.img, '--model', M.name], { ms: 10 * 60000 });
    if (/not answering/.test(r.out)) throw Error(SERVER_DOWN);
    const l = r.out.split(/\r?\n/).find((x) => /^(FIRST|SECOND|SAME)/.test(x)) ?? 'SAME'; say(`Compared rough scenes ${a.k} and ${b.k}: ${l.slice(0, 260)}`);
    return /^SECOND/.test(l) ? b : a;
  };
  const choose = async () => { const at = leaders(versions).map((i) => versions[i]); let w = at[0]; for (const x of at.slice(1)) w = await compare(w, x); return w; };
  for (const [i, idea] of got.ideas.entries()) await rough(i + 1, idea);
  if (!versions.length) return null;
  let win = await choose();
  if (win.verdict !== 'GUESSED') { await rough(versions.length + 1, win.idea, `\n\nAn earlier staging of this idea is in ${win.f}. ${win.text}\nStart from it and change what you must so the picture says the right thing.`); win = await choose(); }
  writeFileSync(md, ideasSection(got.ideas, got.scores, got.ideas.indexOf(win.idea) + 1));
  writeFileSync(lay, readFileSync(win.f)); commitLeftovers(`Ideas and rough scenes: ${name}`);
  if (win.verdict !== 'GUESSED') return { lost: win.text };
  say(`Rough scenes: number ${win.k} wins`);
  const n = got.ideas.indexOf(win.idea) + 1;
  return { n, body: ideasOf(readFileSync(md, 'utf8')).ideas.find((i) => i.n === n).body, text: `The idea and its staging are settled. ${versions.length} rough scenes were made and a fresh model guessed the word from their pictures: ${lay} holds the winner (idea ${n} in ${md}: ${win.text}). Keep its Ideas section, who stands where, what is biggest and how it ends. Your job is the rest: make that layout exact (reaches, resting, no faults), write the goals from its numbers, the objects and the plan. If you must move something, keep the picture saying the same thing.` };
}
// What does it teach? (scripts/guess.mjs) A fresh model guesses the word from the picture alone. -> the LOST line, or null
// (one LOST can be bad luck, 石鹸 was lost once and then guessed twice: it counts when a second fresh model agrees)
async function guessMeaning(card, M, args, rec, say, again = false) {
  const r = await run(process.execPath, ['scripts/guess.mjs', card, '--model', M.name, ...args], { ms: 12 * 60000 });
  if (/not answering/.test(r.out)) throw Error(SERVER_DOWN);
  const lines = r.out.split(/\r?\n/).filter((l) => /^## What does it teach|^\s+(GUESSED|PICKED|LOST) /.test(l));
  if (![0, 1].includes(r.code) || lines.length < 2) { say(`Guess the meaning: could not run (${tail(r.out, 1)})`); return null; }
  rec.push('```', ...lines, '```'); say(`Guess the meaning: ${lines[1].trim().slice(0, 300)}`);
  if (r.code === 1 && !again) return guessMeaning(card, M, args, rec, say, true);
  return r.code === 1 ? lines.find((l) => /^\s+LOST /.test(l)).trim() : null;
}
// A finished scene is approved only when two fresh models in a row say the word without help. Choosing it from a list
// (PICKED: みんな) or one lucky answer after a miss (雪) is not enough. -> what it reads as instead, or null
async function guessedTwice(card, M, rec, say) {
  for (let k = 1; k <= 2; k++) {
    const r = await run(process.execPath, ['scripts/guess.mjs', card, '--model', M.name], { ms: 12 * 60000 });
    if (/not answering/.test(r.out)) throw Error(SERVER_DOWN);
    const lines = r.out.split(/\r?\n/).filter((l) => /^## What does it teach|^\s+(GUESSED|PICKED|LOST) /.test(l));
    if (![0, 1].includes(r.code) || lines.length < 2) { say(`Guess the meaning: could not run (${tail(r.out, 1)})`); return null; }
    rec.push('```', ...lines, '```'); say(`Guess the meaning (${k} of 2): ${lines[1].trim().slice(0, 300)}`);
    if (!/^\s+GUESSED /.test(lines[1])) return lines[1].trim();
  }
  return null;
}
async function planTask(name, plan, M, t0, base, rec, say) {
  const outs = (plan.match(/^Out:\s*(.+)$/m)?.[1] ?? '').split(/\s*,\s*/).filter(Boolean), card = plan.match(/^Card:\s*(\S+)/m)?.[1], md = outs.find((f) => f.endsWith('.md'));
  const lay0 = outs.find((f) => /layout/.test(f) && f.endsWith('.json'));
  say('## The ideas'); const got = await ideaStage(name, plan, md, card, M, say, rec), settled = got && lay0 ? await stageThem(name, plan, md, lay0, card, M, got, say, rec) : null;
  if (settled?.lost) {
    mkdirSync(D, { recursive: true }); writeFileSync(`${D}/${name}`, `# NOT PLANNED (written by qwen-watch)\n\nNone of the staged ideas says the word. The rough scenes are beside ${lay0}.\n\n${settled.lost}\n`); commitLeftovers(`No staged idea says the word: ${name}`);
    return `NEEDS OPUS: no staged idea says the word: ${settled.lost.replace(/\s+/g, ' ').slice(0, 220)}`;
  }
  say('## Qwen plans');
  let r = await runPi(name, 1, planTaskPrompt(name, Math.round(M.first / 60000)) + (settled ? `\n\n${settled.text}\n` : ''), M.first, M);
  if (r.stuck) say(`Watcher: stopped Qwen's round early: ${r.stuck}`);
  mkdirSync(L, { recursive: true }); mkdirSync(D, { recursive: true }); mkdirSync(LOOP, { recursive: true });
  const status = r.timedOut ? 'timed out' : r.code ?? r.signal ?? r.error;
  writeFileSync(`${L}/${bare(name)}.log`, `model ${M.name} (${M.label}): pi ${r.args.join(' ')}\npi exit ${status} after ${mins(r.ms)} min\n\n${r.out.trim()}\n`);
  const ss = existsSync(r.sd) ? readdirSync(r.sd).filter((f) => f.endsWith('.jsonl')).sort() : [];
  if (ss.length) { const tm = await run(process.execPath, ['scripts/qwen-times.mjs', `${r.sd}/${ss.at(-1)}`], { ms: 60000 }); if (tm.code === 0) writeFileSync(`${L}/${bare(name)}.times.md`, `Model: ${M.name} (${M.label})\n\n${tm.out}`); }
  rec.push(`pi (${M.name}): ${status} after ${mins(r.ms)} min.`);
  if (!existsSync(`${D}/${name}`)) writeFileSync(`${D}/${name}`, `# NOT DONE (written by qwen-watch)\n\npi ended (${status}) after ${mins(r.ms)} min without a report. Last lines of its output:\n\n\`\`\`\n${tail(r.out, 40)}\n\`\`\`\n`);
  commitLeftovers(`Qwen (${M.name}): ${name}: planning pi log and anything left uncommitted`);
  const g = guard(name, base); if (g) say(`Watcher: ${g}.`);
  if (r.code !== 0 && !r.stuck && !r.timedOut) return 'NOT DONE: planner process failed';
  const seen = peeks(r.sd, plan, name); say(seen.length ? `Watcher: BLIND BROKEN: Qwen opened ${seen.join(', ')}` : 'Watcher: blind kept (no forbidden file opened)');
  // the outputs: each "Out:" path must exist (and parse, for .json); then plan-check on the layout with the goals
  let missing = [];
  const findMissing = () => { missing = []; for (const f of outs) { if (!existsSync(f)) { missing.push(`${f} (missing)`); continue; } if (f.endsWith('.json')) { try { JSON.parse(readFileSync(f, 'utf8').replace(/^\uFEFF/,'')); } catch (e) { missing.push(`${f} (not JSON: ${e.message})`); } } } };
  findMissing();
  say(missing.length ? `Watcher: outputs wrong: ${missing.join('; ')}` : `Watcher: outputs there: ${outs.join(', ')}`);
  const lay = outs.find((f) => /layout/.test(f) && f.endsWith('.json')), gl = outs.find((f) => /goals/.test(f) && f.endsWith('.json'));
  if (!card || !md || !lay || !gl) return 'NOT DONE: require Card and Out with plan.md, layout.json and goals.json';
  // plan-check (the layout on the real models) and plan-lint (the plan against itself); one fix round if either complains
  let faults = [], crashed = null, lost = null;
  const verify = async () => {
    const probs = []; faults = [];
    if (missing.length) return probs;
    const plannedCard = readFileSync(md,'utf8').match(/^Card:[ \t]*(\S+)/m)?.[1];
    try { inspectArgs(readFileSync(md,'utf8')); } catch (e) { return [e.message]; }
    if (plannedCard && plannedCard !== card) return ['plan.md Card must match ' + card];
    if (!existsSync(`${dirname(md)}/objects.json`) && /^Build:/m.test(plan))
      return ['write objects.json beside plan.md, use [] only for an actor or simple shapes'];
    if (md && existsSync(md)) {
      const pl = await run(process.execPath, ['scripts/plan-lint.mjs', md, ...(gl ? ['--goals', gl] : []), ...(lay ? ['--layout', lay] : [])], { ms: 60000 });
      const ls = pl.out.split(/\r?\n/).filter((l) => /^(ERROR|WARN) |^ {4}-> |^plan-lint:/.test(l));
      say(`plan-lint: ${ls.at(-1)?.replace(/^plan-lint:\s*/, '') ?? `exit ${pl.code}`}`);
      rec.push('```', ...ls, '```');
      if (!ls.some((l) => /^plan-lint:/.test(l)) || (pl.code !== 0 && !ls.some((l) => /^ERROR /.test(l)))) probs.push(`plan-lint did not finish (exit ${pl.code}): ${tail(pl.out, 4)}`);
      ls.forEach((l, i) => { if (/^ERROR /.test(l)) probs.push(`plan-lint ${l}${/^ {4}->/.test(ls[i + 1] ?? '') ? `\n${ls[i + 1]}` : ''}`); });
      // the ideas, judged by fresh eyes (once the Ideas section itself is complete)
      if (ls.some(l => /^ERROR crash/.test(l)) || !ls.some(l => /^plan-lint:/.test(l))) throw Error('lint evaluator incomplete: ' + tail(pl.out,4));
      if (probs.some(p => /^plan-lint ERROR shape/.test(p))) return probs;
      // (ideas settled before the plan are not judged again, unless the plan changed its pick)
      const now = ideasOf(readFileSync(md, 'utf8')), kept = settled && now.pick === settled.n && now.ideas.find((i) => i.n === now.pick)?.body.slice(0, 60) === settled.body.slice(0, 60);
      if (!crashed && card && pl.code === 0 && !kept) probs.push(...await judgeIdeas(md, card, M, say, rec));
    }
    if (card && lay && gl && existsSync(lay) && existsSync(gl)) {
      const pc = await run(process.execPath, ['scripts/plan-check.mjs', card, lay, '--goals', gl], { ms: 5 * 60000 });
      const lines = pc.out.split(/\r?\n/).filter((l) => /^ADVISORY edge |^\s*(PASS|FAIL|BUILD)\b|^## Goals|^\s*- t\+/.test(l));
      say(`plan-check (exit ${pc.code}): ${lines.filter((l) => /^\s*PASS/.test(l)).length} PASS, ${lines.filter((l) => /^\s*FAIL/.test(l)).length} FAIL, ${lines.filter((l) => /^\s*BUILD/.test(l)).length} BUILD`);
      rec.push('```', ...lines.slice(0, 60), '```');
      // exit 2: an evaluator (inspect, motion, seat, look) did not finish; exit 1 alone can be a goal FAIL
      const tc = toolCrash(pc.out); if (tc) crashed = `plan-check crashed in our code: ${tc}`;
      if (pc.code === 2 && !/^SHAPE /m.test(pc.out) && !tc && !/vignettes[\\/]q-|eval at|<anonymous>/.test(pc.out))
        throw Error('layout evaluation incomplete: ' + tail(pc.out, 5));
      if (![0,1].includes(pc.code) || !lines.some(l => /^## Goals/.test(l)) || (pc.code === 1 && !lines.some(l => /^\s*FAIL /.test(l)))) probs.push(`plan-check could not run on the layout (exit ${pc.code}): ${tail(pc.out, 8)}`);
      probs.push(...lines.filter((l) => /^\s*FAIL/.test(l)).map((l) => `plan-check ${l.trim()}`));
      faults.push(...lines.filter((l) => /^\s*- t\+.*(PASSES INTO|SUNK INTO|FLOATS ABOVE)/.test(l) && !/its own/.test(l)).map((l) => `plan-check fault ${l.trim()} (fix the layout, or say in the plan why the built scene won't have it)`));
      // Ask only questions answerable with the available shapes. Final builds ask every question.
      const gs = JSON.parse(readFileSync(gl, 'utf8').replace(/^\uFEFF/, ''));
      const objectPath = `${dirname(md)}/objects.json`;
      let proxy = true;
      try { proxy = existsSync(objectPath) && JSON.parse(readFileSync(objectPath, 'utf8')).some(o => !o.library); } catch {}
      const qs = Array.isArray(gs) ? gs.filter(g => g?.probe != null && (g.blockout ?? !proxy)) : [];
      if (!probs.length && !crashed && qs.length && pc.code === 0) {
        const file = `.cache/plan-check/${card}/questions.json`;
        writeFileSync(file,JSON.stringify(qs));
        const pr = await run(process.execPath, ['scripts/probe.mjs', card, '--probes', file, '--recipe', `.cache/plan-check/${card}/layout-effect.json`, '--model', M.name, '--tie', '--out', `.cache/plan-probe/${card}`], { ms: 15 * 60000 });
        const incomplete = probeEvidence(pr,qs);
        if (incomplete) say('Watcher: advisory blockout probe unavailable: ' + incomplete);
        else {
          const pl = pr.out.split(/\r?\n/).filter(l => /^## Picture|^\s+(PASS|FAIL) /.test(l));
          rec.push('Blockout picture check', ...pl);
          probs.push(...pl.filter(l => /^\s+FAIL /.test(l)).map(l => 'plan picture ' + l.trim()));
        }
      }
      // every number is right: does the rough scene say the word? Lost before its repair round: repair it. Lost again: the
      // plan is held, not built (all six scenes of 2026-12-22 read, finished, as their rough scene had)
      if (!probs.length && !crashed && pc.code === 0) {
        lost = await guessMeaning(card, M, ['--layout', lay, '--plan', md], rec, say);
        if (lost) probs.push(`what it teaches: two fresh models saw only the rough scene. ${lost} Change the staging or the ending so the last thing seen is the meaning, and cut what does not add to it`);
      }
    }
    return probs;
  };
  let probs = await verify();
  if (crashed) { say(`Watcher: TOOL CRASH: ${crashed}`); return `NEEDS OPUS: tool crash (ours, not the plan's): ${crashed.slice(0, 200)}`; }
  // 1-4 measured goals short: the computer clears those (scripts/nudge.mjs), the model only brings its plan into line
  let moved = null;
  const numeric = probs.filter((x) => /^plan-check FAIL /.test(x));
  if (numeric.length && numeric.length <= 4 && !missing.length && !process.env.QWEN_PLAN_ONE_ROUND) {
    const n = await run(process.execPath, ['scripts/nudge.mjs', card, lay, '--goals', gl, '--write'], { ms: 5 * 60000 });
    const lines = n.out.split(/\r?\n/).filter((l) => /^(Start|All pass|Better|No better|Moved|Still short)/.test(l));
    say(`Auto-nudge: ${lines.filter((l) => !/^Start/.test(l)).join(' ').slice(0, 500) || `could not run (${tail(n.out, 1)})`}`);
    if (/^(All pass|Better)/m.test(n.out)) {
      moved = lines.find((l) => l.startsWith('Moved'));
      commitLeftovers(`Auto-nudge: ${name}`); probs = await verify();
      if (crashed) return `NEEDS OPUS: tool crash (ours, not the plan's): ${crashed.slice(0, 200)}`;
    }
  }
  // faults the layout shows go to the fix round too, but only goal FAILs, lint ERRORs and a broken check need Opus after it
  // a missing output (round 1 ran out of time) gets the same one extra round: finish the files first
  if ((probs.length || faults.length || missing.length || moved) && !process.env.QWEN_PLAN_ONE_ROUND) {
    const all = [...missing.map((m) => `output ${m}: write it (round 1 ran out of time; read what you already wrote and finish, don't start over)`), ...(moved ? [`the watcher moved some numbers in layout.json so its goals pass (${moved}). Read the layout and bring plan.md and objects.json into line with it: same places, same scales. Do not tune them again`] : []), ...probs, ...faults];
    say(`## Round 2: Qwen fixes ${all.length} problem${all.length > 1 ? 's' : ''}`);
    r = await runPi(name, 2, planFixPrompt(name, all.join("\n")), M.first, M);
    if (r.stuck) say(`Watcher: stopped Qwen's round early: ${r.stuck}`);
    rec.push(`pi round 2 (${M.name}): ${r.timedOut ? 'timed out' : r.code ?? r.signal ?? r.error} after ${mins(r.ms)} min.`);
    commitLeftovers(`Qwen (${M.name}): ${name}: planning round 2 and anything left uncommitted`);
    const g2 = guard(name, base); if (g2) say(`Watcher: ${g2}.`);
    if (r.code !== 0 && !r.stuck && !r.timedOut) return 'NOT DONE: planner repair failed';
    const seen2 = peeks(r.sd, plan, name); if (seen2.length) { seen.push(...seen2); say(`Watcher: BLIND BROKEN in round 2: ${seen2.join(', ')}`); }
    findMissing(); if (missing.length) say(`Watcher: outputs still wrong: ${missing.join('; ')}`);
    probs = await verify();
  }
  if (crashed) return 'NOT DONE: tool crash after planning repair: ' + crashed;
  if (seen.length) return 'NOT DONE: blind broken, exclude this trial';
  // the picture check alone never stops a plan (blockout boxes can be unfair); the outcome says it still failed
  const picLeft = probs.filter((x) => x.startsWith('plan picture')).length; probs = probs.filter((x) => !x.startsWith('plan picture'));
  if (picLeft) say(`Watcher: the plan's picture check still fails ${picLeft} question${picLeft > 1 ? 's' : ''} on the blockout; building anyway`);
  if (probs.length) say(`Watcher: still wrong after round 2:\n${probs.map((x) => `- ${x.slice(0, 400)}`).join('\n')}`);
  if (lost && probs.length === 1) return `NEEDS OPUS: the plan passes its numbers but teaches another word: ${lost.replace(/\s+/g, ' ').slice(0, 220)}`;
  if (probs.length) return `NEEDS OPUS: ${probs.length} problem${probs.length > 1 ? 's' : ''} left (plan-check / plan-lint)`;
  if (missing.length) return `NOT DONE: ${missing.length} output${missing.length > 1 ? 's' : ''} missing or broken`;
  // "Build: <name>.md": a clean plan queues its own build (the plan as the queue file, its goals as the build's goals),
  // so a card goes plan -> build -> review with nobody in between. It runs next (its name sorts right after this task).
  const build = plan.match(/^Build:[ \t]*(\S+\.md)[ \t]*$/m)?.[1]?.replace(/^plans\/qwen\/queue\//,'');
  if (/^Build:/m.test(plan) && !build) return 'NOT DONE: malformed Build filename';
  if (build && (!taskFile(build) || existsSync(`${Q}/${build}`) || existsSync(`${D}/${build}`)))
    return 'NOT DONE: invalid or reused Build filename ' + build;
  if (build && md && gl) {
    const head = `> **Build from Qwen's own plan** (planning task ${name}${seen.length ? '; that task broke its blind' : ''}). Build it exactly as written. Do not look at any other plan, report or loop record for this card.\n\n`;
    let text = readFileSync(md, 'utf8');
    // Keep card identity even when the generated plan omitted the header.
    text = `Card: ${card}\n` + text.replace(/^Card:[^\r\n]*(?:\r?\n|$)/gm,'');
    const addLine = (t, k, v) => `${k}: ${v}\n${t}`;
    // "Build model: <key>": the build and its object tasks run on another model than the planning (e.g. plan on high
    // thinking, build on low)
    const bm = plan.match(/^Build model:\s*(\S+)/m)?.[1], MB = bm ? { ...M, name: bm } : M;
    if (modelFor(MB.name).error) return 'NOT DONE: unknown build model ' + MB.name;
    // Derive execution headers from the queue contract, never from generated prose.
    text = text.replace(/^(?:Model|Reviewer|Wait|Task|Recheck):[^\r\n]*(?:\r?\n|$)/gm, '');
    text = blindLines(plan) + addLine(addLine(text.replace(/^Blind:[^\r\n]*(?:\r?\n|$)/gm, ''),'Model', MB.name), 'Reviewer','local');   // what the planner may not open, the builder may not either
    // the plan's objects: new ones are made first (object tasks), and the build waits for them
    const of = `${dirname(md)}/objects.json`;
    const objs = JSON.parse(readFileSync(of, 'utf8').replace(/^\uFEFF/, ''));
    if (objs.some(o => !o.library && (existsSync(`${Q}/${bare(build)}-obj-${o.name}.md`) || existsSync(`${D}/${bare(build)}-obj-${o.name}.md`))))
      return 'NOT DONE: reused object task name';
    const waits = Array.isArray(objs) && objs.length ? queueObjects(objs, text, MB, build, say, blindLines(plan)) : [];
    if (waits.length) {
      text = addLine(text, 'Wait', waits.join(', '));
      const snapshot = `plans/qwen/goals/${bare(build)}.layout.json`;
      mkdirSync(dirname(snapshot), {recursive:true});
      writeFileSync(snapshot, readFileSync(lay));
      text = addLine(text, 'Recheck', snapshot);
    }
    const used = Array.isArray(objs) ? objs.filter((o) => o?.name).map((o) => o.name) : [];
    const objHead = used.length ? `> **Objects:** ${used.map((n) => `\`${n}\``).join(', ')} come from the object library: \`import { OBJECTS } from '../pieces/objects/index.js'\`, then \`OBJECTS['${used[0]}'](u * scale, opts)\` with the layout's scale (the library's k is its real size beside people: an adult 1.7 m is 0.9u) gives the ready Object3D (resting on its origin, length along x, front toward +z; its parts keep their mesh names). Place, turn and move it as the layout does; never draw your own version of it, never change its file. Count its meshes in the scene's draw calls.\n\n` : '';
    writeFileSync(`${Q}/${build}`, head + objHead + text);
    mkdirSync('plans/qwen/goals', { recursive: true }); writeFileSync(`plans/qwen/goals/${bare(build)}.json`, readFileSync(gl, 'utf8'));
    git(`add ${Q}/${build} plans/qwen/goals/${bare(build)}.json`); git(`commit -q -m "Queue build ${bare(build)} from Qwen's plan (${bare(name)})"`);
    say(`Watcher: queued the build ${build} from this plan.`);
  }
  return `PLANNED${seen.length ? ' (blind broken)' : ''}${picLeft ? ` (picture check on the blockout: ${picLeft} still failing)` : ''}${build ? `, build ${bare(build)} queued` : ''}`;
}
async function check(name, plan, modelKey = null) {
  const goals = `plans/qwen/goals/${bare(name)}.json`, card = plan.match(/^Card:\s*(\S+)/m)?.[1] ?? plan.match(/\(card (\w+)\)/)?.[1];
  const extra = inspectArgs(plan);
  const t = await run('npm', ['test'], { ms: 10 * 60000 }), testOk = t.code === 0 && !/FAILED/.test(t.out);
  const res = { testOk, test: tail(t.out, 15), goalsFile: existsSync(goals) ? goals : null, card };
  if (t.timedOut || t.error || t.code == null || t.code < 0) throw Error('npm test could not run: ' + tail(t.out,3));
  if (!res.goalsFile || !card) {
    if (/Build from Qwen's own plan/.test(plan) || res.goalsFile) throw Error('missing required build goals or Card');
    return { ...res, goalsOk: null, ok: testOk };
  }
  const gl = JSON.parse(readFileSync(goals,'utf8').replace(/^\uFEFF/,''));
  const bad = goalShapes(gl,99);
  if (bad.length || !gl.length) throw Error('invalid build goals: ' + (bad[0]?.msg ?? 'empty'));
  const g = await run(process.execPath, ['scripts/inspect.mjs', card, '--goals', goals, '--quick', ...extra, '--out', `.cache/qwen-check/${bare(name)}`], { ms: 10 * 60000 });
  // and how it moves (scripts/motion.mjs: snaps, the loop's seam, the plan's moves / turns / still goals)
  const mo = await run(process.execPath, ['scripts/motion.mjs', card, '--goals', goals, ...extra.filter((a, i) => a === '--loop' || extra[i - 1] === '--loop')], { ms: 5 * 60000 });
  // what the learner sees (seat goals) and the code check (scripts/seat.mjs, scripts/scene-lint.mjs): numbers, no pictures
  const se = gl.some((x) => x.sees != null || x.apart != null || x.spread != null || x.under != null || x.touches != null) ? await run(process.execPath, ['scripts/seat.mjs', card, '--goals', goals, '--times', '0'], { ms: 5 * 60000 }) : null;
  const li = await run(process.execPath, ['scripts/scene-lint.mjs', card, '--goals', goals], { ms: 60000 });
  const ih = g.out.match(/## Goals: (\d+) of (\d+) PASS/), mh = mo.out.match(/## Motion goals: (\d+) of (\d+) PASS/), sh = se?.out.match(/## Seat goals: (\d+) of (\d+) PASS/);
  const codeErr = li.out.split(/\r?\n/).filter((l) => /^ {2}ERROR /.test(l)).map((l) => `  FAIL code check: ${l.trim().slice(6)}`);
  const lines = [...g.out.split(/\r?\n/), ...mo.out.split(/\r?\n/), ...(se?.out.split(/\r?\n/) ?? [])].filter((l) => /^\s+(PASS|FAIL) /.test(l)).concat(codeErr);
  lines.push(...g.out.split(/\r?\n/).filter(l => /^ADVISORY edge /.test(l)));
  const snaps = mo.out.split(/\r?\n/).filter((l) => /^ {2}- t\+/.test(l));
  const pass = Number(ih?.[1] ?? 0) + Number(mh?.[1] ?? 0) + Number(sh?.[1] ?? 0), total = Number(ih?.[2] ?? 0) + Number(mh?.[2] ?? 0) + Number(sh?.[2] ?? 0) + codeErr.length;
  const head = ih && [`## Goals: ${pass} of ${total} PASS`, pass, total];
  // (a code check error makes pass < total; a code check that could not run at all (exit 2) fails too)
  const lintOk = li.code === (codeErr.length ? 1 : 0) && /^## Code check/m.test(li.out);
  for (const [name, run, summary] of [['inspect',g,ih],['motion',mo,mh],['seat',se,sh],['scene-lint',li,lintOk]]) {
    if (!run) continue;
    if (run.timedOut || ![0,1].includes(run.code) || !summary) {
      // A stack in a generated scene is still a builder repair.
      if (/vignettes[\\/]q-|pieces[\\/]objects[\\/]/.test(run.out)) continue;
      throw Error(name + ' incomplete. Preserve geometry. ' + tail(run.out,4));
    }
  }
  let goalsOk = !!head && head[1] === head[2] && g.code === 0 && !!mh && mo.code === 0 && (!se || (!!sh && se.code === 0)) && lintOk && codeErr.length === 0;
  // picture questions (scripts/probe.mjs): only once every measured goal passes (they take a model call each); the
  // plan's own local model answers from the picture alone, the word hidden
  if (testOk && goalsOk && gl.some((x) => x.probe != null)) {
    const pr = await run(process.execPath, ['scripts/probe.mjs', card, '--goals', goals, '--model', modelKey ?? DEFAULT_MODEL, '--tie', '--out', `.cache/qwen-check/${bare(name)}/probe`], { ms: 20 * 60000 });
    const ph = pr.out.match(/## Picture questions: (\d+) of (\d+) PASS/);
    if (connectionLost(pr)) throw Error(SERVER_DOWN);
    const incomplete = probeEvidence(pr, gl.filter(g => g.probe != null));
    if (incomplete) throw Error(incomplete + ' ' + tail(pr.out,3));
    lines.push(...pr.out.split(/\r?\n/).filter(l => /^\s+(PASS|FAIL) /.test(l)).map(l => l.replace(/^(\s+)(PASS|FAIL) /, '$1$2 picture question: ')));
    head[1] += Number(ph[1]); head[2] += Number(ph[2]); head[0] = `## Goals: ${head[1]} of ${head[2]} PASS`;
    goalsOk = ph[1] === ph[2] && pr.code === 0;
  }
  return { ...res, crash: toolCrash([g.out, mo.out, se?.out ?? '', li.out].join('\n')), goalsOk, ok: testOk && goalsOk, goalsLine: head ? head[0] : `inspect gave no Goals result (exit ${g.code}${g.timedOut ? ', timed out' : ''})`, goalLines: [...lines, ...snaps.map((l) => `  SNAP ${l.trim().slice(2)}`)],
    inspectTail: !ih ? tail(g.out, 20) : !mh ? `motion.mjs gave no result (exit ${mo.code}${mo.timedOut ? ', timed out' : ''}):\n${tail(mo.out, 10)}` : se && !sh ? `seat.mjs gave no result (exit ${se.code}):\n${tail(se.out, 10)}` : !lintOk ? `scene-lint.mjs could not check the code (exit ${li.code}):\n${tail(li.out, 10)}` : '' };
}
const checkText = (c) => [c.testOk ? 'npm test: passed' : `npm test FAILED:\n\`\`\`\n${c.test}\n\`\`\``,
  c.goalsOk == null ? '' : `${c.goalsLine}\n${c.goalLines.join('\n')}${c.inspectTail ? `\n\`\`\`\n${c.inspectTail}\n\`\`\`` : ''}`].filter(Boolean).join('\n\n');

// files neither agent may change: the plan, its goals, and the measuring code
const PROTECTED = (name) => ['scripts/lib/input-json.mjs','scripts/lib/queue-policy.mjs','scripts/lib/launch-local.mjs','scripts/lib/plan-shapes.mjs','scripts/lib/plan-rules.mjs','scripts/lib/brief-words.mjs','scripts/lib/browser.mjs','scripts/nudge.mjs','scripts/guess.mjs','scripts/lib/nudge.mjs','scripts/lib/guess.mjs','scripts/lib/idea-stage.mjs','scripts/lib/object-rounds.mjs','scripts/merge-keys.mjs','scripts/compare-scenes.mjs','.gitattributes','scripts/lib/ask-model.mjs','scripts/lib/check-engine.mjs','scripts/lib/blockout-page.mjs','src/app/screens/preview.js','src/effects/vignettes/blockout.js',`plans/qwen/goals/${bare(name)}.layout.json`,`${Q}/${name}`, 'scripts/qwen-models.json', `plans/qwen/goals/${bare(name)}.json`, 'scripts/inspect.mjs', 'scripts/lib/goals.mjs', 'scripts/lib/inspect-page.mjs', 'scripts/motion.mjs', 'scripts/lib/motion.mjs', 'scripts/lib/motion-page.mjs', 'scripts/seat.mjs', 'scripts/lib/seat.mjs', 'scripts/lib/seat-page.mjs', 'scripts/lib/pixel-page.mjs', 'scripts/lib/realism.mjs', 'scripts/lib/body.mjs', 'plans/qwen/verbs/sweep.json', 'plans/qwen/verbs/index.json', ...['hand-over', 'wear-face', 'wear-head', 'unlock-open', 'leap', 'eat-drink'].map((v) => `plans/qwen/verbs/${v}.json`), 'scripts/plan-lint.mjs', 'scripts/lib/plan-lint.mjs', 'scripts/plan-check.mjs', 'scripts/kit-try.mjs', 'scripts/scene-lint.mjs', 'scripts/lib/scene-lint.mjs', 'scripts/qwen-watch.mjs', 'scripts/qtool.mjs', 'scripts/pi/jp-tools.ts', 'scripts/probe.mjs', 'scripts/object-check.mjs', 'scripts/object-verify.mjs', 'scripts/lib/object-probes.mjs', 'scripts/lib/object-views.mjs', 'scripts/lib/object-rounds.mjs', 'scripts/lib/object-review-io.mjs', 'scripts/pi/skills/make-an-object/SKILL.md', 'scripts/describe-object.mjs', 'scripts/read-back.mjs', 'src/effects/pieces/objects/library.json', 'scripts/lib/object-lint.mjs', 'src/effects/pieces/object-parts.js', 'src/effects/pieces/shape-kit.js', 'src/effects/vignettes/object-view.js', ...(existsSync(`${Q}/${name}`) ? [readFileSync(`${Q}/${name}`, 'utf8').match(/^Probe:\s*(\S+\.json)\s*$/m)?.[1]].filter(Boolean) : [])];
function guard(name, base) {
  const files = PROTECTED(name);
  const diff = gitArgs('diff','--no-renames','--name-only','-z',base,'--',...files).split('\0').filter(Boolean);
  const changed = [...new Set(diff)];
  if (!changed.length) return '';
  gitArgs('restore','--source='+base,'--staged','--worktree','--',...changed);
  gitArgs('commit','-q','-m','qwen-watch: restore protected files');
  return `put back ${changed.join(', ')}: no agent may change them`;
}
// Windows device names (nul, con, aux, prn, com1-9, lpt1-9): a builder's "> nul" in bash makes a real file "nul" that
// git cannot add (plan 038 stopped on it), and Explorer cannot delete. Remove such untracked files before every add.
function dropReserved() {
  let files = []; try { files = git('ls-files -o --exclude-standard -z').split('\0').filter(Boolean); } catch { return; }
  for (const f of files) {
    if (!/^(nul|con|prn|aux|com[1-9]|lpt[1-9])(\.[^/]*)?$/i.test(f.split('/').pop())) continue;
    try { unlinkSync(process.platform === 'win32' ? `\\\\?\\${resolvePath(f)}` : f); log(`removed a stray file named ${f} (a Windows device name; "> nul" in bash makes one)`); }
    catch (e) { log(`could not remove the stray file ${f}: ${e.message}`); }
  }
}
let STRAY = [];   // untracked files that were there before the pass: never swept into a task's commit
// .js / .mjs files under src/ or scripts/ changed since `base` (committed or not) that fail a module syntax check.
function brokenJs(base) {
  let files = [];
  try { files = git(`diff --name-only ${base}`).split(/\r?\n/); } catch { return []; }
  return files.filter(f => /^(src|scripts)\/.*\.m?js$/.test(f) && existsSync(f)).filter(f => {
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(f), encoding: 'utf8' });
    return r.status !== 0;
  });
}

// What node says about each changed file that won't parse (file, line, the bad token), for the builder: the page
// itself only says "Unexpected token" with no file.
function syntaxNote(base) {
  const notes = brokenJs(base).map(f => {
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: readFileSync(f), encoding: 'utf8' });
    return `${f}:\n${r.stderr.replace(/\[stdin\]/g, f).split(/\r?\n/).filter(Boolean).slice(0, 6).join('\n')}`;
  });
  return notes.length ? `A file you changed does not parse, so the page never loads and every check fails (a // comment in the middle of a line hides the rest of that line):\n\`\`\`\n${notes.join('\n\n')}\n\`\`\`\n\n` : '';
}
function commitLeftovers(msg) { dropReserved(); git('add -A'); if (STRAY.length) try { gitArgs('reset', '-q', '--', ...STRAY); } catch {} if (git('status --porcelain')) git(`commit -q -m "${msg}"`); }

// Opus reviews: Claude Code headless, read-only tools plus the render and inspect scripts; one JSON verdict
const SETTINGS = '.cache/qwen-review-settings.json';
function reviewPrompt(name, base, c, round) {
  return `You are Opus, reviewing a kanji card scene that Qwen (a local model: ${c.model}) built on brad's PC from your plan. You review; you do not change any file in the repo. Scratch files only under .cache/review/.

The plan: plans/qwen/queue/${name}. Qwen's standing rules: plans/qwen/README.md. Qwen's report: plans/qwen/done/${name}. Qwen's changes: \`git diff ${base}..HEAD\` (round ${round}). The app is kanji flash cards for a VR headset; each card's scene must show the meaning so clearly that a child understands it without being told.

The watcher's own checks on this version (it ran them itself; don't trust Qwen's report over them):
${checkText(c)}

Do this:
1. Read the plan and the diff (the whole changed scene code, not only the diff lines).
2. Render the card from six angles: \`node scripts/orbit.mjs ${c.card ?? '<card id from the plan>'} --out .cache/review/${bare(name)}.jpg\` (add the plan's orbit flags if it gives any) and Read the picture.
3. Check how it moves: \`node scripts/motion.mjs ${c.card ?? '<card id>'}\` (snaps, the loop's seam, and a beat timeline to hold against the plan's beats).
4. Inspect it: \`node scripts/inspect.mjs ${c.card ?? '<card id>'}${c.goalsFile ? ` --goals ${c.goalsFile}` : ''} --out .cache/review/${bare(name)}\`, read its report and Read faults.jpg and overview.jpg.
Run each command on its own: only these commands are allowed, so a chain (&&, |, mkdir first) or "git -C <dir>" is refused (you are already in the repo). .cache/review/ already exists.
5. Judge: does it do what the plan says, do its beats come when the plan says, does it read to a child from the learner's seat, and is there any fault the plan doesn't want (floating, sunk, things through people, hidden key thing)?

Only ask for fixes that matter for the card (no style preferences, no new ideas beyond the plan). Each fix must be concrete enough for Qwen: the file and function, what is wrong as you measured or saw it, and the change (numbers when you can). If the problem is the plan's design itself (the scene can't read well even when built exactly), answer needs_opus instead of asking Qwen to redesign.

Answer with ONLY one JSON object, no other text:
{"decision": "approve" | "fix" | "needs_opus", "summary": "<one or two sentences>", "fixes": [{"id": "F1", "where": "<file and function>", "problem": "<what is wrong, measured or seen>", "change": "<what to do>"}]}
"fixes" is empty for approve and has at least one item for fix.
`;
}
// the last whole {...} object in a text that has a "decision" key (braces inside strings skipped), so prose, a table or
// a code block before it, a "fixes" list ahead of "decision", or a stray brace after it don't break the reading
function lastVerdict(txt) {
  let found = null;
  for (let i = 0; i < txt.length; i++) {
    if (txt[i] !== '{') continue;
    let depth = 0, str = false, j = i;
    for (; j < txt.length; j++) {
      const c = txt[j];
      if (str) { if (c === '\\') j++; else if (c === '"') str = false; continue; }
      if (c === '"') str = true; else if (c === '{') depth++; else if (c === '}' && --depth === 0) break;
    }
    if (depth !== 0) continue;
    try { const v = JSON.parse(txt.slice(i, j + 1)); if (v && typeof v === 'object' && 'decision' in v) found = txt.slice(i, j + 1); i = j; } catch {}
  }
  return found;
}
function verdict(env) {
  let j; try { j = JSON.parse(env); } catch { return { error: `claude's output is not one JSON result: ${tail(env, 5)}` }; }
  if (!j || typeof j !== 'object') return {error:'invalid review envelope'};
  const meta = {session:j.session_id, cost:Number.isFinite(j.total_cost_usd) ? j.total_cost_usd : null,
    turns:j.num_turns, denials:Array.isArray(j.permission_denials) ? j.permission_denials.map(d => d?.tool_name ?? JSON.stringify(d)) : []};
  if (j.type !== 'result' || j.subtype !== 'success' || j.is_error) return { ...meta, error: `claude ended with ${j.subtype ?? j.type} (${j.terminal_reason ?? ''}${j.api_error_status ? `, API ${j.api_error_status}` : ''}): ${String(j.result ?? '').slice(0, 300)}` };
  const txt = String(j.result ?? '').trim().replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');
  // Opus sometimes writes a line of prose before the JSON, or leaves "fixes" out of an approve: accept both
  let v; try { v = JSON.parse(txt); } catch { const f = lastVerdict(txt); try { v = JSON.parse(f); } catch { return { ...meta, bad: true, error: 'the verdict is not one JSON object' }; } }
  if (!v || typeof v !== 'object') return {...meta,bad:true,error:'missing verdict object'};
  const fixes = Array.isArray(v.fixes) ? v.fixes : v.fixes == null && v.decision !== 'fix' ? [] : null, str = (x, n) => typeof x === 'string' && x.trim() && x.length <= n;
  const why = !['approve', 'fix', 'needs_opus'].includes(v.decision) ? 'decision must be approve, fix or needs_opus'
    : !str(v.summary, 2000) ? 'summary missing or too long' : !fixes ? 'fixes must be a list'
    : v.decision === 'approve' && fixes.length ? 'approve with fixes listed' : v.decision === 'fix' && !fixes.length ? 'fix with no fixes'
    : fixes.length > 12 ? 'more than 12 fixes' : fixes.some((f) => !str(f?.where, 400) || !str(f?.problem, 1500) || !str(f?.change, 1500)) ? 'each fix needs where, problem and change' : '';
  return why ? { ...meta, bad: true, error: `invalid verdict: ${why}` } : { ...meta, decision:v.decision, summary:v.summary, fixes };
}
async function review(name, base, c, round, retry) {
  mkdirSync('.cache/review', { recursive: true });
  writeFileSync(SETTINGS, JSON.stringify({ permissions: {
    allow: ['Read', 'Glob', 'Grep', 'Bash(node scripts/orbit.mjs:*)', 'Bash(node scripts/inspect.mjs:*)', 'Bash(node scripts/motion.mjs:*)', 'Bash(node scripts/seat.mjs:*)', 'Bash(node scripts/scene-lint.mjs:*)', 'Bash(git diff:*)', 'Bash(git log:*)', 'Bash(git show:*)', 'Bash(npm test)',
      // Claude Code on Windows runs commands through its PowerShell tool, which has its own rules
      'PowerShell(node scripts/orbit.mjs:*)', 'PowerShell(node scripts/inspect.mjs:*)', 'PowerShell(node scripts/motion.mjs:*)', 'PowerShell(node scripts/seat.mjs:*)', 'PowerShell(node scripts/scene-lint.mjs:*)', 'PowerShell(git diff:*)', 'PowerShell(git log:*)', 'PowerShell(git show:*)', 'PowerShell(npm test)'],
    deny: ['Edit', 'Write', 'NotebookEdit', 'WebFetch', 'WebSearch'] } }, null, 1));
  const args = retry ? ['-p', '--resume', retry, '--model', MODEL, '--output-format', 'json', '--permission-mode', 'dontAsk', '--settings', SETTINGS]
    : ['-p', '--model', MODEL, '--effort', EFFORT, '--output-format', 'json', '--permission-mode', 'dontAsk', '--settings', SETTINGS];
  const input = retry ? 'Your last answer was not valid. Answer again with ONLY the JSON object described before, nothing else.\n' : reviewPrompt(name, base, c, round);
  const head = git('rev-parse HEAD'), r = await run(CLAUDE, args, { ms: 20 * 60000, input });
  if (git('rev-parse HEAD') !== head || git('status --porcelain')) throw Error('reviewer changed files, inspect checkout');
  writeFileSync(`${L}/${bare(name)}.review-${round}${retry ? '-retry' : ''}.json`, r.out);
  const v = r.timedOut ? { error: 'Opus took longer than 20 min' } : verdict(r.out.trim());
  return v;
}
// a local model reviews (no Claude): pi with the review model, read-only by rule (a review that changes the repo is put
// back and doesn't count), the rubric file, and the same JSON verdict as Opus's
function localPrompt(name, base, c, round, noReport = false) {
  return `You are the reviewer of a kanji card scene that a builder model (${c.model}) built from a plan. You review; you do not change any file in the repo (scratch files only under .cache/review/). Follow plans/qwen/REVIEW-RUBRIC.md step by step: read it first. Work from numbers: your review_numbers tool gives every check, the beat timeline and the seat map as text; open at most one picture, and only for a question no number answers.

The plan: plans/qwen/queue/${name}. ${noReport ? 'There is no builder report for this version: judge the scene itself.' : `The builder's report: plans/qwen/done/${name}.`} Its changes: run \`git diff ${base}..HEAD\` (round ${round}). Card: ${c.card ?? '(see the plan)'}.${c.goalsFile ? ` Goals file: ${c.goalsFile}.` : ''}

The watcher's own checks on this version (it ran them itself; trust them over the builder's report):
${checkText(c)}

Answer at the very end with ONLY one JSON object, no other text after it:
{"decision": "approve" | "fix" | "needs_opus", "summary": "<one or two sentences>", "fixes": [{"id": "F1", "where": "<file and function>", "problem": "<what is wrong, measured or seen>", "change": "<what to do>"}]}
"fixes" is empty for approve and has at least one item for fix. "needs_opus" means the plan's own design can't read well even when built exactly.
`;
}
async function localReview(name, base, c, round, plan, { tag = null, model = null, noReport = false } = {}) {
  mkdirSync('.cache/review', { recursive: true });
  const M = modelFor(model ?? REVIEW_LOCAL_MODEL ?? planModel(plan));
  if (M.error) return { error: M.error };
  const who = tag ?? bare(name), head = git('rev-parse HEAD'), r = await runPi(`${who}-review.md`, round, localPrompt(name, base, c, round, noReport), 20 * 60000, { ...M, repair: M.repair, pi: M.repair ? M.pi.replace(/--thinking \S+/, `--thinking ${M.repair}`) : M.pi });   // the review always thinks at the repair level (basalt-mix: build low, review high)
  if (git('rev-parse HEAD') !== head || git('status --porcelain')) throw Error('reviewer changed files, inspect checkout');
  // (a calibration run keeps its log out of the repo, so the "no files changed" check below stays true)
  const logTo = tag ? `.cache/calibrate/${tag}.review.log` : `${L}/${bare(name)}.review-${round}-local.log`;
  mkdirSync(tag ? '.cache/calibrate' : L, { recursive: true }); writeFileSync(logTo, `model ${M.name} (${M.label})\n\n${r.out}`);
  if (r.timedOut || r.code !== 0) return { error: 'the local review timed out or exited unsuccessfully' };
  const found = lastVerdict(r.out);
  if (!found) return { bad: true, error: 'the local review gave no JSON verdict' };
  // the same checks as Opus's verdict (an envelope that says success around the reviewer's text)
  const v = verdict(JSON.stringify({ type: 'result', subtype: 'success', result: found }));
  return { ...v, who: `local ${M.name}` };
}

// "Task: readback": read every brief back before a batch is built. Lines `Brief: <object task file>`; nothing is built,
// the report lists each brief CLEAR or BRIEF UNCLEAR with its items (fix those briefs, then queue the batch).
async function readbackTask(name, plan, M, say) {
  const out = [`# Read-back: ${name}`, '', `Model: ${M.name} (${M.label}). A fresh model read each brief (no code, no files) and said back what it would build.`, ''];
  let clear = 0, total = 0;
  for (const m of plan.matchAll(/^Brief:\s*(\S+\.md)\s*$/gm)) {
    if (!existsSync(m[1])) return 'NOT DONE: missing brief ' + m[1];
    const f = m[1], obj = readFileSync(f, 'utf8').match(/^Object:\s*(\S+)/m)?.[1] ?? bare(f);
    const r = await run(process.execPath, ['scripts/read-back.mjs', f, '--model', M.name, '--out', `plans/qwen/objects/out/${obj}-readback`], { ms: 12 * 60000 });
    if (/not answering/.test(r.out)) return SERVER_DOWN;
    total++; if (r.code === 0) clear++;
    say(`read-back ${obj}: ${r.code === 0 ? 'clear' : r.code === 1 ? 'BRIEF UNCLEAR' : 'could not run'}`);
    out.push(`## ${f}`, '', '```', r.code === 2 ? tail(r.out, 6) : r.out.trim(), '```', '');
  }
  out.splice(3, 0, `**${clear} of ${total} clear**`, '');
  mkdirSync(D, { recursive: true }); writeFileSync(`${D}/${name}`, out.join('\n') + '\n');
  return `READ BACK: ${clear} of ${total} clear`;
}

// "Task: probe": picture questions on built cards, no builder. Lines `Probe: <card> [scene] <probes.json>` (scene: the card
// with that vignette type instead of its own); the report (each card's answers) is the task's done file.
async function probeTask(name, plan, M, say) {
  const rows = [], out = [`# Picture questions: ${name}`, '', `Model: ${M.name} (${M.label}); the word, label and buttons hidden; each question asked twice with the choices reordered.`, ''];
  let pass = 0, total = 0;
  for (const m of plan.matchAll(/^Probe:\s*(\S+)(?:\s+(q-[\w-]+))?\s+(\S+\.json)\s*$/gm)) {
    const [, card, scene, file] = m, tag = `${card}${scene ? `-${scene}` : ''}`;
    const r = await run(process.execPath, ['scripts/probe.mjs', card, '--probes', file, ...(scene ? ['--scene', scene] : []), '--model', M.name, '--out', `plans/qwen/probes/out/${bare(name)}/${tag}`], { ms: 30 * 60000 });
    if (/not answering/.test(r.out)) return SERVER_DOWN;
    const h = r.out.match(/## Picture questions: (\d+) of (\d+) PASS/);
    if (!h || ![0,1].includes(r.code) || r.timedOut) return 'NOT DONE: incomplete probe batch for ' + tag;
    if (h) { pass += Number(h[1]); total += Number(h[2]); }
    say(`probe ${tag}: ${h ? `${h[1]} of ${h[2]} PASS` : `no result (exit ${r.code})`}`);
    out.push(`## ${tag}`, '', ...(h ? r.out.split(/\r?\n/).filter((l) => /^\s+(PASS|FAIL) /.test(l)) : ['```', tail(r.out, 12), '```']), '');
  }
  out.splice(3, 0, `**${pass} of ${total} PASS**`, '');
  mkdirSync(D, { recursive: true }); writeFileSync(`${D}/${name}`, out.join('\n') + '\n');
  return `PROBED: ${pass} of ${total} PASS`;
}

let reviewOff = has('--no-review') ? 'turned off (--no-review)' : null;

const SERVER_DOWN = 'waiting: the model server is not running';
// a checker that crashed on its own code (a JS error whose stack never passes through code the model wrote: a q-*.js
// scene, a library object, a layout's make code) is our bug, not the model's: the task stops for Opus instead of the
// model spending rounds on it (131 掛ける spent 29 min, and edited inspect.mjs, on a NaN moment of ours)
function toolCrash(out) {
  const at = out.split(/\r?\n/).findIndex((l) => /\b(TypeError|ReferenceError|RangeError|SyntaxError|Error): /.test(l));
  if (at < 0) return null;
  const frames = out.split(/\r?\n/).slice(at, at + 25).filter((l) => /^\s+at /.test(l));
  const near = out.split(/\r?\n/).slice(Math.max(0, at - 3), at + 3).join(' ');
  if (!frames.length || /vignettes[\\/]q-(?!common)[\w-]+\.js|pieces[\\/]objects[\\/]/.test(near) || frames.some((l) => /vignettes[\\/]q-(?!common)[\w-]+\.js|pieces[\\/]objects[\\/]|<anonymous>|eval at|new Function/.test(l))) return null;
  return [out.split(/\r?\n/)[at].trim(), ...frames.slice(0, 3).map((l) => l.trim())].join(' | ');
}
async function doPlan(name) {
  for (const dir of [L,D,LOOP,'.cache']) mkdirSync(dir,{recursive:true});
  STUCK.clear();
  const before = git('rev-parse HEAD'), text = readFileSync(`${Q}/${name}`, 'utf8').replace(/^\uFEFF/,'');
  const obj = /^Task:[ \t]*object\b/m.test(text) && text.match(/^Object:[ \t]*([a-z][a-z0-9-]*)[ \t]*$/m)?.[1];
  const idx = 'src/effects/pieces/objects/index.js';
  const initial = obj && existsSync(idx) ? readFileSync(idx,'utf8') : null;
  let result;
  try {
    blindPatterns(text);
    const kind = text.replace(/^\uFEFF/,'').match(/^Task:[ \t]*([^\r\n]*)/m)?.[1]?.trim();
    if (kind != null && !['plan','object','readback','probe','build'].includes(kind)) throw Error('unknown Task type: ' + kind);
    result = await executeTask(name);
  } catch (e) {
    if (e.message.startsWith('reviewer changed files')) throw e;
    if (e.message === SERVER_DOWN) result = SERVER_DOWN;
    else {
      log(name + ': interrupted: ' + e.message);
      // Never sweep unknown changes into the next task after an unexpected exception.
      if (git('status --porcelain')) throw e;
      result = 'NOT DONE: ' + e.message.replace(/\s+/g,' ').slice(0,400);
    }
  }
  if (result === SERVER_DOWN && git('rev-parse HEAD') === before && !git('status --porcelain')) return SERVER_DOWN;
  if (result === SERVER_DOWN && initial != null && !initial.includes(`OBJECTS['${obj}']`) &&
      !git('status --porcelain') && git('log -1 --format=%s') === `Object task ${bare(name)}: stub for ${obj}` &&
      git('rev-parse HEAD~1') === before) {
    // The only commit is our own stub. Undo that commit without rewriting history.
    gitArgs('revert','--no-edit','HEAD');
    return SERVER_DOWN;
  }
  if (result === SERVER_DOWN) {
    // Keep edits for recovery. This branch is a dedicated worker checkout.
    commitLeftovers('Interrupted local task ' + name);
    guard(name,before);
  }
  if (initial != null && !result.startsWith('OBJECT DONE') && !initial.includes(`OBJECTS['${obj}']`) &&
      existsSync(idx) && readFileSync(idx,'utf8').startsWith(initial.trimEnd())) {
    writeFileSync(idx,initial);
  }
  // A task that leaves a .js file that won't parse breaks the whole app (every later card's checks time out on
  // "Unexpected token"), so put such files back as they were before the task, whatever the outcome.
  const broken = brokenJs(before);
  if (broken.length) {
    for (const f of broken) {
      try { gitArgs('checkout', before, '--', f); } catch { try { unlinkSync(f); } catch {} }
    }
    log(name + ': put back files that did not parse: ' + broken.join(', '));
    if (result !== SERVER_DOWN) result += ` (put back, did not parse: ${broken.join(', ')})`;
  }
  const loop = `${LOOP}/${bare(name)}.md`;
  if (result === SERVER_DOWN || !existsSync(loop) || !readFileSync(loop,'utf8').includes('## Outcome: ' + result + ' (')) {
    const msg = result === SERVER_DOWN ? 'NOT DONE: server interrupted the task. Inspect saved work before requeue.' : result;
    writeFileSync(loop, '# Loop: ' + name + '\n\n## Outcome: ' + msg + '\n');
  }
  if (!existsSync(`${D}/${name}`)) writeFileSync(`${D}/${name}`, '# Watcher result\n\n' +
    (result === SERVER_DOWN ? 'NOT DONE: server interrupted the task. Inspect saved work before requeue.' : result) + '\n');
  commitLeftovers('Watcher final status ' + name);
  return result;
}

async function executeTask(name) {
  const t0 = Date.now(); let base = git('rev-parse HEAD'), plan = readFileSync(`${Q}/${name}`, 'utf8').replace(/^\uFEFF/,''); const M = modelFor(planModel(plan));
  const rec = [`# Loop: ${name}`, '', `Model: ${M.name} (${M.label}): pi ${M.pi}${M.repair ? `; repair rounds --thinking ${M.repair}` : ''}.`, '', `Started ${new Date().toISOString()} at ${base.slice(0, 7)}.`, ''];
  const snapshot = `plans/qwen/goals/${bare(name)}.layout.json`;
  if (/^Recheck:/m.test(plan)) {
    const card = plan.match(/^Card:[ \t]*(\S+)/m)?.[1];
    const gl = `plans/qwen/goals/${bare(name)}.json`;
    if (!card || !existsSync(snapshot) || !existsSync(gl)) throw Error('missing approved-object layout, goals or card');
    // the plan's layout again, with the real objects where it had boxes. Only a check that can't finish stops the build:
    // what the real shapes changed goes to the builder, who can still move, turn or scale things (192 was held for good)
    const measure = async () => {
      const r = await run(process.execPath,['scripts/plan-check.mjs',card,snapshot,'--goals',gl,'--require-objects'],{ms:300000});
      if (r.timedOut || ![0,1].includes(r.code) || !/^## Goals the layout can check:/m.test(r.out)) throw Error('real-object layout could not be measured: ' + tail(r.out,4));
      return r.out.split(/\r?\n/).filter(l => /^\s*FAIL /.test(l)).map(l => l.trim());
    };
    let fails = await measure();
    const goals = JSON.parse(readFileSync(gl,'utf8').replace(/^\uFEFF/,'')), eased = fails.length ? easeBig(goals, fails) : [];
    if (eased.length) { writeFileSync(gl, JSON.stringify(goals, null, 1) + '\n'); fails = await measure(); rec.push(`Size goals set for a box, now the card rule: ${eased.join('; ')}.`); }
    if (fails.length) writeFileSync(`${Q}/${name}`, `${plan.trimEnd()}\n\n## Notes from the real objects\n\nThe plan was measured with plain boxes. With the real objects in their places these goals miss; move, turn or scale\nthings a little so the built scene meets them:\n\n${fails.map(l => `- ${l.slice(5, 500)}`).join('\n')}\n`);
    if (eased.length || fails.length) { git(`add ${gl} "${Q}/${name}"`); git(`commit -q -m "Real objects measured for ${bare(name)}"`); base = git('rev-parse HEAD'); plan = readFileSync(`${Q}/${name}`, 'utf8').replace(/^\uFEFF/,''); }
    rec.push(`Real-object layout rechecked before builder${fails.length ? `: ${fails.length} goal${fails.length > 1 ? 's' : ''} passed on to it` : ''}.`);
  }
  let why = null, badNote = null, notes = '', reviews = 0, outcome = null, lastCheck = null, round = 0, ran = 0, sentBack = false;
  const say = (s) => { rec.push(s); log(s.split('\n')[0]); };
  if (M.error) {   // a model the watcher can't run: say so once (a NOT DONE report), don't retry every minute
    mkdirSync(D, { recursive: true }); writeFileSync(`${D}/${name}`, `# NOT DONE (written by qwen-watch)\n\nThe plan's model can't run: ${M.error}.\n`);
    rec[2] = `Model: ${planModel(plan)}: ${M.error}.`; outcome = `NOT DONE: ${M.error}`;
  }
  if (!outcome && /^Task:\s*object\b/m.test(plan)) { outcome = await objectTask(name, plan, M, t0, base, rec, say); if (outcome === SERVER_DOWN) return SERVER_DOWN; ran = 1; }
  if (!outcome && /^Task:\s*readback\b/m.test(plan)) { outcome = await readbackTask(name, plan, M, say); if (outcome === SERVER_DOWN) return SERVER_DOWN; ran = 1; }
  if (!outcome && /^Task:\s*probe\b/m.test(plan)) { outcome = await probeTask(name, plan, M, say); if (outcome === SERVER_DOWN) return SERVER_DOWN; ran = 1; }
  if (!outcome && /^Task:\s*plan\b/m.test(plan)) {
    outcome = await planTask(name, plan, M, t0, base, rec, say);
    if (outcome === SERVER_DOWN) return SERVER_DOWN;
    ran = 1;
  }
  for (round = 1; !outcome; round++) {
    if (round > ROUNDS) { outcome = `NOT DONE: ${ROUNDS} Qwen rounds used`; break; }
    if (Date.now() - t0 > PLAN) { outcome = `NOT DONE: the plan's ${mins(PLAN)} min are used`; break; }
    say(`## Round ${round}: Qwen ${round === 1 ? 'builds' : 'fixes'}`);
    ran++; const r = await runPi(name, round, round === 1 ? firstPrompt(name, plan) : fixPrompt(name, round, why, plan, notes), Math.min(round === 1 ? M.first : M.later, PLAN - (Date.now() - t0)), M);
    if (r.stuck) say(`Watcher: stopped Qwen's round early: ${r.stuck}`);
    if (peeks(r.sd,plan,name).length) {
      commitLeftovers('Blind audit hold ' + name); guard(name,base);
      outcome = 'NOT DONE: blind broken, exclude this trial'; break;
    }
    if (r.stuckAgain) { commitLeftovers('Stuck task ' + name); guard(name,base); outcome = `NEEDS OPUS: stuck twice on the same thing: ${r.stuckLines.join(' / ').slice(0, 300)}`; say(`Watcher: ${outcome}`); push(name, rec); break; }
    mkdirSync(L, { recursive: true }); mkdirSync(D, { recursive: true }); mkdirSync(LOOP, { recursive: true });
    const sfx = round > 1 ? `-r${round}` : '', status = r.timedOut ? 'timed out' : r.code ?? r.signal ?? r.error;
    writeFileSync(`${L}/${bare(name)}${sfx}.log`, `model ${M.name} (${M.label}): pi ${r.args.join(' ')}\npi exit ${status} after ${mins(r.ms)} min\n\n${r.out.trim()}\n`);
    const ss = existsSync(r.sd) ? readdirSync(r.sd).filter((f) => f.endsWith('.jsonl')).sort() : [];
    notes = ''; if (ss.length) try { notes = roundNotes(readFileSync(`${r.sd}/${ss.at(-1)}`, 'utf8')); } catch {}   // for the next round: a fresh session remembers nothing
    if (ss.length) { const tm = await run(process.execPath, ['scripts/qwen-times.mjs', `${r.sd}/${ss.at(-1)}`], { ms: 60000 }); if (tm.code === 0) writeFileSync(`${L}/${bare(name)}${sfx}.times.md`, `Model: ${M.name} (${M.label})\n\n${tm.out}`); }
    rec.push(`pi (${M.name}${round > 1 && M.repair ? `, --thinking ${M.repair}` : ''}): ${status} after ${mins(r.ms)} min.`);
    // no report: say so, so Opus sees it and the plan isn't retried forever
    if (!existsSync(`${D}/${name}`)) writeFileSync(`${D}/${name}`, `# NOT DONE (written by qwen-watch)\n\npi ended (${status}) after ${mins(r.ms)} min without a report. Last lines of its output:\n\n\`\`\`\n${tail(r.out, 40)}\n\`\`\`\n`);
    gitArgs('restore','--source='+base,'--staged','--worktree','--','scripts/qtool.mjs','scripts/lib/input-json.mjs','scripts/lib/plan-shapes.mjs');
    const restore = await run(process.execPath, ['scripts/qtool.mjs', 'restore'], { ms: 60000 });
    if (restore.code !== 0) throw Error('try_value restore failed: ' + tail(restore.out,3));   // a try_value cut off mid-way: put its file back
    commitLeftovers(`Qwen (${M.name}): ${name}: round ${round} pi log and anything left uncommitted`);
    const g = guard(name, base); if (g) say(`Watcher: ${g}.`);
    // a tool call the server or pi rejected (Glimmer 170: "Tool 'edit' arguments violate 'required' at /edits/0") ends pi
    // mid-build; that is one bad call, not a dead builder: check what it has and go on with the next round
    const badCall = r.code !== 0 && !r.stuck && !r.timedOut ? (r.out.match(/Tool '[^']+' arguments [^\n]{0,160}|invalid tool call[^\n]{0,160}|tool_calls?[^\n]{0,40}(invalid|malformed|parse)[^\n]{0,120}/i) ?? [])[0] : null;
    if (badCall) { say(`Watcher: pi stopped on a rejected tool call (${badCall}); checking what was built and going on`); badNote = `Your last round was cut off because one tool call was rejected: ${badCall}. Give every tool call all its required arguments (an edit needs, for each entry of "edits", both "oldText" and "newText", spelled exactly so (not old_str, new_str, old_string or new_string); to change a whole file, use write). Pick up where you stopped: the files you already wrote are still there.`; }
    else if (r.code !== 0 && !r.stuck && !r.timedOut) { outcome = 'NOT DONE: builder process failed'; break; }
    lastCheck = { ...(await check(name, plan, M.name)), model: M.label };
    say(`Watcher's checks: ${lastCheck.testOk ? 'npm test passed' : 'npm test FAILED'}; ${lastCheck.goalsOk == null ? 'no goals to check' : lastCheck.goalsLine}`);
    if (lastCheck.goalLines?.length) rec.push('```', ...lastCheck.goalLines, '```');
    if (lastCheck.inspectTail) rec.push('```', lastCheck.inspectTail, '```');
    if (!lastCheck.ok && lastCheck.crash) { say(`Watcher: TOOL CRASH: ${lastCheck.crash}`); outcome = `NEEDS OPUS: tool crash (ours, not the build's): ${lastCheck.crash.slice(0, 200)}`; push(name, rec); break; }
    if (!lastCheck.ok) { why = syntaxNote(base) + (badNote ? `${badNote}\n\n` : '') + checkText(lastCheck) + (g ? `\n\nAlso: the watcher ${g}.` : ''); badNote = null; push(name, rec); continue; }
    // The review starts on a clean tree. Checkers can leave tracked render artefacts.
    commitLeftovers('Build checks ' + name);
    // what two fresh pairs of eyes take it to mean (both must say the word themselves). Another word: one round to fix that, then the card waits for a person
    // instead of being approved (2026-12-22: both 忙しい scenes passed every number, were approved, and taught another word)
    const lostTo = plan.match(/^Card:[ \t]*(\S+)/m)?.[1] ? await guessedTwice(plan.match(/^Card:[ \t]*(\S+)/m)[1], M, rec, say) : null;
    if (lostTo && sentBack) { outcome = `NEEDS A LOOK: every number passes, but two fresh models did not both say the word: ${lostTo.replace(/\s+/g, ' ').slice(0, 220)}`; break; }
    if (lostTo && round < ROUNDS) {
      sentBack = true; why = `Every measured goal passes, but the scene is approved only when two fresh models in a row say the word from the picture alone, and one did not.\n\n${lostTo}\n\nKeep the plan's story and goals. Make what says the meaning bigger, clearer and last, and make what says the other word smaller or quieter, then check the goals again.`;
      say('Watcher: sent back, the word was not guessed twice'); push(name, rec); continue;
    }
    const who = planReviewer(plan) === 'local' ? 'local reviewer' : 'Opus';
    if (reviewOff && who === 'Opus') { outcome = `CHECKS PASS, NOT REVIEWED (review ${reviewOff})`; break; }
    let v = null;
    for (let tries = 0; tries < 2 && (tries || reviews < REVIEWS); tries++) {   // a retry for a malformed answer is always allowed
      reviews++; say(`${who} reviews (call ${reviews} of ${REVIEWS})`);
      v = who === 'Opus' ? await review(name, base, lastCheck, round, tries ? v?.session : null) : await localReview(name, base, lastCheck, round, plan);
      rec.push(`${v.who ?? who}: ${v.error ?? v.decision}${v.cost != null ? ` (list-price estimate $${v.cost.toFixed(2)}: on a subscription it is not billed per call)` : ''}${v.denials?.length ? `; denied: ${v.denials.join(', ')}` : ''}`);
      if (!v.bad || (who === 'Opus' && !v.session)) break;
    }
    if (!v) { outcome = `NOT DONE: checks pass but the ${REVIEWS} review calls are used`; break; }
    if (v.error) { outcome = `NOT DONE: the review failed: ${v.error}`; break; }
    rec.push('', `> ${v.summary}`, ...(v.fixes ?? []).map((f, i) => `- ${f.id ?? `F${i + 1}`} (${f.where}): ${f.problem} -> ${f.change}`), '');
    if (v.decision === 'approve') outcome = `APPROVED by ${v.who ?? who}`;
    else if (v.decision === 'needs_opus') outcome = 'NEEDS OPUS: the plan itself needs work (see the summary)';   // (or a new plan from whoever plans)
    else { why = `The ${who === 'Opus' ? 'Opus' : 'local'} reviewer looked at round ${round} and asks for these fixes:\n\n${v.fixes.map((f, i) => `${f.id ?? `F${i + 1}`}. In ${f.where}: ${f.problem}\n   Change: ${f.change}`).join('\n')}`; push(name, rec); }
  }
  if (ran && /^Task:[ \t]*(plan|object)\b/m.test(plan)) ran = rec.filter(l => /^## Round /.test(l)).length + Number(/^Task:[ \t]*plan\b/m.test(plan));
  const local = planReviewer(plan) === 'local', opusCalls = local ? 0 : reviews;
  say(`## Outcome: ${outcome} (${mins(Date.now() - t0)} min, ${reviews} ${local ? 'local review' : 'Opus'} call${reviews === 1 ? '' : 's'})`);
  // one row per finished plan, so the models can be compared side by side
  const R = 'plans/qwen/results.md', goals = lastCheck?.goalsLine?.match(/(\d+) of (\d+)/);
  if (!existsSync(R)) writeFileSync(R, '# Qwen watcher results\n\nOne row per plan the watcher finished (written by qwen-watch.mjs). Details: plans/qwen/loop/<plan>.md.\n\n| Date | Plan | Model | Outcome | Goals | Rounds | Minutes | Opus calls |\n|---|---|---|---|---|---|---|---|\n');
  writeFileSync(R, `${readFileSync(R, 'utf8')}| ${new Date().toISOString().slice(0, 16).replace('T', ' ')} | ${bare(name)} | ${M.name ?? planModel(plan)} | ${outcome.split(/[:(\r\n]/,1)[0].replaceAll('|','/').trim()} | ${goals ? `${goals[1]}/${goals[2]}` : '-'} | ${ran} | ${mins(Date.now() - t0)} | ${opusCalls} |\n`);
  push(name, rec);
  return outcome;
}
function push(name, rec) {
  writeFileSync(`${LOOP}/${bare(name)}.md`, `${rec.join('\n')}\n`);
  commitLeftovers(`Qwen loop: ${name}`);
  // Local checkpoint only. Synchronize solely between tasks.
}
// pull the branch; when this PC has commits it hasn't pushed yet (a failed push), merge instead of stopping for good
function sync() {
  try { git(`pull -q --no-rebase --no-edit origin ${BRANCH}`); }
  catch (e) { try { git('merge --abort'); } catch {} throw new Error(`the pull could not merge (a conflict: fix it by hand): ${e.stderr?.toString().trim() || e.message}`); }
}

// ---- several agents at once ----
function agentCount() {
  let n = arg('--agents'); if (n == null) try { n = JSON.parse(readFileSync('scripts/qwen-models.json', 'utf8')).agents; } catch {}
  return Math.min(16, Math.max(1, Math.floor(Number(n)) || 1));
}
const queueRows = () => (existsSync(Q) ? readdirSync(Q) : []).filter(f => f.endsWith('.md')).map(name => {
  const report = existsSync(`${D}/${name}`), file = `${LOOP}/${bare(name)}.md`;
  return {name,report,text:readFileSync(`${Q}/${name}`,'utf8').replace(/^\uFEFF/,''),loop:report && existsSync(file) ? readFileSync(file,'utf8') : ''};
});
const inDir = (dir, ...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8', maxBuffer: 32 << 20, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
// an agent's own copy of the repo, at this checkout's commit: a git worktree (it shares the history), with this
// checkout's node_modules. What an earlier, interrupted run left there is thrown away: its task was never merged.
function agentCopy(slot) {
  // (git must not see the link: "node_modules/" in .gitignore means a real folder)
  const ex = join(resolvePath(git('rev-parse --git-common-dir')), 'info', 'exclude'), had = existsSync(ex) ? readFileSync(ex, 'utf8') : '';
  if (!/^\/node_modules$/m.test(had)) { mkdirSync(dirname(ex), { recursive: true }); writeFileSync(ex, `${had.trimEnd()}\n/node_modules\n`); }
  const dir = join(process.env.QWEN_AGENTS_DIR || `${resolvePath('.')}-agents`, String(slot)), head = git('rev-parse HEAD'), branch = `agent-${slot}`;
  if (!existsSync(join(dir, '.git'))) { mkdirSync(dirname(dir), { recursive: true }); gitArgs('worktree', 'prune'); gitArgs('worktree', 'add', '-q', '--force', '-B', branch, dir, head); }
  else { try { inDir(dir, 'merge', '--abort'); } catch {} inDir(dir, 'checkout', '-q', '-f', '-B', branch, head); inDir(dir, 'clean', '-fdq'); }
  if (existsSync('node_modules') && !existsSync(join(dir, 'node_modules'))) symlinkSync(resolvePath('node_modules'), join(dir, 'node_modules'), WIN ? 'junction' : 'dir');
  // (the watcher's own tests passed here already: an agent's npm test need not run them again)
  if (existsSync('.cache/pipeline-tests.json')) { mkdirSync(join(dir, '.cache'), { recursive: true }); copyFileSync('.cache/pipeline-tests.json', join(dir, '.cache/pipeline-tests.json')); }
  return dir;
}
const SERVER_EXIT = 75, tries = new Map();   // tasks an unreachable server cut off, and how often
function startAgent(name, slot, n) {
  const dir = agentCopy(slot), base = inDir(dir, 'rev-parse', 'HEAD'), pass = process.argv.slice(2).filter((a, i, all) => !['--agents', '--every', '--once'].includes(a) && !['--agents', '--every'].includes(all[i - 1]));
  const env = { ...process.env, QWEN_SLOW: String(1 + (n - 1) / 4), JP_CPUS: String(Math.max(1, Math.floor(cpus().length / n))) };
  const proc = spawnLocal(process.execPath, ['scripts/qwen-watch.mjs', '--task', name, ...pass], { cwd: dir, env, detached: !WIN, stdio: ['ignore', 'pipe', 'pipe'] });
  const show = (d) => { for (const l of d.toString('utf8').split(/\r?\n/)) if (l.trim()) console.log(`(${slot}) ${l}`); };
  proc.stdout.on('data', show); proc.stderr.on('data', show);
  const done = new Promise((ok) => { proc.on('error', (e) => { log(e.message); ok({ name, slot, dir, base, code: -1 }); }); proc.on('close', (code) => ok({ name, slot, dir, base, code })); });
  agents.set(name, { proc, slot, done }); log(`Starting ${name} (agent ${slot})`);
}
// an agent's finished commits come back here. A clash (two tasks changed the same lines) keeps the agent's work on a
// branch of its own and says so in the task's report; nothing here is left half merged.
function bringBack({ name, slot, dir, code }) {
  if (code === SERVER_EXIT) { const k = (tries.get(name) ?? 0) + 1; tries.set(name, k); if (k < 3) { log(`${name}: the model server stopped answering; it will run again`); return false; } }
  else if (code !== 0) { const k = (tries.get(name) ?? 0) + 1; tries.set(name, k); if (k < 2) { log(`${name}: agent ${slot} stopped (exit ${code}); it will run again`); return true; } }
  const before = git('rev-parse HEAD'); let clash = null;
  try { gitArgs('-c', 'merge.jpkeys.driver=node scripts/merge-keys.mjs %O %A %B %P', 'merge', '-q', '--no-ff', '--no-edit', '-m', `Merge ${bare(name)} (agent ${slot})`, `agent-${slot}`); }
  catch (e) { clash = gitArgs('diff', '--name-only', '--diff-filter=U').split(/\r?\n/).filter(Boolean).join(', ') || (e.stderr?.toString().trim() ?? e.message); try { git('merge --abort'); } catch {} }
  if (!clash) { const bad = brokenJs(before); if (bad.length) { clash = `${bad.join(', ')} (merged, it no longer parses)`; gitArgs('reset', '-q', '--hard', before); } }
  if (!clash && existsSync(`${D}/${name}`)) return true;
  // no clean merge, or an agent that ended twice without a report: say so, once, so the task doesn't start over for ever
  const keep = `agent-work/${bare(name)}`; gitArgs('branch', '-f', keep, `agent-${slot}`);
  try { gitArgs('push', '-q', '-f', 'origin', keep); } catch {}
  const why = clash ? `its work could not be merged: ${clash}` : `the agent stopped (exit ${code}) before a report`;
  mkdirSync(D, { recursive: true }); mkdirSync(LOOP, { recursive: true });
  writeFileSync(`${D}/${name}`, `# NOT DONE (written by qwen-watch)\n\n${why[0].toUpperCase()}${why.slice(1)}. The work is on the branch ${keep}.\n`);
  writeFileSync(`${LOOP}/${bare(name)}.md`, `# Loop: ${name}\n\n## Outcome: NOT DONE: ${why.replace(/\s+/g, ' ')}\n`);
  commitLeftovers(`Agent work kept aside: ${name}`); log(`${name}: ${why}; kept on the branch ${keep}`);
  return true;
}
async function manyAgents(n) {
  const mark = gitArgs('rev-parse', '--git-path', 'qwen-active.json'); let stop = false, said = '';
  writeFileSync(mark, JSON.stringify({ name: `${n} agents`, pid: process.pid }), { flag: 'wx' });
  try {
    for (;;) {
      const { ready, waiting } = readyTasks(queueRows(), [...agents.keys()]);
      if (!stop) for (const name of ready.slice(0, Math.max(0, n - agents.size))) {
        const used = new Set([...agents.values()].map((a) => a.slot)); let slot = 1; while (used.has(slot)) slot++;
        startAgent(name, slot, n);
      }
      if (!agents.size) { if (!stop) waiting.forEach(log); return; }
      const now = [...agents.keys()].join(', '); if (now !== said) { said = now; log(`${agents.size} of ${n} agents working: ${now}`); }
      // until one is done, or it is time to look for new tasks
      const r = await Promise.race([...[...agents.values()].map((a) => a.done), new Promise((ok) => setTimeout(ok, every).unref?.())]);
      if (r) { agents.delete(r.name); if (!bringBack(r)) stop = true; }
      try {
        sync(); if (git('rev-list --count FETCH_HEAD..HEAD') !== '0') gitArgs('push', '-q', 'origin', BRANCH);
      } catch (e) { log(`could not pull or push now: ${e.stderr?.toString().trim() || e.message}`); }
      if (r) log(`${r.name}: ${queueRows().find((x) => x.name === r.name)?.loop.match(/^## Outcome: (.*)$/m)?.[1] ?? 'stopped'}`);
      if (!stop && fingerprint() !== SELF_TEXT) { stop = true; log('the watcher itself was updated: the agents finish what they are on, then it restarts'); }
    }
  } finally { for (const a of agents.values()) kill(a.proc); agents.clear(); try { unlinkSync(mark); } catch {} }
}

async function pass() {
  const active = gitArgs('rev-parse','--git-path','qwen-active.json');
  // a marker left by a worker that is gone (window closed, PC restarted) with nothing uncommitted is cleared: the task
  // was never finished, so it simply runs again. A live worker, or edits left behind, still stop the pass.
  if (existsSync(active)) {
    let m = {}; try { m = JSON.parse(readFileSync(active, 'utf8')); } catch {}
    let alive = true; if (Number.isInteger(m.pid) && m.pid !== process.pid) { try { process.kill(m.pid, 0); } catch (e) { alive = e.code === 'EPERM'; } }
    if (!alive && !git('status --porcelain --untracked-files=no')) { unlinkSync(active); log(`cleared a stale marker: ${m.name ?? '?'} was interrupted and will run again`); }
    else throw Error(`Active or interrupted worker (${m.name ?? '?'}, pid ${m.pid ?? '?'}${alive ? ', still running' : ', edits left uncommitted'}). Inspect ${active} before resuming.`);
  }
  if (WIN) {
    launchSpec(process.env.PI_CMD || 'pi', []);
    launchSpec('npm', []);
  }
  // untracked files (a stray download, an editor's temp file) don't stop the watcher; they are named so they can be tidied
  if (git('status --porcelain --untracked-files=no')) throw Error('the repo has uncommitted changes: skipping (commit or undo them first)');
  const stray = git('status --porcelain').split(/\r?\n/).filter((l) => l.startsWith('??')); STRAY = stray.map((l) => l.slice(3).replace(/^"|"$/g, '')); if (stray.length) log(`untracked files (left alone): ${stray.slice(0, 5).map((l) => l.slice(3)).join(', ')}${stray.length > 5 ? ` and ${stray.length - 5} more` : ''}`);
  if (git('rev-parse --abbrev-ref HEAD') !== BRANCH) { git(`fetch origin ${BRANCH}`); git(`checkout ${BRANCH}`); }
  sync();
  if (git('rev-list --count FETCH_HEAD..HEAD') !== '0') gitArgs('push','-q','origin',BRANCH);
  // the pull brought a new watcher: run the new one in this window instead (no Ctrl+C and restart needed)
  if (fingerprint() !== SELF_TEXT) {
    log('the watcher itself was updated by the pull: restarting with the new version');
    const r = spawnSync(process.execPath, process.argv.slice(1), { stdio: 'inherit' });
    process.exit(r.status ?? 0);
  }
  const n = agentCount();
  if (n > 1) return manyAgents(n);
  // No two watcher instances may own a checkout. A crashed worker leaves a visible hold.
  const attempted = new Set();
  while (existsSync(Q)) {
    const rows = queueRows();
    const {next,waiting} = schedule(rows);
    if (!next) { waiting.forEach(log); return; }
    if (attempted.has(next)) throw Error('no queue progress: ' + next);
    attempted.add(next);
    log('Starting ' + next);
    const mark = gitArgs('rev-parse','--git-path','qwen-active.json');
    writeFileSync(mark, JSON.stringify({name:next,base:git('rev-parse HEAD'),pid:process.pid}), {flag:'wx'});
    const result = await doPlan(next);
    unlinkSync(mark);
    if (git('rev-list --count FETCH_HEAD..HEAD') !== '0') gitArgs('push','-q','origin',BRANCH);
    log(next + ': ' + result);
    if (result === SERVER_DOWN) return;
  }
}

// --calibrate plans/qwen/calibrate.json: does the local reviewer catch what Opus caught? Each entry puts an old build's
// scene back (on a throwaway commit), runs the watcher's checks and the local review as in a real round (no builder
// report), and notes the verdict against what Opus said. Results: plans/qwen/calibration/<date>-<model>.md. Stop the
// watcher first (both use the model and the repo).
if (arg('--calibrate')) {
  if (git('status --porcelain --untracked-files=no')) { log('the repo has uncommitted changes: commit or undo them first'); process.exit(1); }
  git(`pull --ff-only origin ${BRANCH}`);
  const list = JSON.parse(readFileSync(arg('--calibrate'), 'utf8')), model = REVIEW_LOCAL_MODEL ?? 'qwen4', rows = [], t0 = Date.now();
  for (const e of list) {
    const plan = readFileSync(`${Q}/${e.plan}`, 'utf8'), t1 = Date.now();
    log(`calibrate ${e.name}: ${e.plan} with the scene of ${e.commit} (Opus said ${e.expect})`);
    git('checkout -q --detach');
    for (const f of e.files) writeFileSync(f, git(`show ${e.commit}:${f}`) + '\n');
    git(`commit -q --allow-empty -am "calibrate: ${e.name}"`);
    let c = null, v = null;
    try {
      c = { ...(await check(e.plan, plan)), model: `calibration (${e.commit})` };
      v = await localReview(e.plan, 'HEAD~1', c, 1, plan, { tag: e.name, model, noReport: true });
    } catch (err) { v = { error: err.message }; }
    git(`checkout -q -f ${BRANCH}`);
    const got = v?.error ? `error: ${v.error}` : v.decision, ok = got === e.expect || (e.expect === 'fix' && got === 'needs_opus');
    rows.push(`| ${e.name} | ${e.commit} | ${e.expect} | ${got} | ${ok ? 'yes' : 'NO'} | ${c?.goalsLine?.replace(/^## /, '') ?? '-'} | ${mins(Date.now() - t1)} | ${(v?.summary ?? e.why ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ').slice(0, 400)} |`);
    log(`calibrate ${e.name}: local ${model} said ${got} (${ok ? 'agrees with Opus' : 'DIFFERS from Opus'})`);
  }
  const R = `plans/qwen/calibration/${new Date().toISOString().slice(0, 10)}-${model}.md`, agree = rows.filter((r) => r.includes('| yes |')).length;
  mkdirSync('plans/qwen/calibration', { recursive: true });
  writeFileSync(R, `# Local reviewer calibration: ${model}\n\n${agree} of ${rows.length} verdicts agree with Opus (${mins(Date.now() - t0)} min). Logs: .cache/calibrate/<name>.review.log.\n\n| Build | Scene from | Opus | Local | Agree | Watcher's checks | Min | Local summary |\n|---|---|---|---|---|---|---|---|\n${rows.join('\n')}\n`);
  git(`add ${R}`); git(`commit -q -m "Local reviewer calibration: ${model}, ${agree} of ${rows.length} agree with Opus"`);
  try { git(`push -q origin ${BRANCH}`); } catch (err) { log(`push failed: ${err.message}`); }
  log(`calibration done: ${agree} of ${rows.length} agree with Opus; ${R}`);
  process.exit(0);
}

// Opus runs on your Claude Code login unless ANTHROPIC_API_KEY is set, which would bill the API instead
if (!reviewOff && process.env.ANTHROPIC_API_KEY && !has('--review-api')) reviewOff = 'off: ANTHROPIC_API_KEY is set, so Claude Code would bill the API instead of your subscription (unset it, or pass --review-api to accept)';
if (!reviewOff && REVIEWER !== 'local') { const v = await run(CLAUDE, ['--version'], { ms: 60000 }); if (v.code !== 0) reviewOff = `off: "${CLAUDE} --version" failed (${tail(v.out, 2).trim()}): Claude Code is not installed where this window can find it (in PowerShell, \`claude --version\` should print a version; or set CLAUDE_CMD to its full path)`; else log(`Opus reviews with ${CLAUDE} ${v.out.trim()} (model ${MODEL}, ${process.env.ANTHROPIC_API_KEY ? 'API key: billed' : 'your Claude login'})`); }
if (reviewOff) log(`Opus review ${reviewOff}`);
{ const M = modelFor(DEFAULT_MODEL); if (M.error) { log(`can't start: ${M.error}`); process.exit(1); }
  log(`watching ${BRANCH} for plans in ${Q} with ${M.label} (pi ${M.pi}${M.repair ? `; repair rounds --thinking ${M.repair}` : ''}); a plan's "Model:" line picks another (Ctrl+C stops)`); }
// one agent's work: this one task in this copy; the watcher that started it merges the commits
if (arg('--task')) {
  try { const r = await doPlan(arg('--task')); process.exit(r === SERVER_DOWN ? SERVER_EXIT : 0); }
  catch (e) { log(`error: ${e.stderr?.toString().trim() || e.message}`); process.exit(e.message === SERVER_DOWN ? SERVER_EXIT : 1); }
}
for (;;) {
  try { await pass(); } catch (e) { log(`error: ${e.stderr?.toString().trim() || e.message}`); if (once) process.exitCode = 1; }
  if (once) break;
  await new Promise((ok) => setTimeout(ok, every));
}
