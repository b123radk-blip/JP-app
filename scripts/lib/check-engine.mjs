// The plan checks (inspect, motion, seat, reaches) on one open page, for a search that tries many layouts: the page stays
// open, a layout is changed in place (numbers only) and measured at the moments asked for. The judging is the same code
// the checkers use (goals.mjs, motion.mjs, seat.mjs, blockout-page.mjs); scripts/plan-check.mjs has the last word.
import { launch, serve, quiet } from './browser.mjs';
import { measure } from './inspect-page.mjs';
import { goalChecker, shortfall } from './goals.mjs';
import { track } from './motion-page.mjs';
import { analyse, MOTION_GOAL } from './motion.mjs';
import { seatMap } from './seat-page.mjs';
import { pixelTruth } from './pixel-page.mjs';
import { judgeSeat, SEAT_GOAL } from './seat.mjs';
import { reaches } from './blockout-page.mjs';

const r2 = (v) => Math.round(v * 100) / 100, uniq = (a) => [...new Set(a.map(r2))].sort((x, y) => x - y);
const inWin = (g, dt) => !g.t || (dt >= g.t[0] - 1e-6 && dt <= g.t[1] + 1e-6);
const spans = (at) => at.map((t) => `t+${t}`).join(', ');
const FAULT = /PASSES INTO|SUNK INTO|FLOATS ABOVE/;

export async function openEngine({ id, effect, goals, loop }) {
  const { base, server } = await serve(), browser = await launch(), page = await browser.newPage({ viewport: { width: 900, height: 720 } });
  await page.goto(`${base}?preview=1&cards=${id}&card=${id}&t=0&recipe=${encodeURIComponent(JSON.stringify(effect))}`);
  await page.waitForFunction((i) => window.__app?.ready === true && window.__app.info().player?.id === i, id, { timeout: 90000 });
  await page.evaluate(() => { window.__app.app.screen.update = () => {}; });
  await quiet(page);
  await page.evaluate(`window.__reaches = ${reaches}`);
  const { end, cam } = await page.evaluate(() => { const { kit } = window.__app.app, end = window.__app.info().player.strokesEnd; window.__app.seek(end + 0.1); window.__jump = true; return { end, cam: { pos: kit.camera.position.toArray(), target: kit.controls.target.toArray() } }; });
  const still = goals.filter((g) => g.probe == null), seatGoals = still.filter(SEAT_GOAL), moveGoals = still.filter((g) => MOTION_GOAL(g)), watch = goalChecker(still).watch();
  const sees = [...new Set(seatGoals.filter((g) => g.sees).map((g) => g.sees))];
  const touches = seatGoals.filter((g) => g.touches).map((g) => ({ thing: g.touches, by: g.by })).filter((x, i, a) => a.findIndex((y) => y.thing === x.thing && y.by === x.by) === i);
  const pools = [...new Set([...seatGoals.filter((g) => g.spread).map((g) => g.spread), ...seatGoals.filter((g) => g.under).map((g) => g.pool)])];
  // the very moments the checkers look at: inspect.mjs --scan 0.25 --times 1,3,5 (ALL) and seat.mjs (SEEN)
  const grid = []; for (let dt = 0; dt < loop - 1e-9; dt += 0.25) grid.push(dt);
  const thirds = (g) => [g.t[0], (g.t[0] + g.t[1]) / 2, g.t[1]], windows = still.filter((g) => Array.isArray(g.t) && g.t.length === 2);
  const ALL = uniq([...grid, ...[1, 3, 5].filter((t) => t < loop), ...windows.flatMap((g) => (g.big ? thirds(g) : grid.some((x) => x >= g.t[0] && x <= g.t[1]) ? [] : [(g.t[0] + g.t[1]) / 2]))]);
  const SEEN = uniq([...grid, ...seatGoals.filter((g) => Array.isArray(g.t)).flatMap(thirds)]);

  // things: the layout's list with other numbers in it (same things, same order)
  const set = (things) => page.evaluate((ts) => {
    const list = window.__app.app.kit.scene.getObjectByName('vignette').children.find((c) => c.userData.blockout).userData.blockout;
    list.forEach((it, i) => { const t = ts[i]; for (const k of ['keys', 'at', 'turn', 'hands', 'looks', 'bows']) if (t[k] !== undefined) it.th[k] = t[k]; it.scale0 ??= it.th.scale ?? 1; if (!it.a && t.scale && !it.th.pivot) it.obj.scale.setScalar(t.scale / it.scale0); });
  }, things);

  // rows: [{ goal, ok, frac (share of its moments that miss), short (by how much), text }]; faults: texts
  async function check(things, { moments = null, fine = true } = {}) {
    const seatAt = moments ?? SEEN; moments ??= ALL;
    await set(things);
    const rows = [], faults = new Map(), gc = goalChecker(still);
    for (const dt of moments) {
      const m = await page.evaluate(measure, { t: end + dt, cam, watch }); if (m.error) throw Error(m.error);
      gc.note(m, dt);
      for (const x of [...m.support.filter((s) => s.fault), ...m.through]) if (FAULT.test(x.text) && !/its own/.test(x.text)) { const k = x.text.replace(/\bT\d+ /g, '').replace(/ ?\(gap.*|: \d+ skin.*/, ''), size = Number(/gap (-?[\d.]+)u/.exec(x.text)?.[1] ?? 0) || Number(/(\d+) skin/.exec(x.text)?.[1] ?? 0) / 100; const f = faults.get(k) ?? { n: 0, size: 0 }; f.n++; f.size = Math.max(f.size, Math.abs(size)); faults.set(k, f); }
    }
    const text = gc.lines(spans, 0.25).filter((l) => /^  (PASS|FAIL)/.test(l));
    gc.scores().forEach((s, i) => { if (moments.some((dt) => inWin(s.goal, dt))) rows.push({ goal: s.goal.goal, ok: s.ok, frac: s.frac, short: s.short, text: text[i].trim() }); });
    for (const w of gc.broken()) rows.push({ goal: w.rule, ok: false, frac: w.at.size / moments.length, short: 0.3, text: `FAIL (every card) ${w.text}` });
    if (moveGoals.length || fine) {
      const step = fine ? 1 / 30 : 0.1, dts = []; for (let dt = -0.5; dt <= loop + 0.5 + 1e-9; dt += step) dts.push(Math.round(dt * 1000) / 1000);
      const r = await page.evaluate(track, { times: dts.map((d) => end + d) }); if (r.error) throw Error(r.error);
      r.samples.forEach((s, i) => { s.dt = dts[i]; });
      const out = analyse(r, { loop, maxLoop: loop, goals: fine ? still : moveGoals, step });
      for (const l of out.text.split('\n').filter((x) => /^  (PASS|FAIL) /.test(x))) {
        if (!fine && !moveGoals.some((g) => l.slice(7).startsWith(g.goal))) continue;   // (the automatic rules need every frame)
        const ok = l.startsWith('  PASS'); rows.push({ goal: l.slice(7).split(/ \(t\+|: /)[0], ok, frac: ok ? 0 : 1, short: ok ? 0 : shortfall(l), text: l.trim() });
      }
    }
    if (seatGoals.length) {
      const at = seatAt.filter((dt) => seatGoals.some((g) => inWin(g, dt)));
      if (at.length) {
        const need = at.map((dt) => ({ sees: seatGoals.filter((g) => g.sees && inWin(g, dt)).map((g) => g.sees), touches: touches.map((_, i) => i).filter((i) => seatGoals.some((g) => g.touches === touches[i].thing && g.by === touches[i].by && inWin(g, dt))) }));
        const rays = seatGoals.some((g) => g.apart || g.spread || g.under), times = at.map((d) => end + d);
        const px = await page.evaluate(pixelTruth, { times, cam, sees, touches, need }); if (px.error) throw Error(px.error);
        const sm = rays ? await page.evaluate(seatMap, { times, cam, sees: [], pools, need: need.map(() => ({ sees: [] })) }) : { moments: at.map(() => ({ rows: [], spots: [] })) };
        const ms = at.map((dt, i) => ({ ...sm.moments[i], dt, aspect: 900 / 720, px: px.moments[i].seen, touch: px.moments[i].touch, seen: px.moments[i].seen.map((s) => ({ want: s.want, by: {}, pct: s.pct, error: s.error })) }));
        for (const [ok, label, why] of judgeSeat(seatGoals.filter((g) => at.some((dt) => inWin(g, dt))), ms)) { const f = /fails at (\d+) of (\d+)/.exec(why); rows.push({ goal: label.replace(/ \(t\+.*$/, ''), ok, frac: f ? f[1] / f[2] : ok ? 0 : 1, short: ok ? 0 : shortfall(why), text: `${ok ? 'PASS' : 'FAIL'} ${label}: ${why}` }); }
      }
    }
    const far = (await page.evaluate(async (e) => window.__reaches(await import('three'), e), end)).filter((l) => /TOO FAR by /.test(l));
    if (far.length) rows.push({ goal: 'reach', ok: false, frac: 0, short: Math.min(1, far.reduce((s, l) => s + Number(/TOO FAR by ([\d.]+)/.exec(l)[1]), 0) * 5), text: far.map((l) => l.trim()).join('; ') });
    return { rows, faults, fails: rows.filter((r) => !r.ok).length };
  }
  return { check, ALL, close: async () => { await browser.close(); server?.close?.(); } };
}
