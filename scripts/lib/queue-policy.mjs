// Completion belongs to the watcher. A builder may write a report halfway through a round.
export function taskFile(x) {
  return typeof x === 'string' && /^[\p{L}\p{N}_][\p{L}\p{N}_.-]*\.md$/u.test(x)
    && !/^(con|prn|aux|nul|com[1-9]|lpt[1-9])\./i.test(x);
}

export function dependencyOK(text, loop) {
  const last = loop.trimEnd().split(/\r?\n/).at(-1) ?? '';
  if (!last.startsWith('## Outcome: ') || /blind broken/i.test(last)) return false;
  const outcome = last.slice(12);
  if (/^Task:[ \t]*object\b/m.test(text)) return /^OBJECT DONE \(round [1-3]\) \(/.test(outcome);
  if (/^Task:[ \t]*plan\b/m.test(text)) return /^PLANNED\b/.test(outcome);
  if (/^Task:[ \t]*(readback|probe)\b/m.test(text)) return /^(?:READ BACK|PROBED): ([1-9]\d*) of \1 (?:clear|PASS)\b/.test(outcome);
  return /^APPROVED by /.test(outcome);
}

// Every task that can start now, in order. running: names already being worked on. A task whose card (or object) a running
// or earlier-listed task is changing waits for it, so two agents never write the same scene.
// Wait: all is a drain barrier. It never jumps past an unresolved named dependency, and runs alone.
export function readyTasks(rows, running = []) {
  const open = rows.filter(r => !r.report).sort((a,b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
  const index = new Map(rows.map(r => [r.name, r]));
  const subject = (text) => /^Task:[ \t]*object\b/m.test(text) ? 'object ' + (text.match(/^Object:[ \t]*(\S+)/m)?.[1] ?? '?')
    : text.match(/^Card:[ \t]*(\S+)/m)?.[1] ? 'card ' + text.match(/^Card:[ \t]*(\S+)/m)[1] : null;
  const busy = new Set(running.map(n => subject(index.get(n)?.text ?? '')).filter(Boolean));
  const ready = [], waiting = [], barriers = [];
  for (const {name, text} of open) {
    if (running.includes(name)) continue;
    const deps = [...text.matchAll(/^Wait:[ \t]*([^\r\n]*)/gm)].flatMap(m => m[1].split(/[,\s]+/).filter(Boolean));
    if (!taskFile(name)) { waiting.push(name + ' invalid task filename'); continue; }
    if (deps.length === 1 && deps[0] === 'all') { barriers.push(name); continue; }
    const reasons = [];
    for (const n of deps) {
      const r = index.get(n);
      if (!r) reasons.push(n + ' missing or invalid dependency');
      else if (!r.report) reasons.push(n + ' pending (check for a cycle)');
      else if (!dependencyOK(r.text, r.loop)) reasons.push(n + ' failed or unverified');
    }
    const s = subject(text);
    if (!reasons.length && s && busy.has(s)) { waiting.push(name + ' waits: another task is on ' + s); continue; }
    if (!reasons.length) { ready.push(name); if (s) busy.add(s); } else waiting.push(name + ' blocked by ' + reasons.join(', '));
  }
  if (!ready.length && !waiting.length && !running.length && barriers.length) ready.push(barriers[0]);
  return {ready, waiting};
}
// Re-evaluate after every task. Blocked rows stay open for an explicit repair.
export function schedule(rows) {
  const {ready, waiting} = readyTasks(rows);
  return {next: ready[0], waiting};
}

export function blindPatterns(text) {
  return [...text.matchAll(/^Blind:[ \t]*([^\r\n]*)/gm)]
    .flatMap(m => m[1].trim().split(/\s*,\s*/).filter(Boolean)).map(x => new RegExp(x, 'i'));
}

export function validScores(scores, ideas) {
  return Array.isArray(scores) && scores.length === ideas.length &&
    ideas.every(i => scores.filter(s => s?.idea === i.n).length === 1) &&
    scores.every(s => ['instant','story','life','new','sense'].every(k =>
      Number.isInteger(s[k]) && s[k] >= 0 && s[k] <= 3));
}

// Final inspection must render the installed scene. Never forward recipe, path or mode switches.
export function inspectArgs(plan) {
  const headers = [...plan.matchAll(/^Inspect:[ \t]*([^\r\n]*)/gm)];
  if (headers.length > 1) throw Error('Use one Inspect line');
  const args = headers[0]?.[1].trim().split(/\s+/).filter(Boolean) ?? [];
  const seen = new Set();
  for (let i=0; i<args.length; i++) {
    const flag = args[i];
    if (seen.has(flag)) throw Error('Duplicate Inspect flag ' + flag);
    seen.add(flag);
    if (['--strict','--people'].includes(flag)) continue;
    const value = args[++i] ?? '';
    const seconds = x => x.trim() && Number.isFinite(+x) && +x >= 0 && +x <= 99;
    if (flag === '--times' && value.split(',').every(seconds)) continue;
    if (flag === '--scan' && seconds(value) && +value >= 0.01 && +value <= 0.5) continue;
    if (flag === '--loop' && seconds(value) && +value > 0) continue;
    throw Error('Invalid Inspect option ' + flag + '. Use --loop seconds, --times t,t, --scan 0.01 to 0.5, --people or --strict');
  }
  return args;
}
