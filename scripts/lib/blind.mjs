// Blind trials: a queue file's "Blind:" lines name (as regular expressions) what a run may not open: another model's
// answer, its own earlier runs. scripts/pi/jp-tools.ts blocks a matching tool call before it runs; this reads the session
// afterwards and lists what was really opened. A call that was blocked showed the model nothing, so it does not count.
export function peeked(jsonl, pats, own = '') {
  const hits = new Set(), calls = [], blocked = new Set();
  for (const l of String(jsonl ?? '').split(/\r?\n/)) {
    let r; try { r = JSON.parse(l); } catch { continue; }
    const m = r?.message, parts = Array.isArray(m?.content) ? m.content : [];
    if (m?.role === 'toolResult') { if (parts.some((c) => /^\s*(Error:\s*)?Blind trial\. This reference is excluded/.test(c?.text ?? ''))) blocked.add(m.toolCallId); continue; }
    for (const c of parts) if (c?.type === 'toolCall' && !/^(write|edit)$/i.test(c.name ?? '')) calls.push(c);
  }
  for (const c of calls) {
    if (c.id != null && blocked.has(c.id)) continue;
    // its own report, a `git log --oneline` or `git show --stat` after its commit and a `git add` are not peeks
    const a = JSON.stringify(c.arguments ?? {}).replace(/\\\\/g, '/').replace(/git (log --oneline( -\d+)?|show --stat[^&;|"]*HEAD)/g, '').replaceAll(`plans/qwen/done/${own}`, '').replace(/git add [^&;|"]*/g, '');
    for (const p of pats) { const x = a.match(p); if (x) hits.add(x[0]); }
  }
  return [...hits];
}
// the "Blind:" lines of a task, to hand on to the objects and the build it queues
export const blindLines = (task) => [...String(task ?? '').matchAll(/^Blind:[ \t]*\S[^\r\n]*/gm)].map((m) => `${m[0]}\n`).join('');
