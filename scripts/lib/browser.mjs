// Headless Chromium for the review scripts (orbit.mjs, check-piece-costs.mjs), in the cloud (global Playwright, browser
// in /opt/pw-browsers) or on a PC (npm's playwright after `npx playwright install chromium`), plus a static server for the
// repo, so no `npm run serve` is needed.
import { createRequire } from 'node:module';
import { existsSync, statSync, createReadStream, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { config } from './pc.mjs';

const GLOBAL = '/opt/node22/lib/node_modules/', CLOUD_CHROME = '/opt/pw-browsers/chromium';

// Software WebGL gives the same pictures on every machine, with or without a graphics card. `round.mjs speed` may choose the
// card on a PC where it is faster and shows the same (JP_GL=swiftshader or d3d11 overrides it).
export async function launch(extra = []) {
  const { chromium } = existsSync(`${GLOBAL}playwright`) ? createRequire(`${GLOBAL}_`)('playwright') : await import('playwright');
  const executablePath = process.env.CHROME || (existsSync(CLOUD_CHROME) ? CLOUD_CHROME : undefined), gl = process.env.JP_GL || config().gl || 'swiftshader';
  const draw = gl === 'swiftshader' ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [`--use-angle=${gl}`, '--enable-gpu'];
  const browser = await chromium.launch({ executablePath, args: ['--use-gl=angle', ...draw, '--ignore-gpu-blocklist', '--no-sandbox', ...extra] });
  const open = browser.newPage.bind(browser);                            // patient: many of these run at once
  browser.newPage = async (o) => { const p = await open(o); p.setDefaultNavigationTimeout(120000); return p; };
  return browser;
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.txt': 'text/plain' };
// serve the repo on a free port (another program may already use 8080: brad's PC has one); BASE env: use that server
// JP_ONLY=q-x (scene-check sets it): the page gets only that scene instead of all 300 of qwen-batch.js, so it opens faster
const BATCH = '/src/effects/vignettes/qwen-batch.js';
export async function serve() {
  if (process.env.BASE) return { base: process.env.BASE, server: null };
  const root = resolve('.'), srv = createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = join(root, p), only = process.env.JP_ONLY;
    if (only && p === BATCH && readFileSync(f, 'utf8').includes(`'./${only}.js'`)) { res.writeHead(200, { 'content-type': 'text/javascript' }); res.end(`export { SCENES } from './${only}.js';`); return; }
    if (!f.startsWith(root + sep) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(f).toLowerCase()] ?? 'application/octet-stream' }); createReadStream(f).pipe(res);
  });
  await new Promise((ok, fail) => srv.once('error', fail).listen(0, '127.0.0.1', ok));
  srv.unref(); return { base: `http://127.0.0.1:${srv.address().port}/`, server: srv };
}

// what went wrong on a page that never got ready: page errors, console errors, requests that failed or returned >= 400
export function watchPage(page) {
  const seen = [];
  page.on('pageerror', (e) => seen.push(`page error: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') seen.push(`console: ${m.text()}`); });
  page.on('requestfailed', (r) => seen.push(`failed: ${r.url()} (${r.failure()?.errorText})`));
  page.on('response', (r) => { if (r.status() >= 400) seen.push(`HTTP ${r.status()}: ${r.url()}`); });
  return (why) => `${why}\n${[...new Set(seen)].slice(0, 30).join('\n') || '(no errors seen: the page may just be slow)'}`;
}

// A page that is only measured, never looked at, does no other work: the app stops drawing itself 60 times a second (in
// software WebGL that is most of a core), and a posed skin is worked out once per moment instead of again for every ray
// (three.js skins each vertex of each triangle again on every raycast: 80% of seat.mjs). Same numbers, less waiting.
// The skins are forgotten whenever the scene is updated (scene.updateMatrixWorld) or moved in time.
export async function quiet(page) {
  await page.evaluate(async () => {
    const THREE = await import('three'), { kit } = window.__app.app, P = THREE.SkinnedMesh.prototype;
    kit.renderer.setAnimationLoop(null);
    if (P.__posed) return;
    P.__posed = true;
    let epoch = 0; const fresh = P.getVertexPosition, update = kit.scene.updateMatrixWorld, cache = new WeakMap();
    kit.scene.updateMatrixWorld = function (...a) { epoch++; return update.apply(this, a); };
    P.getVertexPosition = function (i, out) {
      let c = cache.get(this); const n = this.geometry.attributes.position.count;
      if (!c || c.epoch !== epoch || c.n !== n || c.geo !== this.geometry) { c = { epoch, n, geo: this.geometry, xyz: new Float64Array(n * 3).fill(NaN) }; cache.set(this, c); }
      const k = i * 3, a = c.xyz;
      if (a[k] !== a[k]) { fresh.call(this, i, out); a[k] = out.x; a[k + 1] = out.y; a[k + 2] = out.z; return out; }
      return out.set(a[k], a[k + 1], a[k + 2]);
    };
    // to a moment: step forward from the last one when it lies ahead (seek replays the card from its first stroke)
    let now = null;
    // window.__jump: no playing up to a moment at all (scripts/nudge.mjs: a layout is a pure function of time)
    window.__goto = (t) => { if (window.__jump) { window.__app.app.screen.player.at(t); now = null; epoch++; return; } const p = window.__app.app.screen?.player; if (now == null || !p?.advance || t < now) window.__app.seek(t); else if (t > now) p.advance(t - now); now = t; epoch++; };
  });
}
