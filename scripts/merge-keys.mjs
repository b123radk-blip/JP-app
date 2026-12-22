// A git merge driver for the two shared lists several agents add to at once (src/effects/vcat-qw.js: one entry per scene;
// objects/library.json: one per object). A plain line merge calls two neighbouring additions a conflict; here each entry is
// merged on its own: whoever changed or added it wins, and only two different changes of the SAME entry are a conflict.
// Used by the watcher only (git -c merge.jpkeys.driver="node scripts/merge-keys.mjs %O %A %B %P"); writes the result to %A.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

// { head, blocks: Map key -> text, tail } (an entry keeps the comment lines above it), or null when it has another shape
export function parseList(text) {
  const lines = text.split('\n'), start = lines.findIndex((l) => /^export const \w+ = \{\s*$/.test(l)), end = lines.findLastIndex((l) => /^\};?\s*$/.test(l));
  if (start < 0 || end < start) return null;
  const blocks = new Map(); let cur = [], key = null;
  const flush = () => { if (key) { if (blocks.has(key)) return false; blocks.set(key, cur.join('\n')); } else if (cur.some((l) => l.trim())) return false; cur = []; key = null; return true; };
  for (const l of lines.slice(start + 1, end)) {
    const k = /^  '([^']+)':/.exec(l);
    if ((k || /^  \/\//.test(l)) && key && !flush()) return null;
    cur.push(l); if (k) key = k[1];
  }
  if (!flush()) return null;
  return { head: lines.slice(0, start + 1).join('\n'), blocks, tail: lines.slice(end).join('\n') };
}
// three-way, per key: base o, ours a, theirs b (Maps of comparable text) -> Map, or null on a real conflict
export function mergeMaps(o, a, b) {
  const out = new Map(a);
  for (const k of new Set([...o.keys(), ...b.keys()])) {
    const x = o.get(k), y = a.get(k), z = b.get(k);
    if (z === x || z === y) continue;                 // they did not touch it, or both did the same
    if (y !== x) return null;                         // both changed it, differently
    if (z === undefined) out.delete(k); else out.set(k, z);
  }
  return out;
}
export function mergeText(path, o, a, b) {
  const crlf = /\r\n/.test(a); [o, a, b] = [o, a, b].map((t) => t.replace(/\r\n/g, '\n'));
  let out = null;
  if (path.endsWith('.json')) {
    const maps = [o || '{}', a, b].map((t) => new Map(Object.entries(JSON.parse(t)).map(([k, v]) => [k, JSON.stringify(v)]))), m = mergeMaps(...maps);
    if (m) out = JSON.stringify(Object.fromEntries([...m].map(([k, v]) => [k, JSON.parse(v)])), null, /^\{\n {2}"/.test(a) ? 2 : 1) + (a.endsWith('\n') ? '\n' : '');
  } else {
    const [po, pa, pb] = [o, a, b].map(parseList), m = po && pa && pb && (pb.head === po.head || pb.head === pa.head) && mergeMaps(po.blocks, pa.blocks, pb.blocks);
    if (m) out = [pa.head, ...m.values(), pa.tail].join('\n');
  }
  return out == null ? null : crlf ? out.replace(/\n/g, '\r\n') : out;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [O, A, B, path] = process.argv.slice(2);
  let out = null; try { out = mergeText(path, ...[O, A, B].map((f) => readFileSync(f, 'utf8'))); } catch {}
  if (out != null) { writeFileSync(A, out); process.exit(0); }
  try { execFileSync('git', ['merge-file', A, O, B]); } catch { process.exit(1); }
}
