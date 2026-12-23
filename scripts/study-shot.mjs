// node scripts/study-shot.mjs <out dir> <card id>:<seconds into the scene> ...   photographs the real study card: word, scene, sentence, buttons
import { mkdirSync } from 'node:fs';
const [out, ...cards] = process.argv.slice(2), wt = process.cwd();
const { launch, serve } = await import(`${wt}/scripts/lib/browser.mjs`); mkdirSync(out, { recursive: true });
const { base, server } = await serve(), b = await launch(), p = await b.newPage({ viewport: { width: 1200, height: 800 } });
await p.goto(`${base}?debug=1`); await p.waitForFunction(() => window.__app?.ready === true, null, { timeout: 90000 });
const ids = await p.evaluate(() => window.__app.ids()); console.log(ids.join(' '));
await p.evaluate((i) => window.__app.press(i), ids.find((x) => /study|deck|start/.test(x)));
await p.waitForFunction(() => window.__app.info().player, null, { timeout: 90000 });
for (const c of cards) { const [id, s] = c.split(':');
  await p.evaluate((i) => window.__app.app.screen.jump(i), id);
  await p.waitForFunction((i) => window.__app.info().player?.id === i, id, { timeout: 90000 });
  const info = await p.evaluate((x) => { const a = window.__app; a.app.screen.update = () => {}; a.app.kit.renderer.setAnimationLoop(null); const S = a.info().player.times; a.seek(S.rating + 0.8 + (+x)); a.app.kit.renderer.render(a.app.kit.scene, a.app.kit.camera); return S; }, s);
  await p.addStyleTag({ content: '#ui, #footer, #debug, .debug { display: none !important; }' });
  await p.screenshot({ path: `${out}/${id}.jpg`, type: 'jpeg', quality: 88 }); console.log(id, JSON.stringify(info)); await p.evaluate(() => { delete window.__app.app.screen.update; });
}
await b.close(); server?.close();
