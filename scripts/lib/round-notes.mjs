// What a round found out, for the next one. Each repair round is a fresh session that remembers nothing: 186 (貸す)
// spent 20 minutes working out why its hands missed, timed out, and its next round worked it out all over again.
// Reads a pi session (jsonl) and keeps the builder's own short remarks: the ones that name a cause first, then its last
// few, plus how its checks went. Text only; '' when there is nothing worth passing on.
const CAUSE = /\b(found it|found the|turns out|the (real )?(cause|reason|problem|culprit|issue)|because|was wrong|were wrong|instead of|must (sit|be|come)|needs? to be|does(n't| not) (move|reach|work)|backwards|can(no|')t reach|exactly)\b/i;
const FOUND = /\b(found it|turns out|the (real )?(cause|reason|culprit) (is|was))\b/i;
const clean = (s) => s.replace(/\s+/g, ' ').trim();

export function roundNotes(jsonl, { max = 1800, last = 4 } = {}) {
  const says = [], scores = [];
  for (const line of String(jsonl ?? '').split(/\r?\n/)) {
    let r; try { r = JSON.parse(line); } catch { continue; }
    const m = r?.message, parts = typeof m?.content === 'string' ? [{ type: 'text', text: m.content }] : Array.isArray(m?.content) ? m.content : [];
    for (const p of parts) {
      if (p?.type !== 'text' || typeof p.text !== 'string') continue;
      if (m.role === 'assistant') { const t = clean(p.text); if (t.length > 25) says.push(t.length > 320 ? `${t.slice(0, 317)}...` : t); }
      else if (m.role === 'toolResult') { const s = p.text.match(/^## All checks: (\d+) of (\d+) PASS/m); if (s) scores.push([Number(s[1]), Number(s[2])]); }
    }
  }
  if (!says.length) return '';
  const tail = says.slice(-last), causes = says.slice(0, -last).filter((s) => CAUSE.test(s));
  // the newest causes matter most (an early guess is often overturned), but the order they came in is kept
  // what it says it FOUND goes in before anything else
  const keep = new Set(); let size = tail.reduce((n, s) => n + s.length + 3, 0);
  for (const s of [...causes.filter((x) => FOUND.test(x)).reverse(), ...causes.filter((x) => !FOUND.test(x)).reverse()]) { if (keep.has(s) || size + s.length + 3 > max) continue; keep.add(s); size += s.length + 3; }
  const best = scores.length ? scores.reduce((a, b) => (b[0] / b[1] > a[0] / a[1] ? b : a)) : null, end = scores.at(-1);
  return [`Notes from your last round, in your own words (you do not remember it; later notes overrule earlier ones; measure before you trust one):`,
    ...[...new Set([...causes.filter((s) => keep.has(s)), ...tail])].map((s) => `- ${s}`),
    ...(best ? [`- Your checks: best ${best[0]} of ${best[1]}, last ${end[0]} of ${end[1]}, ${scores.length} runs.`] : [])].join('\n');
}
