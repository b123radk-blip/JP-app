// The numbers behind scripts/motion.mjs (no browser here, so tests can feed it made-up samples): snaps, the loop's
// length and seam, the beat timeline and motion goals. Input: { tracks: [{ name, kind, flies, snaps }], samples: [{ dt,
// row: [[id, x, y, z, qx, qy, qz, qw, scale, shown]] }] }, lengths in u, dt in seconds after the last stroke.
const r2 = (v) => Math.round(v * 100) / 100, r1 = (v) => Math.round(v * 10) / 10;
const lc = (s) => String(s).toLowerCase();
const angle = (a, b) => { const d = Math.abs(a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6]); return 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const HEX = /(^|\/)#[0-9a-f]{6}$/;
export const MOTION_GOAL = (g) => g && (g.moves != null || g.turns != null || g.still != null);

// per track: a list as long as the samples, each [x, y, z, qx, qy, qz, qw, scale] or null (absent or hidden)
function series(r) {
  const n = r.samples.length, S = r.tracks.map(() => new Array(n).fill(null));
  r.samples.forEach((s, i) => { for (const [id, ...v] of s.row) if (v[8]) S[id][i] = [v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7]]; });
  return S;
}

// the action's loop: the shortest P for which the whole scene at t and t + P is the same, over as much of one loop as
// the samples hold (so an Idle clip repeating every 3 s inside an 8 s action is not taken for the loop)
function findLoop(r, S, step, maxLoop) {
  const dts = r.samples.map((s) => s.dt), at = (dt) => Math.round((dt - dts[0]) / step);
  // (bones are left out: a person's Idle clip runs on the card's clock, not the action's, so it needn't repeat with it)
  const keep = S.map((x, i) => !r.tracks[i].flies && !r.tracks[i].snaps && r.tracks[i].kind !== 'bone');
  // (a held prop sways with its person's Idle, so nothing matches exactly: take the closest repeat, then its shortest
  // whole fraction that matches nearly as well, since twice the loop repeats too)
  const errs = new Map();
  for (let n = Math.round(1.5 / step); n * step <= maxLoop; n++) {
    const from = at(0), to = Math.min(at(Math.min(n * step, maxLoop + 0.5 - n * step)), dts.length - 1 - n);
    if (to - from < Math.round(1 / step)) break;   // less than a second to compare: can't tell
    let err = 0;
    for (let i = from; i <= to; i += 2) S.forEach((x, k) => { if (!keep[k] || !x[i] || !x[i + n]) return; err = Math.max(err, dist(x[i], x[i + n]), angle(x[i], x[i + n]) / 200); });
    errs.set(n, err);
  }
  let best = null;
  for (const [n, err] of errs) if (!best || err < best.err) best = { n, err };
  if (!best || best.err > 0.08) return null;
  for (let d = 4; d >= 2; d--) for (const n of [Math.floor(best.n / d), Math.ceil(best.n / d)]) if (errs.has(n) && errs.get(n) <= best.err + 0.01) return Math.round(n * step * 10) / 10;
  return Math.round(best.n * step * 10) / 10;
}

const DIRS = { up: [1, 1], down: [1, -1], left: [0, -1], right: [0, 1], toward: [2, 1], away: [2, -1] };
function words(d) {
  const parts = [[d[0], 'right', 'left (toward the kanji)'], [d[1], 'up', 'down'], [d[2], 'toward you', 'away']].filter(([v]) => Math.abs(v) >= 0.02)
    .sort((a, b) => Math.abs(b[0]) - Math.abs(a[0])).map(([v, p, m]) => `${v > 0 ? p : m} ${r2(Math.abs(v))}`);
  return parts.length ? parts.join(', ') : 'back where it started';
}
function axisWord(a, b) {
  // the turn from a to b in world space: b * a^-1; its axis says which way
  const [ax, ay, az, aw] = [-a[3], -a[4], -a[5], a[6]], [bx, by, bz, bw] = [b[3], b[4], b[5], b[6]];
  const x = bw * ax + bx * aw + by * az - bz * ay, y = bw * ay - bx * az + by * aw + bz * ax, z = bw * az + bx * ay - by * ax + bz * aw;
  const m = [Math.abs(x), Math.abs(y), Math.abs(z)], k = m.indexOf(Math.max(...m));
  return ['tips (about the left-right axis)', 'turns (about the up axis)', 'rolls (about the front-back axis)'][k];
}

export function analyse(r, { loop = null, maxLoop = 12, goals = [], step = 1 / 30, what = [], all = false } = {}) {
  const S = series(r), dts = r.samples.map((s) => s.dt), T = r.tracks, out = [];
  const at = (dt) => { let b = 0; dts.forEach((d, i) => { if (Math.abs(d - dt) < Math.abs(dts[b] - dt)) b = i; }); return b; };
  const L = loop ?? r.loop ?? findLoop(r, S, step, maxLoop), how = loop ? 'given' : r.loop ? "the scene's own acts() loop" : 'found: the scene repeats after it';
  const owner = (i) => (T[i].kind === 'bone' ? T[i].name.replace(/ (head|right hand|left hand|right foot|left foot|hips|chest)$/, '') : T[i].name);

  // 1. snaps: a frame's change far bigger than the frames around it (fast smooth moves are fine)
  const snaps = [];
  S.forEach((x, k) => {
    if (T[k].flies || T[k].snaps) return;
    const dp = x.map((v, i) => (i && v && x[i - 1] && v[7] > 0.05 && x[i - 1][7] > 0.05 ? dist(v, x[i - 1]) : null));
    const da = x.map((v, i) => (i && v && x[i - 1] && v[7] > 0.05 && x[i - 1][7] > 0.05 ? angle(v, x[i - 1]) : null));
    // (a hand's or foot's own twist is left out: the fists are round, and a walk clip's feet are the model's, not the scene's)
    const twist = T[k].kind === 'bone' && !/ head$/.test(T[k].name);
    for (const [d, floor, unit] of [[dp, 0.05, 'u'], ...(twist ? [] : [[da, 10, '°']])]) d.forEach((v, i) => {
      if (v == null || v < floor) return;
      const near = [i - 2, i - 1, i + 1, i + 2].map((j) => d[j]).filter((w) => w != null);
      if (near.length >= 2 && v > 3 * Math.max(...near)) snaps.push({ k, i, v, unit, near: Math.max(...near) });
    });
  });
  // one line per person / thing per moment (its worst part)
  const lines = new Map();
  for (const s of snaps) {
    const key = `${owner(s.k)}@${s.i}`, e = lines.get(key);
    if (!e || (s.unit === '°' ? s.v / 30 : s.v / 0.1) > (e.unit === '°' ? e.v / 30 : e.v / 0.1)) lines.set(key, s);
  }
  const why = (i) => {
    const a = dts[i - 1], b = dts[i];
    if (a < 0 && b >= 0) return 'as the strokes finish: the setup pose (pre) does not match the action at t+0';
    if (L) for (let n = 1; n * L <= b + step; n++) if (a < n * L + step / 2 && b >= n * L - step / 2) return `at the loop's wrap (t+${r2(L)} -> t+0): the loop's end does not match its start`;
    return 'in the middle of the action';
  };
  const snapLines = [...lines.values()].sort((a, b) => a.i - b.i).map((s) => `  - t+${r2(dts[s.i - 1])} -> t+${r2(dts[s.i])}: ${T[s.k].name} ${s.unit === 'u' ? `jumps ${r2(s.v)}u` : `turns ${r1(s.v)}°`} in one frame (frames around it: ${s.unit === 'u' ? `${r2(s.near)}u` : `${r1(s.near)}°`}), ${why(s.i)}`);
  // the same snap shows once per loop: keep the first of each
  const seenSnap = new Set(), uniqueSnaps = snapLines.filter((l) => { const k = l.replace(/^ {2}- t\+[\d.-]+ -> t\+[\d.-]+: /, '').replace(/[\d.]+/g, '#'); if (seenSnap.has(k)) return false; seenSnap.add(k); return true; });
  out.push(`## Loop: ${L ? `${r2(L)} s (${how})` : `no repeat found within ${maxLoop} s (give --loop)`}`, '');
  out.push(`## Snaps (a part that jumps in one frame; checked every ${r2(step * 1000) / 1000} s from t-0.5 past the loop's wrap)`, '');
  out.push(...(uniqueSnaps.length ? uniqueSnaps : ['  none: everything moves smoothly, through the wrap and the strokes finishing']), '');
  if (uniqueSnaps.length) out.push('  Fix: find the value that changes at that moment (a beat that never comes back, a `pre ?` branch, a between() that ends at 1)', '  and ease it back to its t+0 value before the loop ends (skill animate-beats).', '');

  // 2. timeline over one loop
  const span = L ?? Math.min(maxLoop, 8), from = at(0), to = at(span);
  const named = (k) => !HEX.test(T[k].name) && T[k].kind !== 'mesh' || (T[k].kind === 'mesh' && !HEX.test(T[k].name));
  const show = (k) => !T[k].flies && (all || T[k].kind === 'body' || (T[k].kind === 'bone' && /(head|hand)$/.test(T[k].name)) || named(k));
  const tl = [];
  S.forEach((x, k) => {
    if (!show(k)) return;
    if (what.length && !what.some((w) => lc(T[k].name).includes(w))) return;
    const ev = [];
    let on = null, last = -9;
    for (let i = from + 1; i <= to; i++) {
      const a = x[i - 1], b = x[i];
      if (!!a !== !!b && (i - from) > 1) ev.push({ t: dts[i], text: b ? 'appears' : 'disappears' });
      const mv = a && b && (dist(a, b) / step > 0.12 || angle(a, b) / step > 15);
      if (mv) { if (on == null || dts[i] - last > 0.2) { if (on != null) ev.push(close(on, last)); on = i - 1; } last = dts[i]; }
    }
    if (on != null) ev.push(close(on, last));
    function close(i0, tEnd) {
      const i1 = at(tEnd), a = x[i0], b = x[i1];
      if (!a || !b || tEnd - dts[i0] < 0.12) return null;
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], turn = angle(a, b);
      const bits = []; if (Math.hypot(...d) >= 0.02) bits.push(`moves ${words(d)}`); if (turn >= 4) bits.push(`${axisWord(a, b)} ${Math.round(turn)}°`);
      if (!bits.length) {
        let pd = 0, pa = 0; for (let j = i0; j <= i1; j++) if (x[j]) { pd = Math.max(pd, dist(a, x[j])); pa = Math.max(pa, angle(a, x[j])); }
        bits.push(`moves out and back (up to ${r2(pd)}u${pa >= 4 ? `, ${Math.round(pa)}°` : ''})`);
      }
      return { t: dts[i0], text: `t+${r2(dts[i0])}-${r2(tEnd)}: ${bits.join('; ')}` };
    }
    const evs = ev.filter(Boolean);
    if (evs.length) tl.push(`  ${T[k].name}: ${evs.slice(0, 8).map((e) => e.text.startsWith('t+') ? e.text : `${e.text} at t+${r2(e.t)}`).join(' | ')}${evs.length > 8 ? ` | (${evs.length - 8} more)` : ''}`);
    else if (T[k].kind !== 'bone') tl.push(`  ${T[k].name}: still`);
  });
  // parts that move together (a prop and its pieces) share one line
  const merged = new Map(); for (const l of tl) { const [n, ...rest] = l.trim().split(': '), key = rest.join(': '); merged.set(key, [...(merged.get(key) ?? []), n]); }
  const tlines = [...merged].map(([key, names]) => `  ${names.join(', ')}: ${key}`);
  out.push(`## Beat timeline, t+0 to t+${r2(span)} (what moves when; hold it against the plan's beats)`, '', ...(tlines.length ? tlines : ['  nothing named moves (name the props: mesh.name = "door")']), '');

  // 3. motion goals
  const mg = goals.filter(MOTION_GOAL), res = [];
  const find = (name) => {
    const n = lc(name), ids = T.map((t, k) => k);
    return ids.find((k) => lc(T[k].name) === n) ?? ids.find((k) => T[k].kind === 'bone' && lc(T[k].name).endsWith(` ${n}`)) ?? ids.find((k) => lc(T[k].name).includes(n));
  };
  for (const g of mg) {
    const name = g.moves ?? g.turns ?? g.still, k = find(name), label = `${g.goal ?? JSON.stringify(g)}${g.t ? ` (t+${g.t[0]} to t+${g.t[1]})` : ''}`;
    if (!g.t) { res.push([false, label, 'a motion goal needs "t": [from, to]']); continue; }
    if (k == null) { res.push([false, label, `${name} is not in the scene (names here: ${[...new Set(T.filter((t) => !HEX.test(t.name)).map((t) => t.name))].slice(0, 20).join(', ')})`]); continue; }
    const i0 = at(g.t[0]), i1 = at(g.t[1]), a = S[k][i0], b = S[k][i1];
    if (!a || !b) { res.push([false, label, `${T[k].name} is hidden at t+${!a ? g.t[0] : g.t[1]}`]); continue; }
    if (g.moves != null) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dir = DIRS[g.dir];
      const v = r2(dir ? d[dir[0]] * dir[1] : Math.hypot(...d)), min = g.min ?? 0.05;
      res.push([v >= min && (g.max == null || v <= g.max), label, `${T[k].name} moves ${g.dir ? `${g.dir} ` : ''}${v}u (needs ≥ ${min}${g.max != null ? ` and ≤ ${g.max}` : ''}; all of it: ${words(d)})`]);
    } else if (g.turns != null) {
      const v = Math.round(angle(a, b)), min = g.min ?? 20;
      res.push([v >= min && (g.max == null || v <= g.max), label, `${T[k].name} turns ${v}° (needs ≥ ${min}${g.max != null ? ` and ≤ ${g.max}` : ''})`]);
    } else {
      let dm = 0, am = 0, worst = g.t[0];
      for (let i = i0; i <= i1; i++) { const c = S[k][i]; if (!c) continue; const d = dist(a, c), an = angle(a, c); if (d > dm || an > am) worst = dts[i]; dm = Math.max(dm, d); am = Math.max(am, an); }
      const max = g.max ?? 0.02, mt = g.maxTurn ?? 5;
      res.push([dm <= max && am <= mt, label, `${T[k].name} drifts up to ${r2(dm)}u and turns up to ${Math.round(am)}° (needs ≤ ${max}u, ≤ ${mt}°; worst near t+${r2(worst)})`]);
    }
  }
  if (goals.length) {
    res.unshift([!uniqueSnaps.length, 'moves smoothly: no snaps, the loop ends where it starts', uniqueSnaps.length ? `${uniqueSnaps.length} snap${uniqueSnaps.length > 1 ? 's' : ''} (listed above)` : 'no snaps']);
    out.push(`## Motion goals: ${res.filter((x) => x[0]).length} of ${res.length} PASS`, '', ...res.map(([ok, l, w]) => `  ${ok ? 'PASS' : 'FAIL'} ${l}: ${w}`), '');
  }
  return { text: out.join('\n'), bad: uniqueSnaps.length > 0 || res.some((x) => !x[0]), loop: L, snaps: uniqueSnaps, goals: res };
}
