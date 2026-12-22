// The search behind scripts/nudge.mjs, apart from the browser so tests can run it on made-up scores: which numbers of a
// layout may move, a layout with those numbers moved, and a small evolution strategy that finds moves clearing the goals.
const r3 = (v) => Math.round(v * 1000) / 1000, clone = (x) => JSON.parse(JSON.stringify(x));
const at3 = (k) => [k[1] ?? 0, k[2] ?? 0, k[3] ?? 0];
const near = (a, b, d) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < d;

// Each knob is one number with a reach (the most it may move). A thing's keys that hold the same place are one place, so
// a loop still closes; a hand's point close to a thing moves along with that thing and has a small move of its own.
//   keep: names that must stay; big: names with a size goal (their scale may change a little)
export function knobs(things, { keep = [], big = [], reach = 0.08 } = {}) {
  const out = [], places = [];
  // whole: moves a whole thing (tried first, one at a time); the rest are one place or one hand point
  const add = (name, max, apply, whole = false) => out.push({ name, max, apply, whole });
  things.forEach((th, i) => {
    const name = th.name ?? th.model ?? `thing ${i + 1}`, fixed = keep.some((k) => name.toLowerCase() === k.toLowerCase());
    const keys = th.keys ?? [[0, ...(th.at ?? [0.9, 0, 0]), th.turn ?? 0]], low = Math.min(...keys.map((k) => k[2] ?? 0)), seen = [];
    keys.forEach((k, j) => {
      const tag = k.slice(1).join(','), old = seen.find((p) => p.tag === tag);
      if (old) { old.at.push(j); return; }
      seen.push({ tag, i, at: [j], p: at3(k), t: k[0], rest: (k[2] ?? 0) <= low + 1e-6, pitch: k[5] ?? 0 });
    });
    // the whole thing at once (every place it has, and the hand points on it), then each of its places by itself
    const all = { d: [0, 0, 0] };
    if (!fixed && seen.length > 1) { add(`${name} x`, reach, (v) => { all.d[0] = v; }, true); add(`${name} z`, reach, (v) => { all.d[2] = v; }, true); if (!th.model && low > 0.02) add(`${name} y`, reach, (v) => { all.d[1] = v; }, true); if (keys.some((k) => Math.abs(k[5] ?? 0) > 1)) add(`${name} pitch`, 12, (v) => { all.dp = v; }, true); }
    for (const [n, p] of seen.entries()) {
      p.d = [0, 0, 0]; p.all = all; places.push(p); p.keys = keys;
      if (fixed) continue;
      const one = seen.length === 1, label = seen.length > 1 ? `${name} place ${n + 1}` : name;
      add(`${label} x`, reach, (v) => { p.d[0] = v; }, one); add(`${label} z`, reach, (v) => { p.d[2] = v; }, one);
      // what stands on something keeps its height; what is held up may go up or down
      if (!th.model && !(p.rest && seen.length > 1) && !(p.rest && low < 0.02)) add(`${label} y`, reach, (v) => { p.d[1] = v; }, one);
      if (Math.abs(p.pitch) > 1) add(`${label} pitch`, 12, (v) => { p.dp = v; }, one);
    }
    if (!fixed && !th.model && !th.pivot && big.some((b) => b.toLowerCase() === name.toLowerCase())) add(`${name} scale`, 0.12, (v) => { th.__scale = v; }, true);
  });
  // hand points
  const hands = [];
  things.forEach((th, i) => (th.hands ?? []).forEach((h, j) => {
    if (!Array.isArray(h.to)) return;
    const mid = h.t ? (h.t[0] + h.t[1]) / 2 : 0;
    // the thing nearest to it in the middle of its window (where that thing's own keys put it then)
    let host = null; for (const p of places) if (p.i !== i && !things[p.i].model) { const ks = p.keys, k = ks.reduce((b, x) => (x[0] <= mid ? x : b), ks[0]); if (p.at.some((a) => ks[a] === k) && near(p.p, h.to, 0.35) && (!host || Math.hypot(...p.p.map((v, q) => v - h.to[q])) < host.far)) host = { p, far: Math.hypot(...p.p.map((v, q) => v - h.to[q])) }; }
    const e = { i, j, to: h.to, host: host?.p, d: [0, 0, 0] }; hands.push(e);
    const who = `${th.name ?? th.model} ${h.side === 'L' ? 'left' : 'right'} hand${h.t ? ` at ${h.t[0]}` : ''}`;
    ['x', 'y', 'z'].forEach((a, q) => add(`${who} ${a}`, reach * 0.75, (v) => { e.d[q] = v; }));
  }));
  // the layout with every knob k turned to x[k] (-1..1 of its reach)
  const build = (x) => {
    out.forEach((k, n) => k.apply(Math.max(-1, Math.min(1, x[n])) * k.max));
    const ts = clone(things);
    for (const p of places) for (const a of p.at) {
      const t = ts[p.i];
      if (t.keys) { const k = t.keys[a]; while (k.length < 4) k.push(0); for (let q = 0; q < 3; q++) k[q + 1] = r3((k[q + 1] ?? 0) + p.d[q] + p.all.d[q]); const dp = Math.abs(k[5] ?? 0) > 1 ? (p.dp ?? 0) + (p.all.dp ?? 0) : 0; if (dp) k[5] = Math.round((k[5] + dp) * 10) / 10; }
      else t.at = at3([0, ...(t.at ?? [0.9, 0, 0])]).map((v, q) => r3(v + p.d[q] + p.all.d[q]));
    }
    ts.forEach((t, i) => { const s = things[i].__scale; delete t.__scale; if (s) t.scale = r3((t.scale ?? 1) * (1 + s)); });
    for (const h of hands) ts[h.i].hands[h.j].to = h.to.map((v, q) => r3(v + h.d[q] + (h.host ? h.host.d[q] + h.host.all.d[q] : 0)));
    return ts;
  };
  return { list: out.map(({ name, max, whole }) => ({ name, max, whole })), build };
}

// how bad one check is: a failed goal costs by how far and how often it misses (a hair short is nearly there, so a road
// that ends a hair short of two goals beats one that is far from one); faults the start did not have
// count too; moving far costs a little, so the plan stays the plan
export function cost(r, x, base = null) {
  let c = 0; for (const w of r.rows) if (!w.ok) c += 0.15 + 0.35 * w.frac + Math.min(1.5, (w.short || 0.3) * 5);
  for (const [k, f] of r.faults) { const b = base?.get(k); c += b ? 0.15 * Math.max(0, f.n - b.n) / 4 : 0.5 + Math.min(0.5, 0.05 * f.n + f.size); }
  return c + 0.15 * Math.sqrt(x.reduce((s, v) => s + v * v, 0) / Math.max(1, x.length));
}

// a (mu, lambda) evolution strategy with a step size per knob (separable CMA-ES); seeded, so a run can be repeated.
// ask() gives the next point; tell(points with costs) learns from a batch.
export function strategy(n, { sigma = 0.25, lambda = 12, seed = 7 } = {}) {
  let s = seed; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const mu = Math.max(2, Math.floor(lambda / 2)), raw = [...Array(mu).keys()].map((i) => Math.log(mu + 0.5) - Math.log(i + 1)), sum = raw.reduce((a, b) => a + b), w = raw.map((v) => v / sum), eff = 1 / w.reduce((a, b) => a + b * b, 0);
  const cs = (eff + 2) / (n + eff + 5), ds = 1 + cs + 2 * Math.max(0, Math.sqrt((eff - 1) / (n + 1)) - 1), cc = 4 / (n + 4), k = (n + 2) / 3;
  const c1 = Math.min(1, k * 2 / ((n + 1.3) ** 2 + eff)), cm = Math.min(1 - c1, k * 2 * (eff - 2 + 1 / eff) / ((n + 2) ** 2 + eff)), chi = Math.sqrt(n) * (1 - 1 / (4 * n) + 1 / (21 * n * n));
  let m = new Array(n).fill(0), C = new Array(n).fill(1), ps = new Array(n).fill(0), pc = new Array(n).fill(0), sg = sigma;
  return {
    lambda, get sigma() { return sg; }, get mean() { return m; },
    // a step touches only some knobs (about a third): most fixes are one or two moves, not all of them at once
    ask() { const on = m.map(() => rnd() < 0.35); if (!on.some(Boolean)) on[Math.floor(rnd() * n)] = true; return m.map((v, i) => Math.max(-1, Math.min(1, v + (on[i] ? 1.6 : 0.15) * sg * Math.sqrt(C[i]) * gauss()))); },
    tell(batch) {
      const b = [...batch].sort((p, q) => p.c - q.c).slice(0, mu), old = m;
      m = m.map((_, i) => b.reduce((a, p, j) => a + (w[j] ?? 0) * p.x[i], 0));
      const y = m.map((v, i) => (v - old[i]) / sg);
      ps = ps.map((v, i) => (1 - cs) * v + Math.sqrt(cs * (2 - cs) * eff) * y[i] / Math.sqrt(C[i]));
      const len = Math.hypot(...ps); pc = pc.map((v, i) => (1 - cc) * v + Math.sqrt(cc * (2 - cc) * eff) * y[i]);
      C = C.map((v, i) => Math.max(1e-3, (1 - c1 - cm) * v + c1 * pc[i] ** 2 + cm * b.reduce((a, p, j) => a + (w[j] ?? 0) * ((p.x[i] - old[i]) / sg) ** 2, 0)));
      sg = Math.min(0.5, Math.max(0.02, sg * Math.exp((cs / ds) * (len / chi - 1))));
    },
    // start again around a better point
    centre(x) { m = [...x]; },
  };
}
