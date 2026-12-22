// The numbers behind scripts/seat.mjs (no browser: tests feed it made-up moments). A moment: { dt, rows: [{ name, body,
// box: [x0, y0, x1, y1] on the picture (0-100 from the left / top), centre (u), dist (u) }], seen: [{ want, pct, by }],
// spots: [{ want, pts: [[x, y, z] u] }] }.
import { enough, closeNote } from './goals.mjs';
const lc = (s) => String(s).toLowerCase();
const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
export const SEAT_GOAL = (g) => g && (g.sees != null || g.apart != null || g.spread != null || g.under != null || g.touches != null);
const find = (rows, n) => rows.find((r) => lc(r.name) === lc(n)) ?? rows.find((r) => lc(r.name).includes(lc(n)));
// the gap between two boxes on the picture, in % of its height (aspect = width / height, so a gap across counts the
// same as one up and down): > 0 apart, < 0 overlapping by that much
export function gap(a, b, aspect = 1) {
  const dx = Math.max(b[0] - a[2], a[0] - b[2]) * aspect, dy = Math.max(b[1] - a[3], a[1] - b[3]);
  return r1(Math.max(dx, dy));
}
const overlap = (a, b) => { const w = Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])), h = Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1])), A = (a[2] - a[0]) * (a[3] - a[1]); return A > 0 ? Math.round(100 * w * h / A) : 0; };
const corr = (xs, ys) => { const n = xs.length, mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n; let a = 0, b = 0, c = 0; for (let i = 0; i < n; i++) { a += (xs[i] - mx) * (ys[i] - my); b += (xs[i] - mx) ** 2; c += (ys[i] - my) ** 2; } return b && c ? a / Math.sqrt(b * c) : 0; };

// one moment as text: where everything shows on the picture, and what overlaps what
export function mapText(m) {
  const k = find(m.rows, 'kanji'), out = [`## t+${m.dt} from the learner's seat (picture: x 0-100 from the left, y 0-100 from the top)`, ''];
  const kw = k ? k.box[2] - k.box[0] : null;
  for (const r of m.rows) {
    const w = r1(r.box[2] - r.box[0]), h = r1(r.box[3] - r.box[1]), bits = [`x ${r1(r.box[0])}-${r1(r.box[2])}, y ${r1(r.box[1])}-${r1(r.box[3])} (${w} x ${h})`];
    if (k && r !== k) {
      bits.push(`${r1(h / (k.box[3] - k.box[1]) * 100)}% of the kanji's height, ${r1(w / (k.box[2] - k.box[0]) * 100)}% of its width (box area ${r1((w * h) / ((k.box[2] - k.box[0]) * (k.box[3] - k.box[1])) * 100)}%, framing only, different from big)`);
      const g = gap(r.box, k.box, m.aspect); bits.push(g >= 0 ? `${r1(g)} from the kanji's box` : `overlaps the kanji's box by ${overlap(r.box, k.box)}% of its own`);
      const side = (r.box[0] + r.box[2]) / 2 - (k.box[0] + k.box[2]) / 2; if (kw) bits.push(`${Math.abs(r2(side / kw))} kanji widths ${side > 0 ? 'right' : 'left'} of the kanji's middle`);
    }
    if (r.centre) bits.push(`middle at [${r.centre.join(', ')}]u, ${r.dist}u from the eye`);
    const hits = m.rows.filter((o) => o !== r && o.body && overlap(r.box, o.box) > 0 && r.name !== 'kanji').map((o) => `${o.name} ${overlap(r.box, o.box)}%`);
    if (hits.length && !r.body) bits.push(`overlaps on the picture: ${hits.join(', ')}`);
    out.push(`  ${r.name}${r.body ? ' (person/animal)' : ''}: ${bits.join('; ')}`);
  }
  for (const s of m.seen ?? []) { const p = seenPx(m, s.want); out.push(s.error ? `  ${s.want}: ${s.error}` : `  ${s.want}: ${p && !p.error ? `${p.pct}% shows in the learner's picture (rendered; rays: ${s.pct}%)` : `${s.pct}% seen from the seat (rays)`}${Object.keys(s.by).length ? `; what covers it (of ${s.spots ?? '?'} rays): ${Object.entries(s.by).map(([n, c]) => `${n}: ${c}`).join(', ')}` : ''}`); }
  for (const q of m.touch ?? []) out.push(`  ${q.by} to ${q.thing}: ${q.error ?? touchText(q)}`);
  for (const p of m.spots ?? []) if (p.pts) { const st = spread(p.pts); out.push(`  ${p.want}: ${p.pts.length} shown; spread x ${st.x}u, y ${st.y}u, z ${st.z}u; lined up (|correlation|, 1 = one line) x-y ${st.xy}, x-z ${st.xz}, y-z ${st.yz}${st.flat ? `; all at one ${st.flat}` : ''}`); }
  return out.join('\n');
}
// the rendered % for a "sees" (pixel-page.mjs), when the page measured it
const seenPx = (m, want) => (m.px ?? []).find((x) => lc(x.want) === lc(want));
// a hand against a prop: the gap from its skin to the prop's surface, and which way the prop would have to move
const AX = [['right', 'left'], ['up', 'down'], ['toward the learner', 'away']];
export function moveHint(off) {
  const parts = off.map((v, i) => [Math.abs(v), `${Math.round(Math.abs(v) * 1000) / 1000}u ${v > 0 ? AX[i][0] : AX[i][1]}`]).filter(([a]) => a >= 0.005).sort((a, b) => b[0] - a[0]);
  return parts.length ? parts.map((x) => x[1]).join(', ') : 'nowhere';
}
export const touchText = (q) => q.d <= 0.003 ? `touching (${q.patch} of ${q.of} skin points within 0.01u)` : `${q.d}u from skin to surface (${q.patch} of ${q.of} skin points within 0.01u); to meet the hand the ${q.thing} would move ${moveHint(q.off)}`;
export function spread(pts) {
  const ax = (i) => pts.map((p) => p[i]), rng = (a) => (a.length ? r2(Math.max(...a) - Math.min(...a)) : 0);
  const c = (i, j) => (pts.length > 2 ? r2(Math.abs(corr(ax(i), ax(j)))) : 0);
  const out = { n: pts.length, x: rng(ax(0)), y: rng(ax(1)), z: rng(ax(2)), xy: c(0, 1), xz: c(0, 2), yz: c(1, 2) };
  // (all at one x or one z while spread along the others: a sheet or a line, which correlation can't see)
  out.flat = pts.length > 4 ? ['x', 'z'].filter((k) => out[k] < 0.01 && Math.max(out.x, out.y, out.z) > 0.1).join(' and ') : '';
  return out;
}
// the most |correlation| that random spots still reach by chance (1 time in 100) for n of them: small pools line up
// by luck more often, so the bar is higher for them (t = 2.6 for n - 2 degrees of freedom)
export const chanceLine = (n) => (n > 3 ? 2.6 / Math.sqrt(n - 2 + 2.6 * 2.6) : 1);
// seat goals over the moments in their windows
export function judgeSeat(goals, moments) {
  return goals.filter(SEAT_GOAL).map((g) => {
    const label = `${g.goal ?? JSON.stringify(g)}${g.t ? ` (t+${g.t[0]} to t+${g.t[1]})` : ''}`;
    const ms = moments.filter((m) => !g.t || (m.dt >= g.t[0] - 1e-6 && m.dt <= g.t[1] + 1e-6));
    if (!ms.length) return [false, label, 'no moment measured in its time'];
    const bad = [];
    let ok1 = null;
    for (const m of ms) {
      let ok, why;
      if (g.sees) {
        // (the rendered picture decides when the page measured it; the rays name what covers it)
        const s = m.seen.find((x) => lc(x.want) === lc(g.sees)), p = seenPx(m, g.sees), min = g.min ?? 60, pct = p && !p.error ? p.pct : s?.pct;
        ok = s && !s.error && enough(pct, min);
        why = !s ? 'not measured' : s.error ?? `${pct}% ${p && !p.error ? 'shows in the picture' : 'seen'} (needs ≥ ${min}${closeNote(pct, min)})${Object.keys(s.by).length ? `; covered by ${Object.keys(s.by).join(', ')}` : ''}`;
      }
      else if (g.touches) {
        const q = (m.touch ?? []).find((x) => lc(x.thing) === lc(g.touches) && lc(x.by) === lc(g.by)), within = g.within ?? 0.015;
        ok = !!q && !q.error && q.d <= within; why = !q ? 'not measured' : q.error ?? `${touchText(q)} (needs ≤ ${within})`;
      }
      else if (g.apart) { const [a, b] = g.apart.map((n) => find(m.rows, n)); const min = g.min ?? 0; if (!a || !b) { ok = false; why = `${!a ? g.apart[0] : g.apart[1]} is not in the picture`; } else { const d = gap(a.box, b.box, m.aspect); ok = d >= min; why = d >= 0 ? `${d} apart on the picture (needs ≥ ${min})` : `they overlap on the picture by ${-d} (needs ≥ ${min} apart)`; } }
      else if (g.under) {
        // pieces of a pool inside a named thing's footprint (x and z) and below its bottom: rain under an umbrella
        const p = m.spots.find((x) => lc(x.want) === lc(g.pool)), c = find(m.rows, g.under), max = g.max ?? 0;
        if (!p || p.error || !c?.size) { ok = false; why = p?.error ?? `${!c ? g.under : g.pool} is not in the scene`; }
        else {
          // (a round footprint: inside the ellipse that fits its box from above, not the box's corners; below its middle)
          const rx = c.size[0] / 2, rz = c.size[2] / 2, n = p.pts.filter((q) => ((q[0] - c.centre[0]) / rx) ** 2 + ((q[2] - c.centre[2]) / Math.max(rz, 1e-3)) ** 2 <= 1 && q[1] < c.centre[1]).length;
          ok = n <= max; why = `${n} of ${p.pts.length} ${g.pool} under the ${g.under} (needs ≤ ${max})`;
        }
      }
      else { const p = m.spots.find((x) => lc(x.want) === lc(g.spread)); if (!p || p.error) { ok = false; why = p?.error ?? 'not measured'; } else { const s = spread(p.pts), line = g.line ?? 0.6, bads = []; if (g.min && s.n < g.min) bads.push(`only ${s.n} shown (needs ≥ ${g.min})`); for (const k of ['x', 'y', 'z']) if (g[k] != null && s[k] < g[k]) bads.push(`spread ${k} ${s[k]}u (needs ≥ ${g[k]})`); const worst = Math.max(s.xy, s.xz, s.yz), bar = Math.max(line, chanceLine(s.n)); if (s.n > 4 && worst > bar) bads.push(`lined up: correlation ${worst} (needs ≤ ${r2(bar)}${bar > line ? ` for ${s.n} pieces` : ''})`); if (s.flat) bads.push(`all at one ${s.flat}: a flat sheet or a line`); ok = !bads.length; why = bads.length ? bads.join('; ') : `${s.n} spread x ${s.x}u, z ${s.z}u, not lined up (${worst})`; } }
      if (ok) ok1 ??= `t+${m.dt}: ${why}`; else bad.push(`t+${m.dt}: ${why}`);
    }
    return [!bad.length, label, bad.length ? `fails at ${bad.length} of ${ms.length} moments; ${bad.slice(0, 3).join('; ')}` : `${ms.length} moments, e.g. ${ok1}`];
  });
}
