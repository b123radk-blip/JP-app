// The numbers behind scripts/motion.mjs (no browser here, so tests can feed it made-up samples): snaps, the loop's
// length and seam, the beat timeline and motion goals. Input: { tracks: [{ name, kind, flies, snaps }], samples: [{ dt,
// row: [[id, x, y, z, qx, qy, qz, qw, scale, shown]] }] }, lengths in u, dt in seconds after the last stroke.
import { realism, realGoal, REAL_GOAL } from './realism.mjs';
import { bodyRules, looksGoal, BODY_GOAL } from './body.mjs';
const r2 = (v) => Math.round(v * 100) / 100, r1 = (v) => Math.round(v * 10) / 10;
const lc = (s) => String(s).toLowerCase();
const angle = (a, b) => { const d = Math.abs(a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6]); return 2 * Math.acos(Math.min(1, d)) * 180 / Math.PI; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const HEX = /(^|\/)#[0-9a-f]{6}$/;
export const MOTION_GOAL = (g) => g && (g.moves != null || g.turns != null || g.still != null || REAL_GOAL(g) || BODY_GOAL(g));

// per track: a list as long as the samples, each [x, y, z, qx, qy, qz, qw, scale] or null (absent or hidden)
function series(r) {
  const n = r.samples.length, S = r.tracks.map(() => new Array(n).fill(null));
  r.samples.forEach((s, i) => { for (const [id, ...v] of s.row) if (v[8]) S[id][i] = [v[0], v[1], v[2], v[3], v[4], v[5], v[6], v[7]]; });
  return S;
}
// per track: its box [x0 y0 z0 x1 y1 z1] (props only) or null
function boxes(r) {
  const n = r.samples.length, B = r.tracks.map(() => new Array(n).fill(null));
  r.samples.forEach((s, i) => { for (const [id, ...v] of s.row) if (v[8] && v.length >= 15) B[id][i] = v.slice(9, 15); });
  return B;
}

// the action's loop: the shortest P for which the whole scene at t and t + P is the same, over as much of one loop as
// the samples hold (so an Idle clip repeating every 3 s inside an 8 s action is not taken for the loop)
function findLoop(r, S, step, maxLoop) {
  const dts = r.samples.map((s) => s.dt), at = (dt) => Math.round((dt - dts[0]) / step);
  // (bones are left out: a person's Idle clip runs on the card's clock, not the action's, so it needn't repeat with it)
  const keep = S.map((x, i) => !r.tracks[i].flies && !r.tracks[i].snaps && r.tracks[i].kind !== 'bone' && r.tracks[i].kind !== 'bit');
  // (a held prop sways with its person's Idle, so nothing matches exactly: take the closest repeat, then its shortest
  // whole fraction that matches nearly as well, since twice the loop repeats too)
  const errs = new Map();
  for (let n = Math.round(1.5 / step); n * step <= maxLoop; n++) {
    const from = at(0), to = Math.min(at(Math.min(n * step, maxLoop + 0.5 - n * step)), dts.length - 1 - n);
    if (to - from < Math.round(1 / step)) break;   // less than a second to compare: can't tell
    let err = 0;
    // (shown at t and hidden at t + P, or the other way: not the same scene)
    for (let i = from; i <= to; i += 2) S.forEach((x, k) => { if (!keep[k] || (!x[i] && !x[i + n])) return; if (!x[i] !== !x[i + n]) { err = Math.max(err, 1); return; } err = Math.max(err, dist(x[i], x[i + n]), angle(x[i], x[i + n]) / 200); });
    errs.set(n, err);
  }
  // nothing it compares moves at all (only bones move, or everything stands still): any P "repeats", so there is no answer
  const moving = S.some((x, k) => keep[k] && (x.some((v, i) => v && x[i - 1] && (dist(v, x[i - 1]) > 1e-3 || angle(v, x[i - 1]) > 0.2 || Math.abs(v[7] - x[i - 1][7]) > 1e-3)) || x.some((v, i) => i && !v !== !x[i - 1])));
  if (!moving) return null;
  let best = null;
  for (const [n, err] of errs) if (!best || err < best.err) best = { n, err };
  if (!best || best.err > 0.08) return null;
  for (let d = 4; d >= 2; d--) for (const n of [Math.floor(best.n / d), Math.ceil(best.n / d)]) if (errs.has(n) && errs.get(n) <= best.err + 0.01) return Math.round(n * step * 10) / 10;
  return Math.round(best.n * step * 10) / 10;
}

// one frame's turn from a to b as an axis (unit) and an angle in degrees
function turnOf(a, b) {
  const [ax, ay, az, aw] = [-a[3], -a[4], -a[5], a[6]], [bx, by, bz, bw] = [b[3], b[4], b[5], b[6]];
  let x = bw * ax + bx * aw + by * az - bz * ay, y = bw * ay - bx * az + by * aw + bz * ax, z = bw * az + bx * ay - by * ax + bz * aw, w = bw * aw - bx * ax - by * ay - bz * az;
  if (w < 0) { x = -x; y = -y; z = -z; w = -w; }
  const sn = Math.hypot(x, y, z); return sn < 1e-9 ? { n: [0, 0, 0], deg: 0 } : { n: [x / sn, y / sn, z / sn], deg: 2 * Math.atan2(sn, w) * 180 / Math.PI };
}
export function unwrapped(x, i0, i1) {
  const steps = []; for (let i = i0 + 1; i <= i1; i++) if (x[i] && x[i - 1]) steps.push(turnOf(x[i - 1], x[i]));
  const ref = [0, 1, 2].map((j) => steps.reduce((s, t) => s + t.n[j] * t.deg, 0)), L = Math.hypot(...ref);
  if (L < 1e-9) return 0;
  return steps.reduce((s, t) => s + t.deg * (t.n[0] * ref[0] + t.n[1] * ref[1] + t.n[2] * ref[2]) / L, 0);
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

export function analyse(r, { loop = null, maxLoop = 12, goals = [], step = 1 / 30, what = [], all = false, notes = [] } = {}) {
  const S = series(r), dts = r.samples.map((s) => s.dt), T = r.tracks, out = [];
  const at = (dt) => { let b = 0; dts.forEach((d, i) => { if (Math.abs(d - dt) < Math.abs(dts[b] - dt)) b = i; }); return b; };
  const L = loop ?? r.loop ?? findLoop(r, S, step, maxLoop), how = loop ? 'given' : r.loop ? "the scene's own acts() loop" : 'found: the scene repeats after it';
  const owner = (i) => (T[i].kind === 'bone' ? T[i].name.replace(/ (head|right hand|left hand|right foot|left foot|hips|chest)$/, '') : T[i].name);

  // 1. snaps: a frame's change far bigger than the frames around it (fast smooth moves are fine)
  const snaps = [];
  S.forEach((x, k) => {
    if (T[k].flies || T[k].snaps || T[k].kind === 'bit') return;
    const dp = x.map((v, i) => (i && v && x[i - 1] && v[7] > 0.05 && x[i - 1][7] > 0.05 ? dist(v, x[i - 1]) : null));
    const da = x.map((v, i) => (i && v && x[i - 1] && v[7] > 0.05 && x[i - 1][7] > 0.05 ? angle(v, x[i - 1]) : null));
    // (a hand's or foot's own twist is left out: the fists are round, and a walk clip's feet are the model's, not the scene's)
    const twist = T[k].kind === 'bone' && !/ head$/.test(T[k].name);
    // (a sudden size change of something shown on both frames: it pops in or out instead of growing)
    const ds = x.map((v, i) => (i && v && x[i - 1] && Math.max(v[7], x[i - 1][7]) > 0.05 ? Math.abs(v[7] - x[i - 1][7]) / Math.max(v[7], x[i - 1][7]) : null));
    for (const [d, floor, unit] of [[dp, 0.05, 'u'], [ds, 0.3, 'x'], ...(twist ? [] : [[da, 10, '°']])]) d.forEach((v, i) => {
      if (v == null || v < floor) return;
      // against the second biggest of the 4 frames around it, so a snap spread over 2 frames (or 2 snaps side by side)
      // doesn't hide itself behind its own neighbour
      const near = [i - 2, i - 1, i + 1, i + 2].map((j) => d[j]).filter((w) => w != null).sort((a, b) => b - a);
      const ref = near.length >= 3 ? near[1] : near[0];
      if (near.length >= 2 && v > 3 * ref) snaps.push({ k, i, v, unit, near: ref });
    });
  });
  // one line per person / thing per moment (its worst part)
  const lines = new Map(), w = (x) => (x.unit === '°' ? x.v / 30 : x.unit === 'x' ? x.v / 0.5 : x.v / 0.1);
  for (const s of snaps) {
    const key = `${owner(s.k)}@${s.i}`, e = lines.get(key);
    if (!e || w(s) > w(e)) lines.set(key, s);
  }
  const why = (i) => {
    const a = dts[i - 1], b = dts[i];
    if (a < 0 && b >= 0) return 'as the strokes finish: the setup pose (pre) does not match the action at t+0';
    if (L) for (let n = 1; n * L <= b + step; n++) if (a < n * L + step / 2 && b >= n * L - step / 2) return `at the loop's wrap (t+${r2(L)} -> t+0): the loop's end does not match its start`;
    return 'in the middle of the action';
  };
  const said = (s) => (s.unit === 'u' ? `jumps ${r2(s.v)}u` : s.unit === 'x' ? `changes size by ${Math.round(s.v * 100)}%` : `turns ${r1(s.v)}°`), near = (s) => (s.unit === 'u' ? `${r2(s.near)}u` : s.unit === 'x' ? `${Math.round(s.near * 100)}%` : `${r1(s.near)}°`);
  // one line per part and kind of jump: a jump spread over 2 frames is one event, the same jump in the next loop (same
  // place in the loop, give or take 2 frames) is left out, and other times it happens are listed on the same line
  const phase = (i) => (L && dts[i] >= 0 ? (((dts[i] % L) + L) % L) : null), groups = new Map();
  for (const s of [...lines.values()].sort((a, b) => a.i - b.i)) {
    const key = `${owner(s.k)}|${s.unit}`, g = groups.get(key) ?? []; groups.set(key, g);
    const prev = g[g.length - 1];
    if (prev && s.i - prev.last <= 1) { prev.last = s.i; prev.frames++; if (w(s) > w(prev.s)) prev.s = { ...s, i: prev.s.i }; continue; }
    const p = phase(s.i);
    if (p != null && g.some((e) => e.p != null && Math.min(Math.abs(e.p - p), L - Math.abs(e.p - p)) <= 2.5 * step)) continue;
    g.push({ s, last: s.i, frames: 1, p });
  }
  const uniqueSnaps = [...groups.values()].filter((g) => g.length).sort((a, b) => a[0].s.i - b[0].s.i).map((g) => {
    const e = g[0], s = e.s, more = g.slice(1).map((x) => `t+${r2(dts[x.s.i])}`);
    return `  - t+${r2(dts[s.i - 1])} -> t+${r2(dts[s.i])}: ${T[s.k].name} ${said(s)} in one frame${e.frames > 1 ? ` (and again the next: ${e.frames} frames in a row)` : ''} (frames around it: ${near(s)}), ${why(s.i)}${more.length ? `; again at ${more.slice(0, 6).join(', ')}${more.length > 6 ? ` and ${more.length - 6} more` : ''}` : ''}`;
  });
  out.push(`## Loop: ${L ? `${r2(L)} s (${how})` : `no repeat found within ${maxLoop} s (give --loop)`}`, '');
  out.push(`## Snaps (a part that jumps in one frame; checked every ${r2(step * 1000) / 1000} s from t-0.5 past the loop's wrap)`, '');
  out.push(...(uniqueSnaps.length ? uniqueSnaps : ['  none: everything moves smoothly, through the wrap and the strokes finishing']), '');
  if (uniqueSnaps.length) out.push('  Fix: find the value that changes at that moment (a beat that never comes back, a `pre ?` branch, a between() that ends at 1)', '  and ease it back to its t+0 value before the loop ends (skill animate-beats).', '');

  // 2. timeline over one loop
  const span = L ?? Math.min(maxLoop, 8), from = at(0), to = at(span);
  const named = (k) => !HEX.test(T[k].name) && T[k].kind !== 'mesh' || (T[k].kind === 'mesh' && !HEX.test(T[k].name));
  const show = (k) => !T[k].flies && T[k].kind !== 'bit' && (all || T[k].kind === 'body' || (T[k].kind === 'bone' && /(head|hand)$/.test(T[k].name)) || named(k));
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
  const mg = goals.filter(MOTION_GOAL), res = [], B = boxes(r);
  const find = (name) => {
    const n = lc(name), ids = T.map((t, k) => k);
    return ids.find((k) => lc(T[k].name) === n) ?? ids.find((k) => T[k].kind === 'bone' && lc(T[k].name).endsWith(` ${n}`)) ?? ids.find((k) => lc(T[k].name).includes(n));
  };
  for (const g of mg) {
    if (BODY_GOAL(g)) { res.push(looksGoal(g, r, S, T, dts)); continue; }
    const name = g.moves ?? g.turns ?? g.still ?? g.tilt ?? g.strokes ?? g.in, k = find(name), label = `${g.goal ?? JSON.stringify(g)}${g.t ? ` (t+${g.t[0]} to t+${g.t[1]})` : ''}`;
    if (!g.t) { res.push([false, label, 'a motion goal needs "t": [from, to]']); continue; }
    if (REAL_GOAL(g)) { res.push(realGoal(g, T, S, dts, find, at, B)); continue; }
    if (k == null) { res.push([false, label, `${name} is not in the scene (names here: ${[...new Set(T.filter((t) => !HEX.test(t.name)).map((t) => t.name))].slice(0, 20).join(', ')})`]); continue; }
    const i0 = at(g.t[0]), i1 = at(g.t[1]), a = S[k][i0], b = S[k][i1];
    if (!a || !b) { res.push([false, label, `${T[k].name} is hidden at t+${!a ? g.t[0] : g.t[1]}`]); continue; }
    if (g.moves != null) {
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], dir = DIRS[g.dir];
      const v = r2(dir ? d[dir[0]] * dir[1] : Math.hypot(...d)), min = g.min ?? (g.max != null ? 0 : 0.05);   // "max" alone: at most that far
      res.push([v >= min && (g.max == null || v <= g.max), label, `${T[k].name} moves ${g.dir ? `${g.dir} ` : ''}${v}u (needs ≥ ${min}${g.max != null ? ` and ≤ ${g.max}` : ''}; all of it: ${words(d)})`]);
    } else if (g.turns != null) {
      // the turn unwrapped: each frame's turn added up with its sign about the main axis, so a whole spin is 360° (not 0°)
      // while a turn there and back, or an Idle's sway, still adds up to about nothing
      const v = Math.round(Math.abs(unwrapped(S[k], i0, i1))), net = Math.round(angle(a, b)), min = g.min ?? 20;
      res.push([v >= min && (g.max == null || v <= g.max), label, `${T[k].name} turns ${v}°${v !== net ? ` (unwrapped; ${net}° between where it began and ended)` : ''} (needs ≥ ${min}${g.max != null ? ` and ≤ ${g.max}` : ''})`]);
    } else {
      let dm = 0, am = 0, worst = g.t[0];
      for (let i = i0; i <= i1; i++) { const c = S[k][i]; if (!c) continue; const d = dist(a, c), an = angle(a, c); if (d > dm || an > am) worst = dts[i]; dm = Math.max(dm, d); am = Math.max(am, an); }
      const max = g.max ?? 0.02, mt = g.maxTurn ?? 5;
      res.push([dm <= max && am <= mt, label, `${T[k].name} drifts up to ${r2(dm)}u and turns up to ${Math.round(am)}° (needs ≤ ${max}u, ≤ ${mt}°; worst near t+${r2(worst)})`]);
    }
  }
  const joints = bodyRules(r, S, T, dts, { from, to, goals });
  if (goals.length || joints.length || notes.length) {
    const real = realism(T, S, B, dts, { step, from, to });
    res.unshift(...real.res);
    res.unshift(...joints);
    res.unshift(...notes.map((n) => [false, 'hands are sent to real places', n]));   // (only when something is wrong)
    res.unshift([!uniqueSnaps.length, 'moves smoothly: no snaps, the loop ends where it starts', uniqueSnaps.length ? `${uniqueSnaps.length} snap${uniqueSnaps.length > 1 ? 's' : ''} (listed above)` : 'no snaps']);
    out.push(`## Motion goals: ${res.filter((x) => x[0]).length} of ${res.length} PASS`, '', ...res.map(([ok, l, w]) => `  ${ok ? 'PASS' : 'FAIL'} ${l}: ${w}`), '');
  }
  return { text: out.join('\n'), bad: uniqueSnaps.length > 0 || res.some((x) => !x[0]), loop: L, snaps: uniqueSnaps, goals: res };
}
